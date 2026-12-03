/* v602boxgk.js - BAGGA LAX 1.6 B5: BOX GOALIE RULES + THE GOALIE OUT OF HIS CREASE (box games only; field goalie untouched).
 * BUG (Charlie): your box goalie out of his crease stayed on his KNEES, and when he dodged he turned into a FIELD skater.
 *   Cause: v601boxspr maps every keeper frame to a kneel angle (frame12), and the ball carrier is drawn by drawDodger12,
 *   which draws 'idle' / 'run' / the dodge poses through draw12ns -> boxName(name, keeper = false) -> bx_ SKATER frames.
 *   Fix: a box goalie OUT of his crease stands and runs as the box goalie (bxgoalie_stand_side + 2 new run frames made
 *   from it: the pad legs step), with his own gear and upside-down goalie stick (both are in the frame); a dodge is the same
 *   goalie frames with the dodge's lean / spin. Back in the crease he drops to his knees again (v601boxspr as before).
 * NLL GOALIE RULES (box only, user + CPU the same):
 *  1. Out of the crease he has no crease protection: no GOALIE INTERFERENCE call, he can be checked and hit (keeperInCrease).
 *  2. HAND BALL: a goalie outside his crease who gains a loose ball can bobble it into his glove (rarer with good GB):
 *     'HAND BALL - TURNOVER'.
 *  3. RE-ENTRY: carrying the ball out of the crease and back in = 'CREASE VIOLATION - TURNOVER'.
 *  4. Out of the crease he can body-check a carrier who runs by (STR-based) and be checked (1).
 *  5. HAND SAVES: in the crease ~7 % of his saves are a glove / hand stop: a short pixel glove pop + 'GLOVE SAVE!'.
 * Kill switches: __rl_no602gk (all), __rl_no602gkspr (sprite fix only). No ids, keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXGK602 || typeof RL12 === 'undefined' || !RL12.FR) return;
 const off = k => !!(Wn.__rl_no602gk || Wn.__rl_v124gb || (k && Wn['__rl_no602' + k]));
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = (G, k) => !off(k) && !!(G && G.box601) && !G.online;
 const LOG = { err: 0, lastErr: null, outFr: 0, dodge: 0, hand: 0, reentry: 0, gkHit: 0, glove: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v602gk', w, e); } catch (x) {} };
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const keeper = p => { try { return !!p && isKeeper(p); } catch (e) { return !!(p && (p.gk || p.team === 'G' || p.team === 'G2')); } };
 const goalX = p => p.x > MIDX ? GX : DGX;
 const inCr = (p, pad) => Math.hypot(p.x - goalX(p), p.y - CY) <= CREASE + (pad || 0);
 const rating = (p, k) => { try { return +(p.pl.r[k] || 70); } catch (e) { return 70; } };

 /* ---------- run frames from the standing side frame ---------- */
 function makeRun() {
  const S = RL12.FR.bxgoalie_stand_side; if (!S || RL12.FR.bxgoalie_run0) return;
  const rows = S[3], n = rows.length, from = n - 11;
  const sh = (r, d) => d > 0 ? '.' + r.slice(0, -1) : r.slice(1) + '.';
  RL12.FR.bxgoalie_run0 = [S[0], S[1], S[2], rows.map((r, i) => i >= from && i < n - 2 ? sh(r, i % 2 ? 1 : -1) : r)];
  RL12.FR.bxgoalie_run1 = [S[0], S[1] - 1, S[2], rows.slice(0, n - 1)];
 }
 try { makeRun(); } catch (e) { fail('run', e); }
 function outFrame(p) {
  const t = typeof menuT === 'number' ? menuT : 0, moving = t - (p._mv == null ? -9 : p._mv) < .12;
  if (!moving) return 'bxgoalie_stand_side';
  return ((Math.floor((p.anim || 0) / 4) & 1) ? 'bxgoalie_run1' : 'bxgoalie_run0');
 }
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) {
   const n = F0.apply(this, arguments);
   try {
    const G = G0();
    if (on(G, 'gkspr') && keeper(p) && !(p.down > 0) && !inCr(p, 2) && RL12.FR.bxgoalie_run0) { LOG.outFr++; return outFrame(p); }
   } catch (e) { fail('frame', e); }
   return n;
  };
  const DD0 = Wn.drawDodger12;
  if (typeof DD0 === 'function') Wn.drawDodger12 = function (p, kit, faceRight) {
   const G = G0();
   try {
    if (on(G, 'gkspr') && keeper(p) && typeof drawPlayer12 === 'function') {
     const A = p.dodgeA;
     if (!A) return drawPlayer12(p, kit, faceRight);           // the box goalie frame (kneel in the crease, standing out of it)
     LOG.dodge++;
     const k = cl(A.t / A.dur, 0, 1), lean = Math.round(Math.sin(k * Math.PI) * 2) * (A.vx >= 0 ? 1 : -1);
     const spin = A.kind !== 'split' && k > .3 && k < .7;      // roll / spin: he turns his back through the middle
     const fr = spin ? !faceRight : faceRight;
     g.save(); g.translate(lean, 0);
     try { return drawPlayer12(p, kit, fr); } finally { g.restore(); }
    }
   } catch (e) { fail('dodge', e); }
   return DD0.apply(this, arguments);
  };
 } catch (e) { fail('wrapDraw', e); }

 /* ---------- 1. no crease protection outside the crease ---------- */
 try {
  const KC0 = Wn.keeperInCrease;
  if (typeof KC0 === 'function') Wn.keeperInCrease = function (d, r) {
   const k = KC0.apply(this, arguments);
   try { const G = G0(); if (k && on(G) && !inCr(k, 0)) return null; } catch (e) {}
   return k;
  };
 } catch (e) { fail('kic', e); }

 /* ---------- 2/3/4 per frame ---------- */
 function turnover(G, user, label, sub) {
  try { ruleCall(label, sub, user ? 'uturn' : 'cturn', { x: G.ball.x, y: G.ball.y }); } catch (e) { fail('call', e); }
 }
 let prevHolder = null, prevLoose = false;
 function tick(G, dt) {
  const b = G.ball; if (!b) return;
  const holder = screen === 'live' ? G.carrier : (G.dcar || (G.dclear && G.dclear.holder)) || null;
  const loose = b.state === 'loose' || b.state === 'chase';
  // 2. hand ball: the frame a goalie out of his crease comes up with a loose ball
  // 1.6 B29c (Charlie: remove hand ball): OFF. Only on if window.__rl_630handball is set (testing).
  if (Wn.__rl_630handball && holder && keeper(holder) && prevLoose && holder !== prevHolder && !inCr(holder, 2) && !holder.hb602) {
   holder.hb602 = 1;
   const p = cl(.22 - (rating(holder, 'gb') - 60) / 250, .06, .22);
   if (Math.random() < p) { LOG.hand++; const user = holder.team === 'O' || holder.team === 'G2'; turnover(G, user, 'HAND BALL', user ? 'GOALIE GLOVED IT OUTSIDE THE CREASE - THEIR BALL' : 'GOALIE GLOVED IT OUTSIDE THE CREASE - YOUR BALL'); prevHolder = holder; prevLoose = false; return; }
  }
  // 3. re-entry
  if (holder && keeper(holder) && b.state === 'held') {
   if (!inCr(holder, 3)) holder.out602 = true;
   else if (holder.out602 && inCr(holder, -2)) {
    holder.out602 = false; LOG.reentry++;
    const user = holder.team === 'O' || holder.team === 'G2';
    turnover(G, user, 'CREASE VIOLATION', user ? 'GOALIE CARRIED IT BACK IN - THEIR BALL' : 'GOALIE CARRIED IT BACK IN - YOUR BALL');
   }
  }
  if (!holder || !keeper(holder)) for (const p of G.players) { if (keeper(p)) { p.out602 = false; p.hb602 = 0; } }
  // 4. a goalie out of the crease checks a carrier who runs by him
  if (holder && !keeper(holder) && b.state === 'held') {
   for (const k of G.players.concat(G.gk2 ? [G.gk2] : [])) {
    if (!keeper(k) || k === holder || k.down > 0 || inCr(k, 2)) continue;
    const mine = k.team === 'O' || k.team === 'G2', hisU = holder.team === 'O';
    if (mine === hisU) continue;
    if (Math.hypot(k.x - holder.x, k.y - holder.y) > 6 || (k.chk602 || 0) > G.t) continue;
    k.chk602 = G.t + 1.2;
    if (Math.random() < cl(.3 + (rating(k, 'str') - rating(holder, 'str')) / 80, .1, .55)) { try { knockDown(holder, k, 0, .5); LOG.gkHit++; } catch (e) {} }
   }
  }
  prevHolder = holder; prevLoose = loose;
 }

 /* ---------- 5. glove / hand saves ---------- */
 const GL = [];
 try {
  const GS0 = Wn.goalieSave12;
  if (typeof GS0 === 'function') Wn.goalieSave12 = function (gk, cy) {
   const r = GS0.apply(this, arguments);
   try {
    const G = G0();
    if (on(G) && gk && inCr(gk, 3) && Math.random() < .07) {
     LOG.glove++;
     const right = gk.x > MIDX;
     GL.push({ x: gk.x + (right ? -5 : 5), y: (cy || CY) - 10, t: 0, c: (gk._kit && gk._kit.shorts) || (gk._kit && gk._kit.jersey) || '#2c3a4a' });
     try { addFx('txt', gk.x, gk.y - 32, { s: 'GLOVE SAVE!', col: '#8fe3f0', life: .9 }); } catch (e) {}
    }
   } catch (e) { fail('glove', e); }
   return r;
  };
 } catch (e) { fail('wrapSave', e); }
 function gloveDraw(dt) {
  for (const q of GL) {
   q.t += dt;
   const up = q.t < .12 ? Math.round(q.t / .12 * 3) : 3, x = Math.round(q.x), y = Math.round(q.y) - up;
   rect(x - 2, y - 1, 5, 5, '#0b1a20'); rect(x - 1, y, 3, 3, q.c); rect(x - 1, y - 2, 1, 2, q.c); rect(x + 1, y - 2, 1, 2, q.c); px(x, y + 1, '#ffffff');
   if (q.t < .2) { px(x + 3, y - 2, '#ffffff'); px(x - 3, y - 2, '#ffffff'); }
  }
  for (let i = GL.length - 1; i >= 0; i--) if (GL[i].t > .45) GL.splice(i, 1);
 }
 try {
  const DP0 = Wn.drawPlayers;
  if (typeof DP0 === 'function') Wn.drawPlayers = function () { const r = DP0.apply(this, arguments); try { if (GL.length) gloveDraw(1 / 60); } catch (e) { fail('gd', e); } return r; };
  const S0 = Wn.step;
  Wn.step = function (dt) {
   const r = S0.apply(this, arguments);
   try { const G = G0(); if (on(G) && (screen === 'live' || screen === 'defense')) tick(G, dt); } catch (e) { fail('tick', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }
 Wn.BOXGK602 = { LOG: LOG, inCr: inCr, outFrame: outFrame };
})();
