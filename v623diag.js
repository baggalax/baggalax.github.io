/* v623diag.js - BAGGA LAX 1.6 B23 (Friday): MENU-TAP DIAGNOSTICS (on-device logger, look only)
 * Why: Charlie (B22 TestFlight): MENU buttons stop working after about 5 taps; it does not happen headless.
 * What it records (always, tiny ring buffers; listeners are passive, never preventDefault / stopPropagation):
 *  - the last 30 touchstart / touchend / pointerdown / pointerup / click events: time, type, target (tag#id.class "text"),
 *    screen, and handled: 'P' = some handler called preventDefault, 'S' = a handler stopped it before it bubbled back to
 *    window (handled by a DOM button / the canvas code), 'B' = bubbled to window untouched (nobody took it), trusted or not;
 *  - the last frame error: game.js err18 (step / render / recover) and window 'error' / 'unhandledrejection';
 *  - FAKE: column taps counted by v614, its arm state, v507's armed / used flags, carrier team / ball state.
 *  - the rAF loop: callbacks counted through a pass-through requestAnimationFrame wrapper; age of the last tick.
 * Shows: a small box top-right (pointer-events none) only while the existing TAP DEBUG (v619tapdbg) is on.
 *  window.DIAG623.dump() returns the same text (for a screenshot / copy).
 * Kill: window.__rl_no623diag (read at load). No behaviour, ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.DIAG623 || Wn.__rl_no623diag) return;
 const N = 30, ev = [], L = Wn.DIAG623 = { ev: ev, err: null, raf: 0, rafT: 0, frames: 0 };
 const now = () => (Wn.performance && performance.now) ? performance.now() : Date.now();
 const scr = () => { try { return typeof screen === 'string' ? screen : '?'; } catch (e) { return '?'; } };
 const desc = el => {
  try {
   if (!el || el.nodeType !== 1) return String(el && el.nodeName || '-');
   let s = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
   const t = (el.getAttribute && el.getAttribute('aria-label')) || (el.tagName !== 'CANVAS' && el.textContent) || '';
   if (t) s += ' "' + String(t).trim().slice(0, 14) + '"';
   return s.slice(0, 48);
  } catch (e) { return '?'; }
 };
 // ---- events: capture logs, bubble marks handled ----
 const live = new WeakMap();
 const TYPES = ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'click'];
 const cap = e => {
  try {
   const r = { t: now(), ty: e.type, el: desc(e.target), s: scr(), h: 'S', tr: e.isTrusted ? 1 : 0 };
   ev.push(r); if (ev.length > N) ev.shift(); live.set(e, r);
   setTimeout(() => { try { if (e.defaultPrevented) r.pd = 1; } catch (x) {} }, 0);   // after dispatch: a stopped event may still have been prevented
  } catch (x) {}
 };
 const bub = e => { try { const r = live.get(e); if (r) r.h = e.defaultPrevented ? 'P' : 'B'; } catch (x) {} };
 for (const ty of TYPES) {
  try { Wn.addEventListener(ty, cap, { capture: true, passive: true }); Wn.addEventListener(ty, bub, { passive: true }); } catch (e) {}
 }
 // ---- errors ----
 const setErr = (where, err) => { try { L.err = { where: where, s: scr(), msg: String(err && err.message || err).slice(0, 120), at: Date.now() }; } catch (e) {} };
 try {
  const e0 = Wn.err18;
  if (typeof e0 === 'function') Wn.err18 = function (err, where) { setErr('err18 ' + where, err); return e0.apply(this, arguments); };
 } catch (e) {}
 try { Wn.addEventListener('error', e => setErr('window', e && (e.error || e.message)), { passive: true }); } catch (e) {}
 try { Wn.addEventListener('unhandledrejection', e => setErr('promise', e && e.reason), { passive: true }); } catch (e) {}
 // ---- rAF: pass-through counter ----
 try {
  const raf0 = Wn.requestAnimationFrame;
  if (typeof raf0 === 'function') Wn.requestAnimationFrame = function (cb) {
   if (typeof cb !== 'function') return raf0.apply(Wn, arguments);
   return raf0.call(Wn, function (t) { L.raf++; L.rafT = now(); return cb.apply(this, arguments); });
  };
 } catch (e) {}
 // ---- text + overlay ----
 L.dump = function () {
  const t = now(), out = [];
  out.push('DIAG623 ' + scr() + ' raf ' + L.raf + ' last ' + (L.rafT ? Math.round(t - L.rafT) + 'ms' : '-') + (L.rafT && t - L.rafT > 500 ? ' STALLED' : ''));
  try { const H = Wn.HUD614, F = Wn.V507FAKE && V507FAKE.F; if (H && H.ST) out.push('FAKE taps ' + ((H.ST.taps || {}).fake | 0) + ' arm ' + (H.ARM && H.ARM.k || '-') + ' F ' + (F ? (F.armed ? 'A' : '-') + (F.used ? 'U' : '-') : '?') + ' car ' + (typeof game !== 'undefined' && game && game.carrier ? game.carrier.team + '/' + (game.ball && game.ball.state) : '-')); } catch (e) {}
  out.push('ERR ' + (L.err ? L.err.where + ' @' + L.err.s + ' ' + Math.round((Date.now() - L.err.at) / 1000) + 's: ' + L.err.msg : 'none'));
  for (let i = ev.length - 1; i >= 0 && out.length < 32; i--) {
   const r = ev[i];
   out.push(((t - r.t) / 1000).toFixed(1) + 's ' + r.ty.replace('pointer', 'p').replace('touch', 't') + ' ' + (r.pd ? 'P' : r.h) + (r.tr ? '' : '*') + ' ' + r.s + ' ' + r.el);
  }
  return out.join('\n');
 };
 let box = null;
 const tdOn = () => { try { return !!(Wn.TAPDBG619 && TAPDBG619.on && TAPDBG619.on()); } catch (e) { return false; } };
 setInterval(() => {
  try {
   if (!tdOn()) { if (box) box.style.display = 'none'; return; }
   if (!box) {
    box = D.createElement('div'); box.id = 'diag623';
    box.style.cssText = 'position:fixed;right:2px;top:2px;max-width:46vw;max-height:70vh;overflow:hidden;z-index:2147483646;pointer-events:none;background:rgba(0,0,0,.72);color:#7dff7a;font:8px/9px monospace;white-space:pre;padding:2px 3px;';
    (D.body || D.documentElement).appendChild(box);
   }
   box.style.display = ''; box.textContent = L.dump();
  } catch (e) {}
 }, 500);
})();
