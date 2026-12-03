/* v601boxplay.js - BAGGA LAX 1.6 B1: BOX LAX GAME RULES + 5-A-SIDE FACEOFF + PLAYS FOR 5 (box games only)
 * New box features (no bug):
 *  - RULES: a 'BOX' league in the 1.5 rules system (v599rules): NLL 30 s shot clock = the game's 20 s shot clock (every
 *    league scales its real clock to 20), so 1 real s = 0.667 game s; 10 s backcourt = the clear count (8 s floor, same
 *    human-on-a-phone minimum as the other leagues), shot-clock reset 20, crease 6, minors 2 min = 46 s, majors 5 min,
 *    PLL-style timeouts, sudden-death OT. The faceoff clock rule is off (box has none).
 *  - FACEOFF: all 5 skaters a side on the floor: the center + 2 wings (the game's faceoff) + 2 more each, set outside the
 *    center circle (defenders back, forwards up). Penalties still take a man off.
 *  - PLAYS FOR 5: your saved plays (drawn on the field) run in box squeezed to the rink (x scaled like the rink, y the
 *    same); the 6th player's routes are skipped (there is no 6th skater).
 * Kill switch: window.__rl_no601bp = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601bp_loaded) return;
 Wn.__rl_v601bp_loaded = 1;
 const off = () => !!(Wn.__rl_no601bp || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, rules: 0, foAdd: 0, plays: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v601bp', w, e); } catch (x) {} };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const isBox = G => !!(G && G.box601) && !off();

 /* ---------- rules ---------- */
 function boxRules() {
  const R = Wn.RULES599; if (!R || !R.P) return null;
  if (!R.P.BOX) {
   const ratio = 20 / 30, r5 = x => Math.max(2, Math.round(x * 2) / 2);
   const pll = R.P.PLL || {};
   R.P.BOX = { id: 'BOX', ratio: ratio, shot: 20, foClock: null, reset: 20, clear: Math.max(8, r5(10 * ratio)), crease: 6,
    pen: { tech: 23, p1: 46, p2: 46, p3: 115 }, ot: 1, rebP: .38, tipP: .06, to: pll.to ? JSON.parse(JSON.stringify(pll.to)) : undefined };
  }
  return R.P.BOX;
 }
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, userHome, meta) {
   const r = NG0.apply(this, arguments);
   try {
    const G = G0();
    if (isBox(G)) { const B = boxRules(); if (B) { G.rules = Object.assign({}, B, { pen: Object.assign({}, B.pen) }); LOG.rules++; } }
   } catch (e) { fail('rules', e); }
   return r;
  };
 } catch (e) { fail('wrapNG', e); }

 /* ---------- 5-a-side faceoff ---------- */
 try {
  const SF0 = Wn.startFaceoff;
  if (typeof SF0 === 'function') Wn.startFaceoff = function () {
   const r = SF0.apply(this, arguments);
   try {
    const G = G0();
    if (isBox(G) && Array.isArray(G.players)) {
     const L0 = G.lu[0], L1 = G.lu[1], used = new Set(G.players.map(p => p.pl && p.pl.id));
     const pick = (L, keys) => { for (const k of keys) for (const id of [].concat(L[k] || [])) if (id && !used.has(id)) { used.add(id); return PP(id); } return null; };
     const sk = t => G.players.filter(p => p.team === t && p.role !== 'g' && p.role !== 'g2' && p.team !== 'G' && p.team !== 'G2').length;
     const pen = s => !!(G.pen && !G.pen.over && G.pen.side === s);
     const add = (team, x, y, pl, role) => { const p = mkPlayer(team, G.players.length, x, y); p.role = role; p.pl = pl; p.box601fo = 1; G.players.push(p); LOG.foAdd++; };
     const spots = { O: [[MIDX - 34, CY + 14, 'D'], [MIDX + 26, CY + 42, 'A']], D: [[MIDX + 34, CY + 14, 'D'], [MIDX - 26, CY + 42, 'A']] };   // below the FACEOFF banner
     for (const team of ['O', 'D']) {
      const cap = 5 - (pen(team === 'O' ? 'U' : 'C') ? 1 : 0), L = team === 'O' ? L0 : L1;
      for (const [x, y, kind] of spots[team]) {
       if (sk(team) >= cap) break;
       const pl = kind === 'D' ? pick(L, ['D', 'SSDM', 'M']) : pick(L, ['A', 'M']);
       if (pl) add(team, x, y, pl, 'box2');
      }
     }
    }
   } catch (e) { fail('fo', e); }
   return r;
  };
 } catch (e) { fail('wrapFO', e); }

 /* ---------- plays for 5: field-drawn plays squeezed to the rink ---------- */
 const SQ = new Map();
 function squeeze(pl) {
  const k = Wn.RINK601 && RINK601.k ? RINK601.k() : 1;
  if (!pl || k === 1) return pl;
  const key = pl.id + '|' + k; if (SQ.has(key)) return SQ.get(key);
  const c = JSON.parse(JSON.stringify(pl)), sx = x => typeof x === 'number' ? Math.round(x * k * 10) / 10 : x;
  if (Array.isArray(c.start)) c.start = c.start.map(q => [sx(q[0]), q[1]]);
  for (const s of c.steps || []) if (typeof s.x === 'number') s.x = sx(s.x);
  const pd = c.pd42;
  if (pd) {
   for (const st of pd.stages || []) for (const i in st) st[i] = (st[i] || []).map(q => [q[0], sx(q[1]), q[2]]);
   if (pd.play && Array.isArray(pd.play.frames)) pd.play.frames = pd.play.frames.map(f => [f[0], (f[1] || []).map(q => [sx(q[0]), q[1]]), f[2], f[3] ? [sx(f[3][0]), f[3][1]] : f[3]]);
  }
  c.box601 = 1; SQ.set(key, c); LOG.plays++;
  return c;
 }
 try {
  const PB0 = Wn.playById;
  if (typeof PB0 === 'function') Wn.playById = function () {
   const p = PB0.apply(this, arguments);
   try { const G = G0(); if (isBox(G) && typeof screen !== 'undefined' && (screen === 'live' || screen === 'defense')) return squeeze(p); } catch (e) { fail('play', e); }
   return p;
  };
 } catch (e) { fail('wrapPlay', e); }

 Wn.BOXPLAY601 = { on: () => !off(), LOG: LOG, rules: boxRules, squeeze: squeeze };
})();
