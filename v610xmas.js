/* v610xmas.js - BAGGA LAX 1.6 B10: CHRISTMAS ITEMS (Winter Pass empty tiles + pack / advent holiday items).
 * Charlie (B10 list): new items in the existing sprite style, drawn on field + box skaters and goalies, lobby, game, previews:
 *  REINDEER ANTLERS (helmet add-on), ELF HAT (cone in the HELMET colour, gold bell on the tip), NUTCRACKER STICK (gold + red),
 *  UGLY SWEATER KIT (team uniform like THE WHALE / THE CROWN: only in LOCKER > UNIFORMS > N/A), SNOW BOOTS (shoe), MITTENS
 *  (thumb + one mitt, no fingers, in the TEAM glove colour - own GLOVES slot listed in the CHEST box), WINTER SCARF (collar),
 *  + the advent-exclusive ELF SHOES (curly pointed toes + a bell; never in packs / shop / pass).
 *  Pack-pool holiday items (not in the pass, so packs + advent can give them): EVERGREEN / FROST SCARF, CANDY CANE / TINSEL
 *  TAPE, SNOWPLOW BOOTS, ICE BOOTS (rare), TINSEL STICK (rare).
 * How the art gets on the player: frame variants '<frame>~x610<keys>' (same idea as v601winter's Santa hat / v601var's
 *  shoes), chosen everywhere the game picks a frame: frame12 (game), lobbyFrame / vsFrame (lobby, GET READY, versus),
 *  VAR601.variant (bench, injured, previews, gear screens). Box frames are mapped before us, so box players get box art.
 * Items are b2504 (never in normal card packs / weeklies). Passes / packs / advent hand them out (v610packs, v610advent).
 * New storage: rl_fit610 (sweater on/off). No existing id, key or net message changes.
 * Kill switches: __rl_no610 (all), __rl_no610var (no art variants), __rl_no610fit (sweater), __rl_no610pass (pass tiles).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.XMAS610 || Wn.__rl_no610 || Wn.__rl_v124gb || !Wn.V17 || !V17.BY || !Array.isArray(V17.I) || typeof RL12 === 'undefined') return;
 const off = () => !!(Wn.__rl_no610 || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [], made: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const BY = id => (id && V17.BY[id]) || null;
 const STf = () => { try { return V17.ST(); } catch (e) { return null; } };
 const has = id => { const s = STf(); return !!(s && s.inv && (s.inv[id] | 0) > 0); };

 /* ================= ITEMS ================= */
 const add = it => { it.b2504 = 1; it.x610 = 1; if (!V17.BY[it.id]) { V17.BY[it.id] = it; V17.I.push(it); } return V17.BY[it.id]; };
 const P = 'WINTER PASS. ', ST_ = ' STYLE ONLY.';
 add({ id: 'helm_w610antlers', n: 'REINDEER ANTLERS', sec: 'helmet', slot: 'helmet', rar: 1, art: 'w610', x489: 1, w601: 1, ant610: 1, col: '#7a4a22', d: P + 'ANTLERS ON TOP OF YOUR HELMET (THE HELMET KEEPS ITS COLOUR).' + ST_ });
 add({ id: 'helm_w610elf', n: 'ELF HAT', sec: 'helmet', slot: 'helmet', rar: 1, art: 'w610', x489: 1, w601: 1, elf610: 1, col: '#2fae4a', d: P + 'A POINTY ELF HAT IN YOUR HELMET COLOUR WITH A GOLD BELL ON THE TIP.' + ST_ });
 add({ id: 'stick_w610nut', n: 'NUTCRACKER STICK', sec: 'stick', slot: 'stick', rar: 2, art: 'cstick', w601: 1, col: '#ffcc33', col2: '#c8202a', swirl: '#ffcc33', brk: .012, d: P + 'GOLD HEAD, RED SHAFT, GOLD BANDS. LESS LIKELY TO BREAK.' });
 add({ id: 'cleats_w610snow', n: 'SNOW BOOTS', sec: 'cleats', slot: 'cleats', rar: 0, art: 'w610', x489: 1, w601: 1, boot610: 1, col: '#6b4a2e', col2: '#eef4f8', d: P + 'BROWN SNOW BOOTS WITH A FUZZY CUFF.' + ST_ });
 add({ id: 'gloves_w610mitt', n: 'MITTENS', sec: 'chest', slot: 'gloves', rar: 1, art: 'w610', x489: 1, w601: 1, mitt610: 1, col: '#c8202a', d: P + 'MITTENS IN YOUR TEAM GLOVE COLOUR - A THUMB + ONE MITT, FUZZY CUFF. GLOVES SLOT (IN THE CHEST BOX).' + ST_ });
 add({ id: 'collar_w610scarf', n: 'WINTER SCARF', sec: 'collar', slot: 'collar', rar: 0, art: 'collar', w601: 1, col: '#c8202a', d: P + 'A RED SCARF AROUND THE NECK.' + ST_ });
 add({ id: 'cleats_w610elf', n: 'ELF SHOES', sec: 'cleats', slot: 'cleats', rar: 2, art: 'w610', x489: 1, w601: 1, elfs610: 1, adv610: 1, col: '#2fae4a', col2: '#ffcc33', d: 'ADVENT CALENDAR EXCLUSIVE. CURLY POINTED TOES WITH A LITTLE BELL. NEVER IN PACKS, THE SHOP OR THE PASS.' + ST_ });
 // pack-pool holiday items (NOT in the pass): packs + advent doors
 const HOL = [
  add({ id: 'collar_w610evergreen', n: 'EVERGREEN SCARF', sec: 'collar', slot: 'collar', rar: 0, art: 'collar', w601: 1, hol610: 1, col: '#1f7a32', d: 'HOLIDAY PACKS. A GREEN SCARF.' + ST_ }),
  add({ id: 'collar_w610frost', n: 'FROST SCARF', sec: 'collar', slot: 'collar', rar: 0, art: 'collar', w601: 1, hol610: 1, col: '#9fd8ff', d: 'HOLIDAY PACKS. AN ICE BLUE SCARF.' + ST_ }),
  add({ id: 'tape_w610candy', n: 'CANDY CANE TAPE', sec: 'tape', slot: 'tape', rar: 0, art: 'tape', w601: 1, hol610: 1, col: '#e8262b', d: 'HOLIDAY PACKS. RED TAPE.' }),
  add({ id: 'tape_w610tinsel', n: 'TINSEL TAPE', sec: 'tape', slot: 'tape', rar: 0, art: 'tape', w601: 1, hol610: 1, col: '#ffcc33', d: 'HOLIDAY PACKS. GOLD TAPE.' }),
  add({ id: 'cleats_w610plow', n: 'SNOWPLOW BOOTS', sec: 'cleats', slot: 'cleats', rar: 0, art: 'w610', x489: 1, w601: 1, boot610: 1, hol610: 1, col: '#c8202a', col2: '#eef4f8', d: 'HOLIDAY PACKS. RED SNOW BOOTS, FUZZY CUFF.' + ST_ }),
  add({ id: 'cleats_w610ice', n: 'ICE BOOTS', sec: 'cleats', slot: 'cleats', rar: 1, art: 'w610', x489: 1, w601: 1, boot610: 1, hol610: 1, col: '#9fd8ff', col2: '#ffffff', d: 'HOLIDAY PACKS. ICE BLUE SNOW BOOTS.' + ST_ }),
  add({ id: 'stick_w610tinsel', n: 'TINSEL STICK', sec: 'stick', slot: 'stick', rar: 1, art: 'cstick', w601: 1, hol610: 1, col: '#e8e8f0', col2: '#ffcc33', swirl: '#ffffff', brk: .012, d: 'HOLIDAY PACKS. SILVER HEAD, GOLD SHAFT. LESS LIKELY TO BREAK.' })
 ].map(it => it.id);
 const SWEATER = 'fit_w610sweater';
 add({ id: SWEATER, n: 'UGLY SWEATER KIT', sec: 'fit610', rar: 2, art: 'w610', x489: 1, d: P + 'A TEAM UNIFORM: RED CHRISTMAS SWEATER, GREEN + WHITE ZIGZAG, SNOWFLAKES. WEAR IT IN LOCKER ROOM > UNIFORMS > N/A. YOUR TEAM KEEPS ITS SHORTS, HELMET + GLOVES.' });

 /* ================= ICONS (20x20) ================= */
 function cv(rows, pal, s) {
  const c = document.createElement('canvas'); c.width = 20; c.height = 20;
  const x = c.getContext('2d'), oy = Math.floor((20 - rows.length) / 2);
  rows.forEach((r, y) => { for (let i = 0; i < r.length; i++) { const p = pal[r[i]]; if (p) { x.fillStyle = s ? '#05080b' : p; x.fillRect(i, y + oy, 1, 1); } } });
  return c;
 }
 const BOOT = (col, cuff) => s => cv(['.....oooo.........', '....oFFFFo........', '....oFFFFo........', '....oBBBBo........', '....oBBBBBoo......', '...oBBBBBBBBoo....', '...oBBBBBBBBBBo...', '...oSSSSSSSSSSo...', '....oooooooooo....'].map(r => '.' + r), { o: '#000', F: cuff, B: col, S: '#3a2a1a' }, s);
 const ICON = {
  helm_w610antlers: s => cv(['.b......b.', '.b.b..b.b.', '..bb..bb..', '...b..b...', '..oooooo..', '.oHHHHHHo.', 'oHHHHHHHHo', 'oHHwHHHHHo', 'oHHHHHHHHo', 'oooooooooo'].map(r => '.....' + r), { o: '#000', b: '#7a4a22', H: '#c8202a', w: '#ffffff' }, s),
  helm_w610elf: s => cv(['........yy', '.......oyyo', '......oGo..', '.....oGGo..', '....oGGGo..', '...oGGGGGo.', '..oGGGGGGGo', '.oggggggggo', 'oHHHHHHHHHHo', 'oHHHHHHHHHHo', 'oooooooooooo'].map(r => '....' + r), { o: '#000', G: '#2fae4a', g: '#1f7a32', y: '#ffcc33', H: '#2fae4a' }, s),
  cleats_w610snow: BOOT('#6b4a2e', '#eef4f8'), cleats_w610plow: BOOT('#c8202a', '#eef4f8'), cleats_w610ice: BOOT('#9fd8ff', '#ffffff'),
  cleats_w610elf: s => cv(['..................yo', '...................o', '.....oooo........oo.', '....oGGGGo......oGo.', '....oGGGGGo....oGGo.', '...oGGGGGGGooooGGo..', '...oGGGGGGGGGGGGo...', '...oSSSSSSSSSSSo....', '....ooooooooooo.....'], { o: '#000', G: '#2fae4a', y: '#ffcc33', S: '#7a4a22' }, s),
  gloves_w610mitt: s => cv(['.....oooo.......', '....oMMMMo......', '..o.oMMMMMo.....', '.oMooMMMMMo.....', '.oMMoMMMMMo.....', '.oMMMMMMMMo.....', '..oMMMMMMMo.....', '...oMMMMMo......', '...oWWWWWo......', '...oWWWWWo......', '....ooooo.......'].map(r => '...' + r), { o: '#000', M: '#c8202a', W: '#f4f4f4' }, s),
  collar_w610scarf: s => cv(['.oooooooooooo.', 'oRRWRRWRRWRRRo', 'oRRRRRRRRRRRRo', '.ooooooRRRoo..', '......oRWRo...', '......oRRRo...', '......oRWRo...', '......oWWWo...', '.......ooo....'].map(r => '...' + r), { o: '#000', R: '#c8202a', W: '#f4f4f4' }, s),
  [SWEATER]: s => cv(['...oooo..oooo...', '..oRRRRooRRRRo..', '.oRRRRRRRRRRRRo.', 'oRRoRRRRRRRRoRRo', 'oRRoGWGWGWGWoRRo', 'oRRoWGWGWGWGoRRo', 'oRRoRRwRRRwRoRRo', 'oGGoRRRRwRRRoGGo', '.oooRRRRRRRRooo.', '...oGGGGGGGGo...', '...oooooooooo...'].map(r => '..' + r), { o: '#000', R: '#c8202a', G: '#1f7a32', W: '#f4f4f4', w: '#ffffff' }, s)
 };
 const prevX = Wn.UNI21X;
 Wn.UNI21X = Object.assign({}, prevX || {}, { icon: (it, s) => { try { if (it && ICON[it.id] && !off()) return ICON[it.id](s); } catch (e) { fail('icon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; } });

 /* ================= ART: frame variants ================= */
 const DYN = {}, DC = {};
 let nx = 0xE6A0;
 const C = col => { if (DC[col]) return DC[col]; const c = String.fromCharCode(nx++); DC[col] = c; DYN[c] = col; return c; };
 try { const P0 = RL12.palette; RL12.palette = function () { const p = P0.apply(this, arguments); try { Object.assign(p, DYN); } catch (e) {} return p; }; } catch (e) { fail('pal', e); }
 const BRN = C('#7a4a22'), BRN2 = C('#a8703a'), GOLD = C('#ffcc33'), GOLDD = C('#b8860b'), CUFF = C('#f4f4f4'), FUR = C('#eef4f8');
 const base = n => String(n).split('~')[0];
 const FRONTN = /^bench|^lobby|^d8[SN]_|^bx_lobby|^bx_d8|^bx_bench|^bxgoalie_(stand|kneel)_front|^bxgoalie_kneel_back/;
 const BACKN = /^d8N_|^bx_d8N|^bxgoalie_kneel_back/;
 const isH = ch => ch === 'H' || ch === 'h' || ch === 'w';
 const isG = ch => ch === 'G' || ch === 'g';
 function topOf(R) { for (let y = 0; y < R.length; y++) { const xs = []; R[y].forEach((c, x) => { if (isH(c)) xs.push(x); }); if (xs.length >= 3) return { y, a: Math.min(...xs), b: Math.max(...xs) }; } return null; }
 // grow the grid: add rows on top / columns at the sides, keeping the anchor
 function pad(F, top, side) { const w = F.R[0].length + side * 2; const R = []; for (let i = 0; i < top; i++) R.push(Array(w).fill('.')); for (const r of F.R) R.push(Array(side).fill('.').concat(r, Array(side).fill('.'))); F.R = R; F.ax += side; F.ay += top; }
 const at = (R, x, y) => y >= 0 && y < R.length && x >= 0 && x < R[0].length ? R[y][x] : null;
 const put = (R, x, y, c) => { if (y >= 0 && y < R.length && x >= 0 && x < R[0].length) R[y][x] = c; };
 // the top of the head: the helmet's first full row, or (cage-up idles) the flipped-up cage resting on top of it
 function headTop(R) {
  const T = topOf(R); if (!T) return null;
  let y = T.y;
  while (y > 0) { let n = 0; for (let x = T.a; x <= T.b; x++) if (R[y - 1][x] !== '.') n++; if (n >= 3) y--; else break; }
  return { y: y, a: T.a, b: T.b };
 }
 // short enough that the big box goalie lobby hero (helmet near the top of the screen) keeps them on screen
 function antlers(F) {
  pad(F, 5, 3); const R = F.R, T = headTop(R); if (!T) return false;
  const y = T.y;
  for (const [x0, d] of [[T.a, -1], [T.b, 1]]) {   // a "Y" antler on each side of the head, forking out
   for (const [dx, dy, c] of [[0, -1, BRN], [d, -2, BRN], [2 * d, -3, BRN2], [0, -3, BRN2], [2 * d, -1, BRN2], [3 * d, -2, BRN2]]) {
    const cur = at(R, x0 + dx, y + dy); if (cur === '.' || cur === 'o') put(R, x0 + dx, y + dy, c);
   }
  }
  // a dark outline so they read on any locker / field colour (the sprite style: every shape has its 'o' edge)
  const A = []; R.forEach((r, yy) => r.forEach((c, xx) => { if (c === BRN || c === BRN2) A.push([xx, yy]); }));
  for (const [xx, yy] of A) for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) if (at(R, xx + dx, yy + dy) === '.') put(R, xx + dx, yy + dy, 'o');
  return true;
 }
 function elfHat(F, name) {
  pad(F, 6, 5); const R = F.R, H0 = topOf(R), T = headTop(R); if (!T || !H0) return false;
  const d = FRONTN.test(base(name)) ? 1 : -1;
  for (let x = H0.a; x <= H0.b; x++) if (isH(R[H0.y][x])) R[H0.y][x] = 'h';      // the band: helmet shade
  let a = T.a, b = T.b, yy = T.y - 1, rows = 0;
  while (b - a >= 2 && yy >= 0 && rows < 3) { put(R, a, yy, 'o'); for (let x = a + 1; x < b; x++) put(R, x, yy, 'H'); put(R, b, yy, 'o'); a++; b--; yy--; rows++; }
  // the tip flops over to the side, the bell hangs off it
  const tx = d > 0 ? b : a;
  put(R, tx - d, yy, 'o'); put(R, tx, yy, 'H'); put(R, tx + d, yy, 'H'); put(R, tx + 2 * d, yy, 'o'); put(R, tx, yy - 1, 'o'); put(R, tx + d, yy - 1, 'o');
  put(R, tx + 2 * d, yy + 1, 'H'); put(R, tx + 3 * d, yy + 1, 'o');
  put(R, tx + 2 * d, yy + 2, GOLD); put(R, tx + 3 * d, yy + 2, GOLD); put(R, tx + 2 * d, yy + 3, GOLDD); put(R, tx + 3 * d, yy + 3, GOLDD);
  return true;
 }
 function blobs(R, test) {
  const h = R.length, w = R[0].length, seen = new Set(), out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   if (!test(R[y][x]) || seen.has(x + ',' + y)) continue;
   const q = [[x, y]], cells = []; seen.add(x + ',' + y);
   while (q.length) { const [cx, cy] = q.pop(); cells.push([cx, cy]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx2 = cx + dx, ny = cy + dy, k = nx2 + ',' + ny; if (!seen.has(k) && test(at(R, nx2, ny))) { seen.add(k); q.push([nx2, ny]); } } }
   out.push(cells);
  }
  return out;
 }
 function mittens(F) {
  pad(F, 1, 1); const R = F.R; let n = 0;
  for (const cells of blobs(R, isG)) {
   if (cells.length < 2) continue;
   const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys);
   for (const [x, y] of cells) R[y][x] = 'G';                                  // one solid mitt, no finger lines
   // the thumb: one cell up + out on the free side
   const free = c => c === '.' || c === 'o';
   if (free(at(R, x0 - 1, y0))) put(R, x0 - 1, y0, 'G'); else if (free(at(R, x1 + 1, y0))) put(R, x1 + 1, y0, 'G'); else if (free(at(R, x0, y0 - 1))) put(R, x0, y0 - 1, 'G');
   // fuzzy cuff: the glove's own cuff (T) next to the mitt turns white
   let cf = 0;
   for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(R, x + dx, y + dy) === 'T') { put(R, x + dx, y + dy, CUFF); cf++; }
   // 1.6 B12 (Charlie: "gloves don't show up on field player"): the small game / far sprites have no glove cuff (T), so the
   // mitt was the same colour + size as a normal glove = invisible. There the sleeve pixel touching the mitt becomes the
   // white fuzzy cuff (1-2 px), so mittens read on every field / box sprite. Kill: window.__rl_no612mitt.
   if (!cf && !Wn.__rl_no612mitt) for (const [x, y] of cells) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) { const c = at(R, x + dx, y + dy); if ((c === 'J' || c === 'j') && cf < 2) { put(R, x + dx, y + dy, CUFF); cf++; } }
   n++;
  }
  return n > 0;
 }
 function feet(R) {   // shoe uppers (the item colour after v601var / the bake): K, plus box 'k'
  const h = R.length, y0 = Math.max(0, h - 7), out = [];
  for (const cells of blobs(R, c => c === 'K' || c === 'k')) if (cells.every(c => c[1] >= y0)) out.push(cells);
  return out;
 }
 function boots(F) {
  const R = F.R; let n = 0;
  for (const cells of feet(R)) {
   const top = Math.min(...cells.map(c => c[1]));
   for (const [x, y] of cells) if (y === top) { const up = at(R, x, y - 1); if (up && up !== '.' && up !== 'o' && up !== 'X') put(R, x, y - 1, FUR); }
   n++;
  }
  return n > 0;
 }
 function elfShoes(F, name) {
  pad(F, 0, 2); const R = F.R, b = base(name), front = FRONTN.test(b), back = BACKN.test(b);
  let n = 0;
  const fs = feet(R); if (!fs.length) return false;
  const cxs = fs.map(cells => cells.reduce((s, c) => s + c[0], 0) / cells.length), mid = (Math.min(...cxs) + Math.max(...cxs)) / 2;
  fs.forEach((cells, i) => {
   const bottom = Math.max(...cells.map(c => c[1])), row = cells.filter(c => c[1] === bottom).map(c => c[0]);
   const d = front ? (cxs[i] < mid ? -1 : 1) : 1;                       // side views face right; front views: toes point out
   const tx = d > 0 ? Math.max(...row) : Math.min(...row);
   if (back) { put(R, tx, bottom - 1, GOLD); n++; return; }
   put(R, tx + d, bottom, 'K'); put(R, tx + d, bottom - 1, 'K'); put(R, tx + 2 * d, bottom - 2, 'K');   // the toe curls up
   put(R, tx + 2 * d, bottom - 3, GOLD);                                                               // the bell
   if (at(R, tx + 2 * d, bottom - 1) === '.') put(R, tx + 2 * d, bottom - 1, 'o');
   n++;
  });
  return n > 0;
 }
 function mods(n, gr) {
  const out = []; if (!gr || Wn.__rl_no610var) return out;
  const hm = BY(gr.helmet), cl = BY(gr.cleats), gl = BY(gr.gloves);
  if (hm && hm.ant610) out.push(['a', F => antlers(F)]);
  if (hm && hm.elf610) out.push(['e', F => elfHat(F, n)]);
  if (gl && gl.mitt610) out.push(['m', F => mittens(F)]);
  if (cl && cl.boot610) out.push(['b', F => boots(F)]);
  if (cl && cl.elfs610) out.push(['s', F => elfShoes(F, n)]);
  return out;
 }
 function variant(n, gr) {
  if (off() || !n || typeof n !== 'string' || n.indexOf('~x610') >= 0 || !RL12.FR[n]) return n;
  const M = mods(n, gr); if (!M.length) return n;
  const v = n + '~x610' + M.map(m => m[0]).join('');
  if (RL12.FR[v]) return v;
  try {
   const f = RL12.FR[n], F = { ax: f[0], ay: f[1], R: f[3].map(r => r.split('')) };
   let any = false;
   for (const m of M) { try { if (m[1](F)) any = true; } catch (e) { fail('mod ' + m[0], e); } }
   RL12.FR[v] = any ? [F.ax, F.ay, f[2], F.R.map(r => r.join(''))] : f;
   LOG.made++;
   return v;
  } catch (e) { fail('variant', e); return n; }
 }
 const anyWorn = () => { const s = STf(); if (!s || !s.inv) return false; for (const k of ['helm_w610antlers', 'helm_w610elf', 'gloves_w610mitt', 'cleats_w610snow', 'cleats_w610elf', 'cleats_w610plow', 'cleats_w610ice']) if ((s.inv[k] | 0) > 0) return true; return false; };
 let ownC = { t: 0, v: false };
 const owned = () => { const t = Date.now(); if (t - ownC.t > 1200) ownC = { t, v: anyWorn() }; return ownC.v; };
 const GC = new WeakMap();
 function gearP(p) { try { if (!p || !p.pl || !V17.gearOfP) return null; const t = performance.now(), c = GC.get(p.pl); if (c && t - c.t < 400) return c.g; const g = V17.gearOfP(p.pl, p._kit); GC.set(p.pl, { t, g }); return g; } catch (e) { return null; } }
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) { const n = F0.apply(this, arguments); try { if (!off() && owned() && p && p.pl) return variant(n, gearP(p)); } catch (e) { fail('f12', e); } return n; };
  for (const fn of ['lobbyFrame', 'vsFrame']) {
   const L0 = Wn[fn];
   if (typeof L0 === 'function') Wn[fn] = function () { const n = L0.apply(this, arguments); try { const pid = Wn.__v17hp; if (!off() && owned() && pid && V17.heroGear) return variant(n, V17.heroGear(pid)); } catch (e) { fail(fn, e); } return n; };
  }
  if (Wn.VAR601 && typeof VAR601.variant === 'function') { const V0 = VAR601.variant; VAR601.variant = function (n, gr) { const r = V0.apply(this, arguments); try { return variant(r, gr); } catch (e) { return r; } }; }
 } catch (e) { fail('wrap', e); }

 /* ================= UGLY SWEATER (a team kit through v445fit, like THE WHALE / THE CROWN) ================= */
 const FK = 'fit610';
 const fGet = () => { try { const v = JSON.parse(localStorage.getItem('rl_' + FK) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
 const fSet = v => { try { localStorage.setItem('rl_' + FK, JSON.stringify(v)); } catch (e) {} };
 const SW = { red: '#c8202a', reds: '#961a22', grn: '#1f7a32', grns: '#155a24', wht: '#f4f4f4' };
 function sweaterFit(rows, A) {
  const h = rows.length, w = rows[0].length, T = {}, isJ = c => c === 'J' || c === 'j';
  let belt = -1; for (let y = 0; y < h; y++) { let j = 0, J = 0; for (const c of rows[y]) { if (c === 'j') j++; else if (c === 'J') J++; } if (j >= 5 && J <= 1) { belt = y; break; } }
  if (belt < 0) { for (let y = h - 1; y >= 0; y--) if (rows[y].some(isJ)) { belt = y - 3; break; } }
  let ty = -1; for (let y = 0; y < h; y++) if (rows[y].filter(isJ).length >= 3) { ty = y; break; }
  const kit = A.kit || {}, team = kit.jersey || '#2c6bd8', teamS = (() => { try { const n = parseInt(team.slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.round(v * .72).toString(16).padStart(2, '0')).join(''); } catch (e) { return team; } })();
  const mid = ty >= 0 && belt > ty ? ty + Math.max(1, Math.floor((belt - ty) / 2)) : -9;
  // 1.6 B29c (Charlie: the sweater's pixels moved when an item was added): the knit / zigzag / snowflake pattern used the
  // cell's spot in the rows, and a gear bake pads the rows, so the pattern slid. It now counts from the torso's left edge
  // and the hem, which padding never moves. Kill: window.__rl_no630sw
  let ox = 0, oy = 0; if (!Wn.__rl_no630sw) { let lo = 1e9; for (let y = Math.max(0, ty); y <= belt && y < h; y++) for (let x = 0; x < w; x++) if (isJ(rows[y][x]) && x < lo) lo = x; if (lo < 1e9) { ox = lo; oy = belt; } }
  for (let y = 0; y < h; y++) for (let x0 = 0; x0 < w; x0++) {
   const c = rows[y][x0]; if (!isJ(c)) continue;
   const k = x0 + ',' + y, x = ((x0 - ox) % 18 + 18) % 18, yy = y - oy + 90;
   if (y > belt) { T[k] = c === 'J' ? team : teamS; continue; }       // shorts keep the team colour
   const tall = belt - ty >= 6;
   if (y === belt) { T[k] = c === 'J' ? SW.grn : SW.grns; continue; }                            // green hem
   if (y === mid) { T[k] = (x % 2) ? SW.grn : SW.wht; continue; }                                 // the zigzag band
   if (tall && (y === mid - 1 || y === mid + 1)) { T[k] = ((x + (y === mid - 1 ? 0 : 1)) % 2) ? SW.wht : SW.red; continue; }
   T[k] = (y !== ty && (x * 3 + yy * 5) % 9 === 0) ? SW.wht : c === 'J' ? SW.red : SW.reds;       // red knit + snowflakes
  }
  return { fit45: 1, T: T };
 }
 const V4 = () => Wn.V445 || null;
 try { if (V4() && V4().FIT) V4().FIT.sweater = { jersey: SW.red, fn: sweaterFit }; } catch (e) { fail('fit', e); }
 const sweaterOwned = () => has(SWEATER);
 const sweaterOn = () => !off() && !Wn.__rl_no610fit && sweaterOwned() && fGet().wear === true;
 function setSweater(on) {
  if (!sweaterOwned()) { try { V17.toast('UGLY SWEATER: WINTER PASS', '#7dff7a'); } catch (e) {} return; }
  fSet({ wear: !!on });
  if (on) { try { const o = JSON.parse(localStorage.getItem('rl_fit45') || 'null'); if (o && o.wear) { o.wear = false; localStorage.setItem('rl_fit45', JSON.stringify(o)); } } catch (e) {} }
  try { V17.toast(on ? 'UGLY SWEATER ON' : 'UGLY SWEATER OFF', '#7dff7a') /* 1.6 B12: short = fits every screen (the long line ran off the left edge) */; } catch (e) {}
 }
 const fitKit = kit => { const k = Object.assign({}, kit, { fit45: 'sweater' }); if (/^(?!rk15)./.test(k.g27 || '')) delete k.g27; return k; };
 try {
  if (Wn.UNI21 && typeof UNI21.gameKits === 'function') {
   const gk0 = UNI21.gameKits;
   UNI21.gameKits = function (user, opp, userHome, mode, meta) {
    const r = gk0.apply(this, arguments);
    try { if (sweaterOn() && !(meta && meta.online) && mode !== 'online' && r && r[0] && !/^rk15/.test(r[0].g27 || '')) r[0] = fitKit(r[0]); } catch (e) { fail('gk', e); }
    return r;
   };
  }
 } catch (e) { fail('gkw', e); }
 const urls = new Map();
 function sweaterUrl(frame, kit) {
  const key = frame + '|' + kit.jersey + kit.helm + kit.trim;
  if (urls.has(key)) return urls.get(key);
  let u = null; try { const c = V4().bakeFit(frame, fitKit(kit), false, 1, {}, false, true); if (c) u = { u: c.toDataURL(), w: c.width }; } catch (e) { fail('url', e); }
  if (urls.size > 40) urls.clear(); urls.set(key, u); return u;
 }
 function teamKit() {
  try { const tid = (Wn.BOX601 && BOX601.lobby && BOX601.lobby() && BOX601.myTeam && BOX601.myTeam()) || (typeof lobbyTeam === 'function' && lobbyTeam()); if (tid && typeof lobbyKit === 'function') return lobbyKit(tid); } catch (e) {}
  return { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' };
 }
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 function lockerBlock() {
  const own = sweaterOwned(), on = sweaterOn(), kit = teamKit();
  const im = own ? sweaterUrl('d8S_idle_R', kit) : null;
  let art = ''; try { const ku = Wn.KIT612 && !Wn.__rl_no612kit && KIT612.url('sweater', kit); if (ku) art = '<img alt="" src="' + ku + '">'; else art = im ?'<img alt="" src="' + im.u + '" style="width:' + im.w * 2 + 'px;image-rendering:pixelated">' : '<img alt="" src="' + ICON[SWEATER](true).toDataURL() + '">'; } catch (e) {}
  return '<div class="sec17 uni2319 fit610sec"><div class="sh17">UGLY SWEATER <span>' + (own ? 1 : 0) + ' / 1</span></div><div class="grid17">' +
   '<button type="button" class="c17 uni17 r2' + (own ? '' : ' lk') + (on ? ' wr17' : '') + '" data-a="x610sw" data-v="1" aria-label="UGLY SWEATER KIT' + (on ? ' (WEARING)' : own ? '' : ' (LOCKED)') + '"><div class="art">' + art + '</div><div class="nm">UGLY SWEATER KIT</div><div class="rr">' + (own ? (on ? 'WEARING' : 'TAP TO WEAR') : 'LOCKED') + '</div>' + (own ? '' : '<small class="wh17">WINTER PASS</small>') + '</button></div></div>';
 }
 function wrapLocker() {
  if (typeof PANEL_RENDER === 'undefined') return;
  const cur = PANEL_RENDER.locker17;
  if (typeof cur !== 'function' || cur.__x610) return;
  const f = function () {
   let h = cur.apply(this, arguments);
   try {
    if (off() || Wn.__rl_no610fit || typeof h !== 'string') return h;
    const m = '<div class="scroll" id="lockList">';
    // 1.6 B12 (Charlie: "ugly sweater shows up twice"): when another add-on re-wraps locker17 this wrapper wraps again and
    // each layer added the block once more - add it only if no layer has added it yet.
    if (h.indexOf('fit610sec') < 0 && h.indexOf('data-a="v17unig" data-v="na" class="on"') >= 0 && h.indexOf(m) >= 0) h = h.replace(m, m + lockerBlock());
   } catch (e) { fail('lock', e); }
   return h;
  };
  for (const k of Object.keys(cur)) f[k] = cur[k];
  f.__x610 = 1; PANEL_RENDER.locker17 = f;
 }
 setInterval(() => { try { wrapLocker(); } catch (e) {} }, 400);
 try {
  if (typeof PANEL_ACT !== 'undefined') {
   PANEL_ACT.x610sw = () => setSweater(!sweaterOn());
   const W45 = PANEL_ACT.v45wear;
   if (typeof W45 === 'function') PANEL_ACT.v45wear = function () { try { if (sweaterOn()) fSet({ wear: false }); } catch (e) {} return W45.apply(this, arguments); };
  }
 } catch (e) { fail('act', e); }

 /* ================= WINTER PASS: the Christmas items fill WINTER ITEM tiles (v601winter tiers hook) ================= */
 // tile index (0-based) -> item; only tiles still to be earned change (what you already got stays as it was)
 const PASS = [[8, 'collar_w610scarf'], [13, 'cleats_w610snow'], [18, 'gloves_w610mitt'], [23, 'helm_w610antlers'], [28, 'helm_w610elf'], [33, 'celly_w610angel'], [43, 'fx_w610burst'],
  [53, 'stick_w610nut'], [63, 'celly_w610sleigh'], [73, 'run_w610chimney'], [83, SWEATER]];
 Wn.W610 = Object.assign(Wn.W610 || {}, {
  PASS: PASS,
  tiers(T, WS) {
   for (const [i, id] of PASS) {
    if (!T[i] || T[i].gift == null || !BY(id)) continue;
    if (WS && WS.gid && WS.gid[i] && (WS.got || 0) > i) continue;   // already earned as a random winter item
    T[i] = { id: id };
   }
  }
 });
 // early pass items an advent door may give (levels 1-25, common / rare): v610advent reads this
 Wn.W610.early = () => { try { const T = Wn.WINTER601 ? WINTER601.tiers() : []; return T.slice(0, 25).map(t => t && t.id).filter(id => id && BY(id) && (BY(id).rar | 0) <= 1); } catch (e) { return []; } };

 /* ================= previews: gear items in the pass preview get our variant (v603gearpv bakes through VAR601.variant) +
    the sweater preview (a team kit, no slot) ================= */
 function sweaterCanvas() {
  const kit = teamKit(), fr = ['d8S_idle_R', 'idle', 'run1'];
  const k = 4, ims = fr.map(n => { try { return V4().bakeFit(n, fitKit(kit), false, 1, {}, false, true); } catch (e) { return null; } }).filter(Boolean);
  const W0 = ims.reduce((s, c) => s + c.width + 4, 4), H0 = Math.max(...ims.map(c => c.height)) + 6;
  const out = document.createElement('canvas'); out.width = W0 * k; out.height = H0 * k; const x = out.getContext('2d'); x.imageSmoothingEnabled = false;
  x.fillStyle = '#2c7639'; x.fillRect(0, 0, out.width, out.height);
  let xx = 4; for (const c of ims) { x.drawImage(c, xx * k, (H0 - 3 - c.height) * k, c.width * k, c.height * k); xx += c.width + 4; }
  out.dataset.pv610 = 'sweater'; out.style.width = Math.min(320, out.width) + 'px'; out.style.maxWidth = '86vw'; out.style.height = 'auto'; out.style.imageRendering = 'pixelated';
  return out;
 }
 Wn.W610.previewCanvas = id => id === SWEATER ? sweaterCanvas() : null;
 document.addEventListener('click', e => {
  try {
   if (off() || !Wn.PASS602) return;
   const el = e.target && e.target.closest && e.target.closest('#w601List .bt17');
   if (!el || e.target.closest('button,[data-a]')) return;
   const T = PASS602.tiersNow(), i = +el.dataset.i602; if (!T || !(i >= 0) || !T[i]) return;
   const id = T[i].id; if (!id) return;
   setTimeout(() => {
    const m = document.querySelector('.pv602'); if (!m) return;
    const c = (Wn.W610.preview && Wn.W610.preview(id)) || (id === SWEATER ? sweaterCanvas() : null);
    if (!c) return;
    const holder = m.querySelector('.cv'); if (holder) { holder.innerHTML = ''; holder.appendChild(c); }
    try { for (const el of m.querySelectorAll('.bx > .c17, .bx > .card17, .bx > div:not(.tt):not(.cv)')) if (el.querySelector && el.querySelector('img,canvas') && !el.contains(c)) el.remove(); } catch (e) {}
   }, 0);
  } catch (x) { fail('pv', x); }
 }, true);

 /* ================= locker tag: ADVENT EXCLUSIVE on the Elf Shoes tile ================= */
 try {
  const st = document.createElement('style');
  st.textContent = '.c17[data-v="cleats_w610elf"] .art{position:relative}.c17[data-v="cleats_w610elf"] .art::after,.c17[aria-label^="ELF SHOES"] .art::after{content:"ADVENT";position:absolute;left:0;right:0;top:0;font-size:6px;line-height:8px;text-align:center;color:#fff;background:#c8202a;border-bottom:1px solid #000;letter-spacing:1px}';
  document.head.appendChild(st);
 } catch (e) {}

 Wn.XMAS610 = { LOG, variant, ICON, HOL, SWEATER, sweaterOn, setSweater, sweaterFit, sweaterCanvas, lockerBlock, fitKit, C };
})();
