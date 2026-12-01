/* Folio patient app: approve a care team before they see your profile (Dec 1 review).
   The adult care view (docs/card/card.js) writes a request onto the patient record:
     p.accessRequest = { id, who, named, how, at (ISO), status, decidedAt, until (ISO, while shared), endedAt }
     status: 'pending' | 'approved' | 'denied' | 'cancelled' | 'expired' | 'stopped' (teen ended it) | 'ended' (time ran out)
   The record reaches this phone through sync (another device) or the store's cross-tab sync (another tab).
   When the signed-in teen has a pending request, this shows a sheet on top of the app: Allow or Don't allow.
   Don't allow, Escape, the backdrop and swiping the sheet down all decline, so nothing opens by accident.
   While a profile is shared, a bar at the top says who can see it and until when, with Stop sharing now.
   Loaded after app.js and welcome.js, and uses the app's own sheet (F.UI.modal) and app.js is not changed. */
(function (F) {
  'use strict';
  var S = F.Store, sel = S.sel, A = S.act, U = F.UI, h = U.h, ic = U.ic;
  var EXPIRE_MS = 3 * 60000 + 30000; /* the card view gives up after 3 minutes; a little slack for clocks on two devices */
  var open = null, handled = {}, hidden = {};

  function mins() { return S.get().program.timeout || 15; }
  function signedInPatient() {
    if (!F.Session || F.Session.signedIn() !== 'teen') return null;
    var id = null; try { id = localStorage.getItem(F.Session.KEYS.pid); } catch (e) {}
    return id ? sel.patient(id) : null;
  }
  function live(r) { return !!(r && r.status === 'pending' && r.id && Date.now() - Date.parse(r.at) < EXPIRE_MS); }
  function sharing(r) { return !!(r && r.status === 'approved' && r.until && Date.parse(r.until) > Date.now()); }
  function busy() { return !!((F.Welcome && F.Welcome.open) || (window.FolioIntro && FolioIntro.playing)); }
  function clock(iso) { var t = new Date(iso); return isNaN(t) ? '' : t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }

  function howWords(how) {
    if (/QR/.test(how || '')) return 'scanned your card';
    if (/Typed/.test(how || '')) return 'typed your Folio ID';
    if (/Demo/.test(how || '')) return 'opened your card from the team demo';
    return 'tapped your card';
  }
  /* The care team view now requires a name and clinic before a request goes out */
  function asker(r) { return r.who || 'A care team'; }

  function show(p, r) {
    var time = clock(r.at), who = asker(r);
    var title = who + ' wants to see your Folio profile';
    open = { id: r.id, pid: p.id };
    var sheet = U.modal(h`<div class="apr">
      <div class="apr-ic" aria-hidden="true">${ic('shield', 28)}</div>
      <h2 id="apr-h">${title}</h2>
      <p>${who} ${howWords(r.how)}${time ? ' at ' + time : ''}. If you allow it, ${who} can see your profile for ${mins()} minutes.</p>
      <div class="apr-acts"><button type="button" class="ios-btn" data-action="aprAllow">Allow</button><button type="button" class="ios-btn sec" data-close>Don't allow</button></div>
      <p class="ios-cap">Not sure who this is? Choose Don't allow and ask in person. Every visit shows in your access log.</p></div>`,
      { label: title, cls: 'apr-wrap', onClose: function () { if (open && open.id === r.id) decide('denied'); } });
    open.sheet = sheet;
    var no = sheet && sheet.querySelector('[data-close]'); if (no) no.focus({ preventScroll: true });
  }

  /* Write the answer back to the record. The adult view is subscribed and moves on. */
  function decide(status) {
    if (!open) return; var o = open; open = null; handled[o.id] = 1;
    var p = sel.patient(o.pid), r = p && p.accessRequest;
    if (!r || r.id !== o.id || r.status !== 'pending') return;
    var now = new Date(), patch = { status: status, decidedAt: now.toISOString() };
    if (status === 'approved') patch.until = new Date(now.getTime() + mins() * 60000).toISOString();
    A.updatePatient(o.pid, { accessRequest: Object.assign({}, r, patch) });
    /* The emergency band (allergies, condition and insulin, emergency contact) is shown on the request screen before approval */
    if (status === 'denied') { A.log(o.pid, r.who, (r.how || 'Card tap') + ', declined by ' + p.first + ', emergency info shown'); U.toast('Not allowed. ' + asker(r) + ' saw only your emergency info.'); }
    else U.toast(asker(r) + ' can see your profile until ' + clock(patch.until));
  }
  /* Close our own sheet through its backdrop, so the app's sheet code handles focus and the exit animation */
  function closeOwn(o) { var w = o && o.sheet && o.sheet.closest('.ios-sheet-wrap'), s = w && w.querySelector('.ios-scrim'); if (s) s.click(); }

  F.actions.aprAllow = function () { if (!open) return; var o = open; decide('approved'); closeOwn(o); };

  /* A4: a bar while the profile is shared. Stop sharing now ends the adult's session at once (the card view watches the record). */
  var bar = null;
  function paintBar(p, r) {
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'apr-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Profile sharing');
      document.body.appendChild(bar);
    }
    var key = r.id + '|' + r.until;
    if (bar.getAttribute('data-k') === key) return;
    var first = !bar.getAttribute('data-k');
    bar.setAttribute('data-k', key); bar.setAttribute('data-id', r.id);
    bar.innerHTML = h`<span class="apr-bar-ic" aria-hidden="true">${ic('eye', 18)}</span>
      <p class="apr-bar-t" ${first ? 'aria-live="polite"' : ''}><b>${asker(r)}</b> can see your profile until ${clock(r.until)}</p>
      <button type="button" class="apr-bar-stop" data-action="aprStop">Stop sharing now</button>
      <button type="button" class="apr-bar-x" data-action="aprHide" aria-label="Hide this bar">${ic('x', 16)}</button>`.s;
  }
  function removeBar() { if (bar) { bar.remove(); bar = null; } }
  F.actions.aprStop = function () {
    var p = signedInPatient(), r = p && p.accessRequest; if (!sharing(r)) { removeBar(); return; }
    A.updatePatient(p.id, { accessRequest: Object.assign({}, r, { status: 'stopped', endedAt: new Date().toISOString() }) });
    removeBar(); U.toast('Sharing stopped. ' + asker(r) + ' can no longer see your profile.');
  };
  F.actions.aprHide = function () { if (bar) { hidden[bar.getAttribute('data-id')] = 1; removeBar(); } };

  function check() {
    var p = signedInPatient(), r = p && p.accessRequest;
    if (p && sharing(r) && !hidden[r.id]) paintBar(p, r); else removeBar();
    if (open) {
      /* Cancelled, expired, answered elsewhere, or a different person signed in: close quietly without answering */
      if (!p || p.id !== open.pid || !r || r.id !== open.id || !live(r)) { var o = open; open = null; handled[o.id] = 1; closeOwn(o); }
      return;
    }
    if (!p || !live(r) || handled[r.id] || busy()) return;
    show(p, r);
  }
  S.sub(check);
  setInterval(check, 2000); /* catches the welcome or intro closing, requests that run out, and the end of a share */
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setTimeout(check, 600);
})(window.Folio);
