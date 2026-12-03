/* v622alex.js - BAGGA LAX 1.6 B22 (Friday): ALEX TINDALL - PLAIN HAIR, NO HEADSET BLOCKS
 * Bug (Charlie): Alex Tindall (OC crew) has black blocks round his head (card, tile, lobby slot, sideline).
 * Cause: his look (items17 CREW_LOOK, tindal:1) uses acc 'headset': a dark band over the hair, 2x2 black earcups beside the
 *  head and a dark boom mic (B17 v619hs redraw). At 20 px those read as black blobs, not a headset.
 * Fix (kill window.__rl_no622alex, read at load): his look's acc becomes 'plain622', drawn through the V38ART.acc hook with
 *  the headset's other bits only (gold badge + white sheet, same pixels); hair, mustache, coat, colours unchanged. Every
 *  crew art path (V17.icon tile / card / lobby slot / crew scale, sideline crewCanvas18) uses that look. An icon cached
 *  before this file loaded gets the headset pixels cleared in place (they all sit on empty cells outside the hair).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ALEX622 || Wn.__rl_no622alex || Wn.__rl_v124gb) return;
 const L = Wn.ALEX622 = { keys: [], ids: [], fixed: 0, err: [] };
 const CL = Wn.__v38crewLook;
 if (!CL || !Wn.V38ART || typeof V38ART.acc !== 'function') return;
 for (const k of Object.keys(CL)) if (CL[k] && CL[k].tindal && CL[k].acc === 'headset') { CL[k] = Object.assign({}, CL[k], { acc: 'plain622' }); L.keys.push(k); }
 const A0 = V38ART.acc;
 V38ART.acc = function (acc, p, r) {
  if (acc === 'plain622') { r(5, 6, 4, 2, '#ffcc33'); r(12, 8, 2, 4, '#f4f4f4'); return; }
  return A0.apply(this, arguments);
 };
 // headset pixels (crewArt coords, ox 3 / oy 1): all on empty cells round the head
 const HS = [[4, -1, 6, 1], [3, 0, 1, 1], [10, 0, 1, 1], [2, 2, 2, 2], [10, 2, 2, 2], [2, 1, 1, 1], [11, 1, 1, 1], [10, 4, 1, 1], [9, 5, 1, 1]];
 function clean(c) { try { if (!c || c.__alex622 || c.width !== 20) return; const x = c.getContext('2d'); for (const [i, j, w, h] of HS) x.clearRect(3 + i, 1 + j, w, h); c.__alex622 = 1; L.fixed++; } catch (e) { L.err.push(String(e)); } }
 function fixCached() {
  try {
   if (!Wn.V17 || !V17.I) return;
   for (const it of V17.I) if (it && it.crew && L.keys.indexOf(it.look610 || it.crew + '_' + it.rar) >= 0) { if (L.ids.indexOf(it.id) < 0) L.ids.push(it.id); clean(V17.icon(it.id, false)); }
  } catch (e) { L.err.push(String(e)); }
 }
 fixCached();
})();
