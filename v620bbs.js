/* v620bbs.js - BAGGA LAX 1.6 B18 (Friday): THE BAGGA BOX SERIES (BBS) (kill __rl_no620bbs)
 * Ask (Charlie, B17 list): the box league is the "BAGGA BOX SERIES" (BBS) wherever box league names appear; a BBS trophy won
 *  like the other league trophies (box season champion) that stands on the trophy shelf; EDIT NAMES can rename the league
 *  (box team names were already in EDIT NAMES > BOX). Box season win: the 6 card flips (V22 flip deck, as every title) +
 *  the BBS trophy, collected through the COLLECT screen; there is no box coach card, so none is given.
 * Was: box teams said "BOX  BOX LAX"; a box season title awarded the PRO BAGGA LAX TROPHY (items17 checkTrophies falls back to
 *  trophy_pro when V232.trophyFor has no league trophy) and its COLLECT screen said "SEASON CHAMPIONS".
 * Fix: N31 league BBS ("BAGGA BOX SERIES" / "BBS", renamable: names31b LEAGUES tab, one-line hunk), box teams' league line
 *  follows it; new item trophy_bbs620 (trophy, cup art, legendary) awarded by V232.trophyFor for a box season (box602);
 *  the title COLLECT card is titled BAGGA BOX SERIES CHAMPIONS! and a COLLECT card for the trophy is queued (lobby).
 * New item id only; no existing ids, keys or net messages change. Box is offline.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BBS620) return;
 const off = () => !!(Wn.__rl_no620bbs || Wn.__rl_v124gb);
 const L = Wn.BBS620 = { err: [], awarded: 0 };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const TID = 'trophy_bbs620';
 // 1) the league name (renamable in EDIT NAMES)
 try { if (Wn.N31 && N31.LGDEF && !N31.LGDEF.BBS) N31.LGDEF.BBS = { f: 'BAGGA BOX SERIES', a: 'BBS' }; } catch (e) { fail('lgdef', e); }
 const name = () => { try { return N31.lg('BBS').f; } catch (e) { return 'BAGGA BOX SERIES'; } };
 L.name = name;
 function teams() {
  try {
   for (const t of (Wn.BOX601 && BOX601.TEAMS) || []) {
    if (!t || t.__bbs620) continue;
    const lg0 = t.lg, era0 = t.era; t.__bbs620 = 1;
    Object.defineProperty(t, 'lg', { get: () => off() ? lg0 : name(), set: v => {}, configurable: true, enumerable: true });
    Object.defineProperty(t, 'era', { get: () => off() ? era0 : '', set: v => {}, configurable: true, enumerable: true });
   }
  } catch (e) { fail('teams', e); }
 }
 teams(); setTimeout(teams, 1500);
 // 2) the trophy
 try {
  if (Wn.V17 && V17.BY && !V17.BY[TID]) { const it = { id: TID, n: 'BAGGA BOX SERIES TROPHY', sec: 'trophy', rar: 2, art: 'cup', trophy: true, d: 'WIN THE BAGGA BOX SERIES (BOX SEASON CHAMPIONSHIP).' }; V17.BY[TID] = it; V17.I.push(it); }
 } catch (e) { fail('item', e); }
 const isBox = S => !!(S && S.box602);
 try {
  const V = Wn.V232;
  if (V && typeof V.trophyFor === 'function') { const T0 = V.trophyFor; V.trophyFor = function (S) { if (!off() && isBox(S) && !S.online) return TID; return T0.apply(this, arguments); }; }
 } catch (e) { fail('tf', e); }
 // 3) the COLLECT cards of a box season title
 function claims(S) {
  try {
   const ST = V17.ST(); if (!ST || !Array.isArray(ST.chalClaim)) return;
   for (const q of ST.chalClaim) if (q && q.c22 && /^c22\|sz\|/.test(q.id) && !q.bbs620 && q.txt && /^SEASON CHAMPIONS/.test(q.txt)) { q.txt = q.txt.replace(/^SEASON CHAMPIONS!/, name() + ' CHAMPIONS!'); q.bbs620 = 1; }
   const k = 'c22|bbs620|' + (S.year || '') + '|' + S.team;
   if (ST.trophies && ST.trophies[TID] && !ST.chalClaim.some(q => q.id === k) && !(ST.bbs620done || []).includes(k)) {
    ST.chalClaim.push({ id: k, k: 'c22', c22: 1, head: name() + ' CHAMPIONS!', txt: 'THE ' + name() + ' TROPHY IS ON YOUR TROPHY SHELF. YOUR ROSTER CARD FLIPS WAIT ON THE HOME SCREEN.', pay: 0, item: null, pack: null, n: 0, r: [0, 0, 0], top: null, bbs620t: 1 });
    ST.bbs620done = (ST.bbs620done || []).concat([k]).slice(-20);
    L.awarded++;
    try { V17.save && V17.save(); } catch (e) {}
   }
  } catch (e) { fail('claims', e); }
 }
 try { const V = Wn.V22; if (V && typeof V.claimLines === 'function') { const CL0 = V.claimLines; V.claimLines = function (q) { if (q && q.bbs620t) return [name() + ' TROPHY', 'ON YOUR TROPHY SHELF']; if (q && Array.isArray(q.lines620)) return q.lines620.slice(0, 2); return CL0.apply(this, arguments); }; } } catch (e) { fail('cl', e); }
 try {
  const V = Wn.V22;
  if (V && typeof V.titleCheck === 'function') { const C0 = V.titleCheck; V.titleCheck = function (Sz) { const r = C0.apply(this, arguments); try { if (!off() && isBox(Sz) && Sz.phase === 'done' && Sz.champ === Sz.team) claims(Sz); } catch (e) { fail('tc', e); } return r; }; }
 } catch (e) { fail('v22', e); }
})();
