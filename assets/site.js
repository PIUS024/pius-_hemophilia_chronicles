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
      var parts = $$('main h1, main p, main ~ section h2, main ~ section h3, main ~ section h4, main ~ section p, main ~ section li, main ~ section tr, main ~ section dt, main ~ section dd').filter(function (el) { return !el.closest('.toc, .next, .ask-band'); }).map(function (el) { return el.innerText.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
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

  // Guides: contents fold away on phones, and mark the part you are reading
  var toc = $('.toc');
  if (toc) {
    var links = $$('a', toc), small = window.matchMedia('(max-width: 62rem)');
    var fold = function () { toc.open = !small.matches; };
    fold(); if (small.addEventListener) small.addEventListener('change', fold);
    links.forEach(function (l) { l.addEventListener('click', function () { if (small.matches) toc.open = false; }); });
    var heads = links.map(function (l) { return document.getElementById(l.hash.slice(1)); }), wait = false;
    var mark = function () {
      wait = false; var now = 0;
      heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < innerHeight * 0.35) now = i; });
      links.forEach(function (l, i) { if (i === now) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    };
    mark(); addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(mark); } }, { passive: true });
  }

  // Ready-made words: copy them into a message or a letter
  if (navigator.clipboard) $$('.script-box').forEach(function (b) {
    var t = $('p', b).innerText.replace(/^You say:\s*/, '').replace(/\s+/g, ' ').trim(), c = document.createElement('button');
    c.type = 'button'; c.className = 'btn btn-outline'; c.textContent = 'Copy these words';
    c.addEventListener('click', function () { navigator.clipboard.writeText(t).then(function () { c.textContent = 'Copied'; }, function () { c.textContent = 'Press and hold the words to copy'; }); });
    b.appendChild(c);
  });

  // Forms in steps: draw how far along you are
  ['step-note', 'step-count'].forEach(function (id) {
    var n = document.getElementById(id); if (!n) return;
    var draw = function () { var m = /(\d+)\D+(\d+)/.exec(n.textContent); n.classList.toggle('step-line', !!m); if (m) n.style.setProperty('--done', m[1] / m[2]); };
    draw(); new MutationObserver(draw).observe(n, { childList: true, characterData: true, subtree: true });
  });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});

  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
})();
