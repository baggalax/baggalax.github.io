/* v646clip.js - CLIPS: BALL IN THE STICK + STEADY STICKS (Bagga Lax 1.6.2 / 1.7, Charlie Dec 10: "clips rn the ball isn't in
 *  the stick in them and the sticks kinda glitchy").
 * Cause: the ball-in-stick fixes (v634ball, v638ball) keep the drawn stick-head spot on each player as p._pk634 / p._bd634 /
 *  p._pk638 = { x, y, ctx ... } - ctx is the live canvas, which can't be copied. The clip recorder (v35) copies the game every
 *  frame; with those on a player the copy failed and fell back to copying each part on its own, so in the clip the ball
 *  carrier was a separate copy, not one of the players drawn. Playback then couldn't match the carrier to the player whose
 *  stick it drew: the ball was placed by the old offsets (off the stick) and stick heads jumped between frames. It also cost
 *  a slow fallback copy every frame (1,000+ per game).
 * Fix: those spots are kept as hidden (non-enumerable) properties - the game reads them the same way, the clip copy skips
 *  them, so every frame copies in one go with the carrier = the same player. Same as v628 did for _pk600. Draw only; no clip
 *  format, ids or storage keys change. Kill: window.__rl_no646clip (read live). */
(function () {
 'use strict';
 const W0 = window;
 if (W0.CLIP646) return;
 const off = () => !!(W0.__rl_no646clip || W0.__rl_v124gb);
 const KEYS = ['_pk600', '_pk634', '_bd634', '_pk638'];
 const L = W0.CLIP646 = { hid: 0, err: [] };
 function hide(p) {
  if (!p || typeof p !== 'object') return;
  for (const k of KEYS) {
   try {
    const d = Object.getOwnPropertyDescriptor(p, k);
    if (d && d.enumerable) { Object.defineProperty(p, k, { value: d.value, writable: true, configurable: true, enumerable: false }); L.hid++; }
   } catch (e) { if (L.err.length < 8) L.err.push(String(e && e.message || e).slice(0, 120)); }
  }
 }
 L.hide = hide;
 // outermost wrap (this file loads after v634 / v638), so the spots they set during a draw are hidden right after it
 ['drawPlayer12', 'drawDodger12', 'drawDodger12s'].forEach(fn => {
  const f0 = W0[fn]; if (typeof f0 !== 'function' || f0.__c646) return;
  const f1 = function (p) { const r = f0.apply(this, arguments); if (!off()) hide(p); return r; };
  f1.__c646 = 1; W0[fn] = f1;
 });
 // anything else that sets them (e.g. v634 on the current player mid-draw): sweep the game's players before each step
 const S0 = W0.step;
 if (typeof S0 === 'function' && !S0.__c646) {
  const S1 = function () {
   try { if (!off()) { const G = game; if (G && Array.isArray(G.players)) for (const p of G.players) hide(p); if (G) { hide(G.carrier); hide(G.dcar); } } } catch (e) {}
   return S0.apply(this, arguments);
  };
  S1.__c646 = 1; W0.step = S1;
 }
})();
