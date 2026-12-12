/* v612boxpb.js - BAGGA LAX 1.6 B12: REAL BOX SETS + PLAYS IN THE BOX PLAYBOOK, POWER PLAY + PENALTY KILL POPUPS.
 * Ask (Charlie, B11): in BOX the playbook's base sets + plays were the field ones (6 ON 6, CORNER X, 10-MAN RIDE, ALL 10
 *        CLEAR IT ...), and the MAN-UP / MAN-DOWN popup offered the field EMO + man-down sets. Box needs real box sets and
 *        plays, saying 5v5, POWER PLAY 5v4 and PENALTY KILL 4v5, with the same number of choices.
 * Cause: box (v601rink) only squeezed the field tables onto the rink and made every offense set the same 2-2-1; names,
 *        infos and the built-in plays stayed field ones; the penalty-kill zones (ZONES) stayed field-sized.
 * Fix:   only while a box game or the box Playmaker is up, swapped back to field the moment it is not:
 *   - 6 offense sets -> HORSESHOE, 2-1-2, 1-3-1, 3-2, 2-3, SPREAD (each its own 5-man box spots; CPU uses them too)
 *   - 3 power plays (EMO) -> UMBRELLA, OVERLOAD, CROSS-CREASE (5 on 4)
 *   - 3 penalty kills (man-down zones) -> TIGHT BOX, DIAMOND, PRESSURE (4 on 5)
 *   - built-ins keep their ids: CORNER X -> PICK AND ROLL (end line), NORMAL RIDE -> FORECHECK, 10-MAN RIDE -> FULL-RINK
 *     PRESS, all spots inside the boards for 5 skaters + the goalie; CLEAR -> BREAKOUT, RIDES -> FORECHECK section labels
 *   - section lines say 5v5 / POWER PLAY 5v4 / PENALTY KILL 4v5; set diagram drawn as a box rink with 5 dots
 *   - when one of the 6 skaters is taken off for 5 on 5, the 5 left are re-homed onto the set's 5 spots (any of them).
 *   Ids, keys (G.oset / G.emo / G.md / rl_ride values), EMO_VS balance, storage and the protocol do not change. Saved
 *   user plays and user-made sets are untouched. Display swaps touch text only (never data-v / action args).
 * Kill switch: window.__rl_no612boxpb
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXPB612) return;
 const off = () => !!(Wn.__rl_no612boxpb || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [], sets: 0, zones: 0, bi: 0, rehome: 0, html: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const ev = n => { try { return (0, eval)(n); } catch (e) { return undefined; } };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };

 /* ---------- the box book (dx toward the goal it attacks, dy from the middle; 162 = half rink at the reference size) ---------- */
 const SETB = {
  '3-3': ['HORSESHOE', 'POINT UP TOP, TWO WINGS, TWO CREASEMEN - THE CLASSIC BOX LOOK', [[-92, 0], [-62, -40], [-62, 40], [-20, -30], [-20, 30]], [-40, 0]],
  '2-3-1': ['2-1-2', 'TWO POINTS, ONE IN THE SLOT, TWO ON THE CREASE', [[-96, -24], [-96, 24], [-56, 0], [-18, -32], [-18, 32]], [-40, -40]],
  '1-4-1': ['1-3-1', 'ONE UP TOP, THREE ACROSS THE MIDDLE, ONE BEHIND THE NET', [[-100, 0], [-60, -42], [-52, 0], [-60, 42], [12, 0]], [-24, -30]],
  '1-3-2': ['3-2', 'THREE OUT TOP, TWO LOW ON THE CREASE', [[-88, 0], [-80, -40], [-80, 40], [-18, -26], [-18, 26]], [-44, 0]],
  '2-2-2': ['2-3', 'TWO UP TOP, THREE LOW - ONE CREEPS BEHIND THE NET', [[-92, -22], [-92, 22], [-24, -38], [-24, 38], [12, 0]], [-52, 0]],
  'OPEN': ['SPREAD', 'NOBODY ON THE CREASE - ALL 5 SPREAD OUT, ROOM TO GO 1 ON 1', [[-100, 0], [-72, -44], [-72, 44], [-22, -46], [-22, 46]], [-46, 0]]
 };
 const PPB = {
  '3-3 EMO': ['UMBRELLA', 'POINT + TWO SHOOTERS HIGH, TWO ON THE CREASE - SHOOT FROM UP TOP', [[-96, 0], [-72, -38], [-72, 38], [-22, -28], [-22, 28]], [-44, 0]],
  '2-3-1 ROTATION': ['OVERLOAD', 'FOUR ON ONE SIDE, ONE BACK DOOR - SWING IT, HIT THE BACK SIDE', [[-88, -8], [-64, -44], [-30, -46], [-14, -22], [-24, 34]], [-50, 20]],
  'SKIP TO CREASE': ['CROSS-CREASE', 'TWO ON THE CREASE - SKIP IT INSIDE FOR THE CREASE FINISH', [[-94, -24], [-94, 24], [-58, 0], [-14, -22], [-14, 22]], [-40, 40]]
 };
 const PKB = {   // ZONES offsets: dx out from your own goal, 4 killers + a spare
  'CREASE STRING': ['TIGHT BOX', 'FOUR IN A TIGHT BOX AROUND THE CREASE - GIVE THEM THE OUTSIDE', [[50, -24], [50, 24], [18, -24], [18, 24], [68, 0]]],
  'BOX + 1': ['DIAMOND', 'ONE HIGH, TWO ON THE SIDES, ONE ON THE CREASE - TAKE AWAY THE MIDDLE', [[66, 0], [38, -30], [38, 30], [14, 0], [84, 0]]],
  'ZONE ROTATE': ['PRESSURE', 'A BIG BOX THAT JUMPS THE SHOOTERS - FORCE A TURNOVER', [[74, -30], [74, 30], [30, -26], [30, 26], [92, 0]]]
 };
 // built-ins: stored like box plays are (x in field units: the rink x / k, y = rink y). F = 224 / 162 (half rink in field units)
 const F = 224 / 162, CYB = 91, OFFX = -400;
 const Gx = d => Math.round((484 + d * F) * 10) / 10, Dx = d => Math.round((36 + d * F) * 10) / 10, Mx = d => Math.round((260 + d * F) * 10) / 10;
 const OFFP = () => [OFFX, CYB];
 const BI = {
  'bi-el-cornerx': () => ({ name: 'PICK AND ROLL', car: 3,
   start: [[Gx(-86), CYB - 30], [Gx(-92), CYB + 12], [Gx(-62), CYB + 40], [Gx(12), CYB - 8], [Gx(-30), CYB - 36], [Gx(-34), CYB + 30]],
   steps: [{ t: 'pick', p: 4, on: 3, x: Gx(2), y: CYB - 24 }, { t: 'move', p: 3, x: Gx(-18), y: CYB - 34 }, { t: 'move', p: 4, x: Gx(-14), y: CYB + 4 }, { t: 'pass', from: 3, to: 4 }] }),
  'bi-ridestd': () => ({ name: 'FORECHECK', car: -2,
   start: [[Dx(4), CYB], [Mx(-34), CYB - 24], [Mx(-34), CYB + 24], OFFP(), [Gx(-62), CYB - 32], [Gx(-62), CYB + 32], OFFP(), [Gx(-30), CYB], OFFP(), OFFP()],
   steps: [] }),
  'bi-ride10': () => ({ name: 'FULL-RINK PRESS', car: -2,
   start: [[Dx(4), CYB], [Mx(4), CYB - 30], [Mx(4), CYB + 30], OFFP(), [Gx(-48), CYB - 36], [Gx(-48), CYB + 36], OFFP(), [Gx(-22), CYB - 4], OFFP(), OFFP()],
   steps: [{ t: 'move', p: 0, x: Dx(18), y: CYB }, { t: 'move', p: 1, x: Mx(30), y: CYB - 18 }] })
 };
 const CATLINE = {
  OFFENSE: '5v5 - OFFENSE - HALF RINK, 5 SKATERS', 'MAN-UP': 'POWER PLAY 5v4 - HALF RINK', 'END LINE': 'END LINE - RESTART FROM BEHIND THE NET',
  CLEAR: 'BREAKOUT - FULL RINK - YOUR 5 + THE GOALIE BREAK IT OUT', RIDES: 'FORECHECK - FULL RINK - YOUR 5 FORECHECK', D: 'D - 5v5 - YOUR D CALL'
 };
 const TABB = { OFFENSE: '5v5', 'MAN-UP': 'PP 5v4', CLEAR: 'BREAKOUT', RIDES: 'FORECHECK' };

 /* ---------- when is it box? ---------- */
 function boxCtx() {
  if (off()) return false;
  const G = G0(), s = scr();
  try {
   if (/^(playmaker|pmSave|plays|pb29)$/.test(s) && Wn.FLOW609 && FLOW609.S && !(G && !G.over && !G.pm609)) return !!FLOW609.S.pmBox;
  } catch (e) {}
  return !!(G && G.box601 && (!G.over || s === 'final' || s === 'penalty' || s === 'timeout' || s === 'playbook'));
 }
 let BOXNOW = false;
 const rinkOn = () => { try { return !!(Wn.RINK601 && RINK601.isOn()); } catch (e) { return false; } };
 const hl = () => { try { return Math.max(60, GX - MIDX); } catch (e) { return 162; } };
 const sc = () => hl() / 162;

 /* ---------- A: built-in plays (names + spots), infos ---------- */
 const ORIG = new Map();   // play -> {name,car,start,steps}
 let biOn = false;
 function biSwap(on) {
  const L = ev('PM_BUILTIN'); if (!Array.isArray(L)) return;
  for (const p of L) {
   if (!p || !BI[p.id]) continue;
   if (on) {
    if (!ORIG.has(p)) ORIG.set(p, { name: p.name, car: p.car, start: JSON.parse(JSON.stringify(p.start)), steps: JSON.parse(JSON.stringify(p.steps)) });
    if (p.__b612) continue;
    const b = BI[p.id](); p.name = b.name; p.car = b.car; p.start = b.start; p.steps = b.steps; p.__b612 = 1; LOG.bi++;
   } else if (p.__b612 && ORIG.has(p)) {
    const o = ORIG.get(p); p.name = o.name; p.car = o.car; p.start = JSON.parse(JSON.stringify(o.start)); p.steps = JSON.parse(JSON.stringify(o.steps)); delete p.__b612;
   }
  }
  biOn = on;
 }
 const INFO0 = new Map();
 function infoSwap(on) {
  for (const [tn, B] of [['SET_INFO', SETB], ['EMO_INFO', PPB], ['MD_INFO', PKB]]) {
   const o = ev(tn); if (!o) continue;
   if (!INFO0.has(tn)) INFO0.set(tn, Object.assign({}, o));
   const o0 = INFO0.get(tn);
   for (const k in B) if (k in o0) o[k] = on ? B[k][1] : o0[k];
  }
 }

 /* ---------- B: set / power-play spots on the rink (after v601rink built its box tables) ---------- */
 function spot(d) { return [Math.round((GX + d[0] * sc()) * 10) / 10, Math.round((CY + d[1]) * 10) / 10]; }
 function fill(tbl, B) {
  if (!tbl) return;
  for (const k in B) {
   const a = tbl[k]; if (!Array.isArray(a)) continue;
   const pts = B[k][2].concat([B[k][3]]).map(spot);
   for (let i = 0; i < a.length && i < pts.length; i++) { if (!Array.isArray(a[i])) a[i] = []; a[i][0] = pts[i][0]; a[i][1] = pts[i][1]; }
  }
 }
 function spotsOk() { try { const a = SETS['1-4-1'], q = spot(SETB['1-4-1'][2][4]); return a && a[4] && Math.abs(a[4][0] - q[0]) < .2 && Math.abs(a[4][1] - q[1]) < .2; } catch (e) { return true; } }
 function applySpots() {
  if (off() || !rinkOn() || spotsOk()) return;
  // the editor's hidden 6th piece (v609flow hideSpare) stays hidden
  const keep = []; try { for (const t of [SETS, EMO]) for (const k in t) if (t[k] && t[k][5] && t[k][5][0] <= -300) keep.push(t[k][5]); } catch (e) {}
  try { fill(SETS, SETB); fill(EMO, PPB); LOG.sets++; } catch (e) { fail('spots', e); }
  for (const q of keep) { q[0] = OFFX; }
 }
 /* ---------- C: penalty-kill zones (ZONES is not a v601rink table: saved + put back here) ---------- */
 let Z0 = null, zOn = false;
 function zones(on) {
  const Z = ev('ZONES'); if (!Z) return;
  if (!Z0) { Z0 = {}; for (const k in PKB) if (Z[k]) Z0[k] = JSON.parse(JSON.stringify(Z[k])); }
  if (on) { const s = sc(); for (const k in PKB) if (Z[k]) Z[k] = PKB[k][2].map(q => [Math.round(q[0] * s * 10) / 10, q[1]]); zOn = true; LOG.zones++; }
  else if (zOn) { for (const k in Z0) Z[k] = JSON.parse(JSON.stringify(Z0[k])); zOn = false; }
 }
 let zK = -1;
 function ensure() {
  try {
   const b = boxCtx(); BOXNOW = b;
   if (b !== biOn) biSwap(b);
   infoSwap(b);
   if (b) applySpots();
   const G = G0(), zb = b && !!(G && G.box601) && rinkOn();
   if (zb && (!zOn || zK !== hl())) { zones(true); zK = hl(); } else if (!zb && zOn) zones(false);
  } catch (e) { fail('ensure', e); }
 }

 /* ---------- D: 5 skaters on the set's 5 spots (whichever of the 6 was taken off) ---------- */
 const isGk = p => !!(p && (p.gk || p.role === 'G' || p.pos === 'G' || p.team === 'G' || p.team === 'G2'));
 function shapeFor(G, team) {
  if (team === 'O') { const pp = G.pen && !G.pen.over && G.pen.side === 'C' && G.emo && PPB[G.emo]; return pp ? pp[2] : SETB[G.oset] ? SETB[G.oset][2] : null; }
  const pp = G.pen && !G.pen.over && G.pen.side === 'U' && G.cpuEmo && PPB[G.cpuEmo]; return pp ? pp[2] : SETB[G.cpuSet] ? SETB[G.cpuSet][2] : null;
 }
 function rehome(team) {
  const G = G0();
  if (off() || !G || !G.box601 || !rinkOn() || !Array.isArray(G.players)) return;
  try {
   const sh = shapeFor(G, team); if (!sh) return;
   const sk = G.players.filter(p => p.team === team && !isGk(p) && p.home).sort((a, b) => (a.idx | 0) - (b.idx | 0));
   if (!sk.length || sk.length > 5) return;
   sk.forEach((p, i) => {
    let q = spot(sh[i]);
    if (team === 'D') q = [FL - q[0], q[1]];
    p.home = q; if (team === 'D' && p.tgt) p.tgt = q.slice();
   });
   LOG.rehome++;
  } catch (e) { fail('rehome', e); }
 }

 /* ---------- E: text (display only) ---------- */
 const PHR = [];   // [from, to] substring swaps, longest first
 const EXACT = {};  // whole text segment swaps
 function buildText() {
  const add = (a, b) => { if (a && b && a !== b) PHR.push([a, b]); };
  const SI = INFO0.get('SET_INFO') || ev('SET_INFO') || {}, EI = INFO0.get('EMO_INFO') || ev('EMO_INFO') || {}, MI = INFO0.get('MD_INFO') || ev('MD_INFO') || {};
  for (const k in SETB) { add(SI[k], SETB[k][1]); EXACT[k] = SETB[k][0]; }
  for (const k in PPB) { add(EI[k], PPB[k][1]); add(k, PPB[k][0]); }
  for (const k in PKB) { add(MI[k], PKB[k][1]); add(k, PKB[k][0]); }
  add('CORNER X', 'PICK AND ROLL'); add('10-MAN RIDE', 'FULL-RINK PRESS'); add('NORMAL RIDE', 'FORECHECK'); add('STANDARD RIDE', 'FORECHECK');
  add('YOU HAVE 6 ON 5. PICK YOUR EMO PLAY:', 'POWER PLAY 5v4 - YOU HAVE 5 ON 4. PICK YOUR POWER PLAY:');
  add('YOU ARE DOWN A MAN. PICK YOUR MAN-DOWN SET:', 'PENALTY KILL 4v5 - YOU ARE DOWN A MAN. PICK YOUR PENALTY KILL:');
  add('ALL 10 MAN-TO-MAN - YOUR GOALIE TAKES AN ATTACKMAN, A D STEPS UP', 'ALL 5 PRESS MAN-TO-MAN THE WHOLE RINK - YOUR GOALIE COMES UP TOO');
  add('YOUR ATTACK RIDE, EVERYONE ELSE GETS BACK', 'YOUR 3 FORWARDS FORECHECK, THE OTHER 2 GET BACK');
  add('NORMAL = YOUR ATTACK + MIDDIES RIDE, GOALIE STAYS HOME. 10-MAN = YOUR GOALIE COMES OUT TOO SO A D CAN STEP UP.', 'FORECHECK = YOUR 3 FORWARDS HOUND THE BALL, 2 STAY BACK, GOALIE HOME. FULL-RINK PRESS = ALL 5 PRESS, YOUR GOALIE COMES UP TOO.');
  add('NORMAL: ATTACK + MIDDIES RIDE, D + GOALIE STAY HOME. 10-MAN: GOALIE COMES OUT TOO', 'FORECHECK: 3 FORWARDS FORECHECK, 2 + GOALIE BACK. FULL-RINK PRESS: ALL 5 PRESS, GOALIE COMES UP');
  add('OFFENSE + MAN-UP PLAYS START FROM THESE SPOTS', 'OFFENSE + POWER PLAY PLAYS START FROM THESE 5 SPOTS');
  add('HALF FIELD - 6 ON 6', '5v5 - HALF RINK'); add('HALF FIELD - 6 ON 5', 'POWER PLAY 5v4 - HALF RINK');
  add('FULL FIELD - ALL 10 CLEAR IT', 'BREAKOUT - FULL RINK'); add('FULL FIELD - ALL 10 RIDE', 'FORECHECK - FULL RINK');
  const PCI = ev('PM_CAT_INFO') || {};
  for (const c in CATLINE) if (PCI[c]) EXACT[c + ' - ' + PCI[c]] = CATLINE[c];
  EXACT['MAN-UP!'] = 'POWER PLAY 5v4!'; EXACT['MAN-DOWN'] = 'PENALTY KILL 4v5';
  EXACT['CLEAR'] = 'BREAKOUT'; EXACT['RIDES'] = 'FORECHECK'; EXACT['RIDE'] = 'FORECHECK';   // playbook section titles (DOM panels only)
  PHR.sort((a, b) => b[0].length - a[0].length);
 }
 let PRE = null;
 function phr(s) {
  if (!PRE) PRE = new RegExp(PHR.map(p => p[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  return s.replace(PRE, m => { const p = PHR.find(q => q[0] === m); return p ? p[1] : m; });
 }
 function seg(t) {   // one DOM text segment
  const raw = t, tr = t.trim();
  if (!tr) return t;
  if (EXACT[tr]) return raw.replace(tr, EXACT[tr]);
  let m = /^(ACTIVE SET: )(.+)$/.exec(tr); if (m && SETB[m[2]]) return raw.replace(tr, m[1] + SETB[m[2]][0]);
  m = /^(.+)( - ON)$/.exec(tr); if (m && SETB[m[1]]) return raw.replace(tr, SETB[m[1]][0] + m[2]);
  return phr(t);
 }
 function html(h) {
  if (typeof h !== 'string' || !BOXNOW) return h;
  try {
   LOG.html++;
   return h.replace(/>([^<>]+)</g, (a, t) => '>' + seg(t) + '<').replace(/aria-label="([^"]*)"/g, (a, t) => 'aria-label="' + seg(t) + '"');
  } catch (e) { fail('html', e); return h; }
 }
 const LIVE_PHR = s => { // canvas strings: phrases + "SET: <set> > " cue
  let o = phr(s);
  const m = /^(SET: )([^>]+?)( > .*)$/.exec(o); if (m && SETB[m[2]]) o = m[1] + SETB[m[2]][0] + m[3];
  return o;
 };

 /* ---------- hooks ---------- */
 function wrapG(name, after, before) {
  const f0 = Wn[name]; if (typeof f0 !== 'function' || f0.__b612) return;
  const f1 = function () { if (before) try { before.apply(this, arguments); } catch (e) { fail(name + '<', e); } const r = f0.apply(this, arguments); if (after) try { after.apply(this, arguments); } catch (e) { fail(name + '>', e); } return r; };
  f1.__b612 = 1; Wn[name] = f1;
 }
 let hooked = false, FLOWD = 0;
 const CS = new Map();
 function hook() {
  if (hooked) return true;
  if (!Wn.RINK601 || typeof PANEL_RENDER === 'undefined' || typeof SETS === 'undefined') return false;
  hooked = true;
  buildText();
  // geometry switches (games + the box editor's withBox) -> box spots right after
  try { const g0 = RINK601.geo; if (typeof g0 === 'function' && !g0.__b612) { RINK601.geo = function () { const r = g0.apply(this, arguments); ensure(); return r; }; RINK601.geo.__b612 = 1; } } catch (e) { fail('geo', e); }
  wrapG('newGame', ensure);
  // v404g's set flow runs in playTick: while it runs, the 6th (empty) spot is not a choice
  try { const pt0 = Wn.playTick; if (typeof pt0 === 'function' && !pt0.__b612) { Wn.playTick = function () { FLOWD++; try { return pt0.apply(this, arguments); } finally { FLOWD--; } }; Wn.playTick.__b612 = 1; } } catch (e) { fail('pt', e); }
  // curSpots() is read by skater idx all over (re-homes, subs, flow): with one of the 6 taken off, the 5 left get the 5 spots
  try {
   const cs0 = Wn.curSpots;
   if (typeof cs0 === 'function' && !cs0.__b612) {
    Wn.curSpots = function () {
     if (BOXNOW) applySpots();
     const r = cs0.apply(this, arguments);
     try {
      const G = G0();
      if (!BOXNOW || !G || !G.box601 || !rinkOn() || !Array.isArray(r) || !Array.isArray(G.players)) return r;
      const sh = shapeFor(G, 'O'); if (!sh) return r;
      const ix = G.players.filter(p => p.team === 'O' && !isGk(p)).map(p => p.idx | 0).sort((a, b) => a - b);
      if (!ix.length || ix.length > 5) return r;
      // same inputs = the same array (v404g re-plans when the array changes); idxs not on the rink: the next free spot
      // of the set, or (in the set flow, v404g, where all 6 are choices) off the rink so nobody takes the 6th spot
      const key = r.length + '|' + ix.join(',') + '|' + sh.map(q => q.join()).join(';') + '|' + GX + '|' + CY + '|' + (FLOWD > 0 ? 1 : 0);
      if (CS.has(key)) return CS.get(key);
      const out = r.map(q => Array.isArray(q) ? q.slice() : q);
      let nx = ix.length;
      for (let k = 0; k < out.length; k++) if (!ix.includes(k)) out[k] = sh[nx] ? spot(sh[nx++]) : FLOWD > 0 ? [GX + 5000, CY] : out[k];
      ix.forEach((k, i) => { if (k >= 0 && k < out.length && sh[i]) out[k] = spot(sh[i]); });
      if (CS.size > 60) CS.clear();
      CS.set(key, out);
      return out;
     } catch (e) { fail('cs', e); return r; }
    };
    Wn.curSpots.__b612 = 1;
   }
  } catch (e) { fail('wrapCS', e); }
  wrapG('setupPossession', () => rehome('O'), ensure);
  wrapG('setOffense', () => { const G = G0(); if (G && !(G.pen && G.pen.side === 'C')) rehome('O'); }, ensure);
  wrapG('startDefense', () => rehome('D'), ensure);
  wrapG('startCpuAnim', () => rehome('D'), ensure);
  wrapG('penaltyChoose', ensure, ensure);
  wrapG('openPlaymaker', null, ensure);
  // set diagram: a box rink with the 5 spots
  try {
   const sd0 = Wn.setDiagram;
   if (typeof sd0 === 'function') Wn.setDiagram = function (name) {
    if (!BOXNOW || !SETB[name]) return sd0.apply(this, arguments);
    const X = dx => (160 + dx * 1.05).toFixed(0), Y = dy => (70 + dy).toFixed(0);
    return '<svg width="132" height="96" viewBox="0 0 196 140" style="flex:0 0 auto;background:#2a6b3a;border:2px solid #c9d6d9;border-radius:14px">' +
     '<line x1="2" y1="0" x2="2" y2="140" stroke="#ff5a4a" stroke-width="2"/>' +
     '<circle cx="' + X(0) + '" cy="' + Y(0) + '" r="10" fill="none" stroke="#fff" stroke-width="1.5"/><rect x="' + (+X(0) - 1) + '" y="' + (+Y(0) - 5) + '" width="5" height="10" fill="#ff5a4a"/>' +
     SETB[name][2].map((q, i) => '<circle cx="' + X(q[0]) + '" cy="' + Y(q[1]) + '" r="7" fill="' + (i <= 2 ? '#2cc4dc' : '#ff9a4a') + '" stroke="#000" stroke-width="1.5"/>').join('') + '</svg>';
   };
  } catch (e) { fail('sd', e); }
  // DOM panels: text-only swaps on the outermost renderers
  for (const k of ['plays', 'playbook', 'timeout', 'penalty', 'pmSave', 'pb29']) {
   const r0 = PANEL_RENDER[k]; if (typeof r0 !== 'function' || r0.__b612) continue;
   PANEL_RENDER[k] = function () { ensure(); return html(r0.apply(this, arguments)); };
   PANEL_RENDER[k].__b612 = 1;
  }
  // canvas text: playmaker category tabs + cues (SET / RUN / POWER PLAY: <name>)
  try {
   const T0 = Wn.text;
   if (typeof T0 === 'function') Wn.text = function (s, x, y, sz, col, align) {
    if (BOXNOW && typeof s === 'string' && s.length > 0) {
     let n = s;
     if (y === 21 && align === 'center' && TABB[s] && (sz || 1) === 1) {
      n = TABB[s];
      try { const PC = ev('PM_CATS'), tw = Math.floor((W - 4) / (PC.length + 1)) - 4; if (typeof textW === 'function' && textW(n, 1) > tw && Wn.RK15 && RK15.miniFit) { RK15.miniFit(n, x, y + 1, tw, col, .75); return tw; } } catch (e) {}
     } else if (s.length > 6) n = LIVE_PHR(s);
     if (n !== s) { const a = Array.prototype.slice.call(arguments); a[0] = n; return T0.apply(this, a); }
    }
    return T0.apply(this, arguments);
   };
   const M0 = Wn.textMini;
   if (typeof M0 === 'function') Wn.textMini = function (s) {
    if (BOXNOW && typeof s === 'string' && s.length > 6) { const n = LIVE_PHR(s); if (n !== s) { const a = Array.prototype.slice.call(arguments); a[0] = n; return M0.apply(this, a); } }
    return M0.apply(this, arguments);
   };
  } catch (e) { fail('text', e); }
  ensure();
  return true;
 }
 let n = 0;
 (function boot() { try { if (!hook() && ++n < 60) setTimeout(boot, 250); } catch (e) { fail('boot', e); } })();
 setInterval(ensure, 250);
 Wn.BOXPB612 = { LOG: LOG, SETB: SETB, PPB: PPB, PKB: PKB, ensure: ensure, on: () => BOXNOW, rehome: rehome };
})();
