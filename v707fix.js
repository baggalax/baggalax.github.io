/* v707fix.js - BAGGA LAX 1.6.2 / 1.7 (Friday, Dec 15): GAMEPLAY + UI FIXES (Charlie's batch 2). Each part has its own kill.
 * 1) GROUND-BALL SPEED. Bug: CPU players sprint to ground balls and win them. Cause: v639 capped the CPU only in FOA; in
 *    every other mode a loose / chase ball could be chased with add-on speed steps (box skating, ride sprints, catch-up
 *    +20 %), and the field faceoff scrum (game.js) ran the clamp winner at 66 and the other man at 40. Fix: while the ball is loose (live / defense, field, box, FOA, faceoff scrums) every field player, both teams,
 *    moves at most at a ground-ball runner's top speed for his own SPEED rating (GB.user x spdMul, the user's own speed). A
 *    jump of more than 12 u in one frame (reset / placement) and dodges / knock-backs are not touched. Kill __rl_no707spd.
 *    BALL CARRIERS (Charlie, Dec 15: 'never speed up for any situation'): CPU carriers reached ~48-50 u/s vs ~29 for yours.
 *    Every carrier, CPU or yours, now moves at most at the user's carry speed: (PACE.run, +6 during the game's beat-your-man
 *    burst) x his SPEED. Dodges, jumps, bull, resets (> 12 u), knock-backs and goalies untouched. Kill __rl_no707car.
 * 2) SHORT STICK DRAWN AS A POLE. Bug (career, every mode): an offensive short stick who stayed back (did not cross) was
 *    drawn with a D pole while a D was over / subbed. Cause: game.js frame12 + v37s draw a FAR player as a pole when his role
 *    is 'D' (the game gives the men who stay back role 'D'), whatever stick he really carries. Fix (draw only): during the
 *    draw a far player with a real short-stick card gets role 'M' and gets his own role back right after. Subs, roles and
 *    the AI are untouched. Kill __rl_no707pole.
 * 3) POP-UPS IN LIVE PLAY. Bug: a pop-up showed right before a shot. Cause: DOM pop-ups (online pulse 'someone is online',
 *    tips, toasts, collect cards...) open on their own timers. Fix: while the ball is live (live / defense screen) those
 *    pop-ups are held hidden and shown at the next dead ball (faceoff, goal, pause, menu). Kill __rl_no707pop.
 * 4) ROUND BALL + BALL IN THE STICK. Bug: square 2 x 2 ball; sometimes no ball in the carrier's stick. Cause: ballDot drew a
 *    square; the depth sort drew the held ball BEFORE its carrier, whose sprite then covered it. Fix: ballDot draws a round
 *    ball on the finer canvas grid (1 / RR px cells), same size + outline; a held ball whose carrier is not drawn yet waits
 *    and is drawn right after him (every dodge, shot wind-up, pass, cradle frame). Kill __rl_no707ball.
 * 5) SCROLL JUMPS (PASS, YARD SALE, WINTER PASS). Cause: panel re-renders (panelDirty from many add-ons) rebuild the list;
 *    game.js only restores the first '.scroll' by id. Fix (the locker fix of v713, for these screens): every scrolling list
 *    of the panel keeps its position through a re-render, held until the list has grown back (stops on touch / wheel).
 *    Kill __rl_no707scroll.
 * 6) CARD TEAM INJURIES. Ask: injuries in card-team games (all modes, online too), players sit out N games, come back.
 *    Fix: in non-season games the game's own injury chance + severity (injuryRoll / INJ / injSevRoll) is rolled for YOUR
 *    card-team players; an injured card sits out that many of your card team's games (out for season = 6), then returns.
 *    Your card team's roster (lineups, the online team you send) leaves him out while at least 12 with a goalie remain.
 *    NEW key rl_ctinj707 = { id: { g, what } }. Kill __rl_no707inj.
 * 7) CARD TEAM ROSTER UP TO 28. Ask: optional roster spots up to 28 (17 is the normal roster). Fix (v33 untouched: it is
 *    loaded from index.html): the builder shows 28 rows (V33.ROSTER), AUTO FILL still fills 17; validate / saveTeam check the
 *    first 17 with v33's own rules (goalie first) and the extra 11 for ownership / duplicates, then the full list is saved.
 *    The minimum stays the game's (needs a goalie). Kill __rl_no707ct (read at load).
 * 8) LOCKED LOBBY GEAR SLOTS (Jonny, Dec 15): the padlock gave no reason (items17's tap line was the old 'START A SEASON'
 *    one, and v705's HOW TO GET bubble covered it). The real rule (game.js lobbyState): the slots unlock once the lobby has a
 *    team = after your first quick game (or a season / World Games). A tap on a locked slot now shows that as the game's menu line.
 *    Kill __rl_no707lock.
 * 9) 0 DIMES IN THE YARD SALE (Jonny, Dec 16): no hint how to get any. While you have 0 dimes the shop shows one line with
 *    the real earn rule (items17 gameOver: a WIN = +10, a loss 0; weeklies pay). Kill __rl_no707dime.
 * No ids, other storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.FIX707) return;
 const L = Wn.FIX707 = { err: [], n: {} };
 const fail = (w, e) => { try { if (L.err.length < 30) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); } catch (x) {} };
 const no = k => !!(Wn.__rl_v124gb || Wn['__rl_no707' + k]);
 const cnt = k => { L.n[k] = (L.n[k] | 0) + 1; };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 // wrap each game function ONCE (no re-wrap timer: two files re-wrapping each other grow the chain); the wrapper carries the
 // wrapped function's flags so other add-ons that check them do not wrap it again either
 const DONE = new Set();
 const mark = (n, o, w) => { for (const q in o) try { w[q] = o[q]; } catch (e) {} w.__f707 = 1; Wn[n] = w; DONE.add(n); };
 const isGk = p => !!(p && (p.gk || p.team === 'G' || p.team === 'G2' || p.role === 'G' || p.pl && p.pl.pos === 'G'));

 /* ---------- 1) ground-ball speed ---------- */
 const capOf = p => { let m = 1; try { m = spdMul(p); } catch (e) {} return (typeof GB !== 'undefined' ? GB.user : 28) * m; };
 const carCap = (p, G) => { let m = 1; try { m = spdMul(p); } catch (e) {} const run = typeof PACE !== 'undefined' ? PACE.run : 22; return (run + ((G.beatT > 0 || p.beatT > 0) ? 6 : 0)) * m; };
 const jumping = p => { try { const J = Wn.V609 && V609.J; return !!(J && J.on && (!J.c || J.c === p)); } catch (e) { return false; } };
 const bulling = () => { try { return !!(Wn.BTN617 && BTN617.bull && BTN617.bull.on && BTN617.bull.on()); } catch (e) { return false; } };
 function wrapStep() {
  const S0 = Wn.step; if (typeof S0 !== 'function' || DONE.has('step')) return;
  const S1 = function (dt) {
   L.calls = (L.calls | 0) + 1;
   const G = G0(); let pre = null;
   try {
    const b = G && G.ball, s = SCR();
    const scrum = s === 'faceoff' && G.fo && G.fo.phase === 'scrum';   // the field faceoff ground ball (game.js gave the clamp winner 66, the other 40)
    if (!no('spd') && b && (scrum || (b.state === 'loose' || b.state === 'chase') && (s === 'live' || s === 'defense')) && Array.isArray(G.players)) {
     pre = []; for (const p of G.players) if (p && !isGk(p) && !p.far) pre.push([p, p.x, p.y]);
    }
    // every ball carrier (CPU or yours) at the user's own carry speed: PACE.run (+6 for the game's beat-your-man burst) x SPEED
    if (!no('car') && !pre && b && b.state === 'held' && (s === 'live' || s === 'defense')) { const c = s === 'live' ? G.carrier : G.dcar; if (c && !isGk(c) && !c.far) pre = [[c, c.x, c.y, 1]]; }
   } catch (e) { fail('spd pre', e); }
   const r = S0.apply(this, arguments);
   try {
    if (pre && G === G0()) {
     const d0 = Math.max(1 / 240, Math.min(.05, +dt || 1 / 60));
     for (const [p, x0, y0, car] of pre) {
      if (car) { if ((G.carrier !== p && G.dcar !== p) || G.dodge || G.dodgeT > 0 || p.dodgeA || p.kb || p.down > 0 || p.stun > 0 || jumping(p) || bulling()) continue; }
      else if (G.carrier === p || p.dodgeA || p.kb || p.down > 0) continue;
      const dx = p.x - x0, dy = p.y - y0, d = Math.hypot(dx, dy), lim = (car ? carCap(p, G) : capOf(p)) * d0;
      if (d > 12 || d <= lim + .01) continue;          // a reset / placement, or already at normal speed
      p.x = x0 + dx / d * lim; p.y = y0 + dy / d * lim; cnt('spd');
     }
    }
   } catch (e) { fail('spd post', e); }
   return r;
  };
  mark('step', S0, S1);
 }
 setTimeout(wrapStep, 0); const iw1 = setInterval(() => { wrapStep(); if (DONE.has('step')) clearInterval(iw1); }, 1000);

 /* ---------- 2) far short stick drawn as a pole + 4) ball after its carrier ---------- */
 const isPoleP = p => !!(p && p.pl && (p.pl.pos === 'D' || p.pl.pos === 'LSM'));
 let pend = null, inner = 0, inPass = 0;
 const carrierOf = G => { const b = G && G.ball; if (!b || b.state !== 'held') return null; const s = SCR(); return s === 'live' ? G.carrier : s === 'defense' ? G.dcar : null; };
 function wrapDraw() {
  const R0 = Wn.render;
  if (typeof R0 === 'function' && !DONE.has('render')) {
   const R1 = function () {
    const G = G0(), sw = [];
    try { if (G && !no('pole')) for (const f of [].concat(G.farU || [], G.farC || [])) if (f && f.far && f.role === 'D' && f.pl && !isPoleP(f) && f.pl.pos !== 'G') { sw.push(f); f.role = 'M'; } } catch (e) { fail('pole', e); }
    pend = null;
    try { return R0.apply(this, arguments); }
    finally { for (const f of sw) f.role = 'D'; if (sw.length) cnt('pole'); pend = null; }
   };
   mark('render', R0, R1);
  }
  const P0 = Wn.drawPlayer12;
  if (typeof P0 === 'function' && !DONE.has('drawPlayer12')) {
   const P1 = function (p) {
    const r = P0.apply(this, arguments);
    try { p.__dn707 = Wn.__pkN600 | 0; if (pend && p === pend.c) { pend = null; inner++; try { Wn.drawBallNow(); cnt('late'); } finally { inner--; } } } catch (e) { fail('late', e); }
    return r;
   };
   mark('drawPlayer12', P0, P1);
  }
  // 4b) (Charlie, 1.6: 'ball is glitching in players sticks') a carrier drawn by another path (drawDodger: every dodge and
  //  every left-handed carrier) never released the waiting ball, so it showed every other frame. Now the wait only happens
  //  inside the players pass, any draw path of the carrier releases it, and the end of the pass always draws it.
  for (const fn of ['drawDodger', 'drawPlayer']) {
   const F0 = Wn[fn];
   if (typeof F0 === 'function' && !DONE.has(fn)) {
    const F1 = function (p) {
     const r = F0.apply(this, arguments);
     try { if (p) p.__dn707 = Wn.__pkN600 | 0; if (pend && p === pend.c) { pend = null; inner++; try { Wn.drawBallNow(); cnt('late'); } finally { inner--; } } } catch (e) { fail('late', e); }
     return r;
    };
    mark(fn, F0, F1);
   }
  }
  const DP0 = Wn.drawPlayers;
  if (typeof DP0 === 'function' && !DONE.has('drawPlayers')) {
   const DP1 = function () {
    inPass++;
    try { return DP0.apply(this, arguments); }
    finally {
     inPass--;
     if (!inPass && pend) { pend = null; inner++; try { Wn.drawBallNow(); cnt('flush'); } catch (e) { fail('flush', e); } finally { inner--; } }
    }
   };
   mark('drawPlayers', DP0, DP1);
  }
  const B0 = Wn.drawBallNow;
  if (typeof B0 === 'function' && !DONE.has('drawBallNow')) {
   const B1 = function () {
    try {
     if (!inner && !no('ball')) {
      const G = G0(), c = carrierOf(G);
      if (inPass && c && c.__dn707 !== (Wn.__pkN600 | 0)) { pend = { c: c }; return; }   // drawn right after him (players pass only)
     }
    } catch (e) { fail('ball', e); }
    return B0.apply(this, arguments);
   };
   mark('drawBallNow', B0, B1);
  }
  const D0 = Wn.ballDot;
  if (typeof D0 === 'function' && !DONE.has('ballDot')) {
   const disc = (cx, cy, r, s) => { for (let y = cy - r; y < cy + r - 1e-6; y += s) for (let x = cx - r; x < cx + r - 1e-6; x += s) { const mx = x + s / 2 - cx, my = y + s / 2 - cy; if (mx * mx + my * my <= r * r + 1e-6) g.fillRect(x, y, s, s); } };
   const D1 = function (x, y) {
    if (no('ball')) return D0.apply(this, arguments);
    try {
     x = Math.round(x); y = Math.round(y);
     const rr = Math.max(1, Math.min(5, typeof RR === 'number' ? RR : 2)), o = 1 / rr, cx = x + 1, cy = y + 1;
     if (rr < 2) return D0.apply(this, arguments);
     g.fillStyle = '#0b0b10'; disc(cx, cy, 1 + o, o);
     g.fillStyle = '#ffffff'; disc(cx, cy, 1, o);
     const G = G0(); if (G) { G.whiteBallFrames = (G.whiteBallFrames || 0) + 1; G.glowFrames = 0; }
     cnt('dot');
    } catch (e) { fail('dot', e); return D0.apply(this, arguments); }
   };
   mark('ballDot', D0, D1);
  }
 }
 setTimeout(wrapDraw, 0); const iw2 = setInterval(() => { wrapDraw(); if (['render', 'drawPlayer12', 'drawBallNow', 'ballDot', 'drawDodger', 'drawPlayer', 'drawPlayers'].every(n => DONE.has(n))) clearInterval(iw2); }, 1000);

 /* ---------- 3) pop-ups held during live play ---------- */
 const HOLD_IDS = ['og680pop', 'ob705tip', 'toast598', 'toast634', 'n35msg', 'na35msg', 'cf33msg', 'tp33msg', 'c27', 'tt27', 'x638news', 'vc494pop', 'fw37', 'c419', 'vets489pop', 'tb570pop', 'pop75', 'df2503', 'shop26'];
 const live = () => { const s = SCR(), G = G0(); if (!G || G.over || (s !== 'live' && s !== 'defense')) return false; try { if (paused) return false; } catch (e) {} const st = G.ball && G.ball.state; return st !== 'dead'; };
 function popTick() {
  if (no('pop')) { for (const e of D.querySelectorAll('[data-h707]')) { e.style.visibility = e.dataset.h707v || ''; e.style.pointerEvents = e.dataset.h707p || ''; delete e.dataset.h707; } return; }
  const on = live();
  for (const id of HOLD_IDS) {
   const e = D.getElementById(id); if (!e) continue;
   if (on && !e.dataset.h707) { e.dataset.h707 = '1'; e.dataset.h707v = e.style.visibility || ''; e.dataset.h707p = e.style.pointerEvents || ''; e.style.visibility = 'hidden'; e.style.pointerEvents = 'none'; cnt('held'); }
   else if (!on && e.dataset.h707) { e.style.visibility = e.dataset.h707v; e.style.pointerEvents = e.dataset.h707p; delete e.dataset.h707; delete e.dataset.h707v; delete e.dataset.h707p; cnt('shown'); }
  }
 }
 new MutationObserver(() => { try { popTick(); } catch (e) { fail('pop', e); } }).observe(D.body, { childList: true });
 setInterval(() => { try { popTick(); } catch (e) { fail('pop', e); } }, 200);

 /* ---------- 5) panel lists keep their scroll position ---------- */
 const KEEP_SCR = ['shop17', 'pass17', 'win601', 'bnd17', 'hw17', 'crew17', 'chal17', 'help17', 'cload17', 'hc17'];
 const HOLD = { until: 0, list: [] };
 ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(t => D.addEventListener(t, () => { HOLD.until = 0; }, { capture: true, passive: true }));
 const keyOf = (e, i) => e.id ? '#' + e.id : (e.className && String(e.className).split(' ')[0] || e.tagName) + ':' + i;
 function scrollers(root) { const out = []; if (!root) return out; if (root.scrollTop > 0) out.push(['@root', root.scrollTop]); let i = 0; for (const e of root.querySelectorAll('*')) { if (e.scrollHeight > e.clientHeight + 2 && e.scrollTop > 0) out.push([keyOf(e, i), e.scrollTop]); i++; } return out; }
 function findKey(root, k) { if (k === '@root') return root; let i = 0; for (const e of root.querySelectorAll('*')) { if (keyOf(e, i) === k) return e; i++; } return null; }
 function holdTick() {
  if (!HOLD.until || performance.now() > HOLD.until) { HOLD.until = 0; return; }
  try { const P = typeof panel !== 'undefined' ? panel : null; for (const [k, top] of HOLD.list) { const e = P && findKey(P, k); if (e && Math.abs(e.scrollTop - top) > 1 && e.scrollHeight - e.clientHeight >= top - 1) { e.scrollTop = top; cnt('keep'); } } } catch (e) { fail('hold', e); }
  requestAnimationFrame(holdTick);
 }
 function wrapSync() {
  const S0 = Wn.syncPanel; if (typeof S0 !== 'function' || DONE.has('syncPanel')) return;
  const S1 = function () {
   let keep = null, f0 = null;
   try { if (!no('scroll') && typeof panel !== 'undefined' && panel && KEEP_SCR.includes(panel.dataset.scr) && panel.dataset.scr === SCR()) { keep = scrollers(panel); f0 = panel.firstChild; } } catch (e) { fail('sync pre', e); }
   const r = S0.apply(this, arguments);
   try {
    if (keep && keep.length && panel.firstChild !== f0) {
     for (const [k, top] of keep) { const e = findKey(panel, k); if (e) e.scrollTop = top; }
     HOLD.list = keep; HOLD.until = performance.now() + 2500; requestAnimationFrame(holdTick);
    }
   } catch (e) { fail('sync post', e); }
   return r;
  };
  mark('syncPanel', S0, S1);
 }
 // the panel itself (yard sale / pass lists scroll the #panel): v35sc clears its scroll mode for a moment when a re-render is
 // shorter (pictures not loaded yet) and the list snaps to the top. The last position YOU scrolled to is kept and put back.
 const LAST = { scr: '', top: 0 }; let userT = 0;
 ['wheel', 'touchstart', 'touchmove', 'pointerdown'].forEach(t => D.addEventListener(t, () => { userT = performance.now(); }, { capture: true, passive: true }));
 function panelHook() {
  const P = D.getElementById('panel'); if (!P || P.__k707) return !!P; P.__k707 = 1;
  P.addEventListener('scroll', () => { try { if (HOLD.until) return; const t = P.scrollTop, sc = P.dataset.scr || ''; if (sc !== LAST.scr) { LAST.scr = sc; LAST.top = t; return; } if (t > 0 || LAST.top < 40) LAST.top = t; } catch (e) {} }, { passive: true });
  new MutationObserver(() => {
   try {
    if (no('scroll') || HOLD.until) return; const sc = P.dataset.scr || '';
    if (!KEEP_SCR.includes(sc) || sc !== LAST.scr || LAST.top <= 0) return;
    if (Math.abs(P.scrollTop - LAST.top) > 1) { HOLD.list = [['@root', LAST.top]]; HOLD.until = performance.now() + 2500; requestAnimationFrame(holdTick); cnt('pjump'); }
   } catch (e) { fail('pmo', e); }
  }).observe(P, { childList: true, attributes: true, attributeFilter: ['data-sc35'] });
  return true;
 }
 const iw5 = setInterval(() => { if (panelHook()) clearInterval(iw5); }, 500);
 void userT;
 setTimeout(wrapSync, 0); const iw3 = setInterval(() => { wrapSync(); if (DONE.has('syncPanel')) clearInterval(iw3); }, 1000);

 /* ---------- 6) card-team injuries ---------- */
 const KEY = 'rl_ctinj707';
 const INJ7 = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
 const putInj = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
 const myCT = tid => { try { return !!(tid && Wn.V33 && V33.getT && V33.getT(tid)); } catch (e) { return false; } };
 L.inj = INJ7;
 function wrapInj() {
  const I0 = Wn.injuryRoll;
  if (typeof I0 === 'function' && !DONE.has('injuryRoll')) {
   const I1 = function (kind, p) {
    const r = I0.apply(this, arguments);
    try {
     const G = G0();
     if (r || no('inj') || !G || G.mode === 'season' || G.tutorial || G.over || G.practice || !p || !p.pl || isGk(p) || !G.players.includes(p)) return r;
     const side = p.team === 'O' ? 0 : p.team === 'D' ? 1 : -1; if (side < 0) return r;
     const tid = side === 0 ? G.user : G.opp; if (!myCT(tid)) return r;
     G.inj707 = G.inj707 || [0, 0]; if (G.inj707[side] >= (INJ.perGame || 1)) return r;
     if (!(Math.random() < (INJ[kind] || .004) * (Wn.V17 && G.g17 && V17.injMul ? V17.injMul(p) : 1))) return r;
     const sev = injSevRoll(kind), o = INJ7(), g = sev.g >= 99 ? 6 : Math.max(1, sev.g | 0);
     o[p.pl.id] = { g: g, what: sev.what, t: Date.now() }; putInj(o); G.inj707[side]++; cnt('inj');
     try { addFx('txt', p.x, p.y - 26, { s: 'INJURED - OUT ' + g + (g > 1 ? ' GAMES' : ' GAME'), col: '#ff6a5a', life: 1.6 }); } catch (e) {}
    } catch (e) { fail('inj', e); }
    return r;
   };
   mark('injuryRoll', I0, I1);
  }
  const T0 = Wn.teamRosterIds;
  if (typeof T0 === 'function' && !DONE.has('teamRosterIds')) {
   const T1 = function (teamId, src) {
    const ids = T0.apply(this, arguments);
    try {
     if (no('inj') || src === 'season' || !Array.isArray(ids) || !myCT(teamId)) return ids;
     const o = INJ7(); if (!ids.some(id => o[id])) return ids;
     const ok = ids.filter(id => !o[id]), pp = id => { try { return PP(id); } catch (e) { return null; } };
     if (ok.length >= 12 && ok.some(id => (pp(id) || {}).pos === 'G')) return ok;
     return ids;   // not enough healthy cards: the team plays as it is
    } catch (e) { fail('roster', e); return ids; }
   };
   mark('teamRosterIds', T0, T1);
  }
  const N0 = Wn.newGame;
  if (typeof N0 === 'function' && !DONE.has('newGame')) {
   const N1 = function () { const r = N0.apply(this, arguments); try { const G = G0(); if (G) G.t707 = Date.now(); } catch (e) {} return r; };
   mark('newGame', N0, N1);
  }
 }
 setTimeout(wrapInj, 0); const iw4 = setInterval(() => { wrapInj(); if (['injuryRoll', 'teamRosterIds', 'newGame'].every(n => DONE.has(n))) clearInterval(iw4); }, 1000);
 // a finished game of your card team: each of its injured cards (hurt before this game) sits one game out
 setInterval(() => {
  try {
   const G = G0(); if (no('inj') || !G || !G.over || G.done707 || G.mode === 'season' || G.practice || G.tutorial) return;
   G.done707 = 1;
   const o = INJ7(); let back = [];
   for (const tid of [G.user, G.opp]) {
    if (!myCT(tid)) continue; const t = V33.getT(tid);
    for (const id of t.ids || []) { const e = o[id]; if (!e || e.t >= (G.t707 || 0) || e.done === G.t707) continue; e.done = G.t707; e.g--; if (e.g <= 0) { delete o[id]; back.push(id); } }
   }
   putInj(o);
   if (back.length) try { menuMsg = { s: back.length + ' CARD' + (back.length > 1 ? 'S' : '') + ' BACK FROM INJURY', t: 2.4 }; } catch (e) {}
  } catch (e) { fail('injend', e); }
 }, 1000);
 /* ---------- 7) card team roster up to 28 ---------- */
 function ct28() {
  const V = Wn.V33; if (!V || V.__f707 || no('ct') || typeof V.validate !== 'function' || typeof V.saveTeam !== 'function') return;
  V.__f707 = 1; const BASE = 17, MAXR = 28;
  // v620bct made ROSTER an accessor (box mode = box sizes): field mode only (where it answers 17) shows 28
  const d0 = Object.getOwnPropertyDescriptor(V, 'ROSTER') || { value: 17 }, rawR = () => d0.get ? d0.get.call(V) : d0.value;
  try { Object.defineProperty(V, 'ROSTER', { get: () => { const r = rawR(); return r === BASE ? MAXR : r; }, set: () => {}, configurable: true }); } catch (e) { fail('ROSTER', e); }
  const field = () => rawR() === BASE;
  const V0 = V.validate, S0 = V.saveTeam;
  const split = E => { const ids = (E.ids || []).filter(Boolean); if (!field() || ids.length <= BASE) return null; const pp = id => { try { return PP(id) || {}; } catch (e) { return {}; } };
   const gi = ids.findIndex(id => pp(id).pos === 'G'), first = ids.slice(0, BASE); if (gi >= BASE) first[BASE - 1] = ids[gi];
   return { first: first, all: ids }; };
  const extraWhy = (E, all) => { if (all.length > MAXR) return 'PICK UP TO ' + MAXR + ' PLAYERS'; if (new Set(all).size !== all.length) return 'PICK DIFFERENT PLAYERS'; try { const pool = new Set(V.eligible(E.kind, E.id)); if (all.some(id => !pool.has(id))) return 'ONE OF THOSE CARDS IS NOT YOURS / IS ON ANOTHER CARD TEAM'; } catch (e) {} return ''; };
  V.validate = function (E) { const sp = split(E); if (!sp) return V0.apply(this, arguments); return V0.call(this, Object.assign({}, E, { ids: sp.first })) || extraWhy(E, sp.all); };
  V.saveTeam = function (E) {
   const sp = split(E); if (!sp) return S0.apply(this, arguments);
   const why = extraWhy(E, sp.all); if (why) return { err: why };
   const r = S0.call(this, Object.assign({}, E, { ids: sp.first }));
   try { if (r && !r.err) { const id = r.id || (r.t && r.t.id) || E.id; const t = id ? V.getT(id) : null; const k = V.kindOf ? V.kindOf(id) : E.kind; if (t) { t.ids = sp.all; V.save(); V.reg(t, k || E.kind); cnt('ct28'); } } } catch (e) { fail('ct28', e); }
   return r;
  };
 }
 setTimeout(ct28, 0); setInterval(ct28, 2000);
 /* ---------- 8) locked lobby gear slots: the real unlock rule ---------- */
 function lockHook() {
  const H0 = Wn.hit; if (typeof H0 !== 'function' || DONE.has('hit')) return;
  const H1 = function (key, x, y, w, h, fn, label) {
   try {
    if (!no('lock') && typeof label === 'string' && /^GEAR /.test(label) && SCR() === 'menu' && typeof fn === 'function') {
     let locked = false; try { locked = !!lobbyState().locked; } catch (e) {}
     if (locked) { const f0 = fn; fn = function () { try { menuMsg = { s: 'PLAY A QUICK GAME TO UNLOCK GEAR', t: 2.4 }; cnt('locktap'); setTimeout(() => { try { const b = D.getElementById('ob705bub'); if (b && /HOW TO GET/.test(b.textContent)) b.style.display = 'none'; } catch (x) {} }, 0); } catch (e) { fail('locktap', e); } }; fn.direct = f0.direct; }
    }
   } catch (e) { fail('lock', e); }
   return H0.call(this, key, x, y, w, h, fn, label);
  };
  mark('hit', H0, H1);
 }
 setTimeout(lockHook, 0);
 /* ---------- 9) 0 dimes: how to earn them (yard sale) ---------- */
 setInterval(() => {
  try {
   const P = D.getElementById('panel'); if (!P) return;
   let n = -1; try { n = V17.ST().chinos | 0; } catch (e) {}
   const want = !no('dime') && P.dataset.scr === 'shop17' && P.style.display !== 'none' && n === 0;
   let el = P.querySelector('#dime707');
   if (want && !el) {
    el = D.createElement('div'); el.id = 'dime707';
    el.style.cssText = 'margin:2px 6px 4px;padding:3px 6px;background:#0f1c24;border-left:2px solid #ffe14d;color:#ffe14d;font:bold 10px/1.3 "Courier New",ui-monospace,monospace;text-transform:uppercase;flex:0 0 auto';
    el.textContent = 'EARN DIMES: WIN A GAME = +4, LOSE = +2. WEEKLY CHALLENGES PAY TOO.';
    const hd = P.querySelector('.hd'); if (hd && hd.parentNode) hd.parentNode.insertBefore(el, hd.nextSibling); else P.insertBefore(el, P.firstChild);
    cnt('dime');
   } else if (!want && el) el.remove();
  } catch (e) { fail('dime', e); }
 }, 400);
})();

/* v707fix 11) GEAR ON YOUR SEASON TEAM IN QUICK GAMES (Charlie, B29: 'I put items on a quick play team and none of them
 *  show in pregame or game'). Cause: in the quick lobby, when the quick team IS your season team, the gear slots / hero
 *  write and read the season store (ST.equip, v609gear / items17 drawHome rule), but V17.gameStart builds every quick
 *  game's gear from the quick-match store (ST.tequip[team] / mequip), which is empty for that team: the game, the VS /
 *  Get Ready heroes (they read game.g17) showed nothing. Fix: for that one call (quick / any non-season, offline game
 *  where your team is the season team and not a box / card team), gameStart reads the season store, the same one the
 *  lobby showed; the store is put back right after (synchronous, nothing saved). Kill __rl_no707sgear */
(function () {
 'use strict';
 const Wn = window;
 const LOG = Wn.FIX707SG = { n: 0, err: 0 };
 const tick = () => {
  try {
   if (!Wn.V17 || typeof V17.gameStart !== 'function' || V17.gameStart.__sg707) return;
   const GS0 = V17.gameStart;
   const GS1 = function (G) {
    let swap = null;
    try {
     let S = null; try { S = season; } catch (e) {}
     const online = !!(G && G.meta && G.meta.online);
     if (!Wn.__rl_no707sgear && !Wn.__rl_no2314 && G && !online && !G.tutorial && G.mode !== 'season' && G.mode !== 'world' && G.mode !== 'tutorial' && G.mode !== 'practice' &&
         !G.box601 && S && !S.online && S.team && S.team === G.user && !(typeof SZ_REG !== 'undefined' && SZ_REG[G.user]) && V17.ST) {
      const ST = V17.ST();
      if (ST && ST.equip && ST.tequip) { const has = Object.prototype.hasOwnProperty.call(ST.tequip, G.user); swap = { ST, has, v: ST.tequip[G.user] }; ST.tequip[G.user] = ST.equip; }
     }
    } catch (e) { LOG.err++; swap = null; }
    try { return GS0.apply(this, arguments); }
    finally {
     if (swap) { try { if (swap.has) swap.ST.tequip[G.user] = swap.v; else delete swap.ST.tequip[G.user]; LOG.n++; } catch (e) { LOG.err++; } }
    }
   };
   for (const q in GS0) try { GS1[q] = GS0[q]; } catch (e) {}
   GS1.__sg707 = 1; V17.gameStart = GS1;
  } catch (e) { LOG.err++; }
 };
 tick(); setInterval(tick, 1000);
})();

