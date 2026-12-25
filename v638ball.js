/* v638ball.js - BAGGA LAX 1.7: the carried ball is drawn IN the stick head that was actually drawn (Charlie: 'the ball STILL
 *  isn't in the players' sticks sometimes - prioritize it').
 * Cause: the held ball is placed from frame data / fixed offsets (RL12.pocket, stickHeadAt(..., true), v634's box twin),
 *  while the stick head on screen comes from v590stick (its own head, Greg's / ears / hat frame variants, left hands, box
 *  rinks with field sprites - the Face-Off Academy). In those cases the two drifted apart: the ball sat a head-width
 *  beside the stick, or on the other side of a left-handed carrier.
 * Fix (draw only): while the ball carrier is drawn (drawPlayer12) the screen spot where v590stick put his head's mesh
 *  centre is kept (STICK590.pk, the same spot v600 already uses for dodges); the held ball is drawn right there that frame.
 *  If no head was recorded for him this frame, the old placement runs unchanged.
 * Kill: window.__rl_no638ball (live).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BALL638 || typeof Wn.drawBallNow !== 'function' || typeof Wn.drawPlayer12 !== 'function' || typeof Wn.ballDot !== 'function') return;
 const L = Wn.BALL638 = { n: 0, rec: 0, err: 0 };
 const S = () => Wn.STICK590 || null;
 const N = () => Wn.__pkN600 | 0;
 const carrierOf = G => { const sc = typeof screen !== 'undefined' ? screen : ''; const b = G && G.ball; if (!b || b.state !== 'held') return null; return sc === 'live' || sc === 'netview' && !G.scene ? G.carrier : sc === 'defense' ? G.dcar : (!Wn.__rl_no640ball2 && sc === 'faceoff' && G.foa636) ? G.carrier : null; };   // 1.6.2: the FOA plays from the 'faceoff' screen
 const DP0 = Wn.drawPlayer12;
 Wn.drawPlayer12 = function (p) {
  const st = S(); let G = null; try { G = game; } catch (e) {}
  const car = !Wn.__rl_no638ball && st && G && p && p === carrierOf(G);
  if (car) st.pk = null;
  const r = DP0.apply(this, arguments);
  try { if (car && st.pk && st.pk.ctx) { p._pk638 = { x: st.pk.x, y: st.pk.y, ctx: st.pk.ctx, n: N() }; L.rec++; } } catch (e) { L.err++; }
  return r;
 };
 const D0 = Wn.drawBallNow;
 Wn.drawBallNow = function () {
  try {
   let G = null; try { G = game; } catch (e) {}
   const c = !Wn.__rl_no638ball && carrierOf(G), K = c && c._pk638;
   // 1.6.2 (Charlie, Dec 8: Greg in the Face-Off Academy had the ball beside his head, on the other side of his stick):
   // when the ball comes up in the draw order BEFORE its carrier (depth sort), this frame's head isn't known yet and the old
   // placement ran - mirrored on some frames. Last frame's head spot (one frame old) is used instead. Kill __rl_no640ball2
   const nOk = K && (K.n === N() || (!Wn.__rl_no640ball2 && K.n === N() - 1));
   if (K && nOk && K.ctx === g) {
    const P = g.getTransform().inverse().transformPoint(new DOMPoint(K.x, K.y));
    ballDot(P.x - 1, P.y - 1); L.n++; L.last = [Math.round(P.x), Math.round(P.y), Math.round(c.x), Math.round(c.y), c.team, c._fr];
    return;
   }
  } catch (e) { L.err++; }
  return D0.apply(this, arguments);
 };
})();
