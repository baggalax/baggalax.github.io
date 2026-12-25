/* v752mascot.js - BAGGA LAX (Dec 24): THE TEAM MASCOTS ON THE NEW PLAYER BODY. Charlie: "new body, same heads".
 * The body is the player's own front figure in the team's uniform (specials, holiday and Good Stick kits included), arms and knees in
 * the mascot's fur colour. The head is his approved head (v660mascotdata, team colours), redrawn at the new pixel size: smooth edges,
 * a thin outline, light and shade. Tails, wings, shells and smoke stay. Art only. Kill switch (read live): window.__rl_no752 = true. */
(function () {
 'use strict';
 const Wn = window, D = document; if (Wn.MAS752) return; const LOG = Wn.MAS752 = { err: 0, lastErr: null };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const on = () => !Wn.__rl_no752 && !!(Wn.PRO730 && PRO730.on() && Wn.MAS660);
 const mk = (w, h) => { const c = D.createElement('canvas'); c.width = w; c.height = h; return c; };
 const col = s => { s = String(s || ''); if (s[0] === '#') { const n = parseInt(s.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255, 255]; } const m = s.match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], Math.round((m[3] == null ? 1 : +m[3]) * 255)] : [0, 0, 0, 0]; };
 const CELL = 20, N = 8;   // art px per old cell; the head is grown 8 times smooth, then set to 20
 // Scale2x three times on letters: corners get cut, straight lines stay straight, no new colours
 function grow(rows) {
  let w = rows[0].length, h = rows.length, a = rows.map(r => r.split(''));
  for (let q = 0; q < 3; q++) {
   const b = []; for (let y = 0; y < h * 2; y++) b.push(new Array(w * 2));
   for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const P = a[y][x], A = y ? a[y - 1][x] : '.', B = x < w - 1 ? a[y][x + 1] : '.', C = x ? a[y][x - 1] : '.', E = y < h - 1 ? a[y + 1][x] : '.'; let p = P, r = P, s = P, t = P; if (C === A && C !== E && A !== B) p = A; if (A === B && A !== C && B !== E) r = B; if (E === C && E !== B && C !== A) s = C; if (B === E && B !== A && E !== C) t = E; b[y * 2][x * 2] = p; b[y * 2][x * 2 + 1] = r; b[y * 2 + 1][x * 2] = s; b[y * 2 + 1][x * 2 + 1] = t; }
   a = b; w *= 2; h *= 2;
  }
  return { a: a, w: w, h: h };
 }
 // letters -> a sharp picture: sx / sy art px per cell, outline cut down to T px round the outside
 function art(rows0, pal, sx, sy, shade, solid) {
  const rows = ['.'.repeat(rows0[0].length + 2)].concat(rows0.map(q => '.' + q + '.'), ['.'.repeat(rows0[0].length + 2)]);
  const G = grow(rows), W = Math.round(rows[0].length * sx), H = Math.round(rows.length * sy), L = new Array(W * H), T = 6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) L[y * W + x] = G.a[Math.min(G.h - 1, Math.floor((y + .5) / sy * N))][Math.min(G.w - 1, Math.floor((x + .5) / sx * N))];
  // how far an outline pixel is from colour (city blocks), then the far ones that touch the outside go away
  const far = new Int16Array(W * H).fill(999), q = []; for (let i = 0; i < W * H; i++) if (L[i] !== 'o' && L[i] !== '.') { far[i] = 0; q.push(i); }
  for (let z = 0; z < q.length; z++) { const i = q[z], x = i % W, y = i / W | 0; if (far[i] >= T + 2) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || L[j] !== 'o' || far[j] <= far[i] + 1) continue; far[j] = far[i] + 1; q.push(j); } }
  // black between two colours (hat and face, horn and head) stays, as a 10 px line; only the outer edge gets thin
  const L0 = L.slice(), gap = 26, run = (x, y, dx, dy) => { for (let n = 1; n <= gap; n++) { const X = x + dx * n, Y = y + dy * n; if (X < 0 || Y < 0 || X >= W || Y >= H) return 0; const ch = L0[Y * W + X]; if (ch === '.') return 0; if (ch !== 'o') return n; } return 0; }, near = (x, y, dx, dy, n) => L0[(y + dy * n) * W + x + dx * n];
  const oc = rows.map(r => r.split('').map(() => 0)), cs = []; rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === 'o' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const q = rows[y + b] && rows[y + b][x + a]; return q == null || q === '.'; })) { oc[y][x] = 1; cs.push([x, y]); } });
  while (cs.length) { const [x, y] = cs.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (rows[y + b] && rows[y + b][x + a] === 'o' && !oc[y + b][x + a]) { oc[y + b][x + a] = 1; cs.push([x + a, y + b]); } }
  const mid = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (L0[i] !== 'o') continue; let best = null; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const a = run(x, y, dx, dy), b = a && run(x, y, -dx, -dy); if (a && b && (!best || a + b < best[0])) best = [a + b, a, b, dx, dy]; } if (!best) continue; mid[i] = 1; const cy = Math.min(rows.length - 1, Math.floor(y / sy)), cx = Math.min(rows[0].length - 1, Math.floor(x / sx)); if (solid || !oc[cy][cx] || best[0] > 24) continue; const m = best[0] / 2; if (Math.min(best[1], best[2]) < m - 4.5) L[i] = best[1] < best[2] ? near(x, y, best[3], best[4], best[1]) : near(x, y, -best[3], -best[4], best[2]); }
  const st = [], seen = new Uint8Array(W * H), out = i => L[i] === '.' || L[i] === 'o' && far[i] > T && !mid[i]; for (let x = 0; x < W; x++) for (const y of [0, H - 1]) st.push(y * W + x); for (let y = 0; y < H; y++) for (const x of [0, W - 1]) st.push(y * W + x); for (let i = 0; i < W * H; i++) if (L[i] === '.') st.push(i);
  while (st.length) { const i = st.pop(); if (seen[i] || !out(i)) continue; seen[i] = 1; L[i] = '.'; const x = i % W, y = i / W | 0; if (x) st.push(i - 1); if (x < W - 1) st.push(i + 1); if (y) st.push(i - W); if (y < H - 1) st.push(i + W); }
  if (shade) {   // tidy: ragged black edges are smoothed, and every colour that meets the outside gets its outline
   // Dec 24 (lag): same result, much faster - the 7x7 count comes from a summed table, and only colours at an edge grow the outline
   const fast = !Wn.__rl_no1224mfast, SA = fast ? new Int32Array((W + 1) * (H + 1)) : null;
   for (let p = 0; p < 4; p++) { const S = L.slice();
    if (fast) { for (let y = 0; y < H; y++) { let r = 0; for (let x = 0; x < W; x++) { r += S[y * W + x] !== '.' ? 1 : 0; SA[(y + 1) * (W + 1) + x + 1] = SA[y * (W + 1) + x + 1] + r; } }
     for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x, ch = S[i]; if (ch !== 'o' && ch !== '.') continue; const n = SA[(y + 4) * (W + 1) + x + 4] - SA[(y - 3) * (W + 1) + x + 4] - SA[(y + 4) * (W + 1) + x - 3] + SA[(y - 3) * (W + 1) + x - 3]; if (ch === 'o' && n < 23) L[i] = '.'; else if (ch === '.' && n > 27) L[i] = 'o'; } }
    else for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x; if (S[i] !== 'o' && S[i] !== '.') continue; let n = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (S[i + b * W + a] !== '.') n++; if (S[i] === 'o' && n < 23) L[i] = '.'; else if (S[i] === '.' && n > 27) L[i] = 'o'; } }
   const S = L.slice(), colr = i => S[i] !== '.' && S[i] !== 'o'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (S[y * W + x] === '.' || S[y * W + x] === 'o') continue; if (fast && x > 0 && y > 0 && x < W - 1 && y < H - 1) { const i = y * W + x; if (colr(i - 1) && colr(i + 1) && colr(i - W) && colr(i + W) && colr(i - W - 1) && colr(i - W + 1) && colr(i + W - 1) && colr(i + W + 1)) continue; } for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { if (a * a + b * b > 28) continue; const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H && S[Y * W + X] === '.') L[Y * W + X] = 'o'; } }
  }
  const c = mk(W, H), g = c.getContext('2d'), I = g.createImageData(W, H), P = I.data, C = {}, at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? '.' : L[y * W + x];
  const edge = (x, y, dx, dy, n) => { for (let k = 4; k <= n; k += 4) { if (at(x + dx * k, y + dy * k) === '.') return true; } return false; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ch = L[y * W + x]; if (ch === '.') continue; const v = C[ch] || (C[ch] = ch === 'o' ? [8, 8, 12, 255] : col(pal[ch])); let k = 1; const x2 = x & ~1, y2 = y & ~1; if (shade && ch !== 'o' && v[3] === 255) { if (edge(x2, y2, 1, 0, 26) || edge(x2, y2, 0, 1, 18)) k = .84; else if (edge(x2, y2, -.7, -.7, 26)) k = 1.1; } const o = (y * W + x) * 4; P[o] = Math.min(255, v[0] * k + (k > 1 ? 8 : 0)); P[o + 1] = Math.min(255, v[1] * k + (k > 1 ? 8 : 0)); P[o + 2] = Math.min(255, v[2] * k + (k > 1 ? 8 : 0)); P[o + 3] = v[3]; }
  g.putImageData(I, 0, 0); return c;
 }
 // a tail behind his left side: a curve of hard-edged dots, outline first
 function tail(g, cx, neck, foot, c, k) {
  const duck = k === 'duck', y0 = foot - 118, P = duck ? [[cx - 60, y0], [cx - 100, y0 + 4], [cx - 118, y0 - 34]] : [[cx - 55, y0 + 8], [cx - 150, y0 + 62], [cx - 138, y0 - 30]], w = duck ? [20, 7] : k === 'monkey' || k === 'lion' || k === 'bull' ? [9, 8] : [17, 5], dot = (x, y, r, q) => { g.fillStyle = 'rgb(' + q.join() + ')'; for (let a = -r; a < r; a += 2) { const h = Math.round(Math.sqrt(Math.max(0, r * r - (a + 1) * (a + 1))) / 2) * 2; g.fillRect(Math.round(x + a), Math.round(y - h), 2, h * 2); } };
  for (const pass of [0, 1, 2]) for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t, x = Math.round((u * u * P[0][0] + 2 * u * t * P[1][0] + t * t * P[2][0]) / 2) * 2, y = Math.round((u * u * P[0][1] + 2 * u * t * P[1][1] + t * t * P[2][1]) / 2) * 2; let r = Math.round(w[0] + (w[1] - w[0]) * t); if (k === 'lion' && t > .86) r = 15; dot(pass === 2 ? x - r * .3 : x, pass === 2 ? y - r * .3 : y, pass === 0 ? r + 5 : pass === 1 ? r : Math.max(2, r * .5), pass === 0 ? [8, 8, 12] : pass === 1 ? c.slice(0, 3).map(v => Math.round(v * .86)) : c.slice(0, 3)); }
 }
 const figs = new Map, parts = new Map;
 // Dec 24 (Charlie: 'locker room is worse'): a mascot head takes ~0.1 s to draw and the locker room needs ~27 of them. Every head
 // drawn is kept on the phone (IndexedDB) and read back at start, so it is drawn once ever, not each time. Kill: __rl_no1224mdb
 const PRE = new Map, hsh = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
 let dbP = null; const db = () => dbP || (dbP = new Promise(res => { try { if (Wn.__rl_no1224mdb || !Wn.indexedDB) return res(null); const r = indexedDB.open('mas752', 1); r.onupgradeneeded = () => { try { r.result.createObjectStore('p'); } catch (e) {} }; r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }));
 const PF = ['head', 'back', 'fog', 'front'];
 // the heads every phone needs (each mascot in his own colours) come ready-drawn in pack752/heads.webp. Kill: __rl_no1224mbk
 let BK = null, BI = null; if (!Wn.__rl_no1224mbk) try { fetch('pack752/heads.json?v=17610').then(r => r.ok ? r.json() : null).then(j => { if (!j) return; const i = new Image; i.onload = () => { BI = i; BK = j; }; i.src = 'pack752/heads.webp?v=17610'; }).catch(() => {}); } catch (e) {}
 function baked(hk) { const v = BK && BK[hk]; if (!v) return null; const o = { last: v.last, tail: v.tail }; for (const f of PF) { o[f] = null; if (v[f]) { const [x, y, w, h] = v[f], c = mk(w, h); c.getContext('2d').drawImage(BI, x, y, w, h, 0, 0, w, h); o[f] = c; } } return o; }
 db().then(d => { if (!d) return; try { const q = d.transaction('p', 'readonly').objectStore('p').openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return; const v = c.value, k = c.key; Promise.all(PF.map(f => v[f] ? createImageBitmap(v[f]) : null)).then(B => { const o = { last: v.last, tail: v.tail }; PF.forEach((f, i) => { o[f] = B[i]; }); PRE.set(k, o); LOG.pre = PRE.size; }).catch(() => {}); c.continue(); }; } catch (e) { fail('dbload', e); } });
 function keep(hk, p) { db().then(d => { if (!d) return; try { Promise.all(PF.map(f => p[f] && p[f].toBlob ? new Promise(r => p[f].toBlob(b => r(b), 'image/png')) : null)).then(B => { const v = { last: p.last, tail: p.tail }; PF.forEach((f, i) => { v[f] = B[i]; }); try { d.transaction('p', 'readwrite').objectStore('p').put(v, hk); } catch (e) {} }); } catch (e) { fail('dbsave', e); } }); }
 // Dec 24 (Charlie: "change the mascot eyes to be in my sprite design"): every mascot has the players' eyes, big black rounds with a
 // white square. [px from the middle, row of the eye's middle, old eye cells to paint over (left side, mirrored): row, columns, colour]
 const EYES = { bull: [34, 7.4, [8, '6', 'F']], wolf: [36, 6.2, [6, '5', 'F']], duck: [36, 5.2, [5, '5', 'F']], snake: [40, 5.2, [5, '4', 'F']], cowboy: [36, 9.1, [9, '6', 'u']], monkey: [35, 7.4, [7, '5', 'u']], phoenix: [44, 6.5, [6, '345', 'F'], [7, '456', 'F']], eagle: [42, 5.7, [6, '45', 'i']], viking: [36, 7.6, [8, '56', 'u']], frog: [76, 3.7, [3, '4', 'F']], hornet: [36, 5.4, [5, '5', 'F']], bulldog: [35, 5.2, [5, '5', 'F']], bear: [40, 6.3, [7, '4', 'F']], soldier: [36, 8.1, [8, '56', 'u']], dragon: [44, 6.7, [6, '4', 'F'], [7, '45', 'F']], tox: [36, 5, [5, '5', 'F']], crab: [40, 5.4, [5, '6', 'F']], lizard: [36, 5.4, [5, '5', 'F']], king: [34, 7.3, [7, '6', 'z']], knight: [42, 6.6, [6, '4567', 'A']], hammerhead: [120, 6, [6, '12', 'F'], [6, '5', 'F']], rocket: [27, 8.4, [7, '5678', 'i'], [8, '5678', 'i'], [9, '5678', 'i'], [10, '5678', 'i']], lion: [34, 5.7, [5, '56', 'F'], [6, '5', 'F']], trex: [36, 5.2, [5, '5', 'F']], mammoth: [38, 4.9, [5, '5', 'F']], turtle: [36, 6.1, [6, '5', 'F']], yeti: [42, 5.6, [5, '3456', 'u'], [6, '45', 'u']] };
 function noEyes(rows, k) { const e = EYES[k]; if (!e || Wn.__rl_no752eyes) return rows; const R = rows.map(q => q.split('')); for (const [y, xs, ch] of e.slice(2)) for (const x of xs) for (const X of [+x, R[y].length - 1 - x]) R[y][X] = ch; return R.map(q => q.join('')); }
 const EW = [12, 16, 20, 22, 22, 22, 22, 22, 20, 18, 14];
 function eyes(g, cx, hy, k) {
  const e = EYES[k]; if (!e || Wn.__rl_no752eyes) return; const y0 = Math.round((hy + (e[1] + 1.5) * CELL - 22) / 2) * 2;
  if (k === 'rocket') for (const [c, d] of [['#08080c', 0], [g.__glass || '#4ab4ff', 6]]) { g.fillStyle = c; for (const [w, h] of [[58, 26], [54, 32], [46, 36]]) g.fillRect(Math.round(cx) - w + d, y0 + 22 - h + d, (w - d) * 2, (h - d) * 2); }   // his window: both eyes look out of it
  for (const s of [-1, 1]) { const x = Math.round((cx + s * e[0]) / 2) * 2, p = g.getImageData(Math.round(cx), y0 + 20, 1, 1).data, q = g.getImageData(x + s * 28, y0 + 20, 1, 1).data, dk = Math.max(p[0], p[1], p[2]) < 150 && Math.max(q[0], q[1], q[2]) < 150 && (p[0] * .3 + p[1] * .59 + p[2] * .11) < 50 && k !== 'knight';
   if (dk) { g.fillStyle = '#6c7484'; EW.forEach((w, i) => g.fillRect(x - w - 2, y0 + i * 4 - 2, w * 2 + 4, 8)); }   // a black or navy face: a thin light edge, so the eyes can be seen
   g.fillStyle = '#040406'; EW.forEach((w, i) => g.fillRect(x - w, y0 + i * 4, w * 2, 4)); g.fillStyle = '#ffffff'; g.fillRect(x - 6, y0 + 8, 10, 10); }
 }
 // his fur / skin colour: what the classic art has on his arm, just under the sleeve
 function furOf(rows, pal, k) { const J = 'Jjo.', cnt = {}; for (let y = 14; y < 18; y++) for (const x of [1, 2, 3, rows[0].length - 4, rows[0].length - 3, rows[0].length - 2]) { const c = rows[y] && rows[y][x]; if (c && J.indexOf(c) < 0 && c !== 'W' && pal[c] && col(pal[c])[3] === 255) cnt[c] = (cnt[c] || 0) + 1; } let b = null; for (const c in cnt) if (!b || cnt[c] > cnt[b]) b = c; return col(pal[b || 'F']).slice(0, 3); }
 function fig(k, tid, kit, frame) {
  const C = Wn.CHIBI; if (!on() || !C || !C.ok()) return null; const M = MAS660, m = M.DATA.M[k]; if (!m) return null;
  try {
   let rows, pal, id; if (tid) { const [c1, c2] = M.teamCols(tid), js = []; for (const q of M.teamKits(tid)) if (q.jersey && js.indexOf(q.jersey) < 0) js.push(q.jersey); const o = M.bodyFor(k, c1, c2, js); pal = o.pal; id = o.id; rows = frame != null && o.anim ? o.anim[frame % o.anim.length] : o.rows; kit = kit || M.kitOf(tid, M.curK(tid)); }
   else { rows = m.base; pal = m.pal; id = k + '_b'; kit = { jersey: m.basecol, trim: '#ffffff', helm: m.basecol, shorts: m.basecol }; }
   rows = noEyes(rows, k); const fur = furOf(m.team, pal, k), L = C.look(kit, 0, null, { rgb: fur, num: '' }), key = id + '|' + (frame != null ? frame : '') + '|' + L.key; let r = figs.get(key); if (r) return r;
   const F = C.figure('field_nohelmet', L); if (!F) return null; const W = F.w + 60, H = F.h, cx = W / 2, neck = F.g.neck, wide = rows[0].length, c = mk(W, H), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
   const pk = id + '|' + (frame != null ? frame : ''); let p = parts.get(pk), hk = null;
   if (!p && !Wn.__rl_no1224mdb) { hk = 'v1|' + k + '|' + hsh(rows.join('|') + JSON.stringify(pal)); p = PRE.get(hk) || baked(hk); if (p) parts.set(pk, p); }
   if (!p) {
    const E = '.'.repeat(wide), dim = ch => pal[ch] && col(pal[ch])[3] < 255, narrow = s => s.replace(/\./g, '').length < 9;
    let head = rows.slice(0, 12).map(s => s).map((s, y) => k === 'yeti' && y === 11 ? '..o' + s.slice(3, 16) + 'o..' : k === 'phoenix' && y > 4 ? (y > 9 ? '...' + s.slice(3, 14) + '...' : '.' + s.slice(1, 16) + '.') : s).map((s, y) => y > 9 && narrow(s) && /[^.o]/.test(s) && k !== 'mammoth' ? E : s.split('').map(ch => dim(ch) ? '.' : ch).join('')); if (k !== 'mammoth' && head[11] && narrow(head[11])) head[11] = E;
    let last = 0; head.forEach((s, y) => { if (/[^.]/.test(s)) last = y; }); if (/[^.o]/.test(head[last])) { head = head.slice(0, last + 1).concat([head[last].replace(/[^.]/g, 'o')]); last++; }
    const dk = M.DATA.M.duck.team, off = (wide - 17) >> 1, side = rows.map((s, y) => y < 11 ? E : s.split('').map((ch, x) => { const q = x - off, d = dk[y - (rows.length - 25)] || ''; return ch !== '.' && 'JjV'.indexOf(ch) < 0 && !dim(ch) && (q < 2 || q > 14 || y > 15 && (q < 3 || q > 13)) && !(q >= 2 && q <= 14 && d[q] && d[q] !== '.' && d[q] !== 'V') ? ch : '.'; }).join('')), fog = rows.map(s => s.split('').map(ch => dim(ch) ? ch : '.').join('')), front = k === 'mammoth' ? rows.slice(0, 15).map((s, y) => y < 11 ? E : s.split('').map((ch, x) => x > 5 && x < 11 && 'Jj'.indexOf(ch) < 0 ? ch : '.').join('')) : null;
    p = { head: art(head, pal, CELL, CELL, true, k === 'knight'), back: side.some(s => /[^.o]/.test(s)) && !/hornet|yeti/.test(k) ? k === 'phoenix' ? art(side.map(q => q.replace(/o/g, '.')), pal, 24, 18.5) : art(side, pal, k === 'rocket' ? 18 : k === 'crab' ? 19 : 21, 18.5, true, true) : null, fog: fog.some(s => /[^.]/.test(s)) ? art(fog, pal, 24, 18.5) : null, front: front ? art(front, pal, CELL, CELL, true) : null, last: last, tail: !/phoenix|tox|crab/.test(k) && rows.some(s => s.indexOf('V') >= 0) ? col(pal.V) : null }; parts.set(pk, p); if (parts.size > 90) parts.delete(parts.keys().next().value); if (hk) keep(hk, p);
   }
   const hy = neck + 30 - (p.last + 2) * CELL;
   if (p.fog) g.drawImage(p.fog, Math.round(cx - p.fog.width / 2), F.g0 - p.fog.height + 24);
   if (p.tail) tail(g, cx, neck, F.g0, p.tail, k); if (p.back) g.drawImage(p.back, Math.round(cx - p.back.width / 2), F.g0 - p.back.height + 24);
   g.drawImage(F.c, 0, neck, F.w, H - neck, 30, neck, F.w, H - neck);
   if (k === 'mammoth') { g.fillStyle = 'rgb(' + fur.join() + ')'; g.fillRect(cx - 34, neck - 30, 68, 40); }
   g.drawImage(p.head, Math.round(cx - p.head.width / 2), hy); eyes(g, cx, hy, k); if (p.front) g.drawImage(p.front, Math.round(cx - p.front.width / 2), hy);
   const d = g.getImageData(0, 0, W, H).data; let top = H; for (let i = 3; i < d.length; i += 4) if (d[i]) { top = (i >> 2) / W | 0; break; }
   r = { c: c, w: W, h: F.g0, top: top, mid: cx, k: k === 'yeti' ? 1.06 : 1, wait: !!L.wait }; if (!r.wait) { figs.set(key, r); if (figs.size > 60) figs.delete(figs.keys().next().value); } return r;
  } catch (e) { fail('fig', e); return null; }
 }
 // any small classic sprite at the new pixel size (Bodie on all fours in the bullfight celly)
 const ups = new WeakMap;
 LOG.up = cv => { if (!on() || !cv) return null; let r = ups.get(cv); if (r) return r; try { const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, pal = {}, by = {}, rows = []; let n = 0; for (let y = 0; y < h; y++) { let s = ''; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] < 128) { s += '.'; continue; } if (d[i] + d[i + 1] + d[i + 2] < 60) { s += 'o'; continue; } const q = '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''); let c = by[q]; if (!c) { c = by[q] = String.fromCharCode(0x100 + n++); pal[c] = q; } s += c; } rows.push(s); } const E = []; if (!Wn.__rl_no752eyes) rows.forEach((q, y) => { for (let x = 1; x < q.length - 1; x++) if (q[x] === 'o' && y && y < rows.length - 1 && [q[x - 1], q[x + 1], rows[y - 1][x], rows[y + 1][x]].every(c => c && c !== 'o' && c !== '.')) E.push([x, y]); });
   const pr = (() => { for (const a of E) for (const b of E) if (a[1] === b[1] && b[0] - a[0] > 2 && b[0] - a[0] < 6) return [a, b]; return null; })(), two = !!pr; if (two) { E.length = 0; E.push(pr[0], pr[1]); } if (two) for (const [x, y] of E) rows[y] = rows[y].slice(0, x) + rows[y][x - 1] + rows[y].slice(x + 1);   // his two eyes: the players' eyes here too
   r = art(rows, pal, CELL, CELL, true); if (two) { const m = (E[0][0] + E[1][0]) / 2 + 1.5, z = r.getContext('2d'); for (const s of [-1, 1]) { const x = Math.round((m * CELL + s * 34) / 2) * 2, y0 = Math.round((E[0][1] + .9) * CELL / 2) * 2 - 10; z.fillStyle = '#040406'; EW.forEach((w, i) => z.fillRect(x - w, y0 + i * 4, w * 2, 4)); z.fillStyle = '#ffffff'; z.fillRect(x - 6, y0 + 8, 10, 10); } LOG.upEyes = (LOG.upEyes | 0) + 1; }
   ups.set(cv, r); return r; } catch (e) { fail('up', e); return null; } };
 LOG.fig = fig; LOG.art = art;
})();
