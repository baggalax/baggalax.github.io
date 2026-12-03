/* v622endlk.js - BAGGA LAX 1.6 B22 (Friday): END SEASON -> THE NO-TEAM (LOCKED) LOBBY, EVERY MODE
 * Bug (Charlie): after END SEASON the lobby should show NO TEAM YET (locked hero, grey bench), like PRO and WORLD do.
 *  BOX: the box lobby kept the old box team, and B21's picker popped up over it. COLLEGE: the school picker opened at once.
 * Cause: BOX - the box lobby team is rl_box601.team (v601box myTeam), which END SEASON never cleared; v621boxend then opened
 *  the box team picker. COLLEGE - v621colend L.end runs LOB604.runMode('college') (the school picker) right after the end.
 * Fix (kill window.__rl_no622endlk, read live):
 *  - BOX END SEASON (lobby chip + hub button, both BOXMENU602.end): season cleared as before, then rl_box601.team is removed
 *    (only that field; the rest of rl_box601 stays) and the picker is not opened -> locked box lobby. START BOX SEASON then
 *    runs the box season setup (v622bxsetup).
 *  - COLLEGE END SEASON: program dropped as before, back to the college lobby, no auto school picker -> locked lobby.
 *    PLAY there = START COLLEGE = the picker, as before.
 *  PRO / WORLD already land on the locked lobby (unchanged). Franchise (NEW FRANCHISE), Ultimate (college panel) and
 *  Special Games have no END SEASON chip: unchanged. No new ids / keys / net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ENDLK622) return;
 const L = Wn.ENDLK622 = { box: 0, col: 0, err: [] };
 const off = () => !!(Wn.__rl_no622endlk || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 let hush = 0;   // > 0 while an END is running: the auto pickers stay shut
 const quiet = () => { hush++; setTimeout(() => { setTimeout(() => { hush = Math.max(0, hush - 1); }, 0); }, 0); };
 function wrapOpen(obj, name) {
  if (!obj || typeof obj[name] !== 'function' || obj[name].__endlk622) return;
  const f0 = obj[name];
  obj[name] = function () { if (hush > 0 && !off() && (name !== 'runMode' || arguments[0] === 'college')) return; return f0.apply(this, arguments); };
  obj[name].__endlk622 = 1;
 }
 function setup() {
  try {
   if (Wn.BOXMENU602 && !BOXMENU602.end.__endlk622) {
    const E0 = BOXMENU602.end;
    BOXMENU602.end = function () {
     if (off()) return E0.apply(this, arguments);
     const had = !!BOXMENU602.season();
     quiet();
     const r = E0.apply(this, arguments);
     try { if (had && !BOXMENU602.season()) { const v = LS.get('box601', {}) || {}; if (v.team) { delete v.team; LS.set('box601', v); } L.box++; try { lobby.key = null; lobby.card = null; } catch (e) {} } } catch (e) { fail('box', e); }
     return r;
    };
    BOXMENU602.end.__endlk622 = 1;
   }
   if (Wn.BOX601) wrapOpen(BOX601, 'openPick');
   if (Wn.COLEND621 && !COLEND621.end.__endlk622) {
    const C0 = COLEND621.end;
    COLEND621.end = function () { if (!off()) { quiet(); L.col++; } return C0.apply(this, arguments); };
    COLEND621.end.__endlk622 = 1;
   }
   if (Wn.LOB604) wrapOpen(LOB604, 'runMode');
   return true;
  } catch (e) { fail('setup', e); return false; }
 }
 setup(); setTimeout(setup, 1500);
})();
