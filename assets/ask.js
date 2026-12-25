// Ask Shujaa: people write what they need in their own words, and it finds the right page.
// The matching runs on the visitor's phone. It never answers medical questions, and serious signs come first.
// Optional AI help: put the address of backend/ask-worker.js in AI_URL. Leave it empty to keep everything on the phone.
(function () {
  var AI_URL = '';

  // [id, title, page, what is there, reply, words people use in English, Kiswahili and Sheng]
  var T = [
    ['peer', 'Talk to a peer, one to one', 'Session.html', 'Free and private, by phone or WhatsApp', 'You can talk to someone who lives with this too.', 'peer counselling counsellor counselor talk someone session appointment book listen lonely alone nobody understands isolated friend chat need help support | nahisi mpweke upweke peke yangu niko solo nataka kuongea kuzungumza mtu mshauri rika msaada nisaidie niongee na mtu'],
    ['group', 'Join the WhatsApp community', 'Support.html#join', 'Free to join', 'You can meet others who live with a blood disorder.', 'join group community whatsapp member sign up register meet others families like us | jiunge kikundi jamii kujiunga wengine watu kama mimi'],
    ['contact', 'Contact us', 'Support.html#contact', 'Call, email or book a talk', 'Here is how to reach us.', 'contact phone number call email address reach office location visit you book talk speaker invite visit school church event | piga simu nambari wasiliana barua pepe'],
    ['mentor', 'Become a peer mentor', 'Support.html#mentor', 'Training is free and takes three days', 'You can learn to support someone who is just starting.', 'become mentor volunteer train counsellor help others give back job opportunity | jitolea kujitolea mafunzo mshauri kusaidia wengine'],
    ['what', 'What is haemophilia?', "What's_haemo.html", 'Types, symptoms, diagnosis and treatment', 'Start here for the basics in plain words.', 'what is haemophilia hemophilia bleeding disorder types type a b severe mild moderate meaning explain newly diagnosed new diagnosis just found out basics factor viii ix | hemofilia ni nini ugonjwa wa damu maana eleza nimeambiwa nina'],
    ['symptoms', 'Symptoms of haemophilia', "What's_haemo.html#symptoms", 'What to look for', 'This page lists the signs to look for. A clinic can test for them.', 'symptoms signs bruise bruises bruising easily swollen swelling joint knee ankle nosebleed gums tooth circumcision how do i know do i have it | dalili michubuko kuvimba kiungo goti kutokwa na damu puani fizi tohara nitajuaje'],
    ['causes', 'What causes haemophilia', "What's_haemo.html#causes", 'How it is passed on in families', 'This explains how it runs in families.', 'cause causes why hereditary heredity inherit inherited genetic gene genes carrier carriers mother daughter son family passed on pregnancy pregnant will my baby have it children | sababu kurithi urithi mama mtoto mimba ujauzito kwa nini'],
    ['diagnosis', 'Getting a diagnosis', "What's_haemo.html#diagnosis", 'Tests that find haemophilia', 'This explains the tests. Ask your nearest hospital about them.', 'diagnosis diagnose diagnosed test tests tested blood test clotting screening check confirm lab where | kipimo vipimo kupimwa amegunduliwa nimegunduliwa pima uchunguzi maabara'],
    ['treatment', 'Treatment', "What's_haemo.html#treatment", 'How haemophilia is treated', 'This explains the kinds of treatment. Your treatment centre decides what is right for you.', 'treatment treat medicine medication drug drugs factor injection prophylaxis cure cured gene therapy emicizumab hemlibra | matibabu dawa tiba sindano kupona inatibika'],
    ['infuse', 'Patient handbook: home infusion', 'Learn.html#handbook', 'Free PDF, with emergencies, school and work', 'The handbook covers infusion at home. Learn it with your treatment centre first.', 'infuse infusion infusing self inject injecting vein needle home how to handbook manual pdf download joint bleed ice rice | kujidunga kudunga sindano mshipa nyumbani kitabu mwongozo pakua'],
    ['living', 'Daily living and staying active', "What's_haemo.html#management-lifestyle", 'Managing haemophilia day to day', 'Here are everyday tips. Ask your treatment centre which activities are safe for you.', 'exercise sport sports football gym swimming play active diet food eat eating lifestyle travel daily living safe | mazoezi mpira michezo kucheza kuogelea chakula kula lishe safari maisha ya kila siku'],
    ['mind', 'Mental health and coping', 'Mental_health&coping.html', 'Worry, low mood, pain and resilience', 'Hard days are common, and help is available.', 'sad depressed depression anxious anxiety worry worried stress stressed overwhelmed tired low mood panic angry scared afraid fear cry crying sleep mental health cope coping pain | huzuni msongo wa mawazo stress wasiwasi hofu naogopa nalia nimechoka maumivu afya ya akili niko down nimelemewa'],
    ['step', 'Find your next brave step', 'Brave_step.html', 'Three minutes to choose one small step', 'This short exercise helps you choose one small step.', 'courage brave hope motivation motivated goal goals purpose stuck confused clarity confidence future give up dream plan start again | ujasiri tumaini matumaini lengo malengo nimekwama kuchanganyikiwa maisha yangu ya baadaye'],
    ['family', 'Family life', 'Family_dynamics.html', 'For parents, partners, brothers and sisters', 'This guide is for families.', 'family parent parents mother father mum mom dad son daughter child kid baby toddler sibling brother sister caregiver carer guilt tired | familia mzazi wazazi mama baba mtoto mwanangu ndugu dada kaka mlezi kulea'],
    ['marriage', 'Marriage and relationships', 'Family_dynamics.html#marriage-partnership-challenges', 'Talking, closeness and money worries', 'This part covers relationships.', 'marriage marry married wife husband partner girlfriend boyfriend dating relationship relationships sex intimacy tell love | ndoa kuoa kuolewa mke mume mpenzi mapenzi uhusiano kuachwa'],
    ['school', 'Speaking up at school', 'Self_advocacy_skills.html#scenario-based-scripts-ready-to-use', 'Words you can use with a teacher', 'Here are words you can use with a teacher.', 'school teacher teachers headteacher principal class exam exams kcse kcpe knec university college student absent missed bullying bullied | shule mwalimu walimu mtihani darasa chuo mwanafunzi kukosa masomo wananicheka'],
    ['letter', 'Write a letter to a school or employer', 'Tools.html#letters', 'Fill in, then print or share', 'You can make a letter here in a few minutes.', 'letter write letters note school employer teacher template form print sick leave | barua andika kuandika barua ya shule mwajiri'],
    ['work', 'Speaking up at work', 'Self_advocacy_skills.html#scenario-based-scripts-ready-to-use', 'Words for an interview or employer', 'Here are words you can use at work.', 'work job jobs employer boss interview office employed employment fired career leave colleagues tell my boss | kazi ajira mwajiri bosi mdosi usaili kufutwa ofisi'],
    ['rights', 'Your rights and useful contacts', 'Self_advocacy_skills.html#know-your-rights-kenya', 'Speaking up for your care in Kenya', 'This guide covers rights and speaking up.', 'rights law insurance sha shif nhif cover cost pay afford expensive money hospital bill government disability ncpwd delay delayed factor out of stock doctor ignored refuse refused | haki bima gharama pesa ghali hospitali kulipa serikali ulemavu daktari kukataliwa'],
    ['card', 'Make an emergency card', 'Tools.html#card', 'For your wallet, school bag or car', 'Fill this in, print it and keep it with you.', 'emergency card wallet carry print medical id accident prepare allergy | kadi ya dharura mkoba kubeba chapisha'],
    ['stigma', 'Stigma and myths', 'Stigma&misconceptions.html', 'Common myths and the facts', 'Here are the facts to answer the myths.', 'stigma myth myths curse cursed witchcraft witch bewitched contagious catch infectious girls women shame laugh people say rumours discrimination treat me differently | laana uchawi kurogwa nimerogwa kuambukiza inaambukiza unyanyapaa aibu watu wanasema wanawake wasichana'],
    ['sickle', 'Sickle cell and other blood disorders', 'Support.html', 'Peer support is open to you too', 'Our peer support is open to people with sickle cell and other blood disorders.', 'sickle cell sicklecell scd crisis von willebrand vwd platelet thalassemia other blood disorder disorders | selimundu seli mundu anemia ugonjwa wa seli'],
    ['stories', 'Watch people tell their stories', 'Stories.html', 'Short videos from patients and families', 'Hear it from people who live it.', 'story stories video videos watch youtube testimony hear others knee replacement surgery experience podcast | hadithi video tazama ushuhuda kutazama upasuaji'],
    ['share', 'Tell your story', 'Stories.html#tell', 'You choose what to share', 'Your voice can help someone else.', 'tell share my own story be featured interview speak out voice record | kusimulia hadithi yangu shiriki sauti yangu'],
    ['iecho', 'iECHO learning for health workers', 'Program.html#iecho', 'Online sessions built around real cases', 'This is our learning programme for health workers.', 'echo iecho health worker nurse doctor clinician clinical officer training cme webinar learn session hcw student nursing | muuguzi mafunzo wahudumu wa afya'],
    ['prog', 'Our programmes', 'Program.html', 'Peer counselling, advocacy, iECHO and stories', 'Here is everything we do.', 'programmes programs program services what do you do activities camp projects | miradi huduma mnafanya nini kambi'],
    ['fund', 'Fund our work', 'Fund.html', 'Grants, sponsorship and in-kind support', 'Thank you. Here is how funding works.', 'fund funding donate donation grant grants sponsor sponsorship money give partner partnership company csr donor invest mpesa contribute | changa mchango kuchangia fadhili ufadhili toa pesa'],
    ['impact', 'Impact and photos', 'Impact_Advocacy.html', 'Results in numbers and pictures', 'Here is the work so far.', 'impact results numbers photos pictures gallery achievements evidence proof reached | matokeo picha mafanikio'],
    ['review', '2026 partner review', 'Review_2026.html', 'Cohorts, case conferences and priorities', 'This is our review for partners.', 'review report annual 2026 cohort cohorts partner navigation plan 2027 strategy | ripoti mwaka'],
    ['about', 'About Pius and Voices of Shujaa', 'About.html', 'Who we are and how it started', 'Meet the person who started this.', 'about who pius opalakadi founder history shujaa organisation team started | nani mwanzilishi kuhusu historia'],
    ['learn', 'All guides', 'Learn.html', 'Everything to read, download and watch', 'All our guides are here.', 'guides guide learn read information resources education topics download psycho education | jifunze soma habari elimu miongozo'],
    ['sw', 'Taarifa kwa Kiswahili', 'Kiswahili.html', 'Maelezo mafupi na jinsi ya kupata msaada', 'Ukurasa huu ni wa Kiswahili.', 'swahili kiswahili language translate | kiswahili lugha tafsiri soma kwa kiswahili']
  ];

  var STOP = {};
  'a an the i im ive am are is was be been my me mine we us our you your it its this that these those of to in on at for from with and or but so if do does did can could would should will have has had get got want about please how what when where who which there here not dont cant no yes any some more very just really like need ya wa za la na ni kwa katika au lakini hii hiyo huu huo yangu wangu nina niko mimi wewe sisi je ama kama sana tu bado hi hello hey habari sasa niaje nataka ningependa naomba people use much big keep keeps getting tell someone something thing things'.split(' ').forEach(function (w) { STOP[w] = 1; });

  function clean(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function stem(w) { return w.length > 5 ? w.replace(/(ings|ing|ies|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w; }
  function words(s) { return clean(s).split(' ').filter(function (w) { return w && !STOP[w]; }).map(stem); }
  // Small spelling slips: how many letters differ
  function slips(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var p = [], pp, c, i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { c = [i]; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (pp && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } pp = p; p = c; }
    return p[b.length];
  }

  var seen = {}, sw = {};
  var topics = T.map(function (t) {
    var bag = {}, half = t[5].split('|');
    words(t[1] + ' ' + t[3]).forEach(function (w) { bag[w] = 1.25; });
    words(half.join(' ')).forEach(function (w) { bag[w] = bag[w] || 1; });
    words(half[1] || '').forEach(function (w) { sw[w] = 1; });
    Object.keys(bag).forEach(function (w) { seen[w] = (seen[w] || 0) + 1; });
    return { id: t[0], title: t[1], url: t[2], about: t[3], reply: t[4], bag: bag };
  });
  function weight(w) { return Math.log(1 + T.length / (seen[w] || 1)); }

  function find(text) {
    var q = words(text).filter(function (w, i, a) { return a.indexOf(w) === i; });
    // Nearly every question mentions the condition, so let the other words decide
    var telling = q.filter(function (w) { return !/^(ha?emophilia|hemofilia|blood|disorder|damu|ugonjwa)$/.test(w); });
    if (telling.some(function (w) { return seen[w]; })) q = telling;
    if (!q.length) return { hits: [], sure: false };
    var total = 0, best = q.map(function (w) { return seen[w] ? weight(w) : 0; });
    var scored = topics.map(function (t) {
      var sum = 0;
      q.forEach(function (w, i) {
        var top = 0, as = w;
        if (t.bag[w]) top = t.bag[w];
        else if (w.length > 3) Object.keys(t.bag).forEach(function (k) {
          var v = 0, d;
          if (k.length > 3 && (k.indexOf(w) === 0 || w.indexOf(k) === 0)) v = 0.8;
          else if (!seen[w] && w.length > 4 && k.length > 3) { d = slips(w, k); if (d === 1 || (d === 2 && w.length > 7)) v = 0.7; }
          if (v > top) { top = v; as = k; }
        });
        if (top) { sum += top * weight(as); best[i] = Math.max(best[i], weight(as)); }
      });
      return { t: t, s: sum };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    if (!scored.length) return { hits: [], sure: false };
    best.forEach(function (b) { total += b || 1.5; });
    var hi = scored[0].s;
    return { hits: scored.filter(function (x) { return x.s > hi * 0.45; }).slice(0, 4).map(function (x) { return x.t; }), sure: hi / total > 0.4 };
  }

  // Serious signs are looked for first, before anything else happens with the words
  var HARM = new RegExp('\\b(' + [
    'suicid\\w*|sucid\\w*|suside',
    'kill(ing)? (my|him|her|them)\\s?sel\\w*',
    '(end|ending|ended|finish) (my|it|this|the) ?(all|life|pain|everything)?( all)?$',
    '(end|ending) (my life|it all|everything)',
    '(take|taking|took) (my|his|her|their) (own )?life',
    '(want|wanna|going|ready|wish|rather|like|hope|plan\\w*|try\\w*|tried) (to |i could |i would )?(die|be dead|dying|disappear|never wake up|not wake up|not exist)',
    'wish i (was|were|had) (dead|never\\w*|not)',
    'better off (dead|without me)',
    '(would|will) (miss me|care if i)',
    'if i (was|were|am) (gone|dead)',
    '(dont|do not|no longer|not) (want|wanna|wish) (to )?(live|be alive|be here|exist|wake up)',
    '(no|any|a) (reason|point) (to|in|of) (live|living|life|going on)',
    'life (is|has) (not worth|no meaning|meaningless|pointless|worthless)|not worth living',
    '(cant|cannot|can not) (go on|take it|do this|live like this|carry on|cope)( anymore| any more| any longer| with life|$)',
    'tired of (living|life|being alive)|(give|giving|given) up on life|done with life',
    '(hurt|harm|cut|hurting|harming|cutting|burn|burning|starv\\w+) (my|him|her|them)\\s?sel\\w*',
    'self ?harm\\w*', 'never wake up|(dont|do not|cant|cannot) see (the|a|any) (point|reason|future)|what is the point of (living|life|going on)', '(happier|better|easier|fine) (off )?without me|(a |such a )?burden (to|on) (everyone|everybody|my family|them)|nobody (needs|wants|loves) me', '(cut|cuts|cutting|burn|burning|slit\\w*) (my|his|her|their) (own )?(arms?|wrists?|legs?|skin|body)|pills to (end|die|sleep forever)', '(afadhali|bora|heri|ningependa|natamani) (ni|ku)?(nife|kufa|nikufe|fa)|mzigo kwa|(sitaki|sitaki tena|hataki) (tena )?kuishi|\\w*kata tamaa (ya|na) maisha|kujimaliza', '(think|thinking|thoughts?|dream\\w*) (about|of) (death|dying)|no hope left|(want|wish) it to be over|life is not worth',
    'not safe|unsafe|in danger',
    'overdos\\w*|(drink|drank|took|swallow\\w*) (poison|all (my|the|his|her) (pills|tablets|medicine|drugs))|hang(ing)? (my|him|her)\\s?sel\\w*',
    '(beats?|beating|raped?|abus(es|ed|ing)) me|threaten\\w* to kill',
    '\\w*(ji(ua|ue|uwa|nyonga|nyonge|dhuru|toa uhai|maliza|malize))',
    '\\w*(taka|tamani|heri|bora) (ku)?(fa|kufa|nife|nikufe)',
    '(sitaki|hataki|sioni|hakuna) (kuishi|haja ya kuishi|sababu ya kuishi)',
    'nimechoka (na|kuishi)( maisha)?|maisha (haina|hayana) (maana|haja)|sina (haja ya kuishi|sababu ya kuishi)',
    '(kunywa|amekunywa|nimekunywa|nikunywe) sumu'
  ].join('|') + ')\\b');
  var URGENT = new RegExp('\\b(' + [
    'bleeding (now|a lot|badly|heavily|for|since|all|again|inside|from|everywhere|so|too|very|nonstop|non stop)',
    '(is|am|are|keeps?|im|hes|shes|still|been|started|wont stop|cant stop) bleeding',
    '(wont|not|doesnt|isnt|never|cant|cannot) (be )?stop\\w*',
    '(stop|control) (the |this |his |her |my )?bleeding',
    '(heavy|serious|severe|bad|big) (bleed\\w*|injury|accident)',
    'lost (a lot of|too much|much) blood|losing blood|(lot|lots|pool|full) of blood|blood (everywhere|is coming|coming|keeps|all over|wont)|(nose ?bleed|nosebleed|bleed|gums?) \\w* ?(for|since|wont|keeps?) ', 'confus\\w*|(fell|fallen|falling|thrown|knocked) (down|off|from|out)|hit by|crash\\w*|run over|after (a |the )?fall', '(hit|banged|bumped|knocked) (the |his |her |my )?head|bleed\\w* (has )?(started|start|come|came|back)|(hawezi|siwezi) (kutembea|kusimama|kuongea)|ameanguka', 'fever of|has (a )?fever|ana homa',
    '(hit|hurt|knocked|injured|banged|bumped|cracked|landed on|fell on|bang) (my|his|her|the|their|on)( the| his| her)? ?head|head (injury|hurts|trauma|bump|swollen|swelling)|hit (on|in) the head',
    '(severe|worst|bad|terrible|sudden) headache',
    'unconscious|passed out|faint\\w*|collaps\\w*|seizure\\w*|convuls\\w*|fits|(not|wont|isnt|cant|doesnt|never) (wak\\w*|respond\\w*|mov\\w* (his|her|my))( up)?',
    '(vomit\\w*|cough\\w*( up)?|spit\\w*( up)?|throwing up|pee\\w*|urinat\\w*|passing) blood|blood in (the |my |his |her )?(urine|stool|vomit|pee|poop|eye)|black stool',
    '(cant|cannot|can not|hard to|trouble|difficulty|struggling to|not) breath\\w*|short\\w* of breath|chest (pain|hurts)|(neck|throat|tongue) (is )?(swell\\w*|swollen|bleed\\w*)',
    'accident|emergency|ambulance|hot fever|high fever|stroke|sudden weakness|cant see|lost (his|her|my) sight',
    '(crisis|pain) (is )?(very|so|too|really|unbearable|extreme|severe|worse|now)( painful| bad| much| severe| strong)?|(severe|extreme|unbearable|terrible|worst) (pain|crisis)|very painful',
    '\\w*(tokwa|toka|vuja) (na )?damu',
    'damu (nyingi|haikomi|haiishi|inatoka|imekataa|haikati|haisimami|inamwagika|inavuja)',
    '(me|na|li)?\\w*(umia|umiza|gonga|gongwa) (kwa )?kichwa|kichwa (kinauma|kimeumia|kimevimba|inauma)( sana)?|anguk\\w* (na )?kichwa',
    '\\w*(zimia|zirai)|dharura|ajali|degedege',
    'maumivu (makali|mengi|makubwa)|\\w*uma sana',
    '(hawezi|siwezi|hapumui|anashindwa) (ku)?(pumua|amka)|hapumui|homa kali|(ana|na)?tapika damu|kifua kina\\w*'
  ].join('|') + ')\\b');
  function alarm(text) { var c = clean(text).replace(/\bwhat (is|are) (a )?bleeding\b/g, ''); return HARM.test(c) ? 'harm' : URGENT.test(c) && !/\b(emergency (card|letter)|kadi ya dharura|stop bullying|accident (insurance|cover)|confused about)\b/.test(c) ? 'urgent' : ''; }
  function swahili(text) { var w = clean(text).split(' '), n = w.filter(function (x) { return sw[stem(x)] || /^(ni|na|ana|wana|tuna|una|ku|mna|sita|hata)[a-z]{4,}$/.test(x) || /^(yangu|wangu|kwa|nina|niko|sana|katika)$/.test(x); }).length; return n / w.length >= 0.5; }

  window.AskShujaa = { find: find, alarm: alarm, swahili: swahili, topics: topics };

  var box = document.getElementById('search'), input = document.getElementById('search-input');
  if (!box || !box.showModal) return;
  var out = document.getElementById('search-results'), say = document.getElementById('search-status'), chips = document.getElementById('ask-chips'), urgent = document.getElementById('ask-urgent');
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function row(t, cls) {
    var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span');
    if (cls) li.className = cls;
    a.href = t.url; a.textContent = t.title; s.textContent = t.about; a.appendChild(s); li.appendChild(a);
    a.addEventListener('click', function () { box.close(); });
    return li;
  }
  var run = 0, shown = '';
  function answer() {
    var text = input.value.trim(), kind = alarm(text), kiswahili = text && swahili(text), r = find(text);
    run++;
    out.textContent = ''; chips.hidden = !!text; urgent.hidden = !kind;
    // Only redraw the warning when it changes, so screen readers don't repeat it at every letter
    if (kind + kiswahili !== shown) urgent.textContent = '';
    if (kind && kind + kiswahili !== shown) {
      var h = document.createElement('strong'), p = document.createElement('p'), a = document.createElement('a');
      if (kind === 'harm') {
        h.textContent = kiswahili ? 'Hauko peke yako. Zungumza na mtu sasa.' : 'You matter. Please talk to someone now.';
        p.textContent = kiswahili ? 'Kenya Red Cross hujibu bila malipo kwa 1199. Ukiwa hatarini, nenda hospitali iliyo karibu.' : 'The Kenya Red Cross answers free on 1199. If you are in danger, go to your nearest hospital.';
        a.href = 'tel:1199'; a.textContent = kiswahili ? 'Piga 1199' : 'Call 1199'; a.className = 'btn';
        urgent.append(h, p, a);
      } else {
        h.textContent = kiswahili ? 'Nenda hospitali iliyo karibu sasa.' : 'Go to your nearest hospital now.';
        p.textContent = kiswahili ? 'Usingoje ikiwa damu haikomi, kichwa kimeumia au maumivu ni makali.' : 'Don’t wait if a bleed is serious or won’t stop, the head is hurt, or the pain is severe.';
        urgent.append(h, p);
      }
    }
    shown = kind + kiswahili;
    if (!text) { say.textContent = ''; return; }
    if (kind === 'harm') { say.textContent = ''; out.append(row(topics[0])); return; }
    if (!r.hits.length) {
      say.textContent = kiswahili ? 'Sijapata ukurasa unaofaa. Unaweza kuzungumza nasi.' : 'I couldn’t find a page for that. A person can help you.';
      out.append(row(kiswahili ? topics[topics.length - 1] : topics[0]), row(topics[2]));
    } else {
      say.textContent = kind ? (kiswahili ? 'Baadaye, hizi zinaweza kusaidia.' : 'Afterwards, these may help.') : !r.sure ? (kiswahili ? 'Labda mojawapo ya hizi itakusaidia.' : 'I’m not certain, but one of these may help.') : kiswahili ? 'Nadhani hii itakusaidia.' : r.hits[0].reply;
      r.hits.slice(0, kind ? 2 : 4).forEach(function (t, i) { out.append(row(t, i || !r.sure || kind ? '' : 'top')); });
      if (kiswahili && !r.hits.some(function (t) { return t.id === 'sw'; })) out.append(row(topics[topics.length - 1]));
    }
    if (AI_URL && !kind && !r.sure) offer(text);
  }
  // AI is asked only when the visitor chooses it, and it can only point to pages in the list above
  function offer(text) {
    var li = document.createElement('li'), b = document.createElement('button'), mine = run;
    b.type = 'button'; b.className = 'btn btn-outline'; b.textContent = 'Let AI look for me';
    var n = document.createElement('small'); n.textContent = 'This sends your question to our AI helper. Leave out names and numbers.';
    li.append(b, n); out.append(li);
    b.addEventListener('click', function () {
      b.disabled = true; b.textContent = 'Looking…';
      fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: text.slice(0, 300) }) }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        if (mine !== run) return;
        var hits = (d.pages || []).map(function (id) { return topics.filter(function (t) { return t.id === id; })[0]; }).filter(Boolean);
        out.textContent = ''; say.textContent = hits.length ? hits[0].reply : 'I couldn’t find a page for that. A person can help you.';
        (hits.length ? hits : [topics[0], topics[2]]).forEach(function (t, i) { out.append(row(t, i || !hits.length ? '' : 'top')); });
      }).catch(function () { if (mine === run) { b.textContent = 'The AI helper isn’t available. Try other words.'; } });
    });
  }
  function open(text) { input.value = text || ''; answer(); if (!box.open) box.showModal(); input.focus(); }
  all('[data-open]').forEach(function (b) { b.addEventListener('click', function () { open(''); }); });
  all('[data-ask]').forEach(function (b) { b.addEventListener('click', function () { open(b.dataset.ask); }); });
  all('.ask-bar').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); open(f.querySelector('input').value); }); });
  input.addEventListener('input', answer);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var a = !urgent.hidden ? urgent.querySelector('a') : out.querySelector('a'); if (a) a.focus(); } });
  document.getElementById('search-close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  answer();
})();
