/* v601ribs.js - BAGGA LAX 1.6 B4: RIB PADS (SPARE RIBS PADS / BBQ RIBS PADS) - worn under the jersey + BROKEN RIBS.
 * Charlie:
 *  - Names end in PADS: "SPARE RIBS PADS", "BBQ RIBS PADS" (ids chest_w601spare / chest_w601bbq unchanged). Locker, shop,
 *    pass, Live-Ops catalog and popups all read the item's name, so it is renamed once at load.
 *  - Equipped they do NOT change the look at all (under the jersey): v601winter drew white / black bands over the jersey
 *    (rib601 frame variants). Cause: the item flag rib601. Fix: the flag is cleared, so no pose, lobby or game frame ever
 *    gets the bands; the locker icon stays.
 *  - Function: BROKEN RIBS, a new light hit injury (the game had none: its hit list is stinger / bell rung / concussion /
 *    shoulder / collarbone). Same pattern as the neck shot: OFFLINE games only (never online, ranked, Locker League,
 *    tutorial or practice), rare (about 1 in 250 big hits), field and box. Hurt = he is out for the rest of the game
 *    (the game's own sub) and, in a season, misses 1-2 more games through the game's own injury list (injAdd).
 *    Rib pads cut the chance by rarity like the throat guards: common -40%, rare -60%, legendary -85%, never to zero.
 *    When they save him: "PROTECTED BY RIB PADS!".
 * No storage keys or net messages change. Kill switch: window.__rl_no601ribs = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.RIBS601) return;
 const off = () => !!(Wn.__rl_no601ribs || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, rolls: 0, hits: 0, saved: 0, out: 0, ev: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601ribs', w, e); } catch (x) {} };
 const P_HIT = 1 / 250, RED = [.40, .60, .85];
 const NAMES = { chest_w601spare: ['SPARE RIBS PADS', 'WINTER PASS. WHITE RIB PADS, WORN UNDER THE JERSEY (THEY DON\'T SHOW). CUT THE BROKEN RIBS CHANCE FROM BIG HITS BY 60% (NOTHING STOPS IT FULLY). OFFLINE GAMES.'],
  chest_w601bbq: ['BBQ RIBS PADS', 'WINTER PASS. BLACK RIB PADS, WORN UNDER THE JERSEY (THEY DON\'T SHOW). CUT THE BROKEN RIBS CHANCE FROM BIG HITS BY 60% (NOTHING STOPS IT FULLY). OFFLINE GAMES.'] };
 function items() {
  if (!Wn.V17 || !V17.BY || !V17.BY.chest_w601spare) return false;
  for (const id in NAMES) { const it = V17.BY[id]; if (!it) continue; it.n = NAMES[id][0]; it.d = NAMES[id][1]; it.rib601b4 = RED[it.rar | 0]; it.rib601 = ''; }
  try { if (Wn.V17.iconUrl) {} } catch (e) {}
  return true;
 }
 const G0 = () => { try { return game; } catch (e) { return null; } };
 function okGame(G) {
  if (Wn.NECK601 && NECK601.okGame) return NECK601.okGame(G);
  if (!G || G.tutorial || G.practice || G.over || G.online) return false;
  const m = G.meta || {}; return !(m.online || m.ll15 || m.ranked || m.rk15);
 }
 function padOf(p) { try { const gr = V17.gearOfP(p.pl); const it = gr && (gr.pads && V17.BY[gr.pads] || gr.chest && V17.BY[gr.chest]); return it && it.rib601b4 ? it : null; /* 1.6 B9: rib pads live in the pads key (v609slots) */ } catch (e) { return null; } }
 function cue(s, col) { try { addFx('cue', 0, 0, { s: s, col: col, life: 1.8 }); } catch (e) {} }
 function hurt(G, p) {
  const side = p.team === 'O' ? 0 : 1, teamId = side === 0 ? G.user : G.opp, who = p.pl;
  G.rib601n = G.rib601n || [0, 0]; G.rib601n[side]++;
  const games = Math.random() < .5 ? 1 : 2;
  if (G.mode === 'season' && typeof season !== 'undefined' && season && typeof injAdd === 'function') {
   try { injAdd(season, teamId, who.id, { what: 'BROKEN RIBS', g: games, sev: 'OUT ' + games + ' GAME' + (games > 1 ? 'S' : '') }, true); LS.set('season', season); } catch (e) { fail('injAdd', e); }
  }
  let sub = null; try { sub = typeof subFor === 'function' ? subFor(side, who.id) : null; } catch (e) {}
  const nm = (() => { try { return lastName(who); } catch (e) { return who.n || 'HE'; } })();
  if (sub) { try { p.pl = PP(sub); } catch (e) {} }
  p.stun = Math.max(p.stun || 0, .6);
  cue('BROKEN RIBS - ' + nm + ' IS OUT', '#ff9a4a');
  LOG.out++; LOG.ev.push({ t: +(G.t || 0).toFixed(1), pid: who.id, sub, games: G.mode === 'season' ? games : 0 });
 }
 function roll(kind, p) {
  const G = G0();
  if (off() || !(kind === 'hit' || kind === 'cpuHit') || !p || !p.pl || p.gk || p.team === 'G' || p.team === 'G2' || !okGame(G)) return;
  if (typeof isKeeper === 'function' && isKeeper(p)) return;
  if (G.rib601n && G.rib601n[p.team === 'O' ? 0 : 1] >= 1) return;     // at most one per team per game
  LOG.rolls++;
  if (!(G.forceRib601 || Math.random() < P_HIT)) return;
  G.forceRib601 = false; LOG.hits++;
  const pad = padOf(p);
  if (pad && Math.random() < pad.rib601b4) {
   LOG.saved++;
   cue('PROTECTED BY RIB PADS!', '#7dff7a');
   try { addFx('txt', p.x, p.y - 30, { s: 'PROTECTED BY RIB PADS!', col: '#7dff7a', life: 1.4 }); } catch (e) {}
   return;
  }
  setTimeout(() => { try { const G2 = G0(); if (G2 === G && !G.over) hurt(G, p); } catch (e) { fail('hurt', e); } }, 500);
 }
 try {
  const IR0 = Wn.injuryRoll;
  if (typeof IR0 === 'function') Wn.injuryRoll = function (kind, p) {
   const r = IR0.apply(this, arguments);
   try { if (!r) roll(kind, p); } catch (e) { fail('roll', e); }
   return r;
  };
 } catch (e) { fail('wrap', e); }
 if (!items()) { let n = 0; const iv = setInterval(() => { if (items() || ++n > 40) clearInterval(iv); }, 250); }
 Wn.RIBS601 = { LOG, RED, P_HIT, padOf };
})();
