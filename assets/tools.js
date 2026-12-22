/* Emergency card and letters. Everything stays in the page: nothing is saved or sent. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var card = $('card-form'), text = $('l-text');
  if (!card) return;
  var DO = {
    none: 'Choose a condition to see the emergency advice.',
    bleed: 'Treat first. Do not wait for scans or tests if a serious bleed is possible. Head, neck, chest or belly injury is an emergency. Call my treatment centre before giving aspirin, ibuprofen or an injection into muscle.',
    sickle: 'Urgent care needed for: fever of 38.5\u00b0C or more, chest pain, trouble breathing, severe headache, sudden weakness, a seizure, or pain that medicine at home does not control.'
  };
  function drawCard() {
    document.querySelectorAll('[data-c]').forEach(function (e) {
      var v = $(e.dataset.c).value.trim(), row = e.closest('dl > div');
      e.textContent = v || (e.dataset.c === 'c-name' ? 'Your name' : e.dataset.c === 'c-cond' ? 'Your condition' : '');
      if (row) row.hidden = !v;
    });
    var c = $('c-cond').value;
    $('em-do').textContent = DO[!c ? 'none' : c === 'Sickle cell disease' ? 'sickle' : 'bleed'];
  }
  function print(what) {
    var root = document.documentElement;
    root.classList.add('print-' + what);
    window.addEventListener('afterprint', function done() { root.classList.remove('print-' + what); window.removeEventListener('afterprint', done); });
    window.print();
  }
  card.addEventListener('input', drawCard);
  card.addEventListener('reset', function () { setTimeout(drawCard); });
  card.addEventListener('submit', function (e) { e.preventDefault(); print('card'); });

  var last = '';
  function letter() {
    var who = $('l-name').value.trim() || '[name]', c = $('l-cond').value, from = $('l-from').value.trim(), t = $('l-type').value;
    var cond = c ? c.charAt(0).toLowerCase() + c.slice(1) : '[condition]', sickle = c === 'Sickle cell disease';
    var i = !from, me = i ? 'I' : who, my = i ? 'my' : 'their', them = i ? 'me' : 'them';
    var they = i ? 'I' : 'they', have = i ? 'have' : 'has';
    var what = !c ? '[Explain the condition in one sentence.]' : sickle ? 'It can cause sudden severe pain, tiredness and infections.' : 'It means that bleeding lasts longer than usual, including inside joints.';
    var urgent = sickle ? 'If ' + they + ' ' + 'have' + ' a fever, chest pain or trouble breathing, please get ' + them + ' to hospital at once and call the contact on ' + my + ' emergency card.'
      : 'If ' + they + (i ? ' hit my' : ' hit their') + ' head or ' + 'have' + ' a serious injury, please get ' + them + ' to hospital at once and call the contact on ' + my + ' emergency card.';
    var date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    var open = { school: 'Dear Headteacher,', exam: 'Dear Headteacher,', work: 'Dear Manager,' }[t];
    var intro = (i ? 'I have ' : who + ' has ') + cond + '. ' + what;
    var ask = {
      school: 'With the right support, ' + they + ' can take part in school life. Please would you:\n\n- allow ' + them + ' to catch up on work missed for clinic visits or illness\n- agree which sports and activities are safe, using advice from ' + my + ' treatment centre\n- let ' + them + (sickle ? ' drink water and use the toilet whenever needed' : ' rest, or use ice on a joint, whenever needed') + '\n- tell ' + my + ' teachers what to do in an emergency\n- keep ' + my + ' condition private',
      exam: 'I am writing about support during national exams. Please would you:\n\n- tell me which support the exams council, KNEC, allows for ' + my + ' condition\n- tell me which medical and assessment reports you need, and the closing date\n- send the application through the school\n- agree what will happen if ' + they + ' ' + 'become' + ' ill during an exam',
      work: me + ' can do ' + my + ' job well with a few adjustments. Please would you:\n\n- allow time for clinic visits\n- allow ' + them + ' to rest or change position when needed\n- avoid tasks that ' + my + ' treatment centre says are not safe\n- tell a first aider what to do in an emergency\n- keep ' + my + ' condition private'
    }[t];
    return date + '\n\n' + open + '\n\n' + intro + '\n\n' + ask + '\n\n' + (t === 'exam' ? '' : urgent + '\n\n') + 'I can bring a letter from the treatment centre and would welcome a meeting.\n\nYours faithfully,\n' + (from || who);
  }
  function drawLetter(force) {
    if (force !== true && text.value !== last && !confirm('Replace the changes you made to the letter?')) return;
    text.value = last = letter();
  }
  $('letter-form').addEventListener('change', drawLetter);
  $('letter-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('l-print').addEventListener('click', function () { $('print-letter').textContent = text.value; print('letter'); });
  $('l-share').addEventListener('click', function () {
    var say = function (m) { $('l-status').textContent = m; };
    if (navigator.share) return navigator.share({ text: text.value }).catch(function () {});
    if (navigator.clipboard) return navigator.clipboard.writeText(text.value).then(function () { say('Copied.'); }, function () { text.select(); say('Copy the selected words.'); });
    text.select(); say('Copy the selected words.');
  });
  drawCard(); drawLetter(true);
})();
