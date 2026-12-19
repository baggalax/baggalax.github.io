/* v659mirror.js - BAGGA LAX 1.6.2 / 1.7 HOTFIX (Friday): IN A MIRROR MATCH EACH SIDE DRAWS ITS OWN ITEMS.
 * Bug (Charlie, live 1.6.2, repeat): his FOGO had the CYCLONE equipped, but in game he carried the RED GLOW stick. Also seen:
 *  the CPU's players drawn with HIS items.
 * Cause: the in-game gear map game.g17.gear (built in items17 gameStart) is keyed by player id only. When both lineups hold
 *  the same player id - a card team against the base team its cards came from, the same team on both sides online, box
 *  mirrors - the two loadouts are merged into one map: side 1 (opponent) overwrites side 0 (you), and where the opponent
 *  has no entry, YOUR entry is drawn on the opponent's copy of that player. game.g17.side / game.g17.cel collide the same way.
 *  Proven in the harness: card team SZ0P11 (LEG + TKT cards) vs TKT, opponent TKT-13/15/17/18 drew the user's sticks.
 * Fix (kill: window.__rl_no659mirror, read live): only when a game really has shared ids, each shared id in game.g17.gear,
 *  .cel and .side becomes an accessor that answers for the side being drawn or played: side 0 = you (G.user, G.uk, lob17[0]),
 *  side 1 = the opponent. The side comes from the kit being drawn (G.uk / G.ok), the player object (far U/C, team O/G2 vs
 *  D/G), or window.__v17p. With no side known it answers exactly as before (legacy merged value). Non-mirror games: untouched.
 *  The id-keyed cleanups that run after gameStart (box bans, default sticks) are applied to the other side's entry for the
 *  same items. Works with v659stick.js (its re-resolve calls V17.handStickCols(p), which this file pins to p's side).
 * No ids, storage keys or net messages change. Telemetry: MIRROR659 { games, ids, hits, err }.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.MIRROR659) return;
 const L = Wn.MIRROR659 = { games: 0, ids: 0, hits: 0, err: [] };
 const off = () => !!(Wn.__rl_no659mirror || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 8) L.err.push(w + ': ' + String(e && e.message || e)); };
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 let CTX = null;                         // explicit side (0/1) while a wrapped draw / play call runs
 const sideOfKit = k => { const G = G0(); if (!k || !G || G.uk === G.ok) return null; return k === G.uk ? 0 : k === G.ok ? 1 : null; };
 function sideOfP(p) {
  const G = G0();
  if (!p || !G) return null;
  if (p.__s659 === 0 || p.__s659 === 1) return p.__s659;
  const k = sideOfKit(p._kit); if (k != null) return k;
  if (p.far || p.role) { if (G.farU && G.farU.includes(p)) return 0; if (G.farC && G.farC.includes(p)) return 1; }
  const t = p.team;
  if (t === 'O' || t === 'G2' || t === 'U') return 0;
  if (t === 'D' || t === 'G' || t === 'C') return 1;
  return null;
 }
 function ctx() {
  if (CTX === 0 || CTX === 1) return CTX;
  const p = Wn.__v17p; return p ? sideOfP(p) : null;
 }
 const withSide = (s, fn, self, args) => {
  if (s !== 0 && s !== 1) return fn.apply(self, args);
  const o = CTX; CTX = s;
  try { return fn.apply(self, args); } finally { CTX = o; }
 };
 // ---- per-side split of game.g17 ----
 function applyDelta(e, before, after) {
  if (before === after) return e;
  const o = Object.assign({}, e || {}), b = before || {}, a = after || {};
  for (const k of new Set(Object.keys(b).concat(Object.keys(a)))) {
   if (b[k] === a[k]) continue;
   if (a[k] === undefined) { if (o[k] === b[k]) delete o[k]; }
   else if (o[k] === undefined || o[k] === b[k]) o[k] = a[k];
  }
  return Object.keys(o).length || e ? o : undefined;
 }
 function split(G, snap) {
  const g = G && G.g17;
  if (!g || g.__m659 || !g.gear || !Array.isArray(g.used) || !g.used[0] || !g.used[1]) return;
  const s1 = new Set(g.used[1]), ids = g.used[0].filter(id => s1.has(id));
  if (!ids.length) return;
  const Ls = g.L || [], r0 = Ls[0] && Ls[0].gear || {}, r1 = Ls[1] && Ls[1].gear || {};
  const c0 = Ls[0] && Ls[0].cel || {}, c1 = Ls[1] && Ls[1].cel || {};
  const S = [ {}, {} ], C = [ {}, {} ];
  for (const id of ids) {
   const before = snap && Object.prototype.hasOwnProperty.call(snap, id) ? snap[id] : g.gear[id], after = g.gear[id];
   if (r1[id]) { S[1][id] = after; S[0][id] = applyDelta(r0[id], before, after); }
   else { S[0][id] = after; S[1][id] = applyDelta(undefined, before, after); }
   C[0][id] = c0[id]; C[1][id] = c1[id];
   const legacy = { gear: after, cel: g.cel ? g.cel[id] : undefined, side: g.side ? g.side[id] : undefined };
   const acc = (obj, store, key) => {
    if (!obj) return;
    Object.defineProperty(obj, id, {
     configurable: true, enumerable: true,
     get() { const s = off() ? null : ctx(); if (s === 0 || s === 1) { L.hits++; return key === 'side' ? s : store[s][id]; } return legacy[key]; },
     set(v) { const s = off() ? null : ctx(); if ((s === 0 || s === 1) && key !== 'side') store[s][id] = v; else { legacy[key] = v; if (key !== 'side') { const t = r1[id] ? 1 : 0; store[t][id] = v; } } }
    });
   };
   acc(g.gear, S, 'gear'); acc(g.cel, C, 'cel'); acc(g.side, null, 'side');
  }
  g.__m659 = { ids: ids, S: S };
  L.games++; L.ids += ids.length;
 }
 // ---- hooks: build ----
 let inNG = 0, snap = null;
 function hookBuild() {
  if (!Wn.V17 || typeof V17.gameStart !== 'function' || V17.gameStart.__m659) return !!(Wn.V17 && V17.gameStart && V17.gameStart.__m659);
  const GS0 = V17.gameStart;
  const GS = function (G) {
   const r = GS0.apply(this, arguments);
   try {
    if (!off() && G && G.g17 && G.g17.gear) {
     if (inNG) snap = Object.assign({}, G.g17.gear);
     else split(G, null);
    }
   } catch (e) { fail('gs', e); }
   return r;
  };
  GS.__m659 = 1; V17.gameStart = GS;
  return true;
 }
 if (typeof Wn.newGame === 'function' && !Wn.newGame.__m659) {
  const NG0 = Wn.newGame;
  const NG = function () {
   inNG++; snap = null;
   let r;
   try { r = NG0.apply(this, arguments); } finally { inNG--; }
   try { if (!inNG && !off()) split(G0(), snap); } catch (e) { fail('ng', e); }
   snap = null;
   return r;
  };
  NG.__m659 = 1; Wn.newGame = NG;
 }
 // ---- hooks: side context for draws and per-player calls ----
 function wrapGlobal(name, sideFn) {
  const f0 = Wn[name];
  if (typeof f0 !== 'function' || f0.__m659) return;
  const f = function () { return withSide(CTX != null ? null : sideFn.apply(this, arguments), f0, this, arguments); };
  f.__m659 = 1; Wn[name] = f;
 }
 const mirrorOn = () => { const G = G0(); return !off() && G && G.g17 && G.g17.__m659; };
 wrapGlobal('drawPlayer', (p, kit) => mirrorOn() ? (sideOfKit(kit) != null ? sideOfKit(kit) : sideOfP(p)) : null);
 wrapGlobal('drawFar', f => mirrorOn() ? sideOfP(f) : null);
 wrapGlobal('drawStick', p => mirrorOn() ? sideOfP(p) : null);
 wrapGlobal('drawDodger12', p => mirrorOn() ? sideOfP(p) : null);
 wrapGlobal('vsHeroCol', i => mirrorOn() && (i === 0 || i === 1) ? i : null);
 wrapGlobal('vsHat603', (tid, src, i) => mirrorOn() && (i === 0 || i === 1) ? i : null);
 function hookRL() {
  if (typeof RL12 === 'undefined' || !RL12 || typeof RL12.draw !== 'function' || RL12.draw.__m659) return;
  const D0 = RL12.draw;
  const D = function (gg, name, x, y, kit) { return withSide(CTX != null || !mirrorOn() ? null : sideOfKit(kit), D0, this, arguments); };
  D.__m659 = 1; RL12.draw = D;
 }
 function hookV17() {
  if (!Wn.V17) return;
  const pfn = [ 'handStickCols', 'catchStk', 'catchAdj', 'injMul', 'concBlock', 'checkLanded', 'dodgeMul' ];
  for (const n of pfn) {
   const f0 = V17[n];
   if (typeof f0 !== 'function' || f0.__m659) continue;
   const f = function (p) { return withSide(CTX != null || !mirrorOn() || !p || !p.pl ? null : sideOfP(p), f0, this, arguments); };
   f.__m659 = 1; V17[n] = f;
  }
  const g0 = V17.gearOfP;
  if (typeof g0 === 'function' && !g0.__m659) {
   const f = function (pl, kit) { return withSide(CTX != null || !mirrorOn() ? null : sideOfKit(kit), g0, this, arguments); };
   f.__m659 = 1; V17.gearOfP = f;
  }
 }
 function hookAll() { try { hookBuild(); hookRL(); hookV17(); } catch (e) { fail('hook', e); } }
 hookAll();
 let n = 0; const iv = setInterval(() => { hookAll(); if (++n > 20) clearInterval(iv); }, 300);
 L.sideOfP = sideOfP; L.ctx = () => CTX; L.split = split;
})();
