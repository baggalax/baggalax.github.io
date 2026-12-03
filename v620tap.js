/* v620tap.js - BAGGA LAX 1.6 B18 (Friday): ONE TAP PATH (kill __rl_no620tap, read at load: v611 / v616 tap paths come back)
 * Bug (Charlie, B17 iPhone): buttons not working, needing several taps, slow, or dead after leaving and coming back to the app.
 * Cause: five layers decided taps separately. v611 (tap-on-lift) only took a tap when it was the ONLY finger on the screen
 *  (start and end) and dropped anything slower than 900 ms; v616 part 3 re-fired some touchcancels with its own rules; v617
 *  reset only some of them; the game's own native-click path ran under both. With the move stick held, a tap on any DOM /
 *  canvas button (PAUSE, popups) had no path at all except iOS's own click, which iOS does not send for a 2nd finger.
 *  A touch that started on the column's drawn edge (outside the invisible button) became a game finger (aim / dodge stroke).
 * Fix (one path, here; v611 + v616 part 3 are switched off when this loads):
 *  - every touch is tracked by its identifier (any number of fingers). touchstart: the button under it is remembered and drawn
 *    pressed at once (DOM buttons: data-p620 style; canvas buttons: the v605 flash). touchend of THAT finger: if it moved
 *    < 12 px, lasted < 1.5 s, the list under it did not scroll and the same button (or its rebuilt twin, same identity) is
 *    under the finger -> the native click is cancelled and the button's click runs once. touchcancel (iOS took the touch)
 *    with a still, short finger on the same button: runs once too. A native click for the same button within 700 ms is dropped.
 *  - the in-game shot column (BTB / FAKE / PASS / JUMP / BULL / CHECK / SWITCH) keeps v614's instant pointerdown path; these
 *    are never clicked twice from here. A touch that lands on the canvas inside a drawn column button (+1-2 u edge: its shadow) never becomes a
 *    game finger: it is given to that button (same v614 pointer path), so the move stick + FAKE/BTB + pull-back always works.
 *  - visibilitychange / pagehide / pageshow / focus / blur / Capacitor resume: all of the above is reset (plus the game's
 *    lobby swipe, shot aim and v617's list). Taps older than 3 s are dropped.
 * Same buttons, same handlers, same guards (screen checks, v605 deferral, input lock). No ids, storage keys or net messages.
 * 1.6 B22 (kill window.__rl_no622tapfwd, read live; Charlie: 'the more buttons I tap, the sooner they stop working'):
 *  - Cause: a column touch stopped the WHOLE touch event. When one touchstart / touchmove / touchend / touchcancel carried a
 *    column finger AND the move-stick finger (iOS batches simultaneous fingers), the game never saw that stick finger's move
 *    or end: it stayed in the game's pointers map, so every later left-side touch became a right-zone touch (game.js inDown:
 *    zone 'R' while the stale joy finger exists) and the stick / buttons stopped answering until a background-resume reset.
 *    The more taps (with the stick held), the sooner it happened. A DOM tap ending in the same event as a column finger was
 *    dropped too (endH returned early), and a reset() mid-hold left v614 / v609 / v617 hold flags set (no pointerup sent).
 *  - Fix: the column finger is still kept from the game, but the event's OTHER canvas fingers are handed to the game's own
 *    inDown / inMove / inUp (what the canvas listener would have done); endH / cancelH go on to the DOM taps after the column;
 *    reset() sends pointercancel for every column finger still held before forgetting it.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.TAP620 || Wn.__rl_no620tap) return;
 Wn.__rl_no611tap = true; Wn.__rl_no616tap = true;   // the old paths step aside (their read-live kill switches)
 const L = Wn.TAP620 = { fired: 0, cancelFire: 0, cancelMove: 0, cancelOff: 0, rebuilt: 0, dupDrop: 0, colTaps: 0, resets: 0, err: [] };
 // v619 tap debug reads TAP611 counters: point it here
 try { if (Wn.TAP611) Object.defineProperties(Wn.TAP611, { fired: { get: () => L.fired + L.cancelFire, configurable: true }, cancelMove: { get: () => L.cancelMove, configurable: true }, cancelOff: { get: () => L.cancelOff, configurable: true }, rebuilt: { get: () => L.rebuilt, configurable: true }, dupDrop: { get: () => L.dupDrop, configurable: true } }); } catch (e) {}
 const fwdOn = () => !Wn.__rl_no622tapfwd;
 const fwd = (e, fn) => {   // 1.6 B22: the event's non-column canvas fingers -> the game (its canvas listener never runs: we stopped the event)
  if (!fwdOn()) return;
  try {
   const C = typeof cv !== 'undefined' ? cv : null; if (!C) return;
   for (const t of e.changedTouches) { if (col.has(t.identifier) || t.target !== C) continue; fn(t); L.fwd = (L.fwd || 0) + 1; }
  } catch (x) { fail('fwd', x); }
 };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const gb = () => !!Wn.__rl_v124gb;
 const SEL = '#ui .hb, #panel [data-a], #rk15pick [data-u], #rk15pick .x, button, [role=button]';
 const NATIVE = 'input, select, textarea, a[href], label, [contenteditable]';
 const COL = /\|(btb|fake|pass|jump|qm|hit|check|switch|bull)614$/;   // v614 pointer path
 const esc = s => (Wn.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&');
 const pick = n => n && n.closest ? n.closest(SEL) : null;
 function ident(el) {
  if (!el) return null;
  if (el.classList.contains('hb')) return '#ui .hb[data-k="' + esc(el.dataset.k || '') + '"]';
  if (el.dataset && el.dataset.a != null) return '#panel [data-a="' + esc(el.dataset.a) + '"]' + (el.dataset.v != null ? '[data-v="' + esc(el.dataset.v) + '"]' : ':not([data-v])');
  if (el.dataset && el.dataset.u != null) return '#rk15pick [data-u="' + esc(el.dataset.u) + '"]';
  if (el.id) return '#' + esc(el.id);
  return null;
 }
 const scroller = el => { for (let p = el && el.parentElement; p && p !== D.body; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY + s.overflowX)) return p; } return null; };
 const TS = new Map();   // identifier -> tracked tap
 let last = null;        // { el, sel, t } the button we just clicked (native duplicate guard)
 // pressed look for DOM buttons (canvas buttons get v605's flash)
 try { const st = D.createElement('style'); st.textContent = '[data-p620]{filter:brightness(1.3)!important}'; D.head.appendChild(st); } catch (e) {}
 const unpress = R => { try { if (R && R.el && R.el.removeAttribute) R.el.removeAttribute('data-p620'); } catch (e) {} };
 const unlisten = R => { try { if (R && R.n) { R.n.removeEventListener('touchend', R.ne, true); R.n.removeEventListener('touchcancel', R.ne, true); R.n.removeEventListener('touchmove', R.nm, true); } } catch (e) {} };
 function forget(id) { const R = TS.get(id); if (R) { unpress(R); unlisten(R); TS.delete(id); } return R; }
 function reset(why) { for (const id of Array.from(TS.keys())) forget(id); last = null;
  if (fwdOn()) for (const c of col.values()) if (c.el) pev(c.el, 'pointercancel', c.pid, { clientX: 0, clientY: 0 });   // 1.6 B22: no hold flag left set
  col.clear(); L.resets++; L.why = why;
  try { if (typeof lobby !== 'undefined' && lobby) lobby.swipe = null; } catch (e) {}
  try { if (Wn.SHOT26 && SHOT26.S) SHOT26.S.aim = null; } catch (e) {} }
 L.reset = reset; L.live = () => TS.size; L.colLive = () => col.size;
 // ---------- canvas touches inside a drawn column button -> that button (never a game finger) ----------
 const col = new Map();   // identifier -> { k, pid }
 function colAt(t) {
  try {
   if (!Wn.HUD614 || !HUD614.own || !HUD614.own() || !HUD614.btns) return null;
   if (Wn.HOLE635 && !Wn.__rl_no635hole && HOLE635.inHole(t.clientX, t.clientY)) return null;   // B31 v635hole: a shot circle under the column takes the tap
   const r = (D.getElementById('ui') || D.querySelector('canvas')).getBoundingClientRect();   // the UI base (.hb overlays use the same box)
   for (const k in HUD614.btns) {
    const el = D.querySelector('#ui .hb[data-k$="|' + k + '614"]');
    let bx;
    if (el) { const b = el.getBoundingClientRect(); const u = b.width / Math.max(1, HUD614.btns[k].w); const ex = Wn.__rl_no634hit ? 1 : 0; bx = { l: b.left - ex * u, t: b.top - ex * u, r: b.right + (2 - (1 - ex)) * u, b: b.bottom + 2 * u }; }   // 1.6 B30 v634: exactly the DRAWN pill (its shadow: +1 u right, +2 u down), no slop left / above
    else continue;   // not usable (grey): nothing to give it to, but still not a game finger -> handled below
    if (t.clientX >= bx.l && t.clientX <= bx.r && t.clientY >= bx.t && t.clientY <= bx.b) return { k: k, el: el };
   }
   // grey pills (drawn, no overlay): swallow so they never start an aim / dodge
   const u = r.width / W;
   for (const k in HUD614.btns) { const q = HUD614.btns[k], ox = r.left + q.x * u, oy = r.top + q.y * (r.height / H);
    const ex = Wn.__rl_no634hit ? 1 : 0; if (t.clientX >= ox - ex * u && t.clientX <= ox + (q.w + 1 + ex) * u && t.clientY >= oy - ex * u && t.clientY <= oy + (q.h + 2) * (r.height / H)) return { k: k, el: null }; }
  } catch (e) { fail('colAt', e); }
  return null;
 }
 const pev = (el, type, id, t) => { try { el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: false, clientX: t.clientX, clientY: t.clientY })); } catch (e) { fail('pev', e); } };
 Wn.addEventListener('touchstart', e => {
  if (gb()) return;
  for (const t of e.changedTouches) {
   try {
    // a canvas finger on the column
    if (e.target && e.target.tagName === 'CANVAS') {
     const c = colAt(t);
     if (c) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); col.set(t.identifier, { k: c.k, el: c.el, pid: 7000 + t.identifier }); L.colTaps++; if (c.el) pev(c.el, 'pointerdown', 7000 + t.identifier, t); e.__col622 = 1; continue; }
    }
    forget(t.identifier);
    if (e.defaultPrevented) continue;   // another add-on took this touch (FAKE disc, playmaker drag)
    const tgt = t.target && t.target.nodeType === 1 ? t.target : e.target;
    const el = pick(tgt);
    if (!el || el.disabled || (tgt.closest && tgt.closest(NATIVE))) continue;
    if (el.classList.contains('hb') && COL.test(el.dataset.k || '')) continue;   // v614 pointerdown owns the shot column
    const sc = scroller(el), id = t.identifier, n = tgt;
    const R = { id: id, n: n, x: t.clientX, y: t.clientY, mx: t.clientX, my: t.clientY, t0: performance.now(), el: el, sel: ident(el), sc: sc, r0: el.getBoundingClientRect(), ev: e };
    // a node removed while the finger is down keeps the touch but its events stop bubbling to window: listen on it too
    R.ne = ev => { if (!n.isConnected) (ev.type === 'touchend' ? endH : cancelH)(ev); };
    R.nm = ev => { if (!n.isConnected) moveH(ev); };
    try { n.addEventListener('touchend', R.ne, true); n.addEventListener('touchcancel', R.ne, true); n.addEventListener('touchmove', R.nm, true); } catch (x) {}
    if (!el.classList.contains('hb')) try { el.setAttribute('data-p620', ''); } catch (x) {}
    TS.set(id, R);
   } catch (x) { fail('start', x); }
  }
  if (e.__col622) fwd(e, t => { try { if (typeof gameInputOn === 'function' && !gameInputOn()) return; inDown('t' + t.identifier, t); } catch (x) { fail('fdown', x); } });
 }, { passive: false, capture: true });
 function moveH(e) {
  let stopped = false;
  for (const t of e.changedTouches) {
   const c = col.get(t.identifier); if (c) { e.stopPropagation(); stopped = true; continue; }
   const R = TS.get(t.identifier); if (!R) continue;
   R.mx = t.clientX; R.my = t.clientY;
   if (Math.hypot(t.clientX - R.x, t.clientY - R.y) > 12) { forget(t.identifier); L.cancelMove++; }
  }
  if (stopped && e.currentTarget === Wn) fwd(e, t => { try { inMove('t' + t.identifier, t); } catch (x) { fail('fmove', x); } });
 }
 Wn.addEventListener('touchmove', moveH, { passive: true, capture: true });
 function judge(R, x, y) {   // -> the element to click, or null
  if (performance.now() - R.t0 > 1500) { L.cancelMove++; return null; }
  if (Math.hypot(x - R.x, y - R.y) > 12) { L.cancelMove++; return null; }
  if (R.sc && R.el.isConnected) { const r1 = R.el.getBoundingClientRect(); if (Math.hypot(r1.left - R.r0.left, r1.top - R.r0.top) > 9) { L.cancelMove++; return null; } }
  let el = R.el;
  if (!el.isConnected) { el = R.sel ? D.querySelector(R.sel) : null; if (el) L.rebuilt++; }
  if (!el || el.disabled) { L.cancelOff++; return null; }
  const top = D.elementFromPoint(x, y), at = pick(top);
  if (!(at === el || (at && R.sel && at.matches(R.sel)))) { L.cancelOff++; return null; }
  return at;
 }
 function colEnd(e, cancel) {
  let any = false;
  for (const t of e.changedTouches) { const c = col.get(t.identifier); if (!c) continue; col.delete(t.identifier); any = true; if (c.el) pev(c.el, cancel ? 'pointercancel' : 'pointerup', c.pid, t); }
  if (any) { e.stopPropagation(); fwd(e, t => { try { inUp('t' + t.identifier, cancel ? null : t, !!cancel); } catch (x) { fail('fup', x); } }); }
  return any;
 }
 function endH(e) {
  if (colEnd(e, false)) { if (e.cancelable) e.preventDefault(); if (!fwdOn()) return; }
  for (const t of e.changedTouches) {
   const R = forget(t.identifier); if (!R || gb()) continue;
   try {
    if (R.ev.defaultPrevented) continue;
    const el = judge(R, t.clientX, t.clientY); if (!el) continue;
    if (e.cancelable) e.preventDefault();   // no native click (it is replaced by this one)
    last = { el: el, sel: R.sel, t: performance.now() };
    L.fired++; el.click();
   } catch (x) { fail('end', x); }
  }
 }
 function cancelH(e) {
  if (colEnd(e, true) && !fwdOn()) return;
  for (const t of e.changedTouches) {
   const R = forget(t.identifier); if (!R || gb()) continue;
   try {
    if (R.ev.defaultPrevented || R.sc || performance.now() - R.t0 > 700) continue;
    const el = judge(R, R.mx, R.my); if (!el) continue;
    last = { el: el, sel: R.sel, t: performance.now() };
    L.cancelFire++; el.click();
   } catch (x) { fail('cancel', x); }
  }
 }
 Wn.addEventListener('touchend', endH, { passive: false, capture: true });
 Wn.addEventListener('touchcancel', cancelH, { passive: true, capture: true });
 Wn.addEventListener('click', e => {
  if (!last || !e.isTrusted) return;
  if (performance.now() - last.t > 700) { last = null; return; }
  const b = pick(e.target);
  if (b && (b === last.el || (last.sel && b.matches(last.sel)))) { e.stopImmediatePropagation(); e.preventDefault(); L.dupDrop++; last = null; }
 }, true);
 // v616 part 3's z-order fix (later drawn canvas button = on top) is kept: it was behind the same kill switch
 try {
  const S0 = Wn.syncUI;
  if (typeof S0 === 'function') Wn.syncUI = function () {
   const r = S0.apply(this, arguments);
   try { const seen = new Set(); let z = 1; for (const s of uiSpecs) { if (seen.has(s.key)) continue; seen.add(s.key); const q = uiEls.get(s.key); if (!q || !q.el) continue; const zs = String(z++); if (q.el.style.zIndex !== zs) q.el.style.zIndex = zs; } } catch (e) {}
   return r;
  };
 } catch (e) { fail('sync', e); }
 // resets (v617touch resets the game's fingers; this resets our own state at the same moments)
 D.addEventListener('visibilitychange', () => reset('vis'));
 ['pagehide', 'pageshow', 'blur', 'focus'].forEach(t => Wn.addEventListener(t, () => reset(t)));
 try { const App = Wn.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App; if (App && App.addListener) { App.addListener('appStateChange', () => reset('app')); App.addListener('resume', () => reset('resume')); } } catch (e) {}
 try { if (Wn.TOUCH617 && TOUCH617.reset) { const R0 = TOUCH617.reset; TOUCH617.reset = function (w) { reset(w); return R0.apply(this, arguments); }; } } catch (e) {}
 setInterval(() => { const t = performance.now(); for (const [id, R] of TS) if (t - R.t0 > 3000) forget(id); }, 500);
})();
