/* v629bxpos.js - BAGGA LAX 1.6 B29 (Friday): BOX POSITION NAMES (kill window.__rl_no629bxpos, read live)
 * Ask (Charlie): box players showed field positions (ATTACK / MIDFIELD ...). In box: ATTACK = FORWARD, MIDFIELD = TRANSITION,
 *  DEFENSE / LSM / SSDM = DEFENSE, FACEOFF and GOALIE stay. Only the shown names change (POS_NAMES + the v331 card menu
 *  headings), only while you are in box: a box game, the box lobby, the box team picker, the box card team page.
 *  Position codes, rosters, ratings, saves: unchanged. Field everywhere: unchanged.
 * B30h: + the TEAMS + RATINGS roster page of a box team / box card team (it showed SSDM / LSM; kill __rl_no631rpos).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.BXPOS629) return;
 const BOXN = { A: 'FORWARD', M: 'TRANSITION', D: 'DEFENSE', LSM: 'DEFENSE', SSDM: 'DEFENSE', FO: 'FACEOFF', G: 'GOALIE' };
 const SH = { A: 'F', M: 'T', D: 'D', LSM: 'D', SSDM: 'D', FO: 'FO', G: 'G' };   // 1.6 B29c: the small row badges
 const L = Wn.BXPOS629 = { BOXN: BOXN, SH: SH };
 let cT = -1, cV = false, cS = null;
 function inBox() {
  if (Wn.__rl_no629bxpos) return false;
  const t = performance.now(); let s0 = null; try { s0 = screen; } catch (e) {}
  if (t - cT < 100 && (Wn.__rl_no631rpos || s0 === cS)) return cV; cT = t; cS = s0;   // B30h: a screen change recomputes at once (the roster page is built once)
  let v = false;
  try {
   const s = screen, G = game;
   if (G && G.box601 && typeof GAME_SCREENS !== 'undefined' && GAME_SCREENS.includes(s)) v = true;
   else if (s === 'box601' || s === 'flow609q' || s === 'bct612') v = true;
   else if (['draft', 'roster', 'lineup', 'season', 'seasonStats', 'vsRoster'].indexOf(s) >= 0 && typeof season !== 'undefined' && season && season.box602) v = true;   // 1.6 B29c: box season pages (draft, rosters, lineups)
   else if (s === 'menu' && Wn.M37 && M37.page === 'box601') v = true;
   else if (s === 'roster' && !Wn.__rl_no631rpos && typeof PS !== 'undefined' && PS && PS.rosterTeam) { const id = String(PS.rosterTeam), t = typeof T === 'function' ? T(id) : null; v = /^SZ0X/.test(id) || !!(t && t.id === id && t.box601); }   // B30h: TEAMS + RATINGS roster of a box team
   else if (s === 'ct33') { const h = D.querySelector('#panel .ct33hd .tt'); v = !!(h && /BOX/.test(h.textContent || '')); }
  } catch (e) {}
  return cV = v;
 }
 L.inBox = inBox;
 function wrap(o) {
  if (!o || o.__bx629) return;
  for (const k of Object.keys(BOXN)) {
   if (!(k in o)) continue;
   let v = o[k];
   try { Object.defineProperty(o, k, { configurable: true, enumerable: true, get: () => inBox() ? BOXN[k] : v, set: x => { v = x; } }); } catch (e) {}
  }
  try { Object.defineProperty(o, '__bx629', { value: 1 }); } catch (e) {}
 }
 try { wrap(POS_NAMES); } catch (e) {}
 try { wrap(Wn.__POSN331); } catch (e) {}
 try { wrap(Wn.__POSN33); } catch (e) {}
 // 1.6 B29c: the small POS badge in player rows (A / M / LSM / SSDM ...) -> F / T / D in box (colours unchanged)
 try {
  const T0 = Wn.posTag;
  if (typeof T0 === 'function') Wn.posTag = function (p) { try { if (p && SH[p.pos] && inBox()) return '<span class="pos ' + p.pos + '">' + SH[p.pos] + '</span>'; } catch (e) {} return T0.apply(this, arguments); };
 } catch (e) {}   // 1.6 B29c: the card team page (EDIT BOX CARD TEAM)
})();
