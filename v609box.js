/* v609box.js - BAGGA LAX 1.6 B9 (Friday): Charlie's on-device BOX list (+ lobby tabs regression). Loaded LAST.
 * Every part has its own kill switch (window.__rl_no609box = all of this file).
 *
 * A) LOBBY TABS GONE (every lobby; REGRESSION from B8)                                   kill: __rl_no609boxtabs
 *    Cause: v607perf.js (B8) shows the game picture canvas (off) directly and shrinks the screen canvas #game to 1x1.
 *    v604lobby.js caches the nav bar in a canvas sized cv.width x ... = 1 px wide, so the whole tab bar blits as nothing
 *    (hit boxes still there, invisible). Fix: while v607 direct mode is on, the nav bar is drawn straight each frame
 *    (v604's own __rl_lob604nocache path = the exact same tabs, look, order and spots as B7).
 * B) BOX REF HELMET                                                                     kill: __rl_no609boxref
 *    Cause: v603ref built the box ref (refbx603_*) from the FIELD player frames, so he wore the field helmet shape.
 *    Fix: box ref frames are rebuilt from the BOX player frames (bx_idle / bx_run0-3: flat-back box helmet), same ref
 *    recolour rules (stripes, black pants, open face). Box only; field ref unchanged. drawRef is used by faceoffs,
 *    penalties and cutscenes alike, so every place gets it.
 * C) RINK SHIFT LEFT                                                                     kill: __rl_no609boxrink
 *    Cause: v473safe keeps the layout in the safe box; the box camera put the left boards at safe x=1, so the whole
 *    left inset strip (no hardware there when the island is on the right) was empty and the right column was only 12 u.
 *    Fix: the box camera moves the rink left by the left strip (RL473.lu) so the boards sit 1 u from the physical edge.
 *    Same rink size. Hits / taps use the same camX, so touch lines up. When the cutout is on the LEFT
 *    (orientation angle 90) the shift is skipped (the net would sit under the island).
 * D) BOX FACEOFF PROMPT                                                                  kill: __rl_no609boxfo
 *    "DRAG YOUR WINGS + ATTACK" -> box text (box has no wings). Field unchanged.
 * E2) 1.6 B10 (Jonny QA: 393 jumps in 10 box games at GOAL / BUZZER stoppages)                kill: __rl_no609b10fo
 *    Bug: at the faceoff after a goal / buzzer the two faceoff men snapped 46-180 px in one frame when the faceoff went
 *      to 'ready', faced off away from the dot (y never moved), and wings popped 5 px (8x top speed) at the whistle.
 *    Cause: (1) the game only ever sets the faceoff men's x (form MIDX -/+ 11, then -/+ 7); in box the guard kept their
 *      y, so the "dot" target was (dot x, wherever he stood) - sometimes the boards. (2) foDown (the DOWN tap, between
 *      steps) snapped their x to the dot; the guard pulled them back next step = a 46-180 px pop each way. (3) moves
 *      under 6 px per step passed the guard at any speed (wing release at the whistle, form x shift).
 *    Fix (box faceoff screen only): the faceoff men SKATE at their own normal speed to the real dot (x and y) in every
 *      faceoff phase before the scrum; foDown no longer moves anyone; under a GOAL / BUZZER banner and in the faceoff
 *      screen any move faster than the player's top speed is skated instead. The faceoff still waits in 'ready' (max 5 s, as B9b) and then starts with
 *      the men where they are (they keep skating in) - never a snap. Nobody else is repositioned.
 * Ids, storage keys and the net protocol are unchanged.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOX609) return;
 const LOG = { err: 0, lastErr: null, tabs: 0, refFrames: 0, refDraws: 0, shift: 0, fo: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 6) try { console.warn('v609box', w, e); } catch (x) {} };
 const no = k => !!(Wn.__rl_no609box || Wn.__rl_v124gb || (k && Wn['__rl_no609box' + k]));
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const isBox = G => !!(G && G.box601);
 Wn.BOX609 = { LOG: LOG };

 /* ---------------- A) lobby tabs ---------------- */
 let tabSet = false, boxLob = false;
 function tabsTick() {
  try { boxLob = !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()); } catch (e) { boxLob = false; }
  try {
   const want = !no('tabs') && !!(Wn.PERF607 && Wn.PERF607.on);
   if (want) { if (!Wn.__rl_lob604nocache) { Wn.__rl_lob604nocache = true; tabSet = true; LOG.tabs++; } }
   else if (tabSet) { Wn.__rl_lob604nocache = false; tabSet = false; }
  } catch (e) { fail('tabs', e); }
 }
 // box lobby: WINTER PASS replaces PASS (B5 spec); the tab row comes from the home hub layout (V40H.layout)
 try {
  const H = Wn.V40H;
  if (H && typeof H.layout === 'function') { const L0 = H.layout; H.layout = function () {
   const rows = L0.apply(this, arguments);
   try { if (!no('tabs') && (boxLob || (Wn.BOX601 && BOX601.lobby && BOX601.lobby())) && Array.isArray(rows)) return rows.map(r => Array.isArray(r) ? r.filter(b => !(b && b.key === 'PASS')) : r); } catch (e) { fail('boxpass', e); }
   return rows;
  }; }
 } catch (e) { fail('wrapLayout', e); }

 /* ---------------- B) box ref helmet ---------------- */
 const BODY = 'JjSsoGg';
 function makeRef(src) {            // = v603ref makeFrame(src, box=true), source frame = the box player
  const f = RL12.FR[src]; if (!f) return null;
  const rows = f[3], h = rows.length;
  let belt = -1;
  for (let r = 0; r < h; r++) { const row = rows[r]; const j = (row.match(/j/g) || []).length, J = (row.match(/J/g) || []).length; if (j >= 5 && J <= 1) { belt = r; break; } }
  let collar = -1; for (let r = 0; r < h; r++) if (rows[r].indexOf('J') >= 0 || rows[r].indexOf('j') >= 0) { collar = r; break; }
  if (collar < 0) return null;
  const out = rows.map((row, r) => {
   let s = '';
   for (let q = 0; q < row.length; q++) {
    const ch = row[q], L = row[q - 1] || '.', R = row[q + 1] || '.', below = belt >= 0 && r > belt;
    let o = ch;
    if (ch === 'M' || ch === 'm' || ch === 'n') o = '.';
    else if (ch === 'X') o = below && BODY.indexOf(L) >= 0 && BODY.indexOf(R) >= 0 ? 'X' : '.';
    else if (ch === 'G') o = 'S'; else if (ch === 'g') o = 's';
    else if (ch === 'c' || ch === 'C') o = 'S';
    else if (ch === 'J' || ch === 'j') {
     if (below) o = ch === 'J' ? 'X' : 'k';
     else if (r === belt) o = 'k';
     else o = (q % 3 === 2) ? 'k' : (ch === 'J' ? 'W' : 'v');
    }
    else if (below && (ch === 'S' || ch === 'W')) o = 'X';
    else if (below && (ch === 's' || ch === 'v')) o = 'k';
    else if (ch === 'K' || ch === 'T') o = 'k';
    s += o;
   }
   return s;
  });
  return [f[0], f[1], f[2], out];
 }
 const RN = ['idle', 'run0', 'run1', 'run2', 'run3'], MINE = {}, ORIG = {};
 function refBuild() {
  if (MINE.idle) return true;
  if (typeof RL12 === 'undefined' || !RL12.FR || !RL12.FR.bx_idle || !RL12.FR.refbx603_idle) return false;
  for (const n of RN) { const m = makeRef(n === 'idle' ? 'bx_idle' : 'bx_' + n); if (m) { MINE[n] = m; ORIG[n] = RL12.FR['refbx603_' + n]; LOG.refFrames++; } }
  return !!MINE.idle;
 }
 function refSwap(on) {
  for (const n of RN) if (MINE[n]) RL12.FR['refbx603_' + n] = on ? MINE[n] : ORIG[n];
 }
 try {
  const DR0 = Wn.drawRef;
  if (typeof DR0 === 'function') Wn.drawRef = function () {
   try { if (refBuild()) { const on = !no('ref') && isBox(G0()); refSwap(on); if (on) LOG.refDraws++; } } catch (e) { fail('ref', e); }
   return DR0.apply(this, arguments);
  };
 } catch (e) { fail('wrapRef', e); }

 /* ---------------- C) rink shift ---------------- */
 function cutoutLeft() {
  try {
   const a = Wn.screen && Wn.screen.orientation && typeof Wn.screen.orientation.angle === 'number' ? Wn.screen.orientation.angle : (typeof Wn.orientation === 'number' ? (Wn.orientation + 360) % 360 : 0);
   return a === 90;
  } catch (e) { return false; }
 }
 function shiftU() {
  if (no('rink')) return 0;
  const S = Wn.RL473; if (!S || !S.on || !(S.lu > 0)) return 0;
  if (Wn.__rl_609cut != null ? Wn.__rl_609cut === 'L' : cutoutLeft()) return 0;
  return S.lu;
 }
 try {
  const R = Wn.BOX603RINK;
  if (R && typeof R.cam === 'function') { const c0 = R.cam; R.cam = function () { const v = c0.apply(this, arguments); const s = shiftU(); if (s) LOG.shift++; return v + s; }; }
 } catch (e) { fail('wrapCam', e); }

 /* ---------------- D) box faceoff prompt ---------------- */
 const FO_FIELD = 'DRAG YOUR WINGS + ATTACK, THEN TAP DOWN', FO_BOX = 'DRAG PLAYERS OUTSIDE THE CIRCLE, TAP DOWN';
 try {
  const T0 = Wn.text;
  if (typeof T0 === 'function') Wn.text = function (s) {
   if (s === FO_FIELD && !no('fo') && isBox(G0())) { const a = Array.prototype.slice.call(arguments); a[0] = FO_BOX; LOG.fo++; return T0.apply(this, a); }
   return T0.apply(this, arguments);
  };
 } catch (e) { fail('wrapText', e); }

 /* ---------------- E) box: nobody teleports (continuous play) ----------------                 kill: __rl_no609boxmove
  * Cause (headless log, per-frame jumps > 6 px by player id): every stop rebuilds the teams with NEW player objects on set
  *   spots: startFaceoff after goals / quarters (all 10 skaters + both goalies jump 30-250 px), possession rebuilds
  *   (startDefense / setupPossession / liveClear paths v603flow does not reach), the v440md / v601rink 5-a-side top-ups
  *   (a man vanishes and pops back up to 120 px away) and the goalie's crease snap (6-8 px).
  * Fix: one guard around step(). Each player is followed by team side + card id (so a rebuilt object is still "him").
  *   - Moved > 6 px in one step (any cause): he stays where he was and SKATES to the new spot at a normal pace. If the
  *     game's AI then moves him itself, it takes over from where he really is (so after a rebuild play just continues).
  *   - Back on the floor after a short gap: same rule from his last spot. A NEW man (sub) steps on at his bench door.
  *   - Box faceoffs: only the two faceoff men go to the dot. Everyone else stays where he is, pushed just outside the
  *     centre circle if he was inside it (skating). The faceoff waits until both faceoff men are on the dot.
  *   B9 fix (kill __rl_no609subobj): a bench swap keeps the player OBJECT but changes the card id. The new id had no
  *     history, so he started at doorFor() (the other door, 45 px away), or at his own old spot from his last shift.
  *     Now the object's own spot wins whenever its card id changed this step.
  *   Drags (faceoff set-up) happen between steps, so they are never slowed. Offline box only (box has no online mode).
  */
 const MV = { on: 0, clamp: 0, door: 0, hold: 0, out: 0 };
 LOG.move = MV;
 const FO_R = 11 * 1.7 + 5;            // centre circle (v601rink: 11 ft x 1.7 px) + a body
 const sideOf = p => (p.team === 'O' || p.team === 'G2' || p.team === 'U') ? 'U' : 'C';
 const isG = p => !!(p && (p.gk || p.role === 'G' || p.role === 'g' || p.role === 'g2' || p.team === 'G' || p.team === 'G2'));
 const keyOf = p => p && p.pl && p.pl.id != null ? sideOf(p) + (isG(p) ? 'G' : '') + ':' + p.pl.id : null;
 const moveOn = G => !no('move') && isBox(G) && !G.online && !(G.meta && G.meta.online) && !G.tutorial && !Wn.__rl_v124gb;
 let MEM = { gid: null, k: 0, last: new Map(), tgt: new Map() };
 // 1.6 B9b (Charlie: "subs run on REALLY fast"): no catch-up speed - a held man skates at his own normal speed
 // (B9 used 1.15 x his speed, never under 50 px/s = up to 1.6 x a 40-speed man). Old: __rl_no609b9bpace
 function pace(p) {
  if (Wn.__rl_no609b9bpace) return Math.max(50, Math.min(70, (+p.spd || 44) * 1.15));
  let k = 1; try { k = spdMul(p) || 1; } catch (e) {}
  const s = (+p.spd0 || +p.spd || 44); return Math.max(20, Math.min(60, s * Math.min(1, k)));
 }
 // 1.6 B9b (Charlie: "faceoff with NOBODY there", game never ends): the guard treated EVERY faceoff phase as the set-up,
 // so in the SCRUM (ground ball after the clamp) it kept pulling the faceoff men back to the dot while the game sent them
 // to the ball, and updateFaceoff was held while they were "not there yet": the scrum never ended, the clock ran negative
 // and the quarter never ended (headless real-loop games: 3 of 4 hung). Now only the set-up (form / ready / set) counts as
 // the faceoff here; the hold is only in 'ready' and never longer than 5 s. Old: __rl_no609b9bfo
 const FOSET = { form: 1, ready: 1, set: 1 };
 const foSetUp = G => !!(G && G.fo && (Wn.__rl_no609b9bfo || FOSET[G.fo.phase]));
 function doorFor(p) { try { return BOXRULES602.door(p.team); } catch (e) { return [sideOf(p) === 'U' ? MIDX - 62 : MIDX + 54, FB - 3]; } }
 function outsideCircle(x, y, keepSide) {
  const dx = x - MIDX, dy = y - CY, d = Math.hypot(dx, dy);
  if (d >= FO_R) return [x, y];
  const ux = d > .5 ? dx / d : keepSide, uy = d > .5 ? dy / d : 0;
  return [MIDX + ux * FO_R, CY + uy * FO_R];
 }
 function skate(G, p, from, to, dt) {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), v = (arguments[5] > 0 ? arguments[5] : pace(p)) * dt;
  const nx = L <= v ? to[0] : from[0] + dx / L * v, ny = L <= v ? to[1] : from[1] + dy / L * v;
  const ox = p.x, oy = p.y;
  p.x = nx; p.y = ny;
  if (p.tx != null && Math.hypot(p.tx - to[0], p.ty - to[1]) < 1) { /* game target kept */ }
  if (Math.abs(dx) > .3) { p.fr = dx > 0; p.face = dx > 0 ? 1 : -1; }
  p.anim = (p.anim || 0) + v * 1.2;
  const b = G.ball;
  if (b && G.carrier === p && b.state === 'held') { b.x += p.x - ox; b.y += p.y - oy; }
  return L <= v;
 }
 function dragged(p) { try { for (const pt of pointers.values()) if (pt && pt.drag === p) return true; } catch (e) {} return false; }
 function snapshot(G) {
  const m = new Map();
  for (const p of G.players || []) { const k = keyOf(p); if (k) m.set(k, { x: p.x, y: p.y, o: p }); }
  return m;
 }
 // B10: faceoff men's real dot (game only sets x: form MIDX -/+ 11, later -/+ 7; y = CY + 3 as startFaceoff builds it)
 const b10 = () => !Wn.__rl_no609b10fo;
 const FOPRE = { form: 1, ready: 1, set: 1, go: 1 };
 function foDot(G, p) { const sg = p === G.foThem || p.team === 'D' ? 1 : -1; return [MIDX + sg * (G.fo && G.fo.phase === 'form' ? 11 : 7), CY + 3]; }
 function topNow(p) { let k = 1; try { k = spdMul(p) || 1; } catch (e) {} return Math.max(pace(p), (+p.spd || 44) * Math.max(1, k)); }
 function guard(G, pre, dt) {
  if (MEM.gid !== G) { MEM = { gid: G, k: 0, last: new Map(), tgt: new Map() }; }
  MEM.k++;
  const first = MEM.k < 3, fo = scrNow() === 'faceoff' && foSetUp(G) && G.fo, seen = new Set();
  const sNow = scrNow(), stopBn = (sNow === 'banner' || sNow === 'qbreak') && /GOAL|BUZZER/.test(String(G.banner && G.banner.txt || ''));
  const foScr = b10() && (sNow === 'faceoff' && !!G.fo || stopBn), foPre = foScr && sNow === 'faceoff' && FOPRE[G.fo.phase];
  for (const p of G.players || []) {
   const k = keyOf(p); if (!k) continue; seen.add(k);
   const was = pre.get(k), L = MEM.last.get(k);
   const drag = dragged(p), between = was && L && L.k === MEM.k - 1 ? Math.hypot(was.x - L.x, was.y - L.y) : 0;
   let from = was ? (between > 6 && !drag ? [L.x, L.y] : [was.x, was.y]) : (L && (MEM.k - L.k <= 45 || isG(p)) ? [L.x, L.y] : null);   // a jump made between steps (taps, timers) counts too
   if (!Wn.__rl_no609subobj) for (const [kk, v] of pre) if (v.o === p) { if (kk !== k) { from = [v.x, v.y]; MV.swap = (MV.swap || 0) + 1; } break; }   // B9 fix: sub swapped into the SAME object (card id changed) starts where the object stood, not at doorFor() or his old card's spot (was a 45-100 px pop)
   if (!from && !first && !isG(p) && !(fo && !L)) { from = doorFor(p); MV.door++; }      // a new man steps on at his door
   if (!from) continue;
   let want = [p.x, p.y];
   const fogo = fo && (p === G.foMe || p === G.foThem || p.role === 'fogo');
   if (foPre && !drag && (p === G.foMe || p === G.foThem) && from) {                    // B10: faceoff man skates to the real dot
    if (L && L.k === MEM.k - 1) from = [L.x, L.y];                                      // a move made between steps (foDown) never counts
    const dot = foDot(G, p), lim = topNow(p) * dt * 1.05 + .02;
    const g = Math.hypot(want[0] - from[0], want[1] - from[1]) <= lim && Math.hypot(want[0] - dot[0], want[1] - dot[1]) < 1.5;   // game jitter on the dot
    MEM.tgt.set(k, { to: dot, foT: G.fo, b10: 1 });
    if (!g) { p.x = from[0]; p.y = from[1]; if (Math.hypot(dot[0] - from[0], dot[1] - from[1]) > .01) skate(G, p, from, dot, dt); MV.b10fo = (MV.b10fo || 0) + 1; }
    if (p.tx != null) { p.tx = dot[0]; p.ty = dot[1]; }
    continue;
   }
   // B13 (Charlie, iPhone: "one faceoff had everyone start on the right side", "goalie ran up, buzzer hit, then started the next
   // play at midline"): a RESTART is not live play. At a faceoff set-up every skater and both goalies skate (brisk, 1.6 x pace)
   // to the spot the game set for the faceoff (formation / crease), the faceoff waits for them (max 4.5 s, then the last
   // ones are placed). Live play and turnovers keep the no-teleport rule. Kill: __rl_no615fo (B12: others stay put).
   if (fo && !fogo && !Wn.__rl_no615fo) {
    let T = MEM.tgt.get(k);
    if (!T || T.foT !== G.fo) { T = { to: [p.x, p.y], foT: G.fo, f615: 1 }; MEM.tgt.set(k, T); MV.f615 = (MV.f615 || 0) + 1; }
    if (drag && between > .01) T.to = [was.x, was.y];
    want = T.to;
    if (p.rest) p.rest = [want[0], want[1]];
    if (p.tx != null) { p.tx = want[0]; p.ty = want[1]; }
    p.x = from[0]; p.y = from[1];
    if ((G.fo.hold609 || 0) >= 4.5) { p.x = want[0]; p.y = want[1]; MV.f615snap = (MV.f615snap || 0) + 1; }
    else if (Math.hypot(want[0] - from[0], want[1] - from[1]) > .01) skate(G, p, from, want, dt, pace(p) * 1.6);
    continue;
   }
   if (fo && !fogo && !isG(p) && !Wn.__rl_no609boxfoout) {                            // box faceoff: stay put, outside the circle
    const T = MEM.tgt.get(k);
    if (!T || T.foT !== G.fo) { const o = outsideCircle(from[0], from[1], sideOf(p) === 'U' ? -1 : 1); MEM.tgt.set(k, { to: o, foT: G.fo }); if (o[0] !== from[0] || o[1] !== from[1]) MV.out++; }
    if (drag && between > .01) MEM.tgt.get(k).to = outsideCircle(was.x, was.y, sideOf(p) === 'U' ? -1 : 1);   // the user dragged him (between steps)
    want = MEM.tgt.get(k).to;
    if (p.rest) p.rest = [want[0], want[1]];
    if (p.tx != null) { p.tx = want[0]; p.ty = want[1]; }
    const ox = p.x, oy = p.y;
    p.x = from[0]; p.y = from[1];
    if (Math.hypot(want[0] - from[0], want[1] - from[1]) > .01) skate(G, p, from, want, dt);
    if (Math.hypot(p.x - ox, p.y - oy) > .01) MV.clamp++;
    continue;
   }
   const jump = Math.hypot(want[0] - from[0], want[1] - from[1]);
   const T = MEM.tgt.get(k);
   const fast = foScr && !drag && jump > topNow(p) * dt * 1.05 + .02;                  // B10: no faster-than-top-speed pop at a GOAL / BUZZER stop or faceoff
   if (fast && jump <= 6) MV.b10fast = (MV.b10fast || 0) + 1;
   if (jump > 6 || fast || (fo && !fogo && !isG(p) && jump > .01 && T && T.foT === G.fo)) {
    MEM.tgt.set(k, { to: want, foT: fo ? G.fo : null });
    p.x = from[0]; p.y = from[1];
    skate(G, p, from, want, dt); MV.clamp++;
    if (p.tx != null && !fo) { p.tx = want[0]; p.ty = want[1]; }
   } else if (T && !fo) {
    // the game left him alone (no AI move this step): keep skating to the spot it asked for; an AI move takes over
    const moved = was ? Math.hypot(p.x - was.x, p.y - was.y) : 0;
    if (moved < .01 && Math.hypot(T.to[0] - p.x, T.to[1] - p.y) > .5) skate(G, p, [p.x, p.y], T.to, dt); else MEM.tgt.delete(k);
   } else if (T && fo && fogo) {
    if (Math.hypot(T.to[0] - p.x, T.to[1] - p.y) > .5) skate(G, p, [p.x, p.y], T.to, dt); else MEM.tgt.delete(k);
   }
  }
  for (const p of G.players || []) { const k = keyOf(p); if (k) MEM.last.set(k, { x: p.x, y: p.y, k: MEM.k }); }
  Wn.BOX609.mem = () => MEM;
  if (!fo) for (const [k, T] of MEM.tgt) if (T.foT) MEM.tgt.delete(k);
 }
 function foPending(G) {
  if (!Wn.__rl_no615fo) for (const p of G.players || []) { const T = MEM.tgt.get(keyOf(p)); if (T && T.f615 && T.foT === G.fo && Math.hypot(T.to[0] - p.x, T.to[1] - p.y) > 1.5) return true; }   // B13: everyone back in place
  if (b10()) { for (const p of [G.foMe, G.foThem]) if (p && (G.players || []).includes(p)) { const d = foDot(G, p); if (Math.hypot(d[0] - p.x, d[1] - p.y) > 1.5) return true; } return false; }
  for (const p of G.players || []) if (p === G.foMe || p === G.foThem || p.role === 'fogo') { const T = MEM.tgt.get(keyOf(p)); if (T && Math.hypot(T.to[0] - p.x, T.to[1] - p.y) > .5) return true; }
  return false;
 }
 const scrNow = () => { try { return screen; } catch (e) { return ''; } };
 try {
  const UF0 = Wn.updateFaceoff;
  if (typeof UF0 === 'function') Wn.updateFaceoff = function (dt) {
   try { const G = G0(); if (G && moveOn(G) && G.fo && G.fo.phase !== 'form' && (Wn.__rl_no609b9bfo || (G.fo.phase === 'ready' && (G.fo.hold609 = (G.fo.hold609 || 0) + (+dt || 0)) < 5)) && MEM.gid === G && foPending(G)) { MV.hold++; return; } } catch (e) { fail('foHold', e); }
   return UF0.apply(this, arguments);
  };
 } catch (e) { fail('wrapUF', e); }
 // B10: the DOWN tap does not move the faceoff men (they skate to the dot in the guard)
 try {
  const FD0 = Wn.foDown;
  if (typeof FD0 === 'function') Wn.foDown = function () {
   const G = G0(); let keep = null;
   try { if (b10() && G && moveOn(G) && G.fo && G.fo.phase === 'form') keep = [G.foMe, G.foThem].filter(Boolean).map(p => [p, p.x, p.y]); } catch (e) { fail('fd', e); }
   const r = FD0.apply(this, arguments);
   if (keep) for (const q of keep) { q[0].x = q[1]; q[0].y = q[2]; }
   return r;
  };
 } catch (e) { fail('wrapFD', e); }
 /* ---------------- F) wall pass comes straight back ----------------                          kill: __rl_no609boxwall
  * Bug (Charlie): "when I pass to the wall it never comes back to me".
  * Cause: v601boards fires the wall pass at the boards and then treats it as a normal loose ball: a mirror bounce
  *   (angle in = angle out, 62% speed). Off the side boards it flies away at the same angle, off the end boards / corners
  *   it goes anywhere; the passer had to guess where to run.
  * Fix: the first touch of the boards turns the wall pass into a pass BACK TO THE PASSER (the game's own pass flight:
  *   it homes on him at pass speed, so it leads him while he runs, and he catches it with the normal catch roll).
  *   Defenders in the lane from the boards to him can still pick it off (the same lane test as throwPass). User + CPU.
  */
 const WP = { tag: 0, ret: 0, pick: 0 };
 LOG.wall = WP;
 let lastCar = null;
 function wallPre(G) {
  const b = G.ball; if (!b) return;
  if (b.wall601 && !b.__609 && (b.state === 'loose' || b.state === 'chase') && lastCar && G.players.includes(lastCar)) { b.__609 = { p: lastCar }; WP.tag++; }
 }
 function wallPost(G) {
  const b = G.ball;
  if (G.carrier && b && b.state === 'held') lastCar = G.carrier;
  if (!b || !b.__609) return;
  const P = b.__609.p;
  if (b.state !== 'loose' && b.state !== 'chase') { b.__609 = null; return; }
  if (!(b.w601n >= 1) || scrNow() !== 'live' || !P || !G.players.includes(P)) { if (!G.players.includes(P)) b.__609 = null; return; }
  // first touch of the boards: back to the passer
  b.__609 = null; b.wall601 = false;
  b.state = 'pass'; b.from = null; b.fromX = b.x; b.to = P; b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0;
  G.carrier = null; G.chase = null; G.gb = null;
  const ex = P.x + BX, ey = P.y + BY, L = Math.max(1, Math.hypot(ex - b.x, ey - b.y));
  b.intercept = null;
  const opp = P.team === 'O' ? 'D' : 'O';
  for (const d of G.players) {
   if (d.team !== opp || d.gk) continue;
   const t = Math.max(0, Math.min(1, ((d.x - b.x) * (ex - b.x) + (d.y - 6 - b.y) * (ey - b.y)) / (L * L)));
   if (t < .1 || t > .9) continue;
   const qx = b.x + (ex - b.x) * t, qy = b.y + (ey - b.y) * t, dist = Math.hypot(d.x - qx, d.y - 6 - qy);
   if (dist < 8 && Math.random() < (1 - dist / 8) * .55 * (DF && DF.intc || 1)) { b.intercept = { d: d, x: qx, y: qy }; WP.pick++; break; }
  }
  WP.ret++;
  try { addFx('txt', b.x, b.y - 10, { s: 'BACK!', col: '#7dff7a', life: .6 }); } catch (e) {}
 }


 /* ---------------- H) box defence sets up in its zone (no press up the floor) ----------------  kill: __rl_no609boxsag
  * Bug (Charlie): "D is playing me so far out I can't settle the ball."
  * Cause: v603boxdef puts the on-ball defender 7 px off the carrier WHEREVER he is (the midline too), and the off-ball men
  *   stay goal-side of their men however high they are, so the whole D met him at centre. It also always played man, even
  *   when the HUD said THEIR D: ZONE.
  * Fix (both teams' AI defenders; the defender you steer is never moved): until the carrier comes within 62 px of the net
  *   (the dashed arc + a few steps) every defender waits inside the top of his zone (56 px from the net: slot / hash area),
  *   the on-ball man on the line ball -> net. Inside the zone v603boxdef's pressure / slides run as before. A short ride
  *   (1.4 s) is allowed right after a change of possession. CPU THEIR D: ZONE: the 4 off-ball defenders hold the box
  *   zone spots (2 high, 2 low) instead of men; MAN stays man.
  */
 const SG = { set: 0, zone: 0, ride: 0 };
 LOG.sag = SG;
 const ZONE_IN = 62, R_SET = 56;
 const ZSP = [[-50, -24], [-50, 24], [-26, -32], [-26, 32]];
 let poss = { k: '', t: 0, G: null };
 function sagCtx(G) {
  const s = scrNow(), b = G.ball; if (!b || !G.players) return null;
  if (s === 'live' && b.state === 'held' && G.carrier && G.carrier.team === 'O') return { dt: 'D', gx: GX, h: G.carrier, cpu: true };
  if (s === 'defense' && b.state === 'held' && G.dcar && G.players.includes(G.dcar)) return { dt: 'O', gx: DGX, h: G.dcar, cpu: false };
  return null;
 }
 function sagPost(G, pre, dt) {
  const C = sagCtx(G);
  const pk = C ? C.dt + '|' + scrNow() : '';
  if (poss.G !== G || pk !== poss.k) { poss = { k: pk, t: G.t, G: G }; }
  if (!C) return;
  if (G.t - poss.t < 1.4) { SG.ride++; return; }
  const h = C.h, gx = C.gx, sgn = gx > MIDX ? 1 : -1, dNet = (x, y) => Math.hypot(x - gx, y - CY);
  const inZone = dNet(h.x, h.y) <= ZONE_IN;
  const zone = C.cpu && G.cpuDef === 'zone' && !Wn.__rl_no609boxzone;
  if (inZone && !zone) return;
  const D = G.players.filter(p => p.team === C.dt && !(p.gk || p.role === 'G' || p.team === 'G' || p.team === 'G2'));
  const free = D.filter(d => !(d.down > 0 || d.stun > 0 || d.kb || d.react > 0 || d.fo || d.b603hit || (C.dt === 'O' && d === G.dctl) || (G.b603 && G.b603.sub && d.pl && G.b603.sub[String(d.pl.id)])));
  const T = new Map();
  if (zone) {
   const onB = free.find(d => d.mark === h);
   const spots = ZSP.map(z => [gx + sgn * z[0], CY + z[1]]);
   const rest = free.filter(d => d !== onB), used = new Set();
   for (const d of rest) { let bi = -1, bd = 1e9; spots.forEach((sp, i) => { if (used.has(i)) return; const q = Math.hypot(sp[0] - d.x, sp[1] - d.y); if (q < bd) { bd = q; bi = i; } }); if (bi >= 0) { used.add(bi); T.set(d, spots[bi]); } }
   if (!inZone && onB) { const L = dNet(h.x, h.y) || 1; T.set(onB, [gx + (h.x - gx) / L * R_SET, CY + (h.y - CY) / L * R_SET]); }
   SG.zone++;
  } else {
   for (const d of free) {
    let tx = d.tx != null ? d.tx : d.x, ty = d.ty != null ? d.ty : d.y;
    if (d.mark === h) { const L = dNet(h.x, h.y) || 1; tx = gx + (h.x - gx) / L * R_SET; ty = CY + (h.y - CY) / L * R_SET; }
    else { const L = dNet(tx, ty); if (L > R_SET) { tx = gx + (tx - gx) / L * R_SET; ty = CY + (ty - CY) / L * R_SET; } else continue; }
    T.set(d, [tx, ty]);
   }
  }
  for (const [d, t] of T) {
   const q = pre && pre.get(d); if (!q) continue;
   const v = Math.max(34, Math.min(46, (+d.spd || 40))) * dt;
   const dx = t[0] - q[0], dy = t[1] - q[1], L = Math.hypot(dx, dy), m = Math.min(L, v);
   d.x = q[0] + (L > .01 ? dx / L * m : 0); d.y = q[1] + (L > .01 ? dy / L * m : 0);
   d.tx = t[0]; d.ty = t[1]; if (m > .05) { d.face603 = dx >= 0 ? 1 : -1; d.anim = (d.anim || 0) + m; }
   SG.set++;
  }
 }

 try {
  const S0 = Wn.step;
  if (typeof S0 === 'function') Wn.step = function (dt) {
   const G = G0();
   let pre = null;
   const wOn = G && isBox(G) && !no('wall') && !G.tutorial && Array.isArray(G.players);
   try { if (wOn) wallPre(G); } catch (e) { fail('wallPre', e); }
   try { if (G && moveOn(G) && Array.isArray(G.players)) pre = snapshot(G); } catch (e) { fail('snap', e); }
   let preO = null;
   const sOn = G && isBox(G) && !no('sag') && !G.online && !G.tutorial && Array.isArray(G.players);
   try { if (sOn) { preO = new Map(); for (const p of G.players) preO.set(p, [p.x, p.y]); } } catch (e) { fail('sagPre', e); }
   const r = S0.apply(this, arguments);
   try { const G2 = G0(); if (sOn && G2 === G) sagPost(G2, preO, Math.min(.05, +dt || 1 / 60)); } catch (e) { fail('sag', e); }
   try { const G2 = G0(); if (pre && G2 === G && moveOn(G2) && Array.isArray(G2.players)) { MV.on++; guard(G2, pre, Math.min(.05, +dt || 1 / 60)); } } catch (e) { fail('guard', e); }
   try { const G2 = G0(); if (wOn && G2 === G) wallPost(G2); } catch (e) { fail('wallPost', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 /* ---------------- G) lobby crew card under every popup ----------------                      kill: __rl_no609boxcrew
  * Bug (Charlie): the lobby CREW card (Doctor Gloom) stays bright ON TOP of popups (FIRST WIN BONUS, ...).
  * Cause: v604lobby puts the crew card's DOM copy at body level, position:fixed z-index:6. Popups live in #ui (z-index 2:
  *   first-win pack, rewards, panel screens) so the card sat above all of them.
  * Fix (stacking only, nothing hidden): the crew card goes to z-index 1 = above the lobby picture (canvas), under #ui and
  *   every popup / panel / picker, so it is dimmed and covered with the rest of the lobby. Item picking is unchanged.
  */
 let crewCss = null;
 function crewTick() {
  try {
   if (!crewCss) { crewCss = document.createElement('style'); crewCss.id = 'box609crew'; crewCss.textContent = '#lob604crew{z-index:1!important}'; (document.head || document.documentElement).appendChild(crewCss); }
   const dis = no('crew'); if (crewCss.disabled !== dis) crewCss.disabled = dis;
  } catch (e) { fail('crew', e); }
  try { if (!no('crewfit')) crewFit(); } catch (e) { fail('crewfit', e); }
 }
 /* G2) crew card centred in its slot (kill __rl_no609boxcrewfit). Bug (Charlie, B8): the card sat ~1 px right / down and
  * ~7 px too wide (overhung the slot frame right and bottom). Cause: v604lobby scales the DOM copy from the card's size
  * measured right after it is built, before v604card's new-design CSS (84 px wide) applies; the scale is then cached.
  * Fix: every frame the card's real box is compared with the slot (the same rect the canvas copy fills) and, if off by
  * more than half a px, re-scaled to fit inside the slot and centred in it. */
 function crewFit() {
  const el = document.getElementById('lob604crew'); if (!el || el.style.display === 'none') return;
  const n = el.querySelector('.c'), card = n && n.firstElementChild; if (!card) return;
  const sp = uiSpecs.find(u => /LOB604 CREW$/.test(u.key)); if (!sp) return;
  const b = cv.getBoundingClientRect(), s = b.width / W;
  const sx = b.left + (sp.x + 2) * s, sy = b.top + (sp.y + 1) * s, sw = (sp.w - 4) * s, sh = (sp.h - 2) * s;
  const r = card.getBoundingClientRect(); if (!r.width || !r.height) return;
  const k0 = parseFloat((n.style.transform.match(/scale\(([\d.]+)\)/) || [])[1] || '1') || 1;
  const k = k0 * Math.min(sw / r.width, sh / r.height), cw = r.width / k0 * k, ch = r.height / k0 * k;
  const er = el.getBoundingClientRect(), lx = sx + (sw - cw) / 2 - er.left, ty = sy + (sh - ch) / 2 - er.top;
  const ok = Math.abs(r.left - (er.left + lx)) < .5 && Math.abs(r.top - (er.top + ty)) < .5 && Math.abs(r.width - cw) < .5;
  if (ok) return;
  n.style.transform = 'scale(' + k.toFixed(4) + ')'; n.style.left = lx.toFixed(2) + 'px'; n.style.top = ty.toFixed(2) + 'px';
  LOG.crewFit = (LOG.crewFit || 0) + 1;
 }

 /* ---------------- per-frame hooks ---------------- */
 try {
  const F0 = Wn.frame;
  if (typeof F0 === 'function') Wn.frame = function () { tabsTick(); crewTick(); return F0.apply(this, arguments); };
 } catch (e) { fail('wrapFrame', e); }
 Wn.BOX609.shiftU = shiftU;
})();
