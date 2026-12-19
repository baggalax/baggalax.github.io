/* v658unstick.js - BAGGA LAX 1.7 / 1.6.2 (Friday): A KNOCKED-DOWN RIDER NO LONGER FLOATS WITH THE CARRIER FOREVER.
 * Bug (Charlie): his attackman got hit while riding; he turned into a tilted (fallen) sprite that slid along with the ball
 *   carrier, could not be controlled and never got up.
 * Cause: riders on a clear live on the FAR lists (G.farU / G.farC, moved by farTick). A player who is down (p.down > 0, the
 *   fallen / rotated draw) when the clear rebuilds the lists is carried onto a far list as the same object. Only the near
 *   loop (updateLive / updateDefense: p.down -= dt) ever counts p.down back to 0, and farTick never does, so on the far
 *   list he stays down for good, while farTick keeps steering him at the carrier (riders: carrier.x + 7 / chase the
 *   ball). Not controllable either: far players are never your control man.
 * Fix (kill window.__rl_no658unstick, read live):
 *   1) farTick wrapper: a far player who is down stays where he fell (knock-back slide kept), counts his down time back
 *      like everyone else, and only then rides again.
 *   2) Safety net, every step in play: any player (near or far) down for more than 3 s in a row is stood up (down 0,
 *      knock-back cleared); a hunch (G.h204, ~1 s by design) or an air dive (G.air20, < 1 s) older than 4 s is ended;
 *      a stun longer than 3 s is cleared. Same rule for your players and the CPU, field and box, offline and online
 *      (state only - no net messages, ids or keys change). One stood up next to a carrier is stepped 18 px off his line
 *      so the same contact cannot knock him straight back down.
 *   Telemetry: window.UNSTICK658 { far, net, hunch, air, stun }.
 */
(function () {
 'use strict';
 const W = window;
 if (W.UNSTICK658) return;
 const LOG = W.UNSTICK658 = { far: 0, net: 0, hunch: 0, air: 0, stun: 0, err: [] };
 const off = () => !!(W.__rl_no658unstick || W.__rl_v124gb);
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const farOf = G => (G && Array.isArray(G.farU) && Array.isArray(G.farC)) ? G.farU.concat(G.farC) : [];

 // 1) far players who are down: keep them on the spot and count the down time back
 function wrapFar() {
  const o = W.farTick;
  if (typeof o !== 'function' || o.__u658) return;
  const f1 = function (dt) {
   const G = G0();
   if (off() || !G) return o.apply(this, arguments);
   const held = [];
   try { for (const f of farOf(G)) if (f && f.down > 0) held.push([f, f.x, f.y]); } catch (e) { fail('pre', e); }
   const r = o.apply(this, arguments);
   try {
    const d = +dt || 0;
    for (const [f, x, y] of held) {
     f.x = x; f.y = y;
     if (f.kb && f.kb.t > 0) { const s = Math.min(d, f.kb.t); f.x += f.kb.vx * s; f.kb.t -= d; }
     f.down = Math.max(0, f.down - d); f.tx = f.x; f.ty = f.y; f.spd = 0;
     if (!(f.down > 0)) { f.kb = null; LOG.far++; }
    }
   } catch (e) { fail('post', e); }
   return r;
  };
  for (const k of Object.keys(o)) try { f1[k] = o[k]; } catch (e) {}
  f1.__u658 = 1; W.farTick = f1;
 }

 // 2) safety net on the game clock (G.t: stops while paused), real time only if a game has no clock
 const now = G => (G && typeof G.t === 'number' && isFinite(G.t)) ? G.t : performance.now() / 1000;
 let h204at = null, h204obj = null, airObj = null, airAt = 0;
 function net() {
  const G = G0(); if (off() || !G || !Array.isArray(G.players)) return;
  const t = now(G);
  for (const p of G.players.concat(farOf(G))) {
   if (!p) continue;
   if (p.down > 0) {
    if (p.__d658 == null) p.__d658 = t;
    else if (t - p.__d658 > 3) {
     p.down = 0; p.kb = null; p.__d658 = null; LOG.net++;
     // a carrier still running into him would knock him straight back down: step him off the carrier's line
     try { const c = G.carrier || G.dcar; if (c && c !== p && Math.hypot(c.x - p.x, c.y - p.y) < 16) { const s = p.y >= c.y ? 1 : -1; p.y = Math.max(FT + 4, Math.min(FB - 4, c.y + s * 18)); p.tx = p.x; p.ty = p.y; } } catch (e) {}
    }
   } else p.__d658 = null;
   if (p.stun > 0) {
    if (p.__s658 == null) p.__s658 = t;
    else if (t - p.__s658 > 3) { p.stun = 0; p.__s658 = null; LOG.stun++; }
   } else p.__s658 = null;
  }
  if (G.h204) { if (G.h204 !== h204obj) { h204obj = G.h204; h204at = t; } else if (t - h204at > 4) { G.h204 = null; h204obj = null; LOG.hunch++; } }
  else h204obj = null;
  if (G.air20) {
   if (G.air20 !== airObj) { airObj = G.air20; airAt = t; }
   else if (t - airAt > 4) { const c = G.air20.who; if (c) c.air20 = false; G.air20 = null; airObj = null; LOG.air++; }
  } else airObj = null;
 }
 function tick() { try { wrapFar(); } catch (e) { fail('wrap', e); } try { net(); } catch (e) { fail('net', e); } }
 tick();
 setInterval(tick, 250);
})();
