/* v603boxgkd.js - BAGGA LAX 1.6 B6: BOX GOALIE DODGE ANIMATIONS (box games only; field goalie untouched).
 * BUG (Charlie, device): the box goalie out of his crease has no dodge animation.
 * Cause (tested with real TouchEvent swipes on the canvas: goalie out of the crease, clear swipe -> CARRY IT UP + dodge):
 *   the dodge itself DOES fire (doDodge split / swim / roll, G.dodge set, he is the carrier), but v602boxgk drew it as the
 *   standing goalie frame shifted by at most 2 px, so every frame of every dodge looked the same (contact sheet
 *   b6shots_play/gk_dodge_before.png).
 * Fix: the dodge is drawn from the SAME box goalie frames (pads, upside-down goalie stick, his own gear; never a field
 *   frame), with a pose per move: SPLIT = lean + step to the side, stick switches side at the middle; ROLL / SPIN = he
 *   turns his back (pseudo-3D turn through the middle) while he rolls off; SWIM / TOE / FACE = shoulder dip + duck;
 *   BULL = low lean into the hit. Whole pixels only (no smoothing), same sprite scale.
 * Kill switch: window.__rl_no603gkd = true (B5 drawing).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOX603GKD) return;
 const off = () => !!(Wn.__rl_no603gkd || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const LOG = { err: 0, lastErr: null, frames: 0, kinds: {} };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v603gkd', w, e); } catch (x) {} };
 const keeper = p => { try { return !!p && isKeeper(p); } catch (e) { return !!(p && (p.gk || p.team === 'G' || p.team === 'G2')); } };
 const cl = (v, a, b) => Math.max(a, Math.min(b, v));
 function pose(A) {
  const k = cl(A.t / (A.dur || .3), 0, 1), s = Math.sin(k * Math.PI), dir = (A.vx || 0) >= 0 ? 1 : -1;
  const kd = String(A.kind || 'split');
  if (kd === 'split') return { dx: Math.round(dir * 4 * s), rot: dir * .2 * s, sx: 1, sy: 1, flip: k > .5 };
  if (kd === 'roll' || kd === 'spin') { const c = Math.cos(k * Math.PI * 2); return { dx: Math.round(dir * 5 * k), rot: 0, sx: Math.abs(c) < .25 ? .25 * Math.sign(c || 1) : c, sy: 1 - .08 * s, flip: false }; }
  if (kd === 'bull') return { dx: Math.round(dir * 3 * s), rot: dir * .16, sx: 1, sy: .94, flip: false };
  return { dx: Math.round(dir * 2 * s), rot: -dir * .24 * s, sx: 1, sy: 1 - .12 * s, flip: false };   // swim / toe / face: dip
 }
 try {
  const DD0 = Wn.drawDodger12;
  if (typeof DD0 === 'function') Wn.drawDodger12 = function (p, kit, faceRight) {
   const G = G0(), A = p && p.dodgeA;
   if (off() || !G || !G.box601 || !A || !keeper(p) || typeof drawPlayer12 !== 'function') return DD0.apply(this, arguments);
   try {
    const P = pose(A), X = Math.round(p.x), Y = Math.round(p.y);
    LOG.frames++; LOG.kinds[A.kind] = (LOG.kinds[A.kind] || 0) + 1;
    g.save();
    g.translate(X + P.dx, Y - 9); g.rotate(P.rot); g.scale(P.sx, P.sy); g.translate(-X, -(Y - 9));
    try { return drawPlayer12(p, kit, P.flip ? !faceRight : faceRight); } finally { g.restore(); }
   } catch (e) { fail('draw', e); return DD0.apply(this, arguments); }
  };
 } catch (e) { fail('wrap', e); }
 Wn.BOX603GKD = { LOG: LOG, on: () => !off() };
})();
