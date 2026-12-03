/* v634car.js - BAGGA LAX 1.6 B30 (Friday): CAREER CARD FOLLOWS THE CAREER + BOX WINTERS KEEP YOUR BOX TEAM. Load after v631gfix6.js.
 * 1) CARD STUCK AS A BOX PLAYER (Charlie screenshot: PRO YEAR 2, SAN FRANCISCO, field season - card drew him as a box player).
 *    Cause: card art is cached per (card id + team) only (cards22 artCanvas / artUrl). During the box winter the box flag
 *     (v631gfix6) is on his player object, and his player object still carried his PRO team (PLAYERS[CAR459-ME].team is only
 *     refreshed when he levels up), so cards drawn then (box draft night card, lobby, locker, career screen alias
 *     CAR459-ART-*) cached BOX art under the PRO team key. Back in the pro season the same key = the cached box art, forever
 *     (till an app restart). The other way round too: a card drawn before the 400 ms flag tick cached FIELD art under the
 *     box team key. After the winter his player object kept the BOX team (kit) until his next level-up.
 *    Fix (kill __rl_no634card): the card look is read from the live career at draw time, every draw:
 *     - his player objects (CAR459-ME, the live card CAR459-L-*, the career screen alias) get team = the career's current
 *       team and the box flag exactly when the career is in its box winter (same x631cbx mark as v631gfix6), before the art
 *       is asked for;
 *     - box-look art is cached under its own card id (<id>-BX634, an alias of the same player), so box art and field art
 *       can never share a cache entry again; the card itself (name, number, OVR, position, rarity, team, logo) is unchanged.
 *     - his jersey number everywhere (lobby hero, card faces, his games) = the number he picked (was a seeded one, e.g. #41
 *       for a #7, in the career lobby). Kill __rl_no634num.
 *     - the career card on the career screen says BOX while the box winter runs (it said PRO).
 * 2) BOX WINTER RE-DRAFT (Charlie: had to go through the BOX DRAFT again although he was already on a box team).
 *    Cause: v630car ran the draft every winter (it kept only the last team's name, no box contract).
 *    Fix (kill __rl_no634box): the BOX DRAFT is the first winter only. The draft gives a 2-winter box deal. Every later winter
 *     he goes straight back to his box team (no draft, same box stats + history). When the box deal is up, the winter box
 *     card shows his box offers (re-sign, or sign with up to 3 other box teams: years + salary), like pro free agency.
 *     Old saves (a box winter played before this): their box team is kept, one more winter on that deal. Pro side unchanged.
 *     Kept in the career save (rl_car459 -> bx630.ct / bx630.offers). No new keys.
 * 3) ITEMS ACROSS THE BOX WINTER (kill __rl_no634gear): entering the box winter, items not allowed in box (visor, leather
 *    helmet, goalie shorts on a goalie - BOXGEAR602 rules) come OFF his career card for real, so the locker counts them as
 *    spares again, and the emptied slots get AUTO BEST's pick of box-legal items you have spare. Back in the field season
 *    the items taken off go back on (empty slots, if still spare) - nothing lost, nothing doubled. Remembered in bx630.held.
 * No ids, rl_* keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, CA = Wn.CAR459;
 if (Wn.X634 || !CA || !CA.on || Wn.__rl_v124gb) return;
 const LOG = { err: 0, errs: [], sync: 0, alias: 0, join: 0, draft: 0, sign: 0, strip: 0, fill: 0, back: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const offC = () => !!Wn.__rl_no634card, offB = () => !!Wn.__rl_no634box || !Wn.BOX601 || !Wn.CAR630, offG = () => !!Wn.__rl_no634gear;
 const ME = CA.ME || 'CAR459-ME', SFX = '-BX634';
 const car = () => { try { return CA.get(); } catch (e) { return null; } };
 const liveId = () => { try { return Wn.V480 && V480.liveId ? V480.liveId() : null; } catch (e) { return null; } };
 // box look = the career is in its box winter right now (and the box card look of v631gfix6 is on)
 function boxNow(C) {
  C = C || car(); if (!C) return false;
  if (Wn.__rl_no631cbx || Wn.__rl_no631 || !Wn.X631G6) return false;
  return C.stage === 'box' || C.lvl === 'box';
 }
 const artId = C => C && C.id && C.me ? 'CAR459-ART-' + C.id + '-' + C.me.skin : null;
 const isCarPid = pid => { const s = String(pid || ''); return s === ME || (/^CAR459-(L|ART)-/.test(s) && s.slice(-SFX.length) !== SFX); };

 /* ---------- 1) the card look from live career state ---------- */
 function sync() {
  if (offC()) return;
  const C = car(); if (!C || !C.me || C.stage === 'done') return;
  const box = boxNow(C), seen = new Set();
  for (const id of [ME, liveId(), artId(C)]) {
   const p = id && typeof PLAYERS !== 'undefined' ? PLAYERS[id] : null; if (!p || seen.has(p)) continue; seen.add(p);
   if (C.team && p.team !== C.team) { p.team = C.team; LOG.sync++; }
   if (box && !p.box601) { p.box601 = true; p.x631cbx = 1; LOG.sync++; }
   else if (!box && p.x631cbx) { delete p.box601; delete p.x631cbx; LOG.sync++; }
  }
 }
 // box art under its own id: <id>-BX634 = the same player object
 function route(pid) {
  if (offC() || !isCarPid(pid)) return pid;
  try {
   sync();
   const p = PLAYERS[pid]; if (!p || !p.box601 || !p.x631cbx) return pid;
   const a = pid + SFX; if (PLAYERS[a] !== p) { PLAYERS[a] = p; LOG.alias++; }
   return a;
  } catch (e) { fail('route', e); return pid; }
 }
 try {
  if (Wn.V22) for (const fn of ['artCanvas', 'artUrl']) {
   const A0 = V22[fn]; if (typeof A0 !== 'function') continue;
   V22[fn] = function (pid) { const a = route(pid); if (a === pid) return A0.apply(this, arguments); const g = Array.prototype.slice.call(arguments); g[0] = a; return A0.apply(this, g); };
  }
  if (Wn.V22 && typeof V22.cardHtml22 === 'function') { const H0 = V22.cardHtml22; V22.cardHtml22 = function (pid) { try { if (isCarPid(pid)) sync(); } catch (e) {} return H0.apply(this, arguments); }; }
 } catch (e) { fail('wrapArt', e); }
 // the career screen card: BOX while the box winter runs
 try {
  const R0 = PANEL_RENDER.car459;
  if (typeof R0 === 'function') PANEL_RENDER.car459 = function () {
   try { sync(); } catch (e) {}
   let h = R0.apply(this, arguments);
   try {
    if (typeof h !== 'string') return h;
    const C = car();
    if (!offC() && C && C.stage === 'box') h = h.replace(/(<div class="c9card[^"]*"[^>]*><div class="lv"><span>)[^<]*(<\/span>)/, '$1BOX$2');
    if (!offB()) h = winterBox(h, C);
   } catch (e) { fail('render', e); }
   return h;
  };
 } catch (e) { fail('wrapRender', e); }

 // his jersey number = the number he picked (the lobby hero / team number pass gave him a seeded one, e.g. #41 for a #7)
 try {
  const RN0 = Wn.realNum15;
  if (typeof RN0 === 'function') Wn.realNum15 = function (p) {
   try { if (!offC() && !Wn.__rl_no634num && p && (p.id === ME || p.car480 === 1) && (p.car459 === 1 || p.car480 === 1)) { const C = car(); if (C && C.me && C.stage !== 'done' && C.me.num != null && C.me.num !== '') return +C.me.num; } } catch (e) {}
   return RN0.apply(this, arguments);
  };
 } catch (e) { fail('wrapNum', e); }
 const myNum = pl => { try { if (offC() || Wn.__rl_no634num || !pl || !((pl.id === ME && pl.car459 === 1) || pl.car480 === 1)) return null; const C = car(); return C && C.me && C.stage !== 'done' && C.me.num != null && C.me.num !== '' ? +C.me.num : null; } catch (e) { return null; } };
 try {
  const J0 = Wn.jerseyNo;
  if (typeof J0 === 'function') Wn.jerseyNo = function (pl) { const n = myNum(pl); return n != null ? n : J0.apply(this, arguments); };
 } catch (e) { fail('wrapJno', e); }

 /* ---------- 2) box winters after the first: your box team, box contract, box free agency ---------- */
 const P = id => (typeof PP === 'function' ? PP(id) : PLAYERS[id]);
 const boxIds = () => { try { BOX601.build(); BOX601.reg(true); return BOX601.TEAMS.map(t => t.id); } catch (e) { return []; } };
 const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
 const blank = () => ({ gp: 0, g: 0, a: 0, gb: 0, ct: 0, sv: 0, sa: 0, ga: 0, fow: 0, fot: 0, sh: 0, to: 0, w: 0, l: 0 });
 function rr(teams) {   // the same schedule as v630car
  const t = teams.slice(); if (t.length % 2) t.push('BYE');
  const n = t.length, out = [];
  for (let r = 0; r < n - 1; r++) { const rd = []; for (let i = 0; i < n / 2; i++) { const a = t[i], b = t[n - 1 - i]; if (a !== 'BYE' && b !== 'BYE') rd.push(r % 2 ? [b, a] : [a, b]); } out.push(rd); t.splice(1, 0, t.pop()); }
  return out;
 }
 const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 const ovr = () => { try { return CA.ovrMe(); } catch (e) { return 75; } };
 const askSal = () => Math.max(20, Math.round((ovr() - 55) * 2.5 / 5) * 5);   // box pays less than pro ($K a winter)
 // his box deal: { t: team, left: winters left on it (this one included), yrs, sal }
 function ctOf(C) {
  const B = C && C.bx630; if (!B) return null;
  const ids = boxIds();
  if (B.ct && B.ct.t && ids.includes(B.ct.t)) return B.ct;
  if (B.lastTeam && ids.includes(B.lastTeam)) { B.ct = { t: B.lastTeam, left: Math.max(0, 2 - (B.seasons | 0)), yrs: 2, sal: askSal(), old: 1 }; return B.ct; }   // old save: drafted under v630 = a 2-winter deal
  return null;
 }
 function offers(C) {
  const B = C.bx630, ct = ctOf(C);
  if (B.offers && B.offers.yr === C.yr && Array.isArray(B.offers.list)) return B.offers.list;
  const a = askSal(), ids = boxIds().filter(t => t !== ct.t);
  const need = t => { try { return (BOX601.TEAMS.find(x => x.id === t).roster || []).filter(x => P(x) && P(x).pos === C.me.pos).length; } catch (e) { return 9; } };
  const list = [{ t: ct.t, sal: a, yrs: 2, stay: 1 }];
  for (const t of shuffle(ids).sort((x, y) => need(x) - need(y)).slice(0, 3)) list.push({ t: t, sal: Math.round(a * (.9 + Math.random() * .3) / 5) * 5, yrs: 1 + Math.floor(Math.random() * 3) });
  B.offers = { yr: C.yr, list: list }; CA.save();
  return list;
 }
 // start the box winter on a team without a draft (v630car's season, the same league shape)
 function join(team, how) {
  const C = car(); if (!C || !CAR630.canStart()) return null;
  const ids = boxIds(); if (ids.length < 4 || !ids.includes(team)) return null;
  const yr = C.yr;
  C.bx630 = Object.assign({}, C.bx630 || {}, { yr: yr, team: team, no: 0, rd: 0, n: ids.length, picks: [], prev: { lvl: C.lvl, team: C.team, stage: C.stage, L: C.L, last: C.last || null } });
  delete C.bx630.doneYr;
  C.lvl = 'box'; C.team = team; C.stage = 'box';
  const teams = shuffle(ids.slice()), rounds = rr(teams).slice(0, 8);
  C.L = { lvl: 'box', yr: yr, nm: 'BOX WINTER ' + yr, team: team, teams: teams, rounds: rounds, wk: 0, table: {}, mine: [], st: blank(), phase: 'reg', po: null, poN: 4, poNames: ['SEMIFINAL', 'BOX CHAMPIONSHIP'] };
  for (const t of teams) C.L.table[t] = { w: 0, l: 0, gf: 0, ga: 0 };
  C.last = null;
  (C.log = C.log || []).push({ y: yr, s: how === 'fa' ? 'BOX FREE AGENCY: SIGNED WITH ' + CA.tname(team) : how === 're' ? 'BOX: RE-SIGNED WITH ' + CA.tname(team) : 'BOX WINTER: BACK WITH ' + CA.tname(team) });
  CA.save();
  LOG.join++;
  try { gearTick(); } catch (e) {}
  try { if (Wn.V17 && V17.toast) V17.toast((how === 'fa' ? 'BOX: SIGNED WITH ' : how === 're' ? 'BOX: RE-SIGNED WITH ' : 'BOX WINTER: BACK WITH ') + CA.tname(team), '#ff4f5e'); } catch (e) {}
  return C.bx630;
 }
 function winter(v) {
  const C = car(); if (!C || !CAR630.canStart()) return null;
  const ct = ctOf(C);
  if (!ct) {   // first winter: the box draft (v630car) + a 2-winter rookie box deal
   const r = CAR630.start(); if (!r) return null;
   const C2 = car(); C2.bx630.ct = { t: C2.bx630.team, left: 2, yrs: 2, sal: askSal(), from: C2.yr }; delete C2.bx630.offers; CA.save(); LOG.draft++;
   try { gearTick(); } catch (e) {}
   return r;
  }
  if (ct.left > 0) return join(ct.t, 'back');
  // box deal up: re-sign or sign elsewhere (v = team id from the offers)
  const o = offers(C).find(x => x.t === v); if (!o) return null;
  const r = join(o.t, o.stay ? 're' : 'fa'); if (!r) return null;
  const C2 = car(); C2.bx630.ct = { t: o.t, left: o.yrs, yrs: o.yrs, sal: o.sal, from: C2.yr }; delete C2.bx630.offers; CA.save(); LOG.sign++;
  return r;
 }
 // the winter choice card (replaces v630car's ENTER THE BOX DRAFT box once he has a box team)
 function winterBox(h, C) {
  if (!C || !CAR630.canStart() || h.indexOf('id="car630"') < 0) return h;
  const ct = ctOf(C); if (!ct) return h;
  const k = h.indexOf('<div class="box" id="car630"'); if (k < 0) return h;
  const n = C.bx630.seasons | 0, tn = CA.tname(ct.t);
  const hd = '<div class="box" id="car630" style="border-color:#ff4f5e"><div class="row" style="align-items:center;gap:10px;flex-wrap:wrap"><div style="flex:1 1 auto"><b style="color:#ff4f5e">WINTER: BOX LAX?</b><div class="note">';
  const tail = (C.callup ? ' OR THE WORLD GAMES' : '') + '.' + (n ? ' BOX WINTERS PLAYED: ' + n + '.' : '') + '</div></div>';
  let out;
  if (ct.left > 0) out = hd + 'YOUR CHOICE - PLAY THIS WINTER WITH YOUR BOX TEAM ' + E(tn) + ' (BOX DEAL: ' + ct.left + ' WINTER' + (ct.left > 1 ? 'S' : '') + ' LEFT, $' + (ct.sal | 0) + 'K), THEN COME BACK FOR YOUR NEXT PRO SEASON' + tail +
   '<button type="button" data-a="car630" data-v="box" class="y">PLAY BOX WINTER</button></div></div>';
  else {
   const L = offers(C);
   out = hd + 'YOUR BOX DEAL WITH ' + E(tn) + ' IS UP. RE-SIGN OR SIGN WITH ANOTHER BOX TEAM, PLAY THE WINTER, THEN COME BACK FOR YOUR NEXT PRO SEASON' + tail + '</div>' +
    '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">' + L.map(o => '<button type="button" data-a="car630" data-v="' + E(o.t) + '"' + (o.stay ? ' class="y"' : '') + '>' + (o.stay ? 'RE-SIGN: ' : '') + E(CA.tname(o.t)) + ' - ' + o.yrs + ' YR' + (o.yrs > 1 ? 'S' : '') + ' $' + o.sal + 'K</button>').join('') + '</div></div>';
  }
  const M = '</button></div></div>', end = h.indexOf(M, k); if (end < 0) return h;
  return h.slice(0, k) + out + h.slice(end + M.length);
 }
 try {
  const A0 = PANEL_ACT.car630;
  PANEL_ACT.car630 = function (v) {
   if (offB()) return A0 ? A0.apply(this, arguments) : undefined;
   try {
    const r = winter(v);
    if (!r) { try { V17.toast('BOX WINTER NOT AVAILABLE RIGHT NOW', '#ffb14d'); } catch (e) {} }
   } catch (e) { fail('act', e); }
   try { panelDirty(); } catch (e) {}
  };
 } catch (e) { fail('wrapAct', e); }
 // the end of a box winter: one winter off the box deal (v630car rebuilds bx630 and dropped it)
 try {
  const D0 = CA.boxDone;
  if (typeof D0 === 'function') CA.boxDone = function () {
   const C = car(), B = C && C.bx630 ? C.bx630 : null, keep = B ? { ct: B.ct, held: B.held, auto: B.auto } : null;
   const ok = D0.apply(this, arguments);
   try {
    if (ok && keep && !offB()) {
     const C2 = car(), B2 = C2.bx630 || (C2.bx630 = {});
     if (keep.ct) B2.ct = Object.assign({}, keep.ct, { t: B2.lastTeam || keep.ct.t, left: Math.max(0, (keep.ct.left | 0) - 1) });
     if (keep.held) B2.held = keep.held;
     if (keep.auto) B2.auto = keep.auto;
     CA.save();
    } else if (ok && keep && keep.held) { const C2 = car(), B2 = C2.bx630 = C2.bx630 || {}; B2.held = keep.held; if (keep.auto) B2.auto = keep.auto; CA.save(); }
   } catch (e) { fail('done', e); }
   try { gearTick(); } catch (e) {}
   return ok;
  };
 } catch (e) { fail('wrapDone', e); }

 /* ---------- 3) box-illegal items off for the winter, back on after ---------- */
 const cstore = () => { try { return Wn.V28 && V28.cardStore ? V28.cardStore() : null; } catch (e) { return null; } };
 const banned = (pid, slot, id) => { try { return !!(Wn.BOXGEAR602 && BOXGEAR602.banned(pid, slot, id)); } catch (e) { return false; } };
 const free = id => { try { return V17.freeCount(id); } catch (e) { return 0; } };
 const BY = id => { try { return V17.BY[id]; } catch (e) { return null; } };
 function fits(pid, slot, id) {   // the plain item rules (position, goalie-only...) without the 'in use' rule
  const it = BY(id), p = P(pid); if (!it || !p || it.slot !== slot || it.b35 || it.tew25) return false;
  if (it.fo && p.pos !== 'FO') return false;
  if (it.gscGk && p.pos !== 'G') return false;
  if (it.gscField && p.pos === 'G') return false;
  if (slot === 'stick' && !it.fo && p.pos === 'G' && !it.gscGk) return false;
  return true;
 }
 function gearTick() {
  if (offG()) return;
  const C = car(), lid = liveId(), S = cstore();
  if (!C || !lid || !S || !C.bx630 || C.stage === 'done') return;
  const box = C.stage === 'box' || C.lvl === 'box';
  const e = S[lid] && typeof S[lid] === 'object' ? S[lid] : null;
  if (box) {
   if (C.bx630.held || !e) { if (!C.bx630.held) { C.bx630.held = {}; CA.save(); } return; }   // done once per winter
   const held = {}, n = Object.assign({}, e);
   for (const k of Object.keys(e)) if (e[k] && banned(lid, k, e[k])) { held[k] = e[k]; delete n[k]; }
   C.bx630.held = held;
   if (Object.keys(held).length) {
    S[lid] = n; LOG.strip += Object.keys(held).length;
    // AUTO BEST for the emptied slots: the best box-legal item you have spare
    for (const k of Object.keys(held)) {
     let best = null, bv = 0;
     for (const id of Object.keys((V17.ST() || {}).inv || {})) {
      if (!fits(lid, k, id) || banned(lid, k, id) || free(id) <= 0) continue;
      let v = 0; try { v = Wn.V581G && V581G.score ? V581G.score(id, lid) : 1; } catch (x) { v = 1; }
      v += ((BY(id) || {}).rar | 0) * .01;
      if (v > bv) { bv = v; best = id; }
     }
     if (best) { n[k] = best; C.bx630.auto = Object.assign(C.bx630.auto || {}, { [k]: best }); LOG.fill++; }
    }
    S[lid] = n;
    try { V28.save(); } catch (x) {} try { V17.save && V17.save(); } catch (x) {}
   }
   CA.save();
  } else if (C.bx630.held) {
   const held = C.bx630.held, auto = C.bx630.auto || {}, n = Object.assign({}, e || {});
   for (const k of Object.keys(held)) {
    const id = held[k];
    if (auto[k] && n[k] === auto[k]) delete n[k];        // the box stand-in goes back to the locker
    if (!n[k] && fits(lid, k, id) && free(id) > 0) { n[k] = id; LOG.back++; }
   }
   S[lid] = n;
   delete C.bx630.held; delete C.bx630.auto;
   try { V28.save(); } catch (x) {} CA.save();
  }
 }
 setInterval(() => { try { if (!offC()) sync(); } catch (e) { fail('sync', e); } try { gearTick(); } catch (e) { fail('gear', e); } }, 500);
 Wn.X634 = { LOG, sync, route, boxNow, ctOf, offers, join, winter, gearTick };
})();
