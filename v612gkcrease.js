/* v612gkcrease.js - BAGGA LAX 1.6 B12 (Friday): BOX GOALIES STAY IN THE CREASE (box games only; field untouched).
 * BUG (Charlie): "Box goalies shouldn't come out and hit players on crease."
 * Cause: two auto-hits let a box goalie level a skater:
 *   1. goalieLevel (game.js, replaced by v38g goalieLevel38): when an attacker catches within CREASE+13 of the goal, the
 *      goalie lunges out (glvAnim), knocks him down and pops the ball. Built for field; it also ran in box.
 *   2. v602boxgk rule 4: a goalie standing outside his crease auto body-checks any carrier who runs within 6 px.
 * Fix (box only, user + CPU, offline + online the same):
 *   1. goalieLevel returns false in box -> the catch goes on to the normal catch / defender odds, no lunge, no pop.
 *   2. knockDown with a goalie as the hitter and a skater as the victim is ignored in box (covers rule 4 and any other
 *      auto goalie hit). Saves, poke checks / dislodges, clears, hits ON the goalie and goalie interference are unchanged.
 * Kill switch: window.__rl_no612gk = true. No ids, keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GKCREASE612) return;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const keeper = p => { try { return !!p && isKeeper(p); } catch (e) { return !!(p && (p.gk || p.team === 'G' || p.team === 'G2')); } };
 const on = () => { const G = G0(); return !Wn.__rl_no612gk && !!(G && G.box601); };
 const LOG = Wn.GKCREASE612 = { lvlBlocked: 0, hitBlocked: 0, err: 0 };
 try {
  const L0 = Wn.goalieLevel;
  if (typeof L0 === 'function') Wn.goalieLevel = function () {
   if (on()) { LOG.lvlBlocked++; return false; }
   return L0.apply(this, arguments);
  };
  const K0 = Wn.knockDown;
  if (typeof K0 === 'function') Wn.knockDown = function (c, by) {
   if (on() && by && keeper(by) && c && !keeper(c)) { LOG.hitBlocked++; return; }
   return K0.apply(this, arguments);
  };
 } catch (e) { LOG.err++; try { console.warn('v612gk', e); } catch (x) {} }
})();
