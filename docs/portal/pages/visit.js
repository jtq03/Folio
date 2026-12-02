/* Visit mode: a focused 3-step flow. Review skills, decide, write one note, sign off with the red star. */
(function (F) {
  var h = F.UI.h, ic = F.UI.ic, S = F.Store, sel = S.sel, U = F.UI, A = S.act;
  /* The teen's view of one skill: latest readiness check, else the area view from setup (same as the profile) */
  function skillView(p, s) {
    var c = (p.checks || []).length ? p.checks[p.checks.length - 1] : null;
    return (c && F.checkSkillView(c.answers, s.id)) || (p.selfCheck && p.selfCheck.skills && p.selfCheck.skills[s.area]) || '';
  }
  function fresh(pid) { F.ui.v = { pid: pid, step: 1, mode: 'advance', inPerson: false, confirmed: false, override: false, kind: 'Visit takeaway', text: '', shared: true, done: null }; }

  F.actions.vskill = function (el) { A.setSkill(el.dataset.pid, el.dataset.sid, el.dataset.v); };
  F.actions.vplace = function (el) { var r = A.placeFromCheck(el.dataset.pid); if (r) U.toast('Starting at Level ' + r.level + '. Check each skill with them.'); };
  F.actions.vstep = function (el) { F.ui.v.step = +el.dataset.v; F.rerender(true); };
  /* J1: mark (or unmark) this as the teen's last paediatric visit. Saves at once (p.lastPaeds). */
  F.actions.vlastPaeds = function (el) { var p = sel.patient(el.dataset.pid); A.markLastPaeds(p.id, el.checked); U.toast(el.checked ? 'Marked as ' + p.first + "'s last paediatric visit" : 'No longer marked as the last paediatric visit'); };
  F.actions.vmode = function (el) { F.ui.v.mode = el.dataset.v; F.ui.v.warn = false; F.rerender(false); };
  /* Decide step: the Next button looks disabled until the boxes are ticked, but still answers a click with a red notice
     that says what to tick (a truly disabled button gives no feedback at all). */
  F.actions.vdecide = function (el) {
    if (el.getAttribute('aria-disabled') === 'true') {
      F.ui.v.warn = true; F.rerender(false);
      var n = document.getElementById('v-need'); if (n) n.focus({ preventScroll: false });
      return;
    }
    F.ui.v.warn = false; F.ui.v.step = 3; F.rerender(true);
  };
  F.actions.vfinish = function (el) {
    var v = F.ui.v, p = sel.patient(v.pid);
    if (v.mode === 'hold') {
      if (v.text.trim()) A.addNote(p.id, { kind: v.kind, text: v.text.trim(), shared: v.shared, author: sel.me().name, role: 'peds' });
      v.done = { held: true }; F.rerender(true); return;
    }
    var lv = A.advance(p.id, { text: v.text.trim(), kind: v.kind, shared: v.shared });
    v.done = { level: lv, transfer: p.transferred }; F.rerender(true);
    U.toast(p.transferred ? 'Transfer complete' : p.first + ' is now Level ' + lv + '. ' + p.first + ' sees it in the app.', true);
  };

  /* Booked today first, by time. Then everyone else, ready to advance first. */
  F.Pages.visitPicker = function () {
    var all = S.get().patients, R = { ready: 0, track: 1, transferred: 2 };
    var isToday = function (p) { var nv = sel.nextVisit(p); return nv && U.daysFrom(nv) === 0; };
    var booked = all.filter(isToday).sort(function (a, b) { return sel.nextVisit(a) < sel.nextVisit(b) ? -1 : 1; });
    var rest = all.filter(function (p) { return !isToday(p); }).sort(function (a, b) { return R[sel.status(a)] - R[sel.status(b)] || (a.first < b.first ? -1 : 1); });
    var row = function (p, when) { return h`<tr>${when ? h`<td class="nowrap"><b>${U.clock(sel.nextVisit(p)) || 'Today'}</b></td>` : ''}<td><div class="row">${U.avatar(p, 36)}<b>${sel.full(p)}</b></div></td><td>${p.level} · ${sel.level(p.level).name}</td><td>${sel.ownCount(p)} of ${sel.currentSkills(p).length} <span class="small muted">(${sel.need(p)} needed)</span></td><td>${U.statusPill(p)}</td><td style="text-align:right"><a class="btn btn-sm ${when || sel.status(p) === 'ready' ? 'btn-primary' : ''}" href="#/visit/${p.id}">Start visit</a></td></tr>`; };
    var table = function (list, when, cap) { return h`<div class="table-wrap sec plain" style="padding:.5rem"><table class="data"><caption class="sr">${cap}</caption><thead><tr>${when ? h`<th scope="col">Time</th>` : ''}<th scope="col">Patient</th><th scope="col">Level</th><th scope="col">Signed off</th><th scope="col">Status</th><th scope="col"><span class="sr">Start</span></th></tr></thead>
      <tbody>${list.map(function (p) { return row(p, when); })}</tbody></table></div>`; };
    return { title: 'Visit mode', html: h`
      ${F.Pages.head('Visit mode', h`Who is in <em class="it">today</em>?`, '')}
      <h2 id="vp-today">Booked today</h2>
      ${booked.length ? table(booked, true, 'Booked today') : h`<p class="muted">No visits booked today.</p>`}
      <h2 id="vp-rest" style="margin-top:1.5rem">Not booked today</h2>
      ${table(rest, false, 'Not booked today')}` };
  };

  F.Pages.visit = function (params) {
    var p = sel.patient(params.id);
    if (!p) return { title: 'Visit', html: h`<h1>Patient not found</h1><p><a href="#/visit">Back</a></p>` };
    if (!F.ui.v || F.ui.v.pid !== p.id) fresh(p.id);
    var v = F.ui.v, req = sel.need(p), own = sel.ownCount(p), cs = sel.currentSkills(p), L = sel.level(p.level), top = p.level === 10, nx = sel.level(Math.min(p.level + 1, 10));

    if (v.done) {
      var d = v.done, nextReady = S.get().patients.filter(function (x) { return x.id !== p.id && sel.status(x) === 'ready'; })[0];
      return { title: 'Visit complete', html: h`<div class="done-sheet">
        ${d.held ? h`<h1>Visit saved</h1><p class="muted" style="margin-inline:auto">${p.first} stays at Level ${p.level}. Progress pauses, it never costs a level.</p>` :
        h`<div class="done-av">${U.avatar(p, 88)}</div><div class="eyebrow red">Signed off</div><h1>${d.transfer ? 'Transfer complete' : h`${p.first} is now <em class="it">Level ${d.level}</em>`}</h1>
        ${U.stamp(d.transfer ? 'Final sign-off' : 'Level ' + d.level + ' · ' + sel.level(d.level).name, sel.me().name + ', ' + U.fmtFull(new Date().toISOString().slice(0, 10)))}
        <p class="muted" style="margin-inline:auto">${p.first} sees this in the app right away${d.transfer ? '' : ', with a short celebration'}.</p>`}
        <div class="row wrap" style="justify-content:center;margin-top:1rem"><a class="btn btn-primary" href="#/patients/${p.id}" data-action="vreset">Back to ${p.first}</a>${nextReady ? h`<a class="btn" href="#/visit/${nextReady.id}">Next ready: ${nextReady.first}</a>` : ''}<a class="btn btn-quiet" href="#/">Home</a></div></div>` };
    }

    var steps = ['Review skills', 'Decide', 'Note and sign off'];
    var stepper = h`<ol class="stepper" aria-label="Visit steps">${steps.map(function (s, i) { var n = i + 1; return h`<li class="${n < v.step ? 'done' : ''}" ${n === v.step ? h`aria-current="step"` : ''}><b>${n < v.step ? '✓' : n}</b>${s}</li>`; })}</ol>`;
    var body;
    if (v.step === 1) {
      /* v3: the teen's self-check from app setup, shown as their view. It never sets a status (teen and clinician ratings only weakly agree). */
      /* v5: the readiness check. Each skill shows the teen's view (the middle of 3 answers) and the answers behind it. */
      /* Dec 1 review: minimal text, so the clinician can go yes, no, yes, no. Each skill shows only its name, its one
         "I can" sentence and the status control. No level intro, no instructions, no "What the clinic sees" lines. */
      var chk = (p.checks || []).length ? p.checks[p.checks.length - 1] : null;
      var place = chk ? F.checkPlace(chk.answers) : null, firstPlace = place && p.level === 1 && !((p.plant && p.plant.events) || []).some(function (e) { return e.type === 'signOff'; }) && place.level > 1;
      body = h`<h2>Level ${p.level} goal: ${L.goal}</h2>
        ${firstPlace ? h`<div class="notice">${ic('info')}<span>${p.first}'s readiness check suggests starting at Level ${place.level}: ${sel.level(place.level).goal}. Use it only as a starting point you agree with ${p.first}. <button class="btn btn-sm" data-action="vplace" data-pid="${p.id}">Start at Level ${place.level}</button></span></div>` : ''}
        ${p.questions.length ? h`<div class="vq"><p class="sub-label">${p.first}'s questions for this visit</p><ul>${p.questions.map(function (x) { return h`<li>${x}</li>`; })}</ul></div>` : ''}
        ${(p.goals || []).length ? h`<div class="vq"><p class="sub-label">${p.first}'s goals</p><ul>${p.goals.map(function (g) { var q = F.checkItem(g.id); return q ? h`<li>${q.goal} <span class="muted small">· ${g.done.filter(Boolean).length} of 3 steps done</span></li>` : ''; })}</ul></div>` : ''}
        ${cs.map(function (s) {
          var vw = skillView(p, s);
          return h`<div class="visit-skill" data-skill="${s.id}"><div><b>${s.name}</b><div class="small">${s.can}</div>${vw ? h`<span class="says-pill">${U.pill(p.first + ' says: ' + F.CHECK_WORD[vw], vw)}</span>` : ''}</div>
          <div class="seg" role="group" aria-label="${s.name} status">${['learning', 'help', 'own'].map(function (k) { return h`<button data-action="vskill" data-pid="${p.id}" data-sid="${s.id}" data-v="${k}" aria-pressed="${String(p.skills[s.id] === k)}">${F.SKILL_STATUS[k]}</button>`; })}</div></div>`; })}
        <div class="vmeds"><b>${sel.medsStale(p) ? 'Medications not confirmed' : 'Medications confirmed ' + U.fmtSmart(p.medsConfirmed.date)}</b><button class="btn btn-sm ${sel.medsStale(p) ? 'btn-primary' : ''}" data-action="confirmMeds" data-pid="${p.id}">${ic('check', 16)} ${sel.medsStale(p) ? 'Confirm' : 'Confirm again'}</button></div>
        <div class="row between" style="margin-top:1.25rem"><span class="muted">${own} of ${cs.length} On my own · ${req} needed to advance</span><button class="btn btn-primary" data-action="vstep" data-v="2">Next: decide ${ic('arrow', 16)}</button></div>`;
    } else if (v.step === 2) {
      var meets = own >= req, needOverride = v.mode === 'advance' && !meets;
      var cfg = S.get().program, ok = v.mode === 'hold' || ((!cfg.inPerson || v.inPerson) && v.confirmed && (!needOverride || v.override));
      var missing = v.mode === 'hold' ? [] : [cfg.inPerson && !v.inPerson ? 'I reviewed these skills in person' : '', !v.confirmed ? p.first + ' confirms being ready' : '', needOverride && !v.override ? 'Advance even though fewer skills are On my own' : ''].filter(Boolean);
      body = h`<h2>Decide</h2>
        <div class="notice">${ic('info')}<span>${meets ? own + ' of ' + cs.length + ' Level ' + p.level + ' skills are On my own. That meets the ' + req + ' needed.' : 'Only ' + own + ' of ' + cs.length + ' Level ' + p.level + ' skills are On my own. ' + req + ' are needed. You can still advance and leave a note.'}</span></div>
        <label class="choice"><input type="radio" name="vm" ${v.mode === 'advance' ? 'checked' : ''} data-action="vmode" data-v="advance"><span><b>${top ? 'Complete final sign-off and transfer' : 'Next: Level ' + nx.n + ', ' + nx.name + '.'}</b></span></label>
        <label class="choice"><input type="radio" name="vm" ${v.mode === 'hold' ? 'checked' : ''} data-action="vmode" data-v="hold"><span><b>Hold at Level ${p.level}</b><br><span class="muted small">Progress pauses. It never costs a level.</span></span></label>
        ${v.mode === 'advance' ? h`<div class="divider-label"><span class="eyebrow">Before you sign off</span></div>
          ${cfg.inPerson ? h`<label class="check"><input type="checkbox" ${v.inPerson ? 'checked' : ''} data-bind="vi"><span>I reviewed these skills in person at a routine visit</span></label>` : ''}
          <label class="check"><input type="checkbox" ${v.confirmed ? 'checked' : ''} data-bind="vc"><span>${p.first} confirms being ready to move up</span></label>
          ${needOverride ? h`<label class="check"><input type="checkbox" ${v.override ? 'checked' : ''} data-bind="vo"><span>Advance even though fewer than ${req} skills are On my own (note required)</span></label>` : ''}
` : ''}
        <label class="check last-paeds"><input type="checkbox" ${p.lastPaeds ? 'checked' : ''} data-change="vlastPaeds" data-pid="${p.id}"><span>This is ${p.first}'s last paediatric visit</span></label>
        <div class="row between" style="margin-top:1.25rem"><button class="btn" data-action="vstep" data-v="1">${ic('back', 16)} Back</button><button class="btn btn-primary ${ok ? '' : 'is-off'}" data-action="vdecide" ${ok ? '' : h`aria-disabled="true" aria-describedby="v-need"`}>Next: note ${ic('arrow', 16)}</button></div>
        ${!ok && v.warn && missing.length ? h`<p class="notice notice-err" id="v-need" role="alert" tabindex="-1">${ic('alert')}<span>Tick ${missing.length === 1 ? 'this box' : 'these boxes'} first: ${missing.join('; ')}.</span></p>` : !ok ? h`<p class="small muted v-need-hint" id="v-need">Tick the boxes above to continue.</p>` : ''}`;
    } else {
      var needNote = v.mode === 'advance' && !top && own < req, can = !needNote || v.text.trim().length > 2;
      body = h`<h2>One note, then sign off</h2><p class="muted">${p.first} sees every note in the app. ${p.first} decides who else does.</p>
        <label for="vk">Type</label><select id="vk" data-bind="vkind">${['Visit takeaway', 'Next-level goals', 'Handoff note', 'Behavioural note'].map(function (k) { return h`<option ${k === v.kind ? 'selected' : ''}>${k}</option>`; })}</select>
        <label for="vt">Note ${needNote ? '(required)' : '(optional)'}</label><textarea id="vt" rows="5" data-bind="vtext" placeholder="Write what ${p.first} should take away, what to work on for Level ${nx.n}, or what the adult team should know.">${v.text}</textarea>
        <label class="check"><input type="checkbox" ${v.shared ? 'checked' : ''} data-bind="vshare"><span>Show to future care teams</span></label>
        <div class="row between" style="margin-top:1.25rem"><button class="btn" data-action="vstep" data-v="2">${ic('back', 16)} Back</button>
        <button class="btn ${v.mode === 'advance' ? 'btn-cta' : 'btn-primary'}" data-action="vfinish" ${needNote ? h`data-need="1"` : ''} ${can ? '' : 'disabled aria-disabled="true"'}>${v.mode === 'advance' ? (top ? 'Sign off and complete transfer' : 'Sign off Level ' + nx.n) : 'Save visit'}</button></div>`;
    }
    return { title: 'Visit with ' + p.first, html: h`
      <a class="crumb crumb-icon" href="#/patients/${p.id}" aria-label="Back to ${sel.full(p)}" title="Back to ${sel.full(p)}">${ic('back', 18)}</a>
      ${F.Pages.head('', h`Visit with <em class="it">${p.first}</em>`, 'Level ' + p.level + ', ' + sel.level(p.level).name, h`<a class="btn btn-quiet" href="#/visit">Exit visit</a>`)}
      ${stepper}<section class="sec" style="max-width:860px">${body}</section>` };
  };
  F.actions.vreset = function () { F.ui.v = null; };
  /* A finished visit should not greet you again when you come back later */
  window.addEventListener('hashchange', function () { if (F.ui.v && F.ui.v.done) F.ui.v = null; if (F.ui.add && F.ui.add.created) F.ui.add = null; });

  /* Bind handlers for visit fields (data-bind writes F.ui[name]; map to F.ui.v) */
  document.addEventListener('input', function (e) { var el = e.target.closest('[data-bind]'); if (!el || !F.ui.v) return; var n = el.dataset.bind, v = F.ui.v;
    if (n === 'vtext') { v.text = el.value; var fb = document.querySelector('[data-action="vfinish"]'); if (fb && fb.dataset.need) { var ok = v.text.trim().length > 2; fb.disabled = !ok; if (ok) fb.removeAttribute('aria-disabled'); else fb.setAttribute('aria-disabled', 'true'); } } if (n === 'vkind') v.kind = el.value; if (n === 'vshare') v.shared = el.checked;
    if (n === 'vi') v.inPerson = el.checked; if (n === 'vc') v.confirmed = el.checked; if (n === 'vo') v.override = el.checked; });
  document.addEventListener('change', function (e) { var el = e.target.closest('[data-bind]'); if (!el || !F.ui.v) return; var n = el.dataset.bind, v = F.ui.v;
    if (n === 'vkind') v.kind = el.value; if (n === 'vshare') v.shared = el.checked; if (n === 'vi') v.inPerson = el.checked; if (n === 'vc') v.confirmed = el.checked; if (n === 'vo') v.override = el.checked;
    if (n === 'vi' || n === 'vc' || n === 'vo') F.rerender(false); });
})(window.Folio);
