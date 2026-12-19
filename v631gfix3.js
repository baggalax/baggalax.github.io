/* v631gfix3.js - BAGGA LAX 1.6 B30 (Friday): BEARD GUARD LOOK, CLAUSE'S BEARD GUARD, TEAM CARDS, BOX HUD + COUNTDOWNS,
 * PACK RULES FOR THE CHRISTMAS CARDS. Load after v631gfix2.js (late loader list in v361p.js).
 * 1) BEARD GUARD LOOK (kill __rl_no631bg)
 *    Bug: on box goalies (and skaters, field + box) the Beard Guard also drew a white collar band across the chest / neck.
 *    Cause: it is a COLLAR item, so the gear bake (items17 bakeGear) painted the collar row in the item colour (white) and
 *    v601var gave box goalies its collar-neck variant (~v:c). Nicholas Clause has the same beard with no collar item = clean.
 *    Fix: those two collar painters don't see the Beard Guard (the item is hidden from bakeGear + v601var mods only, by call
 *    site); the beard itself is the v631art variant. Same look as Clause on box + field goalies and on skaters.
 * 2) CLAUSE WEARS HIS BEARD GUARD FOR GOOD (kill __rl_no631cl)
 *    Locker / pickers / auto best / ALL OFF all read eqOf: his collar slot always shows BEARD GUARD (not from your inventory,
 *    it never uses up your own Beard Guard), it can't come off, and no other collar or throat guard can go on him
 *    (V17.canEquip + BOXGEAR602.banned = the game's own refusal, so AUTO BEST skips them). In games (box or field after the
 *    transfer portal) his gear map always has it and never another guard.
 * 3) ELF EARS ITEM ON AN ELF: an elf already has ears, so the item's ears (v612winter ~x612e) are dropped for elves
 *    (v631art variant) - no double ears. (Short + ears on FIELD frames: v631art.)
 * 4) TEAM CARDS (kill __rl_no631tc): 3 player cards per team. GINGERBREADS: GINGER SNAP, MOLASSES CRINKLE, GINGERBREAD HOUSE.
 *    ELVES: JINGLE TWINKLETOES, TINSEL TIM, WORKSHOP WILLIE. Earned as that team in box games (not practice / tutorial):
 *    1st game played, 1st win, 3rd win = the next card you don't have (Turkey Trotters / Good Stick pattern: play as them,
 *    get cards). The team's shop pack adds 1 random card of the 3 (v631shop). Card look = the Clause card (candy stripes,
 *    snow drip, extra shine) with that player in the team's kit and the team name.
 *    New local key: rl_x631earn (games / wins / cards per team). Kill switch keeps the cards you have.
 * 5) BOX HUD (kill __rl_no631hud): the score bar is the FIELD one (big scores, period + clock, SHOT : xx) - the small
 *    jumbotron readout (v601rink) is not drawn.
 * 6) COUNTDOWNS (kill __rl_no631cd): box gets the field's see-through midline countdowns (v599clock: shot clock while the
 *    ball is live, game clock in the last 10 s of every quarter / half / timed OT). Both box + field also show the game
 *    clock's last 10 s during a FACEOFF (the clock runs there; v599 only drew it in live play).
 * 7) PACK RULES (kill __rl_no631pk): the Clause card and every Gingerbreads / Elves card come only from their own shop pack
 *    (and the team cards from playing as the team). Removed from card pools (V27.pool / pickPlayer / packCards), swapped
 *    out of any other pack (V38P.noRepeat runs last in every pack open), and V22.grantIds / V17.grant refuse them from any
 *    other source (pass, advent, challenges, drops, random rolls).
 * No item ids, existing storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.X631G3 || Wn.__rl_no631 || Wn.__rl_v124gb || !Wn.V17 || !V17.BY || !Wn.X631) return;
 const LOG = { err: 0, errs: [], hideBake: 0, refuse: 0, swapped: [], blocked: [], earned: [], cards: 0, hud: 0, cd: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const X = Wn.X631, I = X.IDS, BEARD = I.BEARD, CLAUSE = I.CLAUSE;
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const toast = (s, c) => { try { V17.toast(s, c || '#ffcc33'); } catch (e) {} };

 /* ================= 1) Beard Guard: no collar band ================= */
 const offBG = () => !!(Wn.__rl_no631bg || Wn.__rl_no631);
 function painter() {   // true when the caller is a collar painter: items17 bakeGear or v601var mods()
  const L0 = Error.stackTraceLimit; Error.stackTraceLimit = 5;
  let s; try { s = String(new Error().stack || '').split('\n'); } finally { Error.stackTraceLimit = L0; }
  for (let i = 1; i < s.length && i < 6; i++) {
   const l = s[i];
   if (l.indexOf('bakeGear') >= 0 && l.indexOf('items17') >= 0) return true;
   if (/\bmods\b/.test(l) && l.indexOf('v601var') >= 0) return true;
   if (/\bvariant\b/.test(l) && l.indexOf('v605spr') >= 0) return true;   // B30g: no throat PLATE under the beard (it is a throat guard now)
  }
  return false;
 }
 try {
  let item = V17.BY[BEARD];
  if (item) Object.defineProperty(V17.BY, BEARD, {
   configurable: true, enumerable: true,
   get() { LOG.gets = (LOG.gets | 0) + 1; try { if (!offBG() && painter()) { LOG.hideBake++; return undefined; } } catch (e) {} return item; },
   set(v) { item = v; }
  });
 } catch (e) { fail('by', e); }

 /* ================= 2) Clause: the Beard Guard for good ================= */
 const offCl = () => !!(Wn.__rl_no631cl || Wn.__rl_no631);
 // DEC 13 FIX (bug 12, Charlie: "Santa won't accept collars"): only the THROAT GUARD slot is locked on him (his Beard Guard
 // can't come off); COLLARS work like on any box goalie (and his collar is no longer stripped by the gear hook). Cleats:
 // box players wear box SHOES in that slot (v656 rule for every box player) - shoes work on him. Kill: window.__rl_no713cl
 const GUARD_SLOTS0 = { collar: 1, throat: 1 }, GUARD_SLOTS1 = { throat: 1 };
 const GUARD_SLOTS = new Proxy({}, { get: (o, k) => (Wn.__rl_no713cl || Wn.__rl_no631bgthr ? GUARD_SLOTS0 : GUARD_SLOTS1)[k] });
 const forced = (pid, e) => {
  if (offCl() || pid !== CLAUSE || !e || typeof e !== 'object') return e;
  const TH = !Wn.__rl_no631bgthr;   // B30g: the Beard Guard is a throat guard (own slot)
  const KC = TH && !Wn.__rl_no713cl;   // keep his own collar
  if (TH ? (e.throat === BEARD && (KC ? e.collar !== BEARD : !e.collar)) : ((e.collar === BEARD || e.beard631) && !e.throat && !(e.collar && e.collar !== BEARD))) return e;
  const o = Object.assign({}, e); delete o.beard631; if (TH) { o.throat = BEARD; if (!KC || o.collar === BEARD) delete o.collar; } else { o.collar = BEARD; delete o.throat; } return o;
 };
 function hookEq() {
  if (!Wn.V35 || !V35.b35 || typeof V35.b35.eqHook !== 'function') return false;
  if (V35.b35.eqHook.__x631c) return true;
  const H0 = V35.b35.eqHook;
  const H = function (pid, e) { const o = H0.apply(this, arguments); try { return pid === CLAUSE ? forced(pid, o || {}) : o; } catch (x) { return o; } };
  for (const k of Object.keys(H0)) { try { H[k] = H0[k]; } catch (x) {} }
  H.__x631c = 1; V35.b35.eqHook = H;
  return true;
 }
 const clauseNo = (pid, id) => { if (offCl() || pid !== CLAUSE) return null; const it = V17.BY[id]; if (it && GUARD_SLOTS[it.slot] && id !== BEARD) return 'NICHOLAS CLAUSE ONLY WEARS HIS BEARD GUARD'; if (id === BEARD) return 'HE ALREADY WEARS HIS OWN BEARD GUARD'; return null; };
 try {
  if (typeof V17.canEquip === 'function') {
   const C0 = V17.canEquip;
   V17.canEquip = function (pid, id) { const w = clauseNo(pid, id); if (w) { LOG.refuse++; return w; } return C0.apply(this, arguments); };
  }
 } catch (e) { fail('can', e); }
 try {   // the game's own canEquip asks BOXGEAR602.banned for box ids (BXSHP-0 is one): the locker / pickers / auto best
  if (Wn.BOXGEAR602 && typeof BOXGEAR602.banned === 'function') {
   const B0 = BOXGEAR602.banned;
   BOXGEAR602.banned = function (pid, slot, id) { if (!offCl() && pid === CLAUSE && GUARD_SLOTS[slot] && id) return true; return B0.apply(this, arguments); };
  }
 } catch (e) { fail('ban', e); }
 // his own Beard Guard never sits in your saves (= never counts as one of yours in use)
 function cleanStores() {
  if (offCl()) return;
  let S = null; try { S = V17.ST(); } catch (e) {}
  if (!S) return;
  const L = [S.equip, S.mequip, S.wequip].concat(Object.values(S.tequip || {}));
  try { if (Wn.V28 && V28.c28) L.push(V28.c28()); } catch (e) {}
  let n = 0;
  for (const E of L) {
   const e = E && typeof E === 'object' ? E[CLAUSE] : null;
   if (!e || typeof e !== 'object') continue;
   const kc = !Wn.__rl_no713cl && !Wn.__rl_no631bgthr && !(e.collar && e.collar === BEARD);   // bug 12: a real collar stays on him
   if ((e.collar && !kc) || e.throat) {
    const o = Object.assign({}, e);
    // a real item (not his own beard) goes back to your inventory as free (it was in use on him)
    if (!kc) delete o.collar; delete o.throat; E[CLAUSE] = o; n++;
   }
  }
  if (n) { try { V17.save(); } catch (e) {} }
 }
 // in games the Beard Guard rides as a marker (beard631) instead of the collar: the beard is drawn from it (v631art) and no
 // collar painter or item lookup runs for it every frame (kill __rl_no631bg keeps the collar as it was)
 function marker(G) {
  if (offBG() || !G || !G.g17 || !G.g17.gear) return;
  const E = G.g17.gear;
  for (const pid in E) { const e = E[pid]; if (e && e.collar === BEARD) { const o = Object.assign({}, e); delete o.collar; o.beard631 = 1; E[pid] = o; } }
 }
 function gameGear() {
  const G = G0(); if (offCl() || !G || !G.g17 || !G.g17.gear) return;
  const has = Array.isArray(G.players) && G.players.some(p => p && p.pl && p.pl.id === CLAUSE);
  if (!has && !G.g17.gear[CLAUSE]) return;
  const e = G.g17.gear[CLAUSE] || {};
  if (forced(CLAUSE, e) !== e) G.g17.gear[CLAUSE] = forced(CLAUSE, e);
 }
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function () { const r = NG0.apply(this, arguments); try { gameGear(); marker(G0()); } catch (e) { fail('ng', e); } return r; };
 } catch (e) { fail('ngw', e); }

 /* ================= 4) team cards ================= */
 const offTc = () => !!(Wn.__rl_no631tc || Wn.__rl_no631);
 const TC = { BXGCG: ['BXGCG-0', 'BXGCG-4', 'BXGCG-17'], BXSFE: ['BXSFE-0', 'BXSFE-4', 'BXSFE-17'] };
 const TNAME = { BXGCG: 'GINGERBREADS', BXSFE: 'SANTA FE ELVES' };
 const TAB = { BXGCG: 'GINGERBREADS', BXSFE: 'ELVES' };
 const PACKN = { BXGCG: 'THE GINGERBREAD PACK', BXSFE: 'THE SANTA FE ELVES PACK', BXSHP: 'THE CLAUSE PACK' };
 const ALLC = new Set([].concat(TC.BXGCG, TC.BXSFE));
 let ALLOW = 0;
 const allow = fn => { ALLOW++; try { return fn(); } finally { ALLOW--; } };
 const owned = pid => { try { return !!(Wn.V22 && V22.owned && V22.owned(pid)); } catch (e) { return false; } };
 const cardIdOf = pid => { try { X.buildPlayers(); const id = V27.cardItem(pid); const it = V17.BY[id]; if (it && !it.x631t) { const t = pid.slice(0, 5); it.x631t = 1; it.b2504 = 1; it.box601 = 1; it.d = 'BOX PLAYER CARD: ' + it.n + ' (' + TNAME[t] + ') - OVR ' + PLAYERS[pid].ovr + '. PLAY AS THE ' + TNAME[t] + ' OR OPEN ' + PACKN[t] + '. BOX LAX ONLY.'; } return id; } catch (e) { fail('cid', e); return null; } };
 function packCard(tid) {   // the shop pack: 1 random card of the 3 (one you don't have when you can)
  const L = TC[tid]; if (!L || offTc()) return null;
  const fresh = L.filter(p => !owned(p)), A = fresh.length ? fresh : L;
  return cardIdOf(A[Math.floor(Math.random() * A.length) % A.length]);
 }
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const EK = 'x631earn';
 const STEPS = [['g', 1, '1ST GAME'], ['w', 1, '1ST WIN'], ['w', 3, '3RD WIN']];
 function earn(G) {
  const tid = G.user; if (!TC[tid]) return null;
  const E = lsG(EK, null) || {}, e = E[tid] = Object.assign({ g: 0, w: 0, n: 0 }, E[tid] || {});
  e.g++; if (G.score && G.score[0] > G.score[1]) e.w++;
  const got = [];
  while (e.n < STEPS.length && e[STEPS[e.n][0]] >= STEPS[e.n][1]) {
   const miss = TC[tid].filter(p => !owned(p) && got.indexOf(p) < 0);
   e.n++;
   if (!miss.length) continue;
   const pid = miss[0];
   cardIdOf(pid);
   let r = []; try { r = allow(() => V22.grantIds([pid], tid, TNAME[tid] + ' - ' + STEPS[e.n - 1][2])) || []; } catch (x) { fail('grant', x); }
   if (r.length) got.push(pid);
  }
  lsS(EK, E);
  if (got.length) {
   LOG.earned.push([tid, got.join(',')]);
   try { if (V22.save) V22.save(); } catch (x) {}
   const nm = got.map(p => String(PLAYERS[p].n).toUpperCase()).join(' + ');
   try { if (V22.popup) V22.popup('x631tc|' + tid + '|' + Date.now(), TNAME[tid] + ' - PLAYER CARD!', 'YOU PLAYED AS THE ' + TNAME[tid] + ': ' + nm + ' IS IN YOUR CARDS. CARDS COME AT YOUR 1ST GAME, 1ST WIN AND 3RD WIN AS THEM.', got); } catch (x) { fail('pop', x); }
   toast(TNAME[tid] + ' CARD: ' + nm, '#7dff9a');
  }
  return got;
 }
 let paidKey = null;
 function tick() {
  try { hookEq(); } catch (e) {}
  try { cleanStores(); } catch (e) { fail('clean', e); }
  try { gameGear(); marker(G0()); } catch (e) {}
  if (offTc()) return;
  try {
   const G = G0();
   if (!G || !G.over || !G.box601 || !TC[G.user] || G.tutorial || G.practice || G.mode === 'practice' || G.mode === 'tutorial') return;
   const key = G.user + '|' + (G.opp || '') + '|' + (G.t0 || G.seed || '') + '|' + (G.score || []).join('-');
   if (paidKey === key) return;
   paidKey = key;
   if (!Wn.V22 || !V22.grantIds || (V22.on && !V22.on())) return;
   earn(G);
  } catch (e) { fail('tick', e); }
 }
 setInterval(tick, 700);
 hookEq();

 // card look: the Clause card treatment with the player in the team kit
 const NM = new Map();
 function nameMap() { if (NM.size) return NM; try { X.buildPlayers(); for (const pid of ALLC) { const p = PLAYERS[pid]; if (p) NM.set(String(p.n).toUpperCase().trim(), pid); } } catch (e) {} return NM; }
 function pidOfEl(el) {
  const p = el.getAttribute('data-pid'); if (p && ALLC.has(p)) return p;
  const k = String(el.getAttribute('data-k604') || ''); if (!k || k === '0') return null;
  const a = k.split('|'); const n = ((a[3] || '') + ' ' + (a[4] || '')).trim();
  const pid = nameMap().get(n) || null;
  return pid && (a[0] === 'box' || a[0] === 'player' || a[0] === 'x631t') ? pid : null;
 }
 function art(pid) {
  try {
   const pl = PLAYERS[pid]; if (!pl || !Wn.X631A) return null;
   const tid = pid.slice(0, 5), kit = X.kitOf(tid, 0), gk = pl.pos === 'G';
   const n0 = gk ? (RL12.FR.bxgoalie_stand_front ? 'bxgoalie_stand_front' : 'g_idle') : (RL12.FR.bx_idle ? 'bx_idle' : 'idle');
   let n = n0; try { if (Wn.VAR601 && VAR601.variant) n = VAR601.variant(n0, {}) || n0; } catch (e) {}
   n = X631A.variant(n, pl, {}, kit);
   const f = RL12.FR[n]; if (!f) return null;
   const c = D.createElement('canvas'); c.width = 48; c.height = 44; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
   const ax = Math.round(24 - f[3][0].length / 2 + f[0]), ay = 43;
   const was = Wn.__box601spr; Wn.__box601spr = 1;
   try {
    const sk = typeof skinOf === 'function' ? skinOf(pl) : pl.skin | 0;
    const drawn = !gk && V17.drawP && V17.drawP(x, n, { x: ax, y: ay, pl: pl, ns17: false }, kit, true);
    if (!drawn) RL12.draw(x, n, ax, ay, kit, true, { skin: sk, shadow: false });
   } finally { Wn.__box601spr = was; }
   const d = x.getImageData(0, 0, 48, 44).data; let yb = 43; for (let y = 43; y >= 0; y--) { let any = false; for (let q = 0; q < 48; q++) if (d[(y * 48 + q) * 4 + 3]) { any = true; break; } if (any) { yb = y; break; } }
   const o = D.createElement('canvas'); o.width = 48; o.height = yb + 1; o.getContext('2d').drawImage(c, 0, 0); return o;
  } catch (e) { fail('art', e); return null; }
 }
 const CU = new Map();
 const STY = {
  BXGCG: { banner: ['#7a4216', '#ffffff', '#c8202a'], dark: ['#3a1e08', '#2a1404'], c1: '#a0561f', c2: '#f4f4f4' },
  BXSFE: { banner: ['#1f7a32', '#ffffff', '#c8202a'], dark: ['#3a0a12', '#082414'], c1: '#1fa046', c2: '#d61f2c' }
 };
 function urlFor(el, pid) {
  const sil = el.classList.contains('lk'), k = pid + (sil ? 's' : 'n');
  if (CU.has(k)) return CU.get(k);
  const K = Wn.K604; if (!K || !K.specOf || !K.draw) return null;
  const s = K.specOf(el); if (!s) return null;
  const tid = pid.slice(0, 5), st = STY[tid];
  Object.assign(s, { pal: 'AA', bpal: 'L', label: 'N/A', banner: st.banner, dark: st.dark, halo: '#ffffff', artedge: '#ffffff', ab: TAB[tid], c1: st.c1, c2: st.c2, box: 1, tags: [], kind: 'x631t', sil, rr605: 1 });
  const a = art(pid); if (a) { s.art = a; s.artFeet = 1; s.artKey = null; }
  const c = K.draw(s);
  try { if (X.candy) X.candy(c); } catch (e) { fail('candy', e); }
  if (sil) { const x = c.getContext('2d'); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }
  const u = c.toDataURL(); CU.set(k, u); LOG.cards++; return u;
 }
 function fixCard(el) {
  try {
   if (offTc() || !el || !el.classList || !el.classList.contains('k604')) return;
   const pid = pidOfEl(el); if (!pid) return;
   const im = el.querySelector(':scope > img.k604i'); if (!im) return;
   const u = urlFor(el, pid); if (!u) return;
   if (im.getAttribute('src') !== u) im.src = u;
   el.classList.add('x631nc');
  } catch (e) { fail('fix', e); }
 }
 try {
  const mo = new MutationObserver(ms => { for (const m of ms) { const t = m.target; if (t && t.nodeType === 1 && m.type === 'attributes') fixCard(t.tagName === 'IMG' ? t.parentNode : t); } });
  const go = () => { try { mo.observe(D.body, { subtree: true, attributes: true, attributeFilter: ['data-k604', 'src'] }); for (const el of D.querySelectorAll('.k604')) fixCard(el); } catch (e) { fail('mo', e); } };
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
 } catch (e) { fail('css', e); }

 /* ================= 7) pack rules: own pack only ================= */
 const offPk = () => !!(Wn.__rl_no631pk || Wn.__rl_no631);
 const FORB = pid => { pid = String(pid || ''); return pid === CLAUSE || /^BX(GCG|SFE)-\d+$/.test(pid); };
 const FORBC = id => { const m = /^pc27\|(.+)$/.exec(String(id || '')); return !!m && FORB(m[1]); };
 const MYPACK = new Set(['cl631', 'gb631', 'el631']);
 const OKSRC = new Set(Object.values(PACKN));
 function repl(rar) {   // another card of the same rarity from the (filtered) pool
  try {
   const P = V27.pool(); const L = ((P.by && P.by[rar] && P.by[rar].length ? P.by[rar] : P.ids) || []).filter(p => !FORB(p));
   if (L.length) return V27.cardItem(L[Math.floor(Math.random() * L.length) % L.length]);
  } catch (e) { fail('repl', e); }
  return null;
 }
 function sanitize(kind, cards) {
  if (offPk() || MYPACK.has(kind) || !Array.isArray(cards)) return;
  for (let i = 0; i < cards.length; i++) if (FORBC(cards[i])) {
   const it = V17.BY[cards[i]], r = repl(it && typeof it.rar === 'number' ? it.rar : 0) || 'stick_reg';
   LOG.swapped.push([kind, cards[i], r]); if (LOG.swapped.length > 40) LOG.swapped.shift();
   cards[i] = r;
  }
 }
 function wrapPk() {
  if (Wn.V27) {
   if (typeof V27.pool === 'function' && !V27.pool.__x631) {
    const p0 = V27.pool; let src = null, out = null;
    const p1 = function () { const P = p0.apply(this, arguments); try { if (offPk() || !P || !P.ids) return P; if (P === src && out) return out; src = P; out = Object.assign({}, P, { ids: P.ids.filter(p => !FORB(p)), by: (P.by || []).map(L => (L || []).filter(p => !FORB(p))) }); return out; } catch (e) { return P; } };
    for (const k of Object.keys(p0)) { try { p1[k] = p0[k]; } catch (e) {} }
    p1.__x631 = 1; V27.pool = p1;
   }
   if (typeof V27.pickPlayer === 'function' && !V27.pickPlayer.__x631) {
    const k0 = V27.pickPlayer;
    const k1 = function (rar, r) { let pid = k0.apply(this, arguments); try { for (let i = 0; i < 6 && !offPk() && FORB(pid); i++) pid = k0.apply(this, arguments); if (!offPk() && FORB(pid)) { const c = repl(rar | 0); pid = c ? c.slice(5) : pid; } } catch (e) {} return pid; };
    for (const k of Object.keys(k0)) { try { k1[k] = k0[k]; } catch (e) {} }
    k1.__x631 = 1; V27.pickPlayer = k1;
   }
   if (typeof V27.packCards === 'function' && !V27.packCards.__x631) {
    const c0 = V27.packCards;
    const c1 = function (kind, cards) { const n = c0.apply(this, arguments); try { sanitize(kind, cards); } catch (e) { fail('pc', e); } return n; };
    for (const k of Object.keys(c0)) { try { c1[k] = c0[k]; } catch (e) {} }
    c1.__x631 = 1; V27.packCards = c1;
   }
  }
  if (Wn.V38P && typeof V38P.noRepeat === 'function' && !V38P.noRepeat.__x631k) {   // the last step of every pack open (buyPack)
   const n0 = V38P.noRepeat;
   const n1 = function (kind, cards) { const r = n0.apply(this, arguments); try { sanitize(kind, cards); } catch (e) { fail('nr', e); } return r; };
   for (const k of Object.keys(n0)) { try { n1[k] = n0[k]; } catch (e) {} }
   n1.__x631k = 1; V38P.noRepeat = n1;
  }
  if (Wn.V22 && typeof V22.grantIds === 'function' && !V22.grantIds.__x631) {
   const g0 = V22.grantIds;
   const g1 = function (ids, tid, why) {
    try {
     if (!offPk() && !ALLOW && Array.isArray(ids) && ids.some(FORB)) {
      const w = String(why || '');
      const ok = id => !FORB(id) || (OKSRC.has(w) && (id === CLAUSE ? w === PACKN.BXSHP : w === PACKN[String(id).slice(0, 5)]));
      const keep = ids.filter(ok);
      if (keep.length !== ids.length) { LOG.blocked.push([w, ids.filter(i => !ok(i)).join(',')]); if (LOG.blocked.length > 40) LOG.blocked.shift(); }
      return keep.length ? g0.call(this, keep, tid, why) : [];
     }
    } catch (e) { fail('gi', e); }
    return g0.apply(this, arguments);
   };
   for (const k of Object.keys(g0)) { try { g1[k] = g0[k]; } catch (e) {} }
   g1.__x631 = 1; V22.grantIds = g1;
  }
  if (typeof V17.grant === 'function' && !V17.grant.__x631) {
   const r0 = V17.grant;
   const r1 = function (id) { try { if (!offPk() && !ALLOW && FORBC(id)) { LOG.blocked.push(['grant', id]); return; } } catch (e) {} return r0.apply(this, arguments); };
   for (const k of Object.keys(r0)) { try { r1[k] = r0[k]; } catch (e) {} }
   r1.__x631 = 1; V17.grant = r1;
  }
 }
 try { wrapPk(); } catch (e) { fail('wrapPk', e); }
 setInterval(() => { try { wrapPk(); } catch (e) {} }, 1500);   // re-wrap if a later file replaces one of them

 /* ================= 5) box HUD = the field score bar ================= */
 try {
  const H0 = Wn.drawHUD;
  if (typeof H0 === 'function') Wn.drawHUD = function () {
   const G = G0();
   if (Wn.__rl_no631hud || Wn.__rl_no631 || !G || !G.box601 || Wn.__rl_no601rink) return H0.apply(this, arguments);
   Wn.__rl_no601rink = true; LOG.hud++;   // v601rink's HUD wrapper only: it skips the jumbotron and keeps the field texts
   try { return H0.apply(this, arguments); } finally { Wn.__rl_no601rink = false; }
  };
 } catch (e) { fail('hud', e); }

 /* ================= 6) countdowns ================= */
 function paint(s, cx, y, sc, col, a) { const w = textW(s, sc), x = Math.round(cx - w / 2); g.save(); g.globalAlpha = a; text(s, x, Math.round(y), sc, col); g.restore(); }
 try {
  const DF0 = Wn.drawField;
  if (typeof DF0 === 'function') Wn.drawField = function () {
   const r = DF0.apply(this, arguments);
   try {
    if (Wn.__rl_no631cd || Wn.__rl_no631 || Wn.__rl_no599clock || Wn.__rl_rules600 === false) return r;
    const G = G0(), s0 = SCR();
    if (!G || G.over || G.tutorial || G.brave || (typeof PM !== 'undefined' && PM && PM.play && s0 === 'playmaker')) return r;
    const box = !!G.box601 && !Wn.__rl_no601rink, live = s0 === 'live' || s0 === 'defense';
    if (!box && s0 !== 'faceoff') return r;   // field live play: v599clock already draws both
    if (!live && s0 !== 'faceoff') return r;
    const sc = Math.max(4, Math.round(((FB - FT) * .26) / 5));
    if (box && live) {
     const b = G.ball, inPlay = b && (b.state === 'held' || b.state === 'loose' || b.state === 'chase' || b.state === 'flight' || b.state === 'pass' || b.state === 'shot' || b.state === 'clear');
     if (inPlay && typeof G.shotClock === 'number' && G.shotClock > 0 && !G.banner) {
      const n = Math.ceil(G.shotClock), hot = G.shotClock <= 5, pulse = hot ? .32 + .1 * (Math.floor(performance.now() / 250) % 2) : .22;
      paint(String(n), MIDX, FT + 10, sc, hot ? '#ff5a4a' : '#ffffff', pulse); LOG.cd++;
     }
    }
    if (typeof G.clock === 'number' && G.clock > 0 && G.clock <= 10 && !(G.ot && G.gg516 && !G.otq)) {
     const n = Math.ceil(G.clock);
     paint(':' + (n < 10 ? '0' : '') + n, MIDX, FB - 12 - sc * 5, sc, '#ffe14d', G.clock <= 5 ? .34 : .24); LOG.cd++;
    }
   } catch (e) { fail('cd', e); }
   return r;
  };
 } catch (e) { fail('df', e); }

 Wn.X631G3 = { LOG, CU, TC, packCard, cardIdOf, earn, art, urlFor, FORB, sanitize, forced, painter, cleanStores };
})();
