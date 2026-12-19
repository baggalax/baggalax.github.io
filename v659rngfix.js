/* v659rngfix.js - BAGGA LAX 1.6.2 / 1.7 HOTFIX (Friday): RANGE FAKE / BTB STOP WORKING UNTIL THE APP RESTARTS.
 * Bug (Charlie, App Store 1.6.2): after a while FAKE and BTB from range (press the button and pull back) did nothing any more;
 *   closing and reopening the app fixed it.
 * Cause: v627range starts a range drag on touchstart inside the FAKE / BTB button (RNG627.P = that finger) and only forgets it
 *   on that finger's touchend / touchcancel, heard on window. The buttons are DOM hit boxes that game.js removes from the page
 *   the moment a frame stops drawing them (the column greys / changes during the pull: the aim starts, the carrier is checked,
 *   the ball is lost, a BTB / fake is still firing). A touch whose target was removed never reaches window, so its touchend
 *   is lost, RNG627.P stays set forever, and v627's touchstart (`if (R.P) return`) ignores every later press = no range FAKE /
 *   BTB for the rest of the session. Reproduced headless (synthetic touch drag, the button removed before the touchend).
 * Fix (kill window.__rl_no659rng, read live):
 *   1) the drag survives the button going away: on touchstart of a range drag the button element itself also listens for
 *      that finger's touchmove / touchend / touchcancel; if the event did not reach window (element removed), it is passed on
 *      to v627 exactly as the window would have (same finger id, same coordinates) -> the shot / fake fires as aimed.
 *   2) safety reset: a remembered finger that is not on the screen any more (checked against the live touch list of the
 *      next touch event), a new mouse press, or any screen other than LIVE clears RNG627.P (and its aim).
 *   No ids, storage keys, net messages or odds change.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.RNG659) return;
 const R = W0.RNG627;
 if (!R) return;
 const off = () => !!(W0.__rl_no659rng || W0.__rl_v124gb);
 const LOG = W0.RNG659 = { stale: 0, fwd: 0, scr: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const SH = W0.SHOT26;
 function drop(why) {
  try { if (P && P.aiming && SH && SH.S && SH.S.aim && SH.S.aim.id === 'b627') SH.S.aim = null; } catch (e) {}
  P = null; LOG[why] = (LOG[why] | 0) + 1;
 }
 // 2) RNG627.P with a staleness check (the value v627 stores is kept as is)
 let P = R.P || null;
 function stale() {
  if (!P || off()) return false;
  if (SCR() !== 'live') return 'scr';
  const ev = W0.event, id = String(P.id || '');
  try {
   if (ev && typeof TouchEvent !== 'undefined' && ev instanceof TouchEvent && id[0] === 't') {
    const live = ev.type === 'touchend' || ev.type === 'touchcancel' ? [...ev.touches, ...ev.changedTouches] : [...ev.touches];
    if (!live.some(t => 't' + t.identifier === id)) return 'stale';
   }
   if (ev && ev.type === 'pointerdown' && ev.pointerType === 'mouse' && id[0] === 'm') return 'stale';
  } catch (e) { fail('ev', e); }
  return false;
 }
 try {
  Object.defineProperty(R, 'P', { configurable: true, enumerable: true, get: () => { const s = stale(); if (s) drop(s); return P; }, set: v => { P = v; } });
 } catch (e) { fail('def', e); }
 setInterval(() => { try { if (P && !off() && SCR() !== 'live') drop('scr'); } catch (e) {} }, 250);
 // 1) a range drag whose button disappears mid-pull: the element hears the finger, the window gets it as usual
 const fwd = e => {
  try {
   if (off() || !P) return;
   if (e.__x659) return;
   for (const t of e.changedTouches) {
    if ('t' + t.identifier !== String(P.id)) continue;
    if (e.target && e.target.isConnected) return;   // the window heard it already (v627 ran in the capture phase)
    const T = new Touch({ identifier: t.identifier, target: D.body, clientX: t.clientX, clientY: t.clientY });
    const end = e.type !== 'touchmove';
    const ne = new TouchEvent(e.type, { bubbles: true, cancelable: true, changedTouches: [T], touches: end ? [] : [T], targetTouches: end ? [] : [T] });
    ne.__x659 = 1; LOG.fwd++;
    W0.dispatchEvent(ne);
   }
  } catch (x) { fail('fwd', x); }
 };
 const D = document;
 W0.addEventListener('touchstart', e => {
  try {
   if (off() || !P || !e.target || e.target === W0 || e.target === D) return;
   for (const t of e.changedTouches) if ('t' + t.identifier === String(P.id)) {
    const el = e.target;
    if (el.__x659) return; el.__x659 = 1;
    el.addEventListener('touchmove', fwd, { passive: true });
    el.addEventListener('touchend', fwd);
    el.addEventListener('touchcancel', fwd);
   }
  } catch (x) { fail('ts', x); }
 }, { capture: true, passive: true });
})();
