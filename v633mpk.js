/* v633mpk.js - BAGGA LAX 1.6 B31 (Friday): HOLD = MOVING PICK THAT LEVELS HIM (FIELD + BOX, PLAYS, CPU, ONLINE = OFFLINE).
 * Ask (Charlie): HOLD on a teammate -> he goes and sets a MOVING pick on whoever is guarding your ball carrier and knocks
 *  that defender over most of the time (~70-80 %, existing knockdown / hit animation). Same for picks drawn in a play
 *  (PLAYMAKER old editor 'pick' steps + Play Designer picks) and for the CPU's moving picks. Online must look the same on
 *  both phones. SWIPE on a teammate stays exactly as it is (v602boxatk / v603boxpick untouched).
 * Before: HOLD (game.js holdTick -> callPick) ran to a spot BESIDE the defender and only slowed him (react + 3 px push);
 *  v628hpk made it a moving pick in BOX only, OFFLINE only, with a 20-85 % STR roll. Play picks only slowed the defender.
 *  CPU box moving pick (v621cpu) rolled 20-85 % by STR. Online: nothing (v628 / v621 picks were offline-only).
 * Fix (one rule for everybody): ONE roll per pick per defender the first time the picker makes contact (7 px, the game's
 *  own pick reach): chance = 75 % + (picker STR - defender STR) / 300, kept inside 70-80 %. Hit = game.js knockDown()
 *  (LEVELED!, fall + knock-back animation, hit sound, same as a big hit). Miss = rubbed off (0.6 s stun, PICKED!).
 *  - HOLD pick, field + box: during his run the picker aims AT the defender once he is within 26 px (pickSpot181 wrap), so
 *    the screen is a moving one; after contact he plants beside him like before (game.js set phase, unchanged).
 *  One roll per pick (a play's planted pick right after his moving pick is the same pick).
 *  - PLAY picks: the picker on a 'pick' step runs AT the guard of the teammate the step picks for (carrier's guard when
 *    that is the carrier) once within 30 px (pmClampSpot swap, game step only); a planted play pick (pickSet) or Play Designer pick (v600 pkHit78) that
 *    touches a defender rolls the same way. Drawn routes, timing, PASS / SHOOT prompts unchanged.
 *  - Also found: game.js unstack46 kept a play picker 13 px off every player (picks get 8 px, spread2302), so a drawn pick
 *    never touched anyone. Play-pick runners get the pick spacing (8 px) while on their pick run.
 *  - Also found: v599rules' SHOT BACKUP (carrier within 78 px of the cage) took the mate nearest the end line every frame,
 *    even when he was the one you held to pick (or a play's picker), and dragged him to X behind the cage: near the cage
 *    a called / drawn pick never ran. A picker is never the backup now; the next-nearest mate backs up.
 *  - CPU: v621cpu's box moving pick uses MPK633.chance (in-place one-liner there); v628hpk stands down while this runs.
 * Online: the phone that runs the play (RLNET.auth = the team with the ball, which owns its picks AND moves every defender)
 *  makes the one roll; the knockdown reaches the other phone in the normal snapshot (p.down / downT0 / fallDir + fx text),
 *  so both phones see the same pick and the same fall. Runs online only when both phones have this file: an ADDED 'ver'
 *  field (mpk633) + an ADDED hello message 'mk63h' (same pattern as v556netai). Old peer = today's online game.
 *  No server change (the relay passes messages through), no ids, rl_* keys or saves touched.
 * Kill switch: window.__rl_no633mpk (read live) -> exactly B30 (v628hpk / v621 old rolls come back). Read-back: window.MPK633.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.MPK633) return;
 const off = () => !!(Wn.__rl_no633mpk || Wn.__rl_v124gb);
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const STR = p => { try { const r = (p && p.pl && p.pl.r) || {}; return +(r.str || r.pow || 70) || 70; } catch (e) { return 70; } };
 const L = { hold: 0, play: 0, set: 0, pd: 0, cpu: 0, lev: 0, rub: 0, steer: 0, rolls: [], err: [], peer: false, hellos: 0 };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };

 /* ---------- online: both phones have this file? ---------- */
 const N = Wn.RLNET;
 const C = { peer: false, link: null, helloT: 0, n: 0, acked: false };
 if (N && N.Link && N.Link.prototype) {
  const LP = N.Link.prototype, SEND0 = LP.send, GE0 = LP.gotEvent;
  LP.send = function (e) { try { if (e && e.t === 'ver' && !off()) e.mpk633 = 1; } catch (x) {} return SEND0.apply(this, arguments); };
  if (typeof GE0 === 'function') LP.gotEvent = function (e) {
   try {
    if (e && !off()) {
     if (e.t === 'ver' && e.mpk633) C.peer = true;
     else if (e.t === 'mk63h') { C.peer = true; if (!e.a && !C.acked) { C.acked = true; try { N.link && N.link.send({ t: 'mk63h', a: 1 }); } catch (x) {} } }
    }
   } catch (x) {}
   return GE0.apply(this, arguments);
  };
 }
 function capTick() {
  if (!N || !N.link) { C.peer = false; C.n = 0; C.acked = false; C.link = null; L.peer = false; return; }
  if (C.link !== N.link) { C.link = N.link; C.peer = false; C.n = 0; C.acked = false; }
  const t = performance.now();
  if (!off() && !C.peer && C.n < 12 && t - C.helloT > 3000) { C.helloT = t; C.n++; L.hellos++; try { N.link.send({ t: 'mk63h', a: 0 }); } catch (e) {} }
  L.peer = C.peer;
 }
 const isOnline = G => !!(G && (G.online || (G.meta && G.meta.online) || (N && N.inGame)));
 // true = this phone decides picks in this game
 function on(G) {
  if (off() || !G || G.tutorial || G.over) return false;
  if (!G.box601 && !Wn.__rl_no635fpk) return false;   // B31b (Charlie): moving picks are BOX only - field picks as before B31. Kill: __rl_no635fpk
  if (!isOnline(G)) return true;
  return !!(N && N.inGame && N.auth && C.peer);
 }

 /* ---------- the one rule ---------- */
 const chance = (m, d) => cl(.75 + (STR(m) - STR(d)) / 300, .7, .8);
 const done = new WeakMap();          // pick object -> the defender it was rolled on (ONE roll per pick)
 const lastT = new WeakMap();         // picker -> game time of his last roll (a planted play pick right after his moving pick = same pick)
 const rolled = k => done.has(k);
 function resolve(G, k, m, d, why) {
  if (!d || !m || !G.players.includes(d) || d.down > 0 || rolled(k)) return false;
  if (why === 'set' && lastT.has(m) && G.t - lastT.get(m) < 2.5 && G.t >= lastT.get(m)) { done.set(k, d); return false; }
  done.set(k, d); lastT.set(m, G.t);
  const p = chance(m, d), hit = Math.random() < p;
  L[why] = (L[why] || 0) + 1;
  if (hit) {
   try { knockDown(d, m, 0, cl((STR(m) - 50) / 50, .3, 1)); } catch (e) { d.down = .9; d.stun = .9; d.downT0 = .9; fail('kd', e); }
   d.tx = d.x; d.ty = d.y;
   L.lev++;
  } else {
   d.stun = Math.max(d.stun || 0, .6); d.tx = d.x; d.ty = d.y;
   try { addFx('txt', d.x, d.y - 26, { s: 'PICKED!', col: '#ffe14d', life: .7 }); } catch (e) {}
   L.rub++;
  }
  L.rolls.push({ why: why, p: +p.toFixed(3), hit: hit ? 1 : 0, t: +(G.t || 0).toFixed(2), box: G.box601 ? 1 : 0, on: isOnline(G) ? 1 : 0 });
  if (L.rolls.length > 60) L.rolls.shift();
  return true;
 }

 /* ---------- HOLD pick: aim at the defender while running (game.js pickSpot181) ---------- */
 const PS0 = Wn.pickSpot181;
 if (typeof PS0 === 'function') Wn.pickSpot181 = function (cp, c, m) {
  const r = PS0.apply(this, arguments);
  try {
   const G = G0();
   if (cp && m && cp.d && on(G) && scr() === 'live' && !rolled(cp) && !(cp.d.down > 0) && Math.hypot(m.x - cp.d.x, m.y - cp.d.y) < 26) {
    cp.x = cp.d.x; cp.y = cp.d.y; cp.mp633 = 1; L.steer++;
   }
  } catch (e) { fail('spot', e); }
  return r;
 };

 /* ---------- play picks ---------- */
 function guardOf(G, tm) {
  if (!tm) return null;
  if (tm === G.carrier && typeof pickGuard181 === 'function') { try { return pickGuard181(tm); } catch (e) {} }
  let best = null, bd = 1e9;
  for (const d of G.players) {
   if (d.team === tm.team || d.gk || d.down > 0) continue;
   try { if (typeof isKeeper === 'function' && isKeeper(d)) continue; } catch (e) {}
   if (d.mark === tm) return d;
   const dd = Math.hypot(d.x - tm.x, d.y - tm.y); if (dd < bd) { bd = dd; best = d; }
  }
  return best;
 }
 // while the game step runs, a play picker within 30 px of the guard aims AT him: game.js playTick reads each route spot
 // through pmClampSpot(seg.x, seg.y); the pick step's own spot is swapped for the defender's spot until the roll is made.
 // (Only inside the game step, so the play drawing / editor never see it.) After the roll he goes on to the drawn spot.
 let sub = new Map(), inStep = false;
 const PC0 = Wn.pmClampSpot;
 if (typeof PC0 === 'function') Wn.pmClampSpot = function (x, y) {
  if (inStep && sub.size) try {
   const d = sub.get(x + ',' + y);
   if (d && !(d.down > 0)) { L.steer++; const a = Array.prototype.slice.call(arguments); a[0] = d.x; a[1] = d.y; return PC0.apply(this, a); }
  } catch (e) {}
  return PC0.apply(this, arguments);
 };
 let prevPk = [];
 function playTick(G, dt) {
  sub = new Map();
  // a picker who reached his (swapped) spot this step already moved on to his next step: contact still counts
  for (const q of prevPk) if (q[0].down > 0 ? false : G.players.includes(q[0]) && Math.hypot(q[2].x - q[0].x, q[2].y - q[0].y) < 7) resolve(G, q[1], q[0], q[2], 'play');
  prevPk = [];
  const R = G.playRun; if (!R || !R.map) return;
  const pl = R.pl, P2 = R.plan;
  // old editor 'pick' steps on their run
  if (P2 && P2.routes && R.ri && pl && Array.isArray(pl.steps)) P2.routes.forEach((route, i) => {
   const p = R.map[i]; if (!p || p === G.carrier || !G.players.includes(p) || p.down > 0 || !p.playT) return;
   const seg = route[R.ri[i]]; if (!seg || seg.t !== 'pick') return;
   runners.set(p, G.t);
   const st = pl.steps[seg.j] || {}, tm = st.on != null && R.map[st.on] && G.players.includes(R.map[st.on]) ? R.map[st.on] : G.carrier;
   const d = guardOf(G, tm); if (!d || d.down > 0) return;
   const k = R.k633 || (R.k633 = {}), key = k[seg.j] || (k[seg.j] = {});
   const ds = Math.hypot(d.x - p.x, d.y - p.y);
   if (ds < 7) { resolve(G, key, p, d, 'play'); return; }
   if (ds < 30 && !rolled(key)) { sub.set(seg.x + ',' + seg.y, d); prevPk.push([p, key, d]); }   // next frame: his spot = the defender (pmClampSpot wrap)
  });
  if (Array.isArray(R.pk78on)) for (const pr of R.pk78on) if (pr && pr[0]) runners.set(pr[0], G.t);
  // planted play picks (game.js pickSet contact list)
  for (const p of R.map) if (p && p.pickSet && Array.isArray(p.pickSet.hit)) for (const d of p.pickSet.hit) resolve(G, p.pickSet, p, d, 'set');
  // Play Designer picks (v600play78 hit list)
  if (R.pkHit78) for (const key in R.pkHit78) {
   const arr = R.pkHit78[key]; if (!Array.isArray(arr) || !arr.length) continue;
   const pi = +String(key).split(':')[1], p = R.map[pi];
   if (!p || !G.players.includes(p)) continue;
   const ko = R.k633pd || (R.k633pd = {}), kk = ko[key] || (ko[key] = {});
   for (const d of arr) resolve(G, kk, p, d, 'pd');
  }
 }

 // game.js unstack46 keeps 13 px between players but only 8 px for a called pick / planted pick (spread2302); a play's
 // picker on his run got 13 px, so he could never reach the defender (7 px). Play-pick runners get the pick spacing too.
 const SP0 = Wn.spread2302;
 if (typeof SP0 === 'function') Wn.spread2302 = function (G, a, b) {
  const r = SP0.apply(this, arguments);
  try { if (r > 8 && (isRunner(a) || isRunner(b)) && on(G)) return 8; } catch (e) {}
  return r;
 };

 /* ---------- per frame, after the game step ---------- */
 function tick(dt) {
  const G = G0();
  if (!on(G) || scr() !== 'live' || !G.ball || G.ball.state !== 'held' || !G.carrier) { if (G && !G.box601 && !Wn.__rl_no635fpk) { sub = new Map(); prevPk = []; } return; }
  for (const m of G.players) {
   const cp = m.callPick; if (!cp || m === G.carrier || m.down > 0) continue;
   if (cp.phase === 'run' && cp.d && Math.hypot(cp.d.x - m.x, cp.d.y - m.y) < 7) resolve(G, cp, m, cp.d, 'hold');
   if (Array.isArray(cp.hit)) for (const d of cp.hit) resolve(G, cp, m, d, 'hold');
  }
  playTick(G, dt);
 }
 // v599rules' shot backup (carrier within 78 px of the cage: the mate nearest the end line runs to X) grabbed the picker
 // and dragged him behind the cage every frame, so a called pick near the cage never ran (field). A picker is never the
 // backup: the next-nearest mate (not the carrier, not a picker) backs up instead.
 const runners = new WeakMap();   // play-pick runner -> game time last seen on his pick run (old 'pick' step, Play Designer picker)
 const isRunner = p => { const t = p && runners.get(p), G = G0(); return t != null && !!G && G.t - t < .15 && G.t >= t; };
 const isPicker = p => !!(p && (p.callPick || p.pickSet || isRunner(p)));
 function backupFix(G) {
  const bk = G.bk599;
  if (!bk || !isPicker(bk) || !G.carrier) return;
  const gx = typeof GX !== 'undefined' ? GX : 0;
  const ms = G.players.filter(p => p.team === 'O' && p !== G.carrier && !isPicker(p) && p.pos !== 'G' && !(p.pl && p.pl.pos === 'G'));
  ms.sort((a, q) => Math.abs(gx + 16 - a.x) - Math.abs(gx + 16 - q.x));
  if (ms[0]) { G.bk599 = ms[0]; L.bk = (L.bk || 0) + 1; }
 }
 const S0 = Wn.step;
 if (typeof S0 === 'function') Wn.step = function () {
  try { capTick(); } catch (e) {}
  try { const G = G0(); if (on(G) && scr() === 'live') backupFix(G); } catch (e) { fail('bk', e); }
  let r;
  inStep = true;
  try { r = S0.apply(this, arguments); } finally { inStep = false; }
  try { tick(+arguments[0] || 0); } catch (e) { fail('tick', e); }
  return r;
 };

 Wn.MPK633 = { L: L, on: on, chance: chance, live: () => !off(), peer: () => C.peer };
})();
