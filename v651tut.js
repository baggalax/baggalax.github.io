/* v651tut.js - BAGGA LAX 1.7 / 1.6.2 (Friday): WHAT'S NEW ONCE PER UPDATE + TUTORIAL OFFERS ON EVERY LOBBY PAGE.
 * Check (Charlie, QA round 6: main tutorial on first load only; BOX tutorial on first BOX; FOA tutorial on first FOA; a
 *  returning player gets WHAT'S NEW, not MAIN; a finished tutorial never comes back by itself; HELP replays each one).
 * Found (v618tut / v627tut / v638foatut already do almost all of it):
 *  1) WHAT'S NEW never showed for a player whose last lobby was BOX / SEASON / WORLD / COLLEGE / FOA: the offer waits for
 *     a free lobby (v618 overlayFree), and that only counts the QUICK / HOME lobby page.
 *  2) WHAT'S NEW was shown once EVER (rl_tut627.nw, written when offered), and never to a save that started fresh (the
 *     'new player' rule reads rl_tut618.fresh, which stays 1 forever) - so after an update returning players got nothing.
 * Fix (add-on only, the game's own WHAT'S NEW offer + tutorial as they are):
 *  - the 'free lobby' check also accepts every lobby page (quick, season, world, college, box, FOA), same overlay rules;
 *  - once per app update (VER below = the store version of this bundle): a returning player (main tutorial done) gets the
 *    existing WHAT'S NEW offer once (PLAY IT / NOT NOW); a brand-new player does not (MAIN onboarding only). Saved in
 *    rl_tut651 = { v: '<version seen>' } (an rl_ key: kept in the save / cloud save, not reset by an update).
 * Kill: window.__rl_no651tut (read at load). No other keys, rules or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document, T = Wn.TUT618, X = Wn.TUT627;
 if (Wn.TUT651 || !T || !T.S || Wn.__rl_no651tut || Wn.__rl_v124gb) return;
 const VER = (Wn.FOA636 || Wn.FOATUT638) ? '1.7' : '1.6.2';   // 1.7 is the only bundle with Face-Off Academy
 const L = Wn.TUT651 = { err: [], log: [], VER: VER };
 const fail = (w, e) => { try { if (L.err.length < 12) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); } catch (x) {} };
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const PAGES = { quick: 1, home: 1, season: 1, world: 1, college: 1, box601: 1, fo636: 1 };
 const rt = () => performance.now() / 1e3;

 /* ---- 1) a free lobby = any lobby page (same overlay rules as v618 overlayFree) ---- */
 function lobbyFree() {
  try {
   if (SCR() !== 'menu' || !Wn.M37 || !PAGES[M37.page]) return false;
   try { if (typeof game !== 'undefined' && game && !game.over) return false; } catch (e) {}
   if (typeof tutAsk !== 'undefined' && tutAsk) return false;
   if (typeof ASK22 !== 'undefined' && ASK22) return false;
   if (typeof lobby !== 'undefined' && lobby && lobby.card) return false;
   if (Wn.V17 && V17.modal && V17.modal()) return false;
   if (Wn.A37 && (A37.open || !A37.shown && rt() < 12)) return false;
   try { if (Wn.V23 && V23.isOpen && V23.isOpen()) return false; } catch (e) {}
   const u = D.getElementById('ui'); if (!u) return false; const r = u.getBoundingClientRect();
   for (const [fx, fy] of [[.5, .5], [.25, .3], [.75, .7]]) { const e = D.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); if (!e || !(e === u || u.contains(e) || e.id === 'game' || e.id === 'stage')) return false; }
   return true;
  } catch (e) { return false; }
 }
 try {
  if (typeof T.ofree === 'function' && !T.ofree.__x651) {
   const F0 = T.ofree;
   const F1 = function () { let r = false; try { r = F0.apply(this, arguments); } catch (e) {} return r || lobbyFree(); };
   F1.__x651 = 1; T.ofree = F1;
  }
 } catch (e) { fail('ofree', e); }

 /* ---- 2) WHAT'S NEW once per update for returning players ---- */
 try {
  const S = T.S, K = lsG('tut651', null), seen = K && typeof K === 'object' ? String(K.v || '') : '';
  const brandNew = !!(S.fresh && !S.main);                 // this save started on this install and has not had MAIN yet
  if (seen === VER) { L.log.push('seen ' + VER); }
  else if (brandNew) { lsS('tut651', { v: VER }); L.log.push('new player: no whats new'); }
  else if (X && X.K) {
   // returning player on a new version: the game's WHAT'S NEW offer once more (v627 tick shows it, then marks it seen)
   X.K.nw = 0; try { lsS('tut627', X.K); } catch (e) {}
   Wn.__rl_no641nwfresh = true;                            // v627's 'new player' skip must not eat it (rl_tut618.fresh stays 1)
   L.log.push('whats new armed for ' + VER);
   // seen once the offer has shown (v627 writes nw = 1 then); an app kill before that offers it again next time
   const iv = setInterval(() => { try { if (X.K.nw) { lsS('tut651', { v: VER }); L.log.push('whats new shown'); clearInterval(iv); } } catch (e) {} }, 500);
  }
 } catch (e) { fail('nw', e); }
})();
