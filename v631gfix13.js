/* v631gfix13.js - BAGGA LAX 1.6 B30 (Friday): CANVAS MEMORY GUARD (iPhone "CANVAS EMPTY @ locker17"). Load after v631gfix12.js.
 * Bug (Charlie, iPhone): a few taps in LOCKER ROOM > CARDS (106 legendaries): card tiles blank, then the watchdog page
 *  "THE SCREEN STOPPED DRAWING - CANVAS EMPTY - wd: canvas empty@locker17".
 * Cause: iOS WebKit caps the total memory of all canvases and frees dropped canvases only when the JS garbage collector
 *  runs. A big collection makes many small canvases (card faces, sprite bakes) quickly; past the cap a NEW canvas gets no
 *  backing store (getContext gives null / it draws nothing). The first sprite or card made after that: the card face is
 *  blank (and cached blank), and a drawImage of the broken canvas / a null context throws inside the frame, so the frame
 *  stops half way and the game canvas stays empty -> watchdog. Chromium has no cap (reproduced here with a simulated cap:
 *  exactly the same page, same message).
 * Fix (kill __rl_no631cvg, read live; per part below):
 *  1) drawImage of a canvas that has no picture (0 width / height, or no backing store) is skipped instead of throwing:
 *     one missing sprite for a frame, never a dead frame.
 *  2) getContext('2d') that fails (null): free memory first (the add-on caches that redraw on demand + the game's no-stick
 *     sprite cache, its canvases released at once), try again; if still null, a do-nothing context is returned so the
 *     caller keeps running (the canvas is marked as having no picture -> 1) skips it).
 *  3) Card faces (v604card, same build): each face canvas is freed right after its PNG is made; blank faces are not cached
 *     and are painted again later (tiles never stay blank).
 *  4) Read-back: window.CVG631 { live() -> canvases alive + total pixels (by file), fails, freed, skipped }.
 * Main game canvas: never resized or replaced here; it was made first and keeps its memory.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.CVG631 || Wn.__rl_no631) return;
 const L = Wn.CVG631 = { fails: 0, retryOk: 0, stubs: 0, skipped: 0, freed: 0, relief: 0, made: 0, err: [] };
 const off = () => !!(Wn.__rl_no631cvg || Wn.__rl_no631);
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 // live counter (WeakRefs: no canvas is kept alive by this)
 const REG = [];
 try {
  const CE = Document.prototype.createElement;
  Document.prototype.createElement = function (t) {
   const e = CE.apply(this, arguments);
   try { if (typeof t === 'string' && t.length === 6 && t.toLowerCase() === 'canvas' && typeof WeakRef === 'function') { L.made++; REG.push(new WeakRef(e)); if (REG.length > 6000) { let j = 0; for (let i = 0; i < REG.length; i++) if (REG[i].deref()) REG[j++] = REG[i]; REG.length = j; } } } catch (x) {}
   return e;
  };
 } catch (e) { fail('ce', e); }
 L.live = () => { let n = 0, px = 0; for (const r of REG) { const c = r.deref(); if (c && c.width && c.height) { n++; px += c.width * c.height; } } return { n, px, mb: Math.round(px * 4 / 1048576) }; };
 // memory relief: caches that are redrawn on demand
 let lastRelief = 0;
 function relief() {
  const t = performance.now(); if (t - lastRelief < 700) return 0; lastRelief = t; L.relief++;
  let n = 0;
  try { if (Wn.WD631 && typeof WD631.freeCaches === 'function') n += WD631.freeCaches() | 0; } catch (e) {}
  try { if (Wn.X631G3 && X631G3.CU) X631G3.CU.clear(); } catch (e) {}
  try { if (Wn.X631G6 && X631G6.ART) X631G6.ART.clear(); } catch (e) {}
  try { if (typeof noStick12 !== 'undefined' && noStick12 && noStick12.size) { for (const c of noStick12.values()) { try { c.width = 0; c.height = 0; n++; } catch (e) {} } noStick12.clear(); } } catch (e) {}
  L.freed += n; return n;
 }
 L.relief = 0; L.free = relief;
 // 2) getContext: a failed 2D context -> relief, retry, else a do-nothing context
 const NOOP = () => {};
 function stub(cv) {
  const blank = (w, h) => { w = Math.max(1, w | 0); h = Math.max(1, h | 0); try { return new ImageData(w, h); } catch (e) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; } };
  const o = { canvas: cv, __stub631: 1, getImageData: (x, y, w, h) => blank(w, h), createImageData: (w, h) => blank(typeof w === 'object' ? w.width : w, typeof w === 'object' ? w.height : h), measureText: () => ({ width: 0 }), isPointInPath: () => false, getTransform: () => (typeof DOMMatrix === 'function' ? new DOMMatrix() : {}), createLinearGradient: () => ({ addColorStop: NOOP }), createRadialGradient: () => ({ addColorStop: NOOP }), createPattern: () => null, getLineDash: () => [] };
  return new Proxy(o, { get: (t, k) => (k in t ? t[k] : NOOP), set: () => true });
 }
 try {
  const GC0 = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type) {
   const r = GC0.apply(this, arguments);
   if (r || type !== '2d' || off()) return r;
   L.fails++;
   relief();
   const r2 = GC0.apply(this, arguments);
   if (r2) { L.retryOk++; return r2; }
   this.__cv631 = 1; L.stubs++;
   return stub(this);
  };
 } catch (e) { fail('gc', e); }
 // 1) drawImage of a canvas with no picture: skipped
 try {
  const DI0 = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (src) {
   if (src && src.tagName === 'CANVAS' && (src.__cv631 || !src.width || !src.height) && !off()) { L.skipped++; return; }
   return DI0.apply(this, arguments);
  };
 } catch (e) { fail('di', e); }
})();
