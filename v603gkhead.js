/* v603gkhead.js - BAGGA LAX 1.6 B6 fix: SMALL GOALIE STICK HEAD ON EVERY BOX GOALIE FRAME (box only).
 * BUG (QA, B6): the standing FRONT box goalie got the approved small upside-down stick head in line with the shaft, but
 *   the SIDE stand, RUN (built from the side stand), KNEEL FRONT and KNEEL SIDE (L + R) frames still carried the big
 *   lobby-goalie head (52-77 head cells vs 41), covering the pads / sticking out past the body. Dodges draw from these
 *   same frames, so they had it too. (KNEEL BACK has no head drawn; the kneel-down frames kd1-3 are already small.)
 * Fix: at load, on those frames only: the big head cells (M/m/n) are cleared (front frames refill the leg from the
 *   mirrored left leg, the art is symmetric), the shaft is carried on along its own slope, and a small head is put at
 *   its end with its bottom on the same floor row: the exact head of the approved stand_front frame on the front kneel,
 *   a 5 x 8 upside-down head (36 cells) on the side frames. Same palette letters, so stick colours / shine still apply.
 * Kill switch: window.__rl_no603gkh = true (before load). No ids/keys/net touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOX603GKH || Wn.__rl_no603gkh || Wn.__rl_v124gb || typeof RL12 === 'undefined' || !RL12.FR) return;
 const LOG = { err: 0, lastErr: null, done: [] };
 const HEAD = /[Mmn]/, SHAFT = /[vXY]/;
 const SIDE = ['.MMM.', 'MmnmM', 'MnmnM', 'MmnmM', 'MnmnM', 'MmnmM', 'MnmnM', '.MMM.'];
 function cells(rows, re) { const o = []; rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (re.test(r[x])) o.push([x, y]); }); return o; }
 // the approved front head, relative to its shaft end (stand_front: shaft end = lowest shaft cell)
 function frontHead() {
  const F = RL12.FR.bxgoalie_stand_front; if (!F) return null;
  const R = F[3], S = cells(R, SHAFT).sort((a, b) => b[1] - a[1] || a[0] - b[0]), e = S[0];
  return cells(R, HEAD).map(([x, y]) => [x - e[0], y - e[1], R[y][x]]);
 }
 function fix(key, mode, FH) {
  const F = RL12.FR[key]; if (!F) return;
  const R = F[3].map(r => r.split('')), H = cells(F[3], HEAD); if (H.length < 45) return;   // already small
  const bottom = Math.max(...H.map(c => c[1]));
  const w = R[0].length;
  for (const [x, y] of H) {
   let ch = '.';
   if (mode === 'front') { const mx = w - 1 - x, m = R[y][mx]; if (m && !HEAD.test(m) && !SHAFT.test(m)) ch = m; }
   R[y][x] = ch;
  }
  const S = cells(R.map(r => r.join('')), SHAFT).sort((a, b) => a[1] - b[1]);
  if (S.length < 2) return;
  const end = S[S.length - 1], ref = S.find(c => c[1] <= end[1] - 2) || S[0];
  const slope = (end[0] - ref[0]) / Math.max(1, end[1] - ref[1]);
  const put = (x, y, ch) => { if (y >= 0 && y < R.length && x >= 0 && x < w) R[y][x] = ch; };
  if (mode === 'front' && FH) {
   const hb = Math.max(...FH.map(c => c[1]));           // rows below the shaft end in the approved head
   const top = bottom - hb;                              // shaft end row so the head's bottom stays on the floor
   let x = end[0], fx = end[0];
   for (let y = end[1] + 1; y <= top; y++) { fx += slope; x = Math.round(fx); put(x, y, R[end[1]][end[0]]); }
   for (const [dx, dy, ch] of FH) put(x + dx, top + dy, ch);
  } else {
   const top = bottom - SIDE.length + 1;
   let fx = end[0], x = end[0];
   for (let y = end[1] + 1; y < top; y++) { fx += slope; x = Math.round(fx); put(x, y, 'v'); }
   x = Math.round(fx);
   SIDE.forEach((r, dy) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') put(x - 2 + i, top + dy, r[i]); });
  }
  F[3] = R.map(r => r.join(''));
  LOG.done.push(key + ':' + H.length + '>' + cells(F[3], HEAD).length);
 }
 try {
  const FH = frontHead();
  fix('bxgoalie_kneel_front', 'front', FH);
  ['bxgoalie_stand_side', 'bxgoalie_run0', 'bxgoalie_run1', 'bxgoalie_kneel_side', 'bxgoalie_kneel_side_L'].forEach(k => fix(k, 'side'));
  try { if (RL12.clearCache) RL12.clearCache(); } catch (e) {}
 } catch (e) { LOG.err++; LOG.lastErr = String(e && e.message || e).slice(0, 160); }
 Wn.BOX603GKH = { LOG: LOG };
})();
