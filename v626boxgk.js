/* v626boxgk.js - BAGGA LAX 1.6 B26 (Friday): BOX GOALIE READS THE DIFFICULTY + GOOD SHOTS BEAT HIM (box only; field untouched)
 * Bug 1 (Charlie): does SETTINGS difficulty change BOX QUICK MATCH?
 *   Trace: box games run applyDiff like field, so DF follows SETTINGS.diff (CPU skater speed DF.spd, checks DF.chk /
 *   chkEvery, slides, interceptions DF.intc all work per level - checked SQUID..BAGGATWAAN in a box game). The BOX GOALIE did
 *   not: v602boxatk rolls every box shot with FIXED dice (no fake 8 %, catch-and-shoot 75 %), v609 jump-low 56 % and
 *   v507's fake table is forced to its GROSS row at every level in box. game.js's DF.gk / DF.gkR were overwritten by them.
 * Bug 2 (Charlie): box scoring too hard below NASTY. FAKE + other side, a QUICK shot (soon after the catch or a quick
 *   release after the pull-back) and JUMP + LOW had to beat the dice too.
 * Fix (one goalie model, the box goalie in CPU / quick / season games; offline only - box has no online mode):
 *   your release is judged by the goalie's real body: time he needs = reaction + (distance to the shot spot - reach) /
 *   lateral speed, vs. the ball's flight time to the line. Reaction / speed / reach come from the difficulty (DF.level,
 *   the same SETTINGS field uses). The situation changes what he can do, not a dice:
 *     FAKE then the OTHER side: he bit (he stands on the fake pipe) and must recover first.
 *     QUICK shot: <= 0.6 s after the catch, or <= 0.25 s from the pull-back to the release: he is not set yet.
 *     JUMP then LOW: he came UP with the jumper, so a low ball is far from his hands (smaller reach, has to drop).
 *   The result is then played out by the existing box save / goal enforcement (v602 holdShot / forceSave, same as before),
 *   so the goalie visibly bites, scrambles and is beaten - or gets there and saves.
 *   Normal shots (no fake, not quick, high jump shots, same-side fakes) are NOT touched: the old v602 / v507 rules decide.
 *   NASTY + BAGGATWAAN keep a sharp goalie (good shots still score clearly more than normal ones).
 * Kill switch: window.__rl_no626bxgk. No ids, storage keys or net messages touched.
 */
(function () {
 'use strict';
 const W = window;
 if (W.BXGK626) return;
 const SH = W.SHOT26;
 const L = W.BXGK626 = { n: 0, res: {}, last: null, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(W.__rl_no626bxgk || W.__rl_v124gb);
 const rt = () => performance.now() / 1e3;
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = G => !off() && !!(G && G.box601) && !G.online && !(G.meta && G.meta.online) && !G.tutorial;
 // goalie by level  SQUID  FISH  BEGIN  GROSS | NASTY  BAGGA
 const P = {
  R: [.150, .140, .130, .120, .090, .080],     // reaction (s)
  lat: [40, 44, 48, 52, 95, 105],               // lateral speed (px/s)
  reach: [1.6, 1.8, 2.0, 2.2, 3.0, 3.4],       // body + stick reach (px)
  bite: [.11, .10, .09, .085, 0, 0],       // FAKE: time to recover from the bite (s)
  set: .6, setK: [.30, .28, .26, .24, .05, .035],   // QUICK: s per s he is short of 'set' (not set yet)
  drop: [.10, .09, .085, .08, .015, .01], lowReach: .45,   // JUMP-LOW: time to get down, reach left for a low ball
  jit: .35,                                    // +- reaction variation (a real goalie is not a clock)
  quickCatch: .6, quickPull: .25
 };
 const lvl = () => { try { const l = DF && DF.level; return l >= 0 && l <= 5 ? l : 2; } catch (e) { return 2; } };
 // pull-back timing (touch + mouse): when the pull first passed the minimum, and how fast it was let go
 let lastPull = null;
 if (SH && typeof SH.move === 'function' && typeof SH.up === 'function') {
  const M0 = SH.move;
  SH.move = function (pt) {
   const r = M0.apply(this, arguments);
   try { const A = SH.S.aim; if (A && pt && A.id === pt.id && A.p626 == null) { const k = pt.k || (typeof SCALE === 'number' ? SCALE : 1); if (Math.max(0, A.ax - A.tx) * k >= (SH.CFG.pullMin || 20)) A.p626 = rt(); } } catch (e) { fail('move', e); }
   return r;
  };
  const U0 = SH.up;
  SH.up = function (pt) {
   try { const A = SH.S.aim; lastPull = A && pt && A.id === pt.id && A.p626 != null ? { t: rt(), rel: rt() - A.p626 } : null; } catch (e) { fail('up', e); }
   return U0.apply(this, arguments);
  };
 }
 function judge(k, o) {   // the goalie model (pure: the harness calls it too)
  const l = o.l, tb = o.tb;
  let R = P.R[l] * (1 + P.jit * (2 * o.r - 1)), reach = P.reach[l], gy = o.gy;
  if (k === 'fake') { gy = o.fy; R += P.bite[l]; }
  else if (k === 'quick') R += Math.max(0, P.set - o.age) / P.set * P.setK[l];
  else if (k === 'jump') { R += P.drop[l]; reach *= P.lowReach; }
  const need = R + Math.max(0, Math.abs(o.ty - gy) - reach) / P.lat[l];
  return { goal: need > tb, need: +need.toFixed(3), tb: +tb.toFixed(3) };
 }
 function aimTo(b, ty, gx) { const sp = Math.hypot(b.vx, b.vy) || 200, a = Math.atan2(ty - b.y, gx - b.x); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; }
 const RS0 = W.releaseShot;
 if (typeof RS0 !== 'function') { L.off = true; return; }
 let lastFake = null;   // the fake as it was made (v507 / V20 clear F.fake before a queued shot leaves the stick)
 const WIN = () => (W.V507FAKE && V507FAKE.K && V507FAKE.K.win) || 2;
 function fakeNow(F, c) {
  const f = F && F.fake && rt() - F.fake.t < WIN() ? F.fake : null;
  if (f) return f;
  return lastFake && lastFake.c === c && rt() - lastFake.f.t < WIN() ? lastFake.f : null;
 }
 function ctxOf(G, c, air) {
  const J = W.V609 && V609.J, F = W.V507FAKE && V507FAKE.F;
  return { G: G, c: c, jump: !!(J && J.on && J.c === c && (air || !J.shot)), fake: fakeNow(F, c),
   age: G.box602catch && G.box602catch.p === c ? G.t - G.box602catch.t : 9, pull: lastPull && rt() - lastPull.t < .25 ? lastPull.rel : 9, gy: G.goalie ? G.goalie.y : CY };
 }
 W.releaseShot = function () {
  let pre = null;
  try {
   const G = G0(), c = G && G.carrier;
   if (on(G) && c && c.team === 'O' && G.ball && G.ball.state === 'held' && screen === 'live') pre = ctxOf(G, c, false);
  } catch (e) { fail('pre', e); pre = null; }
  const r = RS0.apply(this, arguments);
  try {
   if (pre) { pend = pre; pend.t = rt(); post(pre); }
  } catch (e) { fail('post', e); }
  return r;
 };
 // shots released outside releaseShot's wrapper chain (V20 shot types after a pump fake, SHOT26 queued finishes): the same
 // judgement on the frame the ball leaves the stick (v602 rolled it a moment ago; this decision replaces that roll)
 let prevSt = null, prevCar = null, pend = null;   // pend: the situation at the PRESS (a wound-up shot leaves the stick a moment later)
 const ST0 = W.step;
 if (typeof ST0 === 'function') W.step = function () {
  const r = ST0.apply(this, arguments);
  try {
   const G = G0(), b = G && G.ball;
   if (on(G) && b) {
    if (b.state === 'shot' && prevSt === 'held' && !b.v626) { const c = b.shooter || prevCar; if (c && c.team === 'O') post(pend && pend.c === c && pend.G === G && rt() - pend.t < 1.2 ? pend : ctxOf(G, c, true)); pend = null; }
    try { const F = W.V507FAKE && V507FAKE.F; if (F && F.fake && G.carrier) lastFake = { f: Object.assign({}, F.fake), c: G.carrier }; } catch (e) {}
    if (b.state === 'shot') lastFake = null;
    prevSt = b.state; prevCar = G.carrier || prevCar;
   } else prevSt = null;
  } catch (e) { fail('step', e); }
  return r;
 };
 function post(o) {
  const G = o.G, b = G.ball, c = o.c;
  if (G0() !== G || b.state !== 'shot' || b.shooter !== c || b.vx <= 1) return;
  const gk = G.goalie; if (!gk) return;
  b.v626 = 1;
  const ty0 = b.target && typeof b.target.y === 'number' ? b.target.y : b.y + b.vy * (GX - b.x) / b.vx;
  const high = !!(b.target && (b.target.high != null ? b.target.high : b.high)), top = ty0 < CY;
  let k = null;
  if (o.fake && o.fake.top !== top) k = 'fake';
  else if (o.jump && !high) k = 'jump';
  else if (!o.fake && (o.age <= P.quickCatch || o.pull <= P.quickPull)) k = 'quick';
  if (!k) return;                                         // normal shot: the old rules, unchanged
  const ty = CY + (top ? -1 : 1) * cl(Math.abs(ty0 - CY), 1.5, MOUTH - 1.5);
  const tb = Math.max(.02, (GX - 5 - b.x) / b.vx), l = lvl();
  const J = judge(k, { l: l, tb: tb, ty: ty, gy: o.gy, fy: o.fake ? o.fake.y : o.gy, age: Math.min(o.age, o.pull), r: Math.random() });
  const goal = J.goal;
  b.block = null; b.pipe = null; b.aim14 = null;
  aimTo(b, ty, GX);
  for (const f of [b.f507, b.f609]) if (f) { f.done = true; f.force = goal ? 'goal' : 'save'; }
  if (b.s25) { b.s25.own = !goal; if (goal) { b.s25.read = false; b.s25.reach = null; } }
  if (goal) { gk.reach = .001; gk.react = 9; } else { gk.reach = Math.max(gk.reach || 0, 9); gk.react = 0; gk.dive = ty; }
  b.box602 = { kind: 'v626' + k, goal: goal, ty: ty, gk: gk };
  L.n++; const R = L.res[k + l] = L.res[k + l] || { n: 0, g: 0 }; R.n++; if (goal) R.g++;
  L.last = Object.assign({ k: k, l: l, goal: goal }, J);
 }
 L.P = P; L.judge = judge;
})();
