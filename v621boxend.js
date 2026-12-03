/* v621boxend.js - BAGGA LAX 1.6 B21 (Friday): BOX SEASON END -> PICK A NEW BOX TEAM + BOX QUICK GAME RETURNS TO THE BOX LOBBY
 * 1) Bug (Charlie, iPhone B18/B19): BOX lobby END SEASON -> YES "did nothing": he stayed on the same box team / season.
 *    Cause: the end itself worked (box602season cleared), but START BOX SEASON (v602boxmenu startOrContinue) builds a new
 *     season straight away with the saved box team (rl_box601.team) - no team select, unlike PRO (seasonSetup) and WORLD
 *     (wgPick). So END -> PLAY gave the same team, week 0, and looked like nothing had ended.
 *    Fix (kill __rl_no621boxend, read live): END SEASON (lobby chip or hub button, both call BOXMENU602.end) -> confirm ->
 *     season cleared -> the BOX team picker opens in SEASON mode ("PICK YOUR BOX SEASON TEAM"): tap any box team = it becomes
 *     your box team and the new box season starts on its hub. START BOX SEASON with no box season opens the same picker.
 *     CONTINUE BOX SEASON is unchanged. BACK leaves the picker (no season made). Field season ('season' key) is never touched.
 * 2) Bug (Charlie): after a BOX QUICK game, MENU landed in the FIELD quick lobby with the last field team.
 *    Cause: box quick games are mode 'quick' (BOX601.start -> newGame meta.box601), and the game's MENU path goes back to the
 *     quick lobby page; nothing sent box games to the box lobby.
 *    Fix (kill __rl_no621boxret, read live): when a finished box quick game goes back to the menu, the lobby switches to the BOX
 *     lobby (BOX mode picked) and the box team you played as becomes the box lobby's team (rl_box601.team, same key as BOX
 *     TEAMS). Field quick, card-team, online, practice and season games are not touched.
 * Wraps render / hit (during the picker frame only) / menuBars / BOXMENU602.end. No new storage keys, ids or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXEND621 || !Wn.BOXMENU602 || !Wn.BOX601) return;
 const L = Wn.BOXEND621 = { err: [], picks: 0, opens: 0, rets: 0 };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const offE = () => !!(Wn.__rl_no621boxend || Wn.__rl_v124gb);
 const offR = () => !!(Wn.__rl_no621boxret || Wn.__rl_v124gb);
 const isBoxId = id => { try { return BOX601.TEAMS.some(t => t.id === id); } catch (e) { return false; } };
 const setTeam = id => { try { LS.set('box601', Object.assign({}, LS.get('box601', {}) || {}, { team: id })); } catch (e) { fail('team', e); } };
 let pickS = false;   // the box picker is up in SEASON mode
 function openSeasonPick() {
  if (offE()) return false;
  pickS = true; L.opens++;
  try { BOX601.build(); BOX601.reg(true); } catch (e) {}
  BOX601.openPick();
  return true;
 }
 L.open = openSeasonPick;
 function pickTeam(id) {
  pickS = false; L.picks++;
  try { SFX.tap && SFX.tap(); } catch (e) {}
  setTeam(id);
  try { BOXMENU602.start(); } catch (e) { fail('start', e); }
 }
 // 1a) END SEASON (both callers: v605uiend hub + v609lobby chip) -> picker after they have gone back to the box lobby
 const END0 = BOXMENU602.end;
 BOXMENU602.end = function () {
  const had = !!BOXMENU602.season();
  const r = END0.apply(this, arguments);
  try { if (!offE() && had && !BOXMENU602.season()) setTimeout(() => { try { if (!BOXMENU602.season()) openSeasonPick(); } catch (e) { fail('open', e); } }, 0); } catch (e) { fail('end', e); }
  return r;
 };
 // 1b) START BOX SEASON with no box season = the picker
 try {
  const MB0 = Wn.menuBars;
  Wn.menuBars = function () {
   const rows = MB0.apply(this, arguments);
   try {
    if (!offE() && Array.isArray(rows) && !BOXMENU602.season()) for (const r of rows) for (const e of r || []) if (e && e.box601L && /^START BOX SEASON$/.test(e.label || '')) e.fn = openSeasonPick;
   } catch (e) { fail('bars', e); }
   return rows;
  };
 } catch (e) { fail('mb', e); }
 // 1c) the picker in SEASON mode: team tap = pickTeam, header says so, no stale "YOU" / opponent line
 // 2) finished box quick game -> box lobby with that box team
 function boxBack() {
  const G = game;
  if (!G || !G.box601 || G.mode !== 'quick' || !G.over || G.__ret621 || screen !== 'menu') return;
  G.__ret621 = 1; L.rets++;
  if (isBoxId(G.user)) setTeam(G.user);
  try { LOB604.goLobby('box601'); } catch (e) { try { BOX601.openLobby(); } catch (x) { fail('lobby', x); } }
  try { if (Wn.LOBBY609) { LOBBY609.S.mode = 'box'; LOBBY609.S.list = false; LOBBY609.S.ask = false; } } catch (e) {}
  try { panelDirty(); } catch (e) {}
 }
 const R0 = Wn.render;
 Wn.render = function () {
  try { if (!offR()) boxBack(); } catch (e) { fail('ret', e); }
  let on = false;
  try { if (screen !== 'box601' || offE()) pickS = false; on = pickS; } catch (e) {}
  if (!on) return R0.apply(this, arguments);
  const h0 = Wn.hit, t0 = Wn.text;
  Wn.hit = function (key, x, y, w, h, fn, label) {
   const m = /^BOX601 (\S+)$/.exec(key || '');
   if (m && isBoxId(m[1])) { const id = m[1]; return h0.call(this, key, x, y, w, h, () => pickTeam(id), label); }
   return h0.apply(this, arguments);
  };
  Wn.text = function (s) { if (s === 'YOU' || / - NOW PICK YOUR OPPONENT$/.test(s) || s === 'BOX LAX - 5 ON 5 + GOALIES') return; return t0.apply(this, arguments); };
  let r;
  try { r = R0.apply(this, arguments); } finally { Wn.hit = h0; Wn.text = t0; }
  try { if (screen === 'box601') text('FOR YOUR NEW BOX SEASON', W / 2, 16, 1, '#ffe14d', 'center'); } catch (e) { fail('head', e); }
  return r;
 };
})();
