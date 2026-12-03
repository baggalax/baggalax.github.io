/* v602helm2.js - BAGGA LAX 1.6 B5: HELMET SIDE EDGE CLEAN (field + box, every frame).
 * Bug (Charlie, field locker hero in SKY CHROME, and box skaters): a dark line runs down the side of the helmet / head next
 *   to the outline, and on the front hero the left end of the visor bar has a grey pixel where the right end is outline, so
 *   the left edge reads as a black column with stray dark / grey pixels instead of one clean outline.
 * Cause: the frame art puts the helmet SHADE letter 'h' (helmet colour x 0.72) right inside the black outline 'o' on those
 *   rows ('.oh...'). Two dark columns side by side read as a thick black line; at the visor row it is a lone grey pixel.
 * Fix (frame rows patched once at load, before any bake / gear variant is made from them): in the HEAD rows only (above the
 *   chin strap / jersey), a single 'h' right inside the outer outline becomes the helmet colour 'H' (or outline 'o' when it
 *   sits at the end of the black visor bar, matching the other side). Runs of shading ('hhh' = the helmet's back flare), the
 *   ear holes ('o' inside the helmet), the face cage ('c' / 'Z') and the chin guard ('C') are untouched.
 *   The B2-B4 right-side stray-pixel fix (v601helm) still runs on the baked canvases.
 * Kill switch: window.__rl_no602helm = true (before load).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.HELM602 || Wn.__rl_no602helm || typeof RL12 === 'undefined' || !RL12.FR) return;
 const LOG = { frames: 0, px: 0, names: [] };
 const BODY = /[CJjTW]/;
 function fixRow(r) {
  let s = r, n = 0;
  // left edge: first non-'.' is 'o', then a single 'h'
  const m = /^(\.*o)h(.)/.exec(s);
  if (m && m[2] !== 'h') { s = m[1] + (m[2] === 'o' ? 'o' : 'H') + s.slice(m[1].length + 1); n++; }
  // right edge (before the stick head 'M' / shaft 'X' / empty)
  const k = /(.)h(o[.MmnXGg]*)$/.exec(s);
  if (k && k[1] !== 'h' && k[1] !== '.') { const i = k.index + 1; s = s.slice(0, i) + (k[1] === 'o' ? 'o' : 'H') + s.slice(i + 1); n++; }
  return [s, n];
 }
 function fixFrame(name) {
  const f = RL12.FR[name]; if (!f || !Array.isArray(f[3]) || f.h602) return;
  const rows = f[3]; let n = 0;
  for (let i = 0; i < rows.length && i < 14; i++) {
   if (BODY.test(rows[i])) break;                 // head rows only
   if (rows[i].indexOf('H') < 0 && rows[i].indexOf('h') < 0) continue;
   const [s, c] = fixRow(rows[i]); if (c) { rows[i] = s; n += c; }
  }
  f.h602 = 1;
  if (n) { LOG.frames++; LOG.px += n; if (LOG.names.length < 40) LOG.names.push(name); }
 }
 function run() { for (const name in RL12.FR) { if (/^(g_|bxgoalie|prop_|coach|ref|jc_)/.test(name)) continue; try { fixFrame(name); } catch (e) {} } }
 run();
 // frames added later (box sprites, variants made at runtime) get the same pass the first time they are drawn
 try {
  const D0 = RL12.draw;
  RL12.draw = function (gg, name) { try { const f = RL12.FR[name]; if (f && !f.h602 && !/^(g_|bxgoalie|prop_|coach|ref|jc_)/.test(name)) fixFrame(name); } catch (e) {} return D0.apply(this, arguments); };
 } catch (e) {}
 Wn.HELM602 = { LOG: LOG, fixRow: fixRow, run: run };
})();
