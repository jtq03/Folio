/* Admin pages: Access log, Resources, Team, Settings. */
(function (F) {
  var h = F.UI.h, ic = F.UI.ic, S = F.Store, sel = S.sel, U = F.UI, A = S.act;
  F.ui.af = 'all'; F.ui.aq = '';
  F.actions.afilter = function (el) { F.ui.af = el.dataset.v; F.rerender(false); };
  F.actions.exportAccess = function () {
    var rows = [['When', 'Patient', 'Who', 'How']].concat(S.get().access.map(function (a) { var p = sel.patient(a.pid); return [a.time, p ? sel.full(p) : a.pid, a.who, a.how]; }));
    F.download('folio-access-log.csv', rows);
  };

  F.Pages.access = function () {
    var ui = F.ui, all = S.get().access.slice().sort(function (a, b) { return a.time < b.time ? 1 : -1; }), q = (ui.aq || '').toLowerCase();
    var rows = all.filter(function (a) { var p = sel.patient(a.pid), nm = p ? sel.full(p).toLowerCase() : ''; return (ui.af === 'all' || (ui.af === 'tap' ? a.how.indexOf('Card') === 0 : a.how === 'Portal')) && (!q || nm.indexOf(q) >= 0 || a.who.toLowerCase().indexOf(q) >= 0); });
    var chip = function (v, l) { return h`<button class="chip" data-action="afilter" data-v="${v}" aria-pressed="${String(ui.af === v)}">${l}</button>`; };
    return { title: 'Access log', html: h`
      ${F.Pages.head('Compliance', h`Access <em class="it">log</em>`, 'Who opened a profile and when, including ER card taps. Every open is recorded.', h`<button class="btn" data-action="exportAccess">Export CSV</button>`)}
      <div class="notice" style="margin-bottom:1rem">${ic('shield')}<span>Card sessions end after ${S.get().program.timeout || 15} minutes. Patients can see who opened their profile in their app.</span></div>
      <div class="toolbar"><div class="search">${ic('search', 18)}<label class="sr" for="aq">Search the log</label><input id="aq" type="search" placeholder="Search patient or person" value="${ui.aq}" data-bind="aq" data-rerender autocomplete="off"></div><div class="chips" role="group" aria-label="Filter">${chip('all', 'All')}${chip('tap', 'Card taps')}${chip('portal', 'Portal')}</div></div>
      <div class="table-wrap sec plain" style="padding:.5rem"><table class="data"><caption class="sr">Access log</caption><thead><tr><th scope="col">When</th><th scope="col">Patient</th><th scope="col">Who</th><th scope="col">How</th></tr></thead>
      <tbody>${rows.map(function (a) { var p = sel.patient(a.pid); return h`<tr><td class="nowrap">${U.fmtSmart(a.time, true)}</td><td>${p ? h`<a class="rowlink" href="#/patients/${p.id}">${sel.full(p)}</a>` : a.pid}</td><td>${a.who}</td><td>${a.how.indexOf('Card') === 0 ? U.pill(a.how, 'blue') : a.how}</td></tr>`; })}</tbody></table>${rows.length ? '' : U.empty('Nothing here', 'No opens match.')}</div>` };
  };

  /* Dec 1 review: one form for add and edit. Type Video shows a "Video link" field (YouTube or an MP4 web address),
     saved on the resource as r.video; the patient app plays it or shows a placeholder. */
  var TOPICS = ['Learn', 'Visits', 'Speaking up'];
  var LV_OPTS = F.LEVELS.map(function (l) { return 'Level ' + l.n; });
  /* Default length per type: guides and worksheets are read, videos and checklists are not */
  function defMins(kind) { return kind === 'Guide' || kind === 'Worksheet' ? '5 min read' : '5 min'; }
  /* Level range as words: "All levels", "Level 4", "Levels 3 to 6" (r.levels {from, to}; absent or null means all) */
  F.Pages.levelRange = function (r) {
    var l = r && r.levels; if (!l || (l.from <= 1 && l.to >= 10)) return 'All levels';
    return l.from === l.to ? 'Level ' + l.from : 'Levels ' + l.from + ' to ' + l.to;
  };
  function resForm(r) {
    var tag = r && r.tags && r.tags[0] || 'Learn', topics = TOPICS.indexOf(tag) < 0 ? TOPICS.concat([tag]) : TOPICS, lv = r && r.levels;
    var dlg = U.formModal({ title: r ? 'Edit resource' : 'Add a resource', lead: 'Published resources appear in the patient app.', fields: [
      { name: 'title', label: 'Title', req: true, value: r ? r.title : '' }, { name: 'kind', label: 'Type', type: 'select', options: ['Guide', 'Checklist', 'Video', 'Worksheet'], value: r ? r.kind : 'Guide' },
      { name: 'video', label: 'Video link (YouTube or MP4 web address)', type: 'url', value: r && r.video || '' },
      { name: 'mins', label: 'Length', value: r ? r.mins : defMins('Guide') }, { name: 'tag', label: 'Topic', type: 'select', options: topics, value: tag },
      { name: 'lvFrom', label: 'Levels: from', type: 'select', options: LV_OPTS, value: 'Level ' + (lv ? lv.from : 1) }, { name: 'lvTo', label: 'Levels: to', type: 'select', options: LV_OPTS, value: 'Level ' + (lv ? lv.to : 10) },
      { name: 'body', label: 'Content', type: 'textarea', req: true, value: r ? r.body : '' }], cta: r ? 'Save changes' : 'Add resource',
      onSubmit: function (d) {
        var a = +String(d.lvFrom).replace(/\D/g, '') || 1, b = +String(d.lvTo).replace(/\D/g, '') || 10;
        if (a > b) { var t = a; a = b; b = t; }
        /* Level 1 to 10 is all levels: stored as null so the seed range is not copied back on the next load */
        var f = { title: d.title, kind: d.kind, mins: d.mins, body: d.body, video: d.kind === 'Video' ? (d.video || '').trim() : '', levels: a === 1 && b === 10 ? null : { from: a, to: b } };
        if (r) { f.tags = [d.tag].concat((r.tags || []).filter(function (t) { return t !== d.tag; }).slice(1)); A.updateResource(r.id, f); U.toast('Resource saved'); }
        else { f.tags = [d.tag]; A.addResource(f); U.toast('Resource added'); }
      } });
    if (!dlg) return;
    var kind = dlg.querySelector('#f_kind'), vid = dlg.querySelector('#f_video'), lab = dlg.querySelector('label[for="f_video"]'), mins = dlg.querySelector('#f_mins');
    var sync = function () {
      var on = kind.value === 'Video'; vid.style.display = lab.style.display = on ? '' : 'none'; vid.disabled = !on;
      /* Swap the default length with the type, unless someone typed their own */
      if (mins && (mins.value === '5 min read' || mins.value === '5 min' || !mins.value)) mins.value = defMins(kind.value);
    };
    kind.addEventListener('change', sync); sync();
  }
  F.actions.addResource = function () { resForm(null); };
  F.actions.editRes = function (el) { var r = S.get().resources.filter(function (x) { return x.id === el.dataset.id; })[0]; if (r) resForm(r); };
  F.actions.togglePub = function (el) { A.togglePublish(el.dataset.id); };
  /* Only resources the clinic added (r.custom) can be deleted. Built-in Folio guides can only be unpublished. */
  F.actions.rmRes = function (el) { var r = S.get().resources.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!r || !r.custom) return; U.confirmModal({ title: 'Delete this resource?', body: 'Patients will no longer see it. This cannot be undone.', cta: 'Delete', danger: true, onOk: function () { A.removeResource(r.id); U.toast('Resource deleted'); } }); };
  F.actions.prevRes = function (el) { var r = S.get().resources.filter(function (x) { return x.id === el.dataset.id; })[0]; U.modal(h`<div class="eyebrow">${r.kind} · ${r.mins}</div><h2 style="margin:.4rem 0 .75rem">${r.title}</h2>${r.video ? h`<p class="small">${ic('link', 16)} <a href="${r.video}" target="_blank" rel="noopener">Open the video ${ic('ext', 13)}</a></p>` : ''}<p>${r.body}</p><div class="mform-actions"><button class="btn btn-primary" data-close>Done</button></div>`); };

  F.Pages.resources = function () {
    var rs = S.get().resources;
    return { title: 'Resources', html: h`
      ${F.Pages.head('Library', h`<em class="it">Resources</em>`, 'Curate what patients see in their app. Unpublish to hide a resource. Resources your clinic added can also be deleted.', h`<button class="btn btn-primary" data-action="addResource">${ic('plus')} Add resource</button>`)}
      <div class="table-wrap sec plain" style="padding:.5rem"><table class="data"><caption class="sr">Resources</caption><thead><tr><th scope="col">Title</th><th scope="col">Type</th><th scope="col">Topic</th><th scope="col">Levels</th><th scope="col">Published</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
      <tbody>${rs.map(function (r) { return h`<tr><td><b>${r.title}</b><div class="tiny muted">${r.mins}${r.custom ? ' · Added by your clinic' : ''}${r.kind === 'Video' ? (r.video ? ' · Video link added' : ' · No video link yet') : ''}</div></td><td>${r.kind}</td><td>${(r.tags || []).join(', ')}</td><td class="nowrap">${F.Pages.levelRange(r)}</td>
        <td><label class="switch"><input type="checkbox" ${r.published ? 'checked' : ''} data-change="togglePub" data-id="${r.id}" aria-label="Published: ${r.title}"><span class="track"></span></label></td>
        <td style="text-align:right"><span class="row gap-s" style="justify-content:flex-end"><button class="btn btn-sm" data-action="prevRes" data-id="${r.id}">Preview</button><button class="btn btn-sm btn-quiet" data-action="editRes" data-id="${r.id}" aria-label="Edit ${r.title}">${ic('edit', 16)}</button>${r.custom ? h`<button class="btn btn-sm btn-quiet" data-action="rmRes" data-id="${r.id}" aria-label="Delete ${r.title}">${ic('trash', 16)}</button>` : ''}</span></td></tr>`; })}</tbody></table></div>` };
  };

  F.actions.invite = function () {
    U.formModal({ title: 'Invite a team member', lead: 'They get an email to set up their account.', cta: 'Send invite', fields: [
      { name: 'name', label: 'Full name', req: true }, { name: 'email', label: 'Work email', type: 'email', req: true }, { name: 'title', label: 'Job title' }, { name: 'role', label: 'Role', type: 'select', options: Object.keys(F.ROLES), value: 'Clinician' }],
      onSubmit: function (d) { A.invite(d); U.toast('Invite sent to ' + d.email); } });
  };
  F.actions.roleChange = function (el) { A.setRole(el.dataset.id, el.value); U.toast('Role updated'); };
  F.actions.userOff = function (el) { var u = S.get().team.filter(function (x) { return x.id === el.dataset.id; })[0]; U.confirmModal({ title: 'Deactivate ' + u.name + '?', body: 'They lose access immediately. Their notes stay.', cta: 'Deactivate', danger: true, onOk: function () { A.setActive(u.id, false); U.toast(u.name + ' deactivated'); } }); };
  F.actions.userOn = function (el) { A.setActive(el.dataset.id, true); U.toast('Reactivated'); };

  F.Pages.team = function () {
    var tm = S.get().team, me = S.get().me;
    return { title: 'Team', html: h`
      ${F.Pages.head('Staff', h`<em class="it">Team</em>`, '', h`<button class="btn btn-primary" data-action="invite">${ic('plus')} Invite</button>`)}
      <div class="table-wrap sec plain" style="padding:.5rem"><table class="data"><caption class="sr">Team members</caption><thead><tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
      <tbody>${tm.map(function (u) { return h`<tr><td><div class="row">${U.avatar(u, 36)}<div><b>${u.name}</b>${u.id === me ? ' (you)' : ''}<div class="tiny muted">${u.title} · ${u.email}</div></div></div></td>
        <td>${u.id === me ? h`<span>${u.role}</span>` : h`<label class="sr" for="r-${u.id}">Role for ${u.name}</label><select id="r-${u.id}" style="width:auto;min-height:38px" data-change="roleChange" data-id="${u.id}">${Object.keys(F.ROLES).map(function (r) { return h`<option ${r === u.role ? 'selected' : ''}>${r}</option>`; })}</select>`}</td>
        <td>${u.invited ? U.pill('Invited', 'blue') : u.active ? U.pill('Active', 'ready') : U.pill('Deactivated', 'neutral')}</td>
        <td style="text-align:right">${u.id === me ? '' : u.active || u.invited ? h`<button class="btn btn-sm btn-quiet" data-action="userOff" data-id="${u.id}">Deactivate</button>` : h`<button class="btn btn-sm" data-action="userOn" data-id="${u.id}">Reactivate</button>`}</td></tr>`; })}</tbody></table></div>
      <section class="sec" style="margin-top:1.25rem"><h2>What each role can do</h2><div class="perm-grid" style="margin-top:.75rem">${Object.keys(F.ROLES).map(function (r) { return h`<div class="panel"><b>${r}</b><p class="small" style="margin:.25rem 0 0">${F.ROLES[r]}</p></div>`; })}</div><p class="small muted" style="margin-top:.75rem">Roles are shown for the prototype. They are not enforced yet.</p></section>` };
  };

  /* Settings */
  var OPTS = {
    text: [['sm', 'Small'], ['md', 'Default'], ['lg', 'Large'], ['xl', 'Extra large']],
    contrast: [['normal', 'Standard'], ['high', 'High contrast']],
    motion: [['auto', 'Match my device'], ['reduce', 'Reduce motion']],
    spacing: [['normal', 'Default'], ['relaxed', 'Relaxed']]
  };
  F.actions.a11y = function (el) { S.a11y.set(el.dataset.k, el.dataset.v); };
  /* Dec 1 review: portal appearance. Light is the default; saved on this device only (folio.portal.theme), applied by portal/intro.js. */
  var THEMES = [['light', 'Light'], ['dark', 'Dark'], ['auto', 'Match my device']];
  function portalTheme() { try { return localStorage.getItem('folio.portal.theme') || 'light'; } catch (e) { return 'light'; } }
  F.actions.portalTheme = function (el) {
    var t = el.dataset.v, r = document.documentElement;
    try { localStorage.setItem('folio.portal.theme', t); } catch (e) {}
    if (t === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t);
    F.rerender(false);
  };
  /* Demo figure for Insights: how many patients the program can follow. Not a real clinic number. */
  F.actions.progCap = function (el) { A.program({ capacity: +el.value }); U.toast('Saved'); };
  F.actions.timeout = function (el) { A.program({ timeout: +el.value }); U.toast('Saved'); };
  F.actions.notify = function (el) { var o = {}; o[el.dataset.k] = el.checked; A.program(o); };
  F.actions.exportAll = function () { F.download('folio-roster.csv', [['Name', 'Folio ID', 'Age', 'Level', 'Status']].concat(S.get().patients.map(function (p) { return [sel.full(p), p.folioId, p.age, p.level, sel.status(p)]; }))); };

  F.Pages.settings = function () {
    var a = S.a11y.get(), cfg = S.get().program, st = S.get().clinic, me = sel.me();
    /* Sync across devices (shared/js/sync.js). Off: one plain line. On: live status, workspace and Sync now. */
    var syncSec = function () {
      var Y = F.Sync || { status: 'off', text: function () { return 'Sync is off. Devices keep their own copy.'; } };
      if (Y.status === 'off') return h`<section class="sec sync-sec" aria-labelledby="h-sync"><h2 id="h-sync">Sync</h2><p class="small muted">Sync is off. Devices keep their own copy.</p><p class="small muted">To join your team, open the setup link a teammate copied from their Settings.</p></section>`;
      return h`<section class="sec sync-sec" aria-labelledby="h-sync"><h2 id="h-sync">Sync</h2>
        <p class="sync-line"><span class="sync-chip" data-sync-state="${Y.status}" role="status" aria-live="polite"><span class="sync-dot" aria-hidden="true"></span><span data-sync-text>${Y.text()}</span></span></p>
        <dl class="kv"><dt>Workspace</dt><dd><code>${Y.ws}</code></dd></dl>
        <div class="row wrap">${Y.enabled ? h`<button class="btn" data-action="syncNow">${ic('refresh', 16)} Sync now</button>` : ''}<button class="btn" data-action="syncCopy" data-v="portal">Copy setup link</button></div>
        <p class="small muted">Open the setup link on a new device to join this workspace. For the other parts of Folio: <button class="btn-link" data-action="syncCopy" data-v="app">copy the patient app link</button> or <button class="btn-link" data-action="syncCopy" data-v="card">copy the adult view link</button>.</p>
        <p class="small muted">Patients, notes, cards, the access log, the team list, resources and program settings sync to every device that uses this workspace. Sign-in, accessibility and other settings for this device stay on this device. Reset demo data resets every device in this workspace.</p>
        <p class="small muted">Prototype only. Anyone who has the setup link or the workspace name can read this demo data, photos included. Never add real patient details or real photos. A real service needs proper sign-in.</p></section>`;
    };
    var seg = function (k, label) { return h`<div class="setting"><div><b id="lb-${k}">${label}</b></div><div class="seg" role="group" aria-labelledby="lb-${k}">${OPTS[k].map(function (o) { return h`<button data-action="a11y" data-k="${k}" data-v="${o[0]}" aria-pressed="${String(a[k] === o[0])}">${o[1]}</button>`; })}</div></div>`; };
    var sw = function (k, label, desc) { return h`<div class="setting"><div><b>${label}</b><p>${desc}</p></div><label class="switch"><input type="checkbox" ${cfg[k] !== false ? 'checked' : ''} data-change="notify" data-k="${k}" aria-label="${label}"><span class="track"></span></label></div>`; };
    var checks = ['Patient and guardian consent recorded at enrolment', 'Every profile open is logged', 'Folio stores links to records, never records', 'Card sessions time out', 'Patients can see who opened their profile'];
    return { title: 'Settings', html: h`
      ${F.Pages.head('', h`<em class="it">Settings</em>`, '')}
      <section class="sec account-sec" aria-labelledby="h-account">
        <h2 id="h-account">Account</h2>
        <div class="account-row">${U.avatar(me, 52)}<div class="grow"><b>${me.name}</b><span class="small muted">${me.title} · ${me.role}</span><span class="small">Signed in on this device. Folio remembers you after a reload or restart until you log out.</span></div>
          <button class="btn" data-action="signOut">Log out</button></div>
        <p class="small muted account-note">Log out keeps patient data. Reset demo data is under Data.</p>
      </section>
      <div class="settings-grid">
        <section class="sec"><h2>Accessibility</h2><p class="small muted">Text scales everywhere. Reduce motion removes sliding and lifting.</p><div class="setting setting-tsl"><div><b id="lb-text">Text size</b><p>Drag to make text larger everywhere on this device.</p></div>${U.textSlider({ id: 'tsl-portal', label: 'Text size' })}</div>${seg('contrast', 'Contrast')}
          <div class="setting"><div><b id="lb-theme">Appearance</b></div><div class="seg" role="group" aria-labelledby="lb-theme">${THEMES.map(function (o) { return h`<button data-action="portalTheme" data-v="${o[0]}" aria-pressed="${String(portalTheme() === o[0])}">${o[1]}</button>`; })}</div></div>${seg('motion', 'Motion')}${seg('spacing', 'Text spacing')}</section>
        <section class="sec"><h2>Notifications</h2>${sw('n_ready', 'Patient ready to advance', 'When a patient reaches the skills needed.')}${sw('n_tap', 'Card tapped', 'Each time a card opens a profile.')}</section>
        <section class="sec"><h2>Privacy and compliance</h2>
          <div class="setting"><div><label for="to" style="margin:0">Card session timeout</label><p>How long a tap-opened profile stays open.</p></div><select id="to" style="width:auto" data-change="timeout">${[5, 10, 15, 30].map(function (n) { return h`<option value="${n}" ${n === (cfg.timeout || 15) ? 'selected' : ''}>${n} minutes</option>`; })}</select></div>
          <ul class="card-list" style="margin-top:.5rem">${checks.map(function (c) { return h`<li>${ic('check', 18)}<span>${c}</span></li>`; })}</ul>
          <p class="small muted">Prototype checklist. Not legal advice. A real deployment needs a privacy review under the rules that apply to the hospital.</p></section>
        <section class="sec" aria-labelledby="h-rules"><h2 id="h-rules">Program rules</h2>
          <div class="setting"><div><label for="req" style="margin:0">Skills needed to move up</label><p>Out of the 4 skills in each level.</p></div><select id="req" style="width:auto" data-change="progReq">${[2, 3, 4].map(function (n) { return h`<option value="${n}" ${n === (+cfg.requiredSkills || 3) ? 'selected' : ''}>${n} of 4</option>`; })}</select></div>
          <div class="setting"><div><b>Sign off in person</b><p>Visit mode asks you to confirm an in-person review.</p></div><label class="switch"><input type="checkbox" ${cfg.inPerson !== false ? 'checked' : ''} data-change="progPerson" aria-label="Sign off in person"><span class="track"></span></label></div></section>
        <section class="sec"><h2>Clinic</h2><dl class="kv"><dt>Hospital</dt><dd>${st.org}</dd><dt>Team</dt><dd>${st.team}</dd><dt>Condition package</dt><dd>Type 1 diabetes</dd></dl>
          <div class="setting"><div><label for="cap" style="margin:0">Program capacity</label><p>How many patients the program can follow. Demo figure, used on Insights.</p></div><select id="cap" style="width:auto" data-change="progCap">${[20, 30, 40, 60, 80].map(function (n) { return h`<option value="${n}" ${n === F.Pages.capacity() ? 'selected' : ''}>${n} patients</option>`; })}</select></div></section>
        ${syncSec()}
        <section class="sec"><h2>Data</h2><p class="small muted">${F.Sync && F.Sync.enabled ? 'Reset demo data puts patients, notes, cards and the access log back to the starting demo on every device in this workspace. You stay signed in.' : 'Reset demo data puts patients, notes, cards and the access log back to the starting demo on this device. You stay signed in.'}</p><div class="row wrap"><button class="btn" data-action="exportAll">Export roster (CSV)</button><button class="btn btn-danger" data-action="resetDemo">Reset demo data</button></div></section>
      </div>` };
  };
  F.actions.syncCopy = function (el) { if (!F.Sync || !F.Sync.copy) return; F.Sync.copy(el.dataset.v).then(function (y) { U.toast(y ? 'Link copied. Open it on the new device.' : 'Could not copy. The link is ' + F.Sync.link(el.dataset.v)); }); };
  F.actions.syncNow = function () { if (!F.Sync || !F.Sync.enabled) return; F.Sync.now().then(function () { U.toast(F.Sync.status === 'synced' ? 'Synced' : F.Sync.text()); }); };
})(window.Folio);
