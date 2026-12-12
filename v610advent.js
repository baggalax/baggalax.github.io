/* v610advent.js - BAGGA LAX 1.6 B10: ADVENT CALENDAR (Dec 1-25, closes Dec 26) + SANTA crew card (door 25).
 * Charlie (B10):
 *  - A small pixel advent calendar sits in the BOX LAX lobby (bottom of the right panel, under the record line - clear of
 *    every button at 667 / 852 / 874). It SHAKES and shows a red "!" while a pick is waiting. Tap = the calendar: 25 doors.
 *  - 1 pick per day from Dec 1; missed days stack (away 3 days = 3 picks). A pick opens ANY unopened door except 25;
 *    door 25 opens only on Dec 25 (or later, until the calendar closes on Dec 26).
 *  - Door 25 = SANTA (LEGENDARY crew card, defensive coordinator slot, legendary rarity colours): your players commit
 *    fewer penalties - 12 % of personal-foul calls on his team are waved off, never all of them (technical rule calls
 *    like crease / over-and-back are never waved off).
 *  - Doors 1-24: dimes, STOCKING / PRESENT packs (free to open in the shop), holiday cosmetics from the pack pool, early
 *    low-tier Winter Pass commons, and the advent-exclusive ELF SHOES (door 12). Nothing from high up the pass.
 *  - Date: v610packs' trusted date (server time from the Live-Ops fetch; offline = at most 1 day past the last server day,
 *    never backwards). Saved per account (rl_adv610 - an rl_ key, so account sync carries it).
 * 1.6 B12: the calendar is bought in the shop (v612xpk.js, Dec 1-25). Non-owners see it but get no picks (cal().lock).
 * Kill switches: __rl_no610 (all), __rl_no610adv (calendar), __rl_no610santa (the penalty effect only).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ADV610 || Wn.__rl_no610 || Wn.__rl_v124gb || !Wn.V17 || !V17.BY) return;
 const off = () => !!(Wn.__rl_no610 || Wn.__rl_v124gb || Wn.__rl_no610adv);
 const LOG = { err: 0, errs: [], opened: [], waved: 0, calls: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const lsGet = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsSet = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const STf = () => { try { return V17.ST(); } catch (e) { return null; } };
 const D = () => (Wn.W610 && W610.date) || null;

 /* ---------- SANTA crew ---------- */
 const SANTA = 'crew_dc_w610santa';
 if (!V17.BY[SANTA]) { const it = { id: SANTA, n: 'SANTA', sec: 'crew', crew: 'dc', slotName: 'DEFENSIVE COORDINATOR', rar: 2, art: 'crew', look610: 'santa610', b2504: 1, x610: 1, adv610: 1, outfit: 'RED SUIT, WHITE BEARD, BLACK BELT + GOLD BUCKLE, SANTA HAT', d: 'ADVENT CALENDAR (DOOR 25). DEFENSIVE COORDINATOR: DEFENSE, CHECKS + SLIDES. HIS PLAYERS COMMIT FEWER PENALTIES (ABOUT 12% OF FOUL CALLS WAVED OFF). RED SUIT, WHITE BEARD, SANTA HAT.' }; V17.BY[SANTA] = it; V17.I.push(it); }
 const PEN_CUT = .12;
 function santaSide(side) {   // side 'U' = your team (g17.L[0]), 'C' = the CPU (L[1])
  try { const G = game; if (!G || !G.g17 || !G.g17.L) return false; if (Wn.V232 && V232.crewOff && V232.crewOff(G)) return false; const L = G.g17.L[side === 'U' ? 0 : 1]; return !!(L && L.crew && (L.crew.dc === SANTA || side === 'U' && L.crew.dc != null && ((STf() || {}).crew || {}).dc === SANTA)); } catch (e) { return false; }   // 1.6 B11: g17 crews hold RARITIES, not ids - your hired card is in the save
 }
 try {
  const FC0 = Wn.foulCall;
  if (typeof FC0 === 'function') Wn.foulCall = function (label, sub, side, whoP, opts) {
   try {
    if (!Wn.__rl_no610santa && !Wn.__rl_no610 && !(opts && opts.tech) && (side === 'U' || side === 'C') && santaSide(side) && typeof game !== 'undefined' && game && !game.tutorial) {
     LOG.calls++;
     if (Math.random() < PEN_CUT) { LOG.waved++; return false; }   // Santa's list: the ref lets this one go
    }
   } catch (e) { fail('foul', e); }
   return FC0.apply(this, arguments);
  };
 } catch (e) { fail('wrapFoul', e); }

 /* ---------- doors ---------- */
 const DOORS = {
  1: { c: 10 }, 2: { i: 'tape_w610candy' }, 3: { p: 'st610' }, 4: { c: 15 }, 5: { i: 'collar_w610evergreen' }, 6: { early: 0 },
  7: { c: 10 }, 8: { p: 'pr610' }, 9: { i: 'cleats_w610plow' }, 10: { c: 20 }, 11: { early: 1 }, 12: { i: 'cleats_w610elf' },
  13: { p: 'st610' }, 14: { i: 'tape_w610tinsel' }, 15: { c: 15 }, 16: { i: 'collar_w610frost' }, 17: { early: 2 }, 18: { p: 'pr610' },
  19: { c: 25 }, 20: { i: 'cleats_w610ice' }, 21: { p: 'st610' }, 22: { i: 'stick_w610tinsel' }, 23: { c: 30 }, 24: { p: 'pr610' }, 25: { i: SANTA }
 };
 const EARLY_DEF = ['stick_w601sp_cherry', 'cleats_w601kick_red', 'cleats_w601buzz'];   // Winter Pass levels 1 / 6 / 11 (commons)
 function earlyId(k) { try { const L = (Wn.W610 && W610.early && W610.early()) || []; const c = L.filter(id => V17.BY[id] && (V17.BY[id].rar | 0) === 0); if (c[k]) return c[k]; } catch (e) {} return EARLY_DEF[k] || EARLY_DEF[0]; }
 function label(n) { const d = DOORS[n]; if (!d) return '?'; if (d.c) return d.c + ' DIMES'; if (d.p) return V17.PACKS[d.p] ? V17.PACKS[d.p].n : 'PACK'; const id = d.i || earlyId(d.early); return V17.BY[id] ? V17.BY[id].n : id; }
 function iconOf(n) { const d = DOORS[n]; try { if (d.c) return V17.iconUrl ? null : null; if (d.p) return V17.packUrl(d.p); return V17.iconUrl(d.i || earlyId(d.early)); } catch (e) { return null; } }

 /* ---------- state ---------- */
 function cal() {   // { open, day, picks, year, live } from the trusted date
  const dd = D(); if (!dd) return null;
  const n = dd.today(), t = dd.dateOf(n);
  let S = lsGet('adv610', null);
  if (!S || S.y !== t.y) S = { y: t.y, open: {} };
  const dec = t.m === 12, day = dec ? t.d : 0, live = dec && t.d <= 25;
  const earned = live ? Math.min(25, day) : 0, used = Object.keys(S.open).length;
  let lock = false; try { lock = !!(Wn.ADV612 && ADV612.locked()); } catch (e) {}   // 1.6 B12: bought in the shop (v612xpk); non-owners get no picks
  return { S, day, live, lock, picks: lock ? 0 : Math.max(0, earned - used), y: t.y, m: t.m, closed: dec && t.d >= 26 };
 }
 function grantDoor(n) {
  const d = DOORS[n], st = STf(); if (!d || !st) return '';
  if (d.c) { st.chinos = (st.chinos | 0) + d.c; return d.c + ' DIMES'; }
  if (d.p) { st.freePacks = st.freePacks || {}; st.freePacks[d.p] = (st.freePacks[d.p] || 0) + 1; return (V17.PACKS[d.p] ? V17.PACKS[d.p].n : d.p) + ' - OPEN IT FREE IN THE SHOP'; }
  const id = d.i || earlyId(d.early);
  if (id === SANTA) { st.inv = st.inv || {}; st.inv[SANTA] = Math.max(1, st.inv[SANTA] | 0); return 'SANTA - LEGENDARY CREW (EQUIP HIM IN TEAM CREW)'; }
  V17.grant(id, 1); return V17.BY[id] ? V17.BY[id].n : id;
 }
 function openDoor(n) {
  const C = cal(); if (!C || !C.live) { toast('THE ADVENT CALENDAR IS CLOSED'); return false; }
  if (C.S.open[n]) return false;
  if (C.lock) { toast('GET THE ADVENT CALENDAR IN THE SHOP TO OPEN DOORS'); return false; }
  if (C.picks <= 0) { toast('NO PICKS LEFT - A NEW ONE TOMORROW'); return false; }
  if (n === 25 && C.day < 25) { toast('DOOR 25 OPENS ON DECEMBER 25'); return false; }
  if (n !== 25 && !(n >= 1 && n <= 24)) return false;
  const what = grantDoor(n);
  C.S.open[n] = Date.now(); lsSet('adv610', C.S);
  try { V17.save(); } catch (e) {}
  LOG.opened.push([n, what]);
  LAST.n = n; LAST.what = what;
  if (!document.querySelector('.adv610')) toast('DOOR ' + n + ': ' + what, '#7dff7a');   // the open calendar shows it itself
  return true;
 }
 const LAST = { n: 0, what: '' };
 const toast = (s, c) => { try { V17.toast(s, c || '#ff9a8a'); } catch (e) {} };

 /* ---------- the calendar popup ---------- */
 const ORDER = [7, 18, 3, 22, 11, 14, 1, 20, 9, 16, 24, 5, 25, 12, 2, 10, 21, 6, 17, 13, 4, 15, 23, 8, 19];   // doors scattered like a real calendar, 25 in the middle
 function css() {
  if (document.getElementById('adv610css')) return;
  const s = document.createElement('style'); s.id = 'adv610css';
  s.textContent = '.adv610{position:fixed;inset:0;z-index:63;background:rgba(0,0,0,.74);display:flex;align-items:center;justify-content:center}' +
   '.adv610 .bx{font:bold 11px/1.25 ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;position:relative;background:#1b3a2a;border:3px solid #c8202a;box-shadow:0 0 0 3px #000,0 0 0 6px #ffcc33,0 0 22px rgba(255,204,51,.35);padding:16px 12px 10px;max-width:96vw;max-height:94vh;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:6px;font-family:inherit;' +
    'background-image:radial-gradient(#ffffff 1px,transparent 1.5px),radial-gradient(#ffffff 1px,transparent 1.5px);background-size:22px 22px,31px 31px;background-position:0 0,11px 7px;background-color:#1b3a2a}' +
   '.adv610 .bx::before{content:"";position:absolute;left:0;right:0;top:0;height:7px;background:repeating-linear-gradient(90deg,#f4f4f4 0 9px,#e6eef4 9px 14px);border-bottom:2px solid #000}' +
   '.adv610 .tt{color:#ffcc33;font-size:15px;letter-spacing:2px;text-shadow:2px 2px 0 #000}.adv610 .st{color:#e8f2ff;font-size:8px;text-align:center;text-shadow:1px 1px 0 #000}' +
   '.adv610 .pk{color:#fff;background:#c8202a;border:2px solid #000;padding:2px 8px;font-size:10px}' +
   '.adv610 .gr{display:grid;grid-template-columns:repeat(5,46px);gap:5px}' +
   '.adv610 .dr{position:relative;width:46px;height:40px;border:2px solid #000;font-family:inherit;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#ffcc33;font-size:13px;text-shadow:1px 1px 0 #000;box-shadow:inset 0 0 0 2px rgba(255,255,255,.18)}' +
   '.adv610 .dr.r{background:#c8202a}.adv610 .dr.g{background:#1f7a32}.adv610 .dr.b{background:#2a55a8}' +
   '.adv610 .dr::before{content:"";position:absolute;left:7px;right:7px;top:4px;height:9px;background:repeating-linear-gradient(rgba(0,0,0,.55) 0 2px,transparent 2px 4px)}.adv610 .dr::after{content:"";position:absolute;right:4px;top:46%;width:3px;height:9px;background:#d8dde0;border:1px solid #000}.adv610 .dr:not(.op):not(.d25){align-items:flex-end;padding-bottom:3px}' +
   '.adv610 .dr.op{background:#0f1a22;cursor:default;flex-direction:column;gap:1px;font-size:5px;color:#c9d6d9;text-shadow:none;line-height:6px;text-align:center}.adv610 .dr.op::after,.adv610 .dr.op::before{display:none}.adv610 .dr.d25::before{left:5px;right:5px;top:3px;height:5px}.adv610 .dr.d25{padding-top:8px;line-height:8px}.adv610 .dr.d25::after{top:4px;height:6px}' +
   '.adv610 .dr.op img{width:18px;height:18px;image-rendering:pixelated}.adv610 .dr.op b{color:#ffcc33;font-size:7px}.adv610 .dr.op i{font-style:normal;color:#7dff7a;font-size:11px}.adv610 .dr.op span{display:block;max-width:44px;white-space:normal;word-break:break-word}' +
   '.adv610 .got{color:#0b1a20;background:#7dff7a;border:2px solid #000;padding:2px 8px;font-size:9px;text-align:center;max-width:280px}' +
   '.adv610 .dr.d25{background:linear-gradient(#ffe48a,#d9a91c);color:#7a1010;font-size:7px;flex-direction:column}.adv610 .dr.d25 b{font-size:13px}.adv610 .dr.lk{opacity:.6;cursor:default}' +
   '.adv610 .dr.can{animation:adv610w 1.6s infinite}@keyframes adv610w{0%,100%{transform:none}50%{transform:translateY(-1px)}}' +
   '.adv610 .dr.pop{animation:adv610o .35s ease-out}@keyframes adv610o{0%{transform:perspective(80px) rotateY(0)}60%{transform:perspective(80px) rotateY(-70deg)}100%{transform:none}}' +
   '@media (max-height:400px){.adv610 .bx{padding:11px 10px 6px;gap:4px}.adv610 .dr{height:31px}.adv610 .dr::before{height:7px;top:3px}.adv610 .dr::after{height:7px}.adv610 .gr{gap:4px}.adv610 .tt{font-size:13px}.adv610 .dr.op img{width:14px;height:14px}.adv610 .dr.op span{font-size:5px}}' +
   '.adv610 button.ok{font-family:inherit;font-size:11px;padding:5px 14px;border:2px solid #000;background:#ffcc33;color:#0b1a20;cursor:pointer}';
  document.head.appendChild(s);
 }
 function close() { const m = document.querySelector('.adv610'); if (m) m.remove(); }
 function open(pop) {
  css(); close();
  const C = cal(); if (!C) return;
  const cells = ORDER.map((n, i) => {
   const o = C.S.open[n];
   if (o) {
    let im = ''; const u = iconOf(n); if (u) im = '<img alt="" src="' + u + '">';
    return '<button type="button" class="dr op' + (pop === n ? ' pop' : '') + '" data-n="' + n + '" aria-label="DOOR ' + n + ' (OPEN): ' + esc(label(n)) + '"><b>' + n + '</b>' + (im || '<i>' + (DOORS[n].c || '') + '</i>') + '<span>' + esc(DOORS[n].c ? 'DIMES' : label(n)) + '</span></button>';
   }
   const lock = n === 25 && C.day < 25, can = C.live && C.picks > 0 && !lock;
   if (n === 25) return '<button type="button" class="dr d25' + (lock ? ' lk' : can ? ' can' : '') + '" data-n="25" aria-label="DOOR 25' + (lock ? ' (OPENS DEC 25)' : '') + '"><b>25</b>' + (lock ? 'DEC 25' : 'OPEN ME') + '</button>';
   return '<button type="button" class="dr ' + 'rgb'[i % 3] + (can ? ' can' : '') + '" data-n="' + n + '" aria-label="DOOR ' + n + '">' + n + '</button>';
  });
  const m = document.createElement('div'); m.className = 'adv610';
  try { const pn = document.getElementById('panel'); if (pn) m.style.fontFamily = getComputedStyle(pn).fontFamily; } catch (e) {}
  const sub = C.lock && C.live ? 'GET IT IN THE SHOP TO OPEN THE DOORS' : !C.live ?(C.closed ? 'CLOSED FOR THE YEAR - SEE YOU NEXT DECEMBER' : 'OPENS DECEMBER 1') : C.day >= 25 ? 'MERRY CHRISTMAS! DOOR 25 IS OPEN TODAY' : '1 NEW PICK EVERY DAY - MISSED DAYS STACK - DOOR 25 ON DEC 25';
  const got = pop && LAST.n === pop ? '<div class="got">DOOR ' + pop + ': ' + esc(LAST.what) + '</div>' : '';
  m.innerHTML = '<div class="bx"><div class="tt">ADVENT CALENDAR</div><div class="st">' + sub + '</div>' + got + '<div class="pk">' + (C.lock && C.live ? 'LOCKED' : C.live ? 'PICKS: ' + C.picks : 'DEC ' + C.y) + '</div><div class="gr">' + cells.join('') + '</div>' + (C.lock && C.live ? '<button type="button" class="ok" data-shop="1">GO TO SHOP</button>' : '') + '<button type="button" class="ok" data-x="1">CLOSE</button></div>';
  m.addEventListener('click', ev => {
   if (ev.target.closest('[data-shop]')) { close(); try { ADV612.goShop(); } catch (e) {} return; }
   const d = ev.target.closest('.dr');
   if (d && !d.classList.contains('op')) { const n = +d.dataset.n; if (openDoor(n)) open(n); return; }
   if (ev.target.closest('[data-x]') || ev.target === m) close();
  });
  document.body.appendChild(m);
 }

 /* ---------- the lobby graphic (box lobby) ---------- */
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 function boxLobby() { try { return SCR() === 'menu' && !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()) && !(document.getElementById('panel') && document.getElementById('panel').offsetParent) && !document.querySelector('.adv610,.pv602,.cp600,.x610pop') && (Wn.__rl_no646adv || !((typeof lobby !== 'undefined' && lobby && lobby.card) || (Wn.V17 && V17.pop && V17.pop()))); }   /* 1.6.2 Dec 10: not over a player's STATS card / a popup (kill __rl_no646adv) */ catch (e) { return false; } }
 let CC = { t: 0, c: null };
 const calC = () => { const t = performance.now(); if (t - CC.t > 1000) CC = { t, c: cal() }; return CC.c; };
 function spot() {   // under the record line of the right panel, left-aligned with the TEAMS + RATINGS button
  try { const u = uiSpecs.find(s => /TEAMS \+ RATINGS/.test(s.label || '')); if (u) return { x: Math.round(u.x) + 1, y: Math.round(u.y + u.h) + 13 }; } catch (e) {}
  return { x: Math.round(W * .585), y: 156 };
 }
 function drawCal() {
  const C = calC(); if (!C || !C.live) return;
  const p = spot(), t = performance.now() / 1000, ready = C.picks > 0;
  const sh = ready && (t % 1.6) < .5 ? Math.round(Math.sin(t * 40) * 1.5) : 0;
  const x = p.x + sh, y = p.y, w = 24, h = 19;
  rect(x + 1, y + 2, w, h, 'rgba(0,0,0,.45)');
  rect(x, y, w, h, '#000');
  rect(x + 1, y + 1, w - 2, h - 2, '#1f7a32');
  rect(x + 1, y + 1, w - 2, 4, '#c8202a'); rect(x + 1, y + 1, w - 2, 1, '#f4f4f4');   // red header with a snow line
  rect(x + 5, y - 1, 2, 3, '#ffcc33'); rect(x + w - 7, y - 1, 2, 3, '#ffcc33');       // rings
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const n = r * 5 + c; const op = C.S.open[n + 1]; rect(x + 2 + c * 4, y + 6 + r * 4, 3, 3, op ? '#0f1a22' : (n % 3 === 0 ? '#ffcc33' : n % 3 === 1 ? '#f4f4f4' : '#e8262b')); }
  try { text('ADVENT', x + w + 5, y + 3, 1, '#ffe14d', 'left', '#000'); text(C.live ? (ready ? C.picks + ' PICK' + (C.picks > 1 ? 'S' : '') : 'DEC ' + C.day) : '', x + w + 5, y + 11, 1, ready ? '#ffffff' : '#9fb2bd', 'left', '#000'); } catch (e) {}
  if (ready) { const bx = x + w - 7, by = y - 5, pul = Math.floor(t * 4) % 2; rect(bx - 1, by, 9, 9, '#000'); rect(bx, by + 1, 7, 7, pul ? '#ff3b2e' : '#e8262b'); rect(bx + 3, by + 2, 1, 3, '#ffffff'); rect(bx + 3, by + 6, 1, 1, '#ffffff'); }
  hit('ADV610', x - 2, y - 5, w + 34, h + 7, () => open(), 'ADVENT CALENDAR');
 }
 try {
  const RD0 = Wn.render;
  Wn.render = function () {
   const r = RD0.apply(this, arguments);
   try { if (!off() && boxLobby()) { g.save(); try { g.setTransform(RR, 0, 0, RR, 0, 0); drawCal(); } finally { g.restore(); } } } catch (e) { fail('draw', e); }
   return r;
  };
 } catch (e) { fail('wrapR', e); }
 Wn.ADV610 = { LOG, DOORS, SANTA, cal, open, openDoor, close, label, earlyId, PEN_CUT, spot };
})();
