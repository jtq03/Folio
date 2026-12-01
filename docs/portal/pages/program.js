/* Program pages: Levels and skills (configure), Insights (program-level numbers). */
(function (F) {
  var h = F.UI.h, ic = F.UI.ic, S = F.Store, sel = S.sel, U = F.UI, A = S.act;

  F.actions.progReq = function (el) { A.program({ requiredSkills: +el.value }); U.toast('Saved: ' + el.value + ' of 4 skills needed at each level'); };
  F.actions.lvAll = function (el) { var o = {}; if (el.dataset.v === '1') F.LEVELS.forEach(function (l) { o[l.n] = true; }); F.ui.lvOpen = o; document.querySelectorAll('.lv-curr details[data-lv]').forEach(function (d) { d.open = el.dataset.v === '1'; }); };
  document.addEventListener('toggle', function (e) { var d = e.target; if (!d || !d.dataset || !d.dataset.lv) return; F.ui.lvOpen = F.ui.lvOpen || {}; F.ui.lvOpen[d.dataset.lv] = d.open; }, true);
  F.actions.progMonths = function (el) { A.program({ minMonths: +el.value }); U.toast('Saved'); };
  F.actions.progPerson = function (el) { A.program({ inPerson: el.checked }); U.toast('Saved'); };
  F.actions.exportLevels = function () {
    /* Level system v2: one row per skill, with its level, goal, area, activities and sticker */
    var rows = [['Level', 'Level name', 'Phase', 'Level goal', 'Who leads', 'Folio unlocks', 'Skill id', 'Area', 'Skill', 'I can', 'How (3 activities)', 'What the clinic sees', 'Guide', 'Sticker', 'Plant']];
    F.LEVELS.forEach(function (l) { l.skills.forEach(function (sk) {
      var g = sk.guide ? (S.get().resources || []).filter(function (r) { return r.id === sk.guide; })[0] : null;
      rows.push([l.n, l.name, l.phase, l.goal, l.leads, l.unlocks, sk.id, F.AREA_BY_ID[sk.area].name, sk.name, sk.can, sk.how.join(' | '), sk.evidence, g ? g.title : '', sk.sticker.name, l.plant.name]);
    }); });
    F.download('folio-levels-type1-diabetes.csv', rows);
  };
  F.download = function (name, rows) {
    var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    U.toast('Downloaded ' + name);
  };

  /* Dec 1 review: no rules box, no "How to move up" and no proposal text. The patient chart sits near the top and the
     five areas move to the bottom, under the ten levels. The program settings still apply (Visit mode reads them). */
  F.Pages.levels = function () {
    var pts = S.get().patients, act = pts.filter(function (p) { return !p.transferred; });
    return { title: 'Levels and skills', html: h`
      ${F.Pages.head('Program', h`Levels and <em class="it">skills</em>`, 'How a program configures levels and skill checklists. Each condition is a package.', h`<button class="btn" data-action="exportLevels">Export CSV</button>`)}
      <div class="pkg" role="group" aria-label="Condition packages" style="margin-bottom:1.25rem"><button class="chip" aria-pressed="true">Type 1 diabetes</button></div>
      <section class="sec taped" style="margin-bottom:1.25rem" aria-labelledby="h-where"><div class="sec-head"><h2 id="h-where">Where patients are</h2><a class="small" href="#/patients">Patients</a></div>
        ${F.Pages.stairs(act)}
        <p class="small muted" style="margin:.75rem 0 0">Each step is a level. The number above is how many patients are on it. Choose a step to see who is there.</p></section>
      <section class="sec lv-curr"><div class="sec-head"><h2>Ten levels, 40 skills</h2><span class="row"><button class="btn btn-sm btn-quiet" data-action="lvAll" data-v="1">Expand all</button><button class="btn btn-sm btn-quiet" data-action="lvAll" data-v="0">Collapse all</button></span></div>
        <ol class="rm-list">${F.LEVELS.map(function (l) { var cnt = act.filter(function (p) { return p.level === l.n; }).length;
          return h`<li class="rm-lv"><details data-lv="${l.n}" ${F.ui.lvOpen && F.ui.lvOpen[l.n] ? 'open' : ''}><summary><span class="rm-n">${l.n}</span><span class="rm-t"><b>${l.name}: ${l.goal}</b><span class="small muted">${l.leads} · ${cnt} ${cnt === 1 ? 'patient' : 'patients'}</span></span></summary>
            <p class="small">${l.intro}</p><p class="small muted"><b>Unlocks:</b> ${l.unlocks}</p>
            <div class="table-wrap"><table class="data"><caption class="sr">Level ${l.n} skills</caption><thead><tr><th scope="col">Skill</th><th scope="col">Area</th><th scope="col">I can</th><th scope="col">How</th><th scope="col">What the clinic sees</th></tr></thead>
            <tbody>${l.skills.map(function (sk) { return h`<tr><td><b>${sk.name}</b><div class="small muted">${sk.id}</div></td><td>${F.AREA_BY_ID[sk.area].name}</td><td>${sk.can}</td><td><ul class="small">${sk.how.map(function (x) { return h`<li>${x}</li>`; })}</ul></td><td>${sk.evidence}</td></tr>`; })}</tbody></table></div></details></li>`; })}</ol></section>
      <section class="sec" style="margin-top:1.25rem"><h2>Five areas, used as themes</h2><p class="small muted">Each level has its own goal and 4 skills, 40 in all. Every skill carries one of these areas as a tag for colour and reporting. Levels measure skills, never health outcomes.</p>
        ${F.AREAS.map(function (a, i) { var c = F.ALL_SKILLS.filter(function (s) { return s.area === a.id; }).length; return h`<div class="skillrow"><b style="font:600 1.3rem var(--font-display);width:1.5rem">${i + 1}</b><div class="nm"><b>${a.name}</b><span class="small muted">${a.sub}</span></div><span class="small muted">${c} skills</span></div>`; })}</section>` };
  };

  /* Program capacity for Insights. A demo figure (program.capacity, set in Settings > Clinic), default 40. */
  F.Pages.capacity = function () { var c = +(S.get().program || {}).capacity; return c > 0 ? c : 40; };
  /* A ring for "share of capacity in use". Decorative SVG; the figure and words next to it are the text equivalent. */
  function ring(pct) {
    var v = Math.max(0, Math.min(100, pct));
    return U.raw('<svg class="ring" viewBox="0 0 42 42" width="132" height="132" aria-hidden="true" focusable="false"><circle cx="21" cy="21" r="15.915" fill="none" stroke-width="5" class="ring-t"/><circle cx="21" cy="21" r="15.915" fill="none" stroke-width="5" class="ring-v" stroke-dasharray="' + v + ' ' + (100 - v) + '" stroke-dashoffset="25" stroke-linecap="' + (v > 0 && v < 100 ? 'round' : 'butt') + '"/></svg>');
  }

  /* Dec 1 review: Insights keeps only charts with a purpose. Enrolled, capacity in use, patients at each level, who is
     ready to advance, card taps and transfers, and the skills most often still Learning. No phases, no time saved stub. */
  F.Pages.insights = function () {
    var pts = S.get().patients, acc = S.get().access;
    var act = pts.filter(function (p) { return !p.transferred; }), n = act.length, cap = F.Pages.capacity(), pct = Math.round(n / cap * 100);
    var lc = {}; act.forEach(function (p) { sel.currentSkills(p).forEach(function (s) { if (p.skills[s.id] === 'learning') lc[s.id] = (lc[s.id] || 0) + 1; }); });
    var stuck = Object.keys(lc).sort(function (a, b) { return lc[b] - lc[a] || (a < b ? -1 : 1); }).slice(0, 5);
    var taps = acc.filter(function (a) { return a.how.indexOf('Card') === 0; }).length, moved = pts.filter(function (p) { return p.transferred; }).length;
    var ready = act.filter(function (p) { return sel.status(p) === 'ready'; });
    return { title: 'Insights', html: h`
      ${F.Pages.head('Program', h`<em class="it">Insights</em>`, 'Program-level numbers for the hospital. Demo data only.')}
      <div class="stats"><div class="stat"><span class="eyebrow">Enrolled</span><b>${n}</b><span>patients in the program</span></div><div class="stat"><span class="eyebrow">Capacity in use</span><b>${pct}%</b><span>${n} of ${cap} places</span></div><div class="stat"><span class="eyebrow">Ready to advance</span><b>${ready.length}</b><span>${n ? Math.round(ready.length / n * 100) : 0}% of patients</span></div><div class="stat"><span class="eyebrow">Card taps</span><b>${taps}</b><span>${moved ? moved + ' transferred to adult care' : 'ER and adult clinic opens'}</span></div></div>
      <div class="grid2">
        <section class="sec" aria-labelledby="h-cap"><h2 id="h-cap">Program capacity</h2>
          <div class="ring-wrap">${ring(pct)}<div><b class="ring-n">${pct}%</b><p class="small" style="margin:.25rem 0 0">${n} patients enrolled out of ${cap} places. ${Math.max(cap - n, 0)} places open.</p></div></div>
          <p class="small muted" style="margin:.75rem 0 0">Capacity is a demo figure. Change it in Settings, under Clinic.</p></section>
        <section class="sec" aria-labelledby="h-ready"><div class="sec-head"><h2 id="h-ready">Ready to advance</h2><a class="small" href="#/patients?f=ready">See all</a></div>
          ${ready.length ? h`<ul class="card-list">${ready.map(function (p) { return h`<li>${U.avatar(p)}<div class="grow"><a class="title" href="#/patients/${p.id}">${sel.full(p)}</a><div class="small muted">Level ${p.level} to ${Math.min(p.level + 1, 10)}</div></div><a class="btn btn-sm" href="#/visit/${p.id}">Start visit</a></li>`; })}</ul>` : U.empty('No one is ready yet', 'Skills still being practised.')}</section>
      </div>
      <section class="sec taped" style="margin-top:1.25rem" aria-labelledby="h-lv"><div class="sec-head"><h2 id="h-lv">Patients at each level</h2><a class="small" href="#/levels">Levels and skills</a></div>
        ${F.Pages.stairs(act)}
        <p class="small muted" style="margin:.75rem 0 0">Each step is a level. The number above is how many patients are on it. Choose a step to see who is there.</p></section>
      <section class="sec" style="margin-top:1.25rem"><h2>Most often still learning</h2>${stuck.length ? h`<ol class="stuck">${stuck.map(function (id) { var sk = F.SKILL_BY_ID[id]; return h`<li><b>${sk.name}</b> <span class="small muted">Level ${sk.level} · ${F.AREA_BY_ID[sk.area].name} · ${lc[id]} ${lc[id] === 1 ? 'patient' : 'patients'}</span></li>`; })}</ol>` : U.empty('Nothing stuck', 'No current-level skill is at Learning.')}<p class="small muted">Current-level skills at Learning. A good place for a new guide or group session.</p></section>` };
  };
})(window.Folio);
