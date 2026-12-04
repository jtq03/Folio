/* Adult care view. Reached only by tapping or scanning a Folio card (unguessable token link).
   Teams can use ?demo=1 for a clearly labelled demo entry. Every open is logged, and the session times out. */
(function (F) {
  var h = F.UI.h, ic = F.UI.ic, S = F.Store, sel = S.sel, U = F.UI, A = S.act;
  var app = document.getElementById('app'), params = new URLSearchParams(location.search);
  var token = params.get('t'), demo = params.get('demo') === '1', via = params.get('via') === 'qr' ? 'Card tap (QR)' : params.get('via') === 'id' ? 'Typed Folio ID' : 'Card tap (NFC)';
  var pid = null, deadline = 0, ended = false, timer = null, warned = false, openedAt = new Date(), viewer = '', stoppedBy = '';

  function minutes() { return (S.get().program.timeout || 15); }
  /* Dec 1 review G6: one ID everywhere (the card code printed on the card, else the 8-digit Folio ID) */
  function dispId(p) { return F.displayId ? F.displayId(p) : (sel.cardId && sel.cardId(p)) || sel.fid(p.folioId); }
  /* G7: no year on dates in the current year. Works on ISO dates and on stored text like "Oct 2026". */
  var YEAR = String(new Date().getFullYear());
  function fmtD(iso) { return !iso ? '' : String(iso).slice(0, 4) === YEAR ? U.fmt(iso) : U.fmtFull(iso); }
  function monthD(iso) { return String(iso).slice(0, 4) === YEAR ? U.fmt(iso).split(' ')[0] : U.monthYear(iso); }
  function yr(s) { return String(s || '').replace(new RegExp('\\s*,?\\s*' + YEAR + '$'), ''); }
  /* J3: pull a phone number out of free text, loosely (at least 7 digits) */
  function phoneIn(s) { var m = String(s || '').match(/\+?\(?\d[\d\s().-]{5,}\d/); return m && m[0].replace(/\D/g, '').length >= 7 ? m[0].trim() : ''; }
  function tel(s) { return 'tel:' + String(s).replace(/[^\d+]/g, ''); }
  function trustChip(c) { return c && c.trusted ? h`<span class="pill pill-blue tr-chip">${ic('shield', 14)}Trusted adult</span>` : ''; }
  /* The viewer names themselves before the request goes out (required), so the teen sees exactly who is asking and who looked.
     The fallback only labels access log lines for someone who chose Not now without a name. */
  function whoLabel() { return viewer ? viewer + (demo ? ' (demo)' : '') : demo ? 'Demo entry (team)' : 'Adult clinic, no name given'; }
  function startSession(p, how) {
    pid = p.id; ended = false; deadline = Date.now() + minutes() * 60000;
    var k = 'folio.logged.' + p.id + '.' + how;
    /* v3: the viewer can name themselves on the consent screen, so the teen sees exactly who looked */
    var who = whoLabel();
    try { if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); A.log(p.id, who, how); } } catch (e) { A.log(p.id, who, how); }
    clearInterval(timer); timer = setInterval(tick, 1000);
  }
  function tick() {
    var left = Math.max(0, deadline - Date.now()), el = document.getElementById('sess-left');
    if (!left) { ended = true; clearInterval(timer); endShare('ended'); render(); return; }
    if (el) el.textContent = Math.floor(left / 60000) + ':' + ('0' + Math.floor(left / 1000) % 60).slice(-2);
    var ring = document.getElementById('sess-ring'), frac = left / (minutes() * 60000), warn = left < 60000;
    if (ring) ring.style.setProperty('--p', frac.toFixed(4));
    var box = document.querySelector('.bar .sess'); if (box) box.classList.toggle('warn', warn);
    if (warn && !warned) { warned = true; U.toast('Less than a minute left. Choose Keep open to stay.'); }
  }

  F.actions.cardSettings = function () {
    U.modal(h`<h2>Settings</h2><h3 class="set-h" style="font-size:1.05rem;margin:1rem 0 .25rem">Text size</h3><p class="muted small" style="margin:0 0 .5rem">Makes text larger on this device.</p>${U.textSlider({ id: 'tsl-card', label: 'Text size' })}<div class="mform-actions"><button class="btn btn-primary" data-close>Done</button></div>`, { label: 'Settings' });
  };
  F.actions.clinNote = function (d) {
    d.text = String(d.text || '').trim(); d.who = String(d.who || '').trim();
    if (!d.who || !d.text) { var bad = document.getElementById(d.who ? 'cn' : 'cw'); if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); } U.toast('Add your name and a note first.'); return; }
    var y = window.scrollY;
    A.addNote(pid, { kind: 'Clinician note', text: d.text, shared: true, author: d.who || 'Adult clinician', role: 'adult' });
    window.scrollTo(0, y); var sv = document.getElementById('note-ok'); if (sv) { sv.hidden = false; sv.focus(); }
    U.toast('Note added. The patient sees it in their app.');
  };
  F.actions.extend = function () { deadline = Date.now() + minutes() * 60000; warned = false; tick(); shareUntil(); U.toast('Session extended by ' + minutes() + ' minutes'); };
  /* A4: the open session is mirrored on the request (until), so the teen's app can say how long it lasts and stop it.
     openReq is the id of the approved request behind this session. */
  var openReq = null;
  function ourShare() { var p = pid && sel.patient(pid), r = p && p.accessRequest; return r && openReq && r.id === openReq && r.status === 'approved' ? r : null; }
  function shareUntil() { var r = ourShare(); if (r) A.updatePatient(pid, { accessRequest: Object.assign({}, r, { until: new Date(deadline).toISOString() }) }); }
  function endShare(status) { var r = ourShare(); if (r) A.updatePatient(pid, { accessRequest: Object.assign({}, r, { status: status, endedAt: new Date().toISOString() }) }); }

  function clock() { var left = Math.max(0, deadline - Date.now()); return Math.floor(left / 60000) + ':' + ('0' + Math.floor(left / 1000) % 60).slice(-2); }
  var ART = {
    invalid: '<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><rect x="18" y="20" width="84" height="54" rx="6" fill="#efe3cc" stroke="#1f2f16" stroke-width="2" transform="rotate(-6 60 47)"/><path d="M30 40h40M30 50h28" stroke="#1f2f16" stroke-width="3" stroke-linecap="round" transform="rotate(-6 60 47)"/><circle cx="88" cy="26" r="13" fill="#c5d1eb" stroke="#1f2f16" stroke-width="2"/><path d="M84 22q4-5 8 0t-4 6v3" fill="none" stroke="#1f2f16" stroke-width="2.4" stroke-linecap="round"/></svg>',
    inactive: '<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><rect x="18" y="20" width="84" height="54" rx="6" fill="#efe3cc" stroke="#1f2f16" stroke-width="2" transform="rotate(4 60 47)"/><rect x="40" y="12" width="40" height="14" fill="#c5d1eb" opacity=".9" transform="rotate(-8 60 19)"/><path d="M36 60l48-26" stroke="#b3261e" stroke-width="4" stroke-linecap="round"/></svg>',
    ended: '<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><circle cx="60" cy="47" r="32" fill="#efe3cc" stroke="#1f2f16" stroke-width="2"/><path d="M60 47V27M60 47l12 8" stroke="#1f2f16" stroke-width="3.5" stroke-linecap="round"/><rect x="38" y="8" width="44" height="13" fill="#c5d1eb" opacity=".9" transform="rotate(5 60 14)"/></svg>'
  };
  function bar(p, how) {
    var sz = S.a11y.get().text;
    return h`<div class="bar"><div class="in"><span>${U.wordmark('', true)}</span><span class="tag">Care team view</span>
      <div class="sess">${p ? h`<span class="via" title="How this profile was opened">${ic('check', 14)} Opened by ${demo ? 'demo entry' : how.toLowerCase()} at ${openedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span><span class="ring" aria-hidden="true"><i id="sess-ring" style="--p:${Math.max(0, deadline - Date.now()) / (minutes() * 60000)}"></i></span><span>Session ends in <b id="sess-left" aria-live="off">${clock()}</b></span><button class="btn btn-sm key" data-action="extend">Keep open</button>` : ''}
      <button type="button" class="btn btn-sm bar-settings" data-action="cardSettings">${ic('settings', 16)} Settings</button></div></div></div>${demo && p ? h`<div class="demo-banner" role="note">Demo mode for the Folio team. This is not a real card tap.</div>` : ''}`;
  }

  /* Scan a QR code: opens the camera, and whichever Folio card is held up opens that account (the real tap flow, with consent) */
  function scanButton(label) {
    return h`<div class="scanrow"><button class="btn btn-primary" data-action="scanCard">${ic('qr', 18)} ${label || 'Scan a QR code'}</button><p class="tiny muted">Hold a Folio card's QR code up to the camera. It opens that person's care team view.</p>
      <div class="ordiv" aria-hidden="true"><span>or type the number</span></div>
      <form class="idform" data-submit="openById" novalidate><label for="idin">Folio ID or card code</label>
        <div class="idrow"><input id="idin" name="id" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="FO-1004 or 8-digit ID" aria-describedby="iderr"><button class="btn">Open</button></div>
        <p id="iderr" class="iderr" role="alert" aria-live="polite"></p></form></div>`;
  }
  /* Typed ID: same forgiving lookup as the patient app (8-digit Folio ID, or the FO-100x code printed on a card) */
  F.actions.openById = function (d, form) {
    var err = form.querySelector('.iderr'), q = String(d.id || '').trim();
    var fail = function (m) { err.textContent = m; var i = form.querySelector('input'); i.setAttribute('aria-invalid', 'true'); i.focus(); };
    if (!q) { fail('Type the Folio ID or the card code printed on the card.'); return; }
    var pt = sel.byAnyId ? sel.byAnyId(q) : sel.byFolioId(q);
    if (!pt) { fail('We could not find that ID. Check the number on the card and try again.'); return; }
    if (!pt.card || pt.card.status !== 'active' || !pt.card.token) { fail('This card is not active. Ask the patient or their clinic for help.'); return; }
    location.href = '?t=' + encodeURIComponent(pt.card.token) + '&via=id';
  };
  F.actions.scanCard = function () {
    if (!F.scan) { U.toast('The scanner could not load. Reload the page and try again.'); return; }
    F.scan.open({ title: 'Scan a patient\'s card', lead: 'Hold the QR code on the back of their Folio card in front of the camera.', onResult: function (pt) { var t = pt && pt.card && pt.card.token; if (t) location.href = '?t=' + encodeURIComponent(t) + '&via=qr'; } });
  };

  function msgPage(title, body, extra, art) {
    return h`${bar(null)}<main id="main" class="center msg"><div class="art">${U.raw(ART[art || "invalid"])}</div><h1 style="font-size:2rem;margin-bottom:.75rem">${title}</h1><p class="muted" style="margin-inline:auto">${body}</p>${extra || ''}</main>`;
  }

  /* v3 At a glance: what an ER or new clinic needs in the first minute (Callahan 2023, PS-CA, P1, P3, C2).
     Every item says who it came from and when, because clinicians judge patient-held notes on that (West 2017).
     Dec 1 review: the same facts feed the emergency band on the request screen (Q1), and the full medication
     and supply list opens in place here (V4), so there is no separate medications section. */
  function facts(p) {
    var meds = p.meds || [], c = p.medsConfirmed, stale = sel.medsStale(p);
    var src = c && !stale ? 'Confirmed by ' + c.by + ', ' + fmtD(c.date) : c ? 'May be out of date. Last confirmed by ' + c.by + ', ' + fmtD(c.date) : 'From ' + p.first + ', not yet confirmed by the care team';
    var insulin = meds.filter(function (m) { return (m.kind || 'medication') === 'medication'; }).map(function (m, i) { return i ? m.name.charAt(0).toLowerCase() + m.name.slice(1) : m.name; });
    var al = p.allergies || [], alTxt = al.length ? al.map(function (a) { return a.name + (a.reaction ? ' (' + a.reaction.toLowerCase() + ')' : ''); }).join(', ') : p.noAllergies ? 'No known allergies' : 'Not recorded. Ask ' + p.first + '.';
    var ec = (p.contacts || []).filter(function (x) { return x.visible && x.phone; })[0];
    return { meds: meds, src: src, stale: stale, insulin: insulin, al: al, alTxt: alTxt, ec: ec };
  }
  function item(label, value, from, cls, extra, id) { return h`<div class="gl-i ${cls || ''}"${id ? h` id="${id}" tabindex="-1"` : ''}><dt>${cls === 'gl-alert' ? ic('alert', 14) : cls === 'gl-flag' ? ic('info', 14) : cls === 'gl-ec' ? ic('phone', 14) : ''}${label}</dt><dd><span class="gl-v">${value}</span>${extra || ''}<span class="gl-src">${from}</span></dd></div>`; }
  /* The three tiles an emergency needs: allergies, condition and insulin, who to call */
  function emergencyItems(p, x) {
    var ec = x.ec;
    return [
      item('Allergies', x.alTxt, x.al.length || p.noAllergies ? x.src : 'Not on file', x.al.length ? 'gl-alert' : ''),
      item('Condition and insulin', p.condition + (x.insulin.length ? '. ' + x.insulin.join(', ') : ''), x.meds.length ? x.src : 'Not on file'),
      ec ? item('Emergency contact', h`${ec.name}, ${ec.rel.split(',')[0].toLowerCase()} ${trustChip(ec)}`, 'From ' + p.first, 'gl-ec', h`<a class="btn btn-sm btn-primary key gl-call" href="${tel(ec.phone)}">${ic('phone', 16)} Call ${ec.phone}</a>`)
        : item('Emergency contact', p.first + ' has not shared a family contact.', 'From ' + p.first, 'gl-ec')
    ];
  }
  /* Q1: shown on the request screen before approval. Only these facts; everything else waits for the patient. */
  function emergencyBand(p) {
    return h`<section class="sheetc glance em-band" aria-labelledby="em-h"><div class="gl-top"><h2 id="em-h">For emergencies</h2><span class="em-note">Shown without approval</span></div>
      <dl class="gl">${emergencyItems(p, facts(p))}</dl></section>`;
  }
  function glance(p) {
    var x = facts(p), meds = x.meds;
    var devices = meds.filter(function (m) { return m.kind === 'supply'; }).map(function (m) { return m.name; });
    var ho = sel.notesFor(p, 'adult').filter(function (n) { return n.kind === 'Handoff note' && n.fields; })[0], hf = (ho && ho.fields) || {};
    var fd = p.careTeam.filter(function (t) { return /family doctor/i.test(t.role) && t.name && t.name !== 'Not added yet'; })[0];
    var s3 = p.summary3, em = emergencyItems(p, x);
    /* J2, J3: the first adult appointment and who to call between clinics, from the newest shared handoff note */
    var bridgePhone = phoneIn(hf.bridge);
    var adultExtra = h`${hf.firstAdult ? h`<span class="gl-line"><b>First adult appointment:</b> ${hf.firstAdult}</span>` : ''}${hf.bridge ? h`<span class="gl-line"><b>Between clinics, call</b> ${hf.bridge}</span>${bridgePhone ? h`<a class="btn btn-sm key gl-call" href="${tel(bridgePhone)}" aria-label="Call ${bridgePhone}">${ic('phone', 16)} Call</a>` : ''}` : ''}`;
    var group = function (kind, title) { var l = meds.filter(function (m) { return (m.kind || 'medication') === kind; }); return l.length ? h`<div><div class="eyebrow">${title}</div>${l.map(function (m) { return h`<div class="it2"><b>${m.name}</b>${m.detail ? h`<span>${m.detail}</span>` : ''}</div>`; })}</div>` : ''; };
    return h`<section class="sheetc glance" style="--d:1" aria-labelledby="gl-h"><div class="gl-top"><h2 id="gl-h">At a glance</h2></div>
      ${s3 ? h`<div class="gl-words voice-patient"><div class="by">In ${p.first}'s words<span>From ${p.first}, ${fmtD(s3.date)}</span></div><p>${[s3.s1, s3.s2, s3.s3].filter(Boolean).join(' ')}</p></div>` : ''}
      <dl class="gl">
        ${em[0]}${em[1]}
        ${devices.length ? item('Devices', devices.map(function (d, i) { return i ? d.charAt(0).toLowerCase() + d.slice(1) : d; }).join(', '), x.src) : ''}
        ${em[2]}
        ${p.decisionSupport ? item('Big decisions', 'With help from ' + p.decisionSupport.name + (p.decisionSupport.rel ? ', ' + p.decisionSupport.rel.toLowerCase() : ''), 'Paediatric team') : ''}
        ${item('Adult care', (hf.referrals ? hf.referrals + ' ' : '') + (fd ? 'Family doctor: ' + fd.name + '.' : /family doctor/i.test(hf.referrals || '') ? '' : 'No adult family doctor yet.'), ho ? 'Handoff note, ' + ho.author + ', ' + fmtD(ho.date) : 'Care team list', fd ? '' : 'gl-flag', adultExtra, 'gl-adult')}
      </dl>
      ${meds.length ? h`<details class="gl-more" data-k="meds"><summary>See full list (${meds.length})</summary><div class="sk2">${group('medication', 'Medications')}${group('supply', 'Supplies')}</div></details>` : ''}</section>`;
  }
  /* C3: structured handoff note. V6: when the referrals line is the one already in the Adult care tile, point there instead. */
  function handoff(f, inTile) {
    var rows = [['meds', 'Medications and repeats'], ['referrals', 'Referrals and who takes over'], ['upcoming', 'Upcoming and due'], ['managed', 'How diabetes has been managed'], ['watch', 'What to watch']].filter(function (r) { return f[r[0]]; });
    return rows.length ? h`<dl class="handoff">${rows.map(function (r) { return h`<div><dt>${r[1]}</dt><dd>${r[0] === 'referrals' && inTile ? h`<a href="#gl-adult">See Adult care above</a>` : f[r[0]]}</dd></div>`; })}</dl>` : '';
  }
  /* A5 + Dec 1 review: the consent screen, then the patient approves in their own app before anything opens.
     Order: tap, name and clinic + Send request, waiting, approved (profile opens and the visit is logged) or declined.
     The request lives on the patient record (p.accessRequest), so it reaches the teen's phone through sync (another
     device) or the store's cross-tab sync (another tab). The teen side is docs/app/approve.js.
     Shape: { id, who, named, how, at (ISO), status: 'pending' | 'approved' | 'denied' | 'cancelled' | 'expired', decidedAt } */
  var pending = null, req = null, reqTimer = null, phase = '';
  var REQ_MS = 3 * 60000; /* keep in step with EXPIRE_MS in docs/app/approve.js */
  var reqKey = function (id) { return 'folio.req.' + id; };
  function remember() { try { sessionStorage.setItem(reqKey(pending.p.id), JSON.stringify({ id: req.id, viewer: viewer })); } catch (e) {} }
  function forget(id) { try { sessionStorage.removeItem(reqKey(id)); } catch (e) {} }
  function backDemo() { return demo ? h`<p><a class="btn btn-primary" href="?demo=1">Back to demo entry</a></p>` : ''; }
  /* Mark our own request on the record, only while it is still ours and still waiting */
  function setStatus(pidX, status) {
    var p = sel.patient(pidX), r = p && p.accessRequest;
    if (req && r && r.id === req.id && r.status === 'pending') A.updatePatient(pidX, { accessRequest: Object.assign({}, r, { status: status, decidedAt: new Date().toISOString() }) });
  }

  /* Dec 1 review V1, V2, Q1: heading, one line, the required name and clinic, Send request or Not now.
     The emergency band sits under the form and is the only part shown before approval (G3). */
  var EM = ', emergency info shown'; /* added to access log lines for requests that never opened the full profile */
  function consentPage(p) {
    var val = viewer || (demo ? 'Demo clinician, Folio team' : '');
    return h`${bar(null)}<main id="main" class="center msg consent"><div class="art">${U.avatar(p, 88)}</div>
      <h1 style="font-size:2rem;margin-bottom:.5rem">Ask to see ${p.first}'s Folio profile</h1>
      <p class="muted" style="margin-inline:auto">${p.first} approves this in their Folio app.</p>
      <form class="sheetc" style="text-align:left;max-width:34rem;margin:1.2rem auto" data-submit="sendRequest" novalidate>
        <label for="vw">Your name and clinic</label>
        <input id="vw" name="who" type="text" autocomplete="name" maxlength="80" value="${val}" placeholder="Dr. Rivera, Westside Clinic" aria-required="true" aria-describedby="vw-err">
        <p class="iderr" id="vw-err" role="alert" aria-live="polite"></p>
        <p class="row" style="justify-content:center;gap:.75rem;margin:.6rem 0 0"><button class="btn btn-primary">Send request</button><button type="button" class="btn" data-action="consentDecline">Not now</button></p></form>
      ${demo ? h`<p class="demo-skip-wrap"><button type="button" class="demo-skip" data-action="demoSkip" aria-describedby="demo-skip-tip">Demo skip</button><span class="demo-skip-tip" id="demo-skip-tip" role="tooltip">Demo only. Skips the request and the patient's approval so you can see the profile right away. A real card always asks the patient first.</span></p>` : ''}
      ${emergencyBand(p)}</main>`;
  }
  function waitingPage(p) {
    return h`${bar(null)}<main id="main" class="center msg waiting"><div class="art">${U.avatar(p, 88)}</div>
      <div class="wait-dots" aria-hidden="true"><i></i><i></i><i></i></div>
      <h1 id="wait-h" tabindex="-1" style="font-size:2rem;margin-bottom:.5rem">Waiting for ${p.first} to approve</h1>
      <p class="muted" style="margin-inline:auto">Sent to ${p.first}'s Folio app from <b>${req.who}</b>. It ends after ${REQ_MS / 60000} minutes with no reply.</p>
      <p class="row" style="justify-content:center;gap:.75rem;margin:1.1rem 0 0"><button type="button" class="btn" data-action="cancelRequest">Cancel</button></p>
      ${demo ? h`<div class="demo-approve" role="group" aria-labelledby="demo-ap-h"><div class="eyebrow red" id="demo-ap-h">Demo only</div><p class="small" style="margin:.25rem 0 .75rem">No second phone? Answer as ${p.first} on this device.</p>
        <p class="row" style="justify-content:center;gap:.75rem;margin:0"><button type="button" class="btn btn-primary" data-action="demoApprove">Approve as ${p.first} (demo)</button><button type="button" class="btn" data-action="demoDecline">Decline as ${p.first} (demo)</button></p></div>` : ''}
      ${emergencyBand(p)}</main>`;
  }
  function showWaiting(p) {
    app.innerHTML = waitingPage(p).s;
    var t = document.getElementById('wait-h'); if (t) t.focus();
  }
  function sendReq() {
    if (!pending || !viewer) return;
    var p = pending.p;
    req = { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), who: whoLabel(), named: true, how: pending.how, at: new Date().toISOString(), status: 'pending' };
    phase = 'waiting';
    A.updatePatient(p.id, { accessRequest: Object.assign({}, req) });
    remember();
    clearTimeout(reqTimer); reqTimer = setTimeout(expire, REQ_MS);
    showWaiting(p);
  }
  /* V2: the name and clinic is required, with an inline error that says what to do */
  F.actions.sendRequest = function (d, form) {
    if (!pending) return;
    var v = String((d && d.who) || '').trim().slice(0, 80), inp = document.getElementById('vw'), err = document.getElementById('vw-err');
    if (!v) { if (err) err.textContent = 'Add your name and clinic so ' + pending.p.first + ' knows who is asking.'; if (inp) { inp.setAttribute('aria-invalid', 'true'); inp.focus(); } return; }
    viewer = v; sendReq();
  };
  F.actions.resendRequest = function () { sendReq(); };
  /* Demo only: send the request and answer it as the patient in one step. Same record change as Approve (demo), so the visit is still logged. */
  F.actions.demoSkip = function () {
    if (!demo || !pending) return;
    var inp = document.getElementById('vw'), v = inp && String(inp.value || '').trim().slice(0, 80);
    viewer = v || viewer || 'Demo clinician, Folio team';
    sendReq(); setStatus(pending.p.id, 'approved');
  };

  /* The patient said yes: start the session (this is when the visit is logged) and open the profile.
     The session length follows the time the patient was told (until), and is written back if the patient's app did not set it. */
  function approved(p) {
    phase = ''; clearTimeout(reqTimer); var x = pending; pending = null; forget(p.id);
    var r = p.accessRequest, until = r && r.until ? Date.parse(r.until) : 0;
    openedAt = new Date(); openReq = r && r.id; startSession(p, x.how);
    if (until > Date.now()) deadline = until; else setTimeout(shareUntil, 0);
    render();
    var m = document.getElementById('main'); if (m) { m.setAttribute('tabindex', '-1'); m.focus(); }
    U.toast(p.first + ' approved. The profile is open.');
  }
  function declined(p) {
    phase = 'done'; clearTimeout(reqTimer); pending = null; forget(p.id);
    app.innerHTML = msgPage(p.first + ' declined', 'Ask ' + p.first + ' in person.', backDemo(), 'invalid').s;
    var t = app.querySelector('h1'); if (t) { t.setAttribute('tabindex', '-1'); t.focus(); }
  }
  function expire() {
    if (phase !== 'waiting' || !pending) return;
    var p = pending.p; setStatus(p.id, 'expired'); phase = 'expired'; forget(p.id);
    A.log(p.id, req.who, pending.how + ', no reply' + EM);
    app.innerHTML = msgPage('No reply from ' + p.first, 'The request ended after ' + (REQ_MS / 60000) + ' minutes. Check that ' + p.first + ' has a phone with Folio, then send it again.',
      h`<p class="row" style="justify-content:center;gap:.75rem"><button type="button" class="btn btn-primary" data-action="resendRequest">Send again</button><button type="button" class="btn" data-action="endRequest">Cancel</button></p>`, 'ended').s;
    var b = app.querySelector('[data-action="resendRequest"]'); if (b) b.focus();
  }
  F.actions.cancelRequest = function () {
    if (!pending) return; var p = pending.p;
    clearTimeout(reqTimer); phase = 'done'; setStatus(p.id, 'cancelled'); forget(p.id);
    A.log(p.id, req.who, pending.how + ', not opened' + EM); pending = null;
    app.innerHTML = msgPage('Request cancelled', 'Tap or scan the card again if you need it.', backDemo(), 'ended').s;
  };
  F.actions.endRequest = function () { pending = null; phase = 'done'; app.innerHTML = msgPage('Profile not opened', 'Tap or scan the card again if you need it.', backDemo(), 'ended').s; };
  /* Demo mode on one device: the presenter answers as the patient. Same record change as the app, so the flow is real. */
  F.actions.demoApprove = function () { if (demo && pending && phase === 'waiting') setStatus(pending.p.id, 'approved'); };
  F.actions.demoDecline = function () {
    if (!demo || !pending || phase !== 'waiting') return; var p = pending.p, w = req.who, how = pending.how;
    setStatus(p.id, 'denied'); A.log(p.id, w, how + ', declined by ' + p.first + EM);
  };
  /* Move on when the request changes, whichever device or tab answered */
  S.sub(function () {
    /* A4: the patient chose Stop sharing now in their app. End the session at once, even mid-typing. */
    if (pid && !ended && openReq) {
      var po = sel.patient(pid), ro = po && po.accessRequest;
      if (ro && ro.id === openReq && ro.status === 'stopped') { ended = true; stoppedBy = po.first; clearInterval(timer); render(); return; }
    }
    if (phase !== 'waiting' || !pending || !req) return;
    var p = sel.patient(pending.p.id), r = p && p.accessRequest;
    if (!p || (!demo && p.card.status !== 'active')) {
      clearTimeout(reqTimer); phase = 'done'; pending = null;
      app.innerHTML = msgPage('This card is not active', 'It was turned off while the request was waiting. Ask the patient or their clinic for help.', '', 'inactive').s; return;
    }
    if (!r || r.id !== req.id) return;
    if (r.status === 'approved') approved(p);
    else if (r.status === 'denied') declined(p);
  });

  F.actions.consentDecline = function () {
    if (!pending) return; var x = pending; pending = null;
    var nm = document.getElementById('vw'); viewer = nm && nm.value.trim() ? nm.value.trim().slice(0, 80) : '';
    A.log(x.p.id, whoLabel(), x.how + ', not opened' + EM);
    app.innerHTML = msgPage('Profile not opened', 'Tap or scan the card again if you need it.', backDemo(), 'ended').s;
  };
  /* Priority order (from user testing, unchanged): at a glance, how to work with them, the paediatric notes.
     Then what they can do on their own, still building, contacts, records, and adding a note.
     Dec 1 review: each thing is said once where it already sat (V3 to V8, G1, G4). */
  function view(p, how) {
    var notes = sel.notesFor(p, 'adult'), vis = p.contacts.filter(function (c) { return c.visible; });
    /* Level system v2: own skills grouped by area, newest first; still building = skills up to the current level not yet own. No level numbers. */
    var own = sel.ownSkills(p), still = sel.stillBuilding(p), earned = p.earned || {};
    var ho = notes.filter(function (n) { return n.kind === 'Handoff note' && n.fields; })[0];
    /* V3: support notes join How to work as one entry. Big decisions already sit in At a glance, so they are left out. */
    var sup = (p.supportThisVisit || []).filter(function (x) { return x.text && !/decision/i.test(x.label || ''); });
    var work = p.howToWork.slice();
    if (sup.length) work.push({ by: sup[0].by || 'Paediatric team', date: sup[0].date || '', text: sup.map(function (x) { return x.text; }).join(' ') });
    var contact = function (c, role, chip) { return h`<div class="who"><span class="rl">${role}</span><div><b>${c.name}</b> ${chip || ''}</div>${c.phone ? h`<div class="muted">${c.phone}</div><div class="acts"><a class="btn btn-sm btn-primary key" href="${tel(c.phone)}">${ic('phone', 16)} Call</a><a class="btn btn-sm key" href="sms:${c.phone.replace(/[^\d+]/g, '')}">${ic('message', 16)} Message</a></div>` : h`<div class="muted">No phone on file</div>`}</div>`; };
    return h`${bar(p, how)}<main id="main" class="wrap">
      <section class="sheetc" style="--d:0"><div class="pt-head"><div class="pt-av">${U.avatar(p, 104)}</div><div class="grow"><h1>${sel.full(p)}</h1><div class="facts"><span>Age ${p.age}</span><span aria-hidden="true">·</span><span>Folio ID ${dispId(p)}</span></div><div>${U.pill(p.condition, 'blue')}</div></div></div>
        ${p.levelSignoff ? h`<p class="small muted" style="margin:1rem 0 0">Skills last signed off by ${p.levelSignoff.by}, ${fmtD(p.levelSignoff.date)}.</p>` : ''}</section>
      ${glance(p)}
      <section class="sheetc" style="--d:1"><h2>How to work with ${p.first}</h2><p class="small muted">Things that change how your team should interact</p>
        ${work.map(function (w) { return h`<div class="work note-sticky ${/^Patient/.test(w.by) ? 'voice-patient' : 'voice-team'}"><div class="by">${w.by}<span>${yr(w.date)}</span></div><p>${w.text}</p></div>`; })}</section>
      <section class="sheetc" style="--d:6"><h2>Notes from the paediatric team</h2><p class="small muted">Read-only history, so you can see what has been working.</p>
        ${notes.length ? notes.map(function (n) { return h`<div class="work"><div class="by">${n.kind}<span>${n.author} · ${fmtD(n.date)}</span></div><div><p>${n.text}</p>${n.fields ? handoff(n.fields, ho && n.id === ho.id) : ''}</div></div>`; }) : h`<p class="muted">No shared notes.</p>`}</section>
      <section class="sheetc" style="--d:5"><h2>What ${p.first} can do on their own</h2><p class="small muted">Signed off in person by the paediatric team.</p>
        ${own.length ? h`<div class="own-areas" style="margin-top:.75rem">${F.AREAS.map(function (a) { var list = own.filter(function (s) { return s.area === a.id; }); if (!list.length) return '';
          var row = function (s) { return h`<div class="it2"><b>${s.name}</b><span>${s.evidence}${earned[s.id] ? ' · since ' + monthD(earned[s.id]) : ''}</span></div>`; };
          /* V7: one line per area, open it for the skills */
          return h`<details class="own-line" data-k="own-${a.id}"><summary><b>${a.name}:</b> ${list.length} ${list.length === 1 ? 'skill' : 'skills'} on their own</summary><div class="sk2">${list.map(row)}</div></details>`; })}</div>` : h`<p class="muted">Nothing signed off yet.</p>`}
      </section>
      <section class="sheetc" style="--d:5"><h2>Still building</h2>
        ${still.length ? h`<div class="sk2" style="margin-top:.75rem">${still.map(function (s) { return h`<div class="it2"><b>${s.name} ${U.skillPill(p.skills[s.id])}</b><span>${s.evidence}</span></div>`; })}</div>` : h`<p class="muted">Nothing in progress right now.</p>`}</section>
      <div class="cols" style="margin-bottom:1.1rem">
        <section class="sheetc" style="--d:2"><h2>Family contacts</h2>${vis.length ? vis.map(function (c) { return contact(c, c.rel, trustChip(c)); }) : h`<p class="muted">${p.first} has chosen not to share family contacts.</p>`}</section>
        <section class="sheetc" style="--d:3"><h2>Past and current care team</h2>${p.careTeam.filter(function (c) { return c.name && c.name !== 'Not added yet'; }).map(function (c) { return contact(c, c.role); })}</section>
      </div>
      <section class="sheetc" style="--d:4"><h2>Records and resources ${p.first} has linked</h2><p class="small muted">${F.COPY.noRecords}</p>
        ${p.links.length ? p.links.map(function (l) { return h`<div class="who row"><div class="grow"><b>${l.title}</b><div class="small muted">${l.sub}</div></div><a class="btn btn-sm" href="${l.url}" target="_blank" rel="noopener noreferrer">Open ${ic('ext', 14)}</a></div>`; }) : h`<p class="muted">Nothing linked yet.</p>`}</section>
      <section class="sheetc add-note" style="--d:7"><h2>Add a clinician note</h2><p class="small muted">${p.first} sees this in their app.</p>
        <form data-submit="clinNote"><label for="cw">Your name and clinic</label><input id="cw" name="who" type="text" placeholder="Dr. Rivera, Westside Clinic" value="${viewer}" required><label for="cn">Note</label><textarea id="cn" name="text" rows="3" required></textarea><button class="btn btn-primary key" style="margin-top:1rem">Save note</button><p id="note-ok" class="ok" tabindex="-1" hidden>Saved. Your note is now in the list above.</p></form></section>
    </main>`;
  }

  var first = true;
  function render() {
    if (!first) app.classList.remove('enter'); else app.classList.add('enter'); first = false;
    setTimeout(function () { app.classList.remove('enter'); }, 1400);
    var p = pid ? sel.patient(pid) : null, how = demo ? 'Demo entry' : via;
    if (ended && stoppedBy) { app.innerHTML = msgPage(stoppedBy + ' stopped sharing', 'The profile is closed. Ask ' + stoppedBy + ' in person if you need it again.', backDemo(), 'ended').s; return; }
    if (ended) { app.innerHTML = msgPage('This session has ended', 'For privacy, the profile closes after ' + minutes() + ' minutes. Tap or scan the card again to reopen it.', backDemo(), 'ended').s; return; }
    if (p && p.card.status === 'active' || (demo && p)) {
      /* Keep open lists open when the store changes under the reader */
      var y = window.scrollY, keep = [].map.call(app.querySelectorAll('details[open][data-k]'), function (d) { return d.getAttribute('data-k'); });
      app.innerHTML = view(p, how).s; window.scrollTo(0, y);
      keep.forEach(function (k) { var d = app.querySelector('details[data-k="' + k + '"]'); if (d) d.open = true; }); return;
    }
    clearInterval(timer); ended = true;
    app.innerHTML = msgPage('This card is not active', 'It was turned off while open. Ask the patient or their clinic for help.', '', 'inactive').s;
  }

  function boot() {
    document.title = 'Folio · Care team view';
    if (demo && !params.get('p')) {
      var pts = S.get().patients.filter(function (x) { return x.card.status === 'active'; });
      app.innerHTML = h`${bar(null)}<main id="main" class="center">${U.mark(64)}<div class="eyebrow red">Demo mode</div><h1 style="font-size:2rem;margin:.4rem 0 .6rem">Pick a patient to preview</h1><p class="muted" style="margin-inline:auto">For the Folio team only. A real card opens to the patient's consent screen, and carries an unguessable link, never a name.</p>
        ${scanButton()}<div class="pick">${pts.map(function (x) { return h`<a href="?demo=1&p=${x.id}">${U.avatar(x, 40)}<span><b>${sel.full(x)}</b><br><span class="small muted">Folio ID ${dispId(x)}</span></span></a>`; })}</div></main>`.s;
      return;
    }
    if (!demo && !token) { app.innerHTML = msgPage('Open a patient\'s card', 'Tap the card to the back of your phone, or scan its QR code with the camera.', scanButton(), 'invalid').s; return; }
    var p = demo ? sel.patient(params.get('p')) : S.sel.byToken(token || '');
    if (!p) {
      var inactive = token && S.get().patients.some(function (x) { return x.card.token === token; });
      app.innerHTML = msgPage(inactive ? 'This card is not active' : 'We could not open this card', inactive ? 'It may have been replaced or turned off. Ask the patient or their clinic for help.' : 'The link is not recognised. Tap or scan the card again. If it keeps happening, contact the patient\'s clinic.', '', inactive ? 'inactive' : 'invalid').s;
      return;
    }
    pending = { p: p, how: demo ? 'Demo entry' : via };
    /* A reload while waiting picks the same request back up instead of sending a second one */
    var saved = null, r = p.accessRequest; try { saved = JSON.parse(sessionStorage.getItem(reqKey(p.id)) || 'null'); } catch (e) {}
    var age = r ? Date.now() - Date.parse(r.at) : Infinity;
    if (saved && r && r.id === saved.id && r.status === 'pending' && age < REQ_MS) {
      viewer = saved.viewer || ''; req = Object.assign({}, r); phase = 'waiting';
      reqTimer = setTimeout(expire, REQ_MS - age); showWaiting(p); return;
    }
    app.innerHTML = consentPage(p).s;
    var b = app.querySelector('.consent .btn-primary'); if (b) b.focus();
  }
  S.sub(function () { if (pid && !ended && !document.querySelector('dialog[open]') && !document.activeElement.matches('textarea,input')) render(); });
  boot();
})(window.Folio);
