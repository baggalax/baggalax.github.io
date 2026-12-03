/* v614boxhelm.js - BAGGA LAX 1.6 B12 (Friday): BOX PLAYERS ALWAYS WEAR THE BOX HELMET. Kill: window.__rl_no612bxh.
 * Bug (Charlie): "Box players have field helmets during anthem and other scenes".
 * Cause: v601boxspr maps a field frame to its box twin only when one exists (bx_idle, bx_run*, bx_d8*, bx_shoot*, bx_hit*,
 *   bx_lobby*, bench). Every other frame stays the FIELD frame = field helmet: all long-pole frames (D / LSM: "poles keep
 *   their long-pole art", which also kept the field head), the faceoff crouch (fo39_*), checks, dives, ground balls,
 *   celebrations, walk-ins / anthem lines and the pole lobby / versus hero.
 * Fix (same full-head swap as v612portal, mode 'b'): in a box context (BOXSPR601.ctx(): a box game or the box lobby), any
 *   skater frame that is still a field frame gets a twin '<frame>~bh612' whose head is REPLACED by the approved box head
 *   (side / front / back templates bx_idle, bx_d8S_idle_R, bx_d8N_idle_R; found by the helmet dome, stick pixels ignored,
 *   lying frames turned upright for the swap; a pixel check refuses any swap that does not land a whole box helmet).
 *   The body, the long pole, the faceoff crouch and every item variant stay as they were; helmet items (santa hat, elf hat,
 *   antlers, ears, helmet colours) still apply because the box head uses the same helmet letters.
 *   Hooks (outermost, names only): frame12 (in game), lobbyFrame / vsFrame (lobby hero, versus, GET READY), draw12ns and
 *   RL12.draw (bench, walk-ins, anthem, celebrations, scenes). Goalies, refs, coaches and props are never touched.
 *   A field card sent to box through the TRANSFER PORTAL (v612portal) keeps his field helmet (portal rule).
 * No ids, keys or net messages. Field games are unchanged.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BXHELM612 || typeof RL12 === 'undefined' || !RL12.FR) return;
 const off = () => !!(Wn.__rl_no612bxh || Wn.__rl_v124gb || Wn.__rl_no601spr);
 const LOG = Wn.BXHELM612 = { err: 0, lastErr: null, made: 0, miss: {}, swaps: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const ctx = () => { try { return !off() && !!(Wn.BOXSPR601 && BOXSPR601.ctx && BOXSPR601.ctx()); } catch (e) { return false; } };
 const STK = /[MmnXY]/, DOME = /[oHhw]/, HEADL = /[oHhwSsZcE]/;
 const F = () => RL12.FR;
 const rowsOf = n => { const f = F()[n]; return f && Array.isArray(f[3]) ? f[3].map(r => Array.isArray(r) ? r.join('') : String(r)) : null; };
 function headCells(rows) {
  let s = rows.findIndex(r => /[Jj]/.test(r)); if (s < 0) s = rows.length;
  const m = new Map();
  for (let y = 0; y < s; y++) for (let x = 0; x < rows[y].length; x++) { const c = rows[y][x]; if (c !== '.' && !STK.test(c)) m.set(x + ',' + y, c); }
  return m;
 }
 function topLeft(m) { let y0 = 1e9, x0 = 1e9; for (const k of m.keys()) { const y = +k.split(',')[1]; if (y < y0) y0 = y; } for (const k of m.keys()) { const [x, y] = k.split(',').map(Number); if (y === y0 && x < x0) x0 = x; } return [x0, y0]; }
 function tpl(a, b) {
  const A = rowsOf(a), B = rowsOf(b); if (!A || !B) return null;
  const MA = headCells(A), MB = headCells(B), [ax, ay] = topLeft(MA), [bx, by] = topLeft(MB);
  const nm = (m, x0, y0) => { const o = []; for (const [k, c] of m) { const [x, y] = k.split(',').map(Number); o.push([x - x0, y - y0, c]); } return o; };
  const NA = nm(MA, ax, ay), NB = nm(MB, bx, by);
  let faceY = 1e9, chinA = 1e9, chinB = 1e9;
  for (const [, y, c] of NA) { if (/[SZcs]/.test(c)) faceY = Math.min(faceY, y); if (c === 'C') chinA = Math.min(chinA, y); }
  for (const [, y, c] of NB) if (c === 'C') chinB = Math.min(chinB, y);
  const chin = Math.min(chinA, chinB);
  const from = NA.filter(q => q[1] < chin), to = NB.filter(q => q[1] < chin);
  const dome = from.filter(([, y, c]) => y < faceY && DOME.test(c));
  const helm = to.filter(([, y, c]) => /[Hhw]/.test(c));
  const xs = from.concat(to).map(q => q[0]);
  return dome.length ? { dome, from, to, helm, chin, x0: Math.min(...xs), x1: Math.max(...xs) } : null;
 }
 function findDome(rows, pat, tol) {
  const H = rows.length, W = rows[0].length; let best = null, bm = 1e9;
  for (let y = -1; y < H; y++) for (let x = -4; x < W + 4; x++) {
   let mis = 0;
   for (const [dx, dy, c] of pat) { const r = rows[y + dy], v = r ? r[x + dx] : undefined; if (v === c) continue; if (v && STK.test(v)) continue; if (++mis > tol) break; }
   if (mis < bm) { bm = mis; best = [x, y]; }
  }
  return bm <= tol ? best : null;
 }
 function swapHead(rows, T, flip, tol) {
  const f = v => flip ? -v : v, p = findDome(rows, T.dome.map(([x, y, c]) => [f(x), y, c]), tol); if (!p) return null;
  const [x0, y0] = p, W = rows[0].length;
  let padL = 0, padR = 0;
  for (const [x] of T.to) { const X = f(x) + x0; if (X < 0) padL = Math.max(padL, -X); if (X >= W) padR = Math.max(padR, X - W + 1); }
  const R = rows.map(r => ('.'.repeat(padL) + r + '.'.repeat(padR)).split('')), ox = x0 + padL;
  const xa = Math.min(f(T.x0), f(T.x1)) + ox - 2, xb = Math.max(f(T.x0), f(T.x1)) + ox + 2;
  for (let y = Math.max(0, y0); y < Math.min(R.length, y0 + T.chin); y++) for (let x = Math.max(0, xa); x <= Math.min(R[0].length - 1, xb); x++) if (HEADL.test(R[y][x])) R[y][x] = '.';
  for (const [x, y, c] of T.to) { const X = f(x) + ox, Y = y + y0; if (Y < 0 || Y >= R.length) continue; if (R[Y][X] === '.') R[Y][X] = c; }
  for (const [x, y, c] of T.helm) { const X = f(x) + ox, Y = y + y0; const v = R[Y] && R[Y][X]; if (v !== c && !(v && STK.test(v)) && !(v && /[GgK]/.test(v))) return null; }
  return { rows: R.map(r => r.join('')), padL };
 }
 const rot = (rows, k) => { let R = rows.map(r => r.split('')); for (let i = 0; i < k; i++) { const h = R.length, w = R[0].length, N = []; for (let x = 0; x < w; x++) { const row = []; for (let y = h - 1; y >= 0; y--) row.push(R[y][x]); N.push(row); } R = N; } return R.map(r => r.join('')); };
 let TPL = null;
 const tpls = () => TPL || (TPL = [tpl('idle', 'bx_idle'), tpl('d8S_idle_R', 'bx_d8S_idle_R'), tpl('d8N_idle_R', 'bx_d8N_idle_R')].filter(Boolean));
 function swapAny(rows) {
  for (const tol of [3, 6, 9]) for (const k of [0, 1, 3, 2]) {
   const R = k ? rot(rows, k) : rows;
   for (const T of tpls()) for (const fl of [false, true]) { const r = swapHead(R, T, fl, tol); if (r) return { rows: k ? rot(r.rows, 4 - k) : r.rows, padL: k ? 0 : r.padL }; }
  }
  return null;
 }
 const SKIP = /^bx|goalie|^g_|^ref|^coach|^prop|^f14|^__|~bh612|~pt612/;
 const HY = new Map();
 function boxHead(n) {
  if (typeof n !== 'string' || SKIP.test(n)) return n;
  if (HY.has(n)) return HY.get(n) || n;
  let out = null;
  try {
   const Fm = F(), f = Fm[n], rows = rowsOf(n), base = n.split('~')[0];
   if (f && rows && rows.length && base !== n && Fm[base]) {
    // an item variant (ears, hats, antlers, mittens ... drawn into the frame): swap the head of the PLAIN frame, then put
    // back every pixel the variant added or changed, so worn items stay on top of the box head
    const bh = boxHead(base);
    if (bh !== base) {
     const fb = Fm[base], fs = Fm[bh], Bo = rowsOf(base), Sw = rowsOf(bh), padL = fs[0] - fb[0];
     const pl = Math.max(0, padL - (f[0] - fb[0])), dx = f[0] - fb[0] + pl, dy = f[1] - fb[1];
     const R = rows.map(r => ('.'.repeat(pl) + r).split(''));
     for (let ys = 0; ys < Sw.length; ys++) for (let xs = 0; xs < Sw[ys].length; xs++) {
      const xb = xs - padL, yb = ys, X = xb + dx, Y = yb + dy;
      if (Y < 0 || Y >= R.length || X < 0 || X >= R[0].length) continue;
      const vb = Bo[yb] && xb >= 0 ? Bo[yb][xb] : '.';
      if (R[Y][X] === (vb === undefined ? '.' : vb)) R[Y][X] = Sw[ys][xs];   // untouched by the variant -> box head pixel
     }
     out = n + '~bh612'; Fm[out] = [f[0] + pl, f[1], f[2], R.map(r => r.join(''))]; LOG.made++;
    }
   } else if (f && rows && rows.length) {
    const r = swapAny(rows);
    if (r) { out = n + '~bh612'; Fm[out] = [f[0] + r.padL, f[1], f[2], r.rows]; LOG.made++; }
   }
   if (!out && /^fall0/.test(n) && Fm[n.replace(/^fall0/, 'hitreact')]) { const h2 = boxHead(n.replace(/^fall0/, 'hitreact')); if (h2 !== n.replace(/^fall0/, 'hitreact')) out = h2; }   // fall0's helmet is drawn tilted (no clean swap): its stumble frame, as v612portal does
   if (!out) LOG.miss[n] = (LOG.miss[n] || 0) + 1;
  } catch (e) { fail('hy ' + n, e); }
  HY.set(n, out); return out || n;
 }
 // a field card in box through the transfer portal keeps his field helmet
 const keepsField = id => { try { return !!(id && Wn.PT612 && PT612.isPt && PT612.isPt(id) && !PT612.baseBox(id)); } catch (e) { return false; } };
 // frames v601boxspr already maps to approved box art (bx_*: bench, lobby, run, idle ...) are left to it
 const mapsToBox = n => { try { const b = BOXSPR601.boxName(String(n).split('~')[0], false); return typeof b === 'string' && /^bx/.test(b) && b !== n; } catch (e) { return false; } };
 const swapped = (n, id) => { if (!ctx() || keepsField(id) || typeof n !== 'string' || SKIP.test(n) || mapsToBox(n)) return n; const h = boxHead(n); if (h !== n) LOG.swaps++; return h; };
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) {
   const n = F0.apply(this, arguments);
   try { if (!(typeof isKeeper === 'function' && isKeeper(p))) return swapped(n, p && p.pl && p.pl.id); } catch (e) { fail('f12', e); }
   return n;
  };
 } catch (e) { fail('wrapF', e); }
 for (const fn of ['lobbyFrame', 'vsFrame']) {
  try {
   const L0 = Wn[fn];
   if (typeof L0 === 'function') Wn[fn] = function () { const n = L0.apply(this, arguments); try { return swapped(n, Wn.__v17hp); } catch (e) { fail(fn, e); return n; } };
  } catch (e) { fail('wrap ' + fn, e); }
 }
 try {
  const N0 = Wn.draw12ns;
  if (typeof N0 === 'function') Wn.draw12ns = function (name) {
   try { const h = swapped(name, null); if (h !== name) { const a = Array.prototype.slice.call(arguments); a[0] = h; return N0.apply(this, a); } } catch (e) { fail('ns', e); }
   return N0.apply(this, arguments);
  };
 } catch (e) { fail('wrapNS', e); }
 try {
  const D0 = RL12.draw;
  RL12.draw = function (gg, name) {
   try { const h = swapped(name, null); if (h !== name) { const a = Array.prototype.slice.call(arguments); a[1] = h; return D0.apply(this, a); } } catch (e) { fail('draw', e); }
   return D0.apply(this, arguments);
  };
 } catch (e) { fail('wrapDraw', e); }
 LOG.boxHead = boxHead;

 /* ---------- B) BOX = SHORT STICKS ONLY (__rl_no612bxpole) ----------
  * Charlie: "There's no D poles in box anyway." Cause: the sprite picks long-pole art from the player's FIELD position
  *   (game.js isPole(p) = pos D / LSM; far players: role 'D'; versus / lobby: lobbyStick(pos) 'pole'), and box rosters / cards
  *   keep D and LSM positions. Nothing in the item list is a pole-only stick (stick length comes from the position only).
  * Fix (draw only): while a box player is DRAWN (in game, dodges, far view, versus / GET READY, lobby / card heroes) his
  *   position reads as a short-stick skater, so every frame is the short-stick box frame (box helmet, short stick, his own
  *   stick item). Positions, roles, ratings, AI, checks and the pole defense bonus in the game rules are NOT changed
  *   (they run outside drawing and still see D / LSM). Same for user and CPU, offline and online. */
 const poleOff = () => off() || !!Wn.__rl_no612bxpole;
 const PX = new WeakMap();
 const shortPl = pl => { let q = PX.get(pl); if (!q) { q = Object.create(pl, { pos: { value: 'M', enumerable: true, configurable: true } }); PX.set(pl, q); } return q; };
 const isPolePos = pos => pos === 'D' || pos === 'LSM';
 function asShort(p, fn, self, args) {
  if (poleOff() || !ctx() || !p || !p.pl || (!isPolePos(p.pl.pos) && p.role !== 'D')) return fn.apply(self, args);
  if (typeof isKeeper === 'function' && isKeeper(p)) return fn.apply(self, args);
  const pl0 = p.pl, r0 = p.role, swapR = p.role === 'D';
  if (isPolePos(pl0.pos)) p.pl = shortPl(pl0);
  if (swapR) p.role = 'M';
  LOG.short = (LOG.short || 0) + 1;
  try { return fn.apply(self, args); } finally { p.pl = pl0; if (swapR) p.role = r0; }
 }
 for (const fn of ['drawPlayer12', 'drawDodger12s', 'drawDodger', 'drawFar']) {
  try {
   const D1 = Wn[fn];
   if (typeof D1 === 'function') Wn[fn] = function (p) { return asShort(p, D1, this, arguments); };
  } catch (e) { fail('wrap ' + fn, e); }
 }
 // versus / GET READY / lobby + card heroes pick the frame from the position
 for (const fn of ['vsFrame', 'lobbyFrame']) {
  try {
   const L1 = Wn[fn];
   if (typeof L1 === 'function') Wn[fn] = function (pos) {
    if (!poleOff() && ctx() && isPolePos(pos)) { const a = Array.prototype.slice.call(arguments); a[0] = 'M'; return L1.apply(this, a); }
    return L1.apply(this, arguments);
   };
  } catch (e) { fail('wrapPos ' + fn, e); }
 }
})();
