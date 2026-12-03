/* v631play.js - BAGGA LAX 1.6 B30 (Friday): GAMEPLAY FIXES (kill window.__rl_no631play = all of it, read live)
 *
 * 1. BOX GOALIE "TELEPORTS" AFTER PASSING                                                     kill __rl_no631gk
 *    Bug: a box goalie who comes out with the ball and passes zips 20-30 px sideways in a few frames.
 *    Cause: when he lets go of the ball he is no longer the holder, so v601rink gkClamp pins him back into the pipe band
 *     (CY +/- MOUTH) in ONE step. v617 then spreads that over frames at a fixed 3.5 px PER FRAME and v625 only skates jumps
 *     over 6 px a step: at 30 fps that is 105 px/s, at 60-120 Hz (iPhone ProMotion) 210-420 px/s = 4-8x his skating
 *     speed. Measured headless at 120 Hz frames: 25 px in 8 frames (66 ms) right after the release.
 *    Fix (box, offline, both goalies): after each step a goalie (followed by card id across G.players and the far lists)
 *     moves at most 110 px/s * dt from where he was drawn last step. Not touched: the goalie holding the ball, save dives
 *     (ball in flight as a shot), faceoffs, goal / buzzer / period resets. The game still decides WHERE he goes; he just
 *     skates there.
 * 2. NO 2-POINT GOALS IN BOX (NLL has none)                                                   kill __rl_no631two
 *    Box games run with game.twoPt = false (no arc, no 2PT scoring / pop, no "2PT ON" text), and the CPU's 2-point hunting
 *    (updateDefense / off110Decide read SETTINGS.twoPt) sees it off while a box frame runs. The saved setting is never
 *    changed (settingsSave during that window saves the real value). Field: unchanged.
 * 3. FACEOFF WALK-IN + REF AT THE X                                                           kill __rl_no631fo / __rl_no631ref
 *    Bug: the faceoff men "crawl" to the X: box skates them to the dot drawn in the crouch frame; field / opening faceoffs
 *     have them appear crouched on the dot. The ref stays at the boards / sideline.
 *    Fix: before the whistle a faceoff man who is still on his way is drawn UPRIGHT with his normal run frames (the game's
 *     own frame chain, so box / helmet variants stay); where the game puts him straight on the dot (field, box opening) he
 *     is drawn walking in from where he stood (or from his own side) for <= 1.3 s, then goes down. Draw-only: positions,
 *     the faceoff rules, timing and online are unchanged. The ref (box: the crease ref; field: the top-side ref) runs to
 *     the faceoff line next to the X while they set; after the whistle the box ref runs back into his ref crease, the field
 *     ref steps back out to his sideline; then the old ref logic takes over again.
 * 4. BTB UP CLOSE = FAKE ODDS                                                                 kill __rl_no631btb
 *    A behind-the-back shot released inside the crease-circle range gets at least the fake-then-other-side goal chance of
 *    the level (v507: 95 / 93 / 90 %, below GROSS 85 %), no fake needed. Not stacked: max(), and v609 still caps a BTB at 90 %.
 *    Far BTB odds unchanged.
 * 6. JUMP / DIVE + LOW SHOT FROM CLOSE = FAKE ODDS (B30b, Charlie: "jumping high and shooting low is a fake itself")  kill __rl_no631jump
 *    A LOW shot released in a JUMP or a DIVE inside the crease-circle range (same range as the BTB fix) gets at least the
 *    level's fake-then-other-side chance (v507 95 / 93 / 90 %, below GROSS 85 %) instead of v609's jumpLow 60/56 % /
 *    diveLow 68/64 %. max(), not added; v609's adj + 90 % cap still apply. High jump / dive shots and far jump shots
 *    unchanged. BOX: v626boxgk already judges box jump / dive LOW shots with its goalie model (the f609 roll is not used),
 *    and that model scores them at least as often as a box fake at every level (measured: L0-3 100 / 100 %, NASTY 94 vs 91 %,
 *    BAGGATWAAN 83 vs 81 %), so box needs no change (adding more would stack above the fake). The CPU has no jump / dive shots (v609 only gives them to your carrier), so nothing changes for it.
 * 5. NO AIM CIRCLES IN CLIPS                                                                   kill __rl_no631clip
 *    Cause: the crease / fake / BTB circle drawers (shot26, v507, v555, v609, v616, v619) decide from game.carrier, and the
 *     clip player swaps game for the recorded frame, so a frame with the carrier in range drew the circles.
 *    Fix: while a clip frame is drawn (game is not the live game) arcs centred on the 4 goal circles are not drawn. Live
 *     play unchanged.
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const W = window;
 if (W.PLAY631) return;
 const L = W.PLAY631 = { gk: 0, two: 0, btb: 0, jumpArm: 0, jumpLow: 0, clipArc: 0, walk: 0, walkFr: 0, ref: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 12) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = k => !!(W.__rl_no631play || W.__rl_v124gb || (k && W['__rl_no631' + k]));
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const mt = () => { try { return menuT; } catch (e) { return performance.now() / 1e3; } };
 const isBox = G => !!(G && G.box601);
 let LIVE = null;                                       // the game object the real step ran on (clip frames swap game)
 const clipNow = () => { const G = G0(); return !!(G && G !== LIVE); };

 /* ---------------- 1) box goalie never zips ---------------- */
 const GKS = 110;                                       // px/s, a bit over his skating pace (v625 pace 40-70)
 const isGk = p => !!(p && (p.gk || p.team === 'G' || p.team === 'G2' || p.role === 'G'));
 const RESET = /^(goal|cgoal|buzzer)$/;
 function resetNow(G) { const s = scr(); return s === 'faceoff' || s === 'pregame' || s === 'qbreak' || s === 'halftime' || s === 'final' || s === 'goal' || s === 'penalty' || !!(s === 'banner' && G.banner && RESET.test(String(G.banner.kind || ''))); }
 function holds(G, p) { return p === G.carrier || p === G.dcar || !!(G.dclear && G.dclear.holder === p) || !!(G.cpu && G.cpu.holder === p) || !!(G.ball && (G.ball.holder === p)); }
 function drawnGks(G) {                                  // one object per card: the one drawPlayers shows
  const m = new Map();
  for (const p of G.players || []) if (isGk(p) && p.pl && p.pl.id != null) m.set(String(p.pl.id), p);
  for (const L2 of [G.farU, G.farC]) for (const p of L2 || []) if (p && isGk(p) && p.pl && p.pl.id != null && !m.has(String(p.pl.id))) m.set(String(p.pl.id), p);
  return m;
 }
 const GK = { G: null, last: new Map(), shot: false };
 function gkPost(G, dt) {
  if (GK.G !== G) { GK.G = G; GK.last = new Map(); }
  const m = drawnGks(G), b = G.ball, shot = !!(b && (b.state === 'shot' || b.state === 'net'));
  const skip = off('gk') || !isBox(G) || G.online || (G.meta && G.meta.online) || resetNow(G) || shot || GK.shot || !(dt > 0);
  GK.shot = shot;
  if (!skip) {
   const lim = Math.max(.6, GKS * dt);
   for (const [k, p] of m) {
    const o = GK.last.get(k); if (!o || holds(G, p)) continue;
    const dx = p.x - o[0], dy = p.y - o[1], d = Math.hypot(dx, dy);
    if (d > lim) { const s = lim / d; p.x = o[0] + dx * s; p.y = o[1] + dy * s; L.gk++; }
   }
  }
  GK.last = new Map(); for (const [k, p] of m) GK.last.set(k, [p.x, p.y]);
 }

 /* ---------------- 2) box has no 2-pointers ---------------- */
 let mask = null;                                        // { v: real SETTINGS.twoPt } while a box frame runs
 function twoOff(G) { if (!off('two') && isBox(G) && G.twoPt) { G.twoPt = false; L.two++; } }
 function maskOn(G) { try { if (!off('two') && isBox(G) && typeof SETTINGS !== 'undefined' && SETTINGS && !mask) { mask = { v: SETTINGS.twoPt }; SETTINGS.twoPt = false; } } catch (e) { fail('mask', e); } }
 function maskOff() { try { if (mask) { SETTINGS.twoPt = mask.v; mask = null; } } catch (e) { mask = null; fail('unmask', e); } }
 try {
  const SS0 = W.settingsSave;
  if (typeof SS0 === 'function') W.settingsSave = function () {
   if (!mask) return SS0.apply(this, arguments);
   const m = mask; SETTINGS.twoPt = m.v;
   try { return SS0.apply(this, arguments); } finally { if (mask === m) SETTINGS.twoPt = false; }
  };
 } catch (e) { fail('ss', e); }
 try {
  const OD0 = W.off110Decide;
  if (typeof OD0 === 'function') W.off110Decide = function () {
   const G = G0(); if (mask || !isBox(G) || off('two')) return OD0.apply(this, arguments);
   maskOn(G); try { return OD0.apply(this, arguments); } finally { maskOff(); }
  };
 } catch (e) { fail('od', e); }

 /* ---------------- 3) faceoff walk-in + ref ---------------- */
 const PRE = { form: 1, ready: 1, set: 1, wait: 1 };
 const WALK = new WeakMap();                             // fogo -> { sx, sy, t0, dur }
 const WS = new WeakSet();                               // fogos drawn walking this frame (draw-only walk)
 const POS = new Map();                                  // card id -> last spot before the faceoff
 const FO = { G: null, fo: null };
 const fogos = G => [G.foMe, G.foThem].filter(p => p && p.pl);
 function isFogo(G, p) { return !!(p && (p.role === 'fogo' || p === G.foMe || p === G.foThem)); }
 function foPre(G) { return scr() === 'faceoff' && G.fo && PRE[G.fo.phase]; }
 function foStep(G) {
  const s = scr();
  if (s !== 'faceoff') {
   if (s === 'live' || s === 'defense' || s === 'cpu' || s === 'banner') for (const L2 of [G.players, G.farU, G.farC]) for (const p of L2 || []) if (p && p.pl && p.pl.id != null) POS.set(String(p.pl.id), [p.x, p.y]);
   return;
  }
  if (FO.G === G && FO.fo === G.fo) return;
  FO.G = G; FO.fo = G.fo;
  if (off('fo') || !G.fo || !G.ball) return;
  const bx = G.ball.x, by = G.ball.y;
  for (const p of fogos(G)) {
   if (Math.hypot(p.x - bx, p.y - by) > 13) continue;      // the game walks him in itself (box after a goal): frames only
   const dir = p.x < bx ? 1 : -1;
   let st = POS.get(String(p.pl.id)), d = st ? Math.hypot(st[0] - p.x, st[1] - p.y) : 0;
   if (!st || d < 20 || d > 220) { st = [p.x - dir * 44, p.y + 20]; d = Math.hypot(44, 20); }
   WALK.set(p, { sx: st[0], sy: st[1], t0: mt(), dur: Math.max(.5, Math.min(1.3, d / 80)), d: d });
   L.walk++;
  }
  POS.clear();
 }
 function walkK(p) { const w = WALK.get(p); if (!w) return null; const k = (mt() - w.t0) / w.dur; return k >= 1 || k < 0 ? null : { w: w, k: k }; }
 // frame: a fogo on his way gets the game's normal (upright) frame instead of the crouch
 try {
  const F0 = W.frame12;
  if (typeof F0 === 'function') {
   const F1 = function (p) {
    let G = null;
    try {
     G = G0();
     if (!off('fo') && G && p && !p.far && !(p.down > 0) && isFogo(G, p) && foPre(G) && !clipNow()) {
      const dw = WS.has(p), b = G.ball, far = b && Math.hypot(p.x - b.x, p.y - b.y) > 13;
      if (dw || far) {
       const r0 = p.role, me = G.foMe, th = G.foThem, a0 = p.anim, la = p._la, mv = p._mv;
       p.role = 'walk631'; if (me === p) G.foMe = null; if (th === p) G.foThem = null;
       if (dw) { const q = walkK(p); p.anim = (a0 || 0) + 1 + Math.floor((q ? q.k * q.w.d : 0) * .9); }
       try { L.walkFr++; return F0.apply(this, arguments); }
       finally { p.role = r0; G.foMe = me; G.foThem = th; if (dw) { p.anim = a0; p._la = la; p._mv = mv; } }
      }
     }
    } catch (e) { fail('f12', e); }
    return F0.apply(this, arguments);
   };
   W.frame12 = F1;
  }
 } catch (e) { fail('wrapF12', e); }

 // ref: box crease ref / field top ref to the X before the whistle, back out after
 const RF = { G: null, st: null, r: null, home: null };
 function refSpot() { return [MIDX, CY - 12]; }
 function refPost(G, dt) {
  if (RF.G !== G) { RF.G = G; RF.st = null; RF.r = null; }
  if (off('ref') || !G.refs || !G.refs.length || !(dt > 0) || G.tutorial) { RF.st = null; return; }
  const r = G.refs[0], box = isBox(G), pre = !!foPre(G) && !off('fo');
  if (RF.r !== r) { RF.r = r; RF.st = null; }
  if (pre) {
   if (!RF.st || RF.st.k === 'out') RF.st = { k: 'in', x: RF.st ? RF.st.x : r.x, y: RF.st ? RF.st.y : r.y, home: RF.st && RF.st.home || (box ? null : r.y) };
  } else if (RF.st && RF.st.k === 'in') RF.st.k = 'out';
  if (!RF.st) return;
  const S = RF.st;
  let tx, ty;
  if (S.k === 'in') [tx, ty] = refSpot();
  else if (box) { tx = MIDX; ty = FT + 9; }
  else { tx = S.x; ty = S.home != null ? S.home : FT + 3; }
  const dx = tx - S.x, dy = ty - S.y, d = Math.hypot(dx, dy), v = 80 * dt;
  if (d > v) { S.x += dx / d * v; S.y += dy / d * v; } else { S.x = tx; S.y = ty; }
  r.x = S.x; r.y = S.y; r.anim = d > .5 ? (r.anim || 0) + dt * 40 : 0;
  L.ref++;
  if (S.k === 'out' && d <= v) { RF.st = null; if (!box) r.y = ty; }
 }
 try {
  const UR0 = W.updateRefs;
  if (typeof UR0 === 'function') W.updateRefs = function (G, dt) {
   const r = UR0.apply(this, arguments);
   try { if (G && G === G0() && !clipNow()) refPost(G, dt); } catch (e) { fail('ref', e); }
   return r;
  };
 } catch (e) { fail('wrapRef', e); }

 /* ---------------- 5) clips: no aim circles ---------------- */
 let ARC0 = null;
 function circCentres() { try { const SH = W.SHOT26; return SH && typeof SH.circles === 'function' ? SH.circles().map(q => [q.x + .5, q.y + .5]) : []; } catch (e) { return []; } }
 function withNoCircles(fn, self, args) {
  if (off('clip') || !clipNow()) return fn.apply(self, args);
  let ctx = null; try { ctx = g; } catch (e) {}
  if (!ctx || typeof ctx.arc !== 'function' || Object.prototype.hasOwnProperty.call(ctx, 'arc')) return fn.apply(self, args);
  const cs = circCentres(), A = ctx.arc;
  if (!cs.length) return fn.apply(self, args);
  ctx.arc = function (x, y, r) {
   if (r >= 3) for (const c of cs) if (Math.abs(x - c[0]) < 1.6 && Math.abs(y - c[1]) < 1.6) { L.clipArc++; return A.call(this, x, y, 0, 0, 0); }
   return A.apply(this, arguments);
  };
  try { return fn.apply(self, args); } finally { try { delete ctx.arc; } catch (e) {} }
 }

 /* ---------------- drawPlayers: walk-in swap + clip circles ---------------- */
 try {
  const DP0 = W.drawPlayers;
  if (typeof DP0 === 'function') W.drawPlayers = function () {
   const sw = [];
   try {
    const G = G0();
    if (!off('fo') && G && foPre(G) && !clipNow()) for (const p of fogos(G)) {
     const q = walkK(p); if (!q) continue;
     const e = q.k, nx = q.w.sx + (p.x - q.w.sx) * e, ny = q.w.sy + (p.y - q.w.sy) * e;
     sw.push([p, p.x, p.y]); p.x = nx; p.y = ny; WS.add(p);
    }
   } catch (e) { fail('walk', e); }
   try { return withNoCircles(DP0, this, arguments); }
   finally { for (const [p, x, y] of sw) { p.x = x; p.y = y; WS.delete(p); } }
  };
 } catch (e) { fail('wrapDP', e); }
 try {
  const TL0 = W.drawTopLayer;
  if (typeof TL0 === 'function') W.drawTopLayer = function () { return withNoCircles(TL0, this, arguments); };
 } catch (e) { fail('wrapTL', e); }

 function fakeP() {                                     // the fake-then-other-side goal chance at this level (v507)
  const F = W.V507FAKE; let t = -1; try { t = F && typeof F.tier === 'function' ? F.tier() : -1; } catch (e) {}
  const opp = F && F.K && F.K.opp; return t >= 0 && opp ? opp[Math.min(t, opp.length - 1)] : .85;
 }
 // 6) jump / dive + LOW shot from close: v609 settle() reads K.jumpLow / K.diveLow during the step; for the one shot that
 //    was released close (P.c631j) those two rows are raised to the fake chance for that step only, then put back.
 //    High jump / dive shots take v609's high branch (unchanged); far jump shots have no f609 (the game's own shot).
 function jumpSwap(G) {
  if (off('jump')) return null;
  const b = G && G.ball, P = b && b.state === 'shot' && b.f609, V9 = W.V609, K = V9 && V9.K;
  if (!P || P.done || !(P.c631j > 0) || !(P.k === 'jump' || P.k === 'dive') || !K || !Array.isArray(K.jumpLow) || !Array.isArray(K.diveLow)) return null;
  const sv = { K: K, jl: K.jumpLow, dl: K.diveLow, P: P }, fp = P.c631j;
  K.jumpLow = K.jumpLow.map(v => Math.max(v, fp)); K.diveLow = K.diveLow.map(v => Math.max(v, fp));
  return sv;
 }
 function jumpBack(sv) { if (!sv) return; sv.K.jumpLow = sv.jl; sv.K.diveLow = sv.dl; if (sv.P.done) { sv.P.c631 = sv.P.sub === 'low' ? 1 : 0; if (sv.P.sub === 'low') L.jumpLow++; } }

 /* ---------------- 4) BTB up close = fake odds ---------------- */
 try {
  const RS0 = W.releaseShot;
  if (typeof RS0 === 'function') W.releaseShot = function () {
   let close = false, near = false, c = null;
   try {
    const G = G0(), SH = W.SHOT26, V9 = W.V609;
    c = G && G.carrier;
    near = !!(G && c && c.team === 'O' && scr() === 'live' && SH && SH.circlesOn() && SH.inTap());
    close = near && !off('btb') && !!(V9 && V9.BT && V9.BT.firing);
   } catch (e) { close = false; near = false; }
   const r = RS0.apply(this, arguments);
   if (near) try {
    const G = G0(), b = G && G.ball, P = b && b.f609;
    if (b && b.state === 'shot' && b.shooter === c && P) {
     const fp = fakeP();
     if (close && !P.done && P.k === 'btb' && P.sit && typeof P.sit.p === 'number' && fp > P.sit.p) { P.sit.p0 = P.sit.p; P.sit.p = fp; P.sit.c631 = 1; L.btb++; }
     if (!off('jump') && (P.k === 'jump' || P.k === 'dive')) { P.c631j = fp; L.jumpArm++; }
    }
   } catch (e) { fail('btb', e); }
   return r;
  };
 } catch (e) { fail('wrapRS', e); }

 /* ---------------- the step: everything per frame ---------------- */
 try {
  const S0 = W.step;
  if (typeof S0 === 'function') W.step = function (dt) {
   let G = null, js = null;
   try { G = G0(); LIVE = G; if (G && !off()) { twoOff(G); maskOn(G); js = jumpSwap(G); } } catch (e) { fail('pre', e); }
   let r;
   try { r = S0.apply(this, arguments); }
   finally {
    try { jumpBack(js); } catch (e) { fail('jumpBack', e); }
    maskOff();
    try {
     const G2 = G0(); LIVE = G2;
     if (G2 && !off()) { twoOff(G2); if (G2.players) { gkPost(G2, +dt || 0); foStep(G2); } }
    } catch (e) { fail('post', e); }
   }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }
 try {
  const R0 = W.render;
  if (typeof R0 === 'function') W.render = function () { try { const G = G0(); if (G && !off() && !clipNow()) twoOff(G); } catch (e) {} return R0.apply(this, arguments); };
 } catch (e) { fail('wrapRender', e); }
})();
