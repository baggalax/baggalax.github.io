/* v603gearst.js - BAGGA LAX 1.6 B6: BOX GEAR STORE (equipped items now draw on box players everywhere)
 * BUG: items equipped on BOX players (shoes, Santa hat, collars, sticks, throat guards...) never drew: lobby, bench,
 *   GET READY, in game, cards.
 * CAUSE: three parts of the game read three DIFFERENT gear stores for the same box player:
 *   - box lobby locker: items17 drawHome picks the store from the HOME mode -> ST.equip (season home), or
 *     ST.tequip[<quick team>] / ST.wequip (quick / world home). So the save landed in one of those.
 *   - box lobby hero: heroGear0b only reads ST.equip for players on your PRO SEASON roster. Box ids (BXBUF-0..) are never
 *     on it -> null -> no gear at all, whatever was saved.
 *   - quick box game + pregame GEAR: gameStart / openGear17 read ST.tequip[<box team>] (the 'match' store) -> empty.
 *   Only the box season path happened to match the locker, and only when the home mode was season.
 * FIX: ONE store for box players = ST.equip (main; box ids are unique, so nothing else lives there).
 *   1) While the box lobby is up, homeWorld()/homeQuick16() answer false, so the locker always edits ST.equip
 *      (this is the same path a season-home player already gets; the box lobby has its own team + buttons).
 *   2) Hero / gear-screen bakes of a box player read ST.equip (cleaned by the box gear rules hook).
 *   3) Quick box game: box teams are SZ_REG teams with no loadout, so gameStart gave the user NO gear and no item effects.
 *      For that one call the user's box team carries its ST.equip loadout (game's own myLoadout, crew off like any quick
 *      match), then SZ_REG is restored. User side = 'you' / main store, so pregame GEAR + spare sticks edit ST.equip.
 *   4) Pregame GEAR for a box team opens kind 'main' (same store).
 *   5) One-time tidy: box gear stranded in ST.tequip / ST.mequip / ST.wequip moves into ST.equip (only empty slots),
 *      so no item is counted twice. No ids, storage keys or net messages change. CPU and human rules unchanged.
 * Kill switch: window.__rl_no603gst = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GEARST603 || !Wn.V17) return;
 const off = () => !!(Wn.__rl_no603gst || Wn.__rl_v124gb);
 const LOG = { err: 0, last: null, bake: 0, start: 0, moved: 0, gear17: 0 };
 const fail = (w, e) => { LOG.err++; LOG.last = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v603gst', w, e); } catch (x) {} };
 const isBoxId = pid => /^BX[A-Z]{3}-\d+$/.test(String(pid || ''));
 const isBoxTeam = t => /^BX[A-Z]{3}$/.test(String(t || ''));
 const ST = () => V17.ST();
 const inLobby = () => { try { return !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()); } catch (e) { return false; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const G17 = () => { try { return typeof GEAR17 !== 'undefined' ? GEAR17 : null; } catch (e) { return null; } };
 const boxGearScreen = () => { const G = G17(); return scr() === 'gear17' && G && isBoxTeam(G.tid) && G.kind === 'main'; };
 // the gear set of a box player, as every other reader sees it (honours + b35 + box ban hooks), from ST.equip
 function boxGear(pid) {
  const S = ST(), e0 = S && S.equip && S.equip[pid];
  let e = e0 && typeof e0 === 'object' ? e0 : {};
  try { if (Wn.HON25 && HON25.eqHook) e = HON25.eqHook(pid, e) || e; } catch (x) {}
  try { if (Wn.V35 && V35.b35 && V35.b35.eqHook) e = V35.b35.eqHook(pid, e) || e; } catch (x) {}
  const o = {};
  for (const k in e) if (k !== 'celly' && e[k] && V17.BY[e[k]]) o[k] = e[k];
  return Object.keys(o).length ? o : null;
 }
 // 1) the box lobby always edits / shows the main store
 try {
  for (const nm of ['homeWorld', 'homeQuick16']) {
   const f0 = Wn[nm];
   if (typeof f0 === 'function') Wn[nm] = function () { if (!off() && inLobby()) return false; return f0.apply(this, arguments); };
  }
 } catch (e) { fail('home', e); }
 // 2) hero bakes (lobby hero, gear screen hero) + heroGear (v601var variants) for box players
 const heroCtx = pid => !off() && isBoxId(pid) && ((scr() === 'menu' && inLobby()) || boxGearScreen());
 try {
  const BH0 = V17.bakeHero;
  if (typeof BH0 === 'function') V17.bakeHero = function (name, kit, skin, gray, flip) {
   try {
    const pid = Wn.__v17hp;
    if (!gray && heroCtx(pid)) {
     const gr = boxGear(pid), ns = V17.heroNoStick ? V17.heroNoStick(pid) : false;
     if (!gr && !ns) return null;
     LOG.bake++;
     return V17.bakeGear(name, kit, !!flip, skin, Object.assign({}, gr || {}), false, ns ? { nopad: true, nostick: true } : { nopad: true });
    }
   } catch (e) { fail('bake', e); }
   return BH0.apply(this, arguments);
  };
  const HG0 = V17.heroGear;
  if (typeof HG0 === 'function') V17.heroGear = function (pid) {
   try { if (heroCtx(pid)) return boxGear(pid); } catch (e) { fail('hg', e); }
   return HG0.apply(this, arguments);
  };
 } catch (e) { fail('wrapHero', e); }
 // 3) quick box game: box teams live in SZ_REG without a loadout, so gameStart gave the user side NO gear (and no item
 //    effects). For the user's box team (not online) we hand gameStart the user's own ST.equip loadout (built by the
 //    game's myLoadout, crew off like every quick match) for this one call, then put SZ_REG back as it was.
 try {
  const GS0 = V17.gameStart;
  if (typeof GS0 === 'function') V17.gameStart = function (G) {
   let sz = null, keep = null;
   try {
    const online = !!(G && G.meta && G.meta.online), box = G && (G.box601 || (G.meta && G.meta.box601));
    if (!off() && box && !online && G.mode !== 'season' && !G.tutorial && isBoxTeam(G.user) && typeof SZ_REG !== 'undefined' && SZ_REG[G.user] && V17.myLoadout) {
     sz = SZ_REG[G.user]; keep = { g17: sz.g17, mine: sz.mine, hg: Object.prototype.hasOwnProperty.call(sz, 'g17'), hm: Object.prototype.hasOwnProperty.call(sz, 'mine') };
     const ids = (sz.roster || []).slice(), m = V17.myLoadout(ids);
     sz.g17 = { gear: m.gear || {}, crew: {}, cel: m.cel || {}, f: m.f };
     sz.mine = true;
    }
   } catch (e) { fail('swapIn', e); sz = null; }
   let r;
   try { r = GS0.apply(this, arguments); }
   finally {
    if (sz) {
     try { if (keep.hg) sz.g17 = keep.g17; else delete sz.g17; if (keep.hm) sz.mine = keep.mine; else delete sz.mine; } catch (e) { fail('swapOut', e); }
     LOG.start++;
    }
   }
   return r;
  };
 } catch (e) { fail('wrapGS', e); }
 // 4) pregame GEAR of a box team = the main store
 try {
  const OG0 = Wn.openGear17;
  if (typeof OG0 === 'function') Wn.openGear17 = function (tid) {
   const r = OG0.apply(this, arguments);
   try { const G = G17(); if (!off() && G && isBoxTeam(G.tid) && G.kind === 'match') { G.kind = 'main'; LOG.gear17++; } } catch (e) { fail('og', e); }
   return r;
  };
 } catch (e) { fail('wrapOG', e); }
 // 4b) the pregame GEAR screen text for a box team: 'YOUR BOX TEAM:' (kind main would say 'YOUR SEASON TEAM:')
 try {
  const DG0 = Wn.drawGear17, TX0 = Wn.text;
  if (typeof DG0 === 'function' && typeof TX0 === 'function') Wn.drawGear17 = function () {
   const G = G17();
   if (off() || !G || !isBoxTeam(G.tid) || G.kind !== 'main') return DG0.apply(this, arguments);
   Wn.text = function (s) { if (s === 'YOUR SEASON TEAM:') { const a = Array.prototype.slice.call(arguments); a[0] = 'YOUR BOX TEAM:'; return TX0.apply(this, a); } return TX0.apply(this, arguments); };
   try { return DG0.apply(this, arguments); } finally { Wn.text = TX0; }
  };
 } catch (e) { fail('wrapDG', e); }
 // 5) one-time tidy of stranded box gear
 function tidy() {
  if (off()) return;
  const S = ST(); if (!S || !S.equip) return;
  const others = [S.mequip, S.wequip].concat(Object.values(S.tequip || {}));
  let n = 0;
  for (const st of others) {
   if (!st || typeof st !== 'object' || st === S.equip) continue;
   for (const pid of Object.keys(st)) {
    if (!isBoxId(pid)) continue;
    const e = st[pid];
    if (e && typeof e === 'object') {
     const m = Object.assign({}, S.equip[pid] || {});
     for (const k in e) if (e[k] && !m[k]) m[k] = e[k];
     S.equip[pid] = m;
    }
    delete st[pid]; n++;
   }
  }
  if (n) { LOG.moved += n; try { V17.save(); } catch (e) {} }
 }
 let tidied = false;
 setInterval(() => { try { if (!tidied && inLobby()) { tidy(); tidied = true; } } catch (e) { fail('tidy', e); } }, 1000);
 Wn.GEARST603 = { LOG: LOG, boxGear: boxGear, tidy: tidy };
})();
