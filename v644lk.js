/* v644lk.js - LOCKED ITEMS LOOK LOCKED (Bagga Lax 1.6.2 / 1.7, Charlie Dec 10: "the faceoff Beast stick when not unlocked
 *  shows its background - it should be blacked out. Check this for all locked items").
 * Special tiles (collab sticks like THE BEAST, Good Stick / WMB / FOA collab items, event items) paint their own card colours,
 *  art backdrop, glow and COLLAB tag - and some did that on LOCKED tiles too. A locked tile (.c17.lk, the Locker Room's
 *  "you don't own it" tile) now always gets the plain locked look: dark card, grey border, dark art box, no glow / shine /
 *  collab tag - like every other locked item (e.g. KROUNTER). Owned tiles are untouched.
 * CSS only. Kill: window.__rl_no644lk (checked once at load). */
(function () {
 'use strict';
 if (window.__rl_no644lk || document.getElementById('x644lk')) return;
 const st = document.createElement('style'); st.id = 'x644lk';
 st.textContent = [
  /* 1.6.2 Dec 10 (Charlie: can't scroll the card team UNIFORM SET picker on the phone): the picker's list always takes the finger scroll */
  '#panel .ct331sc{-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;min-height:0;overflow-y:auto}',
  'html body #panel .c17.lk,html body #panel .cd.lk{border-color:#3a434b!important;background:#0d1217!important;box-shadow:0 2px 0 #000!important;animation:none!important;filter:none!important}',
  'html body #panel .c17.lk::after,html body #panel .cd.lk::after{display:none!important;animation:none!important}',
  'html body #panel .c17.lk .art{background:radial-gradient(circle,#161d23,#0a0f13 70%)!important;box-shadow:none!important;animation:none!important}',
  'html body #panel .c17.lk .nm{color:#7f8a93!important}html body #panel .c17.lk .rr{color:#56606a!important}',
  'html body #panel .c17.lk .x636tag,html body #panel .c17.lk [class*="collab"],html body #panel .c17.lk [class*="Collab"]{display:none!important}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(st);
})();
