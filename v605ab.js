/* v605ab.js - BAGGA LAX 1.6 B8 (Friday): AUTO BEST puts SHOES on box players and THROAT GUARDS on goalies.
 * Bug: AUTO BEST (lobby, box lobby, pregame GEAR) never equipped box shoes or throat guards.
 * Cause: v581gear autoBest ranks items by their stat effects; shoes (eff {}) and guards (eff conc 0) score 0, and a
 *   0 score is skipped, so they could never be picked.
 * Fix: after the normal AUTO BEST, each BOX player gets the best shoe he can wear in the cleats slot (shoes are the box
 *   footwear; field players are never given shoes), and each GOALIE (box + field) gets the best throat guard in his
 *   THROAT slot (B8 part A: own slot, worn with the collar). "Best" = v581gear's own score, then rarity, then legendary.
 *   Only items the game's own V17.canEquip allows and with a free copy are used. Skaters never get a guard.
 * Kill switch: window.__rl_no605ab */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl605ab) return;
 Wn.__rl605ab = 1;
 const off = () => !!Wn.__rl_no605ab || !!Wn.__rl_v124gb;
 const LOG = Wn.AB605 = { shoes: 0, guards: 0, errs: [] };
 const BY = id => Wn.V17 && V17.BY ? V17.BY[id] : null;
 const P = pid => (typeof PLAYERS !== 'undefined' && PLAYERS[pid]) || null;
 const isBoxP = pid => /^BX/.test(String(pid)) || !!(P(pid) && P(pid).box601);
 const can = (pid, id) => { try { return !V17.canEquip(pid, id) && V17.freeCount(id) > 0; } catch (e) { return false; } };
 const rank = (G, it, pid) => { let s = 0; try { s = G.score ? G.score(it.id, pid) : 0; } catch (e) {} return s * 1000 + (it.rar | 0) * 10 + (it.leg20 ? 5 : 0); };
 function extra(G, L) {
  const S = V17.ST && V17.ST(); if (!S || !S.inv || !L || !L.ids) return 0;
  const owned = Object.keys(S.inv).filter(id => (S.inv[id] | 0) > 0).map(BY).filter(Boolean);
  const shoes = owned.filter(it => it.slot === 'cleats' && it.w601);
  const guards = owned.filter(it => it.throat601);
  let n = 0;
  const put = (pid, list, slot, cur, k) => {
   const best = list.filter(it => can(pid, it.id)).sort((a, b) => rank(G, b, pid) - rank(G, a, pid))[0];
   if (!best || cur === best.id) return;
   if (cur && BY(cur) && (k === 'shoes' ? BY(cur).w601 : BY(cur).throat601) && rank(G, BY(cur), pid) >= rank(G, best, pid)) return;
   try { if (V17.equip(pid, best.id)) { n++; LOG[k]++; } } catch (e) { LOG.errs.push(e.message); }
  };
  // best players first, like the normal AUTO BEST
  const ids = L.ids.slice().sort((a, b) => ((P(b) || {}).ovr || 0) - ((P(a) || {}).ovr || 0));
  for (const pid of ids) {
   const p = P(pid); if (!p) continue;
   let e = {}; try { e = V17.eqOf(pid) || {}; } catch (er) {}
   if (isBoxP(pid) && shoes.length) put(pid, shoes, 'cleats', e.cleats, 'shoes');
   // 1.6 B8 part A: guards have their own THROAT slot now (the collar stays: AUTO BEST's own collar + the best guard)
   if (p.pos === 'G' && guards.length) put(pid, guards, 'throat', e.throat || (BY(e.collar) && BY(e.collar).throat601 ? e.collar : null), 'guards');
  }
  if (n) try { V17.save(); } catch (e) {}
  return n;
 }
 let tries = 0;
 (function hook() {
  const G = Wn.V581G;
  if (!G || typeof G.autoBest !== 'function') { if (++tries < 40) setTimeout(hook, 500); return; }
  if (G.autoBest.__ab605) return;
  const a0 = G.autoBest;
  const a1 = function (L) {
   const n = a0.apply(this, arguments);
   if (off() || n < 0) return n;
   try { return n + extra(G, L || (G.lobbyNow && G.lobbyNow())); } catch (e) { LOG.errs.push(String(e.message)); return n; }
  };
  a1.__ab605 = 1;
  G.autoBest = a1;
 })();
})();
