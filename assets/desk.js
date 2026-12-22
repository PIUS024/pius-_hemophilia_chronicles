// Counsellor page. Until a database is connected it runs on made-up requests kept only in this tab.
(function () {
  var cfg = window.SHUJAA || {}, live = !!(cfg.url && cfg.key);
  var $ = function (s) { return document.querySelector(s); };
  var LABEL = { newly_diagnosed: 'Newly diagnosed', living_with_it: 'Living with a blood disorder', family: 'Family', school_work: 'School or work', feelings: 'Feelings and stress', other: 'Something else',
    morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', weekend: 'Weekend', whatsapp: 'WhatsApp', call: 'Phone call', sms: 'SMS', english: 'English', kiswahili: 'Kiswahili', self: 'For themselves', caregiver: 'Caregiver',
    'new': 'New', assigned: 'Assigned', scheduled: 'Scheduled', closed: 'Closed', held: 'Session held', no_answer: 'No answer', cancelled: 'Cancelled' };
  var me = null, staff = [], requests = [], results = [], filter = 'open', token = null;

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { if (k in n) n[k] = props[k]; else n.setAttribute(k, props[k]); });
    (kids || []).forEach(function (c) { if (c != null) n.append(c); });
    return n;
  }
  function say(text) { $('#desk-status').textContent = text; }
  function when(t) { return new Date(t).toLocaleString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }

  // ---------- Where the information comes from ----------
  function api(path, options) {
    options = options || {};
    return fetch(cfg.url + path, {
      method: options.method || 'GET', cache: 'no-store',
      headers: Object.assign({ apikey: cfg.key, 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}, options.headers),
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(function (r) {
      if (r.status === 401 && token) { signOut('You were signed out to keep requests private. Sign in again.'); throw new Error('signed out'); }
      if (!r.ok) throw new Error('request failed');
      return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }
  var remote = {
    load: function () {
      return Promise.all([api('/rest/v1/staff?select=user_id,display_name,role,active'), api('/rest/v1/session_requests?select=*&order=created_at.desc&limit=500'), api('/rest/v1/session_results?select=*&order=held_on.desc&limit=5000')]);
    },
    // Asking for the changed row back shows whether the change was really allowed
    update: function (id, change) { return api('/rest/v1/session_requests?id=eq.' + encodeURIComponent(id), { method: 'PATCH', body: change, headers: { Prefer: 'return=representation' } }).then(function (rows) { if (!rows || !rows.length) throw new Error('not allowed'); }); },
    result: function (row) { return api('/rest/v1/session_results', { method: 'POST', body: row, headers: { Prefer: 'return=minimal' } }); },
    remove: function (id) { return api('/rest/v1/session_requests?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); }
  };
  var sample = (function () {
    var ago = function (h) { return new Date(Date.now() - h * 36e5).toISOString(); };
    var team = [{ user_id: 'you', display_name: 'You', role: 'coordinator', active: true }, { user_id: 'p1', display_name: 'Peer A', role: 'counsellor', active: true }, { user_id: 'p2', display_name: 'Peer B', role: 'counsellor', active: true }];
    var base = { discreet: true, who: 'self', under_18: false, guardian_agrees: false, assigned_to: null, scheduled_for: null, status: 'new' };
    var reqs = [
      { id: '1', created_at: ago(2), nickname: 'Sample 1', phone: '+254700000001', contact_by: 'whatsapp', language: 'kiswahili', county: 'Kisumu', topic: 'newly_diagnosed', preferred_time: 'evening', who: 'caregiver' },
      { id: '2', created_at: ago(20), nickname: 'Sample 2', phone: '+254700000002', contact_by: 'call', language: 'english', county: 'Busia', topic: 'school_work', preferred_time: 'afternoon', under_18: true, guardian_agrees: true, status: 'assigned', assigned_to: 'p1' },
      { id: '3', created_at: ago(50), nickname: 'Sample 3', phone: '+254700000003', contact_by: 'whatsapp', language: 'english', county: 'Nairobi', topic: 'feelings', preferred_time: 'weekend', status: 'scheduled', assigned_to: 'you', scheduled_for: ago(-24) }
    ].map(function (r) { return Object.assign({}, base, r); });
    var today = new Date().toISOString().slice(0, 10);
    var res = [{ held_on: today, county: 'Kisumu', topic: 'feelings', outcome: 'held', referred: true, follow_up: true, returning_person: false }, { held_on: today, county: 'Uasin Gishu', topic: 'family', outcome: 'held', referred: false, follow_up: false, returning_person: true }];
    var find = function (id) { return reqs.filter(function (r) { return r.id === id; })[0]; };
    return {
      load: function () { return Promise.resolve(JSON.parse(JSON.stringify([team, reqs, res]))); },
      update: function (id, c) { var r = find(id); if ('assigned_to' in c) { r.status = c.assigned_to ? 'assigned' : 'new'; r.scheduled_for = null; } Object.assign(r, c); return Promise.resolve(); },
      result: function (row) { var r = find(row.request_id); res.unshift(Object.assign({ held_on: today, county: r.county, topic: r.topic }, row)); return Promise.resolve(); },
      remove: function (id) { reqs.splice(reqs.indexOf(find(id)), 1); return Promise.resolve(); }
    };
  })();
  var store = live ? remote : sample;

  function run(work, message) {
    return work.then(refresh).then(function () { say(message); }).catch(function (e) { if (e.message !== 'signed out') say('That was not saved. Check your connection and try again.'); });
  }
  function refresh() {
    return store.load().then(function (d) { staff = d[0]; requests = d[1]; results = d[2]; draw(); });
  }

  // ---------- One request ----------
  function card(r) {
    var boss = me.role === 'coordinator', closed = r.status === 'closed';
    var owner = staff.filter(function (s) { return s.user_id === r.assigned_to; })[0];
    var number = r.phone.replace('+', '');
    var hello = r.discreet ? 'Hello, is this a good time to talk?' : 'Hello, this is Voices of Shujaa. Is this a good time to talk?';
    var contact = r.contact_by === 'whatsapp' ? 'https://wa.me/' + number + '?text=' + encodeURIComponent(hello) : r.contact_by === 'call' ? 'tel:' + r.phone : 'sms:' + r.phone;
    var facts = [LABEL[r.who], LABEL[r.language], r.county, 'Prefers ' + LABEL[r.preferred_time].toLowerCase()];
    var box = el('article', { className: 'req' }, [
      el('div', { className: 'req-top' }, [el('h3', { textContent: r.nickname }), el('span', { className: 'tag tag-' + r.status, textContent: LABEL[r.status] })]),
      el('p', {}, [el('strong', { textContent: LABEL[r.topic] })]),
      el('p', { textContent: facts.join(', ') + '. Asked ' + when(r.created_at) + '.' }),
      r.under_18 ? el('p', { className: 'warn', textContent: 'Under 18. A parent or guardian agreed. Include them.' }) : null,
      r.discreet ? el('p', { className: 'warn', textContent: 'Keep it private: do not mention haemophilia or this service in messages.' }) : null,
      r.scheduled_for && !closed ? el('p', { textContent: 'Session: ' + when(r.scheduled_for) }) : null
    ]);
    if (closed) {
      if (boss) box.append(removeButton(r));
      return box;
    }
    if (boss) {
      var pick = el('select', { className: 'field' }, [el('option', { value: '', textContent: 'Nobody yet' })].concat(staff.filter(function (s) { return s.active; }).map(function (s) { return el('option', { value: s.user_id, textContent: s.display_name }); })));
      pick.value = r.assigned_to || '';
      pick.addEventListener('change', function () { run(store.update(r.id, { assigned_to: pick.value || null }), pick.value ? 'Assigned.' : 'No longer assigned.'); });
      box.append(el('label', {}, ['Counsellor', pick]));
    } else if (owner) box.append(el('p', { textContent: 'With ' + owner.display_name }));
    box.append(el('div', { className: 'actions' }, [el('a', { className: 'btn', href: contact, target: '_blank', rel: 'noopener noreferrer', textContent: 'Contact by ' + { whatsapp: 'WhatsApp', call: 'phone', sms: 'SMS' }[r.contact_by] })]));

    if (r.assigned_to) {
      var time = el('input', { className: 'field', type: 'datetime-local', required: true });
      var plan = el('form', {}, [el('label', {}, ['Session date and time', time]), el('button', { className: 'btn btn-outline', type: 'submit', textContent: 'Save time' })]);
      plan.addEventListener('submit', function (e) { e.preventDefault(); run(store.update(r.id, { status: 'scheduled', scheduled_for: new Date(time.value).toISOString() }), 'Session time saved.'); });
      var how = el('select', { className: 'field', required: true }, [['', 'Choose one'], ['held', LABEL.held], ['no_answer', LABEL.no_answer], ['cancelled', LABEL.cancelled]].map(function (o) { return el('option', { value: o[0], textContent: o[1] }); }));
      var tick = function (t) { var i = el('input', { type: 'checkbox' }); return { i: i, l: el('label', { className: 'check' }, [i, el('span', { textContent: t })]) }; };
      var again = tick('They have had a session before'), ref = tick('I referred them to a clinic or counsellor'), more = tick('They want another session');
      var end = el('form', {}, [el('label', {}, ['What happened?', how]), again.l, ref.l, more.l, el('button', { className: 'btn', type: 'submit', textContent: 'Record and close' })]);
      end.addEventListener('submit', function (e) {
        e.preventDefault(); end.querySelector('button').disabled = true;
        run(store.result({ request_id: r.id, outcome: how.value, returning_person: again.i.checked, referred: ref.i.checked, follow_up: more.i.checked }).then(function () { return store.update(r.id, { status: 'closed' }); }), 'Recorded and closed.').then(function () { end.querySelector('button').disabled = false; });
      });
      box.append(el('details', {}, [el('summary', { textContent: r.scheduled_for ? 'Change the time' : 'Set a time' }), plan]), el('details', {}, [el('summary', { textContent: 'Finish this request' }), end]));
    }
    if (boss) box.append(removeButton(r));
    return box;
  }
  function removeButton(r) {
    var b = el('button', { className: 'quiet', type: 'button', textContent: 'Delete their details' });
    b.addEventListener('click', function () { if (window.confirm('Delete the name and phone number for ' + r.nickname + '? This cannot be undone.')) run(store.remove(r.id), 'Details deleted.'); });
    return b;
  }

  // ---------- Whole page ----------
  function draw() {
    var open = requests.filter(function (r) { return r.status !== 'closed'; });
    var groups = { open: open, mine: open.filter(function (r) { return r.assigned_to === me.user_id; }), closed: requests.filter(function (r) { return r.status === 'closed'; }) };
    document.querySelectorAll('[data-show]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.show === filter));
      b.textContent = { open: 'Open', mine: 'Mine', closed: 'Closed' }[b.dataset.show] + ' (' + groups[b.dataset.show].length + ')';
    });
    $('#requests').replaceChildren.apply($('#requests'), groups[filter].length ? groups[filter].map(card) : [el('p', { textContent: filter === 'closed' ? 'Nothing closed yet.' : 'Nobody is waiting. New requests appear here.' })]);
    report();
  }
  function report() {
    var month = $('#month').value, rows = results.filter(function (r) { return r.held_on.slice(0, 7) === month; });
    var held = rows.filter(function (r) { return r.outcome === 'held'; });
    var n = function (k) { return held.filter(function (r) { return r[k]; }).length; };
    var places = {}; held.forEach(function (r) { places[r.county.trim().toLowerCase()] = 1; });
    var lines = [['Sessions held', held.length], ['Counties reached', Object.keys(places).length], ['Referred to care', n('referred')], ['Came back for another session', n('returning_person')], ['Could not be reached', rows.filter(function (r) { return r.outcome === 'no_answer'; }).length]];
    $('#report').replaceChildren.apply($('#report'), lines.map(function (l) { return el('div', {}, [el('dt', { textContent: l[0] }), el('dd', { textContent: String(l[1]) })]); }));
    $('#copy').dataset.text = 'Peer counselling, ' + month + '\n' + lines.map(function (l) { return l[0] + ': ' + l[1]; }).join('\n');
  }
  function open() {
    $('#sign-in').hidden = true; $('#desk').hidden = false; $('#sign-out').hidden = !live;
    $('#who').textContent = live ? 'Signed in as ' + me.display_name : 'Practice mode: these requests are made up and nothing is saved.';
  }
  function signOut(message) {
    var old = token; token = null; me = null; requests = []; results = []; staff = [];
    $('#requests').replaceChildren(); $('#report').replaceChildren(); $('#desk').hidden = true; $('#sign-out').hidden = true; $('#sign-in').hidden = false;
    say(message || 'Signed out.');
    if (old) fetch(cfg.url + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: cfg.key, Authorization: 'Bearer ' + old } }).catch(function () {});
  }

  $('#month').value = new Date().toISOString().slice(0, 7);
  $('#month').addEventListener('change', report);
  document.querySelectorAll('[data-show]').forEach(function (b) { b.addEventListener('click', function () { filter = b.dataset.show; draw(); }); });
  $('#reload').addEventListener('click', function () { run(Promise.resolve(), 'Up to date.'); });
  $('#sign-out').addEventListener('click', function () { signOut(); });
  $('#copy').addEventListener('click', function () { navigator.clipboard.writeText($('#copy').dataset.text).then(function () { say('Report copied.'); }, function () { say($('#copy').dataset.text); }); });

  if (!live) { me = { user_id: 'you', display_name: 'You', role: 'coordinator' }; open(); refresh(); return; }
  // The sign-in lives only in this open page: closing or reloading it signs the counsellor out, which suits shared phones
  $('#sign-in').hidden = false;
  $('#sign-in').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, button = f.querySelector('button'); button.disabled = true; say('Signing in…');
    api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: f.elements.email.value.trim(), password: f.elements.password.value } }).then(function (d) {
      token = d.access_token; f.elements.password.value = '';
      return store.load().then(function (all) {
        me = all[0].filter(function (s) { return s.user_id === d.user.id && s.active; })[0];
        if (!me) return signOut('This account is not on the counselling team. Ask the coordinator to add you.');
        staff = all[0]; requests = all[1]; results = all[2]; open(); draw(); say('');
      });
    }).catch(function () { if (!me) { token = null; say('Could not sign in. Check your email, password and connection.'); } }).then(function () { button.disabled = false; });
  });
})();
