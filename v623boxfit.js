/* v623boxfit.js - BAGGA LAX 1.6 B23 (Friday): WHALE / CROWN / UGLY SWEATER ON THE BOX LOBBY HERO AGAIN
 * Bug (Charlie, B22 iPhone): in BOX he "can't use" the Whale or the Ugly Sweater - picking it in UNIFORM changed nothing on
 *  the box lobby hero (it stayed in the team kit). Games already wore it; B21 drew it on the hero too.
 * Cause: B22 v622bxstk renames every box lobby hero frame to '<frame>~h622' (its longer, in-front shaft). A fit hero is
 *  baked as '<frame>__w45'; renamed to '<frame>__w45~h622' it no longer ends in '__w45', so the fit bakes in v446 (Whale /
 *  Crown) and v612 (Sweater) skip it and the plain team kit is drawn.
 * Fix (kill window.__rl_no623boxfit, read live): a box fit hero is baked from the v622 stick frame with the fit suffix last:
 *  '<frame>~h622__w45' (v445 padFrame of v622's own frame), so the fit is drawn AND the B22 box stick look stays.
 *  Field heroes, games, the picker and every other bake: unchanged. No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXFIT623 || !Wn.BXSTK622 || typeof BXSTK622.make !== 'function' || !Wn.V445 || typeof V445.padFrame !== 'function') return;
 const L = Wn.BOXFIT623 = { n: 0, err: [] };
 const off = () => !!(Wn.__rl_no623boxfit || Wn.__rl_no622bxstk);
 const boxHero = () => { try { return screen === 'menu' && Wn.M37 && M37.page === 'box601' && !!Wn.__v17hp; } catch (e) { return false; } };
 const LB0 = Wn.lobbyBake;
 if (typeof LB0 !== 'function') return;
 Wn.lobbyBake = function (name) {
  try {
   if (!off() && typeof name === 'string' && /^bx_.*__w45$/.test(name) && name.indexOf('~h622') < 0 && boxHero()) {
    const nb = BXSTK622.make(name.slice(0, -5));
    if (nb && V445.padFrame(nb)) { const a = Array.prototype.slice.call(arguments); a[0] = nb + '__w45'; L.n++; return LB0.apply(this, a); }
   }
  } catch (e) { if (L.err.length < 8) L.err.push(String(e && e.message || e)); }
  return LB0.apply(this, arguments);
 };
})();
