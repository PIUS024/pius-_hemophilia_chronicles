/* Find your next brave step. Nothing here is saved or sent. */
(function () {
  var form = document.getElementById('step-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var steps = Array.prototype.filter.call(form.children, function (n) { return n.tagName === 'FIELDSET'; });
  var at = 0, built = '';
  var IDEAS = {
    pain: ['write down my last bleed or crisis to show my clinic', 'save my clinic\u2019s number where my family can find it', 'ask my clinic one question I have been keeping to myself'],
    tell: ['tell one person I trust about my condition', 'practise one sentence that explains my condition', 'send someone a short guide instead of explaining it all'],
    school: ['tell one teacher or manager what helps me', 'write down one change that would make my day easier', 'ask a friend to share notes when I am away'],
    future: ['write down one thing I still want to do', 'ask someone older with my condition how they managed', 'find out one fact about something that worries me'],
    alone: ['send a message to one friend', 'ask for a peer session', 'join the community on WhatsApp']
  };
  var GUIDE = {
    pain: ['What\'s_haemo.html', 'Read about bleeds and treatment'], tell: ['Stigma&misconceptions.html', 'Read about stigma and myths'],
    school: ['Self_advocacy_skills.html', 'Read about speaking up'], future: ['Mental_health&coping.html', 'Read about worry and coping'],
    alone: ['Family_dynamics.html', 'Read about family life']
  };
  var MATTERS = { 'My family': 'My family matters', 'My health': 'My health matters', 'My faith': 'My faith matters', 'Making my own choices': 'Making my own choices matters' };
  function picked(n) { var e = form.querySelector('[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function fail(t) { $('step-error').textContent = t; $('step-error').hidden = !t; }
  function show(i, move) {
    at = i; fail('');
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    $('step-count').textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
    $('step-back').hidden = i === 0;
    $('step-next').textContent = i === steps.length - 1 ? 'Show my step' : 'Next';
    if (move) steps[i].querySelector('legend').focus();
  }
  function ideas() {
    var w = picked('worry');
    if (built === w) return;
    built = w; $('step-ideas').textContent = '';
    IDEAS[w].forEach(function (t) {
      var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
      l.className = 'check'; i.type = 'radio'; i.name = 'idea'; i.value = t;
      s.textContent = t.charAt(0).toUpperCase() + t.slice(1); l.append(i, s); $('step-ideas').append(l);
    });
  }
  function swap(el) { form.hidden = true; el.hidden = false; el.focus(); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (at === 0) {
      if (!picked('worry')) return fail('Choose the one that is hardest right now.');
      if (picked('worry') === 'unsafe') return swap($('step-unsafe'));
      ideas(); return show(1, true);
    }
    if (at === 1) return picked('value') ? show(2, true) : fail('Choose the one that matters most.');
    var own = form.own.value.trim().replace(/[.\s]+$/, '').replace(/^I will /i, ''), step = own || picked('idea');
    if (!step) return fail('Choose a step or write your own.');
    if (!picked('when')) return fail('Choose when you will do it.');
    fail('');
    var v = picked('value');
    $('step-text').textContent = (MATTERS[v] || v + ' matters') + ' to me. When ' + picked('when') + ', I will ' + step + '.';
    var g = GUIDE[picked('worry')]; $('step-guide').href = g[0].replace('&', '%26'); $('step-guide').textContent = g[1];
    $('step-status').textContent = '';
    swap($('step-done'));
  });
  form.own.addEventListener('input', function () { var c = form.querySelector('[name=idea]:checked'); if (c && form.own.value.trim()) c.checked = false; });
  form.addEventListener('change', function (e) { if (e.target.name === 'idea') form.own.value = ''; });
  $('step-back').addEventListener('click', function () { show(at - 1, true); });
  document.querySelectorAll('[data-again]').forEach(function (b) {
    b.addEventListener('click', function () { form.reset(); built = ''; $('step-text').textContent = ''; $('step-unsafe').hidden = $('step-done').hidden = true; form.hidden = false; show(0, true); });
  });
  $('step-share').addEventListener('click', function () {
    var t = $('step-text').textContent, say = function (m) { $('step-status').textContent = m; };
    if (navigator.share) return navigator.share({ text: t }).catch(function () {});
    if (!navigator.clipboard) return say('Press and hold the words above to copy them.');
    navigator.clipboard.writeText(t).then(function () { say('Copied. Paste it somewhere you will see it.'); }, function () { say('Press and hold the words above to copy them.'); });
  });
  form.hidden = false; show(0, false);
})();
