/* v634boxlay.js - BAGGA LAX 1.6 B30 (Friday): CHARLIE'S BOX BUTTON LAYOUT = THE DEFAULT, NEVER ON THE RINK. Load after v626pponly.js, v620lay.js, v603boxrink.js.
 * Ask (Charlie, his own EDIT BUTTON LAYOUT on a 874 x 402 iPhone): in box games the action buttons are ONE column in the crowd
 *  strip right of the boards: BULL, BTB, FAKE, (PASS), JUMP, evenly spaced, right edge ~4 u inside the safe edge, the stack
 *  centred a little above the rink's centre line (his: 33 x 21 u buttons, 4 u gaps, centre = CY - 5). Default for everyone
 *  who has NOT saved a layout (a saved EDIT BUTTON LAYOUT is never touched). Field unchanged.
 * Cause of the overlap: the default stack (v620lay) sits at the safe right edge, and the box rink is sized W - 13 (v603boxrink,
 *  12 u free on the right). With the island on the left (v609box: no rink shift that way) the rink's right end, the right
 *  crease and two shot circles were under the column; BTB was even stepped onto the crease (v620 net nudge).
 * Fix (kill __rl_no634boxlay, read live; the rink length is read at a box game's start):
 *  - default box stack (offence + defence, PASSER PRO's 5th button too) = Charlie's column: x = W - 4 - 33, h 21, gap 4,
 *    centred on CY - 5; with more buttons than fit, size and gaps shrink together (min 14 u), always inside the HUD bars.
 *  - the rink is NEVER changed (Charlie: same rink size on every device). Safety, every frame (box, default layout only): if
 *    the rink's right boards would reach the column (e.g. the no-shift island side on some sizes), the column steps right
 *    into the free safe-area strip, and only if that is not enough the buttons get narrower (min 24 u) - never the rink.
 * No ids, keys or net messages. v634btb (BTB nudge) stays as a no-op safety (it only acts when BTB would overlap).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X634L || Wn.__rl_v124gb) return;
 const LOG = { err: 0, errs: [], lay: 0, nudge: 0, narrow: 0 };
 Wn.X634L = { LOG };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no634boxlay || Wn.__rl_no620lay);
 const BW = 33, BH = 21, GP = 4, RM = 4, BOARDS = 6;
 // iPad box (v634ipad zooms the view out): a bigger column in the freed crowd strip
 const dims = () => { try { if (Wn.X634Z && X634Z.on()) return { bw: 42, bh: 27, gp: 5 }; } catch (e) {} return { bw: BW, bh: BH, gp: GP }; };
 // 2) the default box stack
 function stack(n, dy) {
  const top0 = 19, bot0 = H - 15 - (dy || 0);
  const dm = dims(); let h = dm.bh, gp = dm.gp;
  const need = () => n * h + (n - 1) * gp;
  while (need() > bot0 - top0 && h > 14) { h--; if (gp > 2 && need() > bot0 - top0) gp--; }
  let cy = 85; try { cy = (typeof CY === 'number' ? CY : 90) - 5; } catch (e) {}
  let y = Math.round(cy - need() / 2);
  y = Math.max(top0, Math.min(bot0 - need(), y));
  const x = W - RM - dm.bw, out = [];
  for (let i = 0; i < n; i++) out.push({ x: x, y: y + i * (h + gp), w: dm.bw, h: h });
  return out;
 }
 try {
  const LY = Wn.LAY620;
  if (LY && typeof LY.defaults === 'function') {
   const D0 = LY.defaults;
   LY.defaults = function (d, isBox, dy) {
    const r = D0.apply(this, arguments);
    try {
     if (off() || !isBox || !r || !r.O) return r;
     const ord = ['bull', 'btb', 'fake', 'pass', 'jump'].filter(k => r.O[k] && r.O[k].x > -900 && (k !== 'pass' || (LY.passBtn && LY.passBtn())));
     if (ord.length < 2) return r;
     const S = stack(ord.length, dy), O = Object.assign({}, r.O), map = [];
     ord.forEach((k, i) => { map.push([r.O[k], S[i]]); O[k] = S[i]; });
     if (r.O.pass && ord.indexOf('pass') < 0) O.pass = Object.assign({}, r.O.pass, { x: W - RM - dims().bw, w: dims().bw, h: S[0].h, y: Math.max(19, S[0].y - S[0].h - GP) });   // editor data only (no PASS button)
     const D = {};
     for (const k of Object.keys(r.D || {})) {
      const v = r.D[k], m = map.find(p => p[0] && v && Math.abs(p[0].x - v.x) < .5 && Math.abs(p[0].y - v.y) < .5);
      D[k] = m ? Object.assign({}, m[1]) : v;
     }
     LOG.lay++;
     return Object.assign({}, r, { O: O, D: D });
    } catch (e) { fail('def', e); return r; }
   };
  }
 } catch (e) { fail('wrapDef', e); }
 // 3) safety: the column never on the rink (step right into the safe strip, then narrower) - rink untouched
 const custom = () => { try { return !!localStorage.getItem('rl_btnlay617'); } catch (e) { return false; } };
 function hookApply() {
  const B7 = Wn.BTN617; if (!B7 || typeof B7.apply !== 'function') return false;
  if (B7.apply.__x634l) return true;
  const AP = B7.apply;
  const A1 = function (d, m, isBox) {
   let o;
   if (!off() && isBox && !custom()) {   // our column: the v619 / v620 net nudge and v634btb would step a button onto the rink
    const k1 = Wn.__rl_no619net, k2 = Wn.__rl_no634btb; Wn.__rl_no619net = true; Wn.__rl_no634btb = true;
    try { o = AP.apply(this, arguments); } finally { Wn.__rl_no619net = k1; Wn.__rl_no634btb = k2; }
   } else o = AP.apply(this, arguments);
   try {
    if (off() || !isBox || !o || custom()) return o;
    const G = typeof game !== 'undefined' ? game : null; if (!G || !G.box601) return o;
    let cam = camX; try { if (Wn.BOX603RINK && BOX603RINK.on()) cam = BOX603RINK.cam(); } catch (e) {}
    const dm = dims(), rinkR = FL + BOARDS - cam, x0 = W - RM - dm.bw;
    if (rinkR + 1 <= x0) return o;
    const ru = Wn.RL473 && RL473.on && RL473.ru > 0 ? RL473.ru : 0, maxR = W + ru - 1;
    let x = Math.ceil(rinkR + 1), w = dm.bw;
    if (x + w > maxR) { w = Math.max(24, maxR - x); LOG.narrow++; if (x + w > maxR) x = maxR - w; }
    for (const k of ['s1', 's2', 's3', 's4', 's5']) { const r = o[k]; if (r && r.x > -900 && Math.abs(r.x - x0) < .5) o[k] = Object.assign({}, r, { x: x, w: w }); }
    LOG.nudge++;
   } catch (e) { fail('apply', e); }
   return o;
  };
  for (const k of Object.keys(AP)) { try { A1[k] = AP[k]; } catch (e) {} }
  A1.__x634l = 1; B7.apply = A1; return true;
 }
 if (!hookApply()) { const t = setInterval(() => { try { if (hookApply()) clearInterval(t); } catch (e) {} }, 500); setTimeout(() => clearInterval(t), 20000); }
})();
