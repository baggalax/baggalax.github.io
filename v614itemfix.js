/* v614itemfix.js - BAGGA LAX 1.6 B12 (Friday): ITEMS SHOW ON CAREER + COLLEGE PLAYERS. Kill: window.__rl_no612items (all).
 * A) CAREER TEAMMATES (__rl_no612car). Bug (Charlie, B11): "No items work on career mode players".
 *    Cause: in the CAREER lobby only your own career player (CAR459-ME) writes to the career card loadout (v609items).
 *    Every other career teammate you scroll to writes to the season store (ST.equip), but a career game only wears what
 *    v523career puts in the career team's game loadout: { CAR459-ME: card gear }. Teammates' items were saved, shown in
 *    the lobby, and never worn in the game.
 *    Fix: when a career game starts (offline), the career team's game loadout = your career card gear (V523.gear(), same
 *    as before) + every career teammate's items from the store the career lobby writes (ST.equip, owned items only).
 * B) COLLEGE (__rl_no612col). Bug: items put on college players in the COLLEGE lobby never show in college games.
 *    Cause: the college lobby's gear boxes write the season store (ST.equip, v609gear keeps 'main' for every page but
 *    quick / world), while a college game reads the team's own store (items17 colGear26 -> ST.tequip[college team],
 *    the same store the pregame GEAR button writes). Two stores, nothing in common.
 *    Fix: the college lobby's gear boxes use the college team's store ('match' + MTEAM = your college team), so lobby,
 *    pregame GEAR and the game read and write one store. Items already put on college players in the season store move
 *    over once (slot by slot, only into empty slots, nothing dropped; pro-season roster players are never touched).
 * No item ids, storage keys or net messages change. Online games are never touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ITEMFIX612) return;
 const off = p => !!(Wn.__rl_no612items || Wn.__rl_v124gb || (p && Wn['__rl_no612' + p]));
 const LOG = Wn.ITEMFIX612 = { err: 0, lastErr: null, car: 0, carN: 0, col: 0, colMig: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const ST = () => { try { return Wn.V17 && V17.ST ? V17.ST() : null; } catch (e) { return null; } };
 const BY = id => (Wn.V17 && V17.BY && id) ? V17.BY[id] : null;
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const GEARK = ['helmet', 'visor', 'shell', 'collar', 'chest', 'legs', 'cleats', 'stick', 'tape', 'throat', 'pads', 'gloves'];
 function clean(e, S) {   // only real, owned items in gear slots
  const o = {};
  if (!e || typeof e !== 'object') return o;
  for (const k of GEARK) if (e[k] && BY(e[k]) && ((S.inv[e[k]] || 0) > 0)) o[k] = e[k];
  return o;
 }

 /* ---------- A) career teammates ---------- */
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, userHome, meta) {
   try {
    if (!off('car') && mode === 'career' && !(meta && meta.online) && typeof SZ_REG !== 'undefined' && SZ_REG[user] && SZ_REG[user].car459) {
     const T = SZ_REG[user], S = ST(), ME = (Wn.CAR459 && CAR459.ME) || 'CAR459-ME';
     if (S && S.equip) {
      const gear = {}, cel = {};
      let mine = null; try { mine = Wn.V523 && V523.on && V523.on() && V523.gear ? V523.gear() : null; } catch (e) {}
      if (mine && (T.roster || []).includes(ME)) gear[ME] = mine;
      let n = 0;
      for (const pid of T.roster || []) {
       if (pid === ME) continue;
       const e = S.equip[pid]; if (!e) continue;
       const o = clean(e, S);
       if (Object.keys(o).length) { gear[pid] = o; n++; }
       if (e.celly && BY(e.celly) && (S.inv[e.celly] || 0) > 0) cel[pid] = e.celly;
      }
      if (n) {   // only when a teammate wears something: otherwise v523career's own loadout stands exactly as before
       const g0 = T.g17 && typeof T.g17 === 'object' ? T.g17 : null;
       T.g17 = { gear: Object.assign({}, g0 && g0.gear || {}, gear), crew: g0 && g0.crew || {}, cel: Object.assign({}, g0 && g0.cel || {}, cel), f: g0 && +g0.f || .6 };
       LOG.car++; LOG.carN = n;
      }
     }
    }
   } catch (e) { fail('car', e); }
   return NG0.apply(this, arguments);
  };
 } catch (e) { fail('wrapNG', e); }

 /* ---------- B) college lobby -> the college team's own store ---------- */
 function colTeam() {
  try {
   if (!Wn.M37 || M37.page !== 'college' || scr() !== 'menu' || !Wn.COL25 || !COL25.cur) return null;
   if (Wn.LOBBY609 && LOBBY609.S && LOBBY609.S.list) return null;
   const C = COL25.cur(), t = C && C.team;
   if (!t || typeof lobbyTeam !== 'function' || lobbyTeam() !== t) return null;
   return t;
  } catch (e) { return null; }
 }
 const migDone = {};
 function migrate(t) {
  if (migDone[t] || off('colmig')) return; migDone[t] = 1;
  const S = ST(); if (!S || !S.equip) return;
  if (!S.tequip || typeof S.tequip !== 'object') return;
  let ids = []; try { ids = lobbyState().ids || []; } catch (e) { return; }
  let sea = null; try { sea = season; } catch (e) {}
  const seaIds = new Set(sea && sea.team && sea.rosters && sea.rosters[sea.team] || []);
  const Tq = S.tequip[t] && typeof S.tequip[t] === 'object' ? S.tequip[t] : (S.tequip[t] = {});
  let n = 0;
  for (const pid of ids) {
   if (seaIds.has(pid)) continue;
   const e = S.equip[pid]; if (!e || typeof e !== 'object') continue;
   for (const k of Object.keys(e)) {
    if (!e[k] || !BY(e[k])) continue;
    const d = Tq[pid] && typeof Tq[pid] === 'object' ? Tq[pid] : (Tq[pid] = {});
    if (d[k]) continue;
    d[k] = e[k]; delete e[k]; n++;
   }
   if (!Object.keys(e).length) delete S.equip[pid];
  }
  LOG.colMig += n;
  if (n) { try { V17.save(); } catch (e) {} }
 }
 let held = null;
 try {
  const DH0 = Wn.V17 && V17.drawHome;
  if (typeof DH0 === 'function') V17.drawHome = function (L, modal, o) {
   try {
    if (!off('col') && o && o.gearOnly && o.kind === 'main') {
     const t = colTeam();
     if (t && V17.setMTeam) {
      const S = ST();
      if (S && S.tequip && (!S.tequip[t] || typeof S.tequip[t] !== 'object')) S.tequip[t] = {};
      migrate(t);
      V17.setMTeam(t); held = t;   // stays set while the college lobby is up, so taps on the gear picker write here too
      LOG.col++;
      return DH0.call(this, L, modal, Object.assign({}, o, { kind: 'match' }));
     }
    }
    if (held && !colTeam()) { try { if (V17.mteam && V17.mteam() === held) V17.setMTeam(null); } catch (e) {} held = null; }
   } catch (e) { fail('dh', e); }
   return DH0.apply(this, arguments);
  };
 } catch (e) { fail('wrapDH', e); }

 /* ---------- C) ULTIMATE lobby (__rl_no612ult) ----------
  * Bug: with ULTIMATE picked, the locker scene showed the QUICK team, so its gear went on the quick team (ST.tequip[quick]);
  *   an ultimate game plays your tournament team and wears ST.tequip[tournament team] (items17 gameStart, 'match').
  * Fix: like the career lobby (v609flow), while ULTIMATE is picked and a tournament is running, the locker scene shows your
  *   tournament team, so its gear boxes, hero, pregame GEAR and the game use the one store. Quick lobby unchanged. */
 function ultTeam() {
  try {
   if (off('ult') || scr() !== 'menu' || !Wn.M37 || (M37.page !== 'quick' && M37.page !== 'ul615') || !Wn.LOBBY609 || !LOBBY609.S || LOBBY609.S.mode !== 'ult' || LOBBY609.S.list) return null;
   const U = Wn.COL25 && COL25.ucur && COL25.ucur();
   const t = U && U.team && U.phase !== 'done' ? U.team : null;
   if (!t || typeof teamRosterIds !== 'function') return null;
   const ids = teamRosterIds(t, 'real');
   return Array.isArray(ids) && ids.some(id => PP(id)) ? t : null;
  } catch (e) { return null; }
 }
 for (const nm of ['qTeam16', 'lobbyTeam']) {
  try {
   const f0 = Wn[nm];
   if (typeof f0 === 'function') Wn[nm] = function () { const t = ultTeam(); return t || f0.apply(this, arguments); };
  } catch (e) { fail('wrap ' + nm, e); }
 }
 // an ultimate game is run as a season of your tournament lineup (college25 ult2502 -> myLoadout = the season store
 // ST.equip), so the ultimate lobby's gear boxes write ST.equip ('main'), not the quick team's store
 try {
  const DH1 = Wn.V17 && V17.drawHome;
  if (typeof DH1 === 'function') V17.drawHome = function (L, modal, o) {
   if (o && o.gearOnly && o.kind === 'main' && ultTeam()) {
    const k0 = Wn.__rl_no609gear; Wn.__rl_no609gear = true; LOG.ult = (LOG.ult || 0) + 1;   // v609gear would turn 'main' into the quick team's 'match'
    try { return DH1.apply(this, arguments); } finally { Wn.__rl_no609gear = k0; }
   }
   return DH1.apply(this, arguments);
  };
 } catch (e) { fail('wrapDH2', e); }
 LOG.ultTeam = ultTeam;
})();
