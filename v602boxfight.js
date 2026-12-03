/* v602boxfight.js - BAGGA LAX 1.6 B5: BOX FIGHTS (GRAB PHASE + 5 MIN MAJORS) + BOX CHIRPS (box games only).
 * Charlie approved. Reuses the game's fight (fightStart / F29 arrow fight / fightDone); field fights are untouched.
 *  - GRAB: before a box fight starts both players spam GRAB (tap anywhere / the big GRAB button, 1.8 s) - two bars like the
 *    faceoff tap bars. The CPU taps at a rate from its STR. The winner grabs the other's jersey: a pixel fist on his collar
 *    for the first part of the fight.
 *  - ADVANTAGE (balanced, not an instant win): the grab winner's punches land more: in the arrow fight (F29) the CPU's
 *    reaction time is x1.28 when you won the grab, x0.80 when it did; the plain fight roll moves ~28 % toward the grab winner.
 *  - PENALTY: a 5-minute MAJOR for both fighters (scaled to the quarter like every box penalty: 15 min NLL quarter ->
 *    game quarter), served on the bench (the game's own sub takes his spot), even strength, NO ejection (a box fight does
 *    not add to the 3-penalty count). The HUD shows '5 MIN' + the scaled seconds.
 *  - ONLINE: box is offline-only in this build, so the grab never runs online; F29 keeps its own synced arrow fight. If box
 *    goes online, the grab result rides the F29 start (same seed) - not needed yet.
 *  - BOX CHIRPS: box-only lines (boards, cage, glass, the box, getting pinned) mixed into the bench + CHIRP button bubbles,
 *    same bubble (pop12) size and spot; text only (no new audio).
 * Kill switches: __rl_no602fight (grab + majors), __rl_no602chirp. No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXFIGHT602) return;
 const off = k => !!(Wn.__rl_v124gb || Wn['__rl_no602' + k]);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const box = G => !!(G && G.box601) && !G.online && !(Wn.RLNET && RLNET.inGame);
 const LOG = { err: 0, lastErr: null, grabs: [], majors: 0, chirps: 0, adv: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v602fight', w, e); } catch (x) {} };
 const cl = (v, a, b) => v < a ? a : v > b ? b : v;
 const str = pl => { try { return +(pl.r.str || 70); } catch (e) { return 70; } };
 const GRAB_T = 1.8;
 let GR = null;    // active grab

 function pairOf(G, fp) {   // the two fighters fightStart will pick (same rule, nearest pair)
  const sk = G.players.filter(p => p.pl && !p.gk && p.team !== 'G' && p.team !== 'G2');
  let a = fp.a && sk.includes(fp.a) ? fp.a : null, b = fp.b && sk.includes(fp.b) ? fp.b : null;
  if (!a || !b) {
   let best = null, bd = 1e9;
   for (const u of sk) for (const o of sk) if (u.team === 'O' && o.team === 'D') { const d = Math.hypot(u.x - o.x, u.y - o.y); if (d < bd) { bd = d; best = [u, o]; } }
   if (best) [a, b] = best;
  }
  if (a && a.team !== 'O') [a, b] = [b, a];
  return [a, b];
 }
 try {
  const FS0 = Wn.fightStart;
  if (typeof FS0 === 'function') Wn.fightStart = function (fp, afterKind) {
   const G = G0();
   try {
    if (box(G) && !off('fight') && !GR && fp && fp.kind !== 'brawl' && !G.tutorial) {
     const [u, c] = pairOf(G, fp);
     if (u && c) {
      const rate = cl(5.2 + (str(c.pl) - 60) / 9, 4, 9.5);       // CPU taps / s
      GR = { fp: fp, after: afterKind, t: 0, u: 0, c: 0, rate: rate, acc: 0, up: u, cp: c, scr: screen };
      try { SFX.whistle(); } catch (e) {}
      return true;
     }
    }
   } catch (e) { fail('grab', e); GR = null; }
   return FS0.apply(this, arguments);
  };
  Wn.__fs602 = FS0;
 } catch (e) { fail('wrapFS', e); }
 function finishGrab() {
  const g0 = GR; GR = null;
  const G = G0(); if (!G) return;
  const win = g0.u >= g0.c ? 0 : 1;   // ties go to the user (he tapped too)
  LOG.grabs.push([g0.u, g0.c, win]);
  const ok = Wn.__fs602.call(null, Object.assign({}, g0.fp, { a: g0.up, b: g0.cp }), g0.after);
  const sc = G.scene;
  if (!ok || !sc || sc.kind !== 'fight') return;
  sc.grab602 = { win: win, t0: sc.t };
  if (sc.f29) {
   let s = 0; try { s = rf(sc.pairs[0][1].pl, 'str'); } catch (e) {}
   const base = cl(.6 - .075 * s, .45, .75);
   Wn.__rl_f29cpu = +(win === 0 ? Math.min(.95, base * 1.28) : Math.max(.33, base * .8)).toFixed(3);
   sc.f29cpu602 = true; LOG.adv.push(['f29', win, Wn.__rl_f29cpu]);
  } else {
   const R = Math.random();
   if (sc.winSide !== win && R < .28) {
    sc.winSide = win;
    const pp = sc.pairs[0]; pp.winner = win === 0 ? pp[0] : pp[1]; pp.loser = win === 0 ? pp[1] : pp[0];
   }
   LOG.adv.push(['roll', win, sc.winSide]);
  }
  try { addFx('cue', 0, 0, { s: (win === 0 ? 'YOU' : 'THEY') + ' GOT THE GRAB!', col: win === 0 ? '#7dff7a' : '#ff9a8a', life: 1.2 }); } catch (e) {}
 }
 // taps during the grab
 const tap = e => {
  if (!GR) return;
  try { if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return; } catch (x) {}
  GR.u++; GR.flash = 1;
  try { e.preventDefault(); e.stopPropagation(); } catch (x) {}
 };
 Wn.addEventListener('touchstart', e => { if (GR) { for (let i = 0; i < e.changedTouches.length; i++) tap(e); } }, { capture: true, passive: false });
 Wn.addEventListener('pointerdown', tap, true);
 Wn.addEventListener('keydown', e => { if (GR && (e.key === ' ' || e.key === 'Enter' || /^[a-z]$/i.test(e.key))) tap(e); }, true);

 /* ---------- majors: 5 min, both fighters, served on the bench, no ejection ---------- */
 const r5 = x => Math.max(2, Math.round(x * 2) / 2);
 const majLen = G => Math.max(4, r5(+(G.qlen || 90) * 300 / 900));
 try {
  const FD0 = Wn.fightDone;
  if (typeof FD0 === 'function') Wn.fightDone = function (sc) {
   const G = G0();
   if (!box(G) || off('fight') || !sc || sc.brawl) return FD0.apply(this, arguments);
   const pc = Wn.penCountUp; Wn.penCountUp = function () { return false; };   // box fight: no ejection count
   let r;
   try { r = FD0.apply(this, arguments); } finally { Wn.penCountUp = pc; if (sc.f29cpu602) Wn.__rl_f29cpu = null; }
   try {
    const pp = sc.pairs && sc.pairs[0];
    G.box602maj = (G.box602maj || []).filter(m => m.left > 0);
    if (pp) for (const a of [pp[0], pp[1]]) if (a && a.pl) { G.box602maj.push({ pid: a.pl.id, side: a.side, left: majLen(G), n: (() => { try { return lastName(a.pl); } catch (e) { return ''; } })() }); LOG.majors++; }
    try { addFx('cue', 0, 0, { s: '5 MIN MAJORS - BOTH FIGHTERS TO THE BENCH', col: '#ffb14d', life: 1.8 }); } catch (e) {}
   } catch (e) { fail('maj', e); }
   return r;
  };
 } catch (e) { fail('wrapFD', e); }
 function majTick(G, dt) {
  const L = G.box602maj; if (!L || !L.length) return;
  const live = screen === 'live' || screen === 'defense';
  for (const m of L) if (m.left > 0 && live) m.left = Math.max(0, m.left - dt);
  // a man serving a major is never on the floor: the game's own sub takes his spot
  for (const p of G.players) {
   if (!p.pl) continue;
   const m = L.find(q => q.left > 0 && String(q.pid) === String(p.pl.id));
   if (!m) continue;
   let s = null; try { s = subFor(p.team === 'O' ? 0 : 1, p.pl.id); } catch (e) {}
   if (s && String(s) !== String(p.pl.id)) { try { p.pl = PP(s); } catch (e) {} }
  }
  G.box602maj = L.filter(m => m.left > 0);
 }

 /* ---------- step / draw ---------- */
 try {
  const S0 = Wn.step;
  Wn.step = function (dt) {
   const G = G0();
   if (GR && G) {          // the game waits while the grab plays
    try {
     GR.t += dt; GR.acc += dt * GR.rate * (.85 + Math.random() * .3);
     while (GR.acc >= 1) { GR.acc -= 1; GR.c++; }
     GR.flash = Math.max(0, (GR.flash || 0) - dt * 6);
     if (GR.t >= GRAB_T) finishGrab();
    } catch (e) { fail('grabTick', e); GR = null; }
    return;
   }
   const r = S0.apply(this, arguments);
   try { if (box(G) && G0() === G) majTick(G, dt || 1 / 60); } catch (e) { fail('maj', e); }
   return r;
  };
  const HUD0 = Wn.drawHUD;
  if (typeof HUD0 === 'function') Wn.drawHUD = function () {
   const r = HUD0.apply(this, arguments);
   try { const G = G0(); if (box(G)) { if (GR) drawGrab(); drawMaj(G); } } catch (e) { fail('hud', e); }
   return r;
  };
  const DS0 = Wn.drawScene;
  if (typeof DS0 === 'function') Wn.drawScene = function () {
   const r = DS0.apply(this, arguments);
   try { const G = G0(), sc = G && G.scene; if (sc && sc.grab602 && sc.kind === 'fight' && sc.t - sc.grab602.t0 < 2.4) drawFist(sc); } catch (e) { fail('fist', e); }
   return r;
  };
 } catch (e) { fail('wrap', e); }
 function bar(x, y, w, n, col, lab) {
  const k = cl(n / 14, 0, 1);
  rect(x - 1, y - 1, w + 2, 9, '#000'); rect(x, y, w, 7, '#1a2430'); rect(x, y, Math.round(w * k), 7, col);
  text(lab, x + 2, y + 1, 1, '#0b1a20');
  text(String(n), x + w + 4, y + 1, 1, '#ffffff');
 }
 function drawGrab() {
  const cx = Math.round(W / 2), y = 46;
  rect(cx - 82, y - 14, 164, 70, 'rgba(0,0,0,.72)');
  text('GRAB!', cx, y - 10, 2, '#ffe14d', 'center', '#000');
  text('TAP FAST - GET HIS JERSEY FIRST', cx, y + 2, 1, '#8fe3f0', 'center');
  bar(cx - 70, y + 12, 120, GR.u, '#7dff7a', 'YOU');
  bar(cx - 70, y + 24, 120, GR.c, '#ff6a5a', 'THEM');
  const bw = 60, bx = cx - bw / 2, by = y + 36, f = GR.flash || 0;
  rect(bx, by + 2, bw, 14, '#000'); rect(bx, by, bw, 14, f > .3 ? '#ffffff' : '#ffe14d');
  text('GRAB', cx, by + 4, 1, '#0b1a20', 'center');
  rect(cx - 70, y + 52, Math.round(140 * (1 - GR.t / GRAB_T)), 1, '#ffffff');
 }
 function drawMaj(G) {
  const L = (G.box602maj || []).filter(m => m.left > 0); if (!L.length) return;
  const sides = [L.filter(m => m.side === 0), L.filter(m => m.side === 1)];
  sides.forEach((ms, s) => {
   if (!ms.length) return;
   const m = ms[0], lab = '5 MIN ' + Math.ceil(m.left);
   const x = s === 0 ? Math.round(W / 2 - 34 - textW(lab)) : Math.round(W / 2 + 34);
   rect(x - 2, 18, textW(lab) + 4, 8, 'rgba(0,0,0,.6)');
   text(lab, x, 19, 1, '#ffb14d');
  });
 }
 function drawFist(sc) {
  const pp = sc.pairs[0]; if (!pp) return;
  const w = sc.grab602.win === 0 ? pp[0] : pp[1], l = w === pp[0] ? pp[1] : pp[0];
  const d = l.x > w.x ? -1 : 1, x = Math.round(l.x + d * 3), y = Math.round(l.y - 14);
  const kit = sc.grab602.win === 0 ? (game.uk || {}) : (game.ok || {});
  rect(x - 2, y - 2, 5, 5, '#0b1a20');              // fist outline
  rect(x - 1, y - 1, 3, 3, '#d9a066');              // fist
  px(x - 1 + (d < 0 ? 0 : 2), y - 1, '#b07a44');    // knuckle
  rect(x + d * 3 - 1, y - 1, 2, 3, kit.jersey || '#555');   // the bunched jersey collar in his hand
  rect(x - d * 4, y + 1, 3, 1, '#0b1a20');          // forearm line back to the grabber
 }

 /* ---------- box chirps ---------- */
 const LINES = ['WELCOME TO THE BOX, BUD', 'THE BOARDS SAY HELLO', 'PINNED! STAY THERE', 'HUG THE GLASS MUCH?', 'CAGE IS CLOSED, PAL', 'BOARDS 1, YOU 0',
  'NO ROOM IN HERE', 'GO BACK TO THE BIG FIELD', 'THE GLASS HAS MOVES', 'THAT CAGE IS 4 BY 4', 'PINNED LIKE A POSTER', 'SMALL BOX, SMALL GAME', 'THE BOX IS MY HOUSE', 'MIND THE DASHER'];
 let li = Math.floor(Math.random() * LINES.length);
 try {
  const V0 = Wn.voice12;
  if (typeof V0 === 'function') Wn.voice12 = function (pool, x, y) {
   const G = G0();
   try {
    if (box(G) && !off('chirp') && (pool === 'chirp' || pool === 'userChirp') && x != null && Math.random() < .45 && typeof pop12 === 'function') {
     li = (li + 1 + Math.floor(Math.random() * 3)) % LINES.length;
     pop12(LINES[li], x, y, '#ffffff', 1.7, true);
     G.voiceAt = vt(); LOG.chirps++;
     return 'box602';
    }
   } catch (e) { fail('chirp', e); }
   return V0.apply(this, arguments);
  };
 } catch (e) { fail('wrapChirp', e); }

 Wn.BOXFIGHT602 = { LOG: LOG, LINES: LINES, grab: () => GR, start: (fp) => Wn.fightStart(fp || { kind: 'scrap', why: 'hit' }, null) };
})();
