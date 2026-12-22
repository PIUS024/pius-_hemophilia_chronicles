// Shared behaviour: menu, dropdowns, search, the "what do you need" finder, enquiry form.
(function () {
  document.documentElement.classList.remove('no-js');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Phone menu
  var btn = $('.hamburger'), nav = $('#site-nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  });

  // Dropdowns: one open at a time, close on Escape or outside click
  var drops = $$('.nav-drop');
  drops.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) drops.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
  document.addEventListener('click', function (e) { drops.forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    drops.forEach(function (d) { if (d.open) { d.open = false; $('summary', d).focus(); } });
  });

  // Search: every page with the everyday words people use for it
  var pages = [
    ['What is haemophilia?', "What's_haemo.html", 'Types, symptoms, diagnosis and treatment', 'hemophilia bleeding factor viii ix diagnosis newly diagnosed inherited symptoms'],
    ['Patient handbook', 'Patient-handbook.html', 'Infusion, emergencies, school and work', 'pdf download infuse infusion home emergency joint bleed'],
    ['Psycho-education guide', 'Download-guide.html', 'Free PDF to download and share', 'pdf download mental counselling'],
    ['Mental health and coping', 'Mental_health&coping.html', 'Anxiety, depression, pain and resilience', 'stress sad depression counselling suicide help pain'],
    ['Family dynamics', 'Family_dynamics.html', 'For parents, partners and siblings', 'mother father child caregiver marriage sibling parent'],
    ['Self-advocacy skills', 'Self_advocacy_skills.html', 'Scripts for school, work and hospital', 'rights school work letter exam insurance sha nhif script'],
    ['Stigma and misconceptions', 'Stigma&misconceptions.html', 'Common myths and the facts', 'curse witchcraft myth girls women'],
    ['Psycho-education hub', 'Pyscho_education.html', 'All topics in one place', 'learn topics education'],
    ['Peer support', 'Peer_network.html', 'Talk to someone who lives with it', 'counselling counseling whatsapp group mentor talk help'],
    ['Programmes', 'Program.html', 'Peer counselling, advocacy, iECHO and stories', 'echo iecho training health worker clinician advocacy'],
    ['Fund our work', 'Fund.html', 'Grants, sponsorship and in-kind support', 'donate donation grant grants money sponsor funder give'],
    ['Partners', 'Partnership.html', 'Organisations we work with', 'ngo hospital company corporate ministry'],
    ['Impact and photos', 'Impact_Advocacy.html', 'What we have done, in numbers and pictures', 'results gallery pictures report achievements'],
    ['About Pius and Voices of Shujaa', 'About.html', 'Who we are and how it started', 'founder story history opalakadi'],
    ['Stories and contact', 'Stories-Contact.html', 'Call, email or book a talk', 'phone email speaker book youtube video'],
    ['Resources', 'Resources.html', 'Guides, toolkits and videos', 'video playlist toolkit'],
    ['Join the community', 'Join.html', 'Free to join on WhatsApp', 'member sign up register']
  ];
  var box = $('#search'), input = $('#search-input'), out = $('#search-results');
  function show() {
    var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    var hits = pages.filter(function (p) {
      var hay = (p[0] + ' ' + p[2] + ' ' + p[3]).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    });
    out.textContent = '';
    hits.slice(0, words.length ? 17 : 5).forEach(function (p) {
      var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span');
      a.href = p[1]; a.textContent = p[0]; s.textContent = p[2]; a.appendChild(s); li.appendChild(a); out.appendChild(li);
    });
    $('#search-status').textContent = hits.length ? '' : 'Nothing matches that. Try a shorter word, or message us on WhatsApp.';
  }
  if (box && box.showModal) {
    $$('.search-btn[data-open]').forEach(function (b) { b.addEventListener('click', function () { input.value = ''; show(); box.showModal(); input.focus(); }); });
    input.addEventListener('input', show);
    $('#search-close').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  }

  // Finder tabs
  var tabs = $$('.finder-tabs [role="tab"]');
  function pick(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      var n = tabs[(i + step + tabs.length) % tabs.length]; pick(n); n.focus();
    });
  });
  if (tabs.length) pick(tabs[0]);

  // Funding enquiry: writes an email in the visitor's own mail app; nothing is stored here
  var form = $('#fund-form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return form.elements[n].value.trim(); };
    var body = ['Name: ' + v('name'), 'Organisation: ' + (v('org') || 'Not given'), 'Interested in: ' + v('area'), 'Type of support: ' + v('kind'), '', v('message')].join('\r\n');
    var url = 'mailto:piusopalakadi024@gmail.com?subject=' + encodeURIComponent('Funding enquiry: ' + v('area')) + '&body=' + encodeURIComponent(body);
    var link = $('#fund-link'); link.href = url;
    $('#fund-done').hidden = false; $('#fund-done').focus();
    window.location.href = url;
  });

  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
})();
