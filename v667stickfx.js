/* v667stickfx.js - BAGGA LAX 1.6.2 / 1.7 (Friday): STICK STATS IN PLAY + ON THE PLAYER'S RATINGS (Charlie, Dec 12 2026).
 * Ask: stick stats (v666stickdata.js) change gameplay a little, and with ITEM EFFECTS ON they add to the player's ratings
 *  (shown in the existing PINK item layer). Rules (Charlie):
 *  - conversion: a stick stat of 50 = +4 to the matching rating, linear (stat 1 = +0, rounded down):
 *      SHOT SPEED -> POWER (pow), ACCURACY -> ACCURACY (acc), HOLD -> STICK (stk), CHECK STRENGTH (D poles) -> DEFENSE (def),
 *      RAKE / CLAMP / PLUNGE (FO sticks) -> FACEOFF (fo, their average) and, in 1.7, RAKE / CLAMP / PLUNGE player stats.
 *      DURABILITY -> no rating (it is the stick, not the player).
 *  - diminishing returns on the TOTAL item boost of each rating (all items together, stick included): full up to 90,
 *    half from 90 to 95, a quarter above 95, rounded down, never above 99 from items. Crew / awards / play are not items.
 * Where the boosts act (all deterministic from item ids + card ratings, so both phones of an online game get the same):
 *  - ratings: rf() (pow / def / fo) and V17H() (stk / acc) - the game's own formulas: shot speed, scatter, strips, checks,
 *    faceoff edge. Per player AND per side (mirror matches: each side its own stick, v659mirror's split).
 *  - stick only (no rating): DURABILITY = stick-break chance x (1 - 8% at 50); HOLD = stick-drop chance on a landed check
 *    x (1 - 7% at 50) and pass catch chance x (1 + 5% at 50, max 99%); FOA tap battle (1.7): the locked move (CLAMP / RAKE /
 *    PLUNGE) fills x (1 + 6% at 50). Unbreakable sticks stay unbreakable (0 x anything); the NUTCRACKER rule is untouched.
 *  - ITEM EFFECTS OFF (game.g17.fx false / Settings itemFx false): nothing here applies and the card shows no item boost.
 * Cause / hooks (wrapped, never rewritten): rf, V17H, V17.checkLanded, V17.catchAdj, startFaceoff (FOA b636 battle),
 *  NS638.val (1.7 move stats), NS638 layers (one hook line in v638stats.js calls STICKFX667.layer).
 * Kill: window.__rl_no667 (all of this file, read live; __rl_no666 also turns it off). No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.STICKFX667) return;
 const LOG = { err: [], calc: 0, brk: 0, drop: 0, cat: 0, foa: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(Wn.__rl_no667 || Wn.__rl_no666 || Wn.__rl_v124gb || !Wn.STICK666 || !Wn.V17);
 const S6 = () => Wn.STICK666;
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 const BYi = id => { try { return (id && V17.BY[id]) || null; } catch (e) { return null; } };
 const PPf = id => { try { return typeof PP === 'function' ? PP(id) : null; } catch (e) { return null; } };
 const fxGame = G => !!(G && G.g17 && G.g17.fx && !G.tutorial);
 const fxSetting = () => { try { return V17.ST().itemFx !== false; } catch (e) { return true; } };

 /* ---------- conversion + diminishing returns ---------- */
 const cv = v => Math.max(0, Math.floor(4 * ((+v || 1) - 1) / 49 + 1e-9));
 function conv(id, pos) {
  const s = S6().stats(id || 'stick_reg'), o = {};
  const add = (k, v) => { if (v > 0) o[k] = v; };
  add('pow', cv(s.sps)); add('acc', cv(s.acc)); add('stk', cv(s.hld));
  if (s.chk != null) add('def', cv(s.chk));
  if (s.rak != null && (pos == null || pos === 'FO')) {
   add('fo', cv((s.rak + s.clp + s.plg) / 3));
   add('frk', cv(s.rak)); add('fcl', cv(s.clp)); add('fpl', cv(s.plg));
  }
  return o;
 }
 // total item boost T on a rating that is v without items -> what the items really add (>= 0).
 // Tiers (Charlie): full to 90, half 90-95, a quarter above 95, never past 99. ULTIMATE cards (rated out of 120, v670ult):
 // the same, plus one eighth above 100, never past 120.
 function dr(v, T, ult) {
  if (!(T > 0)) return 0;
  const cap = ult ? 120 : 99;
  if (v >= cap) return 0;
  let cur = v, rem = T, g = 0;
  while (rem > 1e-9 && g++ < 12) {
   const rate = cur < 90 ? 1 : cur < 95 ? .5 : (cur < 100 || !ult) ? .25 : .125;
   const edge = cur < 90 ? 90 : cur < 95 ? 95 : (cur < 100 && ult) ? 100 : Infinity;
   const step = Math.min(rem, (edge - cur) / rate);
   cur += step * rate; rem -= step;
  }
  cur = Math.min(cap, cur);
  if (cur <= 90 + 1e-9) return Math.max(0, cur - v);        // all full: keep it exact
  return Math.max(0, Math.floor(cur - v + 1e-9));            // rounded down past 90
 }
 const isUlt = pid => { try { return !!(Wn.ULT331 && ULT331.isU(String(pid))) && !Wn.__rl_no670ult; } catch (e) { return false; } };
 const cap = pid => isUlt(pid) ? 120 : 99;

 /* ---------- whose stick ---------- */
 const sideOfP = p => { try { if (Wn.MIRROR659 && MIRROR659.sideOfP) { const s = MIRROR659.sideOfP(p); if (s === 0 || s === 1) return s; } } catch (e) {} const G = G0(); try { const s = G && G.g17 && p && p.pl ? G.g17.side[p.pl.id] : null; return s === 0 || s === 1 ? s : null; } catch (e) { return null; } };
 function gearFor(pid, side, pl) {
  const G = G0(), g = G && G.g17; if (!g) return null;
  try { const m = g.__m659; if (m && m.ids.indexOf(pid) >= 0 && (side === 0 || side === 1)) return m.S[side][pid] || null; } catch (e) {}
  try { if (pl && V17.gearOfP) return V17.gearOfP(pl); } catch (e) {}
  try { return g.gear[pid] || null; } catch (e) { return null; }
 }
 const stickOfPid = (pid, side) => { const gr = gearFor(pid, side, PPf(pid)); return (gr && gr.stick) || 'stick_reg'; };
 const stickOfP = p => p && p.pl ? (() => { const gr = gearFor(p.pl.id, sideOfP(p), p.pl); return (gr && gr.stick) || 'stick_reg'; })() : 'stick_reg';

 /* ---------- in-game rating deltas (per side, per player) ---------- */
 // play weight of the stick's rating share: the card shows the full +N, the game's strip / check formulas (pOut .1 x pr) get
 // this much of it so HOLD / CHECK STRENGTH move strips by ~8% at 50 (Charlie: 5-8%). POWER / ACCURACY / FACEOFF play in full.
 const GF = { stk: .2, def: .6 };
 let K = null, D = [{}, {}];
 const curBoost = () => { try { return typeof BOOST !== 'undefined' ? BOOST : null; } catch (e) { return null; } };
 function itemEff(gr) { const o = {}; for (const sl in gr || {}) { const it = BYi(gr[sl]); if (!it || !it.eff) continue; for (const s of ['spd', 'def', 'stk']) if (it.eff[s]) o[s] = (o[s] || 0) + it.eff[s]; } return o; }
 function calc(G) {
  const g = G.g17; D = [{}, {}]; LOG.calc++;
  if (!fxGame(G)) return;
  const BO = curBoost() || {}, ids = g.used || [];
  for (let i = 0; i < 2; i++) for (const pid of ids[i] || []) {
   const pl = PPf(pid); if (!pl || !pl.r) continue;
   const gr = gearFor(pid, i, pl) || {}, E = itemEff(gr), S = conv(gr.stick || 'stick_reg', pl.pos), o = {};
   for (const k of new Set(Object.keys(E).concat(Object.keys(S)))) {
    if (pl.r[k] == null) continue;                 // fcl/frk/fpl are NS638 stats: handled in val()
    const e = E[k] || 0, b = BO[pid] && BO[pid][k] || 0, v = (pl.r[k] | 0) + b - e;
    const u = isUlt(pid), tr = dr(v, e, u) - e, st = dr(v, e + (S[k] || 0), u) - e - tr;   // trim of today's items + the stick's share
    const d = tr + st * (GF[k] != null ? GF[k] : 1);            // stick STICK / DEFENSE damped in play (strip / check swing <= ~8%)
    if (Math.abs(d) > 1e-9) o[k] = d;
   }
   for (const k of ['fcl', 'frk', 'fpl']) if (S[k]) o['m_' + k] = S[k];
   if (Object.keys(o).length) D[i][pid] = o;
  }
 }
 function ensure() {
  const G = G0(), g = G && G.g17; if (!g) { K = null; D = [{}, {}]; return D; }
  const key = (g.breaks ? g.breaks.length : 0) + '|' + (g.__m659 ? 1 : 0) + '|' + (g.fx ? 1 : 0);
  const bo = curBoost();
  if (!K || K.g !== g || K.k !== key || K.b !== bo) { K = { g: g, k: key, b: bo }; try { calc(G); } catch (e) { fail('calc', e); D = [{}, {}]; } }
  return D;
 }
 function deltaFor(pid, k, side) {
  const d = ensure(), a = d[0][pid], b = d[1][pid];
  if (!a && !b) return 0;
  if (side === 0 || side === 1) { const o = d[side][pid]; return o && o[k] || 0; }
  if (!b) return a[k] || 0; if (!a) return b[k] || 0;
  let s = null; try { s = Wn.MIRROR659 && MIRROR659.ctx ? MIRROR659.ctx() : null; } catch (e) {}
  if (s === 0 || s === 1) return d[s][pid][k] || 0;
  return ((a[k] || 0) + (b[k] || 0)) / 2;
 }
 const clamp2 = v => Math.max(-2, Math.min(2, v));
 // ULTIMATE only: rf stops at 2 (about a 99). Past 99 a little more counts: + .3 x (1 - e^(-x/10)), x = rating past 99
 // (104 -> +.12, 109 -> +.19, 120 -> +.26). Every other card: 0 (identical to today).
 function ultX(pl, k, d) {
  if (!pl || !pl.r || !isUlt(pl.id) || pl.r[k] == null) return 0;
  const BO = curBoost(), b = BO && BO[pl.id] && BO[pl.id][k] || 0, R = (+pl.r[k] || 0) + b + (d || 0);
  return R > 99 ? ULTX.max * (1 - Math.exp(-(R - 99) / ULTX.k)) : 0;
 }
 function hookRatings() {
  const RF0 = Wn.rf;
  if (typeof RF0 === 'function' && !RF0.__s667) {
   const RF = function (pl, k) {
    const r = RF0.apply(this, arguments);
    if (k === 'stk' || k === 'acc' || !pl || !pl.id || off()) return r;
    try { const d = deltaFor(pl.id, k, null); const r2 = d ? clamp2(r + d / 12) : r; return r2 + ultX(pl, k, d); } catch (e) { return r; }
   };
   RF.__s667 = 1; Wn.rf = RF;
  }
  const H0 = Wn.V17H;
  if (typeof H0 === 'function' && !H0.__s667) {
   const H = function (p, k) {
    const r = H0.apply(this, arguments);
    if (off() || !p || !p.pl || (k !== 'stk' && k !== 'acc')) return r;
    try { const d = deltaFor(p.pl.id, k, sideOfP(p)); return (d ? r + d / 12 : r) + ultX(p.pl, k, d); } catch (e) { return r; }
   };
   H.__s667 = 1; Wn.V17H = H;
  }
 }

 /* ---------- stick-only effects ---------- */
 const fOf = (id, k) => S6().f(S6().stats(id)[k]);
 const K7 = { brk: .08, drop: .07, catch: .05, foa: .06 };
 const ULTX = { k: 10, max: .3 };   // Ultimate past 99: + max .3 (pr units) with heavy diminishing returns
 function hookV17() {
  const C0 = V17.checkLanded;
  if (typeof C0 === 'function' && !C0.__s667) {
   const C = function (c) {
    const G = G0();
    if (off() || !fxGame(G) || !c || !c.pl || !c.pl.r) return C0.apply(this, arguments);
    let tgt = null, b0 = null, r = null, s0 = null;
    try {
     const id = stickOfP(c), it = BYi(id) || BYi('stick_reg');
     tgt = it && it.fo ? BYi('stick_reg') : it;               // items17: a FO stick breaks with the regular stick's odds
     if (tgt && tgt.brk > 0) { b0 = tgt.brk; tgt.brk = b0 * (1 - K7.brk * fOf(id, 'dur')); }
     const fh = fOf(id, 'hld');
     if (fh > 0) { r = c.pl.r; s0 = r.stk; const s = s0 != null ? s0 : 70; r.stk = s + K7.drop * fh * (100 - s); }   // drop x (1 - 7%)
    } catch (e) { fail('chk', e); }
    try { return C0.apply(this, arguments); }
    finally { if (b0 != null) tgt.brk = b0; if (r) r.stk = s0; }
   };
   for (const q of Object.keys(C0)) try { C[q] = C0[q]; } catch (e) {}
   C.__s667 = 1; V17.checkLanded = C;
  }
  const A0 = V17.catchAdj;
  if (typeof A0 === 'function' && !A0.__s667) {
   const A = function (p, o) {
    const r = A0.apply(this, arguments);
    try { if (!off() && fxGame(G0()) && r && typeof r.p === 'number' && p && p.pl) { const fh = fOf(stickOfP(p), 'hld'); if (fh > 0) { r.p = Math.min(.99, Math.max(r.p, r.p * (1 + K7.catch * fh))); LOG.cat++; } } } catch (e) { fail('cat', e); }
    return r;
   };
   for (const q of Object.keys(A0)) try { A[q] = A0[q]; } catch (e) {}
   A.__s667 = 1; V17.catchAdj = A;
  }
 }
 /* FOA tap battle (v636foa, 1.7): the move each FOGO locked in fills faster with his stick's stat for that move */
 const MV = { clamp: 'clp', rake: 'rak', plunge: 'plg' };
 function patchB(B) {
  if (!B || typeof B !== 'object' || B.__s667) return;
  try {
   Object.defineProperty(B, '__s667', { value: 1 });
   for (const who of ['U', 'C']) {
    let base = B['s' + who];
    Object.defineProperty(B, 's' + who, {
     configurable: true, enumerable: true,
     get() {
      try {
       if (off() || !fxGame(G0()) || typeof base !== 'number') return base;
       const mv = who === 'U' ? (B.lu || B.mu) : (B.lc || B.mc), k = MV[mv]; if (!k) return base;
       const pid = who === 'U' ? B.pU : B.pC, st = S6().stats(stickOfPid(pid, who === 'U' ? 0 : 1));
       return st[k] != null ? base * (1 + K7.foa * S6().f(st[k])) : base;
      } catch (e) { return base; }
     },
     set(v) { base = v; }
    });
   }
   LOG.foa++;
  } catch (e) { fail('foa', e); }
 }
 function watchFo(F) {
  if (!F || typeof F !== 'object' || F.__s667w) return;
  try {
   let b = F.b636; if (b) patchB(b);
   Object.defineProperty(F, '__s667w', { value: 1 });
   Object.defineProperty(F, 'b636', { configurable: true, enumerable: true, get() { return b; }, set(v) { b = v; patchB(v); } });
  } catch (e) { fail('wfo', e); }
 }
 function hookFo() {
  const S0 = Wn.startFaceoff;
  if (typeof S0 === 'function' && !S0.__s667) {
   const S = function () { const r = S0.apply(this, arguments); try { const G = G0(); if (G && G.fo) watchFo(G.fo); } catch (e) {} return r; };
   S.__s667 = 1; Wn.startFaceoff = S;
  }
 }
 /* 1.7: CLAMP / RAKE / PLUNGE player stats (NS638) get the stick's boost, offline only like v638's own growth */
 function hookNS() {
  const N = Wn.NS638; if (!N || typeof N.val !== 'function' || N.val.__s667) return;
  const V0 = N.val;
  N.val = function (pid, k, online) {
   const r = V0.apply(this, arguments);
   try { if (off() || online || (k !== 'fcl' && k !== 'frk' && k !== 'fpl')) return r; const d = deltaFor(pid, 'm_' + k, null); if (!d) return r; return (r | 0) + dr(r | 0, d, isUlt(pid)); } catch (e) { return r; }
  };
  N.val.__s667 = 1;
 }

 /* ---------- the card (v638stats layers: PINK = items) ---------- */
 function layer(pid, p, out, src) {
  if (off() || !p || !out) return;
  if (!fxSetting()) {                                  // ITEM EFFECTS OFF: no item boost on the card
   for (const k in out) if (out[k]) out[k].item = 0;
   if (Array.isArray(src)) for (let i = src.length - 1; i >= 0; i--) if (src[i] && src[i].c === 'item') src.splice(i, 1);
   return;
  }
  let gr = null;
  try { gr = V17.heroGear ? V17.heroGear(pid) : null; if (!gr && V17.eqOf) gr = V17.eqOf(pid) || null; } catch (e) {}
  const st = gr && gr.stick;
  if (st) { const S = conv(st, p.pos); for (const k in S) if (out[k]) out[k].item += S[k]; }
  for (const k in out) { const o = out[k]; if (!o || !(o.item > 0)) continue; const v = (o.base || 0) + (o.grow || 0) + (o.crew || 0) + (o.award || 0); o.item = dr(v, o.item, isUlt(pid)); }
 }

 function hookAll() { if (!Wn.V17) return; try { hookRatings(); hookV17(); hookFo(); hookNS(); } catch (e) { fail('hook', e); } }
 hookAll();
 let n = 0; const iv = setInterval(() => { hookAll(); try { const G = G0(); if (G && G.fo) watchFo(G.fo); } catch (e) {} if (++n > 40) clearInterval(iv); }, 300);
 Wn.STICKFX667 = { LOG: LOG, GF: GF, ultX: ultX, cap: cap, isUlt: isUlt, reset: () => { K = null; }, K: K7, conv: conv, dr: dr, layer: layer, deltaFor: deltaFor, ensure: ensure, stickOfP: stickOfP, stickOfPid: stickOfPid, sideOfP: sideOfP, patchB: patchB };
})();
