/* v634anim.js - BAGGA LAX 1.6 B30 (Friday): CLAUSE / ELVES KEEP THEIR LOOK IN ANIMATIONS + CELLYS.
 * Bug (Charlie): in cellys, goal celebrations, run outs / entrances, scenes and celly previews Nicholas Clause drew as a
 *  plain player (no beard, hat, belly, boots, suit); same family for the Santa Fe Elves ears / short look.
 * Cause: v631art gives the look as frame variants, picked where the player is known (frame12, drawP, dodges via
 *  window.__v17p, lobbyFrame). The animation add-ons (v610celly, v601xmas, v565turkey, v490entr, v614run, previews...)
 *  draw their own frames with RL12.draw(g, frame, x, y, kit, face, { skin: skinOf(a.pl) }) - no player context, so the
 *  variant was never asked for. (Kit-based looks - team suit colour, Gingerbread / Elves uniform details - already follow
 *  the kit and were fine.)
 * Fix (kill window.__rl_no634anim, read live): skinOf(pl) is evaluated as an argument right before such a draw. When it is
 *  asked for Clause or an elf card, that player is kept for the NEXT RL12.draw only (one shot, same frame, and only if the
 *  draw's opts.skin is that player's skin), and that draw gets v631art's variant for him (X631A.variant with his gear). Any
 *  other draw clears it. Every other player and every draw that already has its variant is untouched.
 * No ids, storage keys or net messages. Read-back: window.ANIM634 { n, miss, err }.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ANIM634 || typeof RL12 === 'undefined' || typeof RL12.draw !== 'function' || !Wn.X631A || typeof X631A.variant !== 'function') return;
 const L = Wn.ANIM634 = { n: 0, err: [], names: {} };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no634anim || (X631A.off && X631A.off()));
 const CL = X631A.ID && X631A.ID.CLAUSE;
 const want = o => !!o && typeof o === 'object' && (o.id === CL || !!o.elf631);
 let cap = null, tick = 0;
 try { const r0 = Wn.requestAnimationFrame; if (typeof r0 === 'function') Wn.requestAnimationFrame = function (cb) { return r0.call(this, function () { tick++; cap = null; return cb.apply(this, arguments); }); }; } catch (e) { fail('raf', e); }
 try {
  const S0 = Wn.skinOf;
  if (typeof S0 === 'function') Wn.skinOf = function (p) {
   const r = S0.apply(this, arguments);
   try { if (!off()) { const pl = want(p) ? p : (p && want(p.pl) ? p.pl : null); cap = pl ? { pl, sk: r, t: tick } : null; } } catch (e) {}
   return r;
  };
 } catch (e) { fail('skin', e); }
 const GC = new Map();
 const gearOf = (pl, kit) => { try { if (!Wn.V17 || !V17.gearOfP) return null; const k = pl.id + '|' + (kit && kit.jersey), c = GC.get(k), t = Date.now(); if (c && t - c.t < 1500) return c.g; const g = V17.gearOfP(pl, kit); GC.set(k, { t, g }); if (GC.size > 60) GC.clear(); return g; } catch (e) { return null; } };
 try {
  const D0 = RL12.draw;
  RL12.draw = function (gg, name, x, y, kit, faceRight, opts) {
   const c = cap; cap = null;
   try {
    if (c && c.t === tick && !off() && !Wn.__v17p && typeof name === 'string' && name.indexOf('~x631') < 0 && opts && opts.skin === c.sk && RL12.FR[name]) {
     let n0 = name;   // box games / box lobby: the box twin first (what v601boxspr's RL12.draw would pick), then his look on it
     try { if (Wn.BOXSPR601 && BOXSPR601.ctx && BOXSPR601.ctx() && BOXSPR601.boxName && !/^bx|^prop_|^coach|^f14|^ref/.test(name)) { const b = BOXSPR601.boxName(name, false); if (b && RL12.FR[b]) n0 = b; } } catch (e) {}
     const v = X631A.variant(n0, c.pl, gearOf(c.pl, kit), kit);
     if (v && v !== name && RL12.FR[v]) { const a = Array.prototype.slice.call(arguments); a[1] = v; L.n++; const b = String(name).split('~')[0]; L.names[b] = (L.names[b] || 0) + 1; return D0.apply(this, a); }
    }
   } catch (e) { fail('draw', e); }
   return D0.apply(this, arguments);
  };
 } catch (e) { fail('wrap', e); }
})();
