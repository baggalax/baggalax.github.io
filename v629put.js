/* v629put.js - BAGGA LAX 1.6 B29 (Friday): CARD MENU - A CARD ALREADY ON THE TEAM SWAPS IN (kill window.__rl_no629put, read live)
 * Bug (Charlie, iPhone tap log, EDIT BOX CARD TEAM > PLAYER 1 card menu): tapping RAD CONNGATE did nothing. He was already
 *  PLAYER 2, and v331 ct331put silently refuses a card that is in another slot, so the menu looked dead.
 * Fix (field + box card team pages, same v331 menu): a card already in another slot SWAPS with this slot (that slot gets this
 *  slot's old card, or goes empty), then the menu closes like a normal pick. Any other refusal now shows a toast instead of
 *  nothing. Same save path, ids, storage keys.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PUT629 || typeof PANEL_ACT === 'undefined' || typeof PANEL_ACT.ct331put !== 'function' || !Wn.V33) return;
 const L = Wn.PUT629 = { swaps: 0, refused: 0 };
 const P0 = PANEL_ACT.ct331put;
 const toast = (m) => { try { Wn.V17 && V17.toast ? V17.toast(m, '#ffd23a') : null; } catch (e) {} };
 PANEL_ACT.ct331put = function (pid) {
  const E = V33.E;
  if (Wn.__rl_no629put || !E || E.pick331 == null) return P0.apply(this, arguments);
  const i = E.pick331, ids = E.ids || [], j = ids.findIndex((x, k) => x === pid && k !== i);
  if (j >= 0) {
   const old = ids[i] || '';
   ids[j] = '';                                  // free it so v331's own put accepts it (its checks stay)
   const r = P0.apply(this, arguments);
   if (E.pick331 == null && E.ids[i] === pid) { E.ids[j] = old; L.swaps++; toast('SWAPPED: PLAYER ' + (i + 1) + ' <> PLAYER ' + (j + 1)); try { panelDirty(); } catch (e) {} }
   else { ids[j] = pid; L.refused++; toast("THAT CARD CAN'T GO IN THIS SLOT"); }   // refused: put it back untouched
   return r;
  }
  const r = P0.apply(this, arguments);
  if (E.pick331 != null && E.ids[i] !== pid) { L.refused++; toast("THAT CARD CAN'T GO IN THIS SLOT"); }
  return r;
 };
})();
