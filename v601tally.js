/* v601tally.js - BAGGA LAX 1.6 B1: JOHNNY TALLY, legacy card (mockup legacy_card.png, Charlie's pick 1 of 3).
 * New feature (no bug). LEGACY - TIER 100 - BOX: level 100 of the Winter Pass (v601winter.js).
 * Player LEG-4 'Johnny Tally' (attack, the all-time box scoring king - a parody, no real name), item leg_w601tally
 * (legacy, legendary, b2504 = never from packs). He joins your legacy players like the others (V20 ownedLeg reads any
 * owned item with leg20), so he subs into Quick Play / online lineups the same way.
 * SPECIAL MOVE - QUICK CHALK: catch + shoot in one motion, no cradle. A shot he takes within 0.7 s of CATCHING A PASS
 * leaves at least at an 85%-power speed (no wind-up needed) and the goalie reads it 0.08 s later. Same for the user and the
 * CPU (releaseShot and the CPU's dShoot both get it), same online and offline (the shot is the game's own shot).
 * Look: white helmet, blue jersey (legacy kit). No existing ids, storage keys or net messages change.
 * Kill switch: window.__rl_no601tally = true (before load); __rl_no601qc turns off only the move. */
(function () {
 'use strict';
 const Wn = window;
 const off = () => !!(Wn.__rl_no601tally || Wn.__rl_v124gb);
 if (off() || Wn.TALLY601 || typeof PLAYERS === 'undefined' || !Wn.V17 || !V17.BY) return;
 const PID = 'LEG-4', IID = 'leg_w601tally', WIN = .7;
 const LOG = { err: 0, lastErr: null, qc: 0, catches: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v601tally', w, e); } catch (x) {} };
 try {
  if (!PLAYERS[PID]) {
   const R = { spd: 86, pow: 90, acc: 99, fin: 99, stk: 97, str: 84, def: 38, gb: 80, fo: 20, sav: 0 };
   const p = { id: PID, n: 'Johnny Tally', pos: 'A', r: {}, real: false, team: 'LEG', leg: true, legTeam: null, box601: true, skin: 0, wnum: 10 };
   (typeof SKILLS !== 'undefined' ? SKILLS : Object.keys(R)).forEach(k => { p.r[k] = R[k] != null ? R[k] : 60; });
   p.ovr = typeof ovrOf === 'function' ? ovrOf(p) : 95;
   PLAYERS[PID] = p;
  }
  if (!V17.BY[IID]) {
   const it = { id: IID, n: 'JOHNNY TALLY', sec: 'legacy', rar: 2, art: 'legacy', col: '#f0c090', leg20: PID, b2504: 1, w601: 1,
    d: 'LEGACY - TIER 100 - BOX. THE ALL-TIME BOX SCORING KING. SPECIAL MOVE: QUICK CHALK - CATCH + SHOOT IN ONE MOTION, NO CRADLE (A SHOT RIGHT OFF A CATCH IS FULL SPEED AND HARDER TO READ). WINTER PASS LEVEL 100.' };
   V17.BY[IID] = it; V17.I.push(it);
  }
  if (Wn.WINTER601 && WINTER601.WID) { if (!WINTER601.WID.l.includes(IID)) { /* level 100 only - not a gift-slot item */ } }
 } catch (e) { fail('def', e); }
 // legacy look: white helmet, blue jersey (cards22's legacy kit table is internal; the card kit hook asks kitOf first)
 try {
  if (Wn.V22 && typeof V22.kitOf === 'function') {
   const K0 = V22.kitOf;
   V22.kitOf = function (pid) { if (pid === PID && !off()) return { jersey: '#2a55d8', trim: '#ffffff', helm: '#f4f4f4', shorts: '#2a55d8' }; return K0.apply(this, arguments); };
  }
 } catch (e) { fail('kit', e); }

 /* ---------- QUICK CHALK ---------- */
 const isT = c => !!(c && c.pl && c.pl.id === PID);
 const qOn = () => !off() && !Wn.__rl_no601qc;
 let lastState = null, passT = -9, lastHold = null;
 function watch() {
  try {
   const G = typeof game !== 'undefined' ? game : null, b = G && G.ball;
   if (b) {
    const t = typeof menuT === 'number' ? menuT : performance.now() / 1000;
    if (b.state === 'pass') passT = t;
    for (const c of [G.carrier, G.dcar]) {
     if (isT(c) && c !== lastHold && b.state === 'held' && t - passT < 1.6) { c._qc601 = t; LOG.catches++; }   // he just CAUGHT a pass
    }
    lastHold = G.carrier || G.dcar || null;
    lastState = b.state;
   }
  } catch (e) {}
  requestAnimationFrame(watch);
 }
 requestAnimationFrame(watch);
 const fresh = c => isT(c) && c._qc601 != null && ((typeof menuT === 'number' ? menuT : 0) - c._qc601) < WIN;
 function boost(c, gk) {
  const G = game, b = G && G.ball;
  if (!b || b.state !== 'shot' || b.shooter !== c) return;
  const sp = Math.hypot(b.vx, b.vy), want = (140 + 300 * .85) * (1 + .12 * (typeof pr === 'function' ? pr(c, 'pow') : 0));
  if (sp > 0 && sp < want) { const k = want / sp; b.vx *= k; b.vy *= k; }
  if (gk && typeof gk.react === 'number') gk.react += .08;
  c._qc601 = null;
  LOG.qc++;
  try { addFx('txt', c.x, c.y - 26, { s: 'QUICK CHALK!', col: '#ffe14d', life: .9 }); } catch (e) {}
 }
 try {
  const RS0 = Wn.releaseShot;
  if (typeof RS0 === 'function') Wn.releaseShot = function () {
   const c = game && game.carrier, q = qOn() && fresh(c);
   const r = RS0.apply(this, arguments);
   if (q) try { boost(c, game.goalie); } catch (e) { fail('rs', e); }
   return r;
  };
  const DS0 = Wn.dShoot;
  if (typeof DS0 === 'function') Wn.dShoot = function (c) {
   const q = qOn() && fresh(c);
   const r = DS0.apply(this, arguments);
   if (q) try { boost(c, game.gk2); } catch (e) { fail('ds', e); }
   return r;
  };
 } catch (e) { fail('wrap', e); }
 try {   // a pass thrown (by the user or the CPU) starts the catch window
  for (const fn of ['throwPass', 'dPassTo']) {
   const f0 = Wn[fn];
   if (typeof f0 === 'function') Wn[fn] = function () { try { passT = typeof menuT === 'number' ? menuT : performance.now() / 1000; } catch (e) {} return f0.apply(this, arguments); };
  }
 } catch (e) { fail('wrapPass', e); }
 Wn.TALLY601 = { on: () => !off(), PID, IID, LOG, fresh };
})();
