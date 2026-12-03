/* v601neck.js - BAGGA LAX 1.6: RARE NECK SHOTS + THROAT GUARDS (whole game, OFFLINE modes only). Charlie approved.
 * NECK SHOT: about 1 in 300 shots on goal hits the goalie in the neck (rolled on the save: ~1 in 200 saves). A light
 *   "OOF - NECK SHOT" moment (cue + a short stagger, nothing graphic). Without a guard he is INJURED OUT: the backup goalie
 *   (or the CPU's next goalie) comes in for the rest of the game; in a season he also misses 1-2 more games through the
 *   game's own injury system (injAdd, 'NECK'). Never in online, ranked / Locker League, tutorial or practice games.
 * THROAT GUARD: new goalie gear in the same colours + rarities as the visors (SMOKE, MIRROR BLUE, RED, CLEAR = rare,
 *   GOLDEN = legendary). It sits in the COLLAR slot (the neck) so it draws on the goalie front + side through the normal
 *   gear bake, goalies only (gscGk). It REDUCES the injury chance, never to zero: common -40%, rare -60%, legendary -85%.
 *   When it saves him: "SAVED BY THE GUARD!". New items go in V17 like every item, so they are in the packs, the shop and
 *   the Live-Ops catalog the same way visors are. New ids only (throat_*); no storage keys or net messages changed.
 * Kill switch: window.__rl_no601neck = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601neck_loaded) return;
 Wn.__rl_v601neck_loaded = 1;
 const off = () => !!(Wn.__rl_no601neck || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, rolls: 0, neck: 0, saved: 0, out: 0, ev: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v601neck', w, e); } catch (x) {} };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const P_SAVE = 1 / 200;                       // per save ~= 1 in 300 shots on goal
 const RED = [.40, .60, .85];                  // common, rare, legendary
 const COLS = [['smoke', 'SMOKE', '#3b4048', 1], ['mirror', 'MIRROR BLUE', '#3fa6ff', 1], ['red', 'RED', '#ff3b3b', 1], ['clear', 'CLEAR', '#d8f4ff', 1], ['gold', 'GOLDEN', '#ffcc33', 2]];

 /* ---------- items ---------- */
 function addItems() {
  if (!Wn.V17 || !V17.BY || !Array.isArray(V17.I)) return false;
  for (const [k, n, c, rar] of COLS) {
   const id = 'throat_' + k;
   if (V17.BY[id]) continue;
   const it = { id: id, n: n + ' THROAT GUARD', sec: 'collar', slot: window.__rl_no605slot ? 'collar' : 'throat' /* 1.6 B8: own slot, worn with a collar */, rar: rar, art: 'collar', col: c, gscGk: true, throat601: RED[rar],
    eff: { conc: 0 }, d: 'GOALIES ONLY. HANGS UNDER HIS MASK. CUTS THE NECK-SHOT INJURY CHANCE BY ' + Math.round(RED[rar] * 100) + '% (NOTHING STOPS IT FULLY).' };
   V17.BY[id] = it; V17.I.push(it);
  }
  return true;
 }
 if (!addItems()) { let n = 0; const iv = setInterval(() => { if (addItems() || ++n > 40) clearInterval(iv); }, 500); }

 /* ---------- neck shots ---------- */
 function okGame(G) {
  if (!G || G.tutorial || G.practice || G.over || G.online || G.brave) return false;
  const m = G.meta || {};
  if (m.online || m.ll15 || m.ranked || m.rk15) return false;
  try { if (Wn.RLNET && (RLNET.inGame || RLNET.lobby)) return false; } catch (e) {}
  return true;
 }
 function guardOf(gk) {
  try {
   const gr = Wn.V17 && V17.gearOfP ? V17.gearOfP(gk.pl) : null;
   const it = gr && (gr.throat && V17.BY[gr.throat] || gr.collar && V17.BY[gr.collar]); // 1.6 B8: the guard's own slot (old saves: collar)
   return it && it.throat601 ? it : null;
  } catch (e) { return null; }
 }
 function cue(s, col) { try { addFx('cue', 0, 0, { s: s, col: col, life: 1.8 }); } catch (e) {} }
 function backupFor(G, side) {
  const lu = G.lu && G.lu[side]; if (!lu) return null;
  const tid = side === 0 ? G.user : G.opp;
  let ids = []; try { ids = teamRosterIds(tid, G.mode === 'season' ? 'season' : 'real') || []; } catch (e) { try { ids = T(tid).roster || []; } catch (x) {} }
  const out = new Set([lu.G].concat((G.neckOut601 || []).map(String)));
  return ids.find(id => { const p = PP(id); return p && p.pos === 'G' && !out.has(String(id)) && !(typeof injOf === 'function' && injOf(id)); }) || null;
 }
 function injure(G, gk) {
  const side = gk.team === 'G2' ? 0 : 1, lu = G.lu[side], pid = gk.pl && gk.pl.id;
  if (!pid) return;
  G.neckOut601 = (G.neckOut601 || []).concat([pid]);
  const games = Math.random() < .5 ? 1 : 2;
  if (G.mode === 'season' && typeof season !== 'undefined' && season && typeof injAdd === 'function') {
   try { injAdd(season, side === 0 ? G.user : G.opp, pid, { what: 'NECK', g: games, sev: 'OUT ' + games + ' GAME' + (games > 1 ? 'S' : '') }, true); } catch (e) { fail('injAdd', e); }
  }
  const b = backupFor(G, side);
  const name = (() => { try { return lastName(gk.pl); } catch (e) { return gk.pl.n || 'THE GOALIE'; } })();
  if (b) {
   lu.G = b; gk.pl = PP(b);
   cue(name + ' IS OUT - ' + (() => { try { return lastName(PP(b)); } catch (e) { return 'THE BACKUP'; } })() + ' IN GOAL', '#ff9a4a');
  } else cue(name + ' IS HURT - ' + (side === 0 ? 'A CPU GOALIE' : 'THE CPU') + ' FILLS IN', '#ff9a4a');
  LOG.out++; LOG.ev.push({ t: +(G.t || 0).toFixed(1), pid: pid, backup: b, games: G.mode === 'season' ? games : 0 });
 }
 try {
  const GS0 = Wn.goalieSave12;
  if (typeof GS0 === 'function') Wn.goalieSave12 = function (gk) {
   const r = GS0.apply(this, arguments);
   try {
    const G = G0();
    if (!off() && gk && gk.pl && okGame(G)) {
     LOG.rolls++;
     if (G.forceNeck601 || Math.random() < P_SAVE) {
      G.forceNeck601 = false; LOG.neck++;
      cue('OOF - NECK SHOT', '#ffe14d');
      gk.hitT0 = typeof menuT === 'number' ? menuT : 0;               // the short stagger the game already has
      const gd = guardOf(gk);
      if (gd && Math.random() < gd.throat601) {
       LOG.saved++;
       setTimeout(() => cue('SAVED BY THE GUARD!', '#7dff7a'), 700);
       try { addFx('txt', gk.x, gk.y - 34, { s: 'SAVED BY THE GUARD!', col: '#7dff7a', life: 1.4 }); } catch (e) {}
      } else setTimeout(() => { try { const G2 = G0(); if (G2 === G && !G.over) injure(G, gk); } catch (e) { fail('injure', e); } }, 900);
     }
    }
   } catch (e) { fail('roll', e); }
   return r;
  };
 } catch (e) { fail('wrap', e); }
 Wn.NECK601 = { on: () => !off(), LOG: LOG, RED: RED, guardOf: guardOf, okGame: okGame };
})();
