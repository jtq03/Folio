/* Patients roster. Flat table, search, filters. Dec 1 review: Last visit and Next visit replace Last note, sorted by next visit. */
(function (F) {
  var h = F.UI.h, ic = F.UI.ic, S = F.Store, sel = S.sel, U = F.UI;
  F.ui.pf = 'all'; F.ui.pq = ''; F.ui.ps = 'next'; F.ui.plv = 0;
  /* Links like #/patients?f=ready or ?lv=4 always apply on a real navigation */
  function fromHash() { var m = /[?&]f=([a-z]+)/.exec(location.hash), l = /[?&]lv=(\d+)/.exec(location.hash); if (/^#\/patients\/?(\?|$)/.test(location.hash)) { if (m) F.ui.pf = m[1] === 'attention' ? 'all' : m[1]; F.ui.plv = l ? +l[1] : 0; } }
  fromHash(); window.addEventListener('hashchange', fromHash);
  F.actions.plvClear = function () { F.ui.plv = 0; if (/lv=/.test(location.hash)) history.replaceState(null, '', '#/patients'); F.rerender(false); };
  F.actions.pfilter = function (el) { F.ui.pf = el.dataset.v; F.rerender(false); };

  /* Physical Folio tags in the pilot carry a short card ID (FO-1001). Feature checked: shows only when the data has p.cardId. */
  var SHAPES = { star: 'Star', cloud: 'Cloud', heart: 'Heart', tag: 'Rectangular tag', rounded: 'Rounded card' };
  F.Pages.cardId = function (p) { return (p && (p.cardId || (p.card && p.card.cardId))) || ''; };
  F.Pages.shapeName = function (p) { var k = p && p.card && p.card.shape; return SHAPES[k] || ''; };
  F.Pages.cidChip = function (p) { var c = F.Pages.cardId(p); return c ? h`<span class="cid" title="Card ID">${c}</span>` : ''; };
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

  F.Pages.patients = function (params, q) {
    var ui = F.ui;
    /* Forgiving search: name, the 8-digit Folio ID (spaces or not) or the card ID ("FO-1004", "fo1004", "FO 1004") */
    var all = S.get().patients, term = norm(ui.pq), digits = term.replace(/\D/g, ''), cardQ = /^fo\d*$/.test(term);
    var list = all.filter(function (p) {
      var okF = (ui.pf === 'all' || (ui.pf === 'novisit' ? !p.transferred && !sel.nextVisit(p) : sel.status(p) === ui.pf)) && (!ui.plv || p.level === ui.plv);
      var cid = norm(F.Pages.cardId(p));
      var okQ = !term || norm(sel.full(p)).indexOf(term) >= 0 ||
        (cardQ ? cid && cid.indexOf(term) === 0 : digits && (String(p.folioId).indexOf(digits) >= 0 || (digits.length >= 3 && cid.indexOf(digits) >= 0)));
      return okF && okQ;
    });
    /* Next visit soonest first. Patients with no visit booked come last, longest since their last visit first. */
    var byName = function (a, b) { return a.first < b.first ? -1 : a.first > b.first ? 1 : 0; };
    var byLast = function (a, b) { var x = sel.lastVisit(a), y = sel.lastVisit(b); return x < y ? -1 : x > y ? 1 : byName(a, b); };
    var sorters = {
      next: function (a, b) { var x = sel.nextVisit(a), y = sel.nextVisit(b); if (x && y) return x < y ? -1 : x > y ? 1 : byName(a, b); if (x || y) return x ? -1 : 1; return byLast(a, b); },
      last: byLast, name: byName, level: function (a, b) { return b.level - a.level || byName(a, b); }
    };
    list.sort(sorters[ui.ps] || sorters.next);
    var cnt = function (s) { return all.filter(function (p) { return s === 'novisit' ? !p.transferred && !sel.nextVisit(p) : sel.status(p) === s; }).length; };
    var chip = function (v, label) { return h`<button class="chip" data-action="pfilter" data-v="${v}" aria-pressed="${String(ui.pf === v)}">${label}</button>`; };

    return {
      title: 'Patients',
      html: h`
      ${F.Pages.head('Patients', 'My patients', 'Patients who opted in to Folio. Open one to review skills, add notes or start a visit.', h`<a class="btn btn-primary" href="#/add">${ic('plus')} Add patient</a>`)}
      <div class="toolbar" role="search">
        <div class="search">${ic('search', 18)}<label class="sr" for="pq">Search by name, Folio ID or card ID</label><input id="pq" type="search" placeholder="Search name, Folio ID or card ID (FO-1001)" value="${ui.pq}" data-bind="pq" data-rerender autocomplete="off"></div>
        <div class="chips" role="group" aria-label="Filter">${chip('all', 'All ' + all.length)}${chip('ready', 'Ready to advance ' + cnt('ready'))}${chip('track', 'On track ' + cnt('track'))}${chip('novisit', 'No visit booked ' + cnt('novisit'))}${ui.plv ? h`<button class="chip" aria-pressed="true" data-action="plvClear" aria-label="Clear level ${ui.plv} filter">Level ${ui.plv} ${ic('x', 14)}</button>` : ''}</div>
        <label class="sr" for="ps">Sort by</label>
        <select id="ps" style="width:auto" data-bind="ps" data-rerender><option value="next" ${ui.ps === 'next' ? 'selected' : ''}>Sort: next visit</option><option value="last" ${ui.ps === 'last' ? 'selected' : ''}>Sort: longest since last visit</option><option value="name" ${ui.ps === 'name' ? 'selected' : ''}>Sort: name</option><option value="level" ${ui.ps === 'level' ? 'selected' : ''}>Sort: level</option></select>
      </div>
      <p class="small muted" aria-live="polite">${list.length} of ${all.length} patients</p>
      <div class="table-wrap sec plain" style="padding:.5rem">
        <table class="data">
          <caption class="sr">Patients</caption>
          <thead><tr><th scope="col">Patient</th><th scope="col">Folio ID</th><th scope="col">Level</th><th scope="col">Last visit</th><th scope="col">Next visit</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
          <tbody>${list.map(function (p) { return h`<tr class="${sel.status(p) === 'ready' ? 'is-ready' : ''}">
            <td><div class="row">${U.avatar(p, 36)}<div><a class="rowlink" href="#/patients/${p.id}">${sel.full(p)}</a><div class="tiny muted">Age ${p.age} · ${p.condition}</div></div></div></td>
            <td><span class="fid-cell">${sel.fid(p.folioId)}${F.Pages.cidChip(p)}</span></td>
            <td><div><b>${p.level} · ${sel.level(p.level).name}</b></div>${U.lvbar(p.level)}</td>
            <td>${sel.lastVisit(p) ? U.fmtFull(sel.lastVisit(p)) : h`<span class="muted">Not recorded</span>`}</td>
            <td>${sel.nextVisit(p) ? h`<b class="nowrap">${U.fmtFull(sel.nextVisit(p))}</b>` : h`<span class="muted">None booked</span>`}</td>
            <td>${U.statusPill(p)}</td>
            <td style="text-align:right"><a class="btn btn-sm" href="#/visit/${p.id}">Start visit</a></td></tr>`; })}</tbody>
        </table>
        ${list.length ? '' : U.empty('No patients match', 'Try a different name, ID or filter.')}
      </div>`
    };
  };
})(window.Folio);
