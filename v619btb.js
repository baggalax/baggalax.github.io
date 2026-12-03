/* v619btb.js - BAGGA LAX 1.6 B17 (Friday): BTB AIM CIRCLES, FAR-OUT RULE
 * Bug (Charlie): BTB far out showed no purple circles at all (or the old "tap a circle" flow only near the crease).
 * Cause: v614 only hands BTB to v609's purple circles when SHOT26's crease circles are up (close range); far out nothing drew.
 * Fix: CLOSE = unchanged (tap BTB -> circles at once, v609). FAR = tap BTB arms it (v614 "BTB READY"), and the 4 purple circles
 *  appear only while you are pulling back a shot aimed at the net (the corner you are aiming at is lit). Release = v614's
 *  BTB shot at the aimed corner (unchanged). FAKE unchanged. Draw-only: no rules, odds or net messages change.
 * Kill: window.__rl_no619btb
 */
(function () {
 'use strict';
 const W0 = window, SH = W0.SHOT26, H14 = W0.HUD614, V9 = W0.V609;
 if (!SH || !H14 || H14.off || !V9 || V9.off || typeof W0.drawPlayers !== 'function') return;
 const ST = { draws: 0, errs: 0 };
 function want() {
  if (W0.__rl_no619btb) return null;
  let G; try { G = game; } catch (e) { return null; }
  if (!G || screen !== 'live' || !H14.ARM || H14.ARM.k !== 'btb') return null;
  if (V9.BT.armed || V9.BT.fire) return null;              // close range: v609 already draws them
  const c = G.carrier; if (!c || c.team !== 'O' || !G.ball || G.ball.state !== 'held') return null;
  const A = SH.S && SH.S.aim; if (!A || A.f507 || A.id == null || A.id < 0) return null;   // only a real pull-back
  const m = SH.aimNow(A); if (!m || !m.onNet || !(m.pull > 0)) return null;
  return m;
 }
 function draw(m) {
  const t = performance.now() / 1e3, R = SH.CFG.circR || 5, cq = m.cq;
  for (const q of SH.circles()) {
   const hot = cq && cq.corner === q.corner;
   g.fillStyle = 'rgba(150,80,230,' + ((hot ? .8 : .45) + .15 * Math.sin(t * 9)).toFixed(2) + ')';
   g.beginPath(); g.arc(q.x + .5, q.y + .5, R, 0, Math.PI * 2); g.fill();
   g.strokeStyle = hot ? '#ffe14d' : '#e6c8ff'; g.lineWidth = 1;
   g.beginPath(); g.arc(q.x + .5, q.y + .5, R - .5, 0, Math.PI * 2); g.stroke();
  }
  ST.draws++;
 }
 const DP0 = W0.drawPlayers;
 W0.drawPlayers = function () {
  try { const m = want(); if (m) draw(m); } catch (e) { ST.errs++; ST.last = String(e && e.message); }
  return DP0.apply(this, arguments);
 };
 W0.V619BTB = { ST: ST, want: want };
})();
