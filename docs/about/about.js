/* Folio landing page. Plain script, no build. Edit the three blocks below (video, team, design choices). */
(function () {
  'use strict';

  /* ---- 1. VIDEO: paste the YouTube video id (the part after v=) and the placeholder swaps itself ---- */
  var VIDEO_ID = '';   /* e.g. 'dQw4w9WgXcQ' */

  /* ---- 2. TEAM: photos go in docs/about/img/team/<id>.jpg (square, at least 600px). Until then the card shows initials.
          Replace every text marked DRAFT with your own words. role = what you did on the project. ask = a fun "ask me about". ---- */
  var TEAM = [
    { id: 'jake', name: 'Jake Querin', initials: 'JQ', buddy: '07', tilt: '-1.5deg',
      role: 'DRAFT: your role', line: 'DRAFT: one or two warm sentences about why you cared about this project.', ask: 'DRAFT: something fun to ask you about',
      url: 'https://www.linkedin.com/in/jake-querin-238054173/' },
    { id: 'sam', name: 'Samantha Orr', initials: 'SO', buddy: '05', tilt: '1.2deg',
      role: 'DRAFT: your role', line: 'DRAFT: one or two warm sentences about why you cared about this project.', ask: 'DRAFT: something fun to ask you about',
      url: 'https://www.linkedin.com/in/samantha-orr-386584269/' },
    { id: 'lauren', name: 'Lauren Martin', initials: 'LM', buddy: '03', tilt: '-1deg',
      role: 'DRAFT: your role', line: 'DRAFT: one or two warm sentences about why you cared about this project.', ask: 'DRAFT: something fun to ask you about',
      url: 'https://www.linkedin.com/in/lauren-martin-b1701b267/' },
    { id: 'amber', name: 'Amber Baiden', initials: 'AB', buddy: '09', tilt: '1.5deg',
      role: 'DRAFT: your role', line: 'DRAFT: one or two warm sentences about why you cared about this project.', ask: 'DRAFT: something fun to ask you about',
      url: 'https://www.linkedin.com/in/amber-baiden/' }
  ];

  /* ---- 3. DESIGN CHOICES (flip cards) ---- */
  var WHY = [
    ['Privacy', 'The plant is only for the teen', 'It never shows in the clinic portal or the adult view. Progress should feel like theirs, not a score someone else reads.', 'Teens told us they did not want a readiness marker in front of their doctor.'],
    ['Safety', 'No glucose numbers, ever', 'Folio never charts or shows glucose, and the plant is never tied to A1C. Pumps and sensors already log it.', 'We did not want a growing plant to feel like a grade on a bad day.'],
    ['Kindness', 'Nothing ever shrinks', 'Plants and stickers only grow. Missed weeks do not peel anything off.', 'Skills you earned stay earned.'],
    ['Trust', 'A person signs off, in person', 'Skills are checked by a paediatric team member in Visit mode, who also hears the teen\'s own view first.', 'Our research said a human conversation matters more than a tick box.'],
    ['Speed', 'The ER sees what matters first', 'Allergies, insulin, devices, emergency contact and the teen\'s own words come first. No level numbers, no drafts.', 'A busy clinician has seconds, not minutes.'],
    ['Control', 'The teen decides who sees what', 'A consent screen opens every adult view, every open is logged, and the teen controls what family can see.', 'Consent is how you hand over a life, not just a file.']
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* scroll reveal, with a small stagger inside each section */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.querySelector('#count')) countUp(); } });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' }) : null;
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
      var p = Math.min((t - t0) / 1400, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* nav: progress bar and active link */
  var bar = $('#bar'), links = $$('.nav-links a');
  function onScroll() {
    var h = document.documentElement, p = h.scrollTop / Math.max(h.scrollHeight - h.clientHeight, 1);
    bar.style.width = (p * 100) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (io) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('main section[id]').forEach(function (s) { so.observe(s); });
  }

  /* hero mascot eyes follow the pointer a little */
  var pup = $('.hero .mascot-pupils');
  if (pup && !reduce) {
    pup.style.animation = 'none';
    addEventListener('pointermove', function (e) {
      var x = (e.clientX / innerWidth - .5) * 3, y = (e.clientY / innerHeight - .5) * 1.6;
      pup.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
    }, { passive: true });
  }

  /* surface tabs (arrow keys, roving tabindex) */
  var tabs = $$('#surf-tabs [role=tab]');
  function pick(t, focus) {
    tabs.forEach(function (b) {
      var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      $('#' + b.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  /* Maya's story steps, with a gentle auto-advance until the visitor takes over */
  var stage = $('#stage'), steps = $$('.step'), auto = null, cur = 0;
  function go(i) {
    cur = i; stage.dataset.i = i;
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); if (k === i) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
  }
  steps.forEach(function (s) { s.addEventListener('click', function () { clearInterval(auto); go(+s.dataset.i); }); });
  if (!reduce && io) {
    var sio = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !auto) auto = setInterval(function () { go((cur + 1) % 3); }, 5500);
      if (!es[0].isIntersecting && auto) { clearInterval(auto); auto = null; }
    }, { threshold: .5 });
    sio.observe(stage);
    stage.addEventListener('pointerdown', function () { sio.disconnect(); clearInterval(auto); });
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
  function pad(n) { return ('0' + n).slice(-2); }
  garden.innerHTML = LV.map(function (l, i) {
    return '<button class="pl" type="button" aria-pressed="false" data-i="' + i + '" aria-label="Level ' + (i + 1) + ', ' + esc(l[1]) + '"><img src="../shared/img/plants/' + pad(i + 1) + '.jpg" alt="" loading="lazy" width="120" height="120"><i>' + (i + 1) + '</i></button>';
  }).join('');
  function showLevel(i) {
    var l = LV[i];
    $$('.pl', garden).forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
    lv.innerHTML = '<img src="../shared/img/plants/' + pad(i + 1) + '.jpg" alt="' + esc(l[1]) + ' plant with a face" width="140" height="140">' +
      '<div><p class="meta">Level ' + (i + 1) + ' · ' + esc(l[0]) + '</p><h3>' + esc(l[1]) + ': ' + esc(l[2]) + '</h3><p class="quote">' + esc(l[3]) + '</p></div>';
  }
  garden.addEventListener('click', function (e) { var b = e.target.closest('.pl'); if (b) showLevel(+b.dataset.i); });
  showLevel(4);

  /* phone: load the live app only when asked */
  var go1 = $('#phone-go');
  go1.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = '../app/'; f.title = 'Folio teen app prototype'; f.loading = 'lazy';
    $('#phone').replaceChildren(f);
  });

  /* video: placeholder until VIDEO_ID is set */
  if (VIDEO_ID) {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(VIDEO_ID) + '?rel=0';
    f.title = 'Folio demo video'; f.loading = 'lazy'; f.allowFullscreen = true;
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    $('#video-box').replaceChildren(f);
  }

  /* flip cards */
  $('#flips').innerHTML = WHY.map(function (w) {
    return '<button class="flip" type="button" aria-pressed="false"><span class="flip-in">' +
      '<span class="face front"><span class="tag">' + esc(w[0]) + '</span><span><h3>' + esc(w[1]) + '</h3></span><span class="tap">Flip for the reason</span></span>' +
      '<span class="face back"><span class="tag">Why</span><p>' + esc(w[2]) + '</p><p><b>' + esc(w[3]) + '</b></p></span></span></button>';
  }).join('');
  $('#flips').addEventListener('click', function (e) {
    var b = e.target.closest('.flip'); if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  });
  if (reduce) $('#flips').classList.add('reduce');

  /* team. If a photo file is missing, the card falls back to initials. */
  $('#team-grid').innerHTML = TEAM.map(function (p) {
    var draft = function (s) { return /^DRAFT/.test(s) ? ' todo' : ''; };
    return '<article class="person reveal" style="--tilt:' + p.tilt + '">' +
      '<div class="photo"><span class="initials" aria-hidden="true">' + esc(p.initials) + '</span>' +
      '<img src="img/team/' + p.id + '.jpg" alt="Photo of ' + esc(p.name) + '" width="400" height="400" loading="lazy" onerror="this.remove()">' +
      '<span class="buddy"><img src="../shared/img/plants/' + p.buddy + '.jpg" alt="" width="120" height="120" loading="lazy"></span></div>' +
      '<h3>' + esc(p.name) + '</h3><p class="role' + draft(p.role) + '">' + esc(p.role) + '</p>' +
      '<p class="' + draft(p.line).trim() + '">' + esc(p.line) + '</p>' +
      '<div class="ask' + draft(p.ask) + '"><b>Ask me about</b>' + esc(p.ask) + '</div>' +
      '<a class="li" href="' + p.url + '" target="_blank" rel="noopener" aria-label="Connect with ' + esc(p.name) + ' on LinkedIn (opens in a new tab)"><svg class="ic"><use href="#i-in"/></svg>Say hi on LinkedIn</a></article>';
  }).join('');

  watch();
})();
