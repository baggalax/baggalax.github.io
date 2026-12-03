/* v614shoes.js - BAGGA LAX 1.6 B12 (Friday): BOX = SHOES, NOT CLEATS, IN THE GEAR PICKER. Kill: window.__rl_no612shoes.
 * Bug (Charlie, box lobby): "Some shoes still look like cleats". The slot box said SHOES, but the picker title said
 *   "CLEATS FOR <NAME>" and the field footwear tiles (PINK / ORANGE / BLACK / SKY CLEATS ...) showed the field cleat icon
 *   with studs (dotted line under the sole).
 * Cause: v601shoes only swapped the 20 px slot label (textMini 'CLEATS'); the picker title is drawn with text() and the
 *   footwear tiles use each item's one cached icon (items17 icon() caches by id), which for field cleats is the studded cleat.
 * Fix (box context only: a box game, the box lobby, or the box gear screen - same test as v601shoes):
 *   - picker title "CLEATS FOR X" -> "SHOES FOR X";
 *   - every field cleat's icon is drawn as a flat-soled box shoe in the item's own colours (v601shoes' shoe art, LOW shape:
 *     no studs) on the canvas screens (lobby picker, slot box, pregame / box GEAR screen). Box shoes keep their own art.
 *   Field screens, the locker (CLEATS vs SHOES sections), shop and pass are unchanged. The box player sprite already
 *   draws a flat shoe (bx frames, v601boxspr). No ids, keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.SHOES612) return;
 const off = () => !!(Wn.__rl_no612shoes || Wn.__rl_v124gb || Wn.__rl_no601shoes);
 const LOG = Wn.SHOES612 = { err: 0, lastErr: null, title: 0, swap: 0, map: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const boxNow = () => {
  try {
   if (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) return true;
   const G = typeof game !== 'undefined' ? game : null;
   return !!(G && G.box601 && scr() !== 'menu');
  } catch (e) { return false; }
 };
 const where = () => { const s = scr(); return s === 'menu' || s === 'gear17'; };
 // text(): the picker title
 try {
  const T0 = Wn.text;
  if (typeof T0 === 'function') Wn.text = function (s) {
   if (typeof s === 'string' && s.indexOf('CLEATS FOR ') === 0 && !off() && where() && boxNow()) {
    const a = Array.prototype.slice.call(arguments); a[0] = 'SHOES' + s.slice(6); LOG.title++;
    return T0.apply(this, a);
   }
   return T0.apply(this, arguments);
  };
 } catch (e) { fail('text', e); }
 // field cleat icon canvas -> flat box shoe canvas (built once per item, from the cached icon objects items17 hands out)
 let MAP = null, mapN = -1;
 function map() {
  if (MAP && mapN === V17.I.length) return MAP;
  MAP = new Map(); mapN = V17.I.length;
  if (!Wn.SHOES601 || !SHOES601.icon || !V17.icon) return MAP;
  for (const it of V17.I) {
   if (!it || it.slot !== 'cleats' || SHOES601.isShoe(it.id)) continue;
   try {
    for (const sil of [false, true]) {
     const src = V17.icon(it.id, sil), dst = SHOES601.icon(Object.assign({}, it, { id: 'cleats_w601fx612_' + it.id }), sil);
     if (src && dst && src !== dst) { MAP.set(src, dst); LOG.map++; }
    }
   } catch (e) { fail('map ' + it.id, e); }
  }
  return MAP;
 }
 function patch(fn, self, args) {
  if (off() || !where() || !boxNow() || typeof g === 'undefined' || !g || !g.drawImage) return fn.apply(self, args);
  const M = map(); if (!M.size) return fn.apply(self, args);
  const D0 = g.drawImage, gg = g;
  gg.drawImage = function (im) { const r = M.get(im); if (r) { LOG.swap++; const a = Array.prototype.slice.call(arguments); a[0] = r; return D0.apply(this, a); } return D0.apply(this, arguments); };
  try { return fn.apply(self, args); } finally { gg.drawImage = D0; }
 }
 try {
  const R0 = Wn.render;
  if (typeof R0 === 'function') Wn.render = function () { return patch(R0, this, arguments); };
 } catch (e) { fail('render', e); }
})();
