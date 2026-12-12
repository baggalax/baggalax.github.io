/* v631gfix4.js - BAGGA LAX 1.6 B30 (Friday): DEAD / BLANK LOBBY GUARD, DEBUG OVERLAYS OFF FOR PLAYERS, N/A BOX TEAM LOBBY.
 * Load after v631gfix3.js (late loader list in v361p.js).
 * 1) DEAD LOBBY (kill __rl_no631mg)
 *    Bug (Charlie, iPhone, twice): back on the lobby (screen 'menu') after TEAMS + ROSTERS / WINTER PASS, either the old
 *    picture stayed up with the old screen's invisible buttons (taps did nothing / went to the canvas), or only the green
 *    stripes showed. The tap log: screen 'menu', taps on canvas#game or on buttons of the screen before, ERR none.
 *    Cause: the lobby drawing (drawMenu: lobbyBounds / drawLobbyLeft, the hero + gear + add-on layers) threw on every frame.
 *    v630safe catches render() errors silently (that is why ERR none) and its only cure is "go to the lobby" - but the
 *    lobby IS the screen that fails, so it never recovered; syncUI never ran after the throw, so the previous screen's
 *    invisible buttons stayed (they check the screen and do nothing).
 *    Fix: drawMenu runs inside a guard. A throw is kept (rlx_menuerr631, last 8, with the file + line) and the lobby is
 *    repaired step by step: (1) its passing state is reset (hero pick, open card, swipe, team registries, box teams
 *    re-registered); (2) the lobby hero is skipped (the add-on layers that draw on him are the usual thrower); (3) the lobby
 *    goes to the QUICK (field) page. While it throws, a plain fallback lobby is drawn with a BACK TO LOBBY button, so there
 *    is always a picture and a button that works. Watchdog (2x a second, off the field): screen 'menu' with no buttons of
 *    its own for 1.5 s (none, or only the last screen's) = dead lobby -> the same repair.
 * 2) DEBUG OVERLAYS (kill __rl_no631dbg): the 3-finger RESCUE no longer turns TAP DEBUG on (it still resets the taps and
 *    clears stuck layers), and its yellow RESCUE line only shows while TAP DEBUG is on. TAP DEBUG / DIAG623 stay behind the
 *    hidden SETTINGS > CONTROLS title hold (rl_tapdbg619 on that phone) - never on for players.
 * 3) N/A BOX TEAM IN THE BOX LOBBY (kill __rl_no631nal): picking the GINGERBREADS / ELVES (owned) in box quick play makes
 *    them your box lobby team (rl_box601 team), like any box team (v622boxret only knew the 14 league teams), and the box
 *    lobby / BOX601.myTeam accept them (registered while the lobby is up). Not added to box season / franchise lists.
 * 4) SEE INSIDE popups (kill __rl_no631pop): the card tiles in the Clause / Gingerbread / Elves pack popups show the real
 *    card (Clause candy card, the team cards) instead of the generic player icon.
 * 5) LEAGUE SPRITE in the lobby hero / player card equip view (kill __rl_no631lg): a box card shows as a BOX player (box
 *    goalie for Nicholas Clause) unless it went to field with the transfer portal; a field card portaled to box shows as a
 *    box player. Box context (box lobby, box game, box career) is unchanged.
 * 6) GEAR PICKERS (HELMET / COLLAR / BADGE-PADS trays, kill __rl_no631tray): every owned item of the row is listed - one
 *    that is in use on another player stays in the list (x0, a tap says NONE LEFT) instead of vanishing (that is why the
 *    Christmas collars and the Beard Guard were missing) - and each row lists rarest / newest first, so legendary + new
 *    winter items are on page 1 instead of after every basic colour. Items a player may not wear stay out (same rules).
 * No ids, existing storage keys or net messages change. New local key: rlx_menuerr631.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.X631G4 || Wn.__rl_no631 || Wn.__rl_v124gb) return;
 const LOG = { err: 0, errs: [], menuThrow: 0, repairs: [], dead: 0, fallback: 0, nal: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const GAME = () => { try { return game; } catch (e) { return null; } };

 /* ================= 1) dead lobby guard ================= */
 const offMG = () => !!(Wn.__rl_no631mg || Wn.__rl_no631);
 const MG = { bad: 0, lvl: 0, t0: 0, noHero: false, lastOk: 0 };
 function keepErr(e) {
  try {
   const st = String(e && e.stack || '').split('\n').slice(0, 4).map(s => s.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').slice(0, 90)).join(' < ');
   const s = String(e && e.message || e).slice(0, 120) + ' @ ' + st;
   const k = 'rlx_menuerr631', a = JSON.parse(localStorage.getItem(k) || '[]');
   if (!a.length || a[a.length - 1].s !== s) { a.push({ t: Date.now(), s, m: Wn.M37 && M37.page }); while (a.length > 8) a.shift(); localStorage.setItem(k, JSON.stringify(a)); }
   LOG.last = s;
  } catch (x) {}
 }
 function repair(lvl) {
  LOG.repairs.push(lvl + '@' + (Wn.M37 && M37.page)); if (LOG.repairs.length > 20) LOG.repairs.shift();
  try { if (typeof lobby !== 'undefined' && lobby) { lobby.card = null; lobby.swipe = null; lobby.key = ''; if (lvl >= 1) lobby.pid = null; } } catch (e) {}
  try { if (Wn.X631 && X631.sync) X631.sync(); } catch (e) {}
  try { if (Wn.M37 && M37.page === 'box601' && Wn.BOX601 && BOX601.build) { BOX601.build(); for (const t of BOX601.TEAMS) GH_REG[t.id] = t; } } catch (e) {}
  if (lvl >= 2) MG.noHero = true;
  if (lvl >= 3) { try { if (Wn.LOB604 && LOB604.goLobby) LOB604.goLobby('quick'); else if (Wn.M37) M37.go('quick'); } catch (e) { try { M37.page = 'quick'; } catch (x) {} } }
  try { panelDirty(); } catch (e) {}
 }
 function fallback() {   // something on screen + a working button while the lobby can't draw
  LOG.fallback++;
  try { if (typeof bgStripes === 'function') bgStripes(); } catch (e) {}
  try { text('BAGGA LAX', W / 2, 40, 3, '#2cc4dc', 'center', '#000'); } catch (e) {}
  try { text('THE LOBBY HIT A SNAG - TAP TO GO BACK', W / 2, 72, 1, '#ffe14d', 'center'); } catch (e) {}
  try { const t = String(LOG.last || '').toUpperCase().replace(/[^A-Z0-9 .:@<_\-\/]/g, ' '); for (let i = 0; i < 3; i++) { const ln = t.slice(i * 70, i * 70 + 70); if (ln) textMini(ln, W / 2 - 140, 122 + i * 7, '#7f9aa6'); } } catch (e) {}   // the error, small (screenshot = the cause)
  try {
   const bw = 120, bh = 22, x = Math.round(W / 2 - bw / 2), y = 92;
   const go = () => { MG.lvl = Math.max(MG.lvl, 2); repair(3); };
   if (typeof button === 'function') button('BACK TO LOBBY', x, y, bw, bh, go, { bg: '#7dff7a' });
   else hit('X631 LOBBY', x, y, bw, bh, go, 'BACK TO LOBBY');
  } catch (e) {}
 }
 try {
  const DM0 = Wn.drawMenu;
  if (typeof DM0 === 'function') Wn.drawMenu = function () {
   if (offMG()) return DM0.apply(this, arguments);
   let heroSkip = null;
   if (MG.noHero && typeof Wn.lobbyIds === 'function') { heroSkip = Wn.lobbyIds; Wn.lobbyIds = function () { return null; }; }
   try {
    const r = DM0.apply(this, arguments);
    if (MG.bad) { MG.bad = 0; }
    MG.lastOk = performance.now();
    return r;
   } catch (e) {
    LOG.menuThrow++; MG.bad++; keepErr(e);
    if (MG.bad === 1 || MG.bad === 8 || MG.bad === 30) { MG.lvl = MG.bad === 1 ? 1 : MG.bad === 8 ? 2 : 3; repair(MG.lvl); }
    try { uiSpecs.length = 0; } catch (x) {}   // the half-drawn lobby's buttons are dropped; only the fallback's count
    fallback();
   } finally {
    if (heroSkip) Wn.lobbyIds = heroSkip;
   }
  };
 } catch (e) { fail('dm', e); }
 // hero back on after a while on another page / screen (the skip is only for the broken frames)
 setInterval(() => { try { if (MG.noHero && performance.now() - MG.lastOk > 0 && SCR() !== 'menu') MG.noHero = false; } catch (e) {} }, 3000);
 // watchdog: 'menu' with no buttons of its own for 1.5 s = dead lobby (render throwing outside drawMenu too)
 let deadT = 0;
 setInterval(() => {
  try {
   if (offMG() || SCR() !== 'menu' || GAME() && !GAME().over && GAME_SCREENS.includes(SCR())) { deadT = 0; return; }
   const p = D.getElementById('panel'); if (p && p.style.display !== 'none' && p.childElementCount) { deadT = 0; return; }
   if (D.hidden) { deadT = 0; return; }
   const hb = [...D.querySelectorAll('#ui .hb')], own = hb.filter(e => String(e.dataset.k || '').split('|')[0] === 'menu');
   if (own.length) { deadT = 0; return; }
   if (!deadT) { deadT = performance.now(); return; }
   if (performance.now() - deadT < 1500) return;
   deadT = 0; LOG.dead++;
   MG.lvl = Math.min(3, MG.lvl + 1); repair(MG.lvl);
   try { for (const e of hb) if (String(e.dataset.k || '').split('|')[0] !== 'menu') e.remove(); uiEls && uiEls.forEach && [...uiEls.keys()].forEach(k => { if (k.split('|')[0] !== 'menu') uiEls.delete(k); }); } catch (e) {}
  } catch (e) { fail('dog', e); }
 }, 500);

 /* ================= 2) debug overlays off for players ================= */
 const offDbg = () => !!(Wn.__rl_no631dbg || Wn.__rl_no631);
 const devOn = () => { try { return localStorage.getItem('rlx_dev') === '1'; } catch (e) { return false; } };
 try {
  let v = Wn.__rl_tapdbg;
  Object.defineProperty(Wn, '__rl_tapdbg', { configurable: true, enumerable: true,
   get: () => v,
   set: x => { if (offDbg() || devOn() || !x) v = x; else LOG.dbgBlocked = (LOG.dbgBlocked | 0) + 1; } });   // the 3-finger rescue sets it: ignored for players
 } catch (e) { fail('dbg', e); }
 setInterval(() => {
  try {
   if (offDbg()) return;
   const on = !!(Wn.TAPDBG619 && TAPDBG619.on && TAPDBG619.on());
   const m = D.getElementById('rs629'); if (m) { const want = on ? '' : 'none'; if (m.style.display !== want) m.style.display = want; }
  } catch (e) {}
 }, 300);

 /* ================= 3) N/A box team in the box lobby ================= */
 const offNA = () => !!(Wn.__rl_no631nal || Wn.__rl_no631 || !Wn.X631);
 const naTeam = () => { try { const v = LS.get('box601', null), t = v && v.team; return t && X631.TM && X631.TM[t] && X631.owned(t) ? t : null; } catch (e) { return null; } };
 const boxLobby = () => { try { return SCR() === 'menu' && Wn.M37 && M37.page === 'box601' && Wn.BOX601 && BOX601.on(); } catch (e) { return false; } };
 try {
  const LT0 = Wn.lobbyTeam;
  if (typeof LT0 === 'function') Wn.lobbyTeam = function () {
   if (!offNA() && boxLobby()) { const t = naTeam(); if (t) { try { X631.sync(); if (GH_REG[t] !== X631.TM[t]) GH_REG[t] = X631.TM[t]; } catch (e) {} LOG.nal++; return t; } }
   return LT0.apply(this, arguments);
  };
  if (Wn.BOX601 && typeof BOX601.myTeam === 'function') {
   const MT0 = BOX601.myTeam;
   BOX601.myTeam = function () { const r = MT0.apply(this, arguments); if (r || offNA()) return r; const t = naTeam(); if (t) { try { if (GH_REG[t] !== X631.TM[t]) { X631.sync(); GH_REG[t] = X631.TM[t]; } } catch (e) {} } return t || r; };
  }
 } catch (e) { fail('lt', e); }
 try {   // a box quick game as an owned N/A team = that is your box lobby team now
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, home, meta) {
   const r = NG0.apply(this, arguments);
   try {
    if (!offNA() && mode === 'quick' && meta && meta.box601 && !meta.pm609 && !meta.tut && X631.TM && X631.TM[user] && X631.owned(user)) {
     LS.set('box601', Object.assign({}, LS.get('box601', {}) || {}, { team: user }));
    }
   } catch (e) { fail('ng', e); }
   return r;
  };
 } catch (e) { fail('ngw', e); }

 /* ================= 4) SEE INSIDE popups: the real cards ================= */
 const offPop = () => !!(Wn.__rl_no631pop || Wn.__rl_no631);
 function cardUrl(pid) {
  try {
   const el = D.createElement('div'); el.className = 'c17 k604'; el.setAttribute('data-pid', pid);
   if (pid === (X631.IDS && X631.IDS.CLAUSE)) return X631.clauseUrl ? X631.clauseUrl(el) : null;
   return Wn.X631G3 && X631G3.urlFor ? X631G3.urlFor(el, pid) : null;
  } catch (e) { fail('cu', e); return null; }
 }
 function popFix(root) {
  if (offPop() || !root) return;
  try {
   X631.buildPlayers();
   const names = new Map(); for (const pid of ['BXSHP-0'].concat(Wn.X631G3 ? X631G3.TC.BXGCG.concat(X631G3.TC.BXSFE) : [])) { const p = PLAYERS[pid]; if (p) names.set(String(p.n).toUpperCase(), pid); }
   for (const it of root.querySelectorAll('.it')) {
    const b = it.querySelector('b'), im = it.querySelector('img'); if (!b || !im || im.dataset.x631c) continue;
    const pid = names.get(String(b.textContent || '').trim().toUpperCase()); if (!pid) continue;
    const u = cardUrl(pid); if (!u) continue;
    im.src = u; im.dataset.x631c = 1; im.style.cssText = 'width:43px;height:60px;image-rendering:pixelated;object-fit:contain';
   }
  } catch (e) { fail('pop', e); }
 }
 try {
  const mo = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n && n.nodeType === 1 && n.classList && n.classList.contains('x631pop')) popFix(n); });
  const go = () => { try { mo.observe(D.body, { childList: true }); } catch (e) { fail('mo', e); } };
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
 } catch (e) { fail('pmo', e); }

 /* ================= 5) league sprite for the lobby hero / equip view ================= */
 const offLg = () => !!(Wn.__rl_no631lg || Wn.__rl_no631 || !Wn.PT612);
 try {
  const LH0 = Wn.lobbyHero;
  if (typeof LH0 === 'function') Wn.lobbyHero = function () {
   const pid = Wn.__v17hp;
   if (offLg() || !pid) return LH0.apply(this, arguments);
   // 1.6.2 (Charlie, Dec 9): on his own card's TAP TO EQUIP ITEMS screen a portaled player is FULLY his new league - a field
   //  goalie sent to box shows as a box goalie there (box items rules too, v631gfix2 / v612stk). Kill: __rl_no643card
   let mode = null;
   let bxs = false; try { const G = typeof game !== 'undefined' ? game : null; bxs = !!((G && G.box601 && !G.over) || (Wn.BOX601 && BOX601.lobby && BOX601.lobby())); } catch (e) {}
   try { const bb = PT612.baseBox(pid), pt = PT612.isPt(pid); if (bb && !pt) mode = 'box'; else if (!bb && pt) mode = (bxs || Wn.__rl_no637ptfield || (!Wn.__rl_no643card && typeof screen !== 'undefined' && screen === 'card28')) ? 'box' : 'field'; else if (bb && pt) mode = 'field'; } catch (e) {}   // 1.7 (Charlie): a portaled player shows in FIELD format outside box (lobby, gear); box look only in box
   // 1.6.2 (Charlie: DAVY JONES looked weird on Johnny Tally; check JADE / JADE CROWN on box players): those Locker League unis
   // have their own full-body art (tricorn, crown, coat) made for the field body - a box card wearing one in a FIELD lobby is
   // shown on the field body like in the game itself (field games draw him on the field body). Kill: __rl_no642rku
   try { if (mode === 'box' && !bxs && !Wn.__rl_no642rku && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && Wn.RK15U && /^(davy|jade|jadecrown)$/.test(String(RK15U.wornKey(GEAR17.tid) || ''))) mode = null; } catch (e) {}
   if (!mode) return LH0.apply(this, arguments);
   const k1 = Wn.__box601spr, k2 = Wn.__rl_no601spr;
   if (mode === 'box') { Wn.__box601spr = true; Wn.__rl_no601spr = false; } else { Wn.__rl_no601spr = true; }
   try { return LH0.apply(this, arguments); } finally { Wn.__box601spr = k1; Wn.__rl_no601spr = k2; }
  };
 } catch (e) { fail('lg', e); }

 /* ================= 6) gear pickers: every owned item, best + newest first ================= */
 const offTray = () => !!(Wn.__rl_no631tray || Wn.__rl_no631);
 let sortedI = null, sortedSrc = null, sortedLen = -1;
 function sortedItems() {
  const I = V17.I;
  if (sortedSrc === I && sortedLen === I.length && sortedI) return sortedI;
  const idx = new Map(I.map((it, i) => [it, i]));
  sortedI = I.slice().sort((a, b) => ((b && b.rar) | 0) - ((a && a.rar) | 0) || idx.get(b) - idx.get(a));
  sortedSrc = I; sortedLen = I.length; return sortedI;
 }
 function hookTray() {
  if (!Wn.SLOTS609 || typeof SLOTS609.tray !== 'function') return false;
  if (SLOTS609.tray.__x631) return true;
  const T0 = SLOTS609.tray;
  const T1 = function (T, L, pid, live, H) {
   if (offTray() || !H || typeof H !== 'object') return T0.apply(this, arguments);
   const H2 = Object.assign({}, H);
   if (typeof H.canEquip === 'function') H2.canEquip = function (p, id) { const w = H.canEquip.apply(this, arguments); return w && /^NONE LEFT/.test(String(w)) ? null : w; };
   arguments[4] = H2;
   const I0 = V17.I; let swapped = false;
   try { const S2 = sortedItems(); V17.I = S2; swapped = true; } catch (e) {}
   try { return T0.apply(this, arguments); } finally { if (swapped) V17.I = I0; }
  };
  for (const k of Object.keys(T0)) { try { T1[k] = T0[k]; } catch (e) {} }
  T1.__x631 = 1; SLOTS609.tray = T1;
  return true;
 }
 if (!hookTray()) { let n = 0; const iv = setInterval(() => { if (hookTray() || ++n > 40) clearInterval(iv); }, 250); }

 Wn.X631G4 = { LOG, MG, repair, naTeam, popFix, cardUrl };
})();
