/* v601boards.js - BAGGA LAX 1.6 B1: BOX LAX BOARDS (Charlie: wall pass / self alley-oop + missed shots off the boards).
 * Gameplay change, box games only (game.box601). Field games are untouched.
 * Bug/ask: in box a missed shot or a loose ball going out stopped play (OUT OF BOUNDS, WIDE - THEIR BALL) like field.
 * Cause: the field rules in updateLooseBall / updateDefense / startChase treat the end line + sidelines as out of bounds.
 * Fix (box only):
 *  1. BOARDS: a loose ball bounces off the side boards, the end boards and the round corners (v601rink's arc) with a real
 *     reflection (angle in = angle out, 0.62 speed kept). It never goes out of bounds, so no stoppage.
 *  2. MISSED SHOTS: a wide/high shot (the user's or the CPU's) flies on as a live ball, hits the boards and comes back as a
 *     ground ball. About 18% of board bounces carry straight to the nearest player (any team).
 *  3. WALL PASS / SELF ALLEY-OOP: the ball carrier DOUBLE-TAPS on or near the boards (within 14 px of a wall, both taps
 *     within 0.35 s and 26 px of each other): he fires the ball at that spot of the boards, it rebounds off the curve and
 *     he has to run onto it; anyone can pick it off. Taps anywhere else keep their old meaning (pass, shot, dodge, switch).
 * Same for the user and the CPU (the boards are physics, not a user rule). Online box is out of scope (box is offline).
 * No ids, storage keys or net messages. Kill switch: window.__rl_no601boards = true. */
(function () {
 'use strict';
 const Wn = window;
 const off = () => !!(Wn.__rl_no601boards || Wn.__rl_v124gb);
 if (Wn.BOARDS601) return;
 const LOG = { err: 0, lastErr: null, bounce: 0, toPlayer: 0, shotMiss: 0, dMiss: 0, wall: 0, taps: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v601boards', w, e); } catch (x) {} };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = G => !off() && !!(G && G.box601);
 const KEEP = .62, P_PLAYER = .18, CR = 20;
 const walls = () => ({ x0: Math.max(2, DEND + 1), x1: Math.min(FL - 3, ENDX - 1), y0: FT + 1, y1: FB - 1 });
 function toPlayer(G, b) {
  let best = null, bd = 1e9;
  for (const p of G.players || []) { if (!p.pl || (typeof isKeeper === 'function' && isKeeper(p))) continue; const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd && d > 12) { bd = d; best = p; } }
  if (!best) return false;
  const sp = Math.max(70, Math.hypot(b.vx, b.vy)), dx = best.x - b.x, dy = best.y - b.y, d = Math.hypot(dx, dy) || 1;
  b.vx = dx / d * sp; b.vy = dy / d * sp;
  LOG.toPlayer++;
  return true;
 }
 // reflect a moving ball off the rink walls (straight boards + round corners); returns true when it bounced
 // v634 (Charlie: a slow ball hit one wall, then another, and suddenly sped up a lot): the first-bounce carry to the nearest
 // player re-aimed the ball at max(70, speed) = a slow ball shot off at 70, and a grazing corner kept almost all its speed.
 // Now every board hit LOSES speed: after the bounce (+ any carry) the ball is at most 85% of its speed before it. The
 // WALL PASS (b.wall601) is untouched. Kill: window.__rl_no634bnc
 const KEEP_MAX = .85;
 function bounce(G, b, dt) {
  const w = walls();
  let hit = false;
  const s0 = Math.hypot(b.vx || 0, b.vy || 0);
  const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
  if (nx < w.x0 && b.vx < 0) { b.x = w.x0; b.vx = -b.vx * KEEP; b.vy *= .85; hit = true; }
  else if (nx > w.x1 && b.vx > 0) { b.x = w.x1; b.vx = -b.vx * KEEP; b.vy *= .85; hit = true; }
  if (ny < w.y0 && b.vy < 0) { b.y = w.y0; b.vy = -b.vy * KEEP; b.vx *= .85; hit = true; }
  else if (ny > w.y1 && b.vy > 0) { b.y = w.y1; b.vy = -b.vy * KEEP; b.vx *= .85; hit = true; }
  // round corners (the same arc v601rink draws + keeps players in)
  const cs = [[CR, FT - 1 + CR], [FL - 1 - CR, FT - 1 + CR], [CR, FB + 1 - CR], [FL - 1 - CR, FB + 1 - CR]];
  const cx = nx < cs[0][0] ? cs[0][0] : nx > cs[1][0] ? cs[1][0] : null, cy = ny < cs[0][1] ? cs[0][1] : ny > cs[2][1] ? cs[2][1] : null;
  if (cx != null && cy != null) {
   const dx = nx - cx, dy = ny - cy, d = Math.hypot(dx, dy), lim = CR - 2;
   if (d > lim && d > 0) {
    const ux = dx / d, uy = dy / d, vn = b.vx * ux + b.vy * uy;
    if (vn > 0) { b.vx -= (1 + KEEP) * vn * ux; b.vy -= (1 + KEEP) * vn * uy; b.x = cx + ux * lim; b.y = cy + uy * lim; hit = true; }
   }
  }
  if (hit) {
   LOG.bounce++;
   if (!b.w601n) b.w601n = 0;
   b.w601n++;
   if (b.w601n === 1 && !b.wall601 && Math.random() < P_PLAYER) toPlayer(G, b);
   if (!b.wall601 && !Wn.__rl_no634bnc) { const s1 = Math.hypot(b.vx, b.vy), cap = s0 * KEEP_MAX; if (s1 > cap && s1 > 0) { b.vx *= cap / s1; b.vy *= cap / s1; LOG.capped = (LOG.capped || 0) + 1; } }
   try { if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap(); } catch (e) {}
   try { addFx('pop', b.x, b.y); } catch (e) {}
  }
  return hit;
 }
 /* ---------- loose ball (offense screen) ---------- */
 try {
  const UL0 = Wn.updateLooseBall;
  if (typeof UL0 === 'function') Wn.updateLooseBall = function (dt) {
   const G = G0();
   try { if (on(G) && G.ball && (G.ball.state === 'loose' || G.ball.state === 'chase')) { G.ball.state = 'loose'; G.chase = null; bounce(G, G.ball, dt); } } catch (e) { fail('loose', e); }
   return UL0.apply(this, arguments);
  };
 } catch (e) { fail('wrapUL', e); }
 /* ---------- the user's missed shot: no chase-to-the-end-line, the ball flies on and comes off the boards ---------- */
 try {
  const SC0 = Wn.startChase;
  if (typeof SC0 === 'function') Wn.startChase = function () {
   const G = G0(), b = G && G.ball;
   try {
    if (on(G) && b && b.state === 'shot') {
     LOG.shotMiss++;
     b.w601n = 0; b.wall601 = false;
     // v634 (Charlie: crease finishes "hit the pipe almost every time"): this is a WIDE shot, not a pipe - it was handed to
     // popLoose as 'pipe', so every box miss showed "PIPE! GROUND BALL!". Now 'wide' = "GROUND BALL!" (same ball, same
     // shot clock: v599's pipe reset only follows a real pipeBonk). Kill: window.__rl_no634pipe
     popLoose(b.x, b.y, b.vx * .8, b.vy * .8, Wn.__rl_no634pipe ? 'pipe' : 'wide');
     return;
    }
   } catch (e) { fail('chase', e); }
   return SC0.apply(this, arguments);
  };
 } catch (e) { fail('wrapSC', e); }
 /* ---------- v634: close box finishes ring the pipe less (the game rolls PIPE_P 7.2% on every shot, any range) ---------- */
 // In box, a shot from close range (the game's own 'near', < 44 px) keeps its pipe only 3 times in 10 (~2% of those shots);
 // a cancelled pipe flies to the goal-line point the goalie already read (gk.dive, kept just inside the posts), so the
 // goalie's normal save / goal rules decide it. Far shots unchanged. Kill: window.__rl_no634pipe
 const PIPE_KEEP_NEAR = .3;
 try {
  const RS0 = Wn.releaseShot;
  if (typeof RS0 === 'function') Wn.releaseShot = function () {
   const G = G0(), c = G && G.carrier;
   const near = !!(c && typeof GX === 'number' && Math.hypot(GX - c.x, CY - c.y) < 44);
   const r = RS0.apply(this, arguments);
   try {
    const b = G && G.ball;
    if (!Wn.__rl_no634pipe && on(G) && near && b && b.state === 'shot' && b.pipe && b.shooter === c && Math.random() > PIPE_KEEP_NEAR) {
     const gk = G.goalie, ty0 = gk && typeof gk.dive === 'number' ? gk.dive : (b.target ? b.target.y : CY), ty = Math.max(CY - MOUTH + 1, Math.min(CY + MOUTH - 1, ty0)), sp = Math.hypot(b.vx, b.vy), a = Math.atan2(ty - b.y, GX - b.x);
     b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.pipe = null; LOG.pipeOff = (LOG.pipeOff || 0) + 1;
    }
   } catch (e) { fail('pipe', e); }
   return r;
  };
 } catch (e) { fail('wrapRS', e); }
 /* ---------- defense screen: the CPU's missed shot + loose balls off the boards ---------- */
 try {
  const UD0 = Wn.updateDefense;
  if (typeof UD0 === 'function') Wn.updateDefense = function (dt) {
   const G = G0(), b = G && G.ball;
   try {
    if (on(G) && b) {
     if (b.state === 'shot' && b.vx < 0) {
      const nx = b.x + b.vx * dt;
      if (nx <= DGX && b.x > DGX) {
       const t = (b.x - DGX) / (b.x - nx || 1), cy = b.y + (b.vy * dt) * t;
       if (Math.abs(cy - CY) > MOUTH + 2.5) {                                        // wide: live off the end boards
        LOG.dMiss++;
        b.state = 'loose'; b.w601n = 0; b.wall601 = false; b.z = 7; b.vz = 30; b.vx *= .8; b.vy *= .8;
        G.dcar = null;
       }
      }
     }
     if (b.state === 'loose') bounce(G, b, dt);
    }
   } catch (e) { fail('def', e); }
   return UD0.apply(this, arguments);
  };
 } catch (e) { fail('wrapUD', e); }
 /* ---------- every frame, before the game (and the v423/v488 out-of-bounds predictors) look at the ball ---------- */
 try {
  const ST0 = Wn.step;
  if (typeof ST0 === 'function') Wn.step = function (dt) {
   const G = G0(), b = G && G.ball;
   try { if (on(G) && b && (b.state === 'loose' || b.state === 'chase') && typeof dt === 'number') { if (b.state === 'chase') { b.state = 'loose'; G.chase = null; } bounce(G, b, Math.min(.05, dt)); } } catch (e) { fail('step', e); }
   return ST0.apply(this, arguments);
  };
 } catch (e) { fail('wrapStep', e); }
 /* ---------- WALL PASS: double tap on / near the boards ---------- */
 let last = null;
 function nearWall(x, y) {
  const w = walls(), m = 14;
  return x < w.x0 + m || x > w.x1 - m || y < w.y0 + m || y > w.y1 - m;
 }
 function wallPass(G, tx, ty) {
  const c = G.carrier, b = G.ball, w = walls();
  // the aim point ON the boards: push the tap out to the nearest wall
  const d = [[tx - w.x0, w.x0, ty], [w.x1 - tx, w.x1, ty], [ty - w.y0, tx, w.y0], [w.y1 - ty, tx, w.y1]].sort((a, q) => a[0] - q[0])[0];
  const ax = Math.max(w.x0, Math.min(w.x1, d[1])), ay = Math.max(w.y0, Math.min(w.y1, d[2]));
  const sx = c.x + (typeof BX === 'number' ? BX : 0), sy = c.y + (typeof BY === 'number' ? BY : 0);
  const dx = ax - sx, dy = ay - sy, dist = Math.hypot(dx, dy) || 1, sp = Math.max(170, Math.min(260, 120 + dist * 1.2));
  // B31 v635 (Charlie: "PIPE" every fake + shot up close): a wall pass is not a pipe - no "PIPE! GROUND BALL!" cue. Kill: __rl_no635wall
  const AF = Wn.addFx; if (!Wn.__rl_no635wall && typeof AF === 'function') Wn.addFx = function (k, x, y, o) { if (k === 'cue' && o && /^PIPE!/.test(String(o.s || ''))) return; return AF.apply(this, arguments); };
  try { popLoose(sx, sy, dx / dist * sp, dy / dist * sp, 'pipe'); } finally { if (Wn.addFx !== AF) Wn.addFx = AF; }
  b.wall601 = true; b.w601n = 0; b.z = 6; b.vz = 26;
  LOG.wall++;
  try { addFx('txt', c.x, c.y - 26, { s: 'OFF THE WALL!', col: '#7dff7a', life: .8 }); } catch (e) {}
 }
 // our own capture listener (pointer events fire for mouse AND touch), so the game's input locks can't eat the 2nd tap
 function onTap(e) {
  const G = G0();
  try {
   if (!on(G) || screen !== 'live' || !G.carrier || !G.ball || G.ball.state !== 'held' || typeof toLogical !== 'function') return;
   // 1.6 B8 QA: only the USER's carrier (O / G2 / U = the user's side, as in game.js) - a double tap near the boards while
   // the CPU had the ball made the CPU carrier fire it off the wall. Kill: window.__rl_no606wall
   if (!Wn.__rl_no606wall && !/^(O|G2|U)$/.test(String(G.carrier.team))) { last = null; return; }
   if (e.target && e.target.closest && e.target.closest('#ui,#panel,button')) return;
   // 1.6 B14 (Charlie): moving the joystick along the BOTTOM boards fired wall passes. Cause: this listener counted EVERY
   // finger, so the joystick finger (and re-touching the stick) near the boards was a "tap". Fix: a touch that starts in the
   // joystick zone (left half) while no other finger holds the stick IS the joystick: never a wall-pass tap. Mouse unchanged.
   // Kill: window.__rl_no616wall
   if (!Wn.__rl_no616wall && e.pointerType !== 'mouse') { let jh = false; try { jh = !!(joy && pointers.has(joy.id)); } catch (x) {} const p0 = toLogical(e); if (p0.x < W / 2 && !jh) { last = null; LOG.joySkip = (LOG.joySkip | 0) + 1; return; } }
   const p = toLogical(e), wx = p.x + (typeof camX === 'number' ? camX : 0), wy = p.y, t = performance.now() / 1000;
   if (!nearWall(wx, wy)) { last = null; return; }
   // B31 v635: taps on the crease circles (shots / fakes) or while FAKE / BTB is armed are never a wall-pass double tap
   // (up close the circles sit by the end boards: fake + shot = 2 quick taps near the wall fired a wall pass). Kill: __rl_no635wall
   if (!Wn.__rl_no635wall) { let cz = false; try { const S6 = Wn.SHOT26; cz = !!(S6 && S6.circlesOn() && S6.inTap() && S6.quad(wx, wy, true)) || !!(Wn.V507FAKE && V507FAKE.F && (V507FAKE.F.armed || V507FAKE.F.fake && t - V507FAKE.F.fake.t < 2)) || !!(Wn.V609 && V609.BT && V609.BT.armed); if (!cz) for (const el of document.querySelectorAll('#ui .hb')) { if (!/^live\|[a-z]+614$/.test(String(el.dataset.k || ''))) continue; const bb = el.getBoundingClientRect(); if (e.clientX >= bb.left && e.clientX <= bb.right && e.clientY >= bb.top && e.clientY <= bb.bottom) { cz = true; break; } } } catch (x) {} if (cz) { last = null; LOG.circSkip = (LOG.circSkip | 0) + 1; return; } }
   LOG.taps++;
   if (last && t - last.t < .35 && Math.hypot(wx - last.x, wy - last.y) < 26) { last = null; wallPass(G, wx, wy); }
   else last = { t, x: wx, y: wy };
  } catch (er) { fail('tap', er); }
 }
 document.addEventListener('pointerdown', onTap, true);
 Wn.BOARDS601 = { on: () => !off(), LOG, walls, wallPass: (x, y) => { const G = G0(); if (on(G) && G.carrier) wallPass(G, x, y); } };
})();
