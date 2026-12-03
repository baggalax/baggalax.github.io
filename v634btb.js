/* v634btb.js - BAGGA LAX 1.6 B30 (Friday): BOX - BTB BUTTON NEVER ON THE CREASE / SHOT CIRCLES. Load after v624isl.js, v620lay.js.
 * Bug (harness 1280 x 590, Charlie OK'd the fix): in box games the default button stack's BTB slot overlaps the box net, so
 *  v620lay steps it left of the net - on wide phones that lands it on the crease and the two left shot circles (a tap on those
 *  circles hit BTB instead, and it covered the goalie).
 * Fix (kill __rl_no634btb, read live): box only, offence only, default layout only (a saved EDIT BUTTON LAYOUT is never
 *  touched): if the BTB rect would overlap the crease or any shot circle, it goes back into the right button column, inline
 *  with the others (same x, size and spacing) in the free slot above the top button (or below the bottom one). If no free
 *  column slot fits on screen, it stays where it is today. Anywhere it does not overlap: unchanged. Field unchanged.
 * No ids, keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X634B || Wn.__rl_v124gb) return;
 const LOG = { err: 0, errs: [], moved: 0, keep: 0 };
 Wn.X634B = { LOG };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no634btb || Wn.__rl_no620lay);
 const ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
 const custom = () => { try { return !!localStorage.getItem('rl_btnlay617'); } catch (e) { return false; } };
 // crease + the 4 shot circles in UI units (same conversion as v620lay netReal)
 function zone() {
  try {
   const G = game; if (!G || !G.box601) return null;
   const cv = document.getElementById('game'), ui = document.getElementById('ui'); if (!cv || !ui) return null;
   const r = cv.getBoundingClientRect(), u = ui.getBoundingClientRect(); if (!r.width || !u.width) return null;
   const toU = (lx, ly) => ({ x: (r.left + lx * r.width / W - u.left) / u.width * W, y: (r.top + ly * r.height / H - u.top) / u.height * H });
   let R = 5; try { R = SHOT26.CFG.circR || 5; } catch (e) {}
   const gx = GX - Math.round(camX), cr = CREASE;
   const a = toU(Math.min(gx - cr, gx - 4 - R) - 1, Math.min(CY - cr, CY - 11 - R) - 1), b = toU(Math.max(gx + cr, gx + 13 + R) + 1, Math.max(CY + cr, CY + 12 + R) + 1);
   return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
  } catch (e) { return null; }
 }
 function hook() {
  const B7 = Wn.BTN617; if (!B7 || typeof B7.apply !== 'function') return false;
  if (B7.apply.__x634b) return true;
  const AP = B7.apply;
  const A1 = function (d, m, isBox) {
   const o = AP.apply(this, arguments);
   try {
    if (off() || !isBox || m !== 'O' || !o || !d || !d.s1 || custom()) return o;
    const b = o.s1; if (!b || b.x < -900) return o;
    const z = zone(); if (!z || !ov(b, z)) return o;
    // the column = the other offence buttons' x (BULL / FAKE / JUMP / PASS), same size and spacing
    const col = ['s2', 's3', 's4', 's5'].map(k => o[k]).filter(r => r && r.x > -900 && r !== b);
    if (!col.length) return o;
    const cx = col[0].x, inCol = col.filter(r => Math.abs(r.x - cx) < 1).sort((p, q) => p.y - q.y);
    let gap = 4; if (inCol.length > 1) { gap = 1e9; for (let i = 1; i < inCol.length; i++) gap = Math.min(gap, Math.round(inCol[i].y - inCol[i - 1].y - inCol[i - 1].h)); gap = Math.max(1, gap); }   // smallest gap (BTB's own slot left a double gap)
    const top = inCol[0], bot = inCol[inCol.length - 1], h = b.h, w = b.w;
    const cands = [{ x: cx, y: top.y - h - gap, w: w, h: h }, { x: cx, y: bot.y + bot.h + gap, w: w, h: h }];
    const okY = r => r.y >= 18 && r.y + r.h <= H - 2 && !ov(r, z) && !inCol.some(q => ov(r, q));
    const nr = cands.find(okY);
    if (nr) { o.s1 = nr; LOG.moved++; } else LOG.keep++;
   } catch (e) { fail('apply', e); }
   return o;
  };
  for (const k of Object.keys(AP)) { try { A1[k] = AP[k]; } catch (e) {} }
  A1.__x634b = 1; B7.apply = A1; return true;
 }
 if (!hook()) { const t = setInterval(() => { try { if (hook()) clearInterval(t); } catch (e) {} }, 500); setTimeout(() => clearInterval(t), 20000); }
})();
