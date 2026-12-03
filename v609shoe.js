/* v609shoe.js - BAGGA LAX 1.6 B9: SHOE NAMES (Charlie: every shoe name ends in / contains a shoe word).
 * Bug: some footwear names gave no hint they were shoes (GOLDEN RACERS, TURF BUZZ, RINK RATS, HARDWOOD, ...).
 * Cause: display names only (v601winter SHOE(), v401nm rename of cleats_hermes).
 * Fix: rename the DISPLAY name of those items in the one item registry every screen reads (V17.BY -> locker, shop, pass tiles,
 *  previews, cards, gift / pack popups, Live-Ops catalog()). Names that already had a shoe word stay (PINK CLEATS, BOX KICKS ..).
 *  Ids, saves, prices and the net protocol are unchanged. Re-applied on a timer in case a later file re-registers an item.
 * Kill switch: window.__rl_no609shoe = true (checked at load) -> old names.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.__rl_no609shoe || W0.__rl_v124gb || W0.SHOE609) return;
 const MAP = {
  cleats_hermes: 'GOLDEN SPIKES',
  cleats_w601yeti: 'YETI STOMP BOOTS',
  cleats_w601buzz: 'TURF BUZZ KICKS',
  cleats_w601carpet: 'CARPET SNEAKS',
  cleats_w601rink: 'RINK RAT KICKS',
  cleats_w601hard: 'HARDWOOD HI-TOPS',
  cleats_w601old: 'OLD SCHOOL KICKS',
  cleats_w601low: 'LOW POST RUNNERS',
  cleats_w601glass: 'GLASS EATER KICKS'
 };
 const OLD = {};
 let n = 0;
 function pin(it, id) {   // v401nm turns cleats_hermes' name into a getter; pin ours the same way (setter keeps working)
  if (!it || it.n === MAP[id]) return;
  const NEW = MAP[id];
  const d = Object.getOwnPropertyDescriptor(it, 'n');
  OLD[id] = d && d.get ? d.get.call(it) : it.n;
  Object.defineProperty(it, 'n', { configurable: true, enumerable: true, get: () => NEW, set: v => { OLD[id] = v; } });
  it.__n609 = 1; n++;
 }
 function apply() {
  try {
   const BY = W0.V17 && V17.BY; if (!BY) return;
   for (const id in MAP) pin(BY[id], id);
   if (Array.isArray(V17.ITEMS)) for (const it of V17.ITEMS) if (it && MAP[it.id]) pin(it, it.id);
  } catch (e) { console.warn('v609shoe', e); }
 }
 apply();
 let k = 0; const iv = setInterval(() => { apply(); if (++k > 20) clearInterval(iv); }, 500);
 W0.SHOE609 = { MAP: MAP, OLD: OLD, apply: apply, n: () => n };
})();
