/* v668fostick.js - BAGGA LAX 1.6.2 / 1.7 (Friday): FACEOFF GUYS USE FACEOFF STICKS ONLY (Charlie, Dec 12 2026).
 * Ask: on a faceoff player (FO) the stick picker ("add items" / the stick slot) lists only faceoff sticks, and a regular
 *  stick already on a faceoff player goes back to the locker (same pattern as v656boxcleat: box players can't wear cleats).
 * Cause: items17 canEquip refuses faceoff sticks on non-FO players ('FACEOFF STICKS ARE FOR FOGOS' - unchanged) but had no
 *  rule the other way, so every picker that lists by V17.canEquip (v637 slot page, locker, AUTO BEST, card teams, career)
 *  offered regular sticks to FOGOs.
 * Fix (kill window.__rl_no668fo, read live): a player whose position is FO may not use a stick without the fo tag:
 *  - V17.canEquip answers 'FACEOFF GUYS USE FACEOFF STICKS' -> not listed, not equipped by SAVE / AUTO BEST / the tray;
 *    V17.equip refuses it (toast) too.
 *  - the gear hook (V35.b35.eqHook) drops one already on a FOGO, so no bake / lobby / game shows it;
 *  - saved picks are cleaned (every gear store: season, quick, world, card teams, team stores): the stick comes off the
 *    FOGO and is free in the locker again (inventory counts never change); also right before each game starts and inside
 *    the game's gear map (both sides, so both phones of an online game agree).
 *  Non-FO players: unchanged. Faceoff sticks on non-FO players: unchanged (already refused by items17).
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FOSTK668) return;
 const LOG = Wn.FOSTK668 = { refuse: 0, drop: 0, clean: 0, game: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no668fo || Wn.__rl_v124gb || !Wn.V17);
 const MSG = 'FACEOFF GUYS USE FACEOFF STICKS';
 const BY = id => { try { return V17.BY[id] || null; } catch (e) { return null; } };
 const isFO = pid => { try { const p = typeof PP === 'function' ? PP(pid) : null; return !!(p && p.pos === 'FO'); } catch (e) { return false; } };
 const regStick = id => { const it = BY(id); return !!(it && it.slot === 'stick' && !it.fo); };
 const no = (pid, id) => !off() && !!id && regStick(id) && isFO(pid);
 LOG.no = no;

 function hookV17() {
  if (typeof V17.canEquip === 'function' && !V17.canEquip.__668) {
   const C0 = V17.canEquip;
   V17.canEquip = function (pid, id) { if (no(pid, id)) { LOG.refuse++; return MSG; } return C0.apply(this, arguments); };
   for (const k of Object.keys(C0)) try { V17.canEquip[k] = C0[k]; } catch (e) {}
   V17.canEquip.__668 = 1;
  }
  if (typeof V17.equip === 'function' && !V17.equip.__668) {
   const E0 = V17.equip;
   V17.equip = function (pid, id) {
    if (no(pid, id)) { LOG.refuse++; try { if (typeof V17.toast === 'function') V17.toast(MSG, '#ff9a8a'); } catch (e) {} return false; }
    return E0.apply(this, arguments);
   };
   for (const k of Object.keys(E0)) try { V17.equip[k] = E0[k]; } catch (e) {}
   V17.equip.__668 = 1;
  }
  if (typeof V17.gameStart === 'function' && !V17.gameStart.__668) {
   const S0 = V17.gameStart;
   const S = function (G) {
    try { cleanStores(); } catch (e) { fail('pre', e); }
    const r = S0.apply(this, arguments);
    try { cleanGame(G); } catch (e) { fail('game', e); }
    return r;
   };
   for (const k of Object.keys(S0)) try { S[k] = S0[k]; } catch (e) {}
   S.__668 = 1; V17.gameStart = S;
  }
 }
 function hookEq() {
  const b = Wn.V35 && V35.b35; if (!b || typeof b.eqHook !== 'function' || b.eqHook.__668) return;
  const H0 = b.eqHook;
  const H = function (pid, e) {
   const o = H0.apply(this, arguments);
   try { if (o && typeof o === 'object' && o.stick && no(pid, o.stick)) { const c = Object.assign({}, o); delete c.stick; LOG.drop++; return c; } } catch (x) {}
   return o;
  };
  for (const k of Object.keys(H0)) try { H[k] = H0[k]; } catch (e) {}
  H.__668 = 1; b.eqHook = H;
 }
 function hookTray() {
  const T = Wn.SLOTS609; if (!T || typeof T.tray !== 'function' || T.tray.__668) return;
  const T0 = T.tray;
  const T1 = function (Tr, L, pid, live, H) {
   try {
    if (H && typeof H === 'object' && !off()) {
     const H2 = Object.assign({}, H);
     if (typeof H.canEquip === 'function') H2.canEquip = function (p, id) { return no(p, id) ? MSG : H.canEquip.apply(this, arguments); };
     if (typeof H.equip === 'function') H2.equip = function (p, id) { if (no(p, id)) { LOG.refuse++; return false; } return H.equip.apply(this, arguments); };
     arguments[4] = H2;
    }
   } catch (e) { fail('tray', e); }
   return T0.apply(this, arguments);
  };
  for (const k of Object.keys(T0)) try { T1[k] = T0[k]; } catch (e) {}
  T1.__668 = 1; T.tray = T1;
 }
 function cleanStores() {
  if (off()) return 0;
  let S = null; try { S = V17.ST(); } catch (e) {}
  if (!S) return 0;
  const L = [S.equip, S.mequip, S.wequip].concat(Object.values(S.tequip || {}));
  try { if (Wn.V28 && V28.c28) L.push(V28.c28()); } catch (e) {}
  let n = 0;
  for (const E of L) {
   if (!E || typeof E !== 'object') continue;
   for (const pid of Object.keys(E)) {
    const e = E[pid];
    if (!e || typeof e !== 'object' || !e.stick || !no(pid, e.stick)) continue;
    const o = Object.assign({}, e); delete o.stick; E[pid] = o; n++;
   }
  }
  if (n) { LOG.clean += n; try { V17.save(); } catch (e) { fail('save', e); } try { if (Wn.V28 && V28.save) V28.save(); } catch (e) {} }
  return n;
 }
 LOG.cleanStores = cleanStores;
 // in the game's gear map (and v659mirror's per-side copies): a FOGO never carries a regular stick
 function cleanGame(G) {
  const g = G && G.g17; if (!g || off()) return;
  const fix = (M, pid) => { const e = M && M[pid]; if (e && e.stick && no(pid, e.stick)) { const o = Object.assign({}, e); delete o.stick; M[pid] = o; LOG.game++; } };
  for (const pid of Object.keys(g.gear || {})) fix(g.gear, pid);
  for (const sd of [0, 1]) { const Ls = g.L && g.L[sd]; if (Ls && Ls.gear) for (const pid of Object.keys(Ls.gear)) fix(Ls.gear, pid); }
  const m = g.__m659; if (m && m.S) for (const sd of [0, 1]) for (const pid of Object.keys(m.S[sd] || {})) fix(m.S[sd], pid);
 }
 LOG.cleanGame = cleanGame;
 function all() {
  try { hookV17(); } catch (e) { fail('v17', e); }
  try { hookEq(); } catch (e) { fail('eq', e); }
  try { hookTray(); } catch (e) { fail('tray0', e); }
  try { cleanStores(); } catch (e) { fail('clean', e); }
 }
 all();
 setInterval(all, 4000);   // late hooks + stores that come back from a cloud load
})();
