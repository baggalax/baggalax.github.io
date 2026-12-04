/* v627range.js - BAGGA LAX 1.6 B27 (Friday): BTB / FAKE SHOTS FROM RANGE = PULL BACK FROM THE BUTTON
 * Ask (Charlie): far out, press ON BTB (or FAKE) and pull back (drag away from the button, the same gesture as the normal
 *  cage pull-back). It aims exactly like a normal shot (dotted line at the net, same vertical aim); release = BTB shot
 *  (circles PURPLE) / fake shot (circles RED, the small range corner circles, not the big close-up ones). Finger back on
 *  the button at release = nothing fires. Up close BTB / FAKE are unchanged.
 * Was: far out you tapped BTB / FAKE (READY), then pulled back on the cage (v614 armed release, v619 big purple circles).
 * Fix:
 *  - a finger that STARTS inside the drawn BTB / FAKE rectangle (HUD614.btns = the B24 layout / island / editor spots,
 *    field + box; v620's 1-2 u shadow edge is not part of it) and, with no crease circles up, drags back past SHOT26's own
 *    pullMin starts a SHOT26 aim (the real one: drawAim, corner pick, slow-mo, release math). Release outside the button =
 *    SHOT26.up -> releaseShot with v614's own BTB / FAKE armed path (fireBtb / pump fake then shot). Under pullMin, or back on
 *    the button = cancelled, nothing armed. A plain tap keeps v614's tap (READY) for FAKE PASS / BTB PASS.
 *  - the old far-out flow is gone: an armed BTB / FAKE no longer changes a normal cage pull-back far out (it is a normal shot,
 *    the READY stays for the pass); v619's big purple range circles are off.
 *  - corner circles: SHOT26's yellow range corners are drawn purple (BTB) / red (FAKE) while this aim is up.
 * Same odds, rules, CPU, net messages (v614 runs the play on the phone that owns it, as before). No ids or storage keys.
 * Kill: window.__rl_no627range (read live: old B26 flow + v619 circles back). Test hook: window.RNG627.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.RNG627) return;
 const SH = W0.SHOT26, H14 = W0.HUD614, V9 = W0.V609;
 if (!SH || !SH.S || !SH.CFG || !H14 || !H14.ARM || !V9) return;
 const off = () => !!(W0.__rl_no627range || W0.__rl_v124gb);
 const ST = { down: 0, aim: 0, btb: 0, fake: 0, cancel: 0, tap: 0, old: 0, draws: 0, err: [] };
 const R = W0.RNG627 = { ST: ST, P: null };
 const err = (w, e) => { try { if (ST.err.length < 12) ST.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); } catch (x) {} };
 const rt = () => performance.now() / 1e3;
 const ID = 'b627';
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 // v619's big purple range circles: off while this add-on is on (its own switch still works)
 let k619 = !!W0.__rl_no619btb;
 try { Object.defineProperty(W0, '__rl_no619btb', { configurable: true, get: () => k619 || !off(), set: v => { k619 = !!v; } }); } catch (e) { err('k619', e); }

 function busy() { const P = H14; return !!(P.PF && P.PF.on || P.BP && P.BP.on || P.QS && P.QS.on || V9.BT.fire || V9.BT.firing); }
 function range() {   // far out, your ball, column up, a shot is possible
  try {
   const G = G0(), c = G && G.carrier;
   if (!c || c.team !== 'O' || !G.ball || G.ball.state !== 'held' || SCR() !== 'live') return false;
   if (!SH.on() || !canShoot() || SH.circlesOn() || H14.mode() !== 'O' || busy()) return false;
   return true;
  } catch (e) { return false; }
 }
 function inBtn(k, p) { const r = H14.btns && H14.btns[k]; return !!(r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h); }
 function disarmAll() { try { H14.ARM.k = null; H14.ARM.c = null; } catch (e) {} try { W0.V507FAKE && V507FAKE.disarm && V507FAKE.disarm(); } catch (e) {} try { W0.HUD609 && HUD609.disarmBtb && HUD609.disarmBtb(); } catch (e) {} }
 const mine = () => { const A = SH.S.aim; return !!(A && A.id === ID); };

 // the game cancels an aim whose finger it does not know (shot26 tick): this finger is known while it aims
 try { const PH = pointers.has; pointers.has = function (id) { if (id === ID) return !!(R.P && R.P.aiming && mine()); return PH.call(this, id); }; } catch (e) { err('ph', e); }

 // B32 (Charlie: pulling FAKE / BTB from range only said READY - "maybe down, try all"): a pull in ANY direction away from the
 //  button counts. Left (back toward midfield) aims exactly as before; any other direction is turned into a straight pull-back
 //  of the same length (aim at the middle of the cage). Kill: window.__rl_no636pull (read live) = left only, as before.
 function vp(P, p) {
  if (W0.__rl_no636pull || !p) return p;
  const dx = p.x - P.p0.x, dy = p.y - P.p0.y;
  if (dx <= -Math.abs(dy) * .5) return p;                // already a pull back (left): unchanged
  const d = Math.hypot(dx, dy);
  return Object.assign({}, p, { x: P.p0.x - d, y: P.p0.y });
 }
 function down(id, cx, cy) {
  if (off() || R.P) return;
  const p = toLogical({ clientX: cx, clientY: cy });
  const k = inBtn('btb', p) ? 'btb' : inBtn('fake', p) ? 'fake' : null;
  if (!k || !range()) return;   // up close / not your ball: v614 unchanged
  R.P = { id: id, k: k, p0: p, aiming: false };
  ST.down++;
 }
 function move(id, cx, cy) {
  const P = R.P; if (!P || P.id !== id || off()) return;
  const p = vp(P, toLogical({ clientX: cx, clientY: cy })), pull = (P.p0.x - p.x) * p.k;
  if (!P.aiming) {
   if (pull < SH.CFG.pullMin || !range() || SH.S.aim) return;
   const G = G0();
   SH.S.aim = { id: ID, wy: CY, tq: null, ax: P.p0.x, ay: P.p0.y, tx: p.x, ty: p.y, wy0: CY, depth: 0, t0: rt(), pulled: 0, wx: GX, maxPull: 0, still0: null, anc: null, hist: [], b627: P.k };
   P.aiming = true; P.c = G.carrier; ST.aim++;
   disarmAll();   // no blinking READY while aiming; the release arms it for the shot
  }
  if (!mine()) return;
  try { SH.move({ id: ID, x: p.x, y: p.y, moved: Math.hypot(p.cx - P.p0.cx, p.cy - P.p0.cy), k: p.k }); } catch (e) { err('move', e); }
 }
 function up(id, cx, cy, cancelled) {
  const P = R.P; if (!P || P.id !== id) return;
  R.P = null;
  if (!P.aiming) { ST.tap++; return; }                    // plain tap: v614's tap already ran (READY for passes)
  if (!mine()) return;                                   // the game dropped the aim (ball lost ...)
  const p0r = cx == null ? null : toLogical({ clientX: cx, clientY: cy }), p = p0r ? vp(P, p0r) : null;
  if (p) try { SH.move({ id: ID, x: p.x, y: p.y, moved: 99, k: p.k }); } catch (e) { err('mv2', e); }
  const pull = p ? (P.p0.x - p.x) * p.k : 0;
  if (off() || cancelled || !p || inBtn(P.k, p0r) || pull < SH.CFG.pullMin || !range() || G0().carrier !== P.c) {
   SH.S.aim = null; disarmAll(); ST.cancel++; return;
  }
  const n0 = P.k === 'btb' ? H14.ST.btbShot : H14.ST.fakeShot, f615 = W0.__rl_no615far;
  try {
   H14.ARM.k = P.k; H14.ARM.c = P.c; H14.ARM.t = rt();
   R.firing = P.k; W0.__rl_no615far = true;   // a short pull is still a shot (not v615's far "tap")
   SH.up({ id: ID, x: p.x, y: p.y, k: p.k }, false);
  } catch (e) { err('up', e); }
  finally { R.firing = null; W0.__rl_no615far = f615; if (mine()) SH.S.aim = null; }
  if ((P.k === 'btb' ? H14.ST.btbShot : H14.ST.fakeShot) > n0) ST[P.k]++; else disarmAll();
 }
 const reset = () => { if (R.P && R.P.aiming && mine()) SH.S.aim = null; R.P = null; };

 // input: touches (phones) by identifier; mouse by pointer (desktop browser). Window capture: runs beside v614 / v620.
 W0.addEventListener('touchstart', e => { try { for (const t of e.changedTouches) down('t' + t.identifier, t.clientX, t.clientY); } catch (x) { err('ts', x); } }, { capture: true, passive: true });
 W0.addEventListener('touchmove', e => { try { for (const t of e.changedTouches) move('t' + t.identifier, t.clientX, t.clientY); } catch (x) { err('tm', x); } }, { capture: true, passive: true });
 W0.addEventListener('touchend', e => { try { for (const t of e.changedTouches) up('t' + t.identifier, t.clientX, t.clientY, false); } catch (x) { err('te', x); } }, true);
 W0.addEventListener('touchcancel', e => { try { for (const t of e.changedTouches) up('t' + t.identifier, null, null, true); } catch (x) { err('tc', x); } }, true);
 W0.addEventListener('pointerdown', e => { try { if (e.pointerType === 'mouse') down('m' + e.pointerId, e.clientX, e.clientY); } catch (x) { err('pd', x); } }, true);
 W0.addEventListener('pointermove', e => { try { if (e.pointerType === 'mouse') move('m' + e.pointerId, e.clientX, e.clientY); } catch (x) { err('pm', x); } }, true);
 W0.addEventListener('pointerup', e => { try { if (e.pointerType === 'mouse') up('m' + e.pointerId, e.clientX, e.clientY, false); } catch (x) { err('pu', x); } }, true);
 W0.addEventListener('pointercancel', e => { try { if (e.pointerType === 'mouse') up('m' + e.pointerId, null, null, true); } catch (x) { err('pc', x); } }, true);
 document.addEventListener('visibilitychange', reset);
 W0.addEventListener('pagehide', reset);

 // the old far-out flow (READY, then pull back on the cage) is gone: far out an armed BTB / FAKE leaves a cage shot alone
 const RS0 = W0.releaseShot;
 if (typeof RS0 === 'function') W0.releaseShot = function () {
  let a = null;
  try { if (!off() && !R.firing && H14.ARM.k && !SH.circlesOn()) { a = { k: H14.ARM.k, c: H14.ARM.c, t: H14.ARM.t }; H14.ARM.k = null; ST.old++; } } catch (e) { err('rs', e); }
  try { return RS0.apply(this, arguments); }
  finally { try { const G = G0(); if (a && !H14.ARM.k && G && G.ball && G.ball.state === 'held' && G.carrier === a.c) { H14.ARM.k = a.k; H14.ARM.c = a.c; H14.ARM.t = a.t; } } catch (e) {} }
 };

 // corner circles: purple (BTB) / red (FAKE), SHOT26's small range corners, the aimed one lit
 const COL = { btb: ['rgba(150,80,230,', '#d9b8ff'], fake: ['rgba(230,40,30,', '#ff9a8a'] };
 const DP0 = W0.drawPlayers;
 if (typeof DP0 === 'function') W0.drawPlayers = function () {
  const A = SH.S.aim, on = !off() && A && A.id === ID && A.b627 && SCR() === 'live';
  let cs = null, m = null;
  if (on) try { if (SH.cornersOn()) { m = SH.aimNow(A); cs = m ? SH.corners(m.s) : null; } } catch (e) { err('dc', e); }
  if (!cs) return DP0.apply(this, arguments);
  const R0 = SH.CFG.cornR, gg = g, ARC = gg.arc, own = Object.prototype.hasOwnProperty.call(gg, 'arc');
  gg.arc = function (x, y, r) { if ((r === R0 || r === R0 - .5) && cs.some(q => Math.abs(q.x + .5 - x) < .01 && Math.abs(q.y + .5 - y) < .01)) return; return ARC.apply(this, arguments); };
  let r;
  try { r = DP0.apply(this, arguments); } finally { if (own) gg.arc = ARC; else delete gg.arc; }
  try {
   const c = COL[A.b627] || COL.btb;
   for (const q of cs) {
    const hot = !!(m.cq && m.cq.name === q.name);
    gg.fillStyle = c[0] + (hot ? '.85)' : '.38)');
    gg.beginPath(); ARC.call(gg, q.x + .5, q.y + .5, R0, 0, Math.PI * 2); gg.fill();
    gg.strokeStyle = hot ? '#ffffff' : c[1]; gg.lineWidth = 1;
    gg.beginPath(); ARC.call(gg, q.x + .5, q.y + .5, R0 - .5, 0, Math.PI * 2); gg.stroke();
   }
   ST.draws++;
  } catch (e) { err('draw', e); }
  return r;
 };
})();
