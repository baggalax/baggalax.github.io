/* v611fix.js - Bagga Lax 1.6 B11 (Friday): "SOMETIMES BUTTONS JUST DON'T WORK" + UNIFORM TAKES SEVERAL TAPS
 * Bug (Charlie, iPhone + iPad): some taps do nothing; picking a uniform in the UNIFORM tab needs 2-3 taps.
 * Causes (all on the path finger-up -> 'click'; every button in the game waits for the browser's synthetic click):
 *   1. The DOM panels (locker / UNIFORM tab, shop, hubs) are rebuilt with innerHTML whenever panelVer changes (any
 *      panelDirty(): the 20 s Live-Ops refresh, toasts, card painter, online pushes ...). If that lands between finger-down
 *      and finger-up, the tile under the finger is a NEW element: the browser sends the click to the common ancestor or
 *      drops it, and game.js's panel handler ignores a target that is no longer in #panel. (iOS WebKit cancels a tap whose
 *      node changed under the finger; desktop Chromium re-targets it, so the harness cannot show the loss itself.)
 *   2. iOS 'hover' rule: when a touch changes content on hover (pointerenter -> new text, e.g. the season difficulty
 *      picker #df2503), iOS treats the first tap as a hover and only the second tap clicks.
 *   3. iOS drops the synthetic click on small finger drift or a busy main thread (heavy frame on finger-up).
 * Fix: a tap is decided on finger-up by the game itself instead of waiting for the browser's click: one finger, down and up on
 *   the same button (matched by its identity: #ui .hb data-k, #panel data-a + data-v, uniform picker data-u, popup buttons),
 *   moved < 9 px, < 900 ms, no list scroll in between -> the native click is cancelled (touchend preventDefault) and the
 *   button's own click handler is run once (el.click()) on the CURRENT element with that identity (survives a rebuild).
 *   Every existing guard still runs (screen checks, input lock, the v608 wall-pass swallow, the v609 list drag, v605 press
 *   flash / deferral) because it is the same click event; taps another add-on already took (preventDefault /
 *   stopPropagation on touchstart: FAKE disc, playmaker pieces) are left alone. A stray native click on the same button within
 *   700 ms is dropped, so nothing can fire twice. Mouse, pen and keyboard are unchanged.
 * Uniform tab: with (1) the first tap always selects; the panel redraws on the next frame (panelDirty -> syncPanel).
 * Read-back: window.TAP611 { fired, cancelMove, cancelOff, rebuilt, dupDrop }.  Kill switch: window.__rl_no611tap = true.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.TAP611) return;
 const L = Wn.TAP611 = { fired: 0, cancelMove: 0, cancelOff: 0, rebuilt: 0, dupDrop: 0, err: [] };
 const off = () => !!(Wn.__rl_no611tap || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const SEL = '#ui .hb, #panel [data-a], #rk15pick [data-u], #rk15pick .x, #df2503 button, #shop26 button, #tb570pop button, #vets489pop button';
 // 1.6 B12 (Charlie, B11 iPhone: "a lot of back buttons don't work"): the popups' own buttons (? help BACK, EDIT NAMES DONE,
 // CREW pick CLOSE, the 12 DAYS calendar, card / item close-ups ...) were not in the list above, so they still waited for
 // iOS's own click, which iOS drops (finger drift, busy frame, hover rule). Now every <button> / [role=button] gets the same
 // tap-on-lift; buttons with no stable identity count only if the SAME element is still there (else iOS's click, as before).
 // Kill: window.__rl_no612tap (back to the list above).
 const pick = n => n && n.closest ? (n.closest(SEL) || (Wn.__rl_no612tap ? null : n.closest('button, [role=button]'))) : null;   // the old list first (keeps its identities)
 const NATIVE = 'input, select, textarea, a[href], label, [contenteditable]';
 const esc = s => (Wn.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&');
 function ident(el) {
  if (!el) return null;
  if (el.classList.contains('hb')) return { sel: '#ui .hb[data-k="' + esc(el.dataset.k || '') + '"]' };
  if (el.dataset && el.dataset.a != null) return { sel: '#panel [data-a="' + esc(el.dataset.a) + '"]' + (el.dataset.v != null ? '[data-v="' + esc(el.dataset.v) + '"]' : ':not([data-v])') };
  if (el.dataset && el.dataset.u != null) return { sel: '#rk15pick [data-u="' + esc(el.dataset.u) + '"]' };
  if (el.id) return { sel: '#' + esc(el.id) };
  return null;   // no stable identity: only the same element counts
 }
 const scroller = el => { for (let p = el && el.parentElement; p && p !== D.body; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY + s.overflowX)) return p; } return null; };
 let T = null, last = null;   // T: the live touch; last: { el, t } the button we just clicked
 L.reset = () => { try { if (T && T.n) T.n.removeEventListener('touchmove', T.mv, { passive: true }); } catch (x) {} T = null; last = null; };   // B15 v617touch: app switch / banner resets
 L.age = () => T ? performance.now() - T.t0 : 0;
 Wn.addEventListener('touchstart', e => {
  drop(T); T = null;
  if (off() || e.defaultPrevented) return;
  try {
   if (!e.touches || e.touches.length !== 1) return;
   const t = e.changedTouches[0], el = pick(e.target);
   if (!el || el.disabled || (e.target.closest && e.target.closest(NATIVE))) return;
   const sc = scroller(el);
   // a node removed while the finger is down keeps the touch but its events no longer reach window: listen on it too
   const n = e.target, mv = ev => { if (T && !n.isConnected) moveH(ev); };
   try { n.addEventListener('touchend', ev => { if (T && !n.isConnected) endH(ev); }, { once: true, passive: false }); n.addEventListener('touchmove', mv, { passive: true }); } catch (x) {}
   T = { n: n, mv: mv, ev: e, id: t.identifier, x: t.clientX, y: t.clientY, t0: performance.now(), el: el, id2: ident(el), sc: sc, st: sc ? sc.scrollTop + ',' + sc.scrollLeft : '', r0: el.getBoundingClientRect() };
  } catch (x) { fail('start', x); T = null; }
 }, { passive: true, capture: true });   // capture: panels stop touchstart propagation (scroll isolation)
 function moveH(e) {
  if (!T) return;
  try { for (const t of e.changedTouches) if (t.identifier === T.id && Math.hypot(t.clientX - T.x, t.clientY - T.y) > 9) { drop(T); T = null; L.cancelMove++; return; } } catch (x) { drop(T); T = null; }
 }
 Wn.addEventListener('touchmove', moveH, { passive: true, capture: true });
 Wn.addEventListener('touchcancel', () => { drop(T); T = null; }, { passive: true, capture: true });
 const drop = R => { try { if (R && R.n) R.n.removeEventListener('touchmove', R.mv, { passive: true }); } catch (x) {} };
 function endH(e) {
  const R = T; T = null; drop(R);
  if (!R || off()) return;
  try {
   if (R.ev.defaultPrevented) return;   // another add-on took this touch at touchstart (FAKE disc, playmaker drag): theirs
   let t = null; for (const c of e.changedTouches) if (c.identifier === R.id) t = c;
   if (!t || e.touches.length) return;
   if (performance.now() - R.t0 > 900 || Math.hypot(t.clientX - R.x, t.clientY - R.y) > 9) { L.cancelMove++; return; }
   // the list scrolled under the finger. 1.6 B12: judged by how far the BUTTON moved on screen (> 9 px), not by any change of
   // scrollTop: a list still settling (smooth scroll on open, e.g. the 12 DAYS calendar) ate taps on CLOSE. Kill: __rl_no612tap
   if (R.sc) { if (Wn.__rl_no612tap) { if ((R.sc.scrollTop + ',' + R.sc.scrollLeft) !== R.st) { L.cancelMove++; return; } }
    else if (R.el.isConnected) { const r1 = R.el.getBoundingClientRect(); if (Math.hypot(r1.left - R.r0.left, r1.top - R.r0.top) > 9) { L.cancelMove++; return; } } }
   // the button now (the panel may have been rebuilt while the finger was down)
   let el = R.el;
   if (!el.isConnected) { el = R.id2 ? D.querySelector(R.id2.sel) : null; if (el) L.rebuilt++; }
   if (!el || el.disabled) { L.cancelOff++; return; }
   // the finger must still be on that button when it lifts
   const top = D.elementFromPoint(t.clientX, t.clientY), at = pick(top);
   const same = at === el || (at && R.id2 && at.matches(R.id2.sel));
   if (!same) { L.cancelOff++; return; }
   if (at !== el) el = at;
   if (!e.cancelable) return;   // cannot stop the native click: let it happen as before
   e.preventDefault();
   last = { el: el, sel: R.id2 && R.id2.sel, t: performance.now() };
   L.fired++;
   el.click();
  } catch (x) { fail('end', x); }
 }
 Wn.addEventListener('touchend', endH, { passive: false, capture: true });
 // a native click that still arrives for the button we just fired: dropped (never twice)
 Wn.addEventListener('click', e => {
  if (!last || !e.isTrusted) return;
  if (performance.now() - last.t > 700) { last = null; return; }
  const b = pick(e.target);
  if (b && (b === last.el || (last.sel && b.matches(last.sel)))) { e.stopImmediatePropagation(); e.preventDefault(); L.dupDrop++; last = null; }
 }, true);
})();
