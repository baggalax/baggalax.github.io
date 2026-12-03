/* v602boxatk.js - BAGGA LAX 1.6 B5: BOX ATTACK - WALL PASS ON TOUCH, MOVING PICK, FAKE-FIRST SCORING (box games only).
 * 1. WALL PASS (bug, Charlie on iPhone: double tap on the boards did nothing). v601boards listened to pointerdown only, with a
 *    14 px zone and 0.35 s / 26 px between taps; a thumb tap on a phone lands 20-40 px apart and later than that, and with the
 *    stick held the 2nd finger's tap often comes too late. Fix: a 2nd listener on window (capture) for TOUCHSTART (+ mouse
 *    pointer for desktop), every changed touch counted, zone 22 px from the boards, taps up to 0.45 s and 44 px apart.
 * 2. MOVING PICK (new rule): swipe a teammate TOWARD the ball carrier -> he runs a moving pick at your defender and levels
 *    him (his STR vs the defender's STR; a miss still rubs him off for a moment). Pass to him during the run -> the pick is
 *    dropped and it is a normal cut. Any other swipe = the old cut.
 * 3. SCORING (new rule): a goal (user or CPU) needs a FAKE first - your FAKE button (v507, now at every level in box) or a
 *    CPU pump fake (rolled from the shooter's FIN, shown as FAKE!). Exception: CATCH AND SHOOT within 0.7 s of the catch
 *    while the goalie is still on the other pipe (75 %). Everything else is saved ~92 % of the time.
 * Same rules for the user and the CPU. Kill switches: __rl_no602atk (all), __rl_no602wp, __rl_no602pk, __rl_no602sc.
 * No ids, storage keys or net messages touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXATK602) return;
 const off = k => !!(Wn.__rl_no602atk || Wn.__rl_v124gb || (k && Wn['__rl_no602' + k]));
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = (G, k) => !off(k) && !!(G && G.box601) && !G.online;
 const LOG = { err: 0, lastErr: null, taps: 0, wall: 0, picks: 0, lev: 0, rub: 0, pickCut: 0, shots: [], cpuFake: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v602atk', w, e); } catch (x) {} };
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const rt = r => { try { return (r && r.r) || {}; } catch (e) { return {}; } };
 const STR = p => { const r = rt(p && p.pl); return +(r.str || r.pow || 70); };

 /* ---------- 1. wall pass on real touch ---------- */
 const ZONE = 22, WIN = .45, DIST = 44;
 let last = null;
 function nearWall(x, y) {
  const w = Wn.BOARDS601 ? BOARDS601.walls() : { x0: 2, x1: FL - 3, y0: FT + 1, y1: FB - 1 };
  return x < w.x0 + ZONE || x > w.x1 - ZONE || y < w.y0 + ZONE || y > w.y1 - ZONE;
 }
 function tapAt(cx, cy) {
  const G = G0();
  if (!on(G, 'wp') || screen !== 'live' || !G.carrier || G.carrier.team !== 'O' || !G.ball || G.ball.state !== 'held' || !Wn.BOARDS601) return;
  const r = cv.getBoundingClientRect();
  const wx = (cx - r.left) / r.width * W + (typeof camX === 'number' ? camX : 0), wy = (cy - r.top) / r.height * H;
  if (wy < 17 || !nearWall(wx, wy)) return;        // the HUD bar keeps its buttons; a thumb on the stick never cancels a wall double tap
  // B31 v635: shot circles, an armed FAKE / BTB, a fake just made, or a shot-column button (v635hole lets those touches through
  // to the canvas while circles are up) are never wall-pass taps. Kill: __rl_no635wall
  if (!Wn.__rl_no635wall) { let cz = false; try { const S6 = Wn.SHOT26, tt = performance.now() / 1000; cz = !!(S6 && S6.circlesOn() && S6.inTap() && S6.quad(wx, wy, true)) || !!(Wn.V507FAKE && V507FAKE.F && (V507FAKE.F.armed || V507FAKE.F.fake && tt - V507FAKE.F.fake.t < 2)) || !!(Wn.V609 && V609.BT && V609.BT.armed);
   if (!cz) for (const el of document.querySelectorAll('#ui .hb')) { if (!/^live\|[a-z]+614$/.test(String(el.dataset.k || ''))) continue; const b = el.getBoundingClientRect(); if (cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom) { cz = true; break; } } } catch (x) {} if (cz) { last = null; return; } }
  LOG.taps++;
  const t = performance.now() / 1000;
  LOG.lastTap = last ? [+(t - last.t).toFixed(3), +Math.hypot(wx - last.x, wy - last.y).toFixed(1)] : null;
  if (last && t - last.t < WIN && Math.hypot(wx - last.x, wy - last.y) < DIST) { last = null; LOG.wall++; BOARDS601.wallPass(wx, wy); }
  else last = { t: t, x: wx, y: wy };
 }
 try {
  const live = new Set();   // only a finger that just went DOWN is a tap (the stick thumb staying down never counts again)
  Wn.addEventListener('touchstart', e => { try { const ui = e.target && e.target.closest && e.target.closest('#ui,#panel,button'); for (const t of e.changedTouches) { if (live.has(t.identifier)) continue; live.add(t.identifier); if (!ui) tapAt(t.clientX, t.clientY); } } catch (x) { fail('ts', x); } }, { capture: true, passive: true });
  const up = e => { try { for (const t of e.changedTouches) live.delete(t.identifier); if (!e.touches || !e.touches.length) live.clear(); } catch (x) {} };
  Wn.addEventListener('touchend', up, { capture: true, passive: true }); Wn.addEventListener('touchcancel', up, { capture: true, passive: true });
  Wn.addEventListener('pointerdown', e => { try { if (e.pointerType === 'mouse' && !(e.target && e.target.closest && e.target.closest('#ui,#panel,button'))) tapAt(e.clientX, e.clientY); } catch (x) { fail('pd', x); } }, true);
 } catch (e) { fail('listen', e); }

 /* ---------- 2. moving pick ---------- */
 try {
  const SC0 = Wn.startCut181;
  if (typeof SC0 === 'function') Wn.startCut181 = function (m, ux, uy) {
   const r = SC0.apply(this, arguments);
   try {
    const G = G0(), c = G && G.carrier;
    if (r && on(G, 'pk') && c && m && m !== c && c.team === 'O' && G.ball && G.ball.state === 'held') {
     const dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1;
     if ((ux * dx + uy * dy) / L > .55) {
      const d = typeof pickGuard181 === 'function' ? pickGuard181(c) : null;
      if (d) {
       m.box602mp = { d: d, until: G.t + 2.6 }; LOG.picks++;
       try { addFx('txt', m.x, m.y - 34, { s: 'MOVING PICK!', col: '#ffe14d', life: .8 }); } catch (e) {}
      }
     }
    }
   } catch (e) { fail('pick', e); }
   return r;
  };
 } catch (e) { fail('wrapCut', e); }
 function pickTick(G) {
  const b = G.ball;
  for (const m of G.players) {
   const mp = m.box602mp; if (!mp) continue;
   const c = G.carrier, d = mp.d;
   if (b && b.state === 'pass' && b.to === m) { m.box602mp = null; LOG.pickCut++; continue; }   // passed to him: a normal cut
   if (screen !== 'live' || !c || m === c || !b || b.state !== 'held' || G.t > mp.until || !G.players.includes(d) || d.down > 0) { m.box602mp = null; continue; }
   const dx = d.x - m.x, dy = d.y - m.y, L = Math.hypot(dx, dy) || 1;
   if (m.cut181) { m.cut181.ux = dx / L; m.cut181.uy = dy / L; m.cut181.until = Math.max(m.cut181.until, G.t + .3); }
   else { m.tx = d.x; m.ty = d.y; }
   if (L < 7) {
    m.box602mp = null;
    const p = cl(.5 + (STR(m) - STR(d)) / 60, .2, .85);
    if (Math.random() < p) { try { knockDown(d, m, 0, cl((STR(m) - 50) / 50, .2, 1)); } catch (e) { d.stun = 1; } LOG.lev++; }
    else { d.stun = Math.max(d.stun || 0, .6); LOG.rub++; try { addFx('txt', d.x, d.y - 26, { s: 'PICKED!', col: '#ffe14d', life: .7 }); } catch (e) {} }
    if (m.cut181) m.cut181.until = G.t + .5;
   }
  }
 }

 /* ---------- 3. fake-first scoring ---------- */
 let prevState = null, prevCar = null;
 const keeperFor = (G, b) => { const left = b.vx < 0; if (left && G.gk2) return G.gk2; if (!left && G.goalie) return G.goalie; return G.players.find(q => (q.gk || q.team === 'G' || q.team === 'G2' || q.role === 'G') && (left ? q.x < MIDX : q.x > MIDX)) || null; };
 function crossY(b, gx) { const t = Math.abs(b.vx) > 1 ? (gx - b.x) / b.vx : 0; return t > 0 ? b.y + b.vy * t : b.y; }
 function onRelease(G) {
  const b = G.ball, s = b.shooter || (G.dShot && G.dShot.by) || prevCar;
  if (!s || b.box602) return;
  const gx = b.vx < 0 ? DGX : GX, gk = keeperFor(G, b), ty = crossY(b, gx);
  const user = s.team === 'O' || s.team === 'G2';
  let faked = false;
  if (user) faked = !!(b.f507 && b.f507.fake) || !!(Wn.V507FAKE && V507FAKE.F.fake && performance.now() / 1e3 - V507FAKE.F.fake.t < 2);
  else {   // CPU pump fake: FIN-based, shown, and the goalie bites the wrong way
   const fin = +(rt(s.pl).fin || 70);
   if (Math.random() < cl(.12 + (fin - 60) / 100, .1, .45)) { faked = true; LOG.cpuFake++; try { addFx('txt', s.x, s.y - 30, { s: 'FAKE!', col: '#ff9a8a', life: .7 }); } catch (e) {} if (gk) gk.y = CY + (ty < CY ? 1 : -1) * MOUTH; }
  }
  const cs = G.box602catch && G.box602catch.p === s && G.t - G.box602catch.t < .7;
  const offSide = gk && Math.abs(gk.y - ty) > MOUTH * .9 && (gk.y - CY) * (ty - CY) < 0;
  let kind, p;
  if (faked) { kind = 'fake'; p = null; }                    // the normal finish (v507 decides for the user's crease fakes)
  else if (cs && offSide) { kind = 'tapin'; p = .75; }
  else { kind = 'nofake'; p = .08; }
  const goal = p == null ? null : Math.random() < p;
  b.box602 = { kind: kind, goal: goal, ty: ty, gk: gk };
  if (goal === false) {
   if (b.f507) { b.f507.done = true; b.f507.force = null; }
   b.block = null; b.pipe = null; b.aim14 = null;
   if (b.s25) b.s25.own = true;
   if (gk) { gk.reach = Math.max(gk.reach || 0, 10); gk.react = 0; gk.dive = ty; }
  } else if (goal === true) {
   if (b.f507) { b.f507.done = true; b.f507.force = null; }
   if (b.s25) { b.s25.own = false; b.s25.read = false; b.s25.reach = null; }
   b.block = null; b.aim14 = null;
   if (gk) { gk.reach = .001; gk.react = 9; }
  }
  LOG.shots.push([user ? 'U' : 'C', kind, goal]); if (LOG.shots.length > 80) LOG.shots.shift();
 }
 function forceSave(G, dt) {   // the save the roll decided, made at the goal line (some goalie add-ons fly the ball themselves)
  const b = G.ball, D = b && b.box602;
  if (!D || D.goal !== false || b.state !== 'shot' || D.saved) return false;
  const left = b.vx < 0, gx = left ? DGX + 5 : GX - 5, gk = D.gk || (left ? G.gk2 : G.goalie);
  const step1 = Math.abs(b.vx) * (dt || 1 / 60) + 6;
  if (!gk || (left ? b.x - gx : gx - b.x) > step1) return false;
  D.saved = true;
  const y = cl(b.y, CY - MOUTH, CY + MOUTH);
  try { SFX.save(); } catch (e) {}
  try { addFx('pop', gx, y); } catch (e) {}
  try { goalieSave12(gk, y); } catch (e) {}
  if (left) {
   G.dSaves = (G.dSaves || 0) + 1;
   b.x = gk.x + 5; b.y = gk.y - 16;
   let nm = ''; try { nm = lastName(gk.pl); } catch (e) {}
   startClear(gk, 'SAVE! ' + nm + ' - CLEAR IT!');
  } else {
   b.x = gk.x - 5; b.y = gk.y - 16;
   endPossession('turnover', 'SAVED!', 'NO FAKE - GOALIE READ IT');
  }
  LOG.forced = (LOG.forced || 0) + 1;
  return true;
 }
 function holdShot(G) {
  const b = G.ball, D = b && b.box602;
  if (!D || b.state !== 'shot' || D.goal == null || !D.gk) return;
  const gk = D.gk;
  if (D.goal === false) { gk.reach = Math.max(gk.reach || 0, 10); const m = 6; gk.y += cl(D.ty - gk.y, -m, m); }
  else { gk.reach = .001; gk.react = 9; if (Math.abs(gk.y - D.ty) < 4) gk.y += D.ty < CY ? 5 : -5; }
 }

 /* ---------- step ---------- */
 try {
  const S0 = Wn.step;
  Wn.step = function (dt) {
   const G = G0(), box = on(G);
   if (box && G.ball && !off('sc')) { holdShot(G); try { if ((screen === 'live' || screen === 'defense') && forceSave(G, dt)) return; } catch (e) { fail('force', e); } }
   const r = S0.apply(this, arguments);
   try {
    if (box && G0() === G && G.ball) {
     const b = G.ball, st = b.state;
     if (st === 'held' && G.carrier && prevState === 'pass') G.box602catch = { p: G.carrier, t: G.t };
     if (!off('sc') && st === 'shot' && prevState !== 'shot') onRelease(G);
     if (!off('sc')) holdShot(G);
     if (!off('pk')) pickTick(G);
     prevState = st; prevCar = G.carrier || G.dcar || prevCar;
    } else prevState = null;
   } catch (e) { fail('step', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 Wn.BOXATK602 = { LOG: LOG, tapAt: tapAt, on: () => !off() };
})();
