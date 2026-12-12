/* v605uikb.js - Bagga Lax 1.6 B8b: typing never shrinks or freezes the game (Charlie, iPhone: LOCKER ROOM search).
 * Bug: tapping ANY text field (locker search, edit names, codes, team / coach / player names, playmaker names ...) shrank
 *   the whole game into a thin strip in the middle of the screen and it froze until the keyboard closed.
 * Cause: the iOS keyboard shrinks the VISUAL viewport. v41ios blocks the resize EVENTS while typing, but v473safe.js re-reads
 *   window.visualViewport on EVERY frame (render wrapper -> fix(false) -> dims()) and re-lays out the canvas to the new
 *   height (W stays 300..400 wide, SCALE = keyboard-height / 180 -> a strip), re-allocating the full-size canvas each frame
 *   while the keyboard slides in. game.js resize() reads the same numbers through vp2318() on its own timers.
 * Fix (no game.js / v473safe edits):
 *   1. LOCK: while a text field has focus, vp2318() (which both game.js resize() and v473safe dims() ask first) answers the
 *      full-screen size measured just before the field took focus. The canvas keeps its size and scale; nothing is
 *      re-allocated. When the last field loses focus the lock is dropped and resize() runs once (plus 2 late checks) so
 *      the layout is exactly back.
 *   2. INPUT BAR: on touch devices the focused field itself is lifted into a fixed bar that sits right above the keyboard
 *      (top = visualViewport.offsetTop + height), 16 px font (iOS never zooms), with a DONE button. The bar is put next to
 *      the field while it is up (same stacking context as the field's panel, so it never covers the field). The field is not moved
 *      in the DOM (moving would blur it): it is restyled in place and a same-size placeholder keeps the panel layout. Its own
 *      input / Enter / blur handlers all keep working. Fields inside a transformed parent (fixed would not be fixed there)
 *      only get the 16 px font.
 *   3. LOOP: the frame loop is watched while typing; if no frame ran for 250 ms one frame is run by hand (a duplicate
 *      requestAnimationFrame chain is dropped, so there is never more than one loop).
 *   4. The page is kept scrolled to 0,0 while typing (iOS scrolls the page to show the field).
 * No ids, storage keys or network messages. Kill switch: window.__rl_no605kb = true (read live).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.KB605) return;
 const LOG = { err: [], locks: 0, lifts: 0, manual: 0, dupes: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 200)); };
 const off = () => !!(Wn.__rl_no605kb || Wn.__rl_v124gb);
 const NOTXT = /^(button|checkbox|radio|range|submit|reset|file|color|hidden|image)$/i;
 const isField = a => !!a && a.id !== 'kb605done' && ((a.tagName === 'INPUT' && !NOTXT.test(a.type || '')) || a.tagName === 'TEXTAREA' || a.isContentEditable);
 const typing = () => isField(D.activeElement);
 const touch = () => { try { return 'ontouchstart' in Wn && (!Wn.matchMedia || Wn.matchMedia('(pointer:coarse)').matches || Wn.__rl_kb605touch); } catch (e) { return true; } };

 /* ---------- 1. size lock ---------- */
 const VP0 = typeof Wn.vp2318 === 'function' ? Wn.vp2318 : null;
 function rawDims() {
  const q = VP0 ? VP0() : null; if (q) return q;
  const vv = Wn.visualViewport;
  return [Math.round(vv ? Math.min(Wn.innerWidth, vv.width * vv.scale) : Wn.innerWidth), Math.round(vv ? Math.min(Wn.innerHeight, vv.height * vv.scale) : Wn.innerHeight)];
 }
 let lock = null, good = null;
 // the last full size seen while nobody was typing (the keyboard may already be sliding in at focusin)
 setInterval(() => { try { if (!lock && !typing()) good = rawDims(); } catch (e) {} }, 250);
 try { good = rawDims(); } catch (e) {}
 Wn.vp2318 = function () {
  if (lock && !off()) return lock.slice();
  return VP0 ? VP0.apply(this, arguments) : null;
 };
 function relayout() { try { if (Wn.scrollX || Wn.scrollY) Wn.scrollTo(0, 0); } catch (e) {} try { if (typeof Wn.resize === 'function') Wn.resize(); } catch (e) { fail('resize', e); } }
 function doLock() {
  if (lock || off()) return;
  const r = rawDims();
  // keyboard already up (focus moved from another field / late focusin): use the last full size
  lock = good && r[1] < good[1] * .85 ? good.slice() : r;
  LOG.locks++;
 }
 function unlock() {
  if (!lock) return;
  lock = null;
  relayout(); [120, 400, 900].forEach(t => setTimeout(() => { if (!lock) { relayout(); good = rawDims(); } }, t));
 }

 /* ---------- 2. the input bar ---------- */
 let bar = null, cur = null, ph = null, saved = '';
 const BAR_H = 52;
 function css() {
  if (D.getElementById('kb605css')) return;
  const st = D.createElement('style'); st.id = 'kb605css';
  st.textContent = '#kb605bar{position:fixed;left:0;right:0;height:' + BAR_H + 'px;z-index:2147482000;background:#0b141a;border-top:2px solid #ffe14d;box-shadow:0 -3px 0 #000;display:none;box-sizing:border-box}' +
   '#kb605bar button{position:absolute;right:max(10px,env(safe-area-inset-right));top:8px;height:34px;min-width:78px;font:bold 16px ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;border:0;border-radius:3px;background:#7dff7a;color:#0b1a20;box-shadow:0 2px 0 #000;-webkit-appearance:none;appearance:none;touch-action:manipulation}' +
   '.kb605lift{position:fixed!important;left:max(12px,env(safe-area-inset-left))!important;right:calc(max(10px,env(safe-area-inset-right)) + 92px)!important;width:auto!important;max-width:none!important;height:36px!important;min-height:0!important;margin:0!important;' +
   'font-size:16px!important;line-height:normal!important;z-index:2147483000!important;box-sizing:border-box!important;transform:none!important;flex:none!important;padding:4px 10px!important;' +
   'background:#e8f4f6!important;color:#0b1a20!important;border:2px solid #2cc4dc!important;border-radius:3px!important;opacity:1!important;visibility:visible!important}' +
   '.kb605font{font-size:16px!important}';
  (D.head || D.documentElement).appendChild(st);
 }
 function mkBar() {
  if (bar) return bar;
  css();
  bar = D.createElement('div'); bar.id = 'kb605bar'; bar.setAttribute('aria-hidden', 'true');
  const b = D.createElement('button'); b.type = 'button'; b.id = 'kb605done'; b.textContent = 'DONE';
  // pointerdown keeps the field focused until we blur it ourselves (so its own blur/change handlers run once)
  b.addEventListener('pointerdown', e => e.preventDefault());
  b.addEventListener('mousedown', e => e.preventDefault());
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); try { if (cur) cur.blur(); else if (D.activeElement) D.activeElement.blur(); } catch (x) {} });
  bar.appendChild(b);
  D.body.appendChild(bar);
  return bar;
 }
 function transformed(el) {
  for (let p = el.parentElement; p && p !== D.body; p = p.parentElement) {
   const s = getComputedStyle(p);
   if ((s.transform && s.transform !== 'none') || (s.filter && s.filter !== 'none') || (s.perspective && s.perspective !== 'none') || /transform|filter/.test(s.willChange || '') || (s.contain && /paint|layout|strict|content/.test(s.contain))) return true;
  }
  return false;
 }
 function place() {
  if (!bar || !cur) return;
  const vv = Wn.visualViewport, bottom = vv ? vv.offsetTop + vv.height : Wn.innerHeight;
  const top = Math.max(0, Math.round(bottom - BAR_H));
  const t = top + 'px';
  if (bar.style.top !== t) bar.style.top = t;
  if (cur.classList.contains('kb605lift')) { const ti = (top + 8) + 'px'; if (cur.style.getPropertyValue('top') !== ti) cur.style.setProperty('top', ti, 'important'); }
  try { if (Wn.scrollX || Wn.scrollY) Wn.scrollTo(0, 0); } catch (e) {}
 }
 function lift(el) {
  if (cur === el) return;
  drop();
  cur = el; LOG.lifts++;
  css();
  if (!touch() || transformed(el)) { el.classList.add('kb605font'); return; }
  try {
   const r = el.getBoundingClientRect(), s = getComputedStyle(el);
   ph = D.createElement('span'); ph.className = 'kb605ph'; ph.setAttribute('aria-hidden', 'true');
   ph.style.cssText = 'display:' + (s.display === 'block' ? 'block' : 'inline-block') + ';width:' + r.width + 'px;height:' + r.height + 'px;margin:' + s.margin + ';flex:' + s.flex + ';vertical-align:middle;visibility:hidden';
   saved = el.getAttribute('style') || '';
   el.parentNode.insertBefore(ph, el.nextSibling);
   el.classList.add('kb605lift');
   // the bar goes next to the field: same stacking context, so it can sit above the panel but under the field
   const b = mkBar(); if (b.parentNode !== el.parentNode) el.parentNode.insertBefore(b, ph.nextSibling);
   b.style.display = 'block';
   place();
  } catch (e) { fail('lift', e); }
 }
 function drop() {
  const el = cur; cur = null;
  if (!el) return;
  try {
   el.classList.remove('kb605lift', 'kb605font');
   if (el.style.getPropertyValue('top')) { if (saved) el.setAttribute('style', saved); else el.style.removeProperty('top'); }
   saved = '';
   if (ph && ph.parentNode) ph.parentNode.removeChild(ph);
   ph = null;
   if (bar) { bar.style.display = 'none'; if (bar.parentNode !== D.body) D.body.appendChild(bar); }
  } catch (e) { fail('drop', e); }
 }
 D.addEventListener('focusin', e => {
  if (off()) return;
  const t = e.target;
  if (!isField(t)) return;
  doLock(); lift(t);
  setTimeout(place, 50);
 }, true);
 D.addEventListener('focusout', e => {
  const t = e.target;
  if (t !== cur && !isField(t)) return;
  setTimeout(() => {
   if (typing() && !off()) { lift(D.activeElement); return; }   // moved straight to another field: stay locked
   drop(); unlock();
  }, 60);
 }, true);
 // a field that is removed while focused (panel re-render) never sends focusout on some engines
 setInterval(() => { try { if (cur && (!cur.isConnected || D.activeElement !== cur) && !typing()) { drop(); unlock(); } if (off() && (lock || cur)) { drop(); unlock(); } } catch (e) {} }, 300);
 if (Wn.visualViewport) { Wn.visualViewport.addEventListener('resize', place); Wn.visualViewport.addEventListener('scroll', place); }
 Wn.addEventListener('scroll', () => { if (cur) place(); }, { passive: true });
 Wn.addEventListener('resize', () => { if (cur) place(); }, true);
 setInterval(() => { if (cur) place(); }, 100);   // the keyboard slides in over ~250 ms; follow it
 // 1.6.2 (Charlie, Dec 10: Android players can't tap buttons): on Android the keyboard can be closed with the BACK button /
 //  swipe while the field KEEPS focus, so the DONE bar (fixed, full width, z top) stayed at the bottom of the screen over the
 //  buttons (PLAY OFFLINE FOR NOW, the lobby's bottom row). Now: once the keyboard was seen up and the screen is back to its
 //  full height, the field is let go (blurred) and the bar goes away. Kill: __rl_no644kb
 let kbUp = false, kbT = 0;
 setInterval(() => {
  try {
   if (!cur || Wn.__rl_no644kb) { kbUp = false; return; }
   const vv = Wn.visualViewport, h = vv ? vv.height * (vv.scale || 1) : Wn.innerHeight;
   const full = Math.max(lock ? lock[1] : 0, good ? good[1] : 0, 1);
   if (h < full * .85) { kbUp = true; kbT = Date.now(); return; }
   if (kbUp && h >= full * .95 && Date.now() - kbT > 250) { kbUp = false; LOG.kbGone = (LOG.kbGone | 0) + 1; try { cur.blur(); } catch (e) {} setTimeout(() => { try { if (cur && D.activeElement !== cur) { drop(); unlock(); } } catch (e) {} }, 120); }
  } catch (e) {}
 }, 150);

 /* ---------- 3. the loop never stalls ---------- */
 let lastRun = performance.now();
 if (typeof Wn.frame === 'function') {
  const F0 = Wn.frame;
  Wn.frame = function () {
   const t = performance.now();
   if (t - lastRun < 3) { LOG.dupes++; return; }   // a second rAF chain (after a hand-run frame): let it die
   lastRun = t;
   return F0.apply(this, arguments);
  };
  setInterval(() => {
   if (off() || !(lock || cur)) return;
   if (performance.now() - lastRun > 250) { LOG.manual++; try { Wn.frame(); } catch (e) { fail('frame', e); } }
  }, 125);
 }
 Wn.KB605 = { LOG: LOG, lock: () => lock && lock.slice(), cur: () => cur, unlock: unlock };
})();
