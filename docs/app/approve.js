/* Folio patient app: approve a care team before they see your profile (Dec 1 review).
   The adult care view (docs/card/card.js) writes a request onto the patient record:
     p.accessRequest = { id, who, named, how, at (ISO), status: 'pending' | 'approved' | 'denied' | 'cancelled' | 'expired', decidedAt }
   The record reaches this phone through sync (another device) or the store's cross-tab sync (another tab).
   When the signed-in teen has a pending request, this shows a sheet on top of the app: Allow or Don't allow.
   Don't allow, Escape, the backdrop and swiping the sheet down all decline, so nothing opens by accident.
   Loaded after app.js and welcome.js, and uses the app's own sheet (F.UI.modal) and app.js is not changed. */
(function (F) {
  'use strict';
  var S = F.Store, sel = S.sel, A = S.act, U = F.UI, h = U.h, ic = U.ic;
  var EXPIRE_MS = 3 * 60000 + 30000; /* the card view gives up after 3 minutes; a little slack for clocks on two devices */
  var open = null, handled = {};

  function signedInPatient() {
    if (!F.Session || F.Session.signedIn() !== 'teen') return null;
    var id = null; try { id = localStorage.getItem(F.Session.KEYS.pid); } catch (e) {}
    return id ? sel.patient(id) : null;
  }
  function live(r) { return !!(r && r.status === 'pending' && r.id && Date.now() - Date.parse(r.at) < EXPIRE_MS); }
  function busy() { return !!((F.Welcome && F.Welcome.open) || (window.FolioIntro && FolioIntro.playing)); }

  function howWords(how) {
    if (/QR/.test(how || '')) return 'scanned your card';
    if (/Typed/.test(how || '')) return 'typed your Folio ID';
    if (/Demo/.test(how || '')) return 'opened your card from the team demo';
    return 'tapped your card';
  }
  function asker(r) { return r.named ? r.who : /demo/i.test(r.who || '') ? 'Someone on the Folio team (demo)' : 'Someone at a clinic'; }

  function show(p, r) {
    var mins = S.get().program.timeout || 10, at = new Date(r.at), time = isNaN(at) ? '' : at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    var title = asker(r) + ' wants to open your Folio profile';
    open = { id: r.id, pid: p.id };
    var sheet = U.modal(h`<div class="apr">
      <div class="apr-ic" aria-hidden="true">${ic('shield', 28)}</div>
      <h2 id="apr-h">${title}</h2>
      <p>They ${howWords(r.how)}${time ? ' at ' + time : ''}.${r.named ? '' : ' They did not add a name.'} If you allow it, they can see your care team view for ${mins} minutes.</p>
      <div class="apr-acts"><button type="button" class="ios-btn" data-action="aprAllow">Allow</button><button type="button" class="ios-btn sec" data-close>Don't allow</button></div>
      <p class="ios-cap">Not sure who this is? Choose Don't allow and ask them in person. Every visit shows in your access log.</p></div>`,
      { label: title, cls: 'apr-wrap', onClose: function () { if (open && open.id === r.id) decide('denied'); } });
    open.sheet = sheet;
    var no = sheet && sheet.querySelector('[data-close]'); if (no) no.focus({ preventScroll: true });
  }

  /* Write the answer back to the record. The adult view is subscribed and moves on. */
  function decide(status) {
    if (!open) return; var o = open; open = null; handled[o.id] = 1;
    var p = sel.patient(o.pid), r = p && p.accessRequest;
    if (!r || r.id !== o.id || r.status !== 'pending') return;
    A.updatePatient(o.pid, { accessRequest: Object.assign({}, r, { status: status, decidedAt: new Date().toISOString() }) });
    if (status === 'denied') { A.log(o.pid, r.who, (r.how || 'Card tap') + ', declined by ' + p.first); U.toast('Not allowed. Nothing was shown.'); }
    else U.toast('Allowed. They can see your profile for ' + (S.get().program.timeout || 10) + ' minutes.');
  }
  /* Close our own sheet through its backdrop, so the app's sheet code handles focus and the exit animation */
  function closeOwn(o) { var w = o && o.sheet && o.sheet.closest('.ios-sheet-wrap'), s = w && w.querySelector('.ios-scrim'); if (s) s.click(); }

  F.actions.aprAllow = function () { if (!open) return; var o = open; decide('approved'); closeOwn(o); };

  function check() {
    var p = signedInPatient(), r = p && p.accessRequest;
    if (open) {
      /* Cancelled, expired, answered elsewhere, or a different person signed in: close quietly without answering */
      if (!p || p.id !== open.pid || !r || r.id !== open.id || !live(r)) { var o = open; open = null; handled[o.id] = 1; closeOwn(o); }
      return;
    }
    if (!p || !live(r) || handled[r.id] || busy()) return;
    show(p, r);
  }
  S.sub(check);
  setInterval(check, 2000); /* catches the welcome or intro closing, and requests that run out */
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setTimeout(check, 600);
})(window.Folio);
