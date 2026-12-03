/* v621adv.js - BAGGA LAX 1.6 B19 (Friday): ADVENT DOORS - FEWER DIMES, MORE HOLIDAY ITEMS (kill __rl_no621adv)
 * Bug (Charlie): too many DIMES doors (7 of 24: doors 1, 4, 7, 10, 15, 19, 23).
 * Cause: v610advent's DOORS table.
 * Fix: 4 dime doors become existing holiday items, the 3 left pay less. Door 25 (SANTA crew) + door 12 (ELF SHOES, advent
 *  exclusive) unchanged. Edits ADV610.DOORS in place (same object the calendar reads), so labels, icons, opening and the
 *  COLLECT reward are the calendar's own. A door whose item is not in the catalog keeps its old dimes.
 *  Duplicates: the calendar's own V17.grant = one more copy (stackable gear), sellable in the locker (SELL_PRICE by rarity).
 *  New table:  1: 5 DIMES   4: REINDEER ANTLERS   7: 5 DIMES   10: SANTA HAT   15: 10 DIMES   19: MITTENS   23: THE GLOW STICK (RED)
 * No item ids, storage keys or net messages change. Doors already opened stay opened (state is per door number).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ADV621 || Wn.__rl_no621adv || Wn.__rl_v124gb) return;
 const NEW = { 1: { c: 5 }, 4: { i: 'helm_w610antlers' }, 7: { c: 5 }, 10: { i: 'helm_w601santa' }, 15: { c: 10 }, 19: { i: 'gloves_w610mitt' }, 23: { i: 'saber_red' } };
 const L = Wn.ADV621 = { n: 0, NEW: NEW };
 function apply() {
  try {
   if (Wn.__rl_no621adv || !Wn.ADV610 || !ADV610.DOORS || !Wn.V17 || !V17.BY) return;
   const D = ADV610.DOORS; let n = 0;
   for (const k in NEW) { const d = NEW[k]; if (d.i && !V17.BY[d.i]) continue; D[k] = d; n++; }
   L.n = n;
  } catch (e) { L.err = String(e && e.message || e); }
 }
 apply(); setTimeout(apply, 3000);
})();
