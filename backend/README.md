# Peer counselling backend: setup

The website works without this. Until step 6 is done, session requests go through WhatsApp and `Desk.html` runs in practice mode.

1. Create a project at supabase.com. Choose a European region: there is none in Africa, and it cannot be changed later. Keep the database password in a password manager.
2. Open **SQL Editor**, paste all of `schema.sql` and run it once.
3. In **Authentication**, turn off new sign-ups. Only the coordinator should add people.
4. In **Authentication > Users**, add the coordinator and each counsellor by email.
5. In **SQL Editor**, give each person their role. Copy the user ID from the Users page:

   ```sql
   insert into public.staff (user_id, display_name, role)
   values ('USER-ID-HERE', 'Name', 'coordinator');   -- or 'counsellor'
   ```

6. Put the project URL and the **publishable** key (`sb_publishable_...`) in `assets/config.js`. Never use the secret key: anyone can read this file.
7. Turn on the `pg_cron` extension, then schedule the clean-up. It deletes names and phone numbers 90 days after a request closes:

   ```sql
   select cron.schedule('delete-old-requests', '0 2 * * *', 'select private.delete_old_requests()');
   ```

8. Send a made-up request, assign it, record a result and delete it.

## Before real people use it

- Move to a paid plan. Free projects pause after a week without use and have no automatic backups.
- Check registration, consent and storing data outside Kenya with the Office of the Data Protection Commissioner or a lawyer.
- Add two-step sign-in for staff. It is not built yet.
- Agree what counsellors do when someone is in danger, and how children are protected.

To remove someone's access, set `active` to `false` in the `staff` table. It takes effect at once.
