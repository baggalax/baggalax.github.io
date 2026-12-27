/* v650crewlob.js - BAGGA LAX 1.7 / 1.6.2 (Friday): YOUR CREW MEMBER IS THE LAST STOP WHEN YOU SCROLL YOUR TEAM IN THE LOBBY.
 * Request (Charlie): crew cards now use the same front sprite build as players (v647crew). Scrolling the lobby player with
 *   the < > arrows: after the last player comes your crew member (the crew card in that lobby's CREW slot). Items can't go
 *   on him, so the item slots do nothing there. Face-Off Academy lobby: 2 stops, your FOGO and your crew member. His crew
 *   card shows in the corner exactly where the player card shows. Public profiles (Locker League profile / opponent view)
 *   get the stop too, from the crew id their public team already sends (myPublic().crew); no crew info = no stop.
 * How (add-on only, no game.js / items17 edits):
 *   STEP  - lobbyStep is wrapped: past the last player (or before the first) = the crew stop; from it, back to the first /
 *           last player. Wrap-around both ways. Not stored (no saves). No crew card in that lobby = no extra stop.
 *   DRAW  - at the crew stop drawLobbyLeftIn runs as normal (room, sitters, pad, arrows, snow, team sign) with: the hero
 *           drawn as the crew member's v647 sprite (X647.art, same 5x scale as the hero, feet on the hero's pad), the name
 *           plate = crew name, the tag = role (e.g. DEFENSE COACH), no uniform toggle / rename pencil.
 *   INERT - at the crew stop the item slots (GEAR *), AUTO BEST, ALL OFF, STATS, EDIT NAMES, the hero tap, rename and the
 *           uniform arrows register a no-op tap (nothing opens, nothing equips) and the item slots / buttons are dimmed.
 *   CARD  - the corner card: Locker League lobby + profiles (#rk15cards), FOA (#x637foacard) show the crew card in place of
 *           the player card (same spot, same height); the field / box lobbies (no player card there) get the crew card in
 *           the same top-right spot as FOA. Restored the moment you step off the crew stop.
 * Round 2 (Charlie):
 *   PROFILES - another player's profile uses ONLY the crew in their published team (myPublic().crew, already sent by v590ll
 *           pushTeam); never the viewer's. No crew field (older app) = no crew stop.
 *   SIZE   - the crew sprite is drawn at the hero's own 5x scale: 22-24 rows = 110-120 px tall vs 110 px for a field or box
 *           hero (sticks/poles reach 125-140), so no jump in size when you scroll from a player to the crew.
 *   PICKER - picking a new crew card in the crew picker (v604 #lob604pick, Locker League #rk15crew) lands you on the crew
 *           stop showing him; switching crew while on the stop shows the new one (same stop, index intact).
 *   ITEMS  - nothing equips on the crew stop: item trays / slot pops are closed every frame there (so no tray tap or drag),
 *           V17.equip / unequip and AUTO BEST / ALL OFF (V581G) are refused with a toast.
 *   EFFECTS - STATS reads EFFECTS on the crew stop and opens a short popup from the crew item's own data (V17.effectText +
 *           its description): name, rarity, role, stat boost (number + bar), special ability.
 * Round 3 (Charlie): COACH STOP after the crew stop (last player -> crew -> coach -> first player, both ways; no crew = the
 *   coach takes its place; no coach = no stop). The coach = the lobby team's head coach from the coach card system: season
 *   lobby = your hired season coach; a card team = its coach card (V331); a real team = its coach card if you own it (V232).
 *   Drawn with his card face art (K604.specOf on the same cc232 card = coachSprite, 18x22 -> 110 px at the hero's 5x, the
 *   height of a player), feet centred on the pad. EFFECTS = name, rarity, HEAD COACH + style, the style's boost (season).
 *   Same item blocking as crew. Corner card only where the player card shows (LL lobby / profiles). FOA has no coach (its
 *   games use none). Locker League: the published team gets an additive 'coach' field (RK15.call('team') + LL.myPublic);
 *   a profile shows only that; no field (older app) = no coach stop. Kill switch for coaches: window.__rl_no650coach.
 * Round 4 (Charlie, iPhone, 1.7 bd4a774 + 1.6.2 box lobby):
 *   SIZE   - crew / coach drawn at ONE scale per sprite so the head is as wide as the player's head (measured from the real
 *            hero render, no items: 11 art px x 5 = 55 px); feet on the pad, positions on the device pixel grid, nearest-pixel.
 *   CARD   - the crew / coach card that replaces the player card (LL lobby, profiles, FOA) gets the player card's exact
 *            on-screen rect (left / top / width / height), re-checked every tick (K604 repaints card faces after insert).
 *   SLOTS  - (round 7: slots no longer dimmed, see INERT) the dimmed item slots: one even overlay per slot column (no 1-px gaps / stray tab lines), one per button.
 *   DASH   - DASH DIAZ's wind streaks are left out of his LOBBY sprite (they became big blocks over the left arrow).
 *   NAMES  - long names: 2x, else 1x, else squeezed - never under AUTO BEST / ALL OFF ('PROFESSOR PICK-N-ROLL').
 *   TOASTS - on a crew / coach stop the redundant 'ONE CREW AT A TIME' toast is dropped and 'X HIRED' ends after 1.2 s.
 *   CHIP   - heads / helmets / hats / stick heads over the team name + uniform chip (see the section below; replaces POLE646).
 *   The pad's rising sparkles (game.js lobbyPad, behind every hero) are the 'stray pixel' near the coach's feet - unchanged.
 * NEXT UPDATE (Charlie): no coach card = the team's own BASE head coach on the coach stop (every team, every lobby with the
 *   stop; FOA still has none). Kill __rl_no650basecoach.
 * Kill switch: window.__rl_no650crewlob = true (read live: no crew / coach stop, cards restored). No ids or saves change;
 *   the only net change is the extra 'coach' field on the published Locker League team.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.X650 || Wn.__rl_v124gb) return;
 const LOG = Wn.X650 = { err: [], stops: 0, blocked: 0, swaps: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!Wn.__rl_no650crewlob || !Wn.V17;
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const nowT = () => { try { return menuT; } catch (e) { return performance.now() / 1000; } };
 const ROLE = { trainer: 'TRAINER', speed: 'SPEED COACH', strength: 'STRENGTH COACH', oc: 'OFFENSE COACH', dc: 'DEFENSE COACH', fo: 'FACEOFF COACH', gk: 'GOALIE COACH' };
 const LOBBY_PAGES = { quick: 1, season: 1, world: 1, college: 1, box601: 1, fo636: 1 };
 /* v660 (Friday): MASCOT stop. Order is now last player -> COACH -> CREW -> MASCOT (Charlie). The mascot = the lobby team's
  * assigned mascot card (v660 MAS660), drawn like the crew (head as wide as a player's head), name plate 'NAME (TEAM TYPE)',
  * items blocked, his card in the player-card slot. Another player's profile shows only the mascot their published team sent
  * (additive 'mas' field, v661). Kill switch: window.__rl_no660mascot (the stop disappears; crew / coach unchanged). */
 const MAS = () => (Wn.MAS660 && !MAS660.off()) ? MAS660 : null;
 const masFor = tid => { try { const M = MAS(); if (!M || !tid) return null; const c = M.cardOfTeam(tid); return c ? { k: c.k, tid: tid, n: M.cardName(c), ty: M.cardType(c), u: c.u } : null; } catch (e) { return null; } };
 const masPub = o => { try { const M = MAS(); if (!M || !o || typeof o !== 'object' || !M.DATA.M[o.k] || typeof o.tid !== 'string') return null; const cl = (v, m) => typeof v === 'string' ? v.toUpperCase().replace(/[^A-Z0-9 .'\-]/g, '').trim().slice(0, m) : ''; const n = cl(o.n, 14), ty = cl(o.ty, 12); return { k: String(o.k), tid: o.tid.slice(0, 24), n: n || M.DATA.names[o.k][1], ty: ty || M.typeOf(o.k), pub: 1 }; } catch (e) { return null; } };
 const masKey = m => 'mas:' + m.k + '|' + m.tid + '|' + m.n + '|' + m.ty;
 function pubSet(on, ma, tid) { try { const M = MAS(); if (!M) return; M.PUB.active = !!on; M.PUB.at = performance.now(); M.PUB.tid = on ? (ma ? ma.tid : tid || null) : null; M.PUB.card = on && ma ? { k: ma.k, u: 'pub', tid: ma.tid, nm: ma.n, ty: ma.ty } : null; M.PUB.none = !!(on && !ma); } catch (e) {} }
 const isCrew = id => { try { return !!(id && typeof id === 'string' && V17.BY[id] && V17.BY[id].crew); } catch (e) { return false; } };
 // the lobby CREW slot (same rule as v604lobby crewId: first equipped crew card you own)
 function homeCrew() {
  try { const ST = V17.ST(); for (const [k] of V17.CREW_SLOTS) { const id = ST.crew[k]; if (id && V17.BY[id] && (ST.inv[id] | 0) > 0) return id; } } catch (e) {}
  return null;
 }
 const gear17 = () => { try { return typeof GEAR17 !== 'undefined' ? GEAR17 : null; } catch (e) { return null; } };
 /* ---------- COACH (round 3): the head coach of the lobby team, from the game's coach card system ----------
  * - season lobby: your hired season head coach (season.coach, the one whose boost the season uses);
  * - a card team: its coach card (V331.coachKey - the card picked in the card team editor);
  * - a real team: its coach card if you own it (V232.coaches(), won with a title). Otherwise no coach stop.
  * Art = the coach card face art (K604.specOf on the same cc232 card the game shows), boosts = the game's coach style
  * (V17.coachPool / season.coach: '+3 DEFENSE' etc. - a head coach boosts your team in a SEASON). FOA uses no coach. */
 const offCoach = () => off() || !!Wn.__rl_no650coach;
 const up = x => String(x == null ? '' : x).toUpperCase().trim();
 function poolOf(n) { try { return (V17.coachPool() || []).find(c => up(c.n) === up(n)) || null; } catch (e) { return null; } }
 function cardName(id, n) { try { const c = Wn.V232 && V232.coaches ? V232.coaches() : null; if (c && c[id] && c[id].n && up(c[id].n) === up(n)) return String(c[id].n); } catch (e) {} return String(n); }
 function rarOf(n) { try { return Math.max(0, Math.min(2, (Wn.V232 && V232.coachRar2403 ? V232.coachRar2403(up(n)) : 0) | 0)); } catch (e) { return 0; } }
 function mkCoach(id, n, st) {
  if (!id || !n) return null;
  const cn = cardName(id, n), pl = st || poolOf(n) || {};
  return { key: 'co:' + id + '|' + up(cn), id: String(id), n: up(cn), cn: cn, r: rarOf(cn), style: pl.style || '', v: +pl.v || 0, line: pl.line || '' };
 }
 function coachFor(tid, page) {
  if (offCoach() || !tid) return null;
  try {
   const S = typeof season !== 'undefined' ? season : null;
   if (page === 'season' && S && S.coach && S.coach.n && S.team === tid) {
    let id = tid; try { const own = Wn.V331 && V331.coachKey ? V331.coachKey(tid) : null; if (own) id = own; else { const c = Wn.V232 && V232.coaches ? V232.coaches() : {}; for (const k in c) if (up(c[k].n) === up(S.coach.n)) { id = k; break; } } } catch (e) {}
    return mkCoach(id, S.coach.n, S.coach.k ? S.coach : null);
   }
   const key = Wn.V331 && V331.coachKey ? V331.coachKey(tid) : null;
   if (key) { const card = V331.coachCard(key); if (card) return mkCoach(key, card.name); }
   const c = Wn.V232 && V232.coaches ? V232.coaches() : null;
   if (c && c[tid] && c[tid].n) return mkCoach(tid, c[tid].n);
   // Charlie (quick game lobby showed no coach): every team has a base coach - no coach card = the team's own head coach
   // (the same name the game's coach cards use: T.coach, else '<TEAM> HEAD COACH'), every team incl. N/A + collab.
   // Kill __rl_no650basecoach = the old rule (no card, no coach stop).
   if (!Wn.__rl_no650basecoach) { const t = typeof T === 'function' ? T(tid) : null; if (t && t.name) return mkCoach(tid, String(t.coach || t.name + ' HEAD COACH').toUpperCase()); }
  } catch (e) { fail('coachFor', e); }
  return null;
 }
 // a published coach (their profile): only what they sent, checked
 function pubCoach(o) {
  if (offCoach() || !o || typeof o !== 'object' || typeof o.n !== 'string' || typeof o.id !== 'string') return null;
  const cn = String(o.cn || o.n).slice(0, 32), id = String(o.id).slice(0, 24);
  const pl = o.style ? null : poolOf(cn);   // no style sent (a card team's coach card): the game's own style for that coach name
  return { key: 'co:' + id + '|' + up(cn), id: id, n: up(cn), cn: cn, r: Math.max(0, Math.min(2, o.r | 0)), style: String(o.style || (pl && pl.style) || '').slice(0, 24), v: Math.max(0, Math.min(9, +o.v || (pl && pl.v) || 0)), line: String(o.line || (pl && pl.line) || '').slice(0, 48) };
 }
 const pubOf = co => co ? { id: co.id, n: co.n, cn: co.cn, r: co.r, style: co.style, v: co.v, line: co.line } : null;
 const lobbyTid = () => { try { return typeof lobbyTeam === 'function' ? lobbyTeam() : null; } catch (e) { return null; } };
 // which lobby is being drawn / stepped right now, and its crew card
 function ctx() {
  try {
   const LL = Wn.RK15LL, G = gear17(), s = scr();
   if (LL && G && G.ll15 && s === 'gear17') {
    const v = LL.view;
    if (v) {
     const tm = v.prof && v.prof.team, id = v.me ? (LL.store && LL.store.crew) : (tm && tm.crew);
     const co = v.me ? coachFor(G.tid) : pubCoach(tm && tm.coach);   // never the viewer's coach on someone else's profile
     let ma = v.me ? masFor(G.tid) : masPub(tm && tm.mas); if (ma && !v.me && !Wn.__rl_no1226pubmas) ma = Object.assign({}, ma, { tid: G.tid }); pubSet(!v.me, ma, v.me ? (tm && tm.tid) : G.tid);   // v660: never the viewer's mascot either. 1.6.5 (Charlie, Dec 26: profile = what the player sees): his team is registered here as RK15VIEW, not under his own team id, so the chest logo / mascot looked for the wrong team and never showed. Kill __rl_no1226pubmas
     return { k: 'pv:' + (v.u || '?') + (v.me ? ':me' : ''), crew: isCrew(id) ? id : null, coach: co, mascot: ma, kind: 'll' };
    }
    const id = LL.store && LL.store.crew;
    pubSet(false); return { k: 'll', crew: isCrew(id) ? id : null, coach: coachFor(G.tid), mascot: masFor(G.tid), kind: 'll' };
   }
   if (s === 'menu' && Wn.M37 && LOBBY_PAGES[M37.page]) {
    if (M37.empty && M37.empty()) return null;
    const box = !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby());
    const foa = M37.page === 'fo636';
    pubSet(false); return { k: 'm:' + M37.page + (box ? ':box' : ''), crew: homeCrew(), coach: foa ? null : coachFor(lobbyTid(), M37.page), mascot: masFor(lobbyTid()), kind: foa ? 'foa' : 'home' };
   }
  } catch (e) { fail('ctx', e); }
  return null;
 }
 // the extra stops after the last player, in order: crew, then coach
 // v660: last player -> coach -> crew -> mascot (was crew -> coach); kill __rl_no660mascot = the old crew -> coach order
 function extras(c) { const a = []; if (!c) return a; const M = MAS(); if (!M) { if (c.crew) a.push({ t: 'crew', id: c.crew }); if (c.coach) a.push({ t: 'coach', id: c.coach.key, co: c.coach }); return a; }
  if (c.coach) a.push({ t: 'coach', id: c.coach.key, co: c.coach }); if (c.crew) a.push({ t: 'crew', id: c.crew }); if (c.mascot) a.push({ t: 'mascot', id: masKey(c.mascot), ma: c.mascot }); return a; }
 const MAP = new Map();   // ctx key -> { key: lobby.key, idx, t: 'crew'|'coach', id } while that lobby sits on an extra stop
 // the stop this lobby sits on now: { t, id, co?, j (index in extras), ex (all extras) } or null
 function stopOf(c) {
  if (off() || !c) return null;
  const s = MAP.get(c.k); if (!s) return null;
  try {
   if (s.key !== lobby.key || s.idx !== lobby.idx) return null;
   const ex = extras(c), j = ex.findIndex(e => e.t === s.t);
   if (j < 0) { MAP.delete(c.k); return null; }   // that crew / coach is gone: back on the player (index intact)
   if (ex[j].id !== s.id) { s.id = ex[j].id; lobby.at = nowT(); lobby.dir = 0; }   // switched on the stop: show the new one
   return Object.assign({ j: j, ex: ex }, ex[j]);
  } catch (e) { return null; }
 }
 // 3) picked a new crew card in a crew picker (v604 #lob604pick, Locker League #rk15crew): back on the lobby you land on the
 //    crew stop showing him. A crew change with no picker open (other screens) does not move the lobby.
 let PICKAT = -1e9, PICKK = '';
 const PREV = new Map();
 const pickerOpen = () => { try { for (const q of ['lob604pick', 'rk15crew']) { const e = D.getElementById(q); if (e && e.style.display !== 'none' && e.offsetParent !== null) return true; } } catch (e) {} return false; };
 D.addEventListener('click', e => { try { if (e.target && e.target.closest && e.target.closest('#lob604pick, #rk15crew')) { PICKAT = performance.now(); const c = ctx(); PICKK = c ? c.k : ''; } } catch (x) {} }, true);
 setInterval(() => { try { if (pickerOpen()) { PICKAT = performance.now(); const c = ctx(); PICKK = c ? c.k : ''; } } catch (e) {} }, 150);
 function crewChanged(c) {
  if (!c) return;
  const was = PREV.has(c.k) ? PREV.get(c.k) : undefined; PREV.set(c.k, c.crew);
  if (was === undefined || was === c.crew || !c.crew) return;
  if (performance.now() - PICKAT > 4000 || PICKK !== c.k || pickerOpen()) return;   // only the lobby the picker was opened from
  try { const st = lobbyState(); if (st.locked || !st.n) return; MAP.set(c.k, { key: lobby.key, idx: lobby.idx, t: 'crew', id: c.crew }); lobby.dir = 1; lobby.at = nowT(); lobby.card = null; LOG.picks = (LOG.picks | 0) + 1; closeItems(); } catch (e) { fail('pick', e); }
 }
 // 5) no items on the crew member: nothing that equips can stay open on the crew stop
 function closeItems() {
  try { if (V17.tray && V17.tray() && V17.trayClose) V17.trayClose(); } catch (e) {}
  try { if (Wn.SLOT637 && SLOT637.isOpen && SLOT637.isOpen()) SLOT637.close(); } catch (e) {}
 }
 const fooLobOn = () => { try { return Wn.M37 && M37.page === 'fo636' && scr() === 'menu'; } catch (e) { return false; } };

 /* ---------- STEP ---------- */
 const ST0 = Wn.lobbyStep;
 if (typeof ST0 === 'function') {
  const st1 = function (d) {
   const c = off() ? null : ctx(), ex = extras(c);
   if (!c || !ex.length) return ST0.apply(this, arguments);
   try {
    const st = lobbyState(); if (st.locked || !st.n) return ST0.apply(this, arguments);
    const cur = stopOf(c);
    if (cur) {   // on an extra stop: the next / previous extra, else back to the first / last player
     const j = cur.j + (d > 0 ? 1 : -1);
     if (j >= 0 && j < ex.length) { MAP.set(c.k, { key: lobby.key, idx: lobby.idx, t: ex[j].t, id: ex[j].id }); LOG.stops++; closeItems(); lobby.dir = d; lobby.at = nowT(); lobby.card = null; return; }
     MAP.delete(c.k);
     lobby.idx = d > 0 ? 0 : st.n - 1; lobby.dir = d; lobby.at = nowT(); lobby.pid = st.ids[lobby.idx]; lobby.card = null;
     return;
    }
    if ((d > 0 && lobby.idx === st.n - 1) || (d < 0 && lobby.idx === 0)) {   // last player -> crew -> coach (and back)
     const e = d > 0 ? ex[0] : ex[ex.length - 1];
     MAP.set(c.k, { key: lobby.key, idx: lobby.idx, t: e.t, id: e.id }); LOG.stops++; closeItems();
     lobby.dir = d; lobby.at = nowT(); lobby.card = null;
     return;
    }
   } catch (e) { fail('step', e); }
   return ST0.apply(this, arguments);
  };
  for (const q in ST0) try { st1[q] = ST0[q]; } catch (e) {}
  Wn.lobbyStep = st1;
 }

 /* ---------- DRAW ---------- */
 const BB = new Map();
 function bbox(c) {
  let b = BB.get(c); if (b) return b;
  b = { x0: 0, y0: 0, x1: c.width - 1, y1: c.height - 1 };
  try {
   const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
   for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
   if (x1 >= 0) b = { x0, y0, x1, y1 };
  } catch (e) { fail('bbox', e); }
  BB.set(c, b); return b;
 }
 /* ---------- round 4: head width (player hero vs crew / coach sprite) ---------- */
 const devRR = () => { try { return typeof RR === 'number' && RR > 0 ? RR : 1; } catch (e) { return 1; } };
 // head width of a figure (in its own px): the legs give the body columns; rows from the top down to the neck (or the
 // shoulders); the head is the most common row width in the lower half of those rows (the face / helmet itself - a hat brim,
 // pompom or horns above it do not count). unit = px per art pixel (5 for the big hero render, 1 for card art).
 function headWidth(c, unit) {
  // centre = the gap between his two feet (bottom row); each row's width = twice the smaller side of the run through that
  // centre (+1), so a staff / flag / clipboard held on one side does not count; head = most common width in the lower half
  // of the rows above the neck (a hat brim, pompom or horns above the face do not count)
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, A = (x, y) => d[(y * w + x) * 4 + 3] > 0;
  const nx = Math.floor(w / unit), ny = Math.floor(h / unit), P = (x, y) => A(x * unit + (unit >> 1), y * unit + (unit >> 1));
  let top = -1, bot = -1; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (P(x, y)) { if (top < 0) top = y; bot = y; break; }
  if (top < 0) return 0;
  let cx = nx / 2 - .5;
  { // the gap between the feet nearest the middle
   const row = []; for (let x = 0; x < nx; x++) row.push(P(x, bot)); let best = null;
   for (let x = 1; x < nx - 1; x++) if (!row[x] && row[x - 1]) { let z = x; while (z < nx && !row[z]) z++; if (z < nx && z - x <= 3) { const m = (x + z - 1) / 2; if (best == null || Math.abs(m - nx / 2) < Math.abs(best - nx / 2)) best = m; } x = z; }
   if (best != null) cx = best;
  }
  const c0 = Math.floor(cx), c1 = Math.ceil(cx);
  const wid = [];
  for (let y = top; y <= bot; y++) {
   if (!P(c0, y) && !P(c1, y)) { wid.push(0); continue; }
   let a = P(c0, y) ? c0 : c1, z = P(c1, y) ? c1 : c0; while (a - 1 >= 0 && P(a - 1, y)) a--; while (z + 1 < nx && P(z + 1, y)) z++;
   wid.push(Math.round(2 * Math.min(cx - a, z - cx) + 1));
  }
  let mx = 0, stop = wid.length;
  for (let i = 0; i < wid.length; i++) {
   if (i >= 4 && wid[i] > mx + 3) { stop = i; break; }
   if (i >= 4 && wid[i] < mx - 1 && i + 1 < wid.length && wid[i + 1] > wid[i]) { stop = i; break; }
   mx = Math.max(mx, wid[i]);
  }
  HS.top = top; HS.neck = top + stop;   // round 5: where his head ends (the neck / shoulders row)
  const hr = wid.slice(0, stop), lo = hr.slice(Math.floor(hr.length / 2)), cnt = {};
  for (const v of lo) if (v > 0) cnt[v] = (cnt[v] | 0) + 1;
  let best = 0, bn = 0; for (const v in cnt) if (cnt[v] > bn || (cnt[v] === bn && +v > best)) { best = +v; bn = cnt[v]; }
  return best * unit;
 }
 function headWidthRun(c, unit) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, A = (x, y) => d[(y * w + x) * 4 + 3] > 0;
  const rows = []; for (let y = 0; y < h; y += unit) { let a = -1, z = -1; for (let x = 0; x < w; x += unit) if (A(x, y)) { if (a < 0) a = x; z = x; } rows.push([a, z]); }
  const top = rows.findIndex(r => r[0] >= 0); let bot = rows.length - 1; while (bot > 0 && rows[bot][0] < 0) bot--;
  if (top < 0) return 0;
  const cols = new Set(); for (let y = Math.max(top, bot - 2); y <= bot; y++) for (let x = 0; x < w; x += unit) if (A(x, y * unit)) cols.add(x / unit);
  const cs = [...cols].sort((p, q) => p - q), runs = []; for (const x of cs) { const r = runs[runs.length - 1]; if (r && x - r[1] <= 2) r[1] = x; else runs.push([x, x]); }
  const midc = w / unit / 2; runs.sort((p, q) => Math.abs((p[0] + p[1]) / 2 - midc) - Math.abs((q[0] + q[1]) / 2 - midc));
  const lx0 = (runs[0] ? runs[0][0] : 0) - 2, lx1 = (runs[0] ? runs[0][1] : w / unit) + 2;
  const wid = []; for (let ry = top; ry <= bot; ry++) { let a = -1, z = -1; for (let x = Math.max(0, lx0); x <= Math.min(w / unit - 1, lx1); x++) if (A(x * unit, ry * unit)) { if (a < 0) a = x; z = x; } wid.push(a < 0 ? 0 : z - a + 1); }
  let mx = 0, stop = wid.length;
  for (let i = 0; i < wid.length; i++) {
   if (i >= 4 && wid[i] > mx + 3) { stop = i; break; }
   if (i >= 4 && wid[i] < mx - 1 && i + 1 < wid.length && wid[i + 1] > wid[i]) { stop = i; break; }
   mx = Math.max(mx, wid[i]);
  }
  HS.top = top; HS.neck = top + stop;   // round 5: where his head ends (the neck / shoulders row)
  const hr = wid.slice(0, stop), lo = hr.slice(Math.floor(hr.length / 2)), cnt = {};
  for (const v of lo) cnt[v] = (cnt[v] | 0) + 1;
  let best = 0, bn = 0; for (const v in cnt) if (cnt[v] > bn || (cnt[v] === bn && +v > best)) { best = +v; bn = cnt[v]; }
  return best * unit;
 }
 const HS = { top: 0, neck: 0 };
 let PHEAD = 0;
 function playerHead(k) {   // the big lobby hero's head / helmet width (game px), measured once from a real render, no items
  if (PHEAD) return PHEAD;
  let v = 0;
  try {
   const c = D.createElement('canvas'); c.width = 240; c.height = 200; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
   const G0 = (0, eval)('g'), hp = Wn.__v17hp; Wn.__x650g = x; (0, eval)('g = window.__x650g'); Wn.__v17hp = null;
   try { const LH = Wn.lobbyHero; LH(120, 190, 'D', typeof LOBBY_GRAY !== 'undefined' ? lobbyKit(null) : null, 0, false, 5, 0, 1, 0); }
   finally { Wn.__x650g = G0; (0, eval)('g = window.__x650g'); Wn.__v17hp = hp; }
   v = headWidth(c, 5);
  } catch (e) { fail('phead', e); }
  PHEAD = v >= 35 && v <= 80 ? v : 55;   // 11 art px x 5 for the field hero
  LOG.phead = PHEAD; return PHEAD;
 }
 const SHEAD = new Map();
 function spriteScale(art, k) {
  let hw = SHEAD.get(art);
  if (hw == null) {   // crew (front view, props on one side): symmetric measure; coaches (side view, nose forward) + odd ones: row runs
   try { hw = LOG.headWidth(art, 1); } catch (e) { hw = 0; }
   SHEAD.set(art, hw);
  }
  if (!hw) return k;
  return Math.max(3, Math.min(k, playerHead(k) / hw));
 }
 const SPL = new Map();
 // DEC 13 FIX (bug 6): SOME MASCOTS HAD NO NECK in the lobby. Cause: the head / body split (round 5: head drawn bigger) took
 // its neck line from a pixel measure that lands inside the head on mascots whose head runs straight into the collar
 // (bull, wolf, cowboy, eagle, viking, bear, king, knight ...): no neck row at all, part of the head at body size. Fix: the
 // split is taken from the mascot's own art rows (first jersey row = body; a narrow 'ofFFFfo' row above it is his neck),
 // and a mascot without a neck row gets one: 7 px (outline, shade, his head colour) at body scale under the head.
 // Snake / mammoth / rocket (tongue / trunk / no collar) keep their art as it is. Kill: window.__rl_no713neck
 const MNC = new Map();
 function masNeck(ma, art) {
  if (Wn.__rl_no713neck || !ma || !art) return null;
  const key = ma.k + '|' + art.width + 'x' + art.height; if (MNC.has(key)) return MNC.get(key);
  let r = null;
  try {
   const M = MAS(), cols = M.teamCols(ma.tid), o = M.bodyFor(ma.k, cols[0], cols[1], []), rows = o && o.rows;
   if (rows && rows.length === art.height && rows[0].length === art.width) {
    const jr = rows.findIndex(x => x.indexOf('J') >= 0), w = rows[0].length, c = Math.floor(w / 2);
    if (jr > 4 && jr < 15) {
     const nr = rows[jr - 1], isNeck = nr[c - 3] === 'o' && nr[c + 3] === 'o' && nr.slice(c - 2, c + 3).indexOf('o') < 0;
     const sparse = (nr.match(/[^.]/g) || []).length < 5, collarArt = /[^Jjo.]/.test(rows[jr].slice(c - 2, c + 3));
     if (isNeck) r = { nk: jr - 1, add: false };
     else if (sparse || collarArt) r = { nk: jr, add: false };
     else {
      // his head colour: an 'F' (else 'u') cell low on the head, read from the art itself
      let col = null; const x2 = art.getContext('2d');
      for (const ch of ['F', 'u']) { for (let y = jr - 1; y >= 0 && !col; y--) { const q = rows[y].indexOf(ch); if (q >= 0) { const d = x2.getImageData(q, y, 1, 1).data; if (d[3] > 200) col = [d[0], d[1], d[2]]; } } if (col) break; }
      if (col) r = { nk: jr, add: true, c: c, col: 'rgb(' + col.join(',') + ')', dark: 'rgb(' + col.map(v => Math.round(v * .72)).join(',') + ')' };
      else r = { nk: jr, add: false };
     }
    }
   }
  } catch (e) { fail('neck', e); }
  MNC.set(key, r); return r;
 }
 function splitOf(art) {   // { neck } = first body row (art px), from the same head measure as the scale
  if (SPL.has(art)) return SPL.get(art);
  let r = null;
  try { HS.neck = 0; const w = LOG.headWidth(art, 1); if (w && HS.neck > HS.top + 3 && HS.neck < art.height - 4) r = { top: HS.top, neck: HS.neck }; } catch (e) {}
  SPL.set(art, r); return r;
 }
 LOG.splitOf = splitOf;
 LOG.__recOn = () => REC.on && !REC.me; LOG.headWidth = (c, u) => { try { if (c.__x650coach) return headWidthRun(c, u); const v = headWidth(c, u); return v >= 10 * u && v <= 16 * u ? v : headWidthRun(c, u); } catch (e) { return 0; } }; LOG.headWidthRun = headWidthRun; LOG.playerHead = playerHead; LOG.spriteScale = spriteScale;
 const FM = new Map();
 function feetMid(c) {
  if (FM.has(c)) return FM.get(c);
  let m = c.width / 2;
  try { const b = bbox(c), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, x1 = -1; for (let y = Math.max(0, b.y1 - 2); y <= b.y1; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; } if (x1 >= 0) m = (x0 + x1 + 1) / 2; } catch (e) {}
  FM.set(c, m); return m;
 }
 let NAMEFIT = false;
 // round 4 (Charlie, 1.6.2 box lobby): DASH DIAZ's wind streaks (light boxes beside him) read as a glitch at lobby size
 // (big blocks over the left arrow). In the lobby his streak colour, and the outline pixels that only border it, are
 // left out; his body and its own outline stay. Cards / icons keep the streaks.
 const LART = new Map();
 function lobbyArt(id, a) {
  if (!a) return a;
  if (LART.has(a)) return LART.get(a);
  let out = a;
  try {
   const it = V17.BY[id] || {};
   if (/STREAK/.test(String(it.outfit || '') + ' ' + String(it.d || '')) || /^DASH DIAZ$/.test(String(it.n || '').toUpperCase())) {   // his items carry no outfit text
    const w = a.width, h = a.height, src = a.getContext('2d').getImageData(0, 0, w, h), d = src.data, key = i => d[i * 4 + 3] ? (d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]) : -1;
    // the streak colour: the most common colour left of his legs
    let bot = h - 1; while (bot > 0 && ![...Array(w).keys()].some(x => d[(bot * w + x) * 4 + 3])) bot--;
    let l0 = w; for (let x = 0; x < w; x++) if (d[(bot * w + x) * 4 + 3]) { l0 = x; break; }
    const cnt = new Map(); for (let y = 0; y < h; y++) for (let x = 0; x < l0 - 1; x++) { const k = key(y * w + x); if (k >= 0) cnt.set(k, (cnt.get(k) || 0) + 1); }
    let sk = -1, sn = 0, dark = -1; for (const [k, n] of cnt) { const lum = (k >> 16) + (k >> 8 & 255) + (k & 255); if (lum > 450 && n > sn) { sk = k; sn = n; } if (lum < 120 && (dark < 0 || n > (cnt.get(dark) || 0))) dark = k; }
    if (sk >= 0) {
     const kill = new Uint8Array(w * h);
     for (let i = 0; i < w * h; i++) if (key(i) === sk) kill[i] = 1;
     for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, k = key(i); if (k !== dark) continue;
      let body = false; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ax, Y = y + ay; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = key(Y * w + X); if (q >= 0 && q !== dark && q !== sk) body = true; }
      if (!body) { let near = false; for (let ay = -1; ay <= 1; ay++) for (let ax = -1; ax <= 1; ax++) { const X = x + ax, Y = y + ay; if (X >= 0 && Y >= 0 && X < w && Y < h && key(Y * w + X) === sk) near = true; } if (near) kill[i] = 2; }
     }
     // an outline pixel cleared above can strand others of the streak box: clear dark pixels that now touch no body colour
     let changed = true;
     while (changed) { changed = false; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (kill[i] || key(i) !== dark) continue; let body = false, kn = false; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ax, Y = y + ay; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = Y * w + X, k = key(q); if (kill[q]) kn = true; else if (k >= 0 && k !== dark) body = true; } if (kn && !body) { let dk = 0; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ax, Y = y + ay; if (X >= 0 && Y >= 0 && X < w && Y < h && !kill[Y * w + X] && key(Y * w + X) === dark) dk++; } if (dk < 2) { kill[i] = 3; changed = true; } } } }
     for (let i = 0; i < w * h; i++) if (kill[i]) d[i * 4 + 3] = 0;
     const c = D.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(src, 0, 0); out = c; LOG.trim = (LOG.trim | 0) + 1;
    }
   }
  } catch (e) { fail('lobbyArt', e); out = a; }
  LART.set(a, out); return out;
 }
 function crewSprite(id) {
  try { if (Wn.X647 && typeof X647.art === 'function') { const a = X647.art(id, false); if (a) return a; } } catch (e) {}
  try { const ic = V17.icon(id, false); if (ic && ic.width) return ic; } catch (e) {}
  return null;
 }
 // the coach card's own face art: K604 builds it from the same cc232 card the game shows (data-tid + name -> coachSprite)
 const CART = new Map();
 function coachCardHtml(co) {
  const RN = ['COMMON', 'RARE', 'LEGENDARY'][co.r] || 'COMMON';
  let img = ''; try { img = Wn.V232 && V232.coachArt ? V232.coachArt(co.id) : ''; } catch (e) {}
  return '<div class="c17 r' + co.r + ' cc232 cc2403" data-tid="' + escH(co.id) + '" data-rar="' + co.r + '" aria-label="' + escH(co.cn + ' - ' + RN + ' HEAD COACH') + '"><i class="tag2311 tag2403">COACH</i><div class="art"><img alt="" src="' + escH(img) + '"></div><div class="nm">' + escH(co.cn) + '</div><div class="rr">' + RN + ' HEAD COACH</div></div>';
 }
 function coachArt(co) {
  if (!co) return null;
  if (CART.has(co.key)) return CART.get(co.key);
  let a = null;
  try {
   if (Wn.K604 && typeof K604.specOf === 'function') {
    const el = D.createElement('div'); el.innerHTML = coachCardHtml(co); const card = el.firstElementChild;
    const sp = K604.specOf(card); if (sp && sp.art && sp.art.width) { a = sp.art; a.__x650coach = 1; }
   }
  } catch (e) { fail('coachArt', e); }
  if (a && !a.wait && !(Wn.CREW751 && !a.hi && !CREW751.ready)) CART.set(co.key, a);
  return a;
 }
 let LAST = { at: -1, stop: false, crew: null, kind: '', k: '' };
 const DLI0 = Wn.drawLobbyLeftIn;
 if (typeof DLI0 === 'function') {
  const dli1 = function (L, live, st, t, kit, locked) {
   let c = null, s = null;
   try { c = off() ? null : ctx(); if (c && !locked && !(Wn.RK15LL && RK15LL.__pv && RK15LL.__pv.vs)) crewChanged(c); s = c && !locked && st && st.pid ? stopOf(c) : null; } catch (e) { fail('dctx', e); }
   if (c && !(Wn.RK15LL && RK15LL.__pv && RK15LL.__pv.vs)) LAST = { at: performance.now(), stop: !!s, ex: s ? { t: s.t, id: s.id, co: s.co || null, ma: s.ma || null } : null, kind: c.kind, k: c.k };
   if (!s) return DLI0.apply(this, arguments);
   let name, role, art;
   if (s.t === 'coach') { name = s.co.n; role = 'HEAD COACH'; art = coachArt(s.co); }
   else if (s.t === 'mascot') { const M = MAS(); name = M ? M.label(s.ma.k, s.ma.n, s.ma.ty) : 'MASCOT'; role = 'MASCOT'; art = M ? M.lobbyArt(s.ma) : null; }
   else { const it = V17.BY[s.id] || {}; name = String(it.n || 'CREW').toUpperCase(); role = it.role662 || ROLE[it.crew] || String(it.slotName || 'CREW').toUpperCase(); art = lobbyArt(s.id, crewSprite(s.id)); }
   try { if (!PHEAD) playerHead(5); } catch (e) {}   // measured with the real hero chain, before it is swapped below
   const pid = st.pid, P0 = PP(pid), pos = P0 && P0.pos;
   const sw = {}, swap = (o, k, v) => { sw[k] = [o, o[k], Object.prototype.hasOwnProperty.call(o, k)]; o[k] = v; };
   try {
    swap(Wn, 'lobbyHero', capWrap(function (cx, feetY, p, kit2, skin, gray, k, tt, alpha, slide) {
     if (!art) return;
     try {
      if (Wn.CREW751) { const g7 = typeof lobbyHeroGeo === 'function' ? lobbyHeroGeo(cx, p, k) : null; if (CREW751.lobby(g, { t: s.t, id: s.id, art: art, ma: s.ma, x0: g7 && g7.footX != null ? g7.footX : cx }, (g7 && g7.footX != null ? g7.footX : cx) + (slide || 0), feetY, k, alpha)) return; }   // Dec 24: the new design, the player's own size
      const b = bbox(art), geo = typeof lobbyHeroGeo === 'function' ? lobbyHeroGeo(cx, p, k) : null, fx = geo && geo.footX != null ? geo.footX : cx;
      const mid = s.t === 'coach' ? feetMid(art) : (b.x0 + b.x1 + 1) / 2;   // a coach's clipboard / whistle hangs to one side: centre his feet on the pad
      // round 4 (Charlie, iPhone): one scale per sprite so his head is as wide as the player's head (the chibi heads were
      // ~1.3x); the body comes out a bit smaller than a player. Feet stay on the pad. Positions snap to the device grid.
      // round 5 (Charlie: 'same height as a player, head as wide as a player's'): the body (neck down) at the player's own
      // scale (k = 5) and the head (rows above the neck, hat included) at its head-matching scale, snapped so one art pixel
      // is a whole number of device pixels (crisp). Kill __rl_no650split -> one scale for the whole sprite (round 4).
      const ks = spriteScale(art, k), rr = devRR(), sn = v => Math.round(v * rr) / rr, al = alpha == null ? 1 : alpha;
      const sp = splitOf(art);
      g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = al;
      if (sp && !Wn.__rl_no650split) {
       const MN = s.t === 'mascot' ? masNeck(s.ma, art) : null;   // bug 6: the mascot's real neck row / a neck he lacks
       const kh = Math.max(1, Math.round(ks * rr)) / rr, kb = k, nk = MN ? MN.nk : sp.neck, nh = MN && MN.add ? kb : 0;
       const bodyTop = sn(feetY - (b.y1 + 1 - nk) * kb);
       const xb = sn(fx - mid * kb + (slide || 0)), xh = sn(fx - mid * kh + (slide || 0));
       g.drawImage(art, 0, nk, art.width, art.height - nk, xb, bodyTop, art.width * kb, (art.height - nk) * kb);
       if (nh) { const c0 = MN.c - 3; for (let i = 0; i < 7; i++) { g.fillStyle = i === 0 || i === 6 ? '#0b0b0b' : i === 1 || i === 5 ? MN.dark : MN.col; g.fillRect(xb + (c0 + i) * kb, bodyTop - nh, kb, nh); } }
       g.drawImage(art, 0, 0, art.width, nk, xh, bodyTop - nh - nk * kh, art.width * kh, nk * kh);
       // the mascot in a GOOD STICK kit: the round Good Stick logo on his chest, like the players (v660 gsChest)
       if (s.t === 'mascot') try { const M = MAS(), L = M && M.gsChest && M.gsChest(s.ma.k, s.ma.tid, M.effKit(s.ma.tid), M.animFrame(s.ma.k)); if (L && L.cy >= nk) M.gsLogoDraw(g, L, xb, bodyTop - nk * kb, kb); } catch (e) {}
      } else {
       const x = sn(fx - mid * ks + (slide || 0)), y = sn(feetY - (b.y1 + 1) * ks);
       g.drawImage(art, x, y, art.width * ks, art.height * ks);
      }
      g.restore();
     } catch (e) { fail('hero', e); }
    }));
    const ln0 = Wn.lastName, jn0 = Wn.jerseyNo, tx0 = Wn.text;
    swap(Wn, 'lastName', function (p) { if (p && (p === P0 || p.id === pid)) return name; return ln0.apply(this, arguments); });
    swap(Wn, 'jerseyNo', function (p) { if (p && (p === P0 || p.id === pid)) return null; return jn0.apply(this, arguments); });
    // v660: the mascot stop keeps the rename pencil (Charlie) - it opens the mascot's NAME + TEAM rename (v661); other stops: none
    const PEN0 = Wn.pen32;
    swap(Wn, 'pen32', s.t === 'mascot' && s.ma && s.ma.u && !s.ma.pub && typeof PEN0 === 'function' ? function (x, y, nsc) { return PEN0.call(this, x, y, nsc, 'mas660:' + s.ma.u); } : function () {});
    if (s.t === 'mascot' && s.ma && s.ma.u && !s.ma.pub && Wn.ED31 && typeof ED31.canRename === 'function') swap(ED31, 'canRename', function () { return true; });
    swap(Wn, 'text', function (str, x, y, sc, col) {
     if (str === role && col === '#aab3ba') { const a = [].slice.call(arguments); a[4] = '#8fe3f0'; return tx0.apply(this, a); }
     // a long crew / coach name at 2x would run under AUTO BEST / ALL OFF (x 8..68) or the STATS column: 1x, centred on the same line
     // a long crew / coach name ('PROFESSOR PICK-N-ROLL'): 2x if it fits between AUTO BEST / ALL OFF (x 8..68) and the
     // STATS column, else 1x on the same line, else squeezed (mini font) into that space - never under the buttons
     if (str === name && (sc === 2 || sc === 1) && !NAMEFIT) {
      try {
       const avail = Math.max(20, Math.min(x - 70, (L || W) - 2 - x)), a = [].slice.call(arguments);
       if (sc === 2 && textW(name, 2) / 2 <= avail) return tx0.apply(this, a);
       const yy = sc === 2 ? y + 3 : y;
       if (textW(name, 1) / 2 <= avail) { a[3] = 1; a[2] = yy; return tx0.apply(this, a); }
       const ft = Wn.LOB604 && LOB604.NAV617 && LOB604.NAV617.fitText;
       NAMEFIT = true;
       try { if (ft) { ft(name, x, yy, 2 * avail, col || '#ffffff'); return textW(name, 1); } if (Wn.RK15 && RK15.miniFit) { RK15.miniFit(name, x, yy + .5, 2 * avail, col || '#ffffff', .75); return textW(name, 1); } } finally { NAMEFIT = false; }
       a[3] = 1; a[2] = yy; return tx0.apply(this, a);
      } catch (e) {}
     }
     return tx0.apply(this, arguments);
    });
    if (Wn.UNI21 && typeof UNI21.drawToggle === 'function') swap(UNI21, 'drawToggle', function () { return null; });
    // the tag under the name reads POS_NAMES[pos]; v629bxpos makes those getters (box names), so swap the whole property
    if (pos && typeof POS_NAMES === 'object') { const d0 = Object.getOwnPropertyDescriptor(POS_NAMES, pos); if (!d0 || d0.configurable) { Object.defineProperty(POS_NAMES, pos, { configurable: true, enumerable: true, writable: true, value: role }); sw['POS:' + pos] = [null, d0, 'desc']; } }
   } catch (e) { fail('swap', e); }
   try { return DLI0.apply(this, arguments); }
   catch (e) { fail('draw', e); }
   finally {
    for (const k in sw) { const [o, v, own] = sw[k]; try { if (own === 'desc') { const pk = k.slice(4); if (v) Object.defineProperty(POS_NAMES, pk, v); else delete POS_NAMES[pk]; } else if (own) o[k] = v; else delete o[k]; } catch (e) { fail('restore', e); } }
   }
  };
  for (const q in DLI0) try { dli1[q] = DLI0[q]; } catch (e) {}
  Wn.drawLobbyLeftIn = dli1;
 }
 // FOA lobby: v637fix hides the < > arrows (one player); with a crew member there are 2 stops, so the arrows come back
 for (const fnName of ['lobbyArrow', 'lobbyArrowArt']) {
  const A0 = Wn[fnName]; if (typeof A0 !== 'function') continue;
  Wn[fnName] = function () {
   let lift = false;
   try { if (!off() && fooLobOn() && !Wn.__rl_no637foalob && homeCrew()) lift = true; } catch (e) {}
   if (!lift) return A0.apply(this, arguments);
   Wn.__rl_no637foalob = true;
   try { return A0.apply(this, arguments); } finally { Wn.__rl_no637foalob = false; }
  };
 }

 /* ---------- INERT: no-op taps + dimmed item slots / buttons at the crew stop ---------- */
 // DEC 13 FIX (bug 11): AUTO BEST / ALL OFF are TEAM buttons - they work on a crew / coach / mascot stop too (they fill / empty
 // the players, never the crew). Was: refused with 'MASCOTS CAN'T WEAR ITEMS' and dimmed, so with a coach, crew or mascot
 // on the team the lobby often sat on a stop and AUTO BEST 'did nothing'. Kill: window.__rl_no713ab (= refused again).
 const AB706 = () => !Wn.__rl_no713ab;
 const BLOCK0 = /^(GEAR .+|LOBBY PLAYER|PEN NAME|STATS|UNI L PREV|UNI L NEXT|LOB604 AUTO BEST|LOB604 ALL OFF|LOB604 STATS|LOB604 EDIT NAMES)$/;
 const DIMK0 = /^(GEAR .+|LOB604 AUTO BEST|LOB604 ALL OFF|LOB604 EDIT NAMES)$/;
 const TEAMK = /^LOB604 (AUTO BEST|ALL OFF)$/;
 const BLOCK = { test: k => BLOCK0.test(k) && !(AB706() && TEAMK.test(k)) };
 const DIMK = { test: k => DIMK0.test(k) && !(AB706() && TEAMK.test(k)) };
 const DIM = [];
 const H0 = Wn.hit;
 if (typeof H0 === 'function') {
  const h1 = function (key, x, y, w, h, fn, label) {
   try { if (String(key) === 'CREWSLOT' && uniMoveOn()) UNIW.arm = 1; } catch (e) {}
   try {
    if (!off() && BLOCK.test(String(key))) {
     const c = ctx(), s = stopOf(c);
     if (s && !(s.t === 'mascot' && String(key) === 'PEN NAME' && s.ma && s.ma.u && !s.ma.pub)) {   // v660: the mascot stop's pencil = his rename
      LOG.blocked++;
      // dim what you can see: the game's own STATS only shows on profiles (v590ll moves it there); elsewhere v604's STATS
      // covers it, so dimming it would paint a dark box. Profiles: only the full-size profile (not the versus screen).
      const kk = String(key), LLp = Wn.RK15LL;
      // round 7 (Charlie, coach stop "item slots still glitch"): the item slots are no longer dimmed - the dark overlay
      // over the slot column let the animated bench show through between the tabs (flicker). They now draw exactly as for
      // a player and only the tap is dead (nothing opens, nothing equips). Old dim back: window.__rl_650gdim = true.
      let dim = DIMK.test(kk) && (!/^GEAR /.test(kk) || !!Wn.__rl_650gdim);
      if (dim && LLp && LLp.view && !(LLp.__pv && !LLp.__pv.vs)) dim = false;
      if (kk === 'STATS' || kk === 'LOB604 STATS') { const sx = { t: s.t, id: s.id, co: s.co || null, ma: s.ma || null }; return H0.call(this, key, x, y, w, h, function () { openFx(sx); }, label); }
      if (dim) DIM.push([x, y, w, h, kk]);
      return H0.call(this, key, x, y, w, h, function () {}, label);
     }
    }
   } catch (e) { fail('hit', e); }
   return H0.apply(this, arguments);
  };
  for (const q in H0) try { h1[q] = H0[q]; } catch (e) {}
  Wn.hit = h1;
 }
 // round 4 (Charlie, 1.6.2 box lobby: "the item slots ... bugging out"): one dark rect per slot hit left 1-px gaps (white
 // tab edges showing as stray lines) and did not cover the tab art exactly. Now: ONE even overlay per item-slot column (the
 // union of its slots, 1 px bigger), and one per button. Drawn once per frame, after everything in that panel.
 function paintDim() {
  if (!DIM.length) return;
  try {
   if (!off()) {
    const gear = DIM.filter(r => /^GEAR /.test(r[4])), rest = DIM.filter(r => !/^GEAR /.test(r[4])), cols = [];
    for (const r of gear) { let c = cols.find(q => r[0] < q[2] + 4 && r[0] + r[2] > q[0] - 4); if (!c) cols.push(c = [r[0], r[1], r[0] + r[2], r[1] + r[3]]); else { c[0] = Math.min(c[0], r[0]); c[1] = Math.min(c[1], r[1]); c[2] = Math.max(c[2], r[0] + r[2]); c[3] = Math.max(c[3], r[1] + r[3]); } }
    for (const c of cols) rect(Math.floor(c[0]) - 1, Math.floor(c[1]) - 1, Math.ceil(c[2] - c[0]) + 2, Math.ceil(c[3] - c[1]) + 2, 'rgba(5,10,14,.62)');
    for (const [x, y, w, h] of rest) rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h), 'rgba(5,10,14,.62)');
   }
  } catch (e) { fail('dim', e); }
  DIM.length = 0;
 }
 for (const fnName of ['drawMenu', 'drawGear17']) {
  const F0 = Wn[fnName]; if (typeof F0 !== 'function') continue;
  const f1 = function () {
   DIM.length = 0;
   try { return F0.apply(this, arguments); }
   finally { if (fnName === 'drawGear17') { try { drawUniRow(); } catch (e) { fail('uni', e); } } try { const c = ctx(); if (stopOf(c)) closeItems(); } catch (e) {} try { const sc = scr(); if ((fnName === 'drawMenu' && sc === 'menu') || (fnName === 'drawGear17' && sc === 'gear17')) paintDim(); else DIM.length = 0; } catch (e) {} try { cardTick(); } catch (e) { fail('tick', e); } }
  };
  for (const q in F0) try { f1[q] = F0[q]; } catch (e) {}
  Wn[fnName] = f1;
 }

 /* ---------- CARD: the crew card in the corner, where the player card shows ---------- */
 let cssDone = false, own = null, ownKey = '';
 function css() {
  if (cssDone) return; cssDone = true;
  try {
   const out = [];
   for (const sh of D.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules) if (r.selectorText && r.selectorText.indexOf('#panel') >= 0 && /c17|gfa16|gfl16|v22|car4|cx4/.test(r.selectorText)) out.push(r.cssText.split('#panel').join('#x650card')); }
   const st = D.createElement('style'); st.id = 'x650css';
   st.textContent = out.join('\n') + '\n#x650card{position:fixed;z-index:6;pointer-events:none;font:bold 11px/1.25 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.3px;text-transform:uppercase;color:#e8f4f6}#x650card .c{position:absolute;top:0;left:0;transform-origin:0 0}.x650k{transform-origin:0 0;display:inline-block}';
   try { const pn = D.getElementById('panel'); if (pn) { const pf = getComputedStyle(pn); st.textContent += '\n#x650card{font-family:' + pf.fontFamily + ';letter-spacing:' + pf.letterSpacing + '}'; } } catch (e) {}
   D.head.appendChild(st);
  } catch (e) { fail('css', e); }
 }
 const busy = () => {
  try {
   if (typeof lobby !== 'undefined' && lobby.card) return true;
   if (V17.tray && V17.tray()) return true; if (V17.modal && V17.modal()) return true;
   if (D.querySelector('.x636ov, .x636pop')) return true;
   if (Wn.SLOT637 && SLOT637.isOpen && SLOT637.isOpen()) return true;
   const pn = D.getElementById('panel'); if (pn && pn.offsetParent !== null && getComputedStyle(pn).display !== 'none' && pn.childElementCount) return true;
  } catch (e) {}
  return false;
 };
 const cardHtml = id => { try { return V17.cardHtml(id, {}); } catch (e) { fail('html', e); return ''; } };
 // put the crew card into a card holder (the player card's own box), same height as the card that was there
 function swapIn(holder, ex) {
  const id = ex.id, m = holder.querySelector(':scope > .x650k');
  if (m && holder.__x650id === id) { fitTo(holder); return; }
  if (!m) {
   // round 4 (Charlie, fr01 vs fr02): the target is the player card's own on-screen rect, taken once it is fully drawn
   const c0 = holder.firstElementChild; if (!c0) return;
   if (Wn.K604 && !Wn.__rl_no604card && c0.classList && c0.classList.contains('c17') && !c0.classList.contains('k604v')) return;
   const r0 = c0.getBoundingClientRect(); if (!r0.height || !r0.width) return;
   holder.__x650o = holder.innerHTML; holder.__x650T = [r0.left, r0.top, r0.width, r0.height];
  }
  const h = ex.t === 'coach' ? coachCardHtml(ex.co) : ex.t === 'mascot' ? (MAS() ? MAS().cardHtml(ex.ma.k, ex.ma.tid, { name: ex.ma.n, ty: ex.ma.ty }) : '') : cardHtml(id); if (!h) return;
  holder.innerHTML = '<div class="x650k">' + h + '</div>'; holder.__x650id = id;
  fitTo(holder);
  LOG.swaps++;
 }
 // same on-screen left / top / width / height as the player card it replaces (scale, then move; re-checked every tick
 // because K604 repaints the card face after it is inserted)
 function fitTo(holder) {
  const k = holder.querySelector(':scope > .x650k'), T = holder.__x650T; if (!k || !T) return;
  const card = k.firstElementChild || k; let r = card.getBoundingClientRect();
  if (Math.abs(r.left - T[0]) < .6 && Math.abs(r.top - T[1]) < .6 && Math.abs(r.width - T[2]) < .6 && Math.abs(r.height - T[3]) < .6) return;
  k.style.transformOrigin = '0 0'; k.style.transform = 'none';
  r = card.getBoundingClientRect(); if (!r.width || !r.height) return;
  const sx = T[2] / r.width, sy = T[3] / r.height, sc = Math.abs(sx - sy) < .02 ? (sx + sy) / 2 : null;
  k.style.transform = sc ? 'scale(' + sc.toFixed(5) + ')' : 'scale(' + sx.toFixed(5) + ',' + sy.toFixed(5) + ')';
  const r2 = card.getBoundingClientRect(), sh = k.offsetWidth ? k.getBoundingClientRect().width / k.offsetWidth : 1;   // screen px per local px (incl. our scale)
  const ux = sh / (sc || sx), dx = (T[0] - r2.left) / (sh / (sc || sx)), dy = (T[1] - r2.top) / (sh / (sc || sy));
  if (Math.abs(dx) > .01 || Math.abs(dy) > .01) k.style.transform = 'translate(' + dx.toFixed(3) + 'px,' + dy.toFixed(3) + 'px) ' + k.style.transform;
  LOG.fit = (LOG.fit | 0) + 1;
 }
 function swapOut(holder) {
  if (!holder || !holder.querySelector(':scope > .x650k')) return;
  holder.innerHTML = holder.__x650o || ''; holder.__x650id = null;
 }
 const holders = () => [D.querySelector('#rk15cards > .c1'), D.querySelector('#x637foacard > .c')].filter(Boolean);
 function hideOwn() { if (own && own.style.display !== 'none') { own.style.display = 'none'; ownKey = ''; } }
 function cardTick() {
  const fresh = LAST.at > 0 && performance.now() - LAST.at < 400;
  const want = !off() && fresh && LAST.stop && LAST.ex ? LAST.ex : null;
  const llH = D.querySelector('#rk15cards > .c1'), foH = D.querySelector('#x637foacard > .c');
  // Locker League lobby / profile: the player card box
  if (want && LAST.kind === 'll' && llH) swapIn(llH, want); else swapOut(llH);
  // FOA: the FOGO card box (v637fix)
  if (want && LAST.kind === 'foa' && foH) swapIn(foH, want); else swapOut(foH);
  // field / box lobbies: no player card there, so the crew card gets the same top-right spot as FOA
  // field / box lobbies have no player card, so no crew card there (Charlie: only where the player card shows)
  hideOwn(); return;
  const cv = D.querySelector('canvas'); if (!cv) return;
  css();
  if (!own) { own = D.createElement('div'); own.id = 'x650card'; D.body.appendChild(own); }
  const b = cv.getBoundingClientRect(), s = b.width / W, Gm = Wn.LOB604 && LOB604.geo ? LOB604.geo() : null, LLx = Gm && Gm.LL ? Gm.LL : Math.round(W * .567);
  const hC = 34, pw = Math.round(hC * .68), x = LLx - 31 - pw, y = 26;
  own.style.display = 'block'; own.style.left = Math.round(b.left + x * s) + 'px'; own.style.top = Math.round(b.top + y * s) + 'px';
  const key = want + '|' + Math.round(b.width); if (key === ownKey) return;
  own.innerHTML = '<div class="c">' + cardHtml(want) + '</div>';
  const n = own.querySelector('.c'), c0 = n.firstElementChild; if (!c0) return;
  const r0 = c0.getBoundingClientRect();
  const k630 = Wn.K604 && !Wn.__rl_no604card && c0.matches && c0.matches('.c17'), hh0 = k630 ? 84 * 84 / 60 : (r0.height || 117);
  n.style.transform = 'scale(' + (hC * s / hh0) + ')';
  ownKey = key; LOG.swaps++;
 }
 setInterval(() => { try { cardTick(); } catch (e) { fail('tick', e); } }, 200);
 /* ---------- 5) programmatic equips (V17.equip / unequip, team AUTO BEST / ALL OFF) refused on the crew stop ---------- */
 const stopNow = () => { try { const sc = scr(); if (sc !== 'menu' && sc !== 'gear17') return null; return stopOf(ctx()); } catch (e) { return null; } };
 const onStopNow = () => !!stopNow();
 const refuse = () => { LOG.refused = (LOG.refused | 0) + 1; let t = 'CREW'; try { const s = stopNow(); if (s && s.t === 'coach') t = 'COACHES'; if (s && s.t === 'mascot') t = 'MASCOTS'; } catch (e) {} try { V17.toast(t + ' CAN\'T WEAR ITEMS', '#ff9a8a'); } catch (e) {} };
 let TEAMOP = 0;   // inside a team AUTO BEST / ALL OFF (bug 11): the player equips it makes are allowed on a stop
 function guard(obj, k, ret, team) {
  try {
   const f0 = obj && obj[k]; if (typeof f0 !== 'function' || f0.__x650) return;
   const f1 = function () {
    if (team && AB706()) { TEAMOP++; try { return f0.apply(this, arguments); } finally { TEAMOP--; } }
    if (!off() && !(TEAMOP > 0 && AB706()) && onStopNow()) { refuse(); return ret; } return f0.apply(this, arguments);
   };
   for (const q in f0) try { f1[q] = f0[q]; } catch (e) {} f1.__x650 = 1; obj[k] = f1;
  } catch (e) { fail('guard ' + k, e); }
 }
 guard(V17, 'equip', false); guard(V17, 'unequip', false);
 if (Wn.V581G) { guard(V581G, 'autoBest', 0, true); guard(V581G, 'offTeam', 0, true); }
 // 6) STATS reads EFFECTS on the crew stop (v604 STATS button, the profile's STATS button)
 const TX0 = Wn.text;
 if (typeof TX0 === 'function') {
  const tx1 = function (str) {
   if (str === 'STATS' && !off()) { try { if (onStopNow()) { const a = [].slice.call(arguments); a[0] = 'EFFECTS'; return TX0.apply(this, a); } } catch (e) {} }
   return TX0.apply(this, arguments);
  };
  for (const q in TX0) try { tx1[q] = TX0[q]; } catch (e) {}
  Wn.text = tx1;
 }
 /* ---------- 6) EFFECTS popup: name, rarity, role, stats (numbers + bars), ability - from the crew item's own data ---------- */
 const RAR = [['COMMON', '#c9d6d9'], ['RARE', '#5ab8ff'], ['LEGENDARY', '#ffcc33']];
 const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 function fxData(id) {
  const it = V17.BY[id] || {}, r = Math.max(0, Math.min(2, +it.rar || 0)), d = String(it.d || '');
  let eff = ''; try { eff = String(V17.effectText(it) || ''); } catch (e) {}
  const stats = [];
  if (!/NO STAT BOOSTS/.test(d)) {
   let m = eff.match(/^\+([\d.]+) (.+?) FOR YOUR/);
   if (m) { const n = +m[1], mx = n / (r + 1) * 3; stats.push({ l: m[2], v: '+' + m[1], f: mx ? n / mx : 1 }); }
   else if ((m = eff.match(/OUT (\d+)% FEWER GAMES/))) { const n = +m[1], mx = n / (r + 1) * 3; stats.push({ l: 'GAMES OUT INJURED', v: '-' + n + '%', f: mx ? n / mx : 1 }); }
  }
  // the crew's own special ability: the sentences of its description that are not the pack / role / boost wording
  // (the Yule Snatcher: from his effect text - COPIES YOUR OPPONENT'S CREW ABILITY... - his description is cut to one sentence)
  const slot = String(it.slotName || '').toUpperCase();
  const abil = (it.x662 && eff && !Wn.__rl_no662yule ? eff : d).replace(/\.\s+/g, '.\n').split('\n').map(x => x.trim()).filter(x => x && !/PACKS?\.?$|^ADVENT CALENDAR|^COLLAB CREW|^(RARE|LEGENDARY|COMMON) CREW|^CHRISTMAS\.?$|^NO STAT BOOSTS|BOOSTS?\.?$/.test(x) && !(slot && x.indexOf(slot) === 0) && !/^[A-Z +]+:\s[A-Z ,+]+\.$/.test(x) && x !== slot + '.');
  return { name: String(it.n || 'CREW').toUpperCase(), rar: RAR[r], collab: !!it.collab, role: slot || ROLE[it.crew] || 'CREW', stats, abil };
 }
 // coach: name, rarity, HEAD COACH + style, the style's boost (a head coach boosts your team in a SEASON)
 function fxCoach(co) {
  const stats = [];
  let mx = 0; try { for (const c of V17.coachPool() || []) mx = Math.max(mx, +c.v || 0); } catch (e) {}
  const m = String(co.line || '').match(/^\+(\d+) ([A-Z ]+?)(?: - |$)/);
  if (m && co.style !== 'COACH CARD') { const n = +m[1]; stats.push({ l: m[2] + ' (SEASON)', v: '+' + n, f: mx ? n / mx : 1 }); }
  return { name: co.n, rar: RAR[co.r] || RAR[0], collab: false, role: 'HEAD COACH' + (co.style && co.style !== 'COACH CARD' ? ' - ' + co.style : ''), stats, abil: [], kind: 'COACH' };
 }
 let FXEL = null;
 function openFx(sx) {
  try {
   if (!sx) return;
   if (typeof sx === 'string') sx = { t: 'crew', id: sx };
   if (sx.t === 'crew' && !isCrew(sx.id)) return;
   if (sx.t === 'coach' && !sx.co) return;
   if (sx.t === 'mascot' && !(sx.ma && MAS())) return;
   const f = sx.t === 'coach' ? fxCoach(sx.co) : sx.t === 'mascot' ? MAS().fxData(sx.ma) : fxData(sx.id), id = sx.id;
   if (!FXEL) {
    FXEL = D.createElement('div'); FXEL.id = 'x650fx';
    const st = D.createElement('style'); st.textContent = '#x650fx{position:fixed;inset:0;z-index:45;background:rgba(5,8,11,.82);display:none;align-items:center;justify-content:center;font:bold 11px/1.3 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.4px;text-transform:uppercase;color:#e8f4f6;touch-action:manipulation}' +
     '#x650fx .bx{font-size:clamp(11px,2.9vh,17px);background:#1b2430;border:3px solid #05080b;box-shadow:0 4px 0 #000,inset 0 0 0 2px #2c4452;padding:.9em 1.1em;width:min(88vw,32em);max-height:88vh;overflow:auto;box-sizing:border-box}' +
     '#x650fx .hd{display:flex;gap:10px;align-items:center}#x650fx .hd img{width:4.7em;height:6em;image-rendering:pixelated;flex:none;background:#0b1a20;border:2px solid #05080b}' +
     '#x650fx .nm{font-size:1.45em;color:#fff;line-height:1.1}#x650fx .rr{margin-top:3px}#x650fx .ro{color:#8fe3f0;margin-top:2px}' +
     '#x650fx .sec{margin-top:.8em;color:#ffe14d;font-size:.9em;border-top:2px solid #2c4452;padding-top:6px}' +
     '#x650fx .row{display:flex;align-items:center;gap:6px;margin-top:4px}#x650fx .row .l{flex:1;min-width:0}#x650fx .row .v{color:#7dff7a;width:4em;text-align:right}' +
     '#x650fx .bar{width:8em;height:.75em;background:#0b1a20;border:2px solid #05080b;flex:none}#x650fx .bar i{display:block;height:100%;background:#7dff7a}' +
     '#x650fx .ab{margin-top:4px;color:#fff}#x650fx .none{margin-top:4px;color:#9fb8c4}' +
     '#x650fx button{margin-top:.9em;width:100%;font:inherit;font-size:1.05em;color:#0b1a20;background:#ffd23a;border:2px solid #05080b;box-shadow:0 2px 0 #000;padding:6px;cursor:pointer}';
    try { const pn = D.getElementById('panel'); if (pn) { const pf = getComputedStyle(pn); st.textContent += '#x650fx,#x650fx button{font-family:' + pf.fontFamily + ';letter-spacing:' + pf.letterSpacing + '}'; } } catch (e) {}   // the game's pixel font
    (D.head || D.documentElement).appendChild(st);
    D.body.appendChild(FXEL);
    FXEL.addEventListener('click', e => { if (e.target === FXEL || (e.target.closest && e.target.closest('[data-x650]'))) { e.stopPropagation(); closeFx(); } });
    ['pointerdown', 'touchstart', 'mousedown'].forEach(t => FXEL.addEventListener(t, e => e.stopPropagation(), { passive: true }));
   }
   let src = ''; try { const a = sx.t === 'coach' ? coachArt(sx.co) : sx.t === 'mascot' ? MAS().lobbyArt(sx.ma) : crewSprite(id); const f7 = Wn.CREW751 && Wn.MAS752 && sx.t === 'mascot' && MAS752.fig(sx.ma.k, sx.ma.tid, sx.ma.tid ? MAS().effKit(sx.ma.tid) : null, null), hi7 = f7 ? CREW751.hiOf(f7) : Wn.CREW751 && sx.t !== 'mascot' ? sx.t === 'coach' ? a : CREW751.crew(id) : null; if (hi7 || a && a.toDataURL) src = (hi7 || a).toDataURL(); } catch (e) {}
   FXEL.innerHTML = '<div class="bx" role="dialog" aria-label="' + escH(f.name) + ' EFFECTS"><div class="hd">' + (src ? '<img alt="" src="' + src + '">' : '') +
    '<div><div class="nm">' + escH(f.name) + '</div><div class="rr" style="color:' + f.rar[1] + '">' + f.rar[0] + ' ' + (f.kind || 'CREW') + (f.collab ? ' - COLLAB' : '') + '</div><div class="ro">' + escH(f.role) + '</div></div></div>' +
    '<div class="sec">STATS</div>' + (f.stats.length ? f.stats.map(q => '<div class="row"><span class="l">' + escH(q.l) + '</span><span class="v">' + escH(q.v) + '</span><span class="bar"><i style="width:' + Math.round(Math.max(.04, Math.min(1, q.f)) * 100) + '%"></i></span></div>').join('') : '<div class="none">NO STAT BOOSTS</div>') +
    (f.abil.length ? '<div class="sec">ABILITY</div>' + f.abil.map(a => '<div class="ab">' + escH(a) + '</div>').join('') : '') +
    '<button type="button" data-x650="x">CLOSE</button></div>';
   FXEL.style.display = 'flex'; LOG.fx = (LOG.fx | 0) + 1;
  } catch (e) { fail('fx', e); }
 }
 function closeFx() { if (FXEL) FXEL.style.display = 'none'; }
 setInterval(() => { try { if (FXEL && FXEL.style.display !== 'none') { const sc = scr(); if ((sc !== 'menu' && sc !== 'gear17') || off()) closeFx(); } } catch (e) {} }, 300);
 /* ---------- HEADS + STICK HEADS OVER THE LOBBY NAME / UNIFORM CHIP (round 4, redone in round 5) ----------
  * Bug: the team name / uniform chip ('TEST v' / '< BASIC >', the field 'BASIC' plate) is drawn AFTER the big player, so it
  *   cut the top of heads, helmets, hats and D-pole / goalie stick heads; in the Locker League lobby v617ll also copies the
  *   team plate rows 16 px lower out of its pass canvas, stick head included (= a second, broken stick head).
  * Why v646pole (POLE646) did not fix it: it redrew a rebuilt copy of the stick rows (base bake + a guessed bob), clipped to
  *   V40H.rects() (the old home hub tiles, y 17-47 - right where the chip is) and skipped the slide.
  * Round 4 drew the player into a separate layer (g redirected). Round 5 (Charlie): that lost the items some add-ons paint
  *   in their own coordinates (box players showed no items) and the redraw also went over the item tabs / crew card.
  * Now: nothing about how the player is drawn changes. The picture under him is copied just before (A) and just after (B)
  *   he is drawn; his pixels = where A and B differ. After the whole screen is drawn, ONLY inside the chip rectangles (things
  *   drawn after him at the top that are NOT item tabs, cards, arrows or buttons - checked against their hit boxes) his
  *   pixels are put back on top. Locker League: the team plate copy is rebuilt without his pixels (no second head).
  *   Kill switch: window.__rl_no650chip (POLE646 comes back). */
 const offChip = () => !!(Wn.__rl_no650chip || Wn.__rl_v124gb);
 let OCX = null;
 const offCtx = () => { if (OCX) return OCX; try { const c = (0, eval)('off'); if (c && c.getContext) OCX = c.getContext('2d'); } catch (e) {} return OCX; };
 const CAPS = [], POOL = [];
 const REC = { on: false, me: 0, rects: [] };
 const poolCanvas = (w, h) => { const used = new Set(); for (const c of CAPS) { used.add(c.A); used.add(c.B); } let c = POOL.find(q => !used.has(q)); if (!c) { c = D.createElement('canvas'); POOL.push(c); } if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } return c; };
 function snap(src, x0, y0, w, h) { const c = poolCanvas(w, h), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.imageSmoothingEnabled = false; x.drawImage(src, x0, y0, w, h, 0, 0, w, h); x.globalCompositeOperation = 'source-over'; return c; }
 function capWrap(fn) {
  const f1 = function (cx, feetY, pos, kit, skin, gray, k) {
   if (offChip()) return fn.apply(this, arguments);
   let G0 = null; try { G0 = (0, eval)('g'); } catch (e) {}
   const OC = offCtx(); if (!OC || !G0 || !G0.canvas || typeof cx !== 'number' || typeof feetY !== 'number') return fn.apply(this, arguments);
   // the screen, or a full-size pass canvas (v617ll) that is copied onto it
   if (G0 !== OC && !(G0.canvas.width === OC.canvas.width && G0.canvas.height === OC.canvas.height)) return fn.apply(this, arguments);
   let T = null; try { T = G0.getTransform(); } catch (e) {}
   if (!T || T.b || T.c) return fn.apply(this, arguments);
   const kk = typeof k === 'number' ? k : 5, cw = G0.canvas.width, ch = G0.canvas.height;
   let x0 = Math.floor(T.a * (cx - 90) + T.e), x1 = Math.ceil(T.a * (cx + 90) + T.e), y0 = Math.floor(T.d * (feetY - 36 * kk) + T.f), y1 = Math.ceil(T.d * (feetY + 8) + T.f);
   x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(cw, x1); y1 = Math.min(ch, y1);
   const w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return fn.apply(this, arguments);
   let A = null; try { A = snap(G0.canvas, x0, y0, w, h); } catch (e) { return fn.apply(this, arguments); }
   const cap = { ctx: G0, A: A, B: null, x0: x0, y0: y0, w: w, h: h, onO: G0 === OC };
   CAPS.push(cap);
   const r = fn.apply(this, arguments);
   try {
    cap.B = snap(G0.canvas, x0, y0, w, h);
    let cl = [0, 0, cw, ch]; try { if (typeof lobbyBounds === 'function') { const LB = lobbyBounds().L; cl = [T.e, T.f, T.a * LB + T.e, T.d * H + T.f]; } } catch (e) {}
    cap.band = Math.min(y1, Math.ceil(T.d * (feetY - 13 * kk) + T.f)); cap.cl = cl; cap.T = T;
    // the same pass canvas twice (v617ll pass A then B): keep the newest
    for (let i = CAPS.length - 2; i >= 0; i--) if (CAPS[i].ctx === G0) CAPS.splice(i, 1);
    REC.on = true; LOG.caps = (LOG.caps | 0) + 1;
   } catch (e) { fail('cap', e); }
   return r;
  };
  for (const q in fn) try { f1[q] = fn[q]; } catch (e) {}
  f1.__x650cap = 1; return f1;
 }
 if (typeof Wn.lobbyHero === 'function' && !Wn.lobbyHero.__x650cap) Wn.lobbyHero = capWrap(Wn.lobbyHero);
 function recRect(ctx, x, y, w, h) {
  try {
   const m = ctx.getTransform(); let ax = m.a * x + m.e, ay = m.d * y + m.f, bx = ax + m.a * w, by = ay + m.d * h;
   if (bx < ax) [ax, bx] = [bx, ax]; if (by < ay) [ay, by] = [by, ay];
   for (const c of CAPS) if (c.B && bx > c.x0 && ax < c.x0 + c.w && by > c.y0 && ay < c.band) { REC.rects.push([ax, ay, bx, by]); return; }
  } catch (e) {}
 }
 // v617ll's team plate copy (its pass canvas -> the screen, 16 px lower): rebuilt without the player's pixels
 function cleanCopy(ctx, img, sx, sy, sw, sh) {
  const c = CAPS.find(q => q.ctx && q.ctx.canvas === img && q.B); if (!c) return null;
  const ix0 = Math.max(sx, c.x0), iy0 = Math.max(sy, c.y0), ix1 = Math.min(sx + sw, c.x0 + c.w), iy1 = Math.min(sy + sh, c.y0 + c.h);
  if (ix1 <= ix0 || iy1 <= iy0) return null;
  const F = c.ctx.getImageData(sx, sy, sw, sh), w = ix1 - ix0, h = iy1 - iy0;
  const Ad = c.A.getContext('2d').getImageData(ix0 - c.x0, iy0 - c.y0, w, h).data, Bd = c.B.getContext('2d').getImageData(ix0 - c.x0, iy0 - c.y0, w, h).data, Fd = F.data;
  let n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   const i = (y * w + x) * 4, j = ((iy0 - sy + y) * sw + (ix0 - sx + x)) * 4;
   if (Bd[i] === Ad[i] && Bd[i + 1] === Ad[i + 1] && Bd[i + 2] === Ad[i + 2] && Bd[i + 3] === Ad[i + 3]) continue;   // not the player
   if (Fd[j] !== Bd[i] || Fd[j + 1] !== Bd[i + 1] || Fd[j + 2] !== Bd[i + 2] || Fd[j + 3] !== Bd[i + 3]) continue;   // covered by the plate
   Fd[j] = Ad[i]; Fd[j + 1] = Ad[i + 1]; Fd[j + 2] = Ad[i + 2]; Fd[j + 3] = Ad[i + 3]; n++;
  }
  const t = poolCanvas(sw, sh); t.getContext('2d').putImageData(F, 0, 0); LOG.clean = (LOG.clean | 0) + (n ? 1 : 0);
  return t;
 }
 function patchRec() {
  const O = offCtx(); if (!O || O.__x650rec) return; O.__x650rec = 1;
  const fr = O.fillRect, di = O.drawImage, sr = O.strokeRect;
  O.fillRect = function (x, y, w, h) { if (REC.on && !REC.me) recRect(this, x, y, w, h); return fr.apply(this, arguments); };
  O.strokeRect = function (x, y, w, h) { if (REC.on && !REC.me) recRect(this, x - 1, y - 1, w + 2, h + 2); return sr.apply(this, arguments); };
  O.drawImage = function (img, a, b, c, d, e, f, g2, h2) {
   if (REC.on && !REC.me && img && arguments.length >= 9) {
    const full = this.canvas && img.width === this.canvas.width && img.height === this.canvas.height;
    if (full) {
     const cp = CAPS.find(q => q.ctx && q.ctx.canvas === img);
     if (cp) {
      if (a === e && b === f && c === g2 && d === h2) { if (a <= cp.x0 && a + c >= cp.x0 + cp.w * .5) cp.onO = true; }   // the pass blitted 1:1: the player is on the screen now
      else if (c === g2 && d === h2 && !Wn.__rl_no650llcopy) {   // the plate copy (shifted)
       let t = null; try { t = cleanCopy(this, img, a, b, c, d); } catch (x) { fail('clean', x); }
       try { recRect(this, e, f, g2, h2); } catch (x) {}
       if (t) return di.call(this, t, 0, 0, c, d, e, f, g2, h2);
      }
     }
     if (c >= img.width * .3 || d >= img.height * .5) return di.apply(this, arguments);
    }
    try { recRect(this, e, f, g2, h2); } catch (x) {}
   } else if (REC.on && !REC.me && img) { try { if (arguments.length >= 5) recRect(this, a, b, c, d); else recRect(this, a, b, img.width, img.height); } catch (x) {} }
   return di.apply(this, arguments);
  };
 }
 // game px -> device px through the lobby's own transform (the iPad bands shift everything down: v634ipad)
 const MT = () => { try { const O = offCtx(); return O ? O.getTransform() : null; } catch (e) { return null; } };
 function topBar(T) {   // device y below the lobby's top bar (tabs / dimes) - not V40H.rects() (old home hub tiles)
  let tb = 0;
  try { for (const q of uiSpecs) if (/LOB604 (TAB|DIMES)/.test(q.key) && q.y < H * .25) tb = Math.max(tb, q.y + q.h); } catch (e) {}
  return T ? Math.ceil(T.d * tb + T.f) : Math.ceil(tb * devRR());
 }
 // everything with a hit box that is drawn after the player stays on top of him: item tabs, crew / corner cards, arrows,
 // buttons. Only the chip (team plate, its arrows, the uniform plate / sign) lets him through.
 const CHIP_OK = /\|(TEAM PLATE|CT-?1|UNI-?1|LOBBY PLAYER|LOB604 TAB .*|LOB604 DIMES|PEN NAME)$/;
 function keepOut(T) {
  const out = [], a = T ? T.a : devRR(), d = T ? T.d : devRR(), e0 = T ? T.e : 0, f0 = T ? T.f : 0;
  try { for (const q of uiSpecs) { if (CHIP_OK.test(q.key) || !q.w || !q.h) continue; out.push([(q.x - 3) * a + e0, (q.y - 3) * d + f0, (q.x + q.w + 3) * a + e0, (q.y + q.h + 3) * d + f0]); } } catch (e) {}
  return out;
 }
 function covered() {
  try { if (typeof lobby !== 'undefined' && lobby.card) return true; } catch (e) {}
  try { if (V17.tray && V17.tray()) return true; if (V17.modal && V17.modal()) return true; } catch (e) {}
  try { const LL = Wn.RK15LL; if (LL && (LL.anim || LL.reveal || (LL.mode && LL.mode !== 'lobby' && scr() === 'gear17' && !LL.view))) return true; } catch (e) {}
  return false;
 }
 function redrawOver() {
  const O = offCtx(); if (!O || !CAPS.length || !REC.rects.length) return;
  const T0 = RT0 || MT(), tb = topBar(T0), ko = keepOut(T0), hit = (r, k) => r[0] < k[2] && r[2] > k[0] && r[1] < k[3] && r[3] > k[1];
  for (const c of CAPS) {
   if (!c.B || !c.onO) continue;
   const bx0 = Math.max(c.x0, c.cl[0]), bx1 = Math.min(c.x0 + c.w, c.cl[2]), by0 = Math.max(c.y0, c.cl[1], tb), by1 = Math.min(c.band, c.cl[3]);
   if (bx1 <= bx0 || by1 <= by0) continue;
   const rs = [];
   for (const r of REC.rects) {
    if (ko.some(k => hit(r, k))) continue;
    if (r[0] <= bx0 && r[2] >= bx1 && r[1] <= by0 && r[3] >= by1) continue;   // an overlay over his whole head box: leave it
    const ax = Math.max(r[0], bx0), ay = Math.max(r[1], by0), zx = Math.min(r[2], bx1), zy = Math.min(r[3], by1);
    if (zx > ax && zy > ay) rs.push([Math.floor(ax), Math.floor(ay), Math.ceil(zx), Math.ceil(zy)]);
   }
   if (!rs.length) continue;
   // his pixels inside the union of those rectangles (B where B differs from A)
   let ux0 = 1e9, uy0 = 1e9, ux1 = -1, uy1 = -1; for (const r of rs) { ux0 = Math.min(ux0, r[0]); uy0 = Math.min(uy0, r[1]); ux1 = Math.max(ux1, r[2]); uy1 = Math.max(uy1, r[3]); }
   const w = ux1 - ux0, h = uy1 - uy0; if (w <= 0 || h <= 0) continue;
   const Ad = c.A.getContext('2d').getImageData(ux0 - c.x0, uy0 - c.y0, w, h).data, BI = c.B.getContext('2d').getImageData(ux0 - c.x0, uy0 - c.y0, w, h), Bd = BI.data;
   let n = 0;
   for (let i = 0; i < Bd.length; i += 4) { if (Bd[i] === Ad[i] && Bd[i + 1] === Ad[i + 1] && Bd[i + 2] === Ad[i + 2] && Bd[i + 3] === Ad[i + 3]) Bd[i + 3] = 0; else n++; }
   if (!n) continue;
   const t = poolCanvas(w, h), tx = t.getContext('2d'); tx.clearRect(0, 0, t.width, t.height); tx.putImageData(BI, 0, 0);
   O.save();
   try {
    O.setTransform(1, 0, 0, 1, 0, 0); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over'; O.imageSmoothingEnabled = false;
    O.beginPath(); for (const r of rs) O.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]); O.clip();
    REC.me++; try { O.drawImage(t, 0, 0, w, h, ux0, uy0, w, h); } finally { REC.me--; }
    LOG.over = (LOG.over | 0) + 1;
   } finally { O.restore(); }
  }
 }
 let RT0 = null;
 const RD0 = Wn.render;
 if (typeof RD0 === 'function') {
  const rd1 = function () {
   const on = !offChip(); let p0 = Wn.__rl_no646pole;
   CAPS.length = 0; REC.rects.length = 0; REC.on = false; REC.me = 0; RT0 = MT();   // the frame's base transform (frame() sets it before render)
   if (on) { patchRec(); Wn.__rl_no646pole = true; }
   try { return RD0.apply(this, arguments); }
   finally {
    if (on) Wn.__rl_no646pole = p0;
    try { if (on && CAPS.length && (scr() === 'menu' || scr() === 'gear17') && !covered()) redrawOver(); } catch (e) { fail('over', e); }
    REC.on = false; CAPS.length = 0; REC.rects.length = 0;
   }
  };
  for (const q in RD0) try { rd1[q] = RD0[q]; } catch (e) {}
  Wn.render = rd1;
 }
 /* ---------- coach in the published Locker League team (their profile shows THEIR coach) ---------- */
 // v590ll pushTeam sends RK15.call('team', { team: myPublic(), ... }); an extra 'coach' field on that team object (additive:
 // older apps ignore it). LL.myPublic gets the same field.
 const llTid = () => { try { return (Wn.RK15LL && RK15LL.store && RK15LL.store.tid) || (gear17() && gear17().tid) || null; } catch (e) { return null; } };
 try {
  if (Wn.RK15 && typeof RK15.call === 'function' && !RK15.call.__x650) {
   const C0 = RK15.call;
   const C1 = function (k, a) { try { if (k === 'team' && a && a.team && typeof a.team === 'object' && !a.team.coach && !offCoach()) { const co = pubOf(coachFor(llTid())); if (co) a.team.coach = co; } } catch (e) { fail('pubcall', e); } return C0.apply(this, arguments); };
   for (const q in C0) try { C1[q] = C0[q]; } catch (e) {} C1.__x650 = 1; RK15.call = C1;
  }
  if (Wn.RK15LL && typeof RK15LL.myPublic === 'function' && !RK15LL.myPublic.__x650) {
   const M0 = RK15LL.myPublic;
   const M1 = function (tid) { const r = M0.apply(this, arguments); try { if (r && !r.coach && !offCoach()) { const co = pubOf(coachFor(tid || llTid())); if (co) r.coach = co; } } catch (e) { fail('pub', e); } return r; };
   M1.__x650 = 1; RK15LL.myPublic = M1;
  }
 } catch (e) { fail('pubwrap', e); }
 LOG.coachFor = coachFor; LOG.coachArt = coachArt; LOG.coachCardHtml = coachCardHtml; LOG.fxCoach = fxCoach;
 LOG.fxData = fxData; LOG.openFx = openFx; LOG.map = () => JSON.stringify([...MAP].concat([...PREV]));
 (function hookToast() {
  try {
   const T0 = Wn.TOAST598; if (typeof T0 !== 'function' || T0.__x650) { if (!T0) setTimeout(hookToast, 1000); return; }
   const f = function (list) {
    try { if (!off() && Array.isArray(list) && stopNow()) { const t = nowT(); for (let i = list.length - 1; i >= 0; i--) { const q = list[i], s0 = String(q && q.s || ''); if (/^ONE CREW AT A TIME/.test(s0) || (/ HIRED$/.test(s0) && t - (q.t0 || 0) > 1.2)) list.splice(i, 1); } } } catch (e) {}
    return T0.apply(this, arguments);
   };
   for (const q in T0) try { f[q] = T0[q]; } catch (e) {} f.__x650 = 1; Wn.TOAST598 = f;
  } catch (e) { fail('toast', e); }
 })();
 LOG.last = () => ({ stop: LAST.stop, t: LAST.ex && LAST.ex.t, id: LAST.ex && LAST.ex.id, kind: LAST.kind, k: LAST.k });
 /* ---------- round 5 (Charlie picked option 1): LOCKER LEAGUE UNIFORM ROW OFF THE PLAYER'S HEAD ----------
  * The '< BASIC >' uniform row (v590b) sat under the 'TEAM v' plate, right over every head / helmet / hat / stick head.
  * In the Locker League lobby (v617ll layout) it is drawn instead just above STATS, right of the player, on the floor:
  * same plate, same arrows, same name rules, same stepping (v590b stepUni / unisFor, copied here). The team plate stays.
  * How: v590b draws its row right after v590ll's lobby draw (whose last hit is CREWSLOT); for that one call its uniform
  * list (RK15U.allowed(tid, true)) comes back empty, so it draws nothing; the row is drawn here after the lobby.
  * Kill: window.__rl_no650uni (read live: the row goes back to the top). Field / box / FOA / profiles: unchanged. */
 const UNIW = { arm: 0, drawn: 0 };
 const uniMoveOn = () => { try { return !off() && !Wn.__rl_no650uni && !Wn.__rl_no598lob && !Wn.__rl_no617ll && scr() === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && Wn.RK15LL && !RK15LL.view && RK15LL.mode === 'lobby' && !lobby.card && !Wn.__rl_no590b; } catch (e) { return false; } };
 (function hookAllowed() {
  try {
   const U = Wn.RK15U; if (!U || typeof U.allowed !== 'function') { setTimeout(hookAllowed, 1000); return; }
   if (U.allowed.__x650) return;
   const A0 = U.allowed;
   const A1 = function (tid, online) { if (UNIW.arm && online === true) { UNIW.arm = 0; UNIW.skip = (UNIW.skip | 0) + 1; return []; } return A0.apply(this, arguments); };
   for (const q in A0) try { A1[q] = A0[q]; } catch (e) {} A1.__x650 = 1; U.allowed = A1;
  } catch (e) { fail('allowed', e); }
 })();
 function unisFor(tid) {
  try { if (!Wn.__rl_no591uni && Wn.RK15U && RK15U.allowed) return RK15U.allowed(tid, true).filter(e => e.key !== 'fit').map(e => e.key[0] === 'r' ? { r: e.key.slice(2), nm: e.nm } : { k: +e.key.slice(2), nm: e.nm }); } catch (e) {}
  const U = Wn.UNI21, out = [];
  try { for (let k = 0; k < U.nK(tid); k++) if (U.okK(tid, k) && U.has(tid, k)) out.push({ k: k, nm: U.styN ? U.styN(tid, k) : 'UNIFORM ' + (k + 1) }); } catch (e) {}
  try { if (Wn.RK15U && RK15U.mayWear(tid)) RK15U.ORDER.filter(RK15U.owned).forEach(r => out.push({ r: r, nm: RK15U.K[r].nm })); } catch (e) {}
  return out;
 }
 function stepUni(tid, d) {
  const L = unisFor(tid); if (!L.length) return;
  const w = Wn.RK15U ? RK15U.wornKey(tid) : null; let i = w ? L.findIndex(x => x.r === w) : L.findIndex(x => x.k === UNI21.savedK(tid)); if (i < 0) i = 0;
  const n = L[(i + d + L.length) % L.length];
  if (n.r) RK15U.wear(tid, n.r); else { RK15U.wear(tid, null); UNI21.save(tid, n.k); }
 }
 function drawUniRow() {
  UNIW.arm = 0;
  if (!uniMoveOn() || !UNIW.skip) return;
  UNIW.skip = 0;
  const R = Wn.RK15, tid = GEAR17.tid, list = unisFor(tid); if (!R || list.length < 2) return;
  const w = Wn.RK15U ? RK15U.wornKey(tid) : null, fw = !w && !Wn.__rl_no600fitlabel && Wn.V446 && V446.wears(tid) && Wn.V445 && V445.pick ? V445.pick() : null;
  const cur = w ? RK15U.K[w].nm : (Wn.SWON622 && SWON622.on()) ? 'UGLY SWEATER' : fw ? (fw === 'crown' ? 'THE CROWN' : 'THE WHALE') : (list.find(x => x.k === UNI21.savedK(tid)) || list[0]).nm;
  // above STATS (v617ll's STATS button), between the player's floor and the right panel
  const st = uiSpecs.find(q => /\|LOB604 STATS$/.test(q.key)); if (!st) return;
  let LX = W; try { const fa = uiSpecs.find(q => /rk15FIND MATCH$|rk15BACK$/.test(q.key || '')); if (fa) LX = Math.round(fa.x - 5); } catch (e) {}
  const lo = st.x - 6, hi = Math.min(LX - 2, st.x + st.w + 12), cx = Math.round((lo + hi) / 2), y = st.y - 15;
  const tw = Math.max(18, Math.min(hi - lo - 30, textW(cur) + 8)), x0 = Math.round(cx - tw / 2);
  rect(x0 - 3, y - 1, tw + 6, 11, '#05080b'); rect(x0, y, tw, 9, '#0b1a20');
  if (textW(cur) + 8 <= tw) text(cur, cx, y + 2, 1, '#ffd23a', 'center'); else R.miniFit(cur, cx, y + 2.5, tw - 5, '#ffd23a', .9);
  [[-1, x0 - 13], [1, x0 + tw + 2]].forEach(([d, x]) => { hit('UNI' + d, x - 2, y - 3, 15, 15, () => stepUni(tid, d), 'rk15ua' + d); R.btn(x, y - 1, 11, 11, '#ffe14d', null, { noLabel: 1 }); for (let k = 0; k < 3; k++) rect(d < 0 ? x + 6 - k : x + 4 + k, y + 2 + k, 1, 5 - 2 * k, '#0b1a20'); });
  UNIW.drawn++; LOG.uni = { x: x0 - 13, y: y - 1, w: tw + 26, h: 12, cur: cur };
 }
 LOG.drawUniRow = drawUniRow; LOG.UNIW = UNIW;
 /* ---------- round 5 (Charlie): BOX GOALIE CAGE BAR - one helmet-colour pixel on the bar ----------
  * The box goalie's front frames (bxgoalie_stand_front / kneel_front / kd1-3, and their ~variants) have the helmet shade
  * 'h' as the first cell of the black cage bar ('Johooooooooo', the right end is outline): a dark-red helmet pixel on the
  * bar. Those cells become outline 'o' (the bar is always on top of the helmet). No other helmet / frame changes.
  * Kill (before load): window.__rl_no650gkbar */
 const GKB = { n: 0 };
 function gkBar() {
  if (Wn.__rl_no650gkbar || typeof RL12 === 'undefined' || !RL12.FR) return;
  for (const k in RL12.FR) {
   if (!/^bxgoalie_(stand_front|kneel_front|kd\d)/.test(k)) continue;
   const f = RL12.FR[k]; if (!f || !Array.isArray(f[3]) || f.x650gk) continue;
   const rows = f[3];
   for (let i = 0; i < rows.length && i < 12; i++) {
    const arr = Array.isArray(rows[i]), r = arr ? rows[i].join('') : String(rows[i]), nx = rows[i + 1] ? (Array.isArray(rows[i + 1]) ? rows[i + 1].join('') : String(rows[i + 1])) : '';
    if (!/[cS]/.test(nx)) continue;
    const r2 = r.replace(/oh(o{6,})(?![Hh])/, 'oo$1').replace(/(?<![Hh])(o{6,})ho/, '$1oo');
    if (r2 !== r) { rows[i] = arr ? r2.split('') : r2; GKB.n++; }
   }
   f.x650gk = 1;
  }
 }
 try { gkBar(); } catch (e) { fail('gkbar', e); }
 setInterval(() => { try { gkBar(); } catch (e) {} }, 2000);   // variants (~s605 skins etc.) made later
 LOG.GKB = GKB;
 LOG.state = () => { const c = ctx(), s = stopOf(c); return { ctx: c ? { k: c.k, crew: c.crew, coach: c.coach ? c.coach.n : null, kind: c.kind } : null, stop: s ? s.t : false, id: s ? s.id : null }; };
})();
