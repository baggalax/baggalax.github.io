/* v622bxsetup.js - BAGGA LAX 1.6 B22 (Friday): BOX SEASON SETUP LIKE THE FIELD SEASON
 * Ask (Charlie): starting a box season should work like the field season: INCLUDE CARD TEAMS? YES / NO, PICK TEAMS (in / out),
 *  your BOX CARD TEAM can be your team, and PICK YOUR DIFFICULTY.
 * Was: START BOX SEASON (no box season) opened v621boxend's box team picker and made a season with all 14 box teams, no card
 *  teams, no difficulty (the season then followed the game settings).
 * Fix (kill window.__rl_no622bxsetup, read live - off = the B21 picker again):
 *  - START BOX SEASON / PLAY in the box lobby with no box season -> panel screen 'bxss622' (same look as NEW SEASON):
 *    INCLUDE CARD TEAMS? YES / NO (shown when you own a box card team; YES = tap each card team in / out), PICK TEAMS (tap a
 *    box team in / out, SELECT ALL, at least 5 teams), START SEASON - PICK YOUR TEAM -> your team (box teams + the card teams
 *    you put in) -> the game's own difficulty popup (ask2503, locked for the season) -> the season hub.
 *  - The season is made by v602boxmenu as before (its save key, swap, hub, box games), then this file sets its teams,
 *    schedule (same round-robin, max SEASON_GAMES weeks), table, rosters / lineups (card teams: their cards), your team and
 *    diff2503. Leagues of 9 or fewer teams play 4-team semis (as v232 does for small field leagues), else the usual top 8.
 *  - A box CARD team as your team: the box lobby shows it while that box season runs (rl_box601.team is not touched; a box
 *    team pick sets it, as B21 did).
 *  BBS trophy: as the field season - take out any box team = no trophy and no season prizes (Sz.np33, read by V33.np); a
 *  HEADS UP line says so. Adding card teams does not change it. No new storage keys (choices live in memory), ids or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BXSS622 || !Wn.BOXMENU602 || !Wn.BOX601 || typeof PANEL_RENDER === 'undefined' || typeof PANEL_ACT === 'undefined') return;
 const off = () => !!(Wn.__rl_no622bxsetup || Wn.__rl_v124gb || !BOX601.on());
 const L = Wn.BXSS622 = { opens: 0, made: [], err: [] };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const SCR = 'bxss622', MIN = 5;
 const ES = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const S = { view: 'main', inc: false, outB: new Set(), inC: new Set(), msg: '' };
 L.S = S;
 const boxIds = () => { try { BOX601.build(); BOX601.reg(true); } catch (e) {} return BOX601.TEAMS.map(t => t.id); };
 const cardIds = () => { try { if (!Wn.BCT612) return []; BCT612.reg(); return BCT612.list().map(t => t.id).filter(id => typeof SZ_REG !== 'undefined' && SZ_REG[id] && (SZ_REG[id].roster || []).length >= 12); } catch (e) { return []; } };
 const nm = id => { try { return String((typeof SZ_REG !== 'undefined' && SZ_REG[id] && SZ_REG[id].name) || T(id).name || id).toUpperCase(); } catch (e) { return String(id); } };
 const col = id => { try { const t = (typeof SZ_REG !== 'undefined' && SZ_REG[id]) || T(id); return t.c1 || '#888'; } catch (e) { return '#888'; } };
 const chosen = () => { const b = boxIds().filter(id => !S.outB.has(id)), c = S.inc ? cardIds().filter(id => S.inC.has(id)) : []; return c.concat(b); };
 const warn = () => S.outB.size ? '<div class="warn33" id="bxss622np">HEADS UP: TAKE OUT ANY BOX TEAM AND THIS SEASON GIVES NO TROPHY AND NO SEASON PRIZES. KEEP EVERY BOX TEAM IN TO PLAY FOR THE ' + ES(lgName()) + ' TROPHY.</div>' : '';
 const lgName = () => { try { return Wn.BBS620 && BBS620.name ? BBS620.name() : 'BAGGA BOX SERIES'; } catch (e) { return 'BAGGA BOX SERIES'; } };
 function open() {
  L.opens++;
  S.view = 'main'; S.msg = ''; S.outB = new Set(); const C = cardIds(); S.inC = new Set(C); S.inc = false;
  try { if (Wn.V17 && V17.trayClose) V17.trayClose(); } catch (e) {}
  screen = SCR;
  try { panelDirty(); } catch (e) {}
 }
 L.open = open;
 try { if (PANEL_SCREENS.indexOf(SCR) < 0) PANEL_SCREENS.push(SCR); } catch (e) { fail('scr', e); }
 const tile0 = (id, on, a, v, card) => '<button type="button" data-a="bxss622" data-v="' + ES(a + ':' + v) + '" class="' + (on ? 'g' : 'd') + '" aria-label="' + ES(nm(id)) + '" style="min-width:118px;border-top:3px solid ' + ES(col(id)) + (card ? ';box-shadow:inset 0 0 0 2px #ffd23a' : '') + '">' + (on ? '' : 'X ') + ES(nm(id)) + (card ? ' <span style="color:#ffd23a">CARD</span>' : '') + '</button>';
 // 1.6 B29c (Charlie: the box PICK TEAMS screens must look like the field ones): logo tiles, same look as the field team picker
 // (v35na pt35: badge, name, team colour edge, OUT tag + greyed when out, gold edge = card team). Kill: window.__rl_no630tiles
 const css630 = () => { if (document.getElementById('bx630css')) return; const st = document.createElement('style'); st.id = 'bx630css'; const P = '#panel .bx630 .gr';
  st.textContent = P + '{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:4px;width:100%}' + P + ' button.pt35{position:relative;max-width:none;min-width:0;margin:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;padding:4px 3px 3px;background:#1a2430;color:#fff;border:0!important;border-top:3px solid var(--ac35,#7dff7a)!important;box-shadow:inset 0 0 0 2px #7dff7a!important;border-radius:3px!important;white-space:normal;overflow:hidden;font:inherit}' +
   P + ' button.pt35 img{width:26px;height:30px;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none;flex:0 0 auto}' + P + ' button.pt35 .n35{display:block;width:100%;font-size:9px;line-height:1.15;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}' +
   P + ' button.pt35.x{background:#10161c;color:#7d8f99;box-shadow:inset 0 0 0 1px #33434e!important;opacity:.55}' + P + ' button.pt35.x img{filter:grayscale(1) brightness(.7)}' + P + ' button.pt35.x .n35{text-decoration:line-through}' +
   P + ' button.pt35 .o35{display:none;position:absolute;top:2px;right:2px;font-size:8px;line-height:1;padding:1px 2px;background:#ff5a4a;color:#fff;border-radius:2px;pointer-events:none}' + P + ' button.pt35.x .o35{display:block}' + P + ' button.pt35.ct{box-shadow:inset 0 0 0 2px #ffd23a!important}' + P + ' button.pt35.ct.x{box-shadow:inset 0 0 0 1px #6b5a1a!important}';
  document.head.appendChild(st); };
 const tile = (id, on, a, v, card) => {
  if (Wn.__rl_no630tiles) return tile0(id, on, a, v, card);
  try {
   css630();
   const tm = T(id); let src = ''; try { src = typeof badgeUrl === 'function' ? badgeUrl(tm) : ''; } catch (e) {}
   let ac = col(id); try { if (typeof accent === 'function') ac = accent(tm); } catch (e) {}
   return '<button type="button" data-a="bxss622" data-v="' + ES(a + ':' + v) + '" class="pt35' + (on ? '' : ' x') + (card ? ' ct' : '') + '" aria-label="' + ES(nm(id) + (on ? ' IN' : ' OUT')) + '" style="--ac35:' + ES(ac) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '<span class="n35">' + ES(nm(id)) + '</span><span class="o35">OUT</span></button>';
  } catch (e) { fail('tile', e); return tile0(id, on, a, v, card); }
 };
 const grid630 = () => Wn.__rl_no630tiles ? '<div class="row" style="flex-wrap:wrap">' : '<div class="bx630"><div class="gr">';
 const grid630e = () => Wn.__rl_no630tiles ? '</div>' : '</div></div>';
 function games(n) { const weeks = Math.min(SEASON_GAMES, n % 2 ? n : n - 1); return n % 2 === 0 ? weeks + ' GAMES' : weeks + ' WEEKS (ONE TEAM GETS A BYE EACH WEEK)'; }
 PANEL_RENDER[SCR] = function () {
  const C = cardIds(), B = boxIds(), ids = chosen(), n = ids.length;
  const head = t => '<div class="hd"><div class="tt">' + ES(t) + '</div><div class="sp"></div>' + (S.view === 'pick' ? btn('SELECT ALL', 'bxss622', 'all:1', 'g') + btn('DONE', 'bxss622', 'view:main', 'y') : btn('BACK', 'bxss622', S.view === 'team' ? 'view:main' : 'back:1', 'g')) + '</div>';
  if (S.view === 'pick') {
   return head('PICK THE TEAMS - BOX SEASON') + '<div class="note">' + n + ' TEAMS IN. TAP A TEAM = IN / OUT. EVERY BOX SEASON NEEDS AT LEAST ' + MIN + ' TEAMS.</div>' +
    (S.msg ? '<div class="warn33">' + ES(S.msg) + '</div>' : '') + warn() +
    '<div class="scroll" id="bxss622list" style="overflow-y:auto">' +
    (S.inc && C.length ? '<div class="note">YOUR BOX CARD TEAMS</div>' + grid630() + C.map(id => tile(id, S.inC.has(id), 'c', id, 1)).join('') + grid630e() : '') +
    '<div class="note">BOX TEAMS</div>' + grid630() + B.map(id => tile(id, !S.outB.has(id), 'b', id)).join('') + grid630e() + '</div>';
  }
  if (S.view === 'team') {
   return head('PICK YOUR TEAM - BOX SEASON') + '<div class="note">THE TEAM YOU PLAY AS. ' + (C.length && S.inc ? 'YOUR BOX CARD TEAMS FIRST (GOLD EDGE).' : '') + ' THEN PICK YOUR DIFFICULTY.</div>' +
    '<div class="scroll" id="bxss622team" style="overflow-y:auto">' + grid630() + ids.map(id => tile(id, true, 'me', id, C.indexOf(id) >= 0)).join('') + grid630e() + '</div>';
  }
  const inc = C.length ? '<div class="row" id="bxss622inc"><span class="note" style="align-self:center">INCLUDE CARD TEAMS?</span>' + btn('YES', 'bxss622', 'inc:1', S.inc ? 'y' : 'd') + btn('NO', 'bxss622', 'inc:0', !S.inc ? 'y' : 'd') +
   (S.inc ? C.map(id => btn((S.inC.has(id) ? '' : 'X ') + nm(id), 'bxss622', 'c:' + id, S.inC.has(id) ? 'g' : 'd')).join('') : '') + '</div>' : '<div class="note">NO BOX CARD TEAMS YET - MAKE ONE IN TEAMS + RATINGS > BOX (MAKE BOX CARD TEAM).</div>';
  const nb = B.filter(id => !S.outB.has(id)).length;
  // 1.6 B29c (Charlie): a box season can start with a DRAFT like the pro season (box teams draft from every box player)
  const dr = Wn.__rl_no630bxdraft ? '' : '<div class="row" id="bxss630draft"><span class="note" style="align-self:center">DRAFT?</span>' + btn('YES', 'bxss622', 'draft:1', S.draft630 !== false ? 'y' : 'd') + btn('NO', 'bxss622', 'draft:0', S.draft630 === false ? 'y' : 'd') + '<span class="note" style="align-self:center">' + (S.draft630 !== false ? 'BOX TEAMS DRAFT THEIR ROSTERS FROM EVERY BOX PLAYER (CARD TEAMS KEEP THEIR CARDS)' : 'BOX TEAMS KEEP THEIR REAL ROSTERS') + '</span></div>';
  return head('NEW BOX SEASON - ' + lgName()) + dr +
   '<div class="note">' + n + ' TEAMS: ' + nb + ' OF ' + B.length + ' BOX TEAMS' + (S.inc ? ' + ' + (n - nb) + ' CARD TEAM' + (n - nb === 1 ? '' : 'S') : '') + '. ' + games(n) + ', ' + (n <= 9 ? 'TOP 4 PLAY THE SEMIS.' : 'TOP 8 MAKE THE PLAYOFFS.') + '</div>' + inc +
   '<div class="row" id="bxss622pick">' + btn('PICK TEAMS', 'bxss622', 'view:pick', 'y') + '<span class="note" style="align-self:center">' + nb + ' OF ' + B.length + ' BOX TEAMS IN</span></div>' +
   (S.msg ? '<div class="warn33">' + ES(S.msg) + '</div>' : '') + warn() +
   '<div class="row" style="flex-direction:column;align-items:stretch">' + btn('START SEASON - PICK YOUR TEAM', 'bxss622', 'view:team', 'y') + '</div>';
 };
 PANEL_ACT.bxss622 = function (v) {
  const i = String(v).indexOf(':'), k = String(v).slice(0, i), x = String(v).slice(i + 1);
  S.msg = '';
  if (k === 'back') { lobbyBack(); return; }
  if (k === 'inc') S.inc = x === '1';
  if (k === 'draft') S.draft630 = x === '1';
  if (k === 'all') { S.outB = new Set(); S.inC = new Set(cardIds()); }
  if (k === 'b') { if (S.outB.has(x)) S.outB.delete(x); else if (chosen().length > MIN) S.outB.add(x); else S.msg = 'PICK AT LEAST ' + MIN + ' TEAMS - EVERY BOX SEASON NEEDS ' + MIN + '.'; }
  if (k === 'c') { if (S.inC.has(x)) { if (chosen().length > MIN) S.inC.delete(x); else S.msg = 'PICK AT LEAST ' + MIN + ' TEAMS - EVERY BOX SEASON NEEDS ' + MIN + '.'; } else S.inC.add(x); }
  if (k === 'view') { if (x === 'team' && chosen().length < MIN) { S.msg = 'PICK AT LEAST ' + MIN + ' TEAMS.'; S.view = 'main'; } else S.view = x; }
  if (k === 'me') { const ids = chosen(); if (ids.indexOf(x) >= 0) askDiff(x, ids); return; }
  try { panelDirty(); } catch (e) {}
 };
 function lobbyBack() {
  S.view = 'main';
  screen = 'menu';
  try { LOB604.goLobby('box601'); } catch (e) { fail('back', e); }
  try { if (Wn.LOBBY609) { LOBBY609.S.mode = 'box'; LOBBY609.S.list = false; LOBBY609.S.ask = false; } } catch (e) {}
  try { panelDirty(); } catch (e) {}
 }
 function askDiff(me, ids) {
  const go = d => { try { make(me, ids, d); } catch (e) { fail('make', e); } };
  try { if (typeof ask2503 === 'function') return ask2503('season', go); } catch (e) { fail('ask', e); }
  go(null);
 }
 function schedule(ids) {
  ids = ids.slice(); if (ids.length % 2) ids.push('BYE');
  const n = ids.length, rounds = [], arr = ids.slice();
  for (let r = 0; r < n - 1; r++) { const gm = []; for (let i = 0; i < n / 2; i++) gm.push(r % 2 ? [arr[n - 1 - i], arr[i]] : [arr[i], arr[n - 1 - i]]); rounds.push(gm); arr.splice(1, 0, arr.pop()); }
  rounds.length = Math.min(rounds.length, SEASON_GAMES);
  return rounds;
 }
 function make(me, ids, diff) {
  const isBox = BOX601.TEAMS.some(t => t.id === me);
  if (isBox) { try { LS.set('box601', Object.assign({}, LS.get('box601', {}) || {}, { team: me })); } catch (e) { fail('team', e); } }
  const MT0 = BOX601.myTeam;
  BOX601.myTeam = () => me;   // v602boxmenu startOrContinue reads it once to make the season
  try { BOXMENU602.start(); } finally { BOX601.myTeam = MT0; }
  const Sz = BOXMENU602.SW.on ? season : null;
  if (!Sz || !Sz.box602) { fail('make', 'no season'); return; }
  const order = [me].concat(ids.filter(id => id !== me).sort(() => Math.random() - .5));
  Sz.team = me; Sz.teams = order.slice(); Sz.rounds = schedule(order); Sz.week = 0; Sz.results = []; Sz.phase = 'reg'; Sz.playoff = null; Sz.champ = null;
  const table = {}; for (const id of order) table[id] = (Sz.table && Sz.table[id]) || { w: 0, l: 0, gf: 0, ga: 0 }; Sz.table = table;
  for (const id of order) if (!Sz.rosters[id]) { const r = ((typeof SZ_REG !== 'undefined' && SZ_REG[id] && SZ_REG[id].roster) || []).filter(p => PP(p)); Sz.rosters[id] = r.slice(); try { Sz.lineups[id] = autoLineup(Sz.rosters[id]); } catch (e) { fail('lu', e); } }
  try { if (S.draft630 !== false && !Wn.__rl_no630bxdraft && Wn.SAFE630 && SAFE630.boxDraft) SAFE630.boxDraft(Sz, me, order); } catch (e) { fail('draft', e); }   // 1.6 B29c
  if (diff != null) Sz.diff2503 = diff;
  if (S.outB.size) Sz.np33 = true;   // Charlie (B22): a box team taken out = no BBS trophy + no season prizes (field rule, V33.np)
  Sz.bx622 = { n: order.length, card: order.filter(id => !BOX601.TEAMS.some(t => t.id === id)) };
  try { LS.set('season', Sz); } catch (e) { fail('save', e); }
  L.made.push(me + ' ' + order.length + ' d' + diff);
  try { panelDirty(); } catch (e) {}
 }
 // small box leagues: 4-team semis (as v232 for small field leagues)
 try {
  const AW0 = Wn.advanceWeek;
  if (typeof AW0 === 'function') Wn.advanceWeek = function (Sz) {
   if (!off() && Sz && Sz.box602 && Sz.bx622 && Sz.teams.length <= 9 && Sz.week + 1 >= Sz.rounds.length) {
    Sz.week++;
    const top = standings(Sz).slice(0, 4).map(x => x.id), s = i => top[i];
    Sz.phase = 'playoff'; Sz.playoff = { seeds: top, round: 'semi', games: [[s(0), s(3)], [s(1), s(2)]], results: [] };
    if (!top.includes(Sz.team)) { Sz.elim = true; simPlayoffsRest(Sz); }
    return;
   }
   return AW0.apply(this, arguments);
  };
 } catch (e) { fail('aw', e); }
 try {   // the hub line says so
  const DS0 = Wn.drawSeason;
  if (typeof DS0 === 'function') Wn.drawSeason = function () {
   let sm = false; try { sm = !off() && season && season.box602 && season.bx622 && season.teams.length <= 9; } catch (e) {}
   if (!sm) return DS0.apply(this, arguments);
   const t0 = Wn.text;
   Wn.text = function (s) { if (s === 'TOP ' + PLAYOFF_N + ' MAKE THE PLAYOFFS') { const a = Array.prototype.slice.call(arguments); a[0] = 'TOP 4 PLAY THE SEMIS'; return t0.apply(this, a); } return t0.apply(this, arguments); };
   try { return DS0.apply(this, arguments); } finally { Wn.text = t0; }
  };
 } catch (e) { fail('ds', e); }
 // START BOX SEASON with no box season = this setup (outermost menuBars wrapper: replaces v621boxend's picker)
 try {
  const MB0 = Wn.menuBars;
  Wn.menuBars = function () {
   const rows = MB0.apply(this, arguments);
   try { if (!off() && Array.isArray(rows) && !BOXMENU602.season()) for (const r of rows) for (const e of r || []) if (e && e.box601L && /^START BOX SEASON$/.test(e.label || '')) e.fn = open; } catch (e) { fail('bars', e); }
   return rows;
  };
 } catch (e) { fail('mb', e); }
 // the box lobby shows your box CARD team while its box season runs
 try {
  const LT0 = Wn.lobbyTeam;
  Wn.lobbyTeam = function () {
   try {
    if (!off() && screen === 'menu' && Wn.M37 && M37.page === 'box601') {
     const Sz = BOXMENU602.season();
     if (Sz && Sz.bx622 && Sz.team && !BOX601.TEAMS.some(t => t.id === Sz.team) && typeof SZ_REG !== 'undefined' && SZ_REG[Sz.team]) return Sz.team;
    }
   } catch (e) {}
   return LT0.apply(this, arguments);
  };
 } catch (e) { fail('lt', e); }
})();
