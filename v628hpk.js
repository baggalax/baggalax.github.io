/* v628hpk.js - BAGGA LAX 1.6 B28 (Friday): BOX HOLD-TO-PICK = MOVING PICK ON THE WAY
 * Ask (Charlie, B28 item 6): HOLD on a teammate (game.js callPick) -> while he RUNS to the pick spot he is a moving pick:
 *  run into the defender (the pick's guard) = exactly the swipe moving pick (v602boxatk): his STR vs the defender's STR
 *  levels him (knockDown) or rubs him off (0.6 s stun, PICKED!). Once planted it is the normal stationary pick (unchanged).
 *  Box only (field untouched), offline only like v602's moving pick. No new foul (the box swipe pick has none).
 * B31: stands down while v633mpk.js runs (its one 70-80 % rule for every pick); back if __rl_no633mpk.
 * Kill: window.__rl_no628hpk (also off with v602's __rl_no602pk / __rl_no602atk). No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.HPK628) return;
 const off = () => !!(W0.__rl_no628hpk || W0.__rl_no602pk || W0.__rl_no602atk || W0.__rl_v124gb || (W0.MPK633 && W0.MPK633.live()));   // B31: v633mpk owns the hold pick (field + box, online)
 const L = W0.HPK628 = { lev: 0, rub: 0, err: [] };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const STR = p => { const r = (p && p.pl && p.pl.r) || {}; return +(r.str || r.pow || 70); };   // = v602boxatk STR
 const on = G => !off() && !!(G && G.box601) && !G.online && !(G.meta && G.meta.online) && !G.tutorial;
 function tick() {
  const G = G0(); if (!on(G) || screen !== 'live' || !G.ball || G.ball.state !== 'held' || !G.carrier) return;
  for (const m of G.players) {
   const cp = m.callPick; if (!cp || cp.phase !== 'run' || cp.mp628 || m === G.carrier) continue;
   const d = cp.d; if (!d || d.team !== 'D' || !G.players.includes(d) || d.down > 0) continue;
   if (Math.hypot(d.x - m.x, d.y - m.y) >= 7) continue;   // v602 contact distance
   cp.mp628 = 1;
   const p = cl(.5 + (STR(m) - STR(d)) / 60, .2, .85);
   if (Math.random() < p) { try { knockDown(d, m, 0, cl((STR(m) - 50) / 50, .2, 1)); } catch (e) { d.stun = 1; } L.lev++; }
   else { d.stun = Math.max(d.stun || 0, .6); L.rub++; try { addFx('txt', d.x, d.y - 26, { s: 'PICKED!', col: '#ffe14d', life: .7 }); } catch (e) {} }
  }
 }
 const S0 = W0.step;
 if (typeof S0 === 'function') W0.step = function () { const r = S0.apply(this, arguments); try { tick(); } catch (e) { if (L.err.length < 8) L.err.push(String(e && e.message || e)); } return r; };
})();
