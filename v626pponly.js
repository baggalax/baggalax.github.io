/* v626pponly.js - BAGGA LAX 1.6 B26 (Friday): PASSER PRO = PASS BUTTON ONLY (no tap passes), everything else = SHOOTER PRO
 * Bug (Charlie): in PASSER PRO, tapping the circles to FAKE, to aim / shoot, or for a BTB shot PASSED instead.
 * Cause: (a) v472 re-aims game.js inUp's nearestMateCss to the "running at" mate in PASSER PRO, so a tap on a cage circle
 *   resolved to a teammate = a tap pass; (b) with ADD PASS BUTTON off, v620 turns CG619 S.pass on, which lifts v616 #9's
 *   tap-pass block, so that pass went through; with the block on, a FAKE + teammate tap (fake pass) was swallowed instead.
 * Fix (kill switch window.__rl_no626pp):
 *  1) While a finger is handled on the field (inDown / inMove / inUp) in PASSER PRO (not tutorials), the game sees SHOOTER
 *     PRO (V472PASS.mode() = 'shooter', v472 re-aim off), so circles, pull-back shots, BTB and FAKE behave exactly like it.
 *     Every throwPass from that finger is blocked (no tap passes), except with FAKE armed (v614 turns it into the fake pass).
 *  2) PASS button forced on in PASSER PRO (LAY620.passBtn / noPass, CG619 S.pass off, the default stack includes PASS).
 *     SHOOTER PRO keeps the player's own ADD PASS BUTTON choice (rl_passbtn620, default off). Not removable in PASSER PRO:
 *     the hide list is read without 'pass' and an editor X on PASS does nothing (message); a SHOOTER PRO hide is kept on save.
 *  3) Help / Controls text: "tap anywhere / tap the right side / click" pass lines -> "USE PASS".
 * No ids, storage keys or net messages change; online passes still use throwPass.
 */
(function () {
 'use strict';
 const W = window;
 if (W.PP626) return;
 const L = W.PP626 = { blocked: 0, fake: 0, err: [] };
 const off = () => !!(W.__rl_no626pp || W.__rl_v124gb);
 const P = W.V472PASS;
 if (!P || typeof P.mode !== 'function') { L.err.push('no V472PASS'); return; }
 const M0 = P.mode;
 let SH = 0, UP = 0;
 const realPasser = () => { try { return M0.call(P) === 'passer'; } catch (e) { return false; } };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const on = () => !off() && realPasser();
 P.mode = function () { return SH > 0 ? 'shooter' : M0.apply(this, arguments); };
 L.passer = on;

 // 1) touch input = SHOOTER PRO, minus tap passes
 function wrapIn(n, isUp) {
  const F = W[n]; if (typeof F !== 'function') { L.err.push('no ' + n); return; }
  W[n] = function () {
   const G = G0();
   if (!on() || !G || G.tutorial) return F.apply(this, arguments);
   const prev = W.__rl_no472pass; W.__rl_no472pass = true; SH++; if (isUp) UP++;
   try { return F.apply(this, arguments); } finally { SH--; if (isUp) UP--; W.__rl_no472pass = prev; }
  };
 }
 wrapIn('inDown', 0); wrapIn('inMove', 0); wrapIn('inUp', 1);
 const fakeArmed = () => { try { return (W.HUD614 && HUD614.ARM && HUD614.ARM.k === 'fake') || !!(W.V507FAKE && V507FAKE.F && V507FAKE.F.armed); } catch (e) { return false; } };
 const T0 = W.throwPass;
 if (typeof T0 === 'function') {
  const T1 = function () {
   if (UP > 0 && SCR() === 'live') {
    if (fakeArmed()) L.fake++;
    else { L.blocked++; try { lastTap = { kind: 'none', why: 'passer pro: PASS button only' }; } catch (e) {} return false; }
   }
   return T0.apply(this, arguments);
  };
  T1.__616 = T0.__616; W.throwPass = T1;
 }

 // 2) PASS button forced on in PASSER PRO
 const offP = () => !!(W.__rl_no620pass || W.__rl_v124gb);
 const LY = W.LAY620;
 if (LY && typeof LY.passBtn === 'function') {
  const PB0 = LY.passBtn, NP0 = LY.noPass, D0 = LY.defaults;
  LY.passBtn = function () { return on() ? true : PB0.apply(this, arguments); };
  LY.noPass = function () { return on() ? false : NP0.apply(this, arguments); };
  LY.defaults = function (d, isBox, dy) {
   if (!on() || PB0() || W.__rl_no620lay || W.__rl_v124gb || !d || !d.s1) return D0.apply(this, arguments);
   const xr = d.s1.x + d.s1.w, w = d.s1.w, gp = 4, y0 = 21, y1 = H - 15 - (dy || 0);   // = v620 stack with PASS added
   const ord = ['bull', 'btb', 'fake', 'pass', 'jump'];
   const n = ord.length, h = Math.max(14, Math.min(24, Math.floor((y1 - y0 - (n - 1) * gp) / n)));
   const O = {}, D = {};
   ord.forEach((k, i) => { O[k] = { x: xr - w, y: y1 - (n - i) * h - (n - 1 - i) * gp, w: w, h: h }; });
   const slot = i => Object.assign({}, O[ord[n - 2 + i]]);
   if (W.__rl_no617chk) D.hit = Object.assign({}, O[ord[n - 3]]);
   D.check = slot(0); D.switch = slot(1);
   return { O: O, D: D };
  };
 } else L.err.push('no LAY620');
 try {
  const C = W.CG619;
  if (C && C.S && !offP()) Object.defineProperty(C.S, 'pass', { get: () => offP() ? !!C.S.__p : (on() ? false : !(LY && LY.passBtn())), set: v => { if (offP()) C.S.__p = !!v; }, configurable: true, enumerable: true });
 } catch (e) { L.err.push('cg ' + e.message); }
 // hide list: PASSER PRO reads it without 'pass'; a SHOOTER PRO 'pass' hide survives a PASSER PRO save
 const HK = 'rl_btnhide619';
 try {
  const SP = Storage.prototype, GI = SP.getItem, SI = SP.setItem;
  SP.getItem = function (k) {
   const r = GI.apply(this, arguments);
   if (k !== HK || !r || !on()) return r;
   try { const o = JSON.parse(r); if (o && Array.isArray(o.O) && o.O.indexOf('pass') >= 0) { o.O = o.O.filter(q => q !== 'pass'); return JSON.stringify(o); } } catch (e) {}
   return r;
  };
  SP.setItem = function (k, v) {
   if (k === HK && on()) {
    try { const was = JSON.parse(GI.call(this, HK) || 'null'), o = JSON.parse(v); if (was && Array.isArray(was.O) && was.O.indexOf('pass') >= 0 && o && Array.isArray(o.O) && o.O.indexOf('pass') < 0) { o.O.push('pass'); v = JSON.stringify(o); } } catch (e) {}
   }
   return SI.call(this, k, v);
  };
  L.storeOk = 1;
 } catch (e) { L.err.push('st ' + e.message); }
 // editor: an X on PASS does nothing in PASSER PRO (any push of 'pass' into the offence hide list is refused)
 function guard(ED) {
  try {
   if (!ED || !ED.hid || ED.hid.__pp626) return;
   let arr = ED.hid.O || [];
   const g = a => { if (a && !a.__pp626) { const p0 = a.push; Object.defineProperty(a, 'push', { value: function () { const xs = Array.prototype.filter.call(arguments, k => !(k === 'pass' && on())); if (xs.length < arguments.length) { ED.msg = { s: 'PASS STAYS IN PASSER PRO', t: performance.now() }; } return p0.apply(this, xs); } }); Object.defineProperty(a, '__pp626', { value: 1 }); } return a; };
   arr = g(arr);
   Object.defineProperty(ED.hid, 'O', { get: () => arr, set: v => { arr = g(v); }, configurable: true, enumerable: true });
   Object.defineProperty(ED.hid, '__pp626', { value: 1 });
  } catch (e) { L.err.push('ed ' + e.message); }
 }
 setInterval(() => { try { if (!off() && W.HUD617 && HUD617.ED && HUD617.ED.open) guard(HUD617.ED); } catch (e) {} fixHelp(); }, 120);

 // 3) text
 const TX = {
  "PASSER PRO: TAP THE RIGHT SIDE TO HIT THE MATE YOU'RE RUNNING AT.": "PASSER PRO: USE PASS TO HIT THE MATE YOU'RE RUNNING AT.",
  "PASSER PRO: CLICK THE FIELD TO HIT THE MATE YOU'RE RUNNING AT.": "PASSER PRO: USE PASS TO HIT THE MATE YOU'RE RUNNING AT.",
  'CLICK = PASS TO THE MATE': 'USE PASS TO HIT THE MATE'
 };
 const TF = W.text;
 if (typeof TF === 'function') W.text = function (s) { if (!off() && typeof s === 'string' && TX[s]) { const a = Array.prototype.slice.call(arguments); a[0] = TX[s]; return TF.apply(this, a); } return TF.apply(this, arguments); };
 function fixHelp() {
  if (off()) return;
  try { document.querySelectorAll('li').forEach(li => { if (/PASSER PRO: TAP ANYWHERE/.test(li.textContent)) li.innerHTML = li.innerHTML.replace(/PASSER PRO: TAP ANYWHERE \(OR ADD A PASS BUTTON IN CONTROLS\)\./, 'PASSER PRO: USE PASS.'); }); } catch (e) {}
 }
})();
