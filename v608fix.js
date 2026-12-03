/* v608fix.js - Bagga Lax 1.6 B8 (Friday): fixes for Jonny's B8 QA list. Each part has its own kill switch.
 * All parts off: window.__rl_no608 = true.
 *
 * 1. BOX WALL PASS, BOTTOM BOARDS (kill __rl_no608wall)
 *    Bug: double-tap on the bottom boards never fired a wall pass with touch (top boards 7/7, bottom 0/6).
 *    Cause: the bottom boards sit just above the HUD button row (MAN/ZONE, CHIRP, 3-3, SUB). Touch hit-testing snaps a
 *    finger tap that lands NEAR a button onto that button, so the pointerdown target was the invisible .hb button,
 *    not the rink, and v601boards' onTap returns for any target inside #ui.
 *    Fix: a window-capture pointerdown (runs before v601boards' document listener). When the tap point is NOT inside any
 *    button's real rect (so it was only snapped to it), it is near the boards, and it is a box live play with the user's
 *    carrier holding the ball, the event's target is pointed back at the canvas so v601boards counts it, and the snapped
 *    button's click from that same tap is swallowed. A tap that is really inside a button is untouched.
 * 2. LOBBY GOALIE STICKS (kill __rl_no608gk, set before load)
 *    Bug: lobby / locker / bench goalie heroes: the FIELD goalie's stick head floated high above-right of the helmet with
 *    8 bare shaft cells down to the glove (in game the head sits beside the helmet, 3 cells over the glove); the BOX
 *    goalie's upside-down head sat on the floor right under the glove with 1 shaft cell, so it read as a grey block.
 *    Cause: game.js lobbyMakeFrames pastes the g_idle head at the top of the 7 extra rows (above the helmet);
 *    v605spr gkStick hangs the full 11-row goalie head straight under the glove on the box FRONT frames, the floor
 *    leaves no room for its 2 planned shaft cells.
 *    Fix (frame data, once): field lobby_goalie head moved 4 down / 2 right (beside the face, like g_idle) with a short
 *    angled shaft into the glove; box front frames (stand, kneel, kd1-3) drop 2 middle rows of the head and show a
 *    3-cell shaft from the glove, head still upside down in line with it, bottom row unchanged. Same palette letters,
 *    so the equipped stick / tape colours still apply. In-game front frames are the same frames, so lobby = game.
 *    Also (kill __rl_no608mesh): on the BIG heroes (lobby / locker / GET READY, 3+ screen px per sprite cell) the goalie
 *    head's mesh was a whole-cell grey/white checkerboard, which read as a 'missing texture' block. The mesh cells are
 *    now drawn as a net: light strings round a half-cell dark hole per cell (same two stick colours, read from the baked sprite, so the equipped stick shows), like
 *    the skaters' half-pixel head. Small sprites (game, bench, cards) are untouched.
 * 3. BOX LOBBY HERO 'CAGE UP' IDLE (kill __rl_no608cage, set before load)
 *    Bug: in some box lobby idle poses grey blocks showed above the top-left of the helmet and at the left cheek.
 *    Cause: not a stick: the cage flip-up idle (v601boxspr bx_lobby_cg3) folds the cage into 2 NEW rows above the helmet,
 *    wider than the dome, with its hinge straps 1 cell off the helmet sides; the BASIC / fit label over the hero covers
 *    the middle of that bar, so only its ends + the straps showed, floating.
 *    Fix: the folded cage sits ON the dome instead (bar across the helmet top row, bars + hinge ends on the next row),
 *    no extra rows, nothing outside the helmet outline; face open as before. Feet anchor unchanged.
 * 4. BOX GOALIE 9-12 PX SNAPS (kill __rl_no608gksnap)
 *    Bug: 3-10 times a box game a goalie jumped 9-12 px in ONE frame, during loose balls and clears.
 *    Cause: a teleport-like snap, two files fighting: v602boxatk holdShot (runs before AND after the frame) walks the
 *    goalie toward the shot spot by up to 6 px a call, past the pipes (e.g. y 75 / 108 with the box band 85-97);
 *    v601rink gkClamp (box rule: goalie centre between the pipes) runs inside the frame and pulls him back next frame.
 *    Fix: the same band is applied once more at the very end of every box frame (after holdShot), so a goalie never
 *    ends a frame outside it and there is nothing to snap back. Same rule for the user's and the CPU's goalie.
 *
 * 5. BOX END-LINE ENTRY (kill __rl_no608endx)
 *    Bug: rarely a CPU skater stood on the end boards (x = 8, 3 frames). Fix: box skaters end every live / defense
 *    frame at least 8 px inside the end boards (both teams, same rule). Goalies are covered by part 4.
 * 6. CARD COUNT CHIP (kill __rl_no608chip)
 *    Bug: the owned-count chip ('X4') sat on the left end of the card's bottom bar ('HOF NO. 86', team + number) on the
 *    new card faces, in the grid and much bigger in the close-up. Cause: style.css puts .ct at the card's bottom-left
 *    corner, which the v604 face (60 x 84, art window 6..54 x 6..46) uses for its bottom text bar.
 *    Fix: on v604 faces only (.k604) the chip sits inside the art window's bottom-right corner (empty dark area; the
 *    type tag is bottom-LEFT). Old-design cards keep the old spot.
 * 7. BOX HUD: PLAYBOOK UNDER SUB (kill __rl_no608pb)
 *    Bug: at 667x375 the PLAYBOOK button was sometimes placed right under the box SUB button, so a PLAYBOOK tap opened SUB.
 *    Cause: v39pb picks a free spot from the buttons already on screen ('this frame so far' + the ones it saw after the
 *    last render). The box SUB button is drawn by a render wrapper that runs after v39pb's, so it never sees SUB; when the
 *    MAN/ZONE button is already in the list it puts PLAYBOOK just right of it = on top of SUB.
 *    Fix: while PLAYBOOK picks its spot, a stand-in for SUB (its exact v425sp spot: right of MAN/ZONE, or last frame's)
 *    is in the list (taken out again before anything else runs, so no extra button exists). PLAYBOOK then takes its usual
 *    other spot (left of CHIRP). Field games untouched.
 * 8. BOX SUB: SAME BENCH PLAYER CHOSEN TWICE (kill __rl_no608sub)
 *    Bug: 3 of 30 box sims: a player who had just subbed on 'moved' 8-27 px a frame for 2-10 s.
 *    Cause: not speed: two copies of the SAME player were on the floor. v603boxflow benchPick skips bench players who are
 *    on the floor, but not one already picked by another change still walking to the door. Two changes started a few
 *    frames apart both picked him; both swapped him in at the door = the same player on two bodies (the sim, which tracks
 *    players by id, saw him jump between the two every frame).
 *    Fix: at the end of every box frame, a pending change whose incoming player is already on the floor or already
 *    coming on in an earlier change is cancelled (the man stays on; the normal sub logic starts a fresh change later).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__v608) return; Wn.__v608 = 1;
 const OFF = k => !!(Wn.__rl_no608 || Wn[k]);
 const G0 = () => { try { return game; } catch (e) { return null; } };

 /* ---------- 1. wall pass on the bottom boards ---------- */
 let swallow = null;   // { el, t } the snapped button whose click belongs to a rink tap
 Wn.addEventListener('pointerdown', e => {
  try {
   if (OFF('__rl_no608wall') || Wn.__rl_no601boards) return;
   const G = G0(), B = Wn.BOARDS601, t = e.target;
   if (!G || !G.box601 || !B || screen !== 'live' || !G.carrier || !G.ball || G.ball.state !== 'held') return;
   if (!/^(O|G2|U)$/.test(String(G.carrier.team))) return;
   if (!t || !t.classList || !t.classList.contains('hb') || !t.closest('#ui')) return;
   const p = toLogical(e);
   // really on a button? then it is a button tap
   for (const u of uiSpecs) if (p.x >= u.x && p.x <= u.x + u.w && p.y >= u.y && p.y <= u.y + u.h) return;
   const w = B.walls(), m = 14, wx = p.x + (typeof camX === 'number' ? camX : 0), wy = p.y;
   if (!(wx < w.x0 + m || wx > w.x1 - m || wy < w.y0 + m || wy > w.y1 - m)) return;
   Object.defineProperty(e, 'target', { configurable: true, get: () => cv });
   swallow = { el: t, t: performance.now() };
  } catch (er) {}
 }, true);
 Wn.addEventListener('click', e => {
  try {
   if (!swallow || OFF('__rl_no608wall')) return;
   if (performance.now() - swallow.t > 700) { swallow = null; return; }
   if (e.target === swallow.el) { e.stopImmediatePropagation(); e.preventDefault(); swallow = null; }
  } catch (er) {}
 }, true);
 /* ---------- 2. goalie sticks on the lobby / front goalie frames ---------- */
 const GK608 = Wn.GK608 = { done: [], err: null };
 const isHd = c => c === 'M' || c === 'm' || c === 'n';
 function fieldGk() {
  const FR = RL12.FR, f = FR.lobby_goalie; if (!f || f.__g608) return false;
  const R = f[3].map(r => r.split('')), h = R.length, w0 = R[0].length, HB = 7 + 4, DX = 2, DY = 4;
  const hd = []; for (let y = 0; y < HB; y++) for (let x = 0; x < w0; x++) if (isHd(R[y][x])) hd.push([x, y, R[y][x]]);
  if (hd.length < 20) return false;
  const w = Math.max(w0, Math.max(...hd.map(c => c[0])) + 1 + DX);
  for (const r of R) while (r.length < w) r.push('.');
  hd.forEach(([x, y]) => { R[y][x] = '.'; });
  let sx = -1; for (let y = HB; y < h; y++) { const i = R[y].indexOf('X'); if (i >= 0) { sx = i; break; } }
  if (sx < 0) return false;
  for (let y = 0; y <= HB + 8 && y < h; y++) if (R[y][sx] === 'X') R[y][sx] = '.';
  hd.forEach(([x, y, c]) => { R[y + DY][x + DX] = c; });
  const hb = Math.max(...hd.map(c => c[1])) + DY;                       // throat row
  const th = hd.filter(c => c[1] + DY === hb).map(c => c[0] + DX), tx = Math.min(...th) + 1;   // 2nd throat cell, as g_idle
  let gy = -1; for (let y = hb + 1; y < h; y++) if (R[y][sx - 1] === 'G' || R[y][sx - 2] === 'G') { gy = y; break; }
  if (gy < 0) gy = hb + 5;
  // angled shaft from the throat down to the glove column
  for (let y = hb + 1; y < gy; y++) { const k = (y - hb) / (gy - hb), x = Math.round(tx + (sx - tx) * k); if (R[y][x] === '.') R[y][x] = 'X'; }
  for (let y = gy; y < h && y <= gy + 9; y++) if (R[y][sx] === '.') R[y][sx] = 'X';
  FR.lobby_goalie = [f[0], f[1], f[2], R.map(r => r.join(''))]; FR.lobby_goalie.__g608 = 1;
  GK608.done.push('lobby_goalie');
  return true;
 }
 function boxFront(key) {
  const FR = RL12.FR, f = FR[key]; if (!f || f.__g608) return;
  const R = f[3].map(r => r.split('')), h = R.length, w = R[0].length, S0 = R.map(r => r.slice());
  let top = null;
  for (let y = 0; y < h; y++) for (let x = Math.ceil(w / 2); x < w; x++) if ('XYv'.indexOf(R[y][x]) >= 0 && (!top || y < top[1])) top = [x, y];
  if (!top) return;
  const hd = []; for (let y = top[1] + 1; y < h; y++) for (let x = 0; x < w; x++) if (isHd(R[y][x])) hd.push([x, y]);
  if (hd.length < 30) return;
  const hy0 = Math.min(...hd.map(c => c[1])), hy1 = Math.max(...hd.map(c => c[1]));
  if (hy0 > top[1] + 2 || hy1 - hy0 < 8) return;                         // only the 'head hangs right under the glove' layout
  const hx0 = Math.min(...hd.map(c => c[0])), hx1 = Math.max(...hd.map(c => c[0]));
  const nb = (x, y) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const r = S0[y + b]; if (r && isHd(r[x + a])) return true; } return false; };
  // the head block (head cells + its dark ring), then clear it (body under it comes back from the mirrored left side)
  const blk = [];
  for (let y = hy0 - 1; y <= hy1 + 1; y++) { const row = []; for (let x = hx0 - 1; x <= hx1 + 1; x++) { const c = (S0[y] || [])[x]; row.push(c && (isHd(c) || (c === 'o' && nb(x, y))) ? c : '.'); } blk.push(row); }
  for (let y = hy0 - 1; y <= hy1 + 1 && y < h; y++) for (let x = hx0 - 1; x <= hx1 + 1 && x < w; x++) {
   if (x < 0 || y < 0) continue; const c = S0[y][x]; if (!(isHd(c) || (c === 'o' && nb(x, y)))) continue;
   const mx = w - 1 - x, m = mx >= 0 && mx < x ? S0[y][mx] : '.';
   R[y][x] = m && m !== '.' && !isHd(m) && 'XYv'.indexOf(m) < 0 ? m : '.';
  }
  // drop 2 rows from the widest part of the head (keeps the mesh pattern), hang it 2 rows lower: bottom row unchanged
  const cut = 1 + 4; blk.splice(cut, 2);
  const ny0 = hy0 - 1 + 2;
  blk.forEach((row, i) => row.forEach((c, j) => { if (c === '.') return; const y = ny0 + i, x = hx0 - 1 + j; if (!R[y] || x >= w) return; if (isHd(c) || R[y][x] === '.') R[y][x] = c; }));
  for (let y = top[1]; y <= hy0 + 1; y++) R[y][top[0]] = 'X';            // the shaft: glove -> throat, 3 cells
  FR[key] = [f[0], f[1], f[2], R.map(r => r.join(''))]; FR[key].__g608 = 1;
  GK608.done.push(key);
 }
 const BOXK = /^bxgoalie_(stand_front|kneel_front|kd[123])(~|$)/;
 function sweepGk() {
  try {
   if (OFF('__rl_no608gk') || typeof RL12 === 'undefined' || !RL12.FR) return;
   let n = 0;
   if (fieldGk()) n++;
   for (const k of Object.keys(RL12.FR)) if (BOXK.test(k) && !RL12.FR[k].__g608) { boxFront(k); n++; }
   return n;
  } catch (e) { GK608.err = String(e && e.message || e); }
 }
 GK608.sweep = sweepGk;
 if (!OFF('__rl_no608gk')) {
  const pre = typeof RL12 !== 'undefined' && RL12.FR && !!RL12.FR.lobby_goalie;
  sweepGk();
  if (pre) try { RL12.FR.__pad608 = null; } catch (e) {}                   // frame set changed size: v590stick re-indexes
  try {
   const M0 = Wn.lobbyMakeFrames;
   if (typeof M0 === 'function') Wn.lobbyMakeFrames = function () { const r = M0.apply(this, arguments); try { if (!OFF('__rl_no608gk')) fieldGk(); } catch (e) {} return r; };
  } catch (e) {}
  // variants (gear / tape / throat) are built later from these frames by name; catch any built from an old copy
  for (const fn of ['lobbyFrame', 'vsFrame', 'frame12']) {
   try {
    const F0 = Wn[fn]; if (typeof F0 !== 'function') continue;
    Wn[fn] = function () { const n = F0.apply(this, arguments); try { if (typeof n === 'string' && BOXK.test(n) && RL12.FR[n] && !RL12.FR[n].__g608 && !OFF('__rl_no608gk')) boxFront(n); } catch (e) {} return n; };
   } catch (e) {}
  }
 }
 /* ---------- 3. box lobby hero cage-up pose ---------- */
 const CGK = /^bx_lobby_cg3(~|$)/;
 function cage3(key) {
  const FR = RL12.FR, f = FR[key]; if (!f || f.__c608 || OFF('__rl_no608cage')) return false;
  const R = f[3].map(r => r.split(''));
  const added = r => r.indexOf('c') >= 0 && r.indexOf('H') < 0 && r.join('').replace(/[.oc]/g, '') === '';
  if (!(added(R[0]) && added(R[1]))) return false;                        // already on the dome (idempotent)
  R.splice(0, 2);
  // the hinge straps that hung outside the helmet outline
  for (let y = 0; y < 4; y++) { const r = R[y], a = r.indexOf('o'), b = r.lastIndexOf('o'); for (let x = 0; x < r.length; x++) if (r[x] === 'c' && (x < a || x > b)) r[x] = '.'; }
  const fill = (y, alt) => { const r = R[y]; const a = r.indexOf('o'), b = r.lastIndexOf('o'); if (a < 0 || b - a < 3) return; for (let x = a + 1, i = 0; x < b; x++, i++) if (!alt || i % 2 === 0) r[x] = 'c'; };
  fill(1, false); fill(2, true);
  FR[key] = [f[0], f[1] - 2, f[2], R.map(r => r.join(''))]; FR[key].__c608 = 1;
  GK608.done.push(key);
  return true;
 }
 GK608.cage3 = cage3;
 if (!OFF('__rl_no608cage')) {
  let n = 0; try { for (const k of Object.keys(RL12.FR)) if (CGK.test(k) && cage3(k)) n++; } catch (e) {}
  if (n) try { RL12.FR.__pad608c = null; } catch (e) {}
  for (const fn of ['lobbyFrame', 'vsFrame']) {
   try {
    const F0 = Wn[fn]; if (typeof F0 !== 'function') continue;
    Wn[fn] = function () { const n = F0.apply(this, arguments); try { if (typeof n === 'string' && CGK.test(n)) cage3(n); } catch (e) {} return n; };
   } catch (e) {}
  }
 }
 /* ---------- 8. box sub: never the same bench man twice ---------- */
 const SUB608 = Wn.SUB608 = { cancel: 0, dup: 0 };
 const pid = p => p && p.pl && p.pl.id != null ? String(p.pl.id) : null;
 function subGuard(G) {
  const S = G.b603 && G.b603.sub; if (!S) return;
  const keys = Object.keys(S);
  const on = new Map(); for (const p of G.players) { const k = pid(p); if (k) on.set(k, (on.get(k) || 0) + 1); }
  const seen = new Set();
  keys.sort((a, b) => (S[a].t0 || 0) - (S[b].t0 || 0));
  for (const k of keys) {
   const e = S[k], inId = e && e.inPl && e.inPl.id != null ? String(e.inPl.id) : null;
   if (!inId) continue;
   if (on.has(inId) || seen.has(inId)) { delete S[k]; SUB608.cancel++; continue; }
   seen.add(inId);
  }
  for (const n of on.values()) if (n > 1) { SUB608.dup++; break; }   // diagnostics only (should stay 0)
 }
 /* ---------- 4 + 5. end-of-frame box clamps ---------- */
 const BX608 = Wn.BX608 = { gk: 0, endx: 0 };
 try {
  const S0 = Wn.step;
  if (typeof S0 === 'function') Wn.step = function () {
   const r = S0.apply(this, arguments);
   try {
    const G = G0();
    if (G && G.box601 && !Wn.__rl_no601rink && (screen === 'live' || screen === 'defense') && Array.isArray(G.players)) {
     const gkOn = !OFF('__rl_no608gksnap'), exOn = !OFF('__rl_no608endx');
     if (!OFF('__rl_no608sub')) subGuard(G);
     for (const p of G.players) {
      if (!p) continue;
      if (p.team === 'G' || p.team === 'G2' || p.gk) {
       if (!gkOn) continue;
       const lo = CY - MOUTH, hi = CY + MOUTH;
       if (p.y < lo || p.y > hi) { p.y = p.y < lo ? lo : hi; BX608.gk++; }
      } else if (exOn && p.pl && typeof FL === 'number' && p.y > FT && p.y < FB && !(p.down > 0) && !(G.b603 && G.b603.sub && G.b603.sub[p.pl.id])) {
       // only a skater ON the floor who has drifted onto the end boards (0..8 px); anyone staged off the rink is left alone
       if (p.x < 8 && p.x > 0) { p.x = 8; BX608.endx++; } else if (p.x > FL - 8 && p.x < FL) { p.x = FL - 8; BX608.endx++; }
      }
     }
    }
   } catch (e) {}
   return r;
  };
 } catch (e) {}
 /* ---------- 6. card count chip ---------- */
 try {
  if (!OFF('__rl_no608chip')) {
   const st = document.createElement('style'); st.id = 'v608chip';
   st.textContent = '#panel .c17.k604 .ct,.c17.k604 .ct{left:auto!important;top:auto!important;right:calc(10% + 1px)!important;bottom:calc(45.24% + 1px)!important}';
   (document.head || document.documentElement).appendChild(st);
  }
 } catch (e) {}
 /* ---------- 7. box HUD: keep PLAYBOOK off the SUB button ---------- */
 try {
  let subR = null;   // { k: screen key prefix, x, y, w, h } of last frame's box SUB button
  const RD = Wn.render;
  if (typeof RD === 'function') Wn.render = function () {
   const r = RD.apply(this, arguments);
   try {
    subR = null;
    const G = G0();
    if (G && G.box601 && !OFF('__rl_no608pb')) { const u = uiSpecs.find(u => u && u.label === 'SUB' && /SUB421/.test(u.key) && u.y > H / 2); if (u) subR = { k: u.key.slice(0, u.key.indexOf('|') + 1), x: u.x, y: u.y, w: u.w, h: u.h }; }
   } catch (e) {}
   return r;
  };
  const DP = Wn.drawPlaybookBtn;
  if (typeof DP === 'function') Wn.drawPlaybookBtn = function () {
   let ph = null;
   try {
    const G = G0();
    if (G && G.box601 && !OFF('__rl_no608pb') && typeof screenKey === 'function' && !uiSpecs.some(u => u && u.label === 'SUB' && u.y > H / 2)) {
     const k0 = screenKey() + '|', d = uiSpecs.find(q => q && q.key === k0 + 'DEFENSE MAN ZONE');
     let R = null;
     if (d) {   // the exact spot v425sp gives SUB this frame: right of MAN/ZONE (its hit box is 1 left, 3 up, +4 wide, +6 tall)
      const y = H - 11 - (typeof sa2403Dy === 'function' ? sa2403Dy(H - 11, 11) : 0), x = Math.min(Math.round(d.x + d.w + 3), W - 26 - 4);
      R = { x: x - 1, y: y - 3, w: 30, h: 16 };
     } else if (subR && subR.k === k0) R = subR;
     if (R) { ph = { key: k0 + 'SUB608~', label: 'SUB', x: R.x, y: R.y, w: R.w, h: R.h, fn: () => {} }; uiSpecs.push(ph); }
    }
   } catch (e) { ph = null; }
   try { return DP.apply(this, arguments); }
   finally { if (ph) { const i = uiSpecs.indexOf(ph); if (i >= 0) uiSpecs.splice(i, 1); } }
  };
 } catch (e) {}
 /* ---------- 2b. fine goalie mesh on big heroes ---------- */
 const MC = new WeakMap(), GKN = /^(lobby_goalie|bxgoalie_|g_)/;
 function meshOf(img) {
  let v = MC.get(img); if (v !== undefined) return v;
  v = null;
  try {
   const I = Wn.STICK590 && STICK590.analyse && STICK590.analyse(img);
   if (I && GKN.test(String(I.name).split('~')[0]) && RL12.FR[I.name]) {
    const rows = RL12.FR[I.name][3], Wd = I.wd, off = I.off | 0, d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data;
    const cells = [], col = {};
    for (let r = 0; r < rows.length; r++) for (let q = 0; q < Wd; q++) { const c = rows[r][I.flip ? Wd - 1 - q : q]; if (c !== 'm' && c !== 'n') continue; const X = q + off, Y = r + off, i = (Y * img.width + X) * 4; if (d[i + 3] < 200) continue; if (!col[c]) col[c] = 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')'; cells.push([X, Y]); }
    if (cells.length >= 12 && col.m && col.n) v = { cells, m: col.m, n: col.n };
   }
  } catch (e) { v = null; }
  MC.set(img, v); return v;
 }
 function mesh(ctx, img, a) {
  if (OFF('__rl_no608mesh') || !img || img.tagName !== 'CANVAS' || img.width > 64 || img.height > 64) return;
  let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, s;
  if (a.length === 5) { dx = a[1]; dy = a[2]; s = a[3] / img.width; }
  else if (a.length === 9) { sx = a[1]; sy = a[2]; sw = a[3]; sh = a[4]; dx = a[5]; dy = a[6]; s = a[7] / sw; }
  else return;
  if (!(s >= 3)) return;
  const M = meshOf(img); if (!M) return;
  const h = s / 2, f0 = ctx.fillStyle;
  for (const [X, Y] of M.cells) {
   if (X < sx || X >= sx + sw || Y < sy || Y >= sy + sh) continue;
   const x = dx + (X - sx) * s, y = dy + (Y - sy) * s;
   ctx.fillStyle = M.m; ctx.fillRect(x, y, s, s);
   ctx.fillStyle = M.n; ctx.fillRect(x + h / 2, y + h / 2, h, h);   // a dark hole in light strings = a net, not a board
  }
  ctx.fillStyle = f0;
 }
 const meshHook = d0 => function (img) { const r = d0.apply(this, arguments); try { mesh(this, img, arguments); } catch (e) {} return r; };
 try {
  const P = CanvasRenderingContext2D.prototype; P.drawImage = meshHook(P.drawImage);
  try { if (typeof off !== 'undefined' && off.getContext) { const gx = off.getContext('2d'); if (Object.prototype.hasOwnProperty.call(gx, 'drawImage')) gx.drawImage = meshHook(gx.drawImage); } } catch (e) {}
 } catch (e) {}
})();
