/* v612qsim.js - BAGGA LAX 1.6 B13 (Friday): SIM QUARTER (sim one quarter of your game at a time).
 * ASK (Charlie): "Need options for simming just quarters of a game at a time on game modes that allow simming, should be
 *   on the page where the sim button is."
 * HOW: next to every single-game SIM button there is now SIM QUARTER (canvas hubs: SIM QTR):
 *   world games hub (SIM GAME), franchise season hub (SIM), career card page (SIM GAME), franchise mode (SIM GAME),
 *   college (SIM, both college hubs). Pro / box season hubs have no SIM GAME button, so nothing is added there.
 *   SIM QUARTER starts the hub's OWN game (its PLAY path), sims the next period at once (score from the same team-power
 *   formula the full sims use, 26 chances a game split by period; your players get goals / assists / shots / GBs /
 *   faceoffs / saves for it), then holds on the period break: PLAY Qn (play the rest live), SIM Qn again, or SAVE & EXIT.
 *   The last period (and OT) ends through the game's normal finishGame, so the result, standings, stats and the mode's
 *   own records go the usual way, once. Uses the game's own periods (4 quarters, or 2 halves when halves are on; box the same).
 * REWARDS: a game you never played a second of live = a full sim: the generic game-over rewards (V17.gameOver: chinos,
 *   pass stars, tape wear) are skipped, the same as SIM GAME. Play any of it live = the normal play rewards.
 * SAVE: a game started from SIM QUARTER is saved (score, period, clock, timeouts, box score, scorers) at every period break
 *   and every few seconds of play, in a NEW key rl_qsim612. Leave (EXIT, QUIT TO MENU, closing the app) and the hub shows
 *   SIM Qn; PLAY on that hub resumes the same game, SIM QUARTER sims the next period, and SIM GAME / SIM SEASON first
 *   finish that game by simming its remaining periods (no re-rolling a bad quarter). Finished = the save is cleared.
 * Offline only (online games never get it). No ids, existing keys or net messages changed.
 * Kill switch: window.__rl_no612qs = true (no buttons, no save, everything as before).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.QSIM612) return;
 const off = () => !!(Wn.__rl_no612qs || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const LOG = { err: 0, lastErr: null, sims: 0, finishes: 0, restores: 0, saves: 0, noRew: 0, btn: {} };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v612qs', w, e); } catch (x) {} };
 const KEY = 'qsim612';
 const load = () => { try { const s = LS.get(KEY, null); return s && s.k ? s : null; } catch (e) { return null; } };
 const store = s => { try { LS.set(KEY, s); LOG.saves++; } catch (e) { fail('save', e); } };
 const clear = () => { try { LS.set(KEY, null); } catch (e) {} };
 const R = () => Math.random();
 const ri = n => Math.floor(R() * (n + 1));
 const NP = G => G.periods || 4;
 const pName = G => NP(G) === 2 ? 'HALF' : 'QTR';
 const pShort = G => NP(G) === 2 ? 'H' : 'Q';
 let ARM = null;

 const okGame = G => !!G && !G.tutorial && !G.practice && !G.online && !(G.meta && (G.meta.online || G.meta.ll15)) && G.mode !== 'tutorial' && G.mode !== 'quick';
 function keyOf(G) {
  const m = G.meta || {};
  let ctx = null;
  try {
   if (G.mode === 'world' && typeof wgame !== 'undefined' && wgame) ctx = [wgame.n || 0, wgame.team];
   else if (G.mode === 'season' && typeof season !== 'undefined' && season) ctx = [season.year, season.week, season.box602 ? 1 : 0, season.phase];
  } catch (e) {}
  const c = m.car459, f = m.fm460, col = m.col25;
  return JSON.stringify([G.mode, G.user, G.opp, !!G.userHome, m.label || '', c ? [c.id, c.lvl, c.opp, c.label] : 0, f ? [f.id, f.opp, f.label] : 0, col ? [col.n, col.round] : 0, m.box601 ? 1 : 0, ctx]);
 }

 /* ---------- one period of sim ---------- */
 function power(G) {
  const keep = typeof BOOST !== 'undefined' ? BOOST : null;
  try { BOOST = null; } catch (e) {}
  try {
   const A = unitPower(G.lu[0]), B = unitPower(G.lu[1]);
   return { pa: .33 + .05 * (A.off - B.def) - .04 * B.gk + .02 * (A.fo - B.fo), pb: .33 + .05 * (B.off - A.def) - .04 * A.gk + .02 * (B.fo - A.fo), fo: .5 + .03 * (A.fo - B.fo) };
  } catch (e) { fail('power', e); return { pa: .33, pb: .33, fo: .5 }; }
  finally { try { BOOST = keep; } catch (e) {} }
 }
 const valid = id => { try { return !!id && !!PP(id); } catch (e) { return !!id; } };
 function pick(list) {
  let t = 0; for (const [, w] of list) t += w;
  let r = R() * t; for (const [id, w] of list) { r -= w; if (r <= 0) return id; }
  return list.length ? list[list.length - 1][0] : null;
 }
 function pools(lu) {
  const off = [], all = [], def = [];
  const add = (arr, id, w) => { if (valid(id)) arr.push([id, w]); };
  for (const id of lu.A || []) { add(off, id, 3); add(all, id, 1); }
  for (const id of lu.M || []) { add(off, id, 2); add(all, id, 2); }
  for (const id of lu.D || []) { add(off, id, .15); add(all, id, 1.5); add(def, id, 2); }
  add(off, lu.SSDM, .4); add(all, lu.SSDM, 1.5); add(def, lu.SSDM, 1);
  add(off, lu.LSM, .3); add(all, lu.LSM, 2); add(def, lu.LSM, 1.5);
  add(all, lu.FO, 2);
  return { off, all, def, fo: valid(lu.FO) ? lu.FO : null, g: valid(lu.G) ? lu.G : null };
 }
 function statsFor(G, gU, gO, fo) {
  const V = V14(G), lu = G.lu && G.lu[0], lo = G.lu && G.lu[1];
  const bx = id => V.box[id] || (V.box[id] = {});
  const inc = (id, k, n) => { if (!id || !n) return; const b = bx(id); b[k] = (b[k] || 0) + n; };
  const shU = gU * 2 + 2 + ri(3), shO = gO * 2 + 2 + ri(3);
  if (lu) {
   const P = pools(lu);
   for (let i = 0; i < gU; i++) {
    const s = pick(P.off); if (!s) continue;
    inc(s, 'g', 1); inc(s, 'sh', 1); G.scorers.push([0, s]);
    if (R() < .55) { const a = pick(P.off.filter(x => x[0] !== s)); inc(a, 'a', 1); }
   }
   for (let i = gU; i < shU; i++) inc(pick(P.off), 'sh', 1);
   for (let i = 0, n = 3 + ri(4); i < n; i++) inc(pick(P.all), 'gb', 1);
   for (let i = 0, n = ri(2); i < n; i++) inc(pick(P.def.length ? P.def : P.all), 'ct', 1);
   for (let i = 0, n = ri(2); i < n; i++) inc(pick(P.off), 'to', 1);
   if (P.fo) { inc(P.fo, 'fot', fo.n); inc(P.fo, 'fow', fo.w); }
   if (P.g) { const sa = gO + 2 + ri(4); inc(P.g, 'sa', sa); inc(P.g, 'sv', sa - gO); inc(P.g, 'ga', gO); }
  } else for (let i = 0; i < gU; i++) G.scorers.push([0, null]);
  if (lo) { const P = pools(lo); for (let i = 0; i < gO; i++) G.scorers.push([1, pick(P.off)]); } else for (let i = 0; i < gO; i++) G.scorers.push([1, null]);
  try { G.stats.shots += shU; G.stats.goals += gU; G.stats.fot += fo.n; G.stats.fow += fo.w; } catch (e) {}
 }
 function simPeriod(G) {
  if (!G || G.over) return;
  const S = G.qs612, p = power(G);
  let gU = 0, gO = 0;
  if (G.ot) {                               // braveheart: next goal wins
   if (R() < p.pa / (p.pa + p.pb)) gU = 1; else gO = 1;
  } else {
   const ql = G.otq ? (typeof otLen173 === 'function' ? otLen173(G) : (G.qlen || QLEN)) : (G.qlen || QLEN);
   const frac = Math.max(0, Math.min(1, (G.clock || 0) / (ql || 1)));
   const n = 26 / NP(G) * frac;
   let k = Math.floor(n); if (R() < n - k) k++;
   for (let i = 0; i < k; i++) { if (R() < p.pa) gU++; if (R() < p.pb) gO++; }
  }
  const fn = gU + gO + 1, fw = (() => { let w = 0; for (let i = 0; i < fn; i++) if (R() < p.fo) w++; return w; })();
  G.score[0] += gU; G.score[1] += gO;
  statsFor(G, gU, gO, { n: fn, w: fw });
  S.nSim = (S.nSim || 0) + 1; LOG.sims++;
  S.log = S.log || []; S.log.push([G.q, gU, gO]);
  try { G.pen = null; G.penPending = null; } catch (e) {}
  if (G.ot) { G.clock = 0; finishGame(); return; }
  G.clock = 0;
  endQuarter();
  if (!G.over) { S.hold = true; G.qT = 0; snap(G, true); }
 }

 /* ---------- save / restore ---------- */
 let lastSnap = 0, lastSig = '';
 function snap(G, force) {
  const S = G && G.qs612; if (!S || G.over || off()) return;
  const sig = G.q + '|' + G.score.join('-') + '|' + (S.hold ? 1 : 0);
  const t = performance.now();
  if (!force && sig === lastSig && t - lastSnap < 3000) return;
  lastSig = sig; lastSnap = t;
  let box = {}; try { box = JSON.parse(JSON.stringify(V14(G).box || {})); } catch (e) {}
  store({ k: S.k, hub: S.hub, ret: S.ret, q: G.q, clock: S.hold ? (G.clock || 0) : Math.max(1, G.clock || 0), score: G.score.slice(), ot: !!G.ot, otq: G.otq || 0, np: NP(G), brave: !!G.brave,
   tos: (G.tos || [2, 2]).slice(), box: box, scorers: (G.scorers || []).slice(), stats: Object.assign({}, G.stats), nSim: S.nSim || 0, live: S.live || 0, log: S.log || [], t: Date.now() });
 }
 function restore(G, s) {
  G.q = s.q; G.clock = s.clock; G.score = s.score.slice(); G.ot = !!s.ot; G.otq = s.otq || 0; if (s.brave) G.brave = true;
  G.tos = (s.tos || [2, 2]).slice(); G.scorers = (s.scorers || []).slice(); G.stats = Object.assign({}, G.stats, s.stats || {});
  try { V14(G).box = JSON.parse(JSON.stringify(s.box || {})); } catch (e) {}
  const S = G.qs612; S.nSim = s.nSim || 0; S.live = s.live || 0; S.log = s.log || []; S.hub = S.hub || s.hub; S.ret = S.ret || s.ret;
  S.resumed = true; S.hold = true; G.qT = 0;
  screen = 'qbreak';
  LOG.restores++;
 }

 /* ---------- engine wraps ---------- */
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function () {
   const arm = ARM; ARM = null;
   const r = NG0.apply(this, arguments);
   try {
    const G = G0();
    if (!off() && okGame(G)) {
     const k = keyOf(G), s = load();
     if (s && s.k === k) G.qs612 = { k: k, hub: s.hub, ret: s.ret, pend: s };
     else if (arm) G.qs612 = { k: k, hub: arm.hub, ret: arm.ret };
     if (G.qs612 && arm) { G.qs612.act = arm.act; G.qs612.ret = arm.ret || G.qs612.ret; G.qs612.hub = arm.hub; }
    }
   } catch (e) { fail('newGame', e); }
   return r;
  };
  const ST0 = Wn.step;
  if (typeof ST0 === 'function') Wn.step = function (dt) {
   const G = G0(), S = G && G.qs612;
   if (S && !off()) try {
    if (S.pend) { const s = S.pend; S.pend = null; restore(G, s); }
    if (S.act && !G.over) {
     const a = S.act; S.act = null;
     if (a === 'finish') { let n = 0; LOG.finishes++; while (!G.over && n++ < 12) simPeriod(G); }
     else simPeriod(G);
    }
    if (S.hold && scr() === 'qbreak') G.qT = 0;
    const sc = scr();
    if (!S.hold && (sc === 'live' || sc === 'defense' || sc === 'cpu' || sc === 'faceoff' || sc === 'banner')) S.live = (S.live || 0) + (dt || 0);
   } catch (e) { fail('step', e); }
   const r = ST0.apply(this, arguments);
   try { const G2 = G0(); if (G2 && G2.qs612 && !off()) { if (G2.over) { if (!G2.qs612.cleared) { G2.qs612.cleared = 1; const s = load(); if (s && s.k === G2.qs612.k) clear(); } } else snap(G2, false); } } catch (e) { fail('snap', e); }
   return r;
  };
  const FG0 = Wn.finishGame;
  if (typeof FG0 === 'function') Wn.finishGame = function () {
   const G = G0(), S = G && G.qs612;
   if (!S || off() || (S.live || 0) >= 1 || !Wn.V17 || typeof V17.gameOver !== 'function') {
    const r = FG0.apply(this, arguments);
    try { if (S) { const s = load(); if (s && s.k === S.k) clear(); S.cleared = 1; } } catch (e) {}
    return r;
   }
   const GO = V17.gameOver;                   // never played live = a full sim: no game-over rewards
   V17.gameOver = function () {};
   LOG.noRew++;
   try { return FG0.apply(this, arguments); }
   finally { V17.gameOver = GO; try { const s = load(); if (s && s.k === S.k) clear(); S.cleared = 1; } catch (e) {} }
  };
  const DQ0 = Wn.drawQBreak;
  if (typeof DQ0 === 'function') Wn.drawQBreak = function () {
   const G = G0(), S = G && G.qs612;
   if (!S || !S.hold || off()) return DQ0.apply(this, arguments);
   try { drawHold(G, S); } catch (e) { fail('draw', e); S.hold = false; return DQ0.apply(this, arguments); }
  };
 } catch (e) { fail('wrap', e); }

 function nextName(G) {
  if (G.ot || G.otq) return 'OT';
  return pShort(G) + G.q;
 }
 function drawHold(G, S) {
  const cx = W / 2, nm = nextName(G), done = G.q - 1;
  card(cx - 100, 30, 200, 118);
  const last = S.log && S.log.length ? S.log[S.log.length - 1] : null;
  const title = G.brave ? 'BRAVEHEART' : G.ot || G.otq ? 'OVERTIME' : S.resumed && !last ? 'GAME IN PROGRESS' : (NP(G) === 2 ? 'END OF H' : 'END OF Q') + Math.max(1, done);
  text(title, cx, 38, 2, '#ffe14d', 'center', '#000');
  let sub = G.ot ? 'STILL TIED - NEXT GOAL WINS' : G.otq && !last ? 'TIED - ONE MORE FULL QUARTER' : last ? 'SIMMED ' + (NP(G) === 2 ? 'H' : 'Q') + last[0] + ': ' + last[1] + '-' + last[2] : 'PICK UP WHERE YOU LEFT OFF';
  text(sub, cx, 56, 1, '#8fe3f0', 'center');
  scoreLine(cx, 74);
  const by = 98, bw = 60;
  button('PLAY ' + nm, cx - 94, by, bw, 20, () => { S.hold = false; G.qT = 2.4; S.resumed = false; snap(G, true); }, { sc: 1, fit: true });
  button('SIM ' + nm, cx - 30, by, bw, 20, () => { S.act = 'q'; }, { bg: '#c9d6d9', fit: true });
  button('SAVE & EXIT', cx + 34, by, bw, 20, () => exitHub(G, S), { bg: '#ffd23a', fit: true });
  text('GAME SAVED - FINISH IT LATER FROM THE HUB', cx, 128, 1, '#8a9aa3', 'center');
 }
 function exitHub(G, S) {
  snap(G, true);
  const ret = S.ret || 'menu';
  try { game = null; } catch (e) {}
  if (S.hub === 'car' && Wn.CAR459U && typeof CAR459U.open === 'function') { try { screen = 'menu'; CAR459U.open(); } catch (e) { screen = 'menu'; } }
  else { try { screen = ret; } catch (e) {} }
  try { panelDirty(); } catch (e) {}
 }

 /* ---------- hub buttons ---------- */
 const saved = hub => { const s = load(); return s && s.hub === hub ? s : null; };
 const qLabel = (s, long) => { if (!s) return long ? 'SIM QUARTER' : 'SIM QTR'; if (s.ot || s.otq) return 'SIM OT'; return 'SIM ' + (s.np === 2 ? 'H' : 'Q') + s.q; };
 function go(hub, act, playFn) {
  if (off()) return;
  ARM = { hub: hub, act: act || 'q', ret: scr() };
  try { playFn(); } catch (e) { fail('play:' + hub, e); }
  if (ARM) { ARM = null; return; }   // the hub did not start a game
  LOG.btn[hub] = (LOG.btn[hub] || 0) + 1;
 }
 Wn.QSIM612 = { LOG: LOG, load: load, clear: clear, go: go, keyOf: keyOf, simPeriod: simPeriod };

 // canvas: wrap button() while a hub draws
 function withButtons(fn, hook) {
  const B = Wn.button;
  Wn.button = function () { const a = Array.prototype.slice.call(arguments); const r = hook(B, a); return r === undefined ? undefined : r; };
  try { return fn(); } finally { Wn.button = B; }
 }
 const DW0 = Wn.drawWgHub;
 if (typeof DW0 === 'function') Wn.drawWgHub = function () {
  const self = this, args = arguments;
  if (off() || scr() !== 'wgHub') return DW0.apply(self, args);
  let playFn = null;
  return withButtons(() => DW0.apply(self, args), (B, a) => {
   const [label, x, y, w, h, fn, opt] = a;
   if (label === 'PLAY' && w === 60 && h === 20) { playFn = fn; return B.call(this, label, x, y, 40, h, fn, opt), 1; }
   if (label === 'SIM GAME' && w === 60 && h === 20) {
    const s = saved('wg'), pf = playFn || (() => wgPlay16());
    B.call(this, label, x - 22, y, 40, h, s ? () => go('wg', 'finish', pf) : fn, Object.assign({}, opt, { fit: true }));
    B.call(this, qLabel(s), x + 20, y, 40, h, () => go('wg', 'q', pf), { bg: '#7dff7a', fit: true });
    return 1;
   }
   return B.apply(this, a), 1;
  });
 };
 const DS0 = Wn.drawSeason;
 if (typeof DS0 === 'function') Wn.drawSeason = function () {
  const self = this, args = arguments;
  if (off() || scr() !== 'season') return DS0.apply(self, args);
  let held = null;
  const flush = B => { if (held) { const h = held; held = null; B.apply(this, h); } };
  const r = withButtons(() => DS0.apply(self, args), (B, a) => {
   const [label, x, y, w, h, fn, opt] = a;
   if (label === 'PLAY' && w === 68 && h === 20) { flush(B); held = a; return 1; }
   if (label === 'SIM' && held && w === 28 && h === 14) {
    const P = held, pf = P[5], s = saved('frs'); held = null;
    const cx = P[1] + 34;
    B.call(this, P[0], cx - 62, P[2], 54, P[4], pf, P[6]);
    B.call(this, label, cx - 4, y, 30, h, s ? () => go('frs', 'finish', pf) : fn, Object.assign({}, opt, { fit: true }));
    B.call(this, qLabel(s), cx + 28, y, 34, h, () => go('frs', 'q', pf), { bg: '#7dff7a', fit: true });
    return 1;
   }
   flush(B);
   return B.apply(this, a), 1;
  });
  try { flush(Wn.button); } catch (e) {}
  return r;
 };

 // DOM panels (career card page, franchise mode): add the button into the rendered HTML
 const ESC = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 const qbtn = (hub, s, cls) => '<button type="button" data-a="qs612" data-v="' + hub + ':q" class="' + (cls || 'g') + ' qs612" aria-label="' + ESC(qLabel(s, true)) + '">' + ESC(qLabel(s, true)) + '</button>';
 function panelHook(name, hub) {
  if (typeof PANEL_RENDER === 'undefined') return;
  const R0 = PANEL_RENDER[name]; if (typeof R0 !== 'function') return;
  PANEL_RENDER[name] = function () {
   let h = R0.apply(this, arguments);
   if (off() || typeof h !== 'string') return h;
   try {
    const s = saved(hub);
    const re = new RegExp('(<button[^>]*data-a="' + name + '" data-v="sim"[^>]*>SIM GAME</button>)');
    if (!re.test(h)) return h;
    h = h.replace(re, m => (s ? m.replace('data-a="' + name + '" data-v="sim"', 'data-a="qs612" data-v="' + hub + ':finish"') : m) + qbtn(hub, s));
    if (s) h = h.replace('data-a="' + name + '" data-v="simall"', 'data-a="qs612" data-v="' + hub + ':finish"');
    if (h.indexOf('qs612css') < 0) h += '<style id="qs612css">#panel button.qs612{white-space:nowrap}</style>';
   } catch (e) { fail('panel:' + name, e); }
   return h;
  };
 }
 try { panelHook('car459', 'car'); panelHook('fm460', 'fm'); } catch (e) { fail('panels', e); }
 const PLAYS = {
  car: () => PANEL_ACT.car459('play'),
  fm: () => PANEL_ACT.fm460('play'),
  col: () => { const b = document.getElementById('c25play'); if (b) b.click(); },
  colu: () => { const b = document.getElementById('c25uplay'); if (b) b.click(); }
 };
 if (typeof PANEL_ACT !== 'undefined') PANEL_ACT.qs612 = function (v) {
  const [hub, act] = String(v || '').split(':');
  if (PLAYS[hub]) go(hub, act === 'finish' ? 'finish' : 'q', PLAYS[hub]);
 };

 // college: its own DOM (buttons #c25sim / #c25play, #c25usim / #c25uplay)
 const COL = [['col', 'c25sim', 'c25play'], ['colu', 'c25usim', 'c25uplay']];
 function colTick() {
  if (off()) return;
  for (const [hub, simId, playId] of COL) {
   const sb = document.getElementById(simId), pb = document.getElementById(playId);
   if (!sb || !pb) continue;
   const s = saved(hub), want = qLabel(s, true);
   let qb = document.getElementById(simId + 'q612');
   if (!qb || qb.previousElementSibling !== sb) {
    if (qb) qb.remove();
    qb = document.createElement('button');
    qb.id = simId + 'q612'; qb.className = 'g qs612'; qb.type = 'button';
    qb.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); try { SFX.tap(); } catch (x) {} go(hub, 'q', PLAYS[hub]); });
    sb.insertAdjacentElement('afterend', qb);
   }
   if (qb.textContent !== want) { qb.textContent = want; qb.setAttribute('aria-label', want); }
   if (!sb.__qs612) {
    sb.__qs612 = 1;
    sb.addEventListener('click', e => { if (off() || !saved(hub)) return; e.preventDefault(); e.stopImmediatePropagation(); go(hub, 'finish', PLAYS[hub]); }, true);
   }
  }
 }
 (function loop() { try { colTick(); } catch (e) { fail('col', e); } requestAnimationFrame(loop); })();
})();
