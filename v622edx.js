/* v622edx.js - BAGGA LAX 1.6 B22 (Friday): EDIT BUTTON LAYOUT - THE X (HIDE) WORKS ON THE FIRST TAP
 * Bug (Charlie, iPhone): in SETTINGS > EDIT BUTTON LAYOUT the X on each control button took many taps to hide it.
 * Cause: v617hud's X badge is 9 x 9 game units (~20 pt on a phone) with a 1 unit margin, sitting on the button's top-right
 *  corner. A finger tap is ~10 mm wide, so most taps land just off the badge, on the button body -> pdown starts a DRAG of
 *  that button instead (a still drag drops it back: nothing visible happens). Only a dead-centre tap worked.
 * Fix (kill window.__rl_no622edx, read live): a window capture listener (pointerdown + touchstart, whichever comes first;
 *  the twin event of the same touch is swallowed) runs before the editor's own handler: a touch inside a 44 x 44 pt square centred on a visible
 *  button's X hides that button at once (same ED.hid list, same "REMOVED - TAP SAVE TO KEEP" message, same SAVE / CANCEL)
 *  and the editor never sees that touch, so it cannot become a drag. X priority, except a touch that is on ANOTHER button's
 *  body (that one is still dragged). Nearest X wins when two squares meet. The rest of each button drags as before.
 *  Field and box views (EDBG621.place), offence and defence tabs. No ids, keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.EDX622) return;
 const L = Wn.EDX622 = { hides: 0, err: [] };
 const off = () => !!(Wn.__rl_no622edx || Wn.__rl_v124gb);
 const LAB = { btb: 'BTB', fake: 'FAKE', pass: 'PASS', jump: 'JUMP', bull: 'BULL', hit: 'HIT', check: 'CHECK', switch: 'SWITCH' };
 let last = { t: -1e9, x: 0, y: 0 };
 function keysOf(ED) {   // = v617hud OKEYS / DKEYS()
  if (ED.tab === 'O') return ['btb', 'fake', 'pass', 'jump', 'bull'];
  return !Wn.__rl_no617chk ? ['check', 'switch'] : ['hit', 'check', 'switch'];
 }
 function hidden(ED, k) {
  if (k === 'pass' && Wn.LAY620 && LAY620.noPass && LAY620.noPass()) return true;
  if (k === 'bull' && Wn.__rl_no617bull) return true;
  return !!ED.hid && (ED.hid[ED.tab] || []).indexOf(k) >= 0;
 }
 function rOf(ED, k) {
  const p = ED.pos[ED.tab] && ED.pos[ED.tab][k]; if (!p) return null;
  const r = { x: p.cx - 17, y: p.cy - 11, w: 34, h: 22 };
  try { return Wn.EDBG621 ? EDBG621.place(r, ED) : r; } catch (e) { return r; }
 }
 function toU(x, y) { const ui = document.getElementById('ui') || document.querySelector('canvas'); const b = ui.getBoundingClientRect(); return { x: (x - b.left) / b.width * W, y: (y - b.top) / b.height * H, k: b.width / W }; }
 function handle(e, cx, cy) {
  try {
   if (off()) return;
   const H0 = Wn.HUD617, ED = H0 && H0.ED;
   if (!ED || !ED.open || !ED.hid || !ED.pos || ED.drag || ED.press) return;
   const now = performance.now();
   if (now - last.t < 350 && Math.hypot(cx - last.x, cy - last.y) < 12) { e.preventDefault(); e.stopImmediatePropagation(); return; }   // the same touch (pointerdown + touchstart)
   const p = toU(cx, cy); if (p.y < 17) return;   // top control row / score bar: the editor's own buttons
   const half = 22 / p.k;   // 44 pt square
   const vis = keysOf(ED).filter(k => ED.pos[ED.tab][k] && !hidden(ED, k)).map(k => ({ k, r: rOf(ED, k) })).filter(o => o.r);
   let best = null, bd = 1e9;
   for (const o of vis) {
    const bx = o.r.x + o.r.w - 2.5, by = o.r.y + 1.5;
    if (Math.abs(p.x - bx) > half || Math.abs(p.y - by) > half) continue;
    if (vis.some(q => q !== o && p.x >= q.r.x && p.x <= q.r.x + q.r.w && p.y >= q.r.y && p.y <= q.r.y + q.r.h)) continue;   // on another button's body = drag that one
    const d = Math.hypot(p.x - bx, p.y - by); if (d < bd) { bd = d; best = o; }
   }
   if (!best) return;
   e.preventDefault(); e.stopImmediatePropagation();
   last = { t: now, x: cx, y: cy };
   ED.hid[ED.tab].push(best.k); L.hides++;
   ED.msg = { s: (LAB[best.k] || best.k.toUpperCase()) + ' REMOVED - TAP SAVE TO KEEP', t: performance.now() };
   try { SFX.tap && SFX.tap(); } catch (x) {}
  } catch (x) { if (L.err.length < 10) L.err.push(String(x && x.message || x)); }
 }
 Wn.addEventListener('pointerdown', e => handle(e, e.clientX, e.clientY), { capture: true, passive: false });
 Wn.addEventListener('touchstart', e => { const t = e.changedTouches && e.changedTouches[0]; if (t) handle(e, t.clientX, t.clientY); }, { capture: true, passive: false });
})();
