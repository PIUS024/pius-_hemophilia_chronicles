// Session request form: three short steps. Saves to the database, or opens WhatsApp until one is connected.
(function () {
  var form = document.getElementById('session-form');
  if (!form) return;
  var $ = function (s) { return form.querySelector(s); };
  if (window.SHUJAA && SHUJAA.url) document.querySelectorAll('[data-stored]').forEach(function (e) { e.hidden = false; });
  var steps = Array.prototype.filter.call(form.children, function (n) { return n.tagName === 'FIELDSET'; });
  var at = 0, back = $('#back'), next = $('#next'), note = $('#step-note'), error = $('#form-error');
  var cfg = window.SHUJAA || {}, live = !!(cfg.url && cfg.key);

  function phone(v) {
    v = v.replace(/[\s()-]/g, '').replace(/^00/, '+');
    if (/^0[17]\d{8}$/.test(v)) return '+254' + v.slice(1);
    if (/^254[17]\d{8}$/.test(v)) return '+' + v;
    return /^\+[1-9]\d{8,14}$/.test(v) ? v : '';
  }
  function show(i, focus) {
    at = i;
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    back.hidden = i === 0;
    next.textContent = i < steps.length - 1 ? 'Next' : live ? 'Send my request' : 'Continue in WhatsApp';
    note.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
    error.hidden = true;
    if (focus) steps[i].querySelector('legend').focus();
  }
  function fail(text) { error.textContent = text; error.hidden = false; error.focus(); }
  function child() {
    var yes = (form.elements.age.value === 'under_18');
    $('#guardian').hidden = !yes;
    form.elements.guardian.required = yes;
  }
  function valid() {
    var p = form.elements.phone;
    p.setCustomValidity(p.value && !phone(p.value) ? 'Enter a phone number like 0712 345 678.' : '');
    var bad = Array.prototype.filter.call(steps[at].querySelectorAll('input,select'), function (el) { return !el.checkValidity(); })[0];
    if (bad) bad.reportValidity();
    return !bad;
  }
  function finish(title, text, link) {
    var done = document.getElementById('session-done');
    done.querySelector('h2').textContent = title;
    done.querySelector('p').textContent = text;
    var a = done.querySelector('a');
    a.hidden = !link; if (link) a.href = link;
    form.hidden = true; done.hidden = false; done.focus();
  }
  function whatsapp() {
    var label = function (n) { var e = form.elements[n]; return e.options ? e.options[e.selectedIndex].text : e.value.trim(); };
    return 'https://wa.me/254793321773?text=' + encodeURIComponent(['Hello, I would like a peer counselling session.', 'Name to use: ' + label('nickname'), 'Language: ' + label('language'), 'County: ' + label('county'), 'Best time: ' + label('time'),
      form.elements.age.value === 'under_18' ? 'I am under 18 and my parent or guardian agrees.' : ''].filter(Boolean).join('\n'));
  }

  Array.prototype.forEach.call(form.elements.age, function (r) { r.addEventListener('change', child); });
  form.elements.phone.addEventListener('input', function () { this.setCustomValidity(''); });
  back.addEventListener('click', function () { show(at - 1, true); });
  form.noValidate = true;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!valid()) return;
    if (at < steps.length - 1) return show(at + 1, true);
    if (form.elements.website.value) return finish('Request sent', 'Thank you.');  // hidden box only robots fill in
    if (!live) {
      var url = whatsapp();
      finish('Press send in WhatsApp', 'Your message is ready. If WhatsApp did not open, use the button below.', url);
      window.location.href = url;
      return;
    }
    var v = form.elements;
    next.disabled = true; next.textContent = 'Sending…';
    fetch(cfg.url + '/rest/v1/session_requests', {
      method: 'POST',
      headers: { apikey: cfg.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ nickname: v.nickname.value.trim(), phone: phone(v.phone.value), contact_by: v.contact.value, discreet: v.discreet.checked, who: v.who.value, under_18: v.age.value === 'under_18', guardian_agrees: v.age.value === 'under_18' && v.guardian.checked, language: v.language.value, county: v.county.value.trim(), topic: v.topic.value, preferred_time: v.time.value, consent: v.consent.checked, consent_version: '2026-12' })
    }).then(function (r) {
      if (r.ok) return finish('Request sent', 'A peer counsellor will contact you the way you chose.');
      return r.json().catch(function () { return {}; }).then(function (b) {
        next.disabled = false; show(at);
        fail(b.message === 'too_many_requests' ? 'We already have your request from today. If you need to change it, message us on WhatsApp.' : 'Your request was not sent. Try again, or message us on WhatsApp: +254 796 687 926.');
      });
    }).catch(function () {
      next.disabled = false; show(at);
      fail('You seem to be offline, so your request was not sent. Check your connection and try again.');
    });
  });
  $('#form-actions').hidden = false; note.hidden = false;
  child(); show(0);
})();
