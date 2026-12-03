/* v633frg.js - BAGGA LAX 1.6 B31 (Friday): FRANCHISE PLAYERS WEAR THEIR ITEMS (lobby hero, bench, cards, franchise games).
 * Bug (Charlie, Florida franchise lobby, field): AUTO BEST said "25 ITEMS ON" and the gear slots showed them (collar, pads,
 *  cleats, stick, tape), but the big player BIXBY and the bench drew with no items, and franchise games had none either.
 * Cause: two gear stores. v604lobby draws the gear slots with V17.drawHome(..., { gearOnly: true, kind: 'main' }); v609gear
 *  re-routes that to the team's own store only on the QUICK page. On the FRANCHISE page (M37.page 'fr525') it stayed 'main',
 *  so AUTO BEST / ALL OFF / the slot tray read and wrote the season store ST.equip. The hero, bench, cards (items17 heroGear ->
 *  qTeam16 = 'FM6U') and franchise games (v525 loadout) read the franchise box ST.tequip.FM6U, which stayed empty.
 * Fix: on the franchise page the gear slots use the franchise box (kind 'match', match team 'FM6U'), the same store the hero,
 *  bench, cards and franchise games read - exactly as v609gear does for quick play. AUTO BEST / ALL OFF / TAKE OFF then save to
 *  the franchise players. Items that went to the season store under franchise-only player ids (FM6-...) are MOVED once per
 *  session into the franchise box (only into empty slots; item counts unchanged, nothing dropped), so Charlie's 25 show up.
 * Field + box franchise (same slot). No item ids, rl_* keys, franchise saves or net messages changed.
 * Kill switch: window.__rl_no633frg (read every call) -> exactly B30. Read-back: window.FRG633.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FRG633 || !Wn.V17 || typeof V17.drawHome !== 'function') return;
 const SLOT = 'FM6U';
 const L = Wn.FRG633 = { routed: 0, moved: 0, kept: 0, migN: 0, err: 0, lastErr: null };
 const off = () => !!(Wn.__rl_no633frg || Wn.__rl_v124gb || Wn.__rl_no2314 || Wn.__rl_no525fl);
 const fail = (w, e) => { L.err++; L.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 function onFran() {
  try {
   if (!(Wn.M37 && M37.page === 'fr525' && scr() === 'menu')) return false;
   if (!(Wn.V525 && typeof V525.here === 'function' && V525.here())) return false;
   return typeof lobbyTeam === 'function' && lobbyTeam() === SLOT;
  } catch (e) { return false; }
 }
 function box() {
  const ST = V17.ST();
  if (!ST || !ST.tequip || typeof ST.tequip !== 'object') return null;
  if (!ST.tequip[SLOT] || typeof ST.tequip[SLOT] !== 'object') ST.tequip[SLOT] = {};
  return ST.tequip[SLOT];
 }
 // once per franchise roster per session: franchise-only ids (FM6-...) with gear in the season / match fallback store -> franchise box
 const seen = {};
 function migrate() {
  if (Wn.__rl_no633frgmig) return;
  let ids = [];
  try { ids = (typeof lobbyIds === 'function' && lobbyIds()) || []; } catch (e) { return; }
  ids = ids.filter(id => typeof id === 'string' && /^FM6-/.test(id));
  if (!ids.length) return;
  const key = ids.slice().sort().join(',');
  if (seen[key]) return;
  seen[key] = 1;
  const ST = V17.ST(), B = box();
  if (!ST || !B) return;
  let ch = false;
  for (const src of [ST.equip, ST.mequip]) {
   if (!src || typeof src !== 'object' || src === B) continue;
   for (const pid of ids) {
    const e = src[pid];
    if (!e || typeof e !== 'object') continue;
    const t = B[pid] && typeof B[pid] === 'object' ? Object.assign({}, B[pid]) : {};
    const left = {};
    for (const k of Object.keys(e)) {
     if (!e[k]) continue;
     if (!t[k]) { t[k] = e[k]; L.moved++; } else { left[k] = e[k]; L.kept++; }
    }
    B[pid] = t;
    if (Object.keys(left).length) src[pid] = left; else delete src[pid];
    ch = true;
   }
  }
  L.migN++;
  if (ch) try { V17.save(); } catch (e) {}
 }
 const DH0 = V17.drawHome;
 V17.drawHome = function (Lw, modal, o) {
  try {
   if (!off() && o && o.gearOnly && o.kind === 'main' && onFran() && box()) {
    if (V17.mteam() !== SLOT) V17.setMTeam(SLOT);
    try { migrate(); } catch (e) { fail('mig', e); }
    L.routed++;
    return DH0.call(this, Lw, modal, Object.assign({}, o, { kind: 'match' }));
   }
  } catch (e) { fail('dh', e); }
  return DH0.apply(this, arguments);
 };
})();
