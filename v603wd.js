// ===== BAGGA LAX v603wd.js - 1.6 B6: ONLINE - NO PHONE EVER STAYS FROZEN ON A STOPPAGE (SAVED!, GOAL, PICKED OFF ...) =====
// Bug (Charlie, real online match): the game froze on the SAVED! banner for good.
// Cause: after a save the shooter's phone shows SAVED!, then hands the ball to the goalie's phone in ONE 'poss' message
//   (goalie ball + clear count + fresh shot clock) and becomes a viewer. That message has no receipt. If it is lost or
//   lands late, BOTH phones are viewers and both keep drawing the last frame: SAVED!. The only rescue (v600stuck77) waits
//   5 s, is skipped while a timeout / playbook flag is up, and re-sends through the same path - with steady loss it never
//   lands (two-phone sim: 'poss' dropped -> both phones on SAVED! for 30 s+, no recovery). Two more holes: a phone that
//   owns the ball but sits on the viewer screen (auth + netview, e.g. a timeout release landing after the hand-off) sends
//   nothing and answers no rescue ask; and a phone running the play whose banner never ends shows a frozen stoppage.
// Fix (both phones, client only, no rule change):
//  1. Hand-off with receipt: every 'poss' gets an id (ADDED field h603); the new owner answers 'pk603' {h}; the sender re-sends
//     the SAME hand-off every 1.2 s until the receipt comes (max 12 s). Duplicates are recognised by the id and ignored.
//     Only used when the other phone has this build (it says so with a 1/s 'wd603' state ping; an old app ignores both).
//  2. Watchdog for EVERY stoppage (banner of any kind: SAVED, GOAL, PICKED OFF, OUT OF BOUNDS, SHOT CLOCK, FLAG, CREASE ...):
//     a) the phone running the play: a banner whose clock ran past its own length + 4 s (or frozen 3x that, 20 s min;
//        cellies / fights / timeouts get 30 s) is ended (afterBanner runs as normal); still stuck -> host restart (c).
//     b) owns the ball but shows the viewer screen for 1.5 s -> it restarts its possession (as a received hand-off does).
//     c) nobody running the match (both phones viewers, no frames) for 8 s even after the re-sends -> the HOST restarts
//        play with a faceoff from its shared state ('fo' carries score / clock / penalties), so both phones resume together.
// Kill switch: window.__rl_no603wd (all), window.__rl_no603ack (only the hand-off receipt).
// Telemetry: window.__wd603.st
(function () {
 'use strict';
 const Wn = window, N = Wn.RLNET;
 if (!N || !N.Link || !N.Link.prototype || Wn.__wd603) return;
 const off = () => !!Wn.__rl_no603wd || !N.inGame;
 const offAck = () => off() || !!Wn.__rl_no603ack;
 const ST = { sent: 0, resend: 0, ack: 0, dup: 0, kick: 0, fixAuth: 0, resync: 0, peer: 0 };
 const WD = Wn.__wd603 = { st: ST, log: [] };
 const lg = s => { if (WD.log.length < 40) WD.log.push(Math.round(performance.now()) + ' ' + s); };
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const now = () => performance.now();
 const LP = N.Link.prototype, SE0 = LP.send, GE0 = LP.gotEvent;
 let pend = null, peerAt = 0, peer = null, myHid = 0;
 const seenH = new Set();
 const peerHas = () => now() - peerAt < 6000;
 const raw = (o) => { try { if (N.link) SE0.call(N.link, o); } catch (e) {} };

 // ---- 1: hand-off with a receipt ----
 LP.send = function (e) {
  try {
   if (e && e.t === 'poss' && !offAck() && e.h603 == null) {
    e.h603 = (N.side || 'x') + Date.now().toString(36) + (++myHid);
    pend = { msg: JSON.parse(JSON.stringify(e)), at: now(), last: now(), n: 0 };
    ST.sent++;
   }
  } catch (x) {}
  return SE0.apply(this, arguments);
 };
 LP.gotEvent = function (e) {
  try {
   if (e && e.t === 'pk603') { if (pend && pend.msg.h603 === e.h) { pend = null; ST.ack++; lg('ack'); } }
   else if (e && e.t === 'wd603') { peerAt = now(); peer = e; ST.peer++; }
   else if (e && e.t === 'poss' && e.h603 != null && !Wn.__rl_no603wd) {
    raw({ t: 'pk603', h: e.h603 });
    if (seenH.has(e.h603)) { ST.dup++; return; }             // a re-send of a hand-off we already took: ignore it
    seenH.add(e.h603); if (seenH.size > 200) seenH.clear();
    pend = null;                                              // the ball came back to me: my old hand-off is done
   } else if (e && e.t === 'wd603r' && !off() && N.side === 'h') { const G = G0(); if (G && !G.over && now() - resyncT > 6000) { resyncT = now(); resync(G); } }
   else if (e && (e.t === 'fo' || e.t === 'qend' || e.t === 'final')) pend = null;
  } catch (x) {}
  return GE0.apply(this, arguments);
 };

 // ---- 2: the watchdog ----
 let bnObj = null, bnT = 0, netAuthT = 0, staleT = 0, lastV = 0, lastVT = now(), pingT = 0, resyncT = 0;
 function bannerLimit(G) {
  const base = Math.max(+G.bannerAuto || 0, 1.9);
  if (G.c17 || G.toHold18 || G.to19 || G.huddle || G.fight || (G.v14 && G.v14.scene)) return 30;   // celly, timeout, fight: longer
  return base + 4;
 }
 function resync(G) {
  // host only: restart play from the host's shared state with a faceoff - both phones run it from the same 'fo' message
  ST.resync++; lg('resync from ' + scr());
  pend = null;
  try {
   G.toHold18 = null; G.to19 = null; G.banner = null;
   N.auth = false; N.view = null;
   screen = 'banner';                                         // startFaceoff (net.js) lets the host start from a stoppage
   startFaceoff(false);
  } catch (e) { lg('resync err ' + (e && e.message)); }
 }
 function askResync(G, why) {
  const t = now(); if (t - resyncT < 6000) return;
  resyncT = t; lg('ask resync ' + why);
  if (N.side === 'h') resync(G); else raw({ t: 'wd603r', w: why });
 }
 WD.askResync = askResync;
 let qbT = 0;
 setInterval(() => {
  try {
   if (off()) { pend = null; bnObj = null; netAuthT = 0; staleT = 0; return; }
   const G = G0(); if (!G || G.over || !N.link) return;
   const t = now(), s = scr(), L = N.link;
   // viewer frames
   const V = N.view;
   if (s !== 'netview' || N.auth) { lastVT = t; } else if (V && V.lastAt && V.lastAt !== lastV) { lastV = V.lastAt; lastVT = t; }
   const stale = s === 'netview' && !N.auth ? (t - lastVT) / 1000 : 0;
   // state ping (also tells the other phone this build is here)
   if (t - pingT > 1000) { pingT = t; raw({ t: 'wd603', a: N.auth ? 1 : 0, sc: s, v: +stale.toFixed(1) }); }
   // 1: re-send my hand-off until the receipt comes
   if (pend && !offAck()) {
    if (N.auth || t - pend.at > 12e3 || s === 'faceoff') pend = null;
    else if (peerHas() && t - pend.last > 1200) { pend.last = t; pend.n++; ST.resend++; const m = Object.assign({}, pend.msg); delete m.q; delete m.s; raw(m); lg('resend ' + pend.n); }
   }
   if (!L.connected) { bnObj = null; netAuthT = 0; staleT = 0; return; }       // a dropped link has its own 60 s rule (net.js)
   // 2a: the phone running the play - a banner that never ends
   if (N.auth && s === 'banner' && G.banner) {
    if (G.banner !== bnObj) { bnObj = G.banner; bnT = t; }
    const age = (t - bnT) / 1000, lim = bannerLimit(G);
    // stuck = the banner clock ran past its length + 4 s (game time) without ending, or it is frozen for 3x its length (20 s min)
    if (((+G.bannerT || 0) > lim && age > lim) || age > Math.max(20, lim * 3)) {
     ST.kick++; lg('kick ' + (G.banner.txt || G.banner.kind) + ' ' + age.toFixed(1));
     if (bnObj.__k603) askResync(G, 'banner');                 // already kicked once and still stuck: restart from the host
     else { bnObj.__k603 = 1; G.toHold18 = null; G.bannerT = 99; G.bannerAuto = 0; }
     bnT = t;
    }
   } else bnObj = null;
   // 2b: owns the ball but stuck on the viewer screen
   if (N.auth && s === 'netview') {
    if (!netAuthT) netAuthT = t;
    else if (t - netAuthT > 1500) {
     netAuthT = 0; ST.fixAuth++; lg('auth+netview');
     const b = G.ball || { x: MIDX, y: CY };
     N.view = null; G.carrier = null;
     try { setupPossession(clamp(b.x, MIDX + 6, GX - 60), clamp(b.y, FT + 16, FB - 10)); } catch (e) { lg('fixAuth err ' + (e && e.message)); }
     N.snapT = 0;
    }
   } else netAuthT = 0;
   // 2d: the guest left waiting on a period break (the host's faceoff never came)
   if (s === 'qbreak' && N.side !== 'h') { if (!qbT) qbT = t; else if (t - qbT > 9000) { qbT = t; askResync(G, 'qbreak'); } } else qbT = 0;
   // 2c: nobody runs the match
   const peerStale = peer && peerHas() && !peer.a && peer.sc === 'netview' && peer.v >= 4;
   if (stale >= 8 && peerStale && N.side === 'h' && t - resyncT > 6000) { resyncT = t; resync(G); }
   else if (stale >= 8 && !peerHas() && N.side === 'h' && stale >= 20 && t - resyncT > 6000) { resyncT = t; resync(G); }  // old peer: last resort
  } catch (e) { lg('wd err ' + (e && e.message)); }
 }, 250);
})();
