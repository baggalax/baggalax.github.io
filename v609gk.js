/* v609gk.js - BAGGA LAX 1.6 B9 (Friday): YOUR GOALIE MOVES 8 WAYS AND FACES WHERE HE GOES (box + field).
 * Kill switches: __rl_no609gk (all), __rl_no609gkmove (box movement only), __rl_no609gkface (facing only).
 * BUG 1 (Charlie): "the goalie only moves forward and back" (box).
 *   Cause (touch-joystick trace of the goalie carrying the ball): v601rink's gkClamp runs after every step and pins EVERY
 *   goalie's y to CY +/- MOUTH (6 px) and his x in front of the goal line, even the goalie who has the ball and is out of
 *   his crease, so up / down did nothing (down 6 px vs 27 px in field) and he slid back to the post line.
 *   Fix: the clamp keeps its job for the goalie in his set (no ball); a goalie WITH the ball (clear holder or carrier)
 *   keeps the position the game moved him to. Box only (field has no gkClamp).
 * BUG 2 (Charlie): "he only ever faces one direction".
 *   Cause: the carrying goalie is always drawn with the side frames (g_move / g_idle, bxgoalie_run / stand_side) facing
 *   the attack end; there were no front / back standing frames for play.
 *   Fix: while the goalie with the ball is OUT of his crease and moving, his frame follows his move direction:
 *   left / right = side frames flipped, down (toward the camera) = the front standing frame (box: bxgoalie_stand_front,
 *   field: lobby_goalie), up = a back frame made at load from them (box: the approved kneel-back head on the standing
 *   body; field: the front frame mirrored with the cage turned to the back of the helmet). Gear / colours come from the
 *   same kit + variant path (names keep the goalie prefixes the gear code knows). In his crease he keeps the set stance
 *   facing the shooter (unchanged). User + CPU goalies alike. Ids, keys and net unchanged (draw-only + offline box move).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GK609) return;
 const LOG = { err: 0, lastErr: null, keep: 0, face: 0, built: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v609gk', w, e); } catch (x) {} };
 const no = k => !!(Wn.__rl_no609gk || Wn.__rl_v124gb || (k && Wn['__rl_no609gk' + k]));
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 Wn.GK609 = { LOG: LOG, vel: h => { try { return VEL.get(h) || null; } catch (e) { return null; } } };   // v634: read-only, v634ball puts the ball in the stick of the view drawn here
 const isK = p => !!(p && (p.gk || p.team === 'G' || p.team === 'G2' || p.role === 'G'));
 function holder(G) {
  if (!G || !G.ball) return null;
  if (G.carrier && isK(G.carrier) && G.ball.state === 'held') return G.carrier;
  if (G.dcar && isK(G.dcar) && G.ball.state === 'held') return G.dcar;
  if (G.ball.state === 'clear' && G.dclear && isK(G.dclear.holder)) return G.dclear.holder;
  try { if (G.cpu && G.cpu.holder && isK(G.cpu.holder)) return G.cpu.holder; } catch (e) {}
  return null;
 }
 const ownNet = p => (p.x < MIDX ? DGX : GX);
 const outOfCrease = p => Math.hypot(p.x - ownNet(p), p.y - CY) > CREASE + 1;

 /* ---------- 1) box: the goalie with the ball is not pinned to the pipes ---------- */
 let rec = null;
 function remember() { try { const G = G0(); const h = holder(G); rec = h ? { p: h, x: h.x, y: h.y } : null; } catch (e) { rec = null; } }
 for (const fn of ['updateLive', 'updateDefense']) {
  try {
   const F0 = Wn[fn];
   if (typeof F0 === 'function') Wn[fn] = function () { const r = F0.apply(this, arguments); remember(); return r; };
  } catch (e) { fail('wrap' + fn, e); }
 }
 const VEL = new WeakMap();
 try {
  const S0 = Wn.step;
  if (typeof S0 === 'function') Wn.step = function () {
   rec = null;
   const G = G0(), h0 = holder(G), p0 = h0 ? [h0.x, h0.y] : null;
   const r = S0.apply(this, arguments);
   try {
    const G2 = G0();
    if (rec && G2 === G && G && G.box601 && !no() && !no('move') && holder(G) === rec.p) {
     const p = rec.p, dx = rec.x - p.x, dy = rec.y - p.y;
     if (Math.abs(dx) > .01 || Math.abs(dy) > .01) {
      p.x = rec.x; p.y = Math.max(FT + 6, Math.min(FB - 3, rec.y)); LOG.keep++;
      if (G.ball && (G.ball.state === 'held' || G.ball.state === 'clear')) { G.ball.x -= dx; G.ball.y -= (p.y === rec.y ? dy : 0); }
     }
    }
    // smoothed move direction of the goalie with the ball (for drawing)
    const h = holder(G2);
    if (h && p0 && h === h0) {
     const v = VEL.get(h) || { x: 0, y: 0, d: null };
     v.x = v.x * .7 + (h.x - p0[0]) * .3; v.y = v.y * .7 + (h.y - p0[1]) * .3;
     const sp = Math.hypot(v.x, v.y);
     if (sp > .12) v.d = Math.abs(v.y) > Math.abs(v.x) * 1.2 ? (v.y > 0 ? 'D' : 'U') : (v.x > 0 ? 'R' : 'L');
     v.mv = sp > .12;
     VEL.set(h, v);
    }
   } catch (e) { fail('post', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 /* ---------- 2) facing frames ---------- */
 const FR = () => RL12.FR;
 function mirror(rows) { return rows.map(r => r.split('').reverse().join('')); }
 function buildBack() {
  const F = FR();
  try {
   if (!F.bxgoalie_stand_back609 && F.bxgoalie_stand_front && F.bxgoalie_kneel_back) {
    const fr = F.bxgoalie_stand_front, kb = F.bxgoalie_kneel_back, body = mirror(fr[3]);
    const rows = body.map((r, i) => i <= 8 && kb[3][i] && kb[3][i].length === r.length ? kb[3][i] : r);
    F.bxgoalie_stand_back609 = [fr[3][0].length - 1 - fr[0], fr[1], fr[2], rows]; LOG.built++;
   }
   if (!F.lobby_goalie_back609 && F.lobby_goalie) {
    const fr = F.lobby_goalie, w = fr[3][0].length, rows = mirror(fr[3]);
    // head rows: the cage / face (c S Z C and the visor o's inside the helmet) becomes the back of the helmet
    let top = -1; for (let i = 0; i < rows.length; i++) if (rows[i].indexOf('H') >= 0) { top = i; break; }
    if (top >= 0) for (let i = top; i < Math.min(rows.length, top + 9); i++) {
     const r = rows[i].split(''); const L = r.findIndex(c => 'oHhwcSZC'.indexOf(c) >= 0); let R = -1; for (let q = r.length - 1; q >= 0; q--) if ('oHhwcSZC'.indexOf(r[q]) >= 0 && 'MmnX'.indexOf(r[q]) < 0) { R = q; break; }
     if (L < 0 || R < 0) continue;
     // stop at the stick (M m n X) on the left after mirroring
     for (let q = L; q <= R; q++) { if ('MmnX'.indexOf(r[q]) >= 0) continue; if ('cSZC'.indexOf(r[q]) >= 0) r[q] = 'H'; else if (r[q] === 'o' && q > L && q < R && i > top + 2) r[q] = 'h'; }
     rows[i] = r.join('');
    }
    F.lobby_goalie_back609 = [w - 1 - fr[0], fr[1], fr[2], rows]; LOG.built++;
   }
  } catch (e) { fail('build', e); }
 }
 const SIDE = /^(bxgoalie_run[01]|bxgoalie_stand_side|g_move[01]|g_idle)(~.*)?$/;
 // 1.6 B9b (Charlie, B9 device: "the goalie STILL only faces one direction"). Cause: the facing only ran while the goalie
 // with the ball was OUT of his crease; a goalie you drive with the ball is mostly IN or at his crease (clears start
 // there), where the box goalie is drawn with his crease frames (kneel / stand front, back, side) that the name test
 // skipped. Fix: YOUR goalie (your carrier / your clear holder) with the ball faces his move direction anywhere, crease frames included; the CPU
 // goalie and the in-crease set (no ball) are unchanged. Kill: __rl_no609gkcrease
 const SIDE2 = /^(bxgoalie_(kneel_(front|back|side|side_L)|stand_front|kd[1-3]))(~.*)?$/;
 const mine = h => {   // the goalie YOU are driving: your carrier (live) or your clear holder (defence, not a CPU clear)
  if (no('crease') || !h) return false;
  try { const G = G0(), s = scr(); if (s === 'live') return G.carrier === h; if (s === 'defense') return !!(G.dclear && G.dclear.holder === h && !G.cpuClear && !(G.cpu && G.cpu.holder === h)); } catch (e) {}
  return false;
 };
 const faceOn = h => outOfCrease(h) || mine(h);
 try {
  const D0 = RL12.draw;
  RL12.draw = function (gg, name, x, y, kit, faceRight, opts) {
   try {
    if (!no() && !no('face') && typeof name === 'string' && (SIDE.test(name) || SIDE2.test(name))) {
     const G = G0(), h = holder(G);
     if (h && Math.abs(x - Math.round(h.x)) <= 2 && Math.abs(y - Math.round(h.y)) <= 2 && (SIDE.test(name) ? faceOn(h) : mine(h)) && (scr() === 'live' || scr() === 'defense')) {
      const v = VEL.get(h);
      if (v && v.d) {
       buildBack();
       const box = /^bx/.test(name), F = FR();
       const a = arguments, args = Array.prototype.slice.call(a);
       if (v.d === 'L' || v.d === 'R') { args[5] = v.d === 'R'; if (box && SIDE2.test(name) && F.bxgoalie_stand_side) args[1] = 'bxgoalie_stand_side'; }
       else {
        const n = v.d === 'D' ? (box ? 'bxgoalie_stand_front' : 'lobby_goalie') : (box ? 'bxgoalie_stand_back609' : 'lobby_goalie_back609');
        if (F[n]) { args[1] = n; args[5] = true; if (v.mv && (Math.floor((h.anim || G.t * 8 || 0) / 3) & 1)) args[3] = y - 1; }
       }
       LOG.face++;
       return D0.apply(this, args);
      }
     }
    }
   } catch (e) { fail('draw', e); }
   return D0.apply(this, arguments);
  };
 } catch (e) { fail('wrapDraw', e); }

 /* ---------- 3) the ball follows the stick side (left / back views have the stick on the other side) ---------- */
 let mir = null;
 function facing(h) { const v = h && VEL.get(h); return v && v.d; }
 try {
  const BN0 = Wn.drawBallNow, BD0 = Wn.ballDot;
  if (typeof BN0 === 'function' && typeof BD0 === 'function') {
   Wn.drawBallNow = function () {
    mir = null;
    try {
     if (!no() && !no('face') && (scr() === 'live' || scr() === 'defense')) {
      const G = G0(), h = holder(G), d = facing(h);
      if (h && (d === 'L' || d === 'U') && faceOn(h)) mir = Math.round(h.x);
     }
    } catch (e) { fail('ballPre', e); }
    try { return BN0.apply(this, arguments); } finally { mir = null; }
   };
   Wn.ballDot = function (x, y) {
    if (mir != null) { const a = Array.prototype.slice.call(arguments); a[0] = 2 * mir - x - 1; LOG.ball = (LOG.ball || 0) + 1; return BD0.apply(this, a); }
    return BD0.apply(this, arguments);
   };
  }
 } catch (e) { fail('wrapBall', e); }
})();
