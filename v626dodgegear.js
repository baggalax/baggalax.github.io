/* v626dodgegear.js - BAGGA LAX 1.6 B26 (Friday): GEAR STAYS ON THROUGH EVERY DODGE (field + box, every direction)
 * Bug (Charlie): equipped gear disappears while dodging.
 * Cause (b26 q29/dodge.js, frame-by-frame item check: each frame rendered with full gear vs full gear minus one item):
 *   normal frames come from frame12, which v601boxspr maps to the box sprite and VAR601 (+ v610 winter) turn into the
 *   player's gear variant (box shoes / cleats on box frames, box goalie collar, mittens, antlers, elf hat, winter boots...).
 *   The dodge drawer (drawDodger12s / drawMove28) calls draw12ns with raw frame names ('run1', 'bench_idle0', d8...), so
 *   no variant was ever made: field 312/312 dodge frames lost the hat + mittens, box also lost collar (228) + cleats (128).
 * Fix: while a player is drawn by the dodge drawer (window.__v17p set, raw frame name), draw12ns gets the same frame the
 *   normal path would use: the box name in a box game (v601boxspr's own mapping rules), then VAR601.variant with the
 *   player's gear (which also runs v610's winter variants). Frames, timing, sticks and hit boxes are unchanged.
 * Kill switch: window.__rl_no626dodgegear. No ids, storage keys or net messages touched.
 */
(function () {
 'use strict';
 const W = window;
 if (W.DODGE626 || typeof W.draw12ns !== 'function' || typeof RL12 === 'undefined') return;
 const L = W.DODGE626 = { n: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(W.__rl_no626dodgegear || W.__rl_v124gb);
 const has = n => !!RL12.FR[n];
 const boxOn = () => { try { if (W.__rl_no601boxspr) return false; return !!(typeof game !== 'undefined' && game && game.box601); } catch (e) { return false; } };
 const BENCHM = { bench_idle0: 'bx_lobby0', bench_idle1: 'bx_lobby1', bench_cheer0: 'bx_bench_cheer0', bench_cheer1: 'bx_bench_cheer1' };
 function boxName(n) {   // = v601boxspr boxName for a field player (no keeper)
  if (BENCHM[n] && has(BENCHM[n])) return BENCHM[n];
  if (/^pole_|^lobby_pole|^bx|^g_|goalie/.test(n)) return n;
  if (has('bx_' + n)) return 'bx_' + n;
  const m = /^d8([NS])[A-Z]*_(idle|run\d|cr\d|pidle|prun\d)_[RL]$/.exec(n);
  if (m) {
   const pose = m[2].replace(/^cr/, 'cradle').replace(/^pidle$/, 'idle').replace(/^prun/, 'run');
   const d = 'bx_d8' + m[1] + '_' + (/^cradle/.test(pose) ? 'idle' : pose) + '_R';
   if (has(d)) return d;
   if (has('bx_' + pose)) return 'bx_' + pose;
  }
  return n;
 }
 // the same gear variants frame12's wrappers add (box cleat colour k6, v605 box gear s605, v612 ears, v601var + v610
 // winter variants, v601winter hat), each through its own exported maker; a maker that does not apply returns the name
 function gearFrame(n, gr) {
  const step = (f, ...a) => { try { const r = f && f(n, ...a); if (r && has(r)) n = r; } catch (e) { fail('gf', e); } };
  if (/^bx/.test(n)) {
   step(W.GEARFX603 && GEARFX603.cleatVar, gr);
   step(W.SPR605 && SPR605.variant, gr, false);
  }
  step(W.W612 && W612.variant, gr);
  step(VAR601.variant, gr);
  try { const it = gr.helmet && V17.BY[gr.helmet]; if (it && it.hat601 && W.WINTER601 && WINTER601.variant) step(WINTER601.variant, true, ''); } catch (e) {}
  return n;
 }
 const N0 = W.draw12ns;
 W.draw12ns = function (name) {
  try {
   const p = W.__v17p;
   if (!off() && p && p.pl && typeof name === 'string' && name.indexOf('~') < 0 && W.VAR601 && VAR601.variant && W.V17 && V17.gearOfP) {
    const gr = V17.gearOfP(p.pl, p._kit);
    if (gr) {
     const v = gearFrame(boxOn() ? boxName(name) : name, gr);
     if (v && v !== name && has(v)) { const a = Array.prototype.slice.call(arguments); a[0] = v; L.n++; return N0.apply(this, a); }
    }
   }
  } catch (e) { fail('ns', e); }
  return N0.apply(this, arguments);
 };
 // split + roll are drawn by v442anim with its own stickless frames (a442_*) straight through the gear bake: give those
 // frames the gear variant too, and its separate hands (glove()) the glove item's colour
 const dodging = () => { const p = W.__v17p; return p && p.pl && p.dodgeA ? p : null; };
 try {
  const BG0 = V17.bakeGear;
  if (typeof BG0 === 'function') V17.bakeGear = function (name, kit, flip, skin, gr) {
   try {
    if (!off() && typeof name === 'string' && /^a442_/.test(name) && name.indexOf('~v:') < 0 && gr && dodging() && W.VAR601 && VAR601.variant) {
     const v = gearFrame(name, gr);
     if (v && v !== name && has(v)) {
      const a = Array.prototype.slice.call(arguments); a[0] = v;
      const cv = BG0.apply(this, a);
      return fit(cv, name, v, !!flip) || BG0.apply(this, arguments);
     }
    }
   } catch (e) { fail('bg', e); }
   return BG0.apply(this, arguments);
  };
  const PL0 = RL12.palette;
  if (typeof PL0 === 'function') RL12.palette = function () {
   const pal = PL0.apply(this, arguments);
   try {
    const p = !off() && dodging();
    const gr = p && V17.gearOfP ? V17.gearOfP(p.pl, p._kit) : null, it = gr && gr.gloves && V17.BY[gr.gloves];
    if (it && it.col && pal && typeof pal === 'object') { const o = Object.assign({}, pal); o.G = it.col; o.g = it.col2 || shade(it.col); L.gl = (L.gl | 0) + 1; return o; }
   } catch (e) { fail('pal', e); }
   return pal;
  };
 } catch (e) { fail('wrapBG', e); }
 // the caller places the bake with the ORIGINAL frame's anchor + pad17; a variant (antlers add rows on top, elf shoes
 // add columns) has other anchors, so the variant bake is re-seated on a canvas whose pad17 puts every pixel where the
 // variant's own anchor would (nothing cropped). Cached per variant bake.
 const FIT = new WeakMap();
 function fit(cv, n0, v, flip) {
  if (!cv) return null;
  const k = n0 + '|' + (flip ? 1 : 0); let m = FIT.get(cv); if (m && m[k]) return m[k];
  const f0 = RL12.FR[n0], fv = RL12.FR[v]; if (!f0 || !fv) return null;
  const w0 = f0[3][0].length, wv = fv[3][0].length, pv = cv.pad17 || 0;
  const ax0 = flip ? w0 - 1 - f0[0] : f0[0], axv = flip ? wv - 1 - fv[0] : fv[0];
  const P = Math.max(pv, axv + pv - ax0, fv[1] + pv - f0[1]);
  const ox = ax0 + P - axv - pv, oy = f0[1] + P - fv[1] - pv;
  if (!ox && !oy && P === pv) return cv;
  const c = document.createElement('canvas'); c.width = cv.width + ox; c.height = cv.height + oy;
  for (const q of Object.keys(cv)) if (!(q in c)) try { c[q] = cv[q]; } catch (e) {}
  c.getContext('2d').drawImage(cv, ox, oy); c.pad17 = P;
  if (!m) { m = {}; FIT.set(cv, m); } m[k] = c; L.fit = (L.fit | 0) + 1; return c;
 }
 function shade(h) { try { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.round(v * .73).toString(16).padStart(2, '0')).join(''); } catch (e) { return h; } }
})();
