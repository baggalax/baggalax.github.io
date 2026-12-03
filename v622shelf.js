/* v622shelf.js - BAGGA LAX 1.6 B22 (Friday): TROPHIES SIT ON THE SHELF (never hanging under the board)
 * Bug (Charlie, B21 box lobby): under "QUICK 0-0  TITLES 0" the shelf board showed with the trophies hanging BELOW it.
 * Cause: the lobby trophy shelf (v612lobby SHELF612) shows one row (26 px window, rows 25 px: trophy 18 + plank) and
 *  scrolls freely by drag / wheel. Any stop between two rows (e.g. 20 px) shows the upper row's plank at the top of the
 *  window and the next row's trophies under it, their own plank cut off - so with more trophies than fit on one row the
 *  shelf could rest in that state (it was not a drawing bug in the rows themselves).
 * Fix (kill __rl_no622shelf, read live): when the finger is up and the wheel is idle, the scroll eases to the nearest whole
 *  row (or the end), so a row always shows its trophies standing on its plank. Drag / wheel feel unchanged while moving.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SHELF622 || !Wn.SHELF612 || !SHELF612.S) return;
 const RH = 25, S = SHELF612.S;
 const L = Wn.SHELF622 = { snaps: 0 };
 let down = false, wheelT = 0;
 D.addEventListener('pointerdown', () => { down = true; }, true);
 const up = () => { down = false; };
 D.addEventListener('pointerup', up, true); D.addEventListener('pointercancel', up, true);
 D.addEventListener('wheel', () => { wheelT = performance.now(); }, { passive: true, capture: true });
 const d0 = SHELF612.draw;
 SHELF612.draw = function () {
  try {
   if (!Wn.__rl_no622shelf && !down && performance.now() - wheelT > 180 && S.max > 0) {
    const t = Math.min(S.max, Math.round(S.scroll / RH) * RH);
    if (Math.abs(S.scroll - t) > .5) { S.scroll += (t - S.scroll) * .35; } else if (S.scroll !== t) { S.scroll = t; L.snaps++; }
   }
  } catch (e) {}
  return d0.apply(this, arguments);
 };
})();
