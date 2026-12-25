// The site has moved: send visitors from the old GitHub address to the same page at the new one
if (location.hostname === 'pius024.github.io' && navigator.onLine) location.replace('https://voicesofshujaa.or.ke/' + location.pathname.replace(/^\/pius-_hemophilia_chronicles\/?/, '').replace(/^index\.html$/, '') + location.search + location.hash);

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
    ["2026 partner review", "Review_2026.html", "Cohorts, case conferences and priorities", "annual report review partner funder cohort iecho echo navigation team results"],
    ["Find your next brave step", "Brave_step.html", "Clarity, what matters and one small step", "courage clarity alignment values purpose hope motivation goal fear confidence"],
    ["Make an emergency card", "Tools.html#card", "For your wallet, school bag or car", "wallet emergency card hospital treat first allergy print"],
    ["Write a letter to a school or employer", "Tools.html#letters", "Ready to print or share", "letter template script school work employer exam kcse knec toolkit"],
    ["Ask for a peer session", "Session.html", "Free and private, by phone or WhatsApp", "peer counselling counsellor talk book appointment help support"],
    [
        "What is haemophilia?",
        "What's_haemo.html",
        "Types, symptoms, diagnosis and treatment",
        "hemophilia bleeding factor viii ix newly diagnosed inherited"
    ],
    [
        "Patient handbook",
        "Learn.html#handbook",
        "Free PDF: infusion, emergencies, school and work",
        "download infuse infusion home joint bleed"
    ],
    [
        "Psycho-education guide",
        "Learn.html#guide",
        "Free PDF to download and share",
        "download mental counselling"
    ],
    [
        "Mental health and coping",
        "Mental_health&coping.html",
        "Worry, low mood, pain and resilience",
        "anxiety depression stress sad counselling suicide help"
    ],
    [
        "Family life",
        "Family_dynamics.html",
        "For parents, partners and siblings",
        "mother father child caregiver marriage"
    ],
    [
        "Speaking up for your care",
        "Self_advocacy_skills.html",
        "Words to use at school, work and hospital",
        "rights letter exam insurance sha nhif script advocacy"
    ],
    [
        "Stigma and myths",
        "Stigma&misconceptions.html",
        "Common myths and the facts",
        "curse witchcraft girls women"
    ],
    [
        "All guides",
        "Learn.html",
        "Everything to read, download and watch",
        "resources education topics"
    ],
    [
        "Talk to a peer",
        "Support.html",
        "One to one, WhatsApp group or in person",
        "peer support counselling counseling mentor help"
    ],
    [
        "Join the community",
        "Support.html#join",
        "Free to join on WhatsApp",
        "member sign up register"
    ],
    [
        "Contact us",
        "Support.html#contact",
        "Call, email or book a talk",
        "phone email speaker"
    ],
    [
        "Stories",
        "Stories.html",
        "Watch people tell their own stories",
        "video youtube knee surgery sickle cell"
    ],
    [
        "Programmes",
        "Program.html",
        "Peer counselling, advocacy, iECHO and stories",
        "echo iecho training health worker clinician"
    ],
    [
        "Fund our work",
        "Fund.html",
        "Grants, sponsorship and in-kind support",
        "donate donation grants money sponsor funder give partner"
    ],
    [
        "Impact and photos",
        "Impact_Advocacy.html",
        "What we have done, in numbers and pictures",
        "results gallery report"
    ],
    [
        "About Pius and Voices of Shujaa",
        "About.html",
        "Who we are and how it started",
        "founder story history opalakadi"
    ],
    [
        "Kiswahili",
        "Kiswahili.html",
        "Taarifa muhimu kwa Kiswahili",
        "swahili msaada damu hemofilia"
    ]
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

  // Phone bar: mark the page you are on
  $$('.thumb-bar a').forEach(function (l) { if (l.pathname === location.pathname) l.setAttribute('aria-current', 'page'); });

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

  // Join form: opens WhatsApp with the message written; nothing is stored here
  var join = $('#join-form');
  if (join) join.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return join.elements[n].value.trim(); };
    var url = 'https://wa.me/254793321773?text=' + encodeURIComponent(['Hi Pius, I would like to join Voices of Shujaa.', 'Name: ' + v('name'), 'Phone: ' + v('phone'), 'I am: ' + v('role'), 'County: ' + v('county')].join('\n'));
    $('#join-link').href = url;
    $('#join-done').hidden = false; $('#join-done').focus();
    window.location.href = url;
  });

  // Videos play on the page, and load nothing from YouTube until someone presses play
  var player = $('#player'), frame = $('#player-frame');
  if (player && player.showModal) {
    $$('[data-video]').forEach(function (l) {
      l.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + l.dataset.video + '?autoplay=1&rel=0';
        f.title = l.textContent.trim(); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.textContent = ''; frame.appendChild(f); player.showModal();
      });
    });
    player.addEventListener('close', function () { frame.textContent = ''; });
    $('#player-close').addEventListener('click', function () { player.close(); });
  }

  // Share: the phone's own share sheet, or WhatsApp where there isn't one
  $$('.share-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var link = $('link[rel="canonical"]').href;
      if (navigator.share) navigator.share({ title: document.title, url: link }).catch(function () {});
      else window.open('https://wa.me/?text=' + encodeURIComponent(document.title + ' ' + link), '_blank', 'noopener');
    });
  });

  // Learn page filter
  var chips = $$('.chips button');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
      $$('#guides li').forEach(function (li) { li.hidden = !!c.dataset.filter && li.dataset.for.split(' ').indexOf(c.dataset.filter) < 0; });
    });
  });

  // Guides: larger text (remembered) and read aloud
  var big = $('#bigger');
  var foot = $('.site-footer .share-btn');
  if (!big && foot) { // guides have their own button; other pages get one in the footer
    big = document.createElement('button'); big.type = 'button'; big.className = 'btn btn-outline'; big.id = 'bigger'; big.textContent = 'Larger text';
    foot.after(' ', big);
  }
  function size(on) { document.documentElement.classList.toggle('big-text', on); if (big) big.setAttribute('aria-pressed', String(on)); }
  var saved = false; try { saved = localStorage.getItem('big-text') === '1'; } catch (e) {}
  size(saved);
  if (big) big.addEventListener('click', function () {
    var on = !document.documentElement.classList.contains('big-text'); size(on);
    try { localStorage.setItem('big-text', on ? '1' : '0'); } catch (e) {}
  });
  var listen = $('#listen');
  if (listen && 'speechSynthesis' in window) {
    var talking = false, run = 0;
    var stop = function () { run++; talking = false; speechSynthesis.cancel(); listen.textContent = 'Listen to this page'; };
    listen.hidden = false;
    listen.addEventListener('click', function () {
      if (talking) return stop();
      // One short piece at a time: some phones cut off long speech
      var parts = $$('main h1, main p, main ~ section h2, main ~ section h3, main ~ section h4, main ~ section p, main ~ section li, main ~ section tr').map(function (el) { return el.innerText.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      var mine = ++run; talking = true; listen.textContent = 'Stop listening';
      (function next(i) {
        if (mine !== run) return;
        if (i >= parts.length) return stop();
        var u = new SpeechSynthesisUtterance(parts[i]); u.lang = 'en-GB';
        u.onend = function () { next(i + 1); }; u.onerror = function () { if (mine === run) stop(); };
        speechSynthesis.speak(u);
      })(0);
    });
    window.addEventListener('pagehide', function () { speechSynthesis.cancel(); });
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});

  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
})();
