/* v690num.js - BAGGA LAX 1.6.2 / 1.7 (Friday): PLAYER NUMBERS ON THE BACK OF EVERY UNIFORM.
 * Bug (Charlie): numbers were missing on the back of many uniforms.
 * Cause: v441num stamps the number only inside its own plain-uni bake (RL12.draw), and only on field back frames (d8N_*):
 *  - every SPECIAL KIT (kit.g27: Ghost white / skeleton, Good Stick, Veterans, Turkey Trotters, Gingerbread / Elves /
 *    WMB, mascot-logo kits ...) is skipped on purpose (only Ranked rk15* kits got one);
 *  - FITS (Ugly Sweater, FOA fits ...) are baked by v445fit through V17.bakeGear (v598num added Whale + Crown only);
 *  - BOX back frames (bx_d8N_*), the box goalie's back (bxgoalie_*_back) and the FOA faceoff crouch from behind (fo636N)
 *    never matched v441's /^d8N_/ test, so no box player, box goalie or FOA faceoff man had a number in ANY kit.
 * Fix (an outer layer, nothing underneath changes): wraps RL12.draw, V17.drawP and draw12ns. For a BACK frame it checks
 *  once (cached per frame / kit / side / skin / player) whether the layers below already drew a number (two offscreen test
 *  bakes, with and without a number). If not, it stamps the player's real game number (the one v441 / rosters use:
 *  pl.num -> gameNum15 -> jerseyNo) in v441's own 3x5 digit font, at v441's spot (numPos), on jersey pixels only, in v441's
 *  numColor for a plain team kit, or the best-contrast colour against the kit's real back pixels for a special kit / fit.
 *  Fronts, side views, diagonals and anything already numbered are untouched. Offline + online the same (drawing only).
 * Kill switch: window.__rl_no690num = true (read live).
 */
(function () {
 'use strict';
 const Wn = window;
 if (typeof RL12 === 'undefined' || !RL12.FR || !RL12.draw || !Wn.__rl4xx) return;
 const X = Wn.__rl4xx, FR = RL12.FR;
 const off = () => !!Wn.__rl_no690num || !!Wn.__rl_no4xxnum;
 const LOG = Wn.NUM690 = { stamps: 0, tests: 0, err: [], cache: null };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e)); };
 const BACK = /^(d8N_|bx_d8N_|bxgoalie_(kneel|stand)_back|fo636N$)/;
 const base = n => String(n).replace(/__w45$/, '');
 const isBack = n => BACK.test(base(n));

 // the player's real game number (same order as v441num numOf)
 function numOfPl(pl) {
  try {
   if (!pl) return null;
   let n = pl.num != null ? pl.num : pl.number != null ? pl.number : typeof gameNum15 === 'function' ? gameNum15(pl) : typeof jerseyNo === 'function' ? jerseyNo(pl) : null;
   n = String(n == null ? '' : n).replace(/\D/g, '');
   return n ? n.slice(-2) : null;
  } catch (e) { return null; }
 }
 function curNum() {
  try { const n = X.getNum && X.getNum(); if (n) return n; } catch (e) {}
  try { const p = Wn.__v17p; if (p && p.pl) return numOfPl(p.pl); } catch (e) {}
  return null;
 }

 /* colours (v441's rule) */
 const hex2 = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
 const rgb = h => { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
 const lumA = c => { const a = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
 const lum = h => lumA(rgb(h));
 const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
 const plainKit = k => !k.g27 && !k.fit45;
 function pickColor(kit, avgHex) {
  if (plainKit(kit) && X.numColor) { try { return X.numColor(kit); } catch (e) {} }
  const J = avgHex || kit.jersey || '#808080';
  if (lum(J) < .18) return con('#ffffff', J) >= con('#f2c230', J) ? '#ffffff' : '#f2c230';
  return con('#141418', J) >= 3.2 ? '#141418' : '#ffffff';
 }

 /* where the digits go, relative to the frame's anchor point */
 function spots(name, flip, num) {
  const b = base(name), f = FR[b]; if (!f) return null;
  const np = X.numPos(b); if (!np) return null;
  const rows = f[3], w = rows[0].length, F = np.fh === 5 ? X.F5 : X.F4, ds = String(num).split(''), tw = ds.length * 4 - 1;
  const cxs = flip ? w - 1 - np.cx : np.cx, x0 = Math.round(cxs - (tw - 1) / 2), ax = flip ? w - 1 - f[0] : f[0], out = [];
  ds.forEach((d, i) => { const g = F[d]; if (!g) return;
   for (let r = 0; r < np.fh; r++) for (let q = 0; q < 3; q++) if (g[r][q] === '1') {
    const sx = x0 + i * 4 + q, sy = np.r + r, oq = flip ? w - 1 - sx : sx, ch = rows[sy] && rows[sy][oq];
    if (ch === 'J' || ch === 'j') out.push([sx - ax, sy - f[1]]);
   } });
  return out;
 }
 // the box the number covers (for colour sampling), anchor-relative
 function box(name, flip) { return spots(name, flip, '88'); }

 /* the one-time test: did the layers below draw a number? + what colour is the back */
 const CACHE = new Map(); LOG.cache = CACHE;
 const CW = 128, AX = 64, AY = 100;
 let tc = null;
 function testCanvas() { if (!tc) { tc = document.createElement('canvas'); tc.width = CW; tc.height = CW; } const x = tc.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CW, CW); return x; }
 function withNum(n, fn) { let prev = null; try { prev = X.getNum(); } catch (e) {} try { X.setCur(n ? { num: n } : null); return fn(); } finally { try { X.setCur(prev ? { num: prev } : null); } catch (e) {} } }
 function decide(key, name, kit, flip, bake) {
  let d = CACHE.get(key); if (d) return d;
  if (CACHE.size > 4000) CACHE.clear();
  d = { stamp: false, col: null };
  try {
   LOG.tests++;
   const a = testCanvas(); withNum('88', () => bake(a)); const A = a.getImageData(0, 0, CW, CW).data.slice();
   const b = testCanvas(); withNum(null, () => bake(b)); const B = b.getImageData(0, 0, CW, CW).data;
   let diff = false; for (let i = 0; i < A.length; i += 4) if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2] || A[i + 3] !== B[i + 3]) { diff = true; break; }
   if (!diff) {
    const bx = box(name, flip) || []; let r = 0, g = 0, bl = 0, n = 0;
    for (const [dx, dy] of bx) { const X0 = AX + dx, Y0 = AY + dy; if (X0 < 0 || Y0 < 0 || X0 >= CW || Y0 >= CW) continue; const i = (Y0 * CW + X0) * 4; if (B[i + 3] < 128) continue; r += B[i]; g += B[i + 1]; bl += B[i + 2]; n++; }
    const avg = n ? '#' + hex2(r / n) + hex2(g / n) + hex2(bl / n) : null;
    d = { stamp: n > 0, col: pickColor(kit, avg) };
   }
  } catch (e) { fail('decide', e); d = { stamp: false, col: null }; }
  CACHE.set(key, d);
  return d;
 }
 const kitSig = k => { let uk = ''; try { uk = RL12.uniKey ? RL12.uniKey(k) : ''; } catch (e) {} return [k.jersey, k.trim, k.helm, k.shorts, k.g27, k.fit45, k.k21, k.mas660, uk].join(','); };
 function stamp(gx, name, x, y, flip, num, col, alpha) {
  const sp = spots(name, flip, num); if (!sp || !sp.length) return;
  const a0 = gx.globalAlpha; if (alpha != null) gx.globalAlpha = alpha;
  gx.fillStyle = col; for (const [dx, dy] of sp) gx.fillRect(x + dx, y + dy, 1, 1);
  gx.globalAlpha = a0; LOG.stamps++;
 }

 let depth = 0, busy = false;
 /* RL12.draw */
 const D0 = RL12.draw;
 RL12.draw = function (gx, name, x, y, kit, faceRight, opts) {
  const r = D0.apply(this, arguments);
  if (busy || depth || off() || !kit || !isBack(name) || !FR[name] || String(name).startsWith('prop_')) return r;
  try {
   const num = curNum(); if (!num) return r;
   const o = opts || {}, flip = !faceRight, sk = o.skin | 0;
   const key = 'D|' + name + '|' + (flip ? 'L' : 'R') + sk + '|' + kitSig(kit);
   const d = decide(key, name, kit, flip, c => { busy = true; try { D0.call(RL12, c, name, AX, AY, kit, faceRight, Object.assign({}, o, { shadow: false, alpha: undefined })); } finally { busy = false; } });
   if (d.stamp) stamp(gx, name, Math.round(x), Math.round(y), flip, num, d.col, o.alpha);
  } catch (e) { fail('draw', e); }
  return r;
 };
 /* V17.drawP (gear / fit path, in game) */
 function hookP() {
  if (!Wn.V17 || typeof V17.drawP !== 'function') return false;
  if (V17.drawP.__n690) return true;
  const P0 = V17.drawP;
  const P1 = function (gx, n, p, kit, faceRight) {
   let r;
   depth++; try { r = P0.apply(this, arguments); } finally { depth--; }
   if (!r || busy || depth || off() || !kit || !p || !isBack(n) || !FR[n]) return r;
   try {
    const num = curNum() || numOfPl(p.pl); if (!num) return r;
    const flip = !faceRight, pid = p.pl && p.pl.id || '';
    let sk = 0; try { sk = typeof skinOf === 'function' ? skinOf(p.pl) | 0 : 0; } catch (e) {}
    const key = 'P|' + n + '|' + (flip ? 'L' : 'R') + sk + '|' + pid + '|' + !!p.ns17 + '|' + kitSig(kit);
    const d = decide(key, n, kit, flip, c => { const x0 = p.x, y0 = p.y; busy = true; depth++; p.x = AX; p.y = AY; try { P0.call(V17, c, n, p, kit, faceRight); } finally { p.x = x0; p.y = y0; depth--; busy = false; } });
    if (d.stamp) stamp(gx, n, Math.round(p.x), Math.round(p.y), flip, num, d.col);
   } catch (e) { fail('drawP', e); }
   return r;
  };
  P1.__n690 = 1; V17.drawP = P1; return true;
 }
 /* draw12ns (no-stick bodies) */
 function hookNS() {
  if (typeof Wn.draw12ns !== 'function') return false;
  if (Wn.draw12ns.__n690) return true;
  const N0 = Wn.draw12ns;
  const N1 = function (name, x, y, kit, faceRight, skin, shadow) {
   let r;
   depth++; try { r = N0.apply(this, arguments); } finally { depth--; }
   if (busy || depth || off() || !kit || !isBack(name) || !FR[name] || typeof g === 'undefined') return r;
   try {
    const num = curNum(); if (!num) return r;
    const flip = !faceRight, pid = Wn.__v17p && Wn.__v17p.pl && Wn.__v17p.pl.id || '';
    const key = 'N|' + name + '|' + (flip ? 'L' : 'R') + (skin | 0) + '|' + pid + '|' + kitSig(kit);
    const d = decide(key, name, kit, flip, c => { const g0 = g; busy = true; depth++; g = c; try { N0.call(Wn, name, AX, AY, kit, faceRight, skin, false); } finally { g = g0; depth--; busy = false; } });
    if (d.stamp) stamp(g, name, Math.round(x), Math.round(y), flip, num, d.col);
   } catch (e) { fail('ns', e); }
   return r;
  };
  N1.__n690 = 1; Wn.draw12ns = N1; return true;
 }
 // stay the OUTERMOST layer of drawP / draw12ns (later add-ons may wrap on top: re-wrap, the __n690 mark stops doubles)
 hookP(); hookNS();
 let tries = 0; const iv = setInterval(() => { hookP(); hookNS(); if (++tries > 40) clearInterval(iv); }, 500);
 LOG.isBack = isBack; LOG.spots = spots;
})();
