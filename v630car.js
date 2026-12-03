/* v630car.js - BAGGA LAX 1.6 B29c (Friday): CAREER CARD - WINTER BOX SEASON (kill window.__rl_no630car, read live)
 * Ask (Charlie): in career mode, every winter (after a pro season, once your contract is settled) your player can choose to
 *  play a BOX season - never mandatory. Choosing it = the BOX DRAFT: the box teams pick from every box player + you, with the
 *  same DRAFT NIGHT animation as the pro draft (walks up in your pro kit, DRAFTED #N OVERALL by the box team). Then a box
 *  season with your box team (play = real box games, or sim), then back to where you were: next pro season or the World
 *  Games call-up. Next winter you can do it again.
 * How: while the winter runs, the career's league (C.L) is a box league and C.lvl = C.stage = 'box', so the career's own hub, play,
 *  sim, records, XP and stats all work unchanged; the pro state is kept aside (C.bx630.prev) and put back at the end.
 *  The season goes into your career seasons (BOX row); a box title is a career title. No new storage keys (inside rl_car459).
 */
(function () {
 'use strict';
 const Wn = window, CA = Wn.CAR459;
 if (!CA || !CA.on || Wn.CAR630) return;
 const off = () => !!Wn.__rl_no630car || !Wn.BOX601;
 const L6 = Wn.CAR630 = { err: [], drafts: 0 };
 const keep = (w, e) => { try { L6.err.push(w + ': ' + String(e && e.message || e).slice(0, 120)); if (L6.err.length > 8) L6.err.shift(); } catch (x) {} };
 const ME = CA.ME;
 const P = id => (typeof PP === 'function' ? PP(id) : PLAYERS[id]);
 try { CA.LVN.box = 'BOX'; } catch (e) {}
 const boxIds = () => { try { BOX601.build(); BOX601.reg(true); return BOX601.TEAMS.map(t => t.id); } catch (e) { return []; } };
 const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
 const blank = () => ({ gp: 0, g: 0, a: 0, gb: 0, ct: 0, sv: 0, sa: 0, ga: 0, fow: 0, fot: 0, sh: 0, to: 0, w: 0, l: 0 });
 function rr(teams) {
  const t = teams.slice(); if (t.length % 2) t.push('BYE');
  const n = t.length, out = [];
  for (let r = 0; r < n - 1; r++) { const rd = []; for (let i = 0; i < n / 2; i++) { const a = t[i], b = t[n - 1 - i]; if (a !== 'BYE' && b !== 'BYE') rd.push(r % 2 ? [b, a] : [a, b]); } out.push(rd); t.splice(1, 0, t.pop()); }
  return out;
 }
 // the choice is open: a pro winter (pro season over, contract settled), not done this winter yet
 function canStart() {
  if (off()) return false;
  try { const C = CA.get(); return !!(C && C.stage === 'proEnd' && C.contract && C.contract.done && C.lvl === 'pro' && !(C.bx630 && C.bx630.doneYr === C.yr)); } catch (e) { return false; }
 }
 L6.canStart = canStart;
 // ---------- the BOX DRAFT ----------
 function start() {
  if (!canStart()) return null;
  const C = CA.get(), ids = boxIds(); if (ids.length < 4) return null;
  const pool = [];
  for (const t of BOX601.TEAMS) for (const id of t.roster || []) if (P(id)) pool.push(id);
  const meO = CA.ovrMe ? CA.ovrMe() : 70;
  const str = t => { const r = (BOX601.TEAMS.find(x => x.id === t).roster || []).map(P).filter(Boolean).map(p => p.ovr).sort((a, b) => b - a).slice(0, 12); return r.reduce((a, b) => a + b, 0) / Math.max(1, r.length); };
  const ord = ids.slice().sort((a, b) => str(a) - str(b));   // worst box team picks first
  const val = id => (id === ME ? meO + 3 : P(id).ovr) + Math.random() * 6;   // a pro star is a box prospect too
  const left = pool.concat([ME]), picks = [];
  let mine = null;
  for (let k = 0; k < ord.length * 3 && !mine; k++) {
   const rd = Math.floor(k / ord.length), t = rd % 2 ? ord[ord.length - 1 - k % ord.length] : ord[k % ord.length];
   let bi = 0, bv = -1e9; for (let i = 0; i < left.length; i++) { const v = val(left[i]); if (v > bv) { bv = v; bi = i; } }
   const id = left.splice(bi, 1)[0], p = id === ME ? null : P(id);
   picks.push({ t: t, id: id, n: id === ME ? C.me.n : p.n, pos: id === ME ? C.me.pos : p.pos, ovr: id === ME ? meO : p.ovr, no: k + 1 });
   if (id === ME) mine = { t: t, no: k + 1 };
  }
  if (!mine) {   // nobody took you in 3 rounds: the box team thinnest at your position signs you
   const pos = C.me.pos;
   const t = ord.slice().sort((a, b) => (BOX601.TEAMS.find(x => x.id === a).roster || []).filter(x => P(x) && P(x).pos === pos).length - (BOX601.TEAMS.find(x => x.id === b).roster || []).filter(x => P(x) && P(x).pos === pos).length)[0];
   mine = { t: t, no: 0 };
  }
  const n = ord.length, yr = C.yr;
  C.bx630 = Object.assign({}, C.bx630 || {}, { yr: yr, team: mine.t, no: mine.no, rd: mine.no ? Math.ceil(mine.no / n) : 0, n: n, picks: picks.slice(-14),
   prev: { lvl: C.lvl, team: C.team, stage: C.stage, L: C.L, last: C.last || null } });
  // the box season: you join your box team (you take the spot of its weakest player at your position - the career's own rule)
  C.lvl = 'box'; C.team = mine.t; C.stage = 'box';
  const teams = shuffle(ids.slice()), rounds = rr(teams).slice(0, 8);
  C.L = { lvl: 'box', yr: yr, nm: 'BOX WINTER ' + yr, team: mine.t, teams: teams, rounds: rounds, wk: 0, table: {}, mine: [], st: blank(), phase: 'reg', po: null, poN: 4, poNames: ['SEMIFINAL', 'BOX CHAMPIONSHIP'] };
  for (const t of teams) C.L.table[t] = { w: 0, l: 0, gf: 0, ga: 0 };
  C.last = null;
  try { CA.logE && CA.logE(''); } catch (e) {}
  (C.log = C.log || []).push({ y: yr, s: mine.no ? 'BOX DRAFT: #' + mine.no + ' OVERALL BY ' + CA.tname(mine.t) : 'BOX: SIGNED BY ' + CA.tname(mine.t) });
  CA.save();
  L6.drafts++;
  // the DRAFT NIGHT scene (v579animcar): you walk up in your pro kit, DRAFTED #N OVERALL by the box team
  try { if (mine.no && Wn.AN579 && AN579.playDraft) AN579.playDraft({ team: mine.t, no: mine.no, rd: C.bx630.rd, n: n }, C.bx630.prev.team); } catch (e) { keep('anim', e); }
  try { if (Wn.V17 && V17.toast) V17.toast(mine.no ? 'BOX DRAFT: ' + CA.tname(mine.t) + ' TAKES YOU #' + mine.no : 'BOX: ' + CA.tname(mine.t) + ' SIGNS YOU', '#ff4f5e'); } catch (e) {}
  return C.bx630;
 }
 L6.start = start;
 // ---------- the end of the box winter: back to the pro winter ----------
 CA.boxDone = function () {
  try {
   const C = CA.get(); if (!C || C.stage !== 'box' || !C.L || C.L.phase !== 'done' || !C.bx630 || !C.bx630.prev) return false;
   const L = C.L, champ = L.champ === L.team;
   let fin = ''; try { fin = CA.finText(L); } catch (e) { fin = 'BOX SEASON'; }
   const row = Object.assign({ lvl: 'box', yr: L.yr, nm: L.nm, team: L.team, ovr: CA.ovrMe ? CA.ovrMe() : 0, fin: fin, champ: champ }, L.st);
   (C.seasons = C.seasons || []).push(row);
   if (champ) (C.titles = C.titles || []).push({ lvl: 'box', yr: L.yr, team: L.team, nm: 'BOX CHAMPS' });
   const pv = C.bx630.prev;
   C.lvl = pv.lvl; C.team = pv.team; C.stage = 'proEnd'; C.L = pv.L; C.last = pv.last;
   C.bx630 = { doneYr: C.yr, lastTeam: L.team, lastNo: C.bx630.no, seasons: ((C.bx630 && C.bx630.seasons) || 0) + 1 };
   (C.log = C.log || []).push({ y: C.yr, s: 'BOX WINTER WITH ' + CA.tname(L.team) + ': ' + fin });
   CA.save();
   return true;
  } catch (e) { keep('done', e); return false; }
 };
 // a box winter game is a box game (rink, sprites, rules)
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, home, meta) {
   try { if (!off() && mode === 'career' && meta && meta.car459 && meta.car459.lvl === 'box') { BOX601.reg(true); meta = Object.assign({}, meta, { box601: 1 }); const a = Array.prototype.slice.call(arguments); a[4] = meta; return NG0.apply(this, a); } } catch (e) { keep('ng', e); }
   return NG0.apply(this, arguments);
  };
 } catch (e) { keep('ngdef', e); }
 // box career game: your player starts on the floor. Box lines change one man at a time (v603boxflow), so the opening
 // unit (faceoff man, the two wings = LSM + first middie, first two D) is who plays first - you take your spot in it.
 try {
  const PL0 = CA.play;
  CA.play = function () {
   const r = PL0.apply(this, arguments);
   try {
    const C = CA.get(), G = game;
    if (r && !off() && C && C.stage === 'box' && G && G.box601 && G.lu && G.lu[0]) {
     const lu = G.lu[0], pos = C.me.pos, k = pos === 'D' ? 'D' : (pos === 'A' || pos === 'M') ? 'M' : null;
     if (k && Array.isArray(lu[k]) && lu[k][0] !== ME) {
      const strip = x => x === ME;
      for (const q of ['A', 'M', 'D']) if (Array.isArray(lu[q])) { const i = lu[q].findIndex(strip); if (i >= 0) { lu[q][i] = lu[k][0]; break; } }
      for (const q of ['LSM', 'SSDM', 'SSDM2', 'FO', 'G']) if (lu[q] === ME) lu[q] = lu[k][0];
      lu[k][0] = ME;
      try { const V = V14(G); V.lu0 = [...lu.A, ...lu.M, ...lu.D, lu.LSM, lu.SSDM, lu.SSDM2, lu.FO, lu.G].filter(Boolean); V.uids = null; } catch (e) {}
     }
    }
   } catch (e) { keep('lu', e); }
   return r;
  };
 } catch (e) { keep('playdef', e); }
 // keep box teams resolvable while the winter runs (rosters, badges)
 setInterval(() => { try { const C = CA.get(); if (C && C.stage === 'box') BOX601.reg(true); } catch (e) {} }, 700);
 // ---------- the choice on the pro winter screen ----------
 try {
  const R0 = PANEL_RENDER.car459;
  if (typeof R0 === 'function') PANEL_RENDER.car459 = function () {
   const h = R0.apply(this, arguments);
   try {
    if (canStart() && /CONTRACT|NEXT PRO|CALL/.test(h)) {
     const C = CA.get(), n = C.bx630 && C.bx630.seasons || 0;
     return h + '<div class="box" id="car630" style="border-color:#ff4f5e"><div class="row" style="align-items:center;gap:10px"><div style="flex:1 1 auto"><b style="color:#ff4f5e">WINTER: BOX LAX?</b><div class="note">YOUR CHOICE - PLAY A BOX SEASON THIS WINTER (BOX DRAFT FIRST), THEN COME BACK FOR YOUR NEXT PRO SEASON' + (C.callup ? ' OR THE WORLD GAMES' : '') + '.' + (n ? ' BOX WINTERS PLAYED: ' + n + '.' : '') + '</div></div>' +
      '<button type="button" data-a="car630" data-v="box" class="y">ENTER THE BOX DRAFT</button></div></div>';
    }
   } catch (e) { keep('render', e); }
   return h;
  };
 } catch (e) { keep('renderdef', e); }
 PANEL_ACT.car630 = function (v) {
  if (v === 'box') { const r = start(); if (!r) { try { V17.toast('BOX WINTER NOT AVAILABLE RIGHT NOW', '#ffb14d'); } catch (e) {} } try { panelDirty(); } catch (e) {} }
 };
})();
