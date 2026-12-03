/* v603boxrink.js - BAGGA LAX 1.6 B6: BOX RINK FLUSH LEFT + A FREE COLUMN ON THE RIGHT (box games only).
 * Charlie (iPhone 852x393 / 874x402): the rink is still not edge to edge; make it slightly bigger, shift it LEFT so it
 *   nearly touches the left edge, leave a column on the RIGHT for future buttons, same height, HUD + jumbotron readable.
 * Cause: v601rink sized the rink W - 12 (cap 388) and CENTRED it (camX = (FL - W) / 2): 6 px of stands each side.
 * Fix: rink length = W - CFG.left - CFG.right (cap raised to 440, so any wider screen fills too), camera puts the left
 *   boards CFG.left px from the left edge; the right CFG.right px stay free (stands) for buttons. Height unchanged.
 *   Note: the game canvas is 180 px high, so 852x393 and 874x402 are 390-391 px wide: the rink goes 378 -> 377 px and
 *   moves 5 px left; a wider rink would eat the button column. Tune CFG here.
 * Hooks: v601rink rinkLen() + camLock() ask this file first. Kill switch: window.__rl_no603rink = true (B5 rink back).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOX603RINK) return;
 const CFG = { left: 1, right: 12, max: 440, min: 276 };
 const off = () => !!(Wn.__rl_no603rink || Wn.__rl_no602wide || Wn.__rl_v124gb);
 Wn.BOX603RINK = {
  CFG: CFG,
  on: () => !off(),
  len: w => Math.max(CFG.min, Math.min(CFG.max, Math.floor((w - CFG.left - CFG.right) / 2) * 2)),
  cam: () => -CFG.left
 };
})();
