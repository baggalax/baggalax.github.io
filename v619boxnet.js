/* v619boxnet.js - BAGGA LAX 1.6 B17 (Friday): BUTTONS NEVER COVER THE BOX NET
 * Ask (Charlie): one shared button layout for field + box (kept), but a button must never sit on the BOX net.
 * Cause: EDIT BUTTON LAYOUT (v617) only knew the field preview, so a saved spot could land on the box net / crease / the 4
 *  crease tap circles (the box rink fills the screen, its net sits just left of the button column).
 * Fix:
 *  a) EDITOR: the box net + crease + tap circles (real on-screen spot for this screen size) are shaded and labelled "BOX NET";
 *     a button dropped there snaps back ("BOX NET - NO BUTTONS HERE"), so any saved layout works in both modes.
 *  b) BOX GAMES: if a button still overlaps that zone (older saves, odd sizes), it is nudged to the nearest free spot above or
 *     below the crease (draw + touch use the same rects: BTN617.apply). The default layout already stays clear (unchanged).
 * No ids, storage keys, rules or net messages change. Kill: window.__rl_no619net
 */
(function () {
 'use strict';
 const Wn = window, B = Wn.BTN617, H7 = Wn.HUD617;
 if (!B || !H7 || Wn.V619NET) return;
 const off = () => !!(Wn.__rl_no619net || Wn.__rl_no617lay || Wn.__rl_v124gb);
 const ST = { nudges: 0, rejects: 0, errs: [] };
 const err = (w, e) => { if (ST.errs.length < 10) ST.errs.push(w + ': ' + String(e && e.message || e).slice(0, 120)); };
 const ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
 function circR() { try { return SHOT26.CFG.circR || 5; } catch (e) { return 5; } }
 // the attacked box net + crease + tap circles, in screen units (u)
 function zone() {
  let gx, cy, cr;
  let G = null; try { G = game; } catch (e) {}
  if (G && G.box601) { gx = GX - Math.round(camX); cy = CY; cr = CREASE; }
  else {
   const L = Wn.BOX603RINK && BOX603RINK.on() ? BOX603RINK.len(W) : Math.max(276, Math.min(388, Math.floor((W - 12) / 2) * 2));
   const cam = Wn.BOX603RINK && BOX603RINK.on() ? BOX603RINK.cam() : Math.round((L - W) / 2);
   gx = Math.round(484 * L / 520) - cam; cy = 101 - 10; cr = 10;
  }
  const R = circR();
  const x0 = Math.min(gx - cr - 3, gx - 4 - R - 1), x1 = Math.max(gx + 9, gx + 13 + R + 1);
  const y0 = Math.min(cy - cr - 3, cy - 11 - R - 1), y1 = Math.max(cy + cr + 3, cy + 12 + R + 1);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
 }
 // b) box games: nudge overlapping buttons above / below the crease
 const AP0 = B.apply;
 B.apply = function (d, m, isBox) {
  const o = AP0.apply(this, arguments);
  if (off() || !isBox || !o || o === d) return o;
  try {
   const z = zone(), ks = ['s1', 's2', 's3', 's4', 's5'].filter(k => o[k]);
   const map = new Map();
   for (const k of ks) {
    const r = o[k]; if (map.has(r)) { o[k] = map.get(r); continue; }
    if (!ov(r, z)) { map.set(r, r); continue; }
    const others = ks.filter(q => q !== k && o[q] !== r).map(q => map.get(o[q]) || o[q]);
    const cand = [{ x: r.x, y: z.y - r.h - 1 }, { x: r.x, y: z.y + z.h + 1 }];
    for (let n = 1; n < 6; n++) { cand.push({ x: r.x, y: z.y - r.h - 1 - n * (r.h + 2) }); cand.push({ x: r.x, y: z.y + z.h + 1 + n * (r.h + 2) }); }
    let best = null, bd = 1e9;
    for (const c of cand) {
     if (c.y < 19 || c.y + r.h > H - 1) continue;
     const nr = { x: r.x, y: c.y, w: r.w, h: r.h };
     if (others.some(q => ov(nr, q))) continue;
     const dd = Math.abs(c.y - r.y); if (dd < bd) { bd = dd; best = nr; }
    }
    if (!best) best = { x: Math.max(1, z.x - r.w - 2), y: r.y, w: r.w, h: r.h };
    map.set(r, best); o[k] = best; ST.nudges++;
   }
  } catch (e) { err('apply', e); }
  return o;
 };
 // a) editor: shade the zone, refuse drops on it
 const ED = H7.ED;
 let last = null, hooked = null;
 function onUp() {
  try {
   const D = last; last = null;
   if (off() || !Wn.__rl_on619ned || !D || !ED || !ED.open || ED.drag) return;
   const p = ED.pos[ED.tab][D.k]; if (!p) return;
   const r = { x: p.cx - 17, y: p.cy - 11, w: 34, h: 22 };
   if (ov(r, zone())) { ED.pos[ED.tab][D.k] = D.from; ED.msg = { s: 'BOX NET - NO BUTTONS HERE', t: performance.now() }; ST.rejects++; }
  } catch (e) { err('up', e); }
 }
 const DS0 = Wn.drawSettings;
 if (typeof DS0 === 'function') Wn.drawSettings = function () {
  const r = DS0.apply(this, arguments);
  try {
   if (!off() && Wn.__rl_on619ned && ED && ED.open) {   // B17 QA: editor shading OFF until the box screen scale is mapped (menu W != box game W)
    if (ED.drag) last = { k: ED.drag.k, from: ED.drag.from };
    if (ED.el && hooked !== ED.el) { hooked = ED.el; ED.el.addEventListener('pointerup', () => setTimeout(onUp, 0)); ED.el.addEventListener('pointercancel', () => { last = null; }); }
    const z = zone(), t = performance.now() / 1e3;
    g.save();
    g.fillStyle = 'rgba(255,90,60,' + (ED.drag ? .32 + .1 * Math.sin(t * 8) : .22).toFixed(2) + ')';
    g.fillRect(z.x, z.y, z.w, z.h);
    g.fillStyle = 'rgba(255,255,255,.12)';
    for (let i = -z.h; i < z.w; i += 5) for (let j = 0; j < z.h; j++) { const x = i + j; if (x >= 0 && x < z.w && (j % 5) === 0) g.fillRect(z.x + x, z.y + j, 1, 1); }
    g.strokeStyle = 'rgba(255,140,110,.9)'; g.lineWidth = 1; g.strokeRect(z.x + .5, z.y + .5, z.w - 1, z.h - 1);
    g.restore();
    const lw = textW('BOX NET', 1), lx = Math.round(Math.min(W - lw / 2 - 2, Math.max(lw / 2 + 2, z.x + z.w / 2)));
    rect(lx - Math.ceil(lw / 2) - 2, z.y + Math.round(z.h / 2) - 4, lw + 4, 9, 'rgba(0,0,0,.65)');
    text('BOX NET', lx, z.y + Math.round(z.h / 2) - 2, 1, '#ffb09a', 'center');
   }
  } catch (e) { err('draw', e); }
  return r;
 };
 Wn.V619NET = { ST: ST, zone: zone };
})();
