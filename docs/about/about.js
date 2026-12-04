/* Folio landing page. Plain script, no build. The three blocks below are the parts you are most likely to edit. */
(function () {
  'use strict';

  /* ---- 1. VIDEO: paste the YouTube video id (the part after v=) and the placeholder swaps itself ---- */
  var VIDEO_ID = 'nD6aBt5Yau4';

  /* ---- 2. TEAM. Photos live in docs/about/img/team/<id>.jpg. buddy = which level plant sits beside each person. ---- */
  var TEAM = [
    { id: 'jake', name: 'Jake Querin', first: 'Jake', email: 'jtquerin@uwaterloo.ca', initials: 'JQ', buddy: '07', tilt: '-1.5deg', url: 'https://www.linkedin.com/in/jake-querin-238054173/' },
    { id: 'sam', name: 'Samantha Orr', first: 'Sam', email: 's5orr@uwaterloo.ca', initials: 'SO', buddy: '05', tilt: '1.2deg', url: 'https://www.linkedin.com/in/samantha-orr-386584269/' },
    { id: 'lauren', name: 'Lauren Martin', first: 'Lauren', email: 'l9martin@uwaterloo.ca', initials: 'LM', buddy: '03', tilt: '-1deg', url: 'https://www.linkedin.com/in/lauren-martin-b1701b267/' },
    { id: 'amber', name: 'Amber Baiden', first: 'Amber', email: 'abaiden@uwaterloo.ca', initials: 'AB', buddy: '09', tilt: '1.5deg', url: 'https://www.linkedin.com/in/amber-baiden/' }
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
  var IMG = 'img/plants/';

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
    if (!reduce) el.textContent = 0;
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
    { age: 'Age 15', label: 'Practises', kind: 'plant', plant: '03', alt: 'Clover plant with a face', h: 'Practice between visits',
      p: 'Now at Level 3, Maya sees that "Giving my insulin" is still marked "With help". Reminders and learning resources help her practise, and her plant grows a leaf. Nothing ever shrinks.',
      chips: [['Giving my insulin: with help', 0], ['Reminders on', 1]] },
    { age: 'Age 16', label: 'Signed off', kind: 'stamp', h: 'A person signs it off, in person',
      p: 'At a routine visit her clinician reviews her progress, asks her to show the skill, and confirms Level 4. Maya opens the app and sees her new level and what comes next.', chips: [] },
    { age: 'Age 17', label: 'The ER visit', kind: 'card', h: 'The ER already knows her',
      p: 'Alone in an emergency department with a diabetes emergency, Maya taps her Folio card at reception. The doctor reads her own words, her contacts and what she can do on her own, before walking in.', chips: [], link: true }
  ];
  var stage = $('#stage'), stepsEl = $('#steps'), cur = 0, auto = null;
  stepsEl.innerHTML = STORY.map(function (s, i) {
    return '<li><button class="step' + (i ? '' : ' on') + '" type="button" data-i="' + i + '"><b>' + (i + 1) + '</b><span>' + esc(s.age) + ' · ' + esc(s.label) + '</span></button></li>';
  }).join('');
  function art(s) {
    if (s.kind === 'plant') return '<div class="plant-grow"><img src="' + IMG + s.plant + '.jpg" alt="' + esc(s.alt) + '" width="200" height="200"></div>';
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

  /* Levels: three progress styles, all drawn from the real Folio data (data.js and the sticker art from the app). */
  var F = window.Folio;
  var BEST = ['L1-03', 'L1-04', 'L2-03', 'L3-03', 'L4-01', 'L4-02', 'L5-01', 'L5-02', 'L6-01', 'L7-02', 'L9-02', 'L10-04'];
  var lvstage = $('#lvstage'), lvMode = 'plants', pick = { plants: 4, levels: 4, stickers: 'L5-01' };
  var STATUS = [['On my own', 'ok'], ['On my own', 'ok'], ['With help', 'info'], ['Learning', 'warn']];
  function paraTrim(t, n) { return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t; }
  function plantsView() {
    var i = pick.plants, L = F.LEVELS[i], pl = L.plant;
    return '<div class="garden" role="group" aria-label="Choose a level">' + F.LEVELS.map(function (l, k) {
      return '<button class="pl" type="button" aria-pressed="' + (k === i) + '" data-i="' + k + '" aria-label="Level ' + (k + 1) + ', ' + esc(l.plant.name) + '"><img src="' + IMG + pad(k + 1) + '.jpg" alt="" loading="lazy" width="120" height="120"><i>' + (k + 1) + '</i></button>';
    }).join('') + '</div>' +
      '<div class="lv-card"><img src="' + IMG + pad(i + 1) + '.jpg" alt="' + esc(pl.name) + ' plant with a face" width="140" height="140"><div><p class="meta">Level ' + (i + 1) + ' · ' + esc(pl.name) + '</p><h3>' + esc(pl.nick) + '</h3><p class="quote">' + esc(pl.trait) + '</p><p class="small">' + esc(pl.story) + '</p><p class="small muted">This plant arrives when Level ' + (i + 1) + ' is signed off. Nothing ever shrinks.</p></div></div>';
  }
  function stickersView() {
    var sid = pick.stickers, sp = F.Stickers.spec(sid), sk = F.SKILL_BY_ID[sid], mat = F.Stickers.MATERIALS[sp.material];
    return '<div class="sheet" role="group" aria-label="Choose a sticker">' + BEST.map(function (id, k) {
      var s2 = F.Stickers.spec(id);
      return '<button class="stk" type="button" aria-pressed="' + (id === sid) + '" data-id="' + id + '" style="--r:' + (((k * 7) % 9) - 4) + 'deg" aria-label="' + esc(s2.name) + ', Level ' + F.levelOfSkill(id) + '">' + F.Stickers.art(s2, { px: 104 }) + '</button>';
    }).join('') + '</div>' +
      '<div class="lv-card stk-card"><div class="stk-big">' + F.Stickers.art(sp, { px: 168, label: sp.name }) + '</div><div><p class="meta">Level ' + sk.level + ' sticker · ' + esc(mat.name) + '</p><h3>' + esc(sp.name) + '</h3><p class="quote">' + esc(sp.story) + '</p><p class="small"><b>Earned for:</b> ' + esc(sk.name) + '. ' + esc(sk.can) + '</p><p class="small muted">' + esc(sp.detail || mat.finish) + '. A sticker is yours for good once you earn it.</p></div></div>' +
      '';
  }
  function levelsView() {
    var i = pick.levels, L = F.LEVELS[i], pips = '';
    for (var k = 1; k <= 10; k++) pips += '<i class="' + (k <= i + 1 ? 'on' : '') + '"></i>';
    return '<div class="lvchips" role="group" aria-label="Choose a level">' + F.LEVELS.map(function (l, k) {
      return '<button class="lvc" type="button" aria-pressed="' + (k === i) + '" data-i="' + k + '"><b>' + (k + 1) + '</b><span>' + esc(l.name) + '</span></button>';
    }).join('') + '</div>' +
      '<div class="lv-card lvl"><div><p class="meta">Level ' + (i + 1) + ' of 10 · ' + esc(L.name) + '</p><div class="pips" role="img" aria-label="Level ' + (i + 1) + ' of 10">' + pips + '</div><h3>' + esc(L.goal) + '</h3><p class="small">' + esc(L.intro) + '</p></div>' +
      '<ul class="skl">' + L.skills.map(function (s, k) {
        return '<li><div><b>' + esc(s.name) + '</b><span class="small muted">' + esc(s.can) + '</span></div><span class="pill ' + STATUS[k][1] + '">' + STATUS[k][0] + '</span></li>';
      }).join('') + '</ul></div>';
  }
  function drawLevels() { lvstage.dataset.m = lvMode; lvstage.innerHTML = lvMode === 'plants' ? plantsView() : lvMode === 'stickers' ? stickersView() : levelsView(); }
  if (F && F.LEVELS && F.Stickers) {
    drawLevels();
    $('#lv-mode').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; lvMode = b.dataset.m;
      $$('#lv-mode button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      drawLevels();
    });
    lvstage.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('pl')) pick.plants = +b.dataset.i;
      else if (b.classList.contains('lvc')) pick.levels = +b.dataset.i;
      else if (b.classList.contains('stk')) pick.stickers = b.dataset.id; else return;
      drawLevels();
      var again = lvstage.querySelector('[aria-pressed="true"]'); if (again) again.focus({ preventScroll: true });
    });
  }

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

  /* flip cards: the big ideas, in plain marketing words */
  var WHY = [
    ['Skills, not scores', 'Growth you can see', 'Ten levels, forty skills, one goal at a time. Teens practise real things, and every win is theirs to keep.'],
    ['Their story', 'In their own words', 'A teen writes how they want to be cared for, and every new clinician reads it first.'],
    ['Zero extra work', 'Fits the visits you already have', 'Clinicians confirm skills in person, during routine appointments, with as little added work as possible.'],
    ['Always with you', 'A card that travels', 'Tap it, scan it or type its ID. The right information opens up wherever care happens next.'],
    ['Made to enjoy', 'A plant, stickers or just levels', 'Teens pick the style that feels like them. Progress only ever goes up.'],
    ['Trust built in', 'Private by design', 'Teens decide who sees what, every view is logged, and nothing beyond emergency basics is shown without the teen\'s okay.']
  ];
  var fl = $('#flips');
  fl.innerHTML = WHY.map(function (w) {
    return '<button class="flip" type="button" aria-pressed="false"><span class="flip-in">' +
      '<span class="face front"><span class="tag">' + esc(w[0]) + '</span><h3>' + esc(w[1]) + '</h3><span class="tap">Flip for the reason</span></span>' +
      '<span class="face back"><span class="tag">Why</span><p>' + esc(w[2]) + '</p></span></span></button>';
  }).join('');
  fl.addEventListener('click', function (e) { var b = e.target.closest('.flip'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
  if (reduce) fl.classList.add('reduce');

  /* team: photo, plant buddy that says hi, LinkedIn. If a photo is missing the card shows initials. */
  $('#team-grid').innerHTML = TEAM.map(function (p) {
    return '<article class="person reveal" style="--tilt:' + p.tilt + '">' +
      '<div class="photo"><span class="initials" aria-hidden="true">' + esc(p.initials) + '</span>' +
      '<img src="img/team/' + p.id + '.jpg" alt="Photo of ' + esc(p.name) + '" width="600" height="600" loading="lazy" onerror="this.remove()">' +
      '<span class="buddy" aria-hidden="true"><img src="' + IMG + p.buddy + '.jpg" alt="" width="120" height="120" loading="lazy"><em class="bubble">Hi, I\'m ' + esc(p.first) + '!</em></span></div>' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<div class="links">' +
      '<a class="li" href="' + p.url + '" target="_blank" rel="noopener" aria-label="Say hi to ' + esc(p.name) + ' on LinkedIn (opens in a new tab)"><svg class="ic"><use href="#i-in"/></svg>LinkedIn</a>' +
      '<a class="li li-mail" href="mailto:' + p.email + '" aria-label="Email ' + esc(p.name) + ' at ' + esc(p.email) + '"><svg class="ic"><use href="#i-mail"/></svg>Email ' + esc(p.first) + '</a></div></article>';
  }).join('');

  /* closing: ten plants grow left to right */
  $('#grow').innerHTML = Array.apply(null, Array(10)).map(function (_, i) {
    return '<img style="--i:' + i + ';--w:' + (46 + i * 9) + 'px" src="' + IMG + pad(i + 1) + '.jpg" alt="" width="120" height="120" loading="lazy">';
  }).join('');

  /* mobile menu */
  var nt = $('#nav-toggle'), nl = $('#nav-links');
  function menu(open) { nt.setAttribute('aria-expanded', open); nl.classList.toggle('open', open); }
  nt.addEventListener('click', function () { menu(nt.getAttribute('aria-expanded') !== 'true'); });
  nl.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  watch();
})();
