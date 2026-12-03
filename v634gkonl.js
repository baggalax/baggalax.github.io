/* v634gkonl.js - BAGGA LAX 1.6 B30 (Friday): YOUR GOALIE TAKES OVER A LOOSE BALL AT HIS CREASE - ONLINE (field).
 * Owner rule: online must play like offline. v634gkuser gives the defending player his goalie when a loose ball sits in
 *  the goalie zone (offline: defense screen). Online the defense screen does not run on the defending phone: the phone
 *  with the ball (RLNET.auth) runs the whole play on its live screen, the defender's goalie is that screen's G.goalie,
 *  the defender's joystick arrives as N.rin.j (net 'i' inputs, already sent today) and his phone only shows snapshots.
 *  Today online that goalie never picks up a loose ball at all (the live-screen ground ball only looks at skaters).
 * Fix (kill window.__rl_no634gkonl, and __rl_no634gk turns both off; read live):
 *  - Runs only when BOTH phones have this file: an ADDED 'ver' field (gku634) + an ADDED hello 'gk63h' (the v633mpk /
 *    v556netai pattern). Old peer = today's online game on both phones. Box has no online mode (field only).
 *  - On the phone that runs the play (auth, live screen): loose ball low and < 40 px from THEIR goal centre (the
 *    defender's crease; leaves > 48 px), their goalie up = their goalie is "theirs to drive" (G.gkNet634):
 *     their joystick (fresh N.rin.j) moves the goalie (his own speed, same as offline) and their controlled skater holds;
 *     no joystick = the same goalie AI walk at the ball as offline (updateDefense: 46 px/s to the ball's side).
 *     He reaches it (the offline scoop reach) = GOALIE SCOOPS IT!: the existing goalie live-clear handoff (lc + gk, the
 *     path used after SAVED!) sends 'poss' to the other phone, which starts the same goalie clear as offline.
 *  - The defending phone: the 'gk63u' on/off tag shows "GOALIE!" + the control ring under its goalie in the snapshot
 *    view; the clear starts with "GOALIE SCOOPS IT!" (offline text) instead of "SAVE! CLEAR IT!".
 *  No new storage, no change to snapshots or any existing message (only added fields / messages old phones ignore).
 * Read-back: window.GKN634 { peer, on, picks, moved, sent, got, err }.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GKN634) return;
 const N = Wn.RLNET;
 const L = Wn.GKN634 = { peer: false, hellos: 0, on: 0, picks: 0, moved: 0, ai: 0, sent: 0, got: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no634gkonl || Wn.__rl_no634gk || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 if (!N || !N.Link || !N.Link.prototype) { L.err.push('no RLNET'); return; }

 /* ---------- both phones have it? ---------- */
 const C = { peer: false, link: null, helloT: 0, n: 0, acked: false };
 let pendScoop = false, viewOn = false;
 const LP = N.Link.prototype, SEND0 = LP.send, GE0 = LP.gotEvent;
 LP.send = function (e) { try { if (e && e.t === 'ver' && !off()) e.gku634 = 1; } catch (x) {} return SEND0.apply(this, arguments); };
 if (typeof GE0 === 'function') LP.gotEvent = function (e) {
  try {
   if (e && !off()) {
    if (e.t === 'ver' && e.gku634) C.peer = true;
    else if (e.t === 'gk63h') { C.peer = true; if (!e.a && !C.acked) { C.acked = true; try { N.link && N.link.send({ t: 'gk63h', a: 1 }); } catch (x) {} } }
    else if (e.t === 'gk63u') { viewOn = !!e.on; L.got++; if (viewOn) { try { addFx('cue', 0, 0, { s: 'GOALIE!', col: '#ffe14d', life: .8 }); } catch (x) {} } }
    else if (e.t === 'poss' && e.lc && e.gk && e.why === 'GOALIE SCOOPS IT!' && C.peer) { pendScoop = true; viewOn = false; }
   }
  } catch (x) {}
  return GE0.apply(this, arguments);
 };
 function capTick() {
  if (!N.link) { C.peer = false; C.n = 0; C.acked = false; C.link = null; L.peer = false; viewOn = false; return; }
  if (C.link !== N.link) { C.link = N.link; C.peer = false; C.n = 0; C.acked = false; }
  const t = performance.now();
  if (!off() && !C.peer && C.n < 12 && t - C.helloT > 3000) { C.helloT = t; C.n++; L.hellos++; try { N.link.send({ t: 'gk63h', a: 0 }); } catch (e) {} }
  L.peer = C.peer;
 }
 // the receiving phone: the goalie clear that follows our scoop says what happened (offline text)
 try {
  const SC0 = Wn.startClear;
  if (typeof SC0 === 'function') Wn.startClear = function (holder, why) {
   if (pendScoop) { pendScoop = false; if (why === 'SAVE! CLEAR IT!') { const a = Array.prototype.slice.call(arguments); a[1] = 'GOALIE SCOOPS IT!'; return SC0.apply(this, a); } }
   return SC0.apply(this, arguments);
  };
 } catch (e) { fail('wrapSC', e); }

 /* ---------- the phone that runs the play ---------- */
 const R_ON = 40, R_OFF = 48;
 const sendU = on => { try { N.link.send({ t: 'gk63u', on: on ? 1 : 0 }); L.sent++; } catch (e) {} };
 function stop(G) { if (G && G.gkNet634) { G.gkNet634 = null; sendU(false); } }
 function active(G) { return !off() && !!(G && N.inGame && N.auth && C.peer && N.link && !G.box601 && !G.tutorial && !G.over && scr() === 'live'); }
 try {
  const S0 = Wn.step;
  if (typeof S0 === 'function') Wn.step = function (dt) {
   try { capTick(); } catch (e) {}
   const G = G0();
   let gk = null, pre = null, sk = null, skPre = null, joyOn = false, j = null;
   try {
    if (G && G.gkNet634 && !active(G)) stop(G);
    if (active(G) && G.goalie && G.players && G.players.includes(G.goalie)) {
     gk = G.goalie; const b = G.ball;
     const was = G.gkNet634 === gk;
     const ok = b && b.state === 'loose' && (b.z || 0) <= 8 && !(gk.down > 0) && Math.hypot(b.x - GX, b.y - CY) < (was ? R_OFF : R_ON);
     if (ok) {
      if (!was) { G.gkNet634 = gk; L.on++; sendU(true); }
      const r = N.rin; j = r && r.j && performance.now() - (N.rinAt || 0) < 1500 && r.j[2] > 0 ? r.j : null; joyOn = !!j;
      pre = [gk.x, gk.y];
      sk = G.players.find(p => p.team === 'D' && p.netCtl) || null;
      if (sk && joyOn) skPre = [sk.x, sk.y, sk.tx, sk.ty];
     } else if (was) stop(G);
    }
   } catch (e) { fail('pre', e); }
   const r = S0.apply(this, arguments);
   try {
    const G2 = G0();
    if (!G || G2 !== G || !G.gkNet634 || !pre || !gk) return r;
    const b = G.ball;
    if (scr() !== 'live' || !b || b.state !== 'loose') { stop(G); return r; }
    const d = Math.min(.05, Math.max(0, dt || 1 / 60));
    gk.x = pre[0]; gk.y = pre[1];
    if (joyOn) {   // their stick drives him (same speed rule as offline: GB.user x stick strength x 1.15)
     moveTo(gk, gk.x + j[0] * 30, gk.y + j[1] * 30, GB.user * (.55 + .45 * j[2]) * 1.15, d);
     if (sk && skPre && G.players.includes(sk) && !(sk.down > 0)) { sk.x = skPre[0]; sk.y = skPre[1]; sk.tx = skPre[2]; sk.ty = skPre[3]; }
     L.moved++;
    } else { moveTo(gk, b.x + 5, b.y + 2, 46, d); L.ai++; }   // offline updateDefense AI walk, mirrored (their goal is on the right here)
    gk.x = Math.max(MIDX + 4, Math.min(ENDX - 2, gk.x)); gk.tx = gk.x; gk.ty = gk.y;
    if ((b.z || 0) <= 5 && Math.hypot(gk.x - 5 - b.x, gk.y - 2 - b.y) < GB.scoop * 1.1) {   // offline scoop reach, mirrored
     G.gkNet634 = null; L.picks++;
     b.vx = 0; b.vy = 0; b.z = 0; b.state = 'dead';
     G.gkScoops = (G.gkScoops || 0) + 1;
     G.turnSpot = { x: b.x, y: b.y };
     N.lc2318 = { gk: true };
     try { addFx('txt', gk.x, gk.y - 26, { s: 'GOALIE SCOOPS IT!', col: '#ff9a8a', life: 1 }); } catch (e) {}
     if (N.handoff && !N.handoff(null, 'GOALIE SCOOPS IT!')) { N.lc2318 = null; b.state = 'loose'; }
    }
   } catch (e) { fail('post', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 /* ---------- the defending phone: ring under its goalie while it drives him ---------- */
 try {
  const DP0 = Wn.drawPlayers;
  if (typeof DP0 === 'function') Wn.drawPlayers = function () {
   const r = DP0.apply(this, arguments);
   try {
    const G = G0();
    if (viewOn && !off() && G && N.inGame && !N.auth && G.players) {
     const p = G.players.find(q => (q.team === 'G2' || q.team === 'G' || q.gk) && q.x < MIDX);
     if (p) { const x = Math.round(p.x), y = Math.round(p.y) + 1, t = (G.t || performance.now() / 1000) * 6; for (let a = 0; a < 6.28; a += .35) if (((a / .35) | 0) % 2 === ((t | 0) % 2)) px(x + Math.cos(a) * 9, y + Math.sin(a) * 4, '#ffe14d'); }
    }
    if (!N.inGame || N.auth) viewOn = false;
   } catch (e) { fail('ring', e); }
   return r;
  };
 } catch (e) { fail('wrapDraw', e); }
 L.peerNow = () => C.peer;
})();
