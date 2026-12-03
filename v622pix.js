/* v622pix.js - BAGGA LAX 1.6 B22 (Friday): STRAY WHITE PIXEL BY THE BOX LOBBY HERO'S CHIN
 * Bug (Charlie, B21 box lobby): a white sprite pixel left of the grey chin bar, outside the helmet outline.
 * Cause: v605spr (B8) writes a private alias letter (OA, U+E1A0 = outline 'o') into the box FRONT frames' collar row, so the
 *  items17 gear bake does not add the side-view collar shade. The alias colour is only added to the RL12.palette WRAPPER.
 *  RL12.bake (sprites12) uses its own internal palette(): it has no colour for the alias, the canvas keeps the PREVIOUS
 *  fillStyle and that cell takes the colour of the last pixel drawn before it (the white stick head on the row above).
 *  The lobby hero is baked through RL12.bake (lobbyBake0), so it showed. Same for any private letter (v605 J/j aliases,
 *  v610 DYN colours) baked through RL12.bake.
 * Fix (kill __rl_no622pix, read live): around RL12.bake, every cell whose letter the internal palette does not know
 *  (private-use letters, code > 127) is repainted on a copy with the colour RL12.palette (the wrapped one) gives it, i.e.
 *  the outline colour for OA. Frames, ids, keys, gear bakes: unchanged. Only canvases with such cells are copied (cached).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PIX622 || typeof RL12 === 'undefined' || typeof RL12.bake !== 'function' || !RL12.FR) return;
 const L = Wn.PIX622 = { fixed: 0, err: [] };
 const cells = {};   // frame name -> [[q, r, ch]] of private letters (null = none)
 function priv(name) {
  if (cells[name] !== undefined) return cells[name];
  const f = RL12.FR[name]; let out = null;
  try { const rows = f && f[3]; if (rows) for (let r = 0; r < rows.length; r++) { const row = rows[r]; for (let q = 0; q < row.length; q++) { const ch = row[q]; if (ch.charCodeAt(0) > 127) (out || (out = [])).push([q, r, ch]); } } } catch (e) {}
  cells[name] = out; return out;
 }
 const done = new WeakMap();
 const B0 = RL12.bake;
 RL12.bake = function (name, kit, flip, skin) {
  const c = B0.apply(this, arguments);
  if (Wn.__rl_no622pix || !c || !kit) return c;
  try {
   const P = priv(name); if (!P) return c;
   const hit = done.get(c); if (hit) return hit;
   const pal = RL12.palette(kit, skin) || {};
   const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
   const x = o.getContext('2d'); x.putImageData(c.getContext('2d').getImageData(0, 0, c.width, c.height), 0, 0);   // not drawImage: v590stick hooks it
   let n = 0;
   for (const [q, r, ch] of P) { const col = pal[ch]; if (!col) continue; x.clearRect(flip ? c.width - 1 - q : q, r, 1, 1); x.fillStyle = col; x.fillRect(flip ? c.width - 1 - q : q, r, 1, 1); n++; }
   for (const k in c) { try { if (Object.prototype.hasOwnProperty.call(c, k)) o[k] = c[k]; } catch (e) {} }   // keep tags (pad17 ...)
   done.set(c, o); if (n) L.fixed++;
   return o;
  } catch (e) { if (L.err.length < 10) L.err.push(String(e && e.message || e)); return c; }
 };
})();
