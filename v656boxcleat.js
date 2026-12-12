/* v656boxcleat.js - BAGGA LAX 1.7 / 1.6.2 (Friday): NO FIELD CLEATS ON BOX PLAYERS (skaters + goalies).
 * Bug (Charlie, SANTA FE ELVES, PEPPER MINT): the CLEATS page of a box player offered and put on field cleats (PINK / ORANGE /
 *   GREMLIN / BABY BLUE / GREEN CLEATS, GOLDEN SPIKES). Box players wear box shoes only (the w601 footwear: BOX KICKS,
 *   CARPET SNEAKS, HARDWOOD HI-TOPS, BOUNCE BOOTS, ELF SHOES, YETI STOMP BOOTS ...).
 * Cause: the box gear rules (v602boxgear BOXGEAR602.banned, asked by items17 canEquip for box ids) ban visors, leather
 *   helmets and goalie shorts, but had no footwear rule, so every page that lists by V17.canEquip (v637 slot page, locker,
 *   auto best) offered field cleats to box players.
 * Fix (kill window.__rl_no656cleat, read live): a box player (BX***-n id, or a player flagged box601) may not wear a
 *   'cleats' item without the w601 box-shoe flag:
 *   - BOXGEAR602.banned + V17.canEquip refuse it ('BOX PLAYERS WEAR SHOES, NOT CLEATS') -> not offered on the CLEATS page,
 *     not equipped by SAVE, the tray or AUTO BEST; V17.equip refuses it too.
 *   - the gear hook (V35.b35.eqHook) drops one already on a box player, so no bake / game / lobby shows it;
 *   - saved picks are cleaned: a field cleat on a box player in any gear store is taken off (the item is free again).
 *   Field players: unchanged. Box shoes: unchanged. No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CLEAT656) return;
 const LOG = Wn.CLEAT656 = { refuse: 0, drop: 0, clean: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no656cleat || Wn.__rl_v124gb || !Wn.V17);
 const MSG = 'BOX PLAYERS WEAR SHOES, NOT CLEATS';
 const BY = id => { try { return V17.BY[id] || null; } catch (e) { return null; } };
 function isBox(pid) {
  const s = String(pid || '');
  if (/^BX[A-Z]{3}-\d+$/.test(s)) return true;
  try { const p = typeof PP === 'function' ? PP(pid) : null; return !!(p && p.box601); } catch (e) { return false; }
 }
 const fieldCleat = id => { const it = BY(id); return !!(it && it.slot === 'cleats' && !it.w601); };
 const no = (pid, id) => !off() && !!id && fieldCleat(id) && isBox(pid);

 function hookBanned() {
  const B = Wn.BOXGEAR602; if (!B || typeof B.banned !== 'function' || B.banned.__656) return;
  const B0 = B.banned;
  B.banned = function (pid, slot, id) { if ((slot === 'cleats') && no(pid, id)) { LOG.refuse++; return true; } return B0.apply(this, arguments); };
  B.banned.__656 = 1;
 }
 function hookV17() {
  if (typeof V17.canEquip === 'function' && !V17.canEquip.__656) {
   const C0 = V17.canEquip;
   V17.canEquip = function (pid, id) { if (no(pid, id)) { LOG.refuse++; return MSG; } return C0.apply(this, arguments); };
   for (const k of Object.keys(C0)) try { V17.canEquip[k] = C0[k]; } catch (e) {}
   V17.canEquip.__656 = 1;
  }
  if (typeof V17.equip === 'function' && !V17.equip.__656) {
   const E0 = V17.equip;
   V17.equip = function (pid, id) {
    if (no(pid, id)) { LOG.refuse++; try { if (typeof V17.toast === 'function') V17.toast(MSG, '#ff9a8a'); } catch (e) {} return false; }
    return E0.apply(this, arguments);
   };
   for (const k of Object.keys(E0)) try { V17.equip[k] = E0[k]; } catch (e) {}
   V17.equip.__656 = 1;
  }
 }
 function hookEq() {
  const b = Wn.V35 && V35.b35; if (!b || typeof b.eqHook !== 'function' || b.eqHook.__656) return;
  const H0 = b.eqHook;
  const H = function (pid, e) {
   const o = H0.apply(this, arguments);
   try { if (o && typeof o === 'object' && o.cleats && no(pid, o.cleats)) { const c = Object.assign({}, o); delete c.cleats; LOG.drop++; return c; } } catch (x) {}
   return o;
  };
  for (const k of Object.keys(H0)) try { H[k] = H0[k]; } catch (e) {}
  H.__656 = 1; b.eqHook = H;
 }
 function cleanStores() {
  if (off()) return;
  let S = null; try { S = V17.ST(); } catch (e) {}
  if (!S) return;
  const L = [S.equip, S.mequip, S.wequip].concat(Object.values(S.tequip || {}));
  try { if (Wn.V28 && V28.c28) L.push(V28.c28()); } catch (e) {}
  let n = 0;
  for (const E of L) {
   if (!E || typeof E !== 'object') continue;
   for (const pid of Object.keys(E)) {
    const e = E[pid];
    if (!e || typeof e !== 'object' || !e.cleats || !no(pid, e.cleats)) continue;
    const o = Object.assign({}, e); delete o.cleats; E[pid] = o; n++;
   }
  }
  if (n) { LOG.clean += n; try { V17.save(); } catch (e) { fail('save', e); } }
 }
 function all() {
  try { hookBanned(); } catch (e) { fail('ban', e); }
  try { hookV17(); } catch (e) { fail('v17', e); }
  try { hookEq(); } catch (e) { fail('eq', e); }
  try { cleanStores(); } catch (e) { fail('clean', e); }
 }
 all();
 setInterval(all, 4000);   // late hooks (V35 / BOXGEAR load order) + stores that come back from a cloud load
})();
