/* v620lay.js - BAGGA LAX 1.6 B18 (Friday): ONE BUTTON STACK + PASS BUTTON OPTIONAL + CONTROLS ROWS
 * 1) DEFAULT LAYOUT (kill __rl_no620lay)
 *  Ask (Charlie): one vertical stack on the right (like B12's column), every button the same size, evenly spaced, lower-right,
 *  clear of the island, the box net, the HUD and the hide X. Offence top to bottom: BULL, BTB, FAKE, (PASS if added), JUMP.
 *  Defence: CHECK, SWITCH in the two lowest spots, same size. Box uses the SAME stack (identical positions and size; the box
 *  net sits left of the column); v619boxnet's nudge is replaced: only a button that really overlaps the net steps left of it (saved layouts: v619 as before). Was: field 5-high column of mixed heights, box 2 x 2 block.
 *  How: v617hud defaults() asks LAY620.defaults first (one-line hunk), so games, the editor's RESET DEFAULT and the field strip
 *  all use the stack. Saved custom layouts (rl_btnlay617) still win.
 * 2) PASS BUTTON OFF BY DEFAULT (kill __rl_no620pass)
 *  SETTINGS > CONTROLS > ADD PASS BUTTON: OFF (default) = no PASS button anywhere (games, editor) and PASSER PRO passes by
 *  tapping anywhere (built in: the old TAP = PASS classic toggle is gone). ON = PASS button back in the stack (above JUMP) and
 *  PASSER PRO tap-anywhere is off (the button passes). Shooter Pro unchanged. New key rl_passbtn620 ('1' = added), per device.
 * 3) CONTROLS PAGE ROWS (kill __rl_no620ctl)
 *  EDIT BUTTON LAYOUT sat under / behind DONE. Now a full-width row in the Controls list (same style as the other rows), with the
 *  classic-gesture toggles grouped under it (TAP ANYWHERE = CHECK, HOLD ANYWHERE = HIT, ADD PASS BUTTON) and DONE at the end
 *  of that row (one row of 4: the page has no room for a 4th row at 852 x 393).
 * Online + CPU: layout only (CPU has no buttons); online passes use the same throwPass. No ids or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.LAY620) return;
 const KEY = 'rl_passbtn620';
 const offL = () => !!(Wn.__rl_no620lay || Wn.__rl_v124gb);
 const offP = () => !!(Wn.__rl_no620pass || Wn.__rl_v124gb);
 const offC = () => !!(Wn.__rl_no620ctl || Wn.__rl_v124gb);
 let PB = false; try { PB = localStorage.getItem(KEY) === '1'; } catch (e) {}
 const passBtn = () => offP() ? true : PB;   // kill switch = the B17 behaviour (PASS button shown)
 function setPass(v) { PB = !!v; try { if (PB) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {} tutSteps(); }
 // tutorial / What's New: the PASS BUTTON step only when the button is added (v618tut text hunks: PASS / box stack lines)
 function tutSteps() { try { const T = Wn.TUT618 && TUT618.TRACKS; if (!T) return; for (const k of ['main', 'nw']) { const a = T[k]; if (!a) continue; const i = a.indexOf('G:pbtn'); if (!passBtn() && i >= 0) a.splice(i, 1); else if (passBtn() && i < 0) { const j = a.indexOf('G:bpass'); a.splice(j >= 0 ? j + 1 : a.length, 0, 'G:pbtn'); } } } catch (e) {} }
 const L = Wn.LAY620 = { passBtn: passBtn, setPass: setPass, noPass: () => !passBtn(), err: [] };
 // 1) the stack. d = v614 layoutDef (column x / width, island-safe), dy = bottom safe shift (v617 xBox)
 L.defaults = function (d, isBox, dy) {
  if (offL() || !d || !d.s1) return null;
  const xr = d.s1.x + d.s1.w, w = d.s1.w, gp = 4, y0 = 21, y1 = H - 15 - (dy || 0);
  const ord = ['bull', 'btb', 'fake'].concat(passBtn() ? ['pass'] : []).concat(['jump']);
  const n = ord.length, h = Math.max(14, Math.min(24, Math.floor((y1 - y0 - (n - 1) * gp) / n)));
  const O = {}, D = {};
  ord.forEach((k, i) => { O[k] = { x: xr - w, y: y1 - (n - i) * h - (n - 1 - i) * gp, w: w, h: h }; });
  if (!O.pass) O.pass = { x: xr - w, y: Math.max(y0, O.bull.y - h - gp), w: w, h: h };   // not shown (no PASS button); kept for the editor's data
  const slot = i => Object.assign({}, O[ord[n - 2 + i]]);   // the two lowest spots
  if (Wn.__rl_no617chk) { D.hit = Object.assign({}, O[ord[n - 3]]); D.check = slot(0); D.switch = slot(1); }
  else { D.check = slot(0); D.switch = slot(1); }
  return { O: O, D: D };
 };
 const ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
 function netZone() {   // box games only (screen units)
  try {
   const G = game; if (!G || !G.box601) return null;
   const gx = GX - Math.round(camX), cy = CY, cr = CREASE; let R = 5; try { R = SHOT26.CFG.circR || 5; } catch (e) {}
   const x0 = Math.min(gx - cr - 3, gx - 4 - R - 1), x1 = Math.max(gx + 9, gx + 13 + R + 1), y0 = Math.min(cy - cr - 3, cy - 11 - R - 1), y1 = Math.max(cy + cr + 3, cy + 12 + R + 1);
   return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  } catch (e) { return null; }
 }
 // box = the SAME stack (Charlie): v619boxnet's nudge (box net + crease + tap circles zone) only runs when a default-stack
 //  button really overlaps the net itself (no saved custom layout); a saved layout keeps v619's nudge as before
 try {
  const B7 = Wn.BTN617;
  if (B7 && typeof B7.apply === 'function') {
   const AP0 = B7.apply;
   B7.apply = function (d, m, isBox) {
    if (offL() || !isBox || Wn.__rl_no619net) return AP0.apply(this, arguments);
    let custom = false; try { custom = !!localStorage.getItem('rl_btnlay617'); } catch (e) {}
    if (custom) return AP0.apply(this, arguments);
    const prev = Wn.__rl_no619net; Wn.__rl_no619net = true;
    let o; try { o = AP0.apply(this, arguments); } finally { Wn.__rl_no619net = prev; }
    // a button really on the net: only that button steps left of the net (same size, same height); the rest stay put
    try { const z = netReal(); if (z && o) { const map = new Map(); for (const k of ['s1', 's2', 's3', 's4', 's5']) { const r = o[k]; if (!r || r.x < -900) continue; if (map.has(r)) { o[k] = map.get(r); continue; } if (ov(r, z)) { const nr = Object.assign({}, r, { x: Math.max(1, z.x - r.w - 2) }); map.set(r, nr); o[k] = nr; L.nudge = (L.nudge | 0) + 1; } else map.set(r, r); } } } catch (e) {}
    return o;
   };
  }
 } catch (e) { L.err.push('ap ' + e.message); }
 // the box net in UI units: game point (cage) -> screen (canvas box) -> UI layer (safe-area shifted, like the buttons)
 function netReal() {
  try {
   const G = game; if (!G || !G.box601) return null;
   const cv = document.getElementById('game'), ui = document.getElementById('ui'); if (!cv || !ui) return null;
   const r = cv.getBoundingClientRect(), u = ui.getBoundingClientRect(); if (!r.width || !u.width) return null;
   const toU = (lx, ly) => ({ x: (r.left + lx * r.width / W - u.left) / u.width * W, y: (r.top + ly * r.height / H - u.top) / u.height * H });
   const gx = GX - Math.round(camX), a = toU(gx - 1, CY - 11), b = toU(gx + 9, CY + 11);
   return { x: Math.round(a.x), y: Math.round(a.y), w: Math.round(b.x - a.x), h: Math.round(b.y - a.y) };
  } catch (e) { return null; }
 }
 L.netReal = netReal;
 // 2) Passer Pro tap anywhere = built in when there is no PASS button (v619classic's S.pass now follows it)
 try {
  const C = Wn.CG619;
  if (C && C.S) Object.defineProperty(C.S, 'pass', { get: () => offP() ? !!C.S.__p : !passBtn(), set: v => { if (offP()) C.S.__p = !!v; }, configurable: true, enumerable: true });
 } catch (e) { L.err.push('cg ' + e.message); }
 tutSteps();
 // 3) Controls page: rows
 const st = () => { try { return Wn.V468CTL && V468CTL.st; } catch (e) { return null; } };
 const ctlPhone = () => { const s = st(); return !!(s && s.open && s.tab === 'none'); };
 const B0 = Wn.button;
 let mine = 0;
 if (typeof B0 === 'function') Wn.button = function (label, x, y, w, h, fn, opt) {
  try {
   if (!mine && !offC() && ctlPhone() && typeof label === 'string') {
    if (label === 'EDIT BUTTON LAYOUT') return;                               // v617: drawn as a row below
    if (/^TAP = PASS \(PASSER PRO\)/.test(label) && !offP()) return;          // v619: replaced by ADD PASS BUTTON
    if (/^(TAP ANYWHERE = CHECK|HOLD ANYWHERE = HIT|TAP = PASS)/.test(label)) { const a = Array.prototype.slice.call(arguments); const i = /^TAP ANY/.test(label) ? 0 : /^HOLD/.test(label) ? 1 : 2, cw4 = Math.floor((W - 16 - 9) / 4); a[1] = 8 + i * (cw4 + 3); a[2] = 120; a[3] = cw4; a[4] = 15; if (cw4 < 88) a[0] = label.replace(' ANYWHERE', ''); return B0.apply(this, a); }
    if ((label === 'DONE' || label === 'BACK TO SETTINGS') && h === 31) { const a = Array.prototype.slice.call(arguments); const cw4 = Math.floor((W - 16 - 9) / 4); a[1] = 8 + 3 * (cw4 + 3); a[2] = 120; a[3] = cw4; a[4] = 15; return B0.apply(this, a); }
   }
  } catch (e) {}
  return B0.apply(this, arguments);
 };
 try {
  const PM = Wn.V472PASS;
  if (PM && typeof PM.drawCtl === 'function') {
   const DC0 = PM.drawCtl;
   PM.drawCtl = function (o) {
    const r = DC0.apply(this, arguments);
    if (offC() || !o || !o.phone) return r;
    mine++;
    try {
     const x0 = 8, gw = W - 16, cw = Math.floor((gw - 6) / 3);
     button(Wn.__rl_no634pinch ? 'EDIT BUTTON LAYOUT' : 'EDIT BUTTON LAYOUT - DRAG TO MOVE, PINCH A BUTTON TO RESIZE', x0, 103, gw, 14, () => { try { SFX.tap && SFX.tap(); } catch (e) {} try { HUD617.edOpen(); } catch (e) {} }, { bg: '#2cc4dc', fg: '#0b1a20', fit: true });
     if (!offP()) { const on = passBtn(); const cw4 = Math.floor((gw - 9) / 4); button('ADD PASS BUTTON: ' + (on ? 'ON' : 'OFF'), x0 + 2 * (cw4 + 3), 120, cw4, 15, () => { setPass(!on); try { SFX.tap && SFX.tap(); } catch (e) {} }, { bg: on ? '#7dff7a' : '#3a4a55', fg: on ? '#0b1a20' : '#fff', fit: true }); }
    } catch (e) { L.err.push('ctl ' + e.message); } finally { mine--; }
    return r;
   };
  }
 } catch (e) { L.err.push('pm ' + e.message); }
})();
