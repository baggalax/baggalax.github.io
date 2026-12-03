/* v631gfix8.js - BAGGA LAX 1.6 B30 (Friday): BOX QUICK PLAY LOBBY. Load after v631gfix7.js (late loader list in v361p.js).
 * Bug (Charlie, phone recording): with a box SEASON running (BUFFALO 2027), he played / picked box QUICK games (his card team
 *  YH with Clause, BUFFALO v PHILADELPHIA ...). Back on the lobby it was always the box SEASON lobby (BUFFALO, PLAY BOX -
 *  CONTINUE SEASON / END SEASON), never the team he picked.
 * Cause: the box lobby (page box601) has only one mode, 'box' = the box season: after any box game v622boxret sends you to
 *  it, its PLAY line says CONTINUE SEASON while a box season exists, and the lobby team is the box season's team.
 * Fix (kill __rl_no631bq, read live): the box lobby remembers how you last played box.
 *  - A box QUICK game (any team: real, N/A, box card team; also when you back out of GET READY) = box QUICK PLAY: the box lobby
 *    shows that team (hero, bench, players incl. Clause / new cards) and its PLAY button says PLAY BOX - QUICK GAME (it opens
 *    the box quick picker with your team picked: you choose the opponent). No END SEASON chip there.
 *  - Picking BOX in PICK A MODE, or starting / continuing the box season = box SEASON again: the season lobby, on the box
 *    season's own team (it showed the last box team picked anywhere).
 *  - The season save (rl_box602season) is never touched. New local key: rlx_bq631 (the last box quick team, this phone).
 * 2) BOX SEASON: INCLUDE N/A TEAMS? (kill __rl_no631bxna). Like the pro season setup: NEW BOX SEASON gets an INCLUDE N/A TEAMS?
 *    YES / NO row (default NO). YES = the box N/A teams (GARDEN CITY GINGERBREADS, SANTA FE ELVES, any later X631.TM team)
 *    join the season: schedule (same round robin, same week cap), standings, rosters + lineups, and one can be your team.
 *    NO = the regular box teams only (as before). Franchise / career box seasons don't use this screen (unchanged).
 * 3) BEARD GUARD = A THROAT GUARD (kill __rl_no631bgthr, read at load: back to a collar). It sits in the throat slot (THROAT
 *    GUARDS row of the COLLAR picker), goalies only, the legendary guard's neck-shot cut (-85%, v601neck), AUTO BEST treats it
 *    like the other guards; on the goalie it is still drawn as the white beard (no plate). Saves: a Beard Guard in a collar
 *    slot moves to the throat slot; one on a skater comes off (back in the locker). Nicholas Clause keeps his (throat).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X631G8 || Wn.__rl_no631 || Wn.__rl_v124gb || !Wn.BOX601) return;
 const LOG = { err: 0, errs: [], set: [], clr: [], draws: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(Wn.__rl_no631bq || Wn.__rl_no631);
 const KEY = 'rlx_bq631';
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const get = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.t ? v.t : null; } catch (e) { return null; } };
 const set = t => { try { if (t) localStorage.setItem(KEY, JSON.stringify({ t: t, at: Date.now() })); else localStorage.removeItem(KEY); } catch (e) {} (t ? LOG.set : LOG.clr).push(t || SCR()); };
 const known = t => { try { return !!t && (!!(typeof SZ_REG !== 'undefined' && SZ_REG[t]) || !!(typeof GH_REG !== 'undefined' && GH_REG[t]) || BOX601.TEAMS.some(x => x.id === t)); } catch (e) { return false; } };
 function team() {   // the box quick team, made ready to show
  if (off()) return null;
  const t = get(); if (!t) return null;
  try { BOX601.build(); BOX601.reg(true); } catch (e) {}
  try { if (Wn.X631 && X631.TM && X631.TM[t]) { X631.sync(); if (GH_REG[t] !== X631.TM[t]) GH_REG[t] = X631.TM[t]; } } catch (e) {}
  try { if (/^SZ0X/.test(t) && Wn.BCT612 && BCT612.reg && !SZ_REG[t]) BCT612.reg(); } catch (e) {}
  return known(t) ? t : null;
 }
 const boxPage = () => { try { return SCR() === 'menu' && Wn.M37 && M37.page === 'box601'; } catch (e) { return false; } };
 const quickOn = () => boxPage() && !!team();
 Wn.X631G8 = { LOG, get, set, team, quickOn };

 // 1) a box quick game = box quick play on that team
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, home, meta) {
   const r = NG0.apply(this, arguments);
   try { if (!off() && mode === 'quick' && meta && meta.box601 && !meta.pm609 && !meta.tut && !meta.online && user) set(user); } catch (e) { fail('ng', e); }
   return r;
  };
 } catch (e) { fail('ngw', e); }
 // 2) box season again: BOX in PICK A MODE, START / CONTINUE BOX SEASON
 try {
  const H0 = Wn.hit;
  Wn.hit = function (key, x, y, w, h, fn, label) {
   try { if (typeof fn === 'function' && key === 'LOB609 MODE box') { const f0 = fn; fn = function () { if (!off()) set(null); return f0.apply(this, arguments); }; } } catch (e) {}
   return H0.call(this, key, x, y, w, h, fn, label);
  };
 } catch (e) { fail('hit', e); }
 try {
  if (Wn.BOXMENU602 && typeof BOXMENU602.start === 'function') { const S0 = BOXMENU602.start; BOXMENU602.start = function () { if (!off()) set(null); return S0.apply(this, arguments); }; }
 } catch (e) { fail('start', e); }
 // 3) the box lobby in quick play: its team, its PLAY line, no END SEASON
 let drawing = false;
 try {
  const LT0 = Wn.lobbyTeam;
  if (typeof LT0 === 'function') Wn.lobbyTeam = function () {
   try {
    if (quickOn()) return team();
    // season lobby (no box quick team): the box season's own team (was: the last box team picked anywhere)
    if (!off() && boxPage() && !get() && Wn.BOXMENU602) { const Sz = BOXMENU602.season(); if (Sz && Sz.team && known(Sz.team)) return Sz.team; }
   } catch (e) {}
   return LT0.apply(this, arguments);
  };
  const LS0 = Wn.lobbySrc;
  if (typeof LS0 === 'function') Wn.lobbySrc = function () { try { if (quickOn()) return 'real'; } catch (e) {} return LS0.apply(this, arguments); };
  const DM0 = Wn.drawMenu;
  if (typeof DM0 === 'function') Wn.drawMenu = function () { const q = quickOn(); if (q) LOG.draws++; drawing = q; try { return DM0.apply(this, arguments); } finally { drawing = false; } };
  if (Wn.BOXMENU602 && typeof BOXMENU602.season === 'function') { const SE0 = BOXMENU602.season; BOXMENU602.season = function () { if (drawing && !off()) return null; return SE0.apply(this, arguments); }; }
 } catch (e) { fail('lobby', e); }
 function goQuick() {
  const t = team();
  try { if (Wn.FLOW609 && FLOW609.S) { FLOW609.S.bq = { mine: t || null }; screen = 'flow609q'; try { panelDirty(); } catch (e) {} return; } } catch (e) { fail('go', e); }
  try { BOX601.openPick(); } catch (e) {}
 }
 try {
  if (Wn.LOB612 && typeof LOB612.mode === 'function') {
   const M0 = LOB612.mode;
   LOB612.mode = function (m) {
    try { if (m && m.k === 'box' && quickOn()) return { page: 'box601', start: goQuick, sub: () => 'QUICK GAME' }; } catch (e) {}
    return M0.apply(this, arguments);
   };
  }
 } catch (e) { fail('mode', e); }
 /* ---------- box season: INCLUDE N/A TEAMS? ---------- */
 const offNA = () => !!(Wn.__rl_no631bxna || Wn.__rl_no631 || !Wn.X631 || !X631.TM);
 const NA = { on: false, pend: false, me: null };
 const naIds = () => { try { return Object.keys(X631.TM).filter(t => X631.TM[t] && (X631.TM[t].roster || []).length); } catch (e) { return []; } };
 const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 const bt = (lab, v, cls) => '<button type="button" data-a="bxss622" data-v="' + esc(v) + '" class="' + cls + '" aria-label="' + esc(lab) + '">' + esc(lab) + '</button>';
 try {
  const R0 = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.bxss622;
  if (typeof R0 === 'function') PANEL_RENDER.bxss622 = function () {
   let h = R0.apply(this, arguments);
   try {
    if (offNA() || !naIds().length) return h;
    const nm = naIds().map(t => String(X631.TM[t].name || t).toUpperCase()).join(' + ');
    const row = '<div class="row" id="bxss631na"><span class="note" style="align-self:center">INCLUDE N/A TEAMS?</span>' + bt('YES', 'na631:1', NA.on ? 'y' : 'd') + bt('NO', 'na631:0', !NA.on ? 'y' : 'd') +
     '<span class="note" style="align-self:center">' + esc(nm) + '</span></div>';
    if (h.indexOf('id="bxss622pick"') >= 0) {
     h = h.replace('<div class="row" id="bxss622pick">', row + '<div class="row" id="bxss622pick">');
     if (NA.on) h = h.replace(/(\d+) TEAMS: /, (m, n) => (+n + naIds().length) + ' TEAMS: ').replace(/ BOX TEAMS([^.<]*)\. /, (m, a) => ' BOX TEAMS' + a + ' + ' + naIds().length + ' N/A TEAMS. ');
    }
    if (NA.on && h.indexOf('id="bxss622team"') >= 0) {   // the N/A teams you put in can be your team too
     const tiles = naIds().map(t => { let src = ''; try { src = badgeUrl(T(t)); } catch (e) {} const tm = X631.TM[t];
      return '<button type="button" data-a="bxss622" data-v="me631:' + esc(t) + '" class="pt35" aria-label="' + esc(tm.name) + '" style="--ac35:' + esc(tm.c1 || '#888') + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '<span>' + esc(String(tm.name).toUpperCase()) + '</span></button>'; }).join('');
     h = h.replace(/(<div class="bx630"><div class="gr">|<div class="row" style="flex-wrap:wrap">)/, '$1' + tiles);
    }
   } catch (e) { fail('na render', e); }
   return h;
  };
  const A0 = typeof PANEL_ACT !== 'undefined' && PANEL_ACT.bxss622;
  if (typeof A0 === 'function') PANEL_ACT.bxss622 = function (v) {
   const sv = String(v || '');
   if (/^na631:/.test(sv)) { NA.on = sv.slice(6) === '1'; try { panelDirty(); } catch (e) {} return; }
   if (/^me631:/.test(sv)) {   // an N/A team as your team: the normal path (any box team as "me"), then it becomes yours
    NA.me = sv.slice(6); NA.pend = true;
    try { X631.sync(); if (GH_REG[NA.me] !== X631.TM[NA.me]) GH_REG[NA.me] = X631.TM[NA.me]; } catch (e) {}
    return A0.call(this, 'me:' + BOX601.TEAMS[0].id);
   }
   if (/^me:/.test(sv)) { NA.pend = NA.on; NA.me = null; }
   return A0.apply(this, arguments);
  };
 } catch (e) { fail('na wrap', e); }
 function schedule(ids, cap) {
  ids = ids.slice(); if (ids.length % 2) ids.push('BYE');
  const n = ids.length, rounds = [], arr = ids.slice();
  for (let r = 0; r < n - 1; r++) { const gm = []; for (let i = 0; i < n / 2; i++) gm.push(r % 2 ? [arr[n - 1 - i], arr[i]] : [arr[i], arr[n - 1 - i]]); rounds.push(gm); arr.splice(1, 0, arr.pop()); }
  rounds.length = Math.min(rounds.length, cap);
  return rounds;
 }
 function addNA(Sz) {
  const add = naIds().filter(t => Sz.teams.indexOf(t) < 0);
  try { X631.buildPlayers(); } catch (e) {}
  if (NA.me) Sz.team = NA.me;
  const order = [Sz.team].concat(Sz.teams.concat(add).filter(t => t !== Sz.team).sort(() => Math.random() - .5));
  Sz.teams = order; Sz.rounds = schedule(order, typeof SEASON_GAMES === 'number' ? SEASON_GAMES : 11); Sz.week = 0;
  for (const t of add) {
   Sz.table[t] = Sz.table[t] || { w: 0, l: 0, gf: 0, ga: 0 };
   const r = ((X631.TM[t] && X631.TM[t].roster) || []).filter(p => typeof PP === 'function' ? PP(p) : PLAYERS[p]);
   Sz.rosters[t] = r.slice(); try { Sz.lineups[t] = autoLineup(Sz.rosters[t]); } catch (e) { fail('lu', e); }
  }
  if (Sz.bx622) Sz.bx622.n = order.length;
  Sz.na631 = add.slice();
  // the box DRAFT (v630safe) was set up before: N/A teams keep their own players (like card teams); an N/A team as YOUR
  // team = the CPU box teams draft now (as for a card team)
  if (Sz.draft && Sz.draft.rosters) {
   for (const t of add) Sz.draft.rosters[t] = (Sz.rosters[t] || []).slice();
   if (NA.me) { Sz.draft.user = NA.me; try { if (typeof finishDraft === 'function') setTimeout(() => { try { if (season === Sz && Sz.draft) { finishDraft(Sz); panelDirty(); } } catch (e) { fail('fd', e); } }, 0); } catch (e) {} }
  }
  try { X631.sync(); } catch (e) {}
  return true;
 }
 try {   // right after v622bxsetup's make() saves the new season (it always ends with LS.set('season', Sz))
  const set0 = LS.set;
  LS.set = function (k, v) {
   try {
    if (k === 'season' && NA.pend && v && v.box602 && v.bx622 && !offNA()) { NA.pend = false; addNA(v); LOG.na = (v.na631 || []).join(',') + ' me ' + v.team; NA.me = null; }
   } catch (e) { fail('na make', e); }
   return set0.apply(this, arguments);
  };
 } catch (e) { fail('ls', e); }
 Wn.X631G8.NA = NA;
 /* ---------- the Beard Guard is a throat guard: saves move it (collar -> throat slot); skaters' come off ---------- */
 const BEARD = 'collar_x631beard';
 function migBeard() {
  if (Wn.__rl_no631bgthr || Wn.__rl_no631 || !Wn.V17 || !V17.ST) return 0;
  const S = V17.ST(); if (!S) return 0;
  let n = 0;
  const one = E => {
   if (!E || typeof E !== 'object') return;
   for (const pid of Object.keys(E)) {
    const e = E[pid]; if (!e || typeof e !== 'object') continue;
    if (e.collar !== BEARD && e.throat !== BEARD) continue;
    const p = typeof PP === 'function' ? PP(pid) : PLAYERS[pid];
    if (!p) continue;
    const o = Object.assign({}, e);
    if (o.collar === BEARD) { delete o.collar; if (p.pos === 'G' && !o.throat) o.throat = BEARD; }
    if (o.throat === BEARD && p.pos !== 'G') delete o.throat;   // guards are goalies only (back in your locker, free)
    if (JSON.stringify(o) !== JSON.stringify(e)) { E[pid] = o; n++; }
   }
  };
  one(S.equip); one(S.mequip); one(S.wequip);
  for (const k in (S.tequip || {})) one(S.tequip[k]);
  try { if (Wn.V28 && V28.cardStore) one(V28.cardStore()); } catch (e) {}
  try { if (Wn.V28 && V28.c28) one(V28.c28()); } catch (e) {}
  if (n) { try { V17.save(); } catch (e) {} try { if (Wn.V28 && V28.save) V28.save(); } catch (e) {} }
  LOG.bgMoved = (LOG.bgMoved | 0) + n;
  return n;
 }
 Wn.X631G8.migBeard = migBeard;
 setTimeout(migBeard, 1500); setTimeout(migBeard, 4000);
 setInterval(() => { try { if (typeof screen !== 'undefined' && screen === 'menu') migBeard(); } catch (e) {} }, 5000);
 /* ---------- uniform detail (N/A kits: Gingerbreads, Elves ...) on dodges and every draw12ns path ---------- */
 // Bug (Charlie): a Gingerbread player DODGING lost the icing / gumdrops (plain brown kit). Cause: dodge / move frames go
 //  through game.js draw12ns, which rasters a player with no items itself (palette + uniform mask only) and never runs
 //  RL12.g27 (the per-pixel kit detail RL12.draw and the gear bake use); its cache key also ignores the kit's g27, so two
 //  kits with the same colours shared a picture. Fix (kill __rl_no631g27): for a g27 kit the call takes the game's own
 //  gear path (V17.draw12nsGear -> bakeGear, which applies g27, no stick, same position) with an empty item set for that
 //  one call. Frames, box mapping, timing unchanged.
 try {
  const D0 = Wn.draw12ns;
  if (typeof D0 === 'function') Wn.draw12ns = function (name, x, y, kit) {
   const p = Wn.__v17p, G = (() => { try { return game; } catch (e) { return null; } })();
   if (Wn.__rl_no631g27 || Wn.__rl_no631 || !kit || !kit.g27 || !p || !p.pl || !G || !Wn.V17 || !V17.heroGear) return D0.apply(this, arguments);
   const pid = p.pl.id;
   let made = null, had = null;
   try {
    if (!G.g17) { made = { gear: {} }; G.g17 = made; }
    if (!G.g17.gear[pid]) { had = G.g17; G.g17.gear[pid] = {}; }
   } catch (e) {}
   LOG.g27 = (LOG.g27 | 0) + 1;
   try { return D0.apply(this, arguments); }
   finally { try { if (had) delete had.gear[pid]; if (made && G.g17 === made) G.g17 = null; } catch (e) {} }
  };
 } catch (e) { fail('g27', e); }
})();
