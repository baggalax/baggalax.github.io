/* v626ultgear.js - BAGGA LAX 1.6 B26 (Friday): ULTIMATE PLAYERS WEAR THEIR GEAR (lobby + game)
 * Bug (Charlie): no equipped gear (cleats, gloves, collars, hats, sticks) shows on players in the ULTIMATE lobby or games.
 * Cause (b26 q29/ult2.js): the ULTIMATE lobby's gear boxes write the season store ST.equip (v614 C, because an ultimate
 *   game reads ST.equip via college25 ult2502), but the lobby hero / bench read heroStore2318g = ST.tequip[tournament
 *   team] (qTeam16), which is empty for card players -> nothing drawn. The pregame GEAR button writes that same
 *   ST.tequip[tournament team], which the game never reads. Three stores, the lineup cards in none of the readers.
 * Fix: one ultimate look per player = card loadout (V28) > ST.equip (ultimate lobby) > ST.tequip[tournament team]
 *   (pregame GEAR), slot by slot, owned items only. The ultimate lobby hero/bench draw it, and an ultimate game fills any
 *   empty slot of your lineup players from it (what the game already had stays). Nothing is written to any store.
 * Kill switch: window.__rl_no626ultgear. No ids, storage keys or net messages touched. Online games never touched.
 */
(function () {
 'use strict';
 const W = window;
 if (W.ULTG626 || !W.V17) return;
 const L = W.ULTG626 = { hero: 0, game: 0, filled: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(W.__rl_no626ultgear || W.__rl_v124gb);
 const K = ['helmet', 'visor', 'shell', 'collar', 'chest', 'legs', 'cleats', 'stick', 'tape', 'throat', 'pads', 'gloves'];
 const ucur = () => { try { const U = W.COL25 && COL25.ucur && COL25.ucur(); return U && U.team && U.phase !== 'done' ? U : null; } catch (e) { return null; } };
 const ulPage = () => { try { return screen === 'menu' && !!W.M37 && M37.page === 'ul615' && !!ucur(); } catch (e) { return false; } };
 function look(pid, U) {
  const S = V17.ST(), BY = V17.BY, o = {};
  if (!S || !pid) return null;
  const own = id => id && BY[id] && (S.inv[id] || 0) > 0;
  let cg = null; try { cg = W.V28 && V28.cardGear ? V28.cardGear(pid) : null; } catch (e) {}
  const tq = U && S.tequip && S.tequip[U.team];
  const srcs = [cg, S.equip && S.equip[pid], tq && typeof tq === 'object' ? tq[pid] : null];
  for (const k of K) for (const e of srcs) if (e && typeof e === 'object' && own(e[k])) { o[k] = e[k]; break; }
  return Object.keys(o).length ? o : null;
 }
 L.look = pid => look(pid, ucur());
 // lobby: hero + bench (V17.bakeHero is what lobbyHero calls), and V17.heroGear for the add-ons that ask it
 try {
  const BH0 = V17.bakeHero;
  if (typeof BH0 === 'function') V17.bakeHero = function (name, kit, skin, gray, flip) {
   try {
    if (!off() && !gray && ulPage()) {
     const pid = W.__v17hp, pl = pid && PP(pid);
     if (pl && !pl.leg) {
      const gr = look(pid, ucur());
      if (gr) {
       L.hero++;
       const ns = V17.heroNoStick ? V17.heroNoStick(pid) : false;
       return V17.bakeGear(name, kit, !!flip, skin, Object.assign({}, gr), false, ns ? { nopad: true, nostick: true } : { nopad: true });
      }
     }
    }
   } catch (e) { fail('hero', e); }
   return BH0.apply(this, arguments);
  };
  const HG0 = V17.heroGear;
  if (typeof HG0 === 'function') V17.heroGear = function (pid, kit) {
   try { if (!off() && ulPage() && pid && PP(pid) && !PP(pid).leg) { const gr = look(pid, ucur()); if (gr) return gr; } } catch (e) { fail('hg', e); }
   return HG0.apply(this, arguments);
  };
 } catch (e) { fail('wrapHero', e); }
 // game: fill empty slots of your ultimate lineup players
 try {
  const GS0 = V17.gameStart;
  if (typeof GS0 === 'function') V17.gameStart = function (G) {
   const r = GS0.apply(this, arguments);
   try {
    if (!off() && G && G.meta && G.meta.ult25 && !G.meta.online && !G.online && !G.tutorial && G.lu && G.lu[0]) {
     const U = ucur(), lu = G.lu[0];
     const ids = [].concat(lu.A || [], lu.M || [], lu.D || [], [lu.LSM, lu.SSDM, lu.SSDM2, lu.FO, lu.G], (U && U.subs) || []).filter(Boolean);
     if (G.g17 && G.g17.gear) {
      L.game++;
      for (const pid of ids) {
       const p = PP(pid); if (!p || p.leg) continue;
       const gr = look(pid, U); if (!gr) continue;
       const cur = Object.assign({}, G.g17.gear[pid] || {});
       let ch = false;
       for (const k in gr) if (!cur[k]) { cur[k] = gr[k]; ch = true; }
       if (ch) { G.g17.gear[pid] = cur; L.filled++; }
      }
     }
    }
   } catch (e) { fail('game', e); }
   return r;
  };
 } catch (e) { fail('wrapGS', e); }
})();
