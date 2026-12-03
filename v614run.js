/* v614run.js - BAGGA LAX 1.6 B12 (Friday): BOX BALL CARRIER RUN CYCLE (up / down / diagonals)
 * Bug (Charlie): "There's no running animation when players are facing any direction rn in box so it looks like a moving png".
 * Cause: the ball carrier is drawn with the game's 8-way CRADLE frames (d8frame: 'cradleN' -> 'd8S_crN_L' etc.). The box art has
 *  no cradle frames for the up / down / diagonal views, so v601boxspr.boxName maps every 'd8?_crN' to the one STANDING frame
 *  'bx_d8S_idle_R' / 'bx_d8N_idle_R'. Result: a box carrier running up, down or diagonally slides in a frozen pose (left /
 *  right were fine: bx_cradle0-3). Not a B10/B11 regression (b8m and b9b do the same). Field is fine (it has d8 cradle art);
 *  box players without the ball and box goalies out of the crease already run (bx_d8?_runN, bxgoalie_run0/1).
 * Fix: in box games only, while the carrier is MOVING (the game's own test: p.anim changed in the last 0.12 s), d8frame is
 *  asked for 'runN' instead of 'cradleN' (same stride index), so boxName picks the box 8-way RUN frames (bx_d8S_run0-3,
 *  bx_d8N_run0-3; legs move). The stick + ball are drawn separately (drawHandStick / drawBallNow), unchanged. Standing
 *  still keeps the idle pose. User and CPU, offline and online (purely visual, both phones draw the same).
 * Kill switch: window.__rl_no614run. No ids, storage keys or net messages touched. Load after v601boxspr.js.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.RUN614 || typeof Wn.d8frame !== 'function') return;
 const LOG = { swap: 0, err: 0 };
 const off = () => !!(Wn.__rl_no614run || Wn.__rl_v124gb || Wn.__rl_no601spr);
 const D0 = Wn.d8frame;
 Wn.d8frame = function (p, fr) {
  try {
   if (!off() && p && typeof fr === 'string' && fr.charCodeAt(0) === 99 && /^cradle\d$/.test(fr)) {
    const G = typeof game !== 'undefined' ? game : null;
    if (G && G.box601) {
     const t = typeof menuT === 'number' ? menuT : 0;
     if (t - (p._mv == null ? -9 : p._mv) < .12) { const n = D0.apply(this, arguments); if (typeof n === 'string' && n.indexOf('d8') === 0) { LOG.swap++; return D0.call(this, p, 'run' + fr.charAt(6)); } return n; }   // only the 8-way views (left / right keep bx_cradle0-3)
    }
   }
  } catch (e) { LOG.err++; }
  return D0.apply(this, arguments);
 };
 Wn.RUN614 = { LOG: LOG };
})();
