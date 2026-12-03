/* v626jump.js - BAGGA LAX 1.6 B26 (Friday): A PULL-BACK SHOT ALWAYS FIRES IN MID-AIR (field + box, near + far)
 * Bug (Charlie): after JUMP, a pull-back shot in the air sometimes does not fire.
 * Cause (real CDP touches, headless, b26 q28/jp*.js: 15 of 20 near-cage jump shots never fired):
 *   1. v582shot (1.4 rule: "no NEW pull-back shot while the yellow crease circles are up") drops the aim the moment the
 *      drag passes 20 px. A jump near the cage always has the circles up, so a mid-air pull-back was thrown away.
 *   2. SHOT26.down refuses a cage press when a teammate stands near that spot on screen (s231 pass-to-mate rule); in the
 *      small box rink a teammate is often near the crease. v457's rescue only converts some of those presses.
 * Fix (input layer only; CPU shots, odds, online protocol untouched): while YOUR carrier is in the air (V609 jump/dive,
 *   no shot yet), a press on the cage box (v457's widened box) is always a pull-back aim (the teammate rule is skipped for
 *   that one press) and v582's circle-drop rule does not apply to it. Release with a pull = the normal shot (v609 jump
 *   odds); a short tap still follows the game's own tap rules. On the ground nothing changes.
 * Kill switch: window.__rl_no626jump. No ids, storage keys or net messages touched.
 */
(function () {
 'use strict';
 const W = window;
 if (W.JUMP626) return;
 const SH = W.SHOT26, V9 = W.V609;
 const L = W.JUMP626 = { retry: 0, ok: 0, keep: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 if (!SH || !V9 || !V9.J || typeof SH.down !== 'function' || typeof SH.move !== 'function') { L.off = true; return; }
 const off = () => !!(W.__rl_no626jump || W.__rl_v124gb);
 const air = () => {
  try {
   const G = game, J = V9.J, c = G && G.carrier;
   return !off() && J.on && !J.shot && !!c && J.c === c && c.team === 'O' && G.ball && G.ball.state === 'held' && screen === 'live' && canShoot();
  } catch (e) { return false; }
 };
 let skipMate = false;
 try {
  const NM0 = W.nearestMateCss;
  if (typeof NM0 === 'function') W.nearestMateCss = function () { if (skipMate) return null; return NM0.apply(this, arguments); };
 } catch (e) { fail('mate', e); }
 function inCage(p) {
  try {
   const b = SH.cageBox(), sl = (SH.CFG.aimSlop || 16) + 10, wx = p.x + Math.round(camX), wy = p.y;
   return !(wx < b.x0 - sl || wx > b.x1 + sl || wy < b.y0 - sl || wy > b.y1 + sl);
  } catch (e) { return false; }
 }
 const D0 = SH.down;
 SH.down = function (pt, p) {
  const inAir = air();
  let r = D0.apply(this, arguments);
  try {
   if (inAir && !r && pt && p && inCage(p) && !SH.S.aim) {
    L.retry++;
    const sl0 = SH.CFG.aimSlop; skipMate = true; SH.CFG.aimSlop = sl0 + 10;
    try { r = D0.call(this, pt, p); } finally { skipMate = false; SH.CFG.aimSlop = sl0; }
    if (r) L.ok++;
   }
   const A = SH.S.aim;
   if (inAir && A && pt && A.id === pt.id) { A.c626 = 1; if (A.c582) { A.c582 = 0; L.keep++; } }
  } catch (e) { fail('down', e); }
  return r;
 };
 // a thumb already resting on the cage when he jumps (pressed on the ground, where the press became a plain field touch):
 // the first move in the air turns it into the pull-back aim from where it started (same as v457's rescue)
 try {
  const IM0 = W.inMove;
  if (typeof IM0 === 'function') W.inMove = function (id, e) {
   try {
    const pt = typeof pointers !== 'undefined' && pointers.get(id);
    if (pt && !pt.v626 && pt.role !== 'shot26' && !pt.joy && !pt.stale && !(typeof stick !== 'undefined' && stick && stick.id === id) && !SH.S.aim && air()) {
     const pd = { x: pt.sx, y: pt.sy, cx: pt.scx, cy: pt.scy, k: pt.k };
     if (inCage(pd)) {
      pt.v626 = 1;
      const keep = pt.role;
      if (SH.down(pt, pd) && pt.role === 'shot26') {
       pt.mate = null; pt.cutMate = null; pt.dodgeStroke = false; L.conv = (L.conv || 0) + 1;
       try { if (typeof shootP !== 'undefined' && shootP && shootP.id === id) shootP = null; } catch (x) {}
      } else pt.role = keep;
     }
    }
   } catch (x) { fail('inMove', x); }
   return IM0.apply(this, arguments);
  };
 } catch (e) { fail('wrapMove', e); }
 const M0 = SH.move;
 SH.move = function (pt) {
  try {   // an aim held while he is in the air (started before or during the jump) is never dropped by v582's circle rule
   const A = SH.S.aim;
   if (A && pt && A.id === pt.id && (A.c626 || air())) { A.c626 = 1; if (A.c582) { A.c582 = 0; L.keep++; } }
  } catch (e) { fail('move', e); }
  return M0.apply(this, arguments);
 };
})();
