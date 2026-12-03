/* v609ctl.js - BAGGA LAX 1.6 B9 (Friday): ON DEFENSE YOU ALONE MOVE YOUR PLAYER (box + field). Kill: window.__rl_no609ctl
 * Bug (Charlie): "On defense in box my player moves by himself and kinda fights me."
 * Cause: updateDefense (game.js) runs the AI defence for every defender. Your controlled defender (G.dctl) only skips it
 *   while the joystick is held (G.run); with the stick idle he falls through to the AI marking / slide / zone / fast-break
 *   targets and walks on his own. While the stick is held, add-ons that run after it (box sag, rides, clears) and the
 *   clear branch can still add sideways AI movement, and the auto-switch (dAutoTick: slides, hot picks) can hand your
 *   control to another man in the middle of a run. Same code path on the field.
 * Fix (wraps step only, while the defence screen runs):
 *   - joystick idle: your defender stays exactly where he is (0 drift); his idle animation still plays.
 *   - joystick held: he moves only along the stick direction (any sideways / backwards AI part of the frame's move is
 *     removed; speed along the stick is the game's own).
 *   - the loose-ball auto-chase (game.js: after 2 s of a loose ball it fakes a joystick run toward the ball for your man)
 *     is dropped: your man chases only if you push the stick.
 *   - the auto-switch never moves your control while the stick is held; it may switch when the stick is idle (AI then
 *     takes the old man back, as before).
 *   Not touched: hits / knock-downs / stuns (physics), your own check lunge, faceoffs and stoppage resets (other screens), your clears (the clear holder is yours to move as before),
 *   the tutorial. CPU and the other players: unchanged. No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CTL609) return;
 const off = () => !!(Wn.__rl_no609ctl || Wn.__rl_v124gb);
 const LOG = Wn.CTL609 = { held: 0, idle: 0, cut: 0, keep: 0, err: 0, lastErr: null };
 const S0 = Wn.step;
 if (typeof S0 !== 'function') return;
 let AUTO = null;   // the G.run object the engine's auto-chase made (not your stick)
 const free = d => !d || d.down > 0 || d.stun > 0 || d.kb || d.lunge;
 Wn.step = function (dt) {
  let G = null, d = null, x = 0, y = 0, run = null, ok = false;
  try {
   G = typeof game !== 'undefined' ? game : null;
   ok = !off() && !!G && !G.tutorial && screen === 'defense' && !!G.ball && G.ball.state !== 'clear' && !!G.dctl && G.players && G.players.includes(G.dctl) && !free(G.dctl);
   if (ok) { if (G.run && G.run === AUTO) { G.run = null; LOG.chase = (LOG.chase || 0) + 1; } d = G.dctl; x = d.x; y = d.y; run = G.run ? { x: G.run.x, y: G.run.y } : null; ok = { ac: G.autoChase || 0 }; }
  } catch (e) { ok = false; }
  const r = S0.apply(this, arguments);
  if (!ok) return r;
  try {
   if (G.run && (G.autoChase || 0) !== ok.ac && !run) { AUTO = G.run; G.run = null; LOG.chase = (LOG.chase || 0) + 1; }
   if (game !== G || screen !== 'defense' || !G.players.includes(d)) return r;
   // 1.6 B9b (Charlie: "AUTO SWITCH isn't working"): this line put control back on the old man whenever the stick was
   // held - on a phone the stick is nearly always held, so passes, pick-ups, slides and beaten-man switches never stuck.
   // The game's own auto-switch (dAutoTick / dTake, its setting) decides again, as in B8; only AI steering of the man you
   // control is still removed below. Old behaviour: window.__rl_no609b9bsw = true
   if (Wn.__rl_no609b9bsw && run && G.dctl !== d && !free(d)) { G.dctl = d; LOG.keep++; }
   if (G.dctl !== d || free(d)) return r;
   if (!run || !(Math.hypot(run.x, run.y) > 0)) {
    if (d.x !== x || d.y !== y) { d.x = x; d.y = y; LOG.idle++; }
   } else {
    const L = Math.hypot(run.x, run.y), ux = run.x / L, uy = run.y / L, mx = d.x - x, my = d.y - y, s = Math.max(0, mx * ux + my * uy);
    const nx = x + ux * s, ny = y + uy * s;
    if (Math.abs(nx - d.x) > 1e-6 || Math.abs(ny - d.y) > 1e-6) LOG.cut++;
    d.x = nx; d.y = ny; LOG.held++;
   }
  } catch (e) { LOG.err++; LOG.lastErr = String(e && e.message || e).slice(0, 120); }
  return r;
 };
})();
