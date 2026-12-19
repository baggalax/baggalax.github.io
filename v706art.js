/* v706art.js - BAGGA LAX 1.6.2 / 1.7 (Chucks, Dec 15 2026): ONE STICK ART + STICK PREVIEWS + CELLY STILLS + YETI + PICKER ORDER.
 * Charlie's batch 2 (art only, add-on only; no ids, saves, prices, net messages):
 *  (a) [OFF since Dec 15 b - Charlie: keep the old icons; __rl_706newstk turns it back on] every stick's card / shop / locker / picker icon = the stick sprite exactly as it is on a player (the game's own
 *      gear bake of the 'shoot0' frame: same head, same shaft colours, bulbs, swirls), laid on one clean diagonal with the
 *      head in line and nothing cut by hands. D poles (dpole612) get the longer pole shaft. Animated sticks (flame / warp /
 *      lit) get all 3 of their animation phases. Excalibur: its in-game colours + the crossguard v664 paints on players.
 *  (b) stick previews (shop PREVIEW, YOU GOT IT, PASS preview) = just the stick, big, no player; it animates its phases,
 *      legendary / collab sticks get the shine sweep, Excalibur its lightning. PASS preview: CHEST reads PADS.
 *  (c) celly tiles in the shop / NEW IN THE YARD SALE = a still of the real celly (the game's own drawCelly35 chain, on the
 *      real field), not icon art.
 *  (f) YETI mascot: shaggy fur, dark leathery face, heavy brow, fangs; the logo uses the same head. KNIGHT: visor hole filled.
 *  (h) lobby item pickers (tap a slot): items ordered by rarity, best first (stable within a rarity).
 * Kill switches: window.__rl_no706 (all), __rl_no706stk, __rl_no706pv, __rl_no706cel, __rl_no706yeti, __rl_no706sort.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.ART706 || !Wn.V17 || !V17.BY || typeof RL12 === 'undefined') return;
 const LOG = Wn.ART706 = { err: [], icons: 0, pv: 0, still: 0, sort: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = k => !!(Wn.__rl_no706 || (k && Wn['__rl_no706' + k]) || Wn.__rl_v124gb);
 const KIT = { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' };
 const EXC = 'stick_x664excal';
 const isStick = it => !!it && it.slot === 'stick';

 /* ================= (a) one stick art ================= */
 const CELLS = {};
 function cells(fn) {   // the stick cells of a game frame: head (M m n) + shaft (X); shaft line fitted through its X cells
  if (CELLS[fn]) return CELLS[fn];
  const R = RL12.FR[fn][3], head = [], x = [];
  R.forEach((row, r) => [...row].forEach((ch, q) => { if ('Mmn'.indexOf(ch) >= 0) head.push([q, r]); else if (ch === 'X') x.push([q, r]); }));
  x.sort((a, b) => a[1] - b[1]);
  const n = x.length, mr = x.reduce((s, p) => s + p[1], 0) / n, mq = x.reduce((s, p) => s + p[0], 0) / n;
  let num = 0, den = 0; for (const [q, r] of x) { num += (r - mr) * (q - mq); den += (r - mr) * (r - mr); }
  const sl = den ? num / den : -1, col = r => Math.round(mq + sl * (r - mr));
  return (CELLS[fn] = { head, x, col, r0: x[0][1] });
 }
 const anim = it => !!(it && (it.art === 'warp' || it.flame));
 const setT = v => { try { menuT = v; } catch (e) {} };
 const getT = () => { try { return menuT; } catch (e) { return 0; } };
 // Dec 15 b (Charlie: "the same head that's shown in the lobby"): the icon is drawn at 2x (40 x 40) so the lobby's half-pixel
 // head (v590 STICK590.headAt = the head on the big lobby player and on match players) fits; the shaft is the sprite's own
 // shaft (colours from the game's gear bake of 'run0' / 'pole_run0') as one unbroken line; D poles at full length.
 const AC = new Map();
 const TK = id => id === 'stick_tk565leg';   // Turkey Leg keeps its drumstick icon (v565), as in the game
 function stickArt(id, ph) {   // a 40 x 40 canvas, or null
  const it = V17.BY[id]; if (!it || TK(id)) return null;
  const key = id + '|' + (anim(it) ? ph : 0); if (AC.has(key)) return AC.get(key);
  const fn = it.dpole612 ? 'pole_run0' : 'run0', C = cells(fn); let out = null;
  const t0 = getT();
  try {
   if (anim(it)) setT(ph / 6 + .01);
   const cv = V17.bakeGear(fn, KIT, false, 0, { stick: id }, false); if (!cv) return null;
   const pd = cv.pad17 || 0, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
   const rgba = (q, r) => { const i = ((pd + r) * cv.width + pd + q) * 4; return d[i + 3] ? [d[i], d[i + 1], d[i + 2], d[i + 3]] : null; };
   const css = v => v ? 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + (v[3] / 255).toFixed(3) + ')' : null;
   const hc = ch => { const p = C.head.find(([q, r]) => RL12.FR[fn][3][r][q] === ch); return p ? css(rgba(p[0], p[1])) : null; };
   const seq = C.x.map(([q, r]) => rgba(q, r)).filter(Boolean);
   let glow = null; for (const [q, r] of C.x) { for (const dq of [-1, 1]) { const v = rgba(q + dq, r); if (v && v[3] < 250) { glow = css(v); break; } } if (glow) break; }
   // shaft cells along the fitted line, head end first; the box is 20 sprite px
   const hr0 = Math.min(...C.head.map(p => p[1])), top = C.r0, L = it.dpole612 ? 19 - 3 : 14;
   const pts = []; for (let k = 0; k < L; k++) { const r = top + k; pts.push([C.col(r), r]); }
   const tip = pts[0], nx = pts[2];
   // drawn on a big scratch canvas first, then cropped to its real pixels and centred in 40 x 40 (too long: the butt is cut)
   const ox = 30 - tip[0], oy = 30 - tip[1];
   const c = D.createElement('canvas'); c.width = 120; c.height = 120; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.setTransform(2, 0, 0, 2, 0, 0);
   if (glow) { x.fillStyle = glow; for (const [q, r] of pts) x.fillRect(q + ox - 1, r + oy, 3, 1); }
   pts.forEach(([q, r], k) => { const v = seq.length ? seq[Math.min(seq.length - 1, Math.floor(k * seq.length / L))] : [40, 40, 48, 255]; x.fillStyle = css(v); x.fillRect(q + ox, r + oy, 1, 1); });
   let ok = false;
   try { ok = !!(Wn.STICK590 && STICK590.headAt && STICK590.headAt(x, tip[0] + ox, tip[1] + oy, nx[0] + ox, nx[1] + oy, { M: hc('M') || '#ffffff', m: hc('m') || '#cdd6da', n: hc('n') || '#96a0a6' }, glow)); } catch (e) { fail('head', e); }
   if (!ok) for (const [q, r] of C.head) { const v = rgba(q, r); if (v) { x.fillStyle = css(v); x.fillRect(q + ox, r + oy, 1, 1); } }
   if (id === EXC) {   // Excalibur's gold crossguard across the shaft (v664 paints it on players)
    const [q, r] = pts[Math.floor(L * .62)]; for (const dd of [-2, -1, 1, 2]) { x.fillStyle = Math.abs(dd) < 2 ? '#ffcc33' : '#a67a12'; x.fillRect(q + ox + dd, r + oy + dd, 1, 1); }
   }
   x.setTransform(1, 0, 0, 1, 0, 0);
   const dd = x.getImageData(0, 0, 120, 120).data; let X0 = 1e9, Y0 = 1e9, X1 = -1, Y1 = -1;
   for (let i = 0; i < 14400; i++) if (dd[i * 4 + 3]) { const px = i % 120, py = Math.floor(i / 120); X0 = Math.min(X0, px); X1 = Math.max(X1, px); Y0 = Math.min(Y0, py); Y1 = Math.max(Y1, py); }
   const w = X1 - X0 + 1, h = Y1 - Y0 + 1, sx = w > 40 ? X1 - 39 : X0 - Math.floor((40 - w) / 2), sy = h > 40 ? Y0 : Y0 - Math.floor((40 - h) / 2);
   const o = D.createElement('canvas'); o.width = 40; o.height = 40; const ox2 = o.getContext('2d'); ox2.imageSmoothingEnabled = false; ox2.drawImage(c, sx, sy, 40, 40, 0, 0, 40, 40);
   out = o;
  } catch (e) { fail('art ' + id, e); out = null; } finally { setT(t0); }
  if (out) AC.set(key, out); return out;
 }
 function paintIcons() {   // OFF (Charlie Dec 15: keep the old stick icons). Only with window.__rl_706newstk = true
  if (!Wn.__rl_706newstk || off('stk') || !V17.icon) return;
  const t0 = getT();
  try {
   for (const it of V17.I) {
    if (!isStick(it) || TK(it.id)) continue;
    for (const sil of [false, true]) for (let ph = 0; ph < (anim(it) ? 3 : 1); ph++) {
     if (anim(it)) setT(ph / 6 + .01);
     let c = null; try { c = V17.icon(it.id, sil); } catch (e) {}
     if (!c || c.__a706b || !c.getContext) continue;
     const a = stickArt(it.id, ph); if (!a) continue;
     c.width = 40; c.height = 40; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0);
     if (sil) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#05080b'; x.fillRect(0, 0, 40, 40); x.globalCompositeOperation = 'source-over'; }
     c.__a706b = 1; LOG.icons++;
    }
   }
  } catch (e) { fail('icons', e); } finally { setT(t0); }
 }
 paintIcons(); setTimeout(paintIcons, 800); setInterval(paintIcons, 4000);

 /* ================= (b) stick previews: just the stick, big, animated ================= */
 // Dec 15 c (Charlie: "don't change any other stick art"): the stick-only preview is for EXCALIBUR + NUTCRACKER only
 const NUT = 'stick_w610nut', OWN = id => id === EXC || id === NUT;
 Wn.ART706_OWN = OWN;
 const SHINE = it => !!it && OWN(it.id);
 function stickCanvas(id) {
  const c = D.createElement('canvas'); c.className = 'stk706'; c.dataset.id = id; c.width = 160; c.height = 160;
  c.setAttribute('aria-label', ((V17.BY[id] || {}).n || 'STICK') + ' PREVIEW'); return c;
 }
 // the preview art = the game's own (old-style) stick icon, current animation phase, with the black head ring taken off;
 // D poles: the shaft runs on past the icon's corner to full pole length (its own two shaft colours)
 function oldArt(id) {
  const it = V17.BY[id]; let ic = null; try { ic = V17.icon(id, false); } catch (e) {} if (!ic || !ic.width) return null;
  const pole = !!(it && it.dpole612 && OWN(id)), E = pole ? 8 : 0, N = 20 + E, c = D.createElement('canvas'); c.width = N; c.height = N; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.drawImage(ic, 0, 0, ic.width, ic.height, E, 0, 20, 20);
  const im = x.getImageData(0, 0, N, N), d = im.data;
  const at = (q, r) => { const i = (r * N + q) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  if (pole) {   // shaft lines x + y = 20 and 21 in icon space -> 28 / 29 here; colours from the icon's butt end
   const c1 = at(2 + E, 18), c2 = at(3 + E, 18);
   for (let y = 18; y < N; y++) for (const [k, col] of [[28, c1], [29, c2]]) { const q = k - y; if (q < 0 || q >= N || !col[3]) continue; const i = (y * N + q) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = col[3]; }
  }
  if (id === EXC && pole) {   // the sword on the full pole, where the in-game sprite has it: crossguard at 68 % of the shaft, grip below, gem at the butt
   const put = (q, r, col) => { if (q < 0 || q >= N || r < 0 || r >= N) return; const i = (r * N + q) * 4; if (!col) { d[i + 3] = 0; return; } d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; };
   const hx = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
   for (let r = 12; r < N; r++) for (let q = 0; q < N; q++) put(q, r, null);
   const top = 12, bot = N - 1, gy = Math.round(10 + .76 * (bot - 10));
   for (let r = top; r <= bot; r++) { const q = 28 - r; const grip = r > gy + 1, gem = r === bot; put(q, r, hx(gem ? '#4ab4ff' : grip ? '#5a2a6a' : (r % 3 ? '#d6e2ee' : '#fafcff'))); put(q + 1, r, hx(gem ? '#dff4ff' : grip ? '#3a1848' : '#9aa8b8')); }
   const gq = 28 - gy; put(gq - 1, gy - 1, hx('#a67a12')); put(gq, gy, hx('#ffcc33')); put(gq + 1, gy + 1, hx('#ffcc33')); put(gq + 2, gy + 2, hx('#a67a12'));
  }
  if (OWN(id)) for (let i = 0; i < N * N; i++) { const j = i * 4; if (d[j + 3] && d[j] === 13 && d[j + 1] === 13 && d[j + 2] === 13) d[j + 3] = 0; }   // no black outline (Excalibur + Nutcracker only)
  x.putImageData(im, 0, 0); return c;
 }
 function drawPv(c, now) {
  const id = c.dataset.id, it = V17.BY[id], x = c.getContext('2d');
  if (c.width !== 160) { c.width = 160; c.height = 160; }
  x.imageSmoothingEnabled = false; x.clearRect(0, 0, 160, 160);
  const a = oldArt(id); if (!a) return;
  const S = Math.floor(160 / a.width), o = Math.floor((160 - a.width * S) / 2);
  x.drawImage(a, 0, 0, a.width, a.height, o, o, a.width * S, a.height * S);
  const m = a.getContext('2d').getImageData(0, 0, a.width, a.height).data, N = a.width;
  if (SHINE(it)) {   // the lobby's white shine band sweeping head -> butt every 1.6 s, on the stick only
   const pos = ((now / 1000) % 1.6) / 1.6 * (N * 2 + 6) - 4; x.fillStyle = 'rgba(255,255,255,.85)';
   for (let i = 0; i < N * N; i++) { if (m[i * 4 + 3] < 200) continue; const px = i % N, py = Math.floor(i / N), dd = (N - 1 - px) + py; if (Math.abs(dd - pos) < 1.1) x.fillRect(o + px * S, o + py * S, S, S); }
  }
  if (id === EXC) {   // lightning: short jagged cyan / white bolts by the blade, each ~0.12 s
   const sl = Math.floor(now / 120); let s2 = (sl * 2654435761) >>> 0; const r = () => { s2 ^= s2 << 13; s2 >>>= 0; s2 ^= s2 >>> 17; s2 ^= s2 << 5; s2 >>>= 0; return s2 / 4294967296; };
   for (let b = 0; b < 2 + (r() < .5 ? 1 : 0); b++) { const q = 9 + Math.floor(r() * 8), w = 28 - q - 4 + Math.floor(r() * 2); x.fillStyle = ['#96ebff', '#ffffff', '#6ed2ff'][Math.floor(r() * 3)]; for (let k = 0; k < 3; k++) x.fillRect(o + (q + 1 + (k % 2)) * S, o + (w + k) * S, S, S); }
  }
 }
 function pvLoop(now) {
  try { if (!off('pv')) for (const c of D.querySelectorAll('canvas.stk706')) { drawPv(c, now); LOG.pv++; } } catch (e) { fail('pvloop', e); }
  requestAnimationFrame(pvLoop);
 }
 requestAnimationFrame(pvLoop);
 const css = D.createElement('style');
 css.textContent = 'canvas.stk706{width:160px;height:160px;image-rendering:pixelated;filter:drop-shadow(0 3px 0 #000) drop-shadow(0 0 10px rgba(255,255,255,.25))}' +
  '.cp600 canvas.stk706{border:0!important;box-shadow:none!important;width:160px!important;height:160px!important;max-width:none}@media (max-height:420px){canvas.stk706,.cp600 canvas.stk706{width:120px!important;height:120px!important}}.pv602 .cv canvas.stk706{display:block;margin:4px auto}';
 D.head.appendChild(css);
 // PASS preview (v602pass / v603gearpv put the stick on a player): the box shows just the stick; CHEST reads PADS
 let NAMES = null;
 const stickByName = n => { if (!NAMES) { NAMES = {}; for (const it of V17.I) if (isStick(it)) NAMES[String(it.n).toUpperCase()] = it.id; } return NAMES[String(n || '').trim().toUpperCase()] || null; };
 function fixPass() {
  if (off('pv')) return;
  const m = D.querySelector('.pv602'); if (!m) return;
  const tt = m.querySelector('.tt'); if (!tt) return;
  if (/ CHEST: /.test(tt.textContent)) tt.textContent = tt.textContent.replace(' CHEST: ', ' PADS: ');
  const mm = /^PREVIEW - [^:]+: (.+)$/.exec(tt.textContent.trim()), id = mm && stickByName(mm[1]);
  const cv = m.querySelector('.cv'); if (!id || !OWN(id) || !cv || cv.querySelector('canvas.stk706')) return;
  cv.innerHTML = ''; cv.appendChild(stickCanvas(id));
  for (const el of m.querySelectorAll('.bx > .c17, .bx > .card17')) el.remove();
 }
 try { new MutationObserver(() => { try { fixPass(); } catch (e) { fail('pass', e); } }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}

 /* ================= (c) celly stills: the real celly on the real field ================= */
 const NACT = { bowling: 7, rowboat: 5, dominoes: 5, chestbump: 2, sword: 2, fishing: 2 };
 const ST0 = new Map();
 function still(id) {
  const it = V17.BY[id]; if (!it || it.sec !== 'celly' || !it.ck || off('cel')) return null;
  if (ST0.has(id)) return ST0.get(id);
  let u = null;
  const VW = 380, VH = 180, Z = 3, w = 78, h = 52;
  const big = D.createElement('canvas'); big.width = VW * Z; big.height = VH * Z; const x = big.getContext('2d'); x.imageSmoothingEnabled = false;
  const kk = g, G1 = typeof game !== 'undefined' ? game : null;
  try {
   let kit = KIT; try { const tid = typeof lobbyTeam === 'function' && lobbyTeam(); if (tid && typeof lobbyKit === 'function') kit = lobbyKit(tid) || KIT; } catch (e) {}
   const sx = GX - 62, sy = CY + 6, camx = Math.max(0, Math.round(sx - VW / 2)), n = NACT[it.ck] || 1, t = 1.7;
   const c = { ck: it.ck, cid: id, t, dur: 3.5, sx, sy, face: 1, actors: [] };
   for (let i = 0; i < n; i++) c.actors.push({ src: null, pl: null, x0: sx, y0: sy, kit });
   g = x; game = { c17: c, g17: { gear: {} }, t, crowd: 0, players: [], meta: {}, uk: kit, ok: kit, user: null, opp: null, userHome: true, still706: 1 };
   x.setTransform(Z, 0, 0, Z, 0, 0);
   g.save(); g.translate(-camx, 0); try { drawStadium(); } catch (e) {} try { drawField(); } catch (e) {} V17.drawCelly35(); g.restore();
   const out = D.createElement('canvas'); out.width = w * Z; out.height = h * Z; const o = out.getContext('2d'); o.imageSmoothingEnabled = false;
   const x0 = Math.max(0, Math.min(VW - w, Math.round(sx - camx - w / 2))), y0 = Math.max(0, Math.min(VH - h, Math.round(sy - h * .62)));
   o.drawImage(big, x0 * Z, y0 * Z, w * Z, h * Z, 0, 0, w * Z, h * Z);
   u = out.toDataURL(); LOG.still++;
  } catch (e) { fail('still ' + id, e); } finally { g = kk; game = G1; }
  if (u) ST0.set(id, u); return u;
 }
 function hookArt() {
  const A = Wn.SHOPART600; if (!A || typeof A.art !== 'function') return false; if (A.art.__a706) return true;
  const A0 = A.art;
  A.art = function (id) { const r = A0.apply(this, arguments); try { if (!off('cel') && id !== 'celly_wplank' && !(Wn.X664 && X664.CK && X664.CK[id])) { const u = still(id); if (u) return u; } } catch (e) {} return r; };
  A.art.__a706 = 1; return true;
 }
 if (!hookArt()) { let n = 0; const iv = setInterval(() => { if (hookArt() || ++n > 40) clearInterval(iv); }, 300); }

 /* ================= (f) YETI ================= */
 const YHEAD = [
  '...o..o..o..o..o...',
  '..oEooEooEooEooEo..',
  '.oEEEEEEEEEEEEEEEo.',
  'oFEEFFFFFFFFFFFEEFo',
  'oFFuuuuuuuuuuuuuFFo',
  'oFurrrruuuuurrrruFo',
  'oFuuliuuuuuuuliuuFo',
  'oFuuuuuuuruuuuuuuFo',
  'oFFuoiDDDDDDDiouFFo',
  'oFFFuoiDDDDDioufFFo',
  '.oFFFuoooooooufFFo.',
  'oFoFfFfFFFFFfFfFoFo'];
 const YLOGO = [
  '.o..o..o..o..o.',
  'oEooEooEooEooEo',
  'oEEEEEEEEEEEEEo',
  'oFEFFFFFFFFFEFo',
  'oFuuuuuuuuuuuFo',
  'ourrruuuuurrruo',
  'ouliuuuuuuuliuo',
  'ouuuuuuruuuuuuo',
  'oFuoiDDDDDiouFo',
  'oFFuoiDDDiouFFo',
  '.oFFuoooooufFo.',
  'oFoFfFFFFFfFoFo',
  '.o.ooooooooo.o.'];
 function yeti() {
  if (off('yeti')) return false;
  const M = Wn.MAS660D && MAS660D.M && MAS660D.M.yeti; if (!M || M.__a706) return !!M;
  try {
   if (M.pal) { M.pal.u = '#5e6f86'; M.pal.r = '#1e2632'; M.pal.D = '#2a1030'; }
   for (const k of ['base', 'team']) if (Array.isArray(M[k]) && M[k].length > 12 && M[k][0].length === 19) M[k] = YHEAD.concat(M[k].slice(12));
   if (Array.isArray(M.logo)) M.logo = YLOGO.slice();
   M.__a706 = 1;
   try { if (Wn.MAS660 && MAS660.clear) MAS660.clear(); } catch (e) {}
  } catch (e) { fail('yeti', e); }
  return true;
 }
 // KNIGHT (Charlie: "missing a pixel in the middle of his face, and on his logo"): the visor slit row had a see-through hole
 // in the middle; it is the slit's dark pixel like the rest of the row (mascot body, team body, logo; every place reads these)
 function knight() {
  if (off('knight')) return false;
  const M = Wn.MAS660D && MAS660D.M && MAS660D.M.knight; if (!M || M.__a706) return !!M;
  try {
   for (const k of ['base', 'team', 'logo']) if (Array.isArray(M[k])) M[k] = M[k].map(r => typeof r === 'string' ? r.replace('oAoooo.ooooAo', 'oAoooooooooAo') : r);
   M.__a706 = 1; try { if (Wn.MAS660 && MAS660.clear) MAS660.clear(); } catch (e) {}
  } catch (e) { fail('knight', e); }
  return true;
 }
 if (!knight()) { let n = 0; const iv = setInterval(() => { if (knight() || ++n > 40) clearInterval(iv); }, 300); }
 if (!yeti()) { let n = 0; const iv = setInterval(() => { if (yeti() || ++n > 40) clearInterval(iv); }, 300); }

 /* ================= (h) lobby item pickers: best rarity first ================= */
 // Both pickers (items17's drawTray and v609's tray) list items in V17.I order. While a tray is drawn the shared list is put in
 // rarity order (stable), and put back right after this frame: nothing is saved, no ids change, taps use the ids drawn.
 const rk = it => !it ? 0 : it.leg20 ? 4 : (it.rar | 0) + 1;
 let saved = null;
 function sortNow() {
  if (saved || off('sort')) return;
  const I = V17.I; saved = I.slice();
  const pos = new Map(saved.map((it, i) => [it, i]));
  I.sort((a, b) => (rk(b) - rk(a)) || (pos.get(a) - pos.get(b))); LOG.sort++;
  const back = () => { if (!saved) return; const s = saved; saved = null; I.length = 0; for (const it of s) I.push(it); };
  Promise.resolve().then(() => requestAnimationFrame(back));
  setTimeout(back, 50);
 }
 function hookTray() {
  if (!Wn.SLOTS609 || typeof SLOTS609.tray !== 'function') return false; if (SLOTS609.tray.__a706) return true;
  const T0 = SLOTS609.tray;
  const T1 = function () { try { sortNow(); } catch (e) { fail('sort', e); } return T0.apply(this, arguments); };
  for (const q in T0) try { T1[q] = T0[q]; } catch (e) {} T1.__a706 = 1; SLOTS609.tray = T1; return true;
 }
 if (!hookTray()) { let n = 0; const iv = setInterval(() => { if (hookTray() || ++n > 40) clearInterval(iv); }, 300); }
 setInterval(() => { try { if (SLOTS609 && SLOTS609.tray && !SLOTS609.tray.__a706) hookTray(); } catch (e) {} }, 2000);

 /* ================= GOOD STICK PACK: SEE WHAT'S INSIDE shows the pack (Charlie Dec 16) =================
  * Bug: v501gsc's inside view replaces the Yard Sale html, but later shop add-ons (Christmas packs, Winter, Portal ...) still
  *  append their sections to it; the panel is a flex column, so the pack's card grid (.scroll) shrank to 0 px and only the
  *  other packs showed. Fix: on that view the appended sections are taken out and the grid keeps its height. Kill __rl_no706gs */
 function gsInside() {
  if (off('gs')) return;
  const P = D.getElementById('panel'); if (!P) return;
  const buy = P.querySelector(':scope > .row [data-a="gsc501buy"]'), grid = P.querySelector(':scope > .scroll [data-a="gsc501item"]');
  if (!buy || !grid) return;
  const row = buy.closest('.row'); let n = row.nextSibling;
  while (n) { const nx = n.nextSibling; if (!(n.classList && n.classList.contains('pop17'))) n.remove(); n = nx; }
  const sc = grid.closest('.scroll'); if (sc && sc.style.flex !== '0 0 auto') { sc.style.flex = '0 0 auto'; sc.style.overflow = 'visible'; }
  LOG.gs = (LOG.gs | 0) + 1;
 }
 try { new MutationObserver(() => { try { gsInside(); } catch (e) { fail('gs', e); } }).observe(D.getElementById('panel') || D.body, { childList: true }); } catch (e) {}

 Wn.ART706.stickCanvas = stickCanvas; Wn.ART706.stickArt = stickArt; Wn.ART706.still = still; Wn.ART706.paintIcons = paintIcons;
})();
