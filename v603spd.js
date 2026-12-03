/* v603spd.js - BAGGA LAX 1.6 B6 fix: BALL CARRIER NEVER OUTRUNS HIS TOP SPRINT (box games only; field untouched).
 * BUG (QA, B6): in 2 of ~20 box games a CPU ball carrier slid 9-13 px per frame for 100-260 frames.
 * Cause (traced with a setter on the carrier's x, stack per frame): updateDefense() runs the FIELD over-and-back
 *   wall on every CPU skater past centre (game.js 24336 + 24337: both lines hit an attacker, 70 px/s each) on top of
 *   his own run (moveTo). Box has no over-and-back line, and continuous play hands the CPU the ball in its back court
 *   without cpuClear, so the carrier is dragged at run + 140 px/s (2.6 px/frame at 60 fps; at a slow frame rate the
 *   bigger dt makes the same drag 9-13 px per frame) until he crosses centre.
 * Fix: after each box step, a ball carrier (yours or the CPU's, same rule) that moved further than his top sprint
 *   (max(spd, chase) x his speed rating x 1.35) this frame is pulled back to that sprint (the ball goes with him).
 *   Knockbacks, falls, stuns, placements (> 24 px) and screen changes are left alone.
 * Kill switch: window.__rl_no603spd = true. No ids/keys/net touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOX603SPD) return;
 const off = () => !!(Wn.__rl_no603spd || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = G => !off() && !!(G && G.box601) && !G.online && !(G.meta && G.meta.online) && !G.tutorial;
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const LOG = { err: 0, lastErr: null, clamps: 0, maxIn: 0, frames: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v603spd', w, e); } catch (x) {} };
 const SPD = { k: 1.35, place: 24 };
 const carrierOf = (G, s) => {
  if (!G.ball || G.ball.state !== 'held') return null;
  if (s === 'live') return G.carrier || null;
  if (s === 'defense') return G.dcar || null;
  return null;
 };
 try {
  const S0 = Wn.step;
  if (typeof S0 === 'function') Wn.step = function (dt) {
   const G = G0(), s0 = scr();
   if (!on(G) || (s0 !== 'live' && s0 !== 'defense')) return S0.apply(this, arguments);
   const h = carrierOf(G, s0), x0 = h ? h.x : 0, y0 = h ? h.y : 0;
   const r = S0.apply(this, arguments);
   try {
    if (!h || G0() !== G || scr() !== s0 || carrierOf(G, s0) !== h || !G.players.includes(h)) return r;
    if (h.down > 0 || h.stun > 0 || h.kb || h.fo || h.lunge) return r;
    const d = Math.min(.1, dt || 1 / 60), dx = h.x - x0, dy = h.y - y0, v = Math.hypot(dx, dy);
    const cap = Math.max(h.spd || 0, PACE.chase) * (typeof spdMul === 'function' ? spdMul(h) : 1) * SPD.k * d;
    LOG.frames++;
    if (v > cap && v < SPD.place && isFinite(v)) {
     const k = cap / v, nx = x0 + dx * k, ny = y0 + dy * k, b = G.ball;
     if (b && b.state === 'held') { b.x += nx - h.x; b.y += ny - h.y; }
     h.x = nx; h.y = ny; LOG.clamps++; LOG.maxIn = Math.max(LOG.maxIn, +(v / d).toFixed(1));
    }
   } catch (e) { fail('step', e); }
   return r;
  };
 } catch (e) { fail('wrap', e); }
 Wn.BOX603SPD = { LOG: LOG, SPD: SPD, on: () => !off() };
})();
