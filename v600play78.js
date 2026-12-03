/* v600play78.js - BAGGA LAX B78: PLAYS RUN EXACTLY AS DRAWN + PLAYMAKER PICKS
 * Bug 1 (plays): a Play Designer play (stages) did not run as drawn in games. Each guy ran his own moves one after the
 *   other on "arrived at the spot" (game.js playTick routes), so a guy with a short stage-1 run started his stage-2 run
 *   while the others were still on stage 1; V27 pages used to hold a stage until the carrier + the pass were done, then
 *   v599 turned that hold off, so stages were not in sync at all.
 *   Fix: a play made in the Play Designer (pl.pd42) runs on ONE clock from RUN: every guy is sent to the spot the drawing
 *   has him at that moment (pd42.play.frames = the recorded run; else the stage paths), so everyone in a stage moves at
 *   the same time and the next stage starts when the stage's own time is over. Nothing waits for the guy you control:
 *   AI teammates keep running the drawing even when you go somewhere else. Route progress (R.ri) follows the clock too,
 *   so the PASS / SHOOT prompts come on time. The clock pauses only while the ball is loose (the play is paused then
 *   anyway). Old-editor plays and built-ins (no stages) run exactly as before.
 * Bug 2 (picks): the Play Designer had no way to draw a pick.
 *   Fix: PICK button in a stage. Tap PICK (or hold a guy first, then PICK), tap the picker, then tap the teammate he picks
 *   for (they light up). Tapping empty space cancels. Same pair again = pick removed. UNDO removes the last pick. A pick is
 *   drawn as a yellow line picker -> teammate (editor, preview and on the field). In games the picker runs to that
 *   teammate's defender during that stage, plants on the side the teammate is going, and a defender who runs into him is
 *   held up ("PICKED!"). Saved with the play (pl.pd42.pk78 - ADDED field; older builds ignore it).
 * Online: the phone with the ball runs its own play (v558) through the same playTick, so online = offline; positions sync
 *   as usual. No protocol, ids or storage keys changed.
 * Kill switches: window.__rl_no78play (old play timing), window.__rl_no78pick (no PICK button / no picks in games).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v78play_loaded) return;
 Wn.__rl_v78play_loaded = 1;
 const offPlay = () => !!(Wn.__rl_no78play || Wn.__rl_v124gb);
 const offPick = () => !!(Wn.__rl_no78pick || Wn.__rl_v124gb);
 const LOG = { runs: 0, ticks: 0, picks: 0, hits: 0, lag: 0, lagN: 0, err: 0, lastErr: null, ev: [] };
 const lg = o => { LOG.ev.push(o); if (LOG.ev.length > 80) LOG.ev.shift(); };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v78', w, e); } catch (x) {} };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const PICK_MIN = 1.5, Y = '#ffe14d';

 /* ---------------- timeline from a saved play ---------------- */
 const pend = p => p[p.length - 1];
 function atPath(path, t) {
  if (!path || !path.length) return null;
  if (t <= path[0][0]) return [path[0][1], path[0][2]];
  const L = pend(path); if (t >= L[0]) return [L[1], L[2]];
  let lo = 0, hi = path.length - 1;
  while (hi - lo > 1) { const m = lo + hi >> 1; if (path[m][0] <= t) lo = m; else hi = m; }
  const a = path[lo], b = path[hi], f = (t - a[0]) / (b[0] - a[0] || 1);
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
 }
 function stageDur(st) { let m = 0; for (const k in st) { const p = st[k]; if (p && p.length) m = Math.max(m, pend(p)[0]); } return m; }
 function usedStages(stages) { let k = stages.length; while (k > 0 && !Object.keys(stages[k - 1] || {}).length) k--; return k; }
 function build(pl) {
  const pd = pl && pl.pd42;
  if (!pd || !Array.isArray(pd.stages) || !Array.isArray(pl.start)) return null;
  const n = usedStages(pd.stages), S = []; let s = 0;
  for (let k = 0; k < n; k++) { S.push(s); s += stageDur(pd.stages[k]); }
  const F = pd.play && Array.isArray(pd.play.frames) && pd.play.frames.length > 1 ? pd.play.frames : null;
  const total = Math.max(s, F ? pend(F)[0] : 0);
  function stagePos(i, T) {
   let pos = pl.start[i] ? pl.start[i].slice() : null, t0 = 0;
   for (let k = 0; k < n; k++) { const st = pd.stages[k], p = st[i]; if (p && p.length) { if (T < t0) return pos; pos = atPath(p, T - t0); } t0 += stageDur(st); }
   return pos;
  }
  function posAt(i, T) {
   if (F) {
    let lo = 0, hi = F.length - 1;
    if (T <= F[0][0]) hi = 0; else if (T >= F[hi][0]) lo = hi; else while (hi - lo > 1) { const m = lo + hi >> 1; if (F[m][0] <= T) lo = m; else hi = m; }
    const a = F[lo][1][i], b = F[hi][1][i]; if (!a || !b) return stagePos(i, T);
    const f = hi === lo ? 0 : (T - F[lo][0]) / (F[hi][0] - F[lo][0] || 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
   }
   return stagePos(i, T);
  }
  const win = k => { // stage k (1-based) time window
   const t0 = k <= n ? S[k - 1] : s + (k - n - 1) * PICK_MIN, d = k <= n ? stageDur(pd.stages[k - 1]) : 0;
   return [t0, t0 + Math.max(PICK_MIN, d)];
  };
  const picks = (Array.isArray(pd.pk78) ? pd.pk78 : []).filter(q => q && q.p !== q.on && pl.start[q.p] && pl.start[q.on] && q.k >= 1).map(q => ({ k: q.k, p: q.p, on: q.on, w: win(q.k) }));
  return { n: n, S: S, total: Math.max(total, ...picks.map(q => q.w[1]), 0), posAt: posAt, picks: picks, frames: !!F };
 }
 // time each route segment (from playPlan) is reached on the clock
 function segTimes(TL, routes) {
  return routes.map((route, i) => {
   const out = []; let t = 0;
   for (const seg of route) {
    let hit = null;
    for (; t <= TL.total + 1e-6; t += .05) { const q = TL.posAt(i, t); if (q && Math.hypot(q[0] - seg.x, q[1] - seg.y) <= 2.2) { hit = t; break; } }
    if (hit == null) { hit = TL.total; t = TL.total; }
    out.push(hit);
   }
   return out;
  });
 }

 /* ---------------- in-game runner ---------------- */
 function defOf(G, tm) {
  let best = null, bd = 1e9;
  for (const d of G.players) {
   if (d.team === tm.team || d.gk || d.down > 0) continue;
   if (d.mark === tm) return d;
   const dd = Math.hypot(d.x - tm.x, d.y - tm.y); if (dd < bd) { bd = dd; best = d; }
  }
  return best;
 }
 function pre(G, R, dt) {
  if (!R.tl78) {
   R.tl78 = build(R.pl) || false;
   if (R.tl78) { R.c78 = 0; LOG.runs++; lg({ ev: 'run', name: R.pl.name, n: R.tl78.n, T: +R.tl78.total.toFixed(2), picks: R.tl78.picks.length, frames: R.tl78.frames }); }
  }
  const TL = R.tl78; if (!TL) return null;
  if (!(typeof ballLive === 'function' && ballLive())) R.c78 += dt;
  if (!R.plan && typeof playPlan === 'function') R.plan = playPlan(R.pl);
  if (R.plan && !R.st78) R.st78 = segTimes(TL, R.plan.routes);
  if (R.plan && R.st78) {
   R.ri = R.ri || R.plan.routes.map(() => 0);
   R.pst = R.pst || R.plan.routes.map(() => 0);
   R.st78.forEach((ts, i) => {
    let k = 0; while (k < ts.length && ts[k] <= R.c78) k++;
    const p = R.map[i];
    R.ri[i] = Math.max(R.ri[i] || 0, k, p && G.players.includes(p) ? 0 : ts.length);
    if (p && p !== G.carrier) R.pst[i] = 0; // the old "took too long" skip never fires: the clock moves him
   });
  }
  return TL;
 }
 function post(G, R, TL, dt) {
  if (typeof ballLive === 'function' && ballLive()) return;
  const T = R.c78, act = {};
  if (!offPick()) for (const q of TL.picks) if (T >= q.w[0] && T < q.w[1]) act[q.p] = q;
  R.pk78on = [];
  R.map.forEach((p, i) => {
   if (!p || !G.players.includes(p) || p.down > 0) return;
   const isCar = p === G.carrier;
   if (isCar) {
    if (R.auto && !R.userTook && !G.run) {
     const q = TL.posAt(i, Math.min(T + .3, TL.total));
     if (q) { const w = typeof aroundCage === 'function' ? aroundCage(p, q[0], q[1]) : q; G.pAuto = [w[0], w[1], 0]; }
    }
    return;
   }
   const pk = act[i];
   if (pk) {
    const tm = R.map[pk.on];
    if (tm && G.players.includes(tm)) {
     const dfd = defOf(G, tm), goTo = TL.posAt(pk.on, pk.w[1]) || [tm.x, tm.y];
     if (dfd) {
      let ux = goTo[0] - dfd.x, uy = goTo[1] - dfd.y, L = Math.hypot(ux, uy);
      if (L < 3) { ux = tm.x - dfd.x; uy = tm.y - dfd.y; L = Math.hypot(ux, uy); }
      L = L || 1;
      const sx = dfd.x + ux / L * 6, sy = dfd.y + uy / L * 6;
      p.pickSet = null; p.callPick = null; p.playHold = null;
      p.playT = typeof aroundCage === 'function' ? aroundCage(p, sx, sy) : [sx, sy];
      { const gx = p.playT[0] - p.x, gy = p.playT[1] - p.y, gl = Math.hypot(gx, gy); if (gl > 2) { const st = Math.min(gl - 2, (typeof PACE !== 'undefined' ? PACE.cut : 20) * .45 * dt); p.x += gx / gl * st; p.y += gy / gl * st; } } // the picker sprints to his pick
      R.pk78on.push([p, tm]);
      const key = pk.k + ':' + pk.p, H = R.pkHit78 || (R.pkHit78 = {}), hit = H[key] || (H[key] = []);
      if (!hit.includes(dfd) && Math.hypot(dfd.x - p.x, dfd.y - p.y) < 8) {
       hit.push(dfd); LOG.hits++;
       dfd.react = Math.max(dfd.react || 0, .7 + Math.random() * .3); dfd.tx = dfd.x; dfd.ty = dfd.y;
       const ax = dfd.x - p.x, ay = dfd.y - p.y, al = Math.hypot(ax, ay) || 1; dfd.x += ax / al * 3; dfd.y += ay / al * 3;
       G.picksSet = (G.picksSet || 0) + 1;
       try { addFx('txt', p.x, p.y - 26, { s: 'PICKED!', col: '#7dff7a', life: .8 }); SFX.save(); } catch (e) {}
      }
      return;
     }
    }
   }
   const q = TL.posAt(i, T); if (!q) return;
   if (T < TL.total) {
    const lag = Math.hypot(q[0] - p.x, q[1] - p.y); LOG.lag += lag; LOG.lagN++;
    const ahead = TL.posAt(i, Math.min(T + (lag > 8 ? .6 : .3), TL.total)) || q;
    p.pickSet = null; p.callPick = null; p.playHold = null;
    p.playT = typeof aroundCage === 'function' ? aroundCage(p, ahead[0], ahead[1]) : ahead;
   } else {
    const e = TL.posAt(i, TL.total);
    if (Math.hypot(e[0] - p.x, e[1] - p.y) > 3) { p.playHold = null; p.playT = typeof aroundCage === 'function' ? aroundCage(p, e[0], e[1]) : e; }
    else { p.playT = null; p.playHold = [e[0], e[1]]; }
   }
  });
  LOG.ticks++;
 }
 if (typeof Wn.playTick === 'function') {
  const PT0 = Wn.playTick;
  Wn.playTick = function (dt) {
   const G = G0(); let R = null, TL = null;
   try {
    R = G && scr() === 'live' && G.playRun && !offPlay() ? G.playRun : null;
    if (R && R.poss === G.possCount) TL = pre(G, R, dt || 0);
   } catch (e) { fail('pre', e); TL = null; }
   const r = PT0.apply(this, arguments);
   try { if (TL && G.playRun === R) post(G, R, TL, dt || 0); } catch (e) { fail('post', e); }
   return r;
  };
 }
 if (typeof Wn.drawPlayOverlay === 'function') {
  const DO0 = Wn.drawPlayOverlay;
  Wn.drawPlayOverlay = function () {
   const r = DO0.apply(this, arguments);
   try {
    const G = G0(), R = G && G.playRun;
    if (R && R.pk78on && R.pk78on.length && !offPick() && scr() === 'live') for (const [p, tm] of R.pk78on) {
     dashLine(p.x, p.y - 2, tm.x, tm.y - 2, 'rgba(255,225,77,.8)');
     rect(p.x - 7, p.y + 1, 14, 2, Y);
    }
   } catch (e) { fail('draw', e); }
   return r;
  };
 }
 function dashLine(x0, y0, x1, y1, col) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.floor(L));
  for (let k = 0; k <= n; k++) if (k % 4 < 2) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, col);
 }

 /* ---------------- Play Designer: PICK button / pick mode ---------------- */
 const okCat = X => !X.NOBALL(X.catOf()) && !X.SHAPE(X.D());
 function msg(d, s, t) { d.msg = s; d.flash = t || 1.4; }
 function lbl(i) { try { return pmLbl(i); } catch (e) { return '#' + i; } }
 function addPick(d, X, p, on) {
  d.pk78 = d.pk78 || [];
  const k = d.stage, j = d.pk78.findIndex(q => q.k === k && q.p === p);
  if (j >= 0 && d.pk78[j].on === on) { d.pk78.splice(j, 1); msg(d, 'PICK REMOVED'); X.lg({ ev: 'pk78-off' }); try { SFX.tap(); } catch (e) {} return; }
  if (j >= 0) d.pk78.splice(j, 1);
  d.pk78 = d.pk78.filter(q => !(q.k === k && q.p === on && q.on === p));
  d.pk78.push({ k: k, p: p, on: on });
  LOG.picks++;
  X.lg({ ev: 'pk78', k: k, p: p, on: on });
  msg(d, 'STAGE ' + k + ': ' + lbl(p) + ' PICKS FOR ' + lbl(on), 1.8);
  try { SFX.catch(); } catch (e) {}
 }
 Wn.PK78 = {
  LOG: LOG, build: build,
  btns(d, mk, X) {
   if (offPick() || !okCat(X)) return;
   const on = !!d.pk78m;
   mk(on ? 'PICK X' : 'PICK', () => {
    if (d.pk78m) { d.pk78m = null; msg(d, 'PICK CANCELLED', 1); try { SFX.tap(); } catch (e) {} return; }
    X.finishRec(d);
    const p = d.sel != null ? d.sel : null;
    d.pk78m = { p: p };
    msg(d, p != null ? 'PICK: TAP THE TEAMMATE ' + lbl(p) + ' PICKS FOR' : 'PICK: TAP THE GUY WHO SETS THE PICK', 2);
    try { SFX.tap(); } catch (e) {}
   }, on ? Y : '#ff9a4a', '#0b1a20');
  },
  hint(d, X) {
   if (!d.pk78m || d.phase !== 'stage') return '';
   return d.pk78m.p == null ? 'PICK: TAP THE GUY WHO SETS THE PICK. TAP EMPTY SPACE = CANCEL' : 'PICK: TAP THE TEAMMATE ' + lbl(d.pk78m.p) + ' PICKS FOR. TAP EMPTY SPACE = CANCEL';
  },
  down(d, pt, w, X) {
   if (!d.pk78m || offPick()) return false;
   const i = X.pieceAt(w, X.shownPos(d));
   pt.pd = { k: 'pk78', i: i };
   return true;
  },
  up(d, pt, P, X) {
   const m = d.pk78m; if (!m) return;
   if (pt.moved >= (typeof TAP_PX === 'number' ? TAP_PX : 8)) return; // a drag in pick mode does nothing
   if (P.i < 0) { d.pk78m = null; msg(d, 'PICK CANCELLED', 1); try { SFX.tap(); } catch (e) {} return; }
   if (m.p == null || P.i === m.p) {
    if (P.i === m.p) { d.pk78m = null; msg(d, 'PICK CANCELLED', 1); return; }
    m.p = P.i; msg(d, 'PICK: TAP THE TEAMMATE ' + lbl(P.i) + ' PICKS FOR', 2);
    try { SFX.tap(); } catch (e) {}
    return;
   }
   d.pk78m = null;
   addPick(d, X, m.p, P.i);
  },
  undo(d, X) {
   const L = X.LOG.ev, last = L[L.length - 1];
   if (d.pk78m) { d.pk78m = null; msg(d, 'PICK CANCELLED', 1); return true; }
   if (last && last.ev === 'pk78' && d.pk78 && d.pk78.length) {
    const q = d.pk78[d.pk78.length - 1];
    if (q.k === d.stage) { d.pk78.pop(); L.push({ ev: 'pk78-undo' }); msg(d, 'UNDO: PICK', 1.2); return true; }
   }
   return false;
  },
  draw(d, pos, X) {
   if (offPick() || !pos) return;
   if (d.pk78m && d.phase !== 'stage') d.pk78m = null;
   const list = d.pk78 || [];
   let T = null;
   if (d.pv && d.play) T = Math.max(0, d.pv.t);
   const S = X.startsOf(d).S;
   for (const q of list) {
    const a = pos[q.p], b = pos[q.on]; if (!a || !b) continue;
    let col;
    if (d.pv) { // preview: line while that stage runs
     if (T == null) continue;
     const t0 = q.k <= S.length ? S[q.k - 1] : 0, t1 = t0 + Math.max(PICK_MIN, q.k <= S.length ? X.stageDur(d.stages[q.k - 1]) : 0);
     if (T < t0 || T >= t1) continue; col = 'rgba(255,225,77,.9)';
    } else if (d.phase === 'stage') col = q.k === d.stage ? 'rgba(255,225,77,.95)' : 'rgba(255,225,77,.3)';
    else col = 'rgba(255,225,77,.6)';
    dashLine(a[0], a[1] - 4, b[0], b[1] - 4, col);
    rect(a[0] - 5, a[1] + 1, 10, 2, col);
    if (!d.pv && d.phase === 'stage' && q.k === d.stage) text('PICK', a[0], a[1] + 5, 1, Y, 'center', '#000');
   }
   const m = d.pk78m;
   if (m && d.phase === 'stage') {
    const pul = Math.sin(PM.t * 8) * .6;
    pos.forEach((q, i) => {
     if (m.p == null) ringPx(q[0], q[1] - 6, 11 + pul, 1, 'rgba(255,154,74,.9)');
     else if (i === m.p) ringPx(q[0], q[1] - 6, 12, 1, '#ff9a4a');
     else { ringPx(q[0], q[1] - 6, 11 + pul, 1, Y); }
    });
   }
  }
 };
 Wn.V78PLAY = { LOG: LOG, build: build, segTimes: segTimes };
})();
