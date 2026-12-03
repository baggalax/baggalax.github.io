/* v605spr.js - BAGGA LAX 1.6 B8 (Friday): BOX STICKS, BOX COLLAR, THROAT GUARDS (sprite + gear drawing only)
 * 1) BOX GOALIE STICK (Charlie, device: lobby hero = grey checkered blob over his legs, broken shaft, not the equipped stick)
 *    Cause: every bxgoalie frame carried its own hand-drawn head (7x8 diamond on the front frames, sitting on the right
 *      leg's white pad stripes) and a shaft in body letters ('v', and 'Y'+'X' on the standing front = white/black zigzag).
 *    Fix (at load, on the base frames): old head + shaft are removed (front frames refilled from the mirrored side, the
 *      art is symmetric) and the FIELD goalie's stick is drawn instead: the exact g_idle head (M/m/n) turned upside down,
 *      in line with a straight shaft ('X') that comes out of the glove. Same letters as the field stick, so the equipped
 *      stick's head art, shaft colour, glow, warp/swirl and Good Stick shine all come from the game's own bake. Tape:
 *      the shaft cells next to the throat take the tape colour (the bake only tapes under a right-way-up head).
 *      Frames: stand front/side, kneel front/side/side L, kneel-down kd1-3, run0/1 (dodges + out of crease use these).
 *      Kneel BACK has no visible stick (it is in front of him) - unchanged.
 * 2) BOX SKATER STICK (lobby hero: stick floating right of the glove, glove stretched sideways)
 *    Cause: v603box (B6) moved the lobby shaft one column out and stretched the glove 2 px to reach it.
 *    Fix: bx_lobby0/1 + cage frames: shaft back in the head's column right beside the glove (the field hero's
 *      placement), glove back to its own width. Glow / special sticks follow the cells.
 * 3) BOX COLLAR extra pixel on the LEFT
 *    Cause: items17 bakeGear treats a frame as FRONT only for /^bench|^lobby|^d8[SN]_/; box front frames are bx_..., so
 *      the bake adds the SIDE view's collar shade pixel above the leftmost jersey cell of the collar row.
 *    Fix: on the box front frames that outline cell uses an alias letter with the same colour ('o'), so the side-only
 *      shade is not added. Collar = the neck cells only, symmetric.
 * 4) THROAT GUARD bigger, BEHIND the collar, on field goalies too
 *    Fix: replaces v601var's plate (that one painted over the neck row): the neck row under the chin (the jersey collar /
 *      neckline) stays as it is; the plate hangs below it: 7 wide + a 5 wide darker curve (was 5 + 3), glint on the
 *      left. Any keeper frame, field or box (in game, lobby, GET READY, previews), front + side; back views = strap only.
 * Cache: every box frame and every guard frame is drawn through a '~s605' variant name, so no bake made before this
 *   file loaded can show the old art.
 * Kill switches: window.__rl_no605spr (all), __rl_no605gk, __rl_no605sk, __rl_no605col, __rl_no605thr (set before load).
 * No item ids, storage keys or net messages change. CPU and human players draw the same; online + offline the same.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.SPR605 || typeof RL12 === 'undefined' || !RL12.FR || Wn.__rl_no605spr || Wn.__rl_v124gb) return;
 const FR = RL12.FR;
 const LOG = { err: 0, last: null, gk: [], sk: [], col: [], made: 0, skip: [] };
 const fail = (w, e) => { LOG.err++; LOG.last = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v605spr', w, e); } catch (x) {} };
 const ON = { gk: !Wn.__rl_no605gk, sk: !Wn.__rl_no605sk, col: !Wn.__rl_no605col, thr: !Wn.__rl_no605thr };
 const BY = id => { try { return id && Wn.V17 && V17.BY[id] || null; } catch (e) { return null; } };
 const grid = rows => rows.map(r => (Array.isArray(r) ? r.slice() : String(r).split('')));
 const put = (f, R) => { f[3] = R.map(r => r.join('')); };
 const isHead = c => c === 'M' || c === 'm' || c === 'n';

 /* ---------- private palette letters ---------- */
 const OA = '';                 // outline alias (= 'o')
 const AJ = '', Aj = '';  // jersey alias (kit colour, not counted as jersey by the collar finder)
 const AC = '', Ac = '';  // jersey alias on the uniform accent row (keeps the kit's collar accent)
 const DYN = {}, DC = {};
 let nx = 0xE1B0;
 const C = col => { if (DC[col]) return DC[col]; const c = String.fromCharCode(nx++); DC[col] = c; DYN[c] = col; return c; };
 const mul = (h, f) => { try { const n = parseInt(String(h).slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))))).map(v => v.toString(16).padStart(2, '0')).join(''); } catch (e) { return h; } };
 try {
  const P0 = RL12.palette;
  RL12.palette = function (kit) {
   const p = P0.apply(this, arguments);
   try {
    Object.assign(p, DYN); p[OA] = p.o; p[AJ] = p.J; p[Aj] = p.j;
    const acc = kit && kit.acc; p[AC] = acc || p.J; p[Ac] = acc ? mul(acc, -.2) : p.j;
   } catch (e) {}
   return p;
  };
 } catch (e) { fail('pal', e); }
 // special kits (skeleton, turkey...) recolour by letter: the outline alias asks for 'o', jersey aliases for 'J'/'j'
 try {
  const wrapG = () => {
   const G0 = RL12.g27; if (typeof G0 !== 'function' || G0.__s605) return;
   const G1 = function (kit, ch) { const a = Array.prototype.slice.call(arguments); if (ch === OA) a[1] = 'o'; else if (ch === AJ || ch === AC) a[1] = 'J'; else if (ch === Aj || ch === Ac) a[1] = 'j'; return G0.apply(this, a); };
   G1.__s605 = 1; RL12.g27 = G1;
  };
  wrapG(); setTimeout(wrapG, 1500);
 } catch (e) { fail('g27', e); }

 /* ---------- 1) BOX GOALIE STICK ---------- */
 // the field goalie head (g_idle), relative to the shaft cell under its throat; upside down = dy flipped
 function fieldHead() {
  const F = FR.g_idle; if (!F) return null;
  const R = F[3], cells = [];
  R.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (isHead(r[x])) cells.push([x, y, r[x]]); });
  if (!cells.length) return null;
  const hy = Math.max(...cells.map(c => c[1]));
  const sx = R[hy + 1] ? R[hy + 1].indexOf('X') : -1; if (sx < 0) return null;
  return cells.map(([x, y, ch]) => [x - sx, hy - y, ch]);   // dy 0 = throat row, growing down to the scoop tip
 }
 const GK_FRONT = ['bxgoalie_stand_front', 'bxgoalie_kneel_front', 'bxgoalie_kd1', 'bxgoalie_kd2', 'bxgoalie_kd3'];
 const GK_SIDE = ['bxgoalie_stand_side', 'bxgoalie_run0', 'bxgoalie_run1', 'bxgoalie_kneel_side', 'bxgoalie_kneel_side_L'];
 const SHAFT_L = 2;                                    // visible shaft cells between the glove and the throat
 function gkStick(key, mode, HD) {
  const f = FR[key]; if (!f || f.__s605) return;
  const front = mode === 'front', back = mode === 'back';
  const R = grid(f[3]), h = R.length, w = R[0].length;
  const isStk = c => isHead(c) || c === 'v' || c === 'X' || c === 'Y';
  const stk = []; if (!back) R.forEach((r, y) => r.forEach((c, x) => { if (isStk(c)) stk.push([x, y]); }));
  if (!stk.length && !back) { LOG.skip.push(key + ':nostick'); return; }
  const S = new Set(stk.map(p => p[0] + ',' + p[1]));
  // the glove holding it: glove cells touching a stick cell (back view: the lowest glove on the screen-left side, the
  // same hand that holds it on the front view, seen from behind), then the whole glove blob on those rows
  const near = [];
  if (back) { let yb = -1; R.forEach((r, y) => r.forEach((c, x) => { if ((c === 'G' || c === 'g') && x < w / 2) yb = Math.max(yb, y); })); R.forEach((r, y) => r.forEach((c, x) => { if ((c === 'G' || c === 'g') && x < w / 2 && y >= yb - 1) near.push([x, y]); })); }
  else R.forEach((r, y) => r.forEach((c, x) => { if ((c === 'G' || c === 'g') && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([a, b]) => S.has((x + a) + ',' + (y + b)))) near.push([x, y]); }));
  if (!near.length) { LOG.skip.push(key + ':noglove'); return; }
  const gy0 = Math.min(...near.map(p => p[1])), gy1 = Math.max(...near.map(p => p[1]));
  const sxm = near.reduce((a, p) => a + p[0], 0) / near.length;
  const gl = []; for (let y = gy0; y <= gy1; y++) R[y].forEach((c, x) => { if ((c === 'G' || c === 'g') && Math.abs(x - sxm) <= 4) gl.push(x); });
  const g0 = Math.min(...gl), g1 = Math.max(...gl);     // the glove's span on its rows
  // remove the old stick
  const O = R.map(r => r.slice());
  const adj = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => S.has((x + a) + ',' + (y + b)));
  if (front) {
   // left half + centre first: the mirror cell, else the same column on the nearest row with the same art left of the
   // stick (the pad stripes repeat), else empty. Then the right half mirrors the repaired left half.
   const cx = (w - 1) / 2, sx0 = Math.min(...stk.map(p => p[0])), sig = y => O[y].slice(0, sx0).join('');
   for (const [x, y] of stk) {
    if (x > cx) continue;
    const m = O[y][w - 1 - x];
    if (m && !isStk(m) && x !== cx) { R[y][x] = m; continue; }
    let v = '.';
    for (let d = 1; d < h; d++) { let hit = false; for (const yy of [y - d, y + d]) { if (yy < 0 || yy >= h || sig(yy) !== sig(y)) continue; const c = O[yy][x]; if (!isStk(c) && !S.has(x + ',' + yy)) { v = c; hit = true; break; } } if (hit) break; }
    R[y][x] = v;
   }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   const c = O[y][x], mine = S.has(x + ',' + y);
   if (front) {
    if (x <= (w - 1) / 2) continue;
    if (!mine && !(c === 'o' && adj(x, y))) continue;
    const m = R[y][w - 1 - x];
    R[y][x] = !m || isStk(m) ? '.' : m;
   } else if (mine) {
    if (y >= gy0 && y <= gy1 && x > g0 && x < g1) R[y][x] = O[y][g0] === 'g' || O[y][g1] === 'g' ? 'g' : 'G';
    else if (y === gy1 + 1 && O[y][x - 1] === 'o' && O[y][x + 1] === 'o') R[y][x] = 'o';
    else R[y][x] = '.';
   }
  }
  if (!front) for (let y = gy0; y <= gy1; y++) for (let x = g0 + 1; x < g1; x++) if (O[y][x] === 'o' && adj(x, y)) R[y][x] = O[y].slice(g0, g1 + 1).indexOf('g') >= 0 ? 'g' : 'G';
  // loose outline cells left over from the old shaft's outline
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (R[y][x] === 'o' && O[y][x] === 'o' && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => { const r = R[y + b]; return !r || !r[x + a] || r[x + a] === '.'; })) R[y][x] = '.';
  // place the field stick: shaft straight down from the glove, head upside down at its end
  const dxs = HD.map(c => c[0]), mn = Math.min(...dxs), mx = Math.max(...dxs);
  // throat row: the head's bottom stays on his ground row (f[1]) when it can (no overhang on cards / under the lobby hero),
  // with at least one shaft cell out of the glove
  const mdy = Math.max(...HD.map(c => c[1])), ty = Math.max(gy1 + 2, Math.min(gy1 + 1 + SHAFT_L, f[1] - mdy)), floor = Math.max(f[1], ty + mdy);
  const body = (x, y) => y >= 0 && y < h && x >= 0 && x < w && R[y][x] !== '.';
  let best = null;
  for (const mir of [false, true]) for (let gx = g0 + 1; gx <= g1 - 1; gx++) {
   const lo = gx + (mir ? -mx : mn), hi = gx + (mir ? -mn : mx);
   let sc = (lo < 0 || hi > w - 1) ? 1e6 : 0;
   for (const [dx, dy] of HD) if (body(gx + (mir ? -dx : dx), ty + dy)) sc += 10;
   sc += Math.abs(gx - (g0 + g1) / 2);                   // near the middle of the glove
   if (!best || sc < best.sc) best = { sc, gx, mir };
  }
  if (!best || best.sc >= 1e6) { LOG.skip.push(key + ':nofit'); return; }
  const need = ty + Math.max(...HD.map(c => c[1])) + 1;
  while (R.length < need) R.push(Array(w).fill('.'));
  const free = (x, y) => !back || R[y][x] === '.' || (y === gy1 + 1 && R[y][x] === 'o');   // back view: the stick is in front of him = only where the body doesn't cover it
  for (let y = gy1 + 1; y < ty; y++) if (free(best.gx, y)) R[y][best.gx] = 'X';
  for (const [dx, dy, ch] of HD) { const x = best.gx + (best.mir ? -dx : dx); if (free(x, ty + dy)) R[ty + dy][x] = ch; }
  // dark outline round the head (every box sprite part has one; the white rim vanished on the snow / white pad stripes)
  if (!Wn.__rl_no605gko) { const out = []; R.forEach((r, y) => r.forEach((c, x) => { if (c === '.' && y >= ty && y <= floor && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => R[y + b] && isHead(R[y + b][x + a]))) out.push([x, y]); })); for (const [x, y] of out) R[y][x] = 'o'; }
  put(f, R); f.__s605 = 1;
  LOG.gk.push(key + ':x' + best.gx + (best.mir ? 'L' : 'R') + ':sc' + best.sc);
 }
 if (ON.gk) try {
  const HD = fieldHead();
  if (HD) { for (const k of GK_FRONT) gkStick(k, 'front', HD); for (const k of GK_SIDE) gkStick(k, 'side', HD); if (!Wn.__rl_no605gkb) gkStick('bxgoalie_kneel_back', 'back', HD); }
  else LOG.skip.push('nohead');
 } catch (e) { fail('gk', e); }

 /* ---------- 2) BOX SKATER LOBBY STICK ---------- */
 const SK = ['bx_lobby0', 'bx_lobby1', 'bx_lobby_cg1', 'bx_lobby_cg2', 'bx_lobby_cg3'];
 function skStick(key) {
  const f = FR[key]; if (!f || f.__s605k) return;
  const R = grid(f[3]), h = R.length, w = R[0].length;
  const cnt = {}; R.forEach(r => r.forEach((c, x) => { if (c === 'X') cnt[x] = (cnt[x] || 0) + 1; }));
  const c = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; if (!(c > 0)) return;
  const head = []; R.forEach((r, y) => r.forEach((ch, x) => { if (isHead(ch)) head.push([x, y]); }));
  if (!head.length) return;
  const hc = Math.round((Math.min(...head.map(p => p[0])) + Math.max(...head.map(p => p[0]))) / 2);
  if (hc !== c - 1) { LOG.skip.push(key + ':hc' + hc + 'c' + c); return; }     // only the B6 shifted layout
  let top = -1, bot = -1;
  for (let y = 0; y < h; y++) if (R[y][c] === 'X' || R[y][c] === 'G' || R[y][c] === 'g') { if (top < 0) top = y; bot = y; }
  for (let y = 0; y < h; y++) {
   const ch = R[y][c];
   if (ch === 'X' || ch === 'G' || ch === 'g') R[y][c] = '.';
  }
  for (let y = top; y <= bot; y++) { const ch = R[y][c - 1]; if (ch === '.' || ch === 'G' || ch === 'g') R[y][c - 1] = 'X'; }
  put(f, R); f.__s605k = 1; LOG.sk.push(key + ':' + c + '>' + (c - 1));
 }
 if (ON.sk) try { SK.forEach(skStick); } catch (e) { fail('sk', e); }

 /* ---------- 3) BOX FRONT COLLAR: no side-view shade pixel ---------- */
 function colFix(key) {
  const f = FR[key]; if (!f || f.__s605c) return;
  const R = grid(f[3]);
  const isJ = ch => ch === 'J' || ch === 'j';
  let y = -1; for (let r = 0; r < R.length; r++) if (R[r].filter(isJ).length >= 3) { y = r; break; }
  if (y < 1) return;
  const x0 = R[y].findIndex(isJ);
  if (R[y - 1][x0] === 'o') { R[y - 1][x0] = OA; put(f, R); f.__s605c = 1; LOG.col.push(key + ':' + x0 + ',' + (y - 1)); }
  else LOG.skip.push(key + ':col' + R[y - 1][x0]);
 }
 const FRONTBX = n => /^bx_(lobby|d8[SN]_|bench_cheer)/.test(n) && n.indexOf('~') < 0;
 if (ON.col) try { Object.keys(FR).filter(FRONTBX).forEach(colFix); } catch (e) { fail('col', e); }

 /* ---------- 4) THROAT GUARD: bigger, behind the collar, every goalie frame ---------- */
 function chin(R) { for (let y = R.length - 1; y >= 0; y--) { const xs = []; R[y].forEach((c, x) => { if (c === 'C') xs.push(x); }); if (xs.length >= 3) return { y, a: Math.min(...xs), b: Math.max(...xs) }; } return null; }
 function helmBottom(R) { for (let y = R.length - 1; y >= 0; y--) { const xs = []; R[y].forEach((c, x) => { if (c === 'H' || c === 'h' || c === 'w') xs.push(x); }); if (xs.length >= 3 && y < R.length / 2) return { y, a: Math.min(...xs), b: Math.max(...xs) }; } return null; }
 const isJ = c => c === 'J' || c === 'j';
 // 1.6 B9 (v609thr, Charlie on device): the plate floated on the upper chest (2 rows under the neck, a 1 row gap of jersey),
 //  had a light glint pixel on the LEFT only (lopsided) and looked detached. Now: NO collar = it hangs straight from the
 //  chin / cage bottom (neck row + the row under it, 7 + 5 wide); WITH a collar = the collar keeps the neck row in front, one
 //  row of jersey is left as a gap and the guard is WIDER under it (9 + 7) so the two never touch. Mirror-symmetric, every
 //  cell filled (a cell is only painted when its mirror cell can be too). Kill: window.__rl_no609thr (old plate).
 function plate(R, it, col) {
  if (Wn.__rl_no609thr) return plate0(R, it, col);
  const ch = chin(R);
  if (!ch) return plate0(R, it, col);                    // back view: the strap, as before
  const G1 = C(it.col), GD = C(mul(it.col, -.42));
  const c2 = ch.a + ch.b, h = (ch.b - ch.a) >> 1;           // centre x * 2, half width (2 for the 5 wide neck)
  // 1.6 B30 (Friday, Charlie: field goalie's guard sat across his mouth = the cage's bottom row): no collar = one row lower,
  //  on the neck under the cage. Kill: window.__rl_no631thr (old row).
  const top = col ? ch.y + 2 : (Wn.__rl_no631thr ? ch.y : ch.y + 1), w1 = col ? h + 2 : h + 1, w2 = col ? h + 1 : h;
  if (top + 1 >= R.length) return false;
  const ok = (y, x) => x >= 0 && x < R[y].length && (isJ(R[y][x]) || R[y][x] === 'C' || R[y][x] === 'T' || (!col && y === top && R[y][x] === 'o') || (!col && !Wn.__rl_no631thr && y === top && R[y][x] === 'S'));
  let n = 0;
  const row = (y, w, c) => { const m = c2 >> 1, odd = c2 & 1; for (let d = 0; d <= w; d++) { const xl = m - d, xr = m + odd + d; if (ok(y, xl) && ok(y, xr)) { R[y][xl] = c; R[y][xr] = c; n++; } } };
  row(top, w1, G1); row(top + 1, w2, GD);
  return n > 0;
 }
 function plate0(R, it, col) {
  // the guard is drawn in its own colours (private letters), so the bake's COLLAR (worn at the same time since B8) still
  // lands on the neck row in front of it, and the kit's collar accent is untouched
  const G1 = C(it.col), GL = C(mul(it.col, .55)), GD = C(mul(it.col, -.42));
  const ch = chin(R);
  if (!ch) {                                             // back view: the strap only (the row under the helmet); a collar covers it
   if (col) return false;
   const hb = helmBottom(R); if (!hb) return false;
   const sy = hb.y + 1; if (sy >= R.length) return false;
   let n = 0; for (let x = hb.a; x <= hb.b; x++) if (isJ(R[sy][x])) { R[sy][x] = GD; n++; }
   return n > 0;
  }
  const y2 = ch.y + 2, y3 = ch.y + 3;                    // y1 = ch.y + 1 = the neck row (collar) stays in front
  if (y3 >= R.length) return false;
  const pc = [];
  for (let x = ch.a - 1; x <= ch.b + 1; x++) if (x >= 0 && x < R[y2].length && isJ(R[y2][x])) pc.push(x);   // 7 wide
  if (pc.length < 3) return false;
  for (const x of pc) R[y2][x] = G1;
  R[y2][pc[0]] = GL;                                     // glint (left edge)
  for (let x = ch.a; x <= ch.b; x++) if (x >= 0 && x < R[y3].length && isJ(R[y3][x])) R[y3][x] = GD;   // lower curve, 5 wide
  return true;
 }
 const TAPEL = new Set();                               // tape letters (the Good Stick shine runs over them too)
 // tape on the upside-down box goalie shaft: the shaft cells right above the throat
 function tapeRows(R, tp) {
  const col = C(tp.col); TAPEL.add(col); let n = 0;
  for (let y = 1; y < R.length; y++) R[y].forEach((c, x) => {
   if (c !== 'X') return;
   const below = R[y + 1] && R[y + 1][x];
   if (isHead(below)) { R[y][x] = Wn.TAPE612 && TAPE612.at(tp.col, x, y) !== tp.col ? C(TAPE612.at(tp.col, x, y)) : col; TAPEL.add(R[y][x]); n++; }   // 1.6 B11: striped tape
  });
  return n > 0;
 }

 /* ---------- 5) THROAT GUARD SLOT: saves move the guard out of the collar slot (one time, idempotent) ----------
  * Since B8 the guards are 'throat' slot items (v601neck), so a goalie wears a collar AND a guard. The COLLAR box lists
  * both kinds (like HELMET lists visors) and TAKE OFF clears both. A guard saved in a collar slot moves to the throat
  * slot (only if that one is empty), every store (season, match/team, world, cards). Same storage keys. */
 function migrate() {
  if (Wn.__rl_no605slot || !Wn.V17 || !V17.ST) return 0;
  const S = V17.ST(); if (!S) return 0;
  let n = 0;
  const one = E => { if (!E || typeof E !== 'object') return; for (const pid in E) { const e = E[pid]; if (!e || typeof e !== 'object') continue; const it = e.collar && BY(e.collar); if (it && it.throat601) { if (!e.throat) e.throat = e.collar; delete e.collar; n++; } } };
  one(S.equip); one(S.mequip); one(S.wequip);
  for (const k in (S.tequip || {})) one(S.tequip[k]);
  try { if (Wn.V28 && V28.cardStore) one(V28.cardStore()); } catch (e) {}
  if (n) { try { V17.save(); } catch (e) {} try { if (Wn.V28 && V28.save) V28.save(); } catch (e) {} }
  LOG.moved = (LOG.moved || 0) + n;
  return n;
 }
 try { migrate(); setTimeout(migrate, 2500); } catch (e) { fail('migrate', e); }

 /* ---------- variants (fresh names = fresh bakes) ---------- */
 const base = n => String(n).split('~')[0];
 const isGkName = n => /^bxgoalie_|^g_|^lobby_goalie/.test(base(n));
 const isBox = n => /^bx/.test(base(n));
 function variant(n, gr, keeper) {
  try {
   if (!n || typeof n !== 'string' || !FR[n] || n.indexOf('~s605') >= 0) return n;
   const box = isBox(n), gkn = keeper || isGkName(n);
   const tid = gr && (gr.throat || (gr.collar && BY(gr.collar) && BY(gr.collar).throat601 ? gr.collar : null));   // own slot since B8 (old saves: collar)
   const thr = ON.thr && gkn && tid && BY(tid) && BY(tid).throat601 ? BY(tid) : null;
   const tp = ON.gk && /^bxgoalie_/.test(base(n)) && gr && gr.tape && BY(gr.tape) && BY(gr.tape).col ? BY(gr.tape) : null;
   if (!box && !thr) return n;
   const v = n + '~s605' + (thr ? (Wn.__rl_no609thr ? '.p' : '.p9') + thr.id + (gr.collar ? 'c' : '') : '') + (tp ? '.t' + tp.id : '');
   if (FR[v]) return v;
   const f = FR[n], R = grid(f[3]);
   if (thr) plate(R, thr, !!(gr.collar && BY(gr.collar) && !BY(gr.collar).throat601));
   if (tp) tapeRows(R, tp);
   FR[v] = [f[0], f[1], f[2], R.map(r => r.join(''))];
   LOG.made++;
   return v;
  } catch (e) { fail('variant', e); return n; }
 }
 if (ON.thr) Wn.__rl_no601thr = true;                    // v601var's on-the-neck plate is replaced by the one above
 const GC = new WeakMap();
 function gearP(p) {
  try {
   if (!p || !p.pl || !Wn.V17 || !V17.gearOfP) return null;
   const t = performance.now(), c = GC.get(p.pl);
   if (c && t - c.t < 400) return c.g;
   const g = V17.gearOfP(p.pl, p._kit);
   GC.set(p.pl, { t, g });
   return g;
  } catch (e) { return null; }
 }
 const keeperP = p => { try { return typeof isKeeper === 'function' && !!isKeeper(p); } catch (e) { return false; } };
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) {
   const n = F0.apply(this, arguments);
   try { if (p && p.pl) return variant(n, gearP(p), keeperP(p)); } catch (e) { fail('f12', e); }
   return n;
  };
  for (const fn of ['lobbyFrame', 'vsFrame']) {
   const L0 = Wn[fn];
   if (typeof L0 === 'function') Wn[fn] = function (pos) {
    const n = L0.apply(this, arguments);
    try {
     const pid = Wn.__v17hp, gr = pid && Wn.V17 && V17.heroGear ? V17.heroGear(pid) : null;
     return variant(n, gr, pos === 'G' || isGkName(n));
    } catch (e) { fail(fn, e); }
    return n;
   };
  }
  if (Wn.VAR601 && typeof VAR601.variant === 'function') {   // previews / cards that ask v601var directly
   const V0 = VAR601.variant;
   VAR601.variant = function (n, gr) { const r = V0.apply(this, arguments); return variant(r, gr, isGkName(r)); };
  }
 } catch (e) { fail('wrap', e); }
 /* ---------- 6) GOALIES ON THE BENCH use the goalie sprite (field: lobby goalie, box: box goalie) ----------
  * The bench drew every player with the skater bench frames. A goalie on the bench now stands as his own goalie sprite
  * (front view, with his own gear: stick, guard, collar), the box goalie at 70% so he is as tall as the players beside him. */
 let inB = false, bPl = null;
 const isG = pl => !!pl && pl.pos === 'G';
 try {
  const DB0 = Wn.drawBench, SK0 = Wn.skinOf;
  if (!Wn.__rl_no605bench && typeof DB0 === 'function' && typeof SK0 === 'function') {
   Wn.skinOf = function (p) { if (inB) bPl = p || null; return SK0.apply(this, arguments); };
   Wn.drawBench = function () { inB = true; bPl = null; try { return DB0.apply(this, arguments); } finally { inB = false; bPl = null; } };
   const RD0 = RL12.draw;
   RL12.draw = function (gg, name, x, y, kit, faceRight, opts) {
    if (inB && bPl && kit && typeof name === 'string' && /^bench_(idle|cheer)/.test(name) && isG(bPl)) {
     const pl = bPl; bPl = null;
     try {
      const G0 = typeof game !== 'undefined' ? game : null, box = !!(G0 && G0.box601);
      let n = box ? 'bxgoalie_stand_front' : 'lobby_goalie';
      if (FR[n]) {
       const gr = (Wn.V17 && V17.gearOfP ? V17.gearOfP(pl, kit) : null) || {};
       if (Wn.VAR601 && VAR601.variant) n = VAR601.variant(n, gr) || n; else n = variant(n, gr, true);
       const f = FR[n], c = f && V17.bakeGear(n, kit, !faceRight, (opts && opts.skin) | 0, gr, false, {});
       if (c) {
        const pad = c.pad17 || 0, w = f[3][0].length, ax = faceRight ? f[0] : w - 1 - f[0], X = Math.round(x), Y = Math.round(y), k = box ? .7 : 1;
        const bob = /cheer/.test(name) ? (Math.floor(menuT * 5) % 2) : 0;
        gg.save(); gg.translate(X, Y); gg.scale(k, k);
        if (opts && opts.alpha != null) gg.globalAlpha = opts.alpha;
        gg.drawImage(c, -ax - pad, -f[1] - pad - bob);
        gg.restore(); LOG.bench = (LOG.bench || 0) + 1;
        return;
       }
      }
     } catch (e) { fail('bench', e); }
    }
    return RD0.apply(this, arguments);
   };
  }
 } catch (e) { fail('benchwrap', e); }
 // the game keeps goalies OFF the bench rows (benchWant skips pos G); the one goalie who sits there is an INJURED one
 // (neck shot, injuries) drawn by drawInjured17 with the skater bench frame -> his own goalie sprite + the same injury marks
 const gkBake = (pid, kit, sk) => {
  const G0 = typeof game !== 'undefined' ? game : null, box = !!(G0 && G0.box601), pl = PP(pid);
  let n = box ? 'bxgoalie_stand_front' : 'lobby_goalie'; if (!FR[n]) return null;
  const gr = (Wn.V17 && V17.gearOfP ? V17.gearOfP(pl, kit) : null) || {};
  n = Wn.VAR601 && VAR601.variant ? VAR601.variant(n, gr) || n : variant(n, gr, true);
  const f = FR[n], c = f && V17.bakeGear(n, kit, false, sk, gr, false, { nopad: true });
  return c ? { f, c, k: box ? .7 : 1 } : null;
 };
 try {
  const DI0 = Wn.drawInjured17;
  if (!Wn.__rl_no605bench && typeof DI0 === 'function') Wn.drawInjured17 = function (side, bx, kit) {
   try {
    const list = injSide17(side);
    if (!list.length || !list.some(o => isG(PP(o.pid)))) return DI0.apply(this, arguments);
    const f0 = FR.bench_idle0; if (!f0) return DI0.apply(this, arguments);
    list.forEach((o, i) => {
     const x = side === 'u' ? bx + 80 + i * 11 : bx + 97 + i * 11, y = BENCH_Y, sk = skinOf(PP(o.pid));
     let src, f = f0, k = 1;
     if (isG(PP(o.pid))) { const b = gkBake(o.pid, kit, sk); if (b) { src = b.c; f = b.f; k = b.k; } }
     if (!src) src = RL12.bake('bench_idle0', kit, false, sk);
     const c = injMod17(src, f[1], injKind17(o.j.what), false, 'side605|' + side + '|' + o.pid + '|' + (kit && kit.jersey) + '|' + (f === f0 ? 's' : 'g'));
     scaled12(x, y, () => {
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(Math.round(x) - 4, Math.round(y), 9, 2);
      g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, k); g.drawImage(c, -f[0], -f[1]); g.restore();
     });
    });
    game.inj17 = (game.inj17 || 0) + 1; LOG.inj = (LOG.inj || 0) + 1;
    return list.length;
   } catch (e) { fail('inj', e); return DI0.apply(this, arguments); }
  };
 } catch (e) { fail('injwrap', e); }
 // anything baked from the old art before this file loaded: drop stale variants + the plain sprite cache
 try {
  for (const k of Object.keys(FR)) if (k.indexOf('~') > 0 && k.indexOf('~s605') < 0 && /^bx(goalie_|_lobby|_d8|_bench)/.test(k)) delete FR[k];
  if (RL12.clearCache) RL12.clearCache();
 } catch (e) { fail('purge', e); }
 Wn.SPR605 = { isTape: ch => TAPEL.has(ch), LOG, ON, variant, plate, OA, AJ, Aj, AC, Ac, on: () => !Wn.__rl_no605spr };
})();
