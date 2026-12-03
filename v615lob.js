/* v615lob.js - BAGGA LAX 1.6 B13 (Friday): ULTIMATE LOBBY + CAREER LOBBY SCENE FIX.
 * Charlie (B12): "Ultimate doesn't send you to an ultimate lobby with your team."
 * Cause: v609lobby gives ULTIMATE (and CAREER) no lobby page: picking it keeps whatever page was up (quick, college,
 *  franchise, special...), so the hero + bench showed THAT mode's team; PLAY ran the old PLAY REGULAR > ULTIMATE path and
 *  the tournament screens / the game's MENU came back to the 'play' page.
 *  Same cause for CAREER: picked while the FRANCHISE / SPECIAL GAMES page was up, those pages' own team hooks (v525 / v612,
 *  loaded after v609flow's career scene) won: the career lobby showed the franchise team / Turkey Trotters and v612 even
 *  switched the mode back to FRANCHISE / TURKEY BOWL.
 * Fix (same plumbing as v612lobby's FRANCHISE / SPECIAL GAMES pages, via its LOB612.mode / isPage hooks):
 *  - ULTIMATE has its own lobby page 'ul615' (memory only, never saved): BACK TO MODES, PLAY ULTIMATE (sub line: the next
 *    round + opponent, START ULTIMATE without a run), PRACTICE / PLAYMAKER / TEAMS + RATINGS (v609flow: your tournament
 *    team), tabs, crew, shelf. Hero + bench = your ULTIMATE team (COL25.ucur): its uniform, and its players - with the
 *    card rules on (u2501) your ultimate LINEUP (the owned cards you play with) + your ultimate subs; otherwise its roster.
 *    No run (or finished): the page shows NO TEAM YET and PLAY starts one (the old ULTIMATE pick screen).
 *  - PLAY = the old ULTIMATE path (LOB604.runMode('ult'): pick screen / tournament hub, unchanged). Back on the menu after
 *    the tournament screens or an ultimate game (MENU on the final screen, the hub's BACK) = this lobby again.
 *  - CAREER picked while a page with its own team (franchise, special games, ultimate) is up: the lobby moves to the plain
 *    locker scene first, so v609flow's career scene (your career team, you as the hero) is what shows.
 * Kill switch: __rl_no615lob (B12 behaviour). No ids, storage keys or net messages changed.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.LOB615 || !Wn.LOB612 || !Wn.M37) return;
 const off = () => !!(Wn.__rl_no615lob || Wn.__rl_no612lob || Wn.__rl_v124gb);
 const L = { err: [], enter: 0, starts: 0, rets: 0, car: 0 };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const UL = 'ul615', OWN = ['fr525', 'sp612', UL];
 const S9 = () => (Wn.LOBBY609 && LOBBY609.S) || {};
 const nm = id => { try { return String(T(id).name || id).toUpperCase(); } catch (e) { return String(id); } };

 function ulRun() { try { const U = Wn.COL25 && COL25.ucur && COL25.ucur(); return U && U.team && U.phase !== 'done' && T(U.team) ? U : null; } catch (e) { return null; } }
 function nextG(U) { try { return COL25.uGame(U); } catch (e) { return null; } }
 let IC = { k: '', t: 0, v: null };   // lobbyIds is asked many times a frame: the lineup (uLineup scans every owned card) is cached ~1 s
 function ulIds() {
  const U = ulRun(); if (!U) return null;
  const key = U.n + '|' + U.team + '|' + (U.br && U.br.r) + '|' + JSON.stringify((COL25.st && COL25.st().ulu) || null).length, t = performance.now();
  if (IC.k === key && t - IC.t < 1000) return IC.v ? IC.v.slice() : null;
  const v = ulIds0(U); IC = { k: key, t: t, v: v };
  return v ? v.slice() : null;
 }
 function ulIds0(U) {
  let ids = null;
  try {
   if (U.u2501 && COL25.on2501 && COL25.on2501()) {
    const nx = nextG(U), lu = COL25.uLineup(nx && nx.opp);
    if (lu) ids = [].concat(lu.A || [], lu.M || [], lu.D || [], [lu.LSM, lu.SSDM, lu.SSDM2, lu.FO, lu.G]).concat(U.subs || []).filter(Boolean);
   }
  } catch (e) { fail('lineup', e); }
  if (!ids) { try { ids = (T(U.team).roster || []).slice(); } catch (e) { ids = []; } }
  ids = ids.filter((id, i, a) => PP(id) && a.indexOf(id) === i);
  return ids.length ? ids.sort((a, b) => curOvr14(b) - curOvr14(a) || (a < b ? -1 : 1)) : null;
 }
 function ulSub() {
  const U = ulRun(); if (!U) return 'START ULTIMATE';
  const nx = nextG(U); if (!nx || nx.bye) return 'CONTINUE ULTIMATE';
  return String(nx.label || 'NEXT GAME').replace(/^ULTIMATE /, '') + ' VS ' + nm(nx.opp);
 }
 let RET = false;
 function enterUl() {
  L.enter++;
  try { lobby.card = null; } catch (e) {}
  try { if (Wn.V17 && V17.trayClose) V17.trayClose(); } catch (e) {}
  screen = 'menu';
  M37.go(UL);
  const S = S9(); S.list = false; S.ask = false; S.mode = 'ult';
  try { panelDirty(); } catch (e) {}
 }
 function ulStart() {
  L.starts++; RET = true;
  try { lobby.card = null; } catch (e) {}
  try { LOB604.runMode('ult'); } catch (e) { fail('run', e); }
 }
 function carGo() {   // CAREER: never on a page with its own team hooks
  try { if (OWN.indexOf(M37.page) >= 0) { L.car++; LOB604.goLobby('quick'); const S = S9(); S.mode = 'car'; S.list = false; } } catch (e) { fail('car', e); }
 }
 // ---- LOB612 hooks (v609lobby asks them for every pick / page) ----
 const MODE0 = LOB612.mode, PAGE0 = LOB612.isPage;
 LOB612.mode = function (m) {
  if (!off() && m && m.k === 'ult') return { page: UL, go: enterUl, start: ulStart, sub: ulSub };
  if (!off() && m && m.k === 'car') { const r = MODE0.apply(this, arguments); return r || { go: carGo }; }
  return MODE0.apply(this, arguments);
 };
 LOB612.isPage = function (p) { return (!off() && p === UL) || PAGE0.apply(this, arguments); };

 // ---- the ULTIMATE page shows your ultimate team (same plumbing as v525 / v612) ----
 const here = () => !off() && M37.page === UL && scr() === 'menu';
 const wrapG = (name, fn) => {
  const f0 = Wn[name]; if (typeof f0 !== 'function') return;
  Wn[name] = function () { if (!here()) return f0.apply(this, arguments); try { return fn.call(this, f0, arguments); } catch (e) { fail(name, e); return f0.apply(this, arguments); } };
 };
 const tm = () => { const U = ulRun(); return U && ulIds() ? U.team : null; };
 wrapG('lobbyTeam', () => tm());
 wrapG('lobbyIds', function (f0, a) { if (scr() === 'card28') return f0.apply(this, a); return tm() ? ulIds() : null; });
 wrapG('lobbySrc', () => 'real');
 wrapG('homeQuick16', () => !!tm());
 wrapG('qTeam16', () => tm());
 wrapG('qsz286', () => false);
 wrapG('homeWorld', () => false);
 const MB0 = Wn.menuBars;
 if (typeof MB0 === 'function') Wn.menuBars = function () {
  if (off() || M37.page !== UL) return MB0.apply(this, arguments);
  try { if (typeof tutGate !== 'undefined' && tutGate) return MB0.apply(this, arguments); } catch (e) {}
  return [[{ label: 'PLAY ULTIMATE', fn: ulStart, bg: '#b9a8ff', big: true, sc: 2, m37: 'main', h37: 30, ul615: 1 }],
   [{ label: 'PLAYMAKER', fn: () => { M37.pmTeam = tm() ? { tid: tm(), src: 'real' } : null; openPlaymaker('menu'); try { if (typeof PM !== 'undefined' && PM && PM.origin === 'menu') PM.t37 = M37.pmTeam; } catch (e) {} }, big: true, sc: 2, bg: '#ff9a4a', m37: 1, h37: 18, ul615: 1 }],
   [{ label: 'PRACTICE', fn: () => { try { M37.pracFirst && M37.pracFirst(); } catch (e) {} if (Wn.PRAC18) PRAC18.open(); }, big: true, sc: 2, bg: '#ff5ad2', m37: 1, h37: 18, ul615: 1 }],
   [{ label: 'BACK', fn: () => { try { lobby.card = null; } catch (e) {} M37.go('play'); }, bg: '#c9d6d9', m37: 'back', h37: 15, ul615: 1 }]];
 };
 // ---- after an ultimate game / the tournament screens: back to this lobby ----
 try {
  const GO0 = V17.gameOver;
  if (typeof GO0 === 'function') V17.gameOver = function (G) { const r = GO0.apply(this, arguments); try { if (!off() && G && G.meta && G.meta.ult25) RET = true; } catch (e) {} return r; };
 } catch (e) { fail('over', e); }
 const DM0 = Wn.drawMenu;
 if (typeof DM0 === 'function') Wn.drawMenu = function () {
  try {
   if (RET && !off() && scr() === 'menu' && !(typeof game !== 'undefined' && game && !game.over)) {
    RET = false;
    if (M37.page === 'play' || M37.page === UL) { if (M37.page !== UL) { M37.go(UL); L.rets++; } const S = S9(); S.mode = 'ult'; S.list = false; S.ask = false; }
   }
  } catch (e) { fail('ret', e); }
  return DM0.apply(this, arguments);
 };
 Wn.LOB615 = { L, UL, ulRun, ulIds, ulSub, enterUl, here, ret: () => RET };
})();
