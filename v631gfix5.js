/* v631gfix5.js - BAGGA LAX 1.6 B30 (Friday): CARDS NEVER STRETCH, CAREER GEAR BUTTONS, CARD-TEAM LOBBY, SLOT PICKER PAGES.
 * Load after v631gfix4.js (late loader list in v361p.js).
 * 1) STRETCHED CARDS (kill __rl_no631cs)
 *    Bug (Charlie, LOCKER ROOM ALL / CARDS): the CAREER section's cards were taller than the others, and the top row of the
 *    LEGENDARY grid was taller (stretched art) than the rows under it.
 *    Cause: card grids are flex rows (#panel .grid17, align-items: stretch). A card is aspect-ratio 60:84 with height auto,
 *    and its face image fills 100% x 100% - so when anything in the same row is taller, every card in that row is stretched
 *    to it: the career-in-progress tile (card + its 3 line note under it), or (2,500-card lockers) cards not painted yet,
 *    which hold the content-visibility placeholder height 117.6 px (v606perf) until they scroll in.
 *    Fix: every K604 card (.c17 / .cd with .k604, any screen) keeps its own height from its width (align-self start,
 *    height auto): same fixed card shape in every grid, section, picker, pack and profile, at every size.
 * 2) CAREER PLAYER GEAR BUTTONS (kill __rl_no631car2)
 *    Bug (Charlie): in the CAREER lobby AUTO BEST / ALL OFF did not work on his career player, and items would not come off.
 *    Cause: the career player's items live on his career card (v28 card store, v609items alias CAR459-ME -> live career
 *    card). Only the gear boxes / picker draw in that card mode; AUTO BEST and ALL OFF run from the lobby buttons in the
 *    lobby's match mode, so for CAR459-ME they read and wrote the wrong store: ALL OFF cleared an empty copy (the card kept
 *    everything) and AUTO BEST's items landed in a store career games don't read until a later move-over.
 *    Fix: while the career lobby is up, V17.eqOf / equip / unequip for CAR459-ME go to his career card loadout (the same
 *    store the gear boxes, the locker card, the career card screen and career games use). Same rules (canEquip, items in
 *    use, box bans in a winter box season), same saves. Teammates and other modes are unchanged.
 *    Also: taking the LAST item off the career player (tray TAKE OFF or ALL OFF) put everything back a second later -
 *    v523career keeps a copy (rl_cc523) and refills an empty career card from it before it mirrors the change. The copy is
 *    now updated the moment the career card's items change (any path), so an emptied card stays empty.
 * 3) SLOT PICKERS SHOW MORE (kill __rl_no631tray2)
 *    Ask (Charlie): "it's not letting me see all the rows of my items in the item spots". Cause: every slot picker showed ONE
 *    line of 2-5 items per kind and you paged with < > one line at a time (14 collars = 7 pages on a phone).
 *    Fix: the picker (every slot: helmet, collar, badge/pads, shorts, cleats, stick, tape, celly; lobby, pregame GEAR, card
 *    loadout, career) grows up to the top of the lobby and lays every kind's items out in as many lines as fit, ^ v move a
 *    whole page of lines. Same tiles, counts, rules (V17.canEquip), tap = put on / tap the worn one = take it off, TAKE OFF,
 *    CLOSE, drag onto the box and the SEARCH field (it filters the same list). In-use items stay listed (x0), rarest + newest
 *    first (as v631gfix4).
 * 4) CARD-TEAM LOBBY (kill __rl_no631ctl)
 *    Bug (Charlie): Nicholas Clause put on his card team as goalie did not show up in the lobby.
 *    Cause: card teams are registered at app start (V33.regAll for field / college card teams, v612boxct reg for box card
 *    teams) and each keeps only players that exist (PP(id)) at that moment. The Christmas players (Clause, Gingerbreads,
 *    Elves) are made later by v631xmas, so they were dropped from the registered roster (lobby, hero, bench, lineups) until
 *    something re-registered the teams.
 *    Fix: right after load the Christmas players are made and every card team is registered again (and once more when the
 *    card collection or the portal list changes), so they show in the lobby, hero rotation and bench like any card.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.X631G5 || Wn.__rl_no631 || Wn.__rl_v124gb) return;
 const LOG = { err: 0, errs: [] };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };

 /* ================= 1) cards never stretch ================= */
 try {
  const st = D.createElement('style'); st.id = 'x631cs';
  st.textContent = 'html body :is(.c17,.cd).k604{align-self:flex-start!important;justify-self:start;height:auto!important;flex-shrink:0}';
  (D.head || D.documentElement).appendChild(st);
  setInterval(() => { try { st.disabled = !!(Wn.__rl_no631cs || Wn.__rl_no631); } catch (e) {} }, 1000);
 } catch (e) { fail('cs', e); }

 /* ================= 2) career player gear buttons ================= */
 const offCar = () => !!(Wn.__rl_no631car2 || Wn.__rl_no631);
 const ME = () => (Wn.CAR459 && CAR459.ME) || 'CAR459-ME';
 const lid = () => { try { return Wn.V523 && V523.on && V523.on() && V523.liveId ? V523.liveId() : null; } catch (e) { return null; } };
 const cstore = () => { try { return Wn.V28 && V28.cardStore && V28.on && V28.on('loadout') ? V28.cardStore() : null; } catch (e) { return null; } };
 const carCtx = () => { try { return !offCar() && screen === 'menu' && Wn.LOBBY609 && LOBBY609.S && LOBBY609.S.mode === 'car' && !LOBBY609.S.list && !!lid() && !!cstore(); } catch (e) { return false; } };
 const BYi = id => (id && V17.BY[id]) || null;
 const CL = { eq: 0, uneq: 0, refuse: 0 };
 try {
  const EQO0 = V17.eqOf, EQ0 = V17.equip, UN0 = V17.unequip;

 // keep v523's copy (rl_cc523) in step with the live career card, so an emptied card is not refilled
 function syncD() {
  try {
   if (offCar()) return;
   const id = lid(), S = cstore(), D0 = Wn.V523 && V523.store ? V523.store() : null; if (!id || !S || !D0) return;
   const cid = id.indexOf('CAR459-L-') === 0 ? id.slice(9) : null; if (!cid) return;
   const cur = S[id], has = !!cur && typeof cur === 'object' && Object.keys(cur).some(k => !!cur[k]);
   const was = JSON.stringify(D0[cid] || null), now = has ? JSON.stringify(cur) : 'null';
   if (was === now) return;
   if (has) D0[cid] = JSON.parse(now); else delete D0[cid];
   try { LS.set('cc523', D0); } catch (x) {}
   CL.syncD = (CL.syncD | 0) + 1;
  } catch (e) { fail('syncD', e); }
 }
 function hookAlias() {
  try {
   const S = cstore(); if (!S) return;
   const d = Object.getOwnPropertyDescriptor(S, ME());
   if (!d || !d.set || d.set.__x631) return;
   const set0 = d.set, set1 = function (v) { set0.call(this, v); syncD(); }; set1.__x631 = 1;
   Object.defineProperty(S, ME(), { configurable: true, enumerable: false, get: d.get, set: set1 });
  } catch (e) { fail('alias', e); }
 }
 setInterval(() => { try { if (offCar()) return; hookAlias(); if (carCtx()) syncD(); } catch (e) {} }, 250);
  if (typeof EQO0 === 'function') V17.eqOf = function (pid) {
   if (pid === ME() && carCtx()) { try { const S = cstore(), e = S[lid()]; return e && typeof e === 'object' ? Object.assign({}, e) : {}; } catch (x) {} }
   return EQO0.apply(this, arguments);
  };
  if (typeof EQ0 === 'function') V17.equip = function (pid, id) {
   const it = BYi(id);
   if (pid === ME() && carCtx() && it && it.slot && !it.b35 && !it.tew25) {
    const why = V17.canEquip(pid, id);
    if (why) { CL.refuse++; try { V17.toast(why, '#ff9a8a'); } catch (x) {} return false; }
    const S = cstore(), k = lid(), e = Object.assign({}, (S[k] && typeof S[k] === 'object') ? S[k] : {});
    e[it.slot] = id; S[k] = e; CL.eq++; syncD();
    if (it.slot === 'stick' && !it.fo) { try { delete V17.ST().nostick[ME()]; } catch (x) {} }
    try { V28.save(); } catch (x) {} try { V17.save(); } catch (x) {}
    try { V17.toast(it.n + ' ON ' + String((PLAYERS[ME()] || {}).n || 'YOU').toUpperCase().split(' ').pop(), '#7dff7a'); } catch (x) {}
    return true;
   }
   return EQ0.apply(this, arguments);
  };
  if (typeof UN0 === 'function') V17.unequip = function (pid, slot) {
   if (pid === ME() && carCtx()) {
    const S = cstore(), k = lid(), cur = S[k] && typeof S[k] === 'object' ? S[k] : null;
    if (cur && cur[slot] && !(BYi(cur[slot]) && (BYi(cur[slot]).b35 || BYi(cur[slot]).tew25))) {
     const e = Object.assign({}, cur); delete e[slot]; S[k] = e; CL.uneq++; syncD();
     try { V28.save(); } catch (x) {} try { V17.save(); } catch (x) {}
     return;
    }
   }
   return UN0.apply(this, arguments);
  };
 } catch (e) { fail('car', e); }

 /* ================= 3) slot pickers: as many lines as fit ================= */
 const offTr = () => !!(Wn.__rl_no631tray2 || Wn.__rl_no631);
 const KINDS = { helmet: [['helmet', 'HELMETS'], ['visor', 'VISORS'], ['shell', 'CHROME']], collar: [['collar', 'COLLARS'], ['throat', 'THROAT', 'GUARDS']], chest: [['chest', 'BADGES'], ['pads', 'RIB PADS'], ['gloves', 'GLOVES']],
  legs: [['legs', 'SHORTS']], cleats: [['cleats', 'CLEATS', 'SHOES']], stick: [['stick', 'STICKS']], tape: [['tape', 'TAPE']], celly: [['celly', 'CELLYS']] };
 const NM = { helmet: 'HELMET', collar: 'COLLAR', chest: 'BADGE/PADS', legs: 'SHORTS', cleats: 'CLEATS', stick: 'STICK', tape: 'TAPE', celly: 'CELLY' };
 let srt = null, srtSrc = null, srtLen = -1;
 function sorted() {
  const I = V17.I;
  if (srt && srtSrc === I && srtLen === I.length) return srt;
  const idx = new Map(I.map((it, i) => [it, i]));
  srt = I.slice().sort((a, b) => ((b && b.rar) | 0) - ((a && a.rar) | 0) || idx.get(b) - idx.get(a)); srtSrc = I; srtLen = I.length; return srt;
 }
 const okWhy = w => !w || /^NONE LEFT/.test(String(w));
 const PG = new Map(), LASTLP = new Map();
 function myTray(T, L, pid, live, H) {
  const KS = KINDS[T.slot]; if (!KS) return false;
  const p = typeof PP === 'function' ? PP(pid) : PLAYERS[pid]; if (!p) return false;
  const eq = H.eqOf(pid) || {}, all = sorted();
  const can = id => { try { return V17.canEquip(pid, id); } catch (e) { return 'x'; } };
  const rows = [];
  for (const [k, l1, l2] of KS) {
   const cat = all.filter(it => it && it.slot === k);
   if (!cat.length) continue;
   if (!eq[k] && !cat.some(it => okWhy(can(it.id)))) continue;
   const ids = cat.filter(it => (H.has(it.id) || eq[k] === it.id) && (eq[k] === it.id || okWhy(can(it.id)))).map(it => it.id);
   rows.push({ k, l1, l2: l2 || '', ids });
  }
  const X0 = 36, cw = 24, gap = 2, TH = 30, right = L - 56, cols = Math.max(1, Math.floor((right - X0 + gap) / (cw + gap)));
  const lines = []; rows.forEach((R, ri) => { const n = Math.max(1, Math.ceil(R.ids.length / cols)); for (let j = 0; j < n; j++) lines.push({ R, j, first: j === 0, ri }); });
  const maxTh = H0() - 30, want = 13 + Math.max(1, lines.length) * TH + 2, th = Math.max(62, Math.min(maxTh, want)), y = H0() - th;
  const vis = Math.max(1, Math.floor((th - 15) / TH));
  const PK = pid + '|' + T.slot; T.lp = Math.max(0, Math.min(PG.get(PK) | 0, Math.max(0, lines.length - vis))); LASTLP.set(PK, [T.lp, vis]);   // page kept here, never clamped back: the lobby draws the tray twice a frame at two widths (the last drawn = the one you see)
  rect(0, y, L, th, 'rgba(5,8,11,.94)'); rect(0, y, L, 1, '#ffe14d');
  text((NM[T.slot] + ' FOR ' + H.lastName(p)).slice(0, 34), 4, y + 3, 1, '#ffe14d');
  textMini('DRAG ONTO THE BOX (OR TAP)', L - 50, y + 3, '#8fe3f0');
  T.items = [];
  const dr = H.drag(), nowT = (() => { try { return now(); } catch (e) { return 0; } })();
  if (!rows.length) text(T.slot === 'chest' ? 'NO BADGES OR PADS YET' : 'NONE YET - OPEN PACKS IN STRING SHOP', L / 2, y + 26, 1, '#aab3ba', 'center');
  lines.slice(T.lp, T.lp + vis).forEach((ln, li) => {
   const R = ln.R, ry = y + 12 + li * TH;
   if (li && ln.first) rect(4, ry - 1, right - 4, 1, 'rgba(255,255,255,.08)');
   if (ln.first || li === 0) { const lc = eq[R.k] ? '#ffe14d' : '#c9d6d9'; if (R.l2) { textMini(R.l1, 18, ry + 9, lc); textMini(R.l2, 18, ry + 16, lc); } else textMini(R.l1, 18, ry + 12, lc); }
   if (!R.ids.length) { textMini('NONE YET - OPEN PACKS IN STRING SHOP', X0 + 70, ry + 12, '#7f9aa6'); return; }
   R.ids.slice(ln.j * cols, ln.j * cols + cols).forEach((id, i) => {
    const it = V17.BY[id], x = X0 + i * (cw + gap), on = eq[R.k] === id;
    rect(x, ry, cw, 28, on ? '#3a3410' : '#14222c'); rect(x, ry, cw, 2, H.rarC(it)); if (on) rect(x, ry + 26, cw, 2, '#ffe14d');
    if (!(dr && dr.id === id && dr.moved)) H.drawIcon(id, x + 3, ry + 3, 18);
    const n = H.freeCount(id) + (on ? 1 : 0);
    if (it.sec === 'tape' || it.id === 'stick_reg' || it.b35 || ((V17.ST().inv || {})[id] || 0) > 1) textMini('x' + Math.max(0, n), x + cw / 2, ry + 21, '#cfe');
    T.items.push({ id, x, y: ry, w: cw, h: 28 });
    if (live) hit('TRAY ' + id, x, ry, cw, 28, () => {
     try { if (now() < H.swallow()) return; } catch (e) {}
     const cur = (H.eqOf(pid) || {})[R.k];
     if (cur === id) { H.unequip(pid, R.k); return; }
     const w = can(id); if (w && !/^NONE LEFT/.test(String(w))) { try { V17.toast(w, '#ff9a8a'); } catch (e) {} return; }
     H.equip(pid, id);
    }, (on ? 'TAKE OFF ' : 'EQUIP ') + it.n);
   });
  });
  if (live) {
   if (lines.length > vis) {
    const pgs = Math.ceil(lines.length / vis), pg = Math.floor(T.lp / vis) + 1;
    textMini(pg + '/' + pgs, L - 41, y + 27, '#8fe3f0');
    H.smallBtn('^', L - 52, y + 12, 21, 12, null, '#8fe3f0', false); hit('TRAY631 UP', L - 54, y + 10, 25, 16, () => { const q = LASTLP.get(PK) || [0, vis]; PG.set(PK, Math.max(0, q[0] - q[1])); }, 'PAGE UP');
    H.smallBtn('v', L - 27, y + 12, 21, 12, null, '#8fe3f0', false); hit('TRAY631 DOWN', L - 29, y + 10, 25, 16, () => { const q = LASTLP.get(PK) || [0, vis]; PG.set(PK, Math.min(60, q[0] + q[1])); }, 'PAGE DOWN');
   }
   const subs = KS.map(s2 => s2[0]), cur = subs.filter(s2 => eq[s2]);
   if (cur.length) H.smallBtn('TAKE OFF', L - 52, H0() - 30, 46, 11, () => { for (const s2 of subs) if ((H.eqOf(pid) || {})[s2]) H.unequip(pid, s2); }, '#ff9a8a', live);
   H.smallBtn('CLOSE', L - 52, H0() - 16, 46, 11, () => { H.close(); }, '#c9d6d9', live);
  }
  if (dr && dr.moved) H.drawIcon(dr.id, dr.x - 10, dr.y - 10, 20);
  T.x631 = 1;
  return true;
 }
 const H0 = () => { try { return H; } catch (e) { return 180; } };
 function hookTray2() {
  if (!Wn.SLOTS609 || typeof SLOTS609.tray !== 'function') return false;
  if (SLOTS609.tray.__x631b) return true;
  const T0 = SLOTS609.tray;
  const T1 = function (T, L, pid, live, Hh) {
   if (offTr() || !T || !KINDS[T.slot] || !Hh || typeof Hh !== 'object') return T0.apply(this, arguments);
   try { return myTray(T, L, pid, live, Hh); } catch (e) { fail('tray2', e); return T0.apply(this, arguments); }
  };
  for (const k of Object.keys(T0)) { try { T1[k] = T0[k]; } catch (e) {} }
  T1.__x631b = 1; T1.__x631 = 1; T1.__s612 = 1; SLOTS609.tray = T1;
  return true;
 }
 if (!hookTray2()) { let n = 0; const iv = setInterval(() => { if (hookTray2() || ++n > 40) clearInterval(iv); }, 250); }

 /* ================= 4) card-team lobby: re-register card teams once the Christmas players exist ================= */
 const offCt = () => !!(Wn.__rl_no631ctl || Wn.__rl_no631);
 let ctKey = '';
 function reRegCT(force) {
  if (offCt()) return;
  try {
   let k = '';
   try { const c = Wn.V22 && V22.st ? V22.st().cards : null; k = (c ? Object.keys(c).length : 0) + '|' + (Wn.PT612 ? JSON.stringify(PT612.st().c || {}).length : 0); } catch (e) {}
   if (!force && k === ctKey) return;
   ctKey = k;
   try { if (Wn.X631 && X631.buildPlayers) X631.buildPlayers(); } catch (e) {}
   try { if (Wn.V33 && V33.regAll) V33.regAll(); } catch (e) { fail('v33', e); }
   try { if (Wn.BCT612 && BCT612.reg) BCT612.reg(); } catch (e) { fail('bct', e); }
   LOG.ctReg = (LOG.ctReg | 0) + 1;
  } catch (e) { fail('ct', e); }
 }
 setTimeout(() => reRegCT(true), 0); setTimeout(() => reRegCT(true), 1500);
 setInterval(() => reRegCT(false), 2000);

 Wn.X631G5 = { LOG, CL, carCtx, reRegCT };
})();
