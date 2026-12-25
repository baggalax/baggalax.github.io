/* v621cpu.js - BAGGA LAX 1.6 B19 (Friday): CPU USES THE NEW MOVES, BY DIFFICULTY (kill __rl_no621cpu)
 * Ask (Charlie, B18 + B19): the CPU uses the same new moves as the user - JUMP shots, "?" shots, BTB shots + passes, FAKE
 *  shots + fake passes - rare on SQUID, common on BAGGATWAAN. Field + box, offline + online CPU takeover.
 * Cause: the CPU attack (game.js dAutoTick -> dShoot / dPassTo) only ever threw plain shots and passes; the new moves exist
 *  only behind the user's buttons (v609shots / v614btns).
 * Fix: dShoot / dPassTo are wrapped. On a roll (per shot / pass, by difficulty level 0-5) the CPU carrier winds up a move
 *  first, drawn with the SAME animation keys the user's moves use (p.saveFr 'x609|jump|k', 'x614|qm|k|h', 'x609|btb|k', read
 *  by v609 / v614's own player draw), then the game's own dShoot / dPassTo fires at the release point - so shot speed, aim,
 *  goalie saves, rebounds, box fake-first scoring and net results are the game's own. Matching the user's rules:
 *   - "?" shot only when he is running away from the cage (as the user's: v614 #3);
 *   - BTB shot: the user's BTB has ~15 % extra saves -> the CPU's BTB shot gets the same accuracy hit (cpuSpread x1.6, that shot);
 *   - FAKE shot: pump (0.35 s), the goalie bites toward the fake side, then the real shot (user: v507 goalie bite);
 *   - FAKE pass: the defender nearest the target bites a few px into the lane, then the real pass (user: v615 #5);
 *   - BTB pass: BTB animation, then the normal pass.
 *  Anything that changes the ball (check, strip, his own pass / shot decision, whistle) during the wind-up cancels it cleanly.
 *  Rates (per shot / per pass) SQUID .02/.02, FISH .04/.03, BEGINNER .07/.05, GROSS .12/.09, NASTY .24/.18, BAGGATWAAN .42/.32
 *  (B19 QA: hardest was barely above medium on the field, fewer CPU shots there -> top two levels steeper).
 *  BOX ONLY (the user's versions are box rules too, v602boxatk / v601boards):
 *   - MOVING PICK: an off-ball CPU attacker within 70 px runs at the defender on the ball (his target = that defender, every
 *     frame) and on contact the user's own rule decides: STR vs STR roll (.2-.85) -> knockDown (level), else a rub (stun .6,
 *     "PICKED!"). Dropped after 2.6 s, or when the ball moves / the defender is down. Rolled per second while the CPU has the
 *     ball: SQUID .006 ... BAGGATWAAN .1.
 *   - WALL PASS LAYUP: instead of a pass, the carrier throws off the side boards at the mirror point of his cutter (the CPU
 *     man nearest the crease, lead a step toward the cage): the same pop-loose + board bounce (v601boards, its speed rule) as
 *     the user's wall pass, the cutter runs to it; if he gathers it within 1.6 s near the cage he shoots at once (the game's
 *     own dShoot; box catch-and-shoot rule applies like the user's). Rolled per pass: SQUID .02 ... BAGGATWAAN .16.
 * Online: only the phone that runs the CPU (host / takeover) rolls; the shot / pass itself is the game's own message. Other
 *  phones see the normal shot (the wind-up pose is local). No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CPU621) return;
 const off = () => !!(Wn.__rl_no621cpu || Wn.__rl_v124gb);
 const RS = [.02, .04, .07, .12, .24, .42], RP = [.02, .03, .05, .09, .18, .32], RPK = [.006, .012, .025, .045, .07, .1], RW = [.02, .03, .05, .08, .12, .16];
 const L = Wn.CPU621 = { shots: 0, passes: 0, moves: {}, cancel: 0, err: [], force: null, picks: 0, lev: 0, rub: 0, walls: 0, lay: 0 };
 const fail = (w, e) => { if (L.err.length < 12) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const lvl = () => { try { const v = (typeof DF !== 'undefined' && DF.level != null) ? DF.level : SETTINGS.diff; return Math.max(0, Math.min(5, v | 0)); } catch (e) { return 2; } };
 const keeper = p => !!(p && (p.gk || p.role === 'G' || p.pl && p.pl.pos === 'G'));
 const DS0 = Wn.dShoot, DP0 = Wn.dPassTo;
 if (typeof DS0 !== 'function' || typeof DP0 !== 'function') { L.why = 'no dShoot/dPassTo'; return; }
 let M = null;   // the one move in progress { c, kind, t0, dur, rel, r, h, fired, G }
 let inner = false;
 function ok(G, c) {
  if (off() || !G || !c || G.tutorial || G.practice || keeper(c)) return false;
  if (typeof screen !== 'undefined' && screen !== 'defense') return false;
  return !!(G.ball && G.ball.state === 'held' && G.dcar === c);
 }
 function pickShot(c) {
  if (L.force) return L.force;
  const away = (c.__v621 || 0) > 8;   // CPU attacks the left cage (DGX): running right = away
  const o = [['jump', 3], ['btb', 2], ['fake', 3]].concat(away ? [['qm', 4]] : []);
  let s = 0; for (const x of o) s += x[1]; let r = Math.random() * s;
  for (const x of o) { r -= x[1]; if (r <= 0) return x[0]; } return 'jump';
 }
 function say(c, s, col) { try { addFx('txt', c.x, c.y - 26, { s: s, col: col || '#ffe14d', life: .8 }); } catch (e) {} }
 function clearPose(c) { try { if (c && typeof c.saveFr === 'string' && /^x6(09|14)\|/.test(c.saveFr)) c.saveFr = null; } catch (e) {} }
 Wn.dShoot = function (c) {
  if (inner) return DS0.apply(this, arguments);
  try {
   const G = G0();
   if (M && M.c === c) return;   // he is already winding up a move: the AI's repeat decision waits for it
   if (ok(G, c) && Math.random() < (L.force ? 1 : RS[lvl()])) {
    const k = pickShot(c);
    M = { c: c, G: G, kind: k, t0: G.t, dur: k === 'fake' ? .4 : k === 'btb' ? .34 : k === 'qm' ? .5 : .45, rel: k === 'fake' ? .95 : k === 'btb' ? .58 : k === 'qm' ? .62 : .5, h: Math.random() < .5 ? 1 : -1, shot: true };
    L.shots++; L.moves[k] = (L.moves[k] || 0) + 1;
    if (k === 'fake') say(c, 'FAKE!', '#ff9a8a'); else if (k === 'btb') say(c, 'BTB!', '#c78bff'); else if (k === 'qm') say(c, '?', '#ffe14d');
    return;
   }
  } catch (e) { fail('ds', e); }
  return DS0.apply(this, arguments);
 };
 Wn.dPassTo = function (c, r) {
  if (inner) return DP0.apply(this, arguments);
  try {
   const G = G0();
   if (M && M.c === c) { if (M.shot) { clearPose(c); M = null; L.cancel++; } else return; }   // his own pass decision beats a shot wind-up
   if (ok(G, c) && G.box601 && (L.forceWall || Math.random() < RW[lvl()]) && wallPass(G, c)) return;
   if (ok(G, c) && r && Math.random() < (L.force ? 1 : RP[lvl()])) {
    const k = L.forceP || (Math.random() < .5 ? 'btbp' : 'fakep');
    M = { c: c, G: G, kind: k, r: r, t0: G.t, dur: k === 'btbp' ? .34 : .35, rel: k === 'btbp' ? .58 : .95, shot: false };
    L.passes++; L.moves[k] = (L.moves[k] || 0) + 1;
    say(c, k === 'btbp' ? 'BTB!' : 'FAKE PASS', k === 'btbp' ? '#c78bff' : '#ff9a8a');
    return;
   }
  } catch (e) { fail('dp', e); }
  return DP0.apply(this, arguments);
 };
 function bite(M) {
  const G = M.G;
  try {
   if (M.kind === 'fake') { const gk = G.gk2; if (gk) { gk.y += (Math.random() < .5 ? -1 : 1) * 4; } }
   else if (M.kind === 'fakep' && M.r) {
    let best = null, bd = 1e9;
    for (const p of G.players) { if (p.team === M.c.team || keeper(p)) continue; const d = Math.hypot(p.x - M.r.x, p.y - M.r.y); if (d < bd) { bd = d; best = p; } }
    if (best && bd < 60) { const dx = (M.c.x + M.r.x) / 2 - best.x, dy = (M.c.y + M.r.y) / 2 - best.y, d = Math.hypot(dx, dy) || 1; best.x += dx / d * 5; best.y += dy / d * 5; }
   }
  } catch (e) { fail('bite', e); }
 }
 function tick() {
  const G = G0();
  try {   // speed along x of the CPU carrier (for the "?" rule)
   const c = G && G.dcar; if (c) { const t = G.t; if (c.__p621 && t > c.__p621[1]) c.__v621 = (c.x - c.__p621[0]) / (t - c.__p621[1]); c.__p621 = [c.x, t]; }
  } catch (e) {}
  if (!M) return;
  const c = M.c;
  if (off() || G !== M.G || !G || G.dcar !== c || !G.ball || G.ball.state !== 'held' || typeof screen !== 'undefined' && screen !== 'defense') { clearPose(c); M = null; L.cancel++; return; }
  const k = Math.max(0, Math.min(1, (G.t - M.t0) / M.dur));
  if (M.kind === 'jump') c.saveFr = 'x609|jump|' + k.toFixed(2);
  else if (M.kind === 'qm') c.saveFr = 'x614|qm|' + k.toFixed(2) + '|' + M.h;
  else if (M.kind === 'btb' || M.kind === 'btbp') { c.saveFr = 'x609|btb|' + k.toFixed(2); c._bp1224 = M.kind === 'btbp' ? (M.r && M.r.x < c.x ? -1 : 1) : 0; }
  if (!M.bit && k >= .5) { M.bit = true; bite(M); }
  if (!M.fired && k >= M.rel) {
   M.fired = true; const m = M; M = null;
   inner = true;
   try {
    if (m.shot) {
     const sp0 = DF.cpuSpread; if (m.kind === 'btb') DF.cpuSpread = (sp0 || 1) * 1.6;
     try { DS0(c); } finally { DF.cpuSpread = sp0; }
    } else if (m.r && G.players.indexOf(m.r) >= 0) DP0(c, m.r);
   } catch (e) { fail('fire', e); } finally { inner = false; }
   if (m.kind !== 'jump' && m.kind !== 'qm' || k >= 1) clearPose(c);
   else { const t0 = m.t0, dur = m.dur; L.tail = { c: c, t0: t0, dur: dur, kind: m.kind, h: m.h, G: G }; }
  }
 }
 function tailTick() {   // jump / "?" pose finishes after the release (he lands)
  const T = L.tail; if (!T) return;
  const G = G0(); if (G !== T.G) { clearPose(T.c); L.tail = null; return; }
  const k = (G.t - T.t0) / T.dur;
  if (k >= 1) { clearPose(T.c); L.tail = null; return; }
  T.c.saveFr = T.kind === 'jump' ? 'x609|jump|' + k.toFixed(2) : 'x614|qm|' + k.toFixed(2) + '|' + T.h;
 }

 /* ---------- box: wall pass to a cutter ---------- */
 let LAY = null;
 function wallPass(G, c) {
  try {
   if (typeof dPopLoose !== 'function' || !Wn.BOARDS601 || !BOARDS601.walls) return false;
   const cut = G.players.filter(p => p.team === c.team && p !== c && !keeper(p) && !(p.down > 0)).sort((a, q) => Math.hypot(a.x - DGX, a.y - CY) - Math.hypot(q.x - DGX, q.y - CY))[0];
   if (!cut || Math.hypot(cut.x - DGX, cut.y - CY) > 95) return false;
   const w = BOARDS601.walls(), lx = Math.max(DGX + 16, cut.x - 6), ly = cut.y;
   const sx = c.x + (typeof BX === 'number' ? BX : 0), sy = c.y + (typeof BY === 'number' ? BY : 0);
   const wy = ly < CY ? w.y0 : w.y1, A = Math.abs(wy - sy), C = Math.abs(ly - wy);
   if (A < 8) return false;
   // board spot so the bounce (v601boards: along x .85, off the board .62) comes out at the lead spot
   const r = 1.371 * C / A, bx = (lx + r * sx) / (1 + r);
   const dx = bx - sx, dy = wy - sy, dist = Math.hypot(dx, dy) || 1, sp = Math.max(170, Math.min(260, 120 + dist * 1.2));
   if (M && M.c === c) { clearPose(c); M = null; }
   dPopLoose(sx, sy, dx / dist * sp, dy / dist * sp, 'pipe');
   const b = G.ball; b.wall601 = true; b.w601n = 0; b.z = 6; b.vz = 26;
   cut.tgt = [lx, ly];
   LAY = { m: cut, G: G, t: G.t, lx: lx, ly: ly };
   L.walls++; L.moves.wall = (L.moves.wall || 0) + 1;
   say(c, 'OFF THE WALL!', '#7dff7a');
   return true;
  } catch (e) { fail('wall', e); return false; }
 }
 function layTick(G) {
  if (!LAY) return;
  const dbg = w => { if ((L.dbg = L.dbg || []).length < 12) L.dbg.push(w + ' st=' + (G.ball && G.ball.state) + ' car=' + (G.dcar ? (G.dcar === LAY.m ? 'CUT' : G.dcar.team) : '-') + ' b=' + (G.ball ? Math.round(G.ball.x) + ',' + Math.round(G.ball.y) : '') + ' m=' + Math.round(LAY.m.x) + ',' + Math.round(LAY.m.y) + ' t=' + (G.t - LAY.t).toFixed(2)); };
  if (G !== LAY.G || G.t - LAY.t > 1.6) { dbg('timeout'); LAY = null; return; }
  const m = LAY.m;
  if (G.ball && G.ball.state === 'loose') { m.tgt = [LAY.lx, LAY.ly]; return; }
  if (G.dcar === m && G.ball.state === 'held') {
   dbg('got'); LAY = null;
   if (Math.hypot(m.x - DGX, m.y - CY) < 95 && m.x > DGX + 4) { L.lay++; inner = true; try { DS0(m); } catch (e) { fail('lay', e); } finally { inner = false; } }
  } else if (G.dcar || G.ball.state !== 'loose') { dbg('lost'); LAY = null; }
 }
 /* ---------- box: moving pick ---------- */
 const STR = p => { try { const r = (p && p.pl && p.pl.r) || {}; return +(r.str || r.pow || 70); } catch (e) { return 70; } };
 let PK = null, pkT = 0;
 function pickTick(G, dt) {
  const c = G.dcar, b = G.ball;
  if (PK && (PK.G !== G || G.t > PK.until || !c || !b || b.state !== 'held' || PK.c !== c || G.players.indexOf(PK.d) < 0 || PK.d.down > 0 || PK.m.down > 0)) PK = null;
  if (!PK) {
   if (!ok(G, c) || !G.box601 || !(dt > 0)) return;
   if (!(L.forcePk || Math.random() < RPK[lvl()] * dt)) return;
   const d = G.players.filter(p => p.team !== c.team && !keeper(p)).sort((a, q) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y))[0];
   const m = d && G.players.filter(p => p.team === c.team && p !== c && !keeper(p) && !(p.down > 0) && Math.hypot(p.x - c.x, p.y - c.y) < 70).sort((a, q) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(q.x - d.x, q.y - d.y))[0];
   if (!d || !m || Math.hypot(d.x - c.x, d.y - c.y) > 24) return;
   PK = { G: G, c: c, d: d, m: m, until: G.t + 2.6 }; L.picks++; L.moves.pick = (L.moves.pick || 0) + 1;
   try { addFx('txt', m.x, m.y - 34, { s: 'MOVING PICK!', col: '#ffe14d', life: .8 }); } catch (e) {}
   return;
  }
  const m = PK.m, d = PK.d, dx = d.x - m.x, dy = d.y - m.y, Ld = Math.hypot(dx, dy);
  m.tgt = [d.x, d.y];
  if (Ld < 7) {
   PK = null;
   const pr = Wn.MPK633 && Wn.MPK633.live() ? Wn.MPK633.chance(m, d) : Math.max(.2, Math.min(.85, .5 + (STR(m) - STR(d)) / 60));   // B31 v633mpk: same 70-80 % rule as the user's picks
   if (Math.random() < pr) { if (Wn.MPK633) Wn.MPK633.L.cpu++; try { knockDown(d, m, 0, Math.max(.2, Math.min(1, (STR(m) - 50) / 50))); } catch (e) { d.stun = 1; } L.lev++; }
   else { d.stun = Math.max(d.stun || 0, .6); L.rub++; try { addFx('txt', d.x, d.y - 26, { s: 'PICKED!', col: '#ffe14d', life: .7 }); } catch (e) {} }
  }
 }
 const ST0 = Wn.step;
 if (typeof ST0 === 'function') Wn.step = function () {
  const r = ST0.apply(this, arguments);
  try { tick(); tailTick(); } catch (e) { fail('tick', e); }
  try { const G = G0(); if (G && !off() && (typeof screen === 'undefined' || screen === 'defense')) { pickTick(G, +arguments[0] || 0); layTick(G); } else { PK = null; LAY = null; } } catch (e) { fail('box', e); }
  return r;
 };
 L.M = () => M;
})();
