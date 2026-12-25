/* v604card.js - BAGGA LAX 1.6 B7: NEW CARD DESIGN ("Foil Frame", Direction A v9, approved by Charlie).
 * B30h (canvas memory, iPhone CANVAS EMPTY in the locker): each face's 60x84 canvas is freed right after its PNG is made
 *  (iOS frees dropped canvases late, so 100+ faces filled the canvas budget); a blank face (canvas memory full) is not cached
 *  but painted again on a later round, so a tile never stays blank (kill __rl_no631cvf).
 * B30h: box cards (BX ids, box601 / legacy box) show the box position chip (F / T / D / FO / G, v629bxpos SH), never
 *  SSDM / LSM / A / M (kill __rl_no631cpos). Field cards unchanged.
 * Not a bug: new art. Every player / legacy / crew / coach card is now drawn as one 60x84 pixel card:
 *   true saturated metal rarity colours, metal shimmer sweep (CSS), dark rarity-tinted art window (no scenery),
 *   no corner gems or sparkle stars, bottom line = team + jersey number (legacy = HOF), box cards = rounded rink corners
 *   with the real box skater / goalie sprite, Ultimate = diamond (icy facets + rainbow edge), Good Stick = platinum white,
 *   Veterans = rank insignia, Career = teal CAREER, Legacy = pale gold, Thanksgiving = lemon card + leaves.
 *   Long names shrink to fit (never wrap mid-word).
 * How: the card HTML stays exactly as before (same ids, data-*, click targets, saves). A MutationObserver finds every
 *   .c17 card the game builds (cards page, pack reveal, popups, pass, card teams, lobby, trade, lists), works out what
 *   it is from its data-pid / data-tid / item name, and lays the new card image over it (old parts hidden by CSS).
 *   Coach cards use the new player-style coach sprite (coach.py); crew cards use the crew art at player scale (crew2.py).
 * B8b: bug - special cards (GHOST, ALL-AMERICAN, BAGGATWAAN, ULTIMATE, LEGACY, VETERANS, CAREER) printed their TYPE on the
 *   rarity line ("GHOST" instead of "LEGENDARY"); VETERANS call-sign cards lost their rarity. Cause: playerSpec set
 *   label = type. Fix (realRar, kill __rl_no605rar): rarity line = V22.rarOf tier, type as a small tag in the art window,
 *   VC494 = rarity on a red / white / blue stripe + current rank tag (advances with wins, as before). Shine: v605uicard.js.
 * Kill switch: window.__rl_no604card = true (old cards everywhere). No ids, storage keys or net messages change.
 * B8 (Friday): bug - close-up popup kept the OLD card, cards flashed the old design, locker scrolling lagged and cards popped in.
 *   Cause: cards were upgraded one rAF later in 24 ms slices, drawing each face (~1.8 ms) on demand. With 1,000+ owned cards
 *   (and syncPanel rebuilding the locker HTML) the queue never reached the popup card, and every rebuild painted old cards first.
 *   Fix: upgrade runs inside the MutationObserver microtask (always before paint), every card gets its face at once: from the
 *   face cache, or a quick NEW-design placeholder (same metal frame + label, cached per rarity) while the real face is drawn in
 *   small per-frame batches (visible / near-visible first, then the rest = pre-warm). Faces are cached by look (id + rarity +
 *   kit + art), never redrawn. Shimmer runs only on on-screen cards. Close-up re-fits to whole-pixel zoom (crisp).
 *   Legacy box cards (Johnny Tally, box601) get the rounded rink corners. */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl604c) return;
 Wn.__rl604c = 1;
 const OFF = () => !!Wn.__rl_no604card || !!Wn.__rl_v124gb;
 const LOG = Wn.K604 = { n: 0, drawn: 0, skip: 0, errs: [], kinds: {} };
 const fail = (w, e) => { LOG.errs.push(w + ': ' + (e && e.message || e)); if (LOG.errs.length > 40) LOG.errs.shift(); };
 const CW = 60, CH = 84; let SC = 2;   // new player models: SC 4 while such a card is drawn

 // ---------- colour helpers (same maths as Chucks's pix.py) ----------
 const hx = s => { s = String(s || '#000').replace('#', ''); if (s.length === 3) s = s.split('').map(c => c + c).join(''); return [parseInt(s.slice(0, 2), 16) || 0, parseInt(s.slice(2, 4), 16) || 0, parseInt(s.slice(4, 6), 16) || 0]; };
 const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
 const mix = (a, b, t) => { const A = hx(a), B = hx(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
 const sh = (c, f) => hex(hx(c).map(v => Math.min(255, Math.floor(v * f))));
 const lum = c => { const a = hx(c); return (0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]) / 255; };
 const rgba = (c, a) => { const v = hx(c); return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + (a / 255).toFixed(3) + ')'; };
 const metal = (c, k) => k <= 1 ? sh(c, k) : mix(c, '#ffffff', Math.min(1, (k - 1) * 1.6));

 // ---------- palettes: v7 metal + v8 real game colours + v9 platinum / turkey ----------
 const M = {
  C: { base: '#9aa3ab', lo: '#3a434b', hi: '#f2f6f8' },
  R: { base: '#3d8bff', lo: '#0a2a7a', hi: '#9cc8ff' },
  L: { base: '#ffcc33', lo: '#6a4a00', hi: '#fff2a8' },
  LEG: { base: '#d9b95c', lo: '#6e5414', hi: '#fff6d0' },
  GH: { base: '#b48aff', lo: '#3a1a5a', hi: '#dcc8ff' },
  VET: { base: '#5fbf4a', lo: '#0e1a0a', hi: '#b8f0a0' },
  AA: { base: '#ff3344', lo: '#6a0c16', hi: '#ffb0b8' },
  GSC: { base: '#f2f5f8', lo: '#5a6e84', hi: '#ffffff', plat: 1 },
  CAR: { base: '#3dffc8', lo: '#06302c', hi: '#d0fff2' },
  ULT: { base: '#c8f2ff', lo: '#2a6a8a', hi: '#ffffff', diamond: 1 },
  MAS: { base: '#7a3cc8', lo: '#24093f', hi: '#ffd24a' },   // v660 mascot cards (Chucks): purple plate, gold trim
  TK: { base: '#f0e060', lo: '#6a5a08', hi: '#fffbd0', leaf: 1 }
 };
 const INK = { '#9aa3ab': '#14181c', '#d9b95c': '#2e2206', '#c8f2ff': '#06222e', '#ffcc33': '#3a2200', '#3dffc8': '#06302c', '#f2f5f8': '#0e1216', '#f0e060': '#000000' };
 const RB = ['#ff5a5a', '#ffa64d', '#fff36a', '#6aff8a', '#5ad8ff', '#8a7dff', '#ff7ae0'];
 const RP = ['C', 'R', 'L'], RN = ['COMMON', 'RARE', 'LEGENDARY'];
 const PROF = [[0, 1.3], [.16, 1.05], [.4, .74], [.58, 1.12], [.8, .8], [1, .66]];
 const prof = t => { for (let i = 0; i < PROF.length - 1; i++) { const [a, ka] = PROF[i], [b, kb] = PROF[i + 1]; if (t >= a && t <= b) return ka + (kb - ka) * (t - a) / (b - a); } return 1; };
 const tcol = m => lum(m.base) > .6 ? [INK[m.base] || m.lo, mix(m.hi, '#ffffff', .5)] : ['#ffffff', m.lo];

 // ---------- tiny pixel canvas API (1x card space) ----------
 function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
 const R = (x, X, Y, w, h, col, a) => { if (w <= 0 || h <= 0) return; x.fillStyle = a == null ? col : rgba(col, a); x.fillRect(X, Y, w, h); };
 const P = (x, X, Y, col, a) => R(x, X, Y, 1, 1, col, a);
 const BOX = (x, X, Y, w, h, col) => { R(x, X, Y, w, 1, col); R(x, X, Y + h - 1, w, 1, col); R(x, X, Y, 1, h, col); R(x, X + w - 1, Y, 1, h, col); };

 // base metal plate (fill + frame) per palette / shape, cached
 const plates = new Map;
 function plate(key, box) {
  const ck = key + (box ? '|b' : '');
  if (plates.has(ck)) return plates.get(ck);
  const m = M[key], [c, x] = mk(CW, CH), id = x.createImageData(CW, CH), d = id.data;
  const put = (X, Y, col) => { const v = hx(col), i = (Y * CW + X) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; };
  for (let y = 1; y < CH - 1; y++) {
   const k = prof(Math.floor(y / 3) * 3 / CH);
   for (let X = 1; X < CW - 1; X++) {
    let col;
    if (m.plat) col = k >= 1 ? mix(m.base, '#ffffff', (k - 1) * 2) : mix(m.base, '#9fb4c8', (1 - k) * 1.9);
    else {
     let kk = k + ((Math.floor(X / 3) % 2 === 0) ? .06 : 0) * (y % 9 < 3 ? 1 : 0);
     if (m.diamond) { const cx = Math.floor(X / 8), cy = Math.floor(y / 8), tri = (X % 8) > (y % 8) ? 1 : 0; const h = ((cx * 7 + cy * 13 + tri * 5) % 5) / 4; kk = .82 + .36 * h + (k - 1) * .5; }
     col = metal(m.base, kk);
    }
    put(X, y, col);
   }
  }
  x.putImageData(id, 0, 0);
  if (m.leaf) [[4, 49], [51, 50], [4, 64], [52, 64], [6, 76], [50, 77]].forEach(([X, Y], k) => {
   const col = k % 2 ? '#8fa22a' : '#b8761a';
   [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2], [3, 2], [2, 3]].forEach(([a, b]) => P(x, X + a, Y + b, col, 190));
   P(x, X + 3, Y + 4, '#6a4a10', 190);
  });
  BOX(x, 0, 0, CW, CH, m.lo); BOX(x, 1, 1, CW - 2, CH - 2, m.hi); BOX(x, 2, 2, CW - 4, CH - 4, metal(m.base, 1.12)); BOX(x, 3, 3, CW - 6, CH - 6, metal(m.base, .78));
  if (m.diamond) {   // prismatic edge: rainbow runs round the outer ring (no sparkle stars)
   const pts = [];
   for (let X = 0; X < CW; X++) pts.push([X, 0]);
   for (let Y = 0; Y < CH; Y++) pts.push([CW - 1, Y]);
   for (let X = CW - 1; X >= 0; X--) pts.push([X, CH - 1]);
   for (let Y = CH - 1; Y >= 0; Y--) pts.push([0, Y]);
   pts.forEach(([X, Y], i) => P(x, X, Y, RB[Math.floor((i + 6) / 3) % 7]));
  }
  [[0, 0], [CW - 1, 0], [0, CH - 1], [CW - 1, CH - 1]].forEach(([a, b]) => x.clearRect(a, b, 1, 1));
  plates.set(ck, c);
  return c;
 }

 const halos = new Map;
 function haloOf(col) {
  let c = halos.get(col); if (c) return c;
  const [h, x] = mk(48, 40), cx = 24, cy = 21;
  for (let yy = 0; yy < 40; yy++) for (let xx = 0; xx < 48; xx++) { const d = ((xx - cx) / 20) ** 2 + ((yy - cy) / 16) ** 2; if (d < 1) P(x, xx, yy, col, Math.floor(80 * (1 - d))); }
  halos.set(col, h); return h;
 }
 // ---------- text (game FONT, 3x5) drawn in 2x space so long names can shrink in half pixels ----------
 const glyph = ch => { try { return FONT[ch] || FONT['?']; } catch (e) { return null; } };
 const tw = s => s.length * 4 - 1;
 const TSH630 = { ULTIMATE: 'ULT', 'ALL-AMERICAN': 'AA', THANKSGIVING: 'TGIV', VETERANS: 'VET', LEGACY: 'LEG', CAREER: 'CAR', BAGGATWAAN: 'TW' };
 function tagLay(tags, ax, ay, aw, ah) {   // where each tag goes on the art window: [{ tg, n, x, y }]
  tags = tags || [];
  const stack = () => tags.map((tg, k) => ({ tg: tg, n: String(tg[0] || ''), x: ax, y: ay + ah - 7 - k * 8 }));
  if (tags.length < 2 || Wn.__rl_no630tag) return stack();
  let ns = tags.map(t => String(t[0] || ''));
  const tot = () => ns.reduce((a, n) => a + tw(n) + 5, -1);
  if (tot() > aw) ns = ns.map(n => TSH630[n] || n);
  if (tot() > aw) return stack();
  let x0 = ax;
  return tags.map((tg, i) => { const o = { tg: tg, n: ns[i], x: x0, y: ay + ah - 7 }; x0 += tw(ns[i]) + 5; return o; });
 }
 // draws s with its left edge at X (card px), squeezing to maxW card px when needed
 function txt(g, s, X, Y, col, shadow, maxW, align) {
  s = String(s == null ? '' : s).toUpperCase();
  if (!s) return 0;
  const w0 = tw(s), w = maxW && w0 > maxW ? maxW : w0, kx = w / w0;
  if (align === 'center') X = Math.round(X - w / 2);
  else if (align === 'right') X = X - w;
  const draw = (ox, oy, c) => {
   g.fillStyle = c;
   for (let i = 0; i < s.length; i++) {
    const gl = glyph(s[i]);
    if (!gl) continue;
    for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (gl[r][q] === '#') {
     const x0 = Math.round((ox + (i * 4 + q) * kx) * SC), x1 = Math.max(x0 + 1, Math.round((ox + (i * 4 + q + 1) * kx) * SC));
     g.fillRect(x0, (oy + r) * SC, x1 - x0, SC);
    }
   }
  };
  if (shadow) draw(X + 1, Y + 1, shadow);
  draw(X, Y, col);
  return w;
 }

 // rank insignia (allcards.py) - pixel chevrons / rockers / star
 function insignia(x, X, Y, k, col) {
  col = col || '#ffd84d';
  const ch = [0, 1, 1, 2, 3, 3, 3, 3, 3][k], ro = [0, 0, 1, 0, 0, 1, 2, 3, 3][k];
  if (k === 0) { if (x) R(x, X, Y + 3, 5, 1, col); return 6; }
  if (x) for (let n = 0; n < ch; n++) [[2, 0], [1, 1], [3, 1], [0, 2], [4, 2]].forEach(([a, b]) => P(x, X + a, Y + n * 2 + b, col));
  let w = 6;
  if (x) for (let n = 0; n < ro; n++) [[0, 0], [4, 0], [1, 1], [2, 1], [3, 1]].forEach(([a, b]) => P(x, X + 6 + a, Y + n * 2 + b, col));
  if (ro) w = 12;
  if (k === 8) { if (x) [[2, 0], [1, 1], [2, 1], [3, 1], [0, 2], [4, 2], [2, 2], [1, 3], [3, 3]].forEach(([a, b]) => P(x, X + 12 + a, Y + 1 + b, col)); w = 18; }
  return w;
 }
 const RANK_AB = {
  VTARM: ['PVT', 'PFC', 'SPC', 'CPL', 'SGT', 'SSG', 'SFC', 'MSG', 'SGM'],
  VTMAR: ['PVT', 'PFC', 'LCPL', 'CPL', 'SGT', 'SSGT', 'GYSGT', 'MSGT', 'SGTMAJ'],
  VTNAV: ['SR', 'SA', 'SN', 'PO3', 'PO2', 'PO1', 'CPO', 'SCPO', 'MCPO'],
  VTCG: ['SR', 'SA', 'SN', 'PO3', 'PO2', 'PO1', 'CPO', 'SCPO', 'MCPO'],
  VTAF: ['AB', 'AMN', 'A1C', 'SRA', 'SSGT', 'TSGT', 'MSGT', 'SMSGT', 'CMSGT'],
  VTSF: ['SPC1', 'SPC2', 'SPC3', 'SPC4', 'SGT', 'TSGT', 'MSGT', 'SMSGT', 'CMSGT']
 };

 // ---------- the card (card7 of allv7.py with the v8 / v9 palette) ----------
 // s: { pal, bpal, first, last, ovr, pos, ab, num, c1, c2, label, labcol, banner, dark, halo, artedge, ring, rays, tags,
 //      rank, rankAb, box, art (canvas), artFeet (bool: draw art with feet at y 42), sil }
 function draw(s) {
  const key = s.pal, m = M[key], bm = M[s.bpal || key] || m;
  const hiA = s.art && s.art.hi && s.art.wide ? s.art : null, SC0 = SC; let [c1x, x] = mk(CW, CH), cTop = null, xb = null;
  x.drawImage(plate(key, s.box), 0, 0);
  if (s.ring) BOX(x, 4, 4, CW - 8, CH - 8, s.ring);
  const ax = 6, ay = 6, aw = 48, ah = 40;
  R(x, ax - 1, ay - 1, aw + 2, ah + 2, s.artedge || m.lo);
  const dk = key === 'ULT' ? ['#3e6678', '#0e1c24'] : s.dark || [mix(sh(m.base, .45), '#202a33', .4), mix(sh(m.base, .22), '#121a21', .4)];
  for (let j = 0; j < ah; j++) { const t = Math.min(4, Math.floor(j / ah * 5)) / 4; R(x, ax, ay + j, aw, 1, mix(dk[0], dk[1], t)); }
  const cx = ax + aw / 2, cy = ay + 21, halo = s.halo || m.base;
  x.drawImage(haloOf(halo), ax, ay);   // B8: cached per colour (was 1,900 fills per card)
  if (s.rays) {   // Baggatwaan light rays (static, no sparkles)
   const seen = new Set;
   for (let k = 0; k < 14; k += 2) for (let r = 6; r < 40; r++) for (const da of [-6, -3, 0, 3, 6]) {
    const a = (k * 360 / 14 + 9 + da * (r / 40)) * Math.PI / 180, X = Math.trunc(cx + Math.cos(a) * r), Y = Math.trunc(cy + Math.sin(a) * r);
    if (X >= ax && X < ax + aw && Y >= ay && Y < ay + ah && !seen.has(X + ',' + Y)) { seen.add(X + ',' + Y); P(x, X, Y, s.rays, 70); }
   }
  }
  R(x, cx - 9, ay + 37, 18, 1, '#000000', 120);
  if (hiA) { xb = x; [cTop, x] = mk(CW, CH); }   // the sharp player goes between the two layers
  else if (s.art) {
   try {
    const a = s.art;
    if (s.artFeet) x.drawImage(a, Math.round(cx - a.width / 2), ay + 37 - a.height);
    else if (a.width > 32) x.drawImage(a, 0, 2, 48, 40, ax, ay, aw, ah);
    else x.drawImage(a, ax + 8, ay + 6 + (s.dy || 0));
   } catch (e) { fail('art', e); }
  }
  if (key === 'ULT' || key === 'L' && !s.banner) {   // prism streak across the art (sweep2 rainbow, frame 3)
   const cols = ['#ff6a6a', '#ffb14d', '#fff36a', '#7dff7a', '#6ad8ff', '#8a7dff', '#ff7ae0', '#fff36a', '#ffffff'];
   for (let j = 0; j < ah; j++) for (let i = 0; i < aw; i++) { const d = i + j; if (d < 9) P(x, ax + i, ay + j, cols[d], 110); }
  }
  // 1.6 B29c (Charlie: the ULTIMATE tag on a 2-tag card covered the player): 2+ tags sit side by side on the art's bottom
  // edge (short names if needed) instead of stacking up over the player. Kill: window.__rl_no630tag
  const TL = tagLay(s.tags, ax, ay, aw, ah);
  TL.forEach(o => {
   const w = tw(o.n) + 4;
   R(x, o.x, o.y, w, 7, o.tg[2] || m.lo);
   R(x, o.x + 1, o.y + 1, w - 2, 5, o.tg[1]);
  });
  const [fg, shd] = tcol(m);
  let ty;
  if (s.rank != null) {
   R(x, 5, 61, CW - 10, 1, '#c8102e'); R(x, 5, 62, CW - 10, 7, '#1c3f8c'); R(x, 5, 69, CW - 10, 1, '#ffffff');
   ty = 72;
  } else {
   let lb = s.banner;
   if (key === 'ULT') lb = ['#e8fbff', '#0b2a3a', null];
   if (lb) {
    R(x, 5, 63, CW - 10, 7, lb[0]);
    if (lb[2]) { R(x, 5, 63, CW - 10, 1, lb[2]); R(x, 5, 69, CW - 10, 1, lb[2]); }
    else for (let i = 0; i < CW - 10; i++) { P(x, 5 + i, 63, RB[(Math.floor(i / 3) + 3) % 7]); P(x, 5 + i, 69, RB[(Math.floor(i / 3) + 6) % 7]); }
   } else { R(x, 6, 62, CW - 12, 1, m.lo); R(x, 6, 63, CW - 12, 1, m.hi); }
   ty = 73;
  }
  // team line plate
  const sline = (s.ab || '') + (s.num != null && s.num !== '' ? ' NO.' + s.num : '');
  const slw = Math.min(tw(sline), 40), pw = 6 + slw + 4, px0 = Math.floor(CW / 2 - pw / 2);
  if (sline) {
   R(x, px0, ty - 1, pw, 7, m.lo, 200);
   R(x, px0 + 2, ty, 5, 5, '#000000'); R(x, px0 + 3, ty + 1, 3, 3, s.c1 || '#8c9298'); R(x, px0 + 3, ty + 2, 3, 1, s.c2 || '#5c6268');
  }
  const T6 = { f: bm.base, hi: bm.hi, lo: bm.lo, ink: bm.lo }, Tm = { f: m.base, hi: m.hi, lo: m.lo, ink: m.lo };
  const ovr3 = s.ovr != null && String(s.ovr).length >= 3 && !Wn.__rl_no604ovr3;
  const bx = s.box ? 10 : 4, by = s.box ? 5 : 3, chipR = s.box ? CW - 10 : CW - 4, chipY = s.box ? 6 : 4;
  if (s.box) {   // rink corners: art window follows the curve, then the card corners
   const b0 = metal(m.base, 1.05), b1 = metal(m.base, .8), r = 8, X0 = ax - 1, Y0 = ay - 1, X1 = ax + aw, Y1 = ay + ah;
   [[X0 + r, Y0 + r, -1, -1], [X1 - r, Y0 + r, 1, -1], [X0 + r, Y1 - r, -1, 1], [X1 - r, Y1 - r, 1, 1]].forEach(([c0, d0, sx, sy]) => {
    for (let dy = 0; dy <= r; dy++) for (let dx = 0; dx <= r; dx++) { const X = c0 + sx * dx, Y = d0 + sy * dy, d = Math.hypot(dx, dy); if (d > r + .5) P(x, X, Y, mix(b0, b1, Y / CH)); else if (d > r - .5) P(x, X, Y, m.lo); }
   });
   const rr = 14, fc = metal(m.base, .9);
   [[rr, rr, -1, -1], [CW - 1 - rr, rr, 1, -1], [rr, CH - 1 - rr, -1, 1], [CW - 1 - rr, CH - 1 - rr, 1, 1]].forEach(([c0, d0, sx, sy]) => {
    for (let dy = 0; dy <= rr; dy++) for (let dx = 0; dx <= rr; dx++) { const X = c0 + sx * dx, Y = d0 + sy * dy, d = Math.hypot(dx, dy); if (d > rr + .5) { x.clearRect(X, Y, 1, 1); if (xb) xb.clearRect(X, Y, 1, 1); } else if (d > rr - .5) P(x, X, Y, m.lo); else if (d > rr - 1.5) P(x, X, Y, m.hi); else if (d > rr - 3.5) P(x, X, Y, fc); }
   });
  }
  // overall badge + position chip (shapes)
  if (s.ovr != null) {
   // 1.6.2 / 1.7 (Dec 12): a 3-digit OVR (ULTIMATE past 99, v670ult) gets a badge 2 px wider on the left, so the digits keep a
   //  1 px margin on both sides. 1-2 digit cards: unchanged, pixel for pixel. Kill __rl_no604ovr3
   if (ovr3) { R(x, bx - 2, by, 17, 10, T6.lo); R(x, bx - 1, by + 1, 15, 8, T6.f); R(x, bx - 1, by + 1, 15, 1, T6.hi); }
   else { R(x, bx, by, 15, 10, T6.lo); R(x, bx + 1, by + 1, 13, 8, T6.f); R(x, bx + 1, by + 1, 13, 1, T6.hi); }
   R(x, bx + 2, by + 10, 11, 1, T6.lo); R(x, bx + 4, by + 11, 7, 1, T6.lo); R(x, bx + 3, by + 9, 9, 1, T6.f); R(x, bx + 5, by + 10, 5, 1, T6.f);
  }
  const pos = String(s.pos || '').toUpperCase().slice(0, 4), cw = pos ? tw(pos) + 4 : 0, cx0 = chipR - cw;
  if (pos) { R(x, cx0, chipY, cw, 7, Tm.lo); R(x, cx0 + 1, chipY + 1, cw - 2, 5, '#ffffff'); }
  if (s.rank != null) { const k = s.rank, ab = s.rankAb, iw = insignia(null, 0, 0, k), tot = iw + 2 + tw(ab), x0 = Math.floor(CW / 2 - tot / 2); insignia(x, Math.max(6, x0), 63, k); }
  // ---- 2x pass: everything with letters ----
  if (hiA) SC = 4;
  try {
  const [c2, g] = mk(CW * SC, CH * SC);
  g.drawImage(c1x, 0, 0, CW * SC, CH * SC);
  if (hiA) { g.save(); g.beginPath(); g.rect(ax * SC, ay * SC, aw * SC, ah * SC); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(hiA.wide, ax * SC, (ay - 1) * SC, 48 * SC, 40 * SC); g.restore(); g.imageSmoothingEnabled = false; g.drawImage(cTop, 0, 0, CW * SC, CH * SC); }
  TL.forEach(o => txt(g, o.n, o.x + 2, o.y + 1, o.tg[3] || m.lo));
  if (s.first) txt(g, s.first, CW / 2, 48, fg, shd, 50, 'center');
  txt(g, s.last, CW / 2, s.first ? 55 : 52, fg, shd, 50, 'center');
  if (s.rank != null) { const k = s.rank, ab = s.rankAb, iw = insignia(null, 0, 0, k), tot = iw + 2 + tw(ab), x0 = Math.max(6, Math.floor(CW / 2 - tot / 2)); txt(g, ab, x0 + iw + 2, 63, '#ffd84d', null, CW - 12 - iw - 2 - (x0 - 6)); }
  else {
   const lb = key === 'ULT' ? ['#e8fbff', '#0b2a3a'] : s.banner;
   if (lb) txt(g, s.label, CW / 2, 64, lb[1], null, 48, 'center');
   else txt(g, s.label, CW / 2, 65, s.labcol || fg, s.labcol ? null : shd, 48, 'center');
  }
  if (sline) txt(g, sline, px0 + 8, ty, '#ffffff', null, 40);
  if (s.ovr != null) { const light = lum(T6.f) > .62; if (ovr3) txt(g, String(s.ovr), bx + (light ? 1 : 0), by + 3, light ? T6.ink : '#ffffff', light ? null : T6.lo); else txt(g, String(s.ovr), bx + 8, by + 3, light ? T6.ink : '#ffffff', light ? null : T6.lo, 13, 'center'); }
  if (pos) txt(g, pos, cx0 + 2, chipY + 1, Tm.ink);
  if (s.sil) { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, CW * SC, CH * SC); g.globalCompositeOperation = 'source-over'; }
  LOG.drawn++;
  return c2;
  } finally { SC = SC0; }
 }

 // ---------- coach sprite (coach.py, approved coach_crew_v1) ----------
 const CFIX = { o: '#0d0d0d', C: '#c8c8c8', c: '#787880', W: '#f2f2f2', v: '#c4c4cc', K: '#ffffff', k: '#1c1c1e', X: '#282830', M: '#ffffff', m: '#cdd6da', n: '#96a0a6', P: '#c4aa78', p: '#a0885c', B: '#785230', b: '#5a3c22', R: '#e6e6e6', e: '#1c1c1e', r: '#d02020', y: '#ffe14d' };
 const SKIN = [['#ffdcb6', '#f0c090', '#c99a68'], ['#f8d2a2', '#dcac78', '#b0804e'], ['#e4ae7c', '#c48a56', '#9a6436'], ['#c8905e', '#a26a3e', '#7a4a26'], ['#a8724a', '#7e4f2f', '#5c361d'], ['#90603e', '#664029', '#4a2c19']];
 const HAIR = { black: ['#2a2420', '#14100e'], brown: ['#6a4426', '#4a2e18'], blond: ['#e8c060', '#b8903a'], gray: ['#b8b8b8', '#8a8a8a'], red: ['#b8542a', '#8a3a1a'] };
 const HEADS = {
  cap: ['....oooooo........', '...oHHHHHwo.......', '..oHHHHHHHHo......', '..oHHHHHHHHHoo....', '..ohhhhhhhhhhhho..', '..oaASSSSSSSSo....', '..oAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  visor: ['....ooooo.........', '...oAAAAAo........', '..oAAAAAAAAo......', '..oHHHHHHHHHoo....', '..ohhAAAAhhhhhho..', '..oaASSSSSSSSo....', '..oAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  short: ['....oooooo........', '...oAAAAAAo.......', '..oAAAAAAAAo......', '..oAAAAAAAAAo.....', '..oaAAAAAAZSSo....', '..oaASSSSSSSSo....', '..oAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  buzz: ['....oooooo........', '...oaZZZZZo.......', '..oaSSSSSSSo......', '..oaSSSSSSSSo.....', '..oaSSSSSSZSSo....', '..oaSSSSSSSSSo....', '..oSsSSSSSeSSSo...', '..oSSSSSSSSSSo....', '...oSSSSSssSo.....'],
  curly: ['.....oooooo.......', '...ooAaAaAAo......', '..oAaAAaAAaAo.....', '.oAAaAAAaAAAAo....', '.oaAAaAAAAZSSo....', '.oAaASSSSSSSSo....', '.oaAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....']
 };
 const BODIES = {
  clip: ['....oTJJJJTo......', '...oJJJJJTJJo.....', '..oJJJJJJTJJJoBBo.', '..oJjJJJJJJJJBRRB.', '..oJjJJJJJJJjBRRB.', '..oJjjjjjjjSSBRRB.', '..oJJJJJJJJJoBBBo.', '...obbbbbbbbo.....', '...oPPPPPPPPo.....', '...oPPPpoPPPo.....', '...oPPPo.oPPo.....', '...okkkko.okkko...', '....oooo...ooo....'],
  whistle: ['....oTJJJJTo......', '...oJJJTJJTJo.....', '..oJJJJJTJTJJo....', '..oJjJJJJCCJJo....', '..oJjJJJJccJJo....', '..oJjJJJJJJJJo....', '..oJjSJJJJJJJo....', '...obbbbbbbbo.....', '...oPPPPPPPPo.....', '...oPPPpoPPPo.....', '...oPPPo.oPPo.....', '...okkkko.okkko...', '....oooo...ooo....'],
  hoodie: ['...oJJJJJJJo......', '..oJJjTTTjJJo.....', '..oJJJJTJJJJJo....', '..oJjJJJJJJJJo....', '..oJjJJJJJJJJo....', '..oJjJJjjjjJJo....', '..oJjSJJJJJJJo....', '...ojjjjjjjjo.....', '...oXXXXXXXXo.....', '...oXXXnoXXXo.....', '...oXXXo.oXXo.....', '...okkkko.okkko...', '....oooo...ooo....']
 };
 function facial(rows, kind) {
  rows = rows.map(r => r.split(''));
  if (kind === 'mustache') { rows[7][10] = 'A'; rows[7][11] = 'A'; rows[7][12] = 'A'; }
  if (kind === 'beard') { for (let q = 8; q < 13; q++) rows[7][q] = 'A'; rows[8] = '...oAAAAAAAAo.....'.split(''); rows.push('....oAAAAAo.......'.split('')); }
  if (kind === 'stubble') for (const q of [7, 9, 11]) rows[8][q] = 's';
  return rows.map(r => r.join(''));
 }
 const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
 const coachCache = new Map;
 function coachSprite(seed, team) {
  const k = seed + '|' + team.join(',');
  if (coachCache.has(k)) return coachCache.get(k);
  const h = hash(seed), head = ['cap', 'cap', 'visor', 'short', 'buzz', 'curly'][h % 6], face = [null, null, 'stubble', 'mustache', 'beard'][(h >>> 4) % 5];
  const skin = (h >>> 8) % 6, hair = ['black', 'brown', 'blond', 'gray', 'red', 'brown', 'black'][(h >>> 12) % 7], body = ['clip', 'whistle', 'hoodie'][(h >>> 16) % 3];
  let hr = HEADS[head]; if (face) hr = facial(hr, face);
  let rows = ['.'.repeat(18), '.'.repeat(18)].concat(hr.slice(0, 9), BODIES[body].slice(0, 13));
  if (hr.length > 9) rows[11] = rows[11].split('').map((bc, i) => hr[9][i] !== '.' ? hr[9][i] : bc).join('');
  rows = rows.slice(0, 24);
  const sk = SKIN[skin], hc = HAIR[hair], capc = team[0];
  const pal = Object.assign({}, CFIX, { S: sk[1], s: sk[2], Z: sk[0], A: hc[0], a: hc[1], H: capc, h: sh(capc, .72), w: mix(capc, '#ffffff', .45), J: team[0], j: sh(team[0], .72), T: team[1], t: sh(team[1], .72) });
  const [c, x] = mk(18, 24);
  rows.forEach((r, y) => { for (let q = 0; q < r.length; q++) if (r[q] !== '.' && pal[r[q]]) P(x, q, y, pal[r[q]]); });
  // trim the 2 empty top rows so the feet sit on the art floor
  const [c2, x2] = mk(18, 22); x2.drawImage(c, 0, -2);
  coachCache.set(k, c2);
  return c2;
 }

 // ---------- crew at player scale (crew2.py: 1.25x nearest, 1-pixel eyes, player outline) ----------
 const crewBig = new WeakMap;
 function crewScale(src) {
  if (!src || !src.width) return null;
  let out = crewBig.get(src);
  if (out) return out;
  const sw = src.width, shh = src.height, sx = src.getContext('2d').getImageData(0, 0, sw, shh).data;
  let x0 = sw, y0 = shh, x1 = -1, y1 = -1;
  for (let y = 0; y < shh; y++) for (let X = 0; X < sw; X++) if (sx[(y * sw + X) * 4 + 3]) { x0 = Math.min(x0, X); y0 = Math.min(y0, y); x1 = Math.max(x1, X); y1 = Math.max(y1, y); }
  if (x1 < 0) return null;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, at = (X, Y) => { if (X < 0 || Y < 0 || X >= w || Y >= h) return [0, 0, 0, 0]; const i = ((Y + y0) * sw + X + x0) * 4; return [sx[i], sx[i + 1], sx[i + 2], sx[i + 3]]; };
  const dark = p => p[3] && p[0] < 40 && p[1] < 40 && p[2] < 40, skinish = p => p[3] && p[0] > 120 && p[0] > p[2] + 30;
  const eyes = new Set;
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) if (dark(at(X, Y)) && (skinish(at(X - 1, Y)) || skinish(at(X + 1, Y)))) eyes.add(X + ',' + Y);
  const k = 1.25, W2 = Math.round(w * k), H2 = Math.round(h * k), first = new Set;
  const [c, x] = mk(W2 + 2, H2 + 2), id = x.createImageData(W2 + 2, H2 + 2), d = id.data;
  const put = (X, Y, p) => { const i = (Y * (W2 + 2) + X) * 4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3]; };
  const body = [];
  for (let Y = 0; Y < H2; Y++) for (let X = 0; X < W2; X++) {
   const sX = Math.min(w - 1, Math.floor(X / k)), sY = Math.min(h - 1, Math.floor(Y / k)), kk = sX + ',' + sY;
   let p = at(sX, sY);
   if (eyes.has(kk)) { if (first.has(kk)) p = skinish(at(sX - 1, sY)) ? at(sX - 1, sY) : at(sX + 1, sY); else first.add(kk); }
   if (p[3]) body.push([X + 1, Y + 1, p]);
  }
  const OL = [13, 13, 13, 255];
  for (const [X, Y] of body) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(X + dx, Y + dy, OL);
  for (const [X, Y, p] of body) put(X, Y, p);
  x.putImageData(id, 0, 0);
  out = { c: c, bx: x0, by: y0, bw: w, bh: h };
  crewBig.set(src, out);
  return out;
 }

 // ---------- what is this card? ----------
 const PPs = id => { try { return typeof PP === 'function' ? PP(id) : null; } catch (e) { return null; } };
 const Ts = id => { try { const t = typeof T === 'function' ? T(id) : null; return t && t.id === id ? t : null; } catch (e) { return null; } };
 const okHex = c => /^#[0-9a-f]{6}$/i.test(String(c || ''));
 function splitName(n) {
  const w = String(n || '').toUpperCase().trim().split(/\s+/).filter(Boolean);
  if (w.length <= 1) return ['', w[0] || ''];
  return [w.slice(0, -1).join(' '), w[w.length - 1]];
 }
 function teamBits(tid, fallbackAb) {
  const t = Ts(tid);
  return { ab: (t && (t.abbr || t.name) || fallbackAb || String(tid || '').replace(/^VT/, '').slice(0, 3) || '').toUpperCase().slice(0, 4), c1: t && okHex(t.c1) ? t.c1 : '#8c9298', c2: t && okHex(t.c2) ? t.c2 : '#5c6268' };
 }
 function numOf(pid, p) {
  // Dec 12 (Charlie): one number everywhere - the face shows the number he wears in the lobby, rosters and in game (the
  //  game's jerseyNo). Before, the face could take a real-life number the game never uses (TKT-3: 12 on the face, 89 in
  //  game). Kill __rl_no604num (the old order below).
  if (!Wn.__rl_no604num && typeof jerseyNo === 'function') { try { const v = jerseyNo(p && p.id != null ? p : (PPs(pid) || { id: pid })); if (v != null && v !== '') return v; } catch (e) {} }
  if (p && p.num != null && p.num !== '') return p.num;
  if (p && p.wnum != null && p.wnum !== '') return p.wnum;
  try { if (typeof baseNums15 === 'function') { const N = baseNums15(); if (N && N[pid] != null) return N[pid]; } } catch (e) {}
  try { if (typeof realNum15 === 'function') { const v = realNum15(p); if (v != null) return v; } } catch (e) {}
  try { if (typeof seedNum15 === 'function') return seedNum15(pid); } catch (e) {}
  return null;
 }
 const rarOf = pid => { try { return Math.max(0, Math.min(2, V22.rarOf(pid) | 0)); } catch (e) { return 0; } };
 function boxArt(pid, tid) {
  const p = PPs(pid);
  if (!p || typeof RL12 === 'undefined' || !RL12.FR) return null;
  if (Wn.PRO730 && PRO730.on() && PRO730.card) { let kit = null; try { kit = V22.kitOf(pid, tid); } catch (e) {} const h = PRO730.card(pid, kit, true); if (h) return h; }
  const gk = p.pos === 'G', name = gk ? (RL12.FR.bxgoalie_stand_front ? 'bxgoalie_stand_front' : 'g_idle') : (RL12.FR.bx_idle ? 'bx_idle' : 'idle'), f = RL12.FR[name];
  if (!f) return null;
  const [c, x] = mk(48, 40), ax = Math.round(24 - f[3][0].length / 2 + f[0]), ay = 38;
  const was = Wn.__box601spr; Wn.__box601spr = 1;
  try {
   let kit = null; try { kit = V22.kitOf(pid, tid); } catch (e) {}
   const drawn = !gk && Wn.V17 && V17.drawP && V17.drawP(x, name, { x: ax, y: ay, pl: p }, kit, true);
   if (!drawn) RL12.draw(x, name, ax, ay, kit, true, { skin: typeof skinOf === 'function' ? skinOf(p) : 0 });
  } catch (e) { fail('box', e); } finally { Wn.__box601spr = was; }
  return c;
 }
 function cropFeet(c) {   // trim transparent rows under the feet so the sprite stands on the art floor
  try {
   const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
   let yb = -1; for (let y = c.height - 1; y >= 0 && yb < 0; y--) for (let X = 0; X < c.width; X++) if (d[(y * c.width + X) * 4 + 3]) { yb = y; break; }
   if (yb < 0) return c;
   const [o, x] = mk(c.width, yb + 1); x.drawImage(c, 0, 0); return o;
  } catch (e) { return c; }
 }
 function lazyArt(s, key, mkA) {   // drawn at paint time; a new-model picture whose textures still load is asked again
  let A = null, got = false; s.artKey = key + (Wn.PRO730 && PRO730.on() ? '|P' : '');
  Object.defineProperty(s, 'art', { enumerable: true, configurable: true, get() { if (!got) { got = true; try { A = mkA(); } catch (e) { fail('art22', e); } if (A && A.wait) got = false; } return A; }, set(v) { A = v; got = true; } });
 }
 function playerSpec(pid, sil) {
  const p = PPs(pid);
  if (!p) return null;
  let tid = null; try { tid = V22.teamOfCard(pid); } catch (e) { tid = p.team; }
  const r = rarOf(pid), sp = String(pid);
  const [first, last] = splitName(p.n);
  const s = { pal: RP[r], first, last, ovr: p.ovr, pos: p.pos, num: numOf(pid, p), label: RN[r], kind: 'player' };
  Object.assign(s, teamBits(p.leg ? p.legTeam : tid));
  let art = null;
  const isBox = /^BX/.test(sp) || (!Wn.__rl_no671 && /^U_BX/.test(sp));   // Dec 12: a box card's ULTIMATE keeps the box face (v671ultall). Kill __rl_no671
  if (isBox || p.box601) s.box = 1;   // B8: legacy box cards (Johnny Tally) get the rink corners too
  try { if (s.box && !Wn.__rl_no631cpos && !Wn.__rl_no629bxpos && Wn.BXPOS629 && BXPOS629.SH && BXPOS629.SH[s.pos]) s.pos = BXPOS629.SH[s.pos]; } catch (e) {}   // B30h: box cards show box positions (F / T / D / FO / G), never SSDM / LSM
  if (isBox) { s.kind = 'box'; if (Wn.PRO730 && PRO730.on() && !Wn.__rl_no606lazy) lazyArt(s, 'bx|' + pid + '|' + (tid || ''), () => boxArt(pid, tid)); else { art = boxArt(pid, tid); if (art) { art = art.hi ? art : cropFeet(art); s.artFeet = 1; } } }
  // 1.6 B8 perf: the sprite is drawn only when the face is painted (visible cards first), not for all 2,500 cards at
  // open. Same canvas, same cache (V22.artCanvas), same face key (pid + team + silhouette). Kill: __rl_no606lazy
  if (!art && !s.artKey && !Wn.__rl_no606lazy) {
   lazyArt(s, 'a22|' + pid + '|' + (tid || '') + '|' + (sil ? 1 : 0), () => V22.artCanvas(pid, tid, sil));
  } else if (!s.artKey) {
   if (!art) { try { art = V22.artCanvas(pid, tid, sil); } catch (e) { fail('art22', e); } }
   s.art = art;
  }
  const hk = (() => { try { return Wn.HON25 && HON25.kindOf ? HON25.kindOf(pid) : null; } catch (e) { return null; } })();
  const uv = (() => { try { return Wn.ULT331 && ULT331.isU && ULT331.isU(pid) ? (HON25 && HON25.kindOf ? HON25.kindOf(ULT331.srcOf(pid)) || 'u' : 'u') : null; } catch (e) { return /^U_/.test(sp) ? 'u' : null; } })() || (/^U_/.test(sp) ? 'u' : null);
  const teamId = String(p.leg ? p.legTeam || '' : tid || p.team || '');
  if (uv) {
   Object.assign(s, { pal: 'ULT', label: 'ULTIMATE', halo: '#ffffff', kind: 'ult' });
   if (uv === 'aa') Object.assign(s, { ring: '#d4202c', tags: [['AA', '#d4202c', '#2a4bb8', '#ffffff']], kind: 'ultaa' });
   if (uv === 'tew') Object.assign(s, { ring: '#e2ad1c', tags: [['TW', '#ffcc33', '#a67a12', '#000000']], halo: '#fff3a8', kind: 'ulttw' });
  } else if (hk === 'aa') Object.assign(s, { pal: 'AA', label: 'ALL-AMERICAN', banner: ['#d4202c', '#ffffff', '#2a4bb8'], dark: ['#8a1420', '#2a0408'], halo: '#ff7782', artedge: '#ffffff', kind: 'aa' });
  else if (hk === 'tew') {
   let lab = 'BAGGATWAAN'; try { if (Wn.N31 && N31.sub) lab = String(N31.sub('BAGGATWAAN')).toUpperCase(); } catch (e) {}
   Object.assign(s, { pal: 'L', label: lab, banner: ['#ffcc33', '#000000', '#a67a12'], dark: ['#5a4208', '#0a0600'], halo: '#ffe58a', rays: '#ffdc64', kind: 'tw' });
  } else if (p.leg) Object.assign(s, { pal: 'LEG', label: 'LEGACY', ab: 'HOF', c1: '#8a5a2a', c2: '#f5dd8f', kind: 'leg' });
  else if (/^VC494-/.test(sp) || /^VT/.test(teamId) && RANK_AB[teamId]) {
   const b = (() => { try { return Wn.VC494 && VC494.BASE ? VC494.BASE[(/^VC494-([A-Z]+[0-9])/.exec(sp) || [])[1]] : null; } catch (e) { return null; } })();
   const br = b && b.t || teamId, rk = Math.max(0, Math.min(8, p.rk494 | 0));
   Object.assign(s, { pal: 'VET', bpal: 'L', kind: 'vet' }, teamBits(br));
   if (/^VC494-/.test(sp)) Object.assign(s, { rank: rk, rankAb: (RANK_AB[br] || RANK_AB.VTARM)[rk], rankFull: (() => { try { return VC494.rankName(br, rk); } catch (e) { return ''; } })() }); else s.label = 'VETERANS';
  } else if (teamId === 'GSC') Object.assign(s, { pal: 'GSC', bpal: RP[r], labcol: '#000000', dark: ['#76808a', '#2a3038'], halo: '#ffffff', tags: [['COLLAB', '#111214', '#cfd6dc', '#f4f4f4']], kind: 'gsc', ab: 'GSC', c1: '#8c9298', c2: '#111214' });
  else if (teamId === 'TKT') Object.assign(s, { pal: 'TK', bpal: RP[r], dark: ['#5a4410', '#1a1204'], halo: '#ffd27a', labcol: '#000000', ab: 'TKT', c1: '#8a5a2b', c2: '#d6202c', kind: 'tk' });
  else if ((() => { try { return Wn.CAR459 && CAR459.isCard && CAR459.isCard(pid); } catch (e) { return false; } })()) Object.assign(s, { pal: 'CAR', label: 'CAREER', dark: ['#0d6b5e', '#041a17'], halo: '#3dffc8', kind: 'car' });
  else if ((() => { try { return V22.gh16(pid); } catch (e) { return false; } })()) Object.assign(s, { pal: 'GH', label: 'GHOST', kind: 'gh' });
  else if (/^CU30-/.test(sp) || (Wn.C30 && C30.isC30 && (() => { try { return C30.isC30(pid); } catch (e) { return false; } })())) Object.assign(s, { ab: 'CUSTOM', c1: '#8c9298', c2: '#5c6268', kind: 'custom' });
  // Dec 12 (Charlie): an ULTIMATE keeps its base card's group look - team tag (HOF for a legacy card, GSC, CUSTOM ...) and
  //  group tags (LEGACY, COLLAB, GHOST, VETERANS, THANKSGIVING, CAREER) next to its ULTIMATE tag. Kill __rl_no604ugrp
  if (uv && !Wn.__rl_no604ugrp) {
   try {
    let b = sp; for (let i = 0; i < 3 && Wn.ULT331 && ULT331.isU(b); i++) b = ULT331.srcOf(b);
    const bs = b !== sp ? playerSpec(b, sil) : null;
    if (bs) {
     if (bs.ab) s.ab = bs.ab;
     if (bs.c1) { s.c1 = bs.c1; s.c2 = bs.c2; }
     const skip = uv === 'u' ? /^(ULTIMATE)$/ : /^(ULTIMATE|ALL-AMERICAN|BAGGATWAAN|AA|TW)$/;
     const mine = s.tags || [], add = (bs.tags || []).filter(t => t && t[0] && !skip.test(String(t[0]).toUpperCase()) && !mine.some(x => x[0] === t[0]));
     if (add.length) s.tags = mine.concat(add);
    }
   } catch (e) { fail('ugrp', e); }
  }
  s.rar = r;
  return realRar(s);
 }
 // B8b (kill __rl_no605rar): the rarity line always says the card's REAL rarity (COMMON / RARE / LEGENDARY, the game's own
 // V22.rarOf tiers). Special cards keep their colours and art; their type (GHOST, ALL-AMERICAN, BAGGATWAAN, ULTIMATE,
 // LEGACY, VETERANS, CAREER, THANKSGIVING) moves to a small tag in the art window. VETERANS cards (VC494) get the rarity on a
 // red / white / blue stripe and their current RANK (the call-sign card's promotions, v494) as a gold tag.
 const TYPE_TAG = { ult: ['ULTIMATE', '#0b2a3a', '#e8fbff', '#e8fbff'], ultaa: ['ULTIMATE', '#0b2a3a', '#e8fbff', '#e8fbff'], ulttw: ['ULTIMATE', '#0b2a3a', '#e8fbff', '#e8fbff'],
  aa: ['ALL-AMERICAN', '#d4202c', '#2a4bb8', '#ffffff'], tw: [null, '#ffcc33', '#a67a12', '#000000'], leg: ['LEGACY', '#3a2412', '#f5dd8f', '#f5dd8f'],
  vet: ['VETERANS', '#ffffff', '#c8102e', '#1c3f8c'], car: ['CAREER', '#3dffc8', '#0d6b5e', '#041a17'], gh: ['GHOST', '#2a1048', '#d9c4ff', '#d9c4ff'], tk: ['THANKSGIVING', '#5a3410', '#ffd27a', '#ffd27a'] };
 function realRar(s) {
  if (!s || Wn.__rl_no605rar || s.rar == null || s.rr605) return s;
  const r = s.rar, t = TYPE_TAG[s.kind];
  if (s.kind === 'vet' && s.rank != null) {
   s.rr605 = 1;
   const rf = String(s.rankFull || '').toUpperCase();
   s.tags = [[rf && rf.length <= 10 ? rf : (s.rankAb || '').toUpperCase(), '#1c3f8c', '#c8102e', '#ffd84d']].concat(s.tags || []);
   s.rankTag = s.rank; s.rank = null;
   s.banner = ['#1c3f8c', '#ffffff', '#c8102e']; s.label = RN[r];
   return s;
  }
  if (!t) return s;
  s.rr605 = 1;
  const nm = t[0] || s.label;
  s.label = RN[r];
  if (nm && !(s.tags || []).some(x => x[0] === nm)) s.tags = (s.tags || []).concat([[nm, t[1], t[2], t[3]]]);
  return s;
 }
 const CREW_POS = { trainer: 'TRN', speed: 'SPD', strength: 'STR', oc: 'OFF', dc: 'DEF', fo: 'FO', gk: 'GK' };
 const CREW_WORD = { trainer: 'TRAINER', speed: 'SPEED', strength: 'STRENGTH', oc: 'OFFENSE', dc: 'DEFENSE', fo: 'FACEOFF', gk: 'GOALIE' };
 function crewSpec(it, sil) {
  const r = Math.max(0, Math.min(2, it.rar | 0)), m = M[RP[r]];
  let [first, last] = splitName(it.n);
  if (!first) first = CREW_WORD[it.crew] || 'CREW';
  let art = Wn.CREW751 && CREW751.crew(it.id, sil); if (!art) try { const ic = V17.icon(it.id, sil); const b = crewScale(ic); if (b) art = b.c; } catch (e) { fail('crew', e); }
  return { pal: RP[r], first, last, pos: CREW_POS[it.crew] || 'CRW', label: RN[r] + ' CREW', ab: 'CREW', c1: m.base, c2: m.lo, tags: [['CREW', '#1e1404', '#d9a520', '#ffe7a0']], art: art, artFeet: 1, kind: 'crew' };
 }
 // Dec 12 (v671ultall): an ULTIMATE coach card (won the Ultimate tournament as your coach) gets the Ultimate look. Kill __rl_no671
 function coachSpec(el, sil) {
  const s = coachSpec0(el, sil);
  try { if (s && !Wn.__rl_no671 && Wn.ULTALL671 && ULTALL671.isUltCoach(el.getAttribute('data-tid'))) Object.assign(s, { pal: 'ULT', label: 'ULTIMATE - COACH', halo: '#ffffff' }); } catch (e) {}
  return s;
 }
 function coachSpec0(el, sil) {
  const r = Math.max(0, Math.min(2, +((/\br([0-2])\b/.exec(el.className) || [])[1] || el.getAttribute('data-rar') || 0)));
  const tid = el.getAttribute('data-tid') || '', nmEl = el.querySelector('.nm'), nm = (nmEl ? nmEl.textContent : '') || String(el.getAttribute('aria-label') || '').split(' - ')[0];
  const t = Ts(tid), tb = teamBits(tid);
  const team = t ? [tb.c1, tb.c2] : ['#3a4148', '#c0c8d0'];
  let art = Wn.CREW751 && CREW751.coach(tid, nm, team[0], team[1], sil); const hi751 = !!art; if (!art) art = coachSprite((tid || '') + '|' + nm, team);
  if (sil && !hi751) { const [c, x] = mk(art.width, art.height); x.drawImage(art, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#05080b'; x.fillRect(0, 0, c.width, c.height); art = c; }
  return { pal: RP[r], first: 'HEAD COACH', last: String(nm).toUpperCase().trim(), pos: 'HC', box: /^BX/.test(tid) && !Wn.__rl_no630bxcoach, label: RN[r] + ' - COACH', ab: t ? tb.ab : (el.classList.contains('dc30') ? 'DRAFT' : ''), c1: tb.c1, c2: tb.c2, tags: [['COACH', '#1e1404', '#d9a520', '#ffe7a0']], art: art, artFeet: 1, kind: 'coach' };
 }
 function itemOf(el) {
  if (!Wn.V17 || !V17.I) return null;
  const v = el.getAttribute('data-v');
  if (v && V17.BY[v]) return V17.BY[v];
  const lab = String(el.getAttribute('aria-label') || '').replace(/ \(LOCKED\)$/, '').replace(/ X\d+$/, '');
  const r = +((/\br([0-2])\b/.exec(el.className) || [])[1]);
  const want = el.classList.contains('crew') ? (i => i.crew) : el.classList.contains('lg23') ? (i => i.leg20) : (i => i.pc27 || i.crew || i.leg20);
  const L = V17.I.filter(i => want(i) && i.n === lab);
  return L.find(i => (i.rar | 0) === r) || L[0] || null;
 }
 function specOf(el) {
  if (el.classList.contains('uni17')) return null;
  const sil = el.classList.contains('lk');
  if (el.classList.contains('cd')) {   // trade screen tiles (#tr24): data-k = c:PID or l:ITEM
   const k = String(el.getAttribute('data-k') || '');
   if (k.startsWith('c:')) return playerSpec(k.slice(2), false);
   if (k.startsWith('l:') && Wn.V17 && V17.BY[k.slice(2)]) { const it = V17.BY[k.slice(2)]; if (it.leg20 && PPs(it.leg20)) { const s = playerSpec(it.leg20, false); if (s) realRar(Object.assign(s, { pal: 'LEG', label: 'LEGACY', ab: 'HOF', kind: 'leg' })); return s; } if (it.crew) return crewSpec(it, false); }
   return null;
  }
  const pid = el.getAttribute('data-pid');
  if (pid) return playerSpec(pid, sil);
  if (el.classList.contains('cc232')) return coachSpec(el, sil);
  const fl = el.closest && el.closest('.fl17[data-v]');
  if (fl) {   // pack reveal: the flip slot index points into the opened pack
   let id = null; try { const L = V17.lastPack && V17.lastPack(); id = L && L.cards ? L.cards[+fl.getAttribute('data-v')] : null; } catch (e) {}
   const m = /^pc27\|(.+)$/.exec(String(id || ''));
   if (m && PPs(m[1])) return playerSpec(m[1], sil);
   if (id && V17.BY[id]) { const it2 = V17.BY[id]; if (it2.crew) return crewSpec(it2, sil); if (it2.leg20 && PPs(it2.leg20)) { const s = playerSpec(it2.leg20, sil); if (s) realRar(Object.assign(s, { pal: 'LEG', label: 'LEGACY', ab: 'HOF', kind: 'leg' })); return s; } return null; }
  }
  const it = itemOf(el);
  if (!it) return null;
  if (it.crew) return crewSpec(it, sil);
  if (it.pc27 && PPs(it.pc27)) return playerSpec(it.pc27, sil);
  if (it.leg20 && PPs(it.leg20)) { const s = playerSpec(it.leg20, sil); if (s) { s.pal = 'LEG'; s.label = 'LEGACY'; s.ab = 'HOF'; s.kind = 'leg'; realRar(s); } return s; }
  return null;
 }
 const keyOf = s => [s.kind, s.pal, s.bpal, s.first, s.last, s.ovr, s.pos, s.ab, s.num, s.label, s.rank, s.box, s.c1, s.c2, s.sil ? 1 : 0, (s.tags || []).map(t => t[0]).join(',')].join('|');

 // ---------- DOM: lay the new card over each .c17 ----------
 const urls = new Map, artIds = new WeakMap; let artSeq = 0;
 const artId = c => { if (!c) return 0; let v = artIds.get(c); if (!v) { v = ++artSeq; artIds.set(c, v); } return v; };
 function urlFor(s) {
  const k = keyOf(s) + '|' + (s.artKey || artId(s.art));
  let u = urls.get(k);
  if (u) return u;
  if (budget.left > 0 && performance.now() < budget.end) { try { return paint(k, s); } catch (e) { if (Wn.__rl_no631cvf && !(s.art && s.art.wait)) throw e; } }
  let q = pend.get(k); if (!q) { q = { s, els: [] }; pend.set(k, q); }
  return '\u0001' + k;   // placeholder marker: upgrade() shows the NEW-design placeholder and queues the element
 }
 const again = new Map; let againT = 0;
 function retry(k, s, els) {   // textures were still loading: paint this face again in a moment
  const n = (s.tryP | 0) + 1; if (n > 25) return; s.tryP = n; again.set(k, { s: s, els: els });
  if (!againT) againT = setTimeout(() => { againT = 0; for (const [q, v] of again) if (!pend.has(q)) pend.set(q, v); again.clear(); work(); }, 250);
 }
 function paint(k, s, els) {
  const a0 = s.art; if (a0 && a0.wait && !els) throw new Error('art loading');
  const c = draw(s), u = c.toDataURL();
  if (a0 && a0.wait && els) { retry(k, s, els); return u; }
  if (!Wn.__rl_no631cvf) { try { c.width = 0; c.height = 0; } catch (e) {} if (!u || u.length < 64) { LOG.blank = (LOG.blank | 0) + 1; throw new Error('blank face'); } }   // B30h: free the canvas now; a blank face (canvas memory full) is never cached - painted again later
  urls.set(k, u); if (urls.size > 8000) urls.delete(urls.keys().next().value);
  return u;
 }
 // quick NEW-design placeholder (metal frame, dark art window, label) - one per rarity look, drawn once
 const fbs = new Map;
 function fbUrl(s) {
  const k = [s.pal, s.bpal, s.box ? 1 : 0, s.sil ? 1 : 0, s.label, s.rank != null ? 1 : 0, s.banner ? 1 : 0].join('|');
  let u = fbs.get(k);
  if (!u) { const c = draw({ pal: s.pal, bpal: s.bpal, box: s.box, sil: s.sil, label: s.label, banner: s.banner, dark: s.dark, halo: s.halo, rank: s.rank, rankAb: '', last: '', ab: '' }); u = c.toDataURL(); if (!Wn.__rl_no631cvf) { try { c.width = 0; c.height = 0; } catch (e) {} if (!u || u.length < 64) return u; } fbs.set(k, u); }
  return u;
 }
 const budget = { left: 0, end: 0 };
 const pend = new Map;   // face key -> { s, els } still to draw
 const GLOW = { L: '#ffcc33', AA: '#ff3344', CAR: '#3dffc8', ULT: '#bfefff' };
 function upgrade(el) {
  const s = specOf(el);
  if (!s) { el.setAttribute('data-k604', '0'); LOG.skip++; return; }
  s.sil = el.classList.contains('lk');
  let u = urlFor(s), ph = 0;
  if (u.charCodeAt(0) === 1) { ph = 1; const q = pend.get(u.slice(1)); if (q) q.els.push(el); u = fbUrl(s); }
  let im = el.querySelector(':scope > img.k604i');
  if (el.classList.contains('cd')) for (const o of el.querySelectorAll(':scope > img:not(.k604i)')) o.classList.add('k604h');
  if (!im) { im = document.createElement('img'); im.className = 'k604i'; im.alt = ''; im.decoding = 'sync'; im.style.display = 'none'; el.insertBefore(im, el.firstChild); }
  if (im.getAttribute('src') !== u) im.src = u;
  if (ph) LOG.ph = (LOG.ph || 0) + 1;
  const art = el.querySelector(':scope > .art');
  if (art) for (const ch of Array.from(art.children)) if (ch.tagName !== 'IMG' && !ch.classList.contains('gfl16')) el.appendChild(ch);
  el.classList.add('k604', 'k604' + s.pal.toLowerCase());
  if (s.box) el.classList.add('k604box');
  el.setAttribute('data-k604', keyOf(s));
  if (io) io.observe(el);
  if (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('v40cl')) refit(el);
  LOG.n++; LOG.kinds[s.kind] = (LOG.kinds[s.kind] || 0) + 1;
 }
 const CSS = `
:is(.c17,.cd).k604{position:relative;display:inline-flex;box-sizing:border-box;vertical-align:top;width:84px;min-height:0!important;height:auto;aspect-ratio:60/84;padding:0!important;border:0!important;border-radius:3px;background:transparent!important;box-shadow:0 2px 0 rgba(0,0,0,.55)!important;animation:none!important;overflow:hidden;isolation:isolate}
:is(.c17,.cd).k604.k604box{border-radius:23%/16.5%!important}
:is(.c17,.cd).k604>img.k604i{display:block!important;position:absolute;left:0;top:0;width:100%;height:100%;object-fit:fill;image-rendering:pixelated;image-rendering:crisp-edges;z-index:0;pointer-events:none}
:is(.c17,.cd).k604>img.k604h,:is(.c17,.cd).k604>.art,:is(.c17,.cd).k604>.nm,:is(.c17,.cd).k604>.rr,:is(.c17,.cd).k604>.role17,:is(.c17,.cd).k604>.bst17,:is(.c17,.cd).k604>.rk494,:is(.c17,.cd).k604>.tag2311,:is(.c17,.cd).k604>.tag2403,:is(.c17,.cd).k604>.tag535,:is(.c17,.cd).k604>.air23{display:none!important}
:is(.c17,.cd).k604::before{display:none!important;content:none!important}
:is(.c17,.cd).k604::after{content:none!important;display:none!important}
:is(.c17,.cd).k604.k604v::after{content:''!important;display:block!important;position:absolute!important;inset:0 auto 0 0!important;width:300%!important;height:100%!important;background:linear-gradient(115deg,transparent 0 41%,rgba(232,251,255,.20) 41% 44%,rgba(255,255,255,.42) 44% 46.5%,rgba(232,251,255,.20) 46.5% 49.5%,transparent 49.5% 100%)!important;animation:k604sh 3.6s steps(36) infinite!important;transform:translateX(-66.7%);pointer-events:none!important;z-index:1;opacity:1!important;filter:none!important}
:is(.c17,.cd).k604.k604c::after{animation-duration:5s!important;opacity:.7!important}
:is(.c17,.cd).k604.k604l::after,:is(.c17,.cd).k604.k604aa::after,:is(.c17,.cd).k604.k604ult::after,:is(.c17,.cd).k604.k604car::after{animation-duration:2.6s!important}
:is(.c17,.cd).k604.k604l,:is(.c17,.cd).k604.k604aa,:is(.c17,.cd).k604.k604car,:is(.c17,.cd).k604.k604ult{box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 6px var(--k604g)!important}
:is(.c17,.cd).k604.k604l{--k604g:#ffcc33}:is(.c17,.cd).k604.k604aa{--k604g:#ff3344}:is(.c17,.cd).k604.k604car{--k604g:#3dffc8}:is(.c17,.cd).k604.k604ult{--k604g:#bfefff}
:root.pro740 :is(.c17,.cd).k604>img.k604i{image-rendering:auto}
:is(.c17,.cd).k604.lk>img.k604i{filter:grayscale(.85) brightness(.5)}
:is(.c17,.cd).k604.lk::after{display:none!important}
:is(.c17,.cd).k604.sel{outline:2px solid #fff;outline-offset:1px}
#panel .v40cl>.c17.k604.sel{outline:0!important}
:is(.c17,.cd).k604>.ct{position:absolute!important;left:2px!important;bottom:2px!important;top:auto!important;right:auto!important;z-index:3}
:is(.c17,.cd).k604>.new17{position:absolute!important;top:1px!important;bottom:auto!important;left:50%!important;right:auto!important;transform:translateX(-50%);font-size:7px!important;line-height:8px!important;padding:0 2px!important}
:is(.c17,.cd).k604>.new17,:is(.c17,.cd).k604>.dup17,:is(.c17,.cd).k604>.tr34,:is(.c17,.cd).k604>.ct35by,:is(.c17,.cd).k604>i{z-index:3}
:is(.c17,.cd).k604>.tr34,:is(.c17,.cd).k604>.ct35by{position:absolute!important;left:3px;right:3px;top:44%;margin:0!important;text-align:center}
#tr24 .cd.k604>img.k604i{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important}
#tr24 .cd.k604.sel{outline:2px solid #7dff7a;outline-offset:1px}
#tr24 .cd.k604.sel::after{content:'\\2714'!important;animation:none!important;transform:none!important;background:none!important;width:auto!important;height:auto!important;inset:1px 3px auto auto!important;color:#7dff7a;font-size:11px;text-shadow:1px 1px 0 #000;z-index:3}
#tr24 .cd.k604{align-self:start!important;height:auto!important;min-height:0!important;padding:0!important;border:0!important}
@keyframes k604sh{0%{transform:translateX(-66.7%)}100%{transform:translateX(0)}}
@media (prefers-reduced-motion:reduce){:is(.c17,.cd).k604::after{animation:none!important;display:none!important}}`;
 // STARTER GIFT (13 cards = 3 rows of 5) was taller than a phone screen: it covered the title + dimes counter at 667x375. Shrink the many-card grid on short screens (any pack with more than 10 cards).
 try { const gs = document.createElement('style'); gs.id = 'k604gift'; gs.textContent = '@media (max-height:420px){#panel .pack17:has(> :nth-child(11)){zoom:.7!important;gap:6px!important}}@media (max-height:340px){#panel .pack17:has(> :nth-child(11)){zoom:.6!important}}'; document.head.appendChild(gs); } catch (e) { fail('gift', e); }
 let st = null;
 function css(on) {
  if (on && !st) { st = document.createElement('style'); st.id = 'k604css'; st.textContent = CSS; document.head.appendChild(st); }
  if (st) st.disabled = !on;
 }
 const ready = () => !!(Wn.V22 && V22.artCanvas && typeof FONT !== 'undefined');
 let queued = false;
 function scan() {
  queued = false;
  if (OFF() || !ready()) { css(false); return; }
  css(true);
  try { swapIcons(); } catch (e) { fail('swap', e); }
  const t0 = performance.now();
  const list = document.querySelectorAll('.c17:not([data-k604]):not([data-sh607]), .cd[data-k^="c:"]:not([data-k604]), .cd[data-k^="l:"]:not([data-k604])');   // B8: trade tiles AND the same tiles on collect / reward screens (v27 cardFace)
  // popups first (close-up, reveal), then the rest; real faces drawn now only within a small budget, others get the placeholder
  const pri = [], rest = [];
  for (const el of list) (el.closest('.pop17,.pbox17,[role=dialog],.fl17') ? pri : rest).push(el);
  budget.left = 1; budget.end = t0 + 6;
  for (const el of pri.concat(rest)) {
   if (pri.length && el === pri[pri.length - 1]) budget.end = Math.max(budget.end, performance.now() + 1);
   try { upgrade(el); } catch (e) { el.setAttribute('data-k604', '0'); fail('up', e); }
  }
  budget.left = 0;
  LOG.lastScan = performance.now() - t0;
  if (pend.size) work();
 }
 // face painter: a few faces per frame, on-screen / near-screen cards first, then pre-warms the rest
 let wq = false, pauseT = 0, wt = 0;
 function work() { if (wq) return; wq = true; requestAnimationFrame(workStep); }
 let scrT = 0; try { document.addEventListener('scroll', () => { scrT = performance.now(); }, { capture: true, passive: true }); } catch (e) {}
 function workStep() {
  wq = false;
  if (OFF() || !pend.size) return;
  // B32 (iPhone: after opening a pack nothing can be tapped): when canvas memory is full every face fails; B30h retried it
  // EVERY frame (a new canvas + a failed context + memory relief each frame = the main thread never rests, iOS drops taps).
  // Now a failed face waits (0.4 s, 0.8 s ... up to 8 s) before the painter tries again, and gives up after 6 tries (the
  // tile keeps its placeholder; a new render queues it again). Kill: window.__rl_no636back (read live) = B30h behaviour.
  if (!Wn.__rl_no636back && performance.now() < pauseT) { if (!wt) wt = setTimeout(() => { wt = 0; work(); }, Math.max(16, pauseT - performance.now())); return; }
  const t0 = performance.now(), B = Wn.__rl604budget || 5;
  // 1.6 B8 perf: faces queued for cards that are no longer on the page (panel closed / rebuilt) are dropped instead of
  // painted in the background for seconds (5 ms of every lobby / game frame). A new render queues them again. Kill: __rl_no606drop
  if (!Wn.__rl_no606drop && ((LOG.warm | 0) % 20 === 0)) for (const [k, q] of pend) if (!q.els.some(e => e.isConnected)) pend.delete(k);
  if (!pend.size) return;
  const order = [];
  for (const [k, q] of pend) { if (q.els.some(e => e.__k604v)) order.push(k); }
  const vis = order.length;   // 1.6 B8 perf: sprites are drawn at paint time now, so on-screen faces get up to 10 ms (no pop-in)
  // 1.6 B8 (Jonny QA: 106 ms hitch scrolling the locker at 1x; Friday): while the list is still (no scroll for 300 ms) the
  // off-screen faces are pre-painted in bigger batches (up to 400 queued, 10 ms a frame instead of 64 / 5 ms), so the
  // scroll itself has far fewer faces to paint. 1x, 5 runs each: worst scroll frame median 70 -> 20 ms. Kill: __rl_no608pre
  const idle608 = !Wn.__rl_no608pre && performance.now() - scrT > 300;
  // B32 (Charlie: "only load them as you look at them"): faces are painted only for cards on screen or about to scroll on
  // (the observer's 240 px margin), never pre-painted in the background - far less canvas work + memory on big collections.
  // A card off screen keeps its placeholder until you scroll to it. Kill: window.__rl_no636lazy (read live) = pre-paint again.
  const lazy636 = !Wn.__rl_no636lazy;
  if (order.length < 8 && !lazy636) for (const k of pend.keys()) { if (order.length >= (idle608 ? 400 : 64)) break; if (!order.includes(k)) order.push(k); }
  if (lazy636 && !order.length) { LOG.warm = (LOG.warm || 0) + 1; return; }   // nothing on screen needs a face: rest (the observer wakes us on scroll)
  for (const k of order) {
   const q = pend.get(k); pend.delete(k);
   let u; try { u = urls.get(k) || paint(k, q.s, q.els); } catch (e) { if (!Wn.__rl_no631cvf) { if (Wn.__rl_no636back) { pend.set(k, q); break; } q.f636 = (q.f636 | 0) + 1; LOG.back = (LOG.back | 0) + 1; if (q.f636 <= 6) pend.set(k, q); else LOG.gaveUp = (LOG.gaveUp | 0) + 1; pauseT = performance.now() + Math.min(8000, 200 * Math.pow(2, q.f636)); break; } fail('paint', e); continue; }   // B30h: a face that failed is painted again (B32: after a wait)
   for (const el of q.els) { const im = el.querySelector(':scope > img.k604i'); if (im && im.getAttribute('src') !== u) im.src = u; }
   if (performance.now() - t0 > (vis && !Wn.__rl_no606lazy && order.indexOf(k) < vis ? Math.max(B, lazy636 ? 14 : 10) : idle608 ? Math.max(B, 10) : B)) break;
  }
  LOG.warm = (LOG.warm || 0) + 1;
  if (pend.size) work();
 }
 // which cards are on (or near) the screen: drives shimmer + paint order
 const io = (() => { try { return new IntersectionObserver(es => { for (const e of es) { const el = e.target; el.__k604v = e.isIntersecting; el.classList.toggle('k604v', e.isIntersecting); } if (pend.size) work(); }, { rootMargin: '240px 0px' }); } catch (e) { return null; } })();
 // close-up (v40card big popup): re-fit after the new face (84 wide) replaced the old card, to a whole-pixel zoom = crisp pixels
 function refit(el) {
  try {
   const col = el.parentNode; el.style.zoom = '';
   const r = el.getBoundingClientRect(), cr = col.getBoundingClientRect();
   if (!r.width || !cr.width) return;
   const dpr = Wn.devicePixelRatio || 1, zmax = Math.min((cr.height - 4) / r.height, (cr.width - 4) / r.width);
   const ppx = Math.floor(zmax * r.width * dpr / CW);   // device pixels per card pixel, whole number
   const z = Math.max(1, ppx * CW / (r.width * dpr));
   el.style.zoom = String(z); LOG.refit = z;
  } catch (e) { fail('refit', e); }
 }
 // crew icons outside cards (pass tiles, lists): same 20x20 art -> player-scale crew on a square canvas
 let crewMap = null;
 function crewIcons() {
  if (crewMap || !Wn.V17 || !V17.I || !V17.iconUrl) return crewMap;
  crewMap = new Map;
  for (const it of V17.I) if (it.crew) try {
   const B = crewScale(V17.icon(it.id)); if (!B) continue;
   const S = Math.max(B.c.width, B.c.height), [c, x] = mk(S, S); x.drawImage(B.c, Math.round((S - B.c.width) / 2), S - B.c.height);
   crewMap.set(V17.iconUrl(it.id), c.toDataURL());
  } catch (e) { fail('icon', e); }
  return crewMap;
 }
 function swapIcons() {
  if (Wn.__rl_no604crewart) return;
  const M2 = crewIcons(); if (!M2 || !M2.size) return;
  for (const im of document.querySelectorAll('img:not([data-k604c])')) {
   im.setAttribute('data-k604c', '1');
   if (im.closest('.c17')) continue;
   const u = M2.get(im.getAttribute('src'));
   if (u) { im.setAttribute('data-k604o', im.getAttribute('src')); im.src = u; LOG.icons = (LOG.icons || 0) + 1; }
  }
 }
 function kick() { if (queued) return; queued = true; requestAnimationFrame(scan); }
 LOG.scan = scan; LOG.draw = draw; LOG.pend = pend; LOG.urls = urls; LOG.fbs = fbs; LOG.specOf = specOf; LOG.coachSprite = coachSprite; LOG.crewScale = crewScale;

 // crew on the bench at player scale: swap the 20x22 crew canvas for the scaled one inside V17.drawSidelineCrew18
 function hookBench() {
  if (!Wn.V17 || typeof V17.drawSidelineCrew18 !== 'function') return false;
  if (V17.drawSidelineCrew18.__k604) return true;
  const d0 = V17.drawSidelineCrew18;
  const d1 = function (ctx) {
   if (OFF() || Wn.__rl_no604crewart || !ctx || typeof ctx.drawImage !== 'function') return d0.apply(this, arguments);
   const own = Object.prototype.hasOwnProperty.call(ctx, 'drawImage'), di = ctx.drawImage;
   ctx.drawImage = function (img, a, b, w, h) {
    try {
     if (arguments.length === 5 && img && img.width === 20 && img.height === 22 && w === 20 && h === 22) {
      const B = crewScale(img);
      if (B) {   // same 0.6 sprite scale as the bench players (scaled12 / PSC), feet on the same line
       const k = typeof PSC === 'number' ? PSC : .6, w2 = Math.round(B.c.width * k), h2 = Math.round(B.c.height * k);
       const L = Math.round(a + B.bx + B.bw / 2 - w2 / 2), Tp = Math.round(b + B.by + B.bh + 1 - h2); LOG.bench = (LOG.bench || 0) + 1;
       return di.call(this, B.c, L, Tp, w2, h2);
      }
     }
    } catch (e) { fail('bench', e); }
    return di.apply(this, arguments);
   };
   try { return d0.apply(this, arguments); }
   finally { if (own) ctx.drawImage = di; else delete ctx.drawImage; }
  };
  d1.__k604 = 1;
  V17.drawSidelineCrew18 = d1;
  return true;
 }
 function boot() {
  try { hookBench(); } catch (e) { fail('hook', e); }
  if (!document.body) { setTimeout(boot, 300); return; }
  try { new MutationObserver(() => { if (!OFF()) { try { scan(); } catch (e) { fail('mo-scan', e); } } }).observe(document.body, { childList: true, subtree: true }); } catch (e) { fail('mo', e); }
  kick();
  let n = 0; const iv = setInterval(() => { try { hookBench(); kick(); } catch (e) {} if (++n > 20) clearInterval(iv); }, 1000);
 }
 boot();
})();
