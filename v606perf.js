/* v606perf.js - BAGGA LAX 1.6 B8 (Friday): PERFORMANCE pass ("very laggy" on iPhone).
 * Bug: lobby, PLAY, locker, shop, passes and games all ran 25-100 ms per frame on a 4x-slowed CPU; the 2,500-card locker
 *   took 9-14 s to open and froze ~2 s every 20 s while scrolling.
 * Cause (measured, Chromium profiler at 852x393 x3, 4x CPU):
 *   1) Text is drawn one fillRect per font pixel: 1,300-3,000 fillRects per frame just for words (lobby, PLAY, HUD).
 *   2) The box rink (turf grain, boards, glass, lines) is rebuilt pixel by pixel every frame: ~10,000 fillRects.
 *   3) matchMedia() called several times per frame (new MediaQueryList each time).
 *   4) Locker: every card carried data: URLs (old art 1 KB + new face 6.7 KB) -> 21 MB of DOM text, re-parsed by each
 *      wrapper layer on every rebuild; LiveOps re-accept rebuilt the open panel every 20 s (v502live.js, fixed there);
 *      the banner observer forced a layout on every DOM change (v598fix.js, fixed there).
 * Fix (same pixels):
 *   1) TXC606: a finished word is cached once as a tiny 1-px-per-cell strip (per text + colour) and drawn with one
 *      drawImage, scaled by whole device pixels with smoothing off = the exact same pixels. Only used when the
 *      transform is an even whole-pixel scale, no shadow / filter, source-over; otherwise the old per-pixel path runs.
 *      Hooks: game.js drawText + textMini (one line each).  Kill: window.__rl_no606txt
 *   2) Box rink: drawn once into a cached canvas at device resolution (key = home team colours, rink size, scale,
 *      the drawing functions in use) and blitted; the nets (which ripple after goals) are still drawn live each frame.
 *      Kill: window.__rl_no606rink
 *   3) matchMedia results are reused per query (a MediaQueryList stays live, so .matches is still current).
 *      Kill: window.__rl_no606mm
 *   4) PERF606.blob(dataUrl) -> same PNG as a short blob: URL (used by cards22.js grid art and v604card.js faces).
 *      Locker cards get content-visibility:auto (off-screen cards skip layout/paint; same size).  Kills: __rl_no606blob,
 *      __rl_no606cv
 * No ids, storage keys or network messages change. Online and offline identical (draw-only). */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl606perf) return;
 Wn.__rl606perf = 1;
 const LOG = Wn.PERF606 = { txHit: 0, txMiss: 0, txSkip: 0, rinkBuild: 0, rinkHit: 0, errs: [] };
 const fail = (w, e) => { LOG.errs.push(w + ': ' + (e && e.message || e)); if (LOG.errs.length > 30) LOG.errs.shift(); };
 const near = v => Math.abs(v - Math.round(v)) < 1e-4;

 // ---------- 4) blob: URLs for big data: URLs ----------
 const BL = new Map;
 LOG.blob = function (u) {
  if (typeof u !== 'string' || u.length < 200 || u.slice(0, 22) !== 'data:image/png;base64,') return u;
  let b = BL.get(u); if (b) return b;
  try {
   const bin = atob(u.slice(22)), n = bin.length, a = new Uint8Array(n);
   for (let i = 0; i < n; i++) a[i] = bin.charCodeAt(i);
   b = URL.createObjectURL(new Blob([a], { type: 'image/png' }));
  } catch (e) { fail('blob', e); return u; }
  if (BL.size > 12000) BL.clear();
  BL.set(u, b); return b;
 };

 // ---------- 1) text strips ----------
 const TX = new Map; let font0 = null, fontN = 0, chk = 0;
 function strip(s, col) {
  const k = col + '\u0001' + s;
  let c = TX.get(k);
  if (c) { LOG.txHit++; return c; }
  LOG.txMiss++;
  if (TX.size > 2500) TX.clear();
  c = document.createElement('canvas'); c.width = Math.max(1, s.length * 4 - 1); c.height = 5;
  const q = c.getContext('2d'); q.fillStyle = col;
  for (let i = 0; i < s.length; i++) {
   const gl = FONT[s[i]] || FONT['?'];
   for (let r = 0; r < 5; r++) for (let cc = 0; cc < 3; cc++) if (gl[r][cc] === '#') q.fillRect(i * 4 + cc, r, 1, 1);
  }
  TX.set(k, c); return c;
 }
 Wn.TXC606 = function (s, X, Y, cell, col) {
  if (Wn.__rl_no606txt) return false;
  try {
   const G = g;
   if (!G || typeof s !== 'string' || !s.length || typeof FONT === 'undefined') return false;
   if (FONT !== font0 || (++chk & 255) === 0) { const n = Object.keys(FONT).length; if (FONT !== font0 || n !== fontN) { TX.clear(); font0 = FONT; fontN = n; } }
   if (G.globalCompositeOperation !== 'source-over') { LOG.txSkip++; return false; }
   if (G.shadowBlur || G.shadowOffsetX || G.shadowOffsetY) { const sc = G.shadowColor; if (sc && sc !== 'rgba(0, 0, 0, 0)' && sc !== 'transparent') { LOG.txSkip++; return false; } }
   if (G.filter && G.filter !== 'none') { LOG.txSkip++; return false; }
   const m = G.getTransform();
   if (m.b || m.c || m.a <= 0 || Math.abs(m.a - m.d) > 1e-9 || !near(m.a * cell) || !near(m.a * X + m.e) || !near(m.d * Y + m.f)) { LOG.txSkip++; return false; }
   G.fillStyle = col;                      // same side effect as the old path (later code may rely on it)
   const c0 = G.fillStyle;                 // normalised (an invalid colour keeps the previous fill, as before)
   if (typeof c0 !== 'string') { LOG.txSkip++; return false; }
   const c = strip(s, c0), sm = G.imageSmoothingEnabled;
   if (sm) G.imageSmoothingEnabled = false;
   G.drawImage(c, X, Y, c.width * cell, 5 * cell);
   if (sm) G.imageSmoothingEnabled = true;
   return true;
  } catch (e) { fail('txt', e); return false; }
 };

 // ---------- 3) matchMedia reuse ----------
 try {
  const mm0 = Wn.matchMedia;
  if (typeof mm0 === 'function') {
   const MQ = new Map;
   Wn.matchMedia = function (q) {
    if (Wn.__rl_no606mm || typeof q !== 'string') return mm0.apply(this, arguments);
    let r = MQ.get(q);
    if (!r) { r = mm0.call(Wn, q); if (MQ.size < 64) MQ.set(q, r); }
    return r;
   };
  }
 } catch (e) { fail('mm', e); }

 // ---------- 2) box rink layer ----------
 const ids = new WeakMap; let idN = 0;
 const fid = f => { if (typeof f !== 'function') return 0; let v = ids.get(f); if (!v) { v = ++idN; ids.set(f, v); } return v; };
 let RK = null;
 const M = 14;   // margin (logical px) around the rink: glass, boards, corner glass all fit inside
 try {
  const DF0 = Wn.drawField;
  if (typeof DF0 === 'function') Wn.drawField = function () {
   let G = null; try { G = game; } catch (e) {}
   if (Wn.__rl_no606rink || !G || !G.box601 || Wn.__rl_no601rink || Wn.__rl_v124gb) return DF0.apply(this, arguments);
   try {
    const m = g.getTransform();
    if (m.b || m.c || m.a !== RR || m.d !== RR || !near(m.e) || !near(m.f)) return DF0.apply(this, arguments);
    let ht = null; try { ht = homeTeam(); } catch (e) {}
    const key = [ht ? ht.id : '', ht ? ht.c1 : '', ht ? ht.c2 : '', ht ? ht.abbr : '', FL, FT, FB, CY, MIDX, GX, DGX, CREASE, MOUTH, RR,
     typeof SA2403B !== 'undefined' && SA2403B ? 1 : 0, Wn.__dec601 ? 1 : 0, fid(Wn.rect), fid(Wn.px), fid(Wn.text), fid(Wn.badge), fid(Wn.circle), fid(Wn.line), fid(DF0)].join('|');
    const now = performance.now();
    // rebuild on any change, a few times in the first 2 s (late logo / decal images), then every 8 s as a safety net
    if (!RK || RK.key !== key || (now - RK.t0 < 2000 && now - RK.t > 250) || now - RK.t > 8000) build(DF0, this, arguments, key, now);
    if (!RK || !RK.ok) return DF0.apply(this, arguments);
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
    g.drawImage(RK.c, -M, FT - M, RK.c.width / RR, RK.c.height / RR);
    g.imageSmoothingEnabled = sm;
    LOG.rinkHit++;
    const c0 = CREASE; CREASE = 0; try { drawGoal(GX, 1); drawGoal(DGX, -1); } finally { CREASE = c0; }   // live nets (ripple)
   } catch (e) { fail('rink', e); RK = null; return DF0.apply(this, arguments); }
  };
 } catch (e) { fail('wrapField', e); }
 function build(DF0, self, args, key, now) {
  const w = (FL + 2 * M) * RR, h = (FB - FT + 2 * M) * RR;
  const t0 = RK && RK.key === key ? RK.t0 : now;
  let c = RK && RK.c && RK.c.width === w && RK.c.height === h ? RK.c : null;
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; }
  const q = c.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, h);
  q.setTransform(RR, 0, 0, RR, M * RR, (M - FT) * RR); q.imageSmoothingEnabled = false;
  const g0 = g, dg0 = Wn.drawGoal; let ok = true;
  g = q; Wn.drawGoal = function () {};
  try { DF0.apply(self, args); } catch (e) { ok = false; fail('build', e); }
  finally { g = g0; Wn.drawGoal = dg0; }
  RK = { c, key, ok, t: now, t0 }; LOG.rinkBuild++;
 }

 // ---------- 6) localStorage read memo, only while a frame runs ----------
 // The lobby read rl_car459 / rl_qteam16 ~200 times per frame (each + JSON.parse) through LS.get. Inside one frame the
 // same key now reads storage once; any setItem / removeItem / clear empties the memo, and it is dropped at frame end.
 // Kill: window.__rl_no606ls
 const LSM = new Map; let lsOn = false, LSo = null;
 try { LSo = Wn.localStorage; } catch (e) {}
 try {
  const SP = Storage.prototype, gi0 = SP.getItem, si0 = SP.setItem, ri0 = SP.removeItem, cl0 = SP.clear;
  if (LSo) {
   SP.getItem = function (k) { if (!lsOn || this !== LSo) return gi0.apply(this, arguments); k = String(k); if (LSM.has(k)) return LSM.get(k); const v = gi0.call(this, k); LSM.set(k, v); return v; };
   SP.setItem = function () { LSM.clear(); return si0.apply(this, arguments); };
   SP.removeItem = function () { LSM.clear(); return ri0.apply(this, arguments); };
   SP.clear = function () { LSM.clear(); return cl0.apply(this, arguments); };
  }
 } catch (e) { fail('ls', e); }

 // ---------- 5) present: the screen canvas keeps the game's own resolution, the browser scales it ----------
 // Every frame the 1950x900 game picture was re-scaled into a 2553x1179 screen canvas (smoothing off) = the single
 // biggest raster job per frame (~3 M pixels). The screen canvas now has the picture's size and its CSS size is
 // unchanged, so the compositor does the same nearest-pixel scale (canvas is image-rendering:pixelated in style.css).
 // Input maps through getBoundingClientRect (CSS size) as before. Kill: window.__rl_no606present
 let presOn = false;
 function present() {
  try {
   if (typeof cv === 'undefined' || typeof off === 'undefined') return;
   if (Wn.__rl_no606present) { if (presOn) { presOn = false; try { Wn.resize(); } catch (e) {} } return; }
   if (Wn.PERF607 && Wn.PERF607.on) return;   // v607: off is shown directly, #game stays 1x1
   if (cv.width !== off.width) cv.width = off.width;
   if (cv.height !== off.height) cv.height = off.height;
   presOn = true;
  } catch (e) { fail('present', e); }
 }
 try {
  const F0 = Wn.frame;
  if (typeof F0 === 'function') { Wn.frame = function () { present(); lsOn = !Wn.__rl_no606ls; try { return F0.apply(this, arguments); } finally { lsOn = false; LSM.clear(); } }; }
 } catch (e) { fail('wrapFrame', e); }
 LOG.present = present;

 // ---------- 4b) locker cards skip off-screen layout / paint ----------
 try {
  const st = document.createElement('style'); st.id = 'perf606css';
  st.textContent = '#panel .grid17>.c17{content-visibility:auto;contain-intrinsic-size:auto 84px auto 117.6px}';   // style recalc of a 2,500-card rebuild: 5.7 s -> 0.2 s (4x CPU)
  (document.head || document.documentElement).appendChild(st);
  setInterval(() => { st.disabled = !!Wn.__rl_no606cv; }, 1000);
 } catch (e) { fail('css', e); }
})();
