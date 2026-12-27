/* v615play.js - BAGGA LAX 1.6 B13 (Friday): DEFENCE SWITCH BUTTON, PASSER PRO TAPS, FAKE PASS BITES, BTB PASS LAG, NUTCRACKER AUTO BEST.
 * Charlie (B13 list):
 *  2) SWITCH: on defence the right column's PASS slot (empty since B12) is a SWITCH button: tap = your control goes to the man
 *     guarding their ball carrier (the defender marking him, else your closest one). Tapping a player to switch still works.
 *     Offline: the game's own dSwitchTo (same as a tap on him). Online (the defending phone watches the play = 'netview'):
 *     the button sends the game's existing 'sw' message, exactly what tapping that defender sends (no protocol change).
 *  3) PASSER PRO on: a tap ON a teammate no longer throws to him. Cause: game.js inUp passes to the mate under the finger
 *     (left half: always; right half: v472/v474 re-aim it). Fix: while inUp handles a quick tap that started on a teammate
 *     (pt.mate, the game's own "on him" test) in PASSER PRO, throwPass is held; passes come from the PASSER PRO right-side
 *     tap away from the players and the PASS button. SHOOTER PRO, controllers and tutorials: unchanged.
 *  5) FAKE PASS bite: v614 made every defender near the lane bite, so the man ON the ball always bit (and online the other
 *     player's own defender was moved by the fake). Now the on-ball defender bites only on a roll (stumble + lean toward the
 *     fake target for ~0.4 s, ~0.6 s slow to react, the carrier is free: no check for 0.6 s), odds 12-60 %:
 *     30 % + carrier stick / strength - defender DEF, +12 % when he is crowding the carrier (< 9 px), halved for a man who
 *     already bit in the last 4 s. A defender steered by a real person online (p.netCtl) NEVER bites; the other lane
 *     defenders keep v614's lean (CPU only too).
 *  6) BTB PASS: after the behind-the-back pass is released every CPU defender's react timer gets +0.22 s (normal pass:
 *     .15-.40 s), so the slide / rotation to the receiver starts later. Online human defender: untouched.
 *  4) AUTO BEST: after the normal AUTO BEST, field D / LSM get the NUTCRACKER STICK while a free copy is owned (best OVR first).
 * Hooks: v614btns.js (SWITCH pill in the defence column, tap 'switch', fake-pass per defender, BTB release) call B615.*.
 * No item ids, storage keys or net messages changed. Kill switches: __rl_no615 (all), __rl_no615sw, __rl_no615pp,
 * *  __rl_no615fake, __rl_no615btb, __rl_no615nut, __rl_no615car (career lobby items + AUTO BEST), __rl_no615boxchk (box checks / tight shots).
 *  Related B13 hunks (own kill switches): v614btns (__rl_no615col big column, __rl_no615far far FAKE/BTB taps, __rl_no615prac),
 *  v612fieldcam (__rl_no615cam), v609box (__rl_no615fo restarts), v609slots (__rl_no615pg), v612kit (__rl_no615swon), v590ll
 *  (__rl_no615llcrew), v39b (__rl_no615fish), v604lobby (__rl_no615bang), v614itemfix (ultimate page store). Read-back: window.B615.ST.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.B615) return;
 const no = k => !!(W0.__rl_no615 || W0.__rl_v124gb || (k && W0['__rl_no615' + k]));
 const ST = { errs: [], sw: 0, swNet: 0, ppBlocked: 0, fk: { n: 0, bit: 0, human: 0 }, btb: 0, nut: 0 };
 const err = (w, e) => { if (ST.errs.length < 12) ST.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const PR = (p, k) => { try { return pr(p, k) || 0; } catch (e) { return 0; } };
 const N = () => W0.RLNET || null;

 /* ---------------- 2) SWITCH ---------------- */
 function onBall() {
  const G = G0(); if (!G || !G.dcar || !G.ball || G.ball.state !== 'held') return null;
  let D = []; try { D = dDef().filter(d => d && !d.gk && !(d.down > 0)); } catch (e) { return null; }
  if (!D.length) return null;
  const m = D.find(d => d.mark === G.dcar); if (m) return m;
  try { const c = dClosest(G.dcar, D); if (c) return c; } catch (e) {}
  return D.slice().sort((a, b) => Math.hypot(a.x - G.dcar.x, a.y - G.dcar.y) - Math.hypot(b.x - G.dcar.x, b.y - G.dcar.y))[0];
 }
 function swOk() { return SCR() === 'defense' && !!onBall(); }
 function doSwitch() {
  if (no('sw')) return false;
  const d = onBall(); if (!d) return false;
  try { dSwitchTo(d); } catch (e) { err('sw', e); return false; }
  try { lastTap = { kind: 'switch', b615: true }; } catch (e) {}
  ST.sw++;
  return true;
 }
 // online: the defending phone (netview). Your guys are team 'O' there, their carrier is team 'D'.
 function netMine() {
  const n = N(), G = G0();
  if (no('sw') || !n || !n.inGame || n.auth || SCR() !== 'netview' || !G || !G.ball || G.ball.state !== 'held' || !G.carrier || G.carrier.team !== 'D' || !n.link) return null;
  const c = G.carrier, D = (G.players || []).filter(p => p.team === 'O' && !p.gk && !p.far);
  if (!D.length) return null;
  return D.find(d => d.mark === c) || D.slice().sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
 }
 function netSwitch() {
  const n = N(), d = netMine(); if (!d) return false;
  if (d.idx === n.ctlIdx) return true;
  n.ctlIdx = d.idx; n.swn = (n.swn || 0) + 1; n.swLocal = { i: d.idx, n: n.swn, at: performance.now() };
  n.pred = null; n.inT = 0;
  n.link.send({ t: 'sw', i: d.idx, swn: n.swn });   // the same message a tap on that defender sends
  n.lastIn = 'sw'; ST.swNet++;
  try { SFX.tap && SFX.tap(); } catch (e) {}
  return true;
 }
 const COL0 = ['#0f6a7a', '#2cc4dc', '#05303a'];
 const CK = ['#a86a10', '#e89a28', '#402600'], HT = ['#8a1a1a', '#d03a2a', '#3a0000'];   // v614's CHECK / HIT colours
 const VH = { on: null }, hitHold = () => typeof DZ === 'object' && DZ.hitHold || .25;
 function pill(r, lab, a, ring, C) {   // v614's pixel pill (same art)
  const COL = C || COL0; g.save(); g.globalAlpha = a;
  const x = r.x, y = r.y, w = r.w, h = r.h;
  rect(x + 1, y + 2, w, h, 'rgba(0,0,0,.5)'); rect(x + 1, y, w - 2, h, ring); rect(x, y + 1, w, h - 2, ring);
  rect(x + 1, y + 1, w - 2, h - 2, COL[0]); rect(x + 2, y + 2, w - 4, h - 4, COL[1]);
  rect(x + 2, y + 2, w - 4, 1, 'rgba(255,255,255,.35)'); rect(x + 2, y + h - 4, w - 4, 2, 'rgba(0,0,0,.22)');
  text(lab, x + w / 2 + .5, y + Math.round(h / 2) - 3, 1, '#ffffff', 'center', COL[2]);
  g.restore();
 }
 const RD0 = W0.render;
 if (typeof RD0 === 'function') W0.render = function () {
  const r = RD0.apply(this, arguments);
  try {
   if (netMine() && W0.HUD614 && HUD614.layout) {
    const L = HUD614.layout(), s = L.s3, pul = .5 + .5 * Math.sin(performance.now() / 125);
    g.save(); g.setTransform(RR, 0, 0, RR, 0, 0); g.globalAlpha = 1;
    try {
     const ring = 'rgba(255,255,255,' + (.45 + .35 * pul).toFixed(2) + ')';
     if (W0.__rl_no1226vd) { pill(s, 'SWITCH', .85, ring); hit('sw615', s.x, s.y, s.w, s.h, () => { if (performance.now() - lastPd > 700) netSwitch(); }, 'SWITCH'); }
     else {   // Dec 26 (Charlie: no CHECK button online): the defending phone gets the same column as a game against the CPU
      const one = !W0.__rl_no617chk, sC = one ? L.s1 : L.s2, sS = one ? L.s2 : L.s3, hOn = !!VH.on;
      pill(sC, hOn ? 'HIT' : 'CHECK', hOn ? .95 : .85, hOn ? '#ffe14d' : ring, CK); hit('vchk615', sC.x, sC.y, sC.w, sC.h, () => { if (performance.now() - lastPd > 700) { const n = N(); n && n.vDef && n.vDef(false); } }, 'CHECK');
      if (hOn) { const k = Math.min(1, (performance.now() - VH.on.t0) / 1e3 / hitHold()); rect(sC.x + 2, sC.y + sC.h - 3, Math.round((sC.w - 4) * k), 2, '#ffe14d'); }
      if (!one) { pill(L.s1, 'HIT', .85, ring, HT); hit('vhit615', L.s1.x, L.s1.y, L.s1.w, L.s1.h, () => { if (performance.now() - lastPd > 700) { const n = N(); n && n.vDef && n.vDef(true); } }, 'HIT'); }
      pill(sS, 'SWITCH', .85, ring); hit('sw615', sS.x, sS.y, sS.w, sS.h, () => { if (performance.now() - lastPd > 700) netSwitch(); }, 'SWITCH');
     }
    } finally { g.restore(); }
   }
  } catch (e) { err('netdraw', e); }
  return r;
 };
 const vUp = e => { try { const h = VH.on; if (!h || h.id != null && e.pointerId !== h.id) return; VH.on = null; lastPd = performance.now(); if (e.type === 'pointercancel') return; const n = N(); n && n.vDef && n.vDef((performance.now() - h.t0) / 1e3 >= hitHold()); } catch (x) { err('vup', x); } };
 W0.addEventListener('pointerup', vUp, true); W0.addEventListener('pointercancel', vUp, true);
 let lastPd = 0;
 W0.addEventListener('pointerdown', e => {
  try {
   const k = e && e.target && e.target.dataset && e.target.dataset.k;
   if (k && /\|(vchk|vhit)615$/.test(k)) { lastPd = performance.now(); e.preventDefault(); e.stopPropagation(); const n = N(); if (/vhit/.test(k)) { n && n.vDef && n.vDef(true); return; } VH.on = { id: e.pointerId, t0: performance.now() }; return; }   // CHECK: tap = check, hold = hit (as offline)
   if (!k || !/\|sw615$/.test(k) || no('sw')) return;
   lastPd = performance.now(); e.preventDefault(); e.stopPropagation(); netSwitch();
  } catch (x) { err('pd', x); }
 }, true);

 /* ---------------- 3) PASSER PRO: a tap on a teammate does not pass ---------------- */
 let BLK = 0;
 const passer = () => { try { return !!(W0.V472PASS && V472PASS.mode() === 'passer'); } catch (e) { return false; } };
 const padIn = () => { try { const s = W0.V468CTL && V468CTL.st; return !!(s && s.padOn && s.inputMode && s.inputMode() === 'pad'); } catch (e) { return false; } };
 function blockTap(pt) {
  if (no('pp') || !pt || !pt.mate || (pt.role !== 'field' && pt.role !== 'xnone231')) return false;
  const G = G0(); if (!G || G.tutorial || SCR() !== 'live' || !G.carrier || G.carrier.team !== 'O') return false;
  return passer() && !padIn();
 }
 const IU0 = W0.inUp;
 if (typeof IU0 === 'function') W0.inUp = function (id) {
  let b = false; try { b = blockTap(pointers.get(id)); } catch (e) { b = false; }
  if (!b) return IU0.apply(this, arguments);
  BLK++;
  try { return IU0.apply(this, arguments); } finally { BLK--; }
 };
 const TP0 = W0.throwPass;
 if (typeof TP0 === 'function') W0.throwPass = function () {
  if (BLK > 0 && !no('pp')) { ST.ppBlocked++; try { lastTap = { kind: 'none', why: 'passer pro: tap on a teammate' }; } catch (e) {} return; }
  return TP0.apply(this, arguments);
 };

 /* ---------------- 5) FAKE PASS: who bites ---------------- */
 const BITE = [];
 let CLK = 0;
 function fakeD(d, c, to, G) {
  if (no('fake') || !d || !c) return 0;
  if (d.netCtl) { ST.fk.human++; return 1; }            // a real person steers him: it's on them
  const dist = Math.hypot(d.x - c.x, d.y - c.y);
  const near = (G.players || []).filter(q => q.team === 'D' && !q.gk && !(q.down > 0));
  const closest = near.slice().sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
  const humanOn = near.some(q => q.netCtl && (q.mark === c || q === closest));   // a person is on the ball: nobody else is "the man on the ball"
  const isOn = !humanOn && (d.mark === c || (d === closest && dist < 18));
  if (!isOn) return 0;                                      // lane defenders: v614's lean, as before
  ST.fk.n++;
  let p = .30 + .05 * PR(c, 'stk') + .03 * PR(c, 'str') - .08 * PR(d, 'def') + (dist < 9 ? .12 : 0);
  if (d.__fk615 != null && CLK - d.__fk615 < 4) p *= .5;
  p = cl(p, .12, .6);
  if (Math.random() >= p) return 1;                         // he holds his ground
  d.__fk615 = CLK; ST.fk.bit++;
  const vx = to.x - d.x, vy = to.y - d.y, L = Math.hypot(vx, vy) || 1;
  BITE.push({ d: d, ux: vx / L, uy: vy / L, t: CLK });
  d.react = Math.max(d.react || 0, .5 + Math.random() * .2);
  try { G.beatT = Math.max(G.beatT || 0, .6); G.checkT = Math.min(G.checkT || 0, -.6); } catch (e) {}
  try { addFx('txt', d.x, d.y - 24, { s: 'BIT ON IT!', col: '#7dff7a', life: .7 }); } catch (e) {}
  return 1;
 }
 /* ---------------- 6) BTB pass: CPU defence reacts later ---------------- */
 const BTB_LAG = .22;
 function btbLag(G) {
  if (no('btb') || !G || !G.ball || G.ball.state !== 'pass') return;
  for (const d of G.players || []) if (d.team === 'D' && !d.gk && !d.netCtl) d.react = (d.react || 0) + BTB_LAG;
  ST.btb++;
 }
 const S0 = W0.step;
 if (typeof S0 === 'function') W0.step = function (dt) {
  const r = S0.apply(this, arguments);
  try {
   const d = +dt || 0; CLK += d;
   for (let i = BITE.length - 1; i >= 0; i--) {
    const B = BITE[i], el = CLK - B.t;
    if (el > .4 || !B.d || B.d.down > 0 || B.d.netCtl) { BITE.splice(i, 1); continue; }
    const k = el < .15 ? 46 : 22;                            // stumble: a quick lunge, then the lean
    B.d.x += B.ux * k * d; B.d.y += B.uy * k * d; B.d.tx = B.d.x; B.d.ty = B.d.y;
   }
  } catch (e) { err('step', e); }
  // B13 QA (Jonny: box goalies snap 9-21 u in ONE frame ~5x a game, live pass / shot + banner clear): a box goalie never moves
  // more than 6 u in one step on the live / defense / banner / cpu screens: a bigger jump is eased (40 % of the gap a step,
  // at least 3 u) so he slides there over a few frames. Box only. Kill: __rl_no615gkmv.
  try {
   const G = G0(), sc = SCR();
   if (G && G.box601 && !W0.__rl_no615gkmv && !no() && (sc === 'live' || sc === 'defense' || sc === 'banner' || sc === 'cpu')) {
    for (const p of G.players || []) {
     let gk = false; try { gk = isKeeper(p); } catch (e) {}
     if (!gk) continue;
     const L = p.__gk615;
     if (L && L.G === G) {
      const dx = p.x - L.x, dy = p.y - L.y, dd = Math.hypot(dx, dy);
      if (dd > 6 && dd < 400) { const m = Math.max(3, dd * .4) / dd; p.x = L.x + dx * m; p.y = L.y + dy * m; ST.gkEase = (ST.gkEase || 0) + 1;
       try { if (G.carrier === p && G.ball && G.ball.state === 'held') { G.ball.x = p.x + BX; G.ball.y = p.y + BY; } } catch (e) {} }
     }
     p.__gk615 = { G: G, x: p.x, y: p.y };
    }
   } else if (G) for (const p of G.players || []) if (p.__gk615) p.__gk615 = null;
  } catch (e) { err('gkmv', e); }
  // B13 QA (Jonny: box teammates stacked on one spot ~3.5% of live frames = "two sticks"): off-ball teammates closer than 5 u
  // are eased apart (0.6 u a step each, along the line between them), never the carrier / goalies / a man on the ground.
  // Box live + defense only. Kill: __rl_no615sep.
  try {
   const G = G0(), sc = SCR();
   if (G && G.box601 && !W0.__rl_no615sep && !no() && (sc === 'live' || sc === 'defense')) {
    const P = (G.players || []).filter(p => { let k = false; try { k = isKeeper(p); } catch (e) {} return !k; });
    const fixed = p => p === G.carrier || (p.down > 0) || p === G.dctl || p === G.ctrl;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
     const a = P[i], b = P[j]; if (a.team !== b.team) continue;
     const fa = fixed(a), fb = fixed(b); if (fa && fb) continue;
     let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
     if (d >= 5) continue;
     if (d < .01) { dx = 0; dy = (a.idx | 0) <= (b.idx | 0) ? 1 : -1; d = 1; }
     const ux = dx / d, uy = dy / d, m = fa || fb ? 1.2 : .6;
     if (!fa) { a.x -= ux * m; a.y -= uy * m; } if (!fb) { b.x += ux * m; b.y += uy * m; } ST.sep = (ST.sep || 0) + 1;
    }
   }
  } catch (e) { err('sep', e); }
  return r;
 };

 /* ---------------- 4) AUTO BEST: NUTCRACKER to the D poles ---------------- */
 const NUT = 'stick_w610nut';
 const P = pid => (typeof PLAYERS !== 'undefined' && PLAYERS[pid]) || null;
 const isBoxP = pid => /^BX/.test(String(pid)) || !!(P(pid) && P(pid).box601);
 function nutPoles(L) {
  if (no('nut') || !L || !L.ids || !W0.V17 || !V17.BY[NUT]) return 0;
  let n = 0;
  const ids = L.ids.filter(pid => P(pid) && (P(pid).pos === 'D' || P(pid).pos === 'LSM') && !isBoxP(pid))
   .sort((a, b) => ((P(b).ovr || 0) - (P(a).ovr || 0)));
  for (const pid of ids) {
   let e = {}; try { e = V17.eqOf(pid) || {}; } catch (x) {}
   if (e.stick === NUT) continue;
   try { const SC = W0.V581G && V581G.score; if (!W0.__rl_no707ab && SC && e.stick && SC(e.stick, pid) >= SC(NUT, pid)) continue; } catch (x) {}   // v707: a better-scoring stick (e.g. Excalibur) stays
   let free = 0; try { free = V17.freeCount(NUT); } catch (x) {}
   if (!(free > 0)) break;
   try { if (V17.canEquip(pid, NUT)) continue; if (V17.equip(pid, NUT)) { n++; ST.nut++; } } catch (x) { err('nut', x); }
  }
  if (n) try { V17.save(); } catch (x) {}
  return n;
 }
 // B12 regression (Charlie, iPhone: "items don't show on career players, AUTO BEST doesn't work"): in the career lobby the
 // gear store follows the HERO (v609items: your career player = the career card store 'card28', a teammate = the season
 // store ST.equip, which career games read for teammates). AUTO BEST tapped while YOUR player was the hero wrote every
 // teammate into the career card store: the items vanished when you swiped to him and never reached a career game.
 // Fix: right after such an AUTO BEST the teammates' entries move to ST.equip (your own player stays on the card).
 function carFix(L) {
  if (!L || !L.ids) return;
  const cs = W0.V28 && V28.cardStore ? V28.cardStore() : null, S = V17.ST(); if (!cs || !S || !S.equip) return;
  const ME = (W0.CAR459 && CAR459.ME) || 'CAR459-ME';
  let n = 0;
  for (const pid of L.ids) {
   if (pid === ME || !Object.prototype.hasOwnProperty.call(cs, pid)) continue;
   const e = cs[pid]; delete cs[pid];
   if (e && typeof e === 'object' && Object.keys(e).length) { S.equip[pid] = e; n++; } else delete S.equip[pid];
  }
  ST.carFix = (ST.carFix || 0) + n;
  try { V28.save(); } catch (e) {}
  try { V17.save(); } catch (e) {}
 }
 // ... and the big hero never wore a TEAMMATE's items in the career lobby: items17 heroGear reads the quick / season stores
 // only (career teammates are in neither). Its card-gear merge (V28.cardGear) now answers a career teammate with his
 // ST.equip items while the career lobby is up (menu only; games already get them from v614itemfix).
 try {
  const CG0 = W0.V28 && V28.cardGear;
  if (typeof CG0 === 'function') V28.cardGear = function (pid) {
   try {
    if (!no('car') && SCR() === 'menu' && W0.LOBBY609 && LOBBY609.S.mode === 'car' && !LOBBY609.S.list && pid !== ((W0.CAR459 && CAR459.ME) || 'CAR459-ME') && typeof SZ_REG !== 'undefined' && SZ_REG.C459U && (SZ_REG.C459U.roster || []).indexOf(pid) >= 0) {
     const S = V17.ST(), e = S && S.equip && S.equip[pid], o = {};
     if (e && typeof e === 'object') for (const k in e) if (k !== 'celly' && e[k] && V17.BY[e[k]] && (S.inv[e[k]] | 0) > 0) o[k] = e[k];
     return Object.keys(o).length ? o : null;
    }
   } catch (e) { err('cg', e); }
   return CG0.apply(this, arguments);
  };
 } catch (e) { err('wrapCG', e); }
 let tries = 0;
 (function hook() {
  const AG = W0.V581G;
  if (!AG || typeof AG.autoBest !== 'function' || !AG.autoBest.__ab612) { if (++tries < 40) return setTimeout(hook, 500); if (!AG || typeof AG.autoBest !== 'function') return; }
  if (AG.autoBest.__ab615) return;
  const a0 = AG.autoBest;
  const a1 = function (L) {
   const carL = !no('car') && !!(W0.LOBBY609 && LOBBY609.S.mode === 'car');
   L = L || (AG.lobbyNow && AG.lobbyNow());
   // career: the whole team is equipped from the season store ('main', what career games read for teammates), whoever the
   // hero is (B13 QA: with your player as hero the store was the career card's, so AUTO BEST only got stick + collar). The store
   // is switched the game's own way: a hidden gear pass (drawHome gearOnly 'main', no taps); your own player's items then move
   // onto the career card (v609items rescue, its B9 path). The next frame sets the lobby's store again.
   if (carL && V17.eq() !== 'main') try { const S9 = LOBBY609.S, m0 = S9.mode, k0 = W0.__rl_no609gear; S9.mode = null; W0.__rl_no609gear = true; g.save(); try { V17.drawHome(W, true, { gearOnly: true, kind: 'main' }); } finally { g.restore(); S9.mode = m0; W0.__rl_no609gear = k0; } } catch (e) { err('carEq', e); }
   let card = false; try { card = !no('car') && V17.eq() === 'card28' && carL; } catch (e) {}
   const n = a0.call(this, L);
   if (card) try { carFix(L); } catch (e) { err('car', e); }
   if (n < 0) return n;
   try { nutPoles(L || (AG.lobbyNow && AG.lobbyNow())); } catch (e) { err('ab', e); }
   return n;
  };
  a1.__ab615 = a1.__ab612 = a1.__ab605 = 1;
  AG.autoBest = a1;
 })();

 /* ---------------- j) BOX: checks + shooting with a man on you (same for you and the CPU) ---------------- */
 // Charlie (B13): "a bit harder to get checked / check someone (~1 more check needed); shooting with a defender on you more
 // likely a bad shot or checked on release (still possible)". Box only: every check count to strip (chkNeed2403 / chkNeed181,
 // asked for YOUR checks and the CPU's) +1; a shot (yours: releaseShot, the CPU's: dShoot) with a defender tight on the shooter
 // (game.js tight2002, 0..1) uses 2.5 x the tight spread and 2 x the soft-shot cut, and is checked loose on the release
 // 18 % x tightness (max 18 %). Kill: __rl_no615boxchk.
 const boxOn = () => { const G = G0(); return !no('boxchk') && !!(G && G.box601) && !G.tutorial && !G.practice; };
 for (const nm of ['chkNeed2403', 'chkNeed181']) {
  const f0 = W0[nm]; if (typeof f0 !== 'function') continue;
  W0[nm] = function () { const r = f0.apply(this, arguments); try { if (boxOn() && typeof r === 'number' && isFinite(r)) return r + 1; } catch (e) {} return r; };
 }
 function tightShot(f0, self, args, team, pop) {
  const G = G0(), c = G && G.carrier;
  let tm = 0; try { tm = c ? tight2002(c, team) : 0; } catch (e) {}
  if (tm > 0 && Math.random() < .18 * tm) { try { pop(c); ST.boxPop = (ST.boxPop || 0) + 1; addFx('txt', c.x, c.y - 28, { s: 'CHECKED ON THE SHOT!', col: '#ff9a8a', life: .8 }); return; } catch (e) { err('pop', e); } }
  const s0 = TIGHT22.spr, k0 = TIGHT22.soft;
  TIGHT22.spr = s0 * 2.5; TIGHT22.soft = Math.min(.4, k0 * 2);
  try { return f0.apply(self, args); } finally { TIGHT22.spr = s0; TIGHT22.soft = k0; }
 }
 const RS1 = W0.releaseShot;
 if (typeof RS1 === 'function') W0.releaseShot = function () {
  try { const G = G0(); if (boxOn() && SCR() === 'live' && G.carrier && G.carrier.team === 'O' && G.ball.state === 'held' && canShoot() && !(W0.HUD614 && HUD614.ARM && HUD614.ARM.k)) return tightShot(RS1, this, arguments, 'D', () => checkPop()); } catch (e) { err('rs', e); }
  return RS1.apply(this, arguments);
 };
 const DS0 = W0.dShoot;
 if (typeof DS0 === 'function') W0.dShoot = function (c) {
  try { const G = G0(); if (boxOn() && c && G.ball && G.ball.state === 'held' && G.carrier === c) return tightShot(DS0, this, arguments, 'O', cc => { const a = Math.random() * 6.283, v = 40 + Math.random() * 20; dPopLoose(cc.x - 8, cc.y - 1, Math.cos(a) * v, Math.sin(a) * v, 'check'); cc.stun = .4; }); } catch (e) { err('ds', e); }
  return DS0.apply(this, arguments);
 };

 /* ---------------- B13 QA: single-row item pickers (STICK, CLEATS, TAPE, CELLY) page + wrap through every item ----------------
  * Bug (Jonny): STICK picker '>' stopped on page 5 (27 allowed sticks, 25 reachable, TINSEL STICK unreachable). Cause: the lobby
  * draws the tray twice a frame (its hidden old-menu pass uses another player, with fewer allowed sticks); that pass clamps
  * tray.page to ITS last page, so the real tray never got past page 5 and '>' never reached the wrap. Fix: the page you chose is
  * kept apart (T.__w615) and put back before every tray draw; '<' / '>' count the items of the player you are looking at (the
  * live pass) and wrap both ways. Kill: __rl_no615pg. */
 let TLIVE = null;
 function trayN(T) {
  const L = TLIVE; if (!L || L.T !== T) return 0;
  try { const H = L.H, pid = L.pid, e = H.eqOf(pid) || {}; return V17.I.filter(it => it.slot === T.slot && H.has(it.id) && (!H.canEquip(pid, it.id) || e[it.slot] === it.id)).length; } catch (e) { return 0; }
 }
 (function hookTray(n) {
  if (!W0.SLOTS609 || typeof SLOTS609.tray !== 'function') { if ((n | 0) < 40) setTimeout(() => hookTray((n | 0) + 1), 250); return; }
  if (SLOTS609.tray.__p615) return;
  const T0 = SLOTS609.tray;
  const T1 = function (T, L, pid, live, H) {
   try { if (!no('pg') && T && T.__w615 != null && T.__s615 === T.slot) T.page = T.__w615; if (live && T) TLIVE = { T, L, pid, H }; } catch (e) {}
   return T0.apply(this, arguments);
  };
  for (const k in T0) try { T1[k] = T0[k]; } catch (e) {}
  T1.__p615 = 1; SLOTS609.tray = T1;
 })();
 const DMX = W0.drawMenu;
 if (typeof DMX === 'function') W0.drawMenu = function () {
  const r = DMX.apply(this, arguments);
  try {
   const T = W0.V17 && V17.tray && V17.tray();
   if (!no('pg') && T && TLIVE && TLIVE.T === T && !['helmet', 'collar', 'chest'].includes(T.slot)) {
    for (const u of uiSpecs) {
     const m = /\|([<>])$/.exec(u.key); if (!m || u.y < 100 || u.__p615) continue;
     u.__p615 = 1;
     u.fn = () => { const per = Math.max(1, Math.floor((TLIVE.L - 60) / 26)), n = Math.max(1, Math.ceil(trayN(T) / per)), cur = T.__w615 != null && T.__s615 === T.slot ? T.__w615 : (T.page | 0);
      T.__w615 = ((cur + (m[1] === '>' ? 1 : -1)) % n + n) % n; T.__s615 = T.slot; T.page = T.__w615; };
    }
   }
  } catch (e) { err('pg', e); }
  return r;
 };

 /* ---------------- B13: run-cycle fallback (Charlie's iPhone: "no running animation", not reproducible in Chromium) ----------------
  * The game picks run / cradle frames only when p.anim changed since the last draw (frame12: _la / _mv, 0.12 s window). If on a
  * device anim does not advance between two draws while the player is clearly moving, he slides in the standing pose. Fallback:
  * per player, the distance he moved since his last draw; > 0.15 u while anim did not change = anim is advanced by that
  * distance (x1.2, the game's own stride rate), so the game's own frame12 picks the run cycle (and every add-on decorates it:
  * box frames, gear, hats). Driven by distance only (no dt / fps / speed threshold). Every player, field + box. Jumps > 20 u
  * (resets, faceoff set-ups) are ignored. Kill: __rl_no615run. */
 const F12 = W0.frame12;
 if (typeof F12 === 'function') W0.frame12 = function (p) {
  try {
   if (p && !no('run') && isFinite(p.x) && isFinite(p.y)) {
    const R = p.__r615;
    if (R) {
     const d = Math.hypot(p.x - R.x, p.y - R.y);
     if (d > .15 && d < 20 && p.anim === R.a && !(p.down > 0)) { p.anim = (p.anim || 0) + d * 1.2; ST.runFix = (ST.runFix || 0) + 1; }
    }
    const r = F12.apply(this, arguments);
    p.__r615 = { x: p.x, y: p.y, a: p.anim };
    return r;
   }
  } catch (e) { err('run', e); }
  return F12.apply(this, arguments);
 };

 /* ---------------- B13 QA: box HUD at 667 (TIMEOUT under the clock card) + bottom buttons past the screen edge ----------------
  * Narrow box HUD: the 46 u clock card (v601rink jumbo, centred) covered the right end of TIMEOUT. The card moves right into the
  * free gap before CLIP (max 5 u) and, if that is not enough, TIMEOUT is drawn a little narrower (its tap box too).
  * Any HUD tap box that reached below the screen (SUB, 2 u at 667 / iPads) is cut at the bottom edge. Kill: __rl_no615hud. */
 const TO0 = W0.drawTimeoutBtn;
 if (typeof TO0 === 'function') W0.drawTimeoutBtn = function (bw) {
  W0.__jx615 = 0;
  let G = null; try { G = G0(); } catch (e) {}
  if (!G || !G.box601 || W0.__rl_no615hud || no()) return TO0.apply(this, arguments);
  const bx = (+bw || 0) + 4, jl = Math.round(W / 2 - 23), need = bx + 42 + 2 - jl;
  if (need <= 0) return TO0.apply(this, arguments);
  const shift = Math.min(need, 5), rest = need - shift; W0.__jx615 = shift;
  if (rest <= 0) return TO0.apply(this, arguments);
  const k = Math.max(.7, (42 - rest) / 42), n0 = uiSpecs.length;
  g.save(); g.translate(bx, 0); g.scale(k, 1); g.translate(-bx, 0);
  try { return TO0.apply(this, arguments); } finally { g.restore(); for (let i = n0; i < uiSpecs.length; i++) { const u = uiSpecs[i]; if (/TIMEOUT/.test(u.label || '') || /TIMEOUT/.test(u.key)) { u.x = bx + (u.x - bx) * k; u.w *= k; } } ST.toSqueeze = k; }
 };
 const RDH = W0.render;
 if (typeof RDH === 'function') W0.render = function () {
  const r = RDH.apply(this, arguments);
  try { if (!W0.__rl_no615hud && !no()) { const s = SCR(); if (s === 'live' || s === 'defense' || s === 'faceoff' || s === 'banner' || s === 'cpu') for (const u of uiSpecs) if (u.y + u.h > H && u.y < H) u.h = H - u.y; } } catch (e) {}
  return r;
 };

 W0.B615 = { ST, swShow: () => !no('sw'), swOk, doSwitch, onBall, netSwitch, netMine, fakeD, btbLag, nutPoles, BTB_LAG };
})();
