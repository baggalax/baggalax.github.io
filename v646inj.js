/* v646inj.js - INJURED PLAYERS: REAL BARE HEAD + BOX PLAYERS (Bagga Lax 1.6.2 / 1.7, Charlie Dec 10).
 * Ask: "when box players get injured, they show up injured in the lobby just like field players do, with a cast etc. When
 *  someone's injured you make their head pretty narrow - it should be about the same size as with the helmet on, accurate to
 *  what the player's head would look like with the helmet taken off. For both field and box, and Greg."
 * Causes:
 *  1) The injured look (game.js injMod17) pasted one fixed 8-wide face at fixed spots made for the 16-wide field lobby frame.
 *     The head was narrower than the helmet, and on box frames (20 wide), goalie / pole frames (taller) the face, cast and
 *     crutches landed in the wrong place (box: a dark half-face beside the body).
 *  2) Box players' injuries live in the BOX season, but the lobby only looked in the pro season, so an injured box player
 *     showed healthy in the box lobby.
 * Fix (draw only):
 *  - The bare head is made from the frame's own helmet shape: same outline and size as the helmet, hair on top, skin face
 *    with eyes + mouth in the player's skin tone (HEAD injuries get the white wrap across it). Casts, boots, wraps, slings
 *    and crutches are placed from the frame's own body (box, field, goalie, pole frames, flipped or not).
 *  - Box lobby: an injured box-season player is found in the box season too.
 * No injury rules, ids or saves change. Kill: window.__rl_no646inj (read live). */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.INJ646 || typeof Wn.injMod17 !== 'function' || typeof RL12 === 'undefined') return;
 const off = () => !!(Wn.__rl_no646inj || Wn.__rl_v124gb);
 const L = Wn.INJ646 = { n: 0, fb: 0, box: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const IM0 = Wn.injMod17;
 const CACHE = new WeakMap();
 const HELM = /[Hhw]/;
 function rowsFor(src, key) {
  const F = RL12.FR || {}, nm = String(key || '').split('|')[1] || '';
  const cands = [nm, nm + '~s605', 'bx_lobby0', 'bench_idle0', 'lobby_goalie', 'lobby_pole', 'bench_idle0~s605', 'bx_lobby0~s605'];
  for (const n of cands) { const f = F[n]; if (f && f[3] && f[3].length === src.height && f[3][0] && f[3][0].length === src.width) return f[3]; }
  return null;
 }
 function geo(rows) {
  let top = -1, collar = -1;
  for (let r = 0; r < rows.length; r++) { if (top < 0 && HELM.test(rows[r])) top = r; if (top >= 0 && r > top && /C/.test(rows[r])) { collar = r; break; } }
  if (top < 0 || collar < 0) return null;
  // the outline row just above the helmet belongs to the head too
  const r0 = top > 0 && /o/.test(rows[top - 1]) && !/[MmnX]/.test(rows[top - 1].replace(/[^o]/g, '')) ? top - 1 : top;
  let hl = 99, hr = -1;
  for (let r = top; r < collar; r++) for (let c = 0; c < rows[r].length; c++) if (HELM.test(rows[r][c])) { hl = Math.min(hl, c); hr = Math.max(hr, c); }
  const cells = new Set(), ok = ch => /[oHhwcZSse]/.test(ch);
  for (let r = r0; r < collar; r++) for (let c = Math.max(0, hl - 1); c <= Math.min(rows[r].length - 1, hr + 1); c++) if (ok(rows[r][c])) cells.add(r * 100 + c);
  // body: arms row (first full jersey row) for crutches
  let br = -1; for (let r = collar + 1; r < rows.length; r++) if ((rows[r].match(/J/g) || []).length >= 8) { br = r; break; }
  let bl = 0, bR = rows[0].length - 1;
  if (br >= 0) { const s = rows[br].replace(/[MmnXT]/g, '.'); bl = s.search(/[^.]/); bR = s.length - 1 - s.split('').reverse().join('').search(/[^.]/); }
  return { top: r0, collar, hl, hr, cells, bl, bR };
 }
 function build(src, ay, kind, flip, key) {
  const rows = rowsFor(src, key); if (!rows) return null;
  const G = geo(rows); if (!G || !G.cells.size) return null;
  const w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0);
  const X = col => flip ? w - 1 - col : col;
  // skin = the frame's own face (S under the cage); hair as the game picks it
  let skin = '#e0ac69';
  try {
   const sx = src.getContext('2d');
   outer: for (let r = G.top; r < G.collar; r++) for (let q = 0; q < w; q++) if (rows[r][q] === 'S') { const d = sx.getImageData(X(q), r, 1, 1).data; if (d[3] > 200) { skin = 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'; break outer; } }
  } catch (e) {}
  const m = skin.match(/\d+/g), lum = m ? +m[0] * .3 + +m[1] * .59 + +m[2] * .11 : 180;
  const P = { o: '#0b0b0b', H: lum < 110 ? '#141010' : '#4a3020', S: skin, e: '#111111', m: '#7a3a2a', W: '#f2f2f2', w: '#c8c8c8', B: '#2b2b2b', b: '#8a8a8a', C: '#9aa3ab', K: '#555555' };
  const px = (cc, rr, col) => { if (cc < 0 || cc >= w || rr < 0 || rr >= h) return; x.fillStyle = P[col] || col; x.fillRect(X(cc), rr, 1, 1); };
  // ---- the bare head: the helmet's own outline, hair on top, face below ----
  const has = (r, q) => G.cells.has(r * 100 + q);
  for (const k of G.cells) { const r = Math.floor(k / 100), q = k % 100; x.clearRect(X(q), r, 1, 1); }
  const hH = G.collar - G.top, hairEnd = G.top + Math.max(2, Math.round(hH * .42));
  const span = r => { let a = 99, b = -1; for (let q = 0; q < w; q++) if (has(r, q)) { a = Math.min(a, q); b = Math.max(b, q); } return [a, b]; };
  for (const k of G.cells) {
   const r = Math.floor(k / 100), q = k % 100;
   const edge = !has(r - 1, q) || !has(r + 1, q) || !has(r, q - 1) || !has(r, q + 1);
   if (edge) { px(q, r, 'o'); continue; }
   const [a, b] = span(r);
   const side = (q === a + 1 || q === b - 1) && r <= hairEnd + 1;   // a bit of hair down the sides (sideburns)
   px(q, r, r < hairEnd || side ? 'H' : 'S');
  }
  const eyeR = Math.min(G.collar - 3, hairEnd + 1), mouthR = Math.min(G.collar - 2, eyeR + 2);
  { const [a, b] = span(eyeR), iw = b - a - 1; if (iw >= 4) { const l = a + 1 + Math.round(iw * .25), rr = b - 1 - Math.round(iw * .25); px(l, eyeR, 'e'); px(rr, eyeR, 'e'); } }
  { const [a, b] = span(mouthR), mid = (a + b) / 2; px(Math.floor(mid), mouthR, 'm'); if (b - a >= 7) px(Math.ceil(mid + .01), mouthR, 'm'); }
  // DEC 13 FIX (bug 8): helmet OFF = no chin guard and no helmet rim. Was: the chin-guard row under the face (the frame's 'C'
  // cells + the helmet's black rim beside it) stayed, a black / grey bar under his chin. Now that row is a bare NECK
  // (skin, outlined) and the rim pixels beside it go, except where they outline his shoulders. Kill: window.__rl_no713inj
  if (!Wn.__rl_no713inj) {
   const r = G.collar, row = rows[r] || '', below = rows[r + 1] || '';
   let a = -1, b = -1; for (let q = 0; q < row.length; q++) if (row[q] === 'C') { if (a < 0) a = q; b = q; }
   if (a >= 0) {
    for (let q = Math.max(0, G.hl - 2); q <= Math.min(row.length - 1, G.hr + 2); q++) {
     const ch = row[q]; if (ch !== 'o' && ch !== 'C') continue;
     if (ch === 'C') { px(q, r, b - a >= 4 && (q === a || q === b) ? 'o' : 'S'); continue; }
     if (!/[A-Za-z]/.test(below[q] || '.') || below[q] === 'o') x.clearRect(X(q), r, 1, 1);   // rim with nothing of his body under it
    }
    if (b - a < 4) { px(a - 1, r, 'o'); px(b + 1, r, 'o'); }
    if (b - a >= 4) for (let q = a + 1; q < b; q++) if (has(r - 1, q)) px(q, r - 1, 'S');   // the jaw opens into the neck (no black chin strap line)
   }
  }
  if (kind === 'head') { for (const rr of [hairEnd - 1, hairEnd]) { const [a, b] = span(rr); for (let q = a + 1; q < b; q++) px(q, rr, rr === hairEnd && (q - a) % 3 === 0 ? 'w' : 'W'); } }
  // ---- the body pieces, placed from this frame (field lobby frame = the game's own layout) ----
  const dx = G.hl - 2, dy = G.collar - 8;   // field bench_idle0: helmet from col 2, collar row 8
  const P2 = (cc, rr, col) => px(cc + dx, rr + dy, col);
  const rowp = (rr, s, c0) => { for (let i = 0; i < s.length; i++) if (s[i] !== '.') P2((c0 || 0) + i, rr, s[i]); };
  const crutch = () => { for (const cc of [G.bl, G.bR - 1]) { for (let rr = 9; rr <= 21; rr++) px(cc, rr + dy, 'C'); px(cc, 9 + dy, 'K'); px(cc, 13 + dy, 'K'); } };
  if (kind === 'cast') { for (let rr = 14; rr <= 20; rr++) rowp(rr, rr === 20 ? '.oWWWo' : '.oWWww', 0); rowp(21, '..ooo.', 0); crutch(); }
  else if (kind === 'boot' || kind === 'bootc') {
   rowp(17, '.oBBBo', 0); rowp(18, '.oBbBo', 0); rowp(19, '.oBBBo', 0); rowp(20, 'oBbBBo', 0); rowp(21, '.oooo.', 0);
   if (kind === 'bootc') { const cc = G.bl; for (let rr = 9; rr <= 21; rr++) px(cc, rr + dy, 'C'); px(cc, 9 + dy, 'K'); px(cc, 13 + dy, 'K'); }
  } else if (kind === 'wrap') { rowp(14, '.oWWWo', 0); rowp(15, '.oWwWo', 0); rowp(16, '.oWWWo', 0); }
  else if (kind === 'sling') { rowp(11, '.oWWWWWWo', 0); rowp(12, '.oWwWWwWWo', 0); rowp(13, '..oWWWWWWo', 0); P2(9, 9, 'W'); P2(8, 10, 'W'); P2(9, 10, 'W'); }
  return c;
 }
 Wn.injMod17 = function (src, ay, kind, flip, key) {
  if (off() || !src || !src.width) return IM0.apply(this, arguments);
  try {
   let cm = CACHE.get(src); if (!cm) { cm = {}; CACHE.set(src, cm); }
   const ck = kind + '|' + (flip ? 1 : 0) + '|' + ay;
   if (cm[ck]) return cm[ck];
   const c = build(src, ay, kind, flip, key);
   if (c) { cm[ck] = c; L.n++; return c; }
   L.fb++;
  } catch (e) { fail('mod', e); }
  return IM0.apply(this, arguments);
 };
 // box lobby: an injured box player lives in the box season (v602boxmenu keeps it under its own key)
 const IO0 = Wn.injOf17;
 if (typeof IO0 === 'function') Wn.injOf17 = function (pid, team) {
  const j = IO0.apply(this, arguments);
  if (j || off() || !pid) return j;
  try {
   if (!/^BX/.test(String(pid)) && !(Wn.PT612 && PT612.effBox && PT612.effBox(pid))) return j;
   const B = LS.get('box602season', null), k = B && B.inj && B.inj[pid];
   if (k && k.g > 0) { L.box++; return k; }
  } catch (e) { fail('box', e); }
  return j;
 };
})();
