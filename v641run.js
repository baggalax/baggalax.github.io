/* v641run.js - BAGGA LAX 1.6.2 (Friday): RUNNING FROM THE FRONT / BACK / DIAGONALS
 * Charlie: "make running look better from the front and back angles ... arms, legs and hips the way a normal lacrosse player
 *  would, fluently" - without changing how the player looks.
 * The 8-way legs are built by v442anim (d8Legs / d8Frame); 1.6.2 changes there (same kill switch):
 *  - knee drive: at the top of each stride the knee comes up toward the camera (thigh below the hem, shoe right under the knee),
 *    3 px of lift instead of 2, and it comes down over 2 frames instead of dropping;
 *  - hips: at the top of each stride the whole player sits one pixel over the planted foot.
 * This file adds the running cradle for those views: the gloves pump one pixel with the stride and the stick head rocks
 *  two pixels side to side (used by v442's drawHandStick hook through RUN641.sway).
 * Only legs / hands / stick move: helmet, face, jersey, numbers, colours and frame sizes are unchanged.
 * Kill switch: window.__rl_no641run (live; RUN641.use(false/true) also flushes the built frames for testing).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.RUN641) return;
 const off = () => !!(Wn.__rl_no641run || Wn.__rl_v124gb);
 const RX = /^(bx_)?d8(S|N|SE|NE)_(run|cr|prun|pcr)(\d)_(L|R)$/;
 const SW = [[2, -1], [0, 1], [-2, -1], [0, 1]];
 function sway(name) {
  if (off() || typeof name !== 'string') return null;
  const m = RX.exec(name.split(/[\^~@]/)[0]);
  if (!m || m[3] === 'pcr') return null;
  return SW[+m[4] & 3];
 }
 function use(on) {
  Wn.__rl_no641run = !on;
  try { const FR = RL12.FR; for (const k of Object.keys(FR)) if (k.indexOf('~d') > 0) delete FR[k]; } catch (e) {}
  try { noStick12.clear(); } catch (e) {}
 }
 /* FRONT FACE (Charlie: "one eye is a pixel wider" / "the cage right side and left side aren't the same, compare the whole face to
    lobby"). The face art is symmetric, but players are drawn at a non-whole scale (about 2.4 screen px per sprite pixel), so the
    browser makes some face columns 2 px and others 3 px wide in no particular order: one eye fat, one thin, the cage lopsided.
    Fix: right after a player's body is drawn, the face block (brim row to chin bar, 11 columns) is drawn again from the same sprite
    pixels, with column widths that mirror left/right (the extra pixels go to the cage / skin, then the outline, never to the eyes, so the
    outline stays thin and both eyes are the small size) - inside exactly the same screen box. Same mask, same colours, same size; just even, like the lobby. */
 const EYES = new WeakMap;
 function eyesOf(img) {
  if (EYES.has(img)) return EYES.get(img);
  let out = null;
  try {
   const w = img.width, h = img.height;
   if (w > 0 && w <= 64 && h > 0 && h <= 64) {
    const d = img.getContext('2d').getImageData(0, 0, w, h).data;
    const px = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return -1; const i = (y * w + x) * 4; return d[i + 3] < 200 ? -1 : (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; };
    for (let y = 0; y < h && !out; y++) for (let x = 0; x + 8 < w; x++) {
     const c = px(x, y), e = px(x + 2, y);
     if (c < 0 || e < 0 || c === e) continue;
     if (px(x + 4, y) === c && px(x + 8, y) === c && px(x + 6, y) === e && e === 0x0d0d0d &&
         px(x + 1, y) === px(x + 3, y) && px(x + 5, y) === px(x + 7, y) && px(x + 1, y) !== c && px(x + 1, y) !== e) {
      // the face block: 11 columns (outline to outline of the eye row), brim row above the eyes down to the chin bar
      const x0 = x - 1, y0 = Math.max(0, y - 2), y1 = Math.min(h - 1, y + 2), cells = [];
      for (let r = y0; r <= y1; r++) { const row = []; for (let q = 0; q < 11; q++) { const v = px(x0 + q, r); row.push(v < 0 ? null : '#' + ('00000' + v.toString(16)).slice(-6)); } cells.push(row); }
      out = { x0: x0, y0: y0, cells: cells };
      break;
     }
    }
   }
  } catch (e) { out = null; }
  EYES.set(img, out);
  return out;
 }
 // 11 mirrored column widths that add up to `total`; the eye columns (3 and 7) get the smaller width
 const ORDER = [ [ 1, 9 ], [ 2, 8 ], [ 4, 6 ], [ 0, 10 ] ];   // extra pixels go to the cage / skin first, the black outline last, the eyes never
 function widths(total) {
  const base = Math.floor(total / 11); let rem = total - base * 11; const W = Array(11).fill(base);
  if (rem & 1) { W[5]++; rem--; }
  for (const [ a, b ] of ORDER) { if (rem < 2) break; W[a]++; W[b]++; rem -= 2; }
  if (rem >= 2) { W[3]++; W[7]++; }
  return W;
 }
 function paint(g2, F, dx, dy, T) {
  const L = Math.round(T.a * (dx + F.x0) + T.e), R = Math.round(T.a * (dx + F.x0 + 11) + T.e), W = widths(R - L);
  g2.save(); g2.setTransform(1, 0, 0, 1, 0, 0);
  F.cells.forEach((row, i) => {
   const top = Math.round(T.d * (dy + F.y0 + i) + T.f), bot = Math.round(T.d * (dy + F.y0 + i + 1) + T.f);
   let x = L;
   for (let q = 0; q < 11; q++) { if (row[q]) { g2.fillStyle = row[q]; g2.fillRect(x, top, W[q], bot - top); } x += W[q]; }
  });
  g2.restore();
 }
 function spyEyes(g2, fn) {
  if (Wn.__rl_no641eyes || !g2 || g2.__eye641) return fn();
  const di = g2.drawImage;
  g2.__eye641 = true;
  g2.drawImage = function (img, dx, dy) {
   const r = di.apply(this, arguments);
   try {
    if (arguments.length === 3 && img && img.getContext) {
     const ey = eyesOf(img);
     if (ey) { const T = this.getTransform(); if (T.b === 0 && T.c === 0 && T.a > 1 && T.d > 1 && T.a < 6) paint(this, ey, dx, dy, T); }
    }
   } catch (e) {}
   return r;
  };
  try { return fn(); }
  finally {
   delete g2.drawImage; g2.__eye641 = false;
   if (g2.drawImage !== di) g2.drawImage = di;
  }
 }
 for (const nm of [ 'drawPlayer12', 'drawDodger12' ]) {
  const F = Wn[nm];
  if (typeof F === 'function') Wn[nm] = function () { const self = this, args = arguments; return spyEyes(typeof g !== 'undefined' ? g : null, () => F.apply(self, args)); };
 }
 const FACE_N = 0;
 Wn.RUN641 = { sway: sway, use: use, face: FACE_N };
})();
