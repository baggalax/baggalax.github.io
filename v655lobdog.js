/* v655lobdog.js - BAGGA LAX 1.7 / 1.6.2 (Friday): CREW CHANGE NO LONGER LOCKS THE PRO TEAM ("NO TEAM YET").
 * Bug (Charlie, iPhone): after changing the crew card in the pro season lobby, the lobby showed NO TEAM YET with a grey
 *   LOCKED hero, while the right side still said CONTINUE SEASON. A 2nd change could throw the lobby to the QUICK page.
 * Cause: v631gfix4's dead-lobby watchdog. It treats 'menu' with no lobby buttons for 1.5 s as a dead lobby and repairs it,
 *   one level per 1.5 s: level 1 drops the hero pick / open card, level 2 sets MG.noHero (lobbyIds -> null = the
 *   locked NO TEAM YET hero, until you leave the lobby screen), level 3 jumps to the QUICK page. But while the lobby's own
 *   popups are open (the CREW picker, the lobby help, a player card, an ask box, an items17 tray / popup) the lobby
 *   arms no buttons on purpose. Choosing a crew card in the picker takes a few seconds, so the watchdog fired. The levels
 *   also never went back down. The season data was never touched; the lobby only hid the team.
 * Fix (kill window.__rl_no655lob, read live): while the lobby draws fine (drawMenu ok in the last 0.4 s, no throw) and
 *   one of those popups is open, a hidden marker (#ui .hb, data-k "menu|LOB655", display none, no taps) tells the
 *   watchdog the lobby is alive, so it does not fire; any repair level it already reached during a popup is undone
 *   (level 0, hero skip off). A real dead lobby (drawMenu throwing, or no buttons with no popup open) is repaired exactly
 *   as before. No saves, ids, storage keys or net messages are touched.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.LOB655) return;
 const LOG = Wn.LOB655 = { undo: 0, err: 0 };
 const off = () => !!(Wn.__rl_no655lob || Wn.__rl_v124gb);
 const vis = id => { const e = D.getElementById(id); return !!(e && e.style.display && e.style.display !== 'none'); };
 function modal() {
  try { if (typeof lobby !== 'undefined' && lobby && lobby.card) return true; } catch (e) {}
  try { if (typeof ASK22 !== 'undefined' && ASK22) return true; } catch (e) {}
  try { if (typeof tutAsk !== 'undefined' && tutAsk) return true; } catch (e) {}
  try { if (Wn.V17 && ((V17.modal && V17.modal()) || (V17.tray && V17.tray()))) return true; } catch (e) {}
  return vis('lob604pick') || vis('lob604help');
 }
 let wasModal = 0, M = null;
 function mark(on) {
  try {
   if (!on) { if (M && M.parentNode) M.parentNode.removeChild(M); return; }
   const ui = D.getElementById('ui'); if (!ui) return;
   if (!M) { M = D.createElement('div'); M.className = 'hb'; M.dataset.k = 'menu|LOB655'; M.setAttribute('aria-hidden', 'true'); M.style.cssText = 'display:none;pointer-events:none'; }
   if (M.parentNode !== ui) ui.appendChild(M);
  } catch (e) { LOG.err++; }
 }
 function tick() {
  try {
   if (off()) { mark(false); return; }
   const G = Wn.X631G4, MG = G && G.MG; if (!MG) return;
   let scr = ''; try { scr = screen; } catch (e) {}
   if (scr !== 'menu') { wasModal = 0; mark(false); return; }
   const fine = !MG.bad && MG.lastOk && performance.now() - MG.lastOk < 400;
   const m = modal();
   if (m) wasModal = performance.now();
   // popup open now, or closed in the last 2 s (the watchdog may have fired just before it closed)
   mark(fine && m);
   if (fine && wasModal && performance.now() - wasModal < 2000 && (MG.lvl > 0 || MG.noHero)) {
    MG.lvl = 0; MG.noHero = false; LOG.undo++;
   } else if (fine && m) MG.lvl = Math.min(MG.lvl, 0);
  } catch (e) { LOG.err++; }
 }
 // 100 ms: the watchdog steps every 500 ms, so a level never stacks past 1 while a lobby popup is open
 setInterval(tick, 100);
})();
