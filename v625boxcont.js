/* v625boxcont.js - BAGGA LAX 1.6 B25 (Friday): BOX PLAY IS CONTINUOUS (box games only; field untouched)
 * Bug (Charlie, iPhone, BOX): after a shot, a save, a flag / man-up or a violation (TOO SLOW / CLEAR COUNT / OVER AND BACK)
 *   "everyone subs off and play restarts from a random spot".
 * Cause (headless sim, per-player-object + per-card log, b24):
 *   1. GOALIES TELEPORT 30-150 px at every possession change. Box keeps the idle goalie as a field "far" object
 *      (farInit builds a NEW one on the crease) and startDefense builds a NEW G2 on the crease. v609's no-teleport guard
 *      only follows G.players, so a goalie who had come out (clear / outlet) popped back into his net and out again.
 *   2. MASS CARD SWAPS: startDefenseLive / liveClear (and flag / man-up rebuilds) put the field's offence / defence UNITS on
 *      (3-6 cards change on the same frame = "everyone subs"), and the new men were placed on set spots. v603flow's
 *      keep-the-men rule skips those two paths (depth guard) and penalty / faceoff-loss restarts.
 * Fix (one shared rule for user + CPU; box is offline only, so no net messages):
 *   A) Every possession rebuild in a box game (startDefenseLive, liveClear, startDefense, setupPossession, startCpu,
 *      toOffense, penaltyChoose, penaltyOver, rulesAfterBanner - outermost call only) keeps the men who were on the floor:
 *      same card, same spot. Only the penalised man (G.pen.who) leaves; ejected / injured men never come back. The ball
 *      goes to the man of the team that gets it nearest to where the ball was (a goalie holding it after a save keeps it).
 *      Line changes stay v603flow's one-man changes at the bench door. Never after a GOAL / BUZZER / faceoff / new period.
 *   B) Goalies are followed by side + card across G.players AND the far lists: a jump > 6 px in one step is skated
 *      instead (normal pace), so the goalie never pops into / out of his net. Faceoff / goal / period screens exempt.
 * Kill: window.__rl_no625cont (all), __rl_no625keep (A), __rl_no625gk (B). No ids, storage keys or net protocol touched.
 */
(function () {
 'use strict';
 const W = window;
 if (W.BOX625) return;
 const off = k => !!(W.__rl_no625cont || W.__rl_v124gb || (k && W['__rl_no625' + k]));
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const on = G => !!(G && G.box601) && !G.online && !(G.meta && G.meta.online) && !G.tutorial;
 const LOG = W.BOX625 = { err: 0, lastErr: null, keep: 0, cards: 0, spots: 0, ball: 0, gk: 0, skip: {} };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const isGk = p => !!(p && (p.gk || p.team === 'G' || p.team === 'G2' || p.role === 'G'));
 const side = p => (p.team === 'O' || p.team === 'G2' || p.team === 'U') ? 'U' : 'C';
 const idOf = p => p && p.pl && p.pl.id != null ? String(p.pl.id) : null;
 const RESET_KIND = /^(goal|cgoal|buzzer)$/;
 const PLAY = { live: 1, defense: 1 };
 const resetNow = G => { const s = scr(); return s === 'faceoff' || s === 'pregame' || s === 'qbreak' || s === 'halftime' || s === 'final' || s === 'goal' || !!(G.banner && s === 'banner' && RESET_KIND.test(String(G.banner.kind || ''))); };

 /* ---------------- A) rebuilds keep the men on the floor ---------------- */
 function outs(G) {
  const o = new Set();
  for (const L of [G.ejected, G.ns17, G.concOut, G.gout16]) for (const x of L || []) o.add(String(x && x.id != null ? x.id : x));
  if (G.pen && G.pen.who && !G.pen.over) o.add(String(G.pen.who.id));
  if (G.pen2 && G.pen2.who) o.add(String(G.pen2.who.id));
  return o;
 }
 function snap(G) {
  if (!G || !Array.isArray(G.players) || resetNow(G)) return null;
  const L = G.players.filter(p => p.pl && !isGk(p)).map(p => ({ s: side(p), id: idOf(p), pl: p.pl, x: p.x, y: p.y, o: p }));
  if (L.length < 6) return null;
  return { L: L, q: G.q, b: G.ball ? [G.ball.x, G.ball.y] : null, gid: G };
 }
 function restore(G, S, fn) {
  if (!S || G0() !== G || G.q !== S.q || G.over || !PLAY[scr()] || resetNow(G)) { LOG.skip[fn] = (LOG.skip[fn] || 0) + 1; return; }
  const ban = outs(G); let changed = 0;
  for (const sd of ['U', 'C']) {
   const pre = S.L.filter(q => q.s === sd);
   const post = G.players.filter(p => p.pl && !isGk(p) && side(p) === sd);
   const postIds = new Set(post.map(idOf));
   const used = new Set();
   for (const p of post) {                                   // 1. same man: his own spot
    const q = pre.find(o => o.id === idOf(p) && !used.has(o));
    if (q) { used.add(q); p.b625 = q; }
   }
   const missing = pre.filter(o => !used.has(o) && !postIds.has(o.id) && !ban.has(o.id));
   for (const p of post) {                                   // 2. a card the rebuild swapped in: the man who WAS on stays on
    if (p.b625 || !missing.length) continue;
    missing.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
    const q = missing.shift();
    p.pl = q.pl; p.b625 = q; LOG.cards++; changed++;
   }
   for (const p of post) {
    const q = p.b625; delete p.b625; if (!q) continue;
    if (Math.hypot(p.x - q.x, p.y - q.y) > .5) { p.x = q.x; p.y = q.y; p.tx = q.x; p.ty = q.y; LOG.spots++; changed++; }
   }
  }
  if (!changed) return;
  // marks by distance (rebuilds pair them by index at set spots)
  const s = scr(), team = s === 'live' ? 'O' : 'D';
  const atk = G.players.filter(p => p.team === team && !isGk(p)), def = G.players.filter(p => p.team !== team && (p.team === 'O' || p.team === 'D') && !isGk(p));
  const freeA = atk.slice();
  for (const d of def.slice().sort((a, b) => a.x - b.x)) {
   freeA.sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y));
   const a = freeA.shift(); d.mark = a || null; if (a) a.mark0 = d;
  }
  // the ball: to the man of the team that has it nearest to where it was (a goalie with it keeps it)
  const b = G.ball; if (!b || !S.b) return;
  const holder = s === 'live' ? G.carrier : (G.dclear && G.dclear.holder) || G.dcar;
  if (holder && isGk(holder)) return;
  if (!holder || !atk.includes(holder) || !(b.state === 'held' || b.state === 'clear')) return;
  const c = atk.slice().sort((a, b2) => Math.hypot(a.x - S.b[0], a.y - S.b[1]) - Math.hypot(b2.x - S.b[0], b2.y - S.b[1]))[0];
  if (!c) return;
  if (c.down > 0) { c.down = 0; c.stun = 0; }
  if (team === 'O') { G.carrier = c; if (G.ctrl === holder) G.ctrl = c; b.x = c.x + BX; b.y = c.y + BY; }
  else {
   G.dcar = c; const st = dStick(c); b.x = st[0]; b.y = st[1];
   G.dctl = G.players.find(p => p.team === 'O' && p.mark === c) || G.dctl;
   if (G.chk) G.chk.who = c;
  }
  b.vx = 0; b.vy = 0; LOG.ball++;
 }
 let depth = 0;
 for (const fn of ['startDefenseLive', 'liveClear', 'startDefense', 'setupPossession', 'startCpu', 'toOffense', 'penaltyChoose', 'penaltyOver', 'rulesAfterBanner']) {
  try {
   const f0 = W[fn];
   if (typeof f0 !== 'function') continue;
   W[fn] = function () {
    if (depth > 0 || off('keep')) return f0.apply(this, arguments);
    const G = G0(); let S = null;
    try { S = on(G) ? snap(G) : null; } catch (e) { fail('snap ' + fn, e); }
    depth++;
    let r;
    try { r = f0.apply(this, arguments); } finally { depth--; }
    if (S) try { restore(G, S, fn); LOG.keep++; } catch (e) { fail('keep ' + fn, e); }
    return r;
   };
  } catch (e) { fail('wrap ' + fn, e); }
 }

 /* ---------------- B) goalies never teleport ---------------- */
 const GM = { gid: null, last: new Map(), tgt: new Map() };
 function keepers(G) {
  const out = [], seen = new Set();
  for (const L of [G.players, G.farU, G.farC]) for (const p of L || []) if (p && isGk(p) && idOf(p) && !seen.has(p)) { seen.add(p); out.push(p); }
  return out;
 }
 const kOf = p => side(p) + ':' + idOf(p);
 function pace(p) { let k = 1; try { k = spdMul(p) || 1; } catch (e) {} return Math.max(40, Math.min(70, (+p.spd0 || +p.spd || 50) * Math.min(1.2, k))); }
 function holds(G, p) { return p === G.carrier || p === G.dcar || (G.dclear && G.dclear.holder === p); }
 function gkGuard(G, dt) {
  if (GM.gid !== G) { GM.gid = G; GM.last = new Map(); GM.tgt = new Map(); }
  const ks = keepers(G), exempt = resetNow(G) || !!(G.fo && scr() === 'faceoff');
  if (!exempt) for (const p of ks) {
   const k = kOf(p), L = GM.last.get(k); if (!L) continue;
   const want = [p.x, p.y], jump = Math.hypot(want[0] - L[0], want[1] - L[1]);
   let T = GM.tgt.get(k);
   if (jump > 6) { T = { to: want }; GM.tgt.set(k, T); LOG.gk++; }
   else if (T) { if (jump > .01) T.to = want; }
   if (!T) continue;
   const dx = T.to[0] - L[0], dy = T.to[1] - L[1], d = Math.hypot(dx, dy), v = pace(p) * (+dt || 1 / 60);
   const nx = d <= v ? T.to[0] : L[0] + dx / d * v, ny = d <= v ? T.to[1] : L[1] + dy / d * v;
   const ox = p.x, oy = p.y; p.x = nx; p.y = ny;
   if (holds(G, p) && G.ball) { G.ball.x += nx - ox; G.ball.y += ny - oy; }
   if (d <= v) GM.tgt.delete(k);
  } else GM.tgt.clear();
  GM.last = new Map(); for (const p of ks) GM.last.set(kOf(p), [p.x, p.y]);
 }
 try {
  const S0 = W.step;
  if (typeof S0 === 'function') W.step = function (dt) {
   const r = S0.apply(this, arguments);
   try { const G = G0(); if (G && on(G) && !off('gk')) gkGuard(G, dt); } catch (e) { fail('gk', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }
})();
