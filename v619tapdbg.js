/* v619tapdbg.js - BAGGA LAX 1.6 B17 (Friday): HIDDEN TAP DEBUG MODE
 * Why: Charlie (B16 iPhone): "a lot of back buttons and stuff still don't work"; the B11-B15 tap fixes pass in Chromium but
 *  WKWebView drops some taps. We need to SEE a failed tap on the device.
 * Turn on: SETTINGS > CONTROLS, press and hold the CONTROLS title (top middle) ~1 s (toggles; saved per device in
 *  rl_tapdbg619), or window.__rl_tapdbg = 1. Off by default; nothing changes for players.
 * Shows (bottom-left box, pointer-events none, never blocks or prevents anything; all listeners passive / capture):
 *  touchstart / end / cancel counts, the element under the finger at start and at end (tag#id.class "text"), whether some
 *  handler already called preventDefault at start, how far it moved, how long it took, whether a click arrived (trusted =
 *  native, synthetic = TAP611 el.click()) and on what, TAP611 counters that changed (fired / cancelMove / cancelOff /
 *  rebuilt / dupDrop), the topmost element at the lift point (catches invisible overlays such as #t618 .blk), active
 *  element (a focused search input), screen name. A yellow dot marks each touchstart, green = click fired, red = no click.
 * Kill: window.__rl_no619tapdbg
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.TAPDBG619 || Wn.__rl_no619tapdbg) return;
 const KEY = 'rl_tapdbg619';
 let saved = false; try { saved = localStorage.getItem(KEY) === '1'; } catch (e) {}
 const on = () => !!(Wn.__rl_tapdbg || saved);
 const C = { s: 0, e: 0, c: 0, clicks: 0 };
 let cur = null, lastLine = [], box = null, dots = [];
 const desc = el => {
  if (!el || !el.tagName) return String(el);
  let s = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 18); if (t) s += ' "' + t + '"';
  const p = el.parentElement; if (p && p.id && p.id !== el.id) s += ' <' + p.id;
  return s.slice(0, 70);
 };
 const snap611 = () => { try { const T = Wn.TAP611; return T ? { f: T.fired, m: T.cancelMove, o: T.cancelOff, r: T.rebuilt, d: T.dupDrop } : null; } catch (e) { return null; } };
 function ensure() {
  if (box) return;
  box = D.createElement('div'); box.id = 'tapdbg619';
  box.style.cssText = 'position:fixed;left:max(4px,env(safe-area-inset-left));bottom:4px;z-index:2147483647;pointer-events:none;background:rgba(0,0,0,.78);color:#7dff7a;font:9px/1.25 ui-monospace,Menlo,monospace;padding:3px 5px;max-width:62vw;white-space:pre-wrap;word-break:break-all;border:1px solid #ffe14d';
  D.body.appendChild(box);
 }
 function dot(x, y, col) {
  const d = D.createElement('div');
  d.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:4px;border:1px solid #000;left:' + Math.round(x) + 'px;top:' + Math.round(y) + 'px;background:' + col;
  D.body.appendChild(d); dots.push(d); while (dots.length > 6) { const o = dots.shift(); o.remove(); }
  return d;
 }
 function show() {
  if (!on()) { if (box) box.style.display = 'none'; dots.forEach(d => d.remove()); dots = []; return; }
  ensure(); box.style.display = 'block';
  let scr = ''; try { scr = screen; } catch (e) {}
  const ae = D.activeElement && D.activeElement !== D.body ? desc(D.activeElement) : '-';
  box.textContent = 'TAP DEBUG  scr:' + scr + '  start ' + C.s + ' end ' + C.e + ' cancel ' + C.c + ' click ' + C.clicks + '\nfocus: ' + ae + '\n' + lastLine.join('\n');
 }
 Wn.addEventListener('touchstart', e => {
  C.s++;
  if (!on()) return;
  try {
   const t = e.changedTouches[0];
   cur = { t0: performance.now(), x: t.clientX, y: t.clientY, st: desc(e.target), pd: e.defaultPrevented, n: e.touches.length, a: snap611(), clicked: null, d: dot(t.clientX, t.clientY, '#ffe14d') };
   lastLine = ['START ' + cur.st + (cur.pd ? '  [preventDefault at start]' : '') + (cur.n > 1 ? '  [' + cur.n + ' fingers]' : '')];
   show();
  } catch (x) {}
 }, { capture: true, passive: true });
 Wn.addEventListener('touchend', e => {
  C.e++;
  if (!on() || !cur) return;
  try {
   const t = e.changedTouches[0], R = cur;
   const mv = Math.round(Math.hypot(t.clientX - R.x, t.clientY - R.y)), ms = Math.round(performance.now() - R.t0);
   const top = D.elementFromPoint(t.clientX, t.clientY);
   lastLine[1] = 'END   ' + desc(e.target) + '  moved ' + mv + 'px ' + ms + 'ms';
   lastLine[2] = 'TOP@lift ' + desc(top);
   // after every handler ran (this listener is early): read the outcome a moment later
   setTimeout(() => {
    try {
     const b = snap611(), a = R.a, ch = [];
     if (a && b) { if (b.f > a.f) ch.push('TAP611 fired'); if (b.m > a.m) ch.push('TAP611 dropped: moved/scrolled/slow'); if (b.o > a.o) ch.push('TAP611 dropped: finger not on the same button / disabled'); if (b.r > a.r) ch.push('panel rebuilt under finger'); if (b.d > a.d) ch.push('duplicate click dropped'); }
     if (e.defaultPrevented && !(b && a && b.f > a.f)) ch.push('touchend preventDefault by another handler (no native click)');
     lastLine[3] = 'CLICK ' + (R.clicked ? R.clicked : 'NONE') + (ch.length ? '\n' + ch.join('; ') : (R.clicked ? '' : '\nno handler took it (not a known button, or the click was never synthesized)'));
     try { R.d.style.background = R.clicked ? '#7dff7a' : '#ff4a3a'; } catch (x) {}
     show();
    } catch (x) {}
   }, 450);
   show();
  } catch (x) {}
 }, { capture: true, passive: true });
 Wn.addEventListener('touchcancel', () => { C.c++; if (!on()) return; lastLine[1] = 'CANCEL (iOS took the touch: scroll / edge gesture / system)'; show(); }, { capture: true, passive: true });
 Wn.addEventListener('click', e => { C.clicks++; if (!on() || !cur) return; if (performance.now() - cur.t0 < 1500) cur.clicked = (e.isTrusted ? 'native ' : 'synthetic ') + desc(e.target); }, { capture: true, passive: true });
 // canvas buttons (uiSpecs) answer through game.js, not the DOM: log the spec under the finger
 Wn.addEventListener('pointerdown', e => {
  if (!on() || !cur) return;
  try { const cv = D.getElementById('ui') || D.querySelector('canvas'), r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; const s = (uiSpecs || []).find(u => x >= u.x && x <= u.x + u.w && y >= u.y && y <= u.y + u.h); if (s) lastLine[0] += '\n  canvas btn: ' + String(s.label).slice(0, 24); } catch (x) {}
 }, { capture: true, passive: true });
 // long-press the CONTROLS title (canvas, top middle) while SETTINGS > CONTROLS is open
 let lp = null;
 Wn.addEventListener('touchstart', e => {
  try {
   if (!(Wn.V468CTL && V468CTL.st && V468CTL.st.open)) return;
   const t = e.changedTouches[0], cv = D.getElementById('ui') || D.querySelector('canvas'), r = cv.getBoundingClientRect();
   const x = (t.clientX - r.left) / r.width * W, y = (t.clientY - r.top) / r.height * H;
   if (y > 18 || Math.abs(x - W / 2) > 50) return;
   const id = t.identifier;
   lp = setTimeout(() => { lp = null; saved = !saved; try { if (saved) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (x2) {} try { V17.toast && V17.toast(saved ? 'TAP DEBUG ON' : 'TAP DEBUG OFF', '#ffe14d'); } catch (x2) {} show(); }, 900);
   const clr = ev => { for (const c of ev.changedTouches) if (c.identifier === id) { if (lp) clearTimeout(lp); lp = null; Wn.removeEventListener('touchend', clr, true); Wn.removeEventListener('touchcancel', clr, true); } };
   Wn.addEventListener('touchend', clr, true); Wn.addEventListener('touchcancel', clr, true);
  } catch (x) {}
 }, { capture: true, passive: true });
 setInterval(() => { if (on() || box && box.style.display !== 'none') show(); }, 500);
 Wn.TAPDBG619 = { C: C, on: on, lines: () => lastLine.slice() };
})();
