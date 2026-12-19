/* v659inj.js - BAGGA LAX 1.6.2 / 1.7 HOTFIX (Friday): AN INJURED PLAYER'S ITEMS GO BACK TO THE LOCKER; HE IS DRAWN CLEAN.
 * Rule (Charlie): when a player is INJURED, every item he has on (stick, helmet, collar, badge/pads, shorts, cleats, tape, celly)
 *  goes back to the locker at once and he is drawn with NO items: no stick in hand, just the uniform in the injured pose.
 *  When he recovers the items stay in the locker (AUTO BEST puts them back on).
 * Bugs (live 1.6.2, Jessup #16, Ugly Sweater): stray pixels on the injured lobby hero - a lone block above/right of the head,
 *  a yellow/black bar under the TAPE slot, grey lines down both sides of the body over the sweater.
 * Causes: (1) the injured pose (game.js injMod17 + v646inj) only swaps the head and adds casts on the normal geared bake, so
 *  the stick, the stick head / helmet pixels outside the helmet outline (the lone block) and the tape slot's wear bar stayed;
 *  (2) v646inj draws the crutches ON the body's edge columns (G.bl / G.bR-1), i.e. over the jersey.
 * Fix (kill window.__rl_no659inj, read live):
 *  - ITEMS: a player in the injury list (pro season, box season via injOf17) has his entry removed from the main and card
 *    equip stores (+ box badge / glow chest), then the normal saves run (rl_v17 / rl_v28 -> cloud save as usual). Locker
 *    counts = owned - in use, so every item is free again, nothing duplicated or lost. Equipping an injured player is refused.
 *    In a running game his entry in game.g17.gear (your side) is emptied too.
 *  - DRAW: the injured lobby hero is baked with no items and no stick (bakeGear nostick), then the injured pose goes on top;
 *    the crutch lines painted over the jersey are taken off (the cast / boot / wrap / sling stays).
 * No ids or storage keys change. Telemetry: INJ659 { stripped, crutch, err }.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.INJ659) return;
 const L = Wn.INJ659 = { stripped: 0, crutch: 0, blocked: 0, err: [] };
 const off = () => !!(Wn.__rl_no659inj || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const S0 = () => { try { return typeof season !== 'undefined' ? season : null; } catch (e) { return null; } };
 function isInj(pid) {
  if (!pid) return false;
  try { return typeof Wn.injOf17 === 'function' && !!Wn.injOf17(pid); } catch (e) { return false; }
 }
 function injuredIds() {
  const out = new Set();
  try { const S = S0(); if (S && S.inj) for (const k in S.inj) if (S.inj[k] && S.inj[k].g > 0) out.add(k); } catch (e) {}
  try { const B = LS.get('box602season', null); if (B && B.inj) for (const k in B.inj) if (B.inj[k] && B.inj[k].g > 0) out.add(k); } catch (e) {}
  return out;
 }
 const SLOTK = e => e && typeof e === 'object' && Object.keys(e).some(k => typeof e[k] === 'string' && e[k]);
 function strip(pid) {
  if (!Wn.V17) return false;
  let ch = false, cch = false;
  try {
   const ST = V17.ST();
   if (ST && ST.equip && SLOTK(ST.equip[pid])) { delete ST.equip[pid]; ch = true; }
   try { const C = Wn.V28 && V28.cardStore ? V28.cardStore() : null; if (C && SLOTK(C[pid])) { delete C[pid]; cch = true; } } catch (e) { fail('card', e); }
   try { if (Wn.V35 && V35.b35 && V35.b35.isB) { const e = V17.eqOf(pid); if (e && e.chest && V35.b35.isB(e.chest)) { V35.b35.off(pid); ch = true; } } } catch (e) { fail('b35', e); }
   try { if (Wn.HON25 && HON25.GLOW_ID && HON25.glowSet) { const e = V17.eqOf(pid); if (e && e.chest === HON25.GLOW_ID) { HON25.glowSet(pid, false); ch = true; } } } catch (e) { fail('glow', e); }
   if (ch || cch) { L.stripped++; try { V17.save(); } catch (e) {} if (cch) try { V28.save(); } catch (e) {} }
  } catch (e) { fail('strip', e); }
  try {
   const G = typeof game !== 'undefined' ? game : null;
   if (G && G.g17 && G.g17.gear && Array.isArray(G.g17.used) && (G.g17.used[0] || []).includes(pid) && G.g17.L && G.g17.L[0] && G.g17.L[0].who === 'you') {
    const e = G.g17.gear[pid]; if (e && Object.keys(e).length) G.g17.gear[pid] = {};
   }
  } catch (e) { fail('game', e); }
  return ch || cch;
 }
 function tick() { if (off()) return; for (const pid of injuredIds()) strip(pid); }
 L.tick = tick; L.isInj = isInj;
 // equipping an injured player is refused (AUTO BEST / taps); anything that slips through is stripped on the next tick
 function hookEquip() {
  if (!Wn.V17 || typeof V17.equip !== 'function' || V17.equip.__i659) return !!(Wn.V17 && V17.equip && V17.equip.__i659);
  const E0 = V17.equip;
  const E = function (pid, id) {
   if (!off() && isInj(pid)) { L.blocked++; try { V17.toast && V17.toast('INJURED - ITEMS STAY IN THE LOCKER', '#ff9a8a'); } catch (e) {} return false; }
   return E0.apply(this, arguments);
  };
  E.__i659 = 1; V17.equip = E;
  return true;
 }
 // draw: injured lobby hero = no items, no stick
 let heroInj = false;
 const NS = new WeakMap();
 function hookDraw() {
  if (typeof Wn.lobbyHero === 'function' && !Wn.lobbyHero.__i659) {
   const H0 = Wn.lobbyHero;
   const H = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
    const S = S0(), on = !off() && !side && !gray && Wn.__v17hp && typeof Wn.injOf17 === 'function' && !!Wn.injOf17(Wn.__v17hp, S && S.team);
    const o = heroInj; heroInj = on;
    try { return H0.apply(this, arguments); } finally { heroInj = o; }
   };
   H.__i659 = 1; Wn.lobbyHero = H;
  }
  if (typeof Wn.lobbyBake === 'function' && !Wn.lobbyBake.__i659) {
   const B0 = Wn.lobbyBake;
   const B = function (name, kit, skin, gray, flip) {
    if (heroInj && !gray && !off() && Wn.V17 && V17.bakeGear) {
     try {
      const fit = /__w45$/.test(name) && Wn.V445 && typeof V445.bakeFit === 'function';   // whale / crown / ugly sweater kits: padded fit frame
      const c = fit ? V445.bakeFit(name.slice(0, -5), kit, !!flip, skin | 0, {}, true, true) : V17.bakeGear(name, kit, !!flip, skin, {}, false, { nopad: true, nostick: true });
      if (c) {   // own copy, tagged: v590stick draws no stick head on it (ownHead73 tag) - he holds no stick
       let m = NS.get(c);
       if (!m) { m = document.createElement('canvas'); m.width = c.width; m.height = c.height; m.getContext('2d').drawImage(c, 0, 0); cleanGrip(m, name, !!flip); m.pad17 = c.pad17; m.__f597 = c.__f597 || name; m.__oh73 = 1; m.__inj659 = 1; NS.set(c, m); }
       return m;
      }
     } catch (e) { fail('bake', e); }
    }
    return B0.apply(this, arguments);
   };
   B.__i659 = 1; Wn.lobbyBake = B;
  }
  if (typeof Wn.injMod17 === 'function' && !Wn.injMod17.__i659) {
   const M0 = Wn.injMod17, CACHE = new WeakMap();
   const M = function (src) {
    const c = M0.apply(this, arguments);
    if (off() || !c || !src || !src.width || c === src) return c;
    try {
     let m = CACHE.get(c); if (m) return m;
     m = moveCrutches(src, c); CACHE.set(c, m); return m;
    } catch (e) { fail('crutch', e); return c; }
   };
   M.__i659 = 1; Wn.injMod17 = M;
  }
 }
 // the hand / grip pixels the bake adds round the (removed) stick sit on empty or stick cells of the frame: cleared
 function cleanGrip(m, name, flip) {
  try {
   const f = RL12.FR[name], rows = f && f[3]; if (!rows || rows.length !== m.height || rows[0].length !== m.width) return;
   const x = m.getContext('2d'), im = x.getImageData(0, 0, m.width, m.height), d = im.data, w = m.width; let n = 0;
   for (let r = 0; r < m.height; r++) for (let q = 0; q < w; q++) { const i = (r * w + q) * 4; if (!d[i + 3]) continue; const ch = rows[r][flip ? w - 1 - q : q]; if (ch === '.' || ch === 'X' || ch === 'M' || ch === 'm' || ch === 'n') { d[i + 3] = 0; n++; } }
   if (n) { x.putImageData(im, 0, 0); L.grip = (L.grip || 0) + n; }
  } catch (e) { fail('grip', e); }
 }
 // crutch pixels (v646: C #9aa3ab, K #555555) painted over the body -> restored to the body underneath
 function moveCrutches(src, c) {
  const w = c.width, h = c.height;
  const a = src.getContext('2d').getImageData(0, 0, w, h).data, x = c.getContext('2d'), d = x.getImageData(0, 0, w, h).data;
  const isCr = i => (d[i] === 0x9a && d[i + 1] === 0xa3 && d[i + 2] === 0xab) || (d[i] === 0x55 && d[i + 1] === 0x55 && d[i + 2] === 0x55);
  const cols = [];
  for (let q = 0; q < w; q++) { let n = 0; for (let r = 0; r < h; r++) if (d[(r * w + q) * 4 + 3] && isCr((r * w + q) * 4) && (a[(r * w + q) * 4] !== d[(r * w + q) * 4] || a[(r * w + q) * 4 + 1] !== d[(r * w + q) * 4 + 1])) n++; if (n >= 8) cols.push(q); }
  if (!cols.length) return c;
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const o = out.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(c, 0, 0);
  const od = o.getImageData(0, 0, w, h), D = od.data;
  const solid = (q, r) => q >= 0 && q < w && D[(r * w + q) * 4 + 3] > 0;
  for (const q of cols) {
   const px = [];
   for (let r = 0; r < h; r++) { const i = (r * w + q) * 4; if (D[i + 3] && isCr(i) && (a[i] !== D[i] || a[i + 1] !== D[i + 1] || a[i + 2] !== D[i + 2] || a[i + 3] !== D[i + 3])) { px.push([r, D[i], D[i + 1], D[i + 2]]); D[i] = a[i]; D[i + 1] = a[i + 1]; D[i + 2] = a[i + 2]; D[i + 3] = a[i + 3]; } }
   L.crutch++;
  }
  o.putImageData(od, 0, 0);
  return out;
 }
 function hookAll() { try { hookEquip(); hookDraw(); } catch (e) { fail('hook', e); } }
 hookAll();
 let n = 0; const iv = setInterval(() => { hookAll(); if (++n > 20) clearInterval(iv); }, 300);
 setInterval(() => { try { tick(); } catch (e) { fail('tick', e); } }, 1000);
 setTimeout(tick, 400);
})();
