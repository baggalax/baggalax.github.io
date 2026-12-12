/* v638rebuy.js - BAGGA LAX 1.7: every bundle pack can be bought again (Charlie, Dec 6).
 * Ask: 'everything you're able to purchase again - you just get the things that can be repeated'. A repeat buy already gave
 *  the stackable gear (items17 rebuy580: sticks, tape, cleats ...). Now CELLYS repeat too (one more of each), and a pack whose
 *  only repeatable piece is its celly (team + uniforms + celly) can be bought again for that celly. The team, uniforms,
 *  cards, crew and trophies still come once. (The WATCH MORE BOX + FOA BEAST packs do the same in their own files.)
 * How: V17.rebuy580 (what the shop tiles ask) also says yes for a pack with a celly; the buy goes through the game's own path
 *  when it has gear to give, then the celly is added; a celly-only repeat is paid + given here.
 * Kill: window.__rl_no638rebuy (live).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.REBUY638 || !Wn.V17 || typeof PANEL_ACT === 'undefined') return;
 const L = Wn.REBUY638 = { buys: [], err: [] };
 const off = () => !!(Wn.__rl_no638rebuy || Wn.__rl_no580rebuy || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 const has = id => { const s = ST(); return !!(s && s.inv && (s.inv[id] | 0) > 0); };
 const cellysOf = k => { try { const P = V17.PACKS && V17.PACKS[k]; return P && P.bundle ? P.bundle.filter(id => V17.BY[id] && V17.BY[id].sec === 'celly') : []; } catch (e) { return []; } };
 const allOwned = k => { try { const P = V17.PACKS[k]; return !!(P && P.bundle && P.bundle.every(has)); } catch (e) { return false; } };
 const R0 = V17.rebuy580;
 if (typeof R0 === 'function') V17.rebuy580 = function (k) { const r = R0.apply(this, arguments); try { if (!r && !off() && cellysOf(k).length) return true; } catch (e) {} return r; };
 function addCellys(k) {
  const s = ST(); if (!s) return [];
  const got = [];
  for (const id of cellysOf(k)) { s.inv[id] = (s.inv[id] | 0) + 1; got.push((V17.BY[id].n || 'CELLY').toUpperCase()); }
  try { V17.save(); } catch (e) {}
  return got;
 }
 const B0 = PANEL_ACT.v17buy;
 if (typeof B0 === 'function') {
  const B1 = function (k) {
   try {
    if (!off() && V17.PACKS && V17.PACKS[k] && V17.PACKS[k].bundle && cellysOf(k).length && allOwned(k)) {
     const gear = typeof R0 === 'function' && R0(k);
     const s = ST(), P = V17.PACKS[k];
     if (!gear) {   // only the celly repeats: pay + give it here
      if (!s || (s.chinos | 0) < P.cost) { try { V17.toast('NOT ENOUGH DIMES', '#ff9a8a'); } catch (e) {} return; }
      s.chinos -= P.cost; try { s.stats.spent = (s.stats.spent | 0) + P.cost; } catch (e) {}
      const got = addCellys(k); L.buys.push([k, 'celly']);
      try { V17.toast('BOUGHT AGAIN: +1 ' + got.join(' + +1 '), '#7dff7a'); } catch (e) {}
      try { panelDirty(); } catch (e) {}
      return;
     }
     const b4 = s ? s.chinos : null, r = B0.apply(this, arguments);   // the game's own repeat buy (gear), then the celly
     try { if (s && b4 != null && s.chinos < b4) { addCellys(k); L.buys.push([k, 'gear+celly']); } } catch (e) { fail('after', e); }
     return r;
    }
   } catch (e) { fail('buy', e); }
   return B0.apply(this, arguments);
  };
  for (const q of Object.keys(B0)) { try { B1[q] = B0[q]; } catch (e) {} }
  PANEL_ACT.v17buy = B1;
 }
})();
