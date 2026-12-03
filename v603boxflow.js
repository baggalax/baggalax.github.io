/* v603boxflow.js - BAGGA LAX 1.6 B6: BOX LAX CONTINUOUS PLAY + ONE-MAN LINE CHANGES (box games only; field untouched).
 * BUG 1 (Charlie, device): after a pick, a save or any short stop, box players reset / the ball jumps to the other side.
 *   Cause (headless probe, 10 games): the field's rebuilds (startDefenseLive / liveClear) keep 6 near + 3 FAR players a
 *   side. v601rink.cut() then DELETED the far skaters (box has no far end), leaving 2-3 skaters a side, and v440md
 *   re-added 2-3 men one by one at the bench door (40-90 'restores' a game, logged 'net 2/5 near'). Players vanished and
 *   re-appeared at the door = the reset / everyone-subs look. Also a stop that ends in setupPossession() / startDefense()
 *   (a flag, a keep, a turn spot) rebuilt both teams on the field SET SPOTS with the ball at GX-150 / MIDX-30.
 *   Fix: (a) far skaters are turned into normal players WHERE THEY STAND (hook at the top of v601rink cut());
 *   (b) setupPossession / startDefense after a stop keep every player who was on the floor: same man, same spot, and the
 *   ball goes to the player of the team that gets it who is nearest to where the ball was (field toOffense rule).
 * BUG 2 (Charlie): everyone subs at once. New rule (Charlie): when a team goes from offence to defence only the ONE
 *   offensive player closest to his bench door changes, for a defender; going back to offence that defender changes for an
 *   offensive player. The man coming off runs to the door at full pace (1.0), the new man steps on there. Everyone else
 *   stays on and runs back into the hole (v603boxdef) at 1.0 pace. Same rule for the user and the CPU.
 * Kill switch: window.__rl_no603flow = true (all), __rl_no603sub = true (line changes only). No ids/keys/net touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOX603F) return;
 const off = () => !!(Wn.__rl_no603flow || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = G => !off() && !!(G && G.box601) && !G.online && !(G.meta && G.meta.online) && !G.tutorial;
 const LOG = { err: 0, lastErr: null, far2near: 0, keep: 0, ballTo: 0, subs: 0, subOff: [], ev: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v603flow', w, e); } catch (x) {} };
 const ev = o => { LOG.ev.push(o); if (LOG.ev.length > 80) LOG.ev.shift(); };
 const cl = (v, a, b) => Math.max(a, Math.min(b, v));
 const isGk = p => !!(p && (p.gk || p.team === 'G' || p.team === 'G2' || p.role === 'G'));
 const side = p => p.team === 'O' || p.team === 'G2' || p.team === 'U' ? 'U' : 'C';
 const idOf = p => p && p.pl && p.pl.id != null ? String(p.pl.id) : null;
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const inX = x => cl(x, 14, FL - 14), inY = y => cl(y, FT + 12, FB - 3);

 /* ---------- (a) far skaters stay on the floor where they are ---------- */
 function capOf(G, t) { const pen = G.pen && !G.pen.over && !G.penPending ? G.pen.side : null; return 5 - (t === 'O' && pen === 'U' ? 1 : t === 'D' && pen === 'C' ? 1 : 0); }
 function attackTeam(G) {
  if (G.carrier && G.carrier.team === 'O' && G.players.includes(G.carrier)) return 'O';
  if (G.dcar && G.players.includes(G.dcar)) return 'D';
  return scr() === 'defense' ? 'D' : 'O';
 }
 function freeIdx(G, t) { const u = new Set(G.players.filter(p => p.team === t).map(p => p.idx)); for (let i = 0; i < 6; i++) if (!u.has(i)) return i; return 5; }
 function insertNear(G, p) { const k = G.players.findIndex(q => q.team === (p.team === 'O' ? 'G2' : 'G')); G.players.splice(k >= 0 ? k : G.players.length, 0, p); }
 function farToNear(G) {
  if (!on(G) || !Array.isArray(G.players)) return;
  const atk = attackTeam(G);
  for (const [t, fk] of [['O', 'farU'], ['D', 'farC']]) {
   const far = (G[fk] || []).filter(f => !isGk(f) && f.pl);
   if (!far.length) continue;
   for (const f of far) {
    const near = G.players.filter(p => p.team === t && !isGk(p));
    if (near.length >= capOf(G, t)) break;
    if (near.some(p => idOf(p) === idOf(f))) continue;
    if (G.pen && G.pen.who && String(G.pen.who.id) === idOf(f) && !G.pen.over) continue;
    const p = mkPlayer(t, freeIdx(G, t), inX(f.x), inY(f.y));
    p.pl = f.pl; p.anim = f.anim || 0; p.b603far = 1;
    if (t === atk) {
     p.rr = 'M';
     try { if (t === 'O') { const sp = curSpots(); p.home = (sp[p.idx] || sp[0]).slice(); } else { const s = (SETS[G.cpuSet] || SETS[SET_NAMES[0]])[p.idx] || [FL - MIDX - 40, CY]; p.home = [FL - s[0], s[1]]; p.wt = .5; p.tgt = p.home.slice(); } } catch (e) { p.home = [p.x, p.y]; }
     p.tx = p.home[0]; p.ty = p.home[1]; p.wander = .4;
    } else {
     p.rr = 'D'; p.react = .2;
     const opp = t === 'O' ? 'D' : 'O';
     const free = G.players.filter(q => q.team === opp && !isGk(q) && !G.players.some(d => d.team === t && d.mark === q)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
     if (free[0]) { p.mark = free[0]; free[0].mark0 = p; } else p.hole = true;
    }
    insertNear(G, p);
    LOG.far2near++;
   }
   G[fk] = (G[fk] || []).filter(isGk);
  }
 }

 /* ---------- (b) a stop keeps everybody where they are ---------- */
 let depth = 0;           // inside startDefenseLive / liveClear (they keep positions themselves)
 function snap(G) {
  if (!G || !Array.isArray(G.players)) return null;
  const s = scr();
  if (!['banner', 'penalty', 'timeout', 'live', 'defense', 'cpu'].includes(s)) return null;
  if (s === 'banner' && G.banner && /^(goal|cgoal|buzzer|fowin|folose)$/.test(G.banner.kind)) return null;
  const L = G.players.filter(p => p.pl).map(p => ({ s: side(p), gk: isGk(p), id: idOf(p), pl: p.pl, x: p.x, y: p.y, d: p.down > 0 ? [p.down, p.downT0, p.fallDir, p.stun] : null }));
  if (L.filter(q => !q.gk).length < 6) return null;
  return { L: L, b: G.ball ? [G.ball.x, G.ball.y] : null, scr: s };
 }
 function apply(G, S, team) {   // team = 'O' (user ball) or 'D' (cpu ball)
  if (!S || !on(G)) return;
  const used = new Set(), pid = G.pen && G.pen.who && !G.pen.over ? String(G.pen.who.id) : null;
  const pos = (p, q) => { p.x = inX(q.x); p.y = inY(q.y); p.tx = p.x; p.ty = p.y; if (q.d) { p.down = q.d[0]; p.downT0 = q.d[1]; p.fallDir = q.d[2]; p.stun = q.d[3]; } };
  for (const p of G.players) {   // 1. same man -> his spot
   if (!p.pl) continue;
   const q = S.L.find(o => !used.has(o) && o.s === side(p) && o.gk === isGk(p) && o.id === idOf(p));
   if (q) { used.add(q); pos(p, q); p.b603k = 1; }
  }
  for (const p of G.players) {   // 2. a different man the rebuild put on: the man who WAS on the floor stays on
   if (!p.pl || p.b603k) continue;
   const q = S.L.find(o => !used.has(o) && o.s === side(p) && o.gk === isGk(p) && o.id !== pid && !G.players.some(r => idOf(r) === o.id));
   if (q) { used.add(q); p.pl = q.pl; pos(p, q); p.b603k = 1; }
  }
  for (const p of G.players) {   // 3. nobody to keep: he steps on through his bench door, not from a set spot
   if (p.b603k || isGk(p)) { delete p.b603k; continue; }
   try { const d = BOXRULES602.door(p.team); p.x = d[0]; p.y = d[1]; p.tx = p.x; p.ty = p.y; } catch (e) {}
  }
  // re-pair the marks by distance (the rebuild paired them by index at the set spots)
  const atk = G.players.filter(p => p.team === team && !isGk(p)), def = G.players.filter(p => p.team !== team && (p.team === 'O' || p.team === 'D') && !isGk(p));
  const freeA = atk.slice();
  for (const d of def.slice().sort((a, b) => a.x - b.x)) {
   freeA.sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y));
   const a = freeA.shift(); d.mark = a || null; if (a) a.mark0 = d;
  }
  // the ball: to the man of the team that gets it nearest to where the ball was
  if (S.b && atk.length) {
   const c = atk.slice().sort((a, b) => Math.hypot(a.x - S.b[0], a.y - S.b[1]) - Math.hypot(b.x - S.b[0], b.y - S.b[1]))[0];
   if (c && c.down > 0) { c.down = 0; c.stun = 0; }
   if (team === 'O') { G.carrier = c; G.ball.x = c.x + BX; G.ball.y = c.y + BY; }
   else {
    G.dcar = c; const st = dStick(c); G.ball.x = st[0]; G.ball.y = st[1];
    G.dctl = G.players.find(p => p.team === 'O' && p.mark === c) || G.dctl;
    if (G.chk) G.chk.who = c;
   }
   G.ball.state = 'held'; G.ball.vx = 0; G.ball.vy = 0;
   LOG.ballTo++;
  }
  LOG.keep++; ev({ k: 'keep', team: team, from: S.scr, t: +(G.t || 0).toFixed(1) });
 }
 function wrapKeep(name, team) {
  try {
   const f0 = Wn[name];
   if (typeof f0 !== 'function') return;
   Wn[name] = function () {
    const G = G0();
    const S = depth === 0 && on(G) ? snap(G) : null;
    const r = f0.apply(this, arguments);
    try { if (S && G0() === G && on(G) && (team === 'O' ? scr() === 'live' : scr() === 'defense')) apply(G, S, team); } catch (e) { fail('keep ' + name, e); }
    return r;
   };
  } catch (e) { fail('wrap ' + name, e); }
 }
 for (const fn of ['startDefenseLive', 'liveClear']) {
  try {
   const f0 = Wn[fn];
   if (typeof f0 === 'function') Wn[fn] = function () { depth++; try { return f0.apply(this, arguments); } finally { depth--; } };
  } catch (e) { fail('depth ' + fn, e); }
 }
 wrapKeep('setupPossession', 'O');
 wrapKeep('startDefense', 'D');

 // a box save (v602boxatk forceSave) ends the possession without the field's 'goalie holds it' flag, so the next
 // possession handed the ball straight to a CPU runner 100+ px away. Same rule as a field save: the goalie keeps it
 // and outlets it (sv2111).
 try {
  const EP0 = Wn.endPossession;
  if (typeof EP0 === 'function') Wn.endPossession = function (kind, txt) {
   const r = EP0.apply(this, arguments);
   try {
    const G = G0();
    if (on(G) && kind === 'turnover' && /SAVED/.test(String(txt)) && typeof sv2111On === 'function' && sv2111On(G) && G.banner && !G.sv2111) {
     G.sv2111 = G.banner; const gk = G.goalie || G.players.find(q => q.team === 'G');
     if (gk && G.ball) { const s = sv2111Stick(gk); G.ball.x = s[0]; G.ball.y = s[1]; }
     LOG.save2111 = (LOG.save2111 || 0) + 1;
    }
   } catch (e) { fail('save', e); }
   return r;
  };
 } catch (e) { fail('wrapEP', e); }

 /* ---------- line changes: one man, through the door ---------- */
 const SUB = { pace: 1.0, spd: 46, arrive: 6, settle: .35 };
 const subOff = () => off() || !!Wn.__rl_no603sub;
 function owner(G) {
  const b = G.ball, s = scr();
  if (!b) return null;
  if (s === 'live') return b.state === 'held' && G.carrier && G.carrier.team === 'O' ? 'U' : null;
  if (s === 'defense') {
   if (b.state === 'clear' || (G.dclear && G.dclear.holder)) return 'U';
   if (b.state === 'held' && G.dcar && G.players.includes(G.dcar)) return 'C';
  }
  return null;
 }
 const doorOf = t => { try { return BOXRULES602.door(t); } catch (e) { return [t === 'O' ? MIDX - 62 : MIDX + 54, FB - 3]; } };
 function luOf(G, t) { return G.lu && G.lu[t === 'O' ? 0 : 1]; }
 function benchPick(G, t, kind, prefer) {   // kind 'D' = a defender, 'O' = an offensive man
  const lu = luOf(G, t); if (!lu) return null;
  const onIds = new Set(G.players.filter(p => p.pl).map(idOf));
  for (const f of (G.farU || []).concat(G.farC || [])) if (f.pl) onIds.add(idOf(f));
  const outs = new Set(); for (const L of [G.ejected, G.ns17, G.concOut, G.gout16]) for (const x of L || []) outs.add(String(x && x.id != null ? x.id : x));
  if (G.pen && G.pen.who && !G.pen.over) outs.add(String(G.pen.who.id));
  if (G.pen2 && G.pen2.who) outs.add(String(G.pen2.who.id));
  const ok = pl => pl && pl.pos !== 'G' && !onIds.has(String(pl.id)) && !outs.has(String(pl.id));
  if (prefer && ok(PP(prefer))) return PP(prefer);
  let list = [];
  try { list = kind === 'D' ? defUnit(lu) : offUnit(lu); } catch (e) {}
  for (const pl of list) if (ok(pl)) return pl;
  return null;
 }
 const isD = (G, t, pl) => { try { return defUnit(luOf(G, t)).some(q => q && pl && q.id === pl.id); } catch (e) { return false; } };
 const ST = G => G.b603 || (G.b603 = { dm: {}, sub: {} });
 const subOf = (G, p) => ST(G).sub[idOf(p)] || null;
 const dmOf = (G, p) => ST(G).dm[idOf(p)] || null;
 const busy = (G, p) => p === G.carrier || p === G.dcar || p === G.ctrl || (scr() === 'defense' && p === G.dctl) || p.down > 0 || p.fo || subOf(G, p) || (G.dclear && G.dclear.holder === p) || p.cut181 || p.b603mp;
 function startSub(G, t, kind) {
  // kind 'D': offence -> defence, the offensive man nearest the door goes off for a defender. kind 'O': the reverse.
  const d = doorOf(t), sk = G.players.filter(p => p.team === t && !isGk(p) && !busy(G, p));
  let cand = kind === 'D' ? sk.filter(p => !dmOf(G, p) && !isD(G, t, p.pl)) : sk.filter(p => dmOf(G, p));
  if (kind === 'O' && !cand.length) return false;          // no defender of ours on: nothing to change
  if (!cand.length) cand = sk.filter(p => !dmOf(G, p));
  cand.sort((a, b) => Math.hypot(a.x - d[0], a.y - d[1]) - Math.hypot(b.x - d[0], b.y - d[1]));
  const p = cand[0]; if (!p) return false;
  const inPl = benchPick(G, t, kind, kind === 'O' ? dmOf(G, p) : null);
  if (!inPl) return false;
  ST(G).sub[idOf(p)] = { door: d, inPl: inPl, kind: kind, t0: G.t, outId: idOf(p) };
  LOG.subs++; LOG.subOff.push([t, kind, idOf(p), String(inPl.id), +(G.t || 0).toFixed(1)]); if (LOG.subOff.length > 40) LOG.subOff.shift();
  return true;
 }
 function subTick(G, dt, pre) {
  for (const p of G.players) {
   const S = subOf(G, p); if (!S) continue;
   if (p === G.carrier || p === G.dcar || p.down > 0) { continue; }      // he has the ball / is down: change when free
   const q = pre.get(p) || [p.x, p.y];
   if (!isFinite(q[0]) || !isFinite(q[1])) continue;
   const dx = S.door[0] - q[0], dy = S.door[1] - q[1], L = Math.hypot(dx, dy);
   const v = SUB.spd * SUB.pace * (typeof spdMul === 'function' ? spdMul(p) : 1) * dt;
   if (L <= Math.max(SUB.arrive, v)) {
    const outPl = p.pl;
    p.pl = S.inPl; p.x = S.door[0]; p.y = S.door[1] - 2; p.tx = p.x; p.ty = p.y - 10;
    const st = ST(G); delete st.sub[String(outPl.id)];
    if (S.kind === 'D') { st.dm[String(S.inPl.id)] = String(outPl.id); p.rr = 'D'; } else { delete st.dm[String(outPl.id)]; p.rr = 'M'; }
    p.b603on = G.t; p.react = .15;
    ev({ k: 'sub', t: +G.t.toFixed(1), team: p.team, off: String(outPl.id), on: String(S.inPl.id), kind: S.kind });
    if (S.kind === 'D' && p.team === 'O' && scr() === 'defense' && G.dctl === p) G.dctl = p;
   } else {
    p.x = q[0] + dx / L * v; p.y = q[1] + dy / L * v; p.tx = S.door[0]; p.ty = S.door[1]; p.anim = (p.anim || 0) + v;
    if (G.t - S.t0 > 8) { p.x = S.door[0]; p.y = S.door[1]; }   // never stuck: he is at the door
   }
  }
 }
 let last = null, cand = null, candT = 0, gRef = null;
 function possTick(G, dt) {
  if (G !== gRef) { gRef = G; last = null; cand = null; }
  const s = scr();
  if (s === 'faceoff' || s === 'pregame' || s === 'goal') { last = null; cand = null; if (G.b603) G.b603 = { dm: {}, sub: {} }; return; }
  if (G.b603) for (const k in G.b603.sub) if (G.t - G.b603.sub[k].t0 > 10 || !G.players.some(p => idOf(p) === k)) delete G.b603.sub[k];
  const o = owner(G); if (!o) return;
  if (o === last) { cand = null; return; }
  if (o !== cand) { cand = o; candT = 0; return; }
  candT += dt;
  if (candT < SUB.settle) return;
  const prev = last; last = o; cand = null;
  if (prev == null || subOff()) return;
  const loser = prev === 'U' ? 'O' : 'D', winner = o === 'U' ? 'O' : 'D';
  try { startSub(G, loser, 'D'); } catch (e) { fail('subD', e); }
  try { startSub(G, winner, 'O'); } catch (e) { fail('subO', e); }
 }

 /* ---------- step ---------- */
 try {
  const S0 = Wn.step;
  Wn.step = function (dt) {
   const G = G0();
   if (!on(G) || !G.players) return S0.apply(this, arguments);
   const pre = new Map(); const st = G.b603; if (st) for (const p of G.players) if (st.sub[idOf(p)]) pre.set(p, [p.x, p.y]);
   const r = S0.apply(this, arguments);
   try {
    if (G0() === G && on(G) && G.players) {
     const s = scr();
     if (s === 'live' || s === 'defense') { possTick(G, dt || 1 / 60); if (!subOff()) subTick(G, dt || 1 / 60, pre); }
     else if (s === 'faceoff' || s === 'pregame') possTick(G, dt);
    }
   } catch (e) { fail('step', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 // the field AUTO line changes (v428as auto428 / follow428, items17 snap426) also ran in box: extra men changing on top of
 // the one-man rule. In box they are off; your own SUB button / sub plays (btn, sp425, play) still work.
 try {
  const S4 = Wn.S421;
  if (S4 && typeof S4.subBox === 'function' && !S4.__b603) {
   const SB0 = S4.subBox; S4.__b603 = 1;
   S4.subBox = function (outId, inId, src) {
    try { const G = G0(); if (on(G) && !subOff() && /^(auto428|follow428|snap426)$/.test(String(src))) { LOG.autoBlocked = (LOG.autoBlocked || 0) + 1; return null; } } catch (e) {}
    return SB0.apply(this, arguments);
   };
  }
 } catch (e) { fail('s421', e); }

 Wn.BOX603F = { LOG: LOG, farToNear: farToNear, on: () => !off(), owner: () => { const G = G0(); return G ? owner(G) : null; } };
})();
