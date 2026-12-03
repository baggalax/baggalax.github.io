/* v623swfix.js - BAGGA LAX 1.6 B23 (Friday): YOUR UGLY SWEATER ON OTHER PLAYERS' PUBLIC PROFILES
 * Bug (Charlie, iPhone): another player's PUBLIC PROFILE (from the rankings) showed "UGLY SWEATER" and drew the sweater on
 *  his hero, because Charlie wears it.
 * Cause: B22 v622swon treats "side 0 of gear17 while in the Locker League" as my team (mine(): any gear17 hero, plate,
 *  label) and adds GEAR17.tid to my LL team ids. A public profile (and the opponent side of FINDING MATCH / versus)
 *  is drawn on gear17 too, with GEAR17.tid = 'RK15VIEW' / the opponent's team, so they got my sweater.
 * Fix (kill window.__rl_no623swfix, read live): while the hero / plate / kit being drawn belongs to someone else
 *  (RK15LL.heroSide === 'opp', or a profile view that is not mine, or the team id 'RK15VIEW' / the room opponent's team),
 *  v622swon's hooks are bypassed (its own kill switch is held on for that one call). A remote player's sweater still comes
 *  from his own room data (szn.rk15fit, v617ll - unchanged). My own lobby / my own profile / my match: unchanged.
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.SWFIX623 || !Wn.SWON622) return;
 const L = Wn.SWFIX623 = { n: 0 };
 const off = () => !!Wn.__rl_no623swfix;
 function remote(tid) {
  try {
   if (tid === 'RK15VIEW') return true;
   const LL = Wn.RK15LL; if (!LL) return false;
   const G = typeof GEAR17 !== 'undefined' ? GEAR17 : null;
   if (G && G.ll15 && typeof screen !== 'undefined' && screen === 'gear17' && (LL.heroSide === 'opp' || (LL.view && !LL.view.me))) return true;
  } catch (e) {}
  return false;
 }
 const guard = (o, k, tidArg) => {
  if (!o || typeof o[k] !== 'function') return;
  const f0 = o[k];
  o[k] = function () {
   if (off() || !remote(arguments[tidArg])) return f0.apply(this, arguments);
   const p = Wn.__rl_no622swon; Wn.__rl_no622swon = true; L.n++;
   try { return f0.apply(this, arguments); } finally { Wn.__rl_no622swon = p; }
  };
 };
 guard(Wn.V446, 'wears', 0);
 guard(Wn.V445, 'pick', -1);
 if (Wn.UNI21) { guard(UNI21, 'heroKit', 1); guard(UNI21, 'label', 1); guard(UNI21, 'drawToggle', 1); }
})();
