/* v621colend.js - BAGGA LAX 1.6 B21 (Friday): END SEASON FOR COLLEGE (kill __rl_no621colend, read live)
 * Bug (Charlie, B21 "every mode with a season"): in the new mode lobby (v609) a running COLLEGE program had no way to end it
 *  and pick another school: no END SEASON chip, the college hub has no restart, and RESTART COLLEGE only lived on the old
 *  menu page / PICK A MODE tile that the B9 lobby no longer shows.
 * Fix: the COLLEGE lobby gets the same END SEASON chip + YES / NO confirm as PRO / WORLD / BOX (v609lobby, small hook keyed on
 *  college.end). YES = the program in progress is dropped (COL25 cur cleared, same save; unlock, honors, trophies, cards and
 *  ULTIMATE stay) -> back to the college lobby -> the college school picker opens (the START COLLEGE path) -> pick any school.
 * No new storage keys, ids or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.COLEND621 || !Wn.LOBBY609 || !Wn.COL25) return;
 const L = Wn.COLEND621 = { err: [], ends: 0 };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(Wn.__rl_no621colend || Wn.__rl_v124gb);
 try {
  const m = (LOBBY609.MODES || []).find(x => x.k === 'college');
  if (m && !('end' in m)) Object.defineProperty(m, 'end', { get: () => off() ? undefined : 'college', configurable: true, enumerable: true });
 } catch (e) { fail('mode', e); }
 L.end = function () {
  if (off()) return;
  L.ends++;
  try { const S = COL25.st(); if (S && S.cur) { S.cur = null; COL25.save(); } } catch (e) { fail('clear', e); }
  try { V17.toast('COLLEGE SEASON ENDED', '#ffe14d'); } catch (e) {}
  try { LOB604.goLobby('college'); } catch (e) { fail('lobby', e); }
  try { LOBBY609.S.mode = 'college'; } catch (e) {}
  setTimeout(() => { try { if (!COL25.cur()) LOB604.runMode('college'); } catch (e) { fail('pick', e); } }, 0);
  try { panelDirty(); } catch (e) {}
 };
})();
