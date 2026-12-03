/* v624isl.js - BAGGA LAX 1.6 B24 (Friday): BUTTONS STAY WHERE THE LAYOUT PUTS THEM (DYNAMIC ISLAND, BOTH SIDES)
 * Bug (Charlie, iPhone with a Dynamic Island, BOX): FAKE sat in the MIDDLE of the screen; he never put it there.
 * Cause: island on the LEFT (phone turned so the island is left) frees the right inset, so the default column runs out to
 *  W + ru/2 (v614 layout0, B15). EDIT BUTTON LAYOUT saves centres as fractions of W, but the game reads them back through
 *  v617 clampR, which clamps every saved button to x <= W - 1 - w (the safe edge, not the column edge). The saved column
 *  was pushed ~16 u left onto the box net zone, and v619boxnet then "rescued" BTB / FAKE to the left of the net = mid-screen
 *  (editor showed them on the right). Island on the right: no shift (column edge = W - 2). Also the editor built the default
 *  stack with the menu's full bottom safe lift (dy) while games use the lower in-play lift (v582hud), so the editor's
 *  defaults sat 5-6 u higher than in the game.
 * Fix (kill window.__rl_no624isl, read live):
 *  1) v617 clampR / clampC (editor drag) clamp to the island-safe column edge (ISL624.xr = right edge of the default
 *     column for this orientation, never less than W - 1): a saved spot lands exactly where it was saved; the island
 *     still keeps defaults clear and buttons stay on screen. Two one-line hunks in v617hud.js call ISL624.xr.
 *  2) While EDIT BUTTON LAYOUT is open, the column / X / bottom row lift (sa2403Dy for the bottom H edge) uses the in-play
 *     value, so the editor preview = the real game.
 * Field + box, island left + right, online + offline (layout only). No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ISL624) return;
 const killed = () => !!(Wn.__rl_no624isl || Wn.__rl_v124gb);
 const L = Wn.ISL624 = { err: [], n: 0 };
 L.xr = function (def) {
  if (killed()) return def;
  try { const d = Wn.HUD614 && HUD614.layoutDef ? HUD614.layoutDef() : null; if (d && d.s1) { const e = d.s1.x + d.s1.w; if (isFinite(e) && e > def) { L.n++; return e; } } } catch (e) { if (L.err.length < 8) L.err.push('xr ' + e.message); }
  return def;
 };
 // 3) box game + SAVED layout: v619boxnet's wide zone (net + crease + tap circles) moved buttons that sat clear of the net
 //  (the island-left column edge is right beside it) to the left of the net = mid-screen. Saved spots now follow the same
 //  rule as the default stack (v620lay): only a button really ON the net steps just left of it (the editor shows the same).
 const ovl = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
 const custom = () => { try { return !!localStorage.getItem('rl_btnlay617'); } catch (e) { return false; } };
 try {
  const B7 = Wn.BTN617;
  if (B7 && typeof B7.apply === 'function' && Wn.LAY620 && LAY620.netReal) {
   const AP = B7.apply;
   B7.apply = function (d, m, isBox) {
    if (killed() || !isBox || Wn.__rl_no619net || Wn.__rl_no620lay || !custom()) return AP.apply(this, arguments);
    const prev = Wn.__rl_no619net; Wn.__rl_no619net = true;
    let o; try { o = AP.apply(this, arguments); } finally { Wn.__rl_no619net = prev; }
    try { const z = LAY620.netReal(); if (z && o && o !== d) { const mp = new Map(); for (const k of ['s1', 's2', 's3', 's4', 's5']) { const r = o[k]; if (!r || r.x < -900) continue; if (mp.has(r)) { o[k] = mp.get(r); continue; } if (ovl(r, z)) { const nr = Object.assign({}, r, { x: Math.max(1, z.x - r.w - 2) }); mp.set(r, nr); o[k] = nr; L.nudge = (L.nudge | 0) + 1; } else mp.set(r, r); } } } catch (e) { if (L.err.length < 8) L.err.push('ap ' + e.message); }
    return o;
   };
  }
 } catch (e) { L.err.push('ap0 ' + e.message); }
 try {
  const E = Wn.EDBG621;
  if (E && typeof E.place === 'function') {
   const P0 = E.place;
   E.place = function (r, ED) {
    const o = P0.apply(this, arguments);
    try { if (!killed() && o === r && E.box && E.on() && ED && (ED.custom || ED.moved || custom())) { const z = E.net[(ED.tab === 'D' ? 'D' : 'O') + off.width + 'x' + off.height]; if (z && ovl(r, z)) return Object.assign({}, r, { x: Math.max(1, z.x - r.w - 2) }); } } catch (e) {}
    return o;
   };
  }
 } catch (e) { L.err.push('pl ' + e.message); }
 let inEd = 0;   // edOpen builds the defaults before it sets ED.open
 try { if (Wn.HUD617 && typeof HUD617.edOpen === 'function') { const EO = HUD617.edOpen; HUD617.edOpen = function () { inEd++; try { return EO.apply(this, arguments); } finally { inEd--; } }; } } catch (e) { L.err.push('eo ' + e.message); }
 const D0 = Wn.sa2403Dy;
 if (typeof D0 === 'function') Wn.sa2403Dy = function (y, hh) {
  try {
   if (!killed() && Wn.HUD617 && (HUD617.ED && HUD617.ED.open || inEd > 0) && Math.abs(y + hh - H) < .01) {
    const s = sa2403(); if (!s || !(s.db > 0)) return 0;
    let db = s.db; if (!Wn.__rl_no582low && s.b > 21 && typeof SCALE === 'number' && SCALE > 0) db = Math.max(0, s.db - (s.b - 21) / SCALE);
    return db > 0 ? Math.max(0, Math.ceil(y + hh - (H - db))) : 0;
   }
  } catch (e) { if (L.err.length < 8) L.err.push('dy ' + e.message); }
  return D0.apply(this, arguments);
 };
})();
