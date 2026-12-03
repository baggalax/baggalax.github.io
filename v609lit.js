/* v609lit.js - BAGGA LAX 1.6 B9: LIT STICK bulbs glow + blink EVERYWHERE the stick is drawn.
 * Bug: the LIT STICK ("STRUNG WITH CHRISTMAS LIGHTS - THEY BLINK") only had a red swirl stripe + a yellow flame flicker on
 *  the head; no bulbs, nothing blinked on the shaft.
 * Cause: v601winter gave it the generic cstick swirl/flame palette.
 * Fix: items17.js (bake, icon, palette - tagged "1.6 B9 (v609 lit)") turns every 3rd shaft pixel into a red / green / yellow /
 *  blue bulb that blinks in a chase on the stick's existing 3-phase flame clock (cached per phase: 3 bakes, no per-frame
 *  cost), with a soft halo where the bake has glow padding. That covers lobby heroes, in-game sprites (field + box), gear /
 *  locker previews, cards and shop / pass icons. This file adds the same bulbs to the HAND-DRAWN shaft line the game uses
 *  for dodges, rolls and the v609 shot animations (drawHandStick) - at most ~6 pixels a frame.
 * Kill switch: window.__rl_no609lit = true (old stripe look everywhere).
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.__rl_v609lit || typeof W0.drawHandStick !== 'function') return; W0.__rl_v609lit = 1;
 const H0 = W0.drawHandStick;
 W0.drawHandStick = function (x, y, hx, hy, long) {
  const r = H0.apply(this, arguments);
  try {
   const sc = W0.__v17sc, L = W0.LIT609;
   if (sc && sc.lit609 && L && !W0.__rl_no609lit && typeof HAS12 !== 'undefined' && HAS12) {
    const x0 = x, y0 = y - 11, x1 = hx, y1 = hy + 3, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    const ph = Math.floor(menuT * 6) % 3;
    for (let i = 2, k = 0; i < n - 1; i += 3, k++) {
     const px0 = Math.round(x0 + (x1 - x0) * i / n), py0 = Math.round(y0 + (y1 - y0) * i / n), c = k % 4, on = (c + ph) % 3 !== 0;
     if (on) { g.fillStyle = hexA(L.C[c], .35); g.fillRect(px0 - 1, py0 - 1, 3, 3); }
     g.fillStyle = on ? L.C[c] : L.D[c]; g.fillRect(px0, py0, 1, 1);
    }
   }
  } catch (e) {}
  return r;
 };
})();
