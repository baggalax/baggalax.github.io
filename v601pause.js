/* v601pause.js - BAGGA LAX 1.6 B4: PAUSE menu with players drawn ON TOP + a stray SKIP (Charlie's box game screenshot).
 * Cause: the goal CELLY (items17 drawHold172: the celebrating players + its SKIP button) is drawn AFTER the game's
 *   render, i.e. after the PAUSED overlay, and v601xmas repaints the snowman celly + SKIP after that too. Pausing during a
 *   celly (right after a goal) put the dancing players and SKIP over PAUSED / RESUME / QUIT. Not box-only: any mode,
 *   box just made it easy to hit (box goals come fast).
 * Fix: while the game is paused, the celly is hidden for that frame's render (game.c17 / c17btn are put back right after,
 *   so the celly continues exactly where it was on RESUME). Nothing else changes; overlays (timeout, playbook, penalty)
 *   are drawn by the game itself and were checked unchanged.
 * Kill switch: window.__rl_no601pause = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PAUSE601) return;
 const off = () => !!Wn.__rl_no601pause;
 const LOG = { hid: 0, err: 0 };
 const isPaused = () => { try { return !!paused; } catch (e) { return false; } };
 function wrap() {
  const R0 = Wn.render;
  if (typeof R0 !== 'function' || R0.__p601) return;
  const R1 = function () {
   let G = null, c = null, b = null;
   try { G = typeof game !== 'undefined' ? game : null; if (!off() && G && isPaused() && (G.c17 || G.c17btn)) { c = G.c17; b = G.c17btn; G.c17 = null; G.c17btn = null; LOG.hid++; } } catch (e) { LOG.err++; }
   try { return R0.apply(this, arguments); }
   finally { if (G && (c || b)) { if (G.c17 == null) G.c17 = c; if (G.c17btn == null) G.c17btn = b; } }
  };
  R1.__p601 = 1; Wn.render = R1;
 }
 wrap();
 setTimeout(wrap, 1500);   // stay outside wrappers installed by later add-ons (the late loader)
 Wn.PAUSE601 = { LOG };
})();
