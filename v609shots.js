/* v609shots.js - BAGGA LAX 1.6 B9: SHOT HUD ON THE RIGHT + JUMP / DIVE + BTB + "?" SHOT + TAP-INS.
 * Charlie (B9 list 1-6):
 *  1/6) FAKE, JUMP and BTB sit in the empty strip on the RIGHT, behind the net (screen right edge), clear of the crease
 *       circles and the online ping label: BTB top, FAKE just above the cage line, JUMP below it (right thumb). Same round button art as FAKE. v507fake / v555netfake ask HUD609.pos('fake').
 *  2) JUMP: tap = carrier jumps (slow-mo like the shot slow-mo), you can shoot in the air. The jump pulls the goalie UP:
 *     a LOW jump shot has a good chance, a HIGH one gets no bonus (a bit worse). HOLD JUMP near the crease = DIVE over the
 *     crease (slow-mo), he lands on the crease edge (outside it) and play goes on - legal.
 *  3) BTB: tap BTB -> slight slow-mo -> tap a spot on the cage -> behind-the-back shot there, with its own pixel animation
 *     (stick up behind the head, whipped across behind the back, body facing away). Odds by situation (pipe / tight angle /
 *     coming up from X on the corner / blocked lane = mostly in; far, straight on or swarmed = rarely).
 *  4) "?" SHOT: automatic. Carrier running AWAY from the cage while he shoots -> stick hooks over the shoulder in a "?" arc
 *     (pixel trail draws the ?), good from up top across the body, worse otherwise.
 *  5) TAP-INS: a quick pass across the front of the cage + an immediate shot: if the goalie physically cannot get across in
 *     time (his real lateral position, reaction + shuffle speed vs the ball's flight time) the open side goes in. No dice.
 *     Same rule for CPU shooters on your goalie (dShoot). Box and field.
 * Cause / why an add-on: the shot engine (shot26 + game.js releaseShot) had no airborne / BTB / ? shot states and the FAKE
 *  position was a constant inside v507fake / v555netfake. Everything here wraps existing globals (step, render, releaseShot,
 *  dShoot, drawPlayer12, drawDodger12, drawBallNow, RL12.draw, SHOT26.down); game.js is untouched.
 * Online: only the phone running the play (RLNET.auth) shoots and rolls, so both screens see one result. The animations
 *  ride in the existing snapshot field saveFr (skaters never use it) as "x609|kind|k|..". The new buttons show online only
 *  when the other phone runs this build too (added field ver.s609 on the existing 'ver' message; nothing removed/changed).
 * 1.6 B11 (Charlie): FAKE, BTB and JUMP show ALL THE TIME while your team is on offense (dimmed while the ball is in the air
 *  or the button is used up for this touch), hidden on defence, stoppages and banners. They are BIG stacked pixel buttons that
 *  fill the strip behind the net (BTB / FAKE / JUMP, top to bottom): a fixed-width column on the physical right edge, BTB and
 *  FAKE between the score bar (y >= 21) and the crease rows, JUMP between the crease rows and the online ping label
 *  (y <= H - 25). The crease rows (net, crease, the 4 tap circles) stay empty; on the island side it stops left of the island. Bug (Charlie's iPhone): tapping BTB showed no aim circles, only "TAP THE CAGE".
 *  Cause: BTB armed a cage-box tap but drew nothing, and SHOT26's yellow circles only show inside the crease range. Fix: armed
 *  BTB draws the 4 aim circles (FAKE's circles, BTB purple) right away in slight slow-mo, a tap on one fires the BTB there.
 *  Far from the cage: BTB odds were already by distance (btbSit 'bad' = 8 %); a JUMP shot from outside the old button range
 *  now gets no jump bonus (the game's own shot), so odds stay realistic by distance. FAKE / BTB arm one at a time.
 *  Kills: __rl_no609big (old small round buttons), __rl_no609alw (old near-the-cage showing), __rl_no609btbc (BTB circles).
 * Kill switches (live): __rl_no609 (all), __rl_no609hud (FAKE back to the top right, no new buttons), __rl_no609jump,
 *  __rl_no609btb, __rl_no609qm, __rl_no609tap. No ids, saves or rl_* keys touched. Stats/test hooks: window.V609.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.__rl_v609_loaded) return; W0.__rl_v609_loaded = 1;
 const SH = W0.SHOT26;
 const need = ['step', 'render', 'releaseShot', 'drawPlayer12', 'drawDodger12', 'drawBallNow', 'draw12ns', 'drawHandStick', 'scaled12', 'hit', 'text'];
 if (!SH || need.some(n => typeof W0[n] !== 'function')) { W0.V609 = { off: true }; return; }
 const OFF = () => !!(W0.__rl_no609 || W0.__rl_v124gb);
 const no = k => OFF() || !!W0['__rl_no609' + k];
 const rt = () => performance.now() / 1e3;
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const N = W0.RLNET;
 const ST = { jumps: 0, dives: 0, btbArm: 0, btb: 0, qm: 0, tapIn: 0, tapCov: 0, cpuTap: 0, rolls: [], errs: [], res: {} };
 const err = (e, w) => { try { if (ST.errs.length < 12) { ST.errs.push((w || '') + ': ' + String(e && e.message || e).slice(0, 160)); console.warn('v609', w, e); } } catch (x) {} };
 let CLK = 0;   // game time (step dt is already slow-mo scaled)
 const box = () => { const G = G0(); return !!(G && G.box601); };
 const sc = () => (typeof CREASE === 'number' ? CREASE : 15) / 15;   // box rink is smaller
 // ------------------------------------------------ online capability ------------------------------------------------
 const C = { peer: false, link: null };
 try {
  if (N && N.Link && N.Link.prototype) {
   const LP = N.Link.prototype, S0 = LP.send, E0 = LP.gotEvent;
   LP.send = function (e) { try { if (e && e.t === 'ver' && !OFF()) e.s609 = 1; } catch (x) {} return S0.apply(this, arguments); };
   LP.gotEvent = function (e) { try { if (e && e.t === 'ver' && e.s609) C.peer = true; } catch (x) {} return E0.apply(this, arguments); };
  }
 } catch (e) { err(e, 'cap'); }
 function online(G) { return !!(G && (G.online || G.meta && G.meta.online)) || !!(N && N.inGame); }
 // B17: Braveheart (OT 1v1) now gets the button column too (was excluded = no shot/D buttons). Kill: __rl_no619bh
 function allowed(G) {
  if (!G || OFF() || G.tutorial || (G.brave && window.__rl_no619bh) || (G.practice && G.practice.fake507)) return false;
  if (online(G)) { if (N && N.link !== C.link) { C.link = N.link; } return !!(N && N.inGame && N.auth && C.peer); }
  return true;
 }
 function tier() { try { const l = DF && DF.level; return l === 3 ? 0 : l === 4 ? 1 : l === 5 ? 2 : -1; } catch (e) { return -1; } }
 function car() { const G = G0(); return G && G.carrier && G.ball && G.ball.state === 'held' && G.carrier.team === 'O' ? G.carrier : null; }
 function dGoal(c) { return Math.hypot(GX - c.x, CY - c.y); }
 function inRange(c) { return !!c && c.x <= GX + 8 && dGoal(c) <= (box() ? 95 : 125); }
 function canAct() { try { return SCR() === 'live' && canShoot() && allowed(G0()); } catch (e) { return false; } }
 // ------------------------------------------------ HUD slots ------------------------------------------------
 const BR = 11;
 // ---- 1.6 B11: the big stacked column (BTB / FAKE / JUMP) behind the net ----
 const BIG = () => !no('big') && !no('hud') && !no('hudcol');
 const ALW = () => !no('alw');
 const ORD = ['btb', 'fake', 'jump'];
 let CC = null, CCk = '';
 function col11() {
  const G = G0(); if (!G || typeof GX !== 'number' || typeof camX !== 'number') return null;
  const S4 = W0.RL473 || {}, ru = +S4.ru || 0, env = S4.env || {}, cy = typeof CY === 'number' ? CY : 90, bx = !!G.box601;
  const net = Math.round(GX - camX);
  const key = [W, H, net, ru, +env.r || 0, +S4.r || 0, +env.l || 0, +S4.l || 0, cy, bx ? 1 : 0].join(',');
  if (CC && CCk === key) return CC;
  // One stable layout on every screen (the field camera pans, so a layout chosen from the net's screen x would jump around):
  // a fixed-width column on the PHYSICAL right edge, BTB + FAKE above the crease rows, JUMP below them. The rows cy - 20 ..
  // cy + 21 hold the net, the crease and the 4 crease tap circles (rows cy - 18 .. cy + 19), so nothing is drawn there.
  // Dynamic Island on the right: it reaches ~50 pt in from the glass at mid height, so the column stops left of it.
  const isl = ru > 0 && Math.max(+env.r || 0, +S4.r || 0) > Math.max(+env.l || 0, +S4.l || 0) + 4;
  const xR = isl ? Math.min(W + ru - 3, W + ru - Math.ceil(50 * H / 393) - 1) : W + ru - 3, w = 30 + Math.min(4, Math.floor(ru / 3)), x = xR - w;
  void net; void bx;
  const bands = [[cy - 20, cy + 21]];
  const y0 = 21, y1 = H - 25, gap = 3, HM = 44;
  let segs = [[y0, y1]];
  for (const b of bands) { const n = []; for (const sg of segs) { if (b[1] <= sg[0] || b[0] >= sg[1]) { n.push(sg); continue; } if (b[0] - gap > sg[0]) n.push([sg[0], b[0] - gap]); if (b[1] + gap < sg[1]) n.push([b[1] + gap, sg[1]]); } segs = n; }
  segs.sort((a, b) => a[0] - b[0]);
  const hOf = (sg, n) => n ? Math.min(HM, Math.floor((sg[1] - sg[0] - (n - 1) * gap) / n)) : 99;
  let best = null;
  const tryA = a => { const m = Math.min(...a.map((n, i) => hOf(segs[i], n))); if (!best || m > best.m) best = { m: m, a: a.slice() }; };
  if (segs.length === 1) tryA([3]);
  else if (segs.length === 2) { for (let i = 0; i <= 3; i++) tryA([i, 3 - i]); }
  else { for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3 - i; j++) tryA([i, j, 3 - i - j]); }
  const out = {}; let k = 0;
  if (best) best.a.forEach((n, i) => {
   if (!n) return; const sg = segs[i], h = hOf(sg, n), tot = n * h + (n - 1) * gap;
   let yy = Math.round(sg[0] + (sg[1] - sg[0] - tot) / 2);
   for (let j = 0; j < n; j++) { out[ORD[k++]] = { x: x, y: yy, w: w, h: h }; yy += h + gap; }
  });
  CC = k === 3 ? out : null; CCk = key;
  return CC;
 }
 function rect11(k) { try { if (!BIG()) return null; const c = col11(); return c && c[k] || null; } catch (e) { err(e, 'col11'); return null; } }
 const COLS = { fake: ['#d8261c', '#ff4a3a', '#5a0000'], btb: ['#5b1f9a', '#9050e0', '#2a0a4a'], jump: ['#0f6fa8', '#2fa8e8', '#062a40'] };
 const LABS = { fake: 'FAKE', btb: 'BTB', jump: 'JUMP' };
 // pixel pill in the game's button style: clipped corners, 1 u rim, shine on top, shade on the bottom, drop shadow
 function pill(r, k, a, on, ring) {
  const c = COLS[k]; g.save(); g.globalAlpha = a;
  const x = r.x, y = r.y, w = r.w, h = r.h;
  rect(x + 1, y + 2, w, h, 'rgba(0,0,0,.5)');
  rect(x + 1, y, w - 2, h, ring); rect(x, y + 1, w, h - 2, ring);
  rect(x + 1, y + 1, w - 2, h - 2, on ? '#ffffff' : c[0]);
  rect(x + 2, y + 2, w - 4, h - 4, c[1]);
  rect(x + 2, y + 2, w - 4, 1, 'rgba(255,255,255,.35)');
  rect(x + 2, y + h - 4, w - 4, 2, 'rgba(0,0,0,.22)');
  text(LABS[k], x + w / 2 + .5, y + Math.round(h / 2) - 3, 1, '#ffffff', 'center', c[2]);
  g.restore();
 }
 // state: { a: alpha, on: armed / pressed, ring } - FAKE's owner files (v507 / v555) call this with their own state
 function drawBig(k, st) { const r = rect11(k); if (!r) return null; pill(r, k, st.a, !!st.on, st.ring || '#000'); return r; }
 // column visible: your team on offense in live play (ball held by your carrier or in the air on a pass / shot)
 function vis11() {
  if (!BIG() || !ALW() || SCR() !== 'live') return false;
  const G = G0(); if (!G || !G.ball || !allowed(G)) return false;
  const s = G.ball.state;
  if (s === 'held') return !!(G.carrier && G.carrier.team === 'O');
  return s === 'pass' || s === 'shot';
 }
 function slot(k) {
  { const r = rect11(k); if (r) return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  if (!no('hudcol')) { try { const q = slot9(k); if (q) return q; } catch (e) { err(e, 'slot9'); } }
  const x = W - 14, y = typeof CY === 'number' ? CY : 90;
  // the crease circles (tap targets) reach x GX+20, y CY+-19: the buttons sit above / below them, never on them
  // the online WS / ping label sits at the bottom right (y H-23..H-10), so nothing goes below CY+44
  return k === 'fake' ? { x: x, y: y - 32 } : k === 'jump' ? { x: x, y: y + 32 } : { x: x, y: y - 58 };
 }
 // 1.6 B9b (Charlie, iPhone 852x393: "BTB, FAKE and JUMP are NOT on the right side behind the net"). Cause: the column
 // was x = W - 14 in the SAFE layout. On an iPhone in landscape both sides are inset (the island side ~59 pt, the other
 // side 48 pt minimum, v473safe), so W - 14 sat 60-70 pt in from the glass: on the box boards / net, or on the field in
 // front of the end line. Fix: the column is centred in the free strip between the back of the net (+ crease) and the
 // PHYSICAL right edge (W + the right strip), so it sits behind the net on every phone / iPad, either notch side, box and
 // field. When the island is on the right and the column lands in that strip, FAKE / JUMP move above / below the island.
 // Kill: __rl_no609hudcol
 function slot9(k) {
  const G = G0(); if (!G || typeof GX !== 'number' || typeof camX !== 'number') return null;
  const S4 = W0.RL473 || {}, ru = +S4.ru || 0, env = S4.env || {}, cy = typeof CY === 'number' ? CY : 90;
  const net = GX - camX, lo = net + (G.box601 ? 14 : 22), hi = W + ru - 3;
  let x = hi - lo >= 26 ? Math.round((lo + hi) / 2) : hi - 12;
  x = Math.max(lo + 12 > hi - 12 ? hi - 12 : lo + 12, Math.min(hi - 12, x));
  const isl = ru > 0 && Math.max(+env.r || 0, +S4.r || 0) > Math.max(+env.l || 0, +S4.l || 0) + 4 && x + 11 > W;      // the island is in the right strip, under the column
  const ih = isl ? Math.ceil(63 * H / 393) + 3 : 0, mid = H / 2;
  const b10 = !W0.__rl_no609b10btb && !!G.box601, fy = (isl ? Math.min(cy - 32, mid - ih - BR) : cy - 32) + (b10 ? 2 : 0);
  if (k === 'fake') return { x: x, y: fy };
  if (k === 'jump') return { x: x, y: isl ? Math.max(cy + 32, mid + ih + BR) : cy + 32 };
  const by = isl ? Math.min(cy - 58, mid - ih - 3 * BR) : cy - 58;
  if (!b10) return { x: x, y: by };
  // 1.6 B10 (Jonny QA: BTB and FAKE tap areas overlapped ~6 px, circles touched; kill __rl_no609b10btb): FAKE moves
  // 2 u down (box) and BTB sits at least 26 u above FAKE (FAKE r 12, BTB r 11 + 2 u shadow = 1 u clear air between the
  // circles; BTB itself only moves where the island squeezes the column); its tap area stops 1 u above FAKE's (drawHud).
  // JUMP does not move. Box only (field shows no FAKE in this column).
  // B10b (coordinator: nothing may overlap the away score bar, HUD y 0-17 + badge tip): BTB's circle top stays at y >= 20.
  // Where the island squeezes the column there is no room for that above FAKE, so BTB moves beside FAKE (26 u left,
  // 8 u up): over the top corner behind the net, clear of the net, the crease tap circles and the score bar.
  const vy = Math.min(by, fy - 26);
  if (vy - BR >= 20) return { x: x, y: vy };
  return { x: x - 26, y: Math.max(20 + BR, fy - 8) };
 }
 W0.HUD609 = { pos: k => { try { if (no('hud') || SCR() !== 'live') return null; const G = G0(); if (!G || G.tutorial) return null; return slot(k); } catch (e) { return null; } },
  // 1.6 B11: the big column for FAKE's owner files
  rect: k => { try { if (no('hud') || SCR() !== 'live') return null; const G = G0(); if (!G || G.tutorial) return null; return rect11(k); } catch (e) { return null; } },
  draw: (k, st) => { try { if (no('hud') || SCR() !== 'live') return null; return drawBig(k, st || {}); } catch (e) { err(e, 'draw'); return null; } },
  always: () => { try { return BIG() && ALW() && !OFF(); } catch (e) { return false; } },
  vis: () => { try { return vis11(); } catch (e) { return false; } },
  btbArmed: () => !!BT.armed, disarmBtb: () => { BT.armed = false; } };
 function round(p, R, c0, c1, lab, a, on, ring) {
  g.save(); g.globalAlpha = a;
  const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  disc(p.x + .5, p.y + 2.5, R, '#000');
  disc(p.x + .5, p.y + .5, R, on ? '#ffffff' : c0);
  disc(p.x + .5, p.y + .5, R - 2, c1);
  g.strokeStyle = ring; g.lineWidth = 1; g.beginPath(); g.arc(p.x + .5, p.y + .5, R - .5, 0, Math.PI * 2); g.stroke();
  text(lab, p.x + 1, p.y - 2, 1, '#ffffff', 'center', '#000');
  g.restore();
 }
 const BTNS = { jump: null, btb: null };
 // one JUMP and one BTB per touch of the ball (like FAKE's one per crease chance) - no spamming the bonus
 const USED = { c: null, jump: false, btb: false };
 function used(k) { const c = car(); if (c !== USED.c) { USED.c = c; USED.jump = USED.btb = false; } return USED[k]; }
 function near11(c) { return ALW() && BIG() ? !!c : inRange(c); }   // 1.6 B11: anywhere on offense (old: near the cage)
 function jumpShown() { const c = car(); return !no('hud') && !no('jump') && canAct() && (J.on && J.c === c || near11(c) && !used('jump')); }
 function btbShown() { const c = car(); return !no('hud') && !no('btb') && canAct() && (BT.armed || near11(c) && !used('btb')); }
 function drawHud() {
  const t = rt(), pul = .5 + .5 * Math.sin(t * 8);
  BTNS.jump = BTNS.btb = null;
  if (BIG()) { try { drawHud11(t, pul); } catch (e) { err(e, 'hud11'); } return; }
  if (jumpShown()) {
   const p = slot('jump'), on = J.on || !!J.press;
   round(p, BR, '#0f6fa8', '#2fa8e8', 'JUMP', on ? .9 : .6, on, on ? '#ffe14d' : 'rgba(255,255,255,' + (.4 + .3 * pul).toFixed(2) + ')');
   if (J.press && !J.on && W0.__rl_no629dive) { const k = cl((rt() - J.press.t) / HOLD, 0, 1); g.save(); g.strokeStyle = '#ffe14d'; g.lineWidth = 2; g.beginPath(); g.arc(p.x + .5, p.y + .5, BR + 1.5, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke(); g.restore(); }
   hit('jump609', p.x - BR - 3, p.y - BR - 3, 2 * BR + 6, 2 * BR + 6, () => uiTap('jump'), 'JUMP');
   BTNS.jump = p;
  }
  if (btbShown()) {
   const p = slot('btb');
   round(p, BR, '#5b1f9a', '#9050e0', 'BTB', BT.armed ? .9 : .6, BT.armed, BT.armed ? '#ffe14d' : 'rgba(255,255,255,' + (.4 + .3 * pul).toFixed(2) + ')');
   let hb = 2 * BR + 6, wb = 2 * BR + 6;
   if (!W0.__rl_no609b10btb && box()) { try { const f = slot('fake'); if (f && f.y > p.y) { if (f.x - p.x < 20) hb = Math.max(2 * BR + 2, Math.min(hb, (f.y - 12 - 3 - 1) - (p.y - BR - 3))); else wb = Math.max(2 * BR + 2, Math.min(wb, (f.x - 12 - 3 - 1) - (p.x - BR - 3))); } } catch (e) { err(e, 'btbhit'); } }   // B10: ends 1 u above / left of FAKE's tap area
   hit('btb609', p.x - BR - 3, p.y - BR - 3, wb, hb, () => uiTap('btb'), 'BTB');
   BTNS.btb = p;
   if (BT.armed) { g.save(); g.globalAlpha = .55 + .35 * pul; text('TAP THE CAGE', p.x - BR - 4, p.y - 2, 1, '#e6c8ff', 'right', '#000'); g.restore(); }
  }
 }
 function drawHud11(t, pul) {
  if (W0.HUD614 && HUD614.own()) return;   // 1.6 B12: v614btns draws the column (offence + defence)
  const vis = vis11() || BT.armed || J.on || !!J.press;
  if (!vis && !jumpShown() && !btbShown()) return;
  const wr = a => 'rgba(255,255,255,' + a.toFixed(2) + ')';
  if (!no('jump')) {
   const r = rect11('jump');
   if (r && jumpShown()) {
    const on = J.on || !!J.press;
    pill(r, 'jump', on ? .92 : .8, on, on ? '#ffe14d' : wr(.45 + .35 * pul));
    if (J.press && !J.on && W0.__rl_no629dive) { const k = cl((rt() - J.press.t) / HOLD, 0, 1); rect(r.x + 2, r.y + r.h - 3, Math.round((r.w - 4) * k), 2, '#ffe14d'); }
    hit('jump609', r.x, r.y, r.w, r.h, () => uiTap('jump'), 'JUMP');
    BTNS.jump = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
   } else if (r && vis) pill(r, 'jump', .3, false, '#000');
  }
  if (!no('btb')) {
   const r = rect11('btb');
   if (r && btbShown()) {
    pill(r, 'btb', BT.armed ? .92 : .8, BT.armed, BT.armed ? '#ffe14d' : wr(.45 + .35 * pul));
    hit('btb609', r.x, r.y, r.w, r.h, () => uiTap('btb'), 'BTB');
    BTNS.btb = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    if (BT.armed) { g.save(); g.globalAlpha = .55 + .35 * pul; text('TAP A CIRCLE', r.x - 3, r.y + Math.round(r.h / 2) - 3, 1, '#e6c8ff', 'right', '#000'); g.restore(); }
   } else if (r && vis) pill(r, 'btb', .3, false, '#000');
  }
  // FAKE: drawn by v507 / v555 while it can be used; a dim slot here when this mode has FAKE but it is used up / not live
  if (vis) { try { const f = W0.V507FAKE, n = W0.V555NF; const own = f && f.btnShown && f.btnShown() || n && n.btnShown && n.btnShown(); const av = f && f.avail && f.avail() || n && n.avail && n.avail(); if (av && !own) { const r = rect11('fake'); if (r) pill(r, 'fake', .3, false, '#000'); } } catch (e) { err(e, 'fdim'); } }
 }
 // pointer input on the hit buttons (a second finger sends no click on phones) + hold for the dive
 const HOLD = .28;
 let lastPd = 0;
 function keyOf(e) { const k = e && e.target && e.target.dataset && e.target.dataset.k; return k ? (/\|jump609$/.test(k) ? 'jump' : /\|btb609$/.test(k) ? 'btb' : null) : null; }
 W0.addEventListener('pointerdown', e => {
  try {
   if (OFF()) return; const k = keyOf(e); if (!k) return;
   lastPd = rt(); e.preventDefault(); e.stopPropagation();
   if (k === 'jump') { if (jumpShown() && !J.on) J.press = { t: rt(), id: e.pointerId }; }
   else armBtb('tap');
  } catch (x) { err(x, 'pd'); }
 }, true);
 const up = e => { try { if (J.press && (J.press.id == null || e.pointerId === J.press.id)) { const p = J.press; J.press = null; if (!J.on) startJump(false, 'tap'); void p; } } catch (x) { err(x, 'pu'); } };
 W0.addEventListener('pointerup', up, true);
 W0.addEventListener('pointercancel', up, true);
 function uiTap(k) {   // click path (mouse / keyboard): only when no pointerdown handled it
  if (rt() - lastPd < .7) return;
  if (k === 'jump') startJump(false, 'click'); else armBtb('click');
 }
 W0.addEventListener('keydown', e => {
  try {
   if (OFF() || e.repeat || SCR() !== 'live') return; const k = (e.key || '').toLowerCase();
   if (k === 'j' && jumpShown() && !J.on) { J.press = { t: rt(), id: null, key: 1 }; e.preventDefault(); }
   else if (k === 'b' && btbShown()) { armBtb('key'); e.preventDefault(); }
  } catch (x) {}
 }, true);
 W0.addEventListener('keyup', e => { try { if ((e.key || '').toLowerCase() === 'j' && J.press && J.press.key) { J.press = null; if (!J.on) startJump(false, 'key'); } } catch (x) {} }, true);
 // ------------------------------------------------ JUMP / DIVE ------------------------------------------------
 const J = { on: false, t: 0, dur: .55, dive: false, c: null, shot: false, press: null, sx: 0, sy: 0, lx: 0, ly: 0, ux: 1, uy: 0, m: '' };
 function diveOk(c) { return !!c && c.x < GX && dGoal(c) <= CREASE + 28 * sc() + 4 && dGoal(c) >= CREASE + 1; }
 function startJump(dive, src) {
  const c = car(); const G = G0();
  if (!c || !G || J.on || no('jump') || !canAct()) return false;
  if (dive && !diveOk(c)) dive = false;
  used('jump'); USED.jump = true;
  J.on = true; J.t = 0; J.dive = dive; J.c = c; J.shot = false; J.m = ''; J.dur = dive ? .6 : .55; if (!dive && W0.W612 && W0.W612.jumpDur) J.dur = W0.W612.jumpDur(c, J.dur);   // 1.6 B11: BOUNCE BOOTS hang a bit longer
  J.sx = c.x; J.sy = c.y;
  if (dive) {
   const dx = c.x - GX, dy = c.y - CY, d = Math.hypot(dx, dy) || 1;
   J.ux = -dx / d; J.uy = -dy / d;   // toward the cage
   J.lx = GX + dx / d * (CREASE + 2); J.ly = CY + dy / d * (CREASE + 2);   // lands on the crease edge, outside it
   ST.dives++;
  } else ST.jumps++;
  try { SH.S.slowUntil = Math.max(SH.S.slowUntil || 0, rt() + (dive ? 1.7 : 1.5)); } catch (e) {}
  const gk = G.goalie;
  if (gk && !dive) { try { gk.saveT0 = menuT; gk.saveFr = 'save_high'; } catch (e) {} }   // the goalie comes UP with him
  try { SFX.tap && SFX.tap(); } catch (e) {}
  ST.lastJump = src;
  return true;
 }
 // 1.6 B29 (Charlie): DOUBLE-TAP JUMP = DIVE, anywhere, toward the move stick (kill window.__rl_no629dive, read live).
 //  2nd JUMP tap while the jump is still rising turns it into a dive: lean, diagonal launch, flat face down, slide, hop back up.
 //  Flies ~30 px (box scaled); shoot / FAKE / BTB shots all work in the air (the dive shot odds); slow-mo like the others.
 //  With the ball he stops at the crease edge (no crease violation); once the shot is gone he can fly over the crease.
 function dive629() {
  if (W0.__rl_no629dive || !J.on || J.dive || J.m || J.shot || J.t > .42) return false;
  const c = J.c, G = G0(); if (!c || !G || c !== car()) return false;
  let ux = 0, uy = 0;
  try { if (typeof joy !== 'undefined' && joy && joy.on && joy.m > 0) { ux = joy.ux; uy = joy.uy; } } catch (e) {}
  if (!ux && !uy && typeof c.vx === 'number' && Math.hypot(c.vx, c.vy) > 3) { ux = c.vx; uy = c.vy; }
  if (!ux && !uy) { ux = GX - c.x; uy = CY - c.y; }
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const D = 30 * sc(); let rx = c.x + ux * D, ry = c.y + uy * D;
  try { rx = cl(rx, 8, (typeof ENDX === 'number' ? ENDX : W) - 3); if (typeof FT === 'number' && typeof FB === 'number') ry = cl(ry, FT + 6, FB - 3); } catch (e) {}
  const out = (x, y, r) => { const dx = x - GX, dy = y - CY, q = Math.hypot(dx, dy); return q >= r ? [x, y] : q < .01 ? [GX - r, CY] : [GX + dx / q * r, CY + dy / q * r]; };
  [rx, ry] = out(rx, ry, CREASE * .6);   // never lands on the goalie / cage
  const e = out(rx, ry, CREASE + 2);      // with the ball: the crease edge
  J.dive = true; J.m = 'd'; J.t = 0; J.dur = .9; J.sx = c.x; J.sy = c.y; J.ux = ux; J.uy = uy;
  J.rx = rx; J.ry = ry; J.lx = e[0]; J.ly = e[1]; J.sw = 0;
  ST.dives++; ST.dive629 = (ST.dive629 || 0) + 1;
  try { SH.S.slowUntil = Math.max(SH.S.slowUntil || 0, rt() + 1.9); } catch (e2) {}
  try { SFX.tap && SFX.tap(); } catch (e2) {}
  return true;
 }
 function diveMove629(c, k) {
  const F = .6;
  if (k < F) {
   const u = k / F, e = u * u * (3 - 2 * u);
   if (J.shot && !J.sw && e < .97) { J.sw = 1; J.sx = (c.x - e * J.rx) / (1 - e); J.sy = (c.y - e * J.ry) / (1 - e); J.lx = J.rx; J.ly = J.ry; }   // ball gone: fly on (over the crease)
   c.x = J.sx + (J.lx - J.sx) * e; c.y = J.sy + (J.ly - J.sy) * e;
  } else { c.x = J.lx; c.y = J.ly; if (!J.shot) J.shot = true; }   // down on the turf: no dive shot from the ground
  if (typeof c.vx === 'number') { c.vx = 0; c.vy = 0; }
  if (c.tx != null) { c.tx = c.x; c.ty = c.y; }
 }
 function jumpTick(dt) {
  if (J.press && !J.on && rt() - J.press.t >= HOLD) { const c = car(); J.press = null; startJump(W0.__rl_no629dive ? diveOk(c) : false, 'hold');   /* 1.6 B29: the old hold-near-crease dive is gone (double-tap JUMP = dive) */ }
  if (!J.on) return;
  const c = J.c, G = G0();
  J.t += dt;
  const k = cl(J.t / J.dur, 0, 1);
  if (J.m && c) diveMove629(c, k);
  else if (J.dive && c && !J.shot && G && G.carrier === c) {   // glide to the crease edge (outside it - legal)
   const e = k * k * (3 - 2 * k);
   c.x = J.sx + (J.lx - J.sx) * e; c.y = J.sy + (J.ly - J.sy) * e;
   if (typeof c.vx === 'number') { c.vx = 0; c.vy = 0; }
   if (c.tx != null) { c.tx = c.x; c.ty = c.y; }
  }
  if (c) c.saveFr = 'x609|' + (J.dive ? 'dive' : 'jump') + '|' + k.toFixed(2) + '|' + J.ux.toFixed(2) + '|' + J.uy.toFixed(2) + (J.m ? '|' + J.m : '');
  if (k >= 1 || !c || SCR() !== 'live' && SCR() !== 'banner') { if (J.dive && c && !W0.__rl_no1224crease) { try { const dx = c.x - GX, dy = c.y - CY, q = Math.hypot(dx, dy); if (q < CREASE + 2) { const ux = q < .01 ? -1 : dx / q, uy = q < .01 ? 0 : dy / q; c.x = GX + ux * (CREASE + 3); c.y = CY + uy * (CREASE + 3); if (typeof c.vx === 'number') { c.vx = 0; c.vy = 0; } if (c.tx != null) { c.tx = c.x; c.ty = c.y; } } } catch (e) {} }   /* Dec 24 (Charlie): a missed dive left him inside the crease, stuck - he gets up on the crease edge */ J.on = false; if (!W0.__rl_no614btn) USED.jump = false;   /* 1.6 B12: JUMP works again after landing (was once per touch) */ if (c && /^x609/.test(c.saveFr || '')) c.saveFr = null; J.c = null; J.m = ''; }
 }
 // ------------------------------------------------ BTB ------------------------------------------------
 const BT = { armed: false, armT: 0, fire: null, firing: false, c: null };
 function armBtb(src) {
  if (!btbShown() || BT.fire) return false;
  if (BT.armed) { BT.armed = false; return true; }   // second tap = cancel
  try { for (const o of [W0.V507FAKE, W0.V555NF]) if (o && o.disarm) o.disarm(); } catch (e) {}   // 1.6 B11: one aim mode at a time
  BT.armed = true; BT.armT = rt(); BT.c = car(); ST.btbArm++;
  try { SH.S.slowUntil = Math.max(SH.S.slowUntil || 0, rt() + 2.2); } catch (e) {}
  try { SFX.tap && SFX.tap(); } catch (e) {}
  return true;
 }
 const BTB_DUR = .34, BTB_REL = .58;
 const D0 = SH.down;
 SH.down = function (pt, p) {
  try {
   if (BT.armed && SCR() === 'live' && car()) {
    const wx = p.x + Math.round(camX), wy = p.y, cq = !no('btbc') ? SH.quad(wx, wy, true) : null;   // 1.6 B11: a tap on an aim circle
    if (cq || Math.abs(wx - (GX + 3)) <= 16 && Math.abs(wy - CY) <= MOUTH + 10) {
     const q = cq || SH.quad(wx, wy, false);
     const ty = cl(cq ? cq.y : wy, CY - MOUTH + 1.2, CY + MOUTH - 1.2);
     BT.armed = false; BT.fire = { t: CLK, ty: ty, q: q, c: car() }; ST.btb++; USED.btb = true;
     pt.role = 'shot26'; pt.f609 = true;
     return true;
    }
   }
  } catch (e) { err(e, 'down'); }
  return D0.apply(this, arguments);
 };
 function btbTick() {
  if (BT.armed) {
   const c = car();
   if (!c || c !== BT.c || !canAct() || rt() - BT.armT > 3.2) BT.armed = false;
   else try { SH.S.slowUntil = Math.max(SH.S.slowUntil || 0, rt() + .3); } catch (e) {}
  }
  const F = BT.fire; if (!F) return;
  const c = F.c, el = CLK - F.t, k = cl(el / BTB_DUR, 0, 1);
  if (c && !(J.on && J.m && J.c === c)) { c.saveFr = 'x609|btb|' + k.toFixed(2); c._bp1224 = 0; }   // 1.6 B29: a BTB shot in a dive keeps the dive look
  if (!F.done && k >= BTB_REL) {
   F.done = true;
   const G = G0();
   if (G && G.carrier === c && car() === c && canShoot()) {
    const x0 = c.x; BT.firing = true;
    try {
     if (c.x > GX - 6) c.x = GX - 6;   // turning the corner from X: release from the goal line extended
     releaseShot(.72 * (typeof FULL_POWER_S === 'number' ? FULL_POWER_S : .9), F.q ? F.q.corner : 0);
    } catch (e) { err(e, 'btbrel'); } finally { c.x = x0; BT.firing = false; }
    const b = G.ball;
    if (b && b.state === 'shot' && b.shooter === c) {
     // release point: the whip ends just off his back hip on the cage side - in FRONT of the goal line (the engine's stick offset
     // BX would start the ball beside / behind the pipe on a tight angle, where it can only hit the frame)
     b.x = Math.min(c.x + 2, GX - 9 * sc()); b.y = cl(c.y + BY * .4, CY - 22 * sc(), CY + 22 * sc()); b.shotFrom = [b.x, b.y];
     const sp = Math.max(260, Math.hypot(b.vx, b.vy)), a = Math.atan2(F.ty - b.y, GX - b.x);
     b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.pipe = null; b.block = null;
     b.target = { x: GX, y: F.ty, high: !!(F.q && F.q.high), top: F.ty < CY, left: !!(F.q && F.q.high) };
     try { SH.S.slowUntil = Math.max(SH.S.slowUntil || 0, rt() + .7); } catch (e) {}
    } else F.fail = true;
   } else F.fail = true;
  }
  if (k >= 1) { BT.fire = null; if (c && /^x609\|btb/.test(c.saveFr || '')) c.saveFr = null; }
 }
 // 1.6 B11: BTB aim circles (FAKE's 4 circles, BTB purple) while BTB is armed; SHOT26's yellow ones stay hidden meanwhile
 function drawBtbCirc() {
  const t = rt();
  for (const q of SH.circles()) {
   const R = SH.CFG.circR;
   g.fillStyle = 'rgba(150,80,230,' + (.55 + .15 * Math.sin(t * 9)).toFixed(2) + ')';
   g.beginPath(); g.arc(q.x + .5, q.y + .5, R, 0, Math.PI * 2); g.fill();
   g.strokeStyle = '#e6c8ff'; g.lineWidth = 1;
   g.beginPath(); g.arc(q.x + .5, q.y + .5, R - .5, 0, Math.PI * 2); g.stroke();
  }
 }
 const DPL0 = W0.drawPlayers;
 if (typeof DPL0 === 'function') W0.drawPlayers = function () {
  let S = null;
  try { if (BT.armed && !BT.fire && !no('btbc') && SCR() === 'live' && car() && !SH.S.aim) { S = SH.S; drawBtbCirc(); S.aim = { f507: true, f609: true, id: -609, ax: 0, ay: 0, tx: 0, ty: 0, t0: 1e12, hist: [] }; } } catch (e) { err(e, 'btbc'); S = null; }
  try { return DPL0.apply(this, arguments); } finally { if (S && S.aim && S.aim.f609) S.aim = null; }
 };
 // ------------------------------------------------ "?" SHOT ------------------------------------------------
 const V = { c: null, x: 0, y: 0, vx: 0, vy: 0 };
 const QM = { c: null, stage: '', k: 0, t: 0 };
 function qmCond(c) {
  if (!c || no('qm') || V.c !== c) return false;
  const sp = Math.hypot(V.vx, V.vy); if (sp < 16) return false;
  const d = dGoal(c); if (d < 16 * sc() || d > 95 * sc()) return false;
  const ux = (GX - c.x) / d, uy = (CY - c.y) / d;
  return (V.vx * ux + V.vy * uy) / sp < -.55;   // running away from the cage
 }
 function velTick(dt) {
  const c = car();
  if (!c) { V.c = null; return; }
  if (V.c !== c || dt <= 0) { V.c = c; V.x = c.x; V.y = c.y; V.vx = V.vy = 0; return; }
  const ax = (c.x - V.x) / dt, ay = (c.y - V.y) / dt;
  if (Math.hypot(ax, ay) < 400) { V.vx = V.vx * .7 + ax * .3; V.vy = V.vy * .7 + ay * .3; }
  V.x = c.x; V.y = c.y;
 }
 function qmTick(dt) {
  const c = car();
  if (QM.stage === 'B') {
   QM.k = cl((CLK - QM.t) / .3, 0, 1);
   if (QM.c) QM.c.saveFr = 'x609|qb|' + QM.k.toFixed(2);
   if (QM.k >= 1) { if (QM.c && /^x609\|qb/.test(QM.c.saveFr || '')) QM.c.saveFr = null; QM.stage = ''; QM.c = null; }
   return;
  }
  const aiming = !!(SH.S.aim && !SH.S.aim.f507 && SH.S.aim.id !== -507);
  if (c && aiming && !J.on && !BT.fire && allowed(G0()) && qmCond(c)) {
   if (QM.c !== c || QM.stage !== 'A') { QM.c = c; QM.stage = 'A'; QM.k = 0; }
   QM.k = cl(QM.k + dt / .2, 0, 1);
   c.saveFr = 'x609|qa|' + QM.k.toFixed(2);
  } else if (QM.stage === 'A') {
   if (QM.c && /^x609\|qa/.test(QM.c.saveFr || '')) QM.c.saveFr = null;
   QM.stage = ''; QM.c = null;
  }
 }
 // ------------------------------------------------ pass tracking (tap-ins) ------------------------------------------------
 const PT = { h: null, x: 0, y: 0, rec: null, dh: null, dx: 0, dy: 0, drec: null };
 function passTick() {
  const G = G0(); if (!G) return;
  const s = SCR(), b = G.ball;
  const h = s === 'live' && b && b.state === 'held' ? G.carrier : null;
  if (h) {
   if (PT.h && h !== PT.h && PT.h.team === h.team) PT.rec = { who: h, t: CLK, fx: PT.x, fy: PT.y };
   PT.h = h; PT.x = h.x; PT.y = h.y;
  }
  const dh = s === 'defense' && b && b.state === 'held' ? G.dcar : null;
  if (dh) {
   if (PT.dh && dh !== PT.dh && PT.dh.team === dh.team) PT.drec = { who: dh, t: CLK, fx: PT.dx, fy: PT.dy };
   PT.dh = dh; PT.dx = dh.x; PT.dy = dh.y;
  }
  if (s !== 'live' && s !== 'defense') { PT.h = PT.dh = null; }
 }
 function crossOf(R, c, gx) {   // a quick pass across the front of the cage, shot right away, close in
  if (!R || R.who !== c || CLK - R.t > .6) return null;
  if ((R.fy - CY) * (c.y - CY) >= 0 || Math.abs(R.fy - c.y) < 14 * sc()) return null;
  if (Math.hypot(gx - c.x, CY - c.y) > 50 * sc() || Math.abs(gx - R.fx) > 70 * sc()) return null;
  return { el: +(CLK - R.t).toFixed(3), fy: +R.fy.toFixed(1), sy: +c.y.toFixed(1) };
 }
 // goalie physics: reaction + lateral shuffle (px/s) vs ball flight. Reach = how far a stick/pad covers without moving.
 const GKP = { react: .1, lat: 60, reach: 2.5 };
 function beaten(gy, ty, tb) { const need = GKP.react + Math.max(0, Math.abs(ty - gy) - GKP.reach) / GKP.lat; return { need: +need.toFixed(3), tb: +tb.toFixed(3), open: need > tb }; }
 // ------------------------------------------------ odds ------------------------------------------------
 const K = {
  jumpLow: [.60, .56], jumpHighSave: .18,          // [field, box]
  diveLow: [.68, .64], diveHigh: [.40, .36],
  btbGood: .72, btbX: .74, btbBlock: .62, btbMid: .30, btbBad: .08, btbOff: .05,
  qmGood: .50, qmTop: .30, qmElse: .16
 };
 function adj(c, gk) {
  let a = 0; const k = tier();
  a += k < 0 ? .03 : -.03 * k;
  try { a -= cl(.03 * rf(gk && gk.pl, 'sav'), -.06, .06); } catch (e) {}
  try { a += cl(.02 * pr(c, 'fin'), -.04, .04); } catch (e) {}
  return a;
 }
 function btbSit(c) {
  const G = G0(), s = sc(), d = dGoal(c), dx = GX - c.x, ang = Math.atan2(Math.abs(c.y - CY), Math.max(.1, dx)) * 180 / Math.PI;
  const defs = (G.players || []).filter(p => p.team === 'D' && !p.gk && Math.hypot(p.x - c.x, p.y - c.y) <= 10 * s).length;
  let blocked = false;
  for (const p of G.players || []) {
   if (p.team !== 'D' || p.gk) continue;
   const vx = GX - c.x, vy = CY - c.y, L = Math.hypot(vx, vy) || 1, t = ((p.x - c.x) * vx + (p.y - c.y) * vy) / (L * L);
   if (t > .05 && t < .9 && Math.abs((p.x - c.x) * vy - (p.y - c.y) * vx) / L < 4) blocked = true;
  }
  const fromX = c.x609X != null && CLK - c.x609X < .9;
  let kind, p;
  if (d > 58 * s || defs >= 2 || ang < 22 && d > 24 * s) { kind = 'bad'; p = K.btbBad; }
  else if (fromX && d <= 42 * s) { kind = 'x'; p = K.btbX; }
  else if (ang >= 48 && d <= 36 * s) { kind = 'pipe'; p = K.btbGood; }
  else if (blocked && d <= 40 * s) { kind = 'block'; p = K.btbBlock; }
  else { kind = 'mid'; p = K.btbMid; }
  const hand = typeof handOf17 === 'function' ? handOf17(c) : 1;
  const off = (c.y < CY) === (hand > 0);   // stick hand on the far side of the cage = his offhand side
  if (off && kind !== 'bad') p += K.btbOff;
  return { kind: kind, p: p, d: +d.toFixed(1), ang: Math.round(ang), defs: defs, blocked: blocked, fromX: fromX, off: off };
 }
 function qmSit(c, ty) {
  const s = sc(), dx = GX - c.x, dy = c.y - CY, d = dGoal(c);
  const top = dx > 12 * s && Math.abs(dy) <= dx * 1.0 + 6 && d >= 22 * s && d <= 85 * s;
  const across = Math.abs(dy) < 6 * s || (ty < CY) !== (c.y < CY);
  return { kind: top && across ? 'good' : top ? 'top' : 'else', p: top && across ? K.qmGood : top ? K.qmTop : K.qmElse, d: +d.toFixed(1) };
 }
 // ------------------------------------------------ release (outermost wrapper) ------------------------------------------------
 const RS0 = W0.releaseShot;
 W0.releaseShot = function (held, corner) {
  let pre = null;
  try {
   const G = G0(), c = G && G.carrier;
   if (G && c && c.team === 'O' && SCR() === 'live' && allowed(G)) {
    if (J.on && J.c === c && !J.shot && !no('jump')) pre = { k: J.dive ? 'dive' : 'jump', c: c, far: !inRange(c) };   // B11: far = no jump bonus
    else if (BT.firing && !no('btb')) pre = { k: 'btb', c: c, sit: btbSit(c) };
    else if (QM.stage === 'A' && QM.c === c || qmCond(c) && !(SH.S.aim && SH.S.aim.f507)) pre = { k: 'qm', c: c };
    if (!pre && !no('tap')) { const x = crossOf(PT.rec, c, GX); if (x) pre = { k: 'tap', c: c, x: x }; }
   }
  } catch (e) { err(e, 'pre'); }
  const r = RS0.apply(this, arguments);
  try {
   const G = G0(), b = G && G.ball;
   if (pre && pre.far) { if (b && b.state === 'shot' && b.shooter === pre.c) { J.shot = true; rec('jump:far', null); } pre = null; }   // B11: the game's own shot from range
   if (pre && b && b.state === 'shot' && b.shooter === pre.c) {
    pre.t = CLK; pre.sx = pre.c.x; pre.sy = pre.c.y; pre.box = box();
    if (pre.k === 'tap') b.t609 = pre;
    else {
     b.f609 = pre; b.f507 = null; b.f510 = null; b.f555 = null; b.v452 = true; b.v506 = 1;
     if (pre.k === 'jump' || pre.k === 'dive') J.shot = true;
     if (pre.k === 'qm') { QM.c = pre.c; QM.stage = 'B'; QM.t = CLK; QM.k = 0; ST.qm++; try { SH.S.slowUntil = Math.max(SH.S.slowUntil || 0, rt() + .6); } catch (e) {} }
    }
   } else if (pre && pre.k === 'qm') { QM.stage = ''; }
  } catch (e) { err(e, 'rel'); }
  return r;
 };
 function aimTo(b, ty, gx) { const sp = Math.hypot(b.vx, b.vy) || 200, a = Math.atan2(ty - b.y, gx - b.x); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; }
 function force(G, b, ty, goal) {
  const gk = G.goalie, s = b.s25;
  b.block = null; b.pipe = null; b.aim14 = null;
  aimTo(b, ty, GX);
  if (goal) { if (s) { s.own = false; s.read = false; s.reach = null; } if (gk) { gk.reach = .001; gk.react = 9; } }
  else { if (s) s.own = true; if (gk) { gk.reach = Math.max(gk.reach || 0, 9); gk.react = 0; gk.dive = ty; } }
 }
 function rec(kind, goal, extra) {
  const R = ST.res[kind] = ST.res[kind] || { n: 0, forcedGoal: 0, forcedSave: 0, normal: 0 };
  R.n++; if (goal === true) R.forcedGoal++; else if (goal === false) R.forcedSave++; else R.normal++;
  ST.rolls.push(Object.assign({ kind: kind, goal: goal }, extra || {})); if (ST.rolls.length > 80) ST.rolls.shift();
 }
 function settle(G) {
  const b = G.ball, P = b.f609; if (!P || P.done) return; P.done = true;
  const gk = G.goalie, c = P.c, bi = P.box ? 1 : 0;
  const ty0 = b.target && typeof b.target.y === 'number' ? b.target.y : b.y + b.vy * (GX - b.x) / Math.max(1, b.vx);
  const ty = CY + (ty0 < CY ? -1 : 1) * cl(Math.abs(ty0 - CY), 1.5, MOUTH - 1.5);
  const high = !!(b.target && (b.target.high != null ? b.target.high : b.high));
  let p = null, sub = '';
  if (P.k === 'jump') { if (!high) { p = K.jumpLow[bi]; sub = 'low'; } else { sub = 'high'; if (Math.random() < K.jumpHighSave) p = 0; } }
  else if (P.k === 'dive') { p = high ? K.diveHigh[bi] : K.diveLow[bi]; sub = high ? 'high' : 'low'; }
  else if (P.k === 'btb') { p = P.sit.p; sub = P.sit.kind; }
  else if (P.k === 'qm') { const q = qmSit({ x: P.sx, y: P.sy }, ty); p = q.p; sub = q.kind; }
  if (p != null && p > 0) p = cl(p + adj(c, gk), .03, .9);
  const goal = p == null ? null : Math.random() < p;
  if (goal != null) { force(G, b, ty, goal); P.force = goal ? 'goal' : 'save'; }
  claimBox(G, b, ty, goal, 'v609' + P.k);
  P.p = p; P.sub = sub;
  rec(P.k + ':' + sub, goal, { p: p == null ? null : +p.toFixed(2) });
 }
 // BOX: v602boxatk's fake-first rule rolls every shot once (8 % no fake, 75 % catch-and-shoot) unless the ball already has a
 // b.box602 decision. The new shots carry their own odds, so they claim it (goal / save, or its 8 % 'no fake' roll when the
 // shot type gives no bonus, e.g. a HIGH jump shot) - its holdShot / forceSave then enforce the same result.
 function claimBox(G, b, ty, goal, kind) {
  if (!G.box601 || b.box602 || W0.__rl_no602sc || W0.__rl_no602atk) return;
  const gk = b.vx < 0 ? G.gk2 : G.goalie;
  b.box602 = { kind: kind, goal: goal == null ? Math.random() < .08 : goal, ty: ty, gk: gk };
 }
 function hold(G) {
  const b = G.ball, P = b && b.f609;
  if (!P || P.force !== 'goal' || b.state !== 'shot') return;
  const gk = G.goalie; if (gk) { gk.reach = .001; gk.react = 9; } b.aim14 = null; if (b.s25) b.s25.own = false;
 }
 function settleTap(G) {
  const b = G.ball, P = b.t609; if (!P || P.done) return; P.done = true;
  const gk = G.goalie; if (!gk || b.vx <= 1) return;
  const ty = b.y + b.vy * (GX - b.x) / b.vx;
  if (Math.abs(ty - CY) > MOUTH - .5) { rec('tap:offframe', null); return; }
  const tb = Math.max(0, (GX - 5 - b.x) / b.vx), r = beaten(gk.y, ty, tb);
  P.r = r;
  if (r.open) { ST.tapIn++; P.force = 'goal'; b.f609 = { k: 'tap', done: true, force: 'goal', c: P.c }; force(G, b, ty, true); claimBox(G, b, ty, true, 'v609tap'); rec('tap:open', true, r); }
  else { ST.tapCov++; claimBox(G, b, ty, null, 'v609tapcov'); rec('tap:covered', null, r); }   // goalie got there: box = its normal no-fake roll, not the old 75 % dice
 }
 // CPU shooters on your goalie: the same physics (keep CPU and human rules the same)
 const DS0 = W0.dShoot;
 if (typeof DS0 === 'function') W0.dShoot = function (c) {
  let x = null;
  try { const G = G0(); if (!no('tap') && G && !online(G) && !G.tutorial) x = crossOf(PT.drec, c, DGX); } catch (e) {}
  const r = DS0.apply(this, arguments);
  try {
   const G = G0(), b = G && G.ball, gk = G && G.gk2;
   if (x && b && b.state === 'shot' && b.shooter === c && gk && b.vx < -1) {
    const ty = b.y + b.vy * (DGX - b.x) / b.vx;
    if (Math.abs(ty - CY) <= MOUTH - .5) {
     const tb = Math.max(0, (b.x - (DGX + 5)) / -b.vx), q = beaten(gk.y, ty, tb);
     if (q.open) { gk.reach = .001; gk.react = 9; ST.cpuTap++; claimBox(G, b, ty, true, 'v609tap'); rec('cputap:open', true, q); } else { claimBox(G, b, ty, null, 'v609tapcov'); rec('cputap:covered', null, q); }
    }
   }
  } catch (e) { err(e, 'dshoot'); }
  return r;
 };
 // ------------------------------------------------ per frame ------------------------------------------------
 const ST0 = W0.step;
 W0.step = function (dt) {
  try { const G = G0(); if (G && G.ball && G.ball.state === 'shot') { if (G.ball.f609) { settle(G); hold(G); } if (G.ball.t609) { settleTap(G); hold(G); } } } catch (e) { err(e, 'pre'); }
  const r = ST0.apply(this, arguments);
  try {
   const d = +dt || 0; CLK += d;
   if (!OFF()) {
    const c = car(); if (c && c.x >= GX - 3) c.x609X = CLK;
    velTick(d); passTick(); jumpTick(d); btbTick(); qmTick(d);
   }
  } catch (e) { err(e, 'post'); }
  return r;
 };
 const RD0 = W0.render;
 W0.render = function () {
  const r = RD0.apply(this, arguments);
  if (OFF() || SCR() !== 'live') return r;
  g.save();
  try { g.setTransform(RR, 0, 0, RR, 0, 0); g.globalAlpha = 1; drawHud(); } catch (e) { err(e, 'hud'); } finally { g.restore(); }
  return r;
 };
 // ------------------------------------------------ animations (drawn from p.saveFr on BOTH phones) ------------------------------------------------
 const parse = s => { if (typeof s !== 'string' || s.charCodeAt(0) !== 120 || s.indexOf('x609|') !== 0) return null; const a = s.split('|'); return { kind: a[1], k: +a[2] || 0, ux: +a[3] || 0, uy: +a[4] || 0, m: a[5] || '' }; };
 const GD = () => { try { return N && N.inGame && !N.auth ? -1 : 1; } catch (e) { return 1; } };   // the other phone sees the attack mirrored
 const lerpK = (keys, k) => { for (let i = 1; i < keys.length; i++) if (k <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = (k - a[0]) / Math.max(1e-6, b[0] - a[0]), e = u * u * (3 - 2 * u); return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; } const z = keys[keys.length - 1]; return [z[1], z[2]]; };
 // head keyframes in sprite units: [k, dx (toward the cage = +), dy]
 const BTB_K = [[0, -7, -22], [.25, -2, -32], [.45, 4, -30], [.58, 10, -18], [.75, 12, -10], [1, 9, -14]];
 const QA_K = [[0, -6, -23], [.35, -5, -31], [.7, -1, -35], [1, 4, -33]];
 const QB_K = [[0, 4, -33], [.25, 7, -27], [.45, 5, -21], [.6, 2, -18], [.8, 9, -12], [1, 8, -14]];
 const QPATH = (() => { const out = []; for (let i = 0; i <= 10; i++) out.push(lerpK(QA_K, i / 10)); for (let i = 1; i <= 12; i++) out.push(lerpK(QB_K, i / 20)); return out; })();
 let shOff = 0;
 const RD12 = RL12.draw;
 RL12.draw = function (gg, name, x, y, kit, fr, opts) { if (shOff) { opts = Object.assign({}, opts || {}, { shadow: false }); return RD12.call(this, gg, name, x, y, kit, fr, opts); } return RD12.apply(this, arguments); };
 function shadowAt(p, z) { scaled12(p.x, p.y, () => { const x = Math.round(p.x), y = Math.round(p.y), w = z > 5 ? 5 : z > 2 ? 7 : 9; rect(x - (w >> 1), y, w, 2, 'rgba(0,0,0,' + (z > 5 ? .18 : .25) + ')'); }); }
 function withV17(p, fn) { const a = W0.__v17p, b = W0.__v17sc; W0.__v17p = p; try { W0.__v17sc = W0.V17 && game && game.g17 ? V17.handStickCols(p) : null; } catch (e) { W0.__v17sc = null; } try { fn(); } finally { W0.__v17p = a; W0.__v17sc = b; } }
 function trailPush(p, wx, wy) { const T = p.__tr609 = p.__tr609 || []; const l = T[T.length - 1]; if (!l || l[0] !== wx || l[1] !== wy) { T.push([wx, wy, menuT]); if (T.length > 7) T.shift(); } }
 function trailDraw(p, col) { const T = p.__tr609; if (!T) return; for (let i = 0; i < T.length - 1; i++) { const a = (i + 1) / T.length * .7; px(Math.round(T[i][0]), Math.round(T[i][1]), 'rgba(' + col + ',' + a.toFixed(2) + ')'); } }
 // 1.6.2 (v641) BTB rig keyframes, body space (+x = the way he faces = away from the cage, y up from his feet): h = stick head,
 // t = top glove, b = bottom glove. Cradle -> lift by the ear -> drop behind the head -> whip low past the back hip -> follow.
 const BTB641 = [[0, [8, -19], [6, -7], [3, -4]], [.14, [5, -26], [3, -11], [1, -7]], [.25, [0, -31], [-1, -17], [-1, -12]], [.45, [-6, -28], [-3, -15], [-1, -11]],
  [.58, [-11, -17], [-4, -10], [-1, -8]], [.75, [-13, -9], [-5, -8], [-1, -7]], [1, [-10, -13], [-4, -9], [-1, -7]]];
 // 1.6.2 (v641) question mark on the same rig: QA = stick comes up over his head (facing away from the cage), QB = hooked over the
 // shoulder toward the cage and down. Same head path as before (the "?" dots), now with real hands; on his back = behind him.
 const QA641 = [[0, [6, -23], [4, -11], [2, -8]], [.35, [5, -31], [1, -17], [1, -13]], [.7, [1, -35], [0, -19], [0, -15]], [1, [-4, -33], [-1, -19], [0, -15]]];
 const QB641 = [[0, [-4, -33], [-1, -19], [0, -15]], [.25, [-7, -27], [-3, -16], [-1, -13]], [.45, [-5, -21], [-3, -13], [-1, -10]],
  [.6, [-2, -18], [-2, -11], [0, -8]], [.8, [-9, -12], [-4, -9], [-1, -7]], [1, [-8, -14], [-4, -10], [-1, -8]]];
 function keyK641(T, k) {
  let i = 0; while (i < T.length - 2 && k > T[i + 1][0]) i++;
  const A = T[i], B = T[i + 1], u = Math.max(0, Math.min(1, (k - A[0]) / ((B[0] - A[0]) || 1))), e = u * u * (3 - 2 * u);
  const L = j => [Math.round(A[j][0] + (B[j][0] - A[j][0]) * e), Math.round(A[j][1] + (B[j][1] - A[j][1]) * e)];
  return { h: L(1), t: L(2), b: L(3), sh: -11 };
 }
 function qK641(kind, k) {
  const K = keyK641(kind === 'qa' ? QA641 : QB641, k);
  K.back = kind === 'qa' ? k > .3 : true; K.swap = K.back;
  K.pose = kind === 'qa' ? (k < .5 ? [0, 0, 0] : [0, -1, 0]) : (k < .3 ? [0, -1, 0] : k < .7 ? [4, 1, 1] : [3, 1, 0]);
  return K;
 }
 function btbK641(k) {
  let i = 0; while (i < BTB641.length - 2 && k > BTB641[i + 1][0]) i++;
  const A = BTB641[i], B = BTB641[i + 1], u = Math.max(0, Math.min(1, (k - A[0]) / ((B[0] - A[0]) || 1))), e = u * u * (3 - 2 * u);
  const L = j => [Math.round(A[j][0] + (B[j][0] - A[j][0]) * e), Math.round(A[j][1] + (B[j][1] - A[j][1]) * e)];
  const pose = k < .25 ? [0, 0, 0] : k < .45 ? [0, -1, 0] : k < .62 ? [4, 1, 1] : k < .8 ? [3, 1, 0] : [2, 0, 0];
  return { h: L(1), t: L(2), b: L(3), sh: -11, swap: k >= .1, back: k >= .1, pose: pose };
 }
 function headWorld(p, X, Y, hx, hy) { const wx = X + (hx - X) * PSC, wy = Y + (hy - Y) * PSC; p.__h609 = [wx, wy, menuT]; return [wx, wy]; }
 function bodyName(p, n) { try { return typeof d8frame === 'function' ? d8frame(p, n) : n; } catch (e) { return n; } }
 function drawAnim(p, kit, faceRight, DP, self, args) {
  const A = parse(p.saveFr); if (!A) return false;
  const gd = GD(), long = typeof isPole === 'function' && isPole(p), sk = typeof skinOf === 'function' ? skinOf(p.pl) : undefined;
  const X = Math.round(p.x), Y = Math.round(p.y), k = A.k;
  if (A.kind === 'jump') {
   const z = Math.round((box() ? 6 : 7) * (W0.W612 && W0.W612.jumpMul ? W0.W612.jumpMul(p) : 1) * Math.sin(Math.PI * k));   // 1.6 B11: BOUNCE BOOTS (v612winter)
   shadowAt(p, z);
   const y0 = p.y; p.y -= z; shOff++;
   p.__tuck641 = z >= 2 ? menuT : 0;   // 1.6.2: knees tuck while he is up (v442 reads it)
   try { DP.apply(self, args); } finally { shOff--; p.y = y0; p.__tuck641 = 0; }
   p.__z609 = [z, menuT];
   return true;
  }
  if (A.kind === 'dive' && A.m === 'd' && !W0.__rl_no629dive) {   // 1.6 B29 double-tap dive: lean, diagonal, flat face down, slide, hop up
   const fr = A.ux * gd >= 0, s = fr ? 1 : -1, PI2 = Math.PI / 2;
   let ang, z, nm;
   if (k < .1) { ang = .8 * k / .1; z = 0; nm = 'hit1'; }
   else if (k < .25) { ang = .8; z = Math.round(6 * (k - .1) / .15); nm = 'shoot0'; }
   else if (k < .35) { const u = (k - .25) / .1; ang = .8 + (PI2 - .8) * u; z = 6; nm = 'shoot0'; }
   else if (k < .6) { ang = PI2; z = Math.round(6 * Math.cos((k - .35) / .25 * PI2)); nm = 'shoot0'; }
   else if (k < .78) { ang = PI2; z = 0; nm = 'shoot0'; }
   else { const u = (k - .78) / .22; ang = PI2 * Math.max(0, 1 - u * 1.7); z = Math.round(4 * Math.sin(Math.PI * u)); nm = u < .55 ? 'hit1' : 'hit0'; }
   shadowAt(p, z);
   const cx = X, cy = Y - z, py = cy - 5, a = s * ang;
   g.save();
   try {
    g.translate(cx, py); g.rotate(a); g.translate(-cx, -py);
    scaled12(cx, cy, () => withV17(p, () => {
     draw12ns(bodyName(p, nm), cx, cy, kit, fr, sk, false);
     const h = ang > .9 ? [cx + (fr ? 2 : -2), cy - 33] : [cx + (fr ? 8 : -8), cy - 20];
     drawHandStick(cx, cy, h[0], h[1], long);
     p.__dh609 = h;
    }));
   } finally { g.restore(); }
   try { const h = p.__dh609, hx = cx + (h[0] - cx) * PSC, hy = cy + (h[1] - cy) * PSC, rx = hx - cx, ry = hy - py, co = Math.cos(a), si = Math.sin(a); p.__h609 = [cx + rx * co - ry * si, py + rx * si + ry * co, menuT]; } catch (e) {}
   p.__z609 = [z, menuT];
   if (typeof queueTag === 'function') queueTag(p);
   return true;
  }
  if (A.kind === 'dive') {
   const z = Math.round(5 * Math.sin(Math.PI * k)), ux = A.ux * gd, uy = A.uy;
   shadowAt(p, z);
   const lean = k < .15 ? 0 : k > .85 ? 1 : 2;   // upright -> lean -> flat superman over the crease
   const ox = Math.round(ux * 4 * Math.sin(Math.PI * k)), oy = Math.round(uy * 4 * Math.sin(Math.PI * k));
   const cx = X + ox, cy = Y - z + oy;
   const fr = ux >= 0;
   g.save();
   try {
    if (lean === 2) { g.translate(cx, cy - 5); g.rotate((fr ? 1 : -1) * Math.PI / 2); g.translate(-cx, -(cy - 5)); }
    scaled12(cx, cy, () => withV17(p, () => {
     draw12ns(bodyName(p, lean === 1 ? 'hit1' : lean === 2 ? 'shoot0' : 'hit0'), cx, cy, kit, fr, sk, false);
     const h = lean === 2 ? [cx + (fr ? 2 : -2), cy - 33] : [cx + (fr ? 8 : -8), cy - 20];
     drawHandStick(cx, cy, h[0], h[1], long);
     p.__dh609 = h;
    }));
   } finally { g.restore(); }
   // world position of the head (for the ball): rotate the sprite-space head about the pivot
   try {
    const h = p.__dh609; let hx = cx + (h[0] - cx) * PSC, hy = cy + (h[1] - cy) * PSC;
    if (lean === 2) { const s = fr ? 1 : -1, rx = hx - cx, ry = hy - (cy - 5); hx = cx - s * ry; hy = cy - 5 + s * rx; }
    p.__h609 = [hx, hy, menuT];
   } catch (e) {}
   if (typeof queueTag === 'function') queueTag(p);
   return true;
  }
  if (A.kind === 'btb' || A.kind === 'qa' || A.kind === 'qb') {
   const keys = A.kind === 'btb' ? BTB_K : A.kind === 'qa' ? QA_K : QB_K;
   const r641 = !W0.__rl_no641btb && !!W0.RIG641, K641 = r641 ? (A.kind === 'btb' ? btbK641(k) : qK641(A.kind, k)) : null;
   const hk = r641 ? [-K641.h[0], K641.h[1]] : lerpK(keys, k), hx = Math.round(X + hk[0] * gd), hy = Math.round(Y + hk[1]);
   let base;
   if (A.kind === 'btb') base = k < .25 ? 'cradle0' : k < .55 ? 'shoot0' : k < .75 ? 'shoot1' : 'shoot2';
   else base = 'cradle' + ((Math.floor((p.anim || 0) / 4)) & 3);
   const behind = A.kind === 'btb' ? k > .35 && k < .62 : A.kind === 'qb' ? k < .45 : k > .6;
   const hw = headWorld(p, X, Y, hx, hy);
   if (A.kind === 'qa' || A.kind === 'qb') {   // the "?" ghost: dots along the hook
    const n = A.kind === 'qa' ? Math.round(k * 10) : QPATH.length, fade = A.kind === 'qb' ? 1 - k : .6;
    for (let i = 0; i <= Math.min(n, QPATH.length - 1); i++) { const q = QPATH[i]; px(Math.round(X + (q[0] * gd) * PSC), Math.round(Y + q[1] * PSC), 'rgba(255,225,77,' + (fade * (.35 + .5 * i / QPATH.length)).toFixed(2) + ')'); }
    if (A.kind === 'qb' && k < .7) { const q = QPATH[QPATH.length - 1]; rect(Math.round(X + q[0] * gd * PSC), Math.round(Y + q[1] * PSC) + 3, 1, 1, 'rgba(255,255,255,' + (1 - k).toFixed(2) + ')'); }
   } else { trailPush(p, hw[0], hw[1]); if (k > .2) trailDraw(p, '210,170,255'); }
   // v442anim snaps a plain side-view carry to its fixed carry pose unless the player is in a move (dodgeA): flag one for
   // the stick call only, so the keyframed head is used; v442 reports where it drew the head (p._442h) for the ball
   const stk = () => { const dA = p.dodgeA; p.dodgeA = dA || { kind: 'x609', t: 0, dur: 1, from: 1 }; p._442h = null; try { drawHandStick(X, Y, hx, hy, long); } finally { p.dodgeA = dA; } const h = p._442h; if (h && h.hs) p.__h609 = [X + h.dx * PSC, Y + h.dy * PSC + 1.5 * PSC, menuT]; };
   let done641 = false;
   if (r641) scaled12(X, Y, () => withV17(p, () => { done641 = W0.RIG641.btb(g, p, X, Y, kit, gd < 0, sk, K641, K641.pose); }));
   if (!done641)
   scaled12(X, Y, () => withV17(p, () => {
    if (behind) stk();
    draw12ns(bodyName(p, base), X, Y, kit, gd < 0, sk);   // facing AWAY from the cage
    if (!behind) stk();
   }));
   if (A.kind === 'btb' && k >= BTB_REL && k < BTB_REL + .12) { px(Math.round(hw[0]) + gd, Math.round(hw[1]), '#ffffff'); px(Math.round(hw[0]) + 2 * gd, Math.round(hw[1]) - 1, 'rgba(255,255,255,.6)'); }
   if (typeof queueTag === 'function') queueTag(p);
   return true;
  }
  return false;
 }
 const DP12 = W0.drawPlayer12, DD12 = W0.drawDodger12;
 W0.drawPlayer12 = function (p, kit, fr) {
  try { if (p && !OFF() && typeof p.saveFr === 'string' && !(typeof isKeeper === 'function' && isKeeper(p)) && drawAnim(p, kit, fr, DP12, this, arguments)) return; } catch (e) { err(e, 'dp'); }
  return DP12.apply(this, arguments);
 };
 W0.drawDodger12 = function (p, kit, fr) {
  try { if (p && !OFF() && typeof p.saveFr === 'string' && !(typeof isKeeper === 'function' && isKeeper(p)) && drawAnim(p, kit, fr, DD12, this, arguments)) return; } catch (e) { err(e, 'dd'); }
  return DD12.apply(this, arguments);
 };
 const DB0 = W0.drawBallNow;
 W0.drawBallNow = function () {
  try {
   const G = G0(), b = G && G.ball, c = b && b.state === 'held' ? (SCR() === 'live' ? G.carrier : SCR() === 'defense' ? G.dcar : null) : null;
   const A = c && parse(c.saveFr);
   if (A && !OFF()) {
    if (A.kind === 'jump' && c.__z609 && c.__z609[1] === menuT) { const y0 = c.y; c.y -= c.__z609[0]; try { return DB0.apply(this, arguments); } finally { c.y = y0; } }
    if (c.__h609 && c.__h609[2] === menuT) { ballDot(Math.round(c.__h609[0]) - 1, Math.round(c.__h609[1])); return; }
   }
  } catch (e) { err(e, 'ball'); }
  return DB0.apply(this, arguments);
 };
 W0.V609 = { ST: ST, J: J, BT: BT, QM: QM, PT: PT, K: K, GKP: GKP, C: C, startJump: startJump, dive629: dive629, armBtb: armBtb, slot: slot, btbSit: btbSit, qmSit: qmSit, parse: parse, clk: () => CLK,
  shown: () => ({ fake: !!(W0.V507FAKE && V507FAKE.btnShown && V507FAKE.btnShown()), jump: jumpShown(), btb: btbShown() }), btns: BTNS,
  fireBtb: (ty, q) => { const c = car(); if (!c) return false; used('btb'); USED.btb = true; BT.armed = false; BT.fire = { t: CLK, ty: ty, q: q || SH.quad(GX, ty, false), c: c }; ST.btb++; return true; } };
})();
