/* v757puppet.js - BAGGA LAX (Charlie, Dec 25): the new player moves from his puppet kit (version 8). DURING A GAME ONLY: the lobby, pregame,
 * bench, cellies, cards and every other screen keep the art they have.
 *  - A frame says for every pixel which spot of Charlie's own figure drawing it is, so uniforms, specials, items, hair, logos and
 *    numbers show by themselves. The stick and the ball are the game's own sprites, drawn at the spot the frame gives.
 *  - 8 ways he can face. Running steps come from the distance he ran, he turns smoothly toward where he goes; shots, passes, dodges,
 *    checks, saves follow the game's own timers, so the ball leaves when it always did. Looks only: nothing in play is touched.
 *  - Data: chibi/pup.json (list) + chibi/pup/<move>_<f|b>.bin = json + 8 lossless pictures (one per facing): red = column, green = row on
 *    the figure in 3 x 3 px cells, blue = figure 2 bits, over the stick 1, shadow 2, body part 3 (1 shirt, 2 shirt where his art has
 *    none, 3 shorts, 4 leg, 5 head, 6 outline, 0 rest, 7 nothing). Anything missing or not ready yet = today's frame.
 * Kill: window.__rl_no757 (all), __rl_no757x = {shoot: 1, ...} (single moves) */
(function () {
 'use strict';
 const Wn = window; if (Wn.PUP757) return;
 const off = () => !!(Wn.__rl_no757 || Wn.__rl_v124gb);
 const DIR = 'chibi/', VER = '?v=17700', NC = 144, NR = 216, NN = NC * NR, ML = 70, MT = 190, LN = 0xff060303;   // LN = his outline colour (3, 3, 6)
 const ST = { err: 0, lastErr: null, paint: 0, cells: 0, swap: 0, wait: 0, ms: 0 };
 const fail = (w, e) => { ST.err++; ST.lastErr = w + ': ' + String(e && e.message || e).slice(0, 200); if (ST.err < 6) try { console.warn('v757puppet', w, e); } catch (x) {} };
 const CH = () => Wn.CHIBI, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
 // ---------- frames ----------
 let M = null, asked = false; const SETS = {};
 function load() { if (asked || off()) return; asked = true; fetch(DIR + 'pup.json' + VER).then(r => r.json()).then(j => { M = j; }).catch(e => { fail('json', e); setTimeout(() => { asked = false; }, 5000); }); }
 function set(n) {   // a move for field or box; null until it is here
  const q = SETS[n]; if (q) return q.ok ? q : null; const D = M && M.sets[n]; if (!D) return null;
  const s = SETS[n] = { ok: false, name: n, D: null, fr: [], im: [] };
  fetch(DIR + 'pup/' + n + '.bin' + VER).then(r => { if (!r.ok && r.status) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(b => {
   const L = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, L))); let o = 4 + L; s.D = Object.assign({ n: J.n, f: J.f }, D);
   return Promise.all(J.len.map((len, d) => new Promise((res, rej) => { const im = new Image(), u = URL.createObjectURL(new Blob([new Uint8Array(b, o, len)], { type: 'image/webp' })); o += len; im.onload = () => { s.im[d] = im; res(); }; im.onerror = () => rej(new Error('pic ' + n)); im.src = u; })));
  }).then(() => { s.ok = true; }).catch(e => { fail('set', e); setTimeout(() => { delete SETS[n]; }, 6000); });
  return null;
 }
 let dc = null; const RL = new Map; let rlb = 0; const RLMAX = 26e6;   // unpacked facings, oldest go first
 function row(s, d) {   // unpack one facing of a move
  if (!dc) dc = mk(8, 8); const im = s.im[d], w = im.width, h = im.height; dc.width = w; dc.height = h; const x = dc.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const P = x.getImageData(0, 0, w, h).data; let sz = 0;
  for (let i = 0; i < s.D.n; i++) {
   const k = d * s.D.n + i, m = s.D.f[k], a = m[2], b = m[3], ix = new Uint16Array(a * b), fl = new Uint8Array(a * b); let ov = false; sz += a * b * 3;
   for (let Y = 0, q = 0; Y < b; Y++) for (let X = 0, o = (Y * w + m[0]) * 4; X < a; X++, o += 4, q++) { ix[q] = P[o + 1] * NC + P[o]; if ((fl[q] = P[o + 2]) & 4 && fl[q] < 224) ov = true; }
   s.fr[k] = { ix: ix, fl: fl, m: m, ov: ov };
  }
  dc.width = dc.height = 8; RL.set(s.name + '|' + d, [s, d, sz]); rlb += sz; ST.rows = (ST.rows || 0) + 1;
  if (rlb > RLMAX) for (const [k, v] of RL) { if (v[0] === s && v[1] === d) continue; RL.delete(k); rlb -= v[2]; for (let i = 0; i < v[0].D.n; i++) v[0].fr[v[1] * v[0].D.n + i] = undefined; if (rlb < RLMAX * .8) break; }
 }
 const get = (s, k) => { const d = Math.floor(k / s.D.n); if (!s.fr[k]) row(s, d); else { const q = s.name + '|' + d, v = RL.get(q); if (v) { RL.delete(q); RL.set(q, v); } } return s.fr[k]; };
 const nm = /^pu_(\w+?_[fb])_(\d+)(m?)$/;
 const names = new Map;
 function parse(n) { let r = names.get(n); if (!r) { const q = nm.exec(n); r = q ? { s: q[1], k: +q[2], m: !!q[3], b: /^k/.test(q[1]) ? 'k' : q[1].slice(-1) === 'b' ? 'b' : /^g(stance|save|run|pass)/.test(q[1]) ? 'g' : 'f' } : null; names.set(n, r); } return r; }
 // ---------- a player's look on the four figures, one colour per cell (f field, b box, g field goalie, k box goalie) ----------
 const FIG = { f: ['field_front', 'field_side', 'field_back', 'field_34back'], b: ['box_front', 'box_side', 'box_back', 'box_34back'], g: ['field_front', 'field_side', 'field_back', 'field_34back'], k: ['boxg_front_body', 'boxg_side_body', 'boxg_back_body', 'box_34back'] }, GUARD = ['fieldg_front', 'fieldg_side'];   // the goalie's throat guard hangs on his helmet: it is its own piece
 const CL = new Map, CMAX = 132;
 const shortsOf = L => Wn.__rl_no1224legs ? null : L.it.find(q => /^shorts_(short|baggy)$/.test(q));
 function plain(L) { if (!shortsOf(L)) return L; if (!L.nl || L.nl.key !== L.key + '~n') L.nl = Object.assign({}, L, { key: L.key + '~n', it: L.it.filter(q => !/^shorts_(short|baggy)$/.test(q)), tex: {}, nl: null, wait: false }); return L.nl; }   // short / baggy shorts are cut on the frame
 // numbers and logos read right when the picture is mirrored (a lefty); a word on the helmet reads right whichever way he faces
 function lookFor(L, i, m, rt, b) { L = plain(L); if (i === 1) return !!rt !== (!!m !== (b === 'k')) ? CH().flipW(L) : L;   // rt = on the frame he looks to the right (his side drawing looks left, the box goalie's looks right)
  return m && i !== 3 ? CH().flip(L) : L; }
 function cells(L, box, i, make) {
  const f = CH().meta().fi[FIG[box][i]], gu = box === 'g' && i < 2, k = L.key + '#' + f + (gu ? 'g' : ''); let c = CL.get(k); if (c) { CL.delete(k); CL.set(k, c); return c; } if (!make) return null;
  const t = CH().tex(L, f), t2 = gu ? CH().tex(L, CH().meta().fi[GUARD[i]]) : null; if (L.wait) return null;   // an item picture is still on its way
  const rv = i === 1 && box !== 'k', o = rv ? 1 : 0, P = new Uint32Array(t.px.buffer), H = t.h2 ? new Uint32Array(t.h2.px.buffer) : null, pal = new Uint32Array(NN), fl = new Uint8Array(NN), hp = H ? new Uint32Array(NN) : null, G = t.g, HM = box === 'k' ? G.hem - 16 : G.hem;   // HM = where the shoes start (the goalie's pads hang over them)
  const bb = () => [999, 999, -1, -1], add = (B, x, y) => { if (x < B[0]) B[0] = x; if (y < B[1]) B[1] = y; if (x > B[2]) B[2] = x; if (y > B[3]) B[3] = y; }, hb = bb(), tb = bb(), fb = bb(), ab = bb(), rowN = new Uint16Array(NR); const cl = L.it.includes('s_CLAUSE'), tk = L.it.some(q => /^s_TKT/.test(q)), J = t.jf, S = t.sf; let sh = false, hout = 0;
  for (let r = 0; r < NR; r++) {
   const Y = 3 * r + 1; if (Y >= t.h) break;
   for (let c2 = 0; c2 < NC; c2++) {
    const X = 3 * c2 + 1 + o; if (X >= t.w) break; const q = Y * t.w + X, z = r * NC + c2, v = P[q]; let e = t.fl[q] & 7;
    if (v >>> 24) { pal[z] = v; if (!(e & 2)) rowN[r]++; } if (t.sh && t.sh[q]) { e |= 8; sh = true; }
    if (t.cov && t.cov[q] || t.fl[q] & 8 || cl && e & 1 && Y < HM - 60 && Math.abs((v & 255) - J[0]) + Math.abs((v >> 8 & 255) - J[1]) + Math.abs((v >> 16 & 255) - J[2]) > 90) e |= 64;   // a scarf, beard or badge
    if (e & 3 && v >>> 24) { if (tk && e & 2 && Y < HM) add(tb, c2, r); else if (Y < G.neck) { add(hb, c2, r); if (e & 2) hout++; } else if (e & 2) add(Y < HM ? tb : fb, c2, r); }
    if (H) { const a = t.h2.m[q]; if (a === 1) { e |= 16; hp[z] = H[q]; add(ab, c2, r); } else if (a === 2) e |= 32; }
    fl[z] = e;
   }
  }
  // outfits with other legs and feet (whale, crown) rub out parts of the figure and bring their own outline: the frame has its own, so holes and
  // black bits take the colour next to them
  const ft = L.it.some(q => /^s_fit_/.test(q)); for (let r = Math.ceil(G.neck / 3); r < NR; r++) {
   const low = ft && 3 * r + 1 > G.hem - 60, bad = z => fl[z] & 4 || low && (!pal[z] || (pal[z] & 255) + (pal[z] >> 8 & 255) + (pal[z] >> 16 & 255) < 90); let any = 0; for (let x = 0; x < NC && !any; x++) if (fl[r * NC + x] & 4 || low) any = 1; if (!any) continue;
   const src = pal.slice(r * NC, r * NC + NC), ok = []; for (let x = 0; x < NC; x++) ok[x] = !bad(r * NC + x) && src[x]; if (low && !ok.some(Boolean)) { for (let x = 0; x < NC; x++) { const z = r * NC + x; if (pal[z] && pal[z - NC]) { pal[z] = pal[z - NC]; fl[z] &= ~7; } } continue; }   // a row of black sole takes the row above
   for (let x = 0; x < NC; x++) { const z = r * NC + x; if (ok[x] || !(fl[z] & 4 || low)) continue; for (let d = 1; d < 40; d++) { const q = ok[x - d] ? x - d : ok[x + d] ? x + d : -1; if (q >= 0) { pal[z] = src[q]; fl[z] &= ~7; break; } } }
  }
  if (ft) fb[2] = -1;
  let gd = null; const gb = bb(); if (t2) { const Q = new Uint32Array(t2.px.buffer); gd = new Uint32Array(NN); for (let r = Math.floor((G.neck - 40) / 3); 3 * r + 1 < G.hem; r++) for (let x = 0; x < NC && 3 * x + 1 + o < t.w; x++) { const q = (3 * r + 1) * t.w + 3 * x + 1 + o; if (Q[q] >>> 24 && Q[q] !== P[q]) { gd[r * NC + x] = Q[q]; add(gb, x, r); } } }
  let top = 0; while (top < NR && rowN[top] < 4) top++;
  c = { tk: tk, rv: rv, hat: hout && !L.it.some(q => /leather/.test(q)) ? top + 7 : 0, hc: 0xff000000 | L.X[3][2] << 16 | L.X[3][1] << 8 | L.X[3][0], pal: pal, fl: fl, hp: hp, hb: hout ? hb : null, tb: tb[2] >= 0 ? tb : null, fb: fb[2] >= 0 ? fb : null, ab: ab[2] >= 0 ? ab : null, gb: gb[2] >= 0 ? gb : null, gd: gd, sh: sh, neck: G.neck, hem: HM, tw: t.w, sf: 0xff000000 | S[2] << 16 | S[1] << 8 | S[0], jf: 0xff000000 | J[2] << 16 | J[1] << 8 | J[0] };
  CL.set(k, c); ST.cells++; if (CL.size > CMAX) { let n = 0; for (const q of CL.keys()) { CL.delete(q); if (++n > CMAX / 4) break; } }
  return c;
 }
 function table(L, P, F, make) {   // the figures this frame uses -> [front, side, back, 3/4 back] or null while one is missing
  const a = [null, null, null, null], m = F.m; for (let i = 0; i < 4; i++) if (m[11] >> i & 1) { a[i] = cells(lookFor(L, i, P.m, m[7][9], P.b), P.b, i, make); if (!a[i]) return null; }
  return a;
 }
 // ---------- paint ----------
 const BW = 256, BH = 256; let buf = null, last = null;
 function bufs() { if (buf) return buf; const one = () => { const c = mk(BW, BH), x = c.getContext('2d', { willReadFrequently: true }), I = x.createImageData(BW, BH); return { c: c, x: x, I: I, P: new Uint32Array(I.data.buffer) }; }; return (buf = { a: one(), o: one(), s: null, one: one, k: new Uint8Array(BW * BH) }); }
 const FA = [[1, 156 / 180, 128 / 180], [1, 140 / 180, 100 / 180]];   // his shadow steps: cloth, shorts
 function dark(v, d, pant) { let r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255, f = FA[pant ? 1 : 0][d]; if (Math.max(r, g, b) + Math.min(r, g, b) > 408) f = 1 - (1 - f) * .62; return 0xff000000 | (b * f | 0) << 16 | (g * f | 0) << 8 | (r * f | 0); }
 // where things that stick out of the figure land on the frame
 function headXY(m, c, col, rw) { const [, ix, iy, ca, sa, mir, rx, ry] = m[7], i = (c.rv ? (c.tw - 4) / 3 + 2 - col : col + 2) - rx + .5, j = rw + 2 - ry + .5, sx = mir ? -i : i; return [ix - .5 + sx * ca - j * sa, iy - .5 + sx * sa + j * ca]; }
 function grow(R, f, B) { for (const [a, b] of [[B[0], B[1]], [B[2] + 1, B[1]], [B[0], B[3] + 1], [B[2] + 1, B[3] + 1]]) { const q = f(a, b); R[0] = Math.min(R[0], q[0]); R[1] = Math.min(R[1], q[1]); R[2] = Math.max(R[2], q[0]); R[3] = Math.max(R[3], q[1]); } }
 function tmapInv(t) { const [, cx, cy, a, b, c, d, u, v] = t, D = a * d - b * c; if (Math.abs(D) < .4) return null; return (col, rw) => { const X = 3 * col - u, Y = 3 * rw - v; return [cx + (d * X - b * Y) / D, cy + (a * Y - c * X) / D]; }; }
 function room(F, T) {   // the space this frame needs with his items on -> [left, top, width, height] and what has to be done
  const m = F.m, c = T[m[7][0]], R = [0, 0, m[2], m[3]], z = { hat: null, hair: null, tail: null, guard: null };
  if (c && c.hb) { const r = [1e9, 1e9, -1e9, -1e9]; grow(r, (a, b) => headXY(m, c, a, b), c.hb); z.hat = r; }
  if (c && c.ab) { const r = [1e9, 1e9, -1e9, -1e9]; grow(r, (a, b) => headXY(m, c, a, b), c.ab); z.hair = r; }
  if (c && c.gb) { const r = [1e9, 1e9, -1e9, -1e9]; grow(r, (a, b) => headXY(m, c, a, b), c.gb); z.guard = r; }
  const t = m[8] && T[m[8][0]]; if (t && t.tb) { const f = tmapInv(m[8]); if (f) { const r = [1e9, 1e9, -1e9, -1e9]; grow(r, f, t.tb); z.tail = r; } }
  for (const q of ['hat', 'hair', 'tail', 'guard']) { const r = z[q]; if (!r) continue; r[0] = Math.max(-80, Math.floor(r[0]) - 1); r[1] = Math.max(-70, Math.floor(r[1]) - 1); r[2] = Math.min(m[2] + 80, Math.ceil(r[2]) + 1); r[3] = Math.min(m[3] + 30, Math.ceil(r[3]) + 1); R[0] = Math.min(R[0], r[0]); R[1] = Math.min(R[1], r[1]); R[2] = Math.max(R[2], r[2]); R[3] = Math.max(R[3], r[3]); }
  if (T[1] && T[1].fb) { R[0] = Math.min(R[0], -8); R[2] = Math.max(R[2], m[2] + 8); R[3] = Math.max(R[3], m[3] + 6); z.feet = true; }
  z.mx = 2 - R[0]; z.mt = 2 - R[1]; z.w = Math.min(BW, R[2] - R[0] + 4); z.h = Math.min(BH, R[3] - R[1] + 4); return z;
 }
 const y0 = (r, z, mt, n) => n >= Math.min(r[3], z.h - mt) - Math.max(r[1], -mt);
 function fill(R) {   // colour the frame into the scratch pictures
  if (last === R) return; const t0 = performance.now(), B = bufs(), A = B.a.P, O = B.o.P, K = B.k, F = get(set(R.P.s), R.P.k), m = F.m, T = table(R.L, R.P, F, true) || R.T0, z = R.z, w = m[2], h = m[3], ix = F.ix, fl = F.fl, mx = z.mx, mt = z.mt; let C = null;
  if (R.sh) { if (!B.s) B.s = B.one(); C = B.s.P; }
  for (let y = 0; y < z.h; y++) { const a = y * BW, b = a + z.w; A.fill(0, a, b); O.fill(0, a, b); K.fill(224, a, b); if (C) C.fill(0, a, b); }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0, o = (y + mt) * BW + mx; x < w; x++, i++, o++) {
   const b = fl[i]; if (b >= 224) continue; const k = b >> 5; let v; K[o] = b;
   if (k === 6) v = LN;
   else {
    const c = T[b & 3], q = ix[i], e = c.fl[q];
    if (k === 5 && F.m[7][8] && c.hat && e & 1 && q < c.hat * NC) v = c.hc;
    else if (k === 5 && e & 48) { if (e & 32) { K[o] = 224; continue; } v = c.hp[q]; }
    else if (!(v = c.pal[q])) { if (e & 4) continue; v = LN; }
    else { if (k === 2 && e & 64) v = c.jf; const d = b >> 3 & 3; if (d) v = dark(v, d, k === 3); if (C && e & 8) C[o] = 0xffffffff; }
   }
   A[o] = v; if (b & 4) O[o] = v;
  }
  if (R.cut) legs(R, F, T, A, O, K);
  if (z.hat || z.hair) {   // hats, antlers, ears, hair and beard past the edge of the head: they go with the head, over whatever is behind it
   const c = T[m[7][0]], [, jx, jy, ca, sa, mir, rx, ry] = m[7], sd = c.rv, W2 = (c.tw - 4) / 3 + 2, up = m[12];
   for (const pass of [0, 1]) {
    const r = pass ? z.hair : z.hat; if (!r) continue;
    for (let y = Math.max(r[1], -mt); y < Math.min(r[3], z.h - mt); y++) for (let x = Math.max(r[0], -mx), o = (y + mt) * BW + mx + x; x < Math.min(r[2], z.w - mx); x++, o++) {
     const dx = x - jx + .5, dy = y - jy + .5, sx = dx * ca + dy * sa, i = Math.floor((mir ? -sx : sx) + rx), j = Math.floor(-dx * sa + dy * ca + ry), col = sd ? W2 - i : i - 2, rw = j - 2; if (col < 0 || rw < 0 || col >= NC || rw >= NR) continue;
     const q = rw * NC + col, e = c.fl[q], kd = K[o] >> 5; let v;
     if (pass) { if (!(e & 16) || kd === 5 || kd === 0) continue; v = c.hp[q]; }
     else { if (!(v = c.pal[q]) || 3 * rw + 1 >= c.neck || c.tk || !(e & 2 || e & 1 && (kd === 6 || kd === 5 && m[7][8] && rw < c.hat)) || kd === 0) continue; }
     A[o] = v; if (up || K[o] < 224 && K[o] & 4) O[o] = v; else O[o] = 0; K[o] = 5 << 5 | (O[o] ? 4 : 0) | (pass ? 3 : 0);
    }
    if (pass && m[7][0] > 1) for (let x = Math.max(r[0], -mx); x < Math.min(r[2], z.w - mx); x++) {   // from behind the hair starts right under the helmet (his neck is a little longer than on the drawing)
     let o = (Math.max(r[1], -mt) + mt) * BW + mx + x, n = 0; for (let y = Math.max(r[1], -mt); y < Math.min(r[3], z.h - mt) && (K[o] >> 5 !== 5 || (K[o] & 3) !== 3); y++) { o += BW; n++; } if (y0(r, z, mt, n)) continue;
     let g = 0; while (g < 8 && K[o - (g + 1) * BW] >> 5 !== 5) g++; if (!g || g >= 8) continue; for (let q = 1; q <= g; q++) { const a = o - q * BW, b = o + q % 4 * BW; A[a] = (K[b] & 3) === 3 && K[b] >> 5 === 5 ? A[b] : A[o]; if (up) O[a] = A[a]; K[a] = 5 << 5 | 3; }
    }
   }
  }
  if (z.guard) {   // throat guard: under the chin, over the shirt, behind arms and stick
   const c = T[m[7][0]], [, jx, jy, ca, sa, mir, rx, ry] = m[7], sd = c.rv, W2 = (c.tw - 4) / 3 + 2, r = z.guard, arm = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (fl[y * w + x] < 32 || fl[y * w + x] >> 5 === 5);
   for (let y = Math.max(r[1], -mt); y < Math.min(r[3], z.h - mt); y++) for (let x = Math.max(r[0], -mx), o = (y + mt) * BW + mx + x; x < Math.min(r[2], z.w - mx); x++, o++) {
    const kd = K[o] >> 5; if (kd !== 1 && kd !== 2 && kd < 6 || kd === 6 && (arm(x - 1, y) || arm(x + 1, y) || arm(x, y - 1) || arm(x, y + 1))) continue;
    const dx = x - jx + .5, dy = y - jy + .5, sx = dx * ca + dy * sa, i = Math.floor((mir ? -sx : sx) + rx), j = Math.floor(-dx * sa + dy * ca + ry), col = sd ? W2 - i : i - 2, rw = j - 2; if (col < 0 || rw < 0 || col >= NC || rw >= NR) continue;
    const v = c.gd[rw * NC + col]; if (v) { A[o] = v; if (O[o]) O[o] = v; if (kd === 7) K[o] = 1 << 5; }
   }
  }
  if (z.tail) {   // worn behind him: only where nothing else is
   const c = T[m[8][0]], [, cx, cy, a, b, c2, d, u, v0] = m[8], o1 = c.rv ? 1 : 0, r = z.tail;
   for (let y = Math.max(r[1], -mt); y < Math.min(r[3], z.h - mt); y++) for (let x = Math.max(r[0], -mx), o = (y + mt) * BW + mx + x; x < Math.min(r[2], z.w - mx); x++, o++) {
    if (K[o] < 224) continue; const dx = x + .5 - cx, dy = y + .5 - cy, col = Math.floor((u + a * dx + b * dy - o1) / 3), rw = Math.floor((v0 + c2 * dx + d * dy) / 3); if (col < 0 || rw < 0 || col >= NC || rw >= NR) continue;
    const q = rw * NC + col, Y = 3 * rw + 1; if (c.fl[q] & 2 && (c.tk || Y >= c.neck) && Y < c.hem && c.pal[q]) A[o] = c.pal[q];
   }
  }
  if (z.feet) {   // wings, fur and big soles
   const c = T[1]; for (const f of m[9]) { const [fx, fy, a, b, c2, d, ku, u1, vb] = f, D = a * d - b * c2; if (Math.abs(D) < .3) continue; const S = 142 / 124;
    for (let y = Math.max(-mt, Math.floor(fy) - 22); y < Math.min(z.h - mt, fy + 14); y++) for (let x = Math.max(-mx, Math.floor(fx) - 22), o = (y + mt) * BW + mx + x; x < Math.min(z.w - mx, fx + 22); x++, o++) {
     const kd = K[o] >> 5; if (kd !== 7 && kd !== 6) continue; const X = (x + .5 - fx) / S, Y = -(y + .5 - fy) / S, fz = (d * X - b * Y) / D, fh = (a * Y - c2 * X) / D, U = u1 + ku * (fz + 9.5) + ML, V = vb - 3 * S * (fh + 1) + MT, col = Math.floor((U - (c.rv ? 1 : 0)) / 3), rw = Math.floor(V / 3); if (col < 0 || rw < 0 || col >= NC || rw >= NR || 3 * rw + 1 < c.hem) continue;
     const q = rw * NC + col; if (c.fl[q] & 2 && c.pal[q]) { A[o] = c.pal[q]; K[o] = 0; }
    } }
  }
  for (const [b, on] of [[B.a, 1], [B.o, 1], [B.s, C]]) if (on) { b.x.clearRect(0, 0, BW, BH); b.x.putImageData(b.I, 0, 0, 0, 0, z.w, z.h); }   // nothing of the last picture may stay beside it (it would show as a thin line)
  let ob = null; if (R.ov) { let x0 = 999, y1 = -1, x1 = -1, yt = 999; for (let y = 0; y < z.h; y++) for (let x = 0, o = y * BW; x < z.w; x++, o++) if (O[o]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < yt) yt = y; y1 = y; } ob = x1 < 0 ? [0, 0, 1, 1] : [Math.max(0, x0 - 2), Math.max(0, yt - 2), Math.min(z.w, x1 + 3), Math.min(z.h, y1 + 3)]; } R.ob = ob;
  last = R; ST.paint++; ST.ms += performance.now() - t0;
 }
 // short shorts: the lower half is leg again, with a hem. Baggy: they grow down over the knee
 function legs(R, F, T, A, O, K) {
  const m = F.m, z = R.z, w = m[2], h = m[3], sk = R.L.skin, base = 0xff000000 | (sk[2] | 0) << 16 | (sk[1] | 0) << 8 | (sk[0] | 0), dk = c => 0xff000000 | ((c >> 16 & 255) * .84 | 0) << 16 | ((c >> 8 & 255) * .84 | 0) << 8 | ((c & 255) * .84 | 0), LH = 0xff0b0807, at = (x, y) => (y + z.mt) * BW + z.mx + x;
  const put = (o, v) => { A[o] = v; if (O[o]) O[o] = v; };
  if (R.cut === 's') {
   const cut = R.P.b === 'b' ? 341 : 334; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const b = F.fl[i]; if (b >> 5 !== 3) continue; const V = (F.ix[i] / NC | 0) * 3 + 1 - MT; if (V < cut - 2) continue; put(at(x, y), V < cut + 1.5 ? LH : b >> 3 & 3 ? dk(base) : base); }
   return;
  }
  const S = new Uint8Array(w * h), sf = (T[0] || T[2] || T[1]).sf; let cur = []; for (let i = 0; i < w * h; i++) if (F.fl[i] >> 5 === 3) { S[i] = 1; cur.push(i); }
  const kd = i => F.fl[i] >> 5, nb = i => { const x = i % w; return [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w < w * h ? i + w : -1]; };
  for (let k = 2; k < 8; k++) {   // six pixels down the leg; the old hem line turns into cloth
   const nx = []; for (const i of cur) for (const j of nb(i)) { if (j < 0 || S[j]) continue; const q = kd(j); if (q === 4 || q === 6 && nb(j).some(a => a >= 0 && kd(a) === 4) && k < 5) { S[j] = k; nx.push(j); } } cur = nx;
  }
  for (let i = 0; i < w * h; i++) if (S[i] > 1) put(at(i % w, i / w | 0), S[i] === 7 || nb(i).some(a => a >= 0 && !S[a] && kd(a) === 4) ? LH : S[i] === 6 ? dk(sf) : sf);
 }
 // ---------- small copies, the size they have on this screen ----------
 const SC = new Map; let scpx = 0; const SCMAX = 8e6;
 function small(R, s, m, tag) {   // -> canvas; for the part over the stick __ox / __oy say where it goes
  const k = R.key + tag + '|' + s; let o = SC.get(k); if (o) { if (o.__f !== fid) { o.__f = fid; if (SC.size > 400) { SC.delete(k); SC.set(k, o); } } return o; }
  fill(R); const B = bufs(), z = R.z, w = z.w, h = z.h, tw = Math.max(1, Math.round(w * s)), th = Math.max(1, Math.round(h * s)); let cur = (tag === '|o' ? B.o : tag === '|s' ? B.s : B.a).c, cw = w, ch = h;
  while (cw / 2 >= tw * 1.15 && ch / 2 >= 1) { const nw = Math.max(tw, Math.round(cw / 2)), nh = Math.max(th, Math.round(ch / 2)), t = mk(nw, nh), x = t.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, cw, ch, 0, 0, nw, nh); cur = t; cw = nw; ch = nh; }
  let bx = 0, by = 0, bw = tw, bh = th; if (tag === '|o' && R.ob) { const f = tw / w, q = th / h, b = R.ob, a0 = Math.floor(b[0] * f), a1 = Math.ceil(b[2] * f); by = Math.floor(b[1] * q); bh = Math.max(1, Math.min(th, Math.ceil(b[3] * q)) - by); bw = Math.max(1, Math.min(tw, a1) - a0); bx = m ? tw - a0 - bw : a0; }
  o = mk(bw, bh); const x = o.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.translate(-bx, -by); if (m) { x.translate(tw, 0); x.scale(-1, 1); } x.drawImage(cur, 0, 0, cw, ch, 0, 0, tw, th); o.__ox = bx; o.__oy = by; o.__f = fid;
  SC.set(k, o); scpx += bw * bh; if (scpx > SCMAX) for (const [q, c] of SC) { if (q === k) continue; SC.delete(q); scpx -= c.width * c.height; if (scpx < SCMAX * .85) break; }
  return o;
 }
 // ---------- the painter's calls for the new frames (same shape as CHIBI.paint) ----------
 const RC = new Map;
 function rec(n, L) {
  const key = n + '|' + L.key; let R = RC.get(key); if (R) { if (R.f !== fid) { R.f = fid; if (RC.size > 800) { RC.delete(key); RC.set(key, R); } } return R; } const P = parse(n), s = set(P.s); if (!s) return null; const F = get(s, P.k), T = table(L, P, F, true); if (!T) return null;
  const cut = P.b === 'k' ? null : shortsOf(L); R = { key: key, P: P, L: L, z: room(F, T), sh: T.some(c => c && c.sh), cut: cut ? /short$/.test(cut) ? 's' : 'b' : null };
  const pic = tag => ({ width: R.z.w, height: R.z.h, __pu: (sc, m) => small(R, sc, m, tag), __cv: () => { fill(R); const B = bufs(), c = mk(R.z.w, R.z.h); c.getContext('2d').drawImage((tag === '|o' ? B.o : tag === '|s' ? B.s : B.a).c, 0, 0); return c; } });
  R.c = pic(''); R.ov = F.ov || R.z.hat || R.z.hair ? pic('|o') : null; R.sm = R.sh ? pic('|s') : null; R.mx = R.z.mx; R.mt = R.z.mt;
  RC.set(key, R); if (RC.size > 3600) { let q = 0; for (const a of RC.keys()) { RC.delete(a); if (++q > 500) break; } } return R;
 }
 const isP = n => typeof n === 'string' && n.charCodeAt(0) === 112 && n.charCodeAt(1) === 117 && n.charCodeAt(2) === 95;   // pu_
 function hook() {
  const C = CH(); if (!C || C.__p757) return; C.__p757 = 1; const f0 = C.frame, p0 = C.paint, d0 = C.painted, h0 = C.has, c0 = C.clear;
  C.has = n => isP(n) ? !!(parse(n) && set(parse(n).s)) : h0(n);
  C.frame = n => { if (!isP(n)) return f0(n); const P = parse(n), s = P && set(P.s); if (!s) return null; const m = s.D.f[P.k]; return [0, 0, 0, m[2], m[3], m[4], m[5], 0, m[6]]; };
  C.painted = (n, L) => isP(n) ? true : d0(n, L);
  C.paint = (n, L) => isP(n) ? rec(n, L) : p0(n, L);
  C.clear = () => { CL.clear(); RC.clear(); SC.clear(); scpx = 0; last = null; return c0(); };
 }
 // ---------- what he does: the game's state -> move, picture, facing ----------
 const WP = new WeakMap, norm = a => (a % 360 + 540) % 360 - 180, NOW = () => typeof menuT === 'number' ? menuT : 0, ang = (dx, dy) => Math.atan2(dx, dy) * 180 / Math.PI;   // 0 = toward us, 90 = right, 180 = away, -90 = left
 function track(p, air, big) {   // his real speed on the screen and the distance he ran
  const T = NOW(); let s = WP.get(p); if (!s) { s = { x: p.x, y: p.y, t: T, dt: 0, vx: 0, vy: 0, v: 0, ds: 0, a: null, d: 2, dT: -9, ph: 0, mv: '', t0: T, lk: null, q: 0, pv: 0, nx: 0, ny: 0, nv: 0, nT: -1, rT: -9, fT: -9, sT: -9, sgT: -9, sg0: -9 }; WP.set(p, s); return s; }
  const dt = T - s.t; if (!(dt > 0)) { if (dt < 0) s.t = T; s.dt = 0; s.ds = 0; return s; }
  const dx = p.x - s.x, dy = air ? 0 : p.y - s.y; s.x = p.x; s.y = p.y; s.t = T; s.dt = Math.min(.1, dt);
  if (air) { s.ds = 0; return s; }   // jumping / diving: the game lifts him, that is no running
  if (dt > .4 || Math.hypot(dx, dy) > (big ? 26 : 16)) { s.vx = s.vy = s.v = s.ds = s.pv = s.nx = s.ny = s.nv = 0; s.a = null; s.mv = ''; return s; }   // a new play: he was put somewhere else
  const k = 1 - Math.exp(-dt / .07); s.vx += (dx / dt - s.vx) * k; s.vy += (dy / dt - s.vy) * k; s.v = Math.hypot(s.vx, s.vy); s.ds = Math.hypot(dx, dy);
  const k2 = 1 - Math.exp(-dt / .2); s.pv += (s.ds / dt - s.pv) * k; s.nx += (dx / dt - s.nx) * k2; s.ny += (dy / dt - s.ny) * k2; s.nv = Math.hypot(s.nx, s.ny); if (s.nv >= 3.5) s.nT = -1; else if (s.nT < 0) s.nT = T;   // pv = how much he moves at all, nv = how much he gets anywhere
  return s;
 }
 function turn(s, a, rate) {   // toward angle a, at most rate degrees a second; the 8 ways are sticky at their borders
  if (s.a == null || rate >= 1e5) s.a = norm(a); else { const q = norm(a - s.a), mx = rate * s.dt; s.a = norm(s.a + Math.max(-mx, Math.min(mx, q))); }
  const q = s.d == null ? 999 : Math.abs(norm(s.a - s.d * 45)); if (q > (rate >= 1e5 ? 22.5 : 29) && !(rate < 1e5 && q < 70 && s.t - s.dT < .08)) { s.d = (Math.round(s.a / 45) + 8) % 8; s.dT = s.t; } return s.d;
 }
 const G8 = (p, E) => p.d21 != null && p._v211at === NOW() ? (2 - p.d21 + 8) % 8 * 45 : E.left ? -90 : 90;   // the way the game has him face
 function cage(p) {   // the way to the cage he attacks
  let x = null, y = 0; try { y = CY; const L = typeof DGX === 'number' ? DGX : FL - GX; x = screen === 'netview' ? p.team === 'O' ? GX : L : p.far ? p.x > MIDX ? GX : L : screen === 'defense' || screen === 'cpu' ? L : GX; } catch (e) {} return x == null ? 90 : ang(x - p.x, y - p.y);
 }
 const upto = (t, a) => { let i = 0; while (i < a.length && t >= a[i]) i++; return i; };
 const T_SHOT = [.035, .075, .13, .24, .33, .41], T_PASS = [.03, .07, .12, .17, .22, .26], T_DIVE = [.06, .15, .23, .32, .5, .64, .74, .83, .92], T_DIVE2 = [.1, .2, .36, .86];
 // -> { s: move, i: picture, d: facing, m: mirrored (left-handed), lift } or null = today's frame
 function plan(p, E, pk, name) {
  const T = NOW(), G = game, why = pk.why, n = String(name || '').split('~')[0].replace(/^bx_?(?=[a-z])/, ''), air = why === 'jump' || why === 'dive', s = track(p, air, pk.body), lefty = E.hand === 'L';
  const on = (mv, lk) => { if (s.mv !== mv) { s.mv = mv; s.t0 = T; s.lk = typeof lk === 'function' ? lk() : lk == null ? s.a == null ? G8(p, E) : s.a : lk; } return T - s.t0; }, out = (st, i, o) => Object.assign({ s: st, i: i, d: s.d, m: lefty }, o || {});
  const st = p.shootT0 != null ? T - p.shootT0 : 9, b0 = G.ball; if (st >= 0 && st < .5 && s.shT !== p.shootT0 && b0 && b0.state === 'shot' && (b0.shooter === p || screen === 'netview' && st < .2)) s.shT = p.shootT0;
  const shot = st >= 0 && st < .5 && s.shT === p.shootT0, thrown = () => b0 && b0.state === 'pass' && b0.to && b0.to.x != null ? ang(b0.to.x - p.x, b0.to.y - p.y) : b0 && Math.hypot(b0.vx || 0, b0.vy || 0) > 20 ? ang(b0.vx, b0.vy) : null;   // a shot, and which way the ball went
  // ---- goalie
  const see = () => { const b = G.ball; return b && b.x != null ? ang(b.x - p.x, b.y - p.y) : E.left ? -90 : 90; };
  const face = () => { const b = G.ball; let a = see(); if (b && (b.vx || b.vy) && Math.hypot(b.x - p.x, b.y - p.y) < 14) a = ang(-b.vx, -b.vy); const f = norm(a) * Math.PI / 180, rx = -Math.cos(f), ry = Math.sin(f), dx = b ? b.x - p.x + (b.vx || 0) * .03 : 0, dy = b ? b.y - p.y + (b.vy || 0) * .03 : 0; s.rt = dx * rx + dy * ry > 0; return s.a == null ? a : Math.abs(norm(a - s.a)) < 80 ? a : s.a; };   // toward the shot; s.rt = it goes to his right hand
  if (pk.body) {   // in the box he saves with his body: up, a slide to the ball's side, or down on the floor
   const go1 = (st, i) => ({ s: st, i: i, d: s.d, m: false }); if (p.down > 0 || /hitreact|fall|down|getup/.test(n)) { s.mv = ''; return null; }
   if (E.pass >= 0) { const t = on('kpass' + p.shootT0, () => thrown() == null ? see() : thrown()); turn(s, s.lk, 1e6); return go1('kpass', 3 + upto(p.shootT0 != null ? T - p.shootT0 : t, [.04, .09, .17, .27])); }
   if (E.save) { const t = on('ksave' + (p.saveT0 || 0), face), e = p.saveT0 != null ? Math.max(0, T - p.saveT0) : t; turn(s, s.lk, 1200); return go1(/low/.test(E.save) ? 'ksaved' : !s.rt ? 'ksavel' : /high/.test(E.save) ? 'ksaveh' : 'ksaver', upto(e, [.04, .1, .17, .3, .38])); }
   const sr = /side_run|_rb_/.test(pk.n); if (s.mv === 'krun' ? sr ? moves(s, T, true) : s.pv > 12 : sr && s.v > 9 || s.v > 30) { on('krun', 0); turn(s, ang(s.vx, s.vy), 700); return go1('krun', step(s, 'krun_b')); }
   const sf = moves(s, T, s.sf); if (sf !== !!s.sf && !(T - s.sT < .15)) { s.sf = sf; s.sT = T; } turn(s, see(), 420); if (s.sf) { on('kshuf', 0); return go1('kshuf', step(s, 'kshuf_b')); }
   on('kstance', 0); return go1('kstance', Math.floor(T * 5 + (p.x || 0) * .1) % 6);
  }
  if (pk.gk || E.keeper) {
   if (E.box || p.down > 0 || /hitreact|fall|down|getup/.test(n)) { s.mv = ''; return null; }
   if (/^gk_run/.test(pk.n) && moves(s, T, s.mv === 'grun') && (s.mv === 'grun' || s.nv > 7) && !(s.mv === 'gstance' && T - s.t0 < .1 && s.v < 45)) { on('grun', 0); turn(s, s.v > 9 ? ang(s.vx, s.vy) : see(), 700); return out('grun', step(s, 'grun_f')); }
   let q = /^gk_save_(high|low)_/.exec(pk.n);
   if (q) { const t = on('save' + (p.saveT0 || 0), () => { s.hi = q[1] === 'high'; return face(); }), e = p.saveT0 != null ? Math.max(0, T - p.saveT0) : t; turn(s, s.lk, 1200); return out('gsave' + (s.hi ? 'h' : 'l') + (s.rt !== lefty ? 'r' : 'l'), upto(e, [.04, .1, .17, .3, .38])); }
   if (/^g_outlet/.test(n)) { const t = on('gpass', () => thrown() == null ? see() : thrown()); turn(s, s.lk, 1e6); return out('gpass', 3 + upto(p.shootT0 != null ? T - p.shootT0 : t, [.04, .09, .17, .24])); }
   on('gstance', 0); turn(s, see(), 420); return out('gstance', Math.floor(T * 5 + (p.x || 0) * .1) % 6, pk.lift ? { lift: pk.lift } : null);
  }
  // ---- knocked down, then up again
  if (!(p.down > 0) && (/^getup\d$/.test(n) && s.mv !== 'fall' || s.mv === 'rise' && T - s.t0 < .2 && !E.dodge && !E.spec && /^(?:bx_)?(?:run|idle)_/.test(pk.n))) {   // up from the face-off crouch
   const b = G.ball, t = on('rise', () => b && b.x != null && Math.hypot(b.x - p.x, b.y - p.y) > 3 ? ang(b.x - p.x, b.y - p.y) : E.left ? -90 : 90); turn(s, s.lk, 900); return out('scoop', Math.min(8, 4 + Math.floor(t / .05)));
  }
  if (p.down > 0 || /^(hitreact|fall0|down|getup\d)$/.test(n)) {
   const T0 = p.downT0 || .9, t = on('fall'), el = p.down > 0 ? Math.max(0, T0 - p.down) : t, rem = p.down > 0 ? p.down : 9; turn(s, s.lk, 1e6);
   if (!(p.down > 0) && /^getup/.test(n)) return out('fall', 13); return out('fall', rem < .38 ? Math.min(13, 8 + Math.floor((1 - rem / .38) * 6)) : el < .3 ? Math.min(5, Math.floor(el / .3 * 6)) : 5 + Math.floor(el * 4) % 3);
  }
  // ---- the special shots and jumps (the game reports how far along they are)
  if (E.spec) {
   const kd = E.spec[0], k = E.spec[1];
   if (kd === 'btb') {
    if (k < .58) s.bd = 0; else if (s.bd) return go(p, E, s, T, E.moving, on, out);   // this one is finished
    const t = on('btb' + (E.left ? 'l' : 'r'), () => { s.bt = null; return p._bp1224 ? E.left ? -90 : 90 : norm(cage(p) + 180); }); turn(s, s.lk, 1e6); if (k < .58) s.bt = null; else if (s.bt == null) s.bt = T;
    const e = s.bt == null ? -1 : T - s.bt; if (e < .31) return out('btb', e < 0 ? Math.min(5, Math.floor(k * 10)) : 6 + upto(e, [.05, .15, .25]));   // the ball is gone at .58: he holds the finish a moment, then plays on
    s.bd = 1; return go(p, E, s, T, E.moving, on, out);
   }
   if (kd === 'jump') {
    const act = shot || E.shot >= 0 || E.wind >= 0 || !!(p.shot20 && p.shot20.type);
    if (act) { const t = on('jshot', () => cage(p)), es = E.shot >= 0 ? E.shot : shot ? st : -1; turn(s, s.lk, 1500); return out('jshot', es >= 0 ? 2 + upto(es, [.04, .1, .24]) : t < .06 ? 0 : 1); }
    on('jump'); if (s.v > 9 && s.a == null) turn(s, ang(s.vx, s.vy), 1e6); if (s.a == null) turn(s, G8(p, E), 1e6); return out('jump', upto(k, [.1, .22, .42, .62, .86]));
   }
   if (kd === 'dive') {
    const a = String(p.saveFr || '').split('|'), gd = (() => { try { return GX >= MIDX ? 1 : -1; } catch (e) { return 1; } })(), ux = (+a[3] || 0) * gd, uy = +a[4] || 0, d = a[5] === 'd'; on('dive', () => ux || uy ? ang(ux, uy) : E.left ? -90 : 90); turn(s, s.lk, 1e6);
    const z = d ? k < .1 ? 0 : k < .25 ? 6 * (k - .1) / .15 : k < .35 ? 6 : k < .6 ? 6 * Math.cos((k - .35) / .25 * Math.PI / 2) : k < .78 ? 0 : 3 * Math.sin(Math.PI * (k - .78) / .22) : 5 * Math.sin(Math.PI * k); return out('dive', upto(k, d ? T_DIVE : T_DIVE2), { lift: z, up: 1 });
   }
   if (/^q/.test(kd)) {   // the question mark: running away, he turns to the cage while he winds up
    const c = cage(p); if (kd === 'qb') { on('qb', c); turn(s, s.lk, 1500); return out('shoot', 5 + Math.min(6, Math.floor(k * 7))); }
    on('qm'); const u = kd === 'qa' ? 1 : Math.max(0, Math.min(1, (k - .08) / .44)), q = norm(c - s.lk); turn(s, s.lk + q * u, 1500); return out('shoot', kd === 'qa' ? Math.min(3, Math.floor(k * 4)) : k < .6 ? Math.min(3, Math.floor(k / .5 * 4)) : 5 + Math.min(6, Math.floor((k - .6) / .4 * 7)), pk.lift ? { lift: pk.lift } : null);
   }
  }
  // ---- dodges
  if (E.dodge) {
   const D = (() => { try { return p.dodgeA || G.dodge; } catch (e) { return null; } })() || {}, kd = E.dodge.kind, k = E.dodge.k, fc = () => D.face && (D.face[0] || D.face[1]) ? ang(D.face[0], D.face[1]) : s.a == null ? G8(p, E) : s.a, from = D.from ? D.from < 0 : lefty, end = D.endHand ? D.endHand < 0 : lefty;
   if (kd === 'roll') { on('roll', fc); const g = s.lk - (D.spin || 1) * 360 * k; turn(s, g, 1e6); s.ph += s.ds / 13.6 + (s.dt || 0) * .8; return out('run', Math.floor((s.ph % 1) * 16), { m: k < .5 ? from : end }); }
   if (kd === 'bull') { on('bull', fc); turn(s, s.v > 9 ? ang(s.vx, s.vy) : s.lk, 900); return out('bull', step(s, E.box ? 'bull_b' : 'bull_f')); }
   if (kd === 'split') { on('split', fc); turn(s, s.lk, 1200); return out('split', from !== end ? Math.min(9, Math.floor(k * 10)) : k < .5 ? Math.min(4, Math.floor(k * 9)) : Math.max(0, Math.floor((1 - k) * 9)), { m: from }); }
   if (kd === 'swim' || kd === 'toe') { on(kd, fc); turn(s, s.lk, 1200); const c = kd === 'swim' ? 10 : 12; return out(kd, Math.min(c - 1, Math.floor(k * c)), { m: from }); }
  }
  // ---- shot: wind-up while he aims, the ball leaves on picture 5
  if (E.shot >= 0) { on('shot', () => cage(p)); turn(s, s.lk, 1500); if (p.shot20 && p.shot20.f507) return out('shoot', [4, 5, 5, 4, 2, 1, 0][Math.min(6, Math.floor(E.shot / .07))]); return out('shoot', 5 + upto(E.shot, T_SHOT)); }
  if (E.wind >= 0) { const t = on('wind', () => cage(p)); s.lk = cage(p); turn(s, s.lk, 1200); return out('shoot', upto(t, [.05, .1, .17])); }
  if (shot && !E.spec) { on('shotc' + p.shootT0, () => thrown() == null ? cage(p) : thrown()); turn(s, s.lk, 1e6); return out('shoot', 5 + upto(st, T_SHOT)); }   // the computer's shot
  if (/shoot[12]$/.test(n) || n === 'pole_check1' && st < .3) { const t = on('pass' + (p.shootT0 || 0), () => thrown() == null ? s.a == null ? G8(p, E) : s.a : thrown()); turn(s, s.lk, 1e6); return out('pass', upto(p.shootT0 != null ? st : t, T_PASS)); }
  // ---- checks and hits
  if (/check[01]$/.test(n)) { const c = (() => { try { return G.ball && G.ball.state === 'held' ? (screen === 'defense' ? G.dcar : G.carrier) : null; } catch (e) { return null; } })() || G.ball, t = on('slap' + (p.chkT0 || 0), () => c && c !== p && c.x != null ? ang(c.x - p.x, c.y - p.y) : G8(p, E)); turn(s, s.lk, 1500); return out('slap', Math.min(6, Math.floor((p.chkT0 != null ? T - p.chkT0 : t) / .26 * 7))); }
  if (/hit[01]$/.test(n)) { const T1 = Math.max(p.hitT0 == null ? -9 : p.hitT0, p.bullT0 == null ? -9 : p.bullT0); if (s.mv.slice(0, 3) !== 'hit' && T - T1 > .26 && T - T1 < .5) return go(p, E, s, T, E.moving, on, out);   // it began as a bull dodge and is over
   const t = on('hit' + T1, () => s.v > 9 ? ang(s.vx, s.vy) : G8(p, E)), e = T - T1 < .5 && T >= T1 ? T - T1 : t; turn(s, s.lk, 1500); return out('hit', Math.min(6, Math.floor(e / .32 * 7))); }
  // ---- ground ball: he runs at it, bends down when he is there
  const g = /^scoop37_[spg]([lmr])$/.exec(n);
  if (g) {
   const b = G.ball, far = b && b.x != null && b.state !== 'held' ? Math.hypot(b.x - p.x, b.y - p.y) : 0;
   if (g[1] === 'r' && s.mv !== 'scoop') { if (!(T - s.sgT < .05)) s.sg0 = T; s.sgT = T; if (T - s.sg0 < .05) return go(p, E, s, T, true, on, out); }   // only when he really goes for it, not for one picture
   if (g[1] === 'r' && far > 13) return go(p, E, s, T, true, on, out);
   const t = on('scoop', () => far > 2 ? ang(b.x - p.x, b.y - p.y) : s.a == null ? G8(p, E) : s.a); if (g[1] !== 'r' && s.sc !== s.t0) { s.sc = s.t0; s.sm = T; } turn(s, s.lk, 900);
   return out('scoop', g[1] === 'r' ? Math.min(3, Math.floor(t / .035)) : Math.min(8, 4 + Math.floor((T - (s.sm == null ? T : s.sm)) / .045)));
  }
  if (/^fo39_/.test(n)) { const f = /hover/.test(n); on(f ? 'foh' : 'fo', 0); turn(s, E.left ? -90 : 90, 1e6); return { s: 'fo', i: f ? 0 : 1 + (Math.floor(T * 2.2 + (E.left ? 1 : 0)) & 1), d: s.d, m: false, dx: (E.left ? -1 : 1) * Math.max(-4, Math.min(4, ((G.ball ? Math.abs(G.ball.x - p.x) : 9) - (f ? 9.6 : 8.86)) / .6)), dy: -3.2 }; }   // both stick heads lie at the ball
  if (why || pk.rot || pk.ns) { s.mv = ''; return null; }
  if (!/^(?:bx_)?(?:run|idle)_/.test(pk.n)) { s.mv = ''; return null; }
  return go(p, E, s, T, /run_/.test(pk.n), on, out);
 }
 function step(s, nm) { const c = M.sets[nm]; if (!c) return 0; s.ph += s.ds / c.cyc; return Math.floor((s.ph % 1 + 1) % 1 * c.n) % c.n; }
 // his real way says if he runs: the computer's men shuffle a hair four times a second, or shiver on their spot, while they stand
 const moves = (s, T, was) => was ? s.pv > 3.5 && !(s.nT >= 0 && T - s.nT > .12) : s.pv > 7 && s.nv > 7 || s.v > 14;
 function go(p, E, s, T, run, on, out) {   // running or standing
  const f = E.box ? '_b' : '_f';
  run = moves(s, T, s.mv === 'run') && !(s.mv === 'idle' && T - s.t0 < .1 && s.v < 45);   // once he stands he stands for a moment
  if (run) { const fs = s.v > (s.fast ? 29 : 34); if (fs !== !!s.fast && !(T - s.fT < .25)) { s.fast = fs; s.fT = T; } on('run', 0); if (s.v > 9) turn(s, ang(s.vx, s.vy), 900); else if (s.a == null) turn(s, G8(p, E), 1e6); const nm = s.fast ? 'sprint' : 'run'; return out(nm, step(s, nm + f)); }
  on('idle', 0); turn(s, G8(p, E), 540); return out('idle', Math.floor(T * 6 + (p.idx || 0) * 1.7 + (p.team === 'D' ? 3 : 0)) % 8);
 }
 const LIVE = /^(live|defense|cpu|faceoff|banner|penalty|timeout)$/, live = () => {
  try { if (!game || game.over) return false; if (LIVE.test(screen)) return true; if (screen !== 'netview' || game.scene) return false; const V = Wn.RLNET && RLNET.view; return !!V && LIVE.test(String(V.scr || 'live')); } catch (e) { return false; }   // netview = the other phone's side of an online game
 };   // on the field during a game
 const ALL = ['run', 'idle', 'fo', 'sprint', 'shoot', 'pass', 'slap', 'fall', 'scoop', 'hit', 'jump', 'jshot', 'btb', 'split', 'swim', 'toe', 'bull', 'dive'], GKS = ['gstance', 'gsavehr', 'gsavehl', 'gsavelr', 'gsavell', 'grun', 'gpass'], GKB = ['kstance', 'kshuf', 'ksaveh', 'ksaver', 'ksavel', 'ksaved', 'kpass', 'krun'];
 function ask(box, few) { const l = (few ? ALL.slice(0, 6).concat(box ? [] : GKS.slice(0, 1)) : ALL.slice(0, 5).concat(box ? GKB : GKS, ALL.slice(5))).map(q => q + (box ? '_b' : '_f')); let n = 0; for (const q of l) { const a = SETS[q]; if (a && !a.ok) n++; if (!a) { set(q); if (++n > 2) return; } } }   // the moves of this game, a few files at a time
 // work ahead, a little every picture: the run unpacked, everybody's colours on all four figures, so nobody waits when he turns the first time
 const WQ = new Map, WI = [[1, false], [0, false], [2, false], [3, false], [1, true]]; let wG = null, wBox = false;
 function want(L, b, m) { const k = b + (m ? 'm' : '') + L.key; if (!WQ.has(k)) { if (WQ.size > 60) WQ.clear(); WQ.set(k, { L: L, b: b, m: m, i: 0 }); } }
 function warm(ms) {
  const t0 = performance.now(), sf = wBox ? '_b' : '_f';
  for (const n of ['idle', 'run', 'sprint']) { const S = SETS[n + sf]; if (S && S.ok && !S.wm) { for (let d = 0; d < 8; d++) if (!S.fr[d * S.D.n]) { row(S, d); if (performance.now() - t0 > ms) return; } S.wm = 1; } }
  for (const w of WQ.values()) while (w.i < WI.length) { const [i, hm] = WI[w.i], q = lookFor(w.L, i, w.m, hm, w.b); if (!(w.i === 4 && q === lookFor(w.L, 1, w.m, false, w.b)) && !(w.b === 'k' && i === 3) && !cells(q, w.b, i, false)) { if (!cells(q, w.b, i, true)) break; w.i++; if (performance.now() - t0 > ms) return; } else w.i++; }
 }
 let fid = 0, fF = -1, fT = 0, lF = 0, seen = 0; try {
  const tk = () => {
   fid++; requestAnimationFrame(tk); if (off()) return;
   try {
    const on = live(), G = typeof game !== 'undefined' ? game : null; if (!on) lF = fid; if (G !== wG) { wG = G; WQ.clear(); }
    if (fid % 20 === 0 && typeof screen === 'string') { if (!seen && screen === 'menu') seen = fid; if (seen && fid - seen > 150 || G) { if (!M) load(); else ask(G ? wBox = !!G.box601 : false, !G); } }
    if (on && M) warm(screen === 'live' || screen === 'defense' || screen === 'cpu' ? 1 : 5);
   } catch (e) { fail('tick', e); }
  }; requestAnimationFrame(tk);
 } catch (e) {}
 // p = the man, E = his state, pk = today's frame, L = his look, name = the classic frame -> the new frame, or null = keep today's
 function swap(p, E, pk, L, name) {
  if (off() || !pk || !L || !live()) return null;
  if (!M) { load(); return null; }
  hook(); if (fid % 20 === 0) ask(E.box); const q = plan(p, E, pk, name); if (!q || Wn.__rl_no757x && Wn.__rl_no757x[q.s]) return null;
  const nm = q.s + (E.box ? '_b' : '_f'), S = set(nm); if (!S) return null;
  const d = q.m ? (8 - q.d) % 8 : q.d, k = d * S.D.n + Math.max(0, Math.min(S.D.n - 1, q.i)), n = 'pu_' + nm + '_' + k + (q.m ? 'm' : '');
  if (!RC.has(n + '|' + L.key)) {   // first time: his colours on the figures this frame needs, a few ms a picture at most, today's frame meanwhile
   const P = parse(n), F = get(S, k); if (fF !== fid) { fF = fid; fT = 0; }
   want(L, P.b, P.m); if (!table(L, P, F, false)) {
    const mx = fid - lF < 4 ? 70 : fid - lF < 60 ? 12 : 4; if (fT > mx) { ST.wait++; return null; }   // the first pictures of a game may take a bit longer: everybody starts as the new player
    const t0 = performance.now(); for (let z = 0; z < 4; z++) if (F.m[11] >> z & 1) { const Lq = lookFor(L, z, P.m, F.m[7][9], P.b); if (!cells(Lq, P.b, z, false)) { cells(Lq, P.b, z, true); if (performance.now() - t0 + fT > mx) break; } } fT += performance.now() - t0;
    if (!table(L, P, F, false)) { ST.wait++; return null; }
   }
  }
  const w = WP.get(p), e = 1 - Math.exp(-(w.dt || 0) / .05); w.ox = (w.ox || 0) + ((q.dx || 0) - (w.ox || 0)) * e; w.oy = (w.oy || 0) + ((q.dy || 0) - (w.oy || 0)) * e;   // a step toward the ball at the face-off, without a jump
  ST.swap++; return { n: n, m: q.m, pu: 1, long: pk.long, gk: /^[gk]/.test(q.s), body: /^k/.test(q.s) ? 1 : 0, lift: q.lift || 0, up: q.up || 0, dx: Math.abs(w.ox) < .1 ? 0 : w.ox, dy: Math.abs(w.oy) < .1 ? 0 : w.oy };
 }
 Wn.PUP757 = { swap: swap, ST: ST, load: load, hook: hook, set: set, get: get, rec: rec, meta: () => M, plan: plan, parse: parse, on: () => !off() && !!M, sizes: () => ({ cells: CL.size, rec: RC.size, small: SC.size, px: scpx, rows: RL.size, rowb: rlb }) };
})();
