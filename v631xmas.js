/* v631xmas.js - BAGGA LAX 1.6 B30 (Friday): CHRISTMAS PACKS - ITEMS, BOX TEAMS, CLAUSE CARD, CELLY, PICKERS.
 * New content (Charlie approved the mockups). Part 2 of 3 (art: v631art.js, packs + shop: v631shop.js).
 *  - Items: COOKIES & MILK (legendary goalie stick), BEARD GUARD (legendary collar - any player, box + field),
 *    GINGERBREAD STICK (epic = rar 2), CAN'T CATCH ME (rare celly), 2 team items (the team itself, like the Turkey Trotters
 *    team card: it turns into owning the team), NICHOLAS CLAUSE (box goalie card BXSHP-0, team SHOP, rarity line N/A).
 *  - Box N/A teams: GARDEN CITY GINGERBREADS (BXGCG) + SANTA FE ELVES (BXSFE), 20 players each, 2 uniforms each
 *    (UNI21X: own / nK / styN / kitOf / lockerTeams). In GH_REG only while box teams are (box game / box screens), or while
 *    the locker / N/A BOX browser draws - field grids never see them. Elves players carry elf631 (ears + short, v631art).
 *  - BOX COLOR WAYS (rare): an alternate uniform (k 8, UNI21.ALT8, the college alternate path) for BUFFALO, HALIFAX,
 *    ROCHESTER, VANCOUVER, SAN DIEGO, LAS VEGAS: helmet + gloves (trim) + jersey only, no belt stripe, chin guard unchanged.
 *    Items uni21|BX***|8. Locker: UNIFORMS > N/A shows each box team you own a color way for.
 *  - BOX QUICK GAME team picker: tabs BOX | N/A BOX (one row, top right, the field pickers' tab look). N/A BOX = the
 *    Gingerbreads + Elves (locked until bought: tap = where to get it). TEAMS + RATINGS (TEAMS + ROSTERS browser): an
 *    N/A BOX tab on the same tab row (tap a team = roster + ratings).
 *  - CLAUSE CARD: the game's own card (K604 draw: same frame, layout, fonts) with red + green candy stripes on the frame,
 *    snow dripping from the top and an extra strong animated shine. Team line SHOP, rarity line N/A.
 *  - CAN'T CATCH ME: the scorer runs laps around his spot, everyone nearby chases him and never catches him.
 * New storage keys: rl_x631gb, rl_x631el (team owned). Kill: window.__rl_no631 (all, at load) / __rl_no631x (live parts).
 * No existing ids, keys or net messages change. Online: all cosmetic, drawn from each player's id / kit / synced gear.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X631 || Wn.__rl_no631 || Wn.__rl_v124gb || typeof PLAYERS === 'undefined' || typeof GH_REG === 'undefined' || !Wn.V17 || !V17.BY || !Array.isArray(V17.I)) return;
 const off = () => !!(Wn.__rl_no631 || Wn.__rl_no631x || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [], log: [] };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 30) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const note = s => { LOG.log.push(s); if (LOG.log.length > 40) LOG.log.shift(); };
 const lsGet = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsSet = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const toast = (s, c) => { try { V17.toast(s, c || '#ffcc33'); } catch (e) {} };
 const inv = id => { const s = ST(); return !!(s && s.inv && (s.inv[id] | 0) > 0); };

 /* ================= items ================= */
 const IDS = { COOKIE: 'stick_x631cookie', BEARD: 'collar_x631beard', GINGER: 'stick_x631ginger', CELLY: 'celly_x631run', TGB: 'team_x631gb', TEL: 'team_x631el', CLAUSE: 'BXSHP-0' };
 const add = it => { it.b2504 = 1; it.x489 = 1; it.x631 = 1; if (!V17.BY[it.id]) { V17.BY[it.id] = it; V17.I.push(it); } return V17.BY[it.id]; };
 try {
  add({ id: IDS.COOKIE, n: 'COOKIES & MILK', sec: 'stick', slot: 'stick', rar: 2, art: 'cstick', col: '#c98a4a', col2: '#e8dcc0', brk: .006, gscGk: 1,
   d: 'GOALIES ONLY. A CHOCOLATE CHIP COOKIE HEAD DIPPED IN MILK (DRIPS AND ALL). THE CLAUSE PACK. DURABILITY: LEGENDARY. LOOKS ONLY.' });
  // B30g (Charlie): a THROAT GUARD (own slot, goalies only, the legendary guard's neck-shot cut) drawn as a white beard
  add({ id: IDS.BEARD, n: 'BEARD GUARD', sec: 'collar', slot: Wn.__rl_no631bgthr ? 'collar' : 'throat', rar: 2, art: 'collar', col: '#f6f7f9', gscGk: !Wn.__rl_no631bgthr, throat601: Wn.__rl_no631bgthr ? undefined : .85, eff: { conc: 0 }, beard631: 1,
   d: Wn.__rl_no631bgthr ? 'A BIG WHITE BEARD OVER THE CHIN GUARD. ANY PLAYER, ANY UNIFORM, BOX + FIELD. THE CLAUSE PACK. LOOKS ONLY.' : 'GOALIES ONLY. A THROAT GUARD UNDER A BIG WHITE BEARD: CUTS THE NECK-SHOT INJURY CHANCE BY 85% (NOTHING STOPS IT FULLY). BOX + FIELD. THE CLAUSE PACK.' });
  add({ id: IDS.GINGER, n: 'GINGERBREAD STICK', sec: 'stick', slot: 'stick', rar: 2, epic631: 1, art: 'cstick', col: '#a0561f', col2: '#f4f4f4', swirl: '#ffffff', brk: .01,
   d: 'LEGENDARY. A GINGERBREAD MAN HEAD WITH WHITE ICING, RED + GREEN GUMDROP BUTTONS. THE GINGERBREAD PACK. LOOKS ONLY.' });
  add({ id: IDS.CELLY, n: "CAN'T CATCH ME", sec: 'celly', slot: 'celly', rar: 1, art: 'celly', ck: 'x631run',
   d: "THE GINGERBREAD PACK. RUN, RUN, AS FAST AS YOU CAN - THE SCORER LAPS THE FLOOR AND EVERYONE CHASES HIM. COSMETIC ONLY." });
  add({ id: IDS.TGB, n: 'GARDEN CITY GINGERBREADS TEAM', sec: 'x631team', rar: 2,
   d: 'THE TEAM ITSELF, NOT A CARD YOU KEEP. A BOX N/A TEAM: PLAY AS THE GINGERBREADS IN BOX QUICK GAMES (N/A BOX TAB) WITH BOTH UNIFORMS.' });
  add({ id: IDS.TEL, n: 'SANTA FE ELVES TEAM', sec: 'x631team', rar: 2,
   d: 'THE TEAM ITSELF, NOT A CARD YOU KEEP. A BOX N/A TEAM: PLAY AS THE ELVES IN BOX QUICK GAMES (N/A BOX TAB) WITH BOTH UNIFORMS. ELVES KEEP THEIR POINTY EARS ON ANY TEAM.' });
 } catch (e) { fail('items', e); }

 /* ================= box N/A teams + players ================= */
 const GB = { id: 'BXGCG', abbr: 'GCG', name: 'GARDEN CITY GINGERBREADS', full: 'Garden City Gingerbreads', city: '', lg: 'N/A', era: 'CHRISTMAS', c1: '#a0561f', c2: '#ffffff', coach: 'Baker Crumb', coachNote: '', off: 4, def: 4, box601: true, x631: 'gb', roster: [] };
 const EL = { id: 'BXSFE', abbr: 'SFE', name: 'SANTA FE ELVES', full: 'Santa Fe Elves', city: '', lg: 'N/A', era: 'CHRISTMAS', c1: '#1fa046', c2: '#d61f2c', coach: 'Head Elf Hollis', coachNote: '', off: 4, def: 4, box601: true, x631: 'el', roster: [] };
 const TM = { BXGCG: GB, BXSFE: EL };
 const OWNK = { BXGCG: 'x631gb', BXSFE: 'x631el' };
 const TITEM = { BXGCG: IDS.TGB, BXSFE: IDS.TEL };
 const POSL = ['A', 'A', 'A', 'A', 'M', 'M', 'M', 'M', 'M', 'SSDM', 'SSDM', 'D', 'D', 'D', 'D', 'LSM', 'FO', 'G', 'M', 'G'];
 const NUMS = [7, 11, 19, 22, 3, 8, 12, 15, 27, 9, 24, 2, 5, 44, 33, 18, 4, 1, 14, 30];
 const NAMES = {
  BXGCG: ['Ginger Snap', 'Snicker Doodle', 'Short Bread', 'Sugar Sprinkles', 'Molasses Crinkle', 'Spritz Butterman', 'Linzer Jam', 'Oatmeal Raisin', 'Thumbprint Jelly', 'Mac Aroon', 'Biscotti Dunk',
   'Pfeffer Nusse', 'Snow Ball', 'Crinkle Cocoa', 'Speculoos Spice', 'Lebkuchen Hart', 'Gum Drop', 'Gingerbread House', 'Icing Piper', 'Cookie Jar'],
  BXSFE: ['Jingle Twinkletoes', 'Sparkle Evergreen', 'Holly Berry', 'Pepper Mint', 'Tinsel Tim', 'Snowflake Sam', 'Cocoa Bean', 'Garland Gus', 'Mistle Toe', 'Nutmeg Nick', 'Frosty Fingers',
   'Twinkle Lights', 'Chimney Chip', 'Bauble Bo', 'Wrapper Wren', 'Ribbon Rudy', 'Bell Jangles', 'Workshop Willie', 'Pine Needle', 'Sleigh Bell']
 };
 const BUMP = [3, 1, 0, -2, 2, 0, -1, -3, 0, 1, -2, 2, 0, -2, -3, 1, 1, 2, -4, -1];
 let built = false;
 function buildPlayers() {
  if (built) return true;
  try { if (Wn.BOX601 && BOX601.build) BOX601.build(); } catch (e) {}
  // stats from two mid box rosters (by position), with a bump per player
  const src = {};
  try { for (const tid of ['BXCAL', 'BXSAS']) { const t = Wn.BOX601 && BOX601.TEAMS.find(x => x.id === tid); for (const pid of (t && t.roster) || []) { const p = PLAYERS[pid]; if (p) (src[p.pos] = src[p.pos] || []).push(p); } } } catch (e) {}
  if (!Object.keys(src).length) return false;
  const SK = typeof SKILLS !== 'undefined' ? SKILLS : ['spd', 'pow', 'acc', 'fin', 'stk', 'str', 'def', 'gb', 'fo', 'sav'];
  for (const T0 of [GB, EL]) {
   const ids = [], used = {};
   POSL.forEach((pos, i) => {
    const id = T0.id + '-' + i; ids.push(id);
    if (PLAYERS[id]) return;
    const L = src[pos] || src.M || [], sp = L.length ? L[(used[pos] = (used[pos] || 0) + 1) % L.length] : null;
    const p = { id, n: NAMES[T0.id][i], pos, r: {}, real: false, team: T0.id, box601: true, nocard486: true, x631: 1, wnum: NUMS[i] };
    if (T0 === EL) p.elf631 = true;
    const b = BUMP[i] + (T0 === EL ? 1 : 0);
    SK.forEach(k => { const v = sp && sp.r && sp.r[k] != null ? sp.r[k] : 60; p.r[k] = Math.max(35, Math.min(97, v + (v > 20 ? b : 0))); });
    p.ovr = typeof ovrOf === 'function' ? ovrOf(p) : 72;
    let sk = null; try { const v = SKINS[id]; sk = v != null ? v : T0 === GB ? [2, 3, 2, 1, 3, 2, 4, 2][i % 8] : defaultSkin(p); } catch (e) { sk = i % 5; }
    p.skin = sk | 0;
    PLAYERS[id] = p;
   });
   T0.roster = ids;
  }
  if (!PLAYERS[IDS.CLAUSE]) {
   const p = { id: IDS.CLAUSE, n: 'Nicholas Clause', pos: 'G', r: {}, real: false, team: 'BXSHP', box601: true, nocard486: true, x631: 1, wnum: 25, skin: 0 };
   const R0 = { spd: 58, pow: 44, acc: 50, fin: 40, stk: 86, str: 72, def: 52, gb: 60, fo: 5, sav: 96 };
   SK.forEach(k => { p.r[k] = R0[k] != null ? R0[k] : 50; });
   p.ovr = typeof ovrOf === 'function' ? ovrOf(p) : 94;
   try { const v = SKINS[IDS.CLAUSE]; if (v != null) p.skin = v | 0; } catch (e) {}
   PLAYERS[IDS.CLAUSE] = p;
  }
  built = true; note('players');
  return true;
 }
 const owned = tid => !!lsGet(OWNK[tid], null);
 const mine = tid => !!TM[tid];
 // the team is yours once its team item lands (pack open / any grant path): item -> flag
 function ensure() {
  try {
   const S = ST(); if (!S || !S.inv) return;
   for (const tid in TITEM) {
    const id = TITEM[tid];
    if ((S.inv[id] | 0) > 0) { const k = () => { delete S.inv[id]; }; if (Wn.V550IS && V550IS.allow) V550IS.allow(k); else k(); lsSet(OWNK[tid], Date.now()); try { V17.save(); } catch (e) {} note('own ' + tid); try { Wn.panelDirty && panelDirty(); } catch (e) {} }
   }
   // the Clause card: the pack puts the card item in the inventory; the card collection (V22) gets it too
   if (Wn.V22 && V22.owned && V22.grantIds && (S.inv['pc27|' + IDS.CLAUSE] | 0) > 0 && !V22.owned(IDS.CLAUSE)) { buildPlayers(); V22.grantIds([IDS.CLAUSE], 'BXSHP', 'THE CLAUSE PACK'); note('clause card'); }
  } catch (e) { fail('ensure', e); }
 }
 function cardFix() {   // the card item's texts (team SHOP)
  try {
   buildPlayers();
   const id = Wn.V27 && V27.cardItem ? V27.cardItem(IDS.CLAUSE) : null, it = id && V17.BY[id];
   if (it && !it.x631) { it.x631 = 1; it.b2504 = 1; it.role27 = 'GOALIE - SHOP'; it.d = 'BOX PLAYER CARD: NICHOLAS CLAUSE (SHOP) - BOX GOALIE, OVR ' + PLAYERS[IDS.CLAUSE].ovr + '. RED SUIT, WHITE BEARD, BLACK BOOTS. THE CLAUSE PACK. BOX LAX ONLY.'; }
   return id;
  } catch (e) { fail('card', e); return null; }
 }

 /* ================= GH_REG: only while box teams are registered (or a screen that needs them) ================= */
 let browseNA = false, lockerReg = false;
 function wantReg() {
  try {
   if (lockerReg || browseNA) return true;
   if (Wn.BOX601 && BOX601.TEAMS && GH_REG[BOX601.TEAMS[0].id] === BOX601.TEAMS[0]) return true;
   const G = typeof game !== 'undefined' ? game : null;
   if (G && (mine(G.user) || mine(G.opp))) return true;
   if (Wn.BOXMENU602 && BOXMENU602.SW && BOXMENU602.SW.on) for (const t in TM) if (inBoxSeason(t)) return true;   // B30g: box season running
  } catch (e) {}
  return false;
 }
 // B30g: N/A box teams in your box season (v631gfix8 INCLUDE N/A TEAMS) stay registered
 function inBoxSeason(tid) { try { const Sz = Wn.BOXMENU602 && BOXMENU602.season(); return !!(Sz && Array.isArray(Sz.teams) && Sz.teams.indexOf(tid) >= 0); } catch (e) { return false; } }
 function sync() {
  try {
   const w = !off() && wantReg();
   if (w) buildPlayers();
   for (const tid in TM) {
    const on = w && (owned(tid) || browseNA || (typeof game !== 'undefined' && game && (game.user === tid || game.opp === tid)) || inBoxSeason(tid));
    if (on && GH_REG[tid] !== TM[tid]) GH_REG[tid] = TM[tid]; else if (!on && GH_REG[tid] === TM[tid]) delete GH_REG[tid];
   }
  } catch (e) { fail('sync', e); }
 }

 /* ================= uniforms: my 2 teams (UNI21X) + box COLOR WAYS (UNI21.ALT8, k 8) ================= */
 const KITS = {
  BXGCG: [{ jersey: '#a0561f', trim: '#ffffff', helm: '#8a4a1a', shorts: '#a0561f', g27: 'gb631H', n: 'GINGERBREAD' }, { jersey: '#f3e6c8', trim: '#7a4216', helm: '#f3e6c8', shorts: '#f3e6c8', g27: 'gb631A', n: 'ICING' }],
  BXSFE: [{ jersey: '#1fa046', trim: '#d61f2c', helm: '#1fa046', shorts: '#1fa046', g27: 'el631H', n: 'ELF GREEN' }, { jersey: '#d61f2c', trim: '#1fa046', helm: '#d61f2c', shorts: '#d61f2c', g27: 'el631A', n: 'ELF RED' }]
 };
 const kitOf = (tid, k) => { const K = KITS[tid][(k | 0) === 1 ? 1 : 0]; const o = Object.assign({}, K); delete o.n; return o; };
 try {
  const prevX = Wn.UNI21X;
  Wn.UNI21X = Object.assign({}, prevX || {}, {
   own: tid => (!off() && mine(tid)) || !!(prevX && prevX.own && prevX.own(tid)),
   nK: tid => !off() && mine(tid) ? 2 : prevX && prevX.nK ? prevX.nK(tid) : 2,
   styN: (tid, k) => !off() && mine(tid) ? KITS[tid][(k | 0) === 1 ? 1 : 0].n : prevX && prevX.styN ? prevX.styN(tid, k) : 'BASIC',
   kitOf: (tid, k) => !off() && mine(tid) ? kitOf(tid, k) : prevX && prevX.kitOf ? prevX.kitOf(tid, k) : null,
   lockerTeams: () => { const a = prevX && prevX.lockerTeams ? prevX.lockerTeams() : []; if (!off()) for (const t of lockerExtra()) if (a.indexOf(t) < 0) a.push(t); return a; },
   icon: (it, s) => prevX && prevX.icon ? prevX.icon(it, s) : null
  });
  // keep the newer icon hook chain (v631art set UNI21X.icon before us): re-read it from prevX each call
 } catch (e) { fail('uni', e); }
 const CW = {   // Charlie: these box teams' real colours. jersey + gloves (trim) + helmet only.
  BXBUF: { name: 'BLACK + ORANGE', kit: { jersey: '#151517', trim: '#ff6a13', helm: '#5b2c8f' }, note: 'BLACK JERSEY, ORANGE GLOVES + TRIM, PURPLE HELMET' },
  BXHAL: { name: 'NAVY + TEAL', kit: { jersey: '#0b2545', trim: '#00a3ad', helm: '#f4f4f4' }, note: 'NAVY JERSEY, TEAL GLOVES + TRIM, WHITE HELMET' },
  BXROC: { name: 'ARMY + GOLD', kit: { jersey: '#4b5320', trim: '#d4a017', helm: '#151517' }, note: 'ARMY GREEN JERSEY, GOLD GLOVES + TRIM, BLACK HELMET' },
  BXVAN: { name: 'BLACK + GOLD', kit: { jersey: '#151517', trim: '#d4a017', helm: '#f4f4f4' }, note: 'BLACK JERSEY, GOLD GLOVES + TRIM, WHITE HELMET' },
  BXSDG: { name: 'PURPLE + GOLD', kit: { jersey: '#4b2e83', trim: '#f1b82d', helm: '#151517' }, note: 'PURPLE JERSEY, GOLD GLOVES + TRIM, BLACK HELMET' },
  BXLVG: { name: 'BLACK + WHITE', kit: { jersey: '#151517', trim: '#f4f4f4', helm: '#151517' }, note: 'BLACK JERSEY, WHITE GLOVES + TRIM, BLACK HELMET' }
 };
 const CITY = { BXBUF: 'BUFFALO', BXHAL: 'HALIFAX', BXROC: 'ROCHESTER', BXVAN: 'VANCOUVER', BXSDG: 'SAN DIEGO', BXLVG: 'LAS VEGAS' };
 const cwId = tid => 'uni21|' + tid + '|8';
 const CWIDS = Object.keys(CW).map(cwId);
 try {
  if (Wn.UNI21 && UNI21.ALT8) {
   for (const tid in CW) if (!UNI21.ALT8[tid]) UNI21.ALT8[tid] = CW[tid];
   for (const tid in CW) add({ id: cwId(tid), n: CITY[tid] + ' COLOR WAY', sec: 'uni21', rar: 1, art: 'uni21', uni21: { tid, k: 8 }, col: CW[tid].kit.jersey, bx631: 1,
    d: 'A BOX ALTERNATE UNIFORM: ' + CW[tid].note + '. THE BOX COLOR WAY PACK OR A RARE PULL IN CARD PACKS. LOOKS ONLY.' });
  }
 } catch (e) { fail('alt8', e); }
 function lockerExtra() {
  const out = [];
  for (const tid in TM) if (owned(tid)) out.push(tid);
  for (const tid in CW) if (inv(cwId(tid))) out.push(tid);
  return out;
 }
 // locker render: my teams + box teams with a color way need T(id) while the uniform list draws
 function withReg(fn) {
  const added = [];
  try {
   lockerReg = true; buildPlayers();
   for (const tid of lockerExtra()) { const t = TM[tid] || (Wn.BOX601 && BOX601.TEAMS.find(x => x.id === tid)); if (t && !GH_REG[tid]) { GH_REG[tid] = t; added.push(tid); } }
   return fn();
  } finally { lockerReg = false; for (const tid of added) if (!wantReg() || !TM[tid]) delete GH_REG[tid]; sync(); }
 }
 function wrapLocker() {
  const cur = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.locker17;
  if (typeof cur !== 'function' || cur.__x631) return;
  const f = function () { const self = this, a = arguments; if (off()) return cur.apply(self, a); return withReg(() => cur.apply(self, a)); };
  for (const k of Object.keys(cur)) f[k] = cur[k];
  f.__x631 = 1; PANEL_RENDER.locker17 = f;
 }
 try {   // tapping a uniform tile (data-a v17uni) may read T(id) too
  if (typeof PANEL_ACT !== 'undefined' && typeof PANEL_ACT.v17uni === 'function') { const A0 = PANEL_ACT.v17uni; PANEL_ACT.v17uni = function () { const self = this, a = arguments; if (off()) return A0.apply(self, a); return withReg(() => A0.apply(self, a)); }; }
 } catch (e) { fail('uniact', e); }

 /* ================= BOX QUICK GAME: BOX | N/A BOX tabs ================= */
 const OFF2 = { bg: '#3a4a55', fg: '#cfe' }, ON2 = { bg: '#ffe14d', fg: '#0b1a20' };
 let qTab = 'box', lastQ = null;
 const naList = () => [GB, EL];
 function tabsRow(L) {   // L = [{label, on, fn}] right-aligned on the title row, same size + style as the field picker tabs
  const gap = 2, R = W - 6;
  const ws = L.map(t => Math.max(24, Math.min(46, textW(t.label, 1) + 8)));
  let x = R - ws.reduce((a, b) => a + b, 0) - gap * (L.length - 1);
  L.forEach((t, i) => { button(t.label, x, 3, ws[i], 11, t.fn, Object.assign({ fit: 1 }, t.on ? ON2 : OFF2)); x += ws[i] + gap; });
 }
 function lockTiles(list) {
  try {
   for (const tm of list) {
    if (owned(tm.id)) continue;
    for (const u of uiSpecs) if (u.label === tm.name && u.w > 20) {
     rect(u.x, u.y, u.w, u.h, 'rgba(6,10,14,.62)');
     const s = 'IN THE SHOP', tw0 = textW(s, 1) + 6, bx = Math.round(u.x + u.w / 2 - tw0 / 2), by = Math.round(u.y + u.h / 2 - 5);
     rect(bx, by + 1, tw0, 10, '#000'); rect(bx, by, tw0, 10, '#ffcc33'); text(s, u.x + u.w / 2, by + 2, 1, '#0b1a20', 'center');
    }
   }
  } catch (e) { fail('lock', e); }
 }
 try {
  const TG0 = Wn.teamGrid;
  if (typeof TG0 === 'function') Wn.teamGrid = function (title, sub, onPick, opts) {
   try {
    if (!off() && scr() === 'flow609q' && opts && Array.isArray(opts.pool) && (title === 'PICK YOUR TEAM' || title === 'PICK OPPONENT') && Wn.FLOW609 && FLOW609.S) {
     const Q = FLOW609.S.bq; if (Q !== lastQ) { lastQ = Q; qTab = 'box'; }
     buildPlayers(); sync();
     const a = Array.prototype.slice.call(arguments);
     if (title === 'PICK OPPONENT' && Q && mine(Q.mine)) a[1] = 'YOU: ' + TM[Q.mine].name;
     if (qTab === 'na') {
      a[0] = title + ' ';   // (the trailing space keeps the box card-team pool hook off this list)
      a[3] = Object.assign({}, opts, { pool: naList() });
      a[2] = id => { if (!owned(id)) { toast((TM[id] ? TM[id].name : 'THIS TEAM') + ': IN THE ' + (id === 'BXGCG' ? 'GINGERBREAD' : 'SANTA FE ELVES') + ' PACK (YARD SALE)'); return; } sync(); return onPick(id); };
     }
     const r = TG0.apply(this, a);
     if (qTab === 'na') lockTiles(naList());
     tabsRow([{ label: 'BOX', on: qTab === 'box', fn: () => { qTab = 'box'; } }, { label: 'N/A BOX', on: qTab === 'na', fn: () => { qTab = 'na'; } }]);
     return r;
    }
   } catch (e) { fail('tg', e); }
   return TG0.apply(this, arguments);
  };
 } catch (e) { fail('wrapTG', e); }
 function start631(a, b) {
  buildPlayers();
  const keep = {}; try { for (const k of ['qteam16', 'qplay26', 'team']) keep[k] = LS.get(k, null); } catch (e) {}
  try {
   BOX601.build(); BOX601.reg(true);
   for (const tid of [a, b]) if (TM[tid]) GH_REG[tid] = TM[tid];
   try { if (Wn.BCT612 && BCT612.reg) BCT612.reg(); } catch (e) {}
   note('start ' + a + ' v ' + b);
   newGame(a, b, 'quick', true, { box601: 1, label: 'BOX LAX' });
  } catch (e) { fail('start', e); }
  try { for (const k in keep) { if (keep[k] == null) (LS.del ? LS.del(k) : LS.set(k, null)); else LS.set(k, keep[k]); } } catch (e) {}
 }
 function wrapStart() {
  if (!Wn.BOX601 || typeof BOX601.start !== 'function' || BOX601.start.__x631) return;
  const s0 = BOX601.start;
  const f = function (a, b) { if (!off() && (mine(a) || mine(b))) return start631(a, b); return s0.apply(this, arguments); };
  f.__x631 = 1; f.__bct612 = s0.__bct612; BOX601.start = f;
 }

 /* ================= TEAMS + RATINGS (TEAMS + ROSTERS browser): N/A BOX tab ================= */
 const TABL = ['PRO', 'WORLD', 'COLLEGE', 'N/A', 'COLLAB', 'BOX'];
 let lastTabs = null, lastBack = null, titleR = 0;
 const browsing = () => { try { return scr() === 'pickTeam' && typeof menuSel !== 'undefined' && menuSel && menuSel.mode === 'browse'; } catch (e) { return false; } };
 function layTabs(L) {   // = v609flow oneRow (same sizes / colours), with N/A BOX at the end
  const n = L.length, gap = 2, R = W - 6, left = Math.max(Math.round(W * .45), Math.ceil(titleR) + 4), span = R - left;
  const w = Math.max(18, Math.min(40, Math.floor((span - gap * (n - 1)) / n)));
  const x0 = R - (w * n + gap * (n - 1));
  L.forEach((t, i) => button(t.label, x0 + i * (w + gap), 3, w, 11, t.fn, Object.assign({}, t.opt, { fit: 1 })));
 }
 function naTab() { return { label: 'N/A BOX', fn: () => { browseNA = true; sync(); }, opt: browseNA ? { bg: '#ff4f5e', fg: '#0b1a20' } : OFF2 }; }
 function drawNA() {
  bgStripes(true);
  const title = 'TEAMS + ROSTERS';
  text('N/A BOX TEAMS - TAP A TEAM FOR ITS ROSTER + RATINGS', W / 2, 16, 1, '#8fe3f0', 'center');
  const R = Math.round(W * .45) - 4, w2 = textW(title, 2);
  if (W / 2 + w2 / 2 <= R) text(title, W / 2, 4, 2, '#fff', 'center', '#000'); else if (R - 2 >= w2) text(title, Math.round((2 + R) / 2), 4, 2, '#fff', 'center', '#000'); else text(title, Math.round((2 + R) / 2), 6, 1, '#fff', 'center', '#000');
  titleR = Math.max(titleR, W / 2 + w2 / 2 <= R ? W / 2 + w2 / 2 : R);
  const L = (lastTabs || []).map(t => ({ label: t.label, fn: () => { browseNA = false; sync(); t.fn(); }, opt: OFF2 }));
  L.push(naTab()); layTabs(L);
  const cols = 5, gap = 3, cw = Math.floor((W - 16 - gap * (cols - 1)) / cols), chh = 27, x0 = 8, y0 = 25;
  naList().forEach((tm, i) => {
   const cx = x0 + i % cols * (cw + gap), cy = y0 + Math.floor(i / cols) * (chh + gap);
   hit('TEAM-' + tm.id, cx, cy, cw, chh, () => { buildPlayers(); browseNA = true; sync(); openRoster(tm.id, 'real', 'pickTeam'); }, tm.name);
   rect(cx, cy + 2, cw, chh, '#000'); rect(cx, cy, cw, chh, '#1a2430'); rect(cx, cy, cw, 2, tm.c1);
   try { badge(tm, cx + cw / 2 - 6, cy + 3, 1); } catch (e) {}
   const nm = textW(tm.name) <= cw - 2 ? tm.name : (textW(tm.name.split(' ').slice(-1)[0]) <= cw - 2 ? tm.name.split(' ').slice(-1)[0] : tm.abbr);
   text(nm, cx + cw / 2, cy + 20, 1, '#fff', 'center');
   if (!owned(tm.id)) { const s = 'SHOP'; rect(cx + cw - textW(s) - 5, cy + 3, textW(s) + 4, 8, '#ffcc33'); text(s, cx + cw - textW(s) - 3, cy + 4, 1, '#0b1a20'); }
  });
  if (lastBack) button('BACK', lastBack.x, lastBack.y, lastBack.w, lastBack.h, () => { browseNA = false; sync(); lastBack.fn(); }, lastBack.opt);
 }
 try {
  const DPT0 = Wn.drawPickTeam;
  if (typeof DPT0 === 'function') Wn.drawPickTeam = function () {
   if (off() || !browsing()) { if (!off() && browseNA && scr() !== 'roster') { browseNA = false; sync(); } return DPT0.apply(this, arguments); }
   if (browseNA) { try { drawNA(); return; } catch (e) { fail('na', e); browseNA = false; } }
   const B0 = Wn.button, T0 = Wn.text, got = [];
   let bk = null;
   Wn.button = function (label, x, y, w, h, fn, opt) {
    if (TABL.indexOf(label) >= 0 && y < 30 && h <= 12) { const i = got.findIndex(t => t.label === label); const e = { label, fn, opt: opt || {} }; if (i >= 0) got[i] = e; else got.push(e); return; }
    if (label === 'BACK') bk = { x, y, w, h, fn, opt };
    return B0.apply(this, arguments);
   };
   Wn.text = function (s, x, y, sc, col, al) { if (s === 'TEAMS + ROSTERS' && y < 12) { const w = textW(s, sc || 1); titleR = al === 'center' ? x + w / 2 : x + w; } return T0.apply(this, arguments); };
   let r;
   try { r = DPT0.apply(this, arguments); } finally { Wn.button = B0; Wn.text = T0; }
   try {
    if (got.length) { lastTabs = got.slice(); const L = got.slice(); L.push(naTab()); layTabs(L); }
    if (bk) lastBack = bk;
   } catch (e) { fail('tabs', e); }
   return r;
  };
 } catch (e) { fail('wrapDPT', e); }

 /* ================= NICHOLAS CLAUSE card (the game's card renderer + candy stripes, snow, extra shine) ================= */
 const SANTA_KIT = { jersey: '#d61f2c', trim: '#ffffff', helm: '#d61f2c' };
 function clauseArt() {
  try {
   buildPlayers();
   const pl = PLAYERS[IDS.CLAUSE]; if (!pl || !Wn.X631A) return null;
   const n0 = RL12.FR.bxgoalie_stand_front ? 'bxgoalie_stand_front' : 'g_idle';
   let n = n0; try { if (Wn.VAR601 && VAR601.variant) n = VAR601.variant(n0, { stick: IDS.COOKIE }) || n0; } catch (e) {}
   n = X631A.variant(n, pl, { stick: IDS.COOKIE }, SANTA_KIT);
   const f = RL12.FR[n]; if (!f) return null;
   const c = document.createElement('canvas'); c.width = 48; c.height = 44; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
   const ax = Math.round(24 - f[3][0].length / 2 + f[0]), ay = 43;
   const was = Wn.__box601spr; Wn.__box601spr = 1;
   try { RL12.draw(x, n, ax, ay, SANTA_KIT, true, { skin: pl.skin | 0, shadow: false }); } finally { Wn.__box601spr = was; }
   try { const w = f[3][0].length, bx = ax - f[0], by = ay - f[1]; X631A.headPaint((q, r, col) => { x.fillStyle = col; x.fillRect(bx + q, by + r, 1, 1); }, n, false, 'ck'); } catch (e) {}
   // crop empty rows under the feet
   const d = x.getImageData(0, 0, 48, 44).data; let yb = 43; for (let y = 43; y >= 0; y--) { let any = false; for (let X = 0; X < 48; X++) if (d[(y * 48 + X) * 4 + 3]) { any = true; break; } if (any) { yb = y; break; } }
   const o = document.createElement('canvas'); o.width = 48; o.height = yb + 1; o.getContext('2d').drawImage(c, 0, 0); return o;
  } catch (e) { fail('art', e); return null; }
 }
 const CARDU = new Map();
 function clauseUrl(el) {
  const sil = el.classList.contains('lk'), k = sil ? 's' : 'n';
  if (CARDU.has(k)) return CARDU.get(k);
  const K = Wn.K604; if (!K || !K.specOf || !K.draw) return null;
  const s = K.specOf(el); if (!s) return null;
  Object.assign(s, { pal: 'AA', bpal: 'L', label: 'N/A', banner: ['#1f7a32', '#ffffff', '#c8202a'], dark: ['#3a0a12', '#082414'], halo: '#ffffff', artedge: '#ffffff', ab: 'SHOP', c1: '#c8202a', c2: '#1f7a32', box: 1, tags: [], kind: 'x631', sil, rr605: 1 });
  const art = clauseArt(); if (art) { s.art = art; s.artFeet = 1; s.artKey = null; }
  const c = K.draw(s);
  try { candy(c); } catch (e) { fail('candy', e); }
  if (sil) { const x = c.getContext('2d'); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }
  const u = c.toDataURL(); CARDU.set(k, u); return u;
 }
 function candy(c) {   // red + green stripes on the frame metal, snow dripping from the top, flakes in the art window
  const S = c.width / 60, x = c.getContext('2d'), id = x.getImageData(0, 0, c.width, c.height), d = id.data, Wd = c.width, Hd = c.height;
  const inArt = (X, Y) => X >= 6 * S && X < 54 * S && Y >= 6 * S && Y < 46 * S;
  for (let Y = 0; Y < Hd; Y++) for (let X = 0; X < Wd; X++) {
   const i = (Y * Wd + X) * 4; if (!d[i + 3] || inArt(X, Y)) continue;
   const r = d[i], gg = d[i + 1], b = d[i + 2];
   if (r > gg + 50 && r > b + 50 && (X < 5 * S || X >= 55 * S || Y < 5 * S || Y >= 79 * S)) {
    if (Math.floor((X + Y) / (4 * S)) % 2) { d[i] = Math.round(gg * .5 + 20); d[i + 1] = Math.min(255, Math.round(r * .78)); d[i + 2] = Math.round(b * .5 + 30); }
   }
  }
  x.putImageData(id, 0, 0);
  // snow cap + drips (only on the card, corners stay clear)
  const solid = (X, Y) => { const i = (Y * Wd + X) * 4; return d[i + 3] > 0; };
  for (let q = 0; q < 60; q++) {
   const len = 2 + ((q * 37 + 11) % 13 < 4 ? 3 + (q * 7) % 4 : (q * 5) % 2), X = q * S;
   for (let r = 0; r < len; r++) { const Y = r * S; if (!solid(X + Math.floor(S / 2), Y + Math.floor(S / 2))) continue; x.fillStyle = r === len - 1 ? '#d9e6f2' : '#ffffff'; x.fillRect(X, Y, S, S); }
  }
  for (const [fx, fy] of [[9, 9], [47, 12], [12, 30], [50, 34], [44, 8], [8, 40], [28, 8]]) { x.fillStyle = '#ffffff'; x.fillRect(fx * S, fy * S, S, S); x.globalAlpha = .55; x.fillRect((fx - 1) * S, fy * S, S, S); x.fillRect((fx + 1) * S, fy * S, S, S); x.fillRect(fx * S, (fy - 1) * S, S, S); x.fillRect(fx * S, (fy + 1) * S, S, S); x.globalAlpha = 1; }
 }
 const isClauseEl = el => { const k = el.getAttribute('data-k604') || ''; return el.getAttribute('data-pid') === IDS.CLAUSE || k.indexOf('|NICHOLAS|CLAUSE|') >= 0; };
 function fixCard(el) {
  try {
   if (off() || !el || !el.classList || !el.classList.contains('k604') || !isClauseEl(el)) return;
   const im = el.querySelector(':scope > img.k604i'); if (!im) return;
   const u = clauseUrl(el); if (!u) return;
   if (im.getAttribute('src') !== u) im.src = u;
   el.classList.add('x631nc');
  } catch (e) { fail('fix', e); }
 }
 try {
  const st = document.createElement('style'); st.id = 'x631css';
  st.textContent = 'html body :is(.c17,.cd).k604.x631nc{box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 8px #ff3344,0 0 14px #1fa046!important;animation:x631g 1.6s ease-in-out infinite!important}' +
   '@keyframes x631g{50%{box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 12px #1fa046,0 0 20px #ff3344}}' +
   'html body :is(.c17,.cd).k604.x631nc:not(.lk)::after{content:""!important;display:block!important;position:absolute!important;inset:-40%!important;width:auto!important;height:auto!important;z-index:2;pointer-events:none;background:linear-gradient(115deg,transparent 0 38%,rgba(255,255,255,.35) 42%,rgba(255,255,255,.85) 47%,rgba(255,240,200,.45) 51%,transparent 56% 100%)!important;animation:x631s 1.25s linear infinite!important;opacity:1!important;transform-origin:50% 50%}' +
   '@keyframes x631s{0%{transform:translateX(-60%)}100%{transform:translateX(60%)}}' +
   '@media (prefers-reduced-motion:reduce){html body :is(.c17,.cd).k604.x631nc,html body :is(.c17,.cd).k604.x631nc::after{animation:none!important}}';
  (document.head || document.documentElement).appendChild(st);
  const mo = new MutationObserver(ms => { for (const m of ms) { const t = m.target; if (t && t.nodeType === 1) { if (m.type === 'attributes') fixCard(t.tagName === 'IMG' ? t.parentNode : t); } } });
  const go = () => { try { mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-k604', 'src'] }); for (const el of document.querySelectorAll('.k604')) fixCard(el); } catch (e) { fail('mo', e); } };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
 } catch (e) { fail('css', e); }

 /* ================= CAN'T CATCH ME celly ================= */
 const DUR = 4.4;
 const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
 function body(n, x, y, kit, face, pl) {
  try { scaled12(Math.round(x), Math.round(y), () => { RL12.draw(g, RL12.FR[n] ? n : 'idle', Math.round(x), Math.round(y), kit, face, { skin: pl ? (typeof skinOf === 'function' ? skinOf(pl) : 0) : 0, shadow: false }); }); } catch (e) { fail('body', e); }
 }
 function drawRun(c, t) {
  const A = c.a631 || c.actors || [], a = A[0]; if (!a) return;
  const cx = c.sx, cy = c.sy - 6, rx = 38, ry = 15, w = 2.4, k0 = Math.floor(t * 10);
  const pos = ph => [cx + Math.cos(ph) * rx, cy + Math.sin(ph) * ry];
  const runners = [{ ph: t * w, kit: a.kit, pl: a.pl, me: 1 }];
  (c.ch631 || []).forEach((q, i) => runners.push({ ph: t * w - .85 - i * .42 - Math.min(.3, t * .05), kit: q.kit, pl: q.pl }));
  const L = runners.map(r => { const [x, y] = pos(r.ph); const [x2] = pos(r.ph + .05); return { x, y, face: x2 >= x, r }; }).sort((p, q) => p.y - q.y);
  for (const o of L) { R(o.x - 4, o.y, 9, 2, 'rgba(0,0,0,.25)'); body('run' + ((k0 + (o.r.me ? 0 : 2)) & 3), o.x, o.y, o.r.kit, o.face, o.r.pl); }
  const me = L.find(o => o.r.me);
  if (me) {
   const s = t < 2 ? "CAN'T CATCH ME!" : 'RUN RUN AS FAST AS YOU CAN!', tw0 = textW(s, 1);
   let bx = Math.round(me.x - tw0 / 2 - 3); const by = Math.round(me.y - 40);
   try { if (c.g631) bx = Math.max(Math.round(camX) + 2, Math.min(Math.round(camX) + W - tw0 - 8, bx)); else bx = Math.max(1, Math.min(160 - tw0 - 7, bx)); } catch (e) {}
   R(bx, by + 1, tw0 + 6, 9, '#000'); R(bx, by, tw0 + 6, 9, '#ffffff'); R(Math.max(bx + 2, Math.min(bx + tw0 + 2, Math.round(me.x) - 1)), by + 9, 3, 2, '#ffffff');
   text(s, bx + 3 + tw0 / 2, by + 2, 1, '#7a4216', 'center');
  }
 }
 const offCel = () => off() || !!Wn.__rl_no631cel;
 let CUR = null;
 function pre() {
  const G = typeof game !== 'undefined' ? game : null, c = G && G.c17;
  if (CUR && (!c || c !== CUR)) { for (const q of CUR.hid631 || []) q._c17h = false; CUR = null; }   // the game unhides c.actors only: unhide ours
  if (!c || c.x631 || c.ck !== 'x631run' || offCel()) return;
  // the CPU picks cellys from every item (cellyPickAI): a pack celly stays with its owners - CPU gets a basic one (as v565 does)
  const online = !!(G.meta && G.meta.online) || G.mode === 'online' || !!(Wn.RLNET && RLNET.inGame);
  if (c.side !== 0 && !online) { const L = ['celly_bowling', 'celly_rowboat', 'celly_dominoes'].filter(id => V17.BY[id]); const id = L[Math.floor(Math.random() * L.length)] || 'celly_sweep'; if (V17.BY[id]) { c.cid = id; c.ck = V17.BY[id].ck; } return; }
  c.x631 = 1; c.g631 = 1; c.a631 = c.actors; c.actors = []; c.dur = DUR;
  try {   // chasers: the scorer's teammates in the celly + the closest players of the other team
   const A = c.a631 || [], me = A[0], ch = A.slice(1, 3).map(q => ({ kit: q.kit, pl: q.pl }));
   const ps = (G.players || []).filter(p => p && p.pl && (!me || p.pl !== me.pl) && !(typeof isKeeper === 'function' && isKeeper(p)));
   const myKit = me && me.kit && me.kit.jersey;
   const opp = ps.filter(p => p._kit && p._kit.jersey !== myKit).sort((p, q) => Math.hypot(p.x - c.sx, p.y - c.sy) - Math.hypot(q.x - c.sx, q.y - c.sy)).slice(0, 4 - ch.length);
   c.ch631 = ch.concat(opp.map(p => ({ kit: p._kit, pl: p.pl })));
   c.hid631 = A.map(q => q.src).filter(Boolean).concat(opp); for (const q of opp) q._c17h = true;   // the chasers leave their spots (drawn running)
   CUR = c;
  } catch (e) { c.ch631 = []; fail('chasers', e); }
 }
 function post() {
  const G = typeof game !== 'undefined' ? game : null, c = G && G.c17;
  if (!c || !c.x631 || c.ck !== 'x631run' || scr() !== 'banner' || G.tutorial) return;
  g.save();
  try { g.translate(-Math.round(camX), 0); drawRun(c, c.t); } catch (e) { fail('post', e); } finally { g.restore(); }
  try { const x = Math.round(W / 2 - 60), y = H - 11; rect(x, y + 1, 32, 10, '#000'); rect(x, y, 32, 10, '#ffffff'); text('SKIP', x + 16, y + 3, 1, '#0b1a20', 'center'); } catch (e) {}
 }
 try {
  if (typeof render === 'function') {
   const R0 = render;
   render = function () {
    if (off()) return R0.apply(this, arguments);
    try { pre(); } catch (e) { fail('pre', e); }
    try { return R0.apply(this, arguments); } finally { try { post(); } catch (e) { fail('postr', e); } }
   };
  }
  if (typeof V17.drawCelly35 === 'function') { const D0 = V17.drawCelly35; V17.drawCelly35 = function () { const r = D0.apply(this, arguments); try { const c = game && game.c17; if (!offCel() && c && c.ck === 'x631run') drawRun(c, c.t); } catch (e) { fail('clip', e); } return r; }; }
 } catch (e) { fail('render', e); }
 // previews (locker celly preview, shop popups): a looping canvas
 function kitNow() { try { const tid = (Wn.BOX601 && BOX601.lobby && BOX601.lobby() && BOX601.myTeam && BOX601.myTeam()) || (typeof lobbyTeam === 'function' && lobbyTeam()); if (tid && typeof lobbyKit === 'function') return lobbyKit(tid); } catch (e) {} return kitOf('BXGCG', 0); }
 const T0 = new WeakMap();
 function celFrame(cv) {
  if (!T0.has(cv)) T0.set(cv, performance.now());
  const t = Math.min((performance.now() - T0.get(cv)) / 1e3 % (DUR + .6), DUR);
  const x = cv.getContext('2d'), kk = g; x.imageSmoothingEnabled = false; g = x;
  try {
   x.setTransform(cv.width / 160, 0, 0, cv.width / 160, 0, 0);
   const h = cv.height * 160 / cv.width;
   x.fillStyle = '#2c7639'; x.fillRect(0, 0, 160, h); x.fillStyle = '#3a8a48'; for (let i = 0; i < 160; i += 16) x.fillRect(i, 0, 8, h);
   drawRun({ sx: 80, sy: h - 16, a631: [{ kit: kitNow(), pl: null }], ch631: [{ kit: { jersey: '#f4f4f4', trim: '#c8202a', helm: '#c8202a' } }, { kit: { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' } }, { kit: { jersey: '#f4f4f4', trim: '#c8202a', helm: '#c8202a' } }] }, t);
  } catch (e) { fail('pv', e); } finally { x.setTransform(1, 0, 0, 1, 0, 0); g = kk; }
 }
 try {
  const prevW = (Wn.W610 = Wn.W610 || {}).preview;
  Wn.W610.preview = id => (prevW && prevW(id)) || (id === IDS.CELLY ? (() => { const c = document.createElement('canvas'); c.width = 480; c.height = 192; c.className = 'cprev631'; c.style.width = '320px'; c.style.imageRendering = 'pixelated'; return c; })() : null);
  const loop = () => { try { if (!offCel()) { for (const cv of document.querySelectorAll('canvas.cprev17[data-c="' + IDS.CELLY + '"]')) { cv.classList.replace('cprev17', 'cprev631'); } for (const cv of document.querySelectorAll('canvas.cprev631')) celFrame(cv); } } catch (e) { fail('loop', e); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
 } catch (e) { fail('prev', e); }

 /* ================= EPIC label: the game has 3 tiers (COMMON / RARE / LEGENDARY); the GINGERBREAD STICK is a legendary-tier
  item whose tiles say EPIC (Charlie) in purple. Text only - value, odds and sell price stay the legendary tier's. ================= */
 function epic(root) {
  return; // B32: LEGENDARY everywhere (no EPIC tier in the game - Charlie)
  try { for (const el of (root || document).querySelectorAll('.c17[data-v="' + IDS.GINGER + '"] .rr, .c17[aria-label^="GINGERBREAD STICK"] .rr')) if (/LEGENDARY/.test(el.textContent) && !el.dataset.x631) { el.textContent = el.textContent.replace('LEGENDARY', 'EPIC'); el.style.color = '#c77dff'; el.dataset.x631 = '1'; } } catch (e) {}
 }
 // locker UNIFORMS: a box team's section shows BASIC, WHITE + its COLOR WAY only (box teams have no other uniform items)
 function boxUni(root) {
  try {
   for (const sec of (root || document).querySelectorAll('.uni2319[data-t^="BX"]')) {
    const tid = sec.getAttribute('data-t'); if (sec.dataset.x631) continue;
    if (TM[tid]) { sec.dataset.x631 = '1'; for (const b of sec.querySelectorAll('[data-a="v17uni"]')) { const k = +String(b.getAttribute('data-v') || '').split('|')[1], nm = b.querySelector('.nm'); if (nm && KITS[tid][k]) nm.textContent = KITS[tid][k].n; } continue; }
    if (!CW[tid]) continue;
    sec.dataset.x631 = '1'; let n = 0, got = 0;
    for (const b of sec.querySelectorAll('[data-a="v17uni"]')) {
     const k = +String(b.getAttribute('data-v') || '').split('|')[1];
     if (k >= 2 && k <= 7) { b.style.display = 'none'; continue; }
     n++; if (!b.classList.contains('lk')) got++;
     if (k === 8) { const nm = b.querySelector('.nm'); if (nm) nm.textContent = 'COLOR WAY'; const w = b.querySelector('.wh17'); if (w) w.textContent = 'COLOR WAY PACK'; }
    }
    const sp = sec.querySelector('.sh17 span'); if (sp) sp.textContent = got + ' / ' + n;
   }
  } catch (e) { fail('boxUni', e); }
 }
 try { const go = () => { const mo2 = new MutationObserver(() => { if (!off()) { const pn = document.getElementById('panel'); epic(pn); boxUni(pn); } }); const pn = document.getElementById('panel'); if (pn) mo2.observe(pn, { childList: true, subtree: true }); }; if (document.body) go(); else document.addEventListener('DOMContentLoaded', go); } catch (e) {}

 /* ================= install ================= */
 setInterval(() => { try { if (off()) return; ensure(); sync(); wrapStart(); wrapLocker(); if (Wn.V27 && V27.cardItem && built) cardFix(); } catch (e) {} }, 500);
 try { buildPlayers(); ensure(); wrapStart(); wrapLocker(); } catch (e) { fail('boot', e); }
 Wn.X631 = { LOG, IDS, TM, KITS, CW, CWIDS, cwId, owned, mine, buildPlayers, sync, ensure, cardFix, clauseArt, clauseUrl, drawRun, kitOf, candy, ownKey: OWNK, setTab: t => { qTab = t; }, tab: () => qTab, browseNA: v => { browseNA = !!v; sync(); } };
})();
