/* v631art.js - BAGGA LAX 1.6 B30 (Friday): CHRISTMAS PACKS - THE ART (sprites, sticks, kits, badges, icons).
 * New content, not a bug fix. Part 1 of 3 (v631art.js art, v631xmas.js items + teams + cards + celly + pickers,
 *  v631shop.js packs + shop banners). Charlie approved the mockups (sheet1_packs / sheet2_box / sheet3_shop).
 * What this file draws (all as frame variants '<frame>~x631<keys>', the same idea as v610xmas / v612winter, so every place
 *  that picks a frame gets them: frame12 (game), draw12ns (dodges), V17.drawP (gear bakes, box card art), RL12.draw while a
 *  player is drawn, lobbyFrame / vsFrame (lobby hero, GET READY, versus), VAR601.variant (bench, previews - gear only)):
 *  - SANTA FE ELVES players (PLAYERS[id].elf631): pointy ELF EARS (W612.ears, skin colour) on every team / uniform, like a
 *    ghost player stays green, and 2 pixel rows SHORTER on box frames (one torso row + one leg row; feet stay on the
 *    ground, the stick hand moves down with the body). B30g: field frames too (elves moved to field with the transfer
 *    portal stay short; kill __rl_no631fshort). The ELF EARS item on an elf adds nothing (no 2nd pair; kill __rl_no631e2).
 *  - NICHOLAS CLAUSE (BXSHP-0, box goalie card): Santa hat (WINTER601.variant), red suit, white fur, fat belly, black belt
 *    + gold buckle, black boots, white beard - on any team (like the ears).
 *  - BEARD GUARD (collar_x631beard): a white beard on whoever wears it, any kit, box and field.
 *  - Elves uniforms (kit.g27 el631H / el631A): the game's own ELF HAT + ELF SHOES look (XMAS610.variant) + black belt
 *    with a gold buckle. Gingerbread uniforms (gb631H / gb631A): icing on the helmet + cuffs, gumdrop buttons.
 *  - COOKIES & MILK (goalie stick) + GINGERBREAD STICK: the current stick model (cstick items) with their own head art
 *    painted over the head pixels (M/m/n) like the Turkey Leg: gear bakes, lobby hero, field hand stick.
 *  - B30h fix (Charlie: COOKIES & MILK on the box goalie lobby hero drew a 2nd head beside the goalie stick): the cookie
 *    was painted at the lobby hero size, but the box goalie hero is drawn smaller (v601boxspr fit); it now uses his size
 *    (kill __rl_no631gkk).
 *  - B30h fix (Charlie: collar + BEARD GUARD drew the collar as a band across the box goalie's shoulders): the box
 *    collar is found from the chin-guard row, which the beard painted over. Collar wearers get a '~kc' beard frame that
 *    keeps those letters (the collar sits at the neck, under the beard) and the beard pixels there are painted after the
 *    bake (drawP, dodges, lobby hero). Same beard look (kill __rl_no631kc).
 *  - B30h fix (Charlie: elf MINT in OLD SCHOOL KICKS had mixed feet): the Elves kit forced the ELF SHOES variant on top of
 *    the worn shoe item's own variant. A worn shoe item now wins; the kit's elf shoes show only with no shoe item
 *    (kill __rl_no631shoe).
 *  - B30 fix: v610 ELF SHOES on BOX frames - the toe curl was written as 'K' (field cleat letter) but box shoes are 'k',
 *    so the curl showed white/odd instead of the shoe colour. Box frames now get 'k' (kill __rl_no631elfk).
 * Kill switch: window.__rl_no631 (all three files, at load) / __rl_no631art (this file, live).
 * No ids, storage keys or net messages change (looks follow each player's id, kit and synced gear).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X631A || Wn.__rl_no631 || Wn.__rl_v124gb || typeof RL12 === 'undefined' || !RL12.FR || !Wn.V17 || !V17.BY) return;
 const off = () => !!(Wn.__rl_no631 || Wn.__rl_no631art || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [], made: 0, kfix: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const BY = id => id && V17.BY[id];
 const ID = { CLAUSE: 'BXSHP-0', COOKIE: 'stick_x631cookie', GINGER: 'stick_x631ginger', BEARD: 'collar_x631beard' };

 /* ---------- extra palette letters (private-use chars, own range) ---------- */
 const DYN = {}, DC = {};
 let nx = 0xE7C0;
 const C = col => { if (DC[col]) return DC[col]; const c = String.fromCharCode(nx++); DC[col] = c; DYN[c] = col; return c; };
 // B30g (Charlie): Clause's suit (the red parts) takes the TEAM's jersey colour he plays for; the fur, belt, boots, beard and
 // hat stay Santa. Kill: window.__rl_no631suit (always red).
 const SUITC = new Map();
 function suitCol(kit) {
  if (Wn.__rl_no631suit || !kit || !kit.jersey) return null;
  const k = kit.jersey + '|' + (kit.trim || ''); if (SUITC.has(k)) return SUITC.get(k);
  const hx = c => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  let a = hx(kit.jersey); const lum = v => .3 * v[0] + .59 * v[1] + .11 * v[2];
  const H6 = v => '#' + v.map(q => Math.max(0, Math.min(255, Math.round(q))).toString(16).padStart(2, '0')).join('');
  // B30 v634 (Charlie: WHITE uniform, the bench is white but Clause stayed in the trim colour): a white / light jersey keeps
  // its own white suit; the shading is the kit's trim colour mixed in, so the white fur + beard still read. Kill:
  // window.__rl_no634suit (the old rule: a white jersey = the trim colour).
  if (a && lum(a) > 205 && !Wn.__rl_no634suit) { const b = hx(kit.trim); const sh = b && lum(b) < 205 ? a.map((v, i) => v * .45 + b[i] * .55) : a.map(v => v * .72); const o2 = [H6(a), H6(sh), H6(sh)]; SUITC.set(k, o2); return o2; }
  if (a && lum(a) > 205) { const b = hx(kit.trim); if (b && lum(b) < 205) a = b; }   // a white jersey: the trim colour (white fur stays readable)
  const o = a ? [H6(a), H6(a.map(v => v * .68))] : null;
  SUITC.set(k, o); return o;
 }
 try { const P0 = RL12.palette; RL12.palette = function (kit) { const p = P0.apply(this, arguments); try { Object.assign(p, DYN); const sc = suitCol(kit); if (sc) { p[SRED] = sc[0]; p[SRED2] = sc[1]; p[SEDGE] = sc[2] || sc[0]; } } catch (e) {} return p; }; } catch (e) { fail('pal', e); }
 const HRED = C('#d61f2d'), HRED2 = C('#9a1421');   // hat red (fixed); SRED below = the suit, team coloured
 const WH = C('#f6f7f9'), WH2 = C('#d6dde6'), SRED = C('#d61f2c'), SRED2 = C('#9a1420'), BLK = C('#161616'), GOLD = C('#ffc933'), FUR = C('#f2f4f6');
 // v634: suit pixels touching the fur / beard - the suit colour on every kit, the trim shade on a white suit (the fur + beard keep an edge)
 const SEDGE = C('#d61f2b');
 function suitEdge(F) { if (Wn.__rl_no634suit) return false; const R = F.R, W2 = new Set([WH, WH2, FUR]), L = []; for (let y = 0; y < R.length; y++) for (let x = 0; x < R[0].length; x++) if (R[y][x] === SRED && (W2.has(at(R, x - 1, y)) || W2.has(at(R, x + 1, y)) || W2.has(at(R, x, y - 1)) || W2.has(at(R, x, y + 1)))) L.push([x, y]); for (const [x, y] of L) R[y][x] = SEDGE; return L.length > 0; }

 const base = n => String(n).split('~')[0];
 const FRONTN = /^bench|^lobby|^d8[SN]_|^bx_lobby|^bx_d8[SN]_|^bx_bench|^bxgoalie_(stand|kneel)_front|^bxgoalie_kneel_back|^bxgoalie_.*(front|back)|^g_idle$|^lobby_goalie/;
 const BACKN = /^d8N|^bx_d8N|_back/;   // B30g: field diagonal back views (d8NE/d8NW) too
 const at = (R, x, y) => y >= 0 && y < R.length && x >= 0 && x < R[0].length ? R[y][x] : null;
 const put = (R, x, y, c) => { if (y >= 0 && y < R.length && x >= 0 && x < R[0].length) R[y][x] = c; };
 const isSkin = c => c === 'S' || c === 's' || c === 'Z';
 const isFace = c => isSkin(c) || c === 'c';
 const isJ = c => c === 'J' || c === 'j';
 const isH = c => c === 'H' || c === 'h' || c === 'w';
 function pad(F, top, side) { const w = F.R[0].length + side * 2; const R = []; for (let i = 0; i < top; i++) R.push(Array(w).fill('.')); for (const r of F.R) R.push(Array(side).fill('.').concat(r, Array(side).fill('.'))); F.R = R; F.ax += side; F.ay += top; }
 // the chin guard row (first row with 3+ 'C' under the face) and the face cells above it
 function chin(R) {
  for (let y = 0; y < R.length; y++) { const xs = []; R[y].forEach((c, x) => { if (c === 'C') xs.push(x); }); if (xs.length >= 3) { let face = 0; for (let yy = Math.max(0, y - 4); yy < y; yy++) for (const c of R[yy]) if (isSkin(c)) face++; if (face >= 2) return { y, a: Math.min(...xs), b: Math.max(...xs) }; } }
  return null;
 }
 function beltRow(R, y0) { for (let y = Math.max(0, y0); y < R.length; y++) { let j = 0, J = 0; for (const c of R[y]) { if (c === 'j') j++; else if (c === 'J') J++; } if (j >= 5 && J <= 2) return y; } return -1; }

 /* ---------- BEARD (beard guard + Clause) ---------- */
 // B30 (Charlie): the beard sat one row too high (over the eyes) - it is drawn exactly as before, then moved ONE sprite
 // pixel down as a whole (Clause + Beard Guard share it). Kill: window.__rl_no631bdn = the old position.
 function beard(F, name) {
  if (Wn.__rl_no631bdn) return beard0(F, name);
  const R0 = F.R.map(r => r.slice()), ax0 = F.ax, ay0 = F.ay;
  const T = { ax: F.ax, ay: F.ay, R: F.R.map(r => r.slice()) };
  if (!beard0(T, name)) return false;
  const dx = T.ax - ax0;                                    // beard0 pads 1 column each side
  pad(F, 0, 1);
  const R = F.R, cells = [];
  for (let y = 0; y < T.R.length; y++) for (let x = 0; x < T.R[0].length; x++) { const ox = x - dx, was = R0[y] && ox >= 0 ? R0[y][ox] : '.'; const c = T.R[y][x]; if (c !== (was == null ? '.' : was)) cells.push([x, y, c]); }
  const kch = keepC ? chin(R) : null;
  for (const [x, y, c] of cells) { const tgt = at(R, x, y + 1); if (tgt == null || (tgt === '.' && c === 'o') || (kch && (y + 1 === kch.y || y + 1 === kch.y + 1))) continue; put(R, x, y + 1, c); }
  return true;
 }
 const KC = new Map();
 let keepC = false;   // B30h: build a beard variant that keeps the chin-guard row letters (collar lookup); the beard pixels there are painted after the bake (KC)
 function beard0(F, name) {
  pad(F, 0, 1);
  const R = F.R, ch = chin(R); if (!ch) return false;
  const b = base(name); if (BACKN.test(b)) return false;
  const front = FRONTN.test(b);
  // lower face: the two face rows over the chin guard turn white (cage pixels too = the beard fills the mask)
  for (let y = ch.y - 2; y < ch.y; y++) for (let x = ch.a - 2; x <= ch.b + 2; x++) { const c = at(R, x, y); if (isFace(c)) put(R, x, y, (x + y) % 3 ? WH : WH2); }
  for (let x = ch.a; x <= ch.b; x++) if (at(R, x, ch.y) === 'C') put(R, x, ch.y, x % 2 ? WH : WH2);
  // the beard hangs over the chest
  const cx = (ch.a + ch.b) / 2, w = ch.b - ch.a + 1;
  const rows = front ? [[w, WH], [w - 1, WH], [w - 2, WH], [Math.max(1, w - 4), WH2]] : [[Math.max(3, Math.ceil(w / 2) + 1), WH], [Math.max(2, Math.ceil(w / 2)), WH], [Math.max(1, Math.ceil(w / 2) - 1), WH2]];
  rows.forEach(([n, col], i) => {
   if (n <= 0) return;
   const y = ch.y + 1 + i;
   const x0 = front ? Math.round(cx - n / 2 + .01) : ch.b - n + 1;
   for (let x = x0; x < x0 + n; x++) { const c = at(R, x, y); if (c != null && c !== '.' && c !== 'X' && c !== 'M' && c !== 'm' && c !== 'n') put(R, x, y, (x + y) % 4 === 0 ? WH2 : col); }
   // a dark edge under the last row so it reads on white jerseys
   if (i === rows.length - 1) for (let x = x0; x < x0 + n; x++) { const c = at(R, x, y + 1); if (c != null && c !== '.' && c !== 'X') put(R, x, y + 1, 'o'); }
  });
  return true;
 }
 /* ---------- v634: Santa hat test, helmet items, the hat alone (under a fit) ---------- */
 const hasHat = n => /~h[rb]?(?=~|_|$)/.test(String(n));   // v601's '~h' (+ rib letter); not v622's '~h622' or '~hf631'
 const helmItem = gr => { try { const it = gr && gr.helmet && BY(gr.helmet); return !!(it && it.slot === 'helmet' && !it.hat601); } catch (e) { return false; } };
 function hatRed(F, name) {   // a fit on Clause: only the Santa hat (above the chin guard) turns Santa red, the rest is the fit
  if (!hasHat(name)) return false;
  const R = F.R, ch = chin(R), top = ch ? ch.y + 1 : 0; let n = 0;
  for (let y = 0; y < top; y++) for (let x = 0; x < R[0].length; x++) { const c = R[y][x]; if (c === 'H') { R[y][x] = HRED; n++; } else if (c === 'h') { R[y][x] = HRED2; n++; } }
  return n > 0;
 }
 /* ---------- NICHOLAS CLAUSE body ---------- */
 function clause(F, name, art) {   // art (v634): the kit paints the jersey letters itself (ranked unis): keep J / j
  const R = F.R, h = R.length, ch = chin(R);
  const top = ch ? ch.y + 1 : 0;
  const bl = beltRow(R, top);
  // suit: jersey red, helmet red under the hat, trim + gloves white fur
  for (let y = 0; y < h; y++) for (let x = 0; x < R[0].length; x++) {
   const c = R[y][x];
   if (c === 'J' && !art) R[y][x] = SRED; else if (c === 'j' && !art) R[y][x] = SRED2;
   else if ((c === 'H' || c === 'h') && (Wn.__rl_no634helm || hasHat(name))) R[y][x] = y < top ? (c === 'H' ? HRED : HRED2) : c;   // B30g: the hat part stays Santa red (own letters); v634: no Santa hat = the team helmet (a helmet item sits on it)
   else if ((c === 'T' || c === 't' || c === 'G' || c === 'g') && y >= top) R[y][x] = FUR;
  }
  // fat belly (front views): the outline gaps between the arms / pads and the body fill in
  if (FRONTN.test(base(name)) && ch) {
   const yEnd = bl > 0 ? bl : Math.min(h - 6, top + 8);
   for (let y = top + 1; y < yEnd; y++) for (let x = 1; x < R[0].length - 1; x++) if (R[y][x] === 'o' && (R[y][x - 1] === SRED || R[y][x - 1] === SRED2) && (R[y][x + 1] === SRED || R[y][x + 1] === SRED2 || R[y][x + 1] === 'o')) R[y][x] = SRED;
   // white fur down the front of the coat
   const cx = Math.round((ch.a + ch.b) / 2);
   for (let y = top + 3; y < yEnd; y++) if (R[y][cx] === SRED || R[y][cx] === SRED2) R[y][cx] = FUR;
  }
  // black belt + gold buckle
  if (bl > 0) {
   const xs = []; R[bl].forEach((c, x) => { if (c === SRED || c === SRED2 || (art && isJ(c))) { R[bl][x] = BLK; xs.push(x); } });
   if (xs.length >= 3) { const m = Math.round((Math.min(...xs) + Math.max(...xs)) / 2); for (const dx of [-1, 0, 1]) if (R[bl][m + dx] === BLK) R[bl][m + dx] = GOLD; }
  }
  // black boots: shoes + socks + the leg rows right above them, white fur on top
  let ky = -1; for (let y = h - 1; y >= 0; y--) if (R[y].some(c => c === 'k' || c === 'K')) { ky = y; break; }
  if (ky > 0) {
   let y0 = ky; while (y0 > 0 && ky - y0 < 4 && R[y0 - 1].some(c => c === 'k' || c === 'K' || c === 'W' || c === 'v')) y0--;
   y0 = Math.max(top + 2, y0 - 1);
   for (let y = y0; y < h; y++) for (let x = 0; x < R[0].length; x++) { const c = R[y][x]; if (c === 'k' || c === 'K' || c === 'W' || c === 'v' || c === SRED || c === SRED2 || c === 'S' || c === 's' || (art && isJ(c))) R[y][x] = y === y0 ? FUR : BLK; }
  }
  return true;
 }
 /* ---------- ELF EARS (by the face, under the helmet shell - not on a hat on top) ---------- */
 function ears(F, name) {
  pad(F, 3, 3);
  const R = F.R, ch = chin(R);
  let ft, hr;
  if (ch) {
   ft = ch.y - 1; while (ft - 1 >= 0 && R[ft - 1].some(isSkin)) ft--;
   if (!R[ft].some(isSkin)) return false;
   hr = ft - 2 >= 0 ? ft - 2 : ft - 1;   // the helmet shell row above the cage
  } else {   // back views (no face): beside the lower part of the helmet
   if (!BACKN.test(base(name))) return false;
   let y0 = -1; for (let y = 0; y < R.length; y++) if (R[y].filter(isH).length >= 4) { y0 = y; break; }
   if (y0 < 0) return false;
   let y1 = y0; while (y1 + 1 < R.length && R[y1 + 1].filter(isH).length >= 4) y1++;
   hr = y1; ft = Math.min(R.length - 1, y1 + 1);
  }
  const xs = []; R[hr].forEach((c, x) => { if (isH(c)) xs.push(x); }); if (xs.length < 2) return false;
  let a = Math.min(...xs), b = Math.max(...xs); while (a > 0 && R[hr][a - 1] === 'o') a--; while (b < R[hr].length - 1 && R[hr][b + 1] === 'o') b++;
  const ym = ft, front = FRONTN.test(base(name)) || BACKN.test(base(name)), cells = [];
  const ear = (ex, d) => cells.push([ex + d, ym, 's'], [ex + d, ym - 1, 'S'], [ex + 2 * d, ym - 1, 'S'], [ex + 2 * d, ym - 2, 'S'], [ex + 3 * d, ym - 3, 'S']);
  if (front) { ear(a, -1); ear(b, 1); } else ear(a, -1);   // side views face right: one ear on the back of the head
  const free = c => c === '.' || c === 'o';
  const mine = new Set();
  for (const [x, y, c] of cells) if (free(at(R, x, y))) { put(R, x, y, c); mine.add(x + ',' + y); }
  for (const k of mine) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [-1, -1], [1, -1]]) if (!mine.has((x + dx) + ',' + (y + dy)) && at(R, x + dx, y + dy) === '.') put(R, x + dx, y + dy, 'o'); }
  return mine.size > 0;
 }
 /* ---------- SHORT elves: 2 rows out (box frames) ---------- */
 const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
 function short(F, name, f2) {
  const b = base(name); if (!/^bx/.test(b) && Wn.__rl_no631fshort) return null;   // B30g: field frames too (elves sent to field with the portal)
  const R = F.R, h = R.length, ch = chin(R) || { y: Math.max(2, Math.floor(h * .3)) };
  let bl = beltRow(R, ch.y + 1); if (bl < 0) bl = Math.floor((ch.y + h) / 2);
  let ky = h - 1; for (let y = h - 1; y > bl; y--) if (R[y].some(c => c === 'k' || c === 'K' || c === 'W')) ky = y; else if (ky < h - 1) break;
  const hand = r => r.some(c => c === 'G' || c === 'g' || c === 'M' || c === 'm' || c === 'n');
  const best = (y0, y1, lim, skip) => { let bi = -1, bd = 99; for (let y = y0; y < y1; y++) { if (y + 1 === skip || hand(R[y + 1])) continue; const d = diff(R[y], R[y + 1]); if (d < bd) { bd = d; bi = y; } } return bd <= lim ? bi + 1 : -1; };
  const legs = best(bl + 1, ky - 1, 4, -1);
  let torso = best(ch.y + 2, bl - 1, 6, -1);
  if (torso < 0) torso = best(bl + 1, ky - 1, 4, legs);   // no quiet torso row: a 2nd leg row
  const cut = [torso, legs].filter(y => y > 0).filter((y, i, A) => A.indexOf(y) === i).sort((a, c) => c - a);
  if (!cut.length) return null;
  const hy = f2 ? F.ay + f2[1] : null;
  let dh = 0;
  for (const y of cut) { if (hy != null && y > hy) dh++; R.splice(y, 1); R.unshift(Array(R[0].length).fill('.')); }
  return f2 ? [f2[0], f2[1] + dh] : f2;
 }
 /* ---------- the variant ---------- */
 const ELFGEAR = { helmet: 'helm_w610elf', cleats: 'cleats_w610elf' };
 const elfKit = k => !!k && (k.g27 === 'el631H' || k.g27 === 'el631A');
 const KFIX = new Set();
 function boxK(n) {   // v610 elf shoes on box frames: the curl in the box shoe letter
  if (Wn.__rl_no631elfk || KFIX.has(n) || !/^bx/.test(base(n)) || n.indexOf('~x610') < 0) return;
  KFIX.add(n);
  try {
   const f = RL12.FR[n], o = RL12.FR[n.slice(0, n.indexOf('~x610'))];
   if (!f || f === o) return;
   const h = f[3].length;
   if (!f[3].some((r, y) => y >= h - 8 && r.indexOf('k') >= 0)) return;
   RL12.FR[n] = [f[0], f[1], f[2], f[3].map((r, y) => y >= h - 8 ? r.replace(/K/g, 'k') : r)];
   LOG.kfix++;
  } catch (e) { fail('boxK', e); }
 }
 let biC = { t: 0, v: false };
 const beardItem = () => { const t = Date.now(); if (t - biC.t > 2000) biC = { t, v: !!BY(ID.BEARD) }; return biC.v; };   // cached: the item lookup is not free (v631gfix3)
 function keysOf(pl, gr, kit) {
  let k = '';
  if (pl && pl.id === ID.CLAUSE) k += 'c';
  if ((pl && pl.id === ID.CLAUSE) || (gr && (gr.beard631 || gr.collar === ID.BEARD || gr.throat === ID.BEARD) && beardItem())) k += 'b';   // B30g: beard631 = the in-game marker (v631gfix3)
  if (pl && pl.elf631) k += 'es';
  if (elfKit(kit) && !(pl && pl.id === ID.CLAUSE)) k += 'h';
  return k;
 }
 function variant(n, pl, gr, kit) {
  try {
   if (off() || !n || typeof n !== 'string') return n;
   if (n.indexOf('~x610') >= 0) boxK(n);
   if (n.indexOf('~x631') >= 0 || !RL12.FR[n]) return n;
   if (pl && pl.elf631 && n.indexOf('~x612e') >= 0 && !Wn.__rl_no631e2) { const nb = n.replace('~x612e', ''); if (RL12.FR[nb]) n = nb; }   // B30g: the ELF EARS item on an elf = no 2nd pair
   const keys = keysOf(pl, gr, kit); if (!keys) return n;
   const P = x => Wn.X631G && X631G.protect ? X631G.protect(x) : x;   // v631gfix: head gear never eats the stick cells
   let n1 = P(n);
   if (keys.indexOf('h') >= 0 && n1.indexOf('~x610') < 0 && Wn.XMAS610 && XMAS610.variant) { const g2 = Object.assign({}, gr || {}, ELFGEAR); if (gr && BY(gr.helmet) && BY(gr.helmet).hat601) delete g2.helmet; if (!Wn.__rl_no631shoe && gr && gr.cleats && BY(gr.cleats)) g2.cleats = gr.cleats; /* B30h: a worn shoe item replaces the kit elf shoes */ n1 = P(XMAS610.variant(n1, g2) || n1); boxK(n1); }
   // v634 (Charlie: the WHALE / CROWN + helmet items would not go on Clause): a worn helmet item replaces his Santa hat
   // (the beard stays), and a team fit (WHALE / CROWN / UGLY SWEATER, kit.fit45) dresses him like any goalie: his body
   // keeps the game's jersey letters so the fit paints them; the CROWN sits on his helmet (no Santa hat).
   // Kills: __rl_no634helm (Santa hat always on top), __rl_no634fit (Santa suit under a fit, as before).
   const fit = !Wn.__rl_no634fit && kit && kit.fit45 ? String(kit.fit45) : '';
   const hatOk = Wn.__rl_no634helm || (!helmItem(gr) && fit !== 'crown');
   if (keys.indexOf('c') >= 0 && hatOk && !(Wn.__rl_no634helm ? /~h/.test(n1) : hasHat(n1)) && Wn.WINTER601 && WINTER601.variant) n1 = P(WINTER601.variant(n1, true, '') || n1);
   let mk = keys.replace('h', '');
   if (fit && mk.indexOf('c') >= 0) mk = mk.replace('c', hasHat(n1) ? 'q' : '');
   // v634 (Charlie: portaled to FIELD in the Locker League ranked unis / #1 diamond / DAVY JONES / JADE KING): those kits
   // paint their own art on the jersey letters (camo, chest badge, Davy trim), so Clause keeps the jersey letters there and
   // wears his Santa bits on top: hat, beard, fur cuffs, black belt + gold buckle, black boots. Kill: __rl_no634rk.
   else if (!Wn.__rl_no634rk && kit && kit.rk15 && mk.indexOf('c') >= 0) mk = mk.replace('c', 'u');
   if (!mk) return n1;
   const v = n1 + '~x631' + mk;
   const kcOn = !Wn.__rl_no631kc && mk.indexOf('b') >= 0 && /^bx/.test(base(n1)) && !!(gr && gr.collar && BY(gr.collar));
   const v2 = v + '~kc';
   if (kcOn && RL12.FR[v2] && RL12.FR[v]) return v2;
   if (RL12.FR[v] && !kcOn) return v;
   const f = RL12.FR[n1]; if (!f) return n;
   const build = keep => {
    const F = { ax: f[0], ay: f[1], R: f[3].map(r => r.split('')) };
    let f2 = f[2], any = false;
    const step = (w, fn) => { try { if (fn()) any = true; } catch (e) { fail('mod ' + w, e); } };
    keepC = keep;
    try {
     if (mk.indexOf('c') >= 0) step('c', () => clause(F, n1));
     if (mk.indexOf('q') >= 0) step('q', () => hatRed(F, n1));
     if (mk.indexOf('u') >= 0) step('u', () => clause(F, n1, true));
     if (mk.indexOf('b') >= 0) step('b', () => beard(F, n1));
     if (mk.indexOf('c') >= 0) step('se', () => suitEdge(F));
     if (mk.indexOf('e') >= 0) step('e', () => ears(F, n1));
     if (mk.indexOf('s') >= 0) step('s', () => { const r = short(F, n1, f2); if (r === null) return false; f2 = r; return true; });
    } finally { keepC = false; }
    return any ? [F.ax, F.ay, f2 && Array.isArray(f2) ? f2.slice() : f2, F.R.map(r => r.join(''))] : f;
   };
   if (!RL12.FR[v]) { RL12.FR[v] = build(false); LOG.made++; }
   if (!kcOn) return v;
   // B30h (Charlie: collar + BEARD GUARD = a blue band across the shoulders): the box collar is placed from the chin-guard
   // row; the beard had painted over it, so the bake fell back to the shoulder row. The '~kc' frame keeps the chin-guard
   // letters (the collar finds the neck), and the beard pixels there are painted on top after the bake (KC.paint).
   const a = RL12.FR[v], b = build(true);
   const cells = [];
   if (b[3].length === a[3].length) for (let y = 0; y < a[3].length; y++) { const A = a[3][y], B = b[3][y]; if (A.length !== B.length) { cells.length = 0; break; } for (let x = 0; x < A.length; x++) if (A[x] !== B[x]) cells.push([x, y, A[x]]); }
   if (!cells.length) return v;
   RL12.FR[v2] = b; KC.set(v2, cells); LOG.made++;
   return v2;
  } catch (e) { fail('variant', e); return n; }
 }

 /* ---------- hooks: every place a frame is picked ---------- */
 const GC = new WeakMap();
 function gearP(pl, kit) { try { if (!pl || !V17.gearOfP) return null; const t = performance.now(), c = GC.get(pl); if (c && t - c.t < 400) return c.g; const g = V17.gearOfP(pl, kit); GC.set(pl, { t, g }); return g; } catch (e) { return null; } }
 const need = (pl, kit) => !!(pl && (pl.elf631 || pl.id === ID.CLAUSE)) || elfKit(kit) || beardOn();
 let bc = { t: 0, v: false };
 function beardOn() {   // anyone (mine or the other phone's) wearing a beard guard right now
  const t = Date.now(); if (t - bc.t < 1200) return bc.v;
  let v = false;
  try { const s = V17.ST(); if (s && s.inv && (s.inv[ID.BEARD] | 0) > 0) v = true; } catch (e) {}
  try { const G = typeof game !== 'undefined' ? game : null; if (!v && G && G.g17 && G.g17.gear) for (const k in G.g17.gear) if (G.g17.gear[k] && (G.g17.gear[k].collar === ID.BEARD || G.g17.gear[k].throat === ID.BEARD || G.g17.gear[k].beard631)) { v = true; break; } } catch (e) {}
  bc = { t, v }; return v;
 }
 const forP = (n, p, kit) => { const pl = p && p.pl; const k = kit || (p && p._kit); if (!need(pl, k)) return n; return variant(n, pl, gearP(pl, k), k); };
 let heroKit = null;
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) { const n = F0.apply(this, arguments); try { if (!off() && p) return forP(n, p, p._kit); } catch (e) { fail('f12', e); } return n; };
  const D0 = Wn.draw12ns;
  if (typeof D0 === 'function') Wn.draw12ns = function (name) { try { const p = Wn.__v17p; if (!off() && p && typeof name === 'string') { const a = Array.prototype.slice.call(arguments); a[0] = forP(name, p, a[3]); return D0.apply(this, a); } } catch (e) { fail('d12ns', e); } return D0.apply(this, arguments); };
  for (const fn of ['lobbyFrame', 'vsFrame']) {
   const L0 = Wn[fn];
   if (typeof L0 === 'function') Wn[fn] = function () {
    const n = L0.apply(this, arguments);
    try { const pid = Wn.__v17hp; if (!off() && pid) { const pl = typeof PP === 'function' ? PP(pid) : PLAYERS[pid]; if (need(pl, heroKit)) return variant(n, pl, V17.heroGear ? V17.heroGear(pid, heroKit) : null, heroKit); } } catch (e) { fail(fn, e); }
    return n;
   };
  }
  if (Wn.VAR601 && typeof VAR601.variant === 'function') { const V0 = VAR601.variant; VAR601.variant = function (n, gr) { const r = V0.apply(this, arguments); try { if (!off() && gr && (gr.collar === ID.BEARD || gr.throat === ID.BEARD || gr.beard631)) return variant(r, null, gr, null); } catch (e) {} return r; }; }
 } catch (e) { fail('wrap', e); }
 try {   // V17.drawP (gear bakes in game + box card art): the player is known here
  if (typeof V17.drawP === 'function') {
   const P0 = V17.drawP;
   V17.drawP = function (gx, n, p, kit, faceRight) {
    let v = n, a = arguments;
    try { if (!off() && p && p.pl && typeof n === 'string') { v = forP(n, p, kit); if (v !== n) { a = Array.prototype.slice.call(arguments); a[1] = v; } } } catch (e) { fail('drawP', e); }
    const ok = P0.apply(this, a);
    try {   // stick heads on top of the drawn bake (game.js / items17 bake through their own bakeGear)
     if (ok && !off() && p && p.pl && !p.ns17) {
      const kd = kindOf(gearP(p.pl, kit)), f = kd && RL12.FR[v];
      if (f) { const w = f[3][0].length, ax = faceRight ? f[0] : w - 1 - f[0], bx = Math.round(p.x) - ax, by = Math.round(p.y) - f[1]; headPaint((q, r, c) => { gx.fillStyle = c; gx.fillRect(bx + q, by + r, 1, 1); }, v, !faceRight, kd); }
     }
    } catch (e) { fail('drawPh', e); }
    return ok;
   };
  }
 } catch (e) { fail('drawP0', e); }
 try {   // plain RL12.draw while a player is being drawn (no-gear players, dodges)
  const D0 = RL12.draw;
  // RL12.draw uses the sprite file's own palette (not RL12.palette), so our extra letters are painted over afterwards
  const DP = new Map();
  let ALL = null;   // ours + v610's (elf hat bell / curl gold on elf uniforms) - same colours v610 registered
  const allDyn = () => { if (ALL) return ALL; const m = Object.assign({}, DYN); try { if (Wn.XMAS610 && XMAS610.C) for (const col of ['#7a4a22', '#a8703a', '#ffcc33', '#b8860b', '#f4f4f4', '#eef4f8']) m[XMAS610.C(col)] = col; } catch (e) {} return (ALL = m); };
  const dynPix = n => { if (DP.has(n)) return DP.get(n); let o = null; try { const f = RL12.FR[n], M = allDyn(); if (f) { const L = []; f[3].forEach((row, r) => { for (let q = 0; q < row.length; q++) { const c = M[row[q]]; if (c) L.push([q, r, c]); } }); o = L.length ? { w: f[3][0].length, ax: f[0], ay: f[1], L } : null; } } catch (e) {} if (DP.size > 600) DP.clear(); DP.set(n, o); return o; };
  const over = (gg, n, x, y, faceRight, opts, kit) => {
   if ((n.indexOf('~x631') < 0 && n.indexOf('~x610') < 0) || (opts && (opts.sil || opts.gray || opts.mask))) return;
   const P = dynPix(n); if (!P) return;
   const ax = faceRight ? P.ax : P.w - 1 - P.ax, bx = Math.round(x) - ax, by = Math.round(y) - P.ay, a0 = gg.globalAlpha;
   if (opts && opts.alpha != null) gg.globalAlpha = opts.alpha;
   const sc = suitCol(kit), r0 = DYN[SRED], r1 = DYN[SRED2], r2 = DYN[SEDGE];
   for (const [q, r, c] of P.L) { gg.fillStyle = sc && c === r0 ? sc[0] : sc && c === r1 ? sc[1] : sc && c === r2 ? (sc[2] || sc[0]) : c; gg.fillRect(bx + (faceRight ? q : P.w - 1 - q), by + r, 1, 1); }
   gg.globalAlpha = a0;
  };
  RL12.draw = function (gg, name, x, y, kit, faceRight, opts) {
   let n = name, a = arguments;
   try { const p = Wn.__v17p; if (!off() && p && p.pl && typeof name === 'string' && name.indexOf('~x631') < 0) { const v = forP(name, p, kit); if (v !== name) { a = Array.prototype.slice.call(arguments); a[1] = n = v; } } } catch (e) { fail('draw', e); }
   const r = D0.apply(this, a);
   try { if (!off() && typeof n === 'string') over(gg, n, x, y, faceRight, opts, kit); } catch (e) { fail('over', e); }
   return r;
  };
 } catch (e) { fail('draw0', e); }

 /* ---------- uniforms: Gingerbreads + Elves pixel details (RL12.g27, per pixel) ---------- */
 const GBK = { gb631H: { ice: '#ffffff', gum: ['#e8262b', '#1fa046', '#ffcc33'] }, gb631A: { ice: '#7a4216', gum: ['#e8262b', '#1fa046', '#ffcc33'] } };
 const INF = new Map();
 function infoOf(name, rows) {
  const k = name + '|' + rows.length; if (INF.has(k)) return INF.get(k);
  const R = rows, h = R.length; let hTop = -1;
  for (let y = 0; y < h; y++) { let n = 0; for (const c of R[y]) if (isH(c)) n++; if (n >= 3) { hTop = y; break; } }
  let ch = -1; for (let y = 0; y < h; y++) { let n = 0; for (const c of R[y]) if (c === 'C') n++; if (n >= 3) { ch = y; break; } }
  let bl = -1; for (let y = Math.max(0, ch); y < h; y++) { let j = 0, J = 0; for (const c of R[y]) { if (c === 'j') j++; else if (c === 'J') J++; } if (j >= 5 && J <= 2) { bl = y; break; } }
  const front = FRONTN.test(base(name)) && !BACKN.test(base(name));
  const btn = [];
  if (front && ch >= 0) {
   const y0 = ch + 2, row = R[y0] || '', xs = []; for (let x = 0; x < row.length; x++) if (isJ(row[x])) xs.push(x);
   if (xs.length >= 5) { const m = Math.round((xs[0] + xs[xs.length - 1]) / 2); const yEnd = bl > 0 ? bl - 1 : y0 + 5; for (let y = y0, i = 0; y <= yEnd && i < 3; y += 2, i++) if (isJ((R[y] || '')[m])) btn.push([m, y, i]); }
  }
  const o = { hTop, ch, bl, btn };
  if (INF.size > 800) INF.clear();
  INF.set(k, o); return o;
 }
 try {
  const g0 = RL12.g27;
  RL12.g27 = function (kit, ch, q, r, rows, name) {
   try {
    if (!off() && kit && rows && ch && ch !== '.' && (GBK[kit.g27] || elfKit(kit))) {
     const I = infoOf(String(name || ''), rows);
     if (GBK[kit.g27]) {
      const K = GBK[kit.g27];
      if (isH(ch) && r === I.hTop) return K.ice;
      if (isH(ch) && r === I.hTop + 1 && (q + r) % 2 === 0) return K.ice;
      if ((ch === 'T' || ch === 't') && r > I.ch) return K.ice;
      for (const b of I.btn) if (b[0] === q && b[1] === r) return K.gum[b[2] % 3];
      return null;
     }
     if (elfKit(kit) && (ch === 'k' || ch === 'K') && r >= rows.length - 7) return '#1fa046';   // green elf shoes (no-gear players too)
     if (elfKit(kit) && I.bl > 0 && r === I.bl && isJ(ch)) { const row = rows[r], xs = []; for (let x = 0; x < row.length; x++) if (isJ(row[x])) xs.push(x); const m = Math.round((xs[0] + xs[xs.length - 1]) / 2); return Math.abs(q - m) <= 1 ? '#ffcc33' : '#161616'; }
     return null;
    }
   } catch (e) {}
   return typeof g0 === 'function' ? g0.apply(this, arguments) : null;
  };
 } catch (e) { fail('g27', e); }

 /* ---------- stick heads: COOKIES & MILK + GINGERBREAD (paint over the head pixels M/m/n) ---------- */
 const SP = new Map();
 const isHead = c => c === 'M' || c === 'm' || c === 'n';
 function headPix(name, kind) {
  const k = name + '|' + kind; if (SP.has(k)) return SP.get(k);
  let out = null;
  try {
   const f = RL12.FR[name];
   if (f && !/^prop_/.test(name)) {
    const R = f[3], h = R.length, w = R[0].length, A = (q, r) => r >= 0 && r < h && q >= 0 && q < w ? R[r][q] : '.';
    const head = []; for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) if (isHead(R[r][q])) head.push([q, r]);
    if (head.length >= 4) {
     const y0 = Math.min(...head.map(p => p[1])), y1 = Math.max(...head.map(p => p[1])), x0 = Math.min(...head.map(p => p[0])), x1 = Math.max(...head.map(p => p[0]));
     const hh = y1 - y0 + 1, cx = (x0 + x1) / 2, edge = (q, r) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !isHead(A(q + a, r + b)));
     const px = [];
     if (kind === 'ck') {
      // the head points UP on most frames: the milk is on the bottom (stick side) of the head
      const milkY = y0 + Math.max(1, Math.round(hh * .62));
      for (const [q, r] of head) {
       let c = edge(q, r) ? '#7a4a1e' : '#c98a4a';
       if (!edge(q, r) && (Wn.__rl_no631chip ? (q * 7 + r * 13) % 5 === 0 : ((q - x0) * 5 + (r - y0) * 3 + (q - x0) * (r - y0) * 2) % 7 === 3)) c = '#3b2212';   // B30g: scattered chips (were diagonal lines)
       if (r === y0 + 1 && q <= cx && !edge(q, r)) c = '#e8b070';
       if (r >= milkY) c = r === milkY ? '#dfe6ec' : '#f6f8fa';
       px.push([q, r, c]);
      }
      for (const [q, r] of head) if (r >= milkY && !isHead(A(q, r + 1)) && A(q, r + 1) === '.' && (q % 2 === 0)) { px.push([q, r + 1, '#f6f8fa']); if (q % 4 === 0 && A(q, r + 2) === '.') px.push([q, r + 2, '#dfe6ec']); }
     } else {
      const ey = y0 + Math.max(1, Math.round(hh * .25)), by = y0 + Math.round(hh * .55);
      for (const [q, r] of head) {
       let c = edge(q, r) ? ((q + r) % 2 ? '#ffffff' : '#6b3510') : '#a0561f';
       if (!edge(q, r) && (r === ey) && (Math.abs(q - (cx - 1)) < .6 || Math.abs(q - (cx + 1)) < .6)) c = '#ffffff';
       if (!edge(q, r) && Math.abs(q - cx) < .6 && (r === by || r === by + 2)) c = r === by ? '#e8262b' : '#1fa046';
       if (!edge(q, r) && hh >= 7 && r === ey + 2 && Math.abs(q - cx) <= 1 && Math.abs(q - cx) > .4) c = '#ffffff';
       px.push([q, r, c]);
      }
     }
     out = { w, px };
    }
   }
  } catch (e) { fail('headPix', e); }
  if (SP.size > 400) SP.clear();
  SP.set(k, out); return out;
 }
 const kindOf = gr => !gr || !gr.stick ? null : gr.stick === ID.COOKIE ? 'ck' : gr.stick === ID.GINGER ? 'gb' : null;
 function headPaint(put2, name, flip, kind) { const P = headPix(name, kind); if (!P) return; for (const [q, r, c] of P.px) put2(flip ? P.w - 1 - q : q, r, c); }
 try {
  if (V17.bakeGear && !V17.bakeGear.__x631) {
   const B0 = V17.bakeGear;
   const B1 = function (name, kit, flip, skin, gr, gray, o) {
    const c = B0.apply(this, arguments);
    try {
     const kd = !off() && !gray && !(o && o.nostick) && kindOf(gr);
     if (c && kd && c.x631 !== kd) { const pd = c.pad17 || 0, x2 = c.getContext('2d'); headPaint((q, r, col) => { x2.fillStyle = col; x2.fillRect(pd + q, pd + r, 1, 1); }, name, !!flip, kd); c.x631 = kd; }
    } catch (e) { fail('bake', e); }
    return c;
   };
   B1.__x631 = 1; V17.bakeGear = B1;
  }
 } catch (e) { fail('bake0', e); }
 try {   // in-game: drawP draws the cached bake; paint again only if the bake was made before (cheap, same pixels)
  if (typeof Wn.lobbyHero === 'function') {
   const L0 = Wn.lobbyHero;
   Wn.lobbyHero = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
    heroKit = kit;
    const r = L0.apply(this, arguments);
    try {
     const pid = Wn.__v17hp;
     const hg = !gray && (!side || !Wn.__rl_no631vsck) && pid && V17.heroGear ? V17.heroGear(pid, kit) : null, kd = hg && !(V17.heroNoStick && V17.heroNoStick(pid)) && kindOf(hg);
     if (!off() && kd && typeof lobbyFrame === 'function' && typeof lobbyHeroGeo === 'function') {
      const name = lobbyFrame(pos, side), f = RL12.FR[name];
      if (f) {
       const kk = effK(name, k), x0 = lobbyHeroGeo(cx, pos, kk, flip, side).x0 + Math.round(slide || 0), y0 = Math.round(feetY - f[1] * kk);   // B30h: box goalie size (cookie sat off his own head = 2 sticks)
       const cut = Math.max(1, f[1] - 12), br = Math.round((Math.sin(t * 2.4) + 1) * .75), a0 = g.globalAlpha;
       g.globalAlpha = alpha == null ? 1 : alpha;
       headPaint((q, rr, c) => { g.fillStyle = c; g.fillRect(x0 + q * kk, y0 + rr * kk - (rr < cut ? br : 0), kk, kk); }, name, !!flip, kd);
       g.globalAlpha = a0;
      }
     }
    } catch (e) { fail('lobby', e); }
    heroKit = null;
    return r;
   };
  }
 } catch (e) { fail('lobby0', e); }
 // B30h: the box goalie lobby hero is drawn smaller (v601boxspr lobbyHero fit: k * 24 / 31); paints over him use that size
 const effK = (name, k) => { try { if (!Wn.__rl_no631gkk && k > 1 && /^bxgoalie/.test(String(name)) && Wn.BOXSPR601 && BOXSPR601.ctx && BOXSPR601.ctx()) return Math.max(1, Math.round(k * 24 / 31)); } catch (e) {} return k; };
 /* ---------- B30h: '~kc' beard frames - the beard pixels on the chin-guard row, painted after the bake ---------- */
 function kcPaint(gx, name, ox, oy, k, faceRight, kit, skin, bob) {
  const cells = KC.get(name), f = RL12.FR[name]; if (!cells || !f || !kit) return;
  const w = f[3][0].length, pal = RL12.palette(kit, Math.max(0, skin | 0));
  for (const [x, y, ch] of cells) { const col = pal[ch]; if (!col) continue; gx.fillStyle = col; gx.fillRect(ox + (faceRight ? x : w - 1 - x) * k, oy + y * k - (bob ? bob(y) : 0), k, k); }
 }
 Wn.X631KC = { KC, paint: kcPaint };
 try {
  const DP0 = V17.drawP;
  if (typeof DP0 === 'function') V17.drawP = function (gx, n, p, kit, faceRight) {
   const r = DP0.apply(this, arguments);
   try { if (r && !off() && KC.has(n) && p) { const f = RL12.FR[n], w = f[3][0].length, ax = faceRight ? f[0] : w - 1 - f[0]; kcPaint(gx, n, Math.round(p.x) - ax, Math.round(p.y) - f[1], 1, faceRight, kit, typeof skinOf === 'function' ? skinOf(p.pl) : 0); } } catch (e) { fail('kcdp', e); }
   return r;
  };
  const NG0 = V17.draw12nsGear;
  if (typeof NG0 === 'function') V17.draw12nsGear = function (name, x, y, kit, faceRight, skin) {
   const r = NG0.apply(this, arguments);
   try { if (r && !off() && KC.has(name)) { const f = RL12.FR[name], w = f[3][0].length; kcPaint(g, name, Math.round(x) - (faceRight ? f[0] : w - 1 - f[0]), Math.round(y) - f[1], 1, faceRight, kit, skin); } } catch (e) { fail('kcns', e); }
   return r;
  };
  if (typeof Wn.lobbyHero === 'function') {
   const LH0 = Wn.lobbyHero;
   Wn.lobbyHero = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
    const r = LH0.apply(this, arguments);
    try {
     if (!off() && !gray && typeof lobbyFrame === 'function' && typeof lobbyHeroGeo === 'function') {
      const name = lobbyFrame(pos, side), f = RL12.FR[name];
      if (f && KC.has(name)) {
       const k2 = effK(name, k), x0 = lobbyHeroGeo(cx, pos, k2, flip, side).x0 + Math.round(slide || 0), y0 = Math.round(feetY - f[1] * k2);
       const cut = Math.max(1, f[1] - 12), br = Math.round((Math.sin(t * 2.4) + 1) * .75), a0 = g.globalAlpha;
       g.globalAlpha = alpha == null ? 1 : alpha;
       kcPaint(g, name, x0, y0, k2, !flip, kit, skin, yy => (yy < cut ? br : 0));
       g.globalAlpha = a0;
      }
     }
    } catch (e) { fail('kclh', e); }
    return r;
   };
  }
 } catch (e) { fail('kc0', e); }
 // field hand stick (drawHandStick + V17.handStickCols), like the Turkey Leg
 const HMAP = { ck: ['..ooo..', '.oHccoo', 'occdcco', 'ocdcccо'.replace('о', 'o'), 'oMMMMMo', '.oMMMo.', '..oMo..'], gb: ['..ooo..', '.oIbIo.', 'obbbbbo', 'oIbRbIo', '.obGbo.', 'obIbIbo', '..o.o..'] };
 const HCOL = { o: '#2a1406', H: '#e8b070', c: '#c98a4a', d: '#3b2212', M: '#f6f8fa', b: '#a0561f', I: '#ffffff', R: '#e8262b', G: '#1fa046' };
 try {
  if (typeof V17.handStickCols === 'function') {
   const H0 = V17.handStickCols;
   V17.handStickCols = function (p) {
    const r = H0.apply(this, arguments);
    try { if (!off() && r && p) { const gr = V17.gearOfP ? V17.gearOfP(p.pl) : null, kd = kindOf(gr); if (kd) return Object.assign({}, r, { x631: kd, glow: null }); } } catch (e) {}
    return r;
   };
  }
  if (typeof Wn.drawHandStick === 'function') {
   const DH0 = Wn.drawHandStick;
   Wn.drawHandStick = function (x, y, hx, hy, long) {
    const sc = Wn.__v17sc;
    if (!sc || !sc.x631 || off() || typeof HAS12 === 'undefined' || !HAS12) return DH0.apply(this, arguments);
    try {
     line(x, y - 11, hx, hy + 3, sc.x631 === 'ck' ? '#e8dcc0' : '#f4f4f4');
     HMAP[sc.x631].forEach((row, rr) => { for (let q = 0; q < 7; q++) { const c = row[q]; if (c === '.' || !HCOL[c]) continue; g.fillStyle = HCOL[c]; g.fillRect(hx - 3 + q, hy - 3 + rr, 1, 1); } });
    } catch (e) { fail('hand', e); return DH0.apply(this, arguments); }
   };
  }
 } catch (e) { fail('hsc', e); }

 /* ---------- 20x20 icons + team badges ---------- */
 function cv(rows, pal, sil) {
  const c = document.createElement('canvas'); c.width = 20; c.height = 20; const x = c.getContext('2d');
  rows.forEach((row, y) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.' || !pal[ch]) continue; x.fillStyle = sil ? '#06080c' : pal[ch]; x.fillRect(i, y, 1, 1); } });
  return c;
 }
 const ICON = {
  [ID.COOKIE]: s => cv(['.........oooooo.....', '........occcccco....', '.......occdccHcco...', '.......ocdccccdco...', '.......occccdccco...', '.......occdcccccо...'.replace('о', 'o'), '.......oMMMMMMMMo...', '.......oMMMMMMMMo...', '........oMMoMMMo....', '.........oXoMo......', '........oXo.o.......', '.......oXo..........', '......oXo...........', '.....oXo............', '....oXo.............', '...oXo..............', '..oXo...............', '.oXo................', '.oo.................', '....................'], { o: '#1a0f06', c: '#c98a4a', d: '#3b2212', H: '#e8b070', M: '#f6f8fa', X: '#e8dcc0' }, s),
  [ID.GINGER]: s => cv(['..........ooo.......', '.........oIbIo......', '.........obbbo......', '.......ooobRbooo....', '......oIbbbbbbIo....', '.......ooobGbooo....', '.........obbbo......', '........obIoIbo.....', '........oIo.oIo.....', '.........oXo........', '........oXo.........', '.......oXo..........', '......oXo...........', '.....oXo............', '....oXo.............', '...oXo..............', '..oXo...............', '.oXo................', '.oo.................', '....................'], { o: '#1a0f06', b: '#a0561f', I: '#ffffff', R: '#e8262b', G: '#1fa046', X: '#f4f4f4' }, s),
  [ID.BEARD]: s => cv(['....................', '.....oooooooooo.....', '....oCCCCCCCCCCo....', '....oCoCoCoCoCCo....', '...oWWWWWWWWWWWWo...', '...oWWwWWWWWwWWWo...', '...oWWWWWWWWWWWWo...', '....oWWWwWWWWWWo....', '....oWWWWWWWwWWo....', '.....oWWWWWWWWo.....', '.....oWwWWWWWWo.....', '......oWWWWWWo......', '.......oWWwWo.......', '........oWWo........', '.........oo.........', '....................', '....................', '....................', '....................', '....................'], { o: '#000', C: '#9aa3ab', W: '#f6f8fa', w: '#c9d2dc' }, s),
  celly_x631run: s => cv(['....................', '..oooooo........oo..', '.oHHHHHHo......oSSo.', '.oHHHHHHHo....oSoSo.', '.ooSScScco....oSSSo.', '..oSScScco.....ooo..', '..ooCCCCo...........', '.oJJJJJJJo..........', 'oJJoJJJJJJo...ooo...', 'oGoJJJJJJoGo.oRRRo..', '.o.ojjjjjo.o.oRRRo..', '...oJJoJJo...oRRRo..', '..oJJo.oJJo..ooooo..', '..oSo...oSo.........', '.okko...okko........', '.ooo.....ooo........', '....................', '..I.I.I.I.I.I.I.I...', '....................', '....................'], { o: '#000', H: '#8a4a1a', S: '#f0c090', c: '#787880', C: '#c8c8c8', J: '#a0561f', j: '#7a4216', G: '#ffffff', k: '#1c1c1e', R: '#c8202a', I: '#ffffff' }, s),
  team_x631gb: s => cv(['.......oooooo.......', '......obbbbbbo......', '.....obIbbbbIbo.....', '.....obbbbbbbbo.....', '.....obbIIIIbbo.....', '......obbbbbbo......', '..ooooobbbbbbooooo..', '.obbbbbbbRbbbbbbbbo.', '.oIbIbbbbbbbbbIbIbo.', '..ooooobbGbbbooooo..', '......obbbbbbo......', '......obbRbbbo......', '.....obbbbbbbbo.....', '.....obbboobbbo.....', '....obbbo..obbbo....', '....oIbIo..oIbIo....', '....ooooo..ooooo....', '....................', '....................', '....................'], { o: '#1a0f06', b: '#a0561f', I: '#ffffff', R: '#e8262b', G: '#1fa046' }, s),
  team_x631el: s => cv(['..............yy....', '.............oyyo...', '............oGGo....', '...........oGGo.....', '..........oGGGo.....', '.........oGGGGo.....', '........oGGGGGGo....', '.......oGGGGGGGGo...', '......oWWWWWWWWWWo..', '..oo..oSSSSSSSSSo..oo', '..oSo.oSoSSSSoSSo.oSo', '...oSooSSSSSSSSSooSo.', '....oSoSSSSSSSSSoSo..', '.......oSSoooSSo.....', '........oSSSSSo......', '.........ooooo.......', '....................', '....................', '....................', '....................'].map(r => r.slice(0, 20)), { o: '#000', G: '#1fa046', y: '#ffcc33', W: '#ffffff', S: '#f0c090' }, s)
 };
 try {
  const prevX = Wn.UNI21X;
  Wn.UNI21X = Object.assign({}, prevX || {}, { icon: (it, s) => { try { if (!off() && it && ICON[it.id]) return ICON[it.id](s); } catch (e) { fail('icon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; } });
 } catch (e) { fail('icons', e); }
 // team badges (team grids, tiles, scoreboards): a gingerbread man / an elf hat on a shield
 const BADGE = {
  BXGCG: { bg: '#a0561f', ed: '#ffffff', px: ['..ooo..', '..oIo..', 'oooooo.', '.oIRIo.', '..oGo..', '.oo.oo.'] },
  BXSFE: { bg: '#1fa046', ed: '#ffcc33', px: ['....yy.', '...oGo.', '..oGGo.', '.oGGGo.', 'oWWWWWo', '.oSSSo.'] }
 };
 try {
  const B0 = Wn.badge;
  if (typeof B0 === 'function') Wn.badge = function (team, x, y, sc) {
   const B = !off() && team && BADGE[team.id];
   if (!B) return B0.apply(this, arguments);
   sc = sc || 1;
   const w = 13, h = 15;
   for (let r = 0; r < h; r++) { const inset = r < 9 ? 0 : r - 8; for (let c = inset; c < w - inset; c++) { const edge = r === 0 || c === inset || c === w - 1 - inset || r === h - 1; g.fillStyle = edge ? B.ed : B.bg; g.fillRect(Math.round(x) + c * sc, Math.round(y) + r * sc, sc, sc); } }
   const P = { o: '#1a0f06', I: '#ffffff', R: '#e8262b', G: team.id === 'BXSFE' ? '#0f6a2a' : '#1fa046', y: '#ffcc33', W: '#ffffff', S: '#f0c090' };
   B.px.forEach((row, rr) => { for (let q = 0; q < row.length; q++) { const ch = row[q]; if (ch === '.') continue; g.fillStyle = ch === 'o' && team.id === 'BXGCG' ? '#5a2a0a' : P[ch]; g.fillRect(Math.round(x) + (3 + q) * sc, Math.round(y) + (2 + rr) * sc, sc, sc); } });
  };
 } catch (e) { fail('badge', e); }

 Wn.X631A = { LOG, variant, ears, chin, beard0, keysOf, ICON, headPix, headPaint, beard, clause, short, ID, C, DYN, off };
})();
