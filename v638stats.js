/* v638stats.js - BAGGA LAX 1.7 (Friday + Chucks): NEW PLAYER STATS + BOOST BARS (Charlie, Dec 6).
 * New stats (no saves change; values are worked out from each card, the same on every phone):
 *  - every player: ACCURACY + GROUND BALLS shown (they already existed), new FOOTWORK + CONDITIONING
 *  - faceoff: CLAMP, RAKE, PLUNGE, COUNTERS, EXIT        - goalies: LOW SHOTS, HIGH SHOTS, UP CLOSE (slight only)
 * Bars: GREEN base -> TEAL play + practice -> PINK items -> ORANGE AWARDS (ULTIMATE, ALL-AMERICAN, BAGGATWAAN, FOA MVP; Dec 7)
 *  -> WHITE crew cards / coach. A key + the list of what is boosting him sit on the card. Items / crew only count while on.
 * OVR: the new stats start from each card's own ratings and only their GROWTH counts in OVR (small weight), so no card's
 *  OVR moves today. Growth: the new stats get better each game a player plays for you (season, quick, card teams, box,
 *  FOA), saved per card in rl_ns638 (+8 max per stat). Gameplay: small effects (v638stats part 4).
 * 1.6.2: same file minus the faceoff move stats (FOK empty); FOA / Greg parts are inert (no FOA in 1.6.2).
 * Shows on: lobby STATS (and every screen that opens the lobby stat card: card teams, profiles) and the card pop-up.
 * Kill switches: __rl_no638 (all), __rl_no638ui (old card), __rl_no638ovr (OVR unchanged), __rl_no638grow, __rl_no638fx.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.NS638 || typeof PLAYERS === 'undefined' || typeof ovrOf !== 'function') return;
 const off = () => !!(Wn.__rl_no638 || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [], grow: 0, fx: {} };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 30) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };

 /* ================= 1) the stats ================= */
 const NAME = { spd: 'SPEED', pow: 'POWER', acc: 'ACCURACY', fin: 'FINISHING', stk: 'STICK', str: 'STRENGTH', def: 'DEFENSE', gb: 'GROUND BALLS', fo: 'FACEOFF', sav: 'SAVES',
  ftw: 'FOOTWORK', cnd: 'CONDITIONING', fcl: 'CLAMP', frk: 'RAKE', fpl: 'PLUNGE', fcn: 'COUNTERS', fex: 'EXIT', glo: 'LOW SHOTS', ghi: 'HIGH SHOTS', gup: 'UP CLOSE' };
 const NEW = ['ftw', 'cnd', 'fcl', 'frk', 'fpl', 'fcn', 'fex', 'glo', 'ghi', 'gup'];
 const FOK = [],   // 1.6.2 (Charlie, Dec 9): no faceoff move stats (CLAMP / RAKE / PLUNGE / COUNTERS / EXIT) in this update - those stay on 1.7
       GKK = ['glo', 'ghi', 'gup'];
 const KEYS = {
  A: ['fin', 'acc', 'stk', 'pow', 'spd', 'str', 'gb', 'ftw', 'cnd'],
  M: ['pow', 'acc', 'stk', 'spd', 'str', 'def', 'gb', 'ftw', 'cnd'],
  D: ['def', 'gb', 'spd', 'str', 'stk', 'acc', 'ftw', 'cnd'],
  LSM: ['def', 'gb', 'spd', 'stk', 'str', 'acc', 'ftw', 'cnd'],
  FO: ['fo', 'gb', 'spd', 'str', 'acc', 'ftw', 'cnd'],
  G: ['sav', 'glo', 'ghi', 'gup', 'stk', 'spd', 'acc', 'gb', 'ftw', 'cnd']
 };
 // 1.7 (Charlie, Dec 7: 'remove ground balls as a stat'): GROUND BALLS is no longer shown as a rating on any stat card. The
 // game still uses each card's own value under the hood (no OVR or play change). Kill: window.__rl_no639gb
 const keysOf = pos => (KEYS[pos] || KEYS.M).filter(k => k !== 'gb' || Wn.__rl_no639gb);
 const newOf = pos => keysOf(pos).filter(k => NEW.includes(k));
 const cl = (v, a, b) => Math.max(a, Math.min(b, v));
 function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10007) / 10007; }
 const jit = (id, k, a, b) => Math.round(a + hash(id + '|' + k) * (b - a));

 // ---- the card a special card is made from (ULTIMATE / ALL-AMERICAN / BAGGATWAAN) ----
 function special(pid) {
  let id = String(pid), src = null; const tags = [];
  for (let i = 0; i < 3; i++) {
   try { if (Wn.ULT331 && ULT331.isU && ULT331.isU(id)) { tags.push('ULTIMATE'); id = ULT331.srcOf(id); continue; } } catch (e) {}
   try { const k = Wn.HON25 && HON25.kindOf ? HON25.kindOf(id) : null; if (k) { let tw = 'BAGGATWAAN'; try { if (Wn.N31 && N31.sub) tw = String(N31.sub('BAGGATWAAN')).toUpperCase(); } catch (e) {} tags.push(k === 'aa' ? 'ALL-AMERICAN' : tw); id = id.slice(5); continue; } } catch (e) {}
   break;
  }
  if (id !== String(pid)) src = PLAYERS[id] || (typeof PP === 'function' ? PP(id) : null);
  return src ? { src: src, tags: tags } : null;
 }
 const MVP = p => !!(p && p.__x636fo);
 // 1.6.2 / 1.7 (Dec 12): ULTIMATE cards are rated out of 120 (v670ult); every other card stays out of 99. Kill __rl_no670ult
 const CAP670 = pid => { try { return Wn.STICKFX667 && STICKFX667.cap ? STICKFX667.cap(pid) : 99; } catch (e) { return 99; } };
 // ---- base values of the new stats: from the card's own ratings (+/- a few, the same on every phone) ----
 const seedC = new Map();
 function seed(p) {
  const id = p.id || p.n || '?';
  let o = seedC.get(id); if (o) return o;
  const r = p.r || {}; o = {};
  const g = k => r[k] | 0;
  if (p.pos === 'G') {
   o.ftw = cl(Math.round((g('spd') + g('sav')) / 2) - 4 + jit(id, 'ftw', -3, 3), 35, 99);
   o.cnd = cl(Math.round(g('spd') * .5 + g('sav') * .5) - 2 + jit(id, 'cnd', -3, 3), 35, 99);
   for (const k of GKK) o[k] = cl(g('sav') + jit(id, k, -5, 3), 35, 99);
  } else {
   o.ftw = cl(Math.round(g('spd') * .5 + g('stk') * .5) + jit(id, 'ftw', -4, 4), 35, 99);
   o.cnd = cl(Math.round(g('spd') * .4 + g('str') * .6) + jit(id, 'cnd', -4, 4), 35, 99);
  }
  if (p.pos === 'FO' && FOK.length) {
   const fo = g('fo');
   o.fcl = cl(fo + jit(id, 'fcl', -5, 2), 35, 99); o.frk = cl(fo + jit(id, 'frk', -5, 2), 35, 99); o.fpl = cl(fo + jit(id, 'fpl', -5, 2), 35, 99);
   o.fcn = cl(Math.round(fo * .85 + g('str') * .15) + jit(id, 'fcn', -4, 3), 35, 99);
   o.fex = cl(Math.round(fo * .6 + g('spd') * .4) + jit(id, 'fex', -4, 3), 35, 99);
  }
  seedC.set(id, o); return o;
 }

 /* ================= 2) growth (teal): saved per card ================= */
 const KEY = 'rl_ns638', CAP = 4, CCAP = 3;   // 1.7 (Charlie): growth stays small - +4 max per new stat, +3 max carried onto a flipped card
 let ST = null;
 const load = () => { if (ST) return ST; try { ST = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { ST = {}; } if (!ST.g) ST.g = {}; return ST; };
 const save = () => { try { localStorage.setItem(KEY, JSON.stringify(load())); } catch (e) {} };
 const gOf = (pid, k) => { const e = load().g[pid]; return e && e[k] ? e[k] / 10 : 0; };   // stored in tenths
 function addG(pid, k, v) { const s = load(), e = s.g[pid] = s.g[pid] || {}; e[k] = Math.min(CAP * 10, (e[k] | 0) + Math.round(v * 10)); }

 /* ================= 3) the layers of one stat ================= */
 const S0 = () => { try { return typeof season !== 'undefined' ? season : null; } catch (e) { return null; } };
 function seasonGrow(pid) {
  const S = S0(); if (!S || !S.team) return { d: 0, coach: null };
  let mine = false; try { mine = teamRosterIds(S.team, 'season').includes(pid); } catch (e) {}
  if (!mine) return { d: 0, coach: null };
  let pb = 0; try { if (!Wn.PRAC18_SKIP && typeof Wn.prac18Boost === 'function') pb = (Wn.prac18Boost(S) || {})[pid] || 0; } catch (e) {}
  return { d: (S.dev && S.dev[pid] || 0) + pb, coach: S.coach && S.coach.k ? S.coach : null };
 }
 const CREWMAP = { speed: [['spd', 'ftw'], 2], strength: [['str', 'cnd'], 2], oc: [['acc', 'fin', 'stk'], 1.5], dc: [['def'], 2], fo: [['fo'].concat(FOK), 2], gk: [['sav'].concat(GKK), 2] };
 function srcKind() { try { if (typeof homeWorld === 'function' && homeWorld()) return 'world'; } catch (e) {} return 'season'; }
 function layers(pid) {
  const p = PP(pid); if (!p || !p.r) return null;
  const sp = special(pid), base0 = sp ? sp.src : p, keys = keysOf(p.pos);
  const sd = seed(base0), out = {}, src = [];
  const add = (lay, k, v) => { if (v) out[k][lay] += v; };
  for (const k of keys) out[k] = { base: NEW.includes(k) ? sd[k] || 50 : (base0.r[k] | 0), grow: 0, item: 0, crew: 0, award: 0 };
  const AWL = Wn.__rl_no639award ? 'item' : 'award'; // 1.7 (Charlie, Dec 7): AWARDS = ORANGE: ULTIMATE / ALL-AMERICAN / BAGGATWAAN / FOA MVP. Kill __rl_no639award
  // special cards + FOA MVP -> pink
  if (sp) {
   let sum = 0, n = 0;
   for (const k of keys) if (!NEW.includes(k)) { const dv = (p.r[k] | 0) - (base0.r[k] | 0); if (dv > 0) { add(AWL, k, dv); sum += dv; n++; } }
   const av = n ? Math.round(sum / n) : 0; if (av > 0) for (const k of keys) if (NEW.includes(k)) add(AWL, k, av);
   src.push({ c: AWL, n: sp.tags.join(' ') + ' CARD', w: av ? '+' + av : '' });
  }
  if (MVP(p) && out.fo) { const mv = p.__x636fo0 != null ? Math.max(0, (p.r.fo | 0) - p.__x636fo0) : 2; /* capped at 99: only what it really added */ out.fo.base = Math.max(0, out.fo.base - mv); if (mv) add(AWL, 'fo', mv); src.push({ c: AWL, n: 'FOA MVP BADGE', w: mv ? '+' + mv + ' FACEOFF' : 'MAXED AT 99' }); }
  // play + practice -> teal (season growth on every stat, saved growth on the new ones)
  const sg = seasonGrow(pid); sg.d = Math.max(sg.d || 0, Wn.__rl_no638grow ? 0 : cOf(base0.id || pid)); let gsum = 0;
  for (const k of keys) { const v = (sg.d || 0) + (NEW.includes(k) && !Wn.__rl_no638grow ? gOf(base0.id || pid, k) + (base0 !== p ? gOf(pid, k) : 0) : 0); if (v) { add('grow', k, v); gsum += v; } }
  if (gsum > 0) src.push({ c: 'grow', n: 'PLAY + PRACTICE', w: '' });
  if (sg.coach && out[sg.coach.k]) { add('crew', sg.coach.k, sg.coach.v); src.push({ c: 'crew', n: 'COACH: ' + String(sg.coach.n || 'SEASON COACH').toUpperCase(), w: '+' + sg.coach.v + ' ' + (NAME[sg.coach.k] || '') }); }
  // items on him -> pink
  try {
   let gr = Wn.V17 && V17.heroGear ? V17.heroGear(pid) : null; if (!gr && V17.eqOf) { const e = V17.eqOf(pid) || {}, o = {}; for (const k in e) if (e[k] && V17.BY[e[k]] && V17.BY[e[k]].slot) o[k] = e[k]; gr = Object.keys(o).length ? o : null; }
   if (gr) for (const sl in gr) {
    const it = V17.BY[gr[sl]]; if (!it || !it.eff) continue; const w = [];
    for (const s of ['spd', 'def', 'stk']) if (it.eff[s] && out[s]) { add('item', s, it.eff[s]); w.push('+' + it.eff[s] + ' ' + NAME[s]); }
    if (it.slot === 'cleats' && out.ftw) { const v = 2 * ((it.rar | 0) + 1); add('item', 'ftw', v); w.push('+' + v + ' FOOTWORK'); }
    if (FOK.length && it.eff.tap && p.pos === 'FO') { const v = Math.max(1, Math.round((it.eff.tap - 1) * 40)); for (const k of ['fcl', 'frk', 'fpl']) add('item', k, v); w.push('+' + v + ' CLAMP/RAKE/PLUNGE'); }
    if (w.length) src.push({ c: 'item', n: String(it.n || it.id).toUpperCase(), w: w.join(' ') });
   }
  } catch (e) { fail('items', e); }
  // crew cards -> orange
  try {
   const L = typeof Wn.myLoadout === 'function' ? Wn.myLoadout([pid], srcKind()) : null, cr = L && L.crew || {}, f = L && L.f || .25;
   for (const slot in cr) {
    const m = CREWMAP[slot]; if (!m) continue; const v = Math.round((cr[slot] + 1) * m[1] * f * 10) / 10; if (!v) continue;
    let hit = false; for (const k of m[0]) if (out[k]) { add('crew', k, v); hit = true; }
    if (hit) { let nm = slot.toUpperCase(); try { const id = V17.ST().crew[slot]; if (id && V17.BY[id]) nm = String(V17.BY[id].n).toUpperCase(); } catch (e) {} const ks = m[0].filter(k => out[k]), lab = ks.includes('fcl') ? 'FACEOFF + MOVES' : ks.includes('glo') ? 'SAVES + SHOT TYPES' : ks.map(k => NAME[k]).join('/'); src.push({ c: 'crew', n: nm, w: '+' + (Math.round(v * 10) / 10) + ' ' + lab }); }
   }
  } catch (e) { fail('crew', e); }
  // 1.6.2 / 1.7 (Dec 12): STICK STATS - the stick's rating boost joins the PINK item layer + item diminishing returns (v667stickfx). Kill __rl_no667
  try { if (Wn.STICKFX667 && STICKFX667.layer) STICKFX667.layer(pid, p, out, src); } catch (e) { fail('s667', e); }
  const rows = keys.map(k => { const o = out[k], tot = o.base + o.grow + o.item + o.crew + o.award; return { k: k, n: NAME[k] || k, base: o.base, grow: o.grow, item: o.item, crew: o.crew, award: o.award, v: Math.round(Math.min(CAP670(pid), tot)), nw: NEW.includes(k) }; });
  return { p: p, rows: rows, src: src };
 }
 // value of a stat for play (offline: base + growth + items + crew; online: base only so both phones agree)
 function val(pid, k, online) {
  try {
   const p = PP(pid); if (!p) return 70;
   if (!NEW.includes(k)) return p.r[k] | 0;
   const sp = special(pid), b = sp ? sp.src : p, sd = seed(b);
   let v = sd[k] != null ? sd[k] : (p.pos === 'G' ? p.r.sav : p.ovr) | 0;
   if (!online) v += gOf(b.id || pid, k);
   return Math.min(99, v);
  } catch (e) { return 70; }
 }

 /* ================= OVR: only GROWTH of the new stats counts (small weight) ================= */
 const OW = .12;
 const ovrAdd = pid => { if (off() || Wn.__rl_no638ovr || Wn.__rl_no638grow) return 0; const p = PP(pid); if (!p) return 0; const sp = special(pid), b = sp ? sp.src : p, ks = newOf(p.pos); let s = 0; for (const k of ks) s += gOf(b.id || pid, k); return ks.length ? Math.round(OW * s / ks.length) : 0; };
 try {
  const C0 = Wn.curOvr14;
  if (typeof C0 === 'function' && !C0.__ns638) { const C1 = function (id) { const r = C0.apply(this, arguments); try { const a = ovrAdd(id); return a ? Math.min(99, r + a) : r; } catch (e) { return r; } }; C1.__ns638 = 1; Wn.curOvr14 = C1; }
 } catch (e) { fail('ovr', e); }

 /* ================= growth: each finished game a player played for you ================= */
 function idsOf(lu) { if (!lu) return []; const a = []; for (const k of ['A', 'M', 'D']) if (Array.isArray(lu[k])) a.push(...lu[k]); for (const k of ['LSM', 'SSDM', 'SSDM2', 'FO', 'G']) if (lu[k]) a.push(lu[k]); return a.filter(x => typeof x === 'string'); }
 setInterval(() => {
  try {
   if (off() || Wn.__rl_no638grow) return;
   const G = typeof game !== 'undefined' ? game : null;
   if (!G || !G.over || G.__ns638 || G.tutorial || G.mode === 'tutorial' || G.mode === 'practice') return;
   G.__ns638 = 1;
   let ids = idsOf(G.lu && G.lu[0]);
   if (!ids.length && G.foa636 && G.foMe && G.foMe.pl) ids = [G.foMe.pl.id];
   const foa = !!G.foa636;
   for (const pid of ids) {
    const p = PP(pid); if (!p) continue; const sp = special(pid), id = sp && sp.src.id || pid;
    if (!foa) { addG(id, 'ftw', .1); addG(id, 'cnd', .1); }
    if (p.pos === 'FO') for (const k of FOK) addG(id, k, foa ? .15 : .08);
    if (p.pos === 'G' && !foa) for (const k of GKK) addG(id, k, .08);
   }
   save(); LOG.grow++;
  } catch (e) { fail('grow', e); }
 }, 1500);
 // practice: every practice session gives the practiced players a bit of footwork + conditioning
 try {
  const P0 = Wn.prac18Boost;
  let last = '';
  setInterval(() => {
   try {
    if (off() || Wn.__rl_no638grow) return; const S = S0(); const b = S && S.prac18 && S.prac18.b; if (!b) return;
    const k = JSON.stringify(b); if (k === last) return; const prev = last ? JSON.parse(last) : null; last = k; if (!prev) return;
    for (const pid in b) if ((b[pid] || 0) > (prev[pid] || 0)) { addG(pid, 'ftw', .1); addG(pid, 'cnd', .1); }
    save();
   } catch (e) { fail('prac', e); }
  }, 2000);
  void P0;
 } catch (e) { fail('prac0', e); }


 /* ---- 1.7 (Charlie, Dec 6): the cards you flip at the end of a season keep what the season's play + practice added
  *  (capped at +3), on every stat; playing with your cards keeps growing the new stats (small, capped). ---- */
 const cOf = pid => { const e = load().g[pid]; return e && e._c ? e._c / 10 : 0; };
 let known = null;
 setInterval(() => {
  try {
   if (off() || Wn.__rl_no638grow || !Wn.V22 || !V22.st) return;
   const C = V22.st().cards || {}, ids = Object.keys(C);
   if (!known) { known = new Set(ids); return; }
   const S = S0(); let any = false;
   for (const id of ids) {
    if (known.has(id)) continue; known.add(id);
    if (!S || !S.team) continue;
    let mine = false; try { mine = teamRosterIds(S.team, 'season').includes(id); } catch (e) {}
    if (!mine) continue;
    let pb = 0; try { if (typeof Wn.prac18Boost === 'function') pb = (Wn.prac18Boost(S) || {})[id] || 0; } catch (e) {}
    const d = Math.min(CCAP, (S.dev && S.dev[id] || 0) + pb);
    if (d > 0) { const st = load(), e = st.g[id] = st.g[id] || {}; e._c = Math.max(e._c | 0, Math.round(d * 10)); any = true; }
   }
   if (any) save();
  } catch (e) { fail('carry', e); }
 }, 2000);
 /* ================= 3) the card ================= */
 // 1.7 (Charlie, Dec 7): CREW is WHITE on the bars + key (the boosted number stays orange); the BASE key square shows all three
 // base colours (green / yellow / red). Kill: window.__rl_no639key
 const AWON = () => !Wn.__rl_no639award;
 const COL = { grow: '#36d6d0', item: '#ff5ad2', crew: Wn.__rl_no639key ? '#ff9a2e' : '#ffffff', award: '#ff9a2e' }, CREWNUM0 = '#ff9a2e';
 // AWARDS took orange, so a crew-boosted number now shows white (the CREW colour)
 const numCol = r => (r.award || 0) > 0 ? COL.award : r.crew > 0 ? (AWON() ? COL.crew : CREWNUM0) : r.item > 0 ? COL.item : COL.grow;
 const BASE3 = ['#7dff7a', '#ffd23a', '#ff8a7a'];
 const baseCol = v => v >= 85 ? '#7dff7a' : v >= 70 ? '#ffd23a' : '#ff8a7a';
 const mini = (s, x, y, col, k) => { try { const c = Math.max(1, Math.round((k || .75) * RR)) / RR; return textMini(s, x + (String(s).length * 4 * c - c) / 2, y, col, k || .75); } catch (e) { return 0; } };
 const cellOf = k => { try { return Math.max(1, Math.round(k * RR)) / RR; } catch (e) { return k; } };
 function miniFit(s, x, y, maxW, col) { s = String(s); let k = .75; const w = n => n.length * 4 * cellOf(k) - cellOf(k); while (w(s) > maxW && k > .4) k -= .05; while (w(s) > maxW && s.length > 3) s = s.slice(0, -1); return mini(s, x, y, col, k); }
 function seasonPairs(d) {
  const s = d.season;
  const L = !s ? [['GP', 0]] : d.pos === 'G' ? [['GP', s.gp], ['SAVES', s.sv], ['SV PCT', s.svp == null ? '-' : s.svp], ['GB', s.gb]] : d.pos === 'FO' ? [['GP', s.gp], ['FO', s.fo], ['FO PCT', s.fop == null ? '-' : s.fop], ['GB', s.gb], ['G', s.g], ['A', s.a]] : [['GP', s.gp], ['G', s.g], ['A', s.a], ['PTS', s.pts], ['GB', s.gb], ['CT', s.ct], ['TO', s.to]];
  return L;
 }
 function drawCard() {
  const c = lobby.card, d = lobbyCardData(c.pid); if (!d) { lobby.card = null; return; }
  const Ls = layers(c.pid); if (!Ls) { lobby.card = null; return; }
  rect(0, 0, W, H, 'rgba(0,0,0,.62)');
  hit('CLOSE CARD BG', 0, 0, W, H, () => { lobby.card = null; }, 'CLOSE CARD BG');
  const tm = T(d.team), w = Math.min(W - 10, 316), h = Math.min(H - 6, 174), x = Math.round(W / 2 - w / 2), y = Math.round(H / 2 - h / 2);
  hit('CARD638', x, y, w, h, () => {}, 'CARD638');
  rect(x - 2, y - 2, w + 4, h + 4, '#000'); rect(x, y, w, h, '#101a22');
  rect(x, y, w, 26, tm.c1); rect(x, y + 24, w, 2, tm.c2); rect(x, y, w, 1, 'rgba(255,255,255,.3)');
  const fg = textOn(tm.c1);
  lobbyNum(d.num, x + 6, y + 4, 2, fg);
  text(d.ln, x + 6 + lobbyNumW(d.num, 2) + 8, y + 4, 2, fg);
  text(d.n.toUpperCase() + '  -  ' + d.posName, x + 6, y + 17, 1, fg);
  rect(x + w - 42, y + 3, 38, 20, '#0b1a20');
  text('OVR', x + w - 23, y + 5, 1, '#8fe3f0', 'center');
  text(String(d.ovr), x + w - 23, y + 12, 2, '#ffe14d', 'center');
  if (d.ovr !== d.ovr0) { const up = d.ovr > d.ovr0, ax = x + w - 7, ay = y + 14; for (let i = 0; i < 3; i++) rect(ax - i, up ? ay + i : ay + 2 - i, 2 * i + 1, 1, up ? '#3fe05a' : '#ff4a3a'); }
  // ---- ratings (left) ----
  const LW = Math.round(w * .52), lx = x + 6, rows = Ls.rows, step = rows.length > 10 ? 7 : 8;
  text('RATINGS', lx, y + 31, 1, '#ffe14d');
  const labW = 50, bw = LW - labW - 20, bx = lx + labW;
  let yy = y + 40;
  for (const r of rows) {
   text(r.n.length * 4 > labW + 2 ? r.n.slice(0, 12) : r.n, lx, yy, 1, r.nw ? '#bfefff' : '#cfe');
   rect(bx, yy, bw, 5, '#22313d');
   let px = bx; const seg = (v, col) => { if (v <= 0) return; const cp = CAP670(c.pid), ww = Math.max(1, Math.round(bw * Math.min(cp, v) / cp)); const rem = bx + bw - px; const w2 = Math.min(ww, rem); if (w2 > 0) { rect(px, yy, w2, 5, col); px += w2; } };
   seg(r.base, baseCol(r.base)); seg(r.grow, COL.grow); seg(r.item, COL.item); seg(r.award || 0, COL.award); seg(r.crew, COL.crew);
   const boosted = r.grow + r.item + r.crew + (r.award || 0) > .5;
   text(String(r.v), bx + bw + 3, yy, 1, boosted ? numCol(r) : '#fff');
   yy += step;
  }
  // ---- this season + boosts (right) ----
  const rx = x + LW + 10, rw = x + w - 6 - rx;
  text('THIS SEASON', rx, y + 31, 1, '#ffe14d');
  const pr = seasonPairs(d); let sy = y + 40;
  for (let i = 0; i < pr.length; i += 2) {
   const a = pr[i], b = pr[i + 1], cw = Math.floor(rw / 2);
   text(a[0], rx, sy, 1, '#cfe'); text(String(a[1]), rx + cw - 6, sy, 1, '#fff', 'right');
   if (b) { text(b[0], rx + cw, sy, 1, '#cfe'); text(String(b[1]), rx + rw, sy, 1, '#fff', 'right'); }
   sy += 8;
  }
  if (d.inj) { text((d.inj.conc ? 'CONCUSSION' : 'INJURED') + ' - ' + (d.inj.g >= 99 ? 'SEASON' : d.inj.g + ' G'), rx, sy, 1, d.inj.conc ? '#ffb14d' : '#ff9a8a'); sy += 8; }
  sy += 3;
  // 1.7 (Charlie: 'don't list which items boost him - the key says pink = items'). Kill __rl_no638src
  if (Wn.__rl_no638src) text('BOOSTS', rx, sy, 1, '#ffe14d'); sy += 9;
  const maxY = y + h - 44;
  if (!Wn.__rl_no638src) { if (!Wn.__rl_no638ovr) { const words = OVRNOTE.split(' '); let ln = ''; for (const w of words) { const t2 = ln ? ln + ' ' + w : w; if (t2.length * 4 > rw) { if (sy > maxY) break; text(ln, rx, sy, 1, '#ffe14d'); sy += 7; ln = w; } else ln = t2; } if (ln && sy <= maxY) text(ln, rx, sy, 1, '#ffe14d'); } }
  else if (!Ls.src.length) { miniFit('NOTHING ON HIM YET', rx, sy, rw, '#8fa6b0'); }
  else for (const s of Ls.src) {
   if (sy > maxY) { miniFit('+ MORE', rx, sy, rw, '#8fa6b0'); break; }
   rect(rx, sy, 4, 4, COL[s.c]);
   miniFit(s.n, rx + 6, sy, rw - 6, '#e8f4f8'); sy += 5;
   if (s.w) { miniFit(s.w, rx + 6, sy, rw - 6, COL[s.c]); sy += 6; } else sy += 1;
   sy += 1;
  }
  // ---- key ----
  const ky = y + h - 38, K = [['BASE', '#7dff7a'], ['PLAY+PRACTICE', COL.grow], ['ITEMS', COL.item]].concat(AWON() ? [['AWARDS', COL.award]] : []).concat([['CREW', COL.crew]]);
  rect(x + 4, ky - 2, w - 8, 9, '#0b141a');
  let kx = x + 8; const tot = K.reduce((s, q) => s + 6 + q[0].length * 3 + 8, 0), gap = Math.max(3, Math.floor((w - 16 - tot + 8 * K.length) / K.length));
  for (const [lab, col] of K) { if (lab === 'BASE' && !Wn.__rl_no639key) { for (let i = 0; i < 3; i++) rect(kx + i * 2, ky, 2, 4, BASE3[i]); kx += 8; } else { rect(kx, ky, 4, 4, col); kx += 6; } const ww = mini(lab, kx, ky, '#cfe', .75) || lab.length * 3; kx += ww + gap; }
  // ---- stick line + close ----
  // 1.6.2 (Charlie, Dec 10: CLOSE sat over the stick line - 'LEFTY R-STK .. L-STK .. LE' ran under it): the stick line keeps to
  //  the left of CLOSE (smaller letters if it's long), CLOSE sits bottom-right. Kill __rl_no646stat
  const n646 = !!Wn.__rl_no646stat;
  if (Wn.V17) { const s17 = V17.stickRatings(PP(d.pid)), st = (s17.hand === 'L' ? 'LEFTY' : 'RIGHTY') + '  R-STK ' + s17.R + '  L-STK ' + s17.L + (Wn.V20 ? V20.cardTag(d.pid) : ''); const mw = w - 90;
   if (n646 || textW(st) <= mw) text(st, x + 6, y + h - (n646 ? 28 : 15), 1, '#ffe14d'); else miniFit(st, x + 6, y + h - 14, mw, '#ffe14d'); }
  if (n646) button('CLOSE', x + w / 2 - 34, y + h - 19, 68, 16, () => { lobby.card = null; }, { bg: '#c9d6d9' });
  else button('CLOSE', x + w - 74, y + h - 20, 68, 16, () => { lobby.card = null; }, { bg: '#c9d6d9' });
 }
 try {
  const DLC0 = Wn.drawLobbyCard;
  if (typeof DLC0 === 'function') {
   const DLC = function () {
    try { const c = lobby.card; if (!off() && !Wn.__rl_no638ui && c && c.kind !== 'locked' && c.pid && PP(c.pid)) { drawCard(); return; } } catch (e) { fail('card', e); }
    return DLC0.apply(this, arguments);
   };
   Object.keys(DLC0).forEach(k => { try { DLC[k] = DLC0[k]; } catch (e) {} }); Wn.drawLobbyCard = DLC;
  }
 } catch (e) { fail('wrapCard', e); }

 /* ---- the card pop-up (locker / packs): the RATINGS line becomes the same bars ---- */
 // 1.7 (Charlie): how OVR works, on every card pop-up + the lobby card. Kill __rl_no638ovr
 const OVRNOTE = "OVR ONLY GOES UP BY PLAYING + PRACTICING WITH HIM. ITEMS + CREW BOOST HIS STATS IN GAME, NOT HIS OVR. A HIGHER OVR NEVER CHANGES THE CARD'S RARITY.";
 const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 function html(pid) {
  const Ls = layers(pid); if (!Ls) return '';
  const rows = Ls.rows.map(r => { const cp = CAP670(pid), pc = v => (100 * Math.min(cp, Math.max(0, v)) / cp).toFixed(1); let used = 0; const seg = (v, col) => { if (v <= 0) return ''; const a = Math.min(100 - used, +pc(v)); used += a; return a > 0 ? '<i style="width:' + a + '%;background:' + col + '"></i>' : ''; };
   const bst = r.grow + r.item + r.crew + (r.award || 0) > .5, vc = bst ? numCol(r) : '#fff';
   return '<div class="r638"><span' + (r.nw ? ' class="nw"' : '') + '>' + r.n + '</span><b>' + seg(r.base, baseCol(r.base)) + seg(r.grow, COL.grow) + seg(r.item, COL.item) + seg(r.award || 0, COL.award) + seg(r.crew, COL.crew) + '</b><em style="color:' + vc + '">' + r.v + '</em></div>'; }).join('');
  const src = Ls.src.length ? Ls.src.map(s => '<div class="s638"><i style="background:' + COL[s.c] + '"></i>' + esc(s.n) + (s.w ? ' <u style="color:' + COL[s.c] + '">' + esc(s.w) + '</u>' : '') + '</div>').join('') : '<div class="s638 none">NOTHING ON HIM YET</div>';
  const key = [['BASE', Wn.__rl_no639key ? '#7dff7a' : 'linear-gradient(90deg,' + BASE3[0] + ' 0 33%,' + BASE3[1] + ' 33% 67%,' + BASE3[2] + ' 67%)'], ['PLAY+PRACTICE', COL.grow], ['ITEMS', COL.item]].concat(AWON() ? [['AWARDS', COL.award]] : []).concat([['CREW', COL.crew]]).map(q => '<span><i style="background:' + q[1] + (q[0] === 'BASE' && !Wn.__rl_no639key ? ';width:9px' : '') + '"></i>' + q[0] + '</span>').join('');
  return '<div class="st638"><div class="h638">RATINGS</div><div class="g638" style="grid-template-rows:repeat(' + Math.ceil(Ls.rows.length / 2) + ',auto);grid-auto-flow:column">' + rows + '</div><div class="k638">' + key + '</div>' + (Wn.__rl_no638ovr ? '' : '<div class="o638">' + OVRNOTE + '</div>') + (Wn.__rl_no638src ? '<div class="h638">BOOSTS</div>' + src : '') + '</div>';
 }
 const css = D.createElement('style');
 css.textContent = '#panel .st638{margin:4px 0 2px;width:100%;font-size:9px;line-height:1.15}#panel .st638 .h638{color:#ffe14d;margin:3px 0 2px}' +
  '#panel .st638 .g638{display:grid;grid-template-columns:1fr 1fr;column-gap:12px}#panel .st638 .r638{display:grid;grid-template-columns:72px 1fr 18px;align-items:center;gap:4px;margin:1px 0}#panel .st638 .r638 span{color:#cfe;white-space:nowrap;overflow:hidden}#panel .st638 .r638 span.nw{color:#bfefff}' +
  '#panel .st638 .r638 b{display:flex;height:6px;background:#22313d;overflow:hidden}#panel .st638 .r638 b i{display:block;height:100%}#panel .st638 .r638 em{font-style:normal;text-align:right}' +
  '#panel .st638 .k638{display:flex;flex-wrap:wrap;gap:4px 8px;margin:4px 0;padding:3px 4px;background:#0b141a;color:#cfe;font-size:8px}#panel .st638 .k638 i,#panel .st638 .s638 i{display:inline-block;width:6px;height:6px;margin-right:3px;vertical-align:middle}' +
  '#panel .st638 .o638{color:#ffe14d;font-size:8px;margin:2px 0 3px;line-height:1.3}' +
  '#panel .st638 .s638{color:#e8f4f8;font-size:8px;margin:1px 0}#panel .st638 .s638 u{text-decoration:none}#panel .st638 .s638.none{color:#8fa6b0}';
 (D.head || D.documentElement).appendChild(css);
 function wrapPop() {
  const V = Wn.V22; if (!V || typeof V.popHtml !== 'function' || V.popHtml.__ns638) return !!(V && V.popHtml && V.popHtml.__ns638);
  const P0 = V.popHtml;
  const P1 = function () {
   const h = P0.apply(this, arguments);
   try {
    if (off() || Wn.__rl_no638ui || !h) return h;
    const m = /data-a="v22close"/.test(h) && h.match(/<span><b>RATINGS:<\/b>[^<]*<\/span>/); if (!m) return h;
    const pm = h.match(/data-pid="([^"]+)"/) || []; let pid = pm[1];
    if (!pid) { try { pid = V.popPid && V.popPid(); } catch (e) {} }
    if (!pid || !PP(pid)) { const nm = (h.match(/<div class="pt17"[^>]*>([^<]+)<\/div>/) || [])[1]; if (nm) pid = Object.keys(PLAYERS).find(id => String(PLAYERS[id].n).toUpperCase() === nm.trim()); }
    if (!pid || !PP(pid)) return h;
    return h.replace(m[0], html(pid));
   } catch (e) { fail('pop', e); return h; }
  };
  P1.__ns638 = 1; Object.keys(P0).forEach(k => { try { P1[k] = P0[k]; } catch (e) {} }); V.popHtml = P1; return true;
 }
 if (!wrapPop()) { let n = 0; const iv = setInterval(() => { if (wrapPop() || ++n > 40) clearInterval(iv); }, 500); }



 // the carried card growth counts in play too (offline only, like the season's own growth)
 try {
  const RF0 = Wn.rf;
  if (typeof RF0 === 'function') Wn.rf = function (pl, k) {
   const r = RF0.apply(this, arguments);
   try { if (!pl || !pl.id || off() || Wn.__rl_no638grow) return r; const e = load().g[pl.id]; if (!e || !e._c || onl()) return r; const S = S0(); if (S && S.dev && S.dev[pl.id] && typeof game !== 'undefined' && game && game.mode === 'season') return r; return Math.max(-2, Math.min(2, r + (e._c / 10) / 12)); } catch (e) { return r; }
  };
 } catch (e) { fail('rf', e); }
 /* ================= 4) small gameplay effects (kill __rl_no638fx) ================= */
 const fxOff = () => off() || !!Wn.__rl_no638fx;
 const onl = () => { try { const G = game; return !!(G && (G.online || (G.meta && G.meta.online))); } catch (e) { return false; } };
 const nrm = v => Math.max(-2, Math.min(2, (v - 75) / 12));
 // FOOTWORK: dodges (a little)
 try {
  const DS0 = Wn.dodgeSkill;
  if (typeof DS0 === 'function') Wn.dodgeSkill = function (c) { const r = DS0.apply(this, arguments); try { if (fxOff() || !c || !c.pl) return r; LOG.fx.ftw = (LOG.fx.ftw | 0) + 1; return r + .08 * nrm(val(c.pl.id, 'ftw', onl())); } catch (e) { return r; } };
 } catch (e) { fail('fx ftw', e); }
 // CONDITIONING: stamina (v422st) drains a bit slower / faster
 try {
  const ST0 = Wn.step;
  if (typeof ST0 === 'function') Wn.step = function () {
   let G = null, snap = null;
   try { G = typeof game !== 'undefined' ? game : null; if (!fxOff() && G && G.st422 && G.st422.v) snap = Object.assign({}, G.st422.v); } catch (e) {}
   const r = ST0.apply(this, arguments);
   try {
    if (snap && G && G.st422 && G.st422.v) { const V = G.st422.v, on = onl();
     for (const k in V) { const b = snap[k]; if (b == null || !(V[k] < b)) continue; const id = k.slice(k.indexOf(':') + 1); const m = Math.max(.88, Math.min(1.12, 1 - (val(id, 'cnd', on) - 75) / 200)); V[k] = Math.max(0, b - (b - V[k]) * m); }
     LOG.fx.cnd = (LOG.fx.cnd | 0) + 1; }
   } catch (e) { fail('fx cnd', e); }
   return r;
  };
 } catch (e) { fail('fx cnd0', e); }
 // GOALIES: LOW SHOTS / HIGH SHOTS / UP CLOSE - slight (+/- 4% reach)
 function gkAdj(gk, near, high) {
  try { if (fxOff() || !gk || !gk.pl || !gk.reach) return; const k = near ? 'gup' : high ? 'ghi' : 'glo', v = val(gk.pl.id, k, onl()); gk.reach *= 1 + Math.max(-.04, Math.min(.04, (v - 80) / 400)); LOG.fx.gk = (LOG.fx.gk | 0) + 1; } catch (e) { fail('fx gk', e); }
 }
 for (const [fn, gkOf, gx] of [['releaseShot', G => G.goalie, () => typeof DGX !== 'undefined' ? DGX : null], ['dShoot', G => G.gk2, () => typeof GX !== 'undefined' ? GX : null]]) {
  try {
   const F0 = Wn[fn]; if (typeof F0 !== 'function') continue;
   Wn[fn] = function () {
    let x0 = null, y0 = null; try { const b = game.ball; x0 = b.x; y0 = b.y; } catch (e) {}
    const r = F0.apply(this, arguments);
    try { const G = game, X = gx(); if (G && X != null && x0 != null) gkAdj(gkOf(G), Math.hypot(X - x0, (typeof CY !== 'undefined' ? CY : y0) - y0) < 44, !!(G.ball && G.ball.high)); } catch (e) {}
    return r;
   };
  } catch (e) { fail('fx ' + fn, e); }
 }
 Wn.NS638 = { LOG, NAME, NEW, KEYS, seed, layers, val, gOf, addG, ovrAdd, html, special };
})();
