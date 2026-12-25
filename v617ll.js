/* v617ll.js - BAGGA LAX 1.6 B15 (Friday): UGLY SWEATER ONLINE + LOCKER LEAGUE LOBBY LEFT SIDE = THE OTHER LOBBIES.
 * 1) UGLY SWEATER ONLINE (kill __rl_no617sw)
 *  Ask (Charlie): the sweater (B13: pickable in the online UNIFORM picker) never showed in an online match and the other
 *   phone never saw it. Cause: v610 gameKits puts it on offline only, and the lobby payload only knew WHALE / CROWN.
 *  Fix (no server change, no new key): while you are in an online room (RLNET.code + lobby) with the sweater on, the existing
 *   fit pick (V445.pick / V446.wears for YOUR team) answers 'sweater', so the existing szn.rk15fit field in your card-team /
 *   lobby payload carries 'sweater' (v590b room sync, v590ll Locker League flow, its lost-patch re-send all agree). Match kits:
 *   your side wears it (v610 fitKit, unless a Ranked Uni is worn - same rule as offline); the opponent's rk15fit 'sweater'
 *   puts it on their side. Older clients only read 'whale' / 'crown' from that field: they show the team uniform.
 *   WHALE / CROWN: unchanged (they already rode in rk15fit).
 * 2) LOCKER LEAGUE LOBBY, LEFT SIDE (kill __rl_no617ll)
 *  Ask (Charlie): the left side should match the other mode lobbies. Now: the lobby's own top tab bar (DIMES, YARD SALE, LOCKER
 *   ROOM, PASS, WINTER, WEEKLY, CHIRPS, CLIPS, ?: v604 navBar, same handlers + badges; every tab comes back to this lobby),
 *   AUTO BEST / ALL OFF / UNIFORM bottom left and STATS / EDIT NAMES by the hero in the new chunky button style, the crew card
 *   in the top-left CREW slot (next to HELMET, regular size), the PLAYER CARD stays left of STICK. The old small buttons that
 *   the tabs replace (DIMES, YARD SALE, PASS, WEEKLY, LOCKER ROOM, CHIRP LOADOUT, the small EDIT NAMES / UNIFORM, the DOM
 *   AUTO BEST / TAKE OFF) are gone. The right panel is the same, drawn 16 px lower (under the tab bar), taps moved with it.
 *  How: the LL lobby is drawn twice into off-screen canvases (as is, and without its small left buttons); the left half comes
 *   from the 2nd, the right panel from the 1st, then the tabs / buttons on top. Only on the LL lobby itself (not the profile,
 *   search / versus, no-team page, a card close-up or a gear pop / tray: those draw exactly as before).
 * No item ids, storage keys or net messages change. Hunk: v604lobby.js exports its nav bar / button pieces (LOB604.NAV617).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.LL617) return;
 const L = Wn.LL617 = { err: [], frames: 0, sw: { mine: 0, opp: 0 } };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };

 /* ---------- 1) UGLY SWEATER ONLINE ---------- */
 const offS = () => !!(Wn.__rl_no617sw || Wn.__rl_v124gb || Wn.__rl_no610fit);
 const X6 = () => Wn.XMAS610 || null;
 const room = () => { try { const N = Wn.RLNET; return !!(N && N.code && N.lobby && N.lobby.state); } catch (e) { return false; } };
 const swOn = () => { try { return !!(X6() && X6().sweaterOn()); } catch (e) { return false; } };
 function myTid() {
  try { const N = RLNET, st = N.lobby.state, t = st[(N.side === 'h' ? 'h' : 'g') + 'team']; if (t) return t; } catch (e) {}
  try { if (typeof game !== 'undefined' && game && game.user) return game.user; } catch (e) {}
  return null;
 }
 const swOnline = () => !offS() && room() && swOn();
 L.swOnline = swOnline;
 try {
  const V5 = Wn.V445, V6 = Wn.V446;
  if (V5 && typeof V5.pick === 'function') { const p0 = V5.pick; V5.pick = function () { if (swOnline()) return 'sweater'; return p0.apply(this, arguments); }; }
  if (V6 && typeof V6.wears === 'function') { const w0 = V6.wears; V6.wears = function (tid) { if (swOnline() && tid && tid === myTid()) return true; return w0.apply(this, arguments); }; }
 } catch (e) { fail('wrap', e); }
 try {
  if (Wn.UNI21 && typeof UNI21.gameKits === 'function') {
   const gk0 = UNI21.gameKits;
   UNI21.gameKits = function (user, opp, userHome, mode, meta) {
    const r = gk0.apply(this, arguments);
    try {
     const onl = !!(meta && meta.online) || mode === 'online';
     if (!offS() && onl && Array.isArray(r) && X6() && X6().fitKit) {
      if (swOn() && r[0] && !r[0].rk15 && !/^rk15/.test(r[0].g27 || '')) { r[0] = X6().fitKit(r[0]); L.sw.mine++; }
      let f = null; try { const N = RLNET, d = N.lobby.state[(N.side === 'h' ? 'g' : 'h') + 'szn']; f = d && d.rk15fit; } catch (e) {}
      if (f === 'sweater' && r[1] && !r[1].rk15 && !/^rk15/.test(r[1].g27 || '')) { r[1] = X6().fitKit(r[1]); L.sw.opp++; }
     }
    } catch (e) { fail('gk', e); }
    return r;
   };
  }
 } catch (e) { fail('gkw', e); }

 /* ---------- 2) Locker League lobby left side ---------- */
 const offL = () => !!(Wn.__rl_no617ll || Wn.__rl_v124gb || Wn.__rl_no604lobby || !Wn.LOB604 || !LOB604.NAV617);
 const LLo = () => Wn.RK15LL || null;
 const css = D.createElement('style');
 css.textContent = 'body.ll617 #b590gear{display:none!important}';
 D.head.appendChild(css);
 let ocA = null, ocB = null;
 function oc(c) { const T = g.canvas; if (!c || c.width !== T.width || c.height !== T.height) { c = D.createElement('canvas'); c.width = T.width; c.height = T.height; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; return c; }
 function pass(c, fn) {
  const x = c.getContext('2d'), g0 = g, m = g0.getTransform();
  x.setTransform(m); x.imageSmoothingEnabled = false;
  g = x;
  try { fn(); } finally { g = g0; }
 }
 function eligible() {
  try {
   const LLx = LLo();
   if (offL() || !LLx || typeof GEAR17 === 'undefined' || !GEAR17 || !GEAR17.ll15 || screen !== 'gear17') return false;
   if (LLx.view || LLx.mode !== 'lobby' || LLx.anim || LLx.reveal) return false;
   if (Wn.__rl_no598lob) return false;
   if (lobby.card) return false;
   if (Wn.V17 && ((V17.pop && V17.pop()) || (V17.modal && V17.modal()) || (V17.tray && V17.tray()))) return false;
   if (D.getElementById('wt598')) return false;
   return true;
  } catch (e) { return false; }
 }
 const sure = {};
 let statsFn = null;
 const DG0 = Wn.drawGear17;
 if (typeof DG0 === 'function') Wn.drawGear17 = function () {
  if (!eligible()) { D.body.classList.remove('ll617'); return DG0.apply(this, arguments); }
  let n0 = 0; try { n0 = uiSpecs.length; } catch (e) {}
  try {
   ocA = oc(ocA); ocB = oc(ocB);
   // pass A: as is (the right panel comes from here)
   pass(ocA, () => DG0.apply(this, arguments));
   const A = uiSpecs.splice(n0);
   // pass B: without the small left buttons (v590ll extras); STATS captured (re-drawn in the new style)
   const k592 = Wn.__rl_no592lob, B0 = Wn.button; statsFn = null;
   Wn.__rl_no592lob = true;
   Wn.button = function (label, x, y, w, h, fn) { if (label === 'STATS') { statsFn = fn; return; } return B0.apply(this, arguments); };
   try { pass(ocB, () => DG0.apply(this, arguments)); } finally { Wn.__rl_no592lob = k592; Wn.button = B0; }
   const B = uiSpecs.splice(n0);
   const fa = A.find(s => /rk15FIND MATCH$|rk15BACK$/.test(s.key || '')), LX = fa ? Math.round(fa.x - 5) : Math.round(W * .6);
   // hits: left from B (minus the old team picker's 2nd row), right panel from A (16 lower)
   const DY = 16;
   for (const s of B) if (s.x < LX && !/\|CHINOS$|\|YARD SALE$|\|PASS$|\|WEEKLY$/.test(s.key)) uiSpecs.push(s);
   for (const s of A) if (s.x >= LX) { s.y += DY; uiSpecs.push(s); }
   // pixels
   g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
   const m = ocA.getContext('2d').getTransform(), sx = Math.round(m.a * LX + m.e), dy = Math.round(m.d * DY);
   const CW = g.canvas.width, CH = g.canvas.height;
   g.drawImage(ocB, 0, 0, sx, CH, 0, 0, sx, CH);
   g.drawImage(ocA, sx, 0, CW - sx, CH - dy, sx, dy, CW - sx, CH - dy);
   g.restore();
   rect(LX, 0, W - LX + 40, DY, '#05080b');
   const live = true, N = LOB604.NAV617;
   // the team picker (top centre) moves under the tab bar: its plate rows re-drawn 16 lower from pass B
   try {
    const pk = B.filter(s => s.x < LX && s.y < 16 && (/^(SWITCH CARD TEAM|rk15ct|rk15ua)/.test(s.label || '') || /\|(CT-1|CT1)$/.test(s.key || '')));
    let x0 = 1e9, x1 = -1e9, y1 = 0; for (const s of pk) { x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x + s.w); y1 = Math.max(y1, s.y + s.h); }
    if (pk.length && x1 > x0) {
     y1 = Math.min(30, y1);
     const a = Math.round(m.a * (x0 - 2) + m.e), b = Math.max(0, Math.round(m.d * 0 + m.f)), w = Math.round(m.a * (x1 - x0 + 4)), h = Math.round(m.d * y1);
     g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
     if (Wn.__rl_no642pk) g.drawImage(ocB, a, b, w, h, a, b + dy, w, h);
     else {
      // 1.6.2 (Charlie, Dec 9: D-pole head 'deforming at the top' in the Locker League lobby): copy ONLY the picker plates
      // (each button + its 2 px shadow), not their whole bounding box - the box also held the top of a long pole's head, which
      // was copied 16 px lower = a second, broken head. Kill: __rl_no642pk
      const rows = [];
      for (const s of pk) { let r = rows.find(q => Math.abs(q.y - s.y) <= 4); if (!r) rows.push(r = { y: s.y, xa: 1e9, xb: -1e9, ya: 1e9, yb: -1e9 }); r.xa = Math.min(r.xa, s.x); r.xb = Math.max(r.xb, s.x + s.w); r.ya = Math.min(r.ya, s.y); r.yb = Math.max(r.yb, s.y + s.h); }
      for (const r of rows) {   // each plate row: its own span (arrows + the name plate between them), 2 px shadow
       const ya = Math.max(0, r.ya - 1), yb = Math.min(30, r.yb + 2);
       if (yb <= ya) continue;
       const a2 = Math.round(m.a * (r.xa - 1) + m.e), b2 = Math.round(m.d * ya + m.f), w2 = Math.round(m.a * (r.xb - r.xa + 3)), h2 = Math.round(m.d * (yb - ya));
       if (w2 > 0 && h2 > 0) g.drawImage(ocB, a2, b2, w2, h2, a2, b2 + dy, w2, h2);
      }
     }
     g.restore();
     for (const s of pk) { const q = uiSpecs.indexOf(s); if (q >= 0) uiSpecs[q].y += DY; }
    }
   } catch (e) { fail('pick', e); }
   // tab bar (the lobby's own; each tab returns here)
   const t0 = uiSpecs.length;
   N.bar(live);
   for (let i = t0; i < uiSpecs.length; i++) { const s = uiSpecs[i], f = s.fn; s.fn = function () { try { const LLx = LLo(); if (LLx) LLx.extraBack = { t: Date.now(), tid: GEAR17 && GEAR17.tid }; } catch (e) {} return f.apply(this, arguments); }; }
   // bottom left: AUTO BEST / ALL OFF / UNIFORM; by the hero: STATS / EDIT NAMES
   const lw = W < 360 ? 52 : 60, M = 8, by = 121;
   const G581 = Wn.V581G, toast = (s, c) => { try { V17.toast(s, c); } catch (e) {} };
   const ab = () => { if (!G581 || !G581.autoBest) return; const n = G581.autoBest(G581.lobbyNow()); toast(n >= 0 ? 'AUTO BEST: ' + n + ' ITEMS ON' : 'PICK A TEAM FIRST', n >= 0 ? '#7dff7a' : '#ff9a8a'); };
   const ao = () => { if (!G581 || !G581.offTeam) return; const n = G581.offTeam(G581.lobbyNow()); toast(n >= 0 ? n + ' ITEMS BACK IN THE LOCKER' : 'PICK A TEAM FIRST', n >= 0 ? '#c9d6d9' : '#ff9a8a'); };
   const back = fn => { const f = function () { try { const LLx = LLo(); if (LLx) LLx.extraBack = { t: Date.now(), tid: GEAR17 && GEAR17.tid }; } catch (e) {} return fn(); }; f.direct = 1; return f; };
   N.armBtn('AUTO BEST', M, by, lw, 14, '#7dff7a', 'AUTO BEST', ab, live);
   N.armBtn('ALL OFF', M, by + 18, lw, 14, '#c9d6d9', 'ALL OFF', ao, live);
   N.armBtn('UNIFORM', M, by + 36, lw, 15, '#ffd23a', 'UNIFORM', back(() => { if (Wn.B590 && B590.openUnis) B590.openUnis(); }), live, 2);
   const hx = Math.round(LX * .48), stX = hx + 44, stW = Math.max(40, Math.min(50, LX - 24 - stX));
   if (statsFn) { const sf = statsFn; const f = () => sf(); f.direct = 1; N.armBtn('STATS', stX, 142, stW, 13, '#ffd23a', 'STATS', f, live); }
   if (Wn.ED31 && ED31.open && !Wn.__rl_no32ed) N.armBtn('EDIT NAMES', stX, 160, stW, 13, window.PRO749 && PRO749.nameCol ? PRO749.nameCol() : '#b9a8ff', 'EDIT NAMES', back(() => ED31.open()), live);
   // the crew card in the top-left CREW slot (regular lobby size), the player card next to STICK just under the tabs
   try {
    for (const s of uiSpecs) if (/\|CREWSLOT$/.test(s.key)) { s.x = 33; s.y = 17; s.w = 27; s.h = 40; }
    const b = cv.getBoundingClientRect(), k = b.width / W;
    const ce = D.getElementById('rk15cards-crew'); if (ce && ce.style.display !== 'none') { ce.style.left = Math.round(b.left + 35 * k) + 'px'; ce.style.top = Math.round(b.top + 19 * k) + 'px'; ce.style.transform = 'scale(1.3)'; ce.style.transformOrigin = '0 0'; }
    const me = D.getElementById('rk15cards'); if (me && me.style.display !== 'none') { me.style.top = Math.round(b.top + 21 * k) + 'px'; }
   } catch (e) { fail('cards', e); }
   D.body.classList.add('ll617');
   L.frames++;
  } catch (e) {
   fail('draw', e);
   try { uiSpecs.length = n0; } catch (x) {}
   D.body.classList.remove('ll617');
   return DG0.apply(this, arguments);
  }
 };
 // leaving the restyled lobby: the crew card's scale goes back
 setInterval(() => { try { if (!D.body.classList.contains('ll617') || !eligible()) { const ce = D.getElementById('rk15cards-crew'); if (ce && ce.style.transform) ce.style.transform = ''; if (!eligible()) D.body.classList.remove('ll617'); } } catch (e) {} }, 300);
})();
