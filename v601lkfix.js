/* v601lkfix.js - BAGGA LAX 1.6 B4: RUN OUTS tab full of SANTA'S SLEIGH tiles (Charlie's screenshot: 18+ sleighs, the real
 * run outs pushed off the list).
 * Cause: the locker panel renderer (PANEL_RENDER.locker17) is re-wrapped forever while the locker is open. v590fix,
 *   v590uni and v595uni each re-wrap on a timer when the TOP function lacks THEIR OWN flag (__f590 / __rk15u / __rk595),
 *   so they keep wrapping on top of each other (measured: 44 re-wraps in 6 s). v601xmas inserts its sleigh tile each time
 *   it gets a turn on top (it wraps when the top has __f590 but not __s601), so every turn added one more sleigh layer.
 *   The chain also grows without end (each render runs every layer).
 * Fix: (1) a wrapper is never re-wrapped by itself again: when PANEL_RENDER.locker17 is replaced, the new function inherits
 *   the wrap flags of the one it wraps (it really does contain it), so the timers stop stacking. (2) The final HTML keeps
 *   ONE sleigh tile, shows the sleigh's own colour icon (greyed when locked, like the other locked run outs) and counts
 *   it: RUN OUTS n / 8.
 * No ids, storage keys or net messages change. Kill switch: window.__rl_no601lk = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.LKFIX601 || Wn.__rl_no601lk) return;
 const LOG = { err: 0, lastErr: null, sets: 0, dedup: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601lk', w, e); } catch (x) {} };
 const off = () => !!Wn.__rl_no601lk;
 const SLEIGH = 'run_w601sleigh';
 const owns = () => { try { return (V17.ST().inv[SLEIGH] || 0) > 0; } catch (e) { return false; } };
 function fixHtml(h) {
  if (off() || typeof h !== 'string' || h.indexOf('s601run') < 0) return h;
  try {
   const tp = document.createElement('template'); tp.innerHTML = h;
   const root = tp.content, tiles = [...root.querySelectorAll('[data-a="s601run"]')];
   tiles.slice(1).forEach(t => t.remove()); if (tiles.length > 1) LOG.dedup += tiles.length - 1;
   const t = tiles[0];
   if (t) {
    const img = t.querySelector('img');
    try { if (img && Wn.V17 && V17.iconUrl) { img.src = V17.iconUrl(SLEIGH, false); if (!owns()) img.style.filter = 'grayscale(1) brightness(.55)'; } } catch (e) {}
    const sec = t.closest('.f590runs') || root;
    const sp = sec.querySelector('.sh17 span');
    if (sp) { const m = /(\d+)\s*\/\s*(\d+)/.exec(sp.textContent); if (m) sp.textContent = (+m[1] + (owns() ? 1 : 0)) + ' / ' + (+m[2] + 1); }
   }
   return tp.innerHTML;
  } catch (e) { fail('fix', e); return h; }
 }
 const FLAGS = ['__f590', '__s601', '__rk15u', '__rk595', '__v529', '__sh601', '__lk601'];
 try {
  let cur = PANEL_RENDER.locker17;
  const mine = function () { return fixHtml(cur0.apply(this, arguments)); };
  let cur0 = cur;
  mine.__lk601 = 1; FLAGS.forEach(k => { if (cur && cur[k]) mine[k] = cur[k]; });
  cur = mine;
  Object.defineProperty(PANEL_RENDER, 'locker17', {
   configurable: true, enumerable: true,
   get() { return cur; },
   set(f) {
    LOG.sets++;
    if (typeof f === 'function' && typeof cur === 'function' && f !== cur) FLAGS.forEach(k => { try { if (cur[k] && !f[k]) f[k] = cur[k]; } catch (e) {} });
    // the dedupe always runs last: keep it on top
    if (typeof f === 'function' && !f.__lkTop) { const inner = f; const top = function () { return fixHtml(inner.apply(this, arguments)); }; FLAGS.forEach(k => { if (inner[k]) top[k] = inner[k]; }); top.__lkTop = 1; cur = top; }
    else cur = f;
   }
  });
  mine.__lkTop = 1;
 } catch (e) { fail('install', e); }
 Wn.LKFIX601 = { LOG, fixHtml };
})();
