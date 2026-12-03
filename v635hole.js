/* v635hole.js - BAGGA LAX 1.6 B31 (Friday): A SHOT CIRCLE UNDER A BUTTON STILL TAKES THE TAP.
 * Charlie (Dec 3): up close, tapping a shot circle sometimes does nothing.
 * Cause: close to the cage the crease circles sit under the button column (e.g. BTB); the DOM button over the canvas took
 *  the tap, so SHOT26 never saw it (and the button only armed itself).
 * Fix: while the crease circles are up, a shot-column button that covers a circle lets touches through to the canvas, and
 *  v620tap's canvas path gives them back to that button - except a touch ON a circle, which is the game's (shot / fake
 *  exactly as anywhere else). The rest of the button works as before. Holes go away the moment the circles do. Same on phone, iPad, field, box, online.
 * Kill: window.__rl_no635hole (read live).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.HOLE635) return;
 const SH = Wn.SHOT26;
 if (!SH || typeof Wn.render !== 'function') return;
 const L = { holes: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 8) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 120)); };
 let st = null, cur = '';
 function setCss(t) { if (t === cur) return; cur = t; try { if (!st) { st = D.createElement('style'); st.id = 'hole635'; D.head.appendChild(st); } st.textContent = t; L.holes++; } catch (e) { fail('css', e); } }
 function clear() { setCss(''); }
 function live() {
  try { return !Wn.__rl_no635hole && screen === 'live' && typeof canShoot === 'function' && canShoot() && SH.circlesOn() && SH.inTap(); } catch (e) { return false; }
 }
 // a button over a live circle lets touches through to the canvas (CSS rule by data-k, so a rebuilt button keeps it);
 // v620tap then gives a canvas touch on the button's area to the button, unless it is on a circle (inHole) -> the shot
 function tick() {
  if (!live()) { if (cur) clear(); return; }
  const c = (typeof cv !== 'undefined' && cv) || D.querySelector('canvas'); if (!c) return;
  const r = c.getBoundingClientRect(); if (!r.width || !r.height) return;
  const sx = r.width / W, sy = r.height / H, rad = (SH.CFG.circR + 3) * Math.min(sx, sy);
  const pts = SH.circles().map(q => [r.left + (q.x - camX) * sx, r.top + q.y * sy]);
  const ks = [];
  for (const e of D.querySelectorAll('#ui .hb')) {
   const k = String(e.dataset.k || ''); if (!/^live\|[a-z]+614$/.test(k)) continue;
   const b = e.getBoundingClientRect(); if (!b.width) continue;
   if (pts.some(p => p[0] + rad > b.left && p[0] - rad < b.right && p[1] + rad > b.top && p[1] - rad < b.bottom)) ks.push(k);
  }
  setCss(ks.map(k => '#ui .hb[data-k="' + k + '"]{pointer-events:none!important}').join(''));
 }
 function inHole(x, y) {   // v620tap: a canvas touch on a live circle is the game's, not the column button's
  try {
   if (!live()) return false;
   const c = (typeof cv !== 'undefined' && cv) || D.querySelector('canvas'); const r = c.getBoundingClientRect(); const sx = r.width / W, sy = r.height / H, rad = (SH.CFG.circR + 3) * Math.min(sx, sy);
   return SH.circles().some(q => Math.hypot(x - (r.left + (q.x - camX) * sx), y - (r.top + q.y * sy)) <= rad);
  } catch (e) { return false; }
 }
 const R0 = Wn.render;
 Wn.render = function () { const out = R0.apply(this, arguments); try { tick(); } catch (e) { fail('tick', e); } return out; };
 Wn.HOLE635 = { L: L, tick: tick, clear: clear, inHole: inHole };
})();
