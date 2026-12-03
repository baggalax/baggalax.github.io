/* v603boxpick.js - BAGGA LAX 1.6 B6: BOX MOVING PICK THAT WORKS BY THUMB (box games only; field swipes untouched).
 * BUG (Charlie, iPhone): swiping an off-ball teammate toward the ball carrier still never set a moving pick.
 * Cause (reproduced with real CDP touch events = the iOS touchstart/touchmove path on the canvas, 852x393 @3x):
 *  1. A swipe only counts when it STARTS in the right half of the screen (pt.zone 'R') within 22 css px of the mate.
 *     On the box rink the whole floor is on screen, so a mate in the left half is under the joystick zone: no cut at all.
 *  2. A thumb that rests ~0.45 s on the mate before moving turns into 'call a pick' (holdTick) and the swipe is then
 *     ignored (pt.pickCalled). The cut also needs 30 css px of travel first.
 *  3. When the pick did arm (v602boxatk), the runner jogged at cut pace (~20 px/s) and the 2.6 s window ran out
 *     40 px short of the defender (traced: 0 of 6 armed picks ever landed).
 * Fix (box only): a touch that starts within 30 css px of a mate (either half, nearer the mate than the carrier) arms him;
 *  a swipe of 14+ css px TOWARD the carrier starts the moving pick even after a hold (the called pick is cancelled) and
 *  releases the joystick if that touch had started one. Any other swipe = the normal cut / joystick as before.
 *  The pick runner sprints at the defender (1.4x cut pace), the window fits the distance (min 2.6 s), contact levels him
 *  by STR (v602boxatk rule, unchanged), and a pass to the runner during the run still makes it a normal cut.
 * Kill switch: window.__rl_no603pk = true. No ids/keys/net touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOX603PK) return;
 const off = () => !!(Wn.__rl_no603pk || Wn.__rl_no602pk || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = G => !off() && !!(G && G.box601) && !G.online && !(G.meta && G.meta.online) && !G.tutorial;
 const LOG = { err: 0, lastErr: null, arm: 0, armL: 0, conv: 0, start: 0, run: 0, land: 0, lev: 0, rub: 0, ev: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v603pk', w, e); } catch (x) {} };
 const ev = o => { LOG.ev.push(o); if (LOG.ev.length > 40) LOG.ev.shift(); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const PK = { armCss: 30, swipeCss: 14, dot: .56, spd: 1.4, hit: 13, sprint: 1.3, lead: .6, maxRun: 6, wall: 11, flank: 7, stall: 26 };   // sprint = x PACE.chase (the game's top chase pace), lead = s of defender motion aimed ahead
 const STR = p => { const r = (p && p.pl && p.pl.r) || {}; return +(r.str || r.pow || 70); };
 const ptOf = id => { try { return pointers.get(id); } catch (e) { return null; } };
 const isGk = p => !!(p && (p.gk || p.team === 'G' || p.team === 'G2' || p.role === 'G'));

 try {
  const D0 = Wn.inDown;
  if (typeof D0 === 'function') Wn.inDown = function (id, e) {
   const r = D0.apply(this, arguments);
   try {
    const G = G0(), pt = ptOf(id);
    if (pt && on(G) && scr() === 'live' && G.carrier && G.ball && G.ball.state === 'held' && canShoot() && !pt.cutMate && pt.role !== 'shoot' && pt.role !== 'shot26') {
     const k = pt.k || (cv.getBoundingClientRect().width / W);
     let best = null, bd = 1e9;
     for (const m of G.players) {
      if (m.team !== 'O' || m === G.carrier || isGk(m)) continue;
      const s = mateCss(m, k), d = Math.hypot(s.x - pt.scx, s.y - pt.scy);
      if (d < bd) { bd = d; best = m; }
     }
     const cs = mateCss(G.carrier, k), dc = Math.hypot(cs.x - pt.scx, cs.y - pt.scy);
     if (best && bd < PK.armCss && bd < dc) { pt.cutMate = best; pt.b603 = pt.zone === 'L' ? 'L' : 'R'; LOG.arm++; if (pt.zone === 'L') LOG.armL++; }
    }
   } catch (x) { fail('down', x); }
   return r;
  };
 } catch (e) { fail('wrapDown', e); }

 try {
  const M0 = Wn.inMove;
  if (typeof M0 === 'function') Wn.inMove = function (id, e) {
   try {
    const G = G0(), pt = ptOf(id);
    if (pt && on(G) && scr() === 'live' && pt.cutMate && !pt.cutDone && G.carrier && G.ball && G.ball.state === 'held' && canShoot()) {
     const p = toLogical(e), dx = p.cx - pt.scx, dy = p.cy - pt.scy, L = Math.hypot(dx, dy);
     if (L >= PK.swipeCss) {
      const m = pt.cutMate, k = p.k, ms = mateCss(m, k), cs = mateCss(G.carrier, k);
      const tx = cs.x - ms.x, ty = cs.y - ms.y, TL = Math.hypot(tx, ty) || 1;
      const dot = (dx * tx + dy * ty) / (L * TL);
      if (dot > PK.dot && m !== G.carrier && G.players.includes(m)) {
       if (pt.pickCalled) { m.callPick = null; m.pickSet = null; LOG.conv++; }
       pt.pickCalled = true;          // the game's own swipe + hold code leaves this touch alone now
       try { if (joy && joy.id === pt.id) joyRelease(true); } catch (x) {}
       pt.role = 'pick603';
       if (startCut181(m, dx / L, dy / L)) {
        pt.cutDone = true; LOG.start++;
        try { if (shootP && shootP.id === pt.id) shootP = null; } catch (x) {}
        if (m.box602mp) {
         m.pick601 = null;
         try {   // B6 fix: the pick goes at the man GUARDING the carrier (box D marks one man); pickGuard181 could hand back a help D
          const c = G.carrier, mk = G.players.find(q => q.team === 'D' && q.mark === c && !isGk(q) && !(q.down > 0) && Math.hypot(q.x - c.x, q.y - c.y) < 34);
          if (mk) m.box602mp.d = mk;
         } catch (x) {}
         const d = m.box602mp.d, dd = Math.hypot(d.x - m.x, d.y - m.y);
         m.box602mp.until = Math.max(m.box602mp.until, G.t + Math.min(PK.maxRun, dd / (PACE.chase * PK.sprint * .55) + 1.2));   // B6 fix: the window fits the chase (was 40-60 px short: land 2/10)
         m.b603mp = { d: d, t0: G.t }; LOG.run++;
        }
        ev({ k: 'pick', t: +G.t.toFixed(2), zone: pt.zone, armed: !!m.box602mp, held: LOG.conv });
       }
       return;
      } else if (pt.b603 === 'L') { pt.cutMate = null; pt.b603 = null; }   // not toward the carrier: the joystick keeps it
     }
     if (pt.b603 === 'L') return;   // a left-half touch on a mate: wait for the direction before the joystick moves him
    }
   } catch (x) { fail('move', x); }
   return M0.apply(this, arguments);
  };
 } catch (e) { fail('wrapMove', e); }

 // the runner sprints at the defender
 try {
  const CT0 = Wn.cutTick181;
  if (typeof CT0 === 'function') Wn.cutTick181 = function (p) {
   const G = G0(), mp = p && p.box602mp;
   if (!mp || !on(G) || !p.cut181 || !mp.d || !G.players.includes(mp.d) || p === G.carrier) {
    if (p && p.b603mp && !p.box602mp) p.b603mp = null;
    return CT0.apply(this, arguments);
   }
   try {
    const d = mp.d, L = Math.hypot(d.x - p.x, d.y - p.y);
    // B7 fix: the runner can stall 15-25 px short (boxed in by another body while the carrier + defender stand still: traced 22 px out, 3 px/s for 1.7 s).
    // If he has made no progress for .4 s and is within 26 px of the defender, that IS contact.
    let stalled = false;
    { const bm0 = p.b603mp || (p.b603mp = { d: d, t0: G.t }), mv = bm0.sp ? Math.hypot(p.x - bm0.sp[0], p.y - bm0.sp[1]) : 99;
      if (!bm0.sp || mv > 4) { bm0.sp = [p.x, p.y]; bm0.st = G.t; } else if (G.t - bm0.st > .4 && L < PK.stall) stalled = true; }
    if ((L < PK.hit || stalled) && !(d.down > 0)) {   // players never overlap (body separation stops them 11-12 px apart, traced): contact = PK.hit (13)
     p.box602mp = null; p.b603mp = null; p.cut181.until = G.t + .4;
     const lv = Math.max(.2, Math.min(.85, .5 + (STR(p) - STR(d)) / 60));
     if (Math.random() < lv) { try { knockDown(d, p, 0, Math.max(.2, Math.min(1, (STR(p) - 50) / 50))); } catch (e) { d.stun = 1; } LOG.lev++; try { addFx('txt', d.x, d.y - 28, { s: 'LEVELLED!', col: '#ffe14d', life: .9 }); SFX.hit && SFX.hit(); } catch (e) {} }
     else { d.stun = Math.max(d.stun || 0, .7); d.react = Math.max(d.react || 0, .7); d.tx = d.x + (d.x - p.x) * .6; d.ty = d.y + (d.y - p.y) * .6; LOG.rub++; try { addFx('txt', d.x, d.y - 26, { s: 'PICKED!', col: '#ffe14d', life: .8 }); } catch (e) {} }
     LOG.land++; ev({ k: 'land', t: +G.t.toFixed(2), lev: LOG.lev, rub: LOG.rub, str: [STR(p), STR(d)] });
     return CT0.apply(this, arguments);
    }
    // B6 fix: sprint at the chase pace and aim where the defender is going (he slides goal-side while you run)
    const bm = p.b603mp || (p.b603mp = { d: d, t0: G.t });
    let vx = 0, vy = 0;
    if (bm.lp && G.t > bm.lt) { const k = 1 / Math.max(1 / 60, G.t - bm.lt); vx = (d.x - bm.lp[0]) * k; vy = (d.y - bm.lp[1]) * k; }
    bm.lp = [d.x, d.y]; bm.lt = G.t;
    const sp = PACE.chase * PK.sprint, ld = Math.min(PK.lead, L / sp);
    p.tx = d.x + vx * ld; p.ty = d.y + vy * ld;
    // B6 fix: the carrier stands right in front of his defender: a straight run hit the carrier's back and stalled 15-20 px
    // short (traced). Go round the carrier's shoulder on the runner's side, then into the defender.
    const c = G.carrier;
    if (c && c !== p && Math.hypot(d.x - c.x, d.y - c.y) < 30) {
     // B6 fix 2: the on-ball D stands ~7 px goal-side of the carrier, so the defender's own spot is behind the carrier's
     // body (traced: runner stalled 15-20 px out, carrier stripped). Aim at the defender's FLANK on the runner's side
     // (8 px off him, 12 px off the carrier = clear of body separation); from behind, round the shoulder first.
     const cdL = Math.hypot(d.x - c.x, d.y - c.y) || 1, ux = (d.x - c.x) / cdL, uy = (d.y - c.y) / cdL;
     const along = (p.x - c.x) * ux + (p.y - c.y) * uy, lat = (p.x - c.x) * -uy + (p.y - c.y) * ux;
     const sd = bm.sd || (bm.sd = lat >= 0 ? 1 : -1), nx = -uy * sd, ny = ux * sd;
     const fx = d.x + nx * PK.flank + ux * 2 + vx * ld, fy = d.y + ny * PK.flank + uy * 2 + vy * ld;
     if (along < cdL && lat * sd < PK.wall + 3) { p.tx = c.x + nx * (PK.wall + 4) + ux * cdL * .5; p.ty = c.y + ny * (PK.wall + 4) + uy * cdL * .5; }
     else { p.tx = fx; p.ty = fy; }
    }
    p.spd = sp;
    p.cut181.until = Math.max(p.cut181.until, G.t + .3);
    p.pace602 = 1;
    return true;
   } catch (e) { fail('tick', e); return CT0.apply(this, arguments); }
  };
 } catch (e) { fail('wrapTick', e); }

 Wn.BOX603PK = { LOG: LOG, PK: PK, on: () => !off() };
})();
