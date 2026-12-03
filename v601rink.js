/* v601rink.js - BAGGA LAX 1.6 B1: BOX LAX RINK + 5 ON 5 (box games only). Charlie approved: smaller rink that fits the
 * whole screen (no panning), normal-size players, smaller nets + creases, boards, same HUD + clocks; 5 skaters + goalie.
 * HOW: game.js field sizes (FL, GX, DGX, MIDX, ENDX, CREASE, MOUTH, PING_R, GCX, RL_R, RL_L, J6_R) are now `let`.
 *   geo(true) switches them to the box rink for a box game (x scaled by k = rink / 520, y unchanged), and scales IN PLACE the
 *   few tables game.js / add-ons build once at load (SPOTS, CPU_SPOTS, SETS, EMO, PM_START(S), GZ, FO131 wings, SAG17,
 *   GLV, v28 crease edge, v515ovb lines). geo(false) puts every value and table back exactly (originals are kept, not
 *   recomputed), so other modes are byte-for-byte the 1.5 values. Any newGame that is not a box game switches back first.
 *   Audit of load-time caches: /mnt/user-data/outputs/box_rink_audit.txt (acorn walk of all 330 loaded files).
 * 5 ON 5: after every routine that builds a full team (setupPossession, liveFromFaceoff, startCpuAnim, startFaceoff,
 *   startDefense, liveClear) one skater per team is taken off with the game's own removePlayer (so penalties still work:
 *   5 on 4 when someone sits). The far end keeps only the goalie (all 5 skaters play at the ball).
 * RINK: camera locked so the whole rink is on screen (no panning), boards with rounded corners, center line + dot, no
 *   restraining lines; drawGoal draws the smaller net/crease from MOUTH/CREASE. HUD, clocks and banners unchanged.
 * Offline quick games only (online box is not in this build). Kill switch: window.__rl_no601rink = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601rink_loaded) return;
 Wn.__rl_v601rink_loaded = 1;
 const off = () => !!(Wn.__rl_no601rink || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, on: 0, offs: 0, cuts: 0, k: 1, ev: [] };
 const lg = o => { LOG.ev.push(o); if (LOG.ev.length > 60) LOG.ev.shift(); };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 6) try { console.warn('v601rink', w, e); } catch (x) {} };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const isBox = G => !!(G && G.box601);

 /* ---------------- geometry ---------------- */
 const N = { FL: 520, GX: 484, DGX: 36, MIDX: 260, ENDX: 515, CREASE: 15, MOUTH: 8, PING_R: 22.5, GCX: 488, RL_R: 334, RL_L: 186, J6_R: 15.1, FT: 32, FB: 170, CY: 101 };
 const DY = -10;   // box: no sponsor strip, the rink moves up 10 px; the freed bottom holds the benches behind the glass
 let BOXON = false, K = 1;
 // in-place tables: [getter, kind]; 'pts' = array of [x,y]; 'set' = object of pts arrays; custom fns for objects
 const TABLES = [];
 const saved = new Map();          // table object -> deep copy of its original
 function T(name) { try { return (0, eval)(name); } catch (e) { return undefined; } }
 function regTables() {
  TABLES.length = 0;
  const add = (name, kind) => { const o = T(name); if (o && typeof o === 'object') TABLES.push({ name: name, o: o, kind: kind }); };
  add('SPOTS', 'pts'); add('CPU_SPOTS', 'pts'); add('SETS', 'set'); add('EMO', 'set'); add('PM_START', 'pts'); add('PM_STARTS', 'set');
  add('GZ', 'xkeys:x0,x1'); add('FO131', 'xkeys:wingL,wingR'); add('SAG17', 'sag'); add('GLV', 'glv');
  for (const t of TABLES) if (!saved.has(t.o)) saved.set(t.o, JSON.parse(JSON.stringify(t.o)));
 }
 const sx = x => Math.round(x * K * 10) / 10;
 function scalePts(arr) { for (const q of arr) if (Array.isArray(q) && typeof q[0] === 'number') { q[0] = sx(q[0]); if (typeof q[1] === 'number') q[1] += DY; } }
 function restore(o, orig) {
  if (Array.isArray(o)) { for (let i = 0; i < orig.length; i++) { if (Array.isArray(orig[i])) { o[i] = o[i] || []; restore(o[i], orig[i]); } else o[i] = orig[i]; } return; }
  for (const k in orig) { if (orig[k] && typeof orig[k] === 'object') { if (!o[k]) o[k] = Array.isArray(orig[k]) ? [] : {}; restore(o[k], orig[k]); } else o[k] = orig[k]; }
 }
 function applyTables(box) {
  for (const t of TABLES) restore(t.o, saved.get(t.o));   // always start from the 1.5 originals
  if (!box) { try { if (Wn.V515OVB && V515OVB.lines) V515OVB.lines(MIDX, RL_R, RL_L); } catch (e) {} return; }
  const done = new Set();                                   // shared arrays (PM_STARTS['MAN-UP'] = EMO['3-3 EMO']) scale once
  const sc = a => { if (Array.isArray(a) && !done.has(a)) { done.add(a); scalePts(a); } };
  for (const t of TABLES) {
   const orig = saved.get(t.o);
   if (t.kind === 'pts') sc(t.o);
   else if (t.kind === 'set') { for (const k in t.o) sc(t.o[k]); }
   else if (t.kind.startsWith('xkeys:')) { for (const k of t.kind.slice(6).split(',')) t.o[k] = sx(orig[k]); if (t.o === T('GZ')) { t.o.y0 = orig.y0 + DY; t.o.y1 = orig.y1 + DY; } }
   else if (t.kind === 'sag') { t.o.top = sx(orig.top); t.o.xMin = sx(orig.xMin); if (Array.isArray(orig.xAt)) t.o.xAt = [sx(orig.xAt[0]), orig.xAt[1] + DY]; }
   else if (t.kind === 'glv') { t.o.r = CREASE + 13; t.o.inCrease = CREASE; }
  }
  // REAL BOX SETS: every offense set becomes the box 2-2-1 (point, two wings, two creasemen; 6th spot = spare)
  try {
   const S = T('SETS'), BS = () => [[GX - 96, CY], [GX - 64, CY - 40], [GX - 64, CY + 40], [GX - 20, CY - 30], [GX - 20, CY + 30], [GX - 34, CY]];
   if (S) for (const k in S) if (Array.isArray(S[k])) { const b = BS(); for (let i = 0; i < S[k].length && i < b.length; i++) { S[k][i][0] = b[i][0]; S[k][i][1] = b[i][1]; } }
  } catch (e) { fail('sets', e); }
 }
 function setLets(v) {
  FL = v.FL; FT = v.FT; FB = v.FB; CY = v.CY; GX = v.GX; DGX = v.DGX; MIDX = v.MIDX; ENDX = v.ENDX; CREASE = v.CREASE; MOUTH = v.MOUTH; PING_R = v.PING_R; GCX = v.GCX; RL_R = v.RL_R; RL_L = v.RL_L; J6_R = v.J6_R;
 }
 function rinkLen() { // fits the narrowest screen in use, same rule every game: whole rink + boards on screen
  const w = typeof W === 'number' ? W : 380;
  try { if (Wn.BOX603RINK && Wn.BOX603RINK.on()) return Wn.BOX603RINK.len(w); } catch (e) { fail('b6len', e); }   // B6: v603boxrink (flush left + right button column)
  if (Wn.__rl_no602wide) return Math.max(276, Math.min(352, Math.floor((w - 44) / 2) * 2));
  return Math.max(276, Math.min(388, Math.floor((w - 12) / 2) * 2));   // B5 (Charlie): wider, nearly edge to edge (6 px stands each side)
 }
 function geo(box) {
  if (box && !BOXON) {
   if (!TABLES.length) regTables();
   const L = rinkLen(); K = L / 520;
   const v = { FL: L, GX: Math.round(484 * K), DGX: Math.round(36 * K), MIDX: L / 2, ENDX: L - 5, CREASE: 10, MOUTH: 6 };   // Charlie: the smaller box crease (~10 px)
   v.FT = N.FT + DY; v.FB = N.FB + DY; v.CY = N.CY + DY; v.PING_R = v.CREASE * 1.5; v.GCX = v.GX + 3; v.RL_R = Math.round(334 * K); v.RL_L = Math.round(186 * K); v.J6_R = v.CREASE + .1;
   setLets(v); BOXON = true; applyTables(true); LOG.on++; LOG.k = K; lg({ ev: 'box', L: L, W: typeof W === 'number' ? W : null });
  } else if (!box && BOXON) {
   setLets(N); BOXON = false; K = 1; applyTables(false); LOG.offs++; lg({ ev: 'field' });
  }
 }

 /* ---------------- box game start / stop ---------------- */
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, userHome, meta) {
   const box = !off() && !!(meta && meta.box601);
   try { geo(box); } catch (e) { fail('geo', e); }
   const r = NG0.apply(this, arguments);
   try {
    const G = G0();
    if (G) { G.box601 = box || undefined; if (box) { G.night = true; camLock(); } }   // box = always the arena lights (night lighting)
   } catch (e) { fail('ng', e); }
   return r;
  };
 } catch (e) { fail('wrapNG', e); }
 // never leave the box rink on outside a box game (menus, other modes, a box game that ended)
 function guard() {
  try {
   const G = G0();
   if (BOXON && !isBox(G)) geo(false);
   if (!BOXON && isBox(G) && !off()) geo(true);
  } catch (e) { fail('guard', e); }
 }
 function camLock() { try { camX = Wn.BOX603RINK && Wn.BOX603RINK.on() ? Wn.BOX603RINK.cam() : Math.round((FL - W) / 2); } catch (e) {} }   // B6 hook

 /* ---------------- 5 on 5 ---------------- */
 const skaters = (G, team) => G.players.filter(p => p.team === team && !p.gk && p.role !== 'G');
 // the game's own logic is 6 a side (+ top-ups when someone is missing); box keeps 5 a side, minus the man in the box
 // on a penalty. 'O' = the user's team, 'D' = the CPU team (live + defense screens alike).
 function capOf(G, team) { const pen = G.pen && !G.pen.over ? G.pen.side : null; return 5 - (team === 'O' && pen === 'U' ? 1 : team === 'D' && pen === 'C' ? 1 : 0); }
 function cut(G) {
  if (!isBox(G) || !Array.isArray(G.players)) return;
  try { if (Wn.BOX603F && !Wn.__rl_no603flow) Wn.BOX603F.farToNear(G); } catch (e) { fail('b6far', e); }   // B6: far skaters stay on where they stand (v603boxflow)
  const gk = q => q && (q.role === 'G' || q.pos === 'G' || q.gk);
  for (const [team, fk] of [['O', 'farU'], ['D', 'farC']]) {
   const cap = capOf(G, team);
   // box has no far-end skaters (no offsides): a far skater leaves, and v440md brings a man on from the bench box
   // (near the center line) when the team is short = a box line change. The far goalie stays.
   if ((G[fk] || []).some(q => !gk(q))) { const nf = G[fk].filter(gk); LOG.cuts += G[fk].length - nf.length; G[fk] = nf; }
   let near = skaters(G, team), far = [], n = 0;
   while (near.length + far.length > cap && n++ < 4) {
    if (far.length) { const v = far[far.length - 1]; G[fk] = G[fk].filter(q => q !== v); far = far.slice(0, -1); LOG.cuts++; continue; }
    const busy = p => p === G.carrier || p === G.ctrl || p === G.dcar || p === G.dctl || p.fo || p.fo131 || p.down > 0;
    const cand = near.filter(p => !busy(p)).sort((a, b) => (b.role === 'A' || b.role === 'D' ? 1 : 0) - (a.role === 'A' || a.role === 'D' ? 1 : 0) || (b.idx | 0) - (a.idx | 0));
    const v = cand[0]; if (!v) break;
    const bx = G.boxed;
    try { removePlayer(v); } catch (e) { G.players = G.players.filter(p => p !== v); }
    G.boxed = bx;                                // not a penalty
    LOG.cuts++; near = skaters(G, team);
   }
  }
 }
 for (const fn of ['setupPossession', 'liveFromFaceoff', 'startCpuAnim', 'startFaceoff', 'startDefense', 'liveClear']) {
  try {
   const f0 = Wn[fn];
   if (typeof f0 !== 'function') continue;
   Wn[fn] = function () { guard(); const r = f0.apply(this, arguments); try { if (!off()) cut(G0()); } catch (e) { fail('cut', e); } return r; };
  } catch (e) { fail('wrap ' + fn, e); }
 }
 try {
  const FI0 = Wn.farInit;
  if (typeof FI0 === 'function') Wn.farInit = function () { const r = FI0.apply(this, arguments); try { if (!off()) cut(G0()); } catch (e) { fail('far', e); } return r; };
 } catch (e) { fail('wrapFar', e); }

 // field transition rules (3 back / 3 riders, offsides) do not exist in box: trn193 stays off in box games
 try { const O0 = Wn.on193; if (typeof O0 === 'function') Wn.on193 = function (G) { if (!off() && isBox(G || G0())) return false; return O0.apply(this, arguments); }; } catch (e) { fail('on193', e); }

 // benches OUTSIDE the box: the bench sits below the bottom boards (H - 1 as always); a glass pane is drawn over the
 // bench zone so players + coaches read as sitting behind the glass.
 try {
  const DB0 = Wn.drawBench;
  if (typeof DB0 === 'function') Wn.drawBench = function () {
   const r = DB0.apply(this, arguments);
   try {
    if (!off() && isBox(G0())) {
     const y0 = FB + 5, h = H - y0;
     rect(-40, y0, FL + 80, h, 'rgba(185,225,255,.13)');
     rect(-40, y0, FL + 80, 1, 'rgba(255,255,255,.55)');
     for (let x = 6; x < FL; x += 26) { rect(x, y0, 1, h, 'rgba(220,235,245,.35)'); px(x + 3, y0 + 2, 'rgba(255,255,255,.6)'); px(x + 4, y0 + 3, 'rgba(255,255,255,.45)'); }
    }
   } catch (e) { fail('bench', e); }
   return r;
  };
 } catch (e) { fail('wrapBench', e); }

 // ---- JUMBOTRON: centre-hung, 360-style, small. The score / period / game clock / shot clock move from the top HUD bar
 // onto it; every HUD button stays where it is. Goes see-through when a player is under it.
 let jbHide = false;
 try {
  const TX0 = Wn.text, HUD0 = Wn.drawHUD;
  if (typeof HUD0 === 'function' && typeof TX0 === 'function') {
   Wn.drawHUD = function () {
    const G = G0();
    if (off() || !isBox(G) || G.brave) return HUD0.apply(this, arguments);
    const tx = Wn.text;
    Wn.text = function (s, x, y, sz) {
     try {
      const str = String(s);
      if (y === 3 && sz === 2 && (str === String(G.score[0]) || str === String(G.score[1]))) return;        // team scores
      if (y === 3 && sz === 1 && Math.abs(x - W / 2) < 2 && /\d:\d\d|SUDDEN/.test(str)) return;              // period + clock
      if (/^SHOT :/.test(str)) return;                                                                        // shot clock
      if (Math.abs(x - W / 2) < 40 && y <= 12 && typeof DIFF_NAMES !== 'undefined' && DIFF_NAMES.some(d => str.indexOf(d) === 0)) return;   // level word under the jumbotron
     } catch (e) {}
     return tx.apply(this, arguments);
    };
    try { return HUD0.apply(this, arguments); } finally { Wn.text = tx; try { jumbo(G); } catch (e) { fail('jumbo', e); } }
   };
  }
 } catch (e) { fail('wrapHUD', e); }
 function jumbo(G) {   // at the very top, in the HUD bar's centre (never over the floor); compact 2-line readout
  if (!G || !G.score) return;
  const w = 46, h = 16, x = Math.round(W / 2 - w / 2 + (+Wn.__jx615 || 0)), y = 0;   // B13: v615play may nudge it right (narrow box HUD, TIMEOUT room)
  const uk = G.uk || {}, ok = G.ok || {};
  rect(x - 2, y, 2, h - 2, '#1b222b'); rect(x + w, y, 2, h - 2, '#1b222b');          // 360 side faces
  rect(x, y + 1, w, h, '#000'); rect(x, y, w, h, '#151b23');
  rect(x, y, Math.ceil(w / 2), 1, uk.jersey || '#ff4f5e'); rect(x + Math.ceil(w / 2), y, Math.floor(w / 2), 1, ok.jersey || '#2c6fd6');   // team-colour top edge
  rect(x + 1, y + 2, w - 2, h - 3, '#0a0e14');
  text(String(G.score[0]), x + 3, y + 3, 1, '#ffe14d'); text(String(G.score[1]), x + w - 3, y + 3, 1, '#ffe14d', 'right');
  text(G.ot ? 'SUDD' : fmtClock(G.clock), x + w / 2, y + 3, 1, '#ffffff', 'center');
  let per = ''; try { per = perLabel(G); } catch (e) { per = 'Q' + (G.q || 1); }
  text(per, x + 3, y + 9, 1, '#8fe3f0');
  if (screen === 'live' || screen === 'defense' || screen === 'cpu') {
   const sc = Math.max(0, Math.ceil(G.shotClock || 0));
   text(':' + String(sc).padStart(2, '0'), x + w - 3, y + 9, 1, sc <= 5 && Math.floor(G.t * 4) % 2 ? '#ff4040' : '#ff9a4a', 'right');
  }
 }

 // field-only UI off in box: the OFFENSE SET (3-3 ...) button, the faceoff wing lines + restraining lines
 try {
  const FD0 = Wn.foDraw131;
  if (typeof FD0 === 'function') Wn.foDraw131 = function () {
   if (off() || !isBox(G0())) return FD0.apply(this, arguments);
   const keep = [RL_R, RL_L, FO131.wingL, FO131.wingR];
   RL_R = RL_L = -9999; FO131.wingL = FO131.wingR = -9999;          // the lines draw off screen
   try { return FD0.apply(this, arguments); } finally { RL_R = keep[0]; RL_L = keep[1]; FO131.wingL = keep[2]; FO131.wingR = keep[3]; }
  };
 } catch (e) { fail('fo', e); }
 try {
  const GB0 = Wn.drawGameButtons;
  if (typeof GB0 === 'function') Wn.drawGameButtons = function () {
   if (off() || !isBox(G0())) return GB0.apply(this, arguments);
   const h0 = Wn.hit, cx = W / 2, x0 = cx + 12, x1 = cx + 42;
   g.save();
   g.beginPath(); g.rect(-50, -50, x0 + 50, H + 100); g.rect(x1, -50, W + 100, H + 100); g.clip();   // everything but the set button
   Wn.hit = function (key) { if (key === 'OFFENSE SET') return; return h0.apply(this, arguments); };
   try { return GB0.apply(this, arguments); } finally { Wn.hit = h0; g.restore(); }
  };
 } catch (e) { fail('btns', e); }

 /* ---------------- camera + rink drawing ---------------- */
 try {
  const S0 = Wn.step;
  if (typeof S0 === 'function') Wn.step = function () { guard(); const r = S0.apply(this, arguments); try { const G = G0(); if (isBox(G) && !off()) { camLock(); cut(G); cornerTick(G); gkClamp(G); } } catch (e) { fail('step', e); } return r; };
 } catch (e) { fail('wrapStep', e); }
 try {
  const R0 = Wn.render;
  if (typeof R0 === 'function') Wn.render = function () { guard(); try { if (isBox(G0()) && !off()) camLock(); } catch (e) {} return R0.apply(this, arguments); };
 } catch (e) { fail('wrapRender', e); }
 try {
  const DF0 = Wn.drawField;
  if (typeof DF0 === 'function') Wn.drawField = function () {
   if (!isBox(G0()) || off()) return DF0.apply(this, arguments);
   try { return drawRink(); } catch (e) { fail('rink', e); return DF0.apply(this, arguments); }
  };
  const DS0 = Wn.drawStadium;
  if (typeof DS0 === 'function') Wn.drawStadium = function () {
   if (!isBox(G0()) || off()) return DS0.apply(this, arguments);
   const k39 = Wn.__rl_no39b; Wn.__rl_no39b = true;  // box: no scrolling sponsor strip (Charlie)
   let r; try { r = DS0.apply(this, arguments); } finally { Wn.__rl_no39b = k39; }   // the field's own crowd + bottom band
   try { sideStands(); } catch (e) { fail('stands', e); }   // after: the field paints its dark right margin
   return r;
  };
 } catch (e) { fail('wrapField', e); }
 // stands + crowd in the strips left and right of the rink (the field never shows them: the rink fits the screen)
 function sideStands() {
  let ht = null; try { ht = homeTeam(); } catch (e) {}
  const c1 = ht ? accent(ht) : '#ff4f5e', c2 = ht && ht.c2 ? ht.c2 : '#ffffff', t = (G0() && G0().t) || 0, jump = G0() && G0().crowd > 0;
  const pal = [c1, c2, '#ffffff', '#f0c090', '#d9d9d9', '#c48a5a', c1, '#8a5a3a'];
  const xl = Math.min(0, Math.round(camX)) - 2, xr = FL, wl = -xl, wr = Math.max(0, Math.round(camX) + W - FL) + 2;
  for (const [x0, w] of [[xl, wl], [xr, wr]]) {
   if (w <= 0) continue;
   rect(x0, 17, w, H - 17, '#141922');
   for (let y = 19; y < H - 2; y += 4) for (let x = x0 + 1; x < x0 + w - 1; x += 3) {
    const k = ((x * 7 + y * 13) >>> 0) % pal.length, up = jump && Math.floor(t * 10 + x + y) % 2 ? 1 : 0;
    rect(x, y - up, 2, 2, pal[k]); px(x, y + 2 - up, '#0c0f14');
   }
   for (let y = 22; y < H; y += 8) rect(x0, y, w, 1, 'rgba(70,82,96,.9)');   // stand tiers / rails
   rect(x0, 17, w, H - 17, 'rgba(4,10,34,.28)');   // stands sit darker than the lit floor
  }
 }
 // big hockey-style corners: radius ~14% of the rink height; boards, glass, floor AND collisions follow the arc
 const CR = 20;
 const corners = () => [[CR, FT - 1 + CR], [FL - 1 - CR, FT - 1 + CR], [CR, FB + 1 - CR], [FL - 1 - CR, FB + 1 - CR]];
 function inCorner(x, y) {   // returns [cx, cy] when (x,y) is in a corner zone, else null
  const cs = corners();
  const cx = x < cs[0][0] ? cs[0][0] : x > cs[1][0] ? cs[1][0] : null, cy = y < cs[0][1] ? cs[0][1] : y > cs[2][1] ? cs[2][1] : null;
  return cx != null && cy != null ? [cx, cy] : null;
 }
 function keepIn(o, m, bounce) {   // push o back inside the corner arc (m = margin); reflect the velocity for a loose ball
  if (!o || typeof o.x !== 'number') return;
  const c = inCorner(o.x, o.y); if (!c) return;
  const dx = o.x - c[0], dy = o.y - c[1], d = Math.hypot(dx, dy), lim = CR - m;
  if (d <= lim || d === 0) return;
  const nx = dx / d, ny = dy / d;
  o.x = c[0] + nx * lim; o.y = c[1] + ny * lim;
  if (bounce && typeof o.vx === 'number') { const vn = o.vx * nx + o.vy * ny; if (vn > 0) { o.vx -= 1.7 * vn * nx; o.vy -= 1.7 * vn * ny; } }
  LOG.corner = (LOG.corner || 0) + 1;
 }
 function cornerTick(G) {
  for (const p of G.players || []) keepIn(p, 4, false);
  for (const p of (G.farU || []).concat(G.farC || [])) keepIn(p, 4, false);
  const b = G.ball; if (b && (b.state === 'loose' || b.state === 'chase' || b.state === 'pass')) keepIn(b, 2, true);
 }
 function rrPath(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.arc(x + w - r, y + r, r, -Math.PI / 2, 0); g.lineTo(x + w, y + h - r); g.arc(x + w - r, y + h - r, r, 0, Math.PI / 2); g.lineTo(x + r, y + h); g.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI); g.lineTo(x, y + r); g.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); g.closePath(); }
 function cdistOk(a, b) { try { return cdist(a, b) > 60; } catch (e) { return true; } }
 // BOX GOALIE POSITION (box only; his save logic is untouched): he stays in front of the goal line and only slides
 // "shoulder to pipe" - his centre stays between the pipes (CY +/- MOUTH), never behind the net or past a post.
 function gkClamp(G) {
  for (const p of G.players || []) {
   if (!(p.team === 'G' || p.team === 'G2' || p.gk)) continue;
   const right = p.x > MIDX, gx = right ? GX : DGX, d = right ? -1 : 1;     // d = toward the field
   const line = gx + d * 3;                                               // never back past the goal line (+3 px in front)
   if (right) p.x = Math.min(line, p.x); else p.x = Math.max(line, p.x);   // coming OUT to cut angles stays free
   p.y = Math.max(CY - MOUTH, Math.min(CY + MOUTH, p.y));
  }
 }
 let POOL = null;
 function lightPools() {   // the night game's overhead light pools, scaled to the rink (cached per rink size)
  const w = FL, h = FB - FT + 2;
  if (!POOL || POOL.w !== w) {
   const c = document.createElement('canvas'); c.width = w; c.height = h;
   const q = c.getContext('2d');
   for (const fx of [.16, .39, .61, .84]) for (const fy of [.3, .74]) {
    const x = w * fx, y = h * fy, r = Math.min(w * .19, 70), gr = q.createRadialGradient(x, y, 2, x, y, r);
    gr.addColorStop(0, 'rgba(255,250,220,.34)'); gr.addColorStop(.45, 'rgba(255,248,215,.14)'); gr.addColorStop(1, 'rgba(255,248,210,0)');
    q.fillStyle = gr; q.fillRect(0, 0, w, h);
   }
   POOL = { w: w, c: c };
  }
  g.save();
  g.beginPath(); const x0 = 0, y0 = FT - 1, x1 = FL - 1, y1 = FB + 1, R = CR;
  g.moveTo(x0 + R, y0); g.lineTo(x1 - R, y0); g.arc(x1 - R, y0 + R, R, -Math.PI / 2, 0); g.lineTo(x1, y1 - R); g.arc(x1 - R, y1 - R, R, 0, Math.PI / 2);
  g.lineTo(x0 + R, y1); g.arc(x0 + R, y1 - R, R, Math.PI / 2, Math.PI); g.lineTo(x0, y0 + R); g.arc(x0 + R, y0 + R, R, Math.PI, Math.PI * 1.5); g.closePath(); g.clip();
  g.globalCompositeOperation = 'lighter'; g.drawImage(POOL.c, 0, FT - 1); g.restore();
 }
 function drawRink() {
  let ht = null; try { ht = homeTeam(); } catch (e) {}
  const c1 = ht ? accent(ht) : '#ff4f5e', R = CR, x0 = 0, x1 = FL - 1, y0 = FT - 1, y1 = FB + 1;
  const inside = (x, y) => { const cx = x < x0 + R ? x0 + R : x > x1 - R ? x1 - R : x, cy = y < y0 + R ? y0 + R : y > y1 - R ? y1 - R : y; return Math.hypot(x - cx, y - cy) <= R; };
  // BOX TURF: solid darker turf, fine grain, no field stripes
  rect(x0, y0, FL, y1 - y0 + 1, '#2c7639');
  for (let y = y0 + 1; y < y1; y += 2) for (let x = x0 + ((y >> 1) % 3); x < x1; x += 5) px(x, y, (x * 3 + y) % 7 < 3 ? '#287034' : '#317d3d');
  for (const [cxs, cys] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let dy = 0; dy < R; dy++) for (let dx = 0; dx < R; dx++) {
   const x = cxs ? x1 - dx : x0 + dx, y = cys ? y1 - dy : y0 + dy;
   if (!inside(x, y)) px(x, y, '#0d1218');
  }
  lightPools();
  // ---- NLL floor (rulebook proportions, 1 ft ~ 1.7 px): team-colour band inside the boards, zone lines 42.5 ft from
  // centre, 11 ft centre circle, 4 end-zone faceoff dots (15 ft off the boards, 15 ft inside the zone lines), filled
  // home-colour creases (9 ft 3 in, flat back 1 ft behind the goal), goal lines, dashed shooting arcs, referee crease at
  // the scorer's side (top, opposite the benches), line-change areas at the benches, penalty-box doors.
  // Lines are vector strokes (device resolution) so curves are smooth and fine.
  const c2 = ht ? (ht.c2 && cdistOk(ht.c2, '#2c7639') ? ht.c2 : '#5b3a8c') : '#5b3a8c', home = c1;
  const FTp = 1.7, ZL = Math.round(42.5 * FTp), LW = 'rgba(248,252,248,.96)';
  // floor sponsor decals painted on the turf (faded so play always reads over them): GOOD STICK left half, BAGGA LAX right half
  try {
   const lc = Wn.GS504 && GS504.logoCanvas ? GS504.logoCanvas(20) : null;
   const dy0 = CY + 22;   // one decal per half, matching spots: GOOD STICK left, BAGGA LAX right
   // dull + desaturated: both tinted to a darker turf green, laid down at ~22% (they read only when you look for them)
   const TINT = '#1c4f27';
   if (lc && !Wn.__dec601) { const c = document.createElement('canvas'); c.width = c.height = 20; const q = c.getContext('2d'); q.drawImage(lc, 0, 0, 20, 20); q.globalCompositeOperation = 'source-in'; q.fillStyle = TINT; q.fillRect(0, 0, 20, 20); Wn.__dec601 = c; }
   g.save(); g.globalAlpha = .22; g.imageSmoothingEnabled = true;
   if (Wn.__dec601) g.drawImage(Wn.__dec601, Math.round(MIDX - 52 - 10), dy0, 20, 20);
   const bx = Math.round(MIDX + 52);
   text('BAGGA', bx, dy0 + 5, 1, TINT, 'center'); text('LAX', bx, dy0 + 11, 1, TINT, 'center');
   g.restore();
  } catch (e) {}
  g.save();
  rrPath(x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4, R - 2); g.lineWidth = 5; g.strokeStyle = c2; g.globalAlpha = .62; g.stroke(); g.globalAlpha = 1;   // edge band (muted)
  g.strokeStyle = LW; g.lineWidth = .8; g.lineCap = 'round';
  const ln = (ax, ay, bx, by) => { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); };
  ln(MIDX + .5, FT + 4, MIDX + .5, FB - 3);                                                               // centre line
  ln(MIDX - ZL + .5, FT + 4, MIDX - ZL + .5, FB - 3); ln(MIDX + ZL + .5, FT + 4, MIDX + ZL + .5, FB - 3);  // zone lines
  g.restore();
  if (ht) { g.save(); g.globalAlpha = .42; try { badge(ht, MIDX - 19.5 + .5, CY - 22.5 + .5, 3); } catch (e) {} g.restore(); }   // big home logo on the centre spot
  g.save(); g.strokeStyle = LW; g.fillStyle = LW; g.lineWidth = .8;
  g.beginPath(); g.arc(MIDX + .5, CY + .5, 11 * FTp, 0, Math.PI * 2); g.stroke();                       // centre circle (11 ft)
  g.beginPath(); g.arc(MIDX + .5, CY + .5, 1.5, 0, Math.PI * 2); g.fill();
  for (const sx2 of [-1, 1]) for (const sy of [-1, 1]) { g.beginPath(); g.arc(MIDX + sx2 * (ZL + 15 * FTp) + .5, (sy < 0 ? FT + 15 * FTp : FB - 15 * FTp) + .5, 1.6, 0, Math.PI * 2); g.fill(); }   // end-zone dots
  g.setLineDash([3, 2.5]); g.lineWidth = .7;
  for (const [gx, d] of [[GX, -1], [DGX, 1]]) { g.beginPath(); g.arc(gx + .5, CY + .5, 44, d < 0 ? Math.PI * .6 : -Math.PI * .4, d < 0 ? Math.PI * 1.4 : Math.PI * .4); g.stroke(); }   // dashed shooting arcs
  g.setLineDash([]);
  // referee crease: filled team-colour half circle at the top (scorer's) boards on the centre line
  g.beginPath(); g.arc(MIDX + .5, FT + 1, 10 * FTp, 0, Math.PI); g.closePath(); g.fillStyle = home; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; g.strokeStyle = LW; g.stroke();
  // penalty-box doors either side of the referee crease (top boards) + line-change areas at the benches (bottom)
  g.lineWidth = .7;
  for (const sx2 of [-1, 1]) g.strokeRect(MIDX + sx2 * (10 * FTp + 6) + (sx2 < 0 ? -24 * FTp * .55 : 0) + .5, FT + 1.5, 24 * FTp * .55, 5 * FTp * .7);
  try { for (const side of ['u', 'o']) { const bx = benchX(side) + 8; g.strokeRect(bx + .5, FB - 3 * FTp - 1.5, 60, 3 * FTp); } } catch (e) {}
  // creases: solid home colour, white outline, flat back 1 ft behind the goal; goal line between the posts
  for (const [gx, d] of [[GX, 1], [DGX, -1]]) {
   const r = CREASE, back = gx + d * 2;
   g.beginPath(); g.arc(gx + .5, CY + .5, r, 0, Math.PI * 2); g.save(); g.clip();
   g.fillStyle = home; g.globalAlpha = .55; g.fillRect(d > 0 ? gx - r : back, CY - r, d > 0 ? back - (gx - r) : gx + r - back, r * 2 + 1); g.restore();
   g.save(); g.beginPath(); g.rect(d > 0 ? gx - r - 1 : back, CY - r - 1, d > 0 ? back - (gx - r - 1) : gx + r + 1 - back, r * 2 + 3); g.clip();
   g.beginPath(); g.arc(gx + .5, CY + .5, r, 0, Math.PI * 2); g.strokeStyle = LW; g.lineWidth = .9; g.stroke(); g.restore();
   const yb = Math.sqrt(Math.max(0, r * r - 4)); ln(back + .5, CY - yb, back + .5, CY + yb);
   g.strokeStyle = '#ffffff'; g.lineWidth = .8; ln(gx + .5, CY - MOUTH, gx + .5, CY + MOUTH);              // goal line
  }
  g.restore();
  // nets (game's own net drawing, its field crease turned off)
  { const c0 = CREASE; CREASE = 0; try { drawGoal(GX, 1); drawGoal(DGX, -1); } finally { CREASE = c0; } }
  // DASHER BOARDS: 3 px all the way round with rounded corners, kick plate in the home colour
  const B = '#f6f8fa', B2 = '#c9d3da', B3 = '#5d6b76';
  const edge = (x, y, sxn, syn) => { px(x, y, B); px(x + sxn, y + syn, B2); px(x + 2 * sxn, y + 2 * syn, B3); };
  for (let x = x0 + R; x <= x1 - R; x++) { edge(x, y0, 0, -1); edge(x, y1, 0, 1); }
  for (let y = y0 + R; y <= y1 - R; y++) { edge(x0, y, -1, 0); edge(x1, y, 1, 0); }
  for (const [cx, cy, sx2, sy2] of [[x0 + R, y0 + R, -1, -1], [x1 - R, y0 + R, 1, -1], [x0 + R, y1 - R, -1, 1], [x1 - R, y1 - R, 1, 1]]) for (let a = 0; a <= 90; a += 2) {
   const r = a * Math.PI / 180, ca = Math.cos(r), sa = Math.sin(r);
   px(Math.round(cx + sx2 * ca * R), Math.round(cy + sy2 * sa * R), B); px(Math.round(cx + sx2 * ca * (R + 1)), Math.round(cy + sy2 * sa * (R + 1)), B2); px(Math.round(cx + sx2 * ca * (R + 2)), Math.round(cy + sy2 * sa * (R + 2)), B3);
  }
  rect(x0 + R, y1 + 3, x1 - x0 - 2 * R, 1, c1);
  // CLEAR GLASS on top of the boards on all four sides: light tint band + highlights + stanchions
  const GL = 'rgba(185,225,255,.34)', GH = 'rgba(255,255,255,.75)', ST = 'rgba(220,235,245,.55)';
  rect(x0 + R, y0 - 9, x1 - x0 - 2 * R, 6, GL); rect(x0 + R, y0 - 9, x1 - x0 - 2 * R, 1, GH);
  rect(x0 + R, y1 + 4, x1 - x0 - 2 * R, 3, GL);
  rect(x0 - 8, y0 + R, 5, y1 - y0 - 2 * R, GL); rect(x0 - 8, y0 + R, 1, y1 - y0 - 2 * R, GH);
  rect(x1 + 4, y0 + R, 5, y1 - y0 - 2 * R, GL); rect(x1 + 8, y0 + R, 1, y1 - y0 - 2 * R, GH);
  for (const [cx, cy, sx2, sy2] of [[x0 + R, y0 + R, -1, -1], [x1 - R, y0 + R, 1, -1], [x0 + R, y1 - R, -1, 1], [x1 - R, y1 - R, 1, 1]]) for (let a = 0; a <= 90; a += 2) {
   const r = a * Math.PI / 180; for (let d = 3; d <= (sy2 > 0 ? 5 : 7); d++) px(Math.round(cx + sx2 * Math.cos(r) * (R + d)), Math.round(cy + sy2 * Math.sin(r) * (R + d)), d === (sy2 > 0 ? 5 : 7) ? GH : GL);
  }
  for (let x = x0 + R + 12; x < x1 - R; x += 26) { rect(x, y0 - 8, 1, 5, ST); px(x + 2, y0 - 7, GH); px(x + 3, y0 - 6, GH); }
  for (let y = y0 + R + 8; y < y1 - R; y += 22) { rect(x0 - 8, y, 5, 1, ST); rect(x1 + 4, y, 5, 1, ST); px(x0 - 6, y + 3, GH); px(x1 + 6, y + 3, GH); }
 }

 Wn.RINK601 = { CR: CR, inCorner: inCorner, keepIn: keepIn, on: () => !off(), geo: geo, isOn: () => BOXON, k: () => K, N: N, LOG: LOG, cut: cut, rinkLen: rinkLen };
})();
