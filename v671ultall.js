/* v671ultall.js - BAGGA LAX 1.6.2 / 1.7 (Friday): EVERY CARD TYPE CAN GO ULTIMATE, COACH CARDS INCLUDED (Charlie, Dec 12 2026).
 * Ask: winning the ULTIMATE tournament makes ULTIMATE versions of every card type that played: field, box (incl. transfer
 *  portal cards), collab, N/A, custom, career - and the COACH card you used. Not crew, not mascots.
 *  - Player cards: already granted by v331 ultPrize for every card that played (card teams included: v27 ultWin newOnly path);
 *    box cards get the box face (rounded rink corners) with the Ultimate treatment (v604card.js, BOX ULTIMATE).
 *  - Coach cards: the coach card you picked for the tournament (college25 U.coach) becomes an ULTIMATE COACH: its boost goes
 *    up by +1 (e.g. +2 FACEOFF -> +3; nothing if that coach has no stat boost) and its card gets the Ultimate look. Coach
 *    boosts are crew-side (not items), so they never stack with the item tiers. Saved on the coach card record (coach232
 *    entry field u670 - same key, one extra field). The reward pop-up gets one ULTIMATE COACH tile.
 *  - Crew and mascots are never Ultimate (they are not player cards; nothing here touches them).
 * Ratings follow the /120 rules (v670ult). Kill: window.__rl_no671 (read live; the +1 is taken back, the faces go back).
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ULTALL671) return;
 const LOG = Wn.ULTALL671 = { coach: 0, bump: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no671 || Wn.__rl_v124gb);
 const CK = 'coach232';
 const coaches = () => { try { return Wn.V232 && V232.coaches ? V232.coaches() : {}; } catch (e) { return {}; } };
 const isUltCoach = tid => !off() && !!(tid && coaches()[tid] && coaches()[tid].u670);
 const ultCoachName = n => { if (off() || !n) return false; const c = coaches(), u = String(n).toUpperCase(); for (const k in c) if (c[k] && c[k].u670 && String(c[k].n || '').toUpperCase() === u) return true; return false; };
 LOG.isUltCoach = isUltCoach; LOG.ultCoachName = ultCoachName;
 function makeUltCoach(tid) {
  const c = coaches(); if (!tid || !c[tid] || c[tid].u670) return false;
  c[tid] = Object.assign({}, c[tid], { u670: Date.now() });
  try { LS.set(CK, c); } catch (e) { fail('save', e); return false; }
  LOG.coach++;
  return true;
 }
 LOG.makeUltCoach = makeUltCoach;
 // the season coach: +1 on his stat boost while his card is Ultimate (base kept, so the kill switch / a reset gives it back)
 function coachBump() {
  let S = null; try { S = typeof season !== 'undefined' ? season : null; } catch (e) {}
  const co = S && S.coach; if (!co || typeof co !== 'object') return;
  const want = !!co.k && (+co.v || 0) > 0 && ultCoachName(co.n);
  if (want) {
   if (co.u670b == null || (co.v !== co.u670b + 1 && co.v !== co.u670b)) { co.u670b = +co.v || 0; co.u670l = co.line || ''; }
   if (co.v !== co.u670b + 1) { co.v = co.u670b + 1; if (co.u670l) co.line = String(co.u670l).replace(/\+\d+/, '+' + co.v); LOG.bump++; try { LS.set('season', S); } catch (e) {} }
  } else if (co.u670b != null) {
   co.v = co.u670b; if (co.u670l) co.line = co.u670l; delete co.u670b; delete co.u670l; try { LS.set('season', S); } catch (e) {}
  }
 }
 LOG.coachBump = coachBump;
 function hookBoost() {
  const B0 = Wn.boostFor14; if (typeof B0 !== 'function' || B0.__671) return;
  const B = function () { try { coachBump(); } catch (e) { fail('bump', e); } return B0.apply(this, arguments); };
  B.__671 = 1; Wn.boostFor14 = B;
 }
 // the Ultimate win: the coach card that coached it goes Ultimate (+ a tile in the reward pop-up)
 function hookWin() {
  const V = Wn.V27; if (!V || typeof V.ultWin !== 'function' || V.ultWin.__671) return;
  const W0 = V.ultWin;
  V.ultWin = function (U) {
   const R = W0.apply(this, arguments);
   try {
    if (!off() && R && U && U.coach && makeUltCoach(U.coach)) {
     R.ultCoach = U.coach;
     const nm = String(coaches()[U.coach].n || 'HEAD COACH').toUpperCase();
     const Q = LS.get('v27claims', []) || [], cl = Array.isArray(Q) ? Q.find(x => x && x.id === R.key) : null;
     if (cl && Array.isArray(cl.groups)) {
      cl.groups.splice(Math.min(2, cl.groups.length), 0, { label: 'ULTIMATE COACH CARD', tiles: [{ img: '', n: nm, sub: 'ULTIMATE COACH: +1 COACH BOOST', col: '#ffcc33' }] });
      LS.set('v27claims', Q);
     }
    }
   } catch (e) { fail('win', e); }
   return R;
  };
  for (const k of Object.keys(W0)) try { V.ultWin[k] = W0[k]; } catch (e) {}
  V.ultWin.__671 = 1;
 }
 function all() { try { hookBoost(); hookWin(); coachBump(); } catch (e) { fail('all', e); } }
 all();
 setInterval(all, 3000);
})();
