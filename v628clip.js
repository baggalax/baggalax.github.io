/* v628clip.js - BAGGA LAX 1.6 B28 (Friday): CLIPS SHOW THE PLAYERS AGAIN (every mode)
 * Bug (Charlie, B27): clips played back with no players (field / box / season / quick / Ultimate / career / practice).
 * Cause: v35's recorder structuredClones game each frame. v600pocket keeps p._pk600 = { x, y, ctx } on every drawn player,
 *  and ctx is the live CanvasRenderingContext2D, which cannot be cloned. The clone failed, v35 put 'players' on its
 *  "bad keys" list (CAP.bad) for the rest of the session, and every clip frame was saved without players, so playback
 *  drew only the field.
 * Fix (kill window.__rl_no628clip, read live): _pk600 is made a non-enumerable own property (structuredClone skips it; v600
 *  still reads c._pk600 the same way). Once a second, while 'players' is on CAP.bad and the players clone cleanly again,
 *  it is taken off the list. No recorder / playback code, clip format, ids or storage keys change.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.CLIP628) return;
 const off = () => !!(W0.__rl_no628clip || W0.__rl_v124gb);
 const L = W0.CLIP628 = { hid: 0, unban: 0, err: [] };
 const err = (w, e) => { if (L.err.length < 8) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 120)); };
 function hide(p) {
  try {
   if (!p || typeof p !== 'object') return;
   const d = Object.getOwnPropertyDescriptor(p, '_pk600');
   if (d && d.enumerable) { Object.defineProperty(p, '_pk600', { value: d.value, writable: true, configurable: true, enumerable: false }); L.hid++; }
  } catch (e) { err('hide', e); }
 }
 ['drawDodger12', 'drawDodger12s'].forEach(fn => {
  const f0 = W0[fn]; if (typeof f0 !== 'function') return;
  W0[fn] = function (p) { const r = f0.apply(this, arguments); if (!off()) hide(p); return r; };
 });
 let last = 0;
 const S0 = W0.step;
 if (typeof S0 === 'function') W0.step = function () {
  const r = S0.apply(this, arguments);
  try {
   if (!off()) {
    const now = performance.now(), C = W0.V35 && V35.CAP, G = (() => { try { return game; } catch (e) { return null; } })();
    if (C && C.bad && C.bad.has('players') && G && Array.isArray(G.players) && now - last > 1000) {
     last = now;
     for (const p of G.players) hide(p);
     try { structuredClone(G.players); C.bad.delete('players'); L.unban++; } catch (e) {}
    }
   }
  } catch (e) { err('step', e); }
  return r;
 };
})();
