/* v609flow.js - BAGGA LAX 1.6 B9 (Friday): MODE LOBBY FLOW (career lobby, practice / playmaker per mode, quick FIELD / BOX,
 * TEAMS + RATINGS per mode). Kill switch (all): window.__rl_no609flow. Parts:
 *  __rl_no609flowcar  CAREER lobby. Bug: picking CAREER kept the quick team in the locker scene and PLAY opened the old
 *                     career hub. Cause: v609lobby keeps the current page for ULTIMATE / FRANCHISE / CAREER (no lobby page
 *                     of their own) and runs the old PICK A MODE path. Fix: while the CAREER mode is picked, the locker scene
 *                     (lobbyTeam / lobbyIds / lobbySrc / homeQuick16 / qTeam16 / qsz286 / homeWorld, the same hooks v525's
 *                     franchise lobby uses) shows your career team with your career player as the hero (CAR459-ME first),
 *                     on the field locker scene. PLAY = CONTINUE CAREER: plays your next career game (CAR459.play, the hub's
 *                     own PLAY GAME). Only a career decision (signing day, draft, contract, call-up, end of a level) or a
 *                     new career opens the career screen for that step. Career has no END SEASON (one career, no seasons to
 *                     drop). Gear on the career card: the other Friday (v609items / v609slots / v609gear).
 *  __rl_no609flowprac PRACTICE + PLAYMAKER use the lobby's own team. Bug: box practice used a field team on the field,
 *                     box playmaker had no team, ULTIMATE / FRANCHISE / CAREER used the quick team. Cause: practice18 picks
 *                     its team from the HOME context (quick / world), which these lobbies never set. Fix: the practice team
 *                     list starts with your team for that mode (BOX: your box team, ULTIMATE: your tournament team,
 *                     FRANCHISE: your franchise slot FM6U, CAREER: your career team C459U); a box team's practice is started
 *                     as a box game (box rink, box sprites, goalie, gear and rules: newGame meta.box601, the box mode's own
 *                     switch) against another box team. Quick / Pro / World / College keep their own (already right) path.
 *  __rl_no609flowpmbox BOX PLAYMAKER on the box rink (box geometry, rink art, box sprites + goalie, pieces kept inside
 *                     the boards). See the BOX PLAYMAKER block.
 *  __rl_no609flowq    QUICK GAME: PLAY asks FIELD or BOX first. FIELD = the quick team select as before. BOX = the same team
 *                     select look (teamGrid) with every box team, you pick both sides, then a box quick game (BOX601.start).
 *  __rl_no609flowtr   TEAMS + RATINGS in every lobby opens the game's own TEAMS + ROSTERS screen (team browser) on the
 *                     lobby's tab: box -> BOX, pro / quick / online / ultimate / franchise -> PRO, world -> WORLD,
 *                     college -> COLLEGE, career -> its level. The browser gets a BOX tab (every box team, tap = roster +
 *                     ratings). BACK returns to the same lobby; the browser's tab choice is put back afterwards.
 * No ids, rl_* storage keys or net messages change. Wraps globals only (render, drawMenu, drawPickTeam, newGame and the
 * lobby team hooks).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FLOW609) return;
 const off = () => !!(Wn.__rl_no609flow || Wn.__rl_v124gb);
 const kill = p => off() || !!Wn['__rl_no609flow' + p];
 const LOG = { err: 0, lastErr: null, prac: [], pm: [], tr: [], car: [], q: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v609flow', w, e); } catch (x) {} };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const S = { pt: null, pmBox: false, box: false, league: false, bq: null, keep: null };
 Wn.FLOW609 = { LOG: LOG, S: S };
 const LOBBY = ['quick', 'season', 'world', 'college', 'box601'];
 const PAGEK = { quick: 'quick', season: 'season', world: 'world', box601: 'box', college: 'college' };
 const inLobby = () => { try { return scr() === 'menu' && !!Wn.M37 && LOBBY.indexOf(M37.page) >= 0 && !!Wn.LOB604; } catch (e) { return false; } };
 const L9 = () => Wn.LOBBY609 && LOBBY609.S;
 function modeK() { const s = L9(); if (s && s.mode) return s.mode; try { return PAGEK[M37.page] || null; } catch (e) { return null; } }
 const say = s => { try { menuMsg = { s: s, t: 2.2 }; SFX.bad && SFX.bad(); } catch (e) {} };
 const BOXT = () => (Wn.BOX601 && BOX601.TEAMS) || [];
 const isBoxId = id => BOXT().some(t => t.id === id);
 function boxReg() { try { if (Wn.BOX601 && BOX601.on()) { BOX601.build(); BOX601.reg(true); return true; } } catch (e) { fail('boxreg', e); } return false; }

 /* ---------- your team for each mode ---------- */
 const CA = () => (Wn.CAR459 && CAR459.on && !CAR459.OFF() ? CAR459 : null);
 let carAt = 0, carKey = '';
 function career() { try { const C = CA() && CAR459.get(); return C && C.team && C.stage !== 'done' ? C : null; } catch (e) { return null; } }
 function carTeam() {   // the career team as the game's own career slot C459U (CAR459.regGameTeams = what a career game uses)
  const C = career(); if (!C) return null;
  try {
   const cur = SZ_REG.C459U, t = performance.now(), key = C.id + ':' + C.team + ':' + C.lvl + ':' + C.stage;
   if (typeof game !== 'undefined' && game && game.car459 && !game.over) return cur ? 'C459U' : null;   // a career game owns the slot
   if (cur && cur.car459 === C.team && key === carKey && t - carAt < 1500) return 'C459U';
   carAt = t; carKey = key;
   let opp = null; try { const nx = CAR459.myGame(); opp = nx && !nx.bye ? nx.opp : null; } catch (e) {}
   if (!opp) opp = ((C.L && C.L.teams) || []).find(x => x !== C.team) || C.team;
   CAR459.regGameTeams(C.team, opp);
   const u = SZ_REG.C459U;
   return u && (u.roster || []).some(id => PP(id)) ? 'C459U' : null;
  } catch (e) { fail('carTeam', e); return null; }
 }
 function franTeam() {   // v525's franchise slot FM6U (its own lobbyTeam hook, read as if the FRANCHISE page were up)
  try {
   if (!Wn.FM460 || !FM460.get || !FM460.get() || !FM460.get().team) return null;
   const p0 = M37.page, s0 = screen; let r = null;
   try { M37.page = 'fr525'; screen = 'menu'; r = lobbyTeam(); } finally { M37.page = p0; screen = s0; }
   return r && SZ_REG[r] ? r : null;
  } catch (e) { fail('fran', e); return null; }
 }
 function ultTeam() { try { const U = Wn.COL25 && COL25.ucur && COL25.ucur(); return U && U.team && U.phase !== 'done' && T(U.team) ? U.team : null; } catch (e) { return null; } }
 function boxTeam() { try { if (!boxReg()) return null; const t = BOX601.myTeam(); return t && isBoxId(t) ? t : null; } catch (e) { return null; } }
 // only the lobbies whose own path was wrong get a team here (quick / pro / world / college keep their path)
 function teamOf(k) {
  if (k === 'box') return boxTeam();
  if (k === 'ult') return ultTeam();
  if (k === 'fran') return franTeam();
  if (k === 'car') return carTeam();
  return undefined;
 }
 const NONE = { box: 'PICK YOUR BOX TEAM FIRST - TAP PLAY', ult: 'START AN ULTIMATE FIRST - TAP PLAY', fran: 'START A FRANCHISE FIRST - TAP PLAY', car: 'START A CAREER FIRST - TAP PLAY' };

 /* ---------- lobby team hooks (career scene + practice team) ---------- */
 const carScene = () => { try { return !kill('car') && inLobby() && L9() && L9().mode === 'car' && !L9().list; } catch (e) { return false; } };
 const pracG = () => { try { return typeof game !== 'undefined' && !!game && !!game.practice; } catch (e) { return false; } };
 const ptOn = () => !!S.pt && !kill('prac') && (/^prac/.test(scr()) || pracG());
 function carIds() {
  const s = carTeam(); if (!s) return null;
  const ME = CAR459.ME, ids = (SZ_REG[s].roster || []).filter(id => PP(id));
  if (!ids.length) return null;
  return ids.slice().sort((a, b) => (a === ME ? -1 : b === ME ? 1 : 0) || curOvr14(b) - curOvr14(a) || (a < b ? -1 : 1));
 }
 const wrapG = (name, fn) => {
  const f0 = Wn[name]; if (typeof f0 !== 'function') return;
  Wn[name] = function () {
   let r; try { r = fn.call(this, f0, arguments); } catch (e) { fail(name, e); r = undefined; }
   return r === undefined ? f0.apply(this, arguments) : r;
  };
 };
 wrapG('lobbyTeam', () => carScene() ? carTeam() : undefined);
 wrapG('lobbyIds', () => carScene() && scr() !== 'card28' ? carIds() : undefined);
 wrapG('lobbySrc', () => carScene() ? 'real' : undefined);
 wrapG('homeQuick16', () => ptOn() ? true : carScene() ? false : undefined);
 wrapG('qTeam16', () => { if (ptOn()) { if (S.pt.box) boxReg(); return S.pt.tid; } return carScene() ? carTeam() : undefined; });
 wrapG('qsz286', () => ptOn() || carScene() ? false : undefined);
 wrapG('homeWorld', () => ptOn() || carScene() ? false : undefined);

 /* ---------- PRACTICE / PLAYMAKER ---------- */
 function pracGo(k, orig) {
  const tid = teamOf(k);
  if (tid === undefined) return orig && orig();
  if (!tid) { say(NONE[k]); return; }
  S.pt = { k: k, tid: tid, box: k === 'box' }; LOG.prac.push(k + ':' + tid);
  try { if (Wn.PRAC18) PRAC18.open(); } catch (e) { fail('prac', e); }
  try { M37.pracFirst && M37.pracFirst(); } catch (e) { fail('pracFirst', e); }   // after open: the list starts with your team
 }
 function pmGo(k, orig) {
  const tid = teamOf(k);
  if (tid === undefined) return orig && orig();
  if (!tid) { say(NONE[k]); return; }
  S.pmBox = k === 'box'; S.pmTid = tid; LOG.pm.push(k + ':' + tid);
  const t = { tid: tid, src: 'real' };
  try { M37.pmTeam = t; openPlaymaker('menu'); if (typeof PM !== 'undefined' && PM && PM.origin === 'menu') PM.t37 = t; } catch (e) { fail('pm', e); }
 }
 // a box team's practice is a box game: box rink, sprites, goalie, gear + rules (meta.box601), against another box team
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, userHome, meta) {
   try {
    if (mode === 'practice' && ptOn() && S.pt.box && isBoxId(user) && boxReg()) {
     const o = BOXT().find(t => t.id !== user);
     const a = Array.prototype.slice.call(arguments);
     a[1] = o ? o.id : opp; a[4] = Object.assign({}, meta || {}, { box601: 1 });
     LOG.prac.push('box game ' + user + ' v ' + a[1]);
     return NG0.apply(this, a);
    }
   } catch (e) { fail('ng', e); }
   return NG0.apply(this, arguments);
  };
 } catch (e) { fail('wrapNG', e); }

 /* ---------- BOX PLAYMAKER on the box rink (kill __rl_no609flowpmbox) ----------
  * While the playmaker runs for your box team: the box rink geometry (RINK601.geo: rink length, nets, creases and the
  * playmaker formations scaled onto the rink, the same tables a box game uses), the box rink art (drawField with the box
  * flag), the rink camera, box sprites (+ the box goalie for the G piece), and every piece / route spot kept inside the
  * boards (corner arcs). Switched on only around the playmaker's own calls, so menus and games never see it. */
 const pmBox = () => { try { return S.pmBox && !kill('pmbox') && !!Wn.RINK601 && RINK601.on() && /^(playmaker|pmSave)$/.test(scr()) && typeof PM !== 'undefined' && !!PM && !(typeof game !== 'undefined' && game && !game.pm609 && !game.over); } catch (e) { return false; } };
 let BXD = 0, BXIN = false, BXCUR = -1, SPARE = [];
 const OFFX = -400;   // the 6th skater's spot while the box editor runs: off the rink (not drawn, not pickable)
 function startTables() { const out = []; try { if (typeof PM_STARTS === 'object') for (const k in PM_STARTS) out.push(PM_STARTS[k]); if (typeof PM_START !== 'undefined') out.push(PM_START); } catch (e) {} return out.filter((a, i, A) => Array.isArray(a) && A.indexOf(a) === i); }
 function hideSpare() { SPARE = []; for (const a of startTables()) if ((a.length === 6 || a.length === 7) && Array.isArray(a[5])) { SPARE.push([a, a[5].slice()]); a[5][0] = OFFX; a[5][1] = CY; } }
 function showSpare() { for (const [a, q] of SPARE) { a[5][0] = q[0]; a[5][1] = q[1]; } SPARE = []; }
 function hide6(pl) { if (pl && Array.isArray(pl.start) && (pl.start.length === 6 || pl.start.length === 7) && Array.isArray(pl.start[5])) pl.start[5] = [OFFX, CY]; return pl; }
 function withBox(f0, self, args, force) {
  if (BXD || !(force || pmBox())) return f0.apply(self, args);
  BXD++; const was = RINK601.isOn(), c0 = camX, s0 = Wn.__box601spr; let r;
  try {
   boxReg(); if (!was) { RINK601.geo(true); hideSpare(); }
   try { camX = Wn.BOX603RINK && BOX603RINK.on && BOX603RINK.on() ? BOX603RINK.cam() : Math.round((FL - W) / 2); } catch (e) {}
   Wn.__box601spr = true; BXIN = true;
   // 1.6 B9b (Charlie: box PLAYMAKER, tap CLEAR / RESTART -> every piece off the rink): the editor's buttons are
   // registered while it draws (inside the box geometry) but their actions run later, on the tap, outside it: CLEAR /
   // START STAGE / SETS / PLAYS / SUB rebuilt the pieces on FIELD spots with the 6th skater back. Every button the box
   // editor registers now runs its action inside the box geometry too. Kill: __rl_no609b9bpm
   const H0 = Wn.hit, wrapHits = !Wn.__rl_no609b9bpm && typeof H0 === 'function';
   if (wrapHits) Wn.hit = function (k, x, y, w, h, fn) { if (typeof fn === 'function' && !fn.__bx9) { const f = fn; fn = function () { return withBox(f, this, arguments, true); }; fn.__bx9 = 1; const a = Array.prototype.slice.call(arguments); a[5] = fn; return H0.apply(this, a); } return H0.apply(this, arguments); };
   try { r = f0.apply(self, args); } finally { if (wrapHits) Wn.hit = H0; }
  } finally { BXIN = false; Wn.__box601spr = s0; camX = c0; if (!was) { showSpare(); RINK601.geo(false); } BXD--; }
  return r;
 }
 ['drawPlaymaker', 'pmDown', 'pmMove', 'pmUp', 'pmTick', 'pmPreview', 'pmSaveGo', 'pmShot', 'pmUndo', 'pmClear', 'pmSetCat', 'pmSaveAsk'].forEach(n => {
  const f0 = Wn[n]; if (typeof f0 !== 'function') return;
  Wn[n] = function () { return withBox(f0, this, arguments); };
 });
 { const f0 = Wn.openPlaymaker; if (typeof f0 === 'function') Wn.openPlaymaker = function (origin) { return withBox(f0, this, arguments, S.pmBox && !kill('pmbox') && (origin || 'menu') === 'menu'); }; }
 { const f0 = Wn.pmClampSpot; if (typeof f0 === 'function') Wn.pmClampSpot = function () {   // inside the boards: corner arcs too
  const r = f0.apply(this, arguments);
  try { if (BXIN && Array.isArray(r)) { const o = { x: r[0], y: r[1] }; RINK601.keepIn(o, 6); return [Math.round(o.x), Math.round(o.y)]; } } catch (e) {}
  return r; }; }
 { const f0 = Wn.drawField; if (typeof f0 === 'function') Wn.drawField = function () {   // the box rink art (it keys on a box game)
  if (!BXIN) return f0.apply(this, arguments);
  const g0 = game, t = S.pmTid; game = { box601: 1, pm609: 1, user: t, opp: t, userHome: true, players: [], ball: { x: -99, y: -99, state: 'dead' } };
  try { return f0.apply(this, arguments); } finally { game = g0; } }; }
 { const f0 = Wn.drawPiece; if (typeof f0 === 'function') Wn.drawPiece = function (x, y, i) { BXCUR = i; try { return f0.apply(this, arguments); } finally { BXCUR = -1; } }; }
 { const f0 = Wn.drawPlayer; if (typeof f0 === 'function') Wn.drawPlayer = function (p) {   // the G piece = the box goalie
  try { if (BXIN && BXCUR >= 0 && p && !p.gk && pmRole(BXCUR) === 'G') { p.gk = true; p.role = 'G'; } } catch (e) {}
  return f0.apply(this, arguments); }; }
 // 5 skaters + the goalie: the 6th skater (the box set's spare spot) is not drawn, cannot be picked or passed to, and gets
 // no ghost (box games skip his routes: v601boxplay). Saved plays are stored the way box games read them (v601boxplay
 // squeeze: x scaled from the field, y as is), so a play drawn here runs on the same spots in a box game, and a field
 // play opened here shows where a box game would put it.
 function hidIdx(pos) { try { if (!BXIN || !Array.isArray(pos)) return -1; for (let i = pos.length - 1; i >= 0; i--) if (pmRole(i) !== 'G') return pos.filter((q, j) => pmRole(j) !== 'G').length > 5 ? i : -1; } catch (e) {} return -1; }
 Wn.FLOW609.bx = () => ({ in: BXIN, d: BXD });
 const farPos = (pos, h) => h < 0 ? pos : pos.map((q, i) => i === h ? [-9999, -9999] : q);
 { const f0 = Wn.drawPiece; if (typeof f0 === 'function') Wn.drawPiece = function (x, y, i, st) { try { if (BXIN && st && i === hidIdx(st.pos)) return; } catch (e) {} return f0.apply(this, arguments); }; }
 { const f0 = Wn.pmPieceAt; if (typeof f0 === 'function') Wn.pmPieceAt = function (wx, wy, pos, skip) { return f0.call(this, wx, wy, farPos(pos, hidIdx(pos)), skip); }; }
 { const f0 = Wn.pmNearMate; if (typeof f0 === 'function') Wn.pmNearMate = function (i, x, y, pos) { return f0.call(this, i, x, y, farPos(pos, hidIdx(pos))); }; }
 { const f0 = Wn.pmGhosts; if (typeof f0 === 'function') Wn.pmGhosts = function (pl, pos) {   // 5 box defenders
  const h = hidIdx(pos), o = f0.call(this, pl, h < 0 ? pos : pos.filter((q, i) => i !== h));
  try { const lim = pmCat(pl) === 'MAN-UP' ? 4 : 5;
  if (BXIN && Array.isArray(o) && o.length > lim) { const far = o.map((q, i) => i).sort((a, b) => Math.hypot(o[b][0] - GX, o[b][1] - CY) - Math.hypot(o[a][0] - GX, o[a][1] - CY))[0]; let r = o; while (r.length > lim) { const f = r.map((q, i) => i).sort((a, b) => Math.hypot(r[b][0] - GX, r[b][1] - CY) - Math.hypot(r[a][0] - GX, r[a][1] - CY))[0]; r = r.filter((q, i) => i !== f); } return r; } } catch (e) {}
  return o; }; }
 function mapX(pl, f) {   // the same fields v601boxplay squeeze() maps
  const c = JSON.parse(JSON.stringify(pl)), sx = x => typeof x === 'number' ? Math.round(f(x) * 10) / 10 : x;
  if (Array.isArray(c.start)) c.start = c.start.map(q => [sx(q[0]), q[1]]);
  for (const st of c.steps || []) if (typeof st.x === 'number') st.x = sx(st.x);
  const pd = c.pd42;
  if (pd) {
   for (const sg of pd.stages || []) for (const i in sg) sg[i] = (sg[i] || []).map(q => [q[0], sx(q[1]), q[2]]);
   if (pd.play && Array.isArray(pd.play.frames)) pd.play.frames = pd.play.frames.map(fr => [fr[0], (fr[1] || []).map(q => [sx(q[0]), q[1]]), fr[2], fr[3] ? [sx(fr[3][0]), fr[3][1]] : fr[3]]);
  }
  return c;
 }
 { const f0 = Wn.openPlaymaker; if (typeof f0 === 'function') Wn.openPlaymaker = function (origin, play) {   // a saved play opens on the rink
  if (!(S.pmBox && !kill('pmbox') && (origin || 'menu') === 'menu' && play && typeof play === 'object')) return f0.apply(this, arguments);
  const a = Array.prototype.slice.call(arguments);
  return withBox(function () { const k = RINK601.k(); a[1] = hide6(mapX(play, x => x * k)); return f0.apply(this, a); }, this, a, true);
 }; }
 { const f0 = Wn.pmSaveGo; if (typeof f0 === 'function') Wn.pmSaveGo = function () {   // stored as field x (box games scale it back)
  if (!pmBox() || !PM || !PM.play) return f0.apply(this, arguments);
  const a = arguments, me = this;
  return withBox(function () {
   const pl = PM.play, k = RINK601.k() || 1, fc = mapX(pl, x => x / k);
   if (fc.start && fc.start[5] && pl.start[5] && pl.start[5][0] <= OFFX + 1) fc.start[5] = [Math.round((GX - 34) / k * 10) / 10, CY];
   PM.play = fc; let r;
   try { r = f0.apply(me, a); } finally { if (PM) { pl.name = fc.name; if (fc.id) pl.id = fc.id; if (fc.made) pl.made = fc.made; PM.play = pl; } }
   return r;
  }, me, a, true);
 }; }

 /* ---------- TEAMS + RATINGS ---------- */
 function tabFor(k) {
  if (k === 'box') return 'BOX';
  if (k === 'world') return 'WORLD';
  if (k === 'college') return 'COLLEGE';
  if (k === 'car') { const C = career(); return C && C.lvl === 'col' ? 'COLLEGE' : C && C.lvl === 'world' ? 'WORLD' : 'PRO'; }
  return 'PRO';                                  // quick, online, pro, ultimate, franchise
 }
 function setTab(t) {
  gridWorld16 = t === 'WORLD'; gridNA16 = false; gridCol2504 = t === 'COLLEGE'; Wn.__gscCollab = false; S.box = t === 'BOX';
  if (S.box) boxReg();
 }
 function trGo(k) {
  const t = tabFor(k); LOG.tr.push(k + ':' + t);
  if (!S.keep) S.keep = { w: gridWorld16, n: gridNA16, c: gridCol2504 };
  setTab(t);
  try { lobby.card = null; } catch (e) {}
  menuSel.mode = 'browse'; screen = 'pickTeam';
  try { panelDirty(); } catch (e) {}
 }
 function trBack() {   // back in a lobby: the browser's tabs as they were before the lobby opened it
  S.box = false;
  if (S.keep) { gridWorld16 = S.keep.w; gridNA16 = S.keep.n; gridCol2504 = S.keep.c; S.keep = null; }
 }
 const browse = () => { try { return scr() === 'pickTeam' && menuSel.mode === 'browse'; } catch (e) { return false; } };
 // the browser's own tab row (same buttons, same places as teamGrid), drawn by the BOX view
 function tabRow() {
  const g16 = !!(Wn.GHO16 && GHO16.on()), cv4 = typeof on2504g === 'function' && on2504g() && !!(Wn.COL25 && COL25.groups);
  const off2 = { bg: '#3a4a55', fg: '#cfe' };
  if (cv4) {
   const cx4 = (g16 ? W - 34 : W - 6) - 38;
   button('PRO', cx4 - 64, 3, 24, 11, () => setTab('PRO'), off2);
   button('WORLD', cx4 - 38, 3, 36, 11, () => setTab('WORLD'), off2);
   button('COLLEGE', cx4, 3, 36, 11, () => setTab('COLLEGE'), off2);
  } else {
   const sh = g16 ? 30 : 0;
   button('PRO', W - 76 - sh, 3, 28, 11, () => setTab('PRO'), off2);
   button('WORLD', W - 46 - sh, 3, 40, 11, () => setTab('WORLD'), off2);
  }
  if (g16) button('N/A', W - 34, 3, 28, 11, () => { setTab('PRO'); gridNA16 = true; }, off2);
  return cv4 ? ((g16 ? W - 34 : W - 6) - 38) - 64 : W - 76 - (g16 ? 30 : 0);
 }
 function boxTab() {   // the BOX tab: under N/A (the top row has no free room on small phones)
  const on = S.box, bw = 28, bx = W - 34, by = 15;
  button('BOX', bx, by, bw, 9, () => setTab('BOX'), { bg: on ? '#ff4f5e' : '#3a4a55', fg: on ? '#0b1a20' : '#cfe' });
 }
 /* 1.6 B9b (Charlie): the BOX tab sat on a 2nd row under COLLAB and vanished on the COLLAB tab. Every browser tab
  * (PRO, WORLD, COLLEGE, N/A, COLLAB, BOX) is now drawn on ONE row, same size + style, on every tab (BOX too).
  * The game's own tab buttons are caught while the browser draws (same tap actions, same on/off colours) and laid
  * out again with BOX added. Kill: window.__rl_no609b9btabs */
 const TABS9 = ['PRO', 'WORLD', 'COLLEGE', 'N/A', 'COLLAB'];
 let titleR = 0, lastTR = 0;
 function grabTabs(draw) {
  const B0 = Wn.button, T0 = Wn.text, got = []; titleR = 0;
  Wn.button = function (label, x, y, w, h, fn, opt) { if (TABS9.indexOf(label) >= 0 && y < 30 && h <= 12) { if (!got.some(t => t.label === label)) got.push({ label, fn, opt: opt || {} }); return; } return B0.apply(this, arguments); };
  Wn.text = function (s, x, y, sc, col, al) { if (s === 'TEAMS + ROSTERS' || s === 'GOOD STICK CO.') { const w = textW(s, sc || 1); titleR = Math.max(titleR, al === 'center' ? x + w / 2 : x + w); } return T0.apply(this, arguments); };
  try { draw(); } finally { Wn.button = B0; Wn.text = T0; }
  if (titleR > 0) lastTR = titleR;
  return got;
 }
 function oneRow(got) {
  const has = l => got.some(t => t.label === l);
  const L = TABS9.filter(has).map(l => got.find(t => t.label === l));
  const boxFn = () => setTab('BOX');
  L.push({ label: 'BOX', fn: boxFn, opt: S.box ? { bg: '#ff4f5e', fg: '#0b1a20' } : { bg: '#3a4a55', fg: '#cfe' } });
  const n = L.length, gap = 2, R = W - 6, left = Math.max(Math.round(W * .45), Math.ceil(titleR) + 4), span = R - left;
  const w = Math.max(18, Math.min(40, Math.floor((span - gap * (n - 1)) / n)));
  const x0 = R - (w * n + gap * (n - 1));
  L.forEach((t, i) => button(t.label, x0 + i * (w + gap), 3, w, 11, t.fn, Object.assign({}, t.opt, { fit: 1 })));
 }
 function boxTabs() {   // the same row while the BOX list is up (its own tab actions)
  const cv4 = typeof on2504g === 'function' && on2504g() && !!(Wn.COL25 && COL25.groups), g16 = !!(Wn.GHO16 && GHO16.on()), gsc = !!(Wn.GSC501 && GSC501.on && GSC501.on());
  const off2 = { bg: '#3a4a55', fg: '#cfe' }, got = [{ label: 'PRO', fn: () => setTab('PRO'), opt: off2 }, { label: 'WORLD', fn: () => setTab('WORLD'), opt: off2 }];
  if (cv4) got.push({ label: 'COLLEGE', fn: () => setTab('COLLEGE'), opt: off2 });
  if (g16) got.push({ label: 'N/A', fn: () => { setTab('PRO'); gridNA16 = true; }, opt: off2 });
  if (gsc) got.push({ label: 'COLLAB', fn: () => { setTab('PRO'); try { gscTab501('COLLAB'); } catch (e) {} }, opt: off2 });
  titleR = lastTR; return got;
 }
 function drawBoxBrowse() {
  boxReg();
  bgStripes(true);
  const title = 'TEAMS + ROSTERS', sub = 'TAP A TEAM FOR ITS ROSTER, COACH + RATINGS';
  text(sub, W / 2, 16, 1, '#8fe3f0', 'center');
  const nt = !Wn.__rl_no609b9btabs, tl = nt ? Math.round(W * .45) : tabRow(), R = tl - 4, w2 = textW(title, 2);
  if (W / 2 - w2 / 2 >= 2 && W / 2 + w2 / 2 <= R) text(title, W / 2, 4, 2, '#fff', 'center', '#000');
  else if (R - 2 >= w2) text(title, Math.round((2 + R) / 2), 4, 2, '#fff', 'center', '#000');
  else text(title, Math.round((2 + R) / 2), 6, 1, '#fff', 'center', '#000');
  if (nt) oneRow(boxTabs()); else boxTab();
  const list = BOXT(), cols = 5, gap = 3, cw = Math.floor((W - 16 - gap * (cols - 1)) / cols), chh = 27, x0 = 8, y0 = 25;
  let nm32 = null; try { nm32 = typeof on32tile === 'function' && on32tile() ? tileNames32(list, false) : null; } catch (e) { nm32 = null; }
  list.forEach((tm, i) => {
   const cx = x0 + i % cols * (cw + gap), cy = y0 + Math.floor(i / cols) * (chh + gap);
   hit('TEAM-' + tm.id, cx, cy, cw, chh, () => { boxReg(); openRoster(tm.id, 'real', 'pickTeam'); }, tm.name);
   rect(cx, cy + 2, cw, chh, '#000'); rect(cx, cy, cw, chh, '#1a2430'); rect(cx, cy, cw, 2, accent(tm));
   try { badge(tm, cx + cw / 2 - 6, cy + 3, 1); } catch (e) {}
   if (nm32) { const f = tileFit32(tm, nm32[tm.id], cw - 2); tileText32(f, cx + cw / 2, cy + 20, '#fff'); }
   else { const nm = textW(tm.name) <= cw - 2 ? tm.name : tm.abbr || tm.id; text(nm, cx + cw / 2, cy + 20, 1, '#fff', 'center'); }
  });
  button('BACK', 8, H - 27, 56, 19, () => { screen = 'menu'; }, { bg: '#c9d6d9' });
 }
 try {
  const DPT0 = Wn.drawPickTeam;
  if (typeof DPT0 === 'function') Wn.drawPickTeam = function () {
   if (kill('tr') || !browse() || !Wn.BOX601 || !BOX601.on()) return DPT0.apply(this, arguments);
   if (S.box) { try { drawBoxBrowse(); return; } catch (e) { fail('boxBrowse', e); S.box = false; } }
   if (!Wn.__rl_no609b9btabs) { let r; const got = grabTabs(() => { r = DPT0.apply(this, arguments); }); try { oneRow(got); } catch (e) { fail('oneRow', e); } return r; }
   const r = DPT0.apply(this, arguments);
   try { if (!Wn.__gscCollab) boxTab(); } catch (e) { fail('boxTab', e); }
   return r;
  };
 } catch (e) { fail('wrapDPT', e); }

 /* ---------- QUICK GAME: FIELD or BOX ---------- */
 function glint(x, y, w, h, k) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const sx = x + Math.round(w * k);
  g.fillStyle = 'rgba(255,255,255,.38)'; g.beginPath(); g.moveTo(sx, y); g.lineTo(sx + 6, y); g.lineTo(sx + 6 - h * .5, y + h); g.lineTo(sx - h * .5, y + h); g.closePath(); g.fill();
  g.restore();
 }
 function chunk(x, y, w, h, bg, o) {   // the lobby's chunky button (v604lobby / v609lobby)
  o = o || {};
  rect(x, y + 2, w, h, '#000');
  rect(x, y, w, h, '#0b1a20'); rect(x + 1, y + 1, w - 2, h - 2, bg);
  rect(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.55)'); if (h >= 13) rect(x + 1, y + 2, w - 2, 1, 'rgba(255,255,255,.18)');
  rect(x + 1, y + h - 3, w - 2, 2, 'rgba(0,0,0,.25)'); rect(x + 1, y + 1, 2, h - 2, 'rgba(0,0,0,.16)');
  if (!o.flat) glint(x + 1, y + 1, w - 2, h - 3, .16 + ((x * 7 + y * 3) % 10) / 60);
  px(x + w - 4, y + 2, '#ffffff'); if (h >= 12) { px(x + w - 3, y + 3, 'rgba(255,255,255,.7)'); px(x + w - 5, y + 3, 'rgba(255,255,255,.4)'); }
 }
 function fit(s, cx, y, mw, col) { if (textW(s, 1) <= mw) { text(s, cx, y, 1, col, 'center'); return; } if (Wn.RK15 && RK15.miniFit) RK15.miniFit(s, cx, y + .5, mw, col, .75); else textMini(s, cx, y + .5, col); }
 function drawLeague(RX, rw) {
  // 1.6 B12 (Charlie): the popup started at y44 and covered the bottom half of BACK TO MODES / START HERE (tags end at y47).
  // Fix: start it at y50, under the tags, and keep BACK TO MODES tappable on top of the popup's block. Kill: __rl_no612lobbtn
  const nb12 = !Wn.__rl_no612lobbtn, bx = RX - 2, by = nb12 ? 50 : 44, bw = rw + 4, bh = 76;
  hit('FLOW609 BLOCK', 0, 0, W, H, () => { S.league = false; }, 'CLOSE LEAGUE PICK');
  if (nb12) { const m = uiSpecs.find(u => /(^|\|)LOB609 MODES$/.test(u.key)); if (m) { const f0 = m.fn; hit('FLOW609 MODES', m.x, m.y, m.w, Math.min(m.h, by - 1 - m.y), () => { S.league = false; f0(); }, m.label); } }
  rect(bx - 1, by - 1, bw + 2, bh + 2, '#000'); rect(bx, by, bw, bh, '#14222c'); rect(bx, by, bw, 2, '#ffe14d');
  fit('QUICK GAME: PICK A LEAGUE', bx + (bw - 18) / 2, by + 6, bw - 26, '#ffe14d');
  { const cw = 14, cx = bx + bw - cw - 3; chunk(cx, by + 3, cw, 12, '#c9d6d9', { flat: 1 }); for (let i = 0; i < 5; i++) { px(cx + 5 + i, by + 6 + i, '#0b1a20'); px(cx + 9 - i, by + 6 + i, '#0b1a20'); }
   hit('FLOW609 LEAGUE X', cx - 3, by + 1, cw + 6, 16, () => { S.league = false; }, 'CLOSE'); }
  const w2 = Math.floor((bw - 18) / 2), yb = by + 21, hb = bh - 29;
  const opt = [[bx + 6, 'FIELD', 'PRO, WORLD, COLLEGE', '#7dff7a', fieldGo], [bx + bw - 6 - w2, 'BOX', 'INDOOR ON THE RINK', '#ff4f5e', boxGo]];
  for (const [x, lab, d, c, fn] of opt) {
   chunk(x, yb, w2, hb, c);
   if (lab === 'BOX') { rect(x, yb, w2, 2, '#eef6fb'); for (const d2 of [5, 14, 27, 40, 55]) if (d2 < w2 - 4) rect(x + d2, yb + 2, 2, 1 + d2 % 2, '#eef6fb'); }
   const sc = textW(lab, 2) <= w2 - 8 ? 2 : 1;
   text(lab, x + w2 / 2, yb + Math.round(hb / 2) - (sc === 2 ? 9 : 6), sc, '#0b1a20', 'center');
   fit(d, x + w2 / 2, yb + hb - 13, w2 - 6, 'rgba(11,26,32,.72)');
   hit('FLOW609 LEAGUE ' + lab, x, yb, w2, hb + 2, () => { S.league = false; try { fn(); } catch (e) { fail('league ' + lab, e); } }, lab);
  }
 }
 function fieldGo() { LOG.q.push('field'); LOB604.runMode('quick'); }
 function boxGo() {
  if (!boxReg()) { say('BOX LAX IS NOT OPEN YET'); return; }
  LOG.q.push('box'); S.bq = { mine: null }; screen = 'flow609q';
  try { panelDirty(); } catch (e) {}
 }
 function drawBoxQuick() {
  boxReg();
  const Q = S.bq || (S.bq = { mine: null }), pool = BOXT().slice();
  if (!Q.mine) teamGrid('PICK YOUR TEAM', 'BOX LAX - QUICK GAME', id => { Q.mine = id; try { SFX.tap && SFX.tap(); } catch (e) {} }, { pool: pool, back: () => { S.bq = null; screen = 'menu'; } });
  else teamGrid('PICK OPPONENT', 'YOU: ' + ((pool.find(t => t.id === Q.mine) || {}).name || ''), id => {
   const a = Q.mine; S.bq = null; LOG.q.push('start ' + a + ' v ' + id);
   BOX601.start(a, id);
  }, { pool: pool, back: () => { Q.mine = null; } });
 }

 /* ---------- CAREER: PLAY = continue your career ---------- */
 function carPlay() {
  const C = career(); LOG.car.push(C ? C.stage : 'none');
  if (C) {
   let nx = null; try { nx = CAR459.myGame(); } catch (e) {}
   if (nx && !nx.bye && C.stage === C.lvl && !C.cardUp) {
    try { lobby.card = null; } catch (e) {}
    if (CAR459.play()) { LOG.car.push('play'); return; }
   }
  }
  LOB604.runMode('car');          // a new career, or a decision step: the career's own screen for it
 }
 function carSub() {
  const C = career(); if (!C) return 'START CAREER';
  let nx = null; try { nx = CAR459.myGame(); } catch (e) {}
  return nx && !nx.bye && C.stage === C.lvl && !C.cardUp ? 'CONTINUE CAREER' : 'CAREER: NEXT STEP';
 }

 /* ---------- hook: after the lobby (and v609lobby's overlay) draws ---------- */
 function lobbyHook() {
  const s = L9(), k = modeK();
  if (S.pt) S.pt = null;              // back in a lobby: practice is over
  S.pmBox = false;
  if (S.keep || S.box) trBack();
  if (!s || s.list) { S.league = false; return; }
  if (s.mode === 'car' && !kill('car') && M37.page !== 'quick') { try { M37.go('quick'); } catch (e) {} }   // career = field locker scene
  if (k !== 'quick') S.league = false;
  const find = re => uiSpecs.find(u => re.test(u.key));
  const play = find(/(^|\|)LOB604 PLAY$/), live = !!play;
  let G = null; try { G = LOB604.geo(); } catch (e) {}
  if (s.mode === 'car' && !kill('car') && G) {
   const py = 44; rect(G.RX + 4, py + 33, G.rw - 22, 10, '#7dff7a'); fit(carSub(), G.RX + G.rw / 2 - 3, py + 35, G.rw - 24, '#1d5a2a');
   if (live) play.fn = () => { try { carPlay(); } catch (e) { fail('carPlay', e); } };
  }
  if (s.mode === 'quick' && !kill('q') && live && Wn.BOX601 && BOX601.on()) play.fn = () => { S.league = true; };
  if (!live) return;
  const pr = find(/(^|\|)LOB604 PRACTICE$/), pm = find(/(^|\|)LOB604 PLAYMAKER$/), tr = find(/(^|\|)LOB604 TEAMS$/);
  if (!kill('prac')) {
   if (pr) { const o = pr.fn; pr.fn = () => { try { pracGo(k, o); } catch (e) { fail('pracGo', e); } }; }
   if (pm) { const o = pm.fn; pm.fn = () => { try { pmGo(k, o); } catch (e) { fail('pmGo', e); } }; }
  }
  if (!kill('tr') && G) {
   const fn = () => { try { trGo(k); } catch (e) { fail('trGo', e); } };
   if (tr) tr.fn = fn;
   else { const b = (lobby.bars || []).find(x => x.label === 'TEAMS + RATINGS'); if (b) hit('LOB604 TEAMS', b.x, b.y, b.w, b.h + 2, fn, 'TEAMS + RATINGS'); }
  }
  if (S.league && k === 'quick' && G) drawLeague(G.RX, G.rw);
 }
 try {
  const DM0 = Wn.drawMenu;
  Wn.drawMenu = function () {
   const r = DM0.apply(this, arguments);
   try {
    if (off()) { S.league = false; return r; }
    if (!inLobby()) return r;
    if (!(Wn.LOB604 && LOB604.LOG && performance.now() / 1e3 - LOB604.LOG.lastLobby < .1)) return r;
    lobbyHook();
   } catch (e) { fail('hook', e); }
   return r;
  };
 } catch (e) { fail('wrapDM', e); }
 try {
  const R0 = Wn.render;
  if (typeof R0 === 'function') Wn.render = function () {
   const s = scr();
   try {
    if (!off()) {
     if ((S.box && (s === 'pickTeam' || s === 'roster')) || (S.pmBox && s === 'playmaker') || (S.pt && S.pt.box) || s === 'flow609q') boxReg();
     if (s === 'flow609q' && kill('q')) { screen = 'menu'; S.bq = null; }
     if (s === 'menu' && !pracG()) { S.pt = null; if (!inLobby()) S.pmBox = false; }
    }
   } catch (e) { fail('pre', e); }
   const r = R0.apply(this, arguments);
   try { if (!off() && s === 'flow609q' && scr() === 'flow609q') drawBoxQuick(); } catch (e) { fail('bq', e); }
   return r;
  };
 } catch (e) { fail('wrapR', e); }
})();
