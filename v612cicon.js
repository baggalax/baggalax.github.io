/* v612cicon.js - BAGGA LAX 1.6 B12: EVERY CELLY + RUN OUT HAS ITS OWN ICON IN EVERY PICKER.
 * Bug (Charlie, B11): the box lobby CELLY picker showed blank tiles (a dark empty tile, and the equipped olive tile empty).
 * Cause: CHOPPER EXTRACT, FIREWORKS (v491vetsitems) and WALK THE PLANK (v600plank) only gave their art to the DOM views
 *        (VI491.iconFor / PLANK600.iconFor data URLs). The canvas pickers (lobby + locker CELLY box and tray, pregame) draw
 *        through items17 icon(), which fell back to cellyIcon() - and cellyIcon has no pose for those ck's -> empty 20x20.
 * Fix:   paint each add-on celly's own pixel icon (the same art the shop uses) into the cached icon canvas items17 returns
 *        (V17.icon(id) / V17.icon(id, true) for the locked silhouette), so every canvas picker gets it; the data URL from
 *        V17.iconUrl is fixed too. Then a safety pass: any celly / run out whose icon is still empty gets a generic celly icon
 *        (never blank). No item ids, storage or protocol touched.
 * Kill switch: window.__rl_no612cicon
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CICON612 || Wn.__rl_no612cicon) return;
 const off = () => !!Wn.__rl_no612cicon;
 const LOG = { fixed: [], err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const isCel = it => !!(it && (it.slot === 'celly' || it.sec === 'celly' || it.sec === 'run601' || it.sec === 'runout' || /^(celly|run)_/.test(it.id)));
 function filled(c) {
  try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return true; } catch (e) {}
  return false;
 }
 // generic fallback: player, arms up, gold star (same fig recipe as the other celly icons)
 function generic(c, sil) {
  const x = c.getContext('2d'), r = (i, j, w, h, col) => { x.fillStyle = sil ? '#06080c' : col; x.fillRect(i, j, w, h); };
  const ox = 10, oy = 18;
  r(ox - 2, oy - 4, 1, 4, '#2c6bd8'); r(ox + 1, oy - 4, 1, 4, '#2c6bd8'); r(ox - 2, oy - 10, 4, 6, '#2c6bd8'); r(ox - 2, oy - 14, 4, 4, '#1d4fa8');
  r(ox - 3, oy - 15, 1, 5, '#f0c090'); r(ox + 2, oy - 15, 1, 5, '#f0c090');
  r(15, 2, 1, 5, '#ffcc33'); r(13, 4, 5, 1, '#ffcc33'); r(3, 3, 1, 1, '#ffffff'); r(5, 7, 1, 1, '#ffffff');
 }
 // the add-on cellys' own art (canvas or data URL) for id
 function own(id, sil) {
  try {
   if (id === 'celly_wplank' && Wn.WP600 && WP600.mkIcon) return WP600.mkIcon(sil);
   if (Wn.VI491 && VI491.iconFor) { const u = VI491.iconFor(id, sil); if (u) return u; }
  } catch (e) { fail('own ' + id, e); }
  return null;
 }
 function paint(c, src, done) {
  const x = c.getContext('2d');
  const put = im => { try { x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, c.width, c.height); done && done(); } catch (e) { fail('paint', e); } };
  if (typeof src === 'string') { const im = new Image(); im.onload = () => put(im); im.src = src; } else put(src);
 }
 const blankUrl = (() => { let u = null; return () => { if (u) return u; const c = document.createElement('canvas'); c.width = c.height = 20; return (u = c.toDataURL()); }; })();
 let urlFix = {};
 function fix() {
  if (off() || !Wn.V17 || !V17.I || !V17.icon) return false;
  for (const it of V17.I) {
   if (!isCel(it)) continue;
   for (const sil of [false, true]) {
    let c = null; try { c = V17.icon(it.id, sil); } catch (e) { fail('icon ' + it.id, e); }
    if (!c || c.__c612 || filled(c)) { if (c) c.__c612 = 1; continue; }
    c.__c612 = 1;
    const src = own(it.id, sil);
    const k = it.id + (sil ? '#s' : '');
    if (src) paint(c, src, () => { urlFix[k] = c.toDataURL(); });
    else { generic(c, sil); urlFix[k] = c.toDataURL(); }
    LOG.fixed.push(k + (src ? '' : ' (generic)'));
   }
  }
  return true;
 }
 // V17.iconUrl may have cached the blank picture before we painted: hand out the fixed one
 function wrapUrl() {
  if (!Wn.V17 || !V17.iconUrl || V17.iconUrl.__c612) return;
  const u0 = V17.iconUrl;
  const u1 = function (id, sil) {
   const u = u0.apply(this, arguments);
   if (off()) return u;
   const f = urlFix[id + (sil ? '#s' : '')];
   return f && (u === blankUrl() || !u) ? f : f || u;
  };
  u1.__c612 = 1; V17.iconUrl = u1;
 }
 let n = 0;
 (function boot() { try { wrapUrl(); if (!fix() && ++n < 40) return setTimeout(boot, 250); } catch (e) { fail('boot', e); } })();
 // items registered later (live-ops, packs) get checked too
 setInterval(() => { try { if (!off()) { wrapUrl(); fix(); } } catch (e) { fail('tick', e); } }, 4000);
 Wn.CICON612 = { LOG: LOG, fix: fix };
})();
