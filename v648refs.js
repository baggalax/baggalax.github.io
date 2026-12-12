/* v648refs.js - BAGGA LAX 1.7: STADIUM REFS (draw only).
 * Charlie: BEACH refs = bathing suit, no shirt. MOON refs = aliens. UNDERWORLD refs = red skin, same ref uniform.
 *   UNDERWATER refs = scuba gear + oxygen tank, and they SWIM around (swim animation) instead of walking.
 *   Only in games played on those stadiums (G.st28 = 'beach' | 'moon' | 'hell' | 'under'); every other stadium unchanged.
 *   Field games only (box games draw the box arena, not the stadium theme, so the box ref is unchanged).
 * How: the ref is still drawn by the same chain (v603ref sprite frames, v609box box ref, crease spot, flag throw).
 *   While drawRef runs, RL12.draw calls for the ref frames (ref603_* / refbx603_*) are swapped for a re-coloured copy of
 *   the SAME frame rows (same size, outline, scale), so field + box, facing left/right, all keep working.
 *   Underwater + moving: the frame is turned flat (belly down, head first, tank on top) and the run frames give the
 *   kicking legs; he floats a few px over his shadow with a slow bob and lets out a bubble now and then.
 * No ids / saves / net / rules touched. Kill switch (read live): window.__rl_no648refs = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.REF648) return;
 const off = () => !!(Wn.__rl_no648refs || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const LOG = { err: 0, lastErr: null, draws: 0, swim: 0, bakes: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v648refs', w, e); } catch (x) {} };
 const KINDS = { beach: 1, moon: 1, hell: 1, under: 1 };
 // field games only: the box rink draws its own arena (no stadium theme), so the box ref stays the normal box ref
 const kindNow = () => { const G = G0(); const k = G && !G.box601 && G.st28; return k && KINDS[k] ? k : null; };

 // skin tones per stadium (Z = highlight, S = base, s = shade), same 3-step ramp as RL12.SKIN
 const SK = {
  beach: ['#ffdcb6', '#f0c090', '#c99a68'],
  moon: ['#c8ff8a', '#86dc50', '#4f9e32'],
  hell: ['#ff7a5c', '#e0362c', '#a01c1a'],
  under: ['#ffdcb6', '#f0c090', '#c99a68']
 };
 // extra palette letters used by the new art (not in the RL12 palette)
 const EXT = {
  '1': '#ff4a3a', '2': '#b8261e', '3': '#ffe14a',            // beach trunks + waistband
  '4': '#050505', '5': '#ffffff', '6': '#c8ff8a',            // alien eyes, eye shine, antenna tip
  '7': '#9ff0ff', '8': '#3fb6d8', '9': '#ffcc33', '0': '#b8860b', // mask glass, glass shade, yellow tank/mask frame
  '+': '#9aa4ab', '-': '#ffd400', '=': '#c79a00'// valve grey, fins
  , '!': '#5a3a22', '$': '#ffcc33', '%': '#f4f4f4'                // beach: hair under the sun visor, visor band + brim, visor trim
 };

 const isShirt = ch => ch === 'W' || ch === 'v';
 function beltRow(rows) {
  let seen = false;
  for (let r = 0; r < rows.length; r++) {
   const row = rows[r];
   if (/[Wv]/.test(row)) { seen = true; continue; }
   if (seen && (row.match(/k/g) || []).length >= 5) return r;
  }
  return -1;
 }
 function firstRow(rows, re) { for (let r = 0; r < rows.length; r++) if (re.test(rows[r])) return r; return -1; }
 const setCh = (rows, r, q, ch) => { if (r < 0 || r >= rows.length || q < 0 || q >= rows[r].length) return; rows[r] = rows[r].slice(0, q) + ch + rows[r].slice(q + 1); };
 const padL = (rows, n) => rows.map(s => '.'.repeat(n) + s);
 const padT = (rows, n) => { const w = rows[0].length; const a = []; for (let i = 0; i < n; i++) a.push('.'.repeat(w)); return a.concat(rows); };
 // face: the front-most skin pixel of the head rows (sprites face right)
 function faceBox(rows) {
  const top = firstRow(rows, /[SZ]/);
  if (top < 0) return null;
  let r1 = top;
  while (r1 + 1 < rows.length && /[SZs]/.test(rows[r1 + 1]) && !/[Wv]/.test(rows[r1 + 1])) r1++;
  let right = -1;
  for (let r = top; r <= r1; r++) { const q = Math.max(rows[r].lastIndexOf('S'), rows[r].lastIndexOf('Z')); if (q > right) right = q; }
  return { top: top, bot: r1, right: right };
 }

 /* ---- per-stadium frame recolours (rows in, rows out; anchor shift returned) ---- */
 function vBeach(rows0) {
  const belt = beltRow(rows0), rows = rows0.slice();
  const out = rows.map((row, r) => {
   let s = '';
   for (let q = 0; q < row.length; q++) {
    const ch = row[q];
    let o = ch;
    if (belt >= 0 && r < belt && r > firstRow(rows0, /[Wv]/) - 1 && (isShirt(ch) || (ch === 'k' && /[Wv]/.test(row)))) o = row[q - 1] === 'o' ? 's' : 'S';   // bare chest (shade on the back edge)
    else if (r === belt) o = ch === 'k' ? '3' : ch;                                                 // yellow waistband
    else if (belt >= 0 && r > belt && r <= belt + 3) o = ch === 'X' ? '1' : ch === 'k' ? '2' : ch; // swim trunks
    else if (belt >= 0 && r > belt + 3) o = ch === 'X' ? 'S' : ch === 'k' ? (r === rows0.length - 2 || /k{4,}/.test(row) ? 's' : 'S') : ch; // bare legs + feet
    s += o;
   }
   return s;
  });
  // 1.6.2 (Charlie, Dec 10: 'sun visor for sure'): the black cap becomes a sun visor - hair on top, yellow band + brim
  if (!Wn.__rl_no648visor) {
   const top = firstRow(out, /k/), shirt = firstRow(out, /[Wv]/);
   let brim = -1; for (let r = top; r >= 0 && r < (shirt < 0 ? out.length : shirt); r++) if (/k/.test(out[r]) && /[sS]/.test(out[r])) { brim = r; break; }
   if (top >= 0 && brim > top) {
    for (let r = top; r <= brim; r++) out[r] = out[r].replace(/k/g, r < brim - 1 ? '!' : r === brim - 1 ? '$' : '$');
    if (brim - 1 > top) out[brim - 1] = out[brim - 1].replace(/\$(?=[^$]*$)/, '%');   // a white trim dot at the front of the band
   }
  }
  return { rows: out, dx: 0, dy: 0 };
 }
 function vSkinOnly(rows0) { return { rows: rows0.slice(), dx: 0, dy: 0 }; }
 function vMoon(rows0) {
  let rows = rows0.slice();
  // no cap: the cap becomes a bald green dome (highlight on the top front)
  const sh = firstRow(rows, /[Wv]/), f0 = faceBox(rows);
  for (let r = 0; r < (f0 ? f0.bot + 1 : sh); r++) {
   let s = '';
   const row = rows[r], lo = row.indexOf('o'), hi = row.lastIndexOf('o');
   for (let q = 0; q < row.length; q++) { const ch = row[q]; s += (ch === 'k' || ch === 'H' || ch === 'h' || ch === 'w') ? (r <= (f0 ? f0.top - 3 : 0) && q > (lo + hi) / 2 ? 'Z' : q <= lo + 2 ? 's' : 'S') : ch; }
   rows[r] = s;
  }
  const f = faceBox(rows) && f0;
  if (f) {   // big black almond eye at the front of the face, one shine pixel
   const ey = f.top, ex = f.right - 3;
   for (let q = ex - 1; q <= ex + 2; q++) { setCh(rows, ey - 1, q, '4'); setCh(rows, ey, q, '4'); }
   setCh(rows, ey + 1, ex, '4'); setCh(rows, ey + 1, ex + 1, '4'); setCh(rows, ey + 1, ex + 2, '4');
   setCh(rows, ey - 1, ex, '5');
   setCh(rows, ey + 3, ex + 1, 's');   // little mouth
  }
  // two antennae out of the top of the cap
  const top = firstRow(rows, /o/);
  const add = Math.max(0, 4 - top);
  if (add) rows = padT(rows, add);
  const t = top + add, row = rows[t], a = row.indexOf('o'), b = row.lastIndexOf('o');
  const xs = [a + 1, b - 1];
  for (const x of xs) {
   setCh(rows, t - 1, x, 'o'); setCh(rows, t - 2, x, 'o');
   setCh(rows, t - 3, x - 1, '6'); setCh(rows, t - 3, x, '6'); setCh(rows, t - 4, x - 1, 'o'); setCh(rows, t - 4, x, 'o');
   setCh(rows, t - 3, x - 2, 'o'); setCh(rows, t - 3, x + 1, 'o'); setCh(rows, t - 2, x - 1, '.' === rows[t - 2][x - 1] ? '.' : rows[t - 2][x - 1]);
  }
  return { rows: rows, dx: 0, dy: add };
 }
 function vUnder(rows0) {
  let rows = padL(rows0, 3);
  const f = faceBox(rows);
  if (f) {   // dive mask: yellow frame, blue glass over the eyes; regulator at the mouth
   const ey = f.top, ex0 = f.right - 4;
   for (let q = ex0; q <= f.right + 1; q++) { setCh(rows, ey - 1, q, q === f.right + 1 ? '.' : 'o'); setCh(rows, ey + 2, q, '9'); }
   for (let q = ex0; q <= f.right; q++) { setCh(rows, ey, q, q === ex0 ? '9' : q === f.right ? '9' : '7'); setCh(rows, ey + 1, q, q === ex0 ? '9' : q === f.right ? '9' : '8'); }
   setCh(rows, ey, ex0 + 1, '5');
   setCh(rows, ey - 1, ex0 - 1, 'o'); setCh(rows, ey, ex0 - 1, '4'); setCh(rows, ey + 1, ex0 - 1, '4');   // strap
   const my = Math.min(f.bot, ey + 3);
   setCh(rows, my, f.right + 1, '4'); setCh(rows, my, f.right + 2, 'o'); setCh(rows, my - 1, f.right + 1, 'o');   // regulator
  }
  // oxygen tank on the back (left side): yellow cylinder, grey valve on top
  const sh = firstRow(rows, /[Wv]/), belt = beltRow(rows);
  if (sh > 0 && belt > sh) {
   let back = 99;
   for (let r = sh; r <= belt; r++) { const q = rows[r].indexOf('o'); if (q >= 0 && q < back) back = q; }
   const x1 = back - 1, x0 = x1 - 2, y0 = sh - 2, y1 = belt + 1;
   for (let r = y0; r <= y1; r++) {
    setCh(rows, r, x0 - 1, 'o'); setCh(rows, r, x1 + 1, rows[r][x1 + 1] === '.' ? 'o' : rows[r][x1 + 1]);
    for (let q = x0; q <= x1; q++) setCh(rows, r, q, r === y0 || r === y1 ? 'o' : q === x0 ? '9' : q === x1 ? '0' : '9');
   }
   setCh(rows, y0 - 1, x0, 'o'); setCh(rows, y0 - 1, x0 + 1, '+'); setCh(rows, y0 - 1, x0 + 2, 'o');
   setCh(rows, y0 - 2, x0 + 1, 'o');
   setCh(rows, y0 + 2, x0 + 1, '5');
  }
  // fins on the feet: the shoe row becomes a long yellow fin pointing forward
  for (let r = rows.length - 1; r >= 0; r--) {
   const row = rows[r];
   if (/k{3,}/.test(row)) {
    const m = row.match(/k+/g) || [];
    let s = row;
    s = s.replace(/k/g, '-');
    const last = s.lastIndexOf('-');
    rows[r] = s;
    setCh(rows, r, last + 1, '-'); setCh(rows, r, last + 2, '='); setCh(rows, r, last + 3, 'o');
    if (r + 1 < rows.length) { const lb = rows[r + 1]; let s2 = lb; for (let q = last - 1; q <= last + 3; q++) if (q >= 0 && q < s2.length) s2 = s2.slice(0, q) + 'o' + s2.slice(q + 1); rows[r + 1] = s2; }
    void m;
    break;
   }
  }
  return { rows: rows, dx: 3, dy: 0 };
 }
 // flat swimmer: turn the (scuba) frame 90 deg clockwise -> head forward (right), belly down, tank on top
 function vSwim(rows0) {
  const u = vUnder(rows0), rows = u.rows, h = rows.length, w = rows[0].length;
  // crop empty rows at the top so the turned sprite has no empty tail
  let r0 = 0; while (r0 < h && !/[^.]/.test(rows[r0])) r0++;
  const src = rows.slice(r0), hh = src.length;
  const out = [];
  for (let c = 0; c < w; c++) { let s = ''; for (let r = 0; r < hh; r++) s += src[hh - 1 - r][c]; out.push(s); }
  // trim empty rows (top/bottom) of the turned sprite
  while (out.length && !/[^.]/.test(out[0])) out.shift();
  while (out.length && !/[^.]/.test(out[out.length - 1])) out.pop();
  return { rows: out, swim: true };
 }
 const VAR = { beach: vBeach, moon: vMoon, hell: vSkinOnly, under: vUnder };

 /* ---- bake (same pixel rules as RL12.bake: 1 px per letter, flip for facing) ---- */
 const KIT = { jersey: '#f4f4f4', trim: '#111111', helm: '#111111' };
 const cache = new WeakMap();
 function bake(kind, swim, fr, faceRight) {
  let m = cache.get(fr); if (!m) { m = {}; cache.set(fr, m); }
  const key = kind + (swim ? 'S' : '') + (faceRight ? 'R' : 'L');
  if (m[key]) return m[key];
  const v = swim ? vSwim(fr[3]) : VAR[kind](fr[3]);
  const rows = v.rows, h = rows.length, w = rows[0].length;
  const pal = Object.assign({}, RL12.palette(KIT, 0), EXT, { Z: SK[kind][0], S: SK[kind][1], s: SK[kind][2] });
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
   const ch = rows[r][q]; if (ch === '.' || !pal[ch]) continue;
   x.fillStyle = pal[ch]; x.fillRect(faceRight ? q : w - 1 - q, r, 1, 1);
  }
  let ax, ay;
  if (swim) { ax = Math.round(w / 2); ay = h; }
  else { const a0 = fr[0] + (v.dx || 0); ax = faceRight ? a0 : w - 1 - a0; ay = fr[1] + (v.dy || 0); }
  LOG.bakes++;
  return (m[key] = { c: c, ax: ax, ay: ay, w: w, h: h });
 }

 const T = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
 let cur = null;   // { kind, r, throwing } while drawRef runs
 function drawVariant(g, name, x, y, faceRight, o) {
  const k = cur.kind, fr = RL12.FR[name];
  if (!fr) return false;
  const moving = /_run\d$/.test(name);
  const swim = k === 'under' && moving && !cur.throwing;
  const b = bake(k, swim, fr, faceRight);
  x = Math.round(x); y = Math.round(y);
  if (!o || o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y, 9, 2); }
  let lift = 0;
  if (k === 'under') {   // floats over his shadow; slow bob
   const ph = (cur.r.x || 0) * .05;
   lift = Math.round((swim ? 5 : 2) + Math.sin(T() * 2.6 + ph) * 1.5);
   if (swim) LOG.swim++;
  }
  g.drawImage(b.c, x - b.ax, y - b.ay - lift);
  if (k === 'under') { const top = y - b.ay - lift; cur.bub = swim ? { x: faceRight ? x - b.ax + b.w - 3 : x - b.ax + 2, y: top + b.h - 4 } : { x: x + (faceRight ? 7 : -7), y: top + 9 }; }
  return true;
 }
 // bubbles: per ref, in his own scaled space, small + short-lived (never reach the HUD)
 function bubbleTick(r, wx, wy) {
  const t = T(), L = r.bub648 || (r.bub648 = []);
  if (!r.b648 || t - r.b648 > r.bn648) { r.b648 = t; r.bn648 = 1 + Math.random() * .9; L.push({ x: wx, y: wy, t: t, s: Math.random() < .4 ? 2 : 1 }); }
  if (L.length > 4) L.splice(0, L.length - 4);
 }
 function drawBubbles(r) {
  const t = T(), L = r.bub648 || [];
  for (let i = L.length - 1; i >= 0; i--) {
   const p = L[i], a = t - p.t;
   if (a > 1.3 || a < 0) { L.splice(i, 1); continue; }
   const bx = Math.round(p.x + Math.sin(a * 7 + p.x) * 1.2), by = Math.round(p.y - a * 14);
   g.fillStyle = 'rgba(210,245,255,' + (0.85 - a * .5).toFixed(2) + ')';
   g.fillRect(bx, by, p.s, p.s);
   if (p.s > 1) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(bx, by, 1, 1); }
  }
 }

 function install() {
  if (typeof RL12 === 'undefined' || !RL12.draw || typeof Wn.drawRef !== 'function') return false;
  const DR0 = Wn.drawRef;
  Wn.drawRef = function (r, throwing) {
   const k = !off() && r ? kindNow() : null;
   if (!k) return DR0.apply(this, arguments);
   const D0 = RL12.draw, R0 = Wn.rect;
   cur = { kind: k, r: r, throwing: !!throwing, bub: null };
   RL12.draw = function (gg, name, x, y, kit, faceRight, opts) {
    try { if (cur && /^ref(bx)?603_/.test(String(name)) && drawVariant(gg, name, x, y, faceRight, opts)) { LOG.draws++; return; } } catch (e) { fail('draw', e); }
    return D0.apply(this, arguments);
   };
   // the flag arm (white sleeve + skin hand rects): bare arm on the beach, stadium skin on the hand
   if (typeof R0 === 'function') Wn.rect = function (x, y, w, h, c) {
    if (c === '#f0c090') c = SK[k][1];
    else if (c === '#f2f2f2' && k === 'beach' && w === 1 && h === 7) c = SK.beach[1];
    return R0.call(this, x, y, w, h, c);
   };
   try { return DR0.apply(this, arguments); }
   finally {
    RL12.draw = D0; if (typeof R0 === 'function') Wn.rect = R0;
    try {
     const bb = cur && cur.bub;
     if (bb && typeof scaled12 === 'function') {
      const X = Math.round(r.x), Y = Math.round(r.y);
      scaled12(X, Y, () => { bubbleTick(r, bb.x, bb.y); drawBubbles(r); });
     }
    } catch (e) { fail('bub', e); }
    cur = null;
   }
  };
  return true;
 }
 try { if (!install()) { let n = 0; const iv = setInterval(() => { try { if (install() || ++n > 40) clearInterval(iv); } catch (e) { clearInterval(iv); fail('install', e); } }, 250); } } catch (e) { fail('install', e); }

 Wn.REF648 = { LOG: LOG, on: () => !off(), kind: kindNow, _bake: (k, sw, n, fr) => bake(k, sw, RL12.FR[n], fr).c };
})();
