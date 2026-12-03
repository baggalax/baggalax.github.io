/* v602pull.js - BAGGA LAX 1.6 B5: NO ACCIDENTAL PULL-BACK SHOTS WHEN YOU DODGE (field + box).
 * Bug (Charlie): a pull-back swipe meant as a DODGE fired a shot.
 * Cause: SHOT26 starts a shot aim from any press that lands on the cage box OR within aimSlop = 16 px of it (logical px) -
 *   at the crease that is most of the screen around the cage - and it did the same with your man at X / behind the goal
 *   line (the cage is right under your thumb there), so a dodge stroke that started near the cage became a pull-back shot.
 * Fix (touch / controller; the mouse pull of v483 is unchanged):
 *  - Pull-back aims only start ON the goal mouth: cage box + 6 px (was + 16 px). Old zone at the field cage 12 x 18 px
 *    box + 16 = 44 x 50 px; new 24 x 30 px. Box cage (mouth 6): old 44 x 46, new 24 x 26.
 *  - Your man at X or behind the goal line (x >= the goal line): no pull-back shot at all - the stroke is a dodge / roll.
 *  - The crease finish circles (taps) and every other dodge near the crease are untouched; a press outside the new box
 *    simply goes to the game's normal dodge / pass handling.
 * Kill switch: window.__rl_no602pull = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PULL602 || !Wn.SHOT26 || typeof SHOT26.down !== 'function' || !SHOT26.CFG) return;
 const SH = SHOT26, LOG = { blockedX: 0, tight: 0, err: 0 }, TIGHT = 6;
 const off = () => !!(Wn.__rl_no602pull || Wn.__rl_v124gb);
 const D0 = SH.down;
 SH.down = function (pt, p) {
  if (off()) return D0.apply(this, arguments);
  try {
   const G = typeof game !== 'undefined' ? game : null, c = G && G.carrier;
   const mouse = !(pt && /^t/.test(String(pt.id)));   // touches are 't<identifier>'
   LOG.last = [c ? Math.round(c.x - GX) : null, mouse];
   if (c && !mouse) {
    const wx = p.x + Math.round(camX), wy = p.y;
    const tq = SH.circlesOn() ? SH.quad(wx, wy, true) : null;
    if (c.x >= GX - 1) {                                            // X / behind the goal line: never a pull-back shot
     if (!tq) { LOG.blockedX++; return false; }
     const r = D0.apply(this, arguments);                          // a circle TAP still finishes; a pull from it is a dodge
     try { if (r && SH.S && SH.S.aim) SH.S.aim.x602 = true; } catch (e) {}
     return r;
    }
    if (!tq) {
     const keep = SH.CFG.aimSlop; SH.CFG.aimSlop = TIGHT;
     try { const r = D0.apply(this, arguments); if (!r) LOG.tight++; return r; } finally { SH.CFG.aimSlop = keep; }
    }
   }
  } catch (e) { LOG.err++; }
  return D0.apply(this, arguments);
 };
 const U0 = SH.up;
 SH.up = function (pt, cancelled) {
  try {
   const A = SH.S && SH.S.aim;
   if (!off() && !cancelled && A && A.x602 && A.id === pt.id) {
    const pull = Math.max(0, A.ax - A.tx) * (pt.k || SCALE);
    if (pull >= SH.CFG.pullMin) {
     LOG.blockedX++;
     const r = U0.call(this, pt, true);
     try { const dx = A.tx - A.ax, dy = A.ty - A.ay, L = Math.hypot(dx, dy) || 1; doDodge('roll', dx / L, dy / L); } catch (e) {}
     return r;
    }
   }
  } catch (e) { LOG.err++; }
  return U0.apply(this, arguments);
 };
 Wn.PULL602 = { LOG: LOG, TIGHT: TIGHT };
})();
