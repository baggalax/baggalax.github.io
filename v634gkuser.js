/* v634gkuser.js - BAGGA LAX 1.6 B30 (Friday): YOUR GOALIE TAKES OVER A LOOSE BALL AT HIS CREASE (box + field).
 * Ask (Charlie): when a loose ball bounces back to YOUR goalie, control switches to him so you can go and grab it.
 * Before (defense screen, box + field): the goalie AI walks at a loose ball within 40 px of the goal and scoops it on
 *  contact, while your joystick drives the nearest skater. In BOX the pipe clamp (v601rink gkClamp: y = CY +/- MOUTH) pulls
 *  him back every step, so a ball resting beside his crease (the owner's case) was never reached.
 *  (Offense screen: your own goalie is only a background 'far' figure there, not a player - not part of this.)
 * Now (kill window.__rl_no634gk, read live; offline games only - online keeps today's behaviour on both phones):
 *  - ON: defense screen, the ball is LOOSE (not a shot / pass / clear / held), low, within the game's own goalie zone
 *    (< 40 px from the goal centre, leaves at > 48 px), your goalie is up.
 *    G.gkUser = your goalie, a "GOALIE!" tag, and a control ring under him while it lasts.
 *  - While ON and you move the joystick, the JOYSTICK moves the goalie (the game's own moveTo, his own speed), not the
 *    skater (that skater holds his spot); the goalie AI's walk and the pipe clamp do not pull him back. No joystick =
 *    the game's goalie AI walk at the ball, without the pipe clamp pulling him back while ON (so he can reach it).
 *  - PICKUP when he reaches it (the game's own scoop reach): the game's GOALIE SCOOPS IT! clear (startClear, same fields).
 *    From there he clears / carries / passes exactly as a goalie with the ball does today.
 *  - OFF (back to the game's own control): any pickup, a shot / pass / clear, the ball leaving the area, a stoppage,
 *    faceoff or screen change, possession change, the goalie down, the game ending, online. Nothing else in the control
 *    logic changes. No ids, storage keys or net messages. Read-back: window.GKU634 { on, picks, offs, err }.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GKU634) return;
 const L = Wn.GKU634 = { on: 0, picks: 0, offs: {}, moved: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no634gk || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const online = G => !!(G && (G.online || (G.meta && G.meta.online))) || !!(Wn.RLNET && RLNET.inGame);
 const R_ON = 40, R_OFF = 48;   // the game's own goalie loose-ball zone (updateDefense: < 40 px from the goal centre)
 function myGk(G, s) {
  if (s === 'defense') return G.gk2 && G.players.includes(G.gk2) ? G.gk2 : null;
  return null;
 }
 function want(G, s, gk, was) {
  const b = G.ball;
  if (!b || b.state !== 'loose' || (b.z || 0) > 8 || !gk || gk.down > 0 || gk.stun > 0) return false;
  const d = Math.hypot(b.x - DGX, b.y - CY);
  return d < (was ? R_OFF : R_ON);
 }
 function stop(G, why) { if (G && G.gkUser) { G.gkUser = null; L.offs[why] = (L.offs[why] || 0) + 1; } }
 // defense pickup = the game's own goalie scoop (updateDefense, same fields)
 function scoopD(G, gk) {
  const b = G.ball;
  G.gkScoops = (G.gkScoops || 0) + 1;
  b.vx = 0; b.vy = 0; b.z = 0; G.dgb = null;
  startClear(gk, 'GOALIE SCOOPS IT!');
  G.gkGB25 = true;
  if (G.dclear && Math.hypot(gk.x - DGX, gk.y - CY) > CREASE + 1) { G.dclear.left = true; G.gkOut = true; }
 }
 try {
  const S0 = Wn.step;
  if (typeof S0 === 'function') Wn.step = function (dt) {
   const G = G0(), s = scr();
   let gk = null, pre = null, sk = null, skPre = null;
   try {
    if (G && G.gkUser && (off() || online(G) || G.over || G.tutorial)) stop(G, 'off');
    if (G && !off() && !online(G) && !G.over && !G.tutorial && G.players && s === 'defense') {
     gk = myGk(G, s);
     const was = !!G.gkUser && G.gkUser === gk && G.gk634s === s;
     if (want(G, s, gk, was)) {
      if (!was) { G.gkUser = gk; G.gk634s = s; L.on++; try { addFx('txt', gk.x, gk.y - 28, { s: 'GOALIE!', col: '#ffe14d', life: .8 }); } catch (e) {} }
      if (G.run && (G.run.x || G.run.y)) {
       pre = [gk.x, gk.y];
       sk = s === 'defense' ? G.dctl : G.ctrl;
       if (sk && sk !== gk && G.players.includes(sk)) skPre = [sk.x, sk.y, sk.tx, sk.ty]; else sk = null;
      }
     } else if (G.gkUser) stop(G, G.ball && G.ball.state !== 'loose' ? 'state' : !gk || gk.down > 0 ? 'down' : 'area');
    } else if (G && G.gkUser) stop(G, 'screen');
   } catch (e) { fail('pre', e); }
   const r = S0.apply(this, arguments);
   try {
    const G2 = G0();
    if (G2 !== G || !G || !G.gkUser) return r;
    if (scr() !== s || !G.ball || G.ball.state !== 'loose') { stop(G, scr() !== s ? 'screen' : 'state'); return r; }
    if (!pre && G.gk634ai && G.gk634ai.g === gk && G.players.includes(gk)) { gk.x = G.gk634ai.x; gk.y = G.gk634ai.y; }   // AI walk kept, no pipe clamp
    G.gk634ai = null;
    if (pre && G.run && (G.run.x || G.run.y) && G.players.includes(gk)) {
     // the joystick drives HIM: from where he was (no AI walk / pipe clamp this step), at his own run speed
     const d = Math.min(.05, Math.max(0, dt || 1 / 60));
     gk.x = pre[0]; gk.y = pre[1];
     moveTo(gk, gk.x + G.run.x * 30, gk.y + G.run.y * 30, GB.user * runMag() * 1.15, d);
     gk.x = Math.max(DEND + 2, Math.min(MIDX - 4, gk.x)); gk.y = Math.max(FT + 6, Math.min(FB - 3, gk.y));
     gk.tx = gk.x; gk.ty = gk.y;
     if (sk && skPre && G.players.includes(sk) && !(sk.down > 0)) { sk.x = skPre[0]; sk.y = skPre[1]; sk.tx = skPre[2]; sk.ty = skPre[3]; }
     L.moved++;
    }
    const b = G.ball;
    if ((b.z || 0) <= 5 && Math.hypot(gk.x + 5 - b.x, gk.y - 2 - b.y) < GB.scoop * 1.1) {
     G.gkUser = null; L.picks++;
     scoopD(G, gk);
    }
   } catch (e) { fail('post', e); try { if (G) G.gkUser = null; } catch (x) {} }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }
 // where the game's own goalie AI walked him this step (before the box pipe clamp runs after the step)
 try {
  const UD0 = Wn.updateDefense;
  if (typeof UD0 === 'function') Wn.updateDefense = function () {
   const r = UD0.apply(this, arguments);
   try { const G = G0(); if (G && G.gkUser && G.gkUser === G.gk2) G.gk634ai = { g: G.gk2, x: G.gk2.x, y: G.gk2.y }; } catch (e) {}
   return r;
  };
 } catch (e) { fail('wrapUD', e); }
 // the control ring under him while you have him (the skater's own ring stays the game's)
 try {
  const DP0 = Wn.drawPlayers;
  if (typeof DP0 === 'function') Wn.drawPlayers = function () {
   const r = DP0.apply(this, arguments);
   try {
    const G = G0(), p = G && G.gkUser;
    if (p && !off() && G.players && G.players.includes(p)) {
     const x = Math.round(p.x), y = Math.round(p.y) + 1, t = (G.t || 0) * 6;
     for (let a = 0; a < 6.28; a += .35) if (((a / .35) | 0) % 2 === ((t | 0) % 2)) px(x + Math.cos(a) * 9, y + Math.sin(a) * 4, '#ffe14d');
    }
   } catch (e) { fail('ring', e); }
   return r;
  };
 } catch (e) { fail('wrapDraw', e); }
})();
