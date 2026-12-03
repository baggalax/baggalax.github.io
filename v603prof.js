// ===== BAGGA LAX v603prof.js - 1.6 B6: PUBLIC PROFILE - STATS OPENS, BACK GOES BACK TO THE RANKINGS =====
// Bug 1 (Charlie): on a PUBLIC PROFILE (from the rankings) tapping STATS moved the button to the right and froze the screen.
// Cause: STATS sets lobby.card (the stats card). The online-lobby renderer (v590ll drawGear17) draws a profile and RETURNS
//   before its "if (lobby.card) drawLobbyCard()" line, so the card was never drawn, while every button below went dead
//   (live = !lobby.card) - nothing to tap. Dead buttons draw on the plain path, which ignores the profile's STATS move
//   (bottom-left), so STATS jumped back to its lobby spot on the right.
// Fix: while a profile shows a stats card, the profile is drawn as normal (STATS stays bottom-left) and the card is drawn on
//   top with the profile's team, with its own close / tap-outside -> back to the profile.
// Bug 2: BACK from a public profile went to the online lobby, not the rankings list.
// Cause: the profile remembers "came from the online lobby" when the lobby was still open under the rankings, and closeView
//   prefers that. Fix: a profile opened from the rankings goes back to the rankings, same tab, same scroll spot.
// Kill switch: window.__rl_no603prof.
(function () {
 'use strict';
 const Wn = window, LL = Wn.RK15LL;
 if (!LL || Wn.__prof603) return;
 const off = () => !!Wn.__rl_no603prof;
 const LOG = Wn.__prof603 = { card: 0, back: 0, err: null };
 const fail = (w, e) => { LOG.err = w + ': ' + String(e && e.message || e).slice(0, 160); };
 // ---- 1: the stats card on a profile ----
 const dg0 = Wn.drawGear17;
 let hid = false;   // the profile's DOM player / crew cards sit above the canvas: hidden while the stats card is up
 const domCards = show => { try { for (const el of document.querySelectorAll('.rk15cards')) el.style.visibility = show ? '' : 'hidden'; hid = !show; } catch (e) {} };
 if (typeof dg0 === 'function') Wn.drawGear17 = function () {
  if (hid && !(typeof lobby !== 'undefined' && lobby.card)) domCards(true);
  let card = null;
  try { if (!off() && LL.view && typeof lobby !== 'undefined' && lobby.card && GEAR17 && GEAR17.ll15) { card = lobby.card; lobby.card = null; } } catch (e) { fail('pre', e); }
  if (!card) return dg0.apply(this, arguments);
  let r;
  try { r = dg0.apply(this, arguments); } finally { if (lobby.card == null) lobby.card = card; }   // the profile, as without a card
  try {
   if (lobby.card) {
    const v = LL.view, sv = GEAR17.tid, sl = GEAR17.locked;
    if (v && v.tid) { GEAR17.tid = v.tid; GEAR17.locked = false; }
    try { drawLobbyCard(); LOG.card++; domCards(false); } finally { GEAR17.tid = sv; GEAR17.locked = sl; }
   }
  } catch (e) { fail('card', e); lobby.card = null; }
  return r;
 };
 // ---- 2: BACK goes to the rankings (same tab + scroll) ----
 let lbScroll = null;
 if (typeof PANEL_ACT !== 'undefined' && PANEL_ACT.rk15pf) {
  const pf0 = PANEL_ACT.rk15pf;
  PANEL_ACT.rk15pf = function (v) {
   try { const el = document.getElementById('rk15list'); lbScroll = el ? el.scrollTop : null; } catch (e) {}
   const r = pf0.apply(this, arguments);
   try { if (!off() && LL.view && LL.view.back && LL.view.back.screen === 'rk15lb') { LL.view.back.ll = false; LL.view.back.rk603 = 1; } } catch (e) { fail('pf', e); }
   return r;
  };
 }
 // after the rankings panel is drawn again, put the list back where it was
 const sp0 = Wn.syncPanel;
 if (typeof sp0 === 'function') Wn.syncPanel = function () {
  const r = sp0.apply(this, arguments);
  try {
   if (!off() && lbScroll != null && screen === 'rk15lb') {
    const el = document.getElementById('rk15list');
    if (el && el.scrollHeight > el.clientHeight) { el.scrollTop = lbScroll; lbScroll = null; LOG.back++; }
   }
  } catch (e) { fail('scroll', e); }
  return r;
 };
 // the stats card's own BACK/CLOSE and the profile's BACK keep working through the existing handlers; leaving the profile
 // for any other screen forgets the saved scroll
 setInterval(() => { try { if (lbScroll != null && screen !== 'rk15lb' && screen !== 'gear17') lbScroll = null; } catch (e) {} }, 1000);
})();
