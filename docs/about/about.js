/* Folio landing page. Plain script, no build. The three blocks below are the parts you are most likely to edit. */
(function () {
  'use strict';

  /* ---- 1. VIDEO: paste the YouTube video id (the part after v=) and the placeholder swaps itself ---- */
  var VIDEO_ID = '';   /* e.g. 'dQw4w9WgXcQ' */

  /* ---- 2. TEAM. Photos live in docs/about/img/team/<id>.jpg. buddy = which level plant sits beside each person. ---- */
  var TEAM = [
    { id: 'jake', name: 'Jake Querin', first: 'Jake', initials: 'JQ', buddy: '07', tilt: '-1.5deg', url: 'https://www.linkedin.com/in/jake-querin-238054173/' },
    { id: 'sam', name: 'Samantha Orr', first: 'Sam', initials: 'SO', buddy: '05', tilt: '1.2deg', url: 'https://www.linkedin.com/in/samantha-orr-386584269/' },
    { id: 'lauren', name: 'Lauren Martin', first: 'Lauren', initials: 'LM', buddy: '03', tilt: '-1deg', url: 'https://www.linkedin.com/in/lauren-martin-b1701b267/' },
    { id: 'amber', name: 'Amber Baiden', first: 'Amber', initials: 'AB', buddy: '09', tilt: '1.5deg', url: 'https://www.linkedin.com/in/amber-baiden/' }
  ];

  /* ---- 3. QUOTES from our interviews (identified by role only, as our participants consented) ---- */
  var QUOTES = [
    ['“My first appointment was booked for me and like that’s it.”', 'Young adult with Type 1 diabetes, on moving to adult care'],
    ['“After the transfer, 100% of the responsibility fell on me.”', 'Young adult with Type 1 diabetes'],
    ['“Nobody can remember all the details of their health care.”', 'Paediatrician'],
    ['“Collapsing it and synthesizing it… into something that a busy family doctor can actually use.”', 'Paediatrician, on what a handoff needs to be'],
    ['“That’s all we need.”', 'Nurse, on hearing about a quick patient summary']
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var IMG = '../shared/img/plants/';

  /* scroll reveal, with a small stagger */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.querySelector('#count')) countUp(); } });
  }, { threshold: .12, rootMargin: '0px 0px -5% 0px' }) : null;
  function watch() {
    $$('.reveal').forEach(function (el, i) {
      el.style.setProperty('--d', (i % 4) * 90 + 'ms');
      if (io) io.observe(el); else el.classList.add('in');
    });
  }

  /* 47% counter */
  var counted = false;
  function countUp() {
    if (counted) return; counted = true;
    var el = $('#count'), to = +el.dataset.to;
    if (reduce) { el.textContent = to; return; }
    var t0 = performance.now();
    (function tick(t) {
      var p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* nav: progress bar and active link */
  var bar = $('#bar'), links = $$('.nav-links a');
  function onScroll() {
    var h = document.documentElement;
    bar.style.width = (h.scrollTop / Math.max(h.scrollHeight - h.clientHeight, 1) * 100) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (io) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('main section[id]').forEach(function (s) { so.observe(s); });
  }

  /* hero mascot eyes follow the pointer */
  var pup = $('.hero .mascot-pupils');
  if (pup && !reduce) {
    pup.style.animation = 'none';
    addEventListener('pointermove', function (e) {
      pup.setAttribute('transform', 'translate(' + ((e.clientX / innerWidth - .5) * 3).toFixed(2) + ' ' + ((e.clientY / innerHeight - .5) * 1.6).toFixed(2) + ')');
    }, { passive: true });
  }

  /* quotes: rotate, pause when the visitor picks one */
  var qs = $('#q-stage'), qd = $('#q-dots'), qi = 0, qt = null;
  qd.innerHTML = QUOTES.map(function (q, i) { return '<button type="button" aria-label="Quote ' + (i + 1) + ' of ' + QUOTES.length + '" aria-pressed="false" data-i="' + i + '"></button>'; }).join('');
  function showQuote(i) {
    qi = i;
    qs.innerHTML = '<blockquote class="q"><p>' + esc(QUOTES[i][0]) + '</p><footer>' + esc(QUOTES[i][1]) + '</footer></blockquote>';
    $$('button', qd).forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
  }
  qd.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; clearInterval(qt); qt = null; showQuote(+b.dataset.i); });
  showQuote(0);
  if (!reduce && io) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && qt === null && !qs.dataset.held) qt = setInterval(function () { showQuote((qi + 1) % QUOTES.length); }, 6000);
      if (!es[0].isIntersecting && qt) { clearInterval(qt); qt = null; }
    }, { threshold: .4 }).observe(qs);
  }
  qd.addEventListener('click', function () { qs.dataset.held = '1'; });

  /* surface tabs (arrow keys, roving tabindex) */
  function tabset(root, onPick) {
    var tabs = $$('[role=tab]', root);
    function pick(t, focus) {
      tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      if (focus) t.focus();
      onPick(t);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    return pick;
  }
  tabset($('#surf-tabs'), function (t) {
    $$('#surf-tabs ~ .surf [role=tabpanel]').forEach(function (p) { p.hidden = p.id !== t.getAttribute('aria-controls'); });
  });

  /* Maya's story: four moments, from the MVP scenario. Auto-advances until the visitor takes over. */
  var STORY = [
    { age: 'Age 13', label: 'Joins Folio', kind: 'plant', plant: '01', alt: 'Tiny sprout plant with a face', h: 'Her clinician enrols her',
      p: 'At a routine visit, Dr. Okafor introduces Folio and enrols Maya with her parent\'s consent. Maya opens the app for the first time and sees her Level 1 starting point and the skills she will work toward.',
      chips: [['Level 1 starting point', 1], ['Her first skills', 0]] },
    { age: 'Age 15', label: 'Practises', kind: 'plant', plant: '04', alt: 'Mini cactus plant with a face', h: 'Practice between visits',
      p: 'Now at Level 4, Maya sees that "Manage my insulin" is still marked "With help". Reminders and learning resources help her practise, and her plant grows a leaf. Nothing ever shrinks.',
      chips: [['Manage my insulin: with help', 0], ['Reminders on', 1]] },
    { age: 'Age 16', label: 'Signed off', kind: 'stamp', h: 'A person signs it off, in person',
      p: 'At a routine visit her clinician reviews her progress, asks her to show the skill, and confirms Level 5. Maya opens the app and sees her new level and what comes next.', chips: [] },
    { age: 'Age 17', label: 'The ER visit', kind: 'card', h: 'The ER already knows her',
      p: 'Alone in an emergency department with a diabetes emergency, Maya taps her Folio card at reception. The doctor reads her own words, her contacts and what she can do on her own, before walking in.', chips: [], link: true }
  ];
  var stage = $('#stage'), stepsEl = $('#steps'), cur = 0, auto = null;
  stepsEl.innerHTML = STORY.map(function (s, i) {
    return '<li><button class="step' + (i ? '' : ' on') + '" type="button" data-i="' + i + '"><b>' + (i + 1) + '</b><span>' + esc(s.age) + ' · ' + esc(s.label) + '</span></button></li>';
  }).join('');
  function art(s) {
    if (s.kind === 'plant') return '<div class="plant-grow"><img src="' + IMG + s.plant + '.jpg" alt="' + esc(s.alt) + '" width="160" height="160"></div>';
    if (s.kind === 'stamp') return '<div class="stamp-wrap"><svg class="stamp-star" aria-hidden="true"><use href="#star"/></svg><span class="stamp-text">Signed off</span></div>';
    return '<div class="tapcard"><div class="tc-front"><span class="wordmark"><img class="wm-cream" src="../shared/img/logo/folio-wordmark-cream.png" alt="" width="269" height="197"><svg class="wm-star"><use href="#star"/></svg></span><small>Folio ID</small></div><i class="ripple"></i><i class="ripple r2"></i></div>';
  }
  function go(i) {
    cur = i; var s = STORY[i];
    $$('.step', stepsEl).forEach(function (b, k) { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    stage.innerHTML = '<div class="scene">' + art(s) + '<div class="scene-copy"><p class="meta">' + esc(s.age) + '</p><h3>' + esc(s.h) + '</h3><p>' + esc(s.p) + '</p>' +
      (s.chips.length ? '<div class="skills">' + s.chips.map(function (c) { return '<span class="sk' + (c[1] ? ' on' : '') + '">' + (c[1] ? '<svg class="ic"><use href="#i-check"/></svg>' : '') + esc(c[0]) + '</span>'; }).join('') + '</div>' : '') +
      (s.link ? '<a class="btn btn-sm" href="../card/?demo=1&p=p1" target="_blank" rel="noopener">See what the ER sees <svg class="ic"><use href="#i-ext"/></svg></a>' : '') + '</div></div>';
  }
  stepsEl.addEventListener('click', function (e) { var b = e.target.closest('.step'); if (!b) return; clearInterval(auto); auto = 0; go(+b.dataset.i); });
  go(0);
  if (!reduce && io) {
    var sio = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && auto === null) auto = setInterval(function () { go((cur + 1) % STORY.length); }, 6500);
      if (!es[0].isIntersecting && auto) { clearInterval(auto); auto = null; }
    }, { threshold: .5 });
    sio.observe(stage);
  }

  /* levels garden. Names and goals match Folio's level system (docs/shared/js/data.js). */
  var LV = [
    ['Observer', 'Tiny sprout', 'Learn your condition', 'Curious, a bit sleepy, asks what everything is'],
    ['Learner', 'Seedling', 'Know your daily routine', 'Asks why about everything, likes a routine'],
    ['Participant', 'Clover', 'Use your insulin and devices', 'Hands-on and a little bit lucky, but mostly practised'],
    ['Contributor', 'Mini cactus', 'Balance food and activity', 'Tough on the outside, plans every snack'],
    ['Partner', 'Succulent', 'Handle highs, lows and sick days', 'Calm in a storm, always keeps a backup'],
    ['Manager', 'Fern', 'Speak up and book your visits', 'Unfurls slowly, then speaks up'],
    ['Leader', 'Monstera', 'Fit diabetes into your life', 'Big leaves, big plans, fits in anywhere'],
    ['Navigator', 'Palm', 'Run your supplies, records and coverage', 'Travels well and always knows where the supplies are'],
    ['Planner', 'Pine', 'Take charge of privacy and consent', 'Evergreen, private and very good at boundaries'],
    ['Owner', 'Giant oak', 'Move to adult care and own it', 'Deep roots, wide shade, room for everyone']
  ];
  var garden = $('#garden'), lv = $('#lv');
  garden.innerHTML = LV.map(function (l, i) {
    return '<button class="pl" type="button" aria-pressed="false" data-i="' + i + '" aria-label="Level ' + (i + 1) + ', ' + esc(l[1]) + '"><img src="' + IMG + pad(i + 1) + '.jpg" alt="" loading="lazy" width="120" height="120"><i>' + (i + 1) + '</i></button>';
  }).join('');
  function showLevel(i) {
    var l = LV[i];
    $$('.pl', garden).forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
    lv.innerHTML = '<img src="' + IMG + pad(i + 1) + '.jpg" alt="' + esc(l[1]) + ' plant with a face" width="140" height="140">' +
      '<div><p class="meta">Level ' + (i + 1) + ' · ' + esc(l[0]) + '</p><h3>' + esc(l[1]) + ': ' + esc(l[2]) + '</h3><p class="quote">' + esc(l[3]) + '</p></div>';
  }
  garden.addEventListener('click', function (e) { var b = e.target.closest('.pl'); if (b) showLevel(+b.dataset.i); });
  showLevel(4);

  /* before / after */
  var ba = $('#ba');
  $('#ba-seg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('#ba-seg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    ba.dataset.v = b.dataset.v;
  });

  /* ---- Try it: one device frame, three roles, loaded only when asked ---- */
  var DEMO = {
    app: { src: '../app/', kind: 'phone', title: 'Folio teen app prototype',
      steps: ['Tap around Maya\'s Home and see her plant and goals.', 'Open Levels to see what she is working on.', 'Look for Run my care, her reminders and supplies.'] },
    portal: { src: '../', kind: 'laptop', title: 'Folio care team portal prototype',
      steps: ['Open Maya R. from the patient list and start a visit.', 'Review her skills, write one note, and sign her off.', 'Then jump back to step 1. Maya sees her new level.'] },
    card: { src: '../card/?demo=1&p=p1', kind: 'phone', title: 'Folio adult care view prototype',
      steps: ['Read the short consent screen, then continue.', 'Find her allergies, insulin and her own words.', 'Spot what she can do on her own and where she may need support.'] }
  };
  var dev = $('#dev'), screen = $('#dev-screen'), loadEl = $('#dev-load'), openA = $('#dev-open'), chal = $('#challenge'), frames = {};
  /* The prototype remembers who is signed in per browser. Seed Maya and Dr. Okafor once so the embeds open straight on the story. */
  function seedDemo() {
    try {
      var set = function (k, v) { if (localStorage.getItem(k) === null) localStorage.setItem(k, v); };
      set('folio.app.setup', 'teen'); set('folio.app.pid', 'p1'); set('folio.portal.user', 'u1');
    } catch (e) {}
  }
  function fit() {
    if (dev.dataset.kind !== 'laptop') { dev.style.removeProperty('--k'); return; }
    dev.style.setProperty('--k', (screen.clientWidth / 1280).toFixed(4));
  }
  new ResizeObserver(fit).observe(screen);
  function showDemo(k) {
    var d = DEMO[k]; seedDemo();
    $('#demo-stage').dataset.k = k; dev.dataset.kind = d.kind; fit();
    chal.innerHTML = '<p class="eyebrow">Try this</p><ol>' + d.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
    openA.href = d.src;
    Object.keys(frames).forEach(function (n) { frames[n].hidden = n !== k; });
    if (!frames[k]) {
      var f = document.createElement('iframe');
      f.title = d.title; f.src = d.src; f.className = 'f-' + k;
      f.addEventListener('load', function () { loadEl.hidden = true; });
      frames[k] = f; screen.appendChild(f); loadEl.hidden = false;
    } else loadEl.hidden = true;
  }
  var pickDemo = tabset($('#demo-tabs'), function (t) { showDemo(t.dataset.k); });
  var demoStarted = false;
  function startDemo() { if (demoStarted) return; demoStarted = true; showDemo('app'); }
  if (io) new IntersectionObserver(function (es) { if (es[0].isIntersecting) startDemo(); }, { rootMargin: '200px' }).observe($('#demo-stage')); else startDemo();
  chal.innerHTML = '<p class="eyebrow">Try this</p><ol>' + DEMO.app.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';

  /* video: placeholder until VIDEO_ID is set */
  if (VIDEO_ID) {
    var vf = document.createElement('iframe');
    vf.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(VIDEO_ID) + '?rel=0';
    vf.title = 'Folio demo video'; vf.loading = 'lazy'; vf.allowFullscreen = true;
    vf.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    $('#video-box').replaceChildren(vf);
  }

  /* flip cards: each choice, and the evidence behind it (MVP report) */
  var WHY = [
    ['Clarity', 'No level numbers in the adult view', 'Classmates playing doctors could not tell a 3 from a 4. The view now says what Maya can do on her own, what she is still working on, and where she may need support.'],
    ['Voice', 'Her own words come first', 'Testers wanted a quick summary with the patient\'s own words at the top. It is now the first thing a clinician reads.'],
    ['Workflow', 'Sign-off happens in visits that already exist', 'A family doctor warned against extra paperwork. A nurse said sign-off builds on assessments clinicians already complete. So Folio adds only a final sign-off.'],
    ['Portability', 'A card that travels with her', 'A nurse described patients who arrive at the ER unable to share their history. The young adult we spoke with said a card "would be helpful".'],
    ['Trust', 'Every note says who wrote it', 'Classmates kept asking whether Maya or her doctors wrote each item. Labels keep her voice and the care team\'s guidance apart.'],
    ['Motivation', 'A plant that grows with her', 'Our early sketches had a plant, and we dropped it. The young adult we interviewed brought it back, and showed little interest in pins. Nothing ever shrinks.'],
    ['Real life', 'Practical skills, not just confidence', 'The hardest part of her own move was logistics: booking appointments, blood work, supplies. So levels include planning skills, not only speaking up.'],
    ['Focus', 'Type 1 diabetes first', 'Our instructor told us to prove it with one condition. A paediatrician called complex care "such a tiny little group".']
  ];
  var fl = $('#flips');
  fl.innerHTML = WHY.map(function (w) {
    return '<button class="flip" type="button" aria-pressed="false"><span class="flip-in">' +
      '<span class="face front"><span class="tag">' + esc(w[0]) + '</span><h3>' + esc(w[1]) + '</h3><span class="tap">Flip for the reason</span></span>' +
      '<span class="face back"><span class="tag">Why</span><p>' + esc(w[2]) + '</p></span></span></button>';
  }).join('');
  fl.addEventListener('click', function (e) { var b = e.target.closest('.flip'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
  if (reduce) fl.classList.add('reduce');

  /* research timeline */
  var TL = [
    ['Secondary research', 'Short programs and readiness scores did not predict who would transfer well.', 'We designed levels that teach skills over several years, confirmed by a clinician, instead of a one-time quiz.'],
    ['Instructor critique', 'Show exactly what gets lost in the handoff, prove it with one condition, and make it appeal to kids.', 'We focused on Type 1 diabetes and explored card shapes, levels and pins.'],
    ['Clinician interviews', 'A busy family doctor needs a one-pager, not a whole chart. Lost cards and separate websites would get in the way.', 'The profile now opens with name, age and diagnoses, with notes on triggers and who helps make big decisions.'],
    ['Classroom testing', 'Six classmates, playing doctors, could not read "Level 4 of 10" and wanted a quick summary.', 'We replaced level numbers with plain statements of what the patient can do.'],
    ['A young adult with Type 1', 'The hardest part of moving to adult care was logistics. Her mom quietly handled tasks she never saw.', 'We are building planning skills, learning content and a visual that grows with progress.'],
    ['Follow-up review', 'She found the key information first, listed what Maya can do alone, and rated it 4 out of 5 for ease.', 'Next: test with practising clinicians and with teens.']
  ];
  $('#tl').innerHTML = TL.map(function (t, i) {
    return '<li><span class="tl-n">' + (i + 1) + '</span><div><h3>' + esc(t[0]) + '</h3><p><b>We learned:</b> ' + esc(t[1]) + '</p><p><b>So we:</b> ' + esc(t[2]) + '</p></div></li>';
  }).join('');

  /* team: photo, plant buddy that says hi, LinkedIn. If a photo is missing the card shows initials. */
  $('#team-grid').innerHTML = TEAM.map(function (p) {
    return '<article class="person reveal" style="--tilt:' + p.tilt + '">' +
      '<div class="photo"><span class="initials" aria-hidden="true">' + esc(p.initials) + '</span>' +
      '<img src="img/team/' + p.id + '.jpg" alt="Photo of ' + esc(p.name) + '" width="600" height="600" loading="lazy" onerror="this.remove()">' +
      '<span class="buddy" aria-hidden="true"><img src="' + IMG + p.buddy + '.jpg" alt="" width="120" height="120" loading="lazy"><em class="bubble">Hi, I\'m ' + esc(p.first) + '!</em></span></div>' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<a class="li" href="' + p.url + '" target="_blank" rel="noopener" aria-label="Say hi to ' + esc(p.name) + ' on LinkedIn (opens in a new tab)"><svg class="ic"><use href="#i-in"/></svg>Say hi on LinkedIn</a></article>';
  }).join('');

  watch();
})();
