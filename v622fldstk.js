/* v622fldstk.js - BAGGA LAX 1.6 B22 (Friday): NO BLACK OUTLINE ON THE STICK, SEE-THROUGH GLOW (every lobby hero)
 * Bug: (1) Charlie: 'the black outline should NEVER be on the stick'. v622bxstk took it off the BOX lobby hero only; the
 *  FIELD lobby hero (and the other lobby heroes: pro / world / college / franchise / ultimate / special / career, vs lobby
 *  slots) still drew the 1.6 B9b dark half-px line each side of the shaft and the dark ring round the head.
 *  (2) Charlie: a glow stick's glow must be SEE-THROUGH, fading outward - the B22 box hero drew it as one solid lightened
 *  ring (GLOW609 colour, opaque), like part of the stick.
 * Cause: v590stick only skipped the outline while Wn.__box622hero was set (box page only); its hero-scale ('big') head and
 *  shaft paths fill '#0d0d0d' and an opaque glow ring.
 * Fix (kill window.__rl_no622fldstk, read live): while any non-locked lobby hero is drawn, Wn.__fld622hero is set; v590stick
 *  then skips the dark shaft outline and the dark head ring (same as box), and every hero-scale glow (lobby heroes + any
 *  other B9b 'big' draw) is the item's own glow colour in 2 half-px rings (1 sprite px) at alpha .5 / .22, rounded corners (hunk in v590stick.js).
 *  Game / bench / card / slot draws below hero scale: unchanged. Sprite art, colours, head shape: unchanged.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FLDSTK622) return;
 const L = Wn.FLDSTK622 = { n: 0 };
 const LH0 = Wn.lobbyHero;
 if (typeof LH0 !== 'function') return;
 const f = function () {
  const on = !Wn.__rl_no622fldstk && !arguments[5];
  const p0 = Wn.__fld622hero; if (on) { Wn.__fld622hero = true; L.n++; }
  try { return LH0.apply(this, arguments); } finally { Wn.__fld622hero = p0; }
 };
 Object.keys(LH0).forEach(k => { try { f[k] = LH0[k]; } catch (e) {} });
 Wn.lobbyHero = f;
})();
