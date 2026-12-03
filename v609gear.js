/* v609gear.js - BAGGA LAX 1.6 B9 (Friday): EQUIPPED GEAR SHOWS AGAIN (quick + world lobbies, in game). Kill: __rl_no609gear.
 * Bug (Charlie, B8): no equipped item shows on players (sticks, tape, cleats...), equipping "does nothing".
 * Cause (REGRESSION since B7, v604lobby.js): the new lobby draws its gear slots with V17.drawHome(..., { gearOnly: true,
 *   kind: 'main' }) in EVERY lobby. 'main' = the season gear store (ST.equip). But the quick lobby's hero and quick games
 *   read the quick team's own store (ST.tequip[team], 2314 per-team gear, picked by the old home's own rule), and the world
 *   lobby reads ST.wequip. So the slots showed the item (eqOf = ST.equip) while the hero and the game read a different,
 *   empty store: nothing showed on the player.
 * Fix: the lobby's gear slots use the same store rule the old home used (items17 drawHome, non-gearOnly branch):
 *   world lobby / world quick = 'world'; quick lobby = 'match' for the quick team (or 'main' when it is the season team);
 *   season / college / box lobbies keep 'main'. Equip, slots, hero, previews and games then read and write one store.
 *   No storage key or item id changes. Items equipped in the quick lobby during B7 / B8 went to the season store and
 *   need to be equipped again on the quick team.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GEAR609 || !Wn.V17 || typeof V17.drawHome !== 'function') return;
 const LOG = Wn.GEAR609 = { err: 0, lastErr: null, kinds: {} };
 const off = () => !!(Wn.__rl_no609gear || Wn.__rl_v124gb || Wn.__rl_no2314);
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 function kindFor() {
  const p = Wn.M37 ? M37.page : '';
  if (p === 'world' || (typeof homeWorld === 'function' && homeWorld())) return 'world';
  if (p === 'quick' && typeof homeQuick16 === 'function' && homeQuick16() && !(typeof qsz286 === 'function' && qsz286())) {
   if (Wn.V29R && V29R.wq && V29R.wq()) return 'world';
   const q = typeof qTeam16 === 'function' ? qTeam16() : null;
   let S = null; try { S = season; } catch (e) {}
   if (S && S.team && q === S.team) return 'main';
   const ST = V17.ST(); if (q && ST.tequip && (!ST.tequip[q] || typeof ST.tequip[q] !== 'object')) ST.tequip[q] = {};
   return q ? 'match' : 'main';
  }
  return 'main';
 }
 const DH0 = V17.drawHome;
 V17.drawHome = function (L, modal, o) {
  try {
   if (!off() && o && o.gearOnly && o.kind === 'main' && scr() === 'menu' && Wn.LOB604) {
    const k = kindFor();
    if (k !== 'main') {
     LOG.kinds[k] = (LOG.kinds[k] || 0) + 1;
     // 'match' reads the quick team as MTEAM: v604lobby's hidden pass of the old home sets it (same rule) every 5th frame
     return DH0.call(this, L, modal, Object.assign({}, o, { kind: k }));
    }
   }
  } catch (e) { LOG.err++; LOG.lastErr = String(e && e.message || e); }
  return DH0.apply(this, arguments);
 };

 /* ---------- B7 / B8 saves: gear equipped in the quick lobby went to the season store; move it to the quick team ----------
  * Once per quick team per session, when its lobby shows: every quick-roster player who is NOT on the season team and has
  * gear in the season store (ST.equip) gets it moved (not copied: item counts stay right) into the quick team store,
  * slot by slot, only where that slot is still empty there. Nothing is dropped: a slot that is already filled on the quick
  * team keeps the season-store item where it was. Kill: __rl_no609gearmig. Read-back: GEAR609.mig. */
 const MIG = LOG.mig = { teams: {}, moved: 0, kept: 0 };
 function migrate() {
  if (off() || Wn.__rl_no609gearmig) return;
  if (!(Wn.M37 && M37.page === 'quick') || kindFor() !== 'match') return;
  const q = qTeam16(); if (!q || MIG.teams[q]) return;
  const ST = V17.ST(); if (!ST || !ST.equip || !ST.tequip) return;
  let ids = []; try { ids = lobbyState().ids || []; } catch (e) { return; }
  if (!ids.length) return;
  MIG.teams[q] = 1;
  let S = null; try { S = season; } catch (e) {}
  const seasonIds = new Set(S && S.team && S.rosters && S.rosters[S.team] || []);
  const T = ST.tequip[q] && typeof ST.tequip[q] === 'object' ? ST.tequip[q] : (ST.tequip[q] = {});
  let n = 0;
  for (const pid of ids) {
   if (seasonIds.has(pid)) continue;
   const e = ST.equip[pid]; if (!e || typeof e !== 'object') continue;
   for (const k of Object.keys(e)) {
    if (!e[k] || !V17.BY[e[k]]) continue;
    const t = T[pid] && typeof T[pid] === 'object' ? T[pid] : (T[pid] = {});
    if (t[k]) { MIG.kept++; continue; }
    t[k] = e[k]; delete e[k]; n++;
   }
   if (!Object.keys(e).length) delete ST.equip[pid];
  }
  MIG.moved += n;
  if (n) { try { V17.save(); } catch (e) {} try { V17.toast(n + ' ITEM' + (n > 1 ? 'S' : '') + ' MOVED BACK ONTO YOUR QUICK TEAM', '#7dff7a'); } catch (e) {} }
 }
 const DH1 = V17.drawHome;
 V17.drawHome = function () { try { if (Wn.LOB604 && (function () { try { return screen === 'menu'; } catch (e) { return false; } })()) migrate(); } catch (e) { LOG.err++; LOG.lastErr = 'mig: ' + (e && e.message); } return DH1.apply(this, arguments); };
})();
