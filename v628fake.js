/* v628fake.js - BAGGA LAX 1.6 B28 (Friday): FAKE DRAG = FAKE SHOT ONLY; OUT-OF-RANGE FAKE / BTB TAPS ARM PASSES ONLY
 * Bug A (Charlie, B27): FAKE pressed and pulled back from the button (v627range) fired a REAL shot.
 *  Cause: v627 releases through v614's armed FAKE path with __rl_no615far set (so a short pull is not v615's far tap); that
 *  path's pump fake has only:false = pump fake, then v614's pfTick releases the real shot 0.24 s later.
 *  Fix: a release made by v627 for FAKE marks v614's pump fake only:true (fake only, you keep the ball). BTB drag unchanged.
 * Bug B (Charlie): FAKE / BTB tapped out of range lit the shot circles later, when he ran into range (v614 step -> circArm).
 *  Fix: a FAKE / BTB tap made while the crease circles are NOT up (or not in tap range) is a PASS arm only: FAKE PASS /
 *  BTB PASS work exactly as before (decided at the tap: ARM.t setter)
 *  , but it never arms the circle fake / circle BTB (V507FAKE.arm / V609.armBtb 'b614'),
 *  shows no shot circles now or later (v616 far cage circles hidden too), uses no fake / cooldown, and a later shot is a normal shot. Taps in range unchanged.
 * Kill: window.__rl_no628fake (read live). Same odds, rules, CPU, net messages; no ids or storage keys.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.FAKE628) return;
 const H14 = W0.HUD614, SH = W0.SHOT26, V9 = W0.V609;
 if (!H14 || !H14.ARM || !H14.PF || !SH) return;
 const off = () => !!(W0.__rl_no628fake || W0.__rl_v124gb);
 const ST = { only: 0, farTap: 0, blockArm: 0, normal: 0, err: [] };
 const F = W0.FAKE628 = { ST: ST, far: null };
 const err = (w, e) => { try { if (ST.err.length < 12) ST.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); } catch (x) {} };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const inRange = () => { try { return !!(SH.circlesOn() && SH.inTap()); } catch (e) { return false; } };
 const A = H14.ARM;
 // a new READY (v614 tap: ARM.k, ARM.c, then ARM.t, then circArm): decided the moment ARM.t is set = at the tap itself
 function mark(t) {
  if (off() || !A.k) { F.far = null; return; }
  const R = W0.RNG627; if (R && R.firing) { F.far = null; return; }
  let armed = false; try { armed = A.k === 'fake' ? !!(W0.V507FAKE && V507FAKE.F && V507FAKE.F.armed) : !!(V9 && V9.BT && V9.BT.armed); } catch (e) {}
  if (!armed && !inRange()) { F.far = { k: A.k, t: t, c: A.c }; ST.farTap++; } else F.far = null;
 }
 try {
  let tv = A.t;
  Object.defineProperty(A, 't', { configurable: true, enumerable: true, get: () => tv, set: v => { tv = v; try { mark(v); } catch (e) { err('mark', e); } } });
 } catch (e) { err('def', e); }
 const isFar = () => { const f = F.far, R = W0.RNG627; return !off() && !(R && R.firing) && !!(f && A.k === f.k && A.t === f.t && A.c === f.c); };   // v627 sets ARM.t just before its firing flag
 // never arm the circle fake / circle BTB from an out-of-range READY
 try { const VF = W0.V507FAKE; if (VF && typeof VF.arm === 'function') { const A0 = VF.arm; VF.arm = function (src) { if (src === 'b614') { if (isFar()) { ST.blockArm++; return false; } } return A0.apply(this, arguments); }; } } catch (e) { err('vf', e); }
 try { if (V9 && typeof V9.armBtb === 'function') { const B0 = V9.armBtb; V9.armBtb = function (src) { if (src === 'b614') { if (isFar()) { ST.blockArm++; return false; } } return B0.apply(this, arguments); }; } } catch (e) { err('vb', e); }
 // v616circ (far-out cage circles while armed) and v616arm (far circle tap = fake that way) never see an out-of-range READY
 function hid(f, self, args) {
  if (!isFar()) return f.apply(self, args);
  const k = A.k; A.k = null;
  try { return f.apply(self, args); } finally { if (A.k === null) A.k = k; }
 }
 const DP0 = W0.drawPlayers;
 if (typeof DP0 === 'function') W0.drawPlayers = function () { return hid(DP0, this, arguments); };
 try { const U0 = SH.up; if (typeof U0 === 'function') SH.up = function () { return hid(U0, this, arguments); }; } catch (e) { err('up', e); }
 const RS0 = W0.releaseShot;
 if (typeof RS0 === 'function') W0.releaseShot = function () {
  const R = W0.RNG627, fk = !off() && R && R.firing === 'fake';
  let st = null;
  try { if (!fk && !(R && R.firing) && isFar()) { st = { k: A.k, c: A.c, t: A.t }; A.k = null; ST.normal++; } } catch (e) { err('st', e); }
  let r;
  try { r = RS0.apply(this, arguments); }
  finally {
   try { if (fk && H14.PF.on && !H14.PF.on.only) { H14.PF.on.only = true; ST.only++; } } catch (e) { err('only', e); }
   try { const G = G0(); if (st && !A.k && G && G.ball && G.ball.state === 'held' && G.carrier === st.c) { A.k = st.k; A.c = st.c; A.t = st.t; } } catch (e) {}
  }
  return r;
 };
})();
