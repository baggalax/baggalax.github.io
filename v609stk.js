/* v609stk.js - BAGGA LAX 1.6 B9 (Friday): BOX STICK IN THE GLOVE (front views: lobby hero, bench, in-game facing the camera).
 * Kill switch: window.__rl_no609stk = true (read at load: the frames are fixed once, before anything is baked).
 * Bug (Charlie, B8 iPhone, box lobby hero): the stick floats to the RIGHT of the body with a gap, not in the glove.
 * Cause: the box front frames (bx_d8S_*, bx_lobby*, bx_bench_cheer*) have broader shoulders, so the right glove sits one
 *   column further in (cols 14-16) than the field frame's (15-17), but the stick (head M/m/n + shaft X) kept the field
 *   column 17: the shaft ran beside the glove with a 1-sprite-px gap (12+ screen px on the big hero).
 * Fix: in those frames the stick pixels move one column left, so the shaft runs through the glove like the field frame
 *   (a stick pixel never overwrites a body pixel; where the glove already is, the glove stays). Side / back frames were
 *   already in the glove and are not touched. Every stick type (glow, Lit, special) is baked from these frames.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.STK609 || Wn.__rl_no609stk || typeof RL12 === 'undefined' || !RL12.FR) return;
 const LOG = Wn.STK609 = { fixed: [], skipped: [] };
 const ST = 'MmnX';
 const RE = /^bx_(d8S_[a-z0-9]+_R|lobby\d|lobby_cg\d|bench_cheer\d)$/;
 function gap(rows) {   // the shaft column right of the glove with nothing between = the bug
  for (const r of rows) { const gi = r.lastIndexOf('G'); if (gi >= 0 && r[gi + 1] === 'X') return true; }
  return false;
 }
 function shift(rows) {
  const g = rows.map(r => r.split(''));
  const src = rows.map(r => r.split(''));
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) if (ST.indexOf(src[y][x]) >= 0) g[y][x] = '.';
  for (let y = 0; y < g.length; y++) for (let x = 0; x < src[y].length; x++) {
   const c = src[y][x]; if (ST.indexOf(c) < 0) continue;
   const nx = x - 1; if (nx < 0) continue;
   const t = g[y][nx];
   if (t === '.' || ST.indexOf(t) >= 0) g[y][nx] = c;   // body / glove pixels stay
  }
  return g.map(r => r.join(''));
 }
 // B20 (Charlie, box lobby hero): after the shift the shaft column runs under the arm's outline pixels between the head and
 //  the glove, so the head floated at the shoulder and the shaft only showed below the glove (2 sticks look, too short).
 //  Fix: in the lobby hero frames only, those outline pixels in the shaft column become shaft (the glove pixels stay = the
 //  stick sits IN the glove). One clean stick, head attached. Kill: window.__rl_no620stkfill.
 function fill(k, rows) {
  if (Wn.__rl_no620stkfill || !/^bx_lobby/.test(k)) return rows;
  const g = rows.map(r => r.split(''));
  const xs = []; for (let y = 0; y < g.length; y++) { const i = g[y].indexOf('X'); if (i >= 0) xs.push([y, i]); }
  if (xs.length < 2) return rows;
  const col = xs[0][1];
  let y0 = -1, y1 = -1;
  for (let i = 1; i < xs.length; i++) if (xs[i][1] === col && xs[i][0] > xs[i - 1][0] + 1) { y0 = xs[i - 1][0]; y1 = xs[i][0]; break; }
  if (y0 < 0) return rows;
  for (let y = y0 + 1; y < y1; y++) if (g[y][col] === 'o') g[y][col] = 'X';
  LOG.filled = (LOG.filled || 0) + 1;
  return g.map(r => r.join(''));
 }
 for (const k of Object.keys(RL12.FR)) {
  if (!RE.test(k)) continue;
  const f = RL12.FR[k]; if (!f || !Array.isArray(f[3])) continue;
  if (!gap(f[3])) { LOG.skipped.push(k); continue; }
  RL12.FR[k] = [f[0], f[1], f[2] ? [f[2][0] - 1, f[2][1]] : f[2], fill(k, shift(f[3]))];
  LOG.fixed.push(k);
 }
})();
