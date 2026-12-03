/* v626davyfeet.js - BAGGA LAX 1.6 B26 (Friday): DAVY JONES (FLYING DUTCHMAN) UNI - FEET + CLEATS DRAW NORMALLY
 * Bug (Charlie): on the Flying Dutchman uni (ranked uni 'davy') the player's feet are missing and cleats/shoes don't show.
 * Cause: 1) v590uni's per-pixel Davy recolour (RL12.g27, every body + pose: field, box, dodges, tiles, cards) paints the
 *   shoe cells K/k '#0c0e0d' - the same black as the sprite outline, so the feet vanish. 2) The lobby hero / bench /
 *   goalie use the approved djF art (v590stick davyArt), whose boots are an outline with an EMPTY inside: the floor shows
 *   through. Cleats only showed when an item differed from that black plain bake.
 * Fix: 1) on the Davy kit the shoe cells (K, k) are not recoloured: they take the normal shoe colour, or the equipped
 *   cleats (items17 bakeGear already lets cleats win). Every other Davy pixel is unchanged.
 *   2) after a big Davy art draw (lobby), the player's own feet rows (the bottom 3 solid rows of the normal bake: socks,
 *   shoes / cleats, sole outline) are drawn on top in place, so the boots are filled and cleats show.
 * Kill switch: window.__rl_no626davyfeet. No ids, storage keys or net messages touched.
 */
(function () {
 'use strict';
 const W = window;
 if (W.DAVY626 || typeof RL12 === 'undefined') return;
 const L = W.DAVY626 = { px: 0, feet: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const ko = () => !!(W.__rl_no626davyfeet || W.__rl_v124gb);
 // 1) shoe cells keep the normal shoe / cleats colour
 try {
  const G0 = RL12.g27;
  if (typeof G0 === 'function') RL12.g27 = function (kit, ch) {
   if (kit && kit.g27 === 'rk15davy' && (ch === 'K' || ch === 'k') && !ko()) { L.px++; return null; }
   return G0.apply(this, arguments);
  };
 } catch (e) { fail('g27', e); }
 // bakes made before this file loaded (late loader: the menu may already be up) are dropped once so they rebake
 try { if (RL12.clearCache) RL12.clearCache(); } catch (e) { fail('cc', e); }
 // 2) lobby art: feet rows from the normal bake on top
 const FEET = new WeakMap();
 function feetOf(img) {
  let f = FEET.get(img); if (f !== undefined) return f; f = null;
  try {
   const w = img.width, h = img.height, d = img.getContext('2d').getImageData(0, 0, w, h).data;
   let yb = -1;
   for (let y = h - 1; y >= 0 && yb < 0; y--) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 200) { yb = y; break; }
   if (yb >= 2) {
    const y0 = yb - 2, c = document.createElement('canvas'); c.width = w; c.height = 3; c.__rk15k = 'none626';
    const x2 = c.getContext('2d'), id = x2.createImageData(w, 3);
    for (let y = y0; y <= yb; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 200) { const j = ((y - y0) * w + x) * 4; id.data[j] = d[i]; id.data[j + 1] = d[i + 1]; id.data[j + 2] = d[i + 2]; id.data[j + 3] = d[i + 3]; } }
    x2.putImageData(id, 0, 0);
    f = { c: c, y0: y0 };
   }
  } catch (e) { fail('feet', e); }
  FEET.set(img, f); return f;
 }
 const hook = D0 => function (img) {
   const r = D0.apply(this, arguments);
   try {
    if (!ko() && img && img.__rk15k === 'davy' && img.tagName === 'CANVAS' && img.width <= 64 && !W.__rl_no597davy) {
     const a = arguments, n = a.length;
     let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw, dh;
     if (n === 3) { dx = a[1]; dy = a[2]; dw = sw; dh = sh; }
     else if (n === 5) { dx = a[1]; dy = a[2]; dw = a[3]; dh = a[4]; }
     else if (n === 9) { sx = a[1]; sy = a[2]; sw = a[3]; sh = a[4]; dx = a[5]; dy = a[6]; dw = a[7]; dh = a[8]; }
     else return r;
     if (sw > 0 && sh > 0 && dw / sw >= 2) {   // only the big lobby draws use the Davy art (v590stick davyDraw: scale >= 2)
      const f = feetOf(img);
      if (f && f.y0 + 3 > sy && f.y0 < sy + sh) {
       const ky = dh / sh, y0 = Math.max(f.y0, sy), y1 = Math.min(f.y0 + 3, sy + sh);
       D0.call(this, f.c, sx, y0 - f.y0, sw, y1 - y0, dx, dy + (y0 - sy) * ky, dw, (y1 - y0) * ky);
       L.feet++;
      }
     }
    }
   } catch (e) { fail('draw', e); }
   return r;
  };
 try {
  const P = CanvasRenderingContext2D.prototype; P.drawImage = hook(P.drawImage);
  // the main buffer's context carries its own drawImage (v473safe), wrapped by v590stick the same way
  try { if (typeof off !== 'undefined' && off.getContext) { const gx = off.getContext('2d'); if (Object.prototype.hasOwnProperty.call(gx, 'drawImage')) gx.drawImage = hook(gx.drawImage); } } catch (e) { fail('gx', e); }
 } catch (e) { fail('wrapDI', e); }
})();
