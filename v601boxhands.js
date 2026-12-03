/* v601boxhands.js - BAGGA LAX 1.6 B2: BOX GAMEPLAY - CUTTER PICKS, SHORT DODGES, HANDS FREE, SOFT HANDS (box games only)
 * New box rules (Charlie's 1.6 box spec, no bug). Field and every other mode: untouched (every hook checks G.box601 first).
 *  - CUTTER PICKS: swipe an off-ball player toward a defender (within ~35 deg / 110 px of the swipe) and the cut becomes a
 *    moving pick: he runs at that defender. On contact STR decides (picker vs defender): clearly stronger = LEVELLED
 *    (down ~0.9 s), close = STAGGERED (lost ~0.7 s), weaker = only SLOWED (~0.3 s). No penalty. A pick on the carrier's
 *    man frees the carrier's hands.
 *  - DODGES: same inputs as field; a beat / lost-him / ankles in box gives much less separation (the defender recovers in
 *    ~0.3 s and does not get pushed back) but frees the carrier's hands for ~1 s. Same rule for CPU dodges.
 *  - HANDS FREE: free during a dodge / pick window, or when no upright, balanced defender is within stick range (the
 *    game's own tight-marking test, tight2002 = 0). Small green ring under the carrier = free, red ring = tied up.
 *    A shot with tied hands usually SAILS (wild, off the boards): chance 30-85% by how tight + the shooter's ACC.
 *    Same rule for human (releaseShot) and CPU (dShoot) shooters.
 *  - CATCHING: box players catch better: 45% of the drop chance removed (still the stick-skill / coverage formula).
 * No ids, storage keys or net messages. Kill switch: window.__rl_no601bh = true (box plays exactly as 1.6 B1).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601bh_loaded) return;
 Wn.__rl_v601bh_loaded = 1;
 const off = () => !!(Wn.__rl_no601bh || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, picks: [], dodges: 0, sails: 0, shots: 0, freeShots: 0, catchAdj: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601bh', w, e); } catch (x) {} };
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const on = G => !off() && !!(G && G.box601);
 const R = (a, b) => a + Math.random() * (b - a);
 const P = { pickAng: .62, pickR: 110, pickT: 2.2, hit: 9, lvl: .25, stag: -.12, down: .9, stagT: .7, slowT: .32,
  dodgeReact: [.25, .38], free: 1.0, pickFree: 1.1, sail0: .5, sailT: .3, sailAcc: .1, sailLo: .3, sailHi: .85, sailA: [.17, .32], soft: .45 };
 Wn.BOXHANDS601 = { LOG: LOG, P: P };
 const carrierOf = G => G.carrier || G.dcar || null;
 const defOf = c => c && c.team === 'O' ? 'D' : 'O';
 const prs = (p, k) => { try { return pr(p, k); } catch (e) { return 0; } };
 function nearestDef(G, c, team, maxD) {
  let best = null, bd = maxD || 99;
  for (const q of G.players || []) if (q.team === team && !q.gk && q !== c && !(q.down > 0)) { const d = Math.hypot(q.x - c.x, q.y - c.y); if (d < bd) { bd = d; best = q; } }
  return best;
 }
 function handsFree(G, c) {
  if (!c) return false;
  if (G.hf601 && G.hf601.who === c && G.t < G.hf601.until) return true;
  let t = 0; try { t = tight2002(c, defOf(c)); } catch (e) {}
  return !(t > 0);
 }
 const grant = (G, c, dur) => { if (c) G.hf601 = { who: c, until: G.t + dur }; };

 /* ---------- per frame: who is free (for the ring + the shot) ---------- */
 try {
  const ST0 = Wn.step;
  if (typeof ST0 === 'function') Wn.step = function (dt) {
   const r = ST0.apply(this, arguments);
   try { const G = G0(); if (on(G)) { const c = carrierOf(G); G.hfNow601 = c ? { c: c, free: handsFree(G, c) } : null; } } catch (e) { fail('step', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 /* ---------- dodges: less separation, hands free ---------- */
 function shorten(G, c, d) {
  if (!d) return;
  if ((d.react || 0) > P.dodgeReact[1]) d.react = R(P.dodgeReact[0], P.dodgeReact[1]);
  if (d.lost231) d.lost231 = Math.min(d.lost231, G.t + P.dodgeReact[1]);
  d.tx = d.x; d.ty = d.y;
  G.beatT = Math.min(G.beatT || 0, P.dodgeReact[1]);
 }
 try {
  const DD0 = Wn.doDodge;
  if (typeof DD0 === 'function') Wn.doDodge = function () {
   const G = G0(), c = G && G.carrier;
   const r = DD0.apply(this, arguments);
   try {
    if (on(G) && r && c) {
     LOG.dodges++;
     const good = r.beat || r.lost || r.ankle;
     if (good) { const d = nearestDef(G, c, defOf(c), 40) || null; if (!r.ankle) shorten(G, c, d); grant(G, c, P.free); r.box601free = 1; }
    }
   } catch (e) { fail('dodge', e); }
   return r;
  };
 } catch (e) { fail('wrapDodge', e); }
 // CPU dodges (user on defense): same rule
 function wrapCpu() {
  if (!Wn.V28 || typeof V28.cpuDodge !== 'function' || V28.cpuDodge.__bh601) return;
  const C0 = V28.cpuDodge;
  V28.cpuDodge = function (c) {
   const G = G0();
   if (!on(G) || !c) return C0.apply(this, arguments);
   const pre = new Map; for (const q of G.players || []) if (q.team === defOf(c)) pre.set(q, q.react || 0);
   const r = C0.apply(this, arguments);
   try {
    const d = nearestDef(G, c, defOf(c), 40);
    if (d && (d.react || 0) > .3 && (d.react || 0) > (pre.get(d) || 0) + .05) { shorten(G, c, d); grant(G, c, P.free); LOG.dodges++; }
   } catch (e) { fail('cpuDodge', e); }
   return r;
  };
  V28.cpuDodge.__bh601 = 1;
 }
 try { wrapCpu(); } catch (e) {}
 setTimeout(() => { try { wrapCpu(); } catch (e) {} }, 1500);

 /* ---------- shots: tied hands usually sail ---------- */
 function sail(G, c, b, wasFree) {
  LOG.shots++;
  if (wasFree) { LOG.freeShots++; return; }
  let t = 0; try { t = tight2002(c, defOf(c)); } catch (e) {}
  const p = Math.max(P.sailLo, Math.min(P.sailHi, P.sail0 + P.sailT * t - P.sailAcc * prs(c, 'acc')));
  if (!(G.forceSail601 != null ? G.forceSail601 : Math.random() < p)) return;
  const sp = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx) + (Math.random() < .5 ? -1 : 1) * R(P.sailA[0], P.sailA[1]);
  b.vx = Math.cos(a) * sp * .96; b.vy = Math.sin(a) * sp * .96;
  b.sail601 = 1; LOG.sails++;
  try { if (G.lastShot) G.lastShot.sail601 = true; } catch (e) {}
  try { addFx('txt', c.x, c.y - 30, { s: 'HANDS TIED!', col: '#ff9a8a', life: .8 }); } catch (e) {}
 }
 for (const name of ['releaseShot', 'dShoot']) {
  try {
   const S0 = Wn[name];
   if (typeof S0 !== 'function') continue;
   Wn[name] = function () {
    const G = G0();
    if (!on(G)) return S0.apply(this, arguments);
    const c = name === 'dShoot' ? arguments[0] : G.carrier, b = G.ball, st = b && b.state;
    const free = handsFree(G, c);
    const r = S0.apply(this, arguments);
    try { if (c && b && b.state === 'shot' && st !== 'shot' && b.shooter === c) sail(G, c, b, free); } catch (e) { fail('sail', e); }
    return r;
   };
  } catch (e) { fail('wrap' + name, e); }
 }

 /* ---------- catching: soft box hands ---------- */
 try {
  const CO0 = Wn.catchOdds;
  if (typeof CO0 === 'function') Wn.catchOdds = function () {
   const o = CO0.apply(this, arguments);
   try { if (on(G0()) && o && typeof o.p === 'number') { o.p = o.p + (1 - o.p) * P.soft; o.box601 = 1; LOG.catchAdj++; } } catch (e) {}
   return o;
  };
 } catch (e) { fail('wrapCatch', e); }

 /* ---------- cutter picks ---------- */
 function pickTarget(G, m, ux, uy) {
  let best = null, bs = 1e9;
  for (const d of G.players || []) {
   if (d.team === m.team || d.gk || d.down > 0) continue;
   const dx = d.x - m.x, dy = d.y - m.y, L = Math.hypot(dx, dy);
   if (L > P.pickR || L < 2) continue;
   const a = Math.acos(Math.max(-1, Math.min(1, (dx * ux + dy * uy) / L)));
   if (a > P.pickAng) continue;
   const s = L * (1 + a * 2);
   if (s < bs) { bs = s; best = d; }
  }
  return best;
 }
 try {
  const SC0 = Wn.startCut181;
  if (typeof SC0 === 'function') Wn.startCut181 = function (m, ux, uy) {
   const G = G0();
   const r = SC0.apply(this, arguments);
   try {
    if (r && on(G) && m) {
     const d = pickTarget(G, m, ux, uy);
     if (d) {
      m.pick601 = { d: d, until: G.t + P.pickT };
      for (let i = fx.length - 1; i >= 0 && i > fx.length - 4; i--) if (fx[i] && fx[i].s === 'CUT!') { fx[i].s = 'PICK!'; fx[i].col = '#ffe14d'; break; }
     } else m.pick601 = null;
    }
   } catch (e) { fail('pickStart', e); }
   return r;
  };
 } catch (e) { fail('wrapCut', e); }
 function resolvePick(G, m, d) {
  const diff = prs(m, 'str') - prs(d, 'str');
  const res = diff > P.lvl ? 'LEVELLED' : diff > P.stag ? 'STAGGERED' : 'SLOWED';
  if (res === 'LEVELLED') { d.down = P.down; d.downT0 = P.down; d.stun = P.down; d.kb = null; d.fallDir = m.x < d.x ? 1 : -1; d.react = Math.max(d.react || 0, P.down * .6); }
  else if (res === 'STAGGERED') { d.react = Math.max(d.react || 0, P.stagT); d.stun = Math.max(d.stun || 0, P.stagT * .5); d.tx = d.x + (d.x - m.x) * .4; d.ty = d.y + (d.y - m.y) * .4; }
  else d.react = Math.max(d.react || 0, P.slowT);
  const c = G.carrier;
  if (c && (d.mark === c || Math.hypot(d.x - c.x, d.y - c.y) < 34) && res !== 'SLOWED') grant(G, c, P.pickFree);
  LOG.picks.push({ by: m.pl && m.pl.id, on: d.pl && d.pl.id, diff: +diff.toFixed(2), res: res, t: +(G.t || 0).toFixed(1) });
  G.picks601 = (G.picks601 || 0) + 1;
  try { addFx('txt', d.x, d.y - 28, { s: res === 'SLOWED' ? 'PICK' : res + '!', col: res === 'SLOWED' ? '#c9d6d9' : '#ffe14d', life: .9 }); SFX.catch(); } catch (e) {}
 }
 try {
  const CT0 = Wn.cutTick181;
  if (typeof CT0 === 'function') Wn.cutTick181 = function (p) {
   const G = G0(), k = p && p.pick601;
   if (!k || !on(G)) return CT0.apply(this, arguments);
   try {
    if (G.t >= k.until || p === G.carrier || !G.players.includes(k.d)) { LOG.pickEnd = [G.t >= k.until, p === G.carrier, !G.players.includes(k.d), +G.t.toFixed(2), +k.until.toFixed(2)]; p.pick601 = null; return CT0.apply(this, arguments); }
    const d = k.d, L = Math.hypot(d.x - p.x, d.y - p.y);
    if (L < P.hit) { resolvePick(G, p, d); p.pick601 = null; p.cut181 = null; p.tx = p.x; p.ty = p.y; return true; }
    p.tx = d.x; p.ty = d.y; p.spd = PACE.cut * CUT181.spd;
    return true;
   } catch (e) { fail('pickTick', e); p.pick601 = null; return CT0.apply(this, arguments); }
  };
 } catch (e) { fail('wrapCutTick', e); }

 /* ---------- the hands ring (under the carrier, box games only) ---------- */
 try {
  const DP0 = Wn.drawPlayer12;
  if (typeof DP0 === 'function') Wn.drawPlayer12 = function (p) {
   try {
    const G = G0(), h = G && G.hfNow601;
    if (on(G) && h && p && h.c === p && !Wn.__rl_no601ring && (scr() === 'live' || scr() === 'defense')) {
     const X = Math.round(p.x), Y = Math.round(p.y) + 1, free = h.free, pulse = .78 + .18 * Math.sin((G.t || 0) * 9);
     g.save();
     g.globalAlpha = free ? pulse : .62;
     g.lineWidth = 1;
     g.strokeStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(X + .5, Y + 1.5, 5.5, 2, 0, 0, Math.PI * 2); g.stroke();   // dark edge so it reads on a green floor
     g.strokeStyle = free ? '#b4ff7a' : '#ff4f5e';
     g.beginPath(); g.ellipse(X + .5, Y + .5, 5.5, 2, 0, 0, Math.PI * 2); g.stroke();
     g.restore();
    }
   } catch (e) { fail('ring', e); }
   return DP0.apply(this, arguments);
  };
 } catch (e) { fail('wrapDraw', e); }
 Wn.BOXHANDS601.handsFree = (c) => { const G = G0(); return G ? handsFree(G, c) : false; };
})();
