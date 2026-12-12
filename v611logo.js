/* v611logo.js - Bagga Lax 1.6 B11 (Friday): FLOOR LOGOS LOOK LIKE GREEN BLOBS
 * Bug (Charlie, iPhone + iPad): the GOOD STICK and BAGGA LAX logos painted on the box rink floor read as "dumb green blobs".
 * Cause: v601rink drawRink() painted the Good Stick round logo shrunk to 20x20 and tinted solid dark green at 22% (all detail
 *   lost = a blob), and BAGGA LAX as two lines of tiny 1x HUD text in the same dark tint: neither looks like the billboards.
 * Fix: both decals are now stencils of the REAL billboard art (ads/bagga-lax.png and ads/gs486-board.png, the same images
 *   the stand boards show): every bright pixel of the board (letters, helmet, round logo) becomes paint, the board background
 *   and its trim stripes are dropped, and the whole thing is laid down in ONE light turf-paint colour at low strength.
 *   Same spots as before (Good Stick left half, Bagga Lax right half, below the centre line), sized to fit between the centre
 *   circle and the zone lines. Drawn inside the rink bake (v606perf), so it costs nothing per frame and sits UNDER the lines.
 *   How (no edits to v601rink): the old 20x20 tinted logo is replaced by an empty canvas, and the old decal text call
 *   (text 'BAGGA' / 'LAX' in the decal tint #1c4f27) is swapped for the two stencils. Outdoor field: has no floor decals.
 * Kill switch: window.__rl_no611logo = true (read live; the old decal comes back on the next rink rebuild).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.LOGO611) return;
 const TINT0 = '#1c4f27', PAINT = '#bfe3c4', ALPHA = 0.36;   // one colour: pale line-paint green, ~36% (reads, never shouts)
 const L = Wn.LOGO611 = { ready: 0, err: [], drawn: 0, PAINT: PAINT, ALPHA: ALPHA };
 // 1.7 (Charlie: 'make the Bagga Lax and Good Stick logos on the box floor actually full colour, just paler, like the Face Off
 // Academy field, so you can see them - not just clear'): the board art keeps its own colours, washed 42% toward white (the
 // FOA floor recipe), laid at 85%. Plus a pale FOA roundel in one corner of the box rink. Kill __rl_no637boxcol (one-colour
 // stencils) / __rl_no637foafloor (no corner FOA)
 const COL = () => !Wn.__rl_no637boxcol;
 const off = () => !!(Wn.__rl_no611logo || Wn.__rl_v124gb);
 // stencil: bright pixels of the board -> PAINT, everything else transparent; cropped to the art's bounding box
 function stencil(src, thr, y0, y1, grow) {
  const img = new Image();
  const o = { c: null };
  img.onload = () => {
   try {
    const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const q = c.getContext('2d'); q.drawImage(img, 0, 0);
    const d = q.getImageData(0, 0, w, h), p = d.data;
    let bx0 = w, by0 = h, bx1 = -1, by1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
     const i = (y * w + x) * 4, on = y >= y0 && y <= y1 && p[i + 3] > 128 && Math.max(p[i], p[i + 1], p[i + 2]) > thr;
     if (on) { if (COL()) { p[i] = Math.round(p[i] + (244 - p[i]) * .42); p[i + 1] = Math.round(p[i + 1] + (248 - p[i + 1]) * .42); p[i + 2] = Math.round(p[i + 2] + (244 - p[i + 2]) * .42); } else { p[i] = 0xbf; p[i + 1] = 0xe3; p[i + 2] = 0xc4; } p[i + 3] = 255; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
     else p[i + 3] = 0;
    }
    if (bx1 < 0) return;
    if (grow) {   // thin pen strokes (Good Stick script) are thickened so they survive the shrink to field size
     const a0 = new Uint8Array(w * h); for (let k = 0; k < w * h; k++) a0[k] = p[k * 4 + 3] ? 1 : 0;
     for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (a0[y * w + x]) continue; let hit = 0;
      for (let dy = -grow; dy <= grow && !hit; dy++) for (let dx = -grow; dx <= grow; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && a0[yy * w + xx]) { hit = 1; break; } }
      if (hit) { const i = (y * w + x) * 4; if (COL()) { p[i] = 0xf4; p[i + 1] = 0xf8; p[i + 2] = 0xf4; } else { p[i] = 0xbf; p[i + 1] = 0xe3; p[i + 2] = 0xc4; } p[i + 3] = 255; } }
     bx0 = Math.max(0, bx0 - grow); by0 = Math.max(0, by0 - grow); bx1 = Math.min(w - 1, bx1 + grow); by1 = Math.min(h - 1, by1 + grow);
    }
    q.putImageData(d, 0, 0);
    const o2 = document.createElement('canvas'); o2.width = bx1 - bx0 + 1; o2.height = by1 - by0 + 1;
    o2.getContext('2d').drawImage(c, bx0, by0, o2.width, o2.height, 0, 0, o2.width, o2.height);
    o.c = o2; L.ready++;
   } catch (e) { L.err.push(String(e).slice(0, 120)); }
  };
  img.src = src;
  return o;
 }
 const BL = stencil('ads/bagga-lax.png?v=4002', 110, 12, 88);   // BAGGA LAX board: helmet + letters (trim stripe dropped)
 const GS = stencil('ads/gs486-board.png', 100, 4, 91, 2);          // Good Stick board: round logo + script (trim lines dropped)
 // the old tinted 20x20 logo -> an empty canvas (v601rink only builds its own when __dec601 is unset)
 let blank = null;
 try { blank = document.createElement('canvas'); blank.width = blank.height = 1; } catch (e) {}
 function syncBlank() {
  try {
   if (off()) { if (Wn.__dec601 === blank) Wn.__dec601 = undefined; }
   else if (Wn.__dec601 !== blank) Wn.__dec601 = blank;
  } catch (e) {}
 }
 syncBlank();
 const DW = 44;   // decal width (field units): centre circle edge ~19 .. zone line ~72 from MIDX, decal centred at +-52
 function put(o, cx, cy) {
  if (!o.c) return;
  const w = DW, h = Math.round(DW * o.c.height / o.c.width * 10) / 10;
  g.drawImage(o.c, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
 }
 const T0 = Wn.text;
 if (typeof T0 === 'function') {
  Wn.text = function (s, x, y, sc, col) {
   if (col === TINT0 && (s === 'BAGGA' || s === 'LAX') && !off()) {
    syncBlank();
    if (s === 'LAX') return;
    try {
     // caller: text('BAGGA', MIDX + 52, dy0 + 5) inside g.save()/globalAlpha .22 ; Good Stick sits at MIDX - 52
     g.save(); g.globalAlpha = COL() ? .85 : ALPHA; g.imageSmoothingEnabled = true;
     const cy = y + 4;
     put(GS, x - 104, cy); put(BL, x, cy);
     if (!Wn.__rl_no637foafloor && Wn.FOA636L && FOA636L.drawPale && !Wn.__x636force) try {   // the FOA corner (top right, by the goal line)
      const gx = typeof GX !== 'undefined' ? GX : x + 120, ft = typeof FT !== 'undefined' ? FT : 20, w0 = 15;
      g.globalAlpha = .85; FOA636L.drawPale(g, 'r', null, Math.round(gx - 4 - w0), Math.round(ft + 6), w0, .42);
     } catch (e) {}
     g.restore(); L.drawn++;
    } catch (e) { if (L.err.length < 10) L.err.push(String(e).slice(0, 120)); }
    return;
   }
   if (col === TINT0 && (s === 'BAGGA' || s === 'LAX')) syncBlank();
   return T0.apply(this, arguments);
  };
 }
})();
