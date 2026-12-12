/* v643sz.js - SEASON SAVE SAFETY (Bagga Lax 1.6.2 / 1.7, Charlie Dec 9: "just did a pro season and it didn't even save ...
 *  my game did crash with the screen stopped drawing thing and the game restarted ... make sure that doesn't happen to anybody").
 * 1) A season game's result is recorded in finishGame() -> seasonRecordGame(). If anything in that chain threw, the season was
 *    never written (LS.set('season') is its last line) and the throw also broke the final screen. Now: a throw there is caught
 *    and logged (rl_sz643err, shows in COPY DEBUG LOG), the season is still written, and the final screen still runs.
 * 2) Phones can kill the app (or the "screen stopped drawing" RESTART reloads it) before the last write reaches the disk.
 *    The season (offline seasons only) is written again when the app goes to the background / closes and right before the
 *    debug page's RESTART, so the last game is on disk.
 * No ids, save keys or net messages change. Kill: window.__rl_no643sz (read live). */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SZ643) return;
 const off = () => !!(Wn.__rl_no643sz || Wn.__rl_v124gb);
 const L = Wn.SZ643 = { saves: 0, caught: 0, err: [] };
 const note = (w, e) => {
  try {
   const s = w + ': ' + String(e && (e.stack || e.message) || e).slice(0, 300);
   if (L.err.length < 10) L.err.push(s);
   const a = JSON.parse(localStorage.getItem('rl_sz643err') || '[]'); a.push([ Date.now(), s ]); localStorage.setItem('rl_sz643err', JSON.stringify(a.slice(-8)));
  } catch (x) {}
 };
 const S0 = () => { try { return typeof season !== 'undefined' ? season : null; } catch (e) { return null; } };
 function saveNow(why) {
  if (off()) return;
  try {
   const S = S0();
   if (!S || S.online || typeof S !== 'object') return;
   if (typeof seasonShape2503 === 'function' && !seasonShape2503(S)) return;   // never write a broken season over a good one
   LS.set('season', S); L.saves++; L.last = why;
  } catch (e) { note('save ' + why, e); }
 }
 L.saveNow = saveNow;

 // 1) the result step can't take the season (or the final screen) down with it
 try {
  const SR0 = Wn.seasonRecordGame;
  if (typeof SR0 === 'function') {
   Wn.seasonRecordGame = function () {
    if (off()) return SR0.apply(this, arguments);
    try { return SR0.apply(this, arguments); }
    catch (e) { L.caught++; note('record', e); }
    finally { saveNow('record'); }
   };
  }
 } catch (e) { note('wrap', e); }

 // 2) write again when the app leaves the screen / closes, and before the debug page's RESTART
 try {
  D.addEventListener('visibilitychange', () => { if (D.visibilityState === 'hidden') saveNow('hidden'); });
  Wn.addEventListener('pagehide', () => saveNow('pagehide'));
  Wn.addEventListener('beforeunload', () => saveNow('unload'));
  D.addEventListener('pointerdown', ev => {
   try { const b = ev.target && ev.target.closest && ev.target.closest('#wd631 button, #wd631 [role=button]'); if (b) saveNow('restart'); } catch (e) {}
  }, true);
 } catch (e) { note('events', e); }
})();
