/* v617touch.js - BAGGA LAX 1.6 B15 (Friday): BUTTONS STOP WORKING AFTER A BANNER / APP SWITCH (kill __rl_no617touch)
 * Bug (Charlie): buttons (BACK most of all) sometimes stop answering, after a notification banner or leaving the app.
 * Cause: an interrupted touch. iOS can drop the touchend (or send a touchcancel) while the app goes to the background or a
 *  banner takes the finger. The game keeps that finger in its pointer map (a joystick / shot / hold finger that never lifts:
 *  later taps are read as a 2nd finger or land on a stale role), and the tap trackers (v611 tap-on-lift, v616 touchcancel
 *  rescue, v614 hit hold, the BULL hold, the ui pointerdown guard) keep their pending touch.
 * Fix: on visibilitychange (hidden + visible), pagehide / pageshow, window blur / focus and Capacitor App appStateChange /
 *  resume, every touch / tap / joystick / button-press state is reset (game fingers cancelled through the game's own inUp with
 *  cancel = true, so nothing fires). On every new touch the game's fingers that iOS no longer lists in e.touches are cancelled
 *  the same way (a lost touchend can never stick). Tap trackers older than 3 s are dropped.
 * No ids, storage keys or net messages. Hunks: v611fix (TAP611.reset / age), v616fix (FIX616.reset3 / age3).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.TOUCH617) return;
 const L = Wn.TOUCH617 = { resets: 0, stale: 0, expired: 0, err: [], last: '' };
 const off = () => !!(Wn.__rl_no617touch || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 function cancelPt(id) { try { inUp(id, null, true); } catch (e) { fail('inUp', e); } try { pointers.delete(id); } catch (e) {} }
 function reset(why) {
  if (off()) return;
  L.resets++; L.last = why;
  try { for (const id of Array.from(pointers.keys())) cancelPt(id); } catch (e) { fail('ptr', e); }
  try { if (joy) joyRelease(true); } catch (e) {} try { joy = null; } catch (e) {}
  try { stick = null; } catch (e) {} try { shootP = null; } catch (e) {}
  try { uiDown = { seq: -1, t: -9 }; } catch (e) {}
  try { if (Wn.TAP611 && TAP611.reset) TAP611.reset(); } catch (e) {}
  try { if (Wn.FIX616 && FIX616.reset3) FIX616.reset3(); } catch (e) {}
  try { if (Wn.HUD614 && HUD614.DH) { HUD614.DH.on = null; if (typeof game !== 'undefined' && game && game.dHold) game.dHold = null; } } catch (e) {}
  try { if (Wn.V609 && V609.J) V609.J.press = null; } catch (e) {}
  try { if (Wn.BTN617 && BTN617.bull) BTN617.bull.st.p = null; } catch (e) {}
  try { const E = Wn.HUD617 && HUD617.ED; if (E) { E.drag = null; E.press = null; } } catch (e) {}
 }
 L.reset = reset;
 document.addEventListener('visibilitychange', () => reset('vis-' + document.visibilityState));
 Wn.addEventListener('pagehide', () => reset('pagehide'));
 Wn.addEventListener('pageshow', () => reset('pageshow'));
 Wn.addEventListener('blur', () => reset('blur'));
 Wn.addEventListener('focus', () => reset('focus'));
 try {
  const App = Wn.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App;
  if (App && App.addListener) { App.addListener('appStateChange', s => reset('app-' + (s && s.isActive ? 'on' : 'off'))); App.addListener('resume', () => reset('resume')); App.addListener('pause', () => reset('pause')); }
 } catch (e) { fail('cap', e); }
 // a new touch: game fingers iOS no longer lists are gone (lost touchend) -> cancelled first (capture, before the canvas handler)
 Wn.addEventListener('touchstart', e => {
  if (off()) return;
  try {
   const live = new Set(); for (const t of e.touches || []) live.add('t' + t.identifier);
   for (const id of Array.from(pointers.keys())) if (/^t/.test(id) && !live.has(id)) { L.stale++; cancelPt(id); }
  } catch (x) { fail('ts', x); }
 }, { capture: true, passive: true });
 setInterval(() => {
  if (off()) return;
  try { if (Wn.TAP611 && TAP611.age && TAP611.age() > 3000) { TAP611.reset(); L.expired++; } } catch (e) {}
  try { if (Wn.FIX616 && FIX616.age3 && FIX616.age3() > 3000) { FIX616.reset3(); L.expired++; } } catch (e) {}
 }, 500);
})();
