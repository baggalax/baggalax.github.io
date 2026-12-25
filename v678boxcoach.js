/* v678boxcoach.js - BAGGA LAX 1.6.2 / 1.7 (Friday + Chucks): BOX COACHES.
 * Ask (Charlie, Dec 12 2026): 14 box head coaches (one per box team) in the field-coach sprite build; shown at the box lobby
 *  coach stop; box coach cards (round box frame) in the Locker CARDS > COACH tab with a BOX tag; dropping from box packs and
 *  the coach-card packs; a box season title = that team's coach card with the COLLECT pop-up (past box titles: once, at
 *  login); box card teams now need a BOX coach card (old ones locked until one is added). Field card teams unchanged.
 * Was: v630safe gave the box teams made-up coach names and coach cards drawn by v604's random coach sprite (hash of the
 *  name), no style boost, no collect pop-up, and a box card team could use any coach card (v620bct).
 * How (add-on only; no game.js / items17 / index.html / sw.js edits; no ids, storage keys or net messages changed):
 *  NAMES   - one data map (BXC below). Applied to BOX601.TEAMS[].coach (= T(tid).coach, used by V232 coach cards, lobby
 *            base coach, card team names). Owned box coach cards saved under v630's old names are renamed once.
 *  ART     - each coach has a fixed look (head / hair / skin / face / top) built from v604's coach sprite parts (same 18x22
 *            grid, outline, palette, team colours on the top). K604.specOf is wrapped (lobby stop art), and card faces of
 *            box coaches are repainted with K604.draw from that spec (+ a BOX tag). N/A teams: themed (baker / elf).
 *  STYLE   - each box coach gets one of the game's coach styles (COACH_STYLES, same +2/+3 values as field coaches). The
 *            lobby EFFECTS read it (V17.coachPool().find falls back to box coaches; the list itself is unchanged), and a
 *            box season (offline) uses your box team's coach (card team: its box coach card) as the season head coach.
 *  PACKS   - box player packs (bxp601 5 %, bxl601 10 %) can drop a box coach you don't own; the coach-card packs (daily /
 *            basic / rare / legendary) keep v630's drop. No other pack.
 *  TITLE   - V22.titleCheck: a box season title gives that team's coach (card team: your current box team's) + COLLECT.
 *            RETRO: past box titles (BBS trophy keys, title card flips, a finished box season) -> once, flag rl_bxc678.
 *  LOCK    - box card team editor (v620 box mode) lists / accepts only box coach cards; a box card team without one can't
 *            start a game or a box season: pop-up with a button straight to its coach picker.
 * ROUND 2 (Charlie, same day):
 *  COVERAGE - every field + box team has a head coach: world teams, N/A (Ghosts, Army, Navy, Air Force, Marines, Coast Guard,
 *            Space Force, Turkey Trotters), collab (Good Stick Co., Watch More Box) - data map FC / BXC; themed ones look like
 *            their players (ghost skin, short elf with elf ears, turkey head, Holstein cow). Cards saved under a generic
 *            '<TEAM> HEAD COACH' name are renamed to the new coach.
 *  DRAFT    - field season head coach draft lists every field coach (pro + college + world + N/A + collab); a new box
 *            season (real box team) drafts from every box coach. A title with a drafted coach = his card + COLLECT.
 *  STATS    - the WHITE boost key reads COACH/CREW (the season coach boost already rides that white layer).
 *  BACKFILL - past titles with any real team (title keys, title card flips, saved season / world games) -> that team's
 *            coach card once at login with COLLECT (flag rl_bxc678.f). Draft only: kill window.__rl_no678draft.
 * Kill switch: window.__rl_no678bc = true (read live for art, rules, drops, lock, collect; set before load for the old names;
 *  cards already granted stay).
 * Telemetry: window.BXC678 { err, faces, drops, grants, locks }.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.BXC678) return;
 const L = Wn.BXC678 = { err: [], faces: 0, drops: [], grants: [], locks: 0, retro: null };
 const off = () => !!(Wn.__rl_no678bc || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const up = s => String(s == null ? '' : s).toUpperCase().trim();
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };

 /* ===== THE DATA MAP (Charlie: edit names / looks here) =====
  * head: cap visor short buzz curly bald side(balding) toque elf | hair: black brown blond gray red white
  * skin: fair light warm ruddy olive ginger | face: '' stubble mustache goatee beard | top: clip whistle hoodie
  * st: coach style (0 FACEOFF GURU, 1 D-FIRST GRINDER, 2 RUN-AND-GUN, 3 SHOOTING COACH, 4 GOALIE WHISPERER,
  *     5 GROUND BALL GUY, 6 POWER GUY, 7 STICK WIZARD, 8 OLD-SCHOOL HITTER) | r: 0 common, 1 rare */
 const BXC = {
  BXBUF: { n: 'Hank Torvald',      head: 'bald',  hair: 'gray',  skin: 'fair',  face: 'stubble',  top: 'clip',    st: 3, r: 1 },
  BXCAL: { n: 'Brock Halverson',   head: 'short', hair: 'brown', skin: 'light', face: '',         top: 'whistle', st: 7, r: 1 },
  BXCOL: { n: 'Phil Cormack',      head: 'short', hair: 'gray',  skin: 'ruddy', face: 'goatee',   top: 'hoodie',  st: 1, r: 0 },
  BXGEO: { n: 'Ned Corbett',       head: 'side',  hair: 'gray',  skin: 'fair',  face: 'mustache', top: 'clip',    st: 2, r: 0 },
  BXHAL: { n: 'Marco Antonelli',   head: 'buzz',  hair: 'black', skin: 'olive', face: 'stubble',  top: 'whistle', st: 6, r: 0 },
  BXLVG: { n: 'Dale Whitaker',     head: 'buzz',  hair: 'brown', skin: 'light', face: 'beard',    top: 'hoodie',  st: 5, r: 0 },
  BXOSH: { n: 'Gord Kellerman',    head: 'short', hair: 'blond', skin: 'ruddy', face: '',         top: 'clip',    st: 8, r: 0 },
  BXOTT: { n: 'Doug MacAllister',  head: 'short', hair: 'red',   skin: 'fair',  face: 'beard',    top: 'whistle', st: 4, r: 0 },
  BXPHI: { n: 'Owen Riggs',        head: 'curly', hair: 'brown', skin: 'light', face: '',         top: 'hoodie',  st: 0, r: 0 },
  BXROC: { n: 'Rusty Malone',      head: 'short', hair: 'white', skin: 'warm',  face: 'mustache', top: 'clip',    st: 1, r: 1 },
  BXSDG: { n: 'Pete Marlowe',      head: 'bald',  hair: 'brown', skin: 'light', face: 'beard',    top: 'hoodie',  st: 8, r: 0 },
  BXSAS: { n: 'Dwayne Kessler',    head: 'cap',   hair: 'white', skin: 'fair',  face: 'mustache', top: 'clip',    st: 0, r: 1 },
  BXTOR: { n: 'Mitch Thornbury',   head: 'visor', hair: 'blond', skin: 'warm',  face: 'stubble',  top: 'whistle', st: 2, r: 0 },
  BXVAN: { n: 'Kirk Petrovsky',    head: 'short', hair: 'black', skin: 'light', face: 'goatee',   top: 'whistle', st: 3, r: 0 },
  // N/A box teams: themed base coaches (names are the teams' own)
  BXGCG: { n: 'Baker Crumb',       head: 'toque', hair: 'white', skin: 'ginger', face: 'mustache', top: 'clip',   st: 6, r: 0, na: 1 },
  BXSFE: { n: 'Head Elf Hollis',   head: 'elf',   hair: 'red',   skin: 'fair',  face: 'stubble',  top: 'whistle', st: 7, r: 0, na: 1, short: 1 },
  // collab box team (1.7 tree only: Watch More Box, cow-print players) - its own name stays
  BXWMB: { n: 'Coach Holstein',    head: 'cow',   hair: 'black', skin: 'cow',   face: '',         top: 'whistle', st: 6, r: 0, na: 1 }
 };
 /* Field teams that had no coach (round 2, Charlie): N/A + collab teams themed like their players, world teams.
  * Same keys as above. Their cards use the field frame (square corners). */
 const FC = {
  GHO:   { n: 'Phantom Beaumont',   head: 'short', hair: 'white', skin: 'ghost',  face: '',         top: 'whistle', st: 4 },
  VTARM: { n: 'Sgt Hank Mercer',    head: 'cap',   hair: 'gray',  skin: 'warm',   face: 'mustache', top: 'clip',    st: 8 },
  VTNAV: { n: 'Cmdr Ray Holloway',  head: 'cap',   hair: 'brown', skin: 'light',  face: '',         top: 'whistle', st: 2 },
  VTAF:  { n: 'Col Dean Whitfield', head: 'visor', hair: 'blond', skin: 'fair',   face: '',         top: 'hoodie',  st: 3 },
  VTMAR: { n: 'Gunny Rex Calhoun',  head: 'buzz',  hair: 'brown', skin: 'ruddy',  face: 'stubble',  top: 'clip',    st: 1 },
  VTCG:  { n: 'Capt Lou Brandt',    head: 'cap',   hair: 'gray',  skin: 'fair',   face: 'beard',    top: 'whistle', st: 5 },
  VTSF:  { n: 'Cmdr Nova Quinn',    head: 'visor', hair: 'black', skin: 'olive',  face: 'goatee',   top: 'hoodie',  st: 7 },
  TKT:   { n: 'Tom Gobbler',        head: 'turkey', hair: 'brown', skin: 'turkey', face: '',        top: 'clip',    st: 2 },
  GSC:   { n: 'Stu Goodwood',       head: 'cap',   hair: 'brown', skin: 'light',  face: 'stubble',  top: 'hoodie',  st: 7 },
  WJPN:  { n: 'Kenji Morita',       head: 'short', hair: 'black', skin: 'tan',    face: '',         top: 'whistle', st: 2 },
  WENG:  { n: 'Nigel Ashby',        head: 'side',  hair: 'gray',  skin: 'fair',   face: 'mustache', top: 'clip',    st: 3 },
  WISR:  { n: 'Avi Levin',          head: 'curly', hair: 'black', skin: 'olive',  face: 'beard',    top: 'hoodie',  st: 7 },
  WITA:  { n: 'Luca Bellini',       head: 'short', hair: 'black', skin: 'olive',  face: 'stubble',  top: 'whistle', st: 0 },
  WPUR:  { n: 'Javier Ortiz',       head: 'short', hair: 'black', skin: 'tan',    face: 'goatee',   top: 'clip',    st: 2 },
  WGER:  { n: 'Klaus Brenner',      head: 'buzz',  hair: 'blond', skin: 'fair',   face: '',         top: 'clip',    st: 8 },
  WIRL:  { n: 'Seamus Doyle',       head: 'short', hair: 'red',   skin: 'fair',   face: 'beard',    top: 'hoodie',  st: 5 },
  WNED:  { n: 'Pieter de Vries',    head: 'short', hair: 'blond', skin: 'fair',   face: '',         top: 'whistle', st: 6 },
  WMEX:  { n: 'Raul Mendoza',       head: 'short', hair: 'black', skin: 'tan',    face: 'mustache', top: 'clip',    st: 3 },
  WSCO:  { n: 'Angus MacLeod',      head: 'bald',  hair: 'red',   skin: 'fair',   face: 'beard',    top: 'hoodie',  st: 8 },
  WSWE:  { n: 'Lars Eklund',        head: 'short', hair: 'blond', skin: 'fair',   face: 'beard',    top: 'whistle', st: 1 },
  WHKG:  { n: 'Wing Chan',          head: 'short', hair: 'black', skin: 'light',  face: '',         top: 'clip',    st: 7 },
  WFRA:  { n: 'Henri Duval',        head: 'curly', hair: 'brown', skin: 'light',  face: 'mustache', top: 'whistle', st: 3 },
  WWAL:  { n: 'Rhys Pritchard',     head: 'short', hair: 'brown', skin: 'ruddy',  face: 'stubble',  top: 'clip',    st: 5 },
  WPOL:  { n: 'Tomasz Nowak',       head: 'buzz',  hair: 'brown', skin: 'fair',   face: 'mustache', top: 'hoodie',  st: 8 },
  WLAT:  { n: 'Janis Ozols',        head: 'short', hair: 'blond', skin: 'fair',   face: 'stubble',  top: 'clip',    st: 1 },
  WPER:  { n: 'Diego Quispe',       head: 'short', hair: 'black', skin: 'brown',  face: '',         top: 'whistle', st: 2 },
  WCZE:  { n: 'Pavel Novotny',      head: 'side',  hair: 'brown', skin: 'fair',   face: 'mustache', top: 'clip',    st: 4 },
  WNZL:  { n: 'Craig Hensley',      head: 'visor', hair: 'brown', skin: 'ruddy',  face: 'stubble',  top: 'hoodie',  st: 0 },
  WKOR:  { n: 'Min-jun Park',       head: 'short', hair: 'black', skin: 'light',  face: '',         top: 'whistle', st: 7 },
  WSUI:  { n: 'Urs Keller',         head: 'bald',  hair: 'gray',  skin: 'fair',   face: 'beard',    top: 'clip',    st: 4 },
  WAUT:  { n: 'Stefan Gruber',      head: 'short', hair: 'brown', skin: 'fair',   face: 'goatee',   top: 'whistle', st: 6 },
  WDEN:  { n: 'Mads Holm',          head: 'short', hair: 'blond', skin: 'fair',   face: 'beard',    top: 'hoodie',  st: 1 },
  WUGA:  { n: 'Moses Okello',       head: 'buzz',  hair: 'black', skin: 'dark',   face: '',         top: 'clip',    st: 2 },
  WPHI:  { n: 'Ramon Dela Cruz',    head: 'short', hair: 'black', skin: 'tan',    face: 'mustache', top: 'whistle', st: 5 }
 };
 const ALL = Object.assign({}, FC, BXC);
 L.FC = FC; L.ALL = ALL;
 const inAll = id => Object.prototype.hasOwnProperty.call(ALL, id);
 const OLD630 = { BXBUF: 'Ronan Kessler', BXTOR: 'Dale McTavish', BXPHI: 'Cal Brennick', BXGEO: 'Wade Holloway', BXHAL: 'Murray Doucette', BXROC: 'Gus Pembrook',
  BXVAN: 'Ike Callander', BXCAL: 'Trent Bergeron', BXSAS: 'Boyd Kinistino', BXSDG: 'Pat Delacroix', BXCOL: 'Hank Ridgeway', BXLVG: 'Vince Calloway', BXOTT: 'Doug Lafreniere', BXOSH: 'Rory Pellett' };
 const LEAGUE = Object.keys(BXC).filter(k => !BXC[k].na);   // the 14 box teams (drops)
 L.BXC = BXC;
 const isBxc = id => Object.prototype.hasOwnProperty.call(BXC, id);
 const byName = n => { const u = up(n); for (const k in ALL) if (up(ALL[k].n) === u) return k; return null; };
 const tObj = id => { try { return typeof T === 'function' ? T(id) : null; } catch (e) { return null; } };

 /* ---------- names ---------- */
 function applyNames() {
  if (off() || !Wn.BOX601 || !BOX601.TEAMS) return false;
  try { for (const t of BOX601.TEAMS) if (isBxc(t.id) && t.coach !== BXC[t.id].n) t.coach = BXC[t.id].n; } catch (e) { fail('names', e); }
  try { if (typeof SZ_REG !== 'undefined') for (const k in BXC) if (SZ_REG[k] && SZ_REG[k].coach !== BXC[k].n) SZ_REG[k].coach = BXC[k].n; } catch (e) {}
  // field teams with no coach: the registry objects (GH_REG N/A + collab, WTEAMS world) get one; T(id) answers from them
  try {
   const regs = [typeof GH_REG !== 'undefined' ? GH_REG : null, typeof WT_REG !== 'undefined' ? WT_REG : null, Wn.X631 && X631.TM || null];
   for (const k in FC) { for (const R of regs) if (R && R[k] && !R[k].coach) R[k].coach = FC[k].n; const t = tObj(k); if (t && t.id === k && !t.coach) t.coach = FC[k].n; }
   if (typeof WTEAMS !== 'undefined') for (const t of WTEAMS) { if (FC[t.id] && !t.coach) t.coach = FC[t.id].n; if (t.id === 'WHAU' && !t.coach) t.coach = 'Hollis Brannock'; }
   if (typeof GH_REG !== 'undefined') for (const k in BXC) if (GH_REG[k] && GH_REG[k].coach !== BXC[k].n) GH_REG[k].coach = BXC[k].n;
  } catch (e) { fail('fnames', e); }
  return true;
 }
 function migrate() {
  try {
   const c = lsG('coach232', {}); if (!c || typeof c !== 'object') return;
   let ch = 0;
   for (const k in c) if (isBxc(k) && c[k] && OLD630[k] && up(c[k].n) === up(OLD630[k])) { c[k].n = up(BXC[k].n); ch++; }
   // cards won before a team had a coach were saved as '<TEAM> HEAD COACH': they get that team's coach name
   for (const k in c) if (FC[k] && c[k] && / HEAD COACH$/.test(up(c[k].n))) { c[k].n = up(FC[k].n); ch++; }
   // a card given while its N/A box team was not registered (T() answered another team): the data map name wins
   for (const k in c) if (ALL[k] && c[k] && ALL[k].na && up(c[k].n) !== up(ALL[k].n)) { c[k].n = up(ALL[k].n); ch++; }
   if (ch) lsS('coach232', c);
   L.migrated = ch;
  } catch (e) { fail('migrate', e); }
 }
 function rarity() { try { const R = Wn.V232 && V232.COACH_RARE2403; if (Array.isArray(R)) for (const k in ALL) if (ALL[k].r === 1 && R.indexOf(up(ALL[k].n)) < 0) R.push(up(ALL[k].n)); } catch (e) { fail('rar', e); } }
 let nT = 0; const nIv = setInterval(() => { applyNames(); if (++nT > 120) clearInterval(nIv); }, 500);
 setInterval(() => { if (!off()) applyNames(); }, 4000);
 applyNames(); migrate(); rarity();

 /* ---------- styles (the game's COACH_STYLES, field value rule v = max(2, base - 1)) ---------- */
 function styleOf(k) {
  try {
   const S = (typeof COACH_STYLES !== 'undefined' && COACH_STYLES) || null; const d = ALL[k]; const s = S && d && S[d.st % S.length]; if (!s) return null;
   const v = Math.max(2, s[2] - 1);
   return { n: d.n, style: s[0], k: s[1], v: v, line: s[3].replace(/\+\d/, '+' + v) };
  } catch (e) { return null; }
 }
 L.styleOf = styleOf;
 try {
  if (Wn.V17 && typeof V17.coachPool === 'function') {
   const CP0 = V17.coachPool;
   V17.coachPool = function () {
    const a = CP0.apply(this, arguments);
    try {
     if (Array.isArray(a) && !off()) Object.defineProperty(a, 'find', { configurable: true, writable: true, enumerable: false, value: function (f) { const r = Array.prototype.find.call(this, f); if (r !== undefined || off()) return r; for (const k in ALL) { const s = styleOf(k); if (s && f(s)) return s; } return undefined; } });
    } catch (e) { fail('pool', e); }
    return a;
   };
  }
 } catch (e) { fail('pool0', e); }

 /* ---------- art: v604 coach sprite parts (18 wide, 2 empty rows + 9 head + 13 body, trimmed to 22) ---------- */
 const CFIX = { q: '#f4a8bc', Q: '#c06c84', O: '#f0902a', o: '#0d0d0d', C: '#c8c8c8', c: '#787880', W: '#f2f2f2', v: '#c4c4cc', K: '#ffffff', k: '#1c1c1e', X: '#282830', M: '#ffffff', m: '#cdd6da', n: '#96a0a6', P: '#c4aa78', p: '#a0885c', B: '#785230', b: '#5a3c22', R: '#e6e6e6', e: '#1c1c1e', r: '#d02020', y: '#ffe14d' };
 const SKIN = { fair: ['#ffe4cc', '#f6c8a8', '#d49c7e'], light: ['#ffdcb6', '#f0c090', '#c99a68'], warm: ['#f8d2a2', '#dcac78', '#b0804e'], ruddy: ['#ffd2b4', '#eeb08c', '#c4846a'], olive: ['#f2cc9c', '#d6a674', '#a87a4e'], ginger: ['#d89450', '#b8732e', '#8a5220'],
  tan: ['#eab884', '#cc9462', '#a06c40'], brown: ['#c8905e', '#a26a3e', '#7a4a26'], dark: ['#90603e', '#664029', '#4a2c19'],
  ghost: ['#dcfbe8', '#a8ecc4', '#72c89a'],   // the Ghosts' players' mint ghost skin
  turkey: ['#9a6a3c', '#785230', '#5a3c22'], cow: ['#ffffff', '#f2f2f2', '#c4c4cc'] };
 const HAIR = { black: ['#2a2420', '#14100e'], brown: ['#6a4426', '#4a2e18'], blond: ['#e8c060', '#b8903a'], gray: ['#b8b8b8', '#8a8a8a'], red: ['#b8542a', '#8a3a1a'], white: ['#ececec', '#c0c0c4'] };
 const HEADS = {
  cap: ['....oooooo........', '...oHHHHHwo.......', '..oHHHHHHHHo......', '..oHHHHHHHHHoo....', '..ohhhhhhhhhhhho..', '..oaASSSSSSSSo....', '..oAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  visor: ['....ooooo.........', '...oAAAAAo........', '..oAAAAAAAAo......', '..oHHHHHHHHHoo....', '..ohhAAAAhhhhhho..', '..oaASSSSSSSSo....', '..oAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  short: ['....oooooo........', '...oAAAAAAo.......', '..oAAAAAAAAo......', '..oAAAAAAAAAo.....', '..oaAAAAAAZSSo....', '..oaASSSSSSSSo....', '..oAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  buzz: ['....oooooo........', '...oaZZZZZo.......', '..oaSSSSSSSo......', '..oaSSSSSSSSo.....', '..oaSSSSSSZSSo....', '..oaSSSSSSSSSo....', '..oSsSSSSSeSSSo...', '..oSSSSSSSSSSo....', '...oSSSSSssSo.....'],
  curly: ['.....oooooo.......', '...ooAaAaAAo......', '..oAaAAaAAaAo.....', '.oAAaAAAaAAAAo....', '.oaAAaAAAAZSSo....', '.oAaASSSSSSSSo....', '.oaAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  bald: ['....oooooo........', '...oSZZZZSo.......', '..oSSZZZSSSo......', '..oSSSSSSSSSo.....', '..osSSSSSSZSSo....', '..osSSSSSSSSSo....', '..oSsSSSSSeSSSo...', '..oSSSSSSSSSSo....', '...oSSSSSssSo.....'],
  side: ['....oooooo........', '...oSZZZZSo.......', '..oSSZZZSSSo......', '..oaSSSSSSSSo.....', '..oAASSSSSZSSo....', '..oaASSSSSSSSo....', '..oAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  toque: ['...ooooooo........', '..oWWWWWWWo.......', '.oWWWvWWWWWo......', '.oWWWWWWvWWo......', '..ovvvvvvvvo......', '..oaASSSSSSSSo....', '..oAsSSSSSeSSSo...', '..oASSSSSSSSSo....', '...oSSSSSssSo.....'],
  // elf (Santa Fe Elves): pointy green hat flopping back with a white pompom, white fur band, POINTED ELF EAR sticking out
  elf: ['.oo...............', 'oWWo..............', 'oWWoooo...........', '.oohHHHoooo.......', '..oHHHHHHHHo......', '.ooWWWWWWWWWo.....', 'oSSssSSSSSeSSSo...', '.ooSSSSSSSSSSo....', '...oSSSSSssSo.....'],
  // cow (Watch More Box, Holstein players): white head, black patches, little horns, ear, pink muzzle
  cow: ['...oC.....oC......', '...ooooooooo......', '..oWWWkkkWWWo.....', '.okkWkkkWWWWWo....', 'oWkoWWWWWWeWWo....', '.ooWWWWWWWWqqqqo..', '..oWWWWWWWqQqQqo..', '..oWWWWWWWqqqqqo..', '...oWWWWWWWWWo....'],
  // turkey (Turkey Trotters): brown feather head, orange beak, red wattle - like the turkey players
  turkey: ['....oooooo........', '...obbBBBBo.......', '..obBBBBBBBo......', '..oBBBbBBBBBo.....', '..oBBBBBBBeBBo....', '..obBBBBBBBBOOo...', '..oBBbBBBBBOOOOo..', '..oBBBBBBBrrBo....', '...obBBBBBrro.....']
 };
 const BODIES = {
  clip: ['....oTJJJJTo......', '...oJJJJJTJJo.....', '..oJJJJJJTJJJoBBo.', '..oJjJJJJJJJJBRRB.', '..oJjJJJJJJJjBRRB.', '..oJjjjjjjjSSBRRB.', '..oJJJJJJJJJoBBBo.', '...obbbbbbbbo.....', '...oPPPPPPPPo.....', '...oPPPpoPPPo.....', '...oPPPo.oPPo.....', '...okkkko.okkko...', '....oooo...ooo....'],
  whistle: ['....oTJJJJTo......', '...oJJJTJJTJo.....', '..oJJJJJTJTJJo....', '..oJjJJJJCCJJo....', '..oJjJJJJccJJo....', '..oJjJJJJJJJJo....', '..oJjSJJJJJJJo....', '...obbbbbbbbo.....', '...oPPPPPPPPo.....', '...oPPPpoPPPo.....', '...oPPPo.oPPo.....', '...okkkko.okkko...', '....oooo...ooo....'],
  hoodie: ['...oJJJJJJJo......', '..oJJjTTTjJJo.....', '..oJJJJTJJJJJo....', '..oJjJJJJJJJJo....', '..oJjJJJJJJJJo....', '..oJjJJjjjjJJo....', '..oJjSJJJJJJJo....', '...ojjjjjjjjo.....', '...oXXXXXXXXo.....', '...oXXXnoXXXo.....', '...oXXXo.oXXo.....', '...okkkko.okkko...', '....oooo...ooo....']
 };
 function facial(rows, kind) {
  rows = rows.map(r => r.split(''));
  if (kind === 'mustache' || kind === 'goatee') { rows[7][10] = 'A'; rows[7][11] = 'A'; rows[7][12] = 'A'; }
  if (kind === 'goatee') { rows[8][9] = 'A'; rows[8][10] = 'A'; }
  if (kind === 'beard') { for (let q = 8; q < 13; q++) rows[7][q] = 'A'; rows[8] = '...oAAAAAAAAo.....'.split(''); rows.push('....oAAAAAo.......'.split('')); }
  if (kind === 'stubble') for (const q of [7, 9, 11]) rows[8][q] = 's';
  return rows.map(r => r.join(''));
 }
 const hx = c => { const n = parseInt(String(c || '#555555').replace('#', '').slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
 const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
 const sh = (c, f) => hex(hx(c).map(v => Math.min(255, Math.floor(v * f))));
 const mix = (a, b, t) => { const A = hx(a), B = hx(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
 function teamCols(tid) {
  try { const t = (Wn.BOX601 && BOX601.TEAMS || []).find(x => x.id === tid) || (Wn.X631 && X631.TM && X631.TM[tid]) || (typeof GH_REG !== 'undefined' && GH_REG[tid]) || (typeof T === 'function' ? T(tid) : null); if (t && /^#[0-9a-f]{6}$/i.test(t.c1 || '')) return [t.c1, /^#[0-9a-f]{6}$/i.test(t.c2 || '') ? t.c2 : '#ffffff']; } catch (e) {}
  return ['#3a4148', '#c0c8d0'];
 }
 const ART = new Map;
 function sprite(tid) {
  const d = ALL[tid]; if (!d) return null;
  const team = teamCols(tid), key = tid + '|' + team.join(',');
  if (ART.has(key)) return ART.get(key);
  let hr = HEADS[d.head] || HEADS.short; if (d.face) hr = facial(hr, d.face);
  let body = (BODIES[d.top] || BODIES.clip).slice();
  if (d.short) body = body.filter((r, i) => i !== 4 && i !== 5 && i !== 9);   // SHORT like the elf players: 3 rows less
  let rows = ['.'.repeat(18), '.'.repeat(18)].concat(hr.slice(0, 9), body);
  if (hr.length > 9) rows[11] = rows[11].split('').map((bc, i) => hr[9][i] !== '.' ? hr[9][i] : bc).join('');
  rows = rows.slice(0, 24); while (rows.length < 24) rows.splice(2, 0, '.'.repeat(18));   // feet stay on the floor line
  const sk = SKIN[d.skin] || SKIN.light, hc = HAIR[d.hair] || HAIR.brown;
  // a dark team colour on a dark outline: lift it a little so the top still reads (same idea as v604's team shade)
  const c1 = team[0], capc = d.head === 'elf' ? '#1fa046' : c1;
  const pal = Object.assign({}, CFIX, { S: sk[1], s: sk[2], Z: sk[0], A: hc[0], a: hc[1], H: capc, h: sh(capc, .72), w: mix(capc, '#ffffff', .45), J: c1, j: sh(c1, .72), T: team[1], t: sh(team[1], .72) });
  if (d.head === 'toque') { pal.W = '#fbfbfb'; pal.v = '#d6d6de'; }
  const c = D.createElement('canvas'); c.width = 18; c.height = 22; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  rows.forEach((r, y) => { if (y < 2) return; for (let q = 0; q < r.length; q++) if (r[q] !== '.' && pal[r[q]]) { x.fillStyle = pal[r[q]]; x.fillRect(q, y - 2, 1, 1); } });
  ART.set(key, c);
  return c;
 }
 L.sprite = sprite; L.HEADS = HEADS; L.ART = ART;
 const silOf = a => { const c = D.createElement('canvas'); c.width = a.width; c.height = a.height; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#05080b'; x.fillRect(0, 0, c.width, c.height); return c; };
 const BOXTAG = ['BOX', '#04161c', '#2cc4dc', '#bff6ff'];
 // which box coach a coach card element is: data-tid (a V232 card key / team id) + the name on it
 function bxOfEl(el) {
  try {
   if (!el || !el.classList || !el.classList.contains('cc232')) return null;
   const tid = el.getAttribute('data-tid') || '';
   if (inAll(tid)) return tid;
   return null;
  } catch (e) { return null; }
 }
 function hookSpec() {
  if (!Wn.K604 || typeof K604.specOf !== 'function' || K604.specOf.__b678) return !!(Wn.K604 && K604.specOf && K604.specOf.__b678);
  const S0 = K604.specOf;
  const S1 = function (el) {
   const s = S0.apply(this, arguments);
   try {
    if (s && !off() && s.kind === 'coach') {
     const k = bxOfEl(el);
     if (k) { const lk = el.classList.contains('lk'), tc = teamCols(k), hiC = Wn.CREW751 && CREW751.coach(k, ALL[k].n, tc[0], tc[1], lk), a = hiC || sprite(k); if (a) { s.art = lk && !hiC ? silOf(a) : a; s.artFeet = 1; s.bx678 = k; if (/^BX/.test(k)) { s.box = 1; s.tags = (s.tags || []).filter(t => t[0] !== 'BOX').concat([BOXTAG]); } } }
    }
   } catch (e) { fail('spec', e); }
   return s;
  };
  for (const q in S0) try { S1[q] = S0[q]; } catch (e) {}
  S1.__b678 = 1; K604.specOf = S1;
  return true;
 }
 if (!hookSpec()) { let n = 0; const iv = setInterval(() => { if (hookSpec() || ++n > 80) clearInterval(iv); }, 250); }
 // card faces: K604 upgrades a coach card with its own (random) coach; repaint box coach faces from the spec above
 const FACES = new Map;
 function faceUrl(el) {
  const k = bxOfEl(el); if (!k || !Wn.K604 || typeof K604.draw !== 'function') return null;
  const lk = el.classList.contains('lk') ? 1 : 0, r = el.getAttribute('data-rar') || ((/\br([0-2])\b/.exec(el.className) || [])[1]) || '0';
  const key = k + '|' + lk + '|' + r + '|' + teamCols(k).join(',');
  let u = FACES.get(key); if (u) return u;
  const s = K604.specOf(el); if (!s || !s.bx678) return null;
  if (Wn.CREW751 && s.art && !s.art.hi && !Wn.__rl_no751 && Wn.PRO730 && PRO730.on() || s.art && s.art.wait) return null;   // his new picture is still loading
  s.sil = !!lk;
  const c = K604.draw(s); u = c.toDataURL(); try { c.width = 0; c.height = 0; } catch (e) {}
  if (!u || u.length < 64) return null;
  FACES.set(key, u); L.faces++;
  return u;
 }
 L.faceUrl = faceUrl;
 function fixFace(im) {
  try {
   if (off() || !im || im.tagName !== 'IMG' || !im.classList.contains('k604i')) return;
   const el = im.parentElement; if (!el || !el.classList.contains('cc232')) return;
   const u = faceUrl(el); if (u && im.getAttribute('src') !== u) im.src = u;
  } catch (e) { fail('face', e); }
 }
 function sweep() { if (off()) return; try { for (const im of D.querySelectorAll('.cc232[data-tid] > img.k604i')) fixFace(im); } catch (e) { fail('sweep', e); } }
 try { new MutationObserver(ms => { if (off()) return; for (const m of ms) { if (m.type === 'attributes') fixFace(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1 && n.querySelector && (n.matches('.cc232') || n.querySelector('.cc232'))) { setTimeout(sweep, 30); break; } } }).observe(D.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] }); } catch (e) { fail('mo', e); }
 setInterval(sweep, 1500);
 // a card element / face for a box coach (collect pop-up tiles)
 const ownedN = k => { try { const c = V232.coaches()[k]; return c && c.n ? up(c.n) : ''; } catch (e) { return ''; } };
 const rarK = k => { if (ALL[k]) return ALL[k].r | 0; try { return Math.max(0, Math.min(2, V232.coachRar2403(ownedN(k)) | 0)); } catch (e) { return 0; } };
 const nameK = k => ALL[k] ? up(ALL[k].n) : ownedN(k) || up((tObj(k) || {}).coach || '');
 function cardEl(k) { const el = D.createElement('div'); const n = nameK(k), r = rarK(k); el.className = 'c17 r' + r + ' cc232 cc2403'; el.setAttribute('data-tid', k); el.setAttribute('data-rar', r); el.innerHTML = '<div class="nm"></div>'; el.firstChild.textContent = n; return el; }
 function cardUrl(k) {
  try {
   const el = cardEl(k); let u = faceUrl(el);
   if (!u && Wn.K604 && K604.draw) { const sp = K604.specOf(el); if (sp) { const c = K604.draw(sp); u = c.toDataURL(); try { c.width = 0; } catch (e) {} } }   // any other field coach: his v604 card face
   return u || (Wn.V232 && V232.coachArt ? V232.coachArt(k) : '');
  } catch (e) { fail('cardUrl', e); return ''; }
 }
 L.cardUrl = cardUrl;

 /* ---------- Locker CARDS: box coach cards in their own COACHES section (the COACH tab jumps to it) ----------
  * V232 puts every coach card into the FIELD rarity rows; box coaches move to a COACHES > BOX COACHES row (after BOX,
  * before MASCOTS) and the rarity row counts drop by the cards moved. Field coach cards stay where they are. */
 function lockerTick() {
  try {
   if (off()) return;
   const Lk = D.getElementById('lockList'); if (!Lk) return;
   const cards = [...Lk.querySelectorAll('.cc232[data-tid^="BX"]')].filter(e => !e.closest('.bxc678sec'));
   if (!cards.length) return;
   let row = Lk.querySelector(':scope > .bxc678sec');
   if (!row) {
    const big = D.createElement('div'); big.className = 'sec17 bc601 bxc678big';
    big.innerHTML = '<div class="sh17" style="color:#ffcc33;font-size:1.15em;letter-spacing:.08em">COACHES</div>';
    row = D.createElement('div'); row.className = 'sec17 row22 bxc678sec';
    row.innerHTML = '<div class="sh17" style="color:#2cc4dc">BOX COACHES <span>0 OWNED</span></div><div class="grid17"></div>';
    const mas = Lk.querySelector(':scope > .mas661sec');
    Lk.insertBefore(big, mas || null); Lk.insertBefore(row, mas || null);
   }
   const grid = row.querySelector('.grid17');
   for (const el of cards) {
    const sec = el.closest('.sec17'), sp = sec && sec.querySelector('.sh17 span');
    if (sp) sp.textContent = sp.textContent.replace(/\d+/, m => String(Math.max(0, (+m) - 1)));
    grid.appendChild(el);
   }
   const sp = row.querySelector('.sh17 span'); if (sp) sp.textContent = grid.querySelectorAll('.cc232').length + ' OWNED';
   L.moved = (L.moved | 0) + cards.length;
  } catch (e) { fail('locker', e); }
 }
 setInterval(lockerTick, 250);
 try { new MutationObserver(() => { if (!off() && D.getElementById('lockList')) lockerTick(); }).observe(D.getElementById('panel') || D.body, { childList: true, subtree: true }); } catch (e) { fail('lmo', e); }

 /* ---------- grants + COLLECT ---------- */
 const owned = k => { try { return !!(V232.coaches() || {})[k]; } catch (e) { return false; } };
 // reasons never match v332's announce list (SEASON / WORLD / TITLE / DRAFTED ...): our own COLLECT says it, no second pop-up
 function give(k, why, quiet) { try { if (!Wn.V232 || !V232.giveCoach) return null; applyNames(); const g = V232.giveCoach(k, why, quiet); if (g === 'new') { migrate(); L.grants.push([k, why]); } return g; } catch (e) { fail('give', e); return null; } }
 const RN = ['COMMON', 'RARE', 'LEGENDARY'];
 function collect(ks, head, id) {
  if (!ks.length) return;
  const c = { id: id, head: head, sub: 'LOCKER ROOM > CARDS > COACH', col: '#ffd24a', groups: [{ tiles: ks.map(k => ({ img: cardUrl(k), n: nameK(k), sub: RN[rarK(k)] + (/^BX/.test(k) ? ' BOX COACH' : ' COACH'), col: '#2cc4dc' })) }] };
  try {
   if (!Wn.V27 || typeof V27.showClaim !== 'function') throw 0;
   if (typeof V27.queue === 'function') V27.queue(c);
   if (!D.getElementById('c27')) V27.showClaim(c);
  } catch (e) { try { V17.toast('COACH CARD: ' + ks.map(k => nameK(k)).join(', '), '#ffd24a'); } catch (x) {} }
 }
 L.collect = collect;
 const curBox = () => { try { const t = (lsG('box601', {}) || {}).team; if (isBxc(t) && !BXC[t].na) return t; } catch (e) {} try { const t = Wn.BOX601 && BOX601.myTeam && BOX601.myTeam(); if (isBxc(t) && !BXC[t].na) return t; } catch (e) {} return null; };
 const bxSt = () => { const o = lsG('bxc678', {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
 // box season title
 try {
  const V = Wn.V22;
  if (V && typeof V.titleCheck === 'function') {
   const TC0 = V.titleCheck;
   V.titleCheck = function (Sz) {
    let pre = null;
    try {
     if (!off() && Sz && Sz.box602 && !Sz.online && Sz.phase === 'done' && Sz.champ && Sz.champ === Sz.team) {
      const sk = 'f|' + (Sz.year || '') + '|' + Sz.team + '|' + (Sz.results || []).length, st = bxSt(), done = Array.isArray(st.t) ? st.t : [];
      if (done.indexOf(sk) < 0) {
       const k = isBxc(Sz.team) ? Sz.team : curBox();
       const g = k ? give(k, 'BOX CHAMPS', true) : null;   // quiet: the COLLECT pop-up says it
       st.t = done.concat([sk]).slice(-40); lsS('bxc678', st);
       if (g === 'new') pre = k;
      }
     }
    } catch (e) { fail('title', e); }
    // round 2: a title with a head coach drafted from the full list (v678 draft) = that coach's card (field + box)
    try {
     if (!off() && Sz && !Sz.online && Sz.phase === 'done' && Sz.champ && Sz.champ === Sz.team && Sz.bxc678hc) {
      const dk = 'd|' + (Sz.year || '') + '|' + Sz.team + '|' + (Sz.results || []).length + '|' + Sz.bxc678hc, st = bxSt(), done = Array.isArray(st.t) ? st.t : [];
      if (done.indexOf(dk) < 0) { st.t = done.concat([dk]).slice(-40); lsS('bxc678', st); if (give(Sz.bxc678hc, 'COACH DRAFT PICK', true) === 'new') pre = pre ? [].concat(pre, Sz.bxc678hc) : Sz.bxc678hc; }
     }
    } catch (e) { fail('dtitle', e); }
    const r = TC0.apply(this, arguments);
    if (pre) { const ks = [].concat(pre); collect(ks, ks.every(k => /^BX/.test(k)) ? 'BOX TITLE COACH!' : 'TITLE COACH!', 'bxc678t_' + ks.join('_') + '_' + Date.now()); }
    return r;
   };
  }
 } catch (e) { fail('tc0', e); }
 // past box titles: once, at login
 function retro() {
  if (off()) return;
  const st = bxSt(); if (st.r && st.f) return;
  if (!Wn.V232 || !V232.giveCoach || !Wn.V17 || !V17.ST || !V17.ST()) return 'wait';
  const teams = new Set; let trophy = false, unknown = false;
  try {
   const ST = V17.ST() || {};
   for (const q of ST.bbs620done || []) { const m = /^c22\|bbs620\|[^|]*\|(.+)$/.exec(String(q)); if (m) { if (isBxc(m[1])) teams.add(m[1]); else unknown = true; } }
   trophy = !!(ST.trophies && ST.trophies.trophy_bbs620);
  } catch (e) { fail('retroST', e); }
  try { const S22 = Wn.V22 && V22.st ? V22.st() : null; if (S22 && S22.cards) for (const pid in S22.cards) { const c = S22.cards[pid]; if (c && isBxc(c.t) && /SEASON/.test(c.w || '')) teams.add(c.t); } } catch (e) {}
  try { const sz = lsG('season', null); if (sz && sz.box602 && !sz.online && sz.phase === 'done' && sz.champ && sz.champ === sz.team) { if (isBxc(sz.team)) teams.add(sz.team); else unknown = true; } } catch (e) {}
  if ((unknown || trophy) && !teams.size) { const k = curBox(); if (k) teams.add(k); }
  // round 2 (Charlie): every past title with ANY real team (field + box, N/A + collab) -> that team's coach card, once.
  // Title history: v232's title keys (tc232 's|f|year|TEAM..', 'w|TEAM..'), coach-card pay keys (cc232 'cf|year|TEAM..'),
  // title card flips (V22 cards w = SEASON / WORLD GAMES / USAGOLD), the saved season / world games run if won.
  if (!st.f) {
   const ids = new Set();
   try { for (const t of TEAMS) ids.add(t.id); } catch (e) {}
   try { if (typeof WTEAMS !== 'undefined') for (const t of WTEAMS) ids.add(t.id); } catch (e) {}
   for (const R of [typeof WT_REG !== 'undefined' ? WT_REG : null, typeof GH_REG !== 'undefined' ? GH_REG : null, Wn.X631 && X631.TM || null]) if (R) for (const k in R) ids.add(k);
   try { for (const t of BOX601.TEAMS || []) ids.add(t.id); } catch (e) {}
   for (const k of Array.from(ids)) if (/^(SZ0|CU30)/.test(k)) ids.delete(k);
   const scan = q => { for (const tok of String(q).split('|')) if (ids.has(tok)) { teams.add(tok); break; } };
   try { for (const q of lsG('tc232', []) || []) if (/^(s\|f|w)\|/.test(String(q))) scan(q); } catch (e) {}
   try { for (const q of lsG('cc232', []) || []) if (/^c(f|w)\|/.test(String(q))) scan(q); } catch (e) {}
   try { const S22 = Wn.V22 && V22.st ? V22.st() : null; if (S22 && S22.cards) for (const pid in S22.cards) { const c = S22.cards[pid]; if (c && ids.has(c.t) && /SEASON|WORLD GAMES|USAGOLD/.test(c.w || '')) teams.add(c.t); } } catch (e) {}
   try { const sz = lsG('season', null); if (sz && !sz.online && sz.phase === 'done' && sz.champ && sz.champ === sz.team && ids.has(sz.team)) teams.add(sz.team); } catch (e) {}
   try { const wg = typeof wgame !== 'undefined' ? wgame : null; if (wg && wg.phase === 'done' && wg.champ && wg.champ === wg.team && ids.has(wg.team)) teams.add(wg.team); } catch (e) {}
  }
  const got = [];
  for (const k of teams) if (give(k, 'PAST CHAMPS', true) === 'new') got.push(k);
  st.r = 1; st.f = 1; lsS('bxc678', st);
  L.retro = { teams: Array.from(teams), got: got };
  if (got.length) collect(got, (got.every(k => /^BX/.test(k)) ? 'BOX ' : '') + 'TITLE COACH' + (got.length > 1 ? 'ES' : '') + '!', 'bxc678r_' + Date.now());
 }
 L.retroRun = retro;
 { let n = 0; const go = () => { let r = null; try { r = retro(); } catch (e) { fail('retro', e); } if (r === 'wait' && ++n < 20) setTimeout(go, 1000); }; setTimeout(go, 2600); }

 /* ---------- packs: box player packs ---------- */
 const BOXDROP = { bxp601: 0.05, bxl601: 0.10 };
 L.BOXDROP = BOXDROP;
 // other add-ons (v635boxpk) wrap V27.packCards later and skip the inner hooks for box packs: stay the OUTERMOST wrapper
 // (re-wrap while another wrapper lands on top); a depth counter makes only the outermost layer roll the drop.
 let MY = null, depth = 0;
 function hookPacks() {
  if (!Wn.V27 || typeof V27.packCards !== 'function') return false;
  if (V27.packCards === MY) return true;
  const P0 = V27.packCards;
  const P1 = function (kind, cards, r) {
   depth++;
   let n;
   try { n = P0.apply(this, arguments); } finally { depth--; }
   if (depth > 0) return n;
   try {
    const p = BOXDROP[kind], rnd = typeof r === 'function' ? r : Math.random;
    if (p && !off() && rnd() < p) {
     const free = LEAGUE.filter(k => !owned(k)), want = rnd() < 0.2 ? 1 : 0;
     const pool = free.filter(k => (BXC[k].r | 0) === want).length ? free.filter(k => (BXC[k].r | 0) === want) : free;
     if (pool.length) { const k = pool[Math.floor(rnd() * pool.length) % pool.length]; if (give(k, 'BOX PACK') === 'new') L.drops.push([kind, k]); }
    }
   } catch (e) { fail('pack', e); }
   return n;
  };
  for (const q in P0) try { P1[q] = P0[q]; } catch (e) {}
  MY = P1; V27.packCards = P1; L.packWraps = (L.packWraps | 0) + 1;
  return true;
 }
 { let n = 0; hookPacks(); const iv = setInterval(() => { hookPacks(); if (++n > 120) clearInterval(iv); }, 500); }

 /* ---------- box card teams need a BOX coach card ---------- */
 const boxMode = () => { try { return !off() && !!(Wn.BCT620 && BCT620.on && BCT620.on()); } catch (e) { return false; } };
 const isBoxKey = k => !!k && isBxc(k) && owned(k);
 const B = () => Wn.BCT612 || null;
 function boxCoachOf(ctId) { try { const k = Wn.V331 && V331.cmap ? V331.cmap()[ctId] : null; return isBoxKey(k) ? k : null; } catch (e) { return null; } }
 const locked = id => { try { return !off() && !!B() && B().isMine(id) && !boxCoachOf(id); } catch (e) { return false; } };
 L.locked = locked; L.boxCoachOf = boxCoachOf;
 function hookV331() {
  const C = Wn.V331; if (!C || C.__b678) return !!C;
  const OC0 = C.ownedCoaches, CC0 = C.coachCard;
  if (typeof OC0 === 'function') C.ownedCoaches = function () { const a = OC0.apply(this, arguments); try { if (boxMode()) return (a || []).filter(c => isBoxKey(c.id)); } catch (e) {} return a; };
  if (typeof CC0 === 'function') C.coachCard = function (k) { if (boxMode() && !isBoxKey(k)) return null; return CC0.apply(this, arguments); };
  C.__b678 = 1; return true;
 }
 const MSG = [
  [/PICK A COACH CARD TO SAVE/g, 'PICK A BOX COACH CARD TO SAVE'],
  [/NEED A COACH CARD - GET ONE FROM PACKS/g, 'NEED A BOX COACH CARD'],
  [/EVERY TITLE GIVES THAT TEAM(&#39;|')S HEAD COACH CARD TOO\./g, 'BOX PACKS + BOX SEASON TITLES.'],
  [/- PICK A COACH CARD -/g, '- PICK A BOX COACH CARD -'],
  [/HEAD COACH: PICK A COACH CARD/g, 'HEAD COACH: PICK A BOX COACH CARD'],
  [/ANY COACH CARD/g, 'BOX COACH CARDS ONLY'],
  [/A CARD TEAM NEEDS A COACH CARD/g, 'A BOX CARD TEAM NEEDS A BOX COACH CARD']
 ];
 function hookEditor() {
  if (typeof PANEL_RENDER === 'undefined' || !PANEL_RENDER.ct33 || !Wn.V33) return false;
  if (PANEL_RENDER.ct33.__b678) return true;
  const R0 = PANEL_RENDER.ct33;
  const R1 = function () {
   const bm = boxMode();
   try { const E = V33.E; if (bm && E && E.co331 && !isBoxKey(E.co331)) E.co331 = ''; } catch (e) {}
   let h = R0.apply(this, arguments);
   if (!bm) return h;
   try {
    // the HEAD COACH dropdown: box coach cards only
    h = h.replace(/(<select data-ct331="coach" id="ct331coach"[^>]*>)([\s\S]*?)(<\/select>)/, (m, a, body, z) => a + body.replace(/<option value="([^"]*)"[^>]*>[^<]*<\/option>/g, (o, v) => !v || isBoxKey(v) ? o : '') + z);
    for (const [re, t] of MSG) h = h.replace(re, t);
   } catch (e) { fail('render', e); }
   return h;
  };
  for (const q in R0) try { R1[q] = R0[q]; } catch (e) {}
  R1.__b678 = 1; PANEL_RENDER.ct33 = R1;
  try { const V0 = V33.validate; V33.validate = function () { let r = V0.apply(this, arguments); try { if (r && boxMode()) for (const [re, t] of MSG) r = String(r).replace(re, t); } catch (e) {} return r; }; } catch (e) { fail('val', e); }
  return true;
 }
 // the lock pop-up (the COLLECT pop-up's look: dark box, gold top line, green button)
 function lockPop(id) {
  L.locks++;
  try { const o = D.getElementById('bxc678lock'); if (o) o.remove(); } catch (e) {}
  const d = D.createElement('div'); d.id = 'bxc678lock';
  d.style.cssText = 'position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.66);font:bold 11px/1.25 "Courier New",ui-monospace,monospace;text-transform:uppercase;color:#cfe;touch-action:manipulation;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box';
  const nm = (() => { try { const t = B().list().find(x => x.id === id); return t ? t.name : ''; } catch (e) { return ''; } })();
  d.innerHTML = '<div style="background:#14222b;border-top:2px solid #ffd23a;box-shadow:0 3px 0 #000;padding:8px 12px 10px;max-width:min(92%,420px);text-align:center;box-sizing:border-box">' +
   '<div style="color:#ffd23a;font-size:14px;text-shadow:2px 2px 0 #000;margin-bottom:4px">BOX COACH NEEDED</div>' +
   '<div id="bxc678msg" style="color:#fff;font-size:11px;margin-bottom:2px"></div><div id="bxc678tm" style="color:#8fe3f0;font-size:10px;margin-bottom:6px"></div>' +
   '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" id="bxc678add" style="font:inherit;font-size:12px;border:0;border-radius:0;padding:8px 16px;color:#0b1a20;cursor:pointer;box-shadow:0 2px 0 #000;background:#7dff7a">ADD A BOX COACH</button>' +
   '<button type="button" id="bxc678back" style="font:inherit;font-size:12px;border:0;border-radius:0;padding:8px 16px;color:#cfe;cursor:pointer;box-shadow:0 2px 0 #000;background:#2c4452">BACK</button></div></div>';
  d.querySelector('#bxc678msg').textContent = 'YOU MUST USE A BOX COACH CARD TO CONTINUE USING YOUR BOX CARD TEAM';
  d.querySelector('#bxc678tm').textContent = nm;
  const stop = e => e.stopPropagation();
  d.addEventListener('pointerdown', stop); d.addEventListener('touchstart', stop, { passive: true }); d.addEventListener('mousedown', stop);
  d.querySelector('#bxc678back').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); d.remove(); });
  d.querySelector('#bxc678add').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); d.remove(); openCoach(id); });
  D.body.appendChild(d);
 }
 L.lockPop = lockPop;
 function openCoach(id) {
  try { try { screen = 'pickTeam'; } catch (e) {} B().open(id); } catch (e) { fail('open', e); return; }
  let n = 0; const iv = setInterval(() => { try { if (screen === 'ct33' && Wn.V33 && V33.E && boxMode()) { V33.E.pop35 = 'co'; panelDirty(); clearInterval(iv); } else if (++n > 40) clearInterval(iv); } catch (e) { clearInterval(iv); } }, 50);
 }
 L.openCoach = openCoach;
 function hookPlay() {
  let ok = true;
  try {
   if (typeof Wn.newGame === 'function' && !Wn.newGame.__b678) {
    const N0 = Wn.newGame;
    const N1 = function (a) { try { if (locked(a)) { lockPop(a); return; } } catch (e) { fail('ng', e); } return N0.apply(this, arguments); };
    for (const q in N0) try { N1[q] = N0[q]; } catch (e) {}
    N1.__b678 = 1; Wn.newGame = N1;
   } else if (typeof Wn.newGame !== 'function') ok = false;
  } catch (e) { fail('ng0', e); }
  try {
   if (Wn.BOX601 && typeof BOX601.start === 'function' && !BOX601.start.__b678) {
    const S0 = BOX601.start;
    const S1 = function (a) { try { if (locked(a)) { lockPop(a); return; } } catch (e) {} return S0.apply(this, arguments); };
    for (const q in S0) try { S1[q] = S0[q]; } catch (e) {}
    S1.__b678 = 1; BOX601.start = S1;
   } else if (!Wn.BOX601) ok = false;
  } catch (e) { fail('st', e); }
  try {
   if (typeof PANEL_ACT !== 'undefined' && typeof PANEL_ACT.bxss622 === 'function' && !PANEL_ACT.bxss622.__b678) {
    const A0 = PANEL_ACT.bxss622;
    const A1 = function (v) { try { const s = String(v); if (s.indexOf('me:') === 0 && locked(s.slice(3))) { lockPop(s.slice(3)); return; } } catch (e) {} return A0.apply(this, arguments); };
    A1.__b678 = 1; PANEL_ACT.bxss622 = A1;
   } else if (typeof PANEL_ACT === 'undefined' || !PANEL_ACT.bxss622) ok = false;
  } catch (e) { fail('ss', e); }
  return ok;
 }
 { let n = 0; const go = () => { const a = hookV331(), b = hookEditor(), c = hookPlay(); return a && b && c; }; if (!go()) { const iv = setInterval(() => { if (go() || ++n > 80) clearInterval(iv); }, 250); } }

 /* ---------- round 2 (Charlie): HEAD COACH DRAFT lists EVERY coach ----------
  * FIELD season draft (items17 hc17): the game's list (pro coaches + draft coaches) + every other field team's coach:
  *  college, world, N/A + collab (Ghosts, the service teams, Turkey Trotters, Good Stick Co.).
  * BOX season draft (new box season with a real box team): every box coach - the 14 + the N/A + collab box teams.
  * Extra coaches use their own data-a (bxc678hc) so items17's v17hc indexes (used by v331 / d30) never shift. Style +
  * boost: the coach's own style (data map) or the game's name-seeded style (field value rule). basecoach30 is set so
  * d30 makes no 'drafted coach' copy; a title with him = his team's coach card (titleCheck above). */
 const isBoxSeason = () => { try { return !!(typeof season !== 'undefined' && season && season.box602); } catch (e) { return false; } };
 function seedStyle(n) {
  try { const S = COACH_STYLES, h = typeof seedOf === 'function' ? seedOf('hc17|' + n) : 0, s = S[h % S.length], v = Math.max(2, s[2] - 1); return { n: n, style: s[0], k: s[1], v: v, line: s[3].replace(/\+\d/, '+' + v) }; } catch (e) { return null; }
 }
 const styleFor = (tid, n) => (inAll(tid) && styleOf(tid)) || seedStyle(n);
 function boxDraftList() {
  const ids = []; const seen = new Set();
  const obj = id => { try { const x = Wn.X631 && X631.TM && X631.TM[id]; if (x) return x; } catch (e) {} try { const x = (BOX601.TEAMS || []).find(q => q.id === id); if (x) return x; } catch (e) {} try { if (typeof GH_REG !== 'undefined' && GH_REG[id]) return GH_REG[id]; } catch (e) {} const t = tObj(id); return t && t.id === id ? t : null; };   // N/A box teams are only registered in box screens
  const push = id => { if (!id || seen.has(id) || !/^BX/.test(id) || !obj(id)) return; seen.add(id); ids.push(id); };
  try { for (const t of BOX601.TEAMS || []) push(t.id); } catch (e) {}
  for (const R of [Wn.X631 && X631.TM || null, typeof GH_REG !== 'undefined' ? GH_REG : null]) if (R) for (const k in R) push(k);
  applyNames();
  return ids.map(id => { const t = obj(id), n = up((ALL[id] && ALL[id].n) || t.coach || t.name + ' HEAD COACH'), s = styleFor(id, n); return s ? Object.assign({ tid: id }, s, { n: n }) : null; }).filter(Boolean);
 }
 function fieldExtraList() {
  let base = []; try { base = (V17.coachPool() || []).map(c => up(c.n)); } catch (e) {}
  const have = new Set(base), out = [];
  applyNames();
  const add = (id, t) => { if (!t || /^(BX|SZ0|CU30)/.test(id) || t.box601) return; const n = up((ALL[id] && ALL[id].n) || t.coach || ''); if (!n || have.has(n)) return; have.add(n); const s = styleFor(id, n); if (s) out.push(Object.assign({ tid: id }, s, { n: n })); };
  try { if (typeof WT_REG !== 'undefined') for (const k in WT_REG) add(k, WT_REG[k]); } catch (e) {}
  try { if (typeof WTEAMS !== 'undefined') for (const t of WTEAMS) add(t.id, t); } catch (e) {}
  try { if (typeof GH_REG !== 'undefined') for (const k in GH_REG) add(k, GH_REG[k]); } catch (e) {}
  return out;
 }
 L.boxDraftList = boxDraftList; L.fieldExtraList = fieldExtraList;
 const escH = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
 const hcBtn = c => '<button type="button" class="slot" data-a="bxc678hc" data-v="' + escH(c.tid) + '" aria-label="DRAFT ' + escH(c.n) + '"><small>' + escH(c.style) + '</small><b>' + escH(c.n) + '</b><small style="color:#7dff7a">' + escH(c.line) + '</small></button>';
 function hookDraft() {
  if (typeof PANEL_RENDER === 'undefined' || !PANEL_RENDER.hc17 || typeof PANEL_ACT === 'undefined') return false;
  if (PANEL_RENDER.hc17.__b678) return true;
  const R0 = PANEL_RENDER.hc17;
  const R1 = function () {
   let h = R0.apply(this, arguments);
   if (off() || Wn.__rl_no678draft) return h;
   try {
    const box = isBoxSeason(), list = box ? boxDraftList() : fieldExtraList();
    const i = h.indexOf('<div class="hc17">'); if (i < 0) return h;
    const j = h.indexOf('>', i) + 1;
    if (box) { const end = h.lastIndexOf('</div></div>'); h = h.slice(0, j) + list.map(hcBtn).join('') + h.slice(end); h = h.replace('REAL PLL + MLL COACHES.', 'EVERY BOX COACH.'); }
    else { const end = h.lastIndexOf('</div></div>'); h = h.slice(0, end) + list.map(hcBtn).join('') + h.slice(end); h = h.replace('REAL PLL + MLL COACHES.', 'EVERY COACH.'); }
    L.draftShown = list.length;
   } catch (e) { fail('hcR', e); }
   return h;
  };
  for (const q in R0) try { R1[q] = R0[q]; } catch (e) {}
  R1.__b678 = 1; PANEL_RENDER.hc17 = R1;
  PANEL_ACT.bxc678hc = function (v) {
   try {
    const S = typeof season !== 'undefined' ? season : null; if (!S || off()) return;
    const box = !!S.box602, c = (box ? boxDraftList() : fieldExtraList()).find(x => x.tid === String(v)); if (!c) return;
    S.coach = { n: c.n, style: c.style, k: c.k, v: c.v, line: c.line, since: S.week || 0 };
    S.hc17 = c.n; S.basecoach30 = c.n; S.bxc678hc = c.tid; if (box) S.bxc678 = c.tid;
    lsS('season', S); if (!box) lsS('v14coach', S.coach);
    try { V17.toast('HEAD COACH: ' + c.n, '#ffe14d'); } catch (e) {}
    screen = 'season';
   } catch (e) { fail('hcA', e); }
  };
  return true;
 }
 { let n = 0; if (!hookDraft()) { const iv = setInterval(() => { if (hookDraft() || ++n > 80) clearInterval(iv); }, 250); } }

 /* ---------- round 2 (Charlie): the WHITE boost key in player stats reads COACH/CREW (coach boosts already ride it) ---------- */
 const KEYTXT = 'COACH/CREW';
 try {
  if (typeof Wn.textMini === 'function' && !Wn.textMini.__b678) {
   const TM0 = Wn.textMini;
   const TM1 = function (s0) { try { if (s0 === 'CREW' && !off() && typeof lobby !== 'undefined' && lobby && lobby.card) { const a = Array.prototype.slice.call(arguments); a[0] = KEYTXT; let rr = 1; try { rr = typeof RR !== 'undefined' && RR > 0 ? RR : 1; } catch (e) {} const cl = Math.max(1, Math.round((a[4] || .75) * rr)) / rr; a[1] = (+a[1] || 0) + (KEYTXT.length - 4) * 4 * cl / 2; return TM0.apply(this, a); } } catch (e) {} return TM0.apply(this, arguments); };
   for (const q in TM0) try { TM1[q] = TM0[q]; } catch (e) {}
   TM1.__b678 = 1; Wn.textMini = TM1;
  }
 } catch (e) { fail('tm', e); }
 function keyFix() { if (off()) return; try { for (const sp of D.querySelectorAll('.st638 .k638 span')) { const tn = sp.lastChild; if (tn && tn.nodeType === 3 && tn.nodeValue.trim() === 'CREW') tn.nodeValue = KEYTXT; } } catch (e) {} }
 setInterval(keyFix, 300);
 try { new MutationObserver(() => { if (!off() && D.querySelector('.st638')) keyFix(); }).observe(D.getElementById('panel') || D.body, { childList: true, subtree: true }); } catch (e) { fail('kmo', e); }

 /* ---------- box season head coach (offline): your box team's coach / your box card team's box coach card ---------- */
 setInterval(() => {
  try {
   if (off()) return;
   const S = typeof season !== 'undefined' ? season : null;
   if (!S || !S.box602 || S.online || S.phase === 'done' || !S.team) return;
   if (S.hc17) return;                           // a drafted head coach stands
   // round 2 (Charlie): a NEW box season with a real box team drafts its head coach from every box coach (field rule)
   if (!S.bxc678seen) { S.bxc678seen = 1; if (!Wn.__rl_no678draft && S.phase === 'reg' && !(S.week | 0) && !(S.results || []).length && isBxc(S.team)) { S.hc17need = 1; S.basecoach30 = null; } lsS('season', S); }
   if (S.hc17need) return;                       // the draft screen is up
   let k = null;
   if (isBxc(S.team)) k = S.team; else if (B() && B().isMine(S.team)) k = boxCoachOf(S.team);
   if (!k) return;
   if (S.bxc678 === k && S.coach && up(S.coach.n) === up(BXC[k].n)) return;
   const s = styleOf(k); if (!s) return;
   S.coach = { n: up(BXC[k].n), style: s.style, k: s.k, v: s.v, line: s.line, since: S.week || 0 };
   S.bxc678 = k;
   lsS('season', S);
  } catch (e) { fail('season', e); }
 }, 1000);
})();
