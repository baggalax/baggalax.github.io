/* v612portal.js - BAGGA LAX 1.6 B12 (Friday): TRANSFER PORTAL (Charlie's B12 list, line 49). New feature, no bug.
 * Ask: a permanent shop item TRANSFER PORTAL (swirling purple portal). On any player card close-up, under TAP TO EQUIP
 *   ITEMS: USE TRANSFER PORTAL (only when you own one) -> ARE YOU SURE? -> one portal is used and the card changes league:
 *   field -> box or box -> field. Going back costs another portal. The card keeps its design + shape, with a purple outline.
 *   - Box player in FIELD: field sprite but keeps his BOX helmet; cleats are fine; not slow (speed floor = the field average
 *     for his position); better stick handling + crease finishing (STK +6, FIN +6) so he plays like a box player.
 *   - Field player in BOX: box sprite but keeps his FIELD helmet; can wear all box gear (shoes etc.).
 *   - Card teams + quick-match subs: box players never show for field unless portaled, and field players never show for box
 *     unless portaled (the sub list / card team pool / lineup check follow the card's CURRENT league).
 * How (wraps only, no game.js edits):
 *   - Save: new key rl_pt612 = { n: portals owned, c: { cardId: 1 = portaled } } (rl_ key = rides the cloud save).
 *   - League filter: V22.ownedIds / okSub / subExtra / fixGame / playersHtml / popHtml wrapped OUTSIDE v601boxcard (its own
 *     box filter is run with BOX_CARDS_FIELD_OK for the call and replaced by the same rule using the card's current league).
 *     The CARDS page is unchanged (a portaled card stays in its section, purple outline).
 *   - A card on a card team (field or box) can't go through the portal (take him off the team first) - no team breaks.
 *   - Sprites: frame12 (outermost) swaps only the HELMET rows of a portaled player's frame (template = the approved field
 *     idle / front / back head vs the approved box head; frames get a '~pt612b' / '~pt612f' variant). Goalies keep their art.
 *   - Ratings: applied to the card's ratings only while a FIELD game runs, restored when it ends.
 *   - Online (field only, box has no online mode): nothing new is sent. A box card can only reach an online FIELD lineup /
 *     card team through a portal (both phones strip un-portaled ones before sending), so the other phone treats every box
 *     card in the opponent's field lineup / roster as portaled: kept in the lineup, box helmet, same ratings on both phones.
 *     A phone WITHOUT this file still strips it (B11 rule) = that pairing can differ until both have the update.
 *   - Shop: Yard Sale row + Live-Ops catalog (LIVEOPS.PACK_META 'portal612', panel price wins; no row = shown).
 * Kill switches: window.__rl_no612pt (all of it), __rl_no612ptvice (field cards stay allowed in box subs, as B11),
 *   __rl_no612spr (helmet swap), __rl_no612rat (rating change). No item ids, old keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.PT612) return;
 const off = () => !!(Wn.__rl_no612pt || Wn.__rl_v124gb);
 const offVice = () => off() || !!Wn.__rl_no612ptvice;
 const PORTAL_PRICE = 40;                 // dimes (Live-Ops panel price for 'portal612' wins)
 const SHOP_ID = 'portal612', KEY = 'pt612';
 const FIELD_STK_BONUS = 6, FIELD_FIN_BONUS = 6;
 const PURPLE = '#b45cff';
 const LOG = { err: 0, lastErr: null, buys: 0, uses: [], hy: 0, hyMiss: {}, buff: [], wraps: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 6) try { console.warn('v612portal', w, e); } catch (x) {} };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const PPx = id => { try { return PP(id) || null; } catch (e) { return null; } };
 const say = (s, c) => { try { if (Wn.V17 && V17.toast) V17.toast(s, c || '#d9b3ff'); } catch (e) {} };

 /* ---------------- save ---------------- */
 let RAW = null, S = { n: 0, c: {} };
 function load() {
  let raw = null; try { raw = localStorage.getItem('rl_' + KEY); } catch (e) {}
  if (raw === RAW) return; RAW = raw;
  let o = null; try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
  if (!o || typeof o !== 'object') o = {};
  o.n = Math.max(0, Math.floor(+o.n || 0)); if (!o.c || typeof o.c !== 'object' || Array.isArray(o.c)) o.c = {};
  S = o;
 }
 function save() { try { LS.set(KEY, S); RAW = localStorage.getItem('rl_' + KEY); } catch (e) { fail('save', e); } }
 load(); setInterval(() => { try { load(); } catch (e) {} }, 1500);   // cloud restore / other tab

 /* ---------------- league ---------------- */
 const RXC = /^BX[A-Z]{3}-\d+$/;
 const baseBox = id => { if (!id) return false; if (RXC.test(String(id))) return true; const p = PPx(id); return !!(p && p.box601); };
 const isPt = id => !off() && !!id && S.c[id] === 1;
 const effBox = id => baseBox(id) !== isPt(id);
 let REM = new Set();                                          // the online opponent's portaled ids (their lobby payload)
 const effBoxSide = (id, side) => side === 1 ? baseBox(id) !== REM.has(id) : effBox(id);
 const ownedCard = id => { try { const S2 = V22.st(); if (S2 && S2.cards && S2.cards[id]) return true; } catch (e) {} try { if (!Wn.__rl_no617ptleg && Wn.V20 && V20.ownedLeg && V20.ownedLeg().indexOf(id) >= 0) return true; } catch (e) {} return false; };   // B15 (v617portal, kill __rl_no617ptleg): LEGACY cards (owned legacy players) can use the portal too
 const boxTeamId = tid => { const s = String(tid || ''); if (/^BX[A-Z]{3}$/.test(s)) return true; try { return !!(Wn.BCT612 && BCT612.isMine(s)); } catch (e) { return false; } };
 const boxGame = G => !!(G && (G.box601 || G.meta && G.meta.box601 || boxTeamId(G.user)));
 let CTX = null;                                               // set by the box card team editor ('box')
 function league() {
  if (CTX) return CTX;
  const s = scr();
  if (s === 'bct612') return 'box';                            // the box card team editor (v612boxct.js)
  try { if (s === 'lineup' && typeof PS !== 'undefined' && PS.luTeam) return boxTeamId(PS.luTeam) ? 'box' : 'field'; } catch (e) {}
  try { if (Wn.BOXCARD601 && BOXCARD601.boxCtx()) return 'box'; } catch (e) {}
  const G = G0();
  if (boxGame(G) && !G.over && /^(pregame|faceoff|game|timeout|penalty|playbook|scene|coachPick)$/.test(s)) return 'box';
  return 'field';
 }

 /* ---------------- V22 card pools ---------------- */
 let DISP = 0;
 const withOK = fn => { const o = Wn.BOX_CARDS_FIELD_OK; Wn.BOX_CARDS_FIELD_OK = true; try { return fn(); } finally { Wn.BOX_CARDS_FIELD_OK = o; } };
 function wrapV(name, mk) {
  if (!Wn.V22 || typeof V22[name] !== 'function' || V22[name].__pt612) return;
  const f0 = V22[name], f1 = mk(f0);
  for (const k of Object.keys(f0)) { try { f1[k] = f0[k]; } catch (e) {} }   // keeps v601boxcard's __bc601 = no re-wrap over us
  f1.__pt612 = 1; V22[name] = f1; LOG.wraps++;
 }
 function install() {
  if (!Wn.V22) return;
  wrapV('ownedIds', f0 => function () {
   if (off() || DISP || league() === 'box') return f0.apply(this, arguments);
   try { const r = withOK(() => f0.apply(this, arguments)); if (Array.isArray(r)) return r.filter(id => !effBox(id)); return r; }
   catch (e) { fail('ids', e); return f0.apply(this, arguments); }
  });
  wrapV('okSub', f0 => function (id) {
   if (off()) return f0.apply(this, arguments);
   try {
    const r = withOK(() => f0.apply(this, arguments)); if (!r) return r;
    const L = league();
    if (L === 'field') return !effBox(id);
    if (L === 'box' && !offVice()) return effBox(id);
    return r;
   } catch (e) { fail('ok', e); return f0.apply(this, arguments); }
  });
  wrapV('subExtra', f0 => function () {
   if (off()) return f0.apply(this, arguments);
   try {
    const r = withOK(() => f0.apply(this, arguments)); if (!Array.isArray(r)) return r;
    const L = league();
    if (L === 'field') return r.filter(id => !effBox(id));
    if (L === 'box' && !offVice()) return r.filter(id => effBox(id));
    return r;
   } catch (e) { fail('sub', e); return f0.apply(this, arguments); }
  });
  wrapV('fixGame', f0 => function (G) {
   if (off()) return f0.apply(this, arguments);
   const r = withOK(() => f0.apply(this, arguments));
   try {   // online FIELD game: a box card in the other phone's lineup / card team got there through its portal (a phone
           // without one strips it before sending) = he plays as a portaled box player here too (helmet + ratings, same on both)
    if (G && (G.online || G.meta && G.meta.online) && !boxGame(G)) {
     const ids = new Set((teamRosterIds(G.opp, G.src) || []).concat(G.lu && G.lu[1] ? JSON.stringify(G.lu[1]).match(/BX[A-Z]{3}-\d+/g) || [] : []));
     const add = [...ids].filter(id => baseBox(id) && PPx(id));
     if (add.length) { add.forEach(id => REM.add(id)); if (G === G0()) { buff(add); BUFFG = G; } }
    }
   } catch (e) { fail('rem', e); }
   try {
    if (G && G.lu && Wn.V22 && V22.strip && /^(quick|online|world)$/.test(G.mode || '')) {
     const box = boxGame(G);
     for (let i = 0; i < 2; i++) {
      if (!G.lu[i]) continue;
      const ros = teamRosterIds(i ? G.opp : G.user, G.src) || [];
      const bad = box ? (id => i === 0 && !offVice() && !ros.includes(id) && ownedCard(id) && !effBoxSide(id, i))
                      : (id => !ros.includes(id) && effBoxSide(id, i));
      G.lu[i] = V22.strip(G.lu[i], ros, bad);
     }
    }
   } catch (e) { fail('fix', e); }
   return r;
  });
  wrapV('playersHtml', f0 => function () { DISP++; try { return f0.apply(this, arguments); } finally { DISP--; } });
  wrapV('popHtml', f0 => function () {
   const h = f0.apply(this, arguments);
   try { if (!off() && typeof h === 'string' && h) return popExtra(h, V22.pop); } catch (e) { fail('pop', e); }
   return h;
  });
 }

 /* ---------------- ratings (box player in a FIELD game) ---------------- */
 let AVG = null;
 function fieldAvg(pos) {
  if (!AVG) {
   AVG = {}; const n = {};
   try { for (const k in PLAYERS) { const p = PLAYERS[k]; if (!p || !p.r || p.box601 || p.leg || !p.real || RXC.test(k)) continue; AVG[p.pos] = (AVG[p.pos] || 0) + (+p.r.spd || 0); n[p.pos] = (n[p.pos] || 0) + 1; } } catch (e) {}
   for (const k in AVG) AVG[k] = Math.round(AVG[k] / n[k]);
  }
  return AVG[pos === 'SSDM' ? 'M' : pos] || 0;
 }
 function fieldR(p) {
  const r = Object.assign({}, p.r), keeper = p.pos === 'G';
  if (!keeper) {
   if (r.stk != null) r.stk = Math.min(99, (+r.stk || 0) + FIELD_STK_BONUS);
   if (r.fin != null) r.fin = Math.min(99, (+r.fin || 0) + FIELD_FIN_BONUS);
  }
  const a = fieldAvg(p.pos); if (a && r.spd != null && r.spd < a) r.spd = a;
  return r;
 }
 const BUFF = new Map(); let BUFFG = null;
 function restore() {
  for (const [id, r0] of BUFF) { try { const p = PLAYERS[id]; if (p && p.r && p.r.__pt612) p.r = r0; } catch (e) {} }
  BUFF.clear(); BUFFG = null;
 }
 function buff(ids) {
  if (Wn.__rl_no612rat) return;
  for (const id of ids) {
   const p = PPx(id); if (!p || !p.r || BUFF.has(id) || p.r.__pt612) continue;
   const r = fieldR(p); Object.defineProperty(r, '__pt612', { value: 1, enumerable: false });
   BUFF.set(id, p.r); p.r = r;
  }
  LOG.buff.push(ids.length); if (LOG.buff.length > 20) LOG.buff.shift();
 }
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, home, meta) {
   try {
    restore();
    if (!off()) {
     REM = new Set();
     try { if (Wn.BOX601 && BOX601.build) BOX601.build(); } catch (e) {}
     if (!(meta && meta.box601)) {
      buff(Object.keys(S.c).filter(id => S.c[id] === 1 && (RXC.test(id) || !Wn.__rl_no617ptleg && baseBox(id)) && ownedCard(id)));   // B15: + box LEGACY cards
     }
    }
   } catch (e) { fail('ng0', e); }
   const r = NG0.apply(this, arguments);
   try { BUFFG = G0(); } catch (e) {}
   return r;
  };
 } catch (e) { fail('wrapNG', e); }
 setInterval(() => { try { if (BUFF.size && (G0() !== BUFFG || !G0() || scr() === 'menu')) restore(); } catch (e) {} }, 500);
 /* ---------------- sprites: keep the old league's HELMET ---------------- */
 // B12b (coordinator): every frame must show the FULL kept helmet. The head is now REPLACED, not patched: the frame's own
 // head (found by its helmet dome, stick pixels ignored) is cleared and the kept-league head (approved idle / front / back
 // head) is painted in its place; sticks stay on top. Frames lying down are turned upright for the swap and back again.
 const STK = /[MmnXY]/, DOME = /[oHhw]/, HEADL = /[oHhwSsZcE]/;
 const FRm = () => (typeof RL12 !== 'undefined' && RL12.FR) || null;
 const rowsOf = n => { const F = FRm(), f = F && F[n]; return f && Array.isArray(f[3]) ? f[3].map(r => Array.isArray(r) ? r.join('') : String(r)) : null; };
 function headCells(rows) {
  let s = rows.findIndex(r => /[Jj]/.test(r)); if (s < 0) s = rows.length;
  const m = new Map();
  for (let y = 0; y < s; y++) for (let x = 0; x < rows[y].length; x++) { const c = rows[y][x]; if (c !== '.' && !STK.test(c)) m.set(x + ',' + y, c); }
  return m;
 }
 function topLeft(m) { let y0 = 1e9, x0 = 1e9; for (const k of m.keys()) { const y = +k.split(',')[1]; if (y < y0) y0 = y; } for (const k of m.keys()) { const [x, y] = k.split(',').map(Number); if (y === y0 && x < x0) x0 = x; } return [x0, y0]; }
 // template: FROM head (dome pattern + its cells) and TO head, both above the chin row, aligned on the helmet's top row
 function tpl(a, b) {
  const A = rowsOf(a), B = rowsOf(b); if (!A || !B) return null;
  const MA = headCells(A), MB = headCells(B), [ax, ay] = topLeft(MA), [bx, by] = topLeft(MB);
  const nm = (m, x0, y0) => { const o = []; for (const [k, c] of m) { const [x, y] = k.split(',').map(Number); o.push([x - x0, y - y0, c]); } return o; };
  const NA = nm(MA, ax, ay), NB = nm(MB, bx, by);
  // B30h (Charlie: a portaled card's helmet had a hole on its RIGHT side, under the stick head): in the field front / back
  // frames the stick head covers the helmet's right edge, so those cells were missing from the kept head. A front / back
  // helmet is symmetric: a missing right-side cell that was under the stick is filled from its left twin. Kill __rl_no612mir.
  if (!Wn.__rl_no612mir && /^(bx_)?d8[SN]_/.test(b)) try {
   const have = new Set(NB.map(q => q[0] + ',' + q[1])), top = NB.filter(q => q[1] === 0).map(q => q[0]);
   if (top.length) {
    const c2 = Math.min(...top) + Math.max(...top), add = [];
    for (const [x, y, c] of NB) {
     const mx = c2 - x; if (mx <= x || have.has(mx + ',' + y) || !/[oHhw]/.test(c)) continue;
     const v = (B[y + by] || '')[mx + bx]; if (v && STK.test(v)) add.push([mx, y, c === 'w' ? 'H' : c]);
    }
    for (const q of add) { NB.push(q); have.add(q[0] + ',' + q[1]); }
   }
  } catch (e) {}
  let faceY = 1e9, chinA = 1e9, chinB = 1e9;
  for (const [, y, c] of NA) { if (/[SZcs]/.test(c)) faceY = Math.min(faceY, y); if (c === 'C') chinA = Math.min(chinA, y); }
  for (const [, y, c] of NB) if (c === 'C') chinB = Math.min(chinB, y);
  const chin = Math.min(chinA, chinB);
  const from = NA.filter(q => q[1] < chin), to = NB.filter(q => q[1] < chin);
  const dome = from.filter(([, y, c]) => y < faceY && DOME.test(c));
  const helm = to.filter(([, y, c]) => /[Hhw]/.test(c));             // the kept helmet's colour cells (pixel check)
  const xs = from.concat(to).map(q => q[0]);
  return dome.length ? { dome: dome, from: from, to: to, helm: helm, chin: chin, x0: Math.min(...xs), x1: Math.max(...xs) } : null;
 }
 function findDome(rows, pat, tol) {
  tol = tol || 3;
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
  // room for the kept head (box / field heads are not the same width)
  let padL = 0, padR = 0;
  for (const [x] of T.to) { const X = f(x) + x0; if (X < 0) padL = Math.max(padL, -X); if (X >= W) padR = Math.max(padR, X - W + 1); }
  const R = rows.map(r => ('.'.repeat(padL) + r + '.'.repeat(padR)).split('')), ox = x0 + padL;
  const xa = Math.min(f(T.x0), f(T.x1)) + ox - 2, xb = Math.max(f(T.x0), f(T.x1)) + ox + 2;
  for (let y = Math.max(0, y0); y < Math.min(R.length, y0 + T.chin); y++) for (let x = Math.max(0, xa); x <= Math.min(R[0].length - 1, xb); x++) if (HEADL.test(R[y][x])) R[y][x] = '.';   // old head out
  for (const [x, y, c] of T.to) { const X = f(x) + ox, Y = y + y0; if (Y < 0 || Y >= R.length) continue; if (R[Y][X] === '.') R[Y][X] = c; }   // kept head in (sticks / gloves stay on top)
  for (const [x, y, c] of T.helm) { const X = f(x) + ox, Y = y + y0; const v = R[Y] && R[Y][X]; if (v !== c && !(v && STK.test(v)) && !(v && /[GgK]/.test(v))) return null; }   // pixel check
  return { rows: R.map(r => r.join('')), padL: padL };
 }
 const rot = (rows, k) => { let R = rows.map(r => r.split('')); for (let i = 0; i < k; i++) { const h = R.length, w = R[0].length, N = []; for (let x = 0; x < w; x++) { const row = []; for (let y = h - 1; y >= 0; y--) row.push(R[y][x]); N.push(row); } R = N; } return R.map(r => r.join('')); };
 let TPL = null;
 function tpls() {
  if (TPL) return TPL;
  TPL = { b: [tpl('idle', 'bx_idle'), tpl('d8S_idle_R', 'bx_d8S_idle_R'), tpl('d8N_idle_R', 'bx_d8N_idle_R')].filter(Boolean),
          f: [tpl('bx_idle', 'idle'), tpl('bx_d8S_idle_R', 'd8S_idle_R'), tpl('bx_d8N_idle_R', 'd8N_idle_R')].filter(Boolean) };
  return TPL;
 }
 function swapAny(rows, mode) {
  for (const tol of [3, 6, 9]) for (const k of [0, 1, 3, 2]) {        // upright first, then lying down (falls, downs); then a stick over more of the dome
   const R = k ? rot(rows, k) : rows;
   for (const T of tpls()[mode]) for (const fl of [false, true]) { const r = swapHead(R, T, fl, tol); if (r) return { rows: k ? rot(r.rows, 4 - k) : r.rows, padL: k ? 0 : r.padL, rot: k }; }
  }
  return null;
 }
 const HY = new Map();
 // mode 'b' = field frame + BOX helmet (box card in field); 'f' = box frame + FIELD helmet (field card in box)
 function hybrid(n, mode) {
  const k = mode + '|' + n; if (HY.has(k)) return HY.get(k);
  let out = null;
  try {
   const F = FRm(); let src = n;
   if (mode === 'b' && /d8[SN]E_/.test(n)) { const n2 = n.replace(/d8([SN])E_/, 'd8$1_'); if (F[n2]) src = n2; }   // diagonals: front / back frame (as box does)
   if (mode === 'b' && src === 'fall0' && F.hitreact) src = 'hitreact';                                              // fall0's helmet is drawn tilted (no clean swap): the stumble frame before it
   if (mode === 'f' && /^bx_lobby_cg\d/.test(n) && F.bx_lobby0) src = 'bx_lobby0';                                  // the box cage flip-up has no field version: plain front stance
   const f = F[src], rows = rowsOf(src);
   if (rows && rows.length && !/goalie|^g_|^bxgoalie|^ref|^coach|^prop|^__/.test(src)) {
    const r = swapAny(rows, mode);
    if (r) {
     out = src + '~pt612' + mode;
     F[out] = [f[0] + r.padL, f[1], f[2], r.rows]; LOG.hy++;   // pivot column moves with any padding; the stick anchor is pivot-relative
    }
   }
   if (!out) LOG.hyMiss[src] = (LOG.hyMiss[src] || 0) + 1;
  } catch (e) { fail('hy', e); out = null; }
  HY.set(k, out); return out;
 }
 const boxScene = () => { try { const G = G0(); if (G && G.box601 && !G.over) return true; return !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()); } catch (e) { return false; } };
 const modeOfId = (id, side, box) => { if (!id) return null; const pt = side === 1 ? REM.has(id) : isPt(id); if (!pt) return null; return box ? (!baseBox(id) ? 'f' : null) : (baseBox(id) ? 'b' : null); };
 function sideOf(G, id) {
  let side = G.g17 && G.g17.side ? G.g17.side[id] : null;
  if (side === 0 || side === 1) return side;
  try { const inL = i => { const l = G.lu && G.lu[i]; return !!l && JSON.stringify(l).indexOf('"' + id + '"') >= 0; }; return inL(0) && !inL(1) ? 0 : inL(1) && !inL(0) ? 1 : G.side15 ? (G.side15[0].has(id) ? 0 : G.side15[1].has(id) ? 1 : null) : null; } catch (e) { return null; }
 }
 function playerMode(p) {
  const G = G0(); if (!G || !p || !p.pl || !p.pl.id) return null;
  const side = sideOf(G, p.pl.id); if (side !== 0 && side !== 1) return null;
  return modeOfId(p.pl.id, side, !!G.box601);
 }
 const sprOn = () => !off() && !Wn.__rl_no612spr;
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) {
   const n = F0.apply(this, arguments);
   try { if (sprOn() && typeof n === 'string' && !(typeof isKeeper === 'function' && isKeeper(p))) { const m = playerMode(p); if (m) { const h = hybrid(n, m); if (h) return h; } } } catch (e) { fail('frame', e); }
   return n;
  };
 } catch (e) { fail('wrapFrame', e); }
 // lobby hero / gear screen / versus (window.__v17hp = the hero's card while he is drawn)
 try {
  const LF0 = Wn.lobbyFrame;
  if (typeof LF0 === 'function') Wn.lobbyFrame = function () {
   const n = LF0.apply(this, arguments);
   try { if (sprOn() && typeof n === 'string' && Wn.__v17hp && !/goalie/.test(n)) { const m = modeOfId(Wn.__v17hp, 0, boxScene() || (!Wn.__rl_no643card && typeof screen !== 'undefined' && screen === 'card28' && effBox(Wn.__v17hp)));   /* 1.6.2: card equip screen = his league */ if (m) { const h = hybrid(n, m); if (h) return h; } } } catch (e) { fail('lobby', e); }
   return n;
  };
 } catch (e) { fail('wrapLF', e); }
 // in-game bench: drawBench asks skinOf(PP(id)) right before it draws that player's bench frame
 let BENCHP = null;
 try {
  const SK0 = Wn.skinOf;
  if (typeof SK0 === 'function') Wn.skinOf = function (p) { BENCHP = p || null; return SK0.apply(this, arguments); };
  const D0 = RL12.draw, BM = { bench_idle0: 'bx_lobby0', bench_idle1: 'bx_lobby1', bench_cheer0: 'bx_bench_cheer0', bench_cheer1: 'bx_bench_cheer1' };
  RL12.draw = function (gg, name) {
   const bp = BENCHP; BENCHP = null;
   try {
    if (sprOn() && bp && bp.id && typeof name === 'string' && /^bench_(idle|cheer)\d$/.test(name)) {
     const G = G0();
     if (G) { const box = !!G.box601, m = modeOfId(bp.id, sideOf(G, bp.id), box); if (m) { const h = hybrid(box ? BM[name] || name : name, m); if (h) { const a = Array.prototype.slice.call(arguments); a[1] = h; return D0.apply(this, a); } } }
    }
   } catch (e) { fail('bench', e); }
   return D0.apply(this, arguments);
  };
 } catch (e) { fail('wrapBench', e); }

 /* ---------------- portal art (animated swirl, 16x16) ---------------- */
 const ICON = [];
 function art() {
  if (ICON.length) return ICON;
  try {
   const N = 8, sz = 16, c = D.createElement('canvas'); c.width = sz; c.height = sz; const g2 = c.getContext('2d');
   const pal = ['#2a0848', '#4c1585', '#7a2fd0', '#a65cff', '#d6a8ff', '#fbefff'];
   for (let f = 0; f < N; f++) {
    g2.clearRect(0, 0, sz, sz);
    for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
     const dx = x + .5 - 8, dy = (y + .5 - 8) * 1.08, r = Math.hypot(dx, dy); if (r > 7.6) continue;
     if (r > 6.7) { g2.fillStyle = '#16032a'; g2.fillRect(x, y, 1, 1); continue; }
     const a = Math.atan2(dy, dx), v = Math.sin(a * 2 + r * 1.05 - f / N * Math.PI * 2);
     let i = Math.max(0, Math.min(5, Math.round((v + 1) * 1.2 + (1 - r / 6.7) * 2.4)));
     if (r < 1.3) i = 5;
     g2.fillStyle = pal[i]; g2.fillRect(x, y, 1, 1);
    }
    ICON.push(c.toDataURL());
   }
  } catch (e) { fail('art', e); }
  return ICON;
 }
 let frameI = 0;
 setInterval(() => {
  try {
   const L = D.querySelectorAll('img.pt612ic'); if (!L.length) return;
   const I = art(); if (!I.length) return; frameI = (frameI + 1) % I.length;
   L.forEach(im => { if (im.isConnected) im.src = I[frameI]; });
  } catch (e) {}
 }, 110);
 const iconImg = (cls, px) => '<img alt="" class="pt612ic' + (cls ? ' ' + cls : '') + '" src="' + (art()[0] || '') + '" style="image-rendering:pixelated;width:' + px + 'px;height:' + px + 'px">';

 /* ---------------- card teams: a card on one can't go through ---------------- */
 function teamOf(pid) {
  try { if (Wn.V33 && V33.D) for (const k of ['pro', 'col']) for (const t of V33.D[k] || []) if ((t.ids || []).includes(pid)) return t.name || 'A CARD TEAM'; } catch (e) {}
  try { if (Wn.BCT612) { const t = BCT612.teamOfCard(pid); if (t) return t.name || 'A BOX CARD TEAM'; } } catch (e) {}
  return null;
 }
 const lgName = box => box ? 'BOX' : 'FIELD';

 /* ---------------- card close-up: info + USE TRANSFER PORTAL ---------------- */
 const BOXLINE = 'BOX CARD: HE PLAYS IN BOX LAX GAMES ONLY.';
 function ratingTxt(p) {
  const r0 = p.r && p.r.__pt612 ? BUFF.get(p.id) || p.r : p.r, r1 = fieldR(Object.assign({}, p, { r: r0 }));
  const out = []; for (const k of ['spd', 'stk', 'fin']) if (r0 && r0[k] != null && r1[k] !== r0[k]) out.push(k.toUpperCase() + ' ' + r1[k] + ' (+' + (r1[k] - r0[k]) + ')');
  return out.join('  ');
 }
 function popExtra(h, pid) {
  if (!pid || !ownedCard(pid)) return h;
  const p = PPx(pid); if (!p) return h;
  const pt = isPt(pid), nowBox = effBox(pid);
  let line = '';
  if (pt) {
   const t = nowBox ? 'TRANSFER PORTAL: FIELD PLAYER NOW IN BOX LAX - BOX GEAR + SHOES OK, KEEPS HIS FIELD HELMET.' : 'TRANSFER PORTAL: BOX PLAYER NOW IN FIELD GAMES - CLEATS OK, KEEPS HIS BOX HELMET.';
   const rt = !nowBox && !Wn.__rl_no612rat ? ratingTxt(p) : '';
   line = '<span class="pt612ln"><b style="color:' + PURPLE + '">' + esc(t) + '</b>' + (rt ? ' <b style="color:#d9b3ff">IN FIELD: ' + esc(rt) + '</b>' : '') + '</span>';
   h = h.split(BOXLINE).join(nowBox ? 'PLAYS IN BOX LAX NOW (TRANSFER PORTAL).' : 'PLAYS IN FIELD GAMES NOW (TRANSFER PORTAL).');
   if (V22.CARDLINE) h = h.split(V22.CARDLINE).join(nowBox ? 'PLAYS IN BOX LAX NOW (TRANSFER PORTAL): SUB HIM ONTO YOUR BOX TEAM OR A BOX CARD TEAM.' : V22.CARDLINE);
  }
  if (line) { const i = h.indexOf('</div></div><div class="row"'); if (i >= 0) h = h.slice(0, i) + line + h.slice(i); }
  if (S.n > 0) {
   const btnH = '<button type="button" class="pt612b" data-a="pt612use" data-v="' + esc(pid) + '" aria-label="USE TRANSFER PORTAL">' + iconImg('', 12) + '<span>USE TRANSFER PORTAL</span><i>' + S.n + '</i></button>';
   const m = /<button[^>]*data-a="v28equip"[^>]*>[\s\S]*?<\/button>/.exec(h);
   if (m) h = h.slice(0, m.index + m[0].length) + btnH + h.slice(m.index + m[0].length);
   else { const j = h.indexOf('<div class="row" style="justify-content:center">'); if (j >= 0) { const k = j + '<div class="row" style="justify-content:center">'.length; h = h.slice(0, k) + btnH + h.slice(k); } }
  }
  return h;
 }
 // v40card moves TAP TO EQUIP ITEMS into its button stack: keep the portal button right under it
 function placeBtn() {
  try {
   const b = D.querySelector('#panel .pt612b'); if (!b) return;
   const eq = D.querySelector('#panel [data-a="v28equip"]');
   if (eq && eq.nextElementSibling !== b) eq.insertAdjacentElement('afterend', b);
   b.classList.toggle('pt612w', !!(eq && eq.parentNode === b.parentNode));
  } catch (e) {}
 }

 /* ---------------- ARE YOU SURE? ---------------- */
 function closeDlg() { const d = D.getElementById('pt612dlg'); if (d) d.remove(); }
 function dialog(pid) {
  closeDlg();
  const p = PPx(pid); if (!p || !ownedCard(pid)) return;
  const nowBox = effBox(pid), to = !nowBox, team = teamOf(pid);
  const d = D.createElement('div'); d.id = 'pt612dlg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'USE TRANSFER PORTAL');
  const nm = String(p.n || '').toUpperCase();
  let body, btns;
  if (team) {
   body = esc(nm) + ' IS ON YOUR CARD TEAM ' + esc(String(team).toUpperCase()) + '. TAKE HIM OFF THAT TEAM FIRST, THEN USE THE PORTAL.';
   btns = '<button type="button" data-pt="no" class="g">OK</button>';
  } else if (S.n <= 0) {
   body = 'YOU HAVE NO TRANSFER PORTALS. GET ONE IN THE YARD SALE.';
   btns = '<button type="button" data-pt="no" class="g">OK</button>';
  } else {
   body = 'ARE YOU SURE?<br>' + esc(nm) + ' GOES FROM ' + lgName(nowBox) + ' TO ' + lgName(to) + '.<br>' +
    (to ? 'HE LOOKS LIKE A BOX PLAYER, KEEPS HIS FIELD HELMET AND CAN WEAR BOX GEAR + SHOES.' : 'HE LOOKS LIKE A FIELD PLAYER, KEEPS HIS BOX HELMET, CAN WEAR CLEATS, BETTER STICK HANDLING + CREASE FINISHING.') +
    '<br>USES 1 PORTAL (YOU HAVE ' + S.n + '). GOING BACK NEEDS ANOTHER PORTAL.';
   btns = '<button type="button" data-pt="yes" class="y">YES, USE IT</button><button type="button" data-pt="no" class="g">NO</button>';
  }
  d.innerHTML = '<div class="b">' + iconImg('big', 40) + '<div class="t">TRANSFER PORTAL</div><div class="m">' + body + '</div><div class="r">' + btns + '</div></div>';
  d.addEventListener('click', ev => {
   const t = ev.target.closest('[data-pt]');
   if (!t) { if (ev.target === d) closeDlg(); return; }
   ev.preventDefault(); ev.stopPropagation();
   if (t.dataset.pt === 'yes') use(pid);
   closeDlg();
  });
  D.body.appendChild(d);
 }
 function use(pid) {
  load();
  if (off() || S.n <= 0 || !ownedCard(pid) || teamOf(pid)) return false;
  const was = effBox(pid);
  S.n--;
  if (S.c[pid] === 1) delete S.c[pid]; else S.c[pid] = 1;
  save();
  LOG.uses.push(pid + ':' + lgName(was) + '>' + lgName(effBox(pid))); if (LOG.uses.length > 30) LOG.uses.shift();
  say('TRANSFER PORTAL: ' + String(PPx(pid).n || '').toUpperCase() + ' NOW PLAYS ' + lgName(effBox(pid)), '#d9b3ff');
  try { if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap(); } catch (e) {}
  try { panelDirty(); } catch (e) {}
  setTimeout(outline, 30);
  return true;
 }

 /* ---------------- purple outline on portaled cards ---------------- */
 function outline(root) {
  if (off()) { D.querySelectorAll('.c17.pt612').forEach(e => e.classList.remove('pt612')); return; }
  try {
   // someone else's public profile: your own portals don't apply to their cards. Online is field only, so on their
   //  profile a card is portaled only if it's a box card (Charlie Dec 10: a field goalie showed a portal outline). kill __rl_no651ptprof
   let rv = false; try { const v = Wn.RK15LL && RK15LL.view; rv = !Wn.__rl_no651ptprof && !!v && !v.me && scr() === 'gear17'; } catch (x) {}
   (root || D).querySelectorAll('.c17[data-pid]').forEach(e => { const pid = e.getAttribute('data-pid'), on = rv ? !!baseBox(pid) : S.c[pid] === 1; if (on !== e.classList.contains('pt612')) e.classList.toggle('pt612', on); });
  } catch (e) {}
 }
 try {
  const mo = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches('.c17[data-pid]')) outline(n.parentNode || D); else if (n.querySelector && n.querySelector('.c17[data-pid]')) outline(n); } placeBtn(); });
  const go = () => { if (D.body) mo.observe(D.body, { childList: true, subtree: true }); };
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
 } catch (e) { fail('mo', e); }
 setInterval(() => { outline(); placeBtn(); }, 900);

 /* ---------------- shop (Yard Sale) + Live-Ops ---------------- */
 const LO = () => Wn.LIVEOPS || null;
 function shown() { try { const L = LO(); if (!L || typeof L.shopOn !== 'function' || typeof L.section !== 'function') return true; const has = L.price(SHOP_ID) != null || L.section(SHOP_ID) != null; return has ? L.shopOn(SHOP_ID) : true; } catch (e) { return true; } }
 function price() { try { const L = LO(), p = L && L.price ? L.price(SHOP_ID) : null; return p != null ? p : PORTAL_PRICE; } catch (e) { return PORTAL_PRICE; } }
 function regLO() {
  const L = LO(); if (!L || !L.PACK_META) return false;
  if (!L.PACK_META[SHOP_ID]) L.PACK_META[SHOP_ID] = ['TRANSFER PORTAL', PORTAL_PRICE, '1.6. Permanent. One use: a player card switches league, field to box or box to field (card close-up > USE TRANSFER PORTAL > ARE YOU SURE). Going back needs another portal. Portaled cards get a purple outline.'];
  return true;
 }
 if (!regLO()) { let n = 0; const iv = setInterval(() => { if (regLO() || ++n > 40) clearInterval(iv); }, 250); }
 function row() {
  if (off() || !shown()) return '';
  const ST = V17.ST(), c = price(), ok = ST.chinos >= c;
  return '<div class="sh17 spt17" id="pt612shop">TRANSFER PORTAL <span>PERMANENT - FIELD TO BOX, BOX TO FIELD</span></div><div class="shop17 sp17"><div class="spk17 pt612t" id="pt612tile">' + iconImg('', 40) +
   '<b>TRANSFER PORTAL</b><small>FIELD / BOX SWITCH - YOU HAVE ' + S.n + '</small><button type="button" data-a="pt612buy" class="' + (ok ? '' : 'd') + '" aria-label="BUY TRANSFER PORTAL">' + c + ' DIMES</button></div></div>';
 }
 function wrapShop() {
  const cur = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.shop17;
  if (typeof cur !== 'function' || cur.__pt612) return;
  const f = function () {
   const h = cur.apply(this, arguments);
   try {
    if (off() || typeof h !== 'string' || h.indexOf('id="pt612shop"') >= 0) return h;
    const r = row(); if (!r) return h;
    const i = h.indexOf('<div class="sh17');
    return i >= 0 ? h.slice(0, i) + r + h.slice(i) : h + r;
   } catch (e) { fail('shop', e); return h; }
  };
  for (const k of Object.keys(cur)) { try { f[k] = cur[k]; } catch (e) {} }
  f.__pt612 = 1; PANEL_RENDER.shop17 = f;
  try { if (scr() === 'shop17') panelDirty(); } catch (e) {}
 }
 wrapShop(); setTimeout(wrapShop, 900); Wn.addEventListener('load', () => setTimeout(wrapShop, 1200));
 setInterval(() => { try { if (scr() === 'shop17') wrapShop(); } catch (e) {} }, 700);
 function buy() {
  load();
  if (off()) return false;
  const ST = V17.ST(), c = price();
  if (!(ST.chinos >= c)) { say('NEED ' + (c - (ST.chinos | 0)) + ' MORE DIMES', '#ff7a6a'); return false; }
  V17.addChinos(-c, 'portal612'); try { V17.save(); } catch (e) {}
  S.n++; save(); LOG.buys++;
  say('TRANSFER PORTAL BOUGHT - YOU HAVE ' + S.n + '. OPEN A PLAYER CARD TO USE IT.', '#d9b3ff');
  try { if (typeof SFX !== 'undefined' && SFX.buy) SFX.buy(); else if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap(); } catch (e) {}
  return true;
 }
 try {
  if (typeof PANEL_ACT !== 'undefined') {
   PANEL_ACT.pt612buy = () => { buy(); try { panelDirty(); } catch (e) {} };
   PANEL_ACT.pt612use = v => { if (!off()) dialog(v); };
  }
 } catch (e) { fail('act', e); }

 /* ---------------- css ---------------- */
 try {
  const s = D.createElement('style'); s.id = 'pt612css';
  s.textContent = '.c17.pt612{outline:2px solid ' + PURPLE + ';outline-offset:-1px;box-shadow:0 0 0 1px #2a0848,0 0 7px 1px rgba(180,92,255,.75)}' +
   '#panel button.pt612b{display:inline-flex;align-items:center;justify-content:center;gap:4px;background:#7a2fd0;color:#fff;border:0;box-shadow:inset 0 -2px 0 #4c1585,inset 0 0 0 1px #d6a8ff}' +
   '#panel button.pt612b i{font-style:normal;background:#2a0848;color:#fbefff;border-radius:2px;padding:0 3px;font-size:.85em}#panel button.pt612b img{flex:0 0 auto}' +
   '#panel .v40btns button.pt612b.pt612w{width:100%;box-sizing:border-box;margin-top:3px}' +
   '#panel .pt612ln{display:block}#panel .spk17.pt612t{background:linear-gradient(180deg,#2a0848,#14051f);box-shadow:inset 0 0 0 2px ' + PURPLE + '}#panel .spk17.pt612t img{width:40px;height:40px;margin:2px auto}' +
   '#pt612dlg{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(6,2,12,.72);padding:calc(8px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left));box-sizing:border-box;touch-action:manipulation}' +
   '#pt612dlg .b{box-sizing:border-box;width:min(420px,100%);max-height:100%;overflow-y:auto;background:#14051f;border:2px solid ' + PURPLE + ';box-shadow:0 0 0 2px #000,0 0 18px rgba(180,92,255,.6);padding:8px 10px;display:flex;flex-direction:column;align-items:center;gap:5px;color:#f3e8ff;font:bold 11px/1.3 ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:.3px;text-align:center}' +
   '#pt612dlg .t{font-size:14px;color:#e2c2ff;text-shadow:0 1px 0 #000}#pt612dlg .m{font-size:10px;color:#f3e8ff}' +
   '#pt612dlg .r{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:3px}#pt612dlg button{font:inherit;font-size:11px;border:0;border-radius:3px;padding:7px 14px;min-height:30px;min-width:64px;text-transform:uppercase;cursor:pointer}' +
   '#pt612dlg button.y{background:#a65cff;color:#14051f;box-shadow:inset 0 -2px 0 #4c1585}#pt612dlg button.g{background:#c9d6d9;color:#0b1a20}' +
   '@media (max-height:380px){#pt612dlg .b{padding:5px 8px;gap:3px}#pt612dlg img.big{width:28px!important;height:28px!important}}';
  (D.head || D.documentElement).appendChild(s);
 } catch (e) { fail('css', e); }

 try { install(); } catch (e) { fail('install', e); }
 let tries = 0;
 const iv = setInterval(() => { tries++; try { install(); } catch (e) {} if (tries > 45) clearInterval(iv); }, 1000);
 try { if (Wn.BOX601 && BOX601.build) BOX601.build(); } catch (e) {}

 Wn.PT612 = {
  LOG: LOG, PRICE: PORTAL_PRICE, SHOP_ID: SHOP_ID, st: () => S, count: () => S.n, isPt: isPt, baseBox: baseBox, effBox: effBox,
  league: league, setCtx: v => { CTX = v || null; }, use: use, buy: buy, dialog: dialog, hybrid: hybrid, remote: () => REM, setRemote: a => { REM = new Set(a || []); },
  fieldR: fieldR, restore: restore, teamOf: teamOf
 };
})();
