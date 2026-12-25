/* v614btns.js - BAGGA LAX 1.6 B12 (Friday): THE RIGHT-SIDE BUTTON COLUMN, REWORKED (offence + defence, field + box)
 * Charlie (B12): "Jump button doesn't really work make them clearly jump", FAKE / BTB rules, "the question mark doesn't work",
 *  PASS button (Passer Pro), CHECK / HIT on defence, slow-mo only until the release, island covers the column.
 * Causes + fixes:
 *  1) JUMP looked like a 6-7 px hop with the normal running frame and could only be used once per touch (v609 USED.jump is
 *     only cleared when the carrier changes). Fix: v609shots clears it on landing (one-line hunk there); here the jump is
 *     drawn with a crouch TAKEOFF frame, a clear lift (13 px field / 11 px box, x BOUNCE BOOTS), the shadow staying on the
 *     ground and shrinking, and a crouch LANDING frame. Slow-mo + hold-to-dive unchanged.
 *  2) FAKE / BTB: always on and tappable on offence. Tap = armed ("FAKE READY" / "BTB READY" on the button, tap again =
 *     cancel; cleared after the shot / pass or when the ball is lost). Armed + pull-back shot: FAKE = pump fake first (the
 *     goalie bites, the game's own fake rules decide: v507 crease finish / v602 box fake-first) then the shot; BTB = the
 *     v609 behind-the-back shot at the aimed corner from anywhere, odds = the game's own shot from that spot with 15 % extra
 *     saves. Armed + tap a teammate: FAKE = fake pass (keeps the ball, nearby defenders bite); BTB = behind-the-back pass
 *     (BTB animation, a little more interceptable than a normal pass). Near the crease the old circle versions still work
 *     (armed + crease circles up -> v507 red / v609 purple circles, tap one).
 *  3) "?" SHOT (automatic, no button) rarely triggered: v609 read a smoothed speed during the aim. Now every pull-back shot
 *     released while running AWAY from the cage (move stick > ~120 deg off the cage) is a "?": he jumps, switches hands (stick
 *     crosses over his head, gold trail) and shoots the user's aimed shot from the new hand; odds = v609's "?" odds.
 *     Running toward / sideways = normal shot. Kill: __rl_no614qm.
 *  4) PASS button = PASSER PRO's pass (Settings > CONTROLS > PASS MODE: PASSER PRO = the ball goes to the teammate the move
 *     stick points at / the yellow ring). Without PASSER PRO it is grey; the first tap in a game shows "PASSER PRO ONLY" in
 *     the empty column gap (1.5 s), later taps do nothing.
 *  5) DEFENCE (and a loose ball): the column shows HIT (BTB's slot, HOLD = the game's body hit dHit, same hitHold and foul
 *     rules) and CHECK (FAKE's slot, tap = the game's stick check dCheck). JUMP / ? / PASS hidden.
 *  6) Slow-mo ends the instant ANY shot or pass by your team is released (game speed back to full).
 *  7) Island (Charlie: "my floating island kinda covers the buttons"): the B11 column reached into the right safe inset (and
 *     its island check never fired: iOS gives equal left / right insets in landscape). Now on any phone with a right inset
 *     the column ends 2 u inside the safe edge, whichever side the island is on.
 * Layout: top part (score bar .. crease rows): BTB/HIT, FAKE/CHECK, PASS; bottom part (crease rows .. online label): JUMP.
 *  The crease rows (net, crease, 4 tap circles) stay empty, as in B11.
 * Online: only on the phone running the play (same rule as v609: RLNET.auth + the peer has v609); animations ride in saveFr.
 * Kill switches: __rl_no614btn (all: B11 column back), __rl_no614jump (old jump look), __rl_no614slow (old slow-mo),
 *  __rl_no614isl (old island x). No item ids, storage keys or net messages changed. Load after v609shots, v507fake,
 *  v555netfake, v612winter, v472pass.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.HUD614) return;
 const SH = W0.SHOT26, V9 = W0.V609;
 if (!SH || !V9 || V9.off || typeof W0.releaseShot !== 'function' || typeof W0.throwPass !== 'function') { W0.HUD614 = { own: () => false, off: true }; return; }
 const OFF = () => !!(W0.__rl_no614btn || W0.__rl_no609 || W0.__rl_v124gb);
 const no = k => OFF() || !!W0['__rl_no614' + k];
 const rt = () => performance.now() / 1e3;
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const N = W0.RLNET;
 const ST = { errs: [], taps: {}, fakeShot: 0, btbShot: 0, fakePass: 0, btbPass: 0, qm: 0, pass: 0, check: 0, hit: 0, slowCut: 0, proMsg: 0 };
 const err = (e, w) => { try { if (ST.errs.length < 12) { ST.errs.push((w || '') + ': ' + String(e && e.message || e).slice(0, 160)); console.warn('v614', w, e); } } catch (x) {} };
 let CLK = 0;
 const box = () => { const G = G0(); return !!(G && G.box601); };
 function online(G) { return !!(G && (G.online || G.meta && G.meta.online)) || !!(N && N.inGame); }
 // B17: Braveheart (OT 1v1) now gets the button column too (was excluded = no shot/D buttons). Kill: __rl_no619bh
 function allowed(G) {
  if (!G || OFF() || G.tutorial || (G.brave && window.__rl_no619bh) || (G.practice && W0.__rl_no615prac)) return false;   // B13: practice = the same buttons as games (kill __rl_no615prac)
  if (online(G)) return !!(N && N.inGame && N.auth && V9.C && V9.C.peer);
  return true;
 }
 function car() { const G = G0(); return G && G.carrier && G.ball && G.ball.state === 'held' && G.carrier.team === 'O' ? G.carrier : null; }
 function canS() { try { return SCR() === 'live' && canShoot(); } catch (e) { return false; } }
 // which set of buttons: 'O' offence (your ball), 'D' defence / loose ball, null = none (stoppage, banner, clear, tutorial)
 function mode() {
  const G = G0(); if (!G || !G.ball || !allowed(G)) return null;
  const s = SCR(), st = G.ball.state;
  if (s === 'live') {
   if (st === 'held') return G.carrier && G.carrier.team === 'O' ? 'O' : null;
   if (st === 'pass' || st === 'shot') return 'O';
   if (st === 'loose' || st === 'chase') return 'D';
   return null;
  }
  if (s === 'defense') return st === 'clear' ? null : 'D';
  return null;
 }
 // ------------------------------------------------ layout ------------------------------------------------
 let CC = null, CCk = '';
 // B15 (v617hud.js, kill __rl_no617lay): the column's real layout = BTN617.apply(default) (lower default, custom EDIT BUTTON LAYOUT)
 function layout() { const d = layout0(); try { if (W0.BTN617 && !W0.__rl_no617lay) return BTN617.apply(d, mode(), box()) || d; } catch (e) { err(e, 'lay617'); } return d; }
 function layout0() {
  const S4 = W0.RL473 || {}, ru = +S4.ru || 0, env = S4.env || {}, cy = typeof CY === 'number' ? CY : 90;
  const o617 = W0.ORI617 && !W0.__rl_no617ori ? ORI617.side() : '';   // B15: island side from the device orientation
  const key = [W, H, ru, +env.r || 0, +S4.r || 0, +env.l || 0, +S4.l || 0, cy, no('isl') ? 1 : 0, box() ? 1 : 0, o617].join(',');
  if (CC && CCk === key) return CC;
  const isl = ru > 0 && Math.max(+env.r || 0, +S4.r || 0) > Math.max(+env.l || 0, +S4.l || 0) + 4;
  // island / notch on the right: the whole right inset is off limits (B12, Charlie: "my floating island kinda covers the buttons")
  // iOS reports the SAME inset on both sides in landscape, so which side the island is on cannot be read: any right inset
  // (island / notch phones, Android cutouts) is kept clear: the column ends 2 u inside the safe edge (W).
  const symm = Math.abs(Math.max(+env.r || 0, +S4.r || 0) - Math.max(+env.l || 0, +S4.l || 0)) <= 4, islL = o617 === 'L' && ru > 0 && symm && !no('isl');   // B15: island on the LEFT: the right inset is free (corner margin only)
  const cut = ru > 0 && !no('isl') && !islL;
  const xR = islL ? W + Math.round(ru * .5) : cut ? W - 2 : isl ? Math.min(W + ru - 3, W + ru - Math.ceil(50 * H / 393) - 1) : W + ru - 3;
  const w = 30 + (cut || isl || islL ? 0 : Math.min(4, Math.floor(ru / 3))), x = xR - w, gap = 3;
  const top = [21, cy - 23], bot = [cy + 24, H - 25];
  const split = (sg, n) => { const h = Math.floor((sg[1] - sg[0] - (n - 1) * gap) / n), out = []; let y = sg[0] + Math.floor((sg[1] - sg[0] - (n * h + (n - 1) * gap)) / 2); for (let i = 0; i < n; i++) { out.push({ x: x, y: y, w: w, h: h }); y += h + gap; } return out; };
  const a = split(top, 3), b = split(bot, 1); if (b[0].h > 44) { b[0].y += (b[0].h - 44) >> 1; b[0].h = 44; }
  if (!W0.__rl_no615col) {   // B13 (Charlie, iPhone: "shot buttons way too small and too high"): the field now has its own strip (v612fieldcam),
   // so the column uses the whole strip: 4 big buttons (BTB / FAKE / PASS / JUMP), 4 u wider (to the left, island edge unchanged),
   // up to 32 u tall, the block centred vertically between the score bar and the bottom row. Kill: __rl_no615col.
   const w2 = w + 4, x2 = xR - w2, y0 = 21, y1 = H - 24, g2 = 4, h2 = Math.max(14, Math.min(32, Math.floor((y1 - y0 - 3 * g2) / 4))), tot = 4 * h2 + 3 * g2;
   let yy = Math.round((y0 + y1 - tot) / 2); const R = [];
   if (box()) {   // box has no strip (the rink fills the screen): 2 big buttons above the crease rows, 2 below, the cage stays clear
    const sp = (sg, n) => { const hh = Math.max(12, Math.min(32, Math.floor((sg[1] - sg[0] - (n - 1) * g2) / n))); let y = sg[0] + Math.floor((sg[1] - sg[0] - (n * hh + (n - 1) * g2)) / 2); for (let i = 0; i < n; i++) { R.push({ x: x2, y: y, w: w2, h: hh }); y += hh + g2; } };
    sp(top, 2); sp(bot, 2);
   } else for (let i = 0; i < 4; i++) { R.push({ x: x2, y: yy, w: w2, h: h2 }); yy += h2 + g2; }
   CC = { s1: R[0], s2: R[1], s3: R[2], s4: R[3], gap: { x: x2, y: R[3].y + h2 + 2, w: w2, h: 1 }, isl: isl, cut: cut, b615: 1 }; CCk = key; return CC;
  }
  CC = { s1: a[0], s2: a[1], s3: a[2], s4: b[0], gap: { x: x, y: top[1] + gap, w: w, h: bot[0] - top[1] - 2 * gap }, isl: isl, cut: cut };
  CCk = key;
  return CC;
 }
 // ------------------------------------------------ button art (v609's pixel pill) ------------------------------------------------
 const COLS = { btb: ['#5b1f9a', '#9050e0', '#2a0a4a'], fake: ['#d8261c', '#ff4a3a', '#5a0000'], jump: ['#0f6fa8', '#2fa8e8', '#062a40'],
  qm: ['#b07a00', '#f0b020', '#4a3000'], pass: ['#127a3a', '#2ec060', '#063018'], hit: ['#8a1a1a', '#d03a2a', '#3a0000'], check: ['#a86a10', '#e89a28', '#402600'],
  grey: ['#3a3a3a', '#6a6a6a', '#1a1a1a'], bull: ['#6a3a10', '#c8742a', '#2a1400'], sw615: ['#0f6a7a', '#2cc4dc', '#05303a'] };
 function pill(r, col, lab, a, on, ring, lab2) {
  const c = COLS[col]; g.save(); g.globalAlpha = a;
  const x = r.x, y = r.y, w = r.w, h = r.h;
  rect(x + 1, y + 2, w, h, 'rgba(0,0,0,.5)');
  rect(x + 1, y, w - 2, h, ring); rect(x, y + 1, w, h - 2, ring);
  rect(x + 1, y + 1, w - 2, h - 2, on ? '#ffffff' : c[0]);
  rect(x + 2, y + 2, w - 4, h - 4, c[1]);
  rect(x + 2, y + 2, w - 4, 1, 'rgba(255,255,255,.35)');
  rect(x + 2, y + h - 4, w - 4, 2, 'rgba(0,0,0,.22)');
  const fs = !W0.__rl_no634pinch && w >= 48 && h >= (lab2 ? 34 : 30) ? 2 : 1;   // 1.6 B30 v634: a button made bigger in EDIT BUTTON LAYOUT gets the bigger label
  if (lab2 && h >= 15) { text(lab, x + w / 2 + .5, y + Math.round(h / 2) - 6 * fs, fs, '#ffffff', 'center', c[2]); text(lab2, x + w / 2 + .5, y + Math.round(h / 2) + fs, fs, '#ffe14d', 'center', '#000'); }
  else text(lab2 || lab, x + w / 2 + .5, y + Math.round(h / 2) - 3 * fs + (fs === 2 ? 1 : 0), fs, lab2 ? '#ffe14d' : '#ffffff', 'center', c[2]);
  g.restore();
 }
 // ------------------------------------------------ state ------------------------------------------------
 const ARM = { k: null, c: null, t: 0 };
 function disarm() { ARM.k = null; ARM.c = null; }
 const PF = { on: null };          // pending fake-then-shoot
 const BP = { on: null };          // pending BTB pass
 const QS = { on: null };          // "?" shot in progress
 const DH = { on: null };          // HIT hold
 const BITE = [];                  // defenders biting on a fake pass
 const PRO = { g: null, t: -9 };   // PASSER PRO ONLY message (once per game)
 let inner = 0;
 const passer = () => { try { return !!(W0.V472PASS && V472PASS.mode() === 'passer'); } catch (e) { return false; } };
 const nowT = () => { try { return now(); } catch (e) { return rt(); } };
 // ------------------------------------------------ taps ------------------------------------------------
 function tap(k) {
  ST.taps[k] = (ST.taps[k] || 0) + 1;
  const m = mode(), G = G0();
  if (!m || !G) return false;
  if (m === 'D') { if (k === 'check') return doCheck(); if (k === 'switch') { try { return !!(W0.B615 && B615.doSwitch()); } catch (e) { err(e, 'sw615'); return false; } } return false; }
  const c = car();
  if (k === 'fake' || k === 'btb') {
   if (!c || PF.on || BP.on || QS.on || V9.BT.fire) return false;
   let up629 = false;   // 1.6 B29 (Charlie: FAKE up close did nothing): READY from out of range (v628 pass-only) + tap again in range = re-arm up close, not cancel
   try { const f = W0.FAKE628 && FAKE628.far; up629 = !W0.__rl_no629rearm && ARM.k === k && !!f && f.k === k && SH.circlesOn() && SH.inTap(); } catch (e) {}
   if (ARM.k === k && !up629) { disarm(); try { if (k === 'fake' && W0.V507FAKE) V507FAKE.disarm(); if (k === 'btb' && W0.HUD609) HUD609.disarmBtb(); } catch (e) {} return true; }
   ARM.k = k; ARM.c = c; ARM.t = rt();
   try { if (k === 'fake' && W0.HUD609) HUD609.disarmBtb(); if (k === 'btb' && W0.V507FAKE) V507FAKE.disarm(); } catch (e) {}
   circArm();
   try { SFX.tap && SFX.tap(); } catch (e) {}
   return true;
  }
  if (k === 'jump') { try { return V9.startJump(false, 'b614'); } catch (e) { err(e, 'jump'); return false; } }
  if (k === 'pass') return doPass(c);
  return false;
 }
 // armed + the crease circles are up: the old circle versions (v507 red / v609 purple circles) run too
 function circArm() {
  try {
   if (!ARM.k || !canS() || !SH.circlesOn() || !SH.inTap()) return;
   if (ARM.k === 'fake' && W0.V507FAKE && V507FAKE.F && !V507FAKE.F.armed && !V507FAKE.F.used && V507FAKE.arm) V507FAKE.arm('b614');
   if (ARM.k === 'btb' && !V9.BT.armed && !V9.BT.fire) V9.armBtb('b614');
  } catch (e) { err(e, 'circ'); }
 }
 function doPass(c) {
  if (!c) return false;
  if (!passer()) { const G = G0(); if (PRO.g !== G) { PRO.g = G; PRO.t = rt(); ST.proMsg++; } return false; }
  let to = null;
  try { to = V472PASS.target && V472PASS.target(); } catch (e) {}
  if (!to) { try { const L = liveMates(); let bd = 1e9; for (const q of L) { const d = Math.hypot(q.x - c.x, q.y - c.y); if (d < bd) { bd = d; to = q; } } } catch (e) {} }
  if (!to) return false;
  try { lastTap = { kind: 'pass', to: to.idx, via: 'b614' }; } catch (e) {}
  W0.throwPass(to); ST.pass++;
  return true;
 }
 function doCheck() {
  const G = G0(); if (!G) return false;
  if (SCR() !== 'defense' || typeof dCheck !== 'function') return false;
  const r = dCheck(); ST.check++;
  try { lastTap = { kind: 'check', r: r, b614: true }; } catch (e) {}
  return true;
 }
 const chk617 = () => !W0.__rl_no617chk;   // B15 (#9, Charlie): no separate HIT button: CHECK tap = stick check, HOLD = body hit
 function hitDown(id) {
  const G = G0(); if (mode() !== 'D' || !G || SCR() !== 'defense') return;
  DH.on = { t0: nowT(), id: id, rt: rt() };
  if (G.ball.state === 'held' && G.dcar) G.dHold = { id: 'b614', t0: nowT() };
 }
 function hitUp(cancel) {
  const H0 = DH.on; DH.on = null; const G = G0();
  if (G && G.dHold && G.dHold.id === 'b614') G.dHold = null;
  if (!H0 || cancel || SCR() !== 'defense' || typeof dHit !== 'function') return;
  const dur = nowT() - H0.t0, need = typeof DZ === 'object' && DZ.hitHold || .25;
  if (dur < need) { if (chk617()) { doCheck(); return; } DH.hint = rt(); return; }   // B15 (#9): CHECK tap = stick check   // too short: HOLD to hit (a tap is CHECK's job)
  const r = dHit(); ST.hit++;
  try { lastTap = { kind: 'hit', r: r, b614: true }; } catch (e) {}
 }
 // ------------------------------------------------ "?" shot ------------------------------------------------
 const QDUR = .62, QREL = .6;
 // B12b (Charlie): "?" is NOT a button. It fires on EVERY pull-back shot released while the carrier runs AWAY from the cage
 // (move stick / run direction more than ~120 deg off the cage direction). Why v609's auto "?" was rare: it read a smoothed
 // speed (>= 16 px/s) during the aim, when the carrier has already slowed for the pull-back. Here the move stick decides
 // (else the run order, else the last 0.3 s of movement), so it triggers every time.
 const VT = { c: null, h: [] };
 function vtTick() { const c = car(); if (c !== VT.c) { VT.c = c; VT.h = []; } if (!c) return; VT.h.push([CLK, c.x, c.y]); while (VT.h.length > 2 && VT.h[0][0] < CLK - .3) VT.h.shift(); }
 function runDir(c) {
  try { if (typeof joy !== 'undefined' && joy && joy.on) return [joy.ux, joy.uy, 'joy']; } catch (e) {}
  const G = G0(), r = G && G.run; if (r && (r.joy || r.kb467) && Math.hypot(r.x, r.y) > .2) { const d = Math.hypot(r.x, r.y); return [r.x / d, r.y / d, 'run']; }
  if (VT.c === c && VT.h.length > 2) { const a = VT.h[0], b = VT.h[VT.h.length - 1], dt = b[0] - a[0], dx = b[1] - a[1], dy = b[2] - a[2], d = Math.hypot(dx, dy); if (dt > .05 && d / dt > 8) return [dx / d, dy / d, 'vel']; }
  return null;
 }
 function awayShot(c) {
  if (!c || W0.__rl_no614qm) return false;
  const v = runDir(c); if (!v) return false;
  const gx = GX - c.x, gy = CY - c.y, L = Math.hypot(gx, gy) || 1;
  ST.qmLast = { dot: +((v[0] * gx + v[1] * gy) / L).toFixed(2), src: v[2] };
  return (v[0] * gx + v[1] * gy) / L < -.5;
 }
 function startQm(c, args) {
  if (!c || !canS() || QS.on || PF.on || BP.on || V9.J.on || V9.BT.fire) return false;
  disarm();
  QS.on = { c: c, t: CLK, args: args, h0: typeof handOf17 === 'function' ? handOf17(c) : 1, flipped: false, done: false };
  try { SH.S.slowUntil = Math.max(SH.S.slowUntil || 0, rt() + 1.2); } catch (e) {}
  try { SFX.tap && SFX.tap(); } catch (e) {}
  ST.qm++;
  return true;
 }
 function qmTick() {
  const Q = QS.on; if (!Q) return;
  const c = Q.c, k = cl((CLK - Q.t) / QDUR, 0, 1), G = G0();
  if (!G || (!Q.done && (G.carrier !== c || !G.ball || G.ball.state !== 'held'))) { end(); return; }
  if (!Q.flipped && k >= .42) { Q.flipped = true; c.hand = -Q.h0; }   // the switch: the stick is in the other hand now
  if (!Q.done && k >= QREL) {
   Q.done = true;
   try {
    if (canS()) {
     const a = Q.args || [.8 * (typeof FULL_POWER_S === 'number' ? FULL_POWER_S : .9), (c.y > CY ? 0 : 2) + (Math.random() < .5 ? 0 : 1)];
     V9.QM.c = c; V9.QM.stage = 'A'; V9.QM.k = 1;                    // v609 rolls its "?" odds for this release
     inner++; try { RS0.apply(null, a); } finally { inner--; }      // the user's own pull-back (power + corner), now from the new hand
     if (V9.QM.stage === 'A') V9.QM.stage = '';
     try { const b = G.ball; if (b && b.state === 'shot') cutSlow(); } catch (e) {}
    }
   } catch (e) { err(e, 'qmrel'); }
   end(); return;
  }
  if (!Q.done) c.saveFr = 'x614|qm|' + k.toFixed(2) + '|' + (Q.h0 > 0 ? 1 : -1);
  function end() { if (c && /^x614\|qm/.test(c.saveFr || '')) c.saveFr = null; QS.on = null; }
 }
 // ------------------------------------------------ shot release (outermost) ------------------------------------------------
 const RS0 = W0.releaseShot;
 W0.releaseShot = function (held, corner) {
  if (OFF() || inner) return RS0.apply(this, arguments);
  const G = G0(), c = G && G.carrier;
  try {
   if (ARM.k && c && c === car() && c === ARM.c && SCR() === 'live' && !V9.BT.firing && !PF.on && !BP.on) {
    const cn = typeof corner === 'number' ? corner : 1, T = typeof cornerTarget === 'function' ? cornerTarget(cn) : { y: CY, top: false, high: false };
    // B13 (Charlie): FAR OUT (no crease circles) a quick TAP on a cage corner is not a shot: FAKE armed = a fake that way only
    // (goalie bites, you keep the ball, then pull back to shoot); BTB armed = nothing (BTB from far = pull back + aim). Kill: __rl_no615far
    let tap615 = false; try { tap615 = !W0.__rl_no615far && !SH.circlesOn() && (+held || 0) <= .16; } catch (e) {}
    if (tap615 && ARM.k === 'btb') { ST.btbFarTap = (ST.btbFarTap || 0) + 1; return; }
    if (ARM.k === 'fake') {
     disarm(); try { W0.V507FAKE && V507FAKE.disarm(); } catch (e) {}
     PF.on = { c: c, t: CLK, args: Array.prototype.slice.call(arguments), only: tap615 };
     const top = !T.top;   // fake to the other side of the shot
     try { c.shot20 = { type: T.high ? 'over' : 'under', t0: menuT, one: false, top: top, x: c.x, y: c.y, f507: true }; } catch (e) {}
     const gk = G.goalie; if (gk) { try { gk.saveT0 = menuT; gk.saveFr = T.high ? 'save_high' : 'save_side'; } catch (e) {} }
     try { if (W0.V507FAKE && V507FAKE.F && V507FAKE.avail && V507FAKE.avail()) V507FAKE.F.fake = { name: (top ? 'TOP' : 'BOTTOM') + '_B614', top: top, high: !!T.high, t: rt(), y: CY + (top ? -1 : 1) * (MOUTH + 2) }; } catch (e) {}
     try { SFX.shot && SFX.shot(.15); } catch (e) {}
     ST.fakeShot++;
     return;
    }
    if (ARM.k === 'btb' && !V9.BT.fire) {
     disarm(); try { W0.HUD609 && HUD609.disarmBtb(); } catch (e) {}
     let q = null; try { q = SH.circles().find(o => o.corner === cn) || SH.quad(GX, T.y, false); } catch (e) {}
     if (V9.fireBtb(T.y, q)) { V9.BT.fire.pb614 = true; ST.btbShot++; return; }
    }
   }
  } catch (e) { err(e, 'rel'); }
  try {
   if (!ARM.k && c && c === car() && SCR() === 'live' && !V9.BT.firing && !V9.BT.fire && !PF.on && !BP.on && !QS.on && !(V9.J.on && V9.J.c === c) && canS() && c.x <= GX - 5 && awayShot(c)) {
    if (startQm(c, Array.prototype.slice.call(arguments))) return;
   }
  } catch (e) { err(e, 'qmtrig'); }
  const r = RS0.apply(this, arguments);
  try {
   const b = G0() && game.ball;
   if (b && b.state === 'shot' && b.shooter && b.shooter.team === 'O') {
    if (V9.BT.fire && V9.BT.fire.pb614 && b.f609 && b.f609.k === 'btb' && b.f609.sit) b.f609.sit = Object.assign({}, b.f609.sit, { kind: 'pb', p: Math.random() < .15 ? 0 : null });   // the game's own shot, 15 % extra saves
    disarm(); cutSlow();
   }
  } catch (e) { err(e, 'rel2'); }
  return r;
 };
 function pfTick() {
  const P = PF.on; if (!P) return;
  const G = G0(), c = P.c;
  if (!G || G.carrier !== c || !G.ball || G.ball.state !== 'held' || SCR() !== 'live') { PF.on = null; return; }
  if (CLK - P.t < .24) return;
  if (P.only) { PF.on = null; try { if (c.shot20 && c.shot20.f507) c.shot20 = null; } catch (e) {} ST.fakeOnly = (ST.fakeOnly || 0) + 1; return; }   // B13: tap = fake only
  PF.on = null; inner++;
  try { RS0.apply(null, P.args); } catch (e) { err(e, 'pfrel'); } finally { inner--; }
  try { const b = G.ball; if (b && b.state === 'shot') cutSlow(); } catch (e) {}
 }
 function cutSlow() { if (no('slow')) return; try { SH.S.slowUntil = 0; ST.slowCut++; } catch (e) {} }
 // ------------------------------------------------ passes (outermost) ------------------------------------------------
 const TP0 = W0.throwPass;
 W0.throwPass = function (to) {
  if (OFF() || inner) { const r = TP0.apply(this, arguments); return r; }
  const G = G0(), c = G && G.carrier;
  try {
   if (ARM.k && c && c === ARM.c && c.team === 'O' && SCR() === 'live' && to && !PF.on && !BP.on) {
    const k = ARM.k; disarm();
    try { W0.V507FAKE && V507FAKE.disarm(); W0.HUD609 && HUD609.disarmBtb(); } catch (e) {}
    if (k === 'fake') {   // pump fake the pass: he keeps it, the defenders near the lane bite toward the target
     try { c.shootT0 = menuT; } catch (e) {}
     for (const d of G.players || []) {
      if (d.team !== 'D' || d.gk || d.down > 0) continue;
      const vx = to.x - c.x, vy = to.y - c.y, L = Math.hypot(vx, vy) || 1, t = cl(((d.x - c.x) * vx + (d.y - c.y) * vy) / (L * L), 0, 1);
      const qx = c.x + vx * t, qy = c.y + vy * t, dd = Math.hypot(d.x - qx, d.y - qy);
      // B13 (v615play.js, kill __rl_no615fake): the on-ball man bites only on a roll; a human-steered online defender never bites
      let h615 = 0; try { h615 = W0.B615 && B615.fakeD ? B615.fakeD(d, c, to, G) : 0; } catch (e) { err(e, 'fk615'); }
      if (h615) continue;
      if (dd < 34 || Math.hypot(d.x - to.x, d.y - to.y) < 22) { BITE.push({ d: d, ux: (to.x - d.x) / (Math.hypot(to.x - d.x, to.y - d.y) || 1), uy: (to.y - d.y) / (Math.hypot(to.x - d.x, to.y - d.y) || 1), t: CLK }); d.react = Math.max(d.react || 0, .45); }
     }
     try { addFx('txt', c.x, c.y - 26, { s: 'FAKE PASS', col: '#ff9a8a', life: .7 }); } catch (e) {}
     try { SFX.pass && SFX.pass(); } catch (e) {}
     ST.fakePass++;
     return;
    }
    if (k === 'btb') { BP.on = { c: c, to: to, t: CLK }; ST.btbPass++; return; }
   }
  } catch (e) { err(e, 'pass'); }
  const r = TP0.apply(this, arguments);
  try { const b = G && G.ball; if (b && b.state === 'pass' && c && c.team === 'O') { disarm(); cutSlow(); } } catch (e) {}
  return r;
 };
 const BTBP = .34, BTBR = .58;
 function bpTick() {
  const P = BP.on; if (!P) return;
  const G = G0(), c = P.c, k = cl((CLK - P.t) / BTBP, 0, 1);
  if (!G || G.carrier !== c || !G.ball || G.ball.state !== 'held' || SCR() !== 'live') { if (c && /^x609\|btb/.test(c.saveFr || '')) c.saveFr = null; BP.on = null; return; }
  c.saveFr = 'x609|btb|' + k.toFixed(2); c._bp1224 = P.to && P.to.x < c.x ? -1 : 1;   // a pass: which way it goes
  if (k < BTBR) return;
  BP.on = null; if (/^x609\|btb/.test(c.saveFr || '')) c.saveFr = null;
  if (!G.players.includes(P.to)) return;
  inner++;
  try { TP0.call(null, P.to); } catch (e) { err(e, 'bprel'); } finally { inner--; }
  try { if (W0.B615 && B615.btbLag) B615.btbLag(G); } catch (e) { err(e, 'btb615'); }   // B13: CPU D reacts later to a BTB pass
  try {
   const b = G.ball;
   if (b && b.state === 'pass') {
    cutSlow();
    if (!b.intercept) {   // a little less accurate than a normal pass: one more look for a defender near the lane
     const ex = P.to.x + BX, ey = P.to.y + BY, L = Math.hypot(ex - b.x, ey - b.y) || 1;
     for (const d of G.players) {
      if (d.team !== 'D' || d.gk) continue;
      const t = cl(((d.x - b.x) * (ex - b.x) + (d.y - 6 - b.y) * (ey - b.y)) / (L * L), 0, 1); if (t < .15 || t > .9) continue;
      const qx = b.x + (ex - b.x) * t, qy = b.y + (ey - b.y) * t, dist = Math.hypot(d.x - qx, d.y - 6 - qy);
      if (dist < 10 && Math.random() < (1 - dist / 10) * .22) { b.intercept = { d: d, x: qx, y: qy }; break; }
     }
    }
   }
  } catch (e) { err(e, 'bpacc'); }
 }
 function biteTick(dt) {
  for (let i = BITE.length - 1; i >= 0; i--) {
   const B = BITE[i], el = CLK - B.t;
   if (el > .45 || !B.d || B.d.down > 0) { BITE.splice(i, 1); continue; }
   B.d.x += B.ux * 34 * dt; B.d.y += B.uy * 34 * dt;
  }
 }
 // ------------------------------------------------ per frame ------------------------------------------------
 const RS = { last: '', team: '' };
 const ST0 = W0.step;
 W0.step = function (dt) {
  try { const G = G0(), b = G && G.ball; if (!OFF() && b && (b.state === 'shot' || b.state === 'pass') && RS.last === 'held' && RS.team === 'O') { cutSlow(); RS.last = b.state; } } catch (e) {}
  const r = ST0.apply(this, arguments);
  try {
   const d = +dt || 0; CLK += d;
   if (!OFF()) {
    if (ARM.k && (car() !== ARM.c || !mode())) disarm();
    if (ARM.k) circArm();
    try { const F = W0.V507FAKE && V507FAKE.F; if (ARM.k === 'fake' && F && F.fake && rt() - F.fake.t < .1 && !PF.on) disarm(); } catch (e) {}   // a circle fake was made
    if (ARM.k === 'btb' && V9.BT.fire && !V9.BT.fire.pb614) disarm();                                                                       // a circle BTB was fired
    vtTick(); pfTick(); bpTick(); qmTick(); biteTick(d);
    if (DH.on && mode() !== 'D') hitUp(true);
    // slow-mo only BEFORE a release: any shot or pass by your team that left the stick since the last step -> full speed
    // (catches the releases made outside releaseShot / throwPass wrappers, e.g. SHOT26's crease tap slow-mo)
    const G = G0(), b = G && G.ball, s = b ? b.state : '';
    if (b && (s === 'shot' || s === 'pass') && RS.last === 'held' && RS.team === 'O') cutSlow();
    RS.last = s; RS.team = s === 'held' && G.carrier ? G.carrier.team : RS.team;
   }
  } catch (e) { err(e, 'post'); }
  return r;
 };
 // ------------------------------------------------ HUD ------------------------------------------------
 const BTN = {};
 function own() { try { return !OFF() && !!mode() && (SCR() === 'live' || SCR() === 'defense'); } catch (e) { return false; } }
 function drawHud() {
  for (const k in BTN) delete BTN[k];
  const m = mode(); if (!m) return;
  const L = layout(), t = rt(), pul = .5 + .5 * Math.sin(t * 8), wr = a => 'rgba(255,255,255,' + a.toFixed(2) + ')';
  const reg = (k, r, lab) => { hit(k + '614', r.x, r.y, r.w, r.h, () => clickTap(k), lab); BTN[k] = r; };
  if (m === 'O') {
   const c = car(), ready = !!c && canS(), busy = !!(PF.on || BP.on || QS.on || V9.BT.fire);
   const btn = (k, r, lab, col, on, usable, lab2, armed) => { pill(r, usable ? col : 'grey', lab, usable ? (on || armed ? .95 : .85) : .55, on, on || armed ? '#ffe14d' : usable ? wr(.45 + .35 * pul) : '#000', lab2); if (usable || k === 'pass' && ready) reg(k, r, lab); };
   const armedB = ARM.k === 'btb' || V9.BT.armed, armedF = ARM.k === 'fake' || !!(W0.V507FAKE && V507FAKE.F && V507FAKE.F.armed);
   const blink = Math.floor(t * 2.5) % 2 === 0;   // armed: the label alternates BTB / READY (two lines do not fit a 13 u pill)
   btn('btb', L.s1, 'BTB', 'btb', false, ready && !busy || armedB, armedB && blink ? 'READY' : null, armedB);
   btn('fake', L.s2, 'FAKE', 'fake', false, ready && !busy || armedF, armedF && blink ? 'READY' : null, armedF);
   btn('pass', L.s3, 'PASS', 'pass', false, ready && !busy && passer());
   const jOn = V9.J.on || !!V9.J.press;
   btn('jump', L.s4, 'JUMP', 'jump', jOn, ready && !busy && !V9.J.on || jOn);
   try { if (L.s5 && W0.BTN617 && BTN617.bull) { const B7 = BTN617.bull, bOn = B7.on(); btn('bull', L.s5, 'BULL', 'bull', bOn, ready && !busy || bOn, B7.lab()); const k5 = B7.k(); if (k5 > 0 && k5 < 1) rect(L.s5.x + 2, L.s5.y + L.s5.h - 3, Math.round((L.s5.w - 4) * k5), 2, '#ffe14d'); } } catch (e) { err(e, 'bull617'); }   // B15 (#11): BULL DODGE (hold), v617hud
   if (V9.J.press && !V9.J.on) { const k = cl((rt() - V9.J.press.t) / .28, 0, 1); rect(L.s4.x + 2, L.s4.y + L.s4.h - 3, Math.round((L.s4.w - 4) * k), 2, '#ffe14d'); }
   if (rt() - PRO.t < 1.5) {   // PASSER PRO ONLY: in the empty gap of the column (covers no button, no play)
    const a = Math.min(1, (1.5 - (rt() - PRO.t)) * 3), sw = 80, sx = L.s3.x - 4 - sw, sy = H - 10;
    g.save(); g.globalAlpha = .8 * a; rect(sx, sy, sw, 9, 'rgba(0,0,0,.8)'); g.restore();
    g.save(); g.globalAlpha = a; text('PASSER PRO ONLY', sx + sw / 2 + .5, sy + 2, 1, '#ffe14d', 'center', '#000'); g.restore();
   }
  } else {
   const G = G0(), dOK = SCR() === 'defense' && !!G && !!G.dctl;
   const hOn = !!DH.on;
   if (chk617()) {   // B15 (#9): CHECK (tap = check, hold = hit; hold bar) + SWITCH below it
    pill(L.s1, dOK ? 'check' : 'grey', 'CHECK', dOK ? (hOn ? .95 : .85) : .55, hOn, hOn ? '#ffe14d' : dOK ? wr(.45 + .35 * pul) : '#000', hOn ? 'HIT' : null);
    if (hOn) { const k = cl((nowT() - DH.on.t0) / (typeof DZ === 'object' && DZ.hitHold || .25), 0, 1); rect(L.s1.x + 2, L.s1.y + L.s1.h - 3, Math.round((L.s1.w - 4) * k), 2, '#ffe14d'); }
    if (dOK) reg('check', L.s1, 'CHECK');
    try { if (W0.B615 && B615.swShow && B615.swShow()) { const sOK = dOK && B615.swOk(); pill(L.s2, sOK ? 'sw615' : 'grey', 'SWITCH', sOK ? .85 : .55, false, sOK ? wr(.45 + .35 * pul) : '#000'); if (sOK) reg('switch', L.s2, 'SWITCH'); } } catch (e) { err(e, 'swd'); }
    return;
   }
   pill(L.s1, dOK ? 'hit' : 'grey', 'HIT', dOK ? (hOn ? .95 : .85) : .55, hOn, hOn ? '#ffe14d' : dOK ? wr(.45 + .35 * pul) : '#000', DH.hint && rt() - DH.hint < .8 ? 'HOLD' : null);
   if (hOn) { const k = cl((nowT() - DH.on.t0) / (typeof DZ === 'object' && DZ.hitHold || .25), 0, 1); rect(L.s1.x + 2, L.s1.y + L.s1.h - 3, Math.round((L.s1.w - 4) * k), 2, '#ffe14d'); }
   pill(L.s2, dOK ? 'check' : 'grey', 'CHECK', dOK ? .85 : .55, false, dOK ? wr(.45 + .35 * pul) : '#000');
   if (dOK) { reg('hit', L.s1, 'HIT'); reg('check', L.s2, 'CHECK'); }
   // B13 (v615play.js, kill __rl_no615sw): PASS's slot on defence = SWITCH (take the man guarding their ball carrier)
   try { if (W0.B615 && B615.swShow && B615.swShow()) { const sOK = dOK && B615.swOk(); pill(L.s3, sOK ? 'sw615' : 'grey', 'SWITCH', sOK ? .85 : .55, false, sOK ? wr(.45 + .35 * pul) : '#000'); if (sOK) reg('switch', L.s3, 'SWITCH'); } } catch (e) { err(e, 'swd'); }
  }
 }
 // pointer input (a 2nd finger sends no click on phones): answer on pointerdown, before the game's own handlers
 let lastPd = 0;
 function keyOf(e) { const k = e && e.target && e.target.dataset && e.target.dataset.k; const m = k && /\|(btb|fake|pass|jump|qm|hit|check|switch)614$/.exec(k); return m ? m[1] : null; }
 W0.addEventListener('pointerdown', e => {
  try {
   if (OFF()) return; const k = keyOf(e); if (!k) return;
   lastPd = rt(); e.preventDefault(); e.stopPropagation();
   if (k === 'hit' || k === 'check' && chk617() && mode() === 'D') { hitDown(e.pointerId); return; }
   if (k === 'jump') { if (!V9.J.on) V9.J.press = { t: rt(), id: e.pointerId }; else if (V9.dive629) V9.dive629(); return; }   // v609: release = jump, hold = dive; 1.6 B29: 2nd tap in the air = dive
   tap(k);
  } catch (x) { err(x, 'pd'); }
 }, true);
 const up = e => { try { if (DH.on && (DH.on.id == null || e.pointerId === DH.on.id)) { lastPd = rt(); hitUp(e.type === 'pointercancel'); } } catch (x) { err(x, 'pu'); } };   // (lastPd: the click that follows is not a 2nd hit)
 W0.addEventListener('pointerup', up, true);
 W0.addEventListener('pointercancel', up, true);
 function clickTap(k) { if (rt() - lastPd < .7) return; if (k === 'check' && chk617()) { doCheck(); return; } if (k === 'hit') { hitDown(null); DH.on && (DH.on.t0 -= 1); hitUp(false); return; } if (k === 'jump') { V9.startJump(false, 'click'); return; } tap(k); }
 const RD0 = W0.render;
 W0.render = function () {
  const r = RD0.apply(this, arguments);
  if (!own()) { for (const k in BTN) delete BTN[k]; if (DH.on) hitUp(true); return r; }
  g.save();
  try { g.setTransform(RR, 0, 0, RR, 0, 0); g.globalAlpha = 1; drawHud(); } catch (e) { err(e, 'hud'); } finally { g.restore(); }
  return r;
 };
 // ------------------------------------------------ animations: JUMP look + "?" (drawn from p.saveFr on both phones) ------------------------------------------------
 let shOff = 0, swap = null;
 const RD12 = RL12.draw;
 RL12.draw = function (gg, name, x, y, kit, fr, opts) { if (shOff) { opts = Object.assign({}, opts || {}, { shadow: false }); if (swap) name = swap; return RD12.call(this, gg, name, x, y, kit, fr, opts); } return RD12.apply(this, arguments); };
 const NS0 = W0.draw12ns;
 W0.draw12ns = function (name) { if (swap) { const a = Array.prototype.slice.call(arguments); a[0] = swap; return NS0.apply(this, a); } return NS0.apply(this, arguments); };
 if (W0.V17 && typeof V17.drawP === 'function') { const VP0 = V17.drawP; V17.drawP = function (gg, n) { if (swap) { const a = Array.prototype.slice.call(arguments); a[1] = swap; return VP0.apply(this, a); } return VP0.apply(this, arguments); }; }
 function shadow(p, z) { scaled12(p.x, p.y, () => { const x = Math.round(p.x), y = Math.round(p.y), w = z > 8 ? 5 : z > 4 ? 7 : 9; rect(x - (w >> 1), y, w, 2, 'rgba(0,0,0,' + (z > 8 ? .16 : z > 4 ? .22 : .28) + ')'); }); }
 const crouch = () => box() && RL12.FR.bx_getup0 ? 'bx_getup0' : 'getup0';
 function lifted(p, z, frame, DP, self, args) {
  shadow(p, z);
  const y0 = p.y, s0 = p.saveFr; p.y -= z; p.saveFr = null; shOff++; swap = frame || null;
  try { DP.apply(self, args); } finally { shOff--; swap = null; p.y = y0; p.saveFr = s0; }
  p.__z609 = [z, menuT];
 }
 function drawAnim(p, DP, self, args) {
  const s = p.saveFr; if (typeof s !== 'string' || s.charCodeAt(0) !== 120) return false;
  if (!no('jump') && s.indexOf('x609|jump|') === 0) {
   const k = +s.split('|')[2] || 0, mul = W0.W612 && W0.W612.jumpMul ? W0.W612.jumpMul(p) : 1;
   if (k < .12 || k > .88) { lifted(p, 0, crouch(), DP, self, args); return true; }   // takeoff / landing crouch
   const u = (k - .12) / .76, z = Math.round((box() ? 11 : 13) * mul * Math.sin(Math.PI * u));
   lifted(p, z, null, DP, self, args); return true;
  }
  if (s.indexOf('x614|qm|') === 0) {
   const a = s.split('|'), k = +a[2] || 0, h0 = +a[3] || 1;
   if (k < .12) { lifted(p, 0, crouch(), DP, self, args); return true; }
   const u = cl((k - .12) / .88, 0, 1), z = Math.round((box() ? 9 : 11) * Math.sin(Math.PI * Math.min(1, u * .9)));
   lifted(p, z, null, DP, self, args);
   // the hand switch: the stick head travels over his head from the old hand side to the new one (gold trail)
   const X = Math.round(p.x), Y = Math.round(p.y) - z, fr = p._fright !== false, d = fr ? 1 : -1, sw = cl((k - .22) / .36, 0, 1);
   if (sw > 0) for (let i = 0; i <= Math.round(sw * 8); i++) {
    const v = i / 8, ang = Math.PI * v, side = h0 > 0 ? 1 : -1;
    const hx = X + d * side * Math.cos(ang) * 8 * PSC * 1.4, hy = Y - (24 + Math.sin(ang) * 10) * PSC;
    px(Math.round(hx), Math.round(hy), 'rgba(255,225,77,' + (.35 + .55 * v).toFixed(2) + ')');
   }
   return true;
  }
  return false;
 }
 const DP12 = W0.drawPlayer12, DD12 = W0.drawDodger12;
 W0.drawPlayer12 = function (p) {
  try { if (p && !OFF() && typeof p.saveFr === 'string' && !(typeof isKeeper === 'function' && isKeeper(p)) && drawAnim(p, DP12, this, arguments)) return; } catch (e) { err(e, 'dp'); }
  return DP12.apply(this, arguments);
 };
 W0.drawDodger12 = function (p) {
  try { if (p && !OFF() && typeof p.saveFr === 'string' && !(typeof isKeeper === 'function' && isKeeper(p)) && drawAnim(p, DD12, this, arguments)) return; } catch (e) { err(e, 'dd'); }
  return DD12.apply(this, arguments);
 };
 // the ball rides up with a "?" jump too (v609 lifts it for its own jump)
 const DB0 = W0.drawBallNow;
 W0.drawBallNow = function () {
  try { const G = G0(), b = G && G.ball, c = b && b.state === 'held' ? G.carrier : null; if (c && /^x614\|qm/.test(c.saveFr || '') && c.__z609 && c.__z609[1] === menuT) { const y0 = c.y; c.y -= c.__z609[0]; try { return DB0.apply(this, arguments); } finally { c.y = y0; } } } catch (e) { err(e, 'ball'); }
  return DB0.apply(this, arguments);
 };
 W0.HUD614 = { own: own, mode: mode, layout: layout, layoutDef: layout0, tap: tap, ARM: ARM, PF: PF, BP: BP, QS: QS, DH: DH, PRO: PRO, ST: ST, clk: () => CLK, btns: BTN };
})();
