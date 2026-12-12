/* v654restart.js - BAGGA LAX 1.7 / 1.6.2 (Friday): AFTER A PENALTY OR AN INJURY THE BALL RESTARTS OUTSIDE THE BOX.
 * Bug (Charlie): after an injury or a penalty, play restarted with the ball right next to the goal (in the box), from the
 *  spot where the play was stopped.
 * Cause: box games keep every man on his spot through a restart (v625boxcont: setupPossession / startCpu after the penalty
 *  screen) and hand the ball to the man nearest where it was; the injury scene (game.js injDone14) resumes play from the
 *  same spot. A stop next to the cage = a restart next to the cage.
 * Fix (same rule for you and the CPU, every mode): when play restarts after the PENALTY screen (penaltyChoose) or after an
 *  INJURY / CONCUSSION scene (injDone14), a ball carrier inside the box is moved straight back out of it, with the ball:
 *  field = behind the restraining line (150 px from the cage line, the dashed line on the field); box = the top of the
 *  offensive set (96 px out). Nobody else moves. Kill: window.__rl_no654restart (read live).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.RESTART654 || Wn.__rl_v124gb) return;
 const L = Wn.RESTART654 = { n: 0, log: [], err: [] };
 const off = () => !!Wn.__rl_no654restart;
 const fail = (w, e) => { try { if (L.err.length < 12) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); } catch (x) {} };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 function pushOut(why) {
  const G = G0(); if (!G || off() || G.tutorial || !G.players) return;
  const s = SCR(), c = s === 'live' ? G.carrier : s === 'defense' ? G.dcar : null;
  if (!c || !G.players.includes(c)) return;
  if (c.gk || c.team === 'G' || c.team === 'G2' || c.role === 'G') return;   // a goalie holding it after a save keeps it
  const T = G.box601 ? 96 : 150;
  // the cage the ball team attacks is GX on both screens (live = you, defense = the CPU, the view is turned); a carrier
  // by his OWN cage (a clear) is left alone
  const nx = Math.min(c.x, GX - T);
  if (Math.abs(nx - c.x) < .5) return;
  const ox = c.x, oy = c.y, ny = Math.max(FT + 14, Math.min(FB - 14, CY + (c.y - CY) * .5));
  const dx = nx - c.x, dy = ny - c.y;
  c.x = nx; c.y = ny; if (c.tx != null) { c.tx = nx; c.ty = ny; }
  const b = G.ball;
  if (b && (b.state === 'held' || b.state === 'clear' || b.state === 'dead')) { b.x += dx; b.y += dy; b.vx = 0; b.vy = 0; }
  L.n++; if (L.log.length < 20) L.log.push(why + ' ' + s + ' ' + Math.round(ox) + ',' + Math.round(oy) + ' -> ' + Math.round(nx) + ',' + Math.round(ny));
 }
 function wrap(name, why) {
  const f0 = Wn[name]; if (typeof f0 !== 'function' || f0.__x654) return false;
  const f1 = function () {
   const r = f0.apply(this, arguments);
   try { pushOut(why); } catch (e) { fail(name, e); }
   return r;
  };
  for (const q in f0) try { f1[q] = f0[q]; } catch (e) {}
  f1.__x654 = 1; Wn[name] = f1; return true;
 }
 wrap('penaltyChoose', 'penalty');
 wrap('injDone14', 'injury');
 L.pushOut = pushOut;
})();
