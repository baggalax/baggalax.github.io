/* v622boxret.js - BAGGA LAX 1.6 B22 (Friday): BOX QUICK -> ALWAYS BACK TO THE BOX LOBBY WITH THAT BOX TEAM
 * Bug (Charlie, iPhone B21): after a BOX quick game - or after picking a box team in the box quick picker and backing out -
 *  he landed in the FIELD quick lobby with his old field team.
 * Cause: box quick games are mode 'quick' and every way out (pregame BACK, pause QUIT, final whistle buttons, results /
 *  COLLECT screens, rematch, picker BACK) goes to the quick lobby page. B21's v621boxend boxBack() only caught one of them
 *  (game.over + screen 'menu' at render with the game object still there).
 * Fix (kill __rl_no622boxret, read live): a "box return" mark is set when (a) a team is picked in a box quick picker
 *  (PLAY > BOX = v609flow 'flow609q': PICK YOUR TEAM sets rl_box601.team at once, like qt26 does for the field quick team;
 *  the box lobby's own picker v601box already writes it) or (b) a box quick
 *  game starts (newGame mode 'quick' + box: user = a box team -> it becomes the box lobby team; a box card team keeps the
 *  lobby team). Kept in memory + sessionStorage. The FIRST arrival at the quick lobby / old PLAY page after that, by any
 *  route, opens the BOX lobby instead; the mark is then cleared. Arriving at the box lobby, any other lobby / season hub,
 *  or starting a field quick (or any other) game clears it, so field quick games still go back to the field lobby.
 * Also (kill __rl_no622again): PLAY AGAIN after a box quick game started a FIELD game with the two box teams (no meta) and
 *  overwrote the field quick team; it now replays the box game (meta.box601) and keeps the field quick keys.
 * No new localStorage keys (rl_box601.team is the existing box lobby team), ids or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXRET622 || !Wn.BOX601 || typeof Wn.newGame !== 'function') return;
 const SK = 'rl_boxret622';
 const L = Wn.BOXRET622 = { err: [], marks: 0, rets: 0, clears: 0, mark: null };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(Wn.__rl_no622boxret || Wn.__rl_v124gb || !BOX601.on || !BOX601.on());
 const isBoxId = id => { try { return BOX601.TEAMS.some(t => t.id === id); } catch (e) { return false; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const save = () => { try { if (L.mark) sessionStorage.setItem(SK, JSON.stringify(L.mark)); else sessionStorage.removeItem(SK); } catch (e) {} };
 try { const v = JSON.parse(sessionStorage.getItem(SK) || 'null'); if (v && typeof v === 'object') L.mark = v; } catch (e) {}
 function setTeam(id) { try { LS.set('box601', Object.assign({}, LS.get('box601', {}) || {}, { team: id })); } catch (e) { fail('team', e); } }
 function mark(team, why) { L.mark = { t: team || null, w: why, at: Date.now() }; L.marks++; save(); }
 function clear() { if (!L.mark) return; L.mark = null; L.clears++; save(); }
 L.clear = clear;
 // (b) game start: box quick = mark (+ the box team becomes the box lobby team); any other game = clear
 const NG0 = Wn.newGame;
 Wn.newGame = function (user, opp, mode, userHome, meta) {
  // PLAY AGAIN after a box quick game (game.js final screen: newGame(G.user, G.opp, 'quick', G.userHome) - no meta) made a FIELD
  // game with the two box teams and wrote the box team into the field quick team (qteam16). Same teams again = a box game again,
  // the field quick keys kept, like BOX601.start does.
  let keep = null;
  try {
   const P = typeof game !== 'undefined' ? game : null;
   if (!off() && !Wn.__rl_no622again && mode === 'quick' && !meta && P && P.box601 && P.mode === 'quick' && !(P.meta && (P.meta.online || P.meta.ll15)) && P.user === user && P.opp === opp) {
    meta = { box601: 1, label: 'BOX LAX' };
    keep = {}; for (const k of ['qteam16', 'qplay26', 'team']) keep[k] = LS.get(k, null);
    try { BOX601.build(); BOX601.reg(true); } catch (e) {}
    L.again = (L.again || 0) + 1;
   }
  } catch (e) { fail('again', e); }
  const r = NG0.call(this, user, opp, mode, userHome, meta);
  if (keep) { try { for (const k in keep) { if (keep[k] == null) (LS.del ? LS.del(k) : LS.set(k, null)); else LS.set(k, keep[k]); } } catch (e) { fail('keep', e); } }
  try {
   if (!off()) {
    const G = game;
    const box = !!((meta && meta.box601) || (G && G.box601)) && !(meta && (meta.pm609 || meta.tut));
    if (mode === 'quick' && box && !(G && G.pm609)) { if (isBoxId(user)) setTeam(user); mark(isBoxId(user) ? user : BOX601.myTeam(), 'game'); }
    else clear();
   }
  } catch (e) { fail('ng', e); }
  return r;
 };
 // (a) box quick picker: a team tap updates the box lobby team (v601box pick -> setMyTeam), like the field quick picker
 const H0 = Wn.hit;
 Wn.hit = function (key, x, y, w, h, fn, label) {
  try {
   if (!off() && typeof fn === 'function' && scr() === 'box601' && /^BOX601 \S+$/.test(key || '')) {
    const f0 = fn;
    fn = function () { const res = f0.apply(this, arguments); try { if (scr() === 'box601' && BOX601.myTeam()) mark(BOX601.myTeam(), 'pick'); } catch (e) { fail('pick', e); } return res; };
   }
  } catch (e) { fail('hit', e); }
  return H0.call(this, key, x, y, w, h, fn, label);
 };
 // first arrival at the quick lobby / PLAY page after the mark -> the box lobby
 function goBox() {
  L.rets++;
  const t = L.mark && L.mark.t; clear();
  if (t && isBoxId(t)) setTeam(t);
  try { LOB604.goLobby('box601'); } catch (e) { try { BOX601.openLobby(); } catch (x) { fail('lobby', x); } }
  try { if (Wn.LOBBY609) { LOBBY609.S.mode = 'box'; LOBBY609.S.list = false; LOBBY609.S.ask = false; } } catch (e) {}
  try { panelDirty(); } catch (e) {}
 }
 function qpick() {   // v609flow box quick picker (PLAY > BOX): PICK YOUR TEAM tap = the box lobby team, like qt26 for field
  if (scr() !== 'flow609q' || !Wn.FLOW609) return;
  const Q = FLOW609.S && FLOW609.S.bq, id = Q && Q.mine;
  if (!id || (L.mark && L.mark.t === id && L.mark.w === 'pick')) return;
  if (isBoxId(id)) setTeam(id);
  mark(id, 'pick');
 }
 function check() {
  if (off()) return;
  try { qpick(); } catch (e) { fail('qpick', e); }
  if (!L.mark) return;
  const s = scr();
  if (s === 'flow609q') return;
  if (s === 'season') { clear(); return; }   // a box SEASON was started from the picker
  if (s !== 'menu' || !Wn.M37) return;
  const p = M37.page;
  if (p === 'quick' || p === 'play') goBox();
  else if (p === 'box601' || p === 'season' || p === 'world' || p === 'college') clear();
 }
 L.check = check;
 const R0 = Wn.render;
 Wn.render = function () {
  try { check(); } catch (e) { fail('chk', e); }
  return R0.apply(this, arguments);
 };
})();
