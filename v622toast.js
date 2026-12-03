/* v622toast.js - BAGGA LAX 1.6 B22 (Friday): LOBBY TOASTS - CLEAR SPOT, NEVER OVER A POPUP, NEVER STUCK
 * Bugs (Charlie, B21): (a) "THE GLOW STICK (YELLOW) ON BARROWMAN" drawn across the box lobby hero's face; (b) on the crew
 *  card close-up "ONE CREW AT A TIME: ... REPLACES SANTA" + "ALEX TINDALL HIRED" stayed on screen over the card popup.
 * Cause: v598fix TOAST598 draws lobby toasts as a DOM layer (#toast598, top z-index) centred on the hero at logical y 54
 *  (= the hero's head in every lobby). It is refreshed only from the lobby's own draw (drawToasts): while a DOM popup covers
 *  the lobby that draw does not run, so the layer kept its last content (no time-out) on top of the popup.
 * Fix (kill __rl_no622toast, read live):
 *  - lobby toasts sit at y 20 (top of the hero area, above the uniform plate - the spot v612 already used for the sweater);
 *  - while a popup / modal / dialog is open the toast layer is hidden (the popup is the feedback; nothing over its card/text);
 *  - a watchdog hides the layer when the lobby has not refreshed it for 0.4 s, and every toast still ends 2.6 s after it
 *    was made (same list, same timing as before). Canvas toasts outside lobbies: unchanged.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.TOAST622) return;
 const L = Wn.TOAST622 = { hid: 0, stale: 0 };
 const off = () => !!Wn.__rl_no622toast;
 const vis = el => { try { if (!el) return false; const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 40 && r.height > 40; } catch (e) { return false; } };
 const SEL = '[role=dialog],.pi17,.cp600,.pv602,#shop26,#vets489pop,#tb570pop,#lvl478,#acct23,#tut26card,.pop17';
 function popup() {
  try { const V = Wn.V17; if (V && ((V.pop && V.pop()) || (V.modal && V.modal()))) return true; } catch (e) {}
  try { for (const el of D.querySelectorAll(SEL)) if (vis(el)) return true; } catch (e) {}
  return false;
 }
 L.popup = popup;
 let last = 0;
 const layer = () => D.getElementById('toast598');
 function wrap() {
  const T0 = Wn.TOAST598; if (typeof T0 !== 'function' || T0.__t622) return;
  const f = function (list) {
   if (off()) return T0.apply(this, arguments);
   last = performance.now();
   const y0 = Wn.__t598y; Wn.__t598y = 20;   // the clear spot (v598 list ageing / lobby test unchanged)
   let r;
   try { r = T0.apply(this, arguments); } finally { Wn.__t598y = y0; }
   try { if (r && popup()) { const tl = layer(); if (tl && tl.style.display !== 'none') { tl.style.display = 'none'; L.hid++; } } } catch (e) {}
   return r;
  };
  f.__t622 = 1; Wn.TOAST598 = f;
 }
 setTimeout(wrap, 0);   // after v612kit's own setTimeout wrap
 setInterval(() => {   // watchdog: nobody refreshed the layer (popup, screen change) -> it goes away
  try { if (off()) return; const tl = layer(); if (tl && tl.style.display !== 'none' && performance.now() - last > 400) { tl.style.display = 'none'; L.stale++; } } catch (e) {}
 }, 250);
})();
