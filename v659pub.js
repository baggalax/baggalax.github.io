/* v659pub.js - BAGGA LAX 1.6.2 / 1.7 HOTFIX (Friday): A PUBLIC PROFILE IS DRAWN ONLY FROM THE OTHER PLAYER'S PUBLISHED TEAM.
 * Bugs (Charlie, live 1.6.2): (a) OLD FOXWORTH with a glow stick showed his natural wood stick on top of it; (b) JADE profile
 *  helmets looked wrong (leather flaps on top of another helmet); (c) a GHOST card on another uniform wore the brown ghost
 *  helmet. In game a ghost on another uniform takes that uniform's helmet.
 * Cause: v590ll remoteGear() builds the profile hero's gear as V17.gearOfP(PP(pid)) (no kit) + their published gear, with a
 *  plain Object.assign. (1) no kit = the ghost look (brown helmet) is always applied; (2) Object.assign keeps the legend's
 *  natural flags (wood20 = wooden stick, leather20 = leather helmet flaps) even when they published another stick / helmet;
 *  (3) gearOfP falls back to game.g17.gear[pid] = the VIEWER's own last game, so the viewer's items could show on their player.
 * Fix (kill window.__rl_no659pub, read live): on someone else's profile / the opponent view, the hero's gear (V17.bakeHero,
 *  V17.heroGear) = natural look for THIS uniform (gearOfP with the hero's kit and no game map) merged with ONLY their published
 *  items via V361.legMerge (an equipped stick drops the wood stick, an equipped helmet drops the leather flaps), exactly as the
 *  owner's lobby merges them. Nothing published = the natural / default look, never the viewer's items.
 * No ids, storage keys or net messages change. Telemetry: PUB659 { bakes, err }.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PUB659) return;
 const L = Wn.PUB659 = { bakes: 0, err: [] };
 const off = () => !!(Wn.__rl_no659pub || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 8) L.err.push(w + ': ' + String(e && e.message || e)); };
 const G17 = () => { try { return typeof GEAR17 !== 'undefined' ? GEAR17 : null; } catch (e) { return null; } };
 function remoteOn() {
  const LL = Wn.RK15LL, G = G17();
  return !off() && LL && G && G.ll15 && (LL.heroSide === 'opp' || (LL.view && !LL.view.me));
 }
 function pubEntry(pid) {
  const LL = Wn.RK15LL, v = LL && LL.view, tm = v && v.prof && v.prof.team || LL && LL.oppTeam;
  const pid0 = Wn.OPP600 && OPP600.alias && OPP600.alias[pid] || pid;
  return { pid0: pid0, p: tm && Array.isArray(tm.pl) ? tm.pl.find(x => x && x.id === pid0) : null };
 }
 function natural(pl, kit) {
  // the card's own look for this uniform, from shared card data only (no game map = no viewer items)
  let G = null, s;
  try { G = typeof game !== 'undefined' ? game : null; } catch (e) {}
  if (G) { s = G.g17; G.g17 = null; }
  try { const r = Wn.V17 && V17.gearOfP ? V17.gearOfP(pl, kit) : null; return r && Object.keys(r).length ? Object.assign({}, r) : null; }
  catch (e) { fail('nat', e); return null; }
  finally { if (G) G.g17 = s; }
 }
 function pubGear(pid, kit) {
  const { pid0, p } = pubEntry(pid), pl = typeof PP === 'function' ? PP(pid0) || PP(pid) : null;
  const pg = {};
  if (!kit) try { const G = G17(); kit = G && typeof lobbyKit === 'function' ? lobbyKit(G.tid) : kit; } catch (e) {}
  if (p && p.gear && typeof p.gear === 'object') for (const k in p.gear) if (typeof p.gear[k] === 'string' && V17.BY[p.gear[k]]) pg[k] = p.gear[k];
  const nat = pl ? natural(pl, kit) : null;
  let out;
  if (nat && Wn.V361 && typeof V361.legMerge === 'function') out = V361.legMerge(nat, pg);
  else {
   out = Object.assign({}, nat || {}, pg);
   if (pg.stick) delete out.wood20;
   if (pg.helmet && pg.helmet !== 'helm_leather') delete out.leather20;
  }
  return Object.assign({}, out || {});
 }
 L.pubGear = pubGear;
 function hook() {
  if (!Wn.V17 || typeof V17.bakeHero !== 'function' || typeof V17.bakeGear !== 'function') return false;
  if (!V17.bakeHero.__p659) {
   const bh0 = V17.bakeHero;
   const bh = function (name, kit, skin, gray, flip) {
    try {
     if (!gray && remoteOn()) {
      const pid = Wn.__v17hp; if (pid) { L.bakes++; return V17.bakeGear(name, kit, !!flip, skin, pubGear(pid, kit), false, { nopad: true }); }
     }
    } catch (e) { fail('bakeHero', e); }
    return bh0.apply(this, arguments);
   };
   bh.__p659 = 1; V17.bakeHero = bh;
  }
  if (typeof V17.heroGear === 'function' && !V17.heroGear.__p659) {
   const hg0 = V17.heroGear;
   const hg = function (pid, kit) {
    try { if (pid && remoteOn()) return pubGear(pid, kit); } catch (e) { fail('heroGear', e); }
    return hg0.apply(this, arguments);
   };
   hg.__p659 = 1; V17.heroGear = hg;
  }
  return true;
 }
 if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 40) clearInterval(iv); }, 250); }
})();
