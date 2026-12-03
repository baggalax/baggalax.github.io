/* v603boxdef.js - BAGGA LAX 1.6 B6: REAL BOX DEFENCE FOR BOTH TEAMS (box games only; field defence untouched).
 * BUG (Charlie, device): box defenders wander, bunch up or stand still; no real man-to-man and no slides.
 * Cause: box runs the FIELD defence (6 v 6 marks, field slide / zone spots, far-end riders) on a 5 v 5 rink whose x is
 *   squeezed to 75 %: marks are paired by index at set spots (several D on one man after a rebuild), the field zone /
 *   slide spots sit outside the small rink (clamped into a bunch at the boards), and a D whose man went 'far' froze.
 * Fix (same code for the user's AI defenders and the CPU defenders):
 *  - ON HIS MAN: every defender marks one attacker (one to one, re-paired by distance when broken) and stands on the
 *    line from his man to the net: on the ball 7 px off the carrier (tight, stick in his hands), off the ball he sags
 *    toward the hole the further his man is from the ball (10-34 px).
 *  - TRANSITION: a defender whose man is still on the far side of centre runs back to the top of the hole at full pace.
 *  - SLIDE: when the carrier beats his man (the carrier is nearer the net than his defender, or the D is down) inside
 *    the danger zone, the nearest help defender slides to the ball and the beaten defender RECOVERS to the slider's man
 *    (switch = slide + rotation, like the field 'slide + recover'); 1.2 s before the next slide.
 *  - SPACING: no two defenders aim within 10 px of each other; nobody stands in the crease.
 *  The user's controlled defender is never moved while you steer him; downed / stunned / reacting players are left alone.
 * Kill switch: window.__rl_no603def = true. No ids/keys/net touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOX603D) return;
 const off = () => !!(Wn.__rl_no603def || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = G => !off() && !!(G && G.box601) && !G.online && !(G.meta && G.meta.online) && !G.tutorial;
 const LOG = { err: 0, lastErr: null, frames: 0, slides: 0, repair: 0, ev: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v603def', w, e); } catch (x) {} };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const cl = (v, a, b) => Math.max(a, Math.min(b, v));
 const isGk = p => !!(p && (p.gk || p.team === 'G' || p.team === 'G2' || p.role === 'G'));
 const DEF = { onBall: 7, sag0: 10, sagK: .12, sagMax: 34, hole: 52, spd: 24, spdBall: 30, spdSlide: 36, spdBack: 34, gap: 12, danger: 80, slideCd: 1.2 };
 const idOf = p => p && p.pl ? String(p.pl.id) : '';

 function context(G) {
  const s = scr(), b = G.ball;
  if (!b || !G.players) return null;
  if (s === 'live') {
   if (b.state === 'held' && G.carrier && G.carrier.team === 'O') return { dt: 'D', at: 'O', gx: GX, h: G.carrier };
   return null;
  }
  if (s === 'defense') {
   if (b.state === 'held' && G.dcar && G.players.includes(G.dcar)) return { dt: 'O', at: 'D', gx: DGX, h: G.dcar };
   if (b.state === 'clear' && G.dclear && G.dclear.holder) return { dt: 'D', at: 'O', gx: GX, h: G.dclear.holder, clear: 1 };
  }
  return null;
 }
 function subbing(G, p) { return !!(G.b603 && G.b603.sub && G.b603.sub[idOf(p)]); }
 function steering(G, p) {
  return p.team === 'O' && scr() === 'defense' && p === G.dctl;   // your defender is yours: the game moves him as before
 }
 function pair(G, D, A) {
  const taken = new Map();
  for (const d of D) { if (d.mark && A.includes(d.mark) && !taken.has(d.mark)) taken.set(d.mark, d); else d.mark = null; }
  for (const d of D.filter(q => !q.mark)) {
   const free = A.filter(a => !taken.has(a)).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y));
   if (free[0]) { d.mark = free[0]; free[0].mark0 = d; taken.set(free[0], d); LOG.repair++; }
  }
  return taken;
 }
 function goalSide(a, gx, k) {   // k px from a toward the net
  const dx = gx - a.x, dy = CY - a.y, L = Math.hypot(dx, dy) || 1;
  const kk = Math.min(k, Math.max(0, L - (CREASE + 5)));
  return [a.x + dx / L * kk, a.y + dy / L * kk];
 }
 function targets(G, C) {
  const D = G.players.filter(p => p.team === C.dt && !isGk(p) && !subbing(G, p));
  const A = G.players.filter(p => p.team === C.at && !isGk(p));
  if (!D.length || !A.length) return null;
  const T = new Map(), h = C.h, gx = C.gx, sgn = gx > MIDX ? 1 : -1;
  // the carrier must be marked by somebody: the nearest goal-side defender takes him if nobody has him
  const map = pair(G, D, A);
  if (!map.has(h) && A.includes(h)) {
   const d = D.slice().sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
   if (d) { if (d.mark) map.delete(d.mark); d.mark = h; map.set(h, d); }
  }
  // slide
  const onB = map.get(h), dNet = p => Math.hypot(gx - p.x, CY - p.y);
  const st = G.b603def || (G.b603def = { cd: 0 });
  if (onB && dNet(h) < DEF.danger && G.t > st.cd && !C.clear) {
   const beaten = onB.down > 0 || onB.stun > 0 || dNet(h) < dNet(onB) - 4;
   if (beaten) {
    const sp = goalSide(h, gx, 14);
    const help = D.filter(d => d !== onB && !(d.down > 0) && !steering(G, d)).sort((a, b) => Math.hypot(a.x - sp[0], a.y - sp[1]) - Math.hypot(b.x - sp[0], b.y - sp[1]))[0];
    if (help && Math.hypot(help.x - sp[0], help.y - sp[1]) < 70) {
     const man = help.mark;
     help.mark = h; onB.mark = man || null; if (man) man.mark0 = onB; h.mark0 = help;
     st.cd = G.t + DEF.slideCd; LOG.slides++;
     st.last = { t: +G.t.toFixed(2), by: idOf(help), beaten: idOf(onB), team: C.dt };
     try { addFx('txt', help.x, help.y - 26, { s: 'SLIDE!', col: C.dt === 'O' ? '#8fe3f0' : '#ff9a8a', life: .6 }); } catch (e) {}
     map.set(h, help); if (man) map.set(man, onB);
    }
   }
  }
  const bx = h.x, by = h.y;
  for (const d of D) {
   const a = d.mark; let t, spd;
   if (!a) { t = goalSide({ x: bx, y: by }, gx, Math.max(20, Math.hypot(gx - bx, CY - by) * .6)); spd = DEF.spd; }
   else if (a === h) { t = goalSide(a, gx, DEF.onBall); spd = DEF.spdBall; if (G.b603def.cd > G.t && d === map.get(h)) spd = DEF.spdSlide; }
   else {
    const far = sgn > 0 ? a.x < MIDX : a.x > MIDX;       // his man has not crossed centre yet: get back into the hole
    if (far) { const hx = gx - sgn * DEF.hole; t = [hx, cl(a.y, CY - 34, CY + 34)]; spd = DEF.spdBack; }
    else { const k = cl(DEF.sag0 + DEF.sagK * Math.hypot(a.x - bx, a.y - by), DEF.sag0, DEF.sagMax); t = goalSide(a, gx, k); spd = DEF.spd; }
   }
   if (Math.hypot(t[0] - d.x, t[1] - d.y) > 40) spd = Math.max(spd, DEF.spdBack);   // out of position: full pace back
   T.set(d, { x: t[0], y: t[1], spd: spd, ball: a === h });
  }
  // spacing: off-ball targets never closer than DEF.gap
  const L = [...T.entries()];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
   const p = L[i][1], q = L[j][1]; if (p.ball && q.ball) continue;
   const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
   if (d < DEF.gap) { const u = d > .01 ? [dx / d, dy / d] : [0, 1], k = DEF.gap - d, kp = p.ball ? 0 : q.ball ? k : k / 2, kq = k - kp; p.x -= u[0] * kp; p.y -= u[1] * kp; q.x += u[0] * kq; q.y += u[1] * kq; }
  }
  for (const [, t] of T) { t.x = cl(t.x, 12, FL - 12); t.y = cl(t.y, FT + 12, FB - 4); const dn = Math.hypot(t.x - gx, t.y - CY); if (dn < CREASE + 3) { const u = dn > .01 ? [(t.x - gx) / dn, (t.y - CY) / dn] : [-Math.sign(gx - MIDX), 0]; t.x = gx + u[0] * (CREASE + 3); t.y = CY + u[1] * (CREASE + 3); } }
  return T;
 }

 try {
  const S0 = Wn.step;
  Wn.step = function (dt) {
   const G = G0();
   if (!on(G) || !G.players) return S0.apply(this, arguments);
   const s0 = scr(), pre = new Map();
   for (const p of G.players) if (!isGk(p)) pre.set(p, [p.x, p.y]);
   const r = S0.apply(this, arguments);
   try {
    if (G0() !== G || scr() !== s0 || !on(G)) return r;
    const C = context(G); if (!C) return r;
    const T = targets(G, C); if (!T) return r;
    const k = Math.min(.1, dt || 1 / 60);
    for (const [d, t] of T) {
     const q = pre.get(d); if (!q || !isFinite(q[0]) || !isFinite(q[1]) || !isFinite(t.x) || !isFinite(t.y)) continue;   // never write a NaN
     if (d.down > 0 || d.stun > 0 || d.kb || (d.react > 0) || steering(G, d) || d.fo || d.b603hit) continue;
     if (G.s421 && G.s421.freeze && G.s421.freeze.some(f => f.q === d && f.until > G.t)) continue;   // v421s: 'lost his man' on a sub (1-1.7 s), leave him
     const pace = d.pace602 != null ? Math.max(.85, d.pace602) : 1;
     const v = t.spd * pace * (typeof spdMul === 'function' ? spdMul(d) : 1) * k;
     const dx = t.x - q[0], dy = t.y - q[1], L = Math.hypot(dx, dy);
     const m = Math.min(L, v);
     d.x = q[0] + (L > .01 ? dx / L * m : 0); d.y = q[1] + (L > .01 ? dy / L * m : 0);
     d.tx = t.x; d.ty = t.y; d.anim = (d.anim || 0) + m;
     if (m > .05) d.face603 = dx >= 0 ? 1 : -1;
    }
    LOG.frames++;
   } catch (e) { fail('step', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 Wn.BOX603D = { LOG: LOG, DEF: DEF, on: () => !off() };
})();
