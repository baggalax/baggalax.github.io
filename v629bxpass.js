/* v629bxpass.js - BAGGA LAX 1.6 B29 (Friday): BOX FEEDS - FEWER PICKS, HANDS ON THE CATCH (kill window.__rl_no629bxpass, read live)
 * Ask (Charlie): in box too many passes got picked off, so he couldn't feed. Picks should still happen when a defender is
 *  clearly there, but less; and a feed to a covered man on the crease should end with the defenders on his hands (harder
 *  to catch / keep), not with the pass picked.
 * Fix (box games, your team's passes - CPU passes unchanged):
 *  - throwPass still rolls its lane pick as before; a roll that picked it is kept 70% when the defender is right in the
 *    lane (< 2.5 px off the line) and 30% otherwise -> about a third of the old picks.
 *  - the catch: when the pass arrives, defenders (not the goalie) within 11 px of the catcher are "on his hands": one = 12%,
 *    two or more = 38% the ball is knocked loose right there (the game's own popLoose, as a stick check: ground ball).
 * Same rules, odds and AI everywhere else; field games untouched. No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BXPASS629) return;
 const L = Wn.BXPASS629 = { picks: 0, kept: 0, saved: 0, catches: 0, pressured: 0, stripped: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 8) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 120)); };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = G => !Wn.__rl_no629bxpass && !Wn.__rl_v124gb && !!(G && G.box601) && !G.online && !G.tutorial;
 const keeper = p => { try { return !!p.gk || (typeof isKeeper === 'function' && isKeeper(p)); } catch (e) { return !!p.gk; } };
 const TP0 = Wn.throwPass;
 if (typeof TP0 === 'function') Wn.throwPass = function () {
  const r = TP0.apply(this, arguments);
  try {
   const G = G0(), b = G && G.ball;
   if (on(G) && b && b.state === 'pass' && b.intercept && b.from && b.from.team === 'O') {
    L.picks++;
    const d = b.intercept.d, dist = Math.hypot(d.x - b.intercept.x, d.y - 6 - b.intercept.y);
    if (Math.random() < (dist < 2.5 ? .7 : .3)) L.kept++; else { b.intercept = null; L.saved++; }
   }
  } catch (e) { fail('tp', e); }
  return r;
 };
 let pend = null;   // the pass in the air: { to }
 const S0 = Wn.step;
 if (typeof S0 === 'function') Wn.step = function () {
  let G = null, b = null;
  try { G = G0(); b = G && G.ball; pend = on(G) && b && b.state === 'pass' && !b.intercept && b.to && b.to.team === 'O' ? { to: b.to } : null; } catch (e) { pend = null; }
  const r = S0.apply(this, arguments);
  try {
   if (pend && G === G0() && b && b.state === 'held' && G.carrier === pend.to && typeof popLoose === 'function') {
    const c = pend.to; L.catches++;
    let n = 0, near = null, nd = 1e9;
    for (const d of G.players) if (d.team === 'D' && !keeper(d)) { const q = Math.hypot(d.x - c.x, d.y - c.y); if (q < 11) n++; if (q < nd) { nd = q; near = d; } }
    if (n) {
     L.pressured++;
     if (Math.random() < (n >= 2 ? .38 : .12)) {
      L.stripped++;
      const a = Math.atan2(c.y - near.y, c.x - near.x) + (Math.random() * 2 - 1) * 1.6, v = 40 + Math.random() * 20;
      popLoose(c.x + (typeof BX === 'number' ? BX : 0), c.y + 1, Math.cos(a) * v, Math.sin(a) * v, 'check');
      try { addFx('txt', c.x, c.y - 26, { s: n >= 2 ? 'HANDS ON HIM!' : 'CHECKED!', col: '#ff6a5a', life: .8 }); } catch (e) {}
     }
    }
   }
  } catch (e) { fail('catch', e); }
  pend = null;
  return r;
 };
})();
