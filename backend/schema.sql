-- Voices of Shujaa: peer counselling database (Supabase / Postgres)
-- Run once, in the SQL editor of a NEW Supabase project.
--
-- Who can do what
--   Website visitor : send one request. Can never read anything back.
--   Counsellor      : see and update only the requests assigned to them.
--   Coordinator     : see everything, assign requests, delete on request.
-- What is never stored: diagnosis, session notes, or what was said.

create schema if not exists private;
revoke all on schema private from public;

-- ---------- People who run the service ----------
create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  role text not null default 'counsellor' check (role in ('counsellor', 'coordinator')),
  active boolean not null default true
);

-- ---------- Requests from the website ----------
create table public.session_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nickname text not null check (char_length(btrim(nickname)) between 1 and 60),
  phone text not null check (phone ~ '^\+[1-9][0-9]{8,14}$'),
  contact_by text not null check (contact_by in ('whatsapp', 'call', 'sms')),
  discreet boolean not null default true,           -- do not mention the service in messages
  who text not null check (who in ('self', 'caregiver')),
  under_18 boolean not null,
  guardian_agrees boolean not null default false,
  language text not null check (language in ('english', 'kiswahili')),
  county text not null check (char_length(btrim(county)) between 1 and 40),
  topic text not null check (topic in ('newly_diagnosed', 'living_with_it', 'family', 'school_work', 'feelings', 'other')),
  preferred_time text not null check (preferred_time in ('morning', 'afternoon', 'evening', 'weekend')),
  consent boolean not null check (consent),
  consent_version text not null check (char_length(consent_version) between 1 and 20),
  status text not null default 'new' check (status in ('new', 'assigned', 'scheduled', 'closed')),
  assigned_to uuid references public.staff (user_id) on delete set null,
  scheduled_for timestamptz,
  closed_at timestamptz,
  constraint child_needs_guardian check (not under_18 or guardian_agrees)
);
create index on public.session_requests (assigned_to);
create index on public.session_requests (phone, created_at);
create index on public.session_requests (created_at);

-- ---------- Results for funder reports: no name, no phone, no notes ----------
create table public.session_results (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.session_requests (id) on delete set null,
  counsellor uuid not null default auth.uid() references public.staff (user_id),
  held_on date not null default current_date,
  county text not null,
  topic text not null,
  outcome text not null check (outcome in ('held', 'no_answer', 'cancelled')),
  returning_person boolean not null default false,
  referred boolean not null default false,
  follow_up boolean not null default false
);
create index on public.session_results (counsellor);
create index on public.session_results (request_id);

-- ---------- Helpers. Kept in a private schema the website cannot call ----------
create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.active);
$$;

create function private.is_coordinator() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.active and s.role = 'coordinator');
$$;

-- Slows down spam: 2 requests a day from one phone, 60 an hour in all
create function private.limit_requests() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.session_requests r where r.phone = new.phone and r.created_at > now() - interval '1 day') >= 2 then
    raise exception 'too_many_requests' using errcode = 'P0001';
  end if;
  if (select count(*) from public.session_requests r where r.created_at > now() - interval '1 hour') >= 60 then
    raise exception 'too_busy' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger limit_requests before insert on public.session_requests
  for each row execute function private.limit_requests();

-- Keeps status and dates consistent, whoever makes the change
create function private.tidy_request() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.assigned_to is distinct from old.assigned_to and new.status <> 'closed' then
    new.status := case when new.assigned_to is null then 'new' else 'assigned' end;
    new.scheduled_for := null;
  end if;
  if new.status = 'closed' and old.status <> 'closed' then new.closed_at := now(); end if;
  if new.status <> 'closed' then new.closed_at := null; end if;
  return new;
end $$;
create trigger tidy_request before update on public.session_requests
  for each row execute function private.tidy_request();

-- County and topic on a result always come from the request, not from the browser
create function private.fill_result() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select r.county, r.topic into new.county, new.topic from public.session_requests r where r.id = new.request_id;
  if not found then raise exception 'request_not_found' using errcode = 'P0001'; end if;
  return new;
end $$;
create trigger fill_result before insert on public.session_results
  for each row execute function private.fill_result();

-- Deletes names and phone numbers 90 days after a request closes, or after 180 days if it never did
create function private.delete_old_requests() returns void
language sql security definer set search_path = '' as $$
  delete from public.session_requests
  where closed_at < now() - interval '90 days' or created_at < now() - interval '180 days';
$$;

revoke all on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.is_staff(), private.is_coordinator() to authenticated;

-- ---------- Access rules ----------
alter table public.staff enable row level security;
alter table public.session_requests enable row level security;
alter table public.session_results enable row level security;

revoke all on public.staff, public.session_requests, public.session_results from public, anon, authenticated;

-- Visitors: add a request, only these columns, and read nothing
grant insert (nickname, phone, contact_by, discreet, who, under_18, guardian_agrees, language, county, topic, preferred_time, consent, consent_version)
  on public.session_requests to anon;
create policy "Visitors can send a request" on public.session_requests
  for insert to anon with check (status = 'new' and assigned_to is null);

grant select on public.staff to authenticated;
create policy "Staff see themselves, coordinators see everyone" on public.staff
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_coordinator()));

grant select, delete on public.session_requests to authenticated;
grant update (status, assigned_to, scheduled_for) on public.session_requests to authenticated;
create policy "Counsellors see their own requests, coordinators see all" on public.session_requests
  for select to authenticated
  using ((select private.is_coordinator()) or (assigned_to = (select auth.uid()) and (select private.is_staff())));
create policy "Counsellors update their own requests, coordinators update all" on public.session_requests
  for update to authenticated
  using ((select private.is_coordinator()) or (assigned_to = (select auth.uid()) and (select private.is_staff())))
  with check ((select private.is_coordinator()) or (assigned_to = (select auth.uid()) and (select private.is_staff())));
create policy "Only coordinators delete requests" on public.session_requests
  for delete to authenticated using ((select private.is_coordinator()));

grant select on public.session_results to authenticated;
grant insert (request_id, held_on, outcome, returning_person, referred, follow_up) on public.session_results to authenticated;
create policy "Counsellors see their own results, coordinators see all" on public.session_results
  for select to authenticated
  using ((select private.is_coordinator()) or (counsellor = (select auth.uid()) and (select private.is_staff())));
create policy "Staff record results for requests they can see" on public.session_results
  for insert to authenticated
  with check (counsellor = (select auth.uid()) and (select private.is_staff())
    and exists (select 1 from public.session_requests r where r.id = request_id));
