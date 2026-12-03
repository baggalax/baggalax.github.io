/* v612lobby.js - Bagga Lax 1.6 B12 (Friday): TROPHY SHELF + ONE CREW CARD + FRANCHISE LOBBY + SPECIAL GAMES LOBBY
 * Load AFTER v604lobby.js, v609lobby.js, v525franlobby.js, v570tbowl.js and v611tbowl.js (late loader list, after v613vault.js).
 * Hooks it relies on (small, each behind the same kill switch): v604lobby.js (isLobby / shelf / crew centring / tab '!'),
 *   v609lobby.js (LOB612.mode / extra / isPage).
 *
 * 1) TROPHY SHELF (kill __rl_no612shelf)
 *  Bug (Charlie): trophies stood loose on the floor by the hero (BL cup, gold ball, gold locker); only the overflow went on
 *   the wooden shelf in the right panel. Now ALL trophies go on that shelf. Read from the save (V17.ST().trophies), so any
 *   trophy V17.award gives later shows up by itself. As many per row as fit; more rows below; when the rows do not fit the
 *   panel the shelf scrolls (finger drag + mouse wheel), clipped to the panel, with a small scroll bar + arrow hint.
 *   Trophies had no tap action before and have none now; a drag (> 9 px, v611fix rule) never counts as a tap.
 * 2) CREW CARD (kill __rl_no612crew)
 *  Bug (Charlie): "the crew card has a duplicate behind it and still keeps popping up on other pages".
 *  Cause: two copies - the canvas copy (v604 crewPaint, top-aligned) and a DOM copy (#lob604crew, fixed, scaled + centred by
 *   v609box) slightly smaller and lower, so both showed. The DOM copy lives above the canvas, so on other pages it showed until a
 *   150 ms timer hid it.
 *  Fix: the canvas copy is the only one (centred in its slot now). It is part of the lobby picture, so it is only ever drawn on
 *   the lobby itself, under every popup / page, and gone the same frame another screen draws - no timers. The DOM copy stays
 *   built (it feeds the canvas its card face) but is never visible (opacity 0, no pointer events).
 * 3) FRANCHISE LOBBY (kill __rl_no612lob)
 *  Bug (Charlie): "This screen should not exist, this is the old franchise screen." Cause: the franchise lobby page (fr525,
 *   v525franlobby) was never moved to the new lobby: v604 only drew its 5 base pages, so fr525 fell back to the old menu.
 *  Fix: fr525 is drawn by the new lobby (BACK TO MODES, PLAY FRANCHISE, hero with gear, crew slot, tabs, TEAMS + RATINGS,
 *   shelf). Picking FRANCHISE in the mode list opens it (V525.enter, same team plumbing); PLAY opens the franchise start /
 *   team select panel exactly as START FRANCHISE did (V525.play -> FM460U.open('start')). Every route into fr525 (old BACK
 *   paths, end of a franchise game) lands on the new lobby because the page itself is now drawn new.
 * 4) SPECIAL GAMES LOBBY (kill __rl_no612lob)
 *  Ask (Charlie): TURKEY BOWL -> pick + lock 4 teams -> START -> a SPECIAL GAMES lobby (new lobby format) with the TURKEY
 *   TROTTERS (hero + bench). PLAY plays the next Turkey Bowl game; after a game you come back to this lobby; BACK TO MODES
 *   works. New M37 page 'sp612' (in memory only, never saved). TABLE chip on PLAY opens the Turkey Bowl table panel (its BACK
 *   comes back here). Finished / no run: PLAY opens the Turkey Bowl panel (PLAY AGAIN / pick teams) as before.
 * 5) CAREER CARD PAGE (kill __rl_no612car)
 *  Bug (Charlie): "Career mode isn't giving me the option to go to the card page where you can sim and see the card."
 *  Cause: B9 v609flow made the career lobby's PLAY start the next game straight away (CAR459.play -> GET READY), so the
 *   career hub (your career card, PLAY GAME / SIM GAME / SIM SEASON, table, career stats, ADD ITEMS) was never shown, and
 *   GET READY's BACK went to the lobby.
 *  Fix: career lobby PLAY opens the career hub again (CAR459U.open, the old CAREER button; a new career still goes the old
 *   PLAY CAREER > CAREER CARD path with its unlock check). The page stays the career lobby, so the hub's MENU comes back
 *   to it. GET READY's BACK in a career game returns to the hub. Sub line: CAREER CARD: PLAY OR SIM.
 * No item ids, storage keys or net messages changed.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.LOB612) return;
 const L = { err: [], shelf: 0, sp: 0, fr: 0, rets: 0, starts: 0 };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const offLob = () => !!(Wn.__rl_no612lob || Wn.__rl_v124gb);
 const SP = 'sp612', FR = 'fr525', ME = 'TKT';

 /* ======================= 1) TROPHY SHELF ======================= */
 const ORDER = ['trophy_pro', 'trophy_globe', 'trophy_online', 'trophy_tbowl570', 'trophy_vets489'];
 function owned() {
  try {
   const ST = V17.ST(), t = ST && ST.trophies || {};
   const ids = Object.keys(t).filter(id => t[id] && V17.BY[id]);
   return ORDER.filter(id => ids.indexOf(id) >= 0).concat(ids.filter(id => ORDER.indexOf(id) < 0));
  } catch (e) { return []; }
 }
 function trophy(id, x, y, s) {   // = v604lobby trophy()
  const c = V17.icon(id); if (!c) return;
  rect(x + 4, y + s - 1, s - 8, 2, 'rgba(0,0,0,.35)');
  if (id === 'trophy_vets489') { rect(x + Math.round(s * .3), y + s - 4, Math.round(s * .4), 3, '#6b4423'); rect(x + Math.round(s * .3), y + s - 4, Math.round(s * .4), 1, '#8a5a30'); }
  try { g.drawImage(c, x, y, s, s); } catch (e) {}
 }
 const SH = { scroll: 0, rect: null, max: 0, at: 0, live: false };
 const TS = 18, ST = 22, RH = 25;   // trophy size, column step, row height (trophy + plank + gap)
 function shelfDraw(o) {
  const won = owned(); SH.at = performance.now(); SH.live = !!o.live; L.shelf++;
  if (!won.length) { SH.rect = null; SH.max = 0; return; }
  const x0 = o.x, wAll = Math.max(ST + 10, o.vx - 4 - x0), per = Math.max(1, Math.floor((wAll - 10) / ST) + (Math.floor((wAll - 10) / ST) * ST + TS <= wAll - 6 ? 0 : 0));
  const rows = Math.ceil(won.length / per), top = o.y, bot = o.y1, vis = bot - top;
  const full = rows * RH, max = Math.max(0, full - vis);
  SH.max = max; SH.scroll = Math.max(0, Math.min(max, SH.scroll));
  SH.rect = { x: x0 - 2, y: top, w: wAll + 4, h: vis };
  g.save(); g.beginPath(); g.rect(x0 - 2, top, wAll + 4, vis); g.clip();
  for (let r = 0; r < rows; r++) {
   const y = Math.round(top + 2 + r * RH - SH.scroll); if (y > bot || y + RH < top) continue;
   const n = Math.min(per, won.length - r * per), pw = n * ST + 10;
   rect(x0, y + TS, pw, 3, '#6b4423'); rect(x0, y + TS + 3, pw, 1, '#3a2412');
   for (let i = 0; i < n; i++) trophy(won[r * per + i], x0 + 6 + i * ST, y, TS);
  }
  g.restore();
  if (max > 0) {   // scroll hint: thin bar + a little arrow pointing where more trophies are
   const bx = x0 + wAll + 1, sh = Math.max(6, vis * vis / full), sy = top + (vis - sh) * (SH.scroll / max);
   rect(bx, top, 2, vis, 'rgba(255,255,255,.15)'); rect(bx, Math.round(sy), 2, Math.round(sh), 'rgba(255,255,255,.7)');
   const ax = bx - 6;
   if (SH.scroll < max - .5) { const ay = bot - 5; rect(ax - 1, ay - 1, 7, 5, 'rgba(5,8,11,.75)'); for (let i = 0; i < 3; i++) rect(ax + i, ay + i, 5 - 2 * i, 1, '#ffe14d'); }
   else { const ay = top + 1; rect(ax - 1, ay - 1, 7, 5, 'rgba(5,8,11,.75)'); for (let i = 0; i < 3; i++) rect(ax + i, ay + 2 - i, 5 - 2 * i, 1, '#ffe14d'); }
  }
 }
 Wn.SHELF612 = { draw: (o) => { try { shelfDraw(o); } catch (e) { fail('shelf', e); } }, S: SH, owned: owned };
 // drag + wheel (same pattern as the v609 mode list; > 9 px = a drag, like v611fix's tap rule)
 const drag = { id: null, y: 0, s0: 0, moved: false };
 const shelfOn = () => !Wn.__rl_no612shelf && SH.rect && SH.max > 0 && SH.live && scr() === 'menu' && performance.now() - SH.at < 250;
 function toLog(e) { try { const c = Wn.cv || D.getElementById('game'), r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H, k: H / r.height }; } catch (x) { return null; } }
 const inR = p => { const R = SH.rect; return R && p.x >= R.x && p.x <= R.x + R.w && p.y >= R.y && p.y <= R.y + R.h; };
 D.addEventListener('pointerdown', e => {
  if (!shelfOn()) return; const p = toLog(e); if (!p || !inR(p)) return;
  drag.id = e.pointerId; drag.y = p.y; drag.s0 = SH.scroll; drag.moved = false; drag.k = p.k;
 }, true);
 D.addEventListener('pointermove', e => {
  if (drag.id == null || e.pointerId !== drag.id) return; const p = toLog(e); if (!p) return;
  const dy = p.y - drag.y; if (!drag.moved && Math.abs(dy) / (drag.k || 1) > 9) drag.moved = true;
  if (drag.moved) SH.scroll = Math.max(0, Math.min(SH.max, drag.s0 - dy));
 }, true);
 const up = e => { if (drag.id == null || (e && e.pointerId !== drag.id)) return; drag.id = null; setTimeout(() => { drag.moved = false; }, 60); };
 D.addEventListener('pointerup', up, true); D.addEventListener('pointercancel', up, true);
 D.addEventListener('click', e => { if (drag.moved) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
 D.addEventListener('wheel', e => { if (!shelfOn()) return; const p = toLog(e); if (p && inR(p)) SH.scroll = Math.max(0, Math.min(SH.max, SH.scroll + e.deltaY * .25)); }, { passive: true });

 /* ======================= 2) CREW CARD: one copy ======================= */
 let crewCss = null;
 function crewTick() {
  try {
   if (!crewCss) { crewCss = D.createElement('style'); crewCss.id = 'crew612'; crewCss.textContent = '#lob604crew{opacity:0!important;pointer-events:none!important}'; (D.head || D.documentElement).appendChild(crewCss); }
   const dis = !!Wn.__rl_no612crew; if (crewCss.disabled !== dis) crewCss.disabled = dis;
  } catch (e) { fail('crew', e); }
 }
 crewTick();

 /* ======================= 3 + 4) extra lobby pages ======================= */
 const franOn = () => { try { return !!(Wn.V525 && V525.enter && V525.play && !Wn.__rl_no525fl && Wn.FM460 && FM460.on && !FM460.OFF()); } catch (e) { return false; } };
 const TB = () => Wn.TBOWL570 && !Wn.__rl_no570 ? TBOWL570 : null;
 const tbReady = () => { try { return typeof GH_REG !== 'undefined' && !!GH_REG[ME]; } catch (e) { return false; } };
 const tbRun = () => { try { const t = TB(), R = t && t.state(); return R && !R.won && !R.out ? R : null; } catch (e) { return null; } };
 const tbCan = () => { try { const t = TB(); return !!(t && t.live() && t.owns() && tbReady()); } catch (e) { return false; } };
 function nextOpp(R) {
  if (!R || R.won || R.out) return null;
  if (R.step < 4) return R.picks[R.step];
  if (R.fin && R.fin.ga == null) return R.fin.a === ME ? R.fin.b : R.fin.a;
  return null;
 }
 const nm = id => { try { return String(T(id).name || id).toUpperCase(); } catch (e) { return String(id); } };
 function tbSub() {
  let R = null; try { R = TB() && TB().state(); } catch (e) {}
  if (!R) return 'PICK YOUR 4 TEAMS';
  if (R.won) return 'CHAMPIONS! PLAY AGAIN';
  if (R.out) return 'TRY AGAIN';
  const op = nextOpp(R); if (!op) return 'TURKEY BOWL';
  return (R.step < 4 ? 'GAME ' + (R.step + 1) + ' OF 4' : 'THE FINAL') + ' VS ' + nm(op);
 }
 let RET = false, OVER = false;
 function enterSp() {
  L.sp++;
  try { lobby.card = null; } catch (e) {}
  try { if (Wn.V17 && V17.trayClose) V17.trayClose(); } catch (e) {}
  screen = 'menu';
  M37.go(SP);
  try { if (Wn.LOBBY609) { LOBBY609.S.list = false; LOBBY609.S.ask = false; LOBBY609.S.mode = 'tbowl'; } } catch (e) {}
  try { panelDirty(); } catch (e) {}
 }
 function openPanel() { OVER = false; try { TB().open(); } catch (e) { fail('open', e); } }
 function tbStart() {
  L.starts++;
  const R = tbRun();
  if (R && nextOpp(R) && tbCan()) {
   RET = true; OVER = false;
   try { TB().playStep(); } catch (e) { fail('play', e); }
   if (scr() === 'menu') { RET = false; openPanel(); }   // could not start (event over / pack missing): its panel explains
   return;
  }
  openPanel();
 }
 function tbGo() {   // the TURKEY BOWL button (mode list row / SPECIAL GAMES tile)
  try { if (Wn.TB611) TB611.taps++; } catch (e) {}
  try { if (Wn.LOBBY609) { LOBBY609.S.list = false; LOBBY609.S.mode = null; } } catch (e) {}
  if (tbRun() && tbCan()) enterSp(); else openPanel();
 }
 const TBM = { k: 'tbowl', lab: 'TURKEY BOWL', d: 'THANKSGIVING TOURNAMENT.', c: '#c8641e', ic: 'medal' };
 Wn.LOB612 = {
  L: L,
  isPage: p => !offLob() && ((p === FR && franOn()) || p === SP),
  extra: k => (!offLob() && k === 'tbowl') ? TBM : null,
  mode: m => {
   if (offLob() || !m) return null;
   if (m.k === 'fran' && franOn()) return { page: FR, go: () => { L.fr++; V525.enter(); }, start: () => V525.play(), sub: () => { try { return FM460.get() && FM460.get().team ? 'PLAY YOUR FRANCHISE' : 'START A FRANCHISE'; } catch (e) { return 'FRANCHISE'; } } };
   if (m.k === 'tbowl') return { page: SP, start: tbStart, sub: () => tbRun() ? '' : tbSub() };   // with a run the sub line is drawn by chip() (left of TABLE)
   return null;
  },
  enterSp: enterSp, tbGo: tbGo
 };

 // ---- the SPECIAL GAMES page shows the Turkey Trotters (same plumbing as v525's franchise page) ----
 const here = () => !offLob() && M37.page === SP && scr() === 'menu';
 function tkIds() {
  try { const t = T(ME), ids = (t && t.roster || []).filter(id => PP(id)); return ids.length ? ids.slice().sort((a, b) => curOvr14(b) - curOvr14(a) || (a < b ? -1 : 1)) : null; } catch (e) { return null; }
 }
 const wrapG = (name, fn) => {
  const f0 = Wn[name]; if (typeof f0 !== 'function') return;
  Wn[name] = function () { if (!here()) return f0.apply(this, arguments); try { return fn.call(this, f0, arguments); } catch (e) { fail(name, e); return f0.apply(this, arguments); } };
 };
 wrapG('lobbyTeam', () => tbReady() ? ME : null);
 wrapG('lobbyIds', function (f0, a) { if (scr() === 'card28') return f0.apply(this, a); return tbReady() ? tkIds() : null; });
 wrapG('lobbySrc', () => 'real');
 wrapG('homeQuick16', () => tbReady());
 wrapG('qTeam16', () => tbReady() ? ME : null);
 wrapG('qsz286', () => false);
 wrapG('homeWorld', () => false);
 const MB0 = Wn.menuBars;
 if (typeof MB0 === 'function') Wn.menuBars = function () {
  if (offLob() || M37.page !== SP) return MB0.apply(this, arguments);
  try { if (typeof tutGate !== 'undefined' && tutGate) return MB0.apply(this, arguments); } catch (e) {}
  return [[{ label: 'PLAY TURKEY BOWL', fn: tbStart, bg: '#ffb14d', big: true, sc: 2, m37: 'main', h37: 30, sp612: 1 }],
   [{ label: 'PLAYMAKER', fn: () => { M37.pmTeam = tbReady() ? { tid: ME, src: 'real' } : null; openPlaymaker('menu'); try { if (typeof PM !== 'undefined' && PM && PM.origin === 'menu') PM.t37 = M37.pmTeam; } catch (e) {} }, big: true, sc: 2, bg: '#ff9a4a', m37: 1, h37: 18, sp612: 1 }],
   [{ label: 'PRACTICE', fn: () => { try { M37.pracFirst && M37.pracFirst(); } catch (e) {} if (Wn.PRAC18) PRAC18.open(); }, big: true, sc: 2, bg: '#ff5ad2', m37: 1, h37: 18, sp612: 1 }],
   [{ label: 'BACK', fn: () => { try { lobby.card = null; } catch (e) {} M37.go('play'); }, bg: '#c9d6d9', m37: 'back', h37: 15, sp612: 1 }]];
 };

 // ---- after a Turkey Bowl game: back to this lobby (v570 flips to its panel on the next menu frame: caught at its panelDirty) ----
 try {
  const GO0 = V17.gameOver;
  if (typeof GO0 === 'function') V17.gameOver = function (G) { const r = GO0.apply(this, arguments); try { if (!offLob() && G && G.tbowl570) OVER = true; } catch (e) {} return r; };
 } catch (e) { fail('over', e); }
 const PD0 = Wn.panelDirty;
 if (typeof PD0 === 'function') Wn.panelDirty = function () {
  try { if (OVER && !offLob() && scr() === 'tbowl570') { OVER = false; RET = false; L.rets++; enterSp(); return; } } catch (e) { fail('pd', e); }
  return PD0.apply(this, arguments);
 };
 let wrappedStart = null;
 function wrapStart() {   // the Turkey Bowl panel's START (teams locked) -> the SPECIAL GAMES lobby
  try {
   if (typeof PANEL_ACT !== 'object' || typeof PANEL_ACT.tb570start !== 'function' || PANEL_ACT.tb570start === wrappedStart) return;
   const s0 = PANEL_ACT.tb570start;
   wrappedStart = PANEL_ACT.tb570start = function () { const had = tbRun(); const r = s0.apply(this, arguments); try { if (!offLob() && !had && tbRun() && tbCan()) enterSp(); } catch (e) { fail('start', e); } return r; };
  } catch (e) { fail('wrapStart', e); }
 }

 // ---- per frame (menu only): keep the mode on the extra pages, TURKEY BOWL buttons, TABLE chip ----
 function chip(RX, rw, live) {
  const R = tbRun(); if (!R) return;
  const s = 'TABLE', cw = textW(s, 1) + 8, py = 44, cx = RX + rw - cw - 6, cy = py + 52 - 13;
  { const sub = tbSub(), lw = rw - cw - 18, x = RX + 6 + lw / 2;   // the PLAY sub line moves left of the chip (like END SEASON)
   rect(RX + 4, py + 33, rw - 22, 10, '#7dff7a');
   if (textW(sub, 1) <= lw) text(sub, x, py + 35, 1, '#1d5a2a', 'center'); else if (Wn.RK15 && RK15.miniFit) RK15.miniFit(sub, x, py + 35.5, lw, '#1d5a2a', .75); else textMini(sub, x, py + 35.5, '#1d5a2a'); }
  rect(cx - 1, cy - 1, cw + 2, 11, '#05080b'); rect(cx, cy, cw, 9, '#fff3c4'); text(s, cx + cw / 2, cy + 2, 1, '#4a1e06', 'center');
  if (live) hit('LOB612 TABLE', cx - 2, cy - 2, cw + 4, 14, openPanel, 'TURKEY BOWL TABLE');
 }
 /* ---- 5) career: lobby PLAY -> the career card page ---- */
 const carOff = () => !!(Wn.__rl_no612car || Wn.__rl_v124gb || Wn.__rl_no609flow || Wn.__rl_no609flowcar || !Wn.CAR459 || !Wn.CAR459U);
 const career = () => { try { return CAR459.get(); } catch (e) { return null; } };
 function carHub() {
  L.car = (L.car || 0) + 1;
  try { lobby.card = null; } catch (e) {}
  const C = career();
  if (C) { CAR459U.open(); return; }
  const p0 = M37.page, v0 = Wn.V469 ? V469.page : null;     // new career: the old path (unlock check + create form)
  LOB604.runMode('car');
  if (scr() !== 'menu') { M37.page = p0; if (Wn.V469 && v0 != null) V469.page = v0; }   // its MENU comes back to the career lobby
 }
 function carPost() {
  const S = LOBBY609.S;
  if (S.mode !== 'car' || S.list || S.ask || !(performance.now() / 1e3 - LOB604.LOG.lastLobby < .1)) return;
  const play = uiSpecs.find(u => /(^|\|)LOB604 PLAY$/.test(u.key)); if (play) play.fn = carHub;
  const G = LOB604.geo(), py = 44, s = career() ? 'CAREER CARD: PLAY OR SIM' : 'START CAREER';
  rect(G.RX + 4, py + 33, G.rw - 22, 10, '#7dff7a');
  const mw = G.rw - 24; if (textW(s, 1) <= mw) text(s, G.RX + G.rw / 2 - 3, py + 35, 1, '#1d5a2a', 'center'); else if (Wn.RK15 && RK15.miniFit) RK15.miniFit(s, G.RX + G.rw / 2 - 3, py + 35.5, mw, '#1d5a2a', .75); else textMini(s, G.RX + G.rw / 2 - 3, py + 35.5, '#1d5a2a');
 }
 const DP0 = Wn.drawPregame;   // GET READY: BACK in a career game -> the career card page
 if (typeof DP0 === 'function') Wn.drawPregame = function () {
  const r = DP0.apply(this, arguments);
  try {
   if (!carOff() && typeof game !== 'undefined' && game && game.car459) for (const u of uiSpecs) if (/rk15back$/.test(u.key) && !u.f612) {
    const b0 = u.fn; u.f612 = 1; u.fn = function () { const x = b0.apply(this, arguments); try { if (scr() === 'menu') { L.carBack = (L.carBack || 0) + 1; CAR459U.open(); } } catch (e) { fail('carBack', e); } return x; };
   }
  } catch (e) { fail('pregame', e); }
  return r;
 };

 const DM0 = Wn.drawMenu;
 if (typeof DM0 === 'function') Wn.drawMenu = function () {
  crewTick();
  const on = !offLob() && scr() === 'menu' && Wn.M37 && Wn.LOBBY609;
  if (on) try {
   wrapStart();
   if (RET && !(typeof game !== 'undefined' && game && !game.over)) { RET = false; if (M37.page !== SP) { M37.go(SP); L.rets++; } }
   const S = LOBBY609.S;
   if (!S.list) { if (M37.page === SP && S.mode !== 'tbowl') S.mode = 'tbowl'; else if (M37.page === FR && franOn() && S.mode !== 'fran') S.mode = 'fran'; }
  } catch (e) { fail('pre', e); }
  const r = DM0.apply(this, arguments);
  if (on) try {
   if (tbCan() || tbRun()) for (const u of uiSpecs) if (/\|LOB609 MODE special$/.test(u.key) || /\|LOB604 SPECIAL GAMES$/.test(u.key)) { if (Wn.TB611 && u.label === 'TURKEY BOWL') u.fn = tbGo; }
   if (M37.page === SP && !LOBBY609.S.list && !LOBBY609.S.ask && Wn.LOB604 && performance.now() / 1e3 - LOB604.LOG.lastLobby < .1) {
    const G = LOB604.geo(), live = uiSpecs.some(s => /LOB604 PLAY$/.test(s.key));
    chip(G.RX, G.rw, live);
   }
  } catch (e) { fail('post', e); }
  try { if (scr() === 'menu' && !carOff() && Wn.LOBBY609 && Wn.LOB604) carPost(); } catch (e) { fail('car', e); }
  return r;
 };
})();
