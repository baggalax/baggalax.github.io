/* v604crew.js - Bagga Lax 1.6 B7: ONE CREW MEMBER AT A TIME, in every mode (Charlie, new lobby rule).
 * Was: TEAM CREW had 7 staff spots (trainer, speed, strength ...) and all hired members worked at once in season /
 *   world games; online (Locker League) already allowed only 1 crew card. The CPU got a crew worth the same "crew
 *   points" as yours, so it could field 2-3 members.
 * Now: (1) a save with several crew hired keeps ONE - the best (highest rarity, ties: first spot in the old order);
 *   the others go back to being owned cards (nothing is sold or lost). (2) Hiring a member (lobby crew slot or the old
 *   TEAM CREW panel) replaces the one you had. (3) The CPU gets one member too, at the same rarity as yours (same rule
 *   for CPU and human); its boost is recomputed with the game's own crew formula. (4) The FULL STAFF achievement
 *   ("hire all 7 spots", impossible now) becomes "own a crew card for all 7 crew roles".
 * Wraps PANEL_ACT.v17chire and V17.gameStart only. No item ids, storage keys or net protocol changed.
 * Kill switch: window.__rl_no604crew = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CREW604 || !Wn.V17 || !V17.CREW_SLOTS) return;
 const LOG = { err: [], migrated: 0, replaced: 0, cpu: 0, ach: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 200)); };
 const off = () => !!(Wn.__rl_no604crew || Wn.__rl_v124gb);
 const SLOTS = () => V17.CREW_SLOTS.map(s => s[0]);
 const owned = id => { try { return (V17.ST().inv[id] | 0) > 0; } catch (e) { return false; } };
 function hired() { const ST = V17.ST(), out = []; for (const k of SLOTS()) { const id = ST.crew[k]; if (id && V17.BY[id]) out.push({ k: k, id: id, rar: V17.BY[id].rar | 0, own: owned(id) }); } return out; }
 function del(k) { try { PANEL_ACT.v17cdel(k); } catch (e) { try { delete V17.ST().crew[k]; } catch (x) {} } }
 // (1) keep one: the best owned member
 function migrate() {
  if (off()) return;
  try {
   const h = hired(); if (h.length <= 1) return;
   const pool = h.filter(x => x.own).length ? h.filter(x => x.own) : h;
   let keep = pool[0]; for (const x of pool) if (x.rar > keep.rar) keep = x;
   for (const x of h) if (x.k !== keep.k) del(x.k);
   LOG.migrated += h.length - 1; LOG.kept = keep.id;
  } catch (e) { fail('migrate', e); }
 }
 // (2) hiring replaces the one you had
 const H0 = typeof PANEL_ACT !== 'undefined' && PANEL_ACT.v17chire;
 function hire(v) {
  const it = V17.BY[v];
  if (!it || !it.crew) return;
  const before = hired().filter(x => x.k !== it.crew);
  H0.call(PANEL_ACT, v);
  if (off()) return;
  if (V17.ST().crew[it.crew] !== v) return;           // not hired (locked card)
  for (const x of before) del(x.k);
  if (before.length) { LOG.replaced++; try { V17.toast('ONE CREW AT A TIME: ' + it.n + ' REPLACES ' + V17.BY[before[0].id].n, '#ff9a4a'); } catch (e) {} }
 }
 if (typeof H0 === 'function') PANEL_ACT.v17chire = function (v) { try { return hire(v); } catch (e) { fail('hire', e); return H0.apply(this, arguments); } };
 // (3) CPU: one member, same rarity as the human side's one member
 function crewBoost(L, out) { // same numbers as items17 crewBoost
  const f = L.f || .25, c = L.crew || {}, k = (slot, mul) => c[slot] != null ? (c[slot] + 1) * mul * f : 0;
  const add = (s, v) => { if (v) out[s] = (out[s] || 0) + v; };
  add('spd', k('speed', 2)); add('str', k('strength', 2)); add('acc', k('oc', 1.5)); add('fin', k('oc', 1.5)); add('stk', k('oc', 1.5)); add('def', k('dc', 2)); add('fo', k('fo', 2)); add('sav', k('gk', 2));
  return out;
 }
 const GS0 = V17.gameStart;
 if (typeof GS0 === 'function') V17.gameStart = function (G) {
  const r = GS0.apply(this, arguments);
  if (off()) return r;
  try {
   const X = G && G.g17; if (!X || !X.L) return r;
   for (let i = 0; i < 2; i++) {
    const Li = X.L[i]; if (!Li || Li.who !== 'cpu' || !Li.crew) continue;
    const keys = Object.keys(Li.crew); if (keys.length <= 1) continue;
    const other = X.L[1 - i], op = other && other.crew ? Object.values(other.crew).reduce((a, v) => a + (v | 0) + 1, 0) : 0;
    const pts = keys.reduce((a, k) => a + (Li.crew[k] | 0) + 1, 0);
    const rar = Math.max(0, Math.min(2, (op || pts) - 1)), keep = keys[0];
    const old = crewBoost(Li, {}), nL = Object.assign({}, Li, { crew: { [keep]: rar } }), nw = crewBoost(nL, {});
    X.L[i] = nL; LOG.cpu++;
    if (X.fx && typeof BOOST !== 'undefined' && BOOST) {
     const d = {}; for (const s of new Set(Object.keys(old).concat(Object.keys(nw)))) { const v = (nw[s] || 0) - (old[s] || 0); if (v) d[s] = v; }
     if (Object.keys(d).length) {
      const b = Object.assign({}, BOOST);
      for (const pid of (X.used && X.used[i]) || []) { const o = Object.assign({}, b[pid] || {}); for (const s in d) { o[s] = (o[s] || 0) + d[s]; if (Math.abs(o[s]) < 1e-9) delete o[s]; } if (Object.keys(o).length) b[pid] = o; else delete b[pid]; }
      BOOST = b;
     }
    }
   }
  } catch (e) { fail('cpu', e); }
  return r;
 };
 // (4) FULL STAFF: own a card for every crew role
 function roles() { try { const ST = V17.ST(), got = new Set(); for (const it of V17.I) if (it.crew && (ST.inv[it.id] | 0) > 0) got.add(it.crew); return got.size; } catch (e) { return 0; } }
 try {
  const a = (V17.ACH || []).find(x => x.id === 'full_staff');
  if (a && !off()) { a.d = 'OWN A CREW CARD FOR ALL ' + SLOTS().length + ' CREW ROLES'; a.k = 'feat'; a.v = 'crew604'; }
  setInterval(() => { try { if (off() || !a) return; const ST = V17.ST(); if (ST.ach && !ST.ach.full_staff && roles() >= SLOTS().length) { V17.checkAch({ crew604: 1 }); LOG.ach++; } } catch (e) { fail('ach', e); } }, 5000);
 } catch (e) { fail('achInit', e); }
 migrate();
 setInterval(migrate, 3000);   // a restored / synced save is fixed too
 Wn.CREW604 = { LOG: LOG, hire: v => (typeof H0 === 'function' ? PANEL_ACT.v17chire(v) : null), migrate: migrate, hired: hired, roles: roles };
})();
