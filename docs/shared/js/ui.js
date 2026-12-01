/* Folio UI kit: safe templating, icons, small components, modal, toast and a tiny hash-router app. */
(function (F) {
  var ROOT_SRC = document.currentScript ? document.currentScript.src : location.href;
  /* ---------- Safe templating: interpolations are escaped unless they came from h`` ---------- */
  function Safe(s) { this.s = s; }
  Safe.prototype.toString = function () { return this.s; };
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function val(x) {
    if (x == null || x === false || x === true) return '';
    if (x instanceof Safe) return x.s;
    if (Array.isArray(x)) return x.map(val).join('');
    return esc(x);
  }
  function h(st) { var o = st[0]; for (var i = 1; i < arguments.length; i++) o += val(arguments[i]) + st[i]; return new Safe(o); }
  var raw = function (s) { return new Safe(s); };

  /* ---------- Icons (stroke, 24 grid) ---------- */
  var P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5.5 5.5 0 0 1 5.5 5.3"/>',
    visit: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4"/>',
    plus: 'M12 5v14M5 12h14',
    card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    levels: 'M3 20h5v-5h5v-5h5V5h3',
    log: '<path d="M5 3h10l4 4v14H5z"/><path d="M9 12h6M9 16h6M9 8h3"/>',
    chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    team: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
    message: 'M4 5h16v11H9l-5 4z',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    back: 'M19 12H5M11 6l-6 6 6 6',
    ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
    nfc: 'M8 8a6 6 0 0 1 0 8M12 5.5a10 10 0 0 1 0 13M16 3a14 14 0 0 1 0 18',
    qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h3v3h-3zM19 14v6M14 20h3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    edit: 'M4 20h4L19 9l-4-4L4 16z',
    trash: 'M5 7h14M10 4h4M7 7l1 13h8l1-13',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    refresh: 'M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5',
    x: 'M6 6l12 12M18 6L6 18',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    /* v4 status icons (Lucide shapes, 2px stroke) */
    sprout: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.3l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15"/>',
    alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    circlecheck: '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    /* Level system v2: sticker icons (Lucide-style shapes, 2px stroke) */
    drop: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/>',
    star: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z',
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    food: '<path d="M12 7c-1-2-3-3-5-2.500C4 5.500 3.500 9 4.500 12.500 5.500 16 8 20 10 20c1 0 1.500-.5 2-.5s1 .5 2 .5c2 0 4.500-4 5.500-7.500C20.500 9 20 5.500 17 4.500 15 4 13 5 12 7z"/><path d="M12 7c0-2 1-3.500 3-4"/>',
    moon: 'M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z',
    pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9.500 9.500l5 5"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    thermo: '<path d="M14 14.800V5a2 2 0 0 0-4 0v9.800a4 4 0 1 0 4 0z"/><path d="M12 10v7"/>',
    bag: '<rect x="4" y="8" width="16" height="13" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2M4 13h16"/>'
  };
  function ic(name, size) {
    var p = P[name] || '', body = p.charAt(0) === '<' ? p : '<path d="' + p + '"/>';
    size = size || 20;
    return raw('<svg class="ic" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>');
  }

  /* ---------- Brand: red star, stacked-card mark, wordmark ---------- */
  /* Where shared assets live, worked out from this script's own address so it works from the portal, app and card */
  var ASSET = (function () { try { var c = document.currentScript && document.currentScript.src; if (c) return c.replace(/js\/ui\.js.*$/, 'img/'); } catch (e) {} return 'shared/img/'; })();
  F.ASSET = ASSET;
  /* The brand star (v4 star.svg): eight rounded arms. Red is for the star and the mascot only. */
  var STAR_PATH = 'M0 -24V24M-24 0H24M-16.97 -16.97L16.97 16.97M16.97 -16.97L-16.97 16.97';
  function star(size, cls) {
    size = size || 18;
    return raw('<svg class="star ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="-30 -30 60 60" aria-hidden="true" focusable="false"><path d="' + STAR_PATH + '" stroke="#CE3B3B" stroke-width="11" stroke-linecap="round" fill="none"/></svg>');
  }
  /* The Levels mark (v4 levels-mark-dark.svg): four stacked tiles and the star */
  function mark(size, light) {
    size = size || 40;
    var f = light ? ['#92AFD7', '#5A7684', '#395B50', '#1F2F16', '#F0E3CE'] : ['#5A7684', '#92AFD7', '#C5D1EB', '#F0E3CE', '#1F2F16'];
    return raw('<svg class="mark" width="' + size + '" height="' + Math.round(size * 0.94) + '" viewBox="0 0 200 188" aria-hidden="true" focusable="false"><rect x="8" y="132" width="110" height="54" rx="8" fill="' + f[0] + '" stroke="' + f[4] + '" stroke-width="4"/><rect x="30" y="106" width="110" height="54" rx="8" fill="' + f[1] + '" stroke="' + f[4] + '" stroke-width="4"/><rect x="52" y="80" width="110" height="54" rx="8" fill="' + f[2] + '" stroke="' + f[4] + '" stroke-width="4"/><rect x="74" y="54" width="110" height="54" rx="8" fill="' + f[3] + '" stroke="' + f[4] + '" stroke-width="4"/><path d="M170 26V74M146 50H194M153.03 33.03L186.97 66.97M186.97 33.03L153.03 66.97" stroke="#CE3B3B" stroke-width="11" stroke-linecap="round"/></svg>');
  }
  /* The wordmark artwork with the star as the dot of the i (v4: star at left 59%, top 16%, width 15%) */
  /* Both artworks are in the markup: the cream one shows on dark surfaces and in dark mode, the ink one otherwise */
  function wordmark(cls, cream) { return h`<span class="wordmark ${cream ? 'cream' : ''} ${cls || ''}" role="img" aria-label="Folio"><img class="wm-ink" src="${ASSET + 'logo/folio-wordmark.png'}" alt="" width="269" height="197"><img class="wm-cream" src="${ASSET + 'logo/folio-wordmark-cream.png'}" alt="" width="269" height="197">${star(24, 'wm-star')}</span>`; }
  /* The mascot: the red star with a round face, cream eyes looking up and right, and a small smile.
     Teen app, the card and celebrations only. Never on clinical screens. */
  function mascot(size, cls) {
    size = size || 96;
    return raw('<svg class="mascot ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="-32 -32 64 64" aria-hidden="true" focusable="false"><g transform="rotate(-8)"><path d="' + STAR_PATH + '" stroke="#CE3B3B" stroke-width="13" stroke-linecap="round" fill="none"/></g><circle r="13.5" fill="#CE3B3B"/><circle cx="-5" cy="-2.5" r="4.4" fill="#FCF8F1"/><circle cx="5" cy="-2.5" r="4.4" fill="#FCF8F1"/><circle cx="-3.6" cy="-3.9" r="2.1" fill="#2A2420"/><circle cx="6.4" cy="-3.9" r="2.1" fill="#2A2420"/><path d="M-3.2 4.6q3.2 2.6 6.4 0" stroke="#2A2420" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>');
  }
  /* The level plant (v4 plants/01-10): one plant per level, on the sky tile, never cropped */
  var PLANT_NAMES = ['Tiny sprout', 'Seedling', 'Clover', 'Mini cactus', 'Succulent', 'Fern', 'Monstera', 'Palm', 'Pine', 'Giant oak'];
  function plantImg(level, size, cls, alt) {
    var n = Math.min(Math.max(level || 1, 1), 10);
    return h`<span class="plant-tile ${cls || ''}" style="--s:${size || 120}px"><img src="${ASSET + 'plants/' + ('0' + n).slice(-2) + '.jpg'}" alt="${alt == null ? PLANT_NAMES[n - 1] : alt}" width="${size || 120}" height="${size || 120}" loading="lazy"></span>`;
  }
  F.PLANT_NAMES = PLANT_NAMES;
  /* v4 "who can see this" chip: outlined, with an icon. Status chips are filled, privacy chips are outlined. */
  var VIS = { me: ['lock', 'Only me'], team: ['users', 'You + care team'], care: ['users', 'Care team'], future: ['send', 'Future care teams'], family: ['home', 'Family'] };
  function visChip(kind, text) { var v = VIS[kind] || VIS.team; return h`<span class="vis-chip">${ic(v[0], 14)}${text || v[1]}</span>`; }

  /* ---------- Small components ---------- */
  function lvbar(n, total) {
    total = total || 10; var s = '';
    for (var i = 1; i <= total; i++) s += '<i class="' + (i <= n ? 'on' : '') + '" style="--i:' + i + '"></i>';
    return raw('<span class="lvbar" role="img" aria-label="Level ' + n + ' of ' + total + '">' + s + '</span>');
  }
  /* Illustrated paper-cut style avatars (8 presets) and photo support */
  var AV = {
    a1: ['#C5D1EB', '#F1C9A5', '#6B3F23', 'short', '#395B50'], a2: ['#E9DCC3', '#D9A47C', '#2B1B12', 'curly', '#92AFD7'],
    a3: ['#92AFD7', '#F6D9BE', '#C98B4D', 'long', '#395B50'], a4: ['#C5D1EB', '#B97A57', '#2B1B12', 'bun', '#F0E3CE'],
    a5: ['#395B50', '#8A5A3C', '#1F2F16', 'short', '#C5D1EB'], a6: ['#E9DCC3', '#F1C9A5', '#2B1B12', 'bob', '#5A7684'],
    a7: ['#92AFD7', '#5C3B28', '#1F2F16', 'curly', '#F0E3CE'], a8: ['#C5D1EB', '#D9A47C', '#6B3F23', 'buzz', '#395B50'],
    /* The team's own characters: Sam (long dark brown), Amber (shoulder-length blonde), Lauren (long brown), Jake (blond curls, middle part) */
    a9: ['#C5D1EB', '#F6D9BE', '#3B2417', 'long', '#395B50'], a10: ['#E9DCC3', '#F6D9BE', '#E3C77E', 'bob', '#92AFD7'],
    a11: ['#92AFD7', '#F6D9BE', '#6B4630', 'long', '#F0E3CE'], a12: ['#C5D1EB', '#F4D2B8', '#CFAE62', 'curlypart', '#5A7684']
  };
  F.AVATARS = Object.keys(AV);
  function avatarSvg(id, size) {
    var c = AV[id] || AV.a1, hair = c[2], head = c[1], hs = '', back = '';
    if (c[3] === 'long') back = '<rect x="18" y="20" width="28" height="34" rx="13" fill="' + hair + '"/>';
    if (c[3] === 'bob') back = '<rect x="18.5" y="20" width="27" height="22" rx="10" fill="' + hair + '"/>';
    if (c[3] === 'bun') back = '<circle cx="32" cy="13" r="6" fill="' + hair + '"/>';
    if (c[3] === 'curly' || c[3] === 'curlypart') back = '<g fill="' + hair + '"><circle cx="22" cy="24" r="6"/><circle cx="32" cy="18" r="7"/><circle cx="42" cy="24" r="6"/><circle cx="24" cy="30" r="5"/><circle cx="40" cy="30" r="5"/></g>';
    var cap = c[3] === 'buzz' ? '<path d="M21 28c0-8 5-12 11-12s11 4 11 12c-3-3-7-5-11-5s-8 2-11 5z" fill="' + hair + '" opacity=".85"/>' : '<path d="M19.5 31c0-11 5.5-16 12.5-16s12.5 5 12.5 16c-4-5-8.500-7.500-12.500-7.500S23.500 26 19.500 31z" fill="' + hair + '"/>';
    if (c[3] === 'curlypart') cap += '<g fill="' + hair + '"><circle cx="24.200" cy="25.500" r="4.200"/><circle cx="39.800" cy="25.500" r="4.200"/></g><path d="M32 15.800L31.300 23.500" stroke="' + head + '" stroke-width="1.500" stroke-linecap="round"/>';
    return raw('<svg viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '" aria-hidden="true" focusable="false"><rect width="64" height="64" fill="' + c[0] + '"/><circle cx="52" cy="10" r="14" fill="rgba(255,255,255,.22)"/>' + back +
      '<path d="M7 66c0-13 10-19 25-19s25 6 25 19z" fill="' + c[4] + '"/><rect x="28" y="39" width="8" height="9" rx="3" fill="' + head + '"/><circle cx="32" cy="31" r="11" fill="' + head + '"/>' + cap +
      '<circle cx="27.800" cy="32" r="1.300" fill="#1F2F16"/><circle cx="36.200" cy="32" r="1.300" fill="#1F2F16"/><path d="M28.500 36.500q3.500 3 7 0" stroke="#1F2F16" stroke-width="1.200" fill="none" stroke-linecap="round"/><ellipse cx="25" cy="35" rx="2" ry="1.200" fill="#CE3B3B" opacity=".18"/><ellipse cx="39" cy="35" rx="2" ry="1.200" fill="#CE3B3B" opacity=".18"/></svg>');
  }
  function avatar(p, size) {
    size = size || 40;
    if (p.photo) return h`<span class="avatar avatar-img" style="--s:${size}px"><img src="${p.photo}" alt="" width="${size}" height="${size}"></span>`;
    if (p.avatar && AV[p.avatar]) return h`<span class="avatar avatar-svg" style="--s:${size}px">${avatarSvg(p.avatar, size)}</span>`;
    var l = (p.first || p.name || '?').charAt(0).toUpperCase(), tone = ['blue-100', 'blue-300', 'beige-300'][(l.charCodeAt(0)) % 3];
    return h`<span class="avatar" style="--s:${size}px;background:var(--${tone})" aria-hidden="true">${l}</span>`;
  }
  function tile(icon, n, sm) { return h`<span class="tile t${n || 1} ${sm ? 'sm' : ''}" aria-hidden="true">${ic(icon, sm ? 18 : 22)}</span>`; }
  /* Ten paper steps. cur highlights a level (with the star); counts shows patients per step. */
  function stairs(cur, counts) {
    var s = '';
    for (var i = 1; i <= 10; i++) {
      var cls = cur ? (i < cur ? 'done' : i === cur ? 'cur' : '') : '', c = counts ? counts[i - 1] : null;
      s += '<li class="' + cls + '" style="--h:' + (26 + i * 7) + '%;--n:' + i + '">' + (c ? '<b class="cnt">' + c + '</b>' : '') + '<span>' + i + '</span>' + (i === cur ? star(20, 'stair-star').s : '') + '</li>';
    }
    return raw('<ol class="stairs" role="img" aria-label="' + (cur ? 'Level ' + cur + ' of 10' : 'Patients by level') + '">' + s + '</ol>');
  }
  var PILL_ICON = { own: 'circlecheck', help: 'hand', learning: 'sprout', attn: 'alert', ready: 'circlecheck', green: 'circlecheck', done: 'check', track: 'levels' };
  function pill(text, tone) { var i = PILL_ICON[tone]; return h`<span class="pill pill-${tone || 'neutral'}">${i ? ic(i, 14) : ''}${text}</span>`; }
  var STATUS = { track: ['On track', 'track'], ready: ['Ready to advance', 'ready'], transferred: ['Transferred', 'done'] };
  function statusPill(p) { var s = STATUS[F.Store.sel.status(p)] || STATUS.track; return pill(s[0], s[1]); }
  function skillPill(st) { return pill(F.SKILL_STATUS[st], st); }
  function empty(title, body) { return h`<div class="empty"><div class="empty-mark">${mark(44)}</div><h3>${title}</h3><p>${body}</p></div>`; }
  function eyebrow(t) { return h`<div class="eyebrow">${t}</div>`; }

  /* Real, scannable QR code as crisp SVG (encoder: shared/js/vendor/qrcode.js, MIT, Kazuhiko Arase).
     qr(text, size, opts): text is encoded as is, so pass F.cardUrlProd(token) for a card. Error correction Q,
     a 4-module quiet zone, Green 900 ink on a Beige 50 field (about 14:1). opts.label sets the aria-label.
     The path for each text is cached, so re-renders cost nothing. Without the encoder it falls back to the old
     decorative pattern so nothing breaks. */
  var QR_CACHE = {}, QR_INK = '#1F2F16', QR_FIELD = '#F7F0E2';
  function qrPath(text, ecl) {
    var key = ecl + '|' + text; if (QR_CACHE[key]) return QR_CACHE[key];
    var q = window.qrcode(0, ecl); q.addData(String(text), 'Byte'); q.make();
    var n = q.getModuleCount(), d = '';
    /* One path of horizontal runs: far fewer nodes than a rect per module */
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (!q.isDark(r, c)) continue;
        var s0 = c; while (c + 1 < n && q.isDark(r, c + 1)) c++;
        d += 'M' + (s0 + 4) + ' ' + (r + 4) + 'h' + (c - s0 + 1) + 'v1h-' + (c - s0 + 1) + 'z';
      }
    }
    return (QR_CACHE[key] = { n: n + 8, d: d });
  }
  function qrDecorative(seed, size, label) {
    var N = 25, x = 7, bits = [];
    for (var i = 0; i < seed.length; i++) x = (x * 33 + seed.charCodeAt(i)) >>> 0;
    function rnd() { x = (x * 1664525 + 1013904223) >>> 0; return (x >>> 16) & 1; }
    function finder(r, c) { return (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7); }
    function fp(r, c) {
      var rr = r >= N - 7 ? r - (N - 7) : r, cc = c >= N - 7 ? c - (N - 7) : c;
      return rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4);
    }
    var cells = '';
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var on = finder(r, c) ? fp(r, c) : rnd();
      if (on) cells += '<rect x="' + c + '" y="' + r + '" width="1.02" height="1.02"/>';
    }
    return raw('<svg class="qr" width="' + (size || 120) + '" height="' + (size || 120) + '" viewBox="-1 -1 ' + (N + 2) + ' ' + (N + 2) + '" role="img" aria-label="' + esc(label || 'Sample QR code') + '"><rect x="-1" y="-1" width="' + (N + 2) + '" height="' + (N + 2) + '" fill="' + QR_FIELD + '"/><g fill="' + QR_INK + '">' + cells + '</g></svg>');
  }
  function qr(text, size, opts) {
    opts = opts || {}; text = String(text == null ? '' : text); size = size || 120;
    var label = opts.label || 'QR code';
    if (!text || typeof window.qrcode !== 'function') return qrDecorative(text || 'folio', size, label);
    var m;
    try { m = qrPath(text, opts.ecl || 'Q'); } catch (e) { try { m = qrPath(text, 'L'); } catch (e2) { return qrDecorative(text, size, label); } }
    return raw('<svg class="qr qr-real" width="' + size + '" height="' + size + '" viewBox="0 0 ' + m.n + ' ' + m.n + '" shape-rendering="crispEdges" role="img" aria-label="' + esc(label) + '" data-qr="' + esc(text) + '"><rect width="' + m.n + '" height="' + m.n + '" fill="' + QR_FIELD + '"/><path fill="' + QR_INK + '" d="' + m.d + '"/></svg>');
  }
  /* The QR for a patient's card: their production tap link, so any phone camera opens the care team view */
  function cardQr(p, size) {
    var c = (p && p.card) || {}, code = p && p.cardId ? String(p.cardId).toUpperCase() : p ? F.Store.sel.fid(p.folioId) : '';
    if (c.token && F.cardUrlProd) return qr(F.cardUrlProd(c.token), size, { label: 'QR code for card ' + code + (c.status === 'inactive' ? '. This card is frozen.' : '') });
    return qrDecorative((p && p.folioId) || 'folio', size, 'No card yet. Sample pattern, not a working code.');
  }

  /* The red-star stamp: used for level sign-offs only. */
  function stamp(label, sub) { return h`<div class="stamp" role="img" aria-label="${label}">${star(26)}<div><strong>${label}</strong>${sub ? h`<span>${sub}</span>` : ''}</div></div>`; }

  /* ---------- Dates ---------- */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function d(iso) { return new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso); }
  function fmt(iso) { if (!iso) return 'Never'; var x = d(iso); return MON[x.getMonth()] + ' ' + x.getDate(); }
  function fmtFull(iso) { if (!iso) return 'Never'; var x = d(iso); return MON[x.getMonth()] + ' ' + x.getDate() + ', ' + x.getFullYear(); }
  function fmtTime(iso) { var x = d(iso), hr = x.getHours(), m = ('0' + x.getMinutes()).slice(-2); return MON[x.getMonth()] + ' ' + x.getDate() + ', ' + ((hr % 12) || 12) + ':' + m + (hr < 12 ? ' am' : ' pm'); }
  function monthYear(iso) { var x = d(iso); return MON[x.getMonth()] + ' ' + x.getFullYear(); }
  /* Clock time only, "2:30 pm" (empty for a date with no time part) */
  function clock(iso) { if (!iso || String(iso).length <= 10) return ''; var x = d(iso), hr = x.getHours(); return ((hr % 12) || 12) + ':' + ('0' + x.getMinutes()).slice(-2) + (hr < 12 ? ' am' : ' pm'); }
  /* Whole days from today (local) to a date: 0 today, 1 tomorrow, -1 yesterday */
  function daysFrom(iso) { var x = d(String(iso).slice(0, 10)), n = new Date(); n.setHours(12, 0, 0, 0); return Math.round((x - n) / 864e5); }
  /* Dates people read at a glance: "Today", "Tomorrow", "In 8 days", "Yesterday", "3 days ago" within 14 days,
     "Dec 14" in the current year, "Jan 14, 2027" otherwise. withTime adds ", 2:30 pm" when the ISO string has a time. */
  function fmtSmart(iso, withTime) {
    if (!iso) return 'Never';
    var n = daysFrom(iso), x = d(String(iso).slice(0, 10)), s;
    if (n === 0) s = 'Today'; else if (n === 1) s = 'Tomorrow'; else if (n === -1) s = 'Yesterday';
    else if (n > 1 && n <= 14) s = 'In ' + n + ' days'; else if (n < -1 && n >= -14) s = -n + ' days ago';
    else s = MON[x.getMonth()] + ' ' + x.getDate() + (x.getFullYear() === new Date().getFullYear() ? '' : ', ' + x.getFullYear());
    var t = withTime ? clock(iso) : '';
    return t ? s + ', ' + t : s;
  }

  /* ---------- Toast ---------- */
  function toast(msg, withStar) {
    var box = document.getElementById('toasts'); if (!box) return;
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = (withStar ? star(16).s : '') + '<span>' + esc(msg) + '</span>';
    box.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); }, 3600);
  }

  /* ---------- Modal (native dialog: focus trap + Esc for free) ---------- */
  function modal(content, opts) {
    var root = document.getElementById('modal-root'), dlg = document.createElement('dialog');
    dlg.className = 'modal ' + ((opts && opts.cls) || '');
    dlg.setAttribute('aria-label', (opts && opts.label) || 'Dialog');
    dlg.innerHTML = '<div class="modal-sheet">' + content.s + '</div>';
    root.appendChild(dlg);
    dlg.addEventListener('close', function () { dlg.remove(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.showModal();
    return dlg;
  }
  function closeModal() { var d2 = document.querySelector('dialog[open]'); if (d2) d2.close(); }
  function formModal(o) {
    var f = o.fields.map(function (x) {
      var id = 'f_' + x.name, v = x.value == null ? '' : x.value, req = x.req ? ' required' : '';
      if (x.type === 'select') return '<label for="' + id + '">' + esc(x.label) + '</label><select id="' + id + '" name="' + x.name + '">' + x.options.map(function (op) { return '<option' + (op === v ? ' selected' : '') + '>' + esc(op) + '</option>'; }).join('') + '</select>';
      if (x.type === 'textarea') return '<label for="' + id + '">' + esc(x.label) + '</label><textarea id="' + id + '" name="' + x.name + '" rows="3"' + req + '>' + esc(v) + '</textarea>';
      return '<label for="' + id + '">' + esc(x.label) + '</label><input id="' + id + '" name="' + x.name + '" type="' + (x.type || 'text') + '" value="' + esc(v) + '"' + req + (x.ph ? ' placeholder="' + esc(x.ph) + '"' : '') + '>';
    }).join('');
    var dlg = modal(raw('<form class="mform" novalidate><h2>' + esc(o.title) + '</h2>' + (o.lead ? '<p class="muted">' + esc(o.lead) + '</p>' : '') + f +
      '<div class="mform-actions"><button type="button" class="btn btn-quiet" data-close>Cancel</button><button class="btn btn-primary">' + esc(o.cta || 'Save') + '</button></div></form>'), { label: o.title });
    dlg.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var fm = e.target;
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var data = {}; new FormData(fm).forEach(function (v, k) { data[k] = v; });
      dlg.close(); o.onSubmit(data);
    });
    var first = dlg.querySelector('input,textarea,select'); if (first) first.focus();
    return dlg;
  }
  function confirmModal(o) {
    var dlg = modal(h`<h2>${o.title}</h2><p>${o.body}</p><div class="mform-actions"><button class="btn btn-quiet" data-close>Cancel</button><button class="btn ${o.danger ? 'btn-danger' : 'btn-primary'}" id="cm-ok">${o.cta || 'Confirm'}</button></div>`, { label: o.title });
    dlg.querySelector('#cm-ok').addEventListener('click', function () { dlg.close(); o.onOk(); });
  }

  /* ---------- Delegated events ---------- */
  F.actions = {}; F.ui = {};
  var lastBind = null;
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-close]'); if (c) { var dd = c.closest('dialog'); if (dd) dd.close(); return; }
    var a = e.target.closest('[data-action]'); if (!a) return;
    var fn = F.actions[a.dataset.action]; if (fn) { if (a.tagName === 'A' && a.getAttribute('href') === '#') e.preventDefault(); fn(a, e); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-submit]'); if (!f) return;
    e.preventDefault(); if (!f.checkValidity()) { f.reportValidity(); return; }
    var data = {}; new FormData(f).forEach(function (v, k) { data[k] = v; });
    var fn = F.actions[f.dataset.submit]; if (fn) fn(data, f, e);
  });
  function onBind(e) {
    var el = e.target.closest('[data-bind]'); if (!el) return;
    var v = el.type === 'checkbox' ? el.checked : el.value; F.ui[el.dataset.bind] = v;
    if (el.dataset.rerender !== undefined) { lastBind = { name: el.dataset.bind, pos: el.selectionStart }; if (F.rerender) F.rerender(false); }
  }
  document.addEventListener('input', onBind); document.addEventListener('change', onBind);
  document.addEventListener('change', function (e) { var el = e.target.closest('[data-change]'); if (!el) return; var fn = F.actions[el.dataset.change]; if (fn) fn(el, e); });

  /* ---------- Tiny hash-router app ---------- */
  function createApp(cfg) {
    var root = document.getElementById('app'), current = null;
    function match(path) {
      for (var i = 0; i < cfg.routes.length; i++) {
        var r = cfg.routes[i], keys = [], re = new RegExp('^' + r[0].replace(/:(\w+)/g, function (_, k) { keys.push(k); return '([^/]+)'; }) + '/?$'), m = re.exec(path);
        if (m) { var p = {}; keys.forEach(function (k, j) { p[k] = decodeURIComponent(m[j + 1]); }); return { fn: r[1], params: p }; }
      }
      return null;
    }
    function parse() {
      var hs = location.hash.replace(/^#/, '') || '/', qi = hs.indexOf('?'), path = qi < 0 ? hs : hs.slice(0, qi), q = {};
      if (qi >= 0) hs.slice(qi + 1).split('&').forEach(function (kv) { var x = kv.split('='); q[x[0]] = decodeURIComponent(x[1] || ''); });
      return { path: path, q: q };
    }
    function render(isNav) {
      var loc = parse(), m = match(loc.path) || { fn: cfg.notFound, params: {} };
      var scrolls = {}; document.querySelectorAll('[data-keep]').forEach(function (el) { scrolls[el.dataset.keep] = el.scrollTop; });
      var wy = window.scrollY, ae = document.activeElement, sig = null;
      if (!isNav && ae && root.contains(ae)) { var ds = ae.dataset; if (ds.bind) sig = '[data-bind="' + ds.bind + '"]'; else if (ds.action) sig = '[data-action="' + ds.action + '"]' + (ds.v ? '[data-v="' + ds.v + '"]' : '') + (ds.sid ? '[data-sid="' + ds.sid + '"]' : '') + (ds.id ? '[data-id="' + ds.id + '"]' : ''); }
      var out = m.fn(m.params, loc.q, loc), html = cfg.shell ? cfg.shell(out, loc) : out.html;
      root.innerHTML = html.s;
      root.classList.toggle('enter', !!isNav);
      document.querySelectorAll('[data-keep]').forEach(function (el) { if (scrolls[el.dataset.keep] != null) el.scrollTop = scrolls[el.dataset.keep]; });
      if (isNav) { window.scrollTo(0, 0); document.title = (out.title ? out.title + ' · ' : '') + cfg.name; var h1 = root.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
      else { window.scrollTo(0, wy); }
      if (sig && !lastBind) { var fe = root.querySelector(sig); if (fe && fe.focus) fe.focus({ preventScroll: true }); }
      if (lastBind) { var el = root.querySelector('[data-bind="' + lastBind.name + '"]'); if (el) { el.focus(); try { el.setSelectionRange(lastBind.pos, lastBind.pos); } catch (e) {} } lastBind = null; }
      if (out.after) out.after(root, loc, !!isNav);
      if (cfg.after) cfg.after(root, loc, !!isNav, out);
      current = out;
    }
    F.rerender = render;
    window.addEventListener('hashchange', function () { render(true); });
    F.Store.sub(function () { if (!F.UI.hold && !document.querySelector('dialog[open]')) render(false); });
    render(true);
    return { render: render, go: function (p) { location.hash = p; } };
  }

  F.UI = { h: h, raw: raw, esc: esc, ic: ic, star: star, mark: mark, wordmark: wordmark, mascot: mascot, plantImg: plantImg, visChip: visChip, lvbar: lvbar, tile: tile, stairs: stairs, avatar: avatar, avatarSvg: avatarSvg, pill: pill, statusPill: statusPill, skillPill: skillPill,
    empty: empty, eyebrow: eyebrow, qr: qr, cardQr: cardQr, stamp: stamp, fmt: fmt, fmtFull: fmtFull, fmtTime: fmtTime, monthYear: monthYear, fmtSmart: fmtSmart, clock: clock, daysFrom: daysFrom, toast: toast, modal: modal, closeModal: closeModal,
    formModal: formModal, confirmModal: confirmModal, createApp: createApp };

  F.UI.cardFace = function (p, side) {
    var c = p.card || {}, cls = 'fcard ' + side + ' ' + (c.shape || 'rounded') + (c.status === 'inactive' ? ' inactive' : '');
    /* v4 card: Green 800, cream wordmark, contactless mark, a Blue 300 circle, the name and a large Folio ID */
    if (side === 'front') return h`<div class="${cls}"><span class="fc-circle" aria-hidden="true"></span><div class="fc-top"><span class="fc-brand">${wordmark('', true)}</span><span class="fc-nfc">${ic('nfc', 20)}</span></div><div class="fc-bottom"><div class="fc-name">${p.first} ${p.last}</div><div class="fc-id">${F.Store.sel.fid(p.folioId)}</div><div class="fc-tag">Folio ID${p.cardId ? ' · Card ' + String(p.cardId).toUpperCase() : ''}</div></div></div>`;
    return h`<div class="${cls}"><div class="qrbox">${cardQr(p, 200)}</div><div class="fc-right"><h4>Tap or scan</h4><p><b>TAP</b> Hold the card to a phone (NFC chip inside)</p><p><b>SCAN</b> Point a camera at the code</p></div></div>`;
  };
  /* One id per patient, everywhere: the code printed on their card (FO-1004) when they have one, else the 8-digit
     Folio ID with a space (8314 0572). Search still matches both (sel.byAnyId, the Patients search). */
  F.displayId = function (p) {
    if (!p) return '';
    var c = p.cardId || (p.card && p.card.cardId);
    return c ? String(c).toUpperCase() : F.Store.sel.fid(p.folioId);
  };
  F.root = new URL('../../', ROOT_SRC).href;
  F.cardUrl = function (token) { return F.root + 'card/?t=' + encodeURIComponent(token); };

  /* Text size slider: three points (Default, Large, Extra large) with an A under each that grows to match.
     Dragging previews the size live. Letting go saves it to this device (F.Store.a11y). Shared by the portal,
     the patient app and the adult care view. */
  var TSL = [['md', 'Default'], ['lg', 'Large'], ['xl', 'Extra large']];
  function tslIndex(v) { for (var i = 0; i < TSL.length; i++) if (TSL[i][0] === v) return i; return 0; }
  F.UI.textSlider = function (o) {
    o = o || {}; var i = tslIndex(F.Store.a11y.get().text), id = o.id || 'tsl-range';
    return h`<div class="tsl" data-tsl>
      <div class="tsl-rail"><i class="tsl-tick" style="left:14px" aria-hidden="true"></i><i class="tsl-tick" style="left:50%" aria-hidden="true"></i><i class="tsl-tick" style="left:calc(100% - 14px)" aria-hidden="true"></i>
        <input class="tsl-range" id="${id}" type="range" min="0" max="2" step="1" value="${i}" data-bind="tsl" aria-label="${o.label || 'Text size'}" aria-valuetext="${TSL[i][1]}" style="--p:${i * 50}%"></div>
      <div class="tsl-letters" aria-hidden="true">${TSL.map(function (t, k) { return h`<button type="button" tabindex="-1" class="tsl-a tsl-a${k}" data-tsl-set="${k}" ${k === i ? h`data-on="1"` : ''}>A</button>`; })}</div>
      <p class="tsl-cap" aria-live="polite">${TSL[i][1]}</p></div>`;
  };
  function tslApply(root, i, commit) {
    if (!root) return;
    var r = root.querySelector('.tsl-range'); r.value = i; r.style.setProperty('--p', (i * 50) + '%'); r.setAttribute('aria-valuetext', TSL[i][1]);
    root.querySelectorAll('.tsl-a').forEach(function (b, k) { if (k === i) b.setAttribute('data-on', '1'); else b.removeAttribute('data-on'); });
    var cap = root.querySelector('.tsl-cap'); if (cap) cap.textContent = TSL[i][1];
    document.documentElement.dataset.text = TSL[i][0];
    if (commit) F.Store.a11y.set('text', TSL[i][0]);
  }
  document.addEventListener('input', function (e) { var r = e.target.closest && e.target.closest('.tsl-range'); if (r) tslApply(r.closest('[data-tsl]'), +r.value, false); });
  document.addEventListener('change', function (e) { var r = e.target.closest && e.target.closest('.tsl-range'); if (r) tslApply(r.closest('[data-tsl]'), +r.value, true); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tsl-set]'); if (b) tslApply(b.closest('[data-tsl]'), +b.dataset.tslSet, true); });
})(window.Folio);
