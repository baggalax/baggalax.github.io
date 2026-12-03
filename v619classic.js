/* v619classic.js - BAGGA LAX 1.6 B17 (Friday): CLASSIC GESTURES (SETTINGS > CONTROLS)
 * Ask (Charlie): optional old gestures, each its own toggle, default OFF for everyone (new and existing players):
 *  TAP ANYWHERE TO CHECK, HOLD ANYWHERE TO HIT, TAP ANYWHERE TO PASS (PASSER PRO). On = that old gesture works again, next to
 *  its button (if the button is still shown). All OFF = buttons only, exactly as B16.
 * How: B15/B16 blocked them on purpose: v617hud gate (right-side 'dhold' tap = dCheck / hold = dHit, kill flag __rl_no617hold)
 *  and v616fix (PASSER PRO: a field tap does not throwPass, kill flag __rl_no616pp). Here, only while game.js inDown / inUp
 *  runs for that finger, the matching block is lifted, and the hold-vs-tap result is filtered by the two D toggles.
 *  The rules of check / hit / pass themselves are the game's own (same fouls, odds, net messages). Offence BULL hold stays off.
 * Save: new key rl_classic619 = { chk, hit, pass } (per device). Kill: window.__rl_no619cg
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CG619) return;
 const KEY = 'rl_classic619';
 const off = () => !!(Wn.__rl_no619cg || Wn.__rl_v124gb);
 let S = { chk: false, hit: false, pass: false };
 try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) S = { chk: !!o.chk, hit: !!o.hit, pass: !!o.pass }; } catch (e) {}
 const save = () => { try { if (!S.chk && !S.hit && !S.pass) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
 const ST = { chk: 0, hit: 0, pass: 0, blocked: 0 };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const passer = () => { try { return !!(Wn.V472PASS && V472PASS.mode() === 'passer'); } catch (e) { return false; } };
 const dOn = () => !off() && (S.chk || S.hit);
 let inG = 0;   // inside a lifted game.js inDown / inUp
 function lift(fn, ctx, args, flags) {
  const prev = flags.map(f => Wn[f]);
  flags.forEach(f => { Wn[f] = true; }); inG++;
  try { return fn.apply(ctx, args); } finally { inG--; flags.forEach((f, i) => { Wn[f] = prev[i]; }); }
 }
 const ID0 = Wn.inDown, IU0 = Wn.inUp;
 if (typeof ID0 === 'function') Wn.inDown = function () {
  const G = G0();
  if (dOn() && G && !G.tutorial && SCR() === 'defense') return lift(ID0, this, arguments, ['__rl_no617hold']);   // keep the hold ring (G.dHold)
  return ID0.apply(this, arguments);
 };
 if (typeof IU0 === 'function') Wn.inUp = function () {
  const G = G0(), fl = [];
  if (G && !G.tutorial && !off()) {
   if (dOn() && SCR() === 'defense') fl.push('__rl_no617hold');
   if (S.pass && passer() && SCR() === 'live') fl.push('__rl_no616pp');
  }
  return fl.length ? lift(IU0, this, arguments, fl) : IU0.apply(this, arguments);
 };
 // inside a lifted inUp: only the toggled gesture runs (tap = dCheck, hold = dHit)
 for (const [n, k] of [['dCheck', 'chk'], ['dHit', 'hit']]) {
  const F = Wn[n];
  if (typeof F === 'function') Wn[n] = function () {
   if (inG > 0 && !S[k]) { ST.blocked++; return null; }
   if (inG > 0) ST[k]++;
   return F.apply(this, arguments);
  };
 }
 const TP0 = Wn.throwPass;
 if (typeof TP0 === 'function') { const T1 = function () { if (inG > 0 && S.pass) ST.pass++; return TP0.apply(this, arguments); }; T1.__616 = TP0.__616; Wn.throwPass = T1; }
 // SETTINGS > CONTROLS (phone page): one row of 3 toggles between the PASS MODE line and DONE
 const PM = Wn.V472PASS;
 if (PM && typeof PM.drawCtl === 'function') {
  const DC0 = PM.drawCtl;
  PM.drawCtl = function (o) {
   const r = DC0.apply(this, arguments);
   try {
    if (!off() && o && o.phone) {
     const x0 = 8, gw = W - 16, w = Math.floor((gw - 6) / 3), y = 103, h = 13;
     [['chk', 'TAP ANYWHERE = CHECK'], ['hit', 'HOLD ANYWHERE = HIT'], ['pass', 'TAP = PASS (PASSER PRO)']].forEach(([k, lab], i) => {
      button(lab + ': ' + (S[k] ? 'ON' : 'OFF'), x0 + i * (w + 3), y, w, h, () => { S[k] = !S[k]; save(); try { SFX.tap && SFX.tap(); } catch (e) {} }, { bg: S[k] ? '#7dff7a' : '#3a4a55', fg: S[k] ? '#0b1a20' : '#fff', fit: true });
     });
    }
   } catch (e) {}
   return r;
  };
 }
 Wn.CG619 = { S: S, ST: ST, KEY: KEY, set: (k, v) => { S[k] = !!v; save(); } };
})();
