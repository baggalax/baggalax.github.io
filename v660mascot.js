/* v660mascot.js - BAGGA LAX 1.6.2 / 1.7 (Friday + Chucks): TEAM MASCOTS - the engine.
 * Feature (Charlie, approved mock-ups in mascot2/): 27 mascot cards. Assign one to any team from the LOCKER ROOM; it then
 *   shows on that team everywhere: its card, the lobby (stop after COACH + CREW), the sideline in games (celebrates a win),
 *   and the team's PLAYERS wear the mascot head as a chest logo (front views) + a themed helmet decal (side views).
 * This file: the art + colour rules (an exact port of Chucks's teampal2 / decals / comp7 Python, data in v660mascotdata.js),
 *   the save (rl_mas660own), body / card / logo / decal renders, the player overlay (RL12.draw + lobbyHero), the sideline.
 *   UI (locker, assign, rename, pack, banners) is v661mascotui.js; the Yule Snatcher + Mr Bagga card are v662yule.js.
 * Rules kept: no logo or decal on no-team or ranked uniforms (only a kit that IS one of the team's own kits gets them);
 *   no logo on the mascot himself; online games show only YOUR side's mascot on the sideline; CPU + human the same.
 * NEXT UPDATE (Charlie, approved):
 *   - SIDELINE GOOD STICK LOGO. Was: the mascot by the bench in a Good Stick kit had a bare grey chest (only the lobby drew
 *     the round logo, v650). Now the sideline draws the same real logo (GS504 raster, gsChest spot, same gate: Good Stick
 *     released, a Good Stick kit, not a no-team fit), sized up with his chest on the wide bodies (Kragor). Kill __rl_no660gsside
 *   - MASCOT KIT (Charlie): in the lobby the mascot wears the kit the team's hero wears (UNI21.heroKit: alternates, holiday,
 *     no-team fits); his CARD always shows the team's home kit. Kills __rl_no660curkit / __rl_no660cardkit.
 *   - ONLINE OPPONENT LOGO. Was: in online / Locker League games the opponent's team showed the shield, because his mascot
 *     never left his phone. Now his lobby payload carries an additive 'mas' { k } (v661; the room server stores h17 / g17
 *     whole, older apps ignore it) and this phone uses it as HIS team logo: scoreboard, VS screen, field centre, his players'
 *     chest logo + helmet decal. Missing / unknown mascot (or a collab team) = the shield, as before. Kill __rl_no660net
 * Save: one NEW key rl_mas660own = { v, inv: {kind: n}, cards: [{ u, k, tid }], nm: {kind: name} }. The name matches
 *   v652keep's rl_*own rule, so a cloud load that lacks it gets it back. Nothing else is written.
 * Kill switch: window.__rl_no660mascot = true (read live: no mascots drawn anywhere, locker section hidden).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.MAS660 || !Wn.MAS660D) return;
 const DATA = Wn.MAS660D;
 const LOG = { err: [], draws: 0, ov: 0, bake: 0 };
 const fail = (w, e) => { if (LOG.err.length < 30) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 200)); };
 const off = () => !!(Wn.__rl_no660mascot || Wn.__rl_v124gb);
 const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

 /* ================= colour maths: exact port of logo64 / teampal2 (Python int() truncation, same float order) ================= */
 const hx = c => { const n = parseInt(String(c).slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
 const hexs = t => '#' + t.map(v => Math.max(0, Math.min(255, Math.trunc(v))).toString(16).padStart(2, '0')).join('');
 const mix = (a, b, t) => { const A = hx(a), B = hx(b); return hexs([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); };
 const lum = c => { const [r, g, b] = hx(c); return (.299 * r + .587 * g + .114 * b) / 255; };
 const dist = (a, b) => { const A = hx(a), B = hx(b), x = A[0] - B[0], y = A[1] - B[1], z = A[2] - B[2]; return Math.sqrt(x * x + y * y + z * z); };
 const bright = c => lum(c) > .45 ? c : mix(c, '#ffffff', .55);
 const car = c => { const [r, g, b] = hx(c); return b > 200 && r < 140 && g > 150; };
 const isHex = v => typeof v === 'string' && v.charAt(0) === '#';
 const rhe = v => { const f = Math.floor(v), d = v - f; return d > .5 ? f + 1 : d < .5 ? f : (f % 2 === 0 ? f : f + 1); };   // Python round()
 const getD = (o, k, d) => own(o, k) ? o[k] : d;
 const CT = DATA.CT;
 function teamPal(pal, k, c1, c2, avoid, body, main) {
  const bad = [avoid, body].filter(Boolean), ok = c => bad.every(x => dist(c, x) >= 110);
  const cands = ((!avoid || ok(c1)) ? [c1] : []).concat(avoid && car(avoid) ? ['#ffffff'] : []).concat([c2, '#ffffff', '#141418', '#ffd23a', '#ff3b30']);
  main = main || cands.find(ok) || '#ffffff';
  const sec = [c1, c2].find(c => c !== main && dist(c, main) >= 60) || (lum(main) < .5 ? '#ffffff' : '#141418');
  const fire = bright(lum(c1) >= lum(c2) ? c1 : c2);
  const T = { m: main, ms: mix(main, '#000000', .3), mh: mix(main, '#ffffff', .3), ml: mix(main, '#ffffff', .55),
   s: sec, ss: mix(sec, '#000000', .3), sh: mix(sec, '#ffffff', .3), f: fire, fl: mix(fire, '#ffffff', .6), fh: mix(fire, '#ffffff', .3) };
  if (lum(main) > .85) { T.ms = '#a8b0bc'; T.mh = '#ffffff'; T.ml = lum(sec) < .5 ? mix(sec, '#ffffff', .25) : '#b8c0cc'; }
  const dk = [mix(main, '#000000', .7), mix(sec, '#000000', .5)];
  T.mr = lum(main) >= .15 ? (lum(dk[1]) < lum(dk[0]) ? dk[1] : dk[0]) : mix(sec, '#000000', .35);
  const P = Object.assign({}, pal), MP = DATA.MAP[k] || {};
  for (const ch in MP) P[ch] = T[MP[ch]];
  for (const ch of getD(DATA.MUZ, k, 'u')) {
   if (own(P, ch) && own(P, 'F') && isHex(P[ch]) && Math.abs(lum(P[ch]) - lum(P.F)) < .15) P[ch] = lum(P.F) < .6 ? mix(P.F, '#ffffff', .6) : mix(P.F, '#000000', .35);
  }
  if (own(P, 'F')) for (const ch of getD(DATA.FEATK, k, 'ril')) {
   if (own(P, ch) && Math.abs(lum(P[ch]) - lum(P.F)) < CT) P[ch] = lum(P.F) < .5 ? mix(P.F, '#ffffff', .6) : mix(P.F, '#000000', .65);
  }
  return P;
 }
 function accent(kit, against, order) {
  for (const key of order || ['helm', 'gloves', 'trim', 'acc', 'jersey']) { const c = kit[key]; if (c && isHex(c) && dist(c, against) >= 110) return c; }
  return lum(against) < .5 ? '#ffffff' : '#141418';
 }
 const logoMain = (kit, ground) => lum(ground) < .75 ? '#ffffff' : accent(kit, ground);
 // DEC 13 (batch 2 b): helmet decals take the team's ALT colour (c2), else its main colour (c1), when it stands out on the
 // helmet and is not a plain grey / black / white; otherwise the old white / dark rule. Kill: window.__rl_no713alt
 const neutral = c => { const [r, g, b] = hx(c); return Math.max(r, g, b) - Math.min(r, g, b) < 36; };
 function altMain(c1, c2, helm, kit) {
  if (Wn.__rl_no713alt) return null;
  for (const c of [c2, c1, kit && kit.trim, kit && kit.acc]) if (c && isHex(c) && !neutral(c) && dist(c, helm) >= 120) return c;
  return null;
 }
 function decalRoles(c1, c2, helm, kit) {
  const main = altMain(c1, c2, helm, kit) || logoMain(kit, helm), T = teamPal({}, '_r', c1, c2, helm, null, main);
  if (lum(T.m) < .2) { T.mh = mix(T.m, '#ffffff', .4); T.ml = mix(T.m, '#ffffff', .6); T.ms = mix(T.m, '#ffffff', .18); }
  T.s = T.m; T.ss = T.ms; T.sh = T.mh; T.f = T.m; T.fh = T.ms; T.fl = T.ml;
  return T;
 }

 /* ================= pixel buffers (RGBA) ================= */
 const pbuf = (w, h) => ({ w, h, d: new Uint8ClampedArray(w * h * 4) });
 const rgbaOf = c => { if (isHex(c)) { const v = hx(c); return [v[0], v[1], v[2], 255]; } const m = /rgba\(([^)]*)\)/.exec(c || ''); if (m) { const v = m[1].split(',').map(Number); return [v[0] | 0, v[1] | 0, v[2] | 0, Math.trunc(v[3] * 255)]; } return [0, 0, 0, 0]; };
 const pget = (b, x, y) => { const i = (y * b.w + x) * 4; return [b.d[i], b.d[i + 1], b.d[i + 2], b.d[i + 3]]; };
 const pset = (b, x, y, p) => { const i = (y * b.w + x) * 4; b.d[i] = p[0]; b.d[i + 1] = p[1]; b.d[i + 2] = p[2]; b.d[i + 3] = p[3]; };
 const phex = p => hexs([p[0], p[1], p[2]]);
 const toCanvas = b => { const c = D.createElement('canvas'); c.width = b.w; c.height = b.h; if (b.w && b.h) c.getContext('2d').putImageData(new ImageData(b.d, b.w, b.h), 0, 0); return c; };
 const fromCanvas = c => { const b = pbuf(c.width, c.height); b.d.set(c.getContext('2d').getImageData(0, 0, c.width, c.height).data); return b; };

 /* ================= the chest logo (comp7.logo_render + head) ================= */
 const FEAT = 'ril';
 function featCells(rows, k) {
  const Hn = rows.length, Wd = rows[0].length, out = [], fk = k ? getD(DATA.FEATK, k, FEAT) : FEAT;
  const at = (x, y) => (y >= 0 && y < Hn && x >= 0 && x < Wd) ? rows[y][x] : null;
  for (let y = 0; y < Hn; y++) for (let x = 0; x < Wd; x++) {
   const c = rows[y][x];
   if (fk.indexOf(c) >= 0) { out.push([x, y]); continue; }
   if (c === 'o' && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => { const q = at(x + a, y + b); return q != null && q !== '.'; }) &&
    ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const q = at(x + a, y + b); return q != null && 'il'.indexOf(q) >= 0; })) out.push([x, y]);
  }
  return out;
 }
 function featColour(main, kit) {
  for (const key of ['jersey', 'helm', 'gloves', 'trim', 'acc']) { const c = (kit || {})[key]; if (c && isHex(c) && Math.abs(lum(c) - lum(main)) >= CT + .1 && dist(c, main) >= 110) return c; }
  return lum(main) < .5 ? '#ffffff' : '#1a1a22';
 }
 function surround(px, rows, cells, x, y) {
  const cnt = new Map();
  for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) {
   const X = x + dx, Y = y + dy;
   if ((dx || dy) && Y >= 0 && Y < rows.length && X >= 0 && X < rows[0].length && '.o'.indexOf(rows[Y][X]) < 0 && !cells.has(X + ',' + Y)) { const h = phex(pget(px, X, Y)); cnt.set(h, (cnt.get(h) || 0) + 1); }
  }
  let best = null, bn = 0; for (const [h, n] of cnt) if (n > bn) { best = h; bn = n; }
  return best;
 }
 const modeOf = arr => { const m = new Map(); for (const v of arr) m.set(v, (m.get(v) || 0) + 1); let b = null, n = 0; for (const [v, c] of m) if (c > n) { b = v; n = c; } return b; };
 function logoRender(rows, P, kit, k) {
  const pal = Object.assign({}, DATA.LPAL, P), h = rows.length, w = rows[0].length, px = pbuf(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = rows[y][x]; if (ch === '.') continue; pset(px, x, y, rgbaOf(pal[ch])); }
  const cl = featCells(rows, k), cells = new Set(cl.map(c => c[0] + ',' + c[1]));
  const G = (kit || {}).jersey;
  if (G && lum(G) < .75) {
   const lg = lum(G);
   const vals = Object.keys(kit).map(q => kit[q]).filter(isHex).concat(['#141418']);
   let dark = vals[0]; for (const v of vals) if (lum(v) < lum(dark)) dark = v;
   const opts = [P.F, dark, '#141418', '#ffffff'].filter(c => Math.abs(lum(c) - lg) >= .35);
   for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = pget(px, x, y); if (p[3] < 255 || rows[y][x] === 'o') continue;
    const hh = phex(p);
    if (Math.abs(lum(hh) - lg) < .35 && opts.length) { let best = opts[0]; for (const c of opts) if (Math.abs(lum(c) - lum(hh)) < Math.abs(lum(best) - lum(hh))) best = c; const v = hx(best); pset(px, x, y, [v[0], v[1], v[2], 255]); }
   }
   const fl = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] === 'F') fl.push(pget(px, x, y).join(','));
   const fcol = fl.length ? modeOf(fl) : null;
   const muz = getD(DATA.MUZ, k, 'u');
   for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (muz.indexOf(rows[y][x]) >= 0 && fcol && pget(px, x, y).join(',') === fcol) {
     const alt = opts.filter(o => hx(o).concat([255]).join(',') !== fcol);
     if (alt.length) { const v = hx(alt[0]); pset(px, x, y, [v[0], v[1], v[2], 255]); }
    }
   }
  }
  const fix = [];
  for (const [x, y] of cl) {
   const sc = surround(px, rows, cells, x, y) || P.F;
   if (Math.abs(lum(phex(pget(px, x, y))) - lum(sc)) < CT) fix.push([x, y, featColour(sc, kit)]);
  }
  for (const [x, y, c] of fix) { const v = hx(c); pset(px, x, y, [v[0], v[1], v[2], 255]); }
  return px;
 }
 function cropBox(b) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[(y * b.w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return pbuf(0, 0);
  const o = pbuf(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) pset(o, x, y, pget(b, x0 + x, y0 + y));
  return o;
 }
 // DEC 16 FIX (Charlie: "the duck's mouth is just a line, not connected"): the logo art keeps the old collar / neck outline
 // row under the head, one blank row below it (logo64 data: '.....ooooooo.....'), so every chest logo + team badge had a
 // loose black bar under the face. A thin bar (<= 2 rows) that hangs below a blank row is dropped. Kill __rl_no713tail
 function dropTail(b) {
  if (Wn.__rl_no713tail) return b;
  const rowHas = y => { for (let x = 0; x < b.w; x++) if (b.d[(y * b.w + x) * 4 + 3] > 0) return true; return false; };
  let started = false, gap = -1;
  for (let y = 0; y < b.h; y++) { const h = rowHas(y); if (h && !started) started = true; else if (!h && started) { gap = y; break; } }
  if (gap < 0) return b;
  let n = 0; for (let y = gap; y < b.h; y++) if (rowHas(y)) n++;
  if (n === 0 || n > 2) return b;
  const o = pbuf(b.w, b.h); o.d.set(b.d); for (let y = gap; y < b.h; y++) for (let x = 0; x < b.w; x++) o.d[(y * b.w + x) * 4 + 3] = 0;
  return o;
 }
 function scaleN(b, s) { const o = pbuf(b.w * s, b.h * s); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) pset(o, x, y, pget(b, Math.floor(x / s), Math.floor(y / s))); return o; }
 const LOGOC = new Map();
 // comp7.home_logo (Chucks, final): a coloured (home) jersey gets the EXACT pixel map of the approved AWAY logo, recoloured by
 // role only - main fill white, other fills light grey, muzzle / beak / bill a third shade, features + inner lines the team's
 // dark colour, outline unchanged. Nothing dropped or snapped.
 const HOME_WHITE = '#ffffff', HOME_GREY = '#dde3e9', HOME_MUZ = '#c8d0d8', HOMEDARK = { snake: 'aL' };
 // TONE-ON-TONE (Charlie, approved): main fill ~38% darker than the jersey (45% lighter on a dark jersey), secondary halfway
 // back to the jersey, muzzle / beak a light tint, features + inner lines in the team's darkest colour (near-black if that is
 // too close to the main fill), outline kept.
 function homeLogo(k, c1, c2, away, J) {
  const m = DATA.M[k], rows = m.logo, P = teamPal(m.pal, k, c1, c2, away.jersey, null, logoMain(away, away.jersey));
  let dark = lum(c2) < lum(c1) ? c2 : c1; const feat = getD(DATA.FEATK, k, FEAT), muz = getD(DATA.MUZ, k, 'u');
  const main = P.F;   // tone-on-tone: no 'biggest fill goes white' fallback any more (Chucks, final)
  const T_MAIN = lum(J) > .3 ? mix(J, '#000000', .38) : mix(J, '#ffffff', .45), T_SEC = mix(T_MAIN, J, .3), T_MUZ = mix(J, '#ffffff', .55);
  if (dist(dark, T_MAIN) < 60) dark = '#0d0d0d';
  const hd = HOMEDARK[k] || '';   // Mossy: hood markings + tongue in the team dark so the hood pattern reads on white
  const Q = {}; for (const r of rows) for (const ch of r) if ('.o'.indexOf(ch) < 0) Q[ch] = (feat.indexOf(ch) >= 0 || hd.indexOf(ch) >= 0) ? dark : (P[ch] === main ? T_MAIN : muz.indexOf(ch) >= 0 ? T_MUZ : T_SEC);
  const pal = Object.assign({}, DATA.LPAL, P, Q), h = rows.length, w = rows[0].length, px = pbuf(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = rows[y][x]; if (ch !== '.') pset(px, x, y, rgbaOf(pal[ch])); }
  const aw = logoRender(rows, P, away, k), OC = hx(DATA.LPAL.o), dk = hx(dark);
  for (const [x, y] of featCells(rows, k)) { const a = pget(aw, x, y); pset(px, x, y, (a[0] === OC[0] && a[1] === OC[1] && a[2] === OC[2]) ? [OC[0], OC[1], OC[2], 255] : [dk[0], dk[1], dk[2], 255]); }
  return px;
 }
 function headLogo(k, c1, c2, kit, away) {   // comp7.head: the chest logo at SC (2) logo px per art px, cropped
  const home = lum(kit.jersey) < .75;
  away = away || { jersey: '#f4f4f4', trim: c1, helm: c1, shorts: '#f4f4f4' };
  const key = k + '|' + c1 + c2 + '|' + (home ? 'H' + kit.jersey + JSON.stringify(away) : JSON.stringify(kit));
  if (LOGOC.has(key)) return LOGOC.get(key);
  const m = DATA.M[k];
  const raw = home ? homeLogo(k, c1, c2, away, kit.jersey) : logoRender(m.logo, teamPal(m.pal, k, c1, c2, kit.jersey, null, logoMain(kit, kit.jersey)), kit, k);
  const b = scaleN(cropBox(dropTail(raw)), DATA.SC);
  LOGOC.set(key, b); return b;
 }

 /* ================= helmet decals (decals.decal + comp7.side patterns) ================= */
 function fillHoles(b) {   // decals._fill: an enclosed transparent pixel takes its neighbours' most common colour
  const fix = [];
  for (let y = 1; y < b.h - 1; y++) for (let x = 1; x < b.w - 1; x++) {
   if (pget(b, x, y)[3] !== 0) continue;
   const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, q]) => pget(b, x + a, y + q));
   if (nb.every(n => n[3])) { const keys = nb.map(n => n.join(',')); fix.push([x, y, modeOf(keys).split(',').map(Number)]); }
  }
  for (const [x, y, c] of fix) pset(b, x, y, c);
  return b;
 }
 const DECC = new Map();
 function decalImg(k, c1, c2, helm, kit) {
  const key = k + '|' + c1 + c2 + helm + '|' + JSON.stringify(kit);
  if (DECC.has(key)) return DECC.get(key);
  const rows = DATA.dec[k]; if (!rows) return null;
  const T = decalRoles(c1, c2, helm, kit), ol = lum(T.ss) > .12 ? mix(T.ss, '#000000', .5) : '#0a0a0e';
  const inner = (lum(T.m) < .2 && (k === 'phoenix' || k === 'lion')) ? mix(T.m, '#ffffff', .45) : ol;
  const C = { m: T.m, h: T.mh, l: T.ml, s: T.ms, O: ol, I: inner, W: '#ffffff' };
  const b = pbuf(rows[0].length, rows.length);
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') pset(b, x, y, rgbaOf(C[r[x]])); });
  fillHoles(b); DECC.set(key, b); return b;
 }
 const PATC = new Map();
 function patternImg(k, c1, c2, helm, kit) {   // full-helmet: Mossy scales, Larry bumps, Tad hexes, Zippy stripes (anchored at the idle frame's 0,0)
  const key = k + '|' + c1 + c2 + helm + '|' + JSON.stringify(kit);
  if (PATC.has(key)) return PATC.get(key);
  const p = DATA.pat[k]; if (!p) return null;
  const T = decalRoles(c1, c2, helm, kit), sub = v => v === '#0a0a0a' ? helm : v === '#010000' ? T.m : v;
  const C = {};
  for (const ch in p.leg) { const L = p.leg[ch]; C[ch] = L[0] === 'col' ? sub(L[1]) : mix(sub(L[1]), sub(L[2]), L[3]); }
  if (k === 'hornet') { const col = T.m; C.b = lum(col) > .3 ? mix(col, '#000000', .45) : mix(col, '#ffffff', .35); }
  const b = pbuf(p.rows[0].length, p.rows.length);
  p.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') pset(b, x, y, rgbaOf(C[r[x]])); });
  PATC.set(key, b); return b;
 }
 function wordImg(text, col, shadow, px, gap) {   // decals.word
  px = px || 2; gap = gap == null ? 1 : gap;
  const lw = 3 * px + gap, w = text.length * lw - gap, b = pbuf(w + 1, 5 * px + 1);
  for (const [dx, c] of [[1, shadow], [0, col]]) {
   const v = rgbaOf(c);
   for (let i = 0; i < text.length; i++) { const f = DATA.FONT[text[i]] || '000000000000000'; for (let j = 0; j < 15; j++) if (f[j] === '1') { const x = dx + i * lw + (j % 3) * px, y = dx + Math.floor(j / 3) * px; for (let a = 0; a < px; a++) for (let q = 0; q < px; q++) if (x + a < b.w && y + q < b.h) pset(b, x + a, y + q, v); } }
  }
  return b;
 }

 /* ================= teams ================= */
 const Tm = tid => { try { const t = typeof T === 'function' ? T(tid) : null; return t && t.id === tid ? t : (t || null); } catch (e) { return null; } };
 const okHex = v => /^#[0-9a-fA-F]{6}$/.test(String(v || ''));
 function teamCols(tid) { const t = Tm(tid); return t && okHex(t.c1) ? [t.c1, okHex(t.c2) ? t.c2 : '#141418'] : ['#8c9298', '#5c6268']; }
 function kitOf(tid, k) { try { if (Wn.UNI21X && UNI21X.kitOf) { const x = UNI21X.kitOf(tid, k); if (x && x.jersey) return x; } } catch (e) {} try { if (Wn.UNI21 && UNI21.kitOf) { const x = UNI21.kitOf(tid, k); if (x && x.jersey) return x; } } catch (e) {} const [c1, c2] = teamCols(tid); return k ? { jersey: '#f4f4f4', trim: c1, helm: c1, shorts: '#f4f4f4' } : { jersey: c1, trim: c2, helm: c1 }; }
 function curK(tid) { try { return Wn.UNI21 && UNI21.savedK ? UNI21.savedK(tid) | 0 : 0; } catch (e) { return 0; } }
 function teamKits(tid) {
  const out = [];
  for (let i = 0; i < 9; i++) { try { if (i && Wn.UNI21 && UNI21.has && !UNI21.has(tid, i)) continue; } catch (e) {} const k = kitOf(tid, i); if (k) out.push(k); }
  return out;
 }
 const sameKit = (a, b) => !!(a && b && String(a.jersey).toLowerCase() === String(b.jersey).toLowerCase() && String(a.helm).toLowerCase() === String(b.helm).toLowerCase() && String(a.trim).toLowerCase() === String(b.trim).toLowerCase() && (a.g27 || '') === (b.g27 || ''));
 const TUC = new Map();
 // a NO-TEAM uniform (any team fit: Face Off Academy region kits, the sweater, the crown, the whale and any future one - they
 // all carry kit.fit45) or a RANKED uniform (g27 'rk15...'): never a mascot logo / decal. Detected from the flags, no list.
 const noTeamKit = kit => !!(kit && (kit.fit45 || kit.noTeam || /^rk15/.test(String(kit.g27 || ''))));
 const isCollab = tid => { const t = Tm(tid); return !!(t && (t.lg === 'COLLAB' || t.era === 'COLLAB')); };
 function teamUniform(tid, kit) {   // only the team's OWN kits get the logo / decal (not ranked, no-team or custom uniforms)
  if (!kit || !tid || noTeamKit(kit) || isCollab(tid)) return false;
  const key = tid + '|' + kit.jersey + kit.helm + kit.trim + (kit.g27 || '');
  if (TUC.has(key)) return TUC.get(key);
  let r = false; try { r = teamKits(tid).some(k => sameKit(k, kit)); } catch (e) {}
  if (Wn.RK15 && RK15.TIERS) try { for (const t of RK15.TIERS) if (String(kit.jersey).toLowerCase() === String(t.M).toLowerCase() && String(kit.helm).toLowerCase() === String(t.D).toLowerCase()) r = false; } catch (e) {}
  TUC.set(key, r); return r;
 }

 /* ================= the save ================= */
 const KEY = 'rl_mas660own';
 const J = s => { try { return JSON.parse(s); } catch (e) { return null; } };
 let S = null;
 function store() {
  if (S) return S;
  let v = null; try { v = J(localStorage.getItem(KEY)); } catch (e) {}
  if (!v || typeof v !== 'object') v = {};
  // names are per ASSIGNED card (Charlie): { u, k, tid, nm?, ty? }; the old global rename map (nm) is dropped (no-op migration)
  S = { v: 2, inv: v.inv && typeof v.inv === 'object' ? v.inv : {}, cards: Array.isArray(v.cards) ? v.cards.filter(c => c && DATA.M[c.k] && c.tid) : [], seq: v.seq | 0 };
  for (const c of S.cards) { if (typeof c.nm !== 'string' || !c.nm) delete c.nm; if (typeof c.ty !== 'string' || !c.ty) delete c.ty; }
  for (const k in S.inv) if (!DATA.M[k] || !(S.inv[k] > 0)) delete S.inv[k];
  return S;
 }
 function save() { try { localStorage.setItem(KEY, JSON.stringify(store())); } catch (e) { fail('save', e); } try { if (Wn.acct23 && acct23.dirty) acct23.dirty(); } catch (e) {} }
 // a cloud load (acct23) can replace localStorage under us: re-read when the key text changes
 let lastTxt = null;
 setInterval(() => { try { const t = localStorage.getItem(KEY); if (t !== lastTxt) { lastTxt = t; S = null; TCACHE.clear(); } } catch (e) {} }, 1500);
 const TCACHE = new Map();
 function grant(k, n) { const s = store(); s.inv[k] = (s.inv[k] | 0) + (n || 1); save(); }
 const stackN = k => store().inv[k] | 0;
 const owned = k => stackN(k) > 0 || store().cards.some(c => c.k === k);
 function cardOfTeam(tid) { if (!tid) return null; const s = store(); return s.cards.find(c => c.tid === tid) || null; }
 function assign(k, tid) {   // one card leaves the stack, tagged with the team; a mascot already on that team goes back to its stack
  const s = store(); if ((s.inv[k] | 0) < 1 || !tid) return false;
  const was = s.cards.findIndex(c => c.tid === tid);
  if (was >= 0) { const o = s.cards[was]; s.inv[o.k] = (s.inv[o.k] | 0) + 1; s.cards.splice(was, 1); }
  s.inv[k]--; if (s.inv[k] <= 0) delete s.inv[k];
  s.cards.push({ u: 'm' + (++s.seq), k: k, tid: tid }); save(); TCACHE.clear(); return true;   // a new copy starts with the default name + team type
 }
 function withdraw(u) {
  const s = store(), i = s.cards.findIndex(c => c.u === u); if (i < 0) return false;
  const c = s.cards[i]; s.cards.splice(i, 1); s.inv[c.k] = (s.inv[c.k] | 0) + 1; save(); TCACHE.clear(); return true;
 }
 const NM_RX = /[^A-Z0-9 .'\-]/g;
 const nameOf = k => DATA.names[k][1];   // the default name (stacks are never renamed)
 function rename() { return false; }     // old global rename: no-op (names live on assigned cards now)
 const NM_MAX = 14, TY_MAX = 12;
 const cardName = c => (c && c.nm) || nameOf(c.k), cardType = c => (c && c.ty) || typeOf(c.k);
 // name + team type of one ASSIGNED copy. Empty = back to the default. Returns '' or the reason it was refused.
 function setCard(u, nm, ty) {
  const s = store(), c = s.cards.find(q => q.u === u); if (!c) return 'NOT ASSIGNED';
  const clean = (v, mx) => String(v || '').toUpperCase().replace(/\s+/g, ' ').trim();
  nm = clean(nm); ty = clean(ty);
  if (nm && !new RegExp('^[A-Z0-9][A-Z0-9 .\'\\-]{0,' + (NM_MAX - 1) + '}$').test(nm)) return 'NAME: LETTERS, NUMBERS, SPACE . \' - (UP TO ' + NM_MAX + ')';
  if (ty && !new RegExp('^[A-Z0-9][A-Z0-9 .\'\\-]{0,' + (TY_MAX - 1) + '}$').test(ty)) return 'TEAM: LETTERS, NUMBERS, SPACE . \' - (UP TO ' + TY_MAX + ')';
  try { const f = Wn.ED31 && ED31.nameProblem; if (f) { const w = (nm && f(nm)) || (ty && f(ty)); if (w) return w; } } catch (e) {}
  if (!nm || nm === nameOf(c.k)) delete c.nm; else c.nm = nm;
  if (!ty || ty === typeOf(c.k)) delete c.ty; else c.ty = ty;
  save(); return '';
 }
 // HAMMERHEADS is swapped to CONNECTICUT by the game's text filter: show SHARKS
 const typeOf = k => k === 'hammerhead' ? 'SHARKS' : DATA.type[k];
 const rarOf = k => DATA.rar[k] || 'COMMON';
 const label = (k, n, ty) => (n || nameOf(k)) + ' (' + (ty || typeOf(k)) + ')';

 /* ================= the mascot's body (RL12 frame + bake, the way Chucks's mock-ups were rendered) ================= */
 const KEEP = new Set(DATA.KEEP), PALS = new Map();
 const rgbaS = (c, a) => { const [r, g, b] = hx(c); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; };
 function bodyFor(k, c1, c2, jerseys) {   // gen26: rows + palette of mascot k for team colours c1/c2 (jerseys = the team's kit jerseys)
  const key = k + '|' + c1 + '|' + c2 + '|' + jerseys.join(',');
  let o = PALS.get(key); if (o) return o;
  const m = DATA.M[k], pal = m.pal; let rows = m.team, P = teamPal(pal, k, c1, c2);
  if (k === 'tox') { const s1 = hx(c1).reduce((a, b) => a + b, 0), s2 = hx(c2).reduce((a, b) => a + b, 0), f = bright(s1 >= s2 ? c1 : c2); P.U = rgbaS(mix(f, '#ffffff', .15), 0.58); P.N = rgbaS(mix(f, '#ffffff', .45), 0.48); }
  if (KEEP.has(k)) {
   const R = rows.map(r => r.split('')), Hh = R.length, Ww = R[0].length;
   const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => x + a >= 0 && x + a < Ww && y + b >= 0 && y + b < Hh && 'JjW'.indexOf(R[y + b][x + a]) >= 0);
   for (let y = 0; y < Hh; y++) for (let x = 0; x < Ww; x++) { const c = R[y][x]; if (own(pal, c) && isHex(pal[c]) && near(x, y) && jerseys.some(j => dist(pal[c], j) < 60)) R[y][x] = 'Y'; }
   rows = R.map(r => r.join(''));
   const y3 = mix(pal.F, '#000000', .3), Y = !jerseys.some(j => dist(y3, j) < 60) ? y3 : mix(pal.F, '#000000', .45);
   P = Object.assign({}, pal, { Y: Y });
  } else if (k === 'rocket') P = Object.assign({}, pal, { L: P.L, d: P.d });
  // DEC 17 FIX (Charlie: "Mossy is missing a neck"): MOSSY's art had only his forked tongue between his head and the collar
  // (2 transparent rows), so a gap showed under his head everywhere his body is drawn (lobby stop, sideline, card, reel).
  // Those rows are now his neck in his own colours (outline, shade, body) with the tongue still on top. Kill __rl_no713mossy
  if (k === 'snake' && !Wn.__rl_no713mossy && rows[10] === '........L........' && rows[11] === '.......L.L.......') {
   rows = rows.slice(); rows[10] = '.....ofFLFfo.....'; rows[11] = '.....ofLFLfo.....';
  }
  // DEC 17 (Charlie): FROSTBITE (mammoth) had see-through pixels beside his trunk between head and collar: a solid neck
  // in his own colours there, trunk + tusks kept on top. Kill __rl_no713mammoth
  if (k === 'mammoth' && !Wn.__rl_no713mammoth && rows[10] === 'oi.....oFo.....io' && rows[11] === '.......ooo.......') {
   rows = rows.slice(); rows[10] = 'oi..ofFoFoFfo..io'; rows[11] = '....ofFoooFfo....';
  }
  o = { rows: rows, pal: P, id: 'mas660_' + k + '_' + (PALS.size + 1) };
  if (m.anim) o.anim = m.anim;
  PALS.set(key, o); return o;
 }
 const BASEB = { id: null };
 function hookG27() {   // re-wrapped whenever another add-on replaces RL12.g27 (checked before every bake)
  if (typeof RL12 === 'undefined') return false;
  if (RL12.g27 && RL12.g27.__m660) return true;
  const prev = RL12.g27;
  const f = function (kit, ch) {
   if (kit && typeof kit.g27 === 'string' && kit.g27.indexOf('mas660|') === 0) {
    const pid = kit.g27.split('|')[1], o = PALID.get(pid);
    if (o && own(o.pal, ch)) return o.pal[ch];
    const og = kit.__g27o;
    if (og && prev) { const a = [].slice.call(arguments); a[0] = Object.assign({}, kit, { g27: og }); if (typeof a[5] === 'string' && a[5].indexOf('mas660') === 0) a[5] = 'bench_m660:' + a[5]; return prev.apply(this, a); }   // the kit painters see a FRONT view (same as the players' bench / lobby frames)
    return null;
   }
   return prev ? prev.apply(this, arguments) : null;
  };
  f.__m660 = 1; RL12.g27 = f; return true;
 }
 const PALID = new Map();
 function bakeRows(fid, rows, kit, palObj) {
  hookG27();
  if (!RL12.FR[fid]) RL12.FR[fid] = [7, rows.length - 1, null, rows];
  PALID.set(palObj.id, palObj);
  const k2 = Object.assign({}, kit, { g27: 'mas660|' + palObj.id + '|' + (kit.g27 || ''), __g27o: kit.g27 || null });
  LOG.bake++;
  return RL12.bake(fid, k2, false, 0);
 }
 const jerseysOf = tid => { const a = []; for (const k of teamKits(tid)) if (k.jersey && a.indexOf(k.jersey) < 0) a.push(k.jersey); return a; };
 // the mascot in a team's kit (frame i of his lobby animation, or the still)
 function body(k, tid, kit, frame) {
  try {
   if (!tid) {   // no team: his base colours
    const m = DATA.M[k], o = { id: 'mas660_' + k + '_base', pal: m.pal };
    return bakeRows('mas660b_' + k + (frame != null && m.anim && k === 'phoenix' ? '_a' + frame : ''), m.base, { jersey: m.basecol, trim: '#ffffff', helm: m.basecol }, o);
   }
   const [c1, c2] = teamCols(tid), o = bodyFor(k, c1, c2, jerseysOf(tid));
   kit = kit || kitOf(tid, curK(tid));
   const rows = frame != null && o.anim ? o.anim[frame % o.anim.length] : o.rows;
   const fid = o.id + (frame != null && o.anim ? '_a' + (frame % o.anim.length) : '');
   if (kit && kit.fit45 && Wn.V445 && V445.bakeFit) {   // a NO-TEAM uniform: the mascot wears it too (no mascot logo on him anyway)
    const key = fid + '|fit|' + kit.fit45 + kit.jersey + kit.helm + kit.trim; if (FITC.has(key)) return FITC.get(key);
    hookG27(); if (!RL12.FR[fid]) RL12.FR[fid] = [7, rows.length - 1, null, rows]; PALID.set(o.id, o);
    const k2 = Object.assign({}, kit, { g27: 'mas660|' + o.id + '|' + (kit.g27 || ''), __g27o: kit.g27 || null });
    let c = null;
    // baked under a FRONT-view alias (bench_m660:...) so the fit draws its front art (the FA monogram, collar, hem) exactly
    // like the players' bench / lobby frames; the alias frames are removed again right after (kill __rl_no660fitfront)
    const fn = Wn.__rl_no660fitfront ? fid : 'bench_m660:' + fid, tmp = fn !== fid && !RL12.FR[fn];
    if (tmp) RL12.FR[fn] = RL12.FR[fid];
    try { c = V445.bakeFit(fn, k2, false, 0, {}, true, true); } catch (e) { fail('fit', e); }
    finally { if (tmp) { delete RL12.FR[fn]; delete RL12.FR[fn + '__w45']; } }
    if (c) { FITC.set(key, c); return c; }
   }
   return bakeRows(fid, rows, kit, o);
  } catch (e) { fail('body', e); return null; }
 }
 const FITC = new Map();
 // GOOD STICK kits (collab): the players' big front view leaves the chest grey and v504gs draws the round logo over it at
 // the finer pixel size. The mascot in that kit gets the same logo at the same spot (his jersey rows, same rule as v504 plan()).
 function gsChest(k, tid, kit, frame) {
  try {
   if (!kit || (kit.g27 !== 'gscH' && kit.g27 !== 'gscA') || !Wn.GS504 || Wn.__rl_no504gs || Wn.__rl_no501gsc || Wn.__rl_v124gb || Wn.__rl_no660gs) return null;
   const [c1, c2] = teamCols(tid), o = bodyFor(k, c1, c2, jerseysOf(tid));
   const rows = frame != null && o.anim ? o.anim[frame % o.anim.length] : o.rows, w = rows[0].length;
   const isJ = ch => ch === 'J' || ch === 'j';
   let top = -1; for (let r = 0; r < rows.length && top < 0; r++) if (rows[r].indexOf('J') >= 0) top = r;
   if (top < 0) return null;
   const run = r => { const a = []; for (let q = 0; q < w; q++) if (isJ(rows[r][q])) a.push(q); return a; };
   let cs = run(top), cx = Math.round((cs[0] + cs[cs.length - 1]) / 2);
   if (cs[cs.length - 1] - cs[0] + 1 !== cs.length) { const c2r = run(top + 1); if (c2r.length) cx = Math.round((c2r[0] + c2r[c2r.length - 1]) / 2); }
   const HUGE = ['.LLL.', 'LLLWL', 'LWLLL', '.LLL.'];
   if (!HUGE.every((row, dr) => [...row].every((c, dq) => c === '.' || isJ((rows[top + 1 + dr] || '')[cx - 2 + dq])))) return null;
   return { cx: cx + .5, cy: top + 3, d: 4.4 };
  } catch (e) { fail('gsChest', e); return null; }
 }
 function gsLogoDraw(gg, L, x0, y0, sc) {   // x0 / y0: where art pixel (0, 0) lands; sc: screen px per art pixel
  try {
   let rr = 1; try { rr = Math.max(1, Math.abs(gg.getTransform().a) || 1); } catch (e) {} const n = Math.round(L.d * sc), lc = (GS504.logoFine && GS504.logoFine(n * rr)) || GS504.logoRaster(n);
   if (!lc) return;
   const s0 = gg.imageSmoothingEnabled; gg.imageSmoothingEnabled = false;
   gg.drawImage(lc, Math.round(x0 + L.cx * sc - n / 2), Math.round(y0 + L.cy * sc - n / 2), n, n);
   gg.imageSmoothingEnabled = s0;
  } catch (e) { fail('gsLogo', e); }
 }
 const animN = k => (DATA.M[k].anim || []).length;
 // Ferno's fire / Tox's fog: Chucks's lobby GIF timing (110 ms / 160 ms a frame), in the team's colours
 const FRMS = { phoenix: .11, tox: .16 };
 function animFrame(k, t) { const n = animN(k), d = FRMS[k]; if (!n || !d) return null; t = t != null ? t : (typeof menuT === 'number' ? menuT : performance.now() / 1000); return Math.floor(t / d) % n; }
 function effKit(tid) {   // the kit the team wears right now in the lobby (a no-team fit included), else its saved kit
  // Charlie (Pittsburgh in HALLOWEEN, mascot in the plain kit): the lobby hero wears UNI21.heroKit(0, tid) (alternates,
  // holiday, no-team fits, ranked unis); lobbyKit() is only the bare team colours. The mascot now wears the hero's kit.
  // Kill __rl_no660curkit = the old rule.
  try { if (!Wn.__rl_no660curkit && Wn.UNI21 && UNI21.on && UNI21.on() && UNI21.heroKit) { const k = UNI21.heroKit(0, tid); if (k && k.jersey) return tag(k, tid); } } catch (e) {}
  try { if (typeof lobbyTeam === 'function' && lobbyTeam() === tid && typeof lobbyKit === 'function') { const k = lobbyKit(tid); if (k && k.jersey) return k; } } catch (e) {}
  return kitOf(tid, curK(tid));
 }
 function lobbyArt(ma) { try { const tid = ma.tid; return body(ma.k, tid, tid ? effKit(tid) : null, animFrame(ma.k)); } catch (e) { fail('lobbyArt', e); return null; } }
 function fxData(ma) {
  const r = rarOf(ma.k), t = Tm(ma.tid);
  return { name: label(ma.k, ma.n, ma.ty), rar: [r, r === 'LEGENDARY' ? '#ffcc33' : r === 'RARE' ? '#5ab8ff' : '#c9d6d9'], collab: false, role: 'MASCOT' + (t ? ' - ' + String(t.name || ma.tid).toUpperCase() : ''), stats: [], abil: ['NO BOOSTS. CHEERS HIS TEAM ON THE SIDELINE.'], kind: 'MASCOT' };
 }

 /* ================= the card (purple + gold, name big, (TEAM TYPE) small, rarity label) ================= */
 let CREWB = null;
 function crewBase() {
  if (CREWB) return CREWB;
  const tmp = D.createElement('div'); tmp.innerHTML = V17.cardHtml('crew_oc_0'); const el = tmp.firstElementChild; el.classList.remove('k604');
  CREWB = K604.specOf(el); return CREWB;
 }
 const GOLD = ['#ffcc33', '#2a0b48', '#a67a12'];
 // Charlie: a mascot's CARD always shows him in ONE uniform (the team's home kit, e.g. Bodie in teal), whatever the team wears
 // now; only the in-team drawings (lobby stop, sideline, game) follow the team's current kit. Kill __rl_no660cardkit = old.
 const cardKit = tid => kitOf(tid, Wn.__rl_no660cardkit ? curK(tid) : 0);
 function cardSpec(k, tid, nm) {
  const [c1, c2] = tid ? teamCols(tid) : [DATA.M[k].basecol, '#ffffff'], t = tid ? Tm(tid) : null;
  const f752 = Wn.MAS752 && Wn.CREW751 && MAS752.fig(k, tid || null, tid ? cardKit(tid) : null, null), art = f752 ? CREW751.hiOf(f752) : body(k, tid || null, tid ? cardKit(tid) : null);
  return Object.assign({}, crewBase(), { pal: 'MAS', bpal: 'MAS', first: nm || nameOf(k), last: '', pos: 'MAS', label: rarOf(k) + ' MASCOT',
   ab: tid ? String((t && (t.abbr || t.name)) || tid).toUpperCase().slice(0, 4) : 'NO TEAM', num: null, c1: c1, c2: c2, banner: GOLD, dark: ['#4b1d86', '#14052a'],
   halo: '#b98cff', artedge: '#ffd24a', ring: '#e2ad1c', tags: [], art: art, artFeet: 1, artKey: null, kind: 'mascot', sil: false });
 }
 function subText(c, ty) {   // (TEAM TYPE) small under the name (Chucks's m3page sub())
  const x = c.getContext('2d'); let sv;
  try { sv = (0, eval)('g'); Wn.__m660g = x; (0, eval)('g = window.__m660g');
   const z = c.width / 120; x.save(); x.scale(z, z); const parts = ty.match(/.{1,6}/g) || [], w = parts.reduce((a, q) => a + textW(q, 1), 0); let xx = Math.round((120 - w) / 2);
   for (const q of parts) { text(q, xx, 110, 1, '#e6d8ff'); xx += textW(q, 1); } x.restore();
  } catch (e) { fail('sub', e); } finally { Wn.__m660g = sv; try { (0, eval)('g = window.__m660g'); } catch (e) {} }
  return c;
 }
 const CARDC = new Map();
 function cardCanvas(k, tid, name, ty) {
  const nm = name || nameOf(k), tt = ty || typeOf(k), key = k + '|' + (tid || '') + '|' + nm + '|' + tt + '|' + (tid ? JSON.stringify(cardKit(tid)) : '');
  if (CARDC.has(key)) return CARDC.get(key);
  let c = null, sp = null;
  try { sp = cardSpec(k, tid, nm); c = subText(K604.draw(sp), '(' + tt + ')'); } catch (e) { fail('card', e); }
  if (c && (!Wn.MAS752 || Wn.__rl_no752 || sp && sp.art && sp.art.hi && !sp.art.wait)) CARDC.set(key, c);   // the old art while the new one loads is never kept
  return c;
 }
 const URLC = new Map();
 function cardUrl(k, tid, name, ty) { const c = cardCanvas(k, tid, name, ty); if (!c) return ''; let u = URLC.get(c); if (!u) { u = c.toDataURL(); URLC.set(c, u); } return u; }
 const LZ = new Map; let lzn = 0, lzt = 0;
 function urlIf(k, tid, name, ty) { const c = CARDC.get(k + '|' + (tid || '') + '|' + (name || nameOf(k)) + '|' + (ty || typeOf(k)) + '|' + (tid ? JSON.stringify(cardKit(tid)) : '')); return c ? URLC.get(c) || '' : ''; }
 function lzRun() {   // one card, then let the screen move; the ones he can see first
  try {
   const L = [...document.querySelectorAll('img[data-lz]')]; if (!L.length) { LZ.clear(); return; }
   const H = innerHeight, vis = L.find(e => { const r = e.parentNode.getBoundingClientRect(); return r.width && r.bottom > -40 && r.top < H + 40; }), e = vis || L[0], a = LZ.get(+e.dataset.lz); LZ.delete(+e.dataset.lz); e.removeAttribute('data-lz');
   if (a) e.src = cardUrl(a[0], a[1], a[2], a[3]); e.style.opacity = 1; lzt = setTimeout(lzRun, vis ? 24 : 90);
  } catch (er) { fail('lz', er); }
 }
 const RCLS = { COMMON: 'c', RARE: 'r', LEGENDARY: 'l' };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
 function cardHtml(k, tid, extra) {   // the game's own card shine (v605): c common soft white, r rare ice-blue, l legendary gold + glow
  extra = extra || {};
  // Dec 24 (Charlie: 'locker room is worse'): the locker room asks for 27 mascot cards at once - they open empty and fill in one at a time. Kill: __rl_no1224mlz
  let u0 = '', lz = ''; if (extra.lazy && !Wn.__rl_no1224mlz) { u0 = urlIf(k, tid, extra.name, extra.ty); if (!u0) { LZ.set(++lzn, [k, tid, extra.name, extra.ty]); lz = ' data-lz="' + lzn + '" style="opacity:0;transition:opacity .15s"'; u0 = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; clearTimeout(lzt); lzt = setTimeout(lzRun, 60); } } else u0 = cardUrl(k, tid, extra.name, extra.ty);
  return '<div class="c17 k604 k604' + RCLS[rarOf(k)] + ' k604v mas660c' + (extra.cls ? ' ' + extra.cls : '') + '" data-k604="mas660" data-mk="' + k + '"' + (extra.u ? ' data-mu="' + esc(extra.u) + '"' : '') +
   ' aria-label="' + esc(label(k, extra.name, extra.ty) + ' - ' + rarOf(k) + ' MASCOT') + '"><img class="k604i" alt=""' + lz + ' src="' + u0 + '">' + (extra.badge ? '<b class="mas660n">' + esc(extra.badge) + '</b>' : '') + '</div>';
 }

 /* ================= which team a kit belongs to ================= */
 const KTAG = new WeakMap();
 function tag(kit, tid) { try { if (kit && typeof kit === 'object' && tid) KTAG.set(kit, tid); } catch (e) {} return kit; }
 function wrapUni() {
  const U = Wn.UNI21; if (!U || U.__m660) return !!U;
  for (const fn of ['kitOf']) if (typeof U[fn] === 'function') { const f0 = U[fn]; U[fn] = function (tid) { return tag(f0.apply(this, arguments), tid); }; }
  if (typeof U.gameKits === 'function') { const g0 = U.gameKits; U.gameKits = function (user, opp) { const r = g0.apply(this, arguments); try { tag(r[0], user); tag(r[1], opp); } catch (e) {} return r; }; }
  if (typeof U.heroKit === 'function') { const h0 = U.heroKit; U.heroKit = function (i, tid) { return tag(h0.apply(this, arguments), tid); }; }
  U.__m660 = 1; return true;
 }
 if (typeof Wn.lobbyKit === 'function') { const lk0 = Wn.lobbyKit; Wn.lobbyKit = function (tid) { return tag(lk0.apply(this, arguments), tid); }; }
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const isOnline = G => !!(G && (G.meta && G.meta.online || G.online || (G.g17 && G.g17.online)));
 // published mascots of another player's team (their profile / Locker League view): set by v661 from what they sent
 const PUB = { tid: null, card: null, active: false, at: 0 };
 function mascotFor(tid, opts) {   // the card shown on team tid right now, or null
  if (off() || !tid) return null;
  if (PUB.active && performance.now() - (PUB.at || 0) < 600) return PUB.tid === tid ? PUB.card : null;   // another player's profile: only what THEY published
  const G = G0();
  if (G && isOnline(G) && !(opts && opts.lobby) && (scr() === 'play' || scr() === 'pregame' || scr() === 'paused' || G.started || gameScr()) && tid !== G.user) return opts && opts.side ? null : netCard(G, tid);   // online: your side + the opponent's logo from his payload
  { const gc = ghCard(tid); if (gc) return opts && opts.side ? null : gc; }   // 1.7 (v681 ghost teams): a ghost shows its owner's published mascot, like a real online opponent
  return cardOfTeam(tid);
 }
 // every in-game screen (game.js GAME_SCREENS: faceoff, live, banner, defense, qbreak, final...): was only play / pregame /
 // paused, so during live play the online rule did not apply at all
 const gameScr = () => { try { return typeof GAME_SCREENS !== 'undefined' && GAME_SCREENS.includes(scr()); } catch (e) { return false; } };
 // the opponent's mascot as he sent it (G.meta.lob17[1].mas = { k }); only a known mascot kind, never on a collab team
 const NETC = new WeakMap();
 function netCard(G, tid) {
  try {
   if (Wn.__rl_no660net || !G || !tid || tid !== G.opp || tid === G.user || isCollab(tid)) return null;
   const p = G.meta && Array.isArray(G.meta.lob17) ? G.meta.lob17[1] : null, m = p && p.mas, k = m && typeof m.k === 'string' ? m.k : null;
   if (!k || !Object.prototype.hasOwnProperty.call(DATA.M, k)) return null;
   let c = NETC.get(G); if (!c || c.k !== k || c.tid !== tid) { c = { u: 'net660', k: k, tid: tid }; NETC.set(G, c); }
   return c;
  } catch (e) { fail('net', e); return null; }
 }
 // 1.7 (v681): a Locker League GHOST team (SZ_REG[tid].gh681.mas = the owner's published { k }); only a known mascot kind, never a collab team
 const GHC = new Map();
 function ghCard(tid) {
  try {
   const t = typeof SZ_REG !== 'undefined' && SZ_REG[tid], m = t && t.gh681 && t.gh681.mas, k = m && typeof m.k === 'string' ? m.k : null;
   if (!k || Wn.__rl_no681ghost || !Object.prototype.hasOwnProperty.call(DATA.M, k) || isCollab(tid)) return null;
   const key = tid + '|' + k; let c = GHC.get(key); if (!c) { c = { u: 'gh681', k: k, tid: tid }; GHC.set(key, c); }
   return c;
  } catch (e) { fail('gh', e); return null; }
 }
 const BCH = { t: 0, h: null };
 function bctOver(t) {   // a box card team built on box team t is the team on screen -> that card team
  try {
   if (!t || Wn.__rl_no713bct || typeof SZ_REG === 'undefined') return t;
   const s = scr(); if (s !== 'menu' && s !== 'gear17' && s !== 'card28') return t;
   const tn = performance.now(); if (!(BCH.t > tn - 120)) { BCH.t = tn; BCH.h = heroTid(); }
   const h = BCH.h; if (!h || h === t) return t;
   const ht = SZ_REG[h]; return ht && ht.bct612 && ht.szBase === t ? h : t;
  } catch (e) { return t; }
 }
 function tidOfKit(kit) {
  if (!kit) return null;
  const G = G0();
  if (G && kit === G.uk) return G.user;
  if (G && kit === G.ok) return isOnline(G) ? (netCard(G, G.opp) ? G.opp : null) : G.opp;
  if (KTAG.has(kit)) return bctOver(KTAG.get(kit));
  if (G && G.uk && sameKit(kit, G.uk) && (scr() === 'play' || scr() === 'paused')) return G.user;
  if (G && G.ok && sameKit(kit, G.ok) && (scr() === 'play' || scr() === 'paused') && (!isOnline(G) || netCard(G, G.opp))) return G.opp;
  return null;
 }

 /* ================= player overlay: chest logo (front frames) + helmet decal (side frames), 5 overlay px per sprite px ================= */
 const K = DATA.K;
 const frameKind = n => /^a442_/.test(n) && !Wn.__rl_no713dodge ? (/^a442_rb/.test(n) ? 'side' : /^a442_fb/.test(n) ? 'front' : /^a442_(nb|bb)/.test(n) ? 'back' : 'none') : /d8N|_N_|back|^bx_d8N/.test(n) ? 'back' : /^(bench|lobby|bx_lobby|bx_bench|d8S_|bx_d8S_)|stand_front|kneel_front|coach_/.test(n) || (/^bxgoalie_kd\d/.test(n) && !Wn.__rl_no713kd) ? 'front' : /^(prop_|ref|f14_N|f14_Q|bxf14_N)/.test(n) ? 'none' : 'side';
 const GEO = new Map();
 const scaleDown = (b, s) => { const o = pbuf(b.w / s, b.h / s); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) pset(o, x, y, pget(b, x * s, y * s)); return o; };
 function chestBox(g0, JS) {   // box goalie torso: the J/j run through the centre column, from the jersey top down
  JS = JS || 'Jj'; const rows = g0.rows, cx = Math.floor(g0.w / 2); let y0 = -1, y1 = -1, x0 = 1e9, x1 = -1;
  for (let y = 0; y < rows.length; y++) {
   const r = rows[y]; if (JS.indexOf(r[cx]) < 0) { if (y0 >= 0) break; continue; }
   let a = cx, b = cx; while (a - 1 >= 0 && JS.indexOf(r[a - 1]) >= 0) a--; while (b + 1 < r.length && JS.indexOf(r[b + 1]) >= 0) b++;
   if (b - a + 1 < 9) { if (y0 >= 0) break; continue; }
   if (y0 < 0) y0 = y; y1 = y; x0 = Math.min(x0, a); x1 = Math.max(x1, b);
  }
  if (y0 < 0) return null;
  return { w: x1 - x0 + 1, h: y1 - y0 + 1, cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2, y0: y0 };
 }
 function geo(n) {   // helmet bbox (Hhw), first jersey row, chest centre column of frame n
  if (GEO.has(n)) return GEO.get(n);
  const f = RL12.FR[n], rows = f && f[3]; if (!rows) return null;
  let hx0 = 1e9, hy0 = 1e9, top = -1;
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = r[x]; if ('Hhw'.indexOf(c) >= 0) { if (x < hx0) hx0 = x; if (y < hy0) hy0 = y; } if (top < 0 && c === 'J') top = y; } });
  let cx = null;
  if (top >= 0) { const r = rows[top + 1] || rows[top]; const xs = []; for (let x = 0; x < r.length; x++) if (r[x] === 'J' || r[x] === 'j') xs.push(x); if (xs.length) cx = Math.floor((xs[0] + xs[xs.length - 1]) / 2); }
  let face = null; for (let y = 0; y < rows.length && face == null; y++) if (/[SZs]/.test(rows[y])) face = y;
  const o = { rows, w: rows[0].length, h: rows.length, hx0: hx0 < 1e9 ? hx0 : null, hy0: hy0 < 1e9 ? hy0 : null, top, cx, face };
  GEO.set(n, o); return o;
 }
 function put(dst, src, ox, oy, mask) {   // comp4.put: paste src at (ox, oy), clipped to mask(x, y)
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
   const X = ox + x, Y = oy + y; if (X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue;
   const p = pget(src, x, y); if (!p[3] || !mask(X, Y)) continue;
   pset(dst, X, Y, p);
  }
 }
 const charMask = (g0, chars) => (X, Y) => { const r = g0.rows[Math.floor(Y / K)]; const c = r && r[Math.floor(X / K)]; return !!c && c !== '.' && (chars == null || chars.indexOf(c) >= 0); };
 function flipB(b) { const o = pbuf(b.w, b.h); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) pset(o, b.w - 1 - x, y, pget(b, x, y)); return o; }
 // NICHOLAS CLAUSE (Santa, v631art): his suit replaces the jersey letters with private palette letters. Charlie (round 3):
 // the mascot logo goes on his chest like everyone else, OVER the outfit and UNDER the beard. Letters are found from the
 // palette by colour (suit red / shade / edge, beard white / grey). Kill __rl_no660santa (= the old rule: no logo on him).
 let SANTA = null;
 function santaChars() {
  if (SANTA) return SANTA;
  const sv = Wn.__rl_no631suit; let P; Wn.__rl_no631suit = true;   // the suit's own (red) colours, not the team's
  try { P = RL12.palette({ jersey: '#888888', trim: '#ffffff', helm: '#888888', shorts: '#888888' }, 0); } finally { Wn.__rl_no631suit = sv; }
  const suit = [], beard = [];
  for (const ch in P) { if (ch.length !== 1 || ch.charCodeAt(0) < 0xE000) continue; const c = String(P[ch]).toLowerCase(); if (c === '#d61f2c' || c === '#9a1420' || c === '#d61f2b') suit.push(ch); else if (c === '#f6f7f9' || c === '#d6dde6') beard.push(ch); }
  return (SANTA = { suit: suit.join(''), beard: beard.join('') });
 }
 function tilePat(b, P, ox, oy, mask) {   // the wrap pattern repeated over every helmet pixel of this frame (any view)
  for (let Y = 0; Y < b.h; Y++) for (let X = 0; X < b.w; X++) {
   if (!mask(X, Y)) continue;
   const px = ((X - ox) % P.w + P.w) % P.w, py = ((Y - oy) % P.h + P.h) % P.h, q = pget(P, px, py); if (q[3]) pset(b, X, Y, q);
  }
 }
 const OVC = new Map();
 function overlay(k, tid, kit, n, flip) {   // a W*5 x H*5 canvas, or null
  const kk = k + '|' + tid + '|' + n + '|' + (flip ? 1 : 0) + '|' + kit.jersey + kit.helm + kit.trim + (kit.acc || '') + (kit.gloves || '');
  if (OVC.has(kk)) return OVC.get(kk);
  let out = null;
  try {
   const santa = /~x631[a-z]*c/.test(n) && !Wn.__rl_no660santa;
   const kind = frameKind(n), g0 = geo(n);
   // Santa: his frame is the base frame padded (hat rows on top, a column each side): the chest is placed from the BASE frame, shifted
   const gs = santa && kind === 'front' ? geo(n.slice(0, n.indexOf('~'))) : g0, oX = gs === g0 ? 0 : Math.round((g0.w - gs.w) / 2) * K, oY = gs === g0 ? 0 : (g0.h - gs.h) * K;
   if (g0 && kind !== 'none' && (kind !== 'back' || !Wn.__rl_no713back)) {
    const [c1, c2] = teamCols(tid), b = pbuf(g0.w * K, g0.h * K);
    const kitP = {}; for (const q of ['jersey', 'trim', 'helm', 'shorts', 'acc', 'gloves']) if (kit[q]) kitP[q] = kit[q];
    if (kind === 'front' && gs && gs.top >= 0 && gs.cx != null) {
     const aw = kitOf(tid, 1), awP = {}; for (const q of ['jersey', 'trim', 'helm', 'shorts', 'acc', 'gloves']) if (aw && aw[q]) awP[q] = aw[q];
     let L = headLogo(k, c1, c2, kitP, awP), x, y;
     const cb = /^bxgoalie_(.*front|kd\d)/.test(n) ? chestBox(gs) : null;
     if (cb) {   // BOX GOALIES (Charlie): the same logo, a whole-number nearest-neighbour scale-up that fills the goalie chest
      const raw = { w: L.w / DATA.SC, h: L.h / DATA.SC }, fr = Wn.__rl_no713gksz ? 1 : .62, sN = Math.max(DATA.SC, Math.floor(Math.min(cb.w * K * fr / raw.w, cb.h * K * fr / raw.h)));   // DEC 13 (bug 4): ~60 % of the chest, not wall to wall (kill __rl_no713gksz)
      if (sN !== DATA.SC) L = scaleN(scaleDown(L, DATA.SC), sN);
      x = rhe(cb.cx * K - L.w / 2) + oX; y = rhe(cb.cy * K - L.h / 2) + oY;
      if (!Wn.__rl_no660boxhi) y = cb.y0 * K + oY;   // Charlie: on the UPPER chest, just below the collar (top flush with the shoulder row)
     } else {
      x = rhe((gs.cx + .5) * K - L.w / 2) + oX; y = rhe((gs.top + 3) * K - L.h / 2) + oY;
      // BOX skaters (Charlie: 'too low'): the box body has a taller chest + belt, so the logo hangs onto the belt. Its top sits
      // flush with the shoulder row under the collar instead (field players unchanged). Kill __rl_no660boxhi
      if (/^bx_/.test(n) && !Wn.__rl_no660boxhi) y = gs.top * K + oY;
     }
     // DEC 16 FIX (Charlie video): the lobby lifts / drops every row above its 'cut' line (breathe, v579 settle) while the rows
     // below stay, so a chest logo that straddled that line tore in two and the collar / chin guard slid over its top (box
     // skaters: logo top on the first jersey row = above the cut). The logo now sits wholly on one side of the line: on the
     // chest just under it (skaters) or wholly above it (box goalies, whose chest rides with the head). Kill __rl_no713cut
     if (!Wn.__rl_no713cut && /^(bench_|lobby_|bx_lobby|bx_bench|bxgoalie_stand)/.test(n)) {   // lobby hero frames only (games have no cut line)
      const fF = RL12.FR[n], cr = fF ? Math.max(1, fF[1] - 12) * K + oY : null;
      if (cr != null && y < cr && y + L.h > cr) y = cb ? (cr - L.h >= cb.y0 * K + oY ? cr - L.h : cr) : cr; }
     if (flip) x = g0.w * K - x - L.w;
     const m0 = charMask(g0, null), BD = santa ? santaChars().beard : '', m = BD ? (X, Y) => { const r = g0.rows[Math.floor(Y / K)], c = r && r[Math.floor(X / K)]; return m0(X, Y) && BD.indexOf(c) < 0; } : m0, mf = flip ? (X, Y) => m(g0.w * K - 1 - X, Y) : m;   // Santa: the beard stays on top
     put(b, L, x, y, mf); out = b;
     // DEC 13 (batch 2 a): WRAP decals (snake scales, Larry bumps, Tad hexes, Zippy stripes) cover the helmet in front views
     // too (lobby + game), under the chest logo's own pixels. Kill: window.__rl_no713wrap
     if (DATA.pat[k] && !Wn.__rl_no713wrap && g0.hx0 != null) {
      const P = patternImg(k, c1, c2, kitP.helm || kit.helm, kitP), gi = geo('idle'), hm0 = charMask(g0, 'Hhw');
      if (P) { const pb = pbuf(b.w, b.h); tilePat(pb, P, (g0.hx0 - gi.hx0) * K, (g0.hy0 - gi.hy0) * K, flip ? (X, Y) => hm0(g0.w * K - 1 - X, Y) : hm0); for (let i = 3; i < b.d.length; i += 4) if (b.d[i]) { pb.d[i - 3] = b.d[i - 3]; pb.d[i - 2] = b.d[i - 2]; pb.d[i - 1] = b.d[i - 1]; pb.d[i] = b.d[i]; } out = pb; }
     }
    } else if (kind === 'back' && g0.hx0 != null && !Wn.__rl_no713back) {
     // DEC 13 FIX (bug 5): players seen from BEHIND (d8N / d8NE run + idle + cradle frames, box bx_d8N) had no logo at all,
     // so a player running up the field lost his team mark. The helmet decal now sits on the back / back-side of the
     // shell (clipped to the helmet, never on the stick). Kill: window.__rl_no713back
     const hm = charMask(g0, 'Hhw'); let x1 = -1, y1 = -1;
     g0.rows.forEach((r, y) => { for (let q = 0; q < r.length; q++) if ('Hhw'.indexOf(r[q]) >= 0) { if (q > x1) x1 = q; if (y > y1) y1 = y; } });
     const hcx = (g0.hx0 + x1 + 1) / 2 * K, hcy = (g0.hy0 + y1 + 1) / 2 * K;
     // DEC 17 (Charlie): no side decal / word on the BACK of the helmet - only a whole-helmet WRAP covers it (back included)
     if (DATA.pat[k] && DATA.TEXTDEC.indexOf(k) < 0) {
      const gi = geo('idle'), P = patternImg(k, c1, c2, kit.helm, kitP); if (P) { tilePat(b, P, (g0.hx0 - gi.hx0) * K, (g0.hy0 - gi.hy0) * K, hm); out = b; }
     }
     if (out && flip) out = flipB(out);
    } else if (kind === 'side' && g0.hx0 != null) {
     const gi = geo('idle'), dx = (g0.hx0 - gi.hx0) * K, dy = (g0.hy0 - gi.hy0) * K, helm = kit.helm, hm0 = charMask(g0, 'Hhw');
     // box helmets (ears + cage at face height): the decal stays on the shell above the face, never on an ear or the cage
     const fr = /^bx/.test(n) ? g0.face : null, hm = fr != null ? (X, Y) => Y < fr * K && hm0(X, Y) : hm0;
     if (DATA.TEXTDEC.indexOf(k) >= 0) {
      const T = decalRoles(c1, c2, helm, kitP), w = wordImg(String(DATA.type[k]), T.m, mix(helm, '#000000', .4));
      let x = DATA.WPOS[0] + dx; const y = DATA.WPOS[1] + dy;
      if (flip) x = g0.w * K - x - w.w;
      put(b, w, x, y, flip ? (X, Y) => hm(g0.w * K - 1 - X, Y) : hm); out = b;
     } else {
      const P = DATA.pat[k] ? patternImg(k, c1, c2, helm, kitP) : null;
      if (P) { if (Wn.__rl_no713wrap) put(b, P, dx, dy, hm); else tilePat(b, P, dx, dy, hm); }
      else { const d = decalImg(k, c1, c2, helm, kitP); if (d) put(b, d, DATA.DPOS[0] + dx, DATA.DPOS[1] + dy, hm); }
      out = flip ? flipB(b) : b;
     }
    }
   }
   // frame VARIANTS other add-ons draw (Santa / NICHOLAS CLAUSE suit + hat, beard, elf ears, winter hats...): the mascot art only
   // goes where the variant still shows the plain uniform / helmet of the base frame - never over the added art. A variant
   // with a different size is skipped cleanly. Greg's big body (~x636) is its own frame: its own geometry is used as is.
   if (out && n.indexOf('~') > 0 && n.indexOf('~x636') < 0 && !santa && !/^a442_/.test(n)) {
    const bn = n.slice(0, n.indexOf('~')), bf = RL12.FR[bn] && RL12.FR[bn][3], vr = RL12.FR[n][3];
    if (bf && (bf.length !== vr.length || bf[0].length !== vr[0].length) && !Wn.__rl_no713pad && vr.length >= bf.length && vr[0].length >= bf[0].length) {
     // DEC 13 FIX (batch 2 e): a helmet item / hat variant is the base frame PADDED (rows on top, a column each side), so its
     // size differs - the logo + decal used to be dropped for it ('an item removes the jersey logo'). Now the base frame's
     // overlay is placed at the padding offset and kept only where the variant still shows the plain uniform / helmet.
     // Kill: window.__rl_no713pad
     const ob = overlay(k, tid, kit, bn, flip), oX = Math.round((vr[0].length - bf[0].length) / 2), oY = vr.length - bf.length;
     if (!ob) out = null;
     else {
      const bb = fromCanvas(ob), nb = pbuf(vr[0].length * K, vr.length * K), W0 = vr[0].length;
      for (let y = 0; y < bb.h; y++) for (let x = 0; x < bb.w; x++) {
       const p0 = pget(bb, x, y); if (!p0[3]) continue;
       const sxB = Math.floor(x / K), sy = Math.floor(y / K), bx0 = flip ? bf[0].length - 1 - sxB : sxB;   // base column in art space
       const vx = bx0 + oX, vy = sy + oY; if (vr[vy] == null || vr[vy][vx] !== bf[sy][bx0]) continue;
       const X = (flip ? (W0 - 1 - vx) : vx) * K + (x % K), Y = vy * K + (y % K); pset(nb, X, Y, p0);
      }
      out = nb;
     }
    } else if (!bf || bf.length !== vr.length || bf[0].length !== vr[0].length) out = null;
    else for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) { const sx = flip ? vr[0].length - 1 - Math.floor(x / K) : Math.floor(x / K), sy = Math.floor(y / K); if (vr[sy][sx] !== bf[sy][sx]) out.d[(y * out.w + x) * 4 + 3] = 0; }
   }
   if (out && /~x631[a-z]*c/.test(n) && !santa) out = null;   // kill switch on: the old rule (no mascot logo / decal on Clause)
  } catch (e) { fail('overlay', e); out = null; }
  const c = out ? toCanvas(out) : null;
  if (OVC.size > 600) OVC.clear();
  OVC.set(kk, c); return c;
 }
 // Dec 25 (Charlie: 'the logo stays still / decal on the injured player, sometimes'): these hooks are tried again every 250 ms while
 // the app loads. On a fast start a try could land AFTER v730pro had taken over the player draw, so the old blocky logo + helmet
 // decal were pasted on top of the new model (which already wears them). Once v730pro is there, none of the player hooks go on any more (the sideline mascot still does).
 // Kill: window.__rl_no1225paste
 const proOn = () => !!(Wn.PRO730 && !Wn.__rl_no1225paste && !Wn.__rl_nopro);
 function hookDraw() {
 if (proOn()) return true;
  if (typeof RL12 === 'undefined') return false; if (RL12.draw.__m660) return true;
  const d0 = RL12.draw;
  const d1 = function (gx, name, x, y, kit, faceRight, opts) {
   const r = d0.apply(this, arguments);
   try {
    if (off() || !kit || !gx || typeof gx.drawImage !== 'function' || /^(mas660|prop_|ref)/.test(name)) return r;
    const tid = tidOfKit(kit); if (!tid) return r;
    const c = mascotFor(tid); if (!c || !teamUniform(tid, kit)) return r;
    const f = RL12.FR[name]; if (!f) return r;
    const ov = overlay(c.k, tid, kit, name, !faceRight); if (!ov) return r;
    const w = f[3][0].length, h = f[3].length, X = Math.round(x), Y = Math.round(y), ax = faceRight ? f[0] : w - 1 - f[0];
    const o = opts || {}, a0 = gx.globalAlpha, s0 = gx.imageSmoothingEnabled;
    if (o.alpha != null) gx.globalAlpha = o.alpha;
    gx.imageSmoothingEnabled = false;
    gx.drawImage(ov, X - ax, Y - f[1], w, h);
    gx.globalAlpha = a0; gx.imageSmoothingEnabled = s0; LOG.ov++;
   } catch (e) { fail('draw', e); }
   return r;
  };
  d1.__m660 = 1; for (const q in d0) try { d1[q] = d0[q]; } catch (e) {}
  RL12.draw = d1; return true;
 }
 // PLAYERS WITH GEAR are drawn by V17.drawP (bakeGear), not RL12.draw: the same overlay, but only on pixels the gear left
 // as the plain uniform / helmet (a helmet item, visor, cage, ears, hat or pads is never covered; a LEATHER helmet recolours
 // the whole shell, so it gets no decal at all)
 const GMC = new Map();
 const isLeather = gr => { try { const id = gr && gr.helmet; if (!id) return false; const it = V17.BY[id]; return /leather/i.test(String(id)) || !!(it && /LEATHER/.test(it.n || '')); } catch (e) { return false; } };
 function gearMasked(ov, base, gear, pad, flip) {
  const key = ov; let m = GMC.get(ov); if (!m) { m = new Map(); GMC.set(ov, m); }
  const gk = gear; if (m.has(gk)) return m.get(gk);
  const w = ov.width, h = ov.height, o = ov.getContext('2d').getImageData(0, 0, w, h), bd = base.getContext('2d').getImageData(0, 0, base.width, base.height).data, gd = gear.getContext('2d').getImageData(0, 0, gear.width, gear.height).data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   const i = (y * w + x) * 4; if (!o.data[i + 3]) continue;
   const sx = Math.floor(x / K), sy = Math.floor(y / K), bi = (sy * base.width + sx) * 4, gi = ((sy + pad) * gear.width + sx + pad) * 4;
   if (bd[bi] !== gd[gi] || bd[bi + 1] !== gd[gi + 1] || bd[bi + 2] !== gd[gi + 2] || bd[bi + 3] !== gd[gi + 3]) o.data[i + 3] = 0;
  }
  const c = D.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(o, 0, 0); m.set(gk, c); return c;
 }
 // the geared-player draw (V17.drawP's own bake + the masked overlay) for a given gear set - used by drawP below and by tests
 function drawGeared(gx, n, x, y, kit, faceRight, gr, skin) {
  const f = RL12.FR[n]; if (!f) return false;
  const c = V17.bakeGear(n, kit, !faceRight, skin | 0, gr || {}, false); if (!c) return false;
  const pad = c.pad17 || 0, w = f[3][0].length, h = f[3].length, X = Math.round(x), Y = Math.round(y), ax = faceRight ? f[0] : w - 1 - f[0];
  gx.drawImage(c, X - ax - pad, Y - f[1] - pad);
  const tid = tidOfKit(kit), m = tid && mascotFor(tid);
  if (!m || !teamUniform(tid, kit) || (isLeather(gr) && frameKind(n) === 'side')) return true;
  const ov = overlay(m.k, tid, kit, n, !faceRight); if (!ov) return true;
  const g0 = V17.bakeGear(n, kit, !faceRight, 0, gr || {}, false), b0 = RL12.bake(n, kit, !faceRight, 0);
  const mo = gearMasked(ov, b0, g0, g0.pad17 || 0, !faceRight), s0 = gx.imageSmoothingEnabled; gx.imageSmoothingEnabled = false;
  gx.drawImage(mo, X - ax, Y - f[1], w, h); gx.imageSmoothingEnabled = s0; return true;
 }
 function hookDrawP() { if (proOn()) return true;
  if (!Wn.V17 || typeof V17.drawP !== 'function') return false; if (V17.drawP.__m660) return true;
  const P0 = V17.drawP;
  const P1 = function (gx, n, p, kit, faceRight) {
   const r = P0.apply(this, arguments);
   try {
    if (!r || off() || !kit || !p || !gx || typeof gx.drawImage !== 'function') return r;
    const tid = tidOfKit(kit); if (!tid) return r;
    const c = mascotFor(tid); if (!c || !teamUniform(tid, kit)) return r;
    const f = RL12.FR[n]; if (!f) return r;
    const ov = overlay(c.k, tid, kit, n, !faceRight); if (!ov) return r;
    const gr = V17.gearOfP ? V17.gearOfP(p.pl, kit) : null;
    if (isLeather(gr) && frameKind(n) === 'side') return r;   // LEATHER helmet: no decal at all
    const gear = V17.bakeGear(n, kit, !faceRight, 0, gr || {}, false, p.ns17 ? { nostick: true } : undefined), base = RL12.bake(n, kit, !faceRight, 0);
    if (!gear || !base) return r;
    const mo = gearMasked(ov, base, gear, gear.pad17 || 0, !faceRight);
    const w = f[3][0].length, h = f[3].length, X = Math.round(p.x), Y = Math.round(p.y), ax = faceRight ? f[0] : w - 1 - f[0];
    const s0 = gx.imageSmoothingEnabled; gx.imageSmoothingEnabled = false; gx.drawImage(mo, X - ax, Y - f[1], w, h); gx.imageSmoothingEnabled = s0; LOG.ovP = (LOG.ovP | 0) + 1;
   } catch (e) { fail('drawP', e); }
   return r;
  };
  for (const q in P0) try { P1[q] = P0[q]; } catch (e) {} P1.__m660 = 1; V17.drawP = P1; return true;
 }
 // players drawn WITHOUT a stick (game.js draw12ns: dodges, stick-less subs) - same overlay, gear-masked when he wears gear
 function hookNS() { if (proOn()) return true;
  const N0 = Wn.draw12ns; if (typeof N0 !== 'function') return false; if (N0.__m660) return true;
  const N1 = function (name, x, y, kit, faceRight, skin) {
   const r = N0.apply(this, arguments);
   try {
    if (off() || !kit) return r;
    const tid = tidOfKit(kit); if (!tid) return r;
    const c = mascotFor(tid); if (!c || !teamUniform(tid, kit)) return r;
    const f = RL12.FR[name]; if (!f) return r;
    let ov = overlay(c.k, tid, kit, name, !faceRight); if (!ov) return r;
    const p = Wn.__v17p, gr = p && p.pl && Wn.V17 && V17.gearOfP ? V17.gearOfP(p.pl, kit) : null;
    if (isLeather(gr) && frameKind(name) === 'side') return r;
    if (gr && Object.keys(gr).length) { const gc = V17.bakeGear(name, kit, !faceRight, 0, gr, false, { nopad: true, nostick: true }), b0 = RL12.bake(name, kit, !faceRight, 0); if (gc && b0) ov = gearMasked(ov, b0, gc, gc.pad17 || 0, !faceRight); }
    const w = f[3][0].length, h = f[3].length, X = Math.round(x), Y = Math.round(y), ax = faceRight ? f[0] : w - 1 - f[0];
    const s0 = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(ov, X - ax, Y - f[1], w, h); g.imageSmoothingEnabled = s0;
   } catch (e) { fail('ns', e); }
   return r;
  };
  for (const q in N0) try { N1[q] = N0[q]; } catch (e) {} N1.__m660 = 1; Wn.draw12ns = N1; return true;
 }
 // the big lobby hero (bench / lobby front frames at k = 5): same overlay at the screen's finer pixel size
 // DEC 13 FIX (Friday, bugs 4 + 7). Bugs: (4) the box goalie's chest logo covered his whole helmet in the lobby; (7) in the
 //  lobby idle animation the head moved but the logo stayed put, so it slid onto the face. Causes: (4) v601boxspr draws the
 //  box goalie at a smaller k (5 -> 4, so his helmet fits under the top bar) but this hook drew the overlay at the k it was
 //  handed: 25 % too big and shifted up over the helmet; (7) the game's lobbyHero lifts every row above its 'cut' line by the
 //  breathe offset and v579 moves the same rows one cell down (settle) inside its own buffer, while this overlay was drawn
 //  flat, after the whole chain. Fix: the overlay is drawn INSIDE the game's hero draw (its last step reports to
 //  window.__rlHeroLog), into the same buffer v579 moves, at the k / x the game itself used (read from its own
 //  lobbyHeroGeo call), with the same breathe split. If that report is missing, the old outer draw is used with the same
 //  k and breathe. Kill: window.__rl_no713hero (= the old flat draw).
 const HG = { a: null };   // the last lobbyHeroGeo call (cx, pos, k, flip, side) = what the game's hero draw used
 function hookGeo() {
  const G0f = Wn.lobbyHeroGeo; if (typeof G0f !== 'function' || G0f.__m706) return;
  const G1f = function (cx, pos, k, flip, side) { HG.a = [cx, pos, k, flip, side]; return G0f.apply(this, arguments); };
  for (const q in G0f) try { G1f[q] = G0f[q]; } catch (e) {} G1f.__m706 = 1; Wn.lobbyHeroGeo = G1f;
 }
 const JOBS = [], HPN = { n: 0 };
 const v579park = a => { try { const A = Wn.AN579; return !!(A && A.on() && !Wn.__rl_no579idle && scr() === 'menu' && !A.active() && !a[5] && !a[11] && a[6] >= 2 && (a[8] == null || a[8] >= .99) && Math.round(a[9] || 0) === 0); } catch (e) { return false; } };
 function heroOv(a, nm) {   // { ov, name, f } for lobbyHero args a (nm: the frame the game itself just drew), or null
  const [cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side] = a;
  if (off() || gray || !kit || !(k >= 2) || typeof lobbyFrame !== 'function' || typeof lobbyHeroGeo !== 'function') return null;
  if (Wn.X650 && X650.state && X650.state().stop) return null;   // a crew / coach / mascot stop draws its own figure
  const tid = heroKitTid(kit); if (!tid) return null;
  const G = G0(), onl = !Wn.__rl_no660net && G && isOnline(G) && gameScr() && tid !== G.user;   // online VS screen: the opponent's own mascot
  const c = onl ? netCard(G, tid) : mascotFor(tid, { lobby: 1 }); if (!c || !teamUniform(tid, kit)) return null;
  const name = nm && RL12.FR[nm] ? nm : lobbyFrame(pos, side), f = RL12.FR[name]; if (!f) return null;
  const ov = overlay(c.k, tid, kit, name, !!flip); if (!ov) return null;
  return { ov, name, f };
 }
 function heroPut(a, o, kk, br) {   // the overlay at k = kk with the game's breathe split (rows above 'cut' lifted by br)
  const [cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side] = a, f = o.f, ov = o.ov;
  const w = f[3][0].length, h = f[3].length, KK = ov.height / h;
  const fx = flip ? w - 1 - f[0] : f[0], gx0 = side ? Math.round(cx - w * kk / 2) : Math.round(cx - (fx + .5) * kk);   // game.js lobbyHeroGeo, for THIS frame
  const x0 = gx0 + Math.round(slide || 0), y0 = Math.round(feetY - f[1] * kk), cut = Math.max(1, f[1] - 12);
  const a0 = g.globalAlpha, s0 = g.imageSmoothingEnabled; g.globalAlpha = alpha == null ? 1 : alpha; g.imageSmoothingEnabled = false;
  g.drawImage(ov, 0, cut * KK, ov.width, ov.height - cut * KK, x0, y0 + cut * kk, w * kk, (h - cut) * kk);
  g.drawImage(ov, 0, 0, ov.width, cut * KK, x0, y0 - (br || 0), w * kk, cut * kk);
  g.globalAlpha = a0; g.imageSmoothingEnabled = s0; LOG.ov++;
 }
 const breatheOf = t => Math.round((Math.sin((t || 0) * 2.4) + 1) * .75);
 function hookLog() {   // chain onto the game's end-of-hero report (v659fix2 owns the object; never replace it)
  const HL = Wn.__rlHeroLog; if (!HL || typeof HL.push !== 'function' || HL.push.__m706) return !!(HL && HL.push && HL.push.__m706);
  const p0 = HL.push;
  const p1 = function (rec) {
   const r = p0.apply(this, arguments);
   try {
    const J = JOBS[JOBS.length - 1];
    if (J && !J.done && HG.a) {
     J.done = true;
     const kk = HG.a[2], br = v579park(J.a) ? 0 : breatheOf(J.a[7]);
     const a = J.a.slice(); a[6] = kk;   // the k the game drew him at (box goalie: 4)
     const nm = Wn.__rl_no713nm ? null : (String(rec || '').split('|')[2] || null);   // DEC 17: the frame the game itself drew (the box goalie's idle drop is time-based: asking again could give the other pose -> logo of one pose on the body of the other = the 'double' line). Kill __rl_no713nm
     const o = heroOv(a, nm); if (o) { heroPut(a, o, kk, br); HPN.n++; }
    }
   } catch (e) { fail('hero in', e); }
   return r;
  };
  p1.__m706 = 1; HL.push = p1; return true;
 }
 setTimeout(() => { try { if (Wn.__rlHeroLog === undefined && !Wn.__rl_no713hero) Wn.__rlHeroLog = { push: function () { return 0; } }; hookLog(); } catch (e) {} }, 4000);
 function hookHero() { if (proOn()) return true;
  const LH0 = Wn.lobbyHero; if (typeof LH0 !== 'function' || LH0.__m660) return typeof LH0 === 'function';
  hookGeo();
  const LH1 = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
   const nu = !!Wn.__rl_no713hero, J = nu ? null : { a: Array.prototype.slice.call(arguments), done: false };
   if (J) { try { hookGeo(); hookLog(); } catch (e) {} JOBS.push(J); HG.a = null; }
   const n0 = HPN.n, s0 = (Wn.__an579set && Wn.__an579set.n) | 0;
   let r;
   try { r = LH0.apply(this, arguments); } finally { if (J) JOBS.pop(); }
   try {
    if (J && J.done) return r;   // drawn inside the hero draw (moves with every animation frame)
    // DEC 18 FIX (Charlie: 'duplicate logos behind the logo'): a BOX lobby team in the quick-game (field) lobby is drawn by
    // v601boxspr through a SECOND, nested hero draw (the box body over the field body). That inner draw placed the right logo,
    // but this outer call then guessed a field frame and drew a second logo a few rows higher (field goalie: a whole second
    // duck). When a nested draw already placed the logo, the outer one draws nothing. Kill __rl_no718dup
    if (J && HPN.n !== n0 && !Wn.__rl_no718dup) return r;
    const a = Array.prototype.slice.call(arguments);
    const kk = !nu && HG.a ? HG.a[2] : k;
    const o = heroOv(nu ? a : Object.assign(a, { 6: kk })); if (!o) return r;
    // DEC 18 FIX (Charlie: 'the helmet decal stays in place while the helmet moves down'): this after-draw is used when another
    // look replaces the game's own hero draw (no inner report). The idle animation (v579) then drops his head one cell
    // (settle) inside its buffer, but the wrap / logo stayed up: it sat on the black outline and left the bottom helmet row bare.
    // Now it drops with him. Kill __rl_no718settle
    const SA = Wn.__an579set, sett = !nu && !Wn.__rl_no718settle && SA && (SA.n | 0) !== s0 && SA.s;
    heroPut(a, o, kk, nu ? 0 : sett ? -kk : (v579park(a) ? 0 : breatheOf(t)));
   } catch (e) { fail('hero', e); }
   return r;
  };
  LH1.__m660 = 1; for (const q in LH0) try { LH1[q] = LH0[q]; } catch (e) {}
  Wn.lobbyHero = LH1; return true;
 }
 // the team of the lobby hero's kit. DEC 13 FIX (bug 2): a BOX CARD TEAM (v612 bct612) wears its base box team's kit
 // objects, which are tagged with the base team, so its mascot never showed. The lobby's own team wins when it is a box
 // card team built on that base. Kill: window.__rl_no713bct
 function heroKitTid(kit) { const t = tidOfKit(kit) || heroTid(); return bctOver(t); }
 function heroTid() {   // the lobby's team when the hero's kit object was not tagged
  try {
   if (scr() === 'gear17' && Wn.RK15LL && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15) { const v = RK15LL.view; if (v && !v.me) return PUB.tid; return GEAR17.tid || null; }
   if (scr() === 'menu' && typeof lobbyTeam === 'function') return lobbyTeam();
  } catch (e) {}
  return null;
 }


 // DEC 17 FIX (Charlie: "decals disappear during dodges"): the SPLIT and ROLL dodge bodies (and the shot bodies) are drawn by
 // v442anim with the raw sprites12 draw it captured at load (its own 'a442_*' frames), so no logo / decal hook ever saw them.
 // Bull / swim / toe / jump frames go through draw12ns and were fine. Now, while a dodge is drawn, a read of an a442 frame
 // (FR getter) + the canvas draw that follows it are caught and the same overlay goes on top of that body, before the stick:
 // side decal on the side bodies (a442_rb), chest logo on the front body (a442_fb), nothing on the back bodies (a442_nb / bb)
 // except a wrap. Helmet items stay on top (gear-masked). Kill: window.__rl_no713dodge
 const A442 = { on: 0, last: null, seen: new Set(), n: 0 };
 function watch442() {
  if (Wn.__rl_no713dodge || typeof RL12 === 'undefined') return;
  const F = RL12.FR;
  for (const n in F) {
   if (n.charCodeAt(0) !== 97 || n.indexOf('a442_') !== 0 || A442.seen.has(n)) continue;
   const d = Object.getOwnPropertyDescriptor(F, n); if (!d || !('value' in d) || !d.configurable) { A442.seen.add(n); continue; }
   let v = d.value;
   Object.defineProperty(F, n, { configurable: true, enumerable: true, get() { if (A442.on) A442.last = n; return v; }, set(x) { v = x; } });
   A442.seen.add(n);
  }
 }
 const FLIPC = new WeakMap();
 function isFlipped(img, rows) {   // the body canvas drawn mirrored?
  if (FLIPC.has(img)) return FLIPC.get(img);
  let r = false;
  try {
   const w = rows[0].length, cx = img.getContext && img.getContext('2d');
   if (cx) outer: for (let y = 0; y < rows.length; y++) for (let x = 0; x < w; x++) {
    if (rows[y][x] !== '.' && rows[y][w - 1 - x] === '.') { const a = cx.getImageData(x, y, 1, 1).data[3], b = cx.getImageData(w - 1 - x, y, 1, 1).data[3]; if (a !== b) { r = b > a; break outer; } }
   }
  } catch (e) {}
  FLIPC.set(img, r); return r;
 }
 function hookDodge() { if (proOn()) return true;
  const D0 = Wn.drawDodger12s; if (typeof D0 !== 'function' || D0.__m713) return;
  const D1 = function (p, kit) {
   if (Wn.__rl_no713dodge || off() || !p || !kit || !p.dodgeA) return D0.apply(this, arguments);
   let tid = null, c = null;
   try { tid = tidOfKit(kit); c = tid ? mascotFor(tid) : null; if (c && !teamUniform(tid, kit)) c = null; } catch (e) {}
   if (!c) return D0.apply(this, arguments);
   watch442();
   const gx = g, own = Object.prototype.hasOwnProperty.call(gx, 'drawImage'), DI = gx.drawImage;
   gx.drawImage = function (img) {
    const nm = A442.last; A442.last = null;
    const r = DI.apply(this, arguments);
    if (nm && arguments.length === 3) {
     A442.on = 0;
     try {
      const f = RL12.FR[nm], rows = f && f[3];
      if (rows && img && img.width === rows[0].length && img.height === rows.length) {
       const fl = isFlipped(img, rows), ov = overlay(c.k, tid, kit, nm, fl);
       if (ov) {
        let o2 = ov;
        try { const gr = V17.gearOfP ? V17.gearOfP(p.pl, kit) : null; if (gr && Object.keys(gr).length) { if (isLeather(gr) && frameKind(nm) === 'side') o2 = null; else { const b0 = RL12.bake(nm, kit, fl, 0); if (b0 && b0.width === img.width) o2 = gearMasked(ov, b0, img, 0, fl); } } } catch (e) {}
        if (o2) { const s0 = this.imageSmoothingEnabled; this.imageSmoothingEnabled = false; DI.call(this, o2, arguments[1], arguments[2], img.width, img.height); this.imageSmoothingEnabled = s0; A442.n++; }
       }
      }
     } catch (e) { fail('dodge', e); } finally { A442.on = 1; }
    }
    return r;
   };
   A442.on = 1; A442.last = null;
   try { return D0.apply(this, arguments); }
   finally { A442.on = 0; A442.last = null; if (own) gx.drawImage = DI; else delete gx.drawImage; }
  };
  for (const q in D0) try { D1[q] = D0[q]; } catch (e) {} D1.__m713 = 1; Wn.drawDodger12s = D1;
 }
 setInterval(() => { try { watch442(); hookDodge(); } catch (e) {} }, 1000);
 LOG.A442 = A442;

 /* ================= sideline: the mascot stands by his team's bench and celebrates a win ================= */
 // after the game's drawBench: one mascot per side with an assigned team, player scale (scaled12 / PSC), feet on the
 // bench line just outside the bench (beside the cooler / coach). Ferno + Tox run their lobby animation. After a WIN he
 // jumps and tosses his team's helmet in the air with the team's own end-of-game celebration timing.
 const SIDE = { n: 0 };
 function helmetPx(gx, x, y, kit) {   // a 7x5 team helmet, cage to the front
  const H0 = kit.helm || '#888888', R = [['.ooooo.', 'oHHHHHo', 'oHHHHwo', 'oHHHccc', '.oooo.c'], { o: '#0d0d0d', H: H0, w: mix(H0, '#ffffff', .45), c: '#c8c8c8' }];
  R[0].forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === '.') continue; gx.fillStyle = R[1][ch]; gx.fillRect(x + i, y + j, 1, 1); } });
 }
 function sideDraw() {
  const G = G0(); if (off() || !G || G.tutorial || G.mode === 'practice' || !G.lu) return;
  for (const side of ['u', 'o']) {
   try {
    const tid = side === 'u' ? G.user : G.opp, c = mascotFor(tid, { side: true }); if (!c) continue;
    if (Wn.X664 && X664.masHidden && X664.masHidden(tid)) continue;   // BULLFIGHT celly: Bodie is out on the field
    const kit = side === 'u' ? G.uk : G.ok;
    const nA = animN(c.k), t = typeof menuT === 'number' ? menuT : performance.now() / 1000;
    const fr = animFrame(c.k, t);
    const f752 = Wn.MAS752 && Wn.CREW751 && MAS752.fig(c.k, tid, kit, fr), art = f752 ? { width: 17, height: 25 } : body(c.k, tid, kit, fr); if (!art) continue;
    const bx = benchX(side), X = side === 'u' ? bx + 86 : bx + 90, Y = H - 1;
    const won = !!(G.over && G.score && (side === 'u' ? G.score[0] > G.score[1] : G.score[1] > G.score[0]));
    const ph = won ? (t * 1.6) % 1 : 0, hop = won ? Math.round(Math.sin(ph * Math.PI) * 6) : 0;
    scaled12(X, Y, () => {
     const s0 = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
     g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X - 5, Y, 11, 2);
     if (f752) CREW751.stand(g, f752, X + .5, Y + 1 - hop); else g.drawImage(art, Math.round(X - art.width / 2), Y - art.height + 1 - hop);
     if (!f752 && !Wn.__rl_no660gsside) { const L = gsSide(c.k, tid, kit, fr); if (L) gsLogoDraw(g, L, Math.round(X - art.width / 2), Y - art.height + 1 - hop, 1); }
     if (won) { const hy = Math.round(Y - art.height - 4 - Math.sin(ph * Math.PI) * 22), hx2 = Math.round(X - 3 + (side === 'u' ? 1 : -1) * Math.sin(ph * Math.PI) * 4); helmetPx(g, hx2, hy, kit); }
     g.imageSmoothingEnabled = s0;
    });
    SIDE.n++;
   } catch (e) { fail('side', e); }
  }
 }
 function hookBench() {
  const B0 = Wn.drawBench; if (typeof B0 !== 'function' || B0.__m660) return typeof B0 === 'function';
  const B1 = function () { const r = B0.apply(this, arguments); try { sideDraw(); } catch (e) { fail('bench', e); } return r; };
  B1.__m660 = 1; Wn.drawBench = B1; return true;
 }
 SIDE.draw = sideDraw;
 // the sideline Good Stick logo: the lobby's spot (gsChest), grown with the chest on wide bodies so it reads at bench size
 // (player chest = 4.4 art px; Kragor's chest is wider + taller -> bigger disc, 2 px inside the jersey edge, above the belt)
 function gsSide(k, tid, kit, frame) {
  if (!kit || noTeamKit(kit)) return null;
  const L = gsChest(k, tid, kit, frame); if (!L) return null;
  try {
   const [c1, c2] = teamCols(tid), o = bodyFor(k, c1, c2, jerseysOf(tid));
   const rows = frame != null && o.anim ? o.anim[frame % o.anim.length] : o.rows, r = rows[Math.round(L.cy)] || '';
   const isJ = ch => ch === 'J' || ch === 'j'; let a = Math.floor(L.cx), b = a;
   while (a > 0 && isJ(r[a - 1])) a--; while (b < r.length - 1 && isJ(r[b + 1])) b++;
   let top = -1, belt = -1; for (let q = 0; q < rows.length; q++) { if (top < 0 && rows[q].indexOf('J') >= 0) top = q; else if (top >= 0 && rows[q].indexOf('j') >= 0) { belt = q; break; } }
   const tall = top >= 0 && belt > top ? belt - top + .4 : L.d;   // never past the belt onto the shorts
   const d = Math.max(L.d, Math.min(7, b - a + 1 - 4, tall));
   return d === L.d ? L : Object.assign({}, L, { d: d, cy: L.cy + (d - L.d) / 4 });
  } catch (e) { fail('gsSide', e); return L; }
 }

 /* ================= TEAM LOGO: the mascot head replaces the shield badge in game (not collab teams) ================= */
 // badge(team, x, y, sc) draws a 13 x 15 shield at sc game px per cell (field centre, scoreboard, menus, team lists) and
 // badgeUrl() caches it as an image. With a mascot on the team: his head (the same design as the chest logo, in the team's
 // colours: the approved white-jersey logo, team accent main fill + black outline) fills that box, centred, scaled by whole
 // device pixels. If the background under the badge is too close to that main colour, the readable rule for that ground is used.
 const BADGEC = new Map(), BGC = new Map();
 function teamLogo(k, tid, bg) {
  const [c1, c2] = teamCols(tid), aw = kitOf(tid, 1), awP = {}; for (const q of ['jersey', 'trim', 'helm', 'shorts', 'acc', 'gloves']) if (aw && aw[q]) awP[q] = aw[q];
  if (!awP.jersey) Object.assign(awP, { jersey: '#f4f4f4', trim: c1, helm: c1 });
  let kit = awP;
  const main = logoMain(awP, awP.jersey);
  if (bg && dist(main, bg) < 90) kit = { jersey: bg, helm: c1, trim: c2 };   // ground too close: the chest-logo rule for that ground
  const key = k + '|' + tid + '|' + (kit === awP ? 'A' : bg);
  if (BADGEC.has(key)) return BADGEC.get(key);
  const m = DATA.M[k], P = teamPal(m.pal, k, c1, c2, kit.jersey, null, logoMain(kit, kit.jersey));
  const raw = cropBox(dropTail(kit === awP ? logoRender(m.logo, P, kit, k) : (lum(kit.jersey) < .75 ? homeLogo(k, c1, c2, awP, kit.jersey) : logoRender(m.logo, P, kit, k))));
  const c = toCanvas(raw); BADGEC.set(key, c); return c;
 }
 const devRR = () => { try { return typeof RR === 'number' && RR > 0 ? RR : 1; } catch (e) { return 1; } };
 function hookBadge() {
  const B0 = Wn.badge; if (typeof B0 !== 'function') return false; if (B0.__m660) return true;
  const B1 = function (team, x, y, sc) {
   try {
    sc = sc || 1;
    const tid = team && team.id, c = !off() && tid && !isCollab(tid) ? mascotFor(tid) : null;
    if (c) {
     // the ground under the badge: one pixel read, cached 2 s per spot (no per-frame GPU read-back)
     const bk = tid + '|' + Math.round(x) + '|' + Math.round(y) + '|' + sc + '|' + (g.canvas ? g.canvas.width : 0); let bc = BGC.get(bk), bg = null; const tn = performance.now();
     if (bc && tn - bc.t < 2000) bg = bc.bg;
     else { try { const t = g.getTransform(), px = g.getImageData(Math.round((x + .5 * sc) * t.a + t.e), Math.round((y + 7.5 * sc) * t.d + t.f), 1, 1).data; if (px[3]) bg = hexs([px[0], px[1], px[2]]); } catch (e) {} if (BGC.size > 200) BGC.clear(); BGC.set(bk, { bg: bg, t: tn }); }
     const L = teamLogo(c.k, tid, bg), dev = (g.getTransform ? g.getTransform().a : 1) || 1;
     const boxW = 13 * sc, boxH = 15 * sc, fit = Math.min(boxW * dev / L.width, boxH * dev / L.height), s = Math.max(1, Wn.__rl_no713badge ? Math.floor(fit) : Math.floor(fit * 1.25 + 1e-6)) / dev;   // DEC 13 (batch 2 c): was floored down to whole device px (often ~60 % of the shield): now as big as the old letter shield or up to 25 % bigger, still whole device px. Kill __rl_no713badge
     const w = L.width * s, h = L.height * s, s0 = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
     g.drawImage(L, Math.round((x + (boxW - w) / 2) * dev) / dev, Math.round((y + (boxH - h) / 2) * dev) / dev, w, h); g.imageSmoothingEnabled = s0;
     LOG.badge = (LOG.badge | 0) + 1; return;
    }
   } catch (e) { fail('badge', e); }
   return B0.apply(this, arguments);
  };
  for (const q in B0) try { B1[q] = B0[q]; } catch (e) {} B1.__m660 = 1; Wn.badge = B1; return true;
 }
 // assignments change: forget cached badge images (game's badgeUrls) so menus / team lists redraw with the shield or the head
 let BSIG = '';
 setInterval(() => { try { const sig = JSON.stringify(store().cards.map(c => c.k + c.tid)) + off(); if (sig !== BSIG) { BSIG = sig; if (typeof badgeUrls === 'object' && badgeUrls) for (const id in badgeUrls) delete badgeUrls[id]; } } catch (e) {} }, 700);

 /* ================= init ================= */
 function init() { wrapUni(); hookG27(); hookDraw(); hookHero(); hookBench(); hookDrawP(); hookBadge(); hookNS(); }
 init(); let tries = 0; const iv = setInterval(() => { init(); if (++tries > 40) clearInterval(iv); }, 250);

 // the team mascot's head as one image for the new player models (v740chibi stamps it on the chest); null = no logo on this kit
 const CHL = new Map();
 function chestLogo(kit) {
  if (off() || !kit) return null; const tid = tidOfKit(kit); if (!tid) return null; const m = mascotFor(tid); if (!m || !teamUniform(tid, kit)) return null;
  const key = m.k + '|' + tid + '|' + [kit.jersey, kit.trim, kit.helm].join(); if (CHL.has(key)) return CHL.get(key);
  const [c1, c2] = teamCols(tid), kp = {}, aw = kitOf(tid, 1), ap = {}; for (const q of ['jersey', 'trim', 'helm', 'shorts', 'acc', 'gloves']) { if (kit[q]) kp[q] = kit[q]; if (aw && aw[q]) ap[q] = aw[q]; }
  const L = headLogo(m.k, c1, c2, kp, ap), r = L ? { c: toCanvas(L), key: key } : null; if (r) try { const hc = kp.helm || kit.helm; if (DATA.TEXTDEC.indexOf(m.k) >= 0) { const T = decalRoles(c1, c2, hc, kp); r.word = toCanvas(wordImg(String(DATA.type[m.k]), T.m, mix(hc, '#000000', .4))); } else { const P = DATA.pat[m.k] ? patternImg(m.k, c1, c2, hc, kp) : null, d = P ? null : decalImg(m.k, c1, c2, hc, kp); if (P) r.pat = toCanvas(P); if (d) r.dec = toCanvas(d); } } catch (e) { fail('dec', e); }   // his helmet decal, for the new helmets
  if (CHL.size > 60) CHL.clear(); CHL.set(key, r); return r;
 }
 Wn.MAS660 = { LOG, chestLogo, DATA, off, store, save, grant, stackN, owned, assign, withdraw, cardOfTeam, cardName, cardType, setCard, NM_MAX, TY_MAX, mascotFor, nameOf, rename, typeOf, rarOf, label,
  body, animN, cardCanvas, cardUrl, cardHtml, cardSpec, teamCols, kitOf, curK, teamKits, teamUniform, tidOfKit, tag, overlay, headLogo, decalImg, patternImg,
  wordImg, lobbyArt, fxData, animFrame, decalRoles, teamPal, logoMain, accent, logoRender, homeLogo, featCells, bodyFor, geo, frameKind, toCanvas, fromCanvas, pget, PUB, SIDE, KEY,
  mix, lum, hx, dist, esc, RCLS, teamLogo, drawGeared, noTeamKit, isCollab, chestBox, effKit, gsChest, gsLogoDraw, gsSide, netCard, clear: () => { CARDC.clear(); URLC.clear(); OVC.clear(); TUC.clear(); } };
})();
