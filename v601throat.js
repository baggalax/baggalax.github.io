/* v601throat.js - BAGGA LAX 1.6 B4: THROAT GUARDS (smoke, mirror blue, red, clear, golden) - own icon + goalies only.
 * Bug: the guards showed the COLLAR ring icon (they are collar-slot items drawn by the generic collar art).
 * Fix: their own icon - a curved plate on a strap in the guard colour (visor colours). The on-goalie plate is in
 *   v601var.js (part 4). x489 is set on the five items so the item icon path asks UNI21X.icon (like the winter items).
 * Goalies only (already in the game's own rules through gscGk: V17.canEquip says "GOALIES ONLY", the gear tray only lists
 *   what canEquip allows, auto-best (v581gear) only uses canEquip-ok items). Added: any guard already sitting on a
 *   non-goalie (old save, a position change) is taken off at load. The neck-shot cut already only counts for the goalie:
 *   v601neck rolls on the goalie's own save and reads that goalie's collar.
 * No ids, storage keys or net messages change. Kill switch: window.__rl_no601thr2 = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.THROAT601) return;
 const off = () => !!(Wn.__rl_no601thr2 || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, off: [], icons: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601throat', w, e); } catch (x) {} };
 const isThr = it => !!(it && it.throat601);
 const sh = (h, f) => { const n = parseInt(String(h).slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v * f : v + (255 - v) * -f))).toString(16).padStart(2, '0')).join(''); };
 const ROWS = ['...oooooooooo...', '..oSSSSSSSSSSo..', '.oPPPPPPPPPPPPo.', 'oPgPPPPPPPPPPPPo', 'oPgPPPPPPPPPPPPo', '.oPPPPPPPPPPPPo.', '..oPPPPPPPPPPo..', '...oDDDDDDDDo...', '....oDDDDDDo....', '.....oooooo.....'];
 const IC = {};
 function icon(it, sil) {
  const k = it.id + (sil ? 's' : ''); if (IC[k]) return IC[k];
  const c = document.createElement('canvas'); c.width = c.height = 20;
  const x = c.getContext('2d'), col = it.col || '#3b4048';
  const pal = { o: '#000000', P: col, g: sh(col, -.55), D: sh(col, .72), S: '#2a2e33' };
  ROWS.forEach((r, y) => { for (let i = 0; i < r.length; i++) { const p = pal[r[i]]; if (p) { x.fillStyle = sil ? '#05080b' : p; x.fillRect(i + 2, y + 5, 1, 1); } } });
  LOG.icons++;
  return (IC[k] = c);
 }
 function setup() {
  if (!Wn.V17 || !V17.BY || !V17.BY.throat_gold) return false;
  for (const it of V17.I) if (isThr(it)) it.x489 = 1;
  return true;
 }
 try {
  const prevX = Wn.UNI21X;
  Wn.UNI21X = Object.assign({}, prevX || {}, {
   icon: (it, s) => { try { if (!off() && isThr(it)) return icon(it, s); } catch (e) { fail('icon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; }
  });
 } catch (e) { fail('chain', e); }
 // a guard on a non-goalie comes off (it could only get there before the rule, or by a position change)
 function sweep() {
  try {
   const S = V17.ST(), E = S && S.equip; if (!E) return;
   let n = 0;
   for (const pid in E) {
    const e = E[pid], it = e && e.collar && V17.BY[e.collar], p = typeof PP === 'function' ? PP(pid) : null;
    if (isThr(it) && p && p.pos !== 'G') { delete e.collar; n++; LOG.off.push(pid); }
   }
   if (n) try { V17.save(); } catch (e) {}
  } catch (e) { fail('sweep', e); }
 }
 let n = 0;
 const iv = setInterval(() => { const a = setup(); if (a) { if (!off()) sweep(); clearInterval(iv); } else if (++n > 40) clearInterval(iv); }, 250);
 Wn.THROAT601 = { LOG, icon, sweep };
})();
