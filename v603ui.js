// ===== BAGGA LAX v603ui.js - 1.6 B6: LOBBY TROPHIES NEVER ON THE CHIRP BUTTON =====
// Bug: at 667x375 a trophy stood on top of the CHIRP button in the lobby (and the box lobby).
// Cause: the B5 trophy packer (items17 drawTrophies) checks the buttons registered so far THIS frame, but CHIRP, TEAM CREW
//   and STATS are drawn after the trophies, so the packer never saw them.
// Fix: this file keeps a copy of the last frame's button list (window.__uiPrev603); items17 adds it to its check, keeps
//   trophies off the low buttons right of the player and can shrink them to 14 / 12 px so all 5 fit on the free floor.
// Kill switch: window.__rl_no603tro (items17 falls back to B5 placement).
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__ui603 || typeof Wn.render !== 'function') return;
 Wn.__ui603 = 1;
 const R0 = Wn.render;
 Wn.render = function () {
  const r = R0.apply(this, arguments);
  try { if (!Wn.__rl_no603tro && typeof uiSpecs !== 'undefined' && Array.isArray(uiSpecs)) Wn.__uiPrev603 = uiSpecs.slice(); } catch (e) {}
  return r;
 };
})();
