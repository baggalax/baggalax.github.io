/* v641hockey.js - BAGGA LAX 1.6.2 / 1.7 (Friday): HOCKEY PASS + HOCKEY SHOT, and NAMED GOALS.
 * Ask (Charlie, Dec 8): "if you pass right as or after a ground ball while your player's bent over (leave him bent over slightly
 *  longer) he should hockey pass, and hockey shot the same way. Special goals - hockey goal, BTB, crease dive etc - should say that
 *  on the goal pop-up (BTB GOAL!). After a hockey pass no pop-up. Make an animation for the hockey pass and shot."
 * A HOCKEY PASS / SHOT is a pass or shot let go while the player is still bent over from scooping a ground ball (v37s scoop pose,
 *  now held a little longer: v37s.js). The stick sweeps low along the ground through the ball instead of a normal throw
 *  (v442anim: SHOTK.hockey + the pass rig). Pass / shot speed, aim and odds are the game's own - only the look changes.
 * GOAL POP-UP: the game's GOAL! banner says which goal it was: HOCKEY GOAL!, BTB GOAL!, CREASE DIVE GOAL!, JUMP SHOT GOAL!,
 *  QUESTION MARK GOAL!, CREASE FINISH GOAL!, OVER THE SHOULDER GOAL! (2 pointers: 2PT BTB GOAL! ...). The sub line is unchanged.
 * Kill switches: window.__rl_no641hk (hockey pass / shot), __rl_no641goal (named goals).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.HK641) return;
 const LOG = { err: 0, errs: [], pass: 0, shot: 0, goals: {} };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(Wn.__rl_no641hk || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 // still bent over from a ground ball (v37s: the scoop pose that follows picking the ball up)
 function bent(c) {
  try {
   const V = Wn.V37S; if (!V || !c) return false;
   if (typeof V.scoopOn === 'function') return !!V.scoopOn(c);
   const S = V.S; return !!(S && S.sc && S.sc.p === c && S.t - S.sc.t0 < (V.DUR || .23));
  } catch (e) { return false; }
 }
 function special(c) { try { const V = Wn.V609; return !!(V && (V.BT && (V.BT.firing || V.BT.fire) || V.J && V.J.on && V.J.c === c)); } catch (e) { return false; } }

 /* ---- the shot ---- */
 try {
  const RS0 = Wn.releaseShot;
  if (typeof RS0 === 'function' && !RS0.__h641) {
   const RS1 = function () {
    let pre = null;
    try { const G = G0(), c = G && G.carrier; if (!off() && c && c.team === 'O' && !G.tutorial && bent(c) && !special(c)) pre = c; } catch (e) {}
    const r = RS0.apply(this, arguments);
    try {
     const G = G0(), b = G && G.ball;
     if (pre && b && b.state === 'shot' && b.shooter === pre) {
      b.h641 = 'shot'; LOG.shot++;
      if (pre.shot20 && pre.shot20.type !== 'ots') pre.shot20.type = 'hockey';
      else if (!pre.shot20) pre.shot20 = { type: 'hockey', t0: menuT, one: false, top: false, x: pre.x, y: pre.y };
     }
    } catch (e) { fail('shot', e); }
    return r;
   };
   for (const k in RS0) try { RS1[k] = RS0[k]; } catch (e) {}
   RS1.__h641 = 1; Wn.releaseShot = RS1;
  }
 } catch (e) { fail('shot0', e); }

 /* ---- the pass ---- */
 try {
  const TP0 = Wn.throwPass;
  if (typeof TP0 === 'function' && !TP0.__h641) {
   const TP1 = function () {
    let pre = null;
    try { const G = G0(), c = G && G.carrier; if (!off() && c && c.team === 'O' && !G.tutorial && bent(c) && !special(c)) pre = c; } catch (e) {}
    const r = TP0.apply(this, arguments);
    try {
     const G = G0(), b = G && G.ball;
     if (pre && b && b.state === 'pass' && b.from === pre) { b.h641 = 'pass'; pre.h641T = pre.shootT0; LOG.pass++; }
    } catch (e) { fail('pass', e); }
    return r;
   };
   for (const k in TP0) try { TP1[k] = TP0[k]; } catch (e) {}
   TP1.__h641 = 1; Wn.throwPass = TP1;
  }
 } catch (e) { fail('pass0', e); }

 /* ---- the goal pop-up ---- */
 function nameOf(b) {
  if (!b) return null;
  if (b.h641 === 'shot') return 'HOCKEY';
  const f = b.f609; if (f && f.k) return { btb: 'BTB', dive: 'CREASE DIVE', jump: 'JUMP SHOT', qm: 'QUESTION MARK', tap: 'CREASE FINISH' }[f.k] || null;
  if (b.t609) return 'CREASE FINISH';
  if (b.s25 && b.s25.type === 'TAP-IN') return 'CREASE FINISH';
  if (b.shooter && b.shooter.shot20 && b.shooter.shot20.type === 'ots') return 'OVER THE SHOULDER';
  return null;
 }
 try {
  const EP0 = Wn.endPossession;
  if (typeof EP0 === 'function' && !EP0.__h641) {
   const EP1 = function (kind) {
    let nm = null;
    try { const G = G0(); if (kind === 'goal' && !Wn.__rl_no641goal && G && !G.tutorial) nm = nameOf(G.ball); } catch (e) {}
    const r = EP0.apply(this, arguments);
    try {
     const G = G0();
     if (nm && G && G.banner && G.banner.kind === 'goal' && /GOAL/.test(G.banner.txt || '')) {
      let tx = (/^2PT/.test(G.banner.txt) ? '2PT ' : '') + nm + ' GOAL!';
      // too wide for the banner (2PT OVER THE SHOULDER GOAL! ran off both edges of the 320 px field): OTS
      try { if (typeof textW === 'function' && typeof W === 'number' && textW(tx, tx.length > 9 ? 3 : 4) > W - 12) tx = tx.replace('OVER THE SHOULDER', 'OTS'); } catch (e) {}
      G.banner.txt = tx;
      LOG.goals[nm] = (LOG.goals[nm] | 0) + 1;
     }
    } catch (e) { fail('goal', e); }
    return r;
   };
   for (const k in EP0) try { EP1[k] = EP0[k]; } catch (e) {}
   EP1.__h641 = 1; Wn.endPossession = EP1;
  }
 } catch (e) { fail('goal0', e); }

 /* ---- 1.7: field HUD on iPads (4:3 = narrow game width): TIMEOUT was drawn over the clock ('Q1 1:30' read '21 1:30').
    Same fix the box HUD already had (v615play): when the button would reach the clock, it is drawn narrower (its tap box too).
    Kill: __rl_no641to ---- */
 try {
  const TB0 = Wn.drawTimeoutBtn;
  if (typeof TB0 === 'function' && !TB0.__t641) {
   const TB1 = function (bw) {
    let G = null; try { G = G0(); } catch (e) {}
    try {
     if (!off() && !Wn.__rl_no641to && G && !G.box601 && typeof W === 'number' && typeof textW === 'function') {
      const lab = G.brave ? 'BRAVEHEART' : perLabel(G) + ' ' + (G.ot ? 'SUDDEN' : fmtClock(G.clock));
      const bx = (+bw || 0) + 4, cl = Math.floor(W / 2 - textW(lab) / 2) - 2, need = bx + 42 - cl;
      if (need > 0) {
       const k = Math.max(.55, (42 - need) / 42), n0 = uiSpecs.length;
       g.save(); g.translate(bx, 0); g.scale(k, 1); g.translate(-bx, 0);
       try { return TB0.apply(this, arguments); } finally {
        g.restore();
        for (let i = n0; i < uiSpecs.length; i++) { const u = uiSpecs[i]; if (/TIMEOUT/.test(u.label || '') || /TIMEOUT/.test(u.key || '')) { u.x = bx + (u.x - bx) * k; u.w *= k; } }
       }
      }
     }
    } catch (e) { fail('to', e); }
    return TB0.apply(this, arguments);
   };
   for (const k in TB0) try { TB1[k] = TB0[k]; } catch (e) {}
   TB1.__t641 = 1; Wn.drawTimeoutBtn = TB1;
  }
 } catch (e) { fail('to0', e); }

 /* ---- 1.7 (Charlie: 'people speed up toward a ground ball really fast' - fixed for FOA in v639foa; now the WHOLE game):
    while the ball is loose, every computer-run skater (both teams, not the man you control, not goalies) chases at most a
    ground-ball runner's top speed for his own SPEED rating and speeds up over ~0.4 s instead of jumping to full speed.
    Every offline mode: quick, seasons, world, box, practice, career, FOA. Not online (each phone would cap differently).
    Kill: __rl_no641gb ---- */
 const GBACC = 62;
 const gbCap = p => { let m = 1; try { m = typeof spdMul === 'function' ? spdMul(p) || 1 : 1; } catch (e) {} let u = 28; try { if (typeof GB !== 'undefined' && GB.user) u = GB.user; } catch (e) {} return u * .93 * m; };
 const isGk641 = p => !!(p && (p.gk || p.team === 'G' || p.team === 'G2' || p.role === 'g' || p.role === 'G' || p.role === 'g2'));
 LOG.gbcap = 0;
 function wrapStep641() {
  const S0 = Wn.step; if (typeof S0 !== 'function' || S0.__gb641 || LOG.gbWrapped) return;
  const S1 = function (dt) {
   const G = G0(); let pre = null;
   try {
    let sc = ''; try { sc = screen; } catch (e) {}
    if (!Wn.__rl_no641gb && !Wn.__rl_v124gb && G && !G.online && !(G.meta && G.meta.online) && !G.tutorial && G.ball && (G.ball.state === 'loose' || G.ball.state === 'chase') && (sc === 'live' || sc === 'defense') && Array.isArray(G.players)) {
     pre = [];
     for (const p of G.players) if (p && !isGk641(p) && p !== G.carrier && p !== G.ctrl) pre.push([ p, p.x, p.y ]);
    }
   } catch (e) { fail('gb-pre', e); }
   const r = S0.apply(this, arguments);
   try {
    if (pre && G === G0()) {
     const d0 = Math.max(1 / 240, Math.min(.05, +dt || 1 / 60));
     for (const [ p, x0, y0 ] of pre) {
      if (G.carrier === p || G.ctrl === p) continue;
      const dx = p.x - x0, dy = p.y - y0, d = Math.hypot(dx, dy);
      if (d > 30) { p.__v641 = 0; continue; }   // a reset / sub / restart jump, not running
      const v = Math.min(gbCap(p), (p.__v641 || 0) + GBACC * d0), lim = v * d0;
      if (d > lim + .01) { p.x = x0 + dx / d * lim; p.y = y0 + dy / d * lim; LOG.gbcap++; }
      p.__v641 = Math.min(v, d / d0);
     }
    } else if (G && G.players) for (const p of G.players) if (p && p.__v641) p.__v641 = 0;
   } catch (e) { fail('gb-post', e); }
   return r;
  };
  S1.__gb641 = 1; Wn.step = S1; LOG.gbWrapped = 1;
 }
 setTimeout(wrapStep641, 0); const gbIv = setInterval(() => { wrapStep641(); if (LOG.gbWrapped) clearInterval(gbIv); }, 1000);

 Wn.HK641 = { LOG: LOG, bent: bent };
})();
