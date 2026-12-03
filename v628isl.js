/* v628isl.js - BAGGA LAX 1.6 B28 (Friday): SAVED BUTTONS HUG THE RIGHT EDGE IN BOTH ORIENTATIONS
 * Bug (Charlie, B27 iPhone, island NOT on the button side): BTB / FAKE / PASS / JUMP drawn out on the field, not at the edge.
 * Cause: EDIT BUTTON LAYOUT saves centres as fractions of W. The default column's right edge depends on the island side
 *  (island right: W - 2; island left: W + ru/2, v614 B15). A layout saved with the island on the right (or opened in the
 *  editor that way) loads with the island on the left ~16 u left of the column = past the field end line, on the field.
 * Fix (kill window.__rl_no628isl, read live): v617 clampR (game + editor load) calls ISL628.snap first: a saved button whose
 *  right edge sits within 6 u of the safe edge (it was at the edge when saved) is re-anchored to THIS orientation's column
 *  edge. Buttons placed anywhere else keep their saved spot. One one-line hunk in v617hud.js clampR.
 * Layout only; field + box; no ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ISL628) return;
 const L = Wn.ISL628 = { n: 0, err: [] };
 L.snap = function (r) {
  try {
   if (Wn.__rl_no628isl || Wn.__rl_v124gb || !r) return r;
   const d = Wn.HUD614 && HUD614.layoutDef ? HUD614.layoutDef() : null; if (!d || !d.s1) return r;
   const col = d.s1.x + d.s1.w; if (!isFinite(col)) return r;
   if (r.x + r.w >= Math.min(col, W - 2) - 6 && r.x + r.w !== col) { L.n++; return { x: col - r.w, y: r.y, w: r.w, h: r.h }; }
  } catch (e) { if (L.err.length < 8) L.err.push(String(e && e.message || e)); }
  return r;
 };
})();
