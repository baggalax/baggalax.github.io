/* v662yule.js - BAGGA LAX 1.6.2 / 1.7 (Friday + Chucks): THE YULE SNATCHER crew card + MR. BAGGA's card in the mascot design.
 * THE YULE SNATCHER (crew_dc_x662yule): LEGENDARY crew, Christmas crew card (the Jack Frost / Santa / Rudolph look), 60 dimes,
 *   one big banner in the YARD SALE, bought once. Ability: NO BOOSTS. At game start he copies the opponent's crew ability and
 *   your team gets the same effect: every crew boost the other side has (speed, strength, OC, DC, FO, GK, trainer) is added to
 *   your side at the same value (if you already have that role, the higher one counts). His own slot gives nothing.
 *   Nothing happens if the opponent has no crew or also has the Snatcher.
 *   - vs CPU / season / world: done right after V17.gameStart on the game's own crew loadouts (G.g17.L) and boosts (BOOST),
 *     with the game's own crew formula (crewBoost: (value + 1) x mul x f).
 *   - online: your lobby payload (V17.lobPay) carries no crew value for him, only a marker key 'ys662' inside crew (older apps
 *     ignore unknown crew keys). Both phones see both payloads and run the same copy on the same numbers -> both agree.
 *   Art: Chucks's hooded thief with the stolen gift sack (/root/t/yule/yule.py), card / icon / lobby / sideline.
 * MR. BAGGA (CU30-BAGGA02M01MRp_BAGGA): his card face switches to the purple + gold mascot card plate with the legendary gold
 *   glow + shine, keeping his gold art window, his art and his text (Chucks's bagga2.js).
 * Live-Ops row: ys662 (price / on-off). New saves: only the item in the game's own inv. Kill: window.__rl_no662yule,
 *   __rl_no662bagga (the card look only).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.YULE662 || !Wn.V17 || !V17.BY || !Array.isArray(V17.I)) return;
 const LOG = { err: [], buys: 0, copies: 0, cards: 0, last: null };
 const fail = (w, e) => { if (LOG.err.length < 30) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 180)); };
 const off = () => !!(Wn.__rl_no662yule || Wn.__rl_v124gb);
 const ID = 'crew_dc_x662yule', SLOT = 'dc', COST = 100, LID = 'ys662', MARK = 'ys662';
 // Charlie: every place that describes him says he COPIES the opponent's crew (they keep theirs); never the DC slot's boost
 const DESC = "COPIES YOUR OPPONENT'S CREW ABILITY. AT GAME START YOUR TEAM GETS THE SAME CREW BOOSTS THEY HAVE (THEY KEEP THEIRS). NO BOOST OF HIS OWN.";
 const ROLE = "CREW THIEF - COPIES OPPONENT'S CREW", WHATIS = 'LEGENDARY CREW.';
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 const has = id => { const s = ST(); return !!(s && s.inv && (s.inv[id] | 0) > 0); };
 const toast = (s, c) => { try { V17.toast(s, c || '#ffe14d'); } catch (e) {} };

 /* ================= the item ================= */
 try {
  if (!V17.BY[ID]) {
   const it = { id: ID, n: 'THE YULE SNATCHER', sec: 'crew', crew: SLOT, slotName: 'CREW THIEF', role662: 'CREW THIEF', rar: 2, art: 'crew', b2504: 1, x489: 1, x662: 1, outfit: '', d: WHATIS + ' ' + DESC };
   V17.BY[ID] = it; V17.I.push(it);
  }
 } catch (e) { fail('item', e); }
 try { const it = V17.BY[ID]; if (it && !off()) { it.d = WHATIS + ' ' + DESC; it.outfit = ''; } } catch (e) {}
 // the game's own info pop-ups (items17 locker info: ROLE = slot + the DC slot's 'BOOSTS: DEFENSE', WHAT IT DOES = the DC
 // slot's '+6 DEFENSE (BUILDS UP)'; v40card's own-card pop-up), the EFFECTS panel role line and the TEAM CREW slot caption are
 // built from the generic DC crew wording: on HIS pop-ups / slot those lines are set to his real ability. Kill __rl_no662yule.
 function fixText() {
  if (off()) return;
  const set = (el, txt) => { if (el && el.textContent !== txt) el.textContent = txt; };
  D.querySelectorAll('.pbox17').forEach(bx => {
   const t = bx.querySelector('.pt17'); if (!t || t.textContent.trim().toUpperCase() !== 'THE YULE SNATCHER') return;
   bx.querySelectorAll('span').forEach(sp => {
    const b = sp.querySelector('b'); if (!b) return; const lab = b.textContent.trim();
    const val = lab === 'ROLE:' ? ROLE : lab === 'WHAT IT IS:' ? WHATIS : lab === 'WHAT IT DOES:' ? DESC : null; if (val == null) return;
    const want = lab + ' ' + val; if (sp.textContent.trim() === want) return;
    sp.innerHTML = ''; sp.appendChild(b); sp.appendChild(D.createTextNode(' ' + val)); LOG.fixText = (LOG.fixText | 0) + 1;
   });
  });
  const fx = D.getElementById('x650fx');
  if (fx && fx.style.display !== 'none') { const nm = fx.querySelector('.nm'), ro = fx.querySelector('.ro'); if (nm && ro && nm.textContent.trim().toUpperCase() === 'THE YULE SNATCHER') set(ro, ROLE); }
  D.querySelectorAll('.c17[aria-label^="THE YULE SNATCHER"], .c17[data-v="' + ID + '"]').forEach(c => {
   set(c.querySelector('.bst17'), "COPIES OPPONENT'S CREW");   // the card's DC-slot 'BOOSTS: DEFENSE' line
   const cs = c.closest('.cs17'); if (cs) set(cs.querySelector('.ef'), "COPIES OPPONENT'S CREW");   // TEAM CREW slot caption
  });
 }
 setInterval(() => { try { fixText(); } catch (e) { fail('text', e); } }, 150);
 let fq = 0; try { new MutationObserver(() => { if (fq) return; fq = 1; Promise.resolve().then(() => { fq = 0; try { fixText(); } catch (e) {} }); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
 // effect text (locker info, EFFECTS popup): his ability, never the DC boost
 try {
  if (typeof V17.effectText === 'function' && !V17.effectText.__x662) {
   const E0 = V17.effectText;
   const E1 = function (it) { if (it && it.id === ID && !off()) return DESC; return E0.apply(this, arguments); };
   for (const q in E0) try { E1[q] = E0[q]; } catch (e) {} E1.__x662 = 1; V17.effectText = E1;
  }
 } catch (e) { fail('fx', e); }

 /* ================= his art (Chucks: 26 x 31, the v647 crew build) ================= */
 const Y = {"rows": ["..........................", "..........................", "..........................", "..........................", "..........................", "..........................", "..........................", "..........................", "..........aaaa............", "........aabbbbaa..........", ".......abbbbbbbbaa........", "......abbbbbbbbbbba.......", "......abbeeeeeeebba.......", "......abeeeeeeeeeba.......", "......abegfeeefgeba.......", "......abeeeeeeeeeba.......", "......abbeeeeeeebba.aaaaa.", ".......abbbbbbbbba..aklka.", "......abbbbbbbbbbbbbaklka.", ".....abdbbbbrbbbbdbnnjjja.", ".....abdbbbbbbbbbdbaahhhha", ".....acdbbbbbbbbbdcaahhiha", "....acbdbbbbbbbbbdbcahihha", "....acbbbbbbbbbbbbbcahhhia", "....acbbbbbbcbbbbbbcaaaaa.", "...acbbbbbbbcbbbbbbbca....", "...acwbcwbcacbwcbwcca.....", "........apppa.apppa.......", "........apppa.apppa.......", ".......aappppaappppa......", ".........................."], "pal": {"a": "#0d1620", "b": "#2c2546", "c": "#1a1630", "d": "#453a6e", "e": "#07050c", "f": "#ffcc33", "g": "#fff3a0", "r": "#c8d0dc", "h": "#a87a48", "i": "#7a5430", "j": "#e0c890", "k": "#c8202a", "l": "#ffcc33", "n": "#1b1b1f", "p": "#14121c", "w": "#e8f2ff"}};
 const AW = Y.rows[0].length, AH = Y.rows.length;
 function paint(x, ox, oy, sil) { Y.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.' || !Y.pal[ch]) continue; x.fillStyle = sil ? '#2a3a44' : Y.pal[ch]; x.fillRect(ox + i, oy + j, 1, 1); } }); }
 const FULL = {}, A20 = {};
 const artFull = sil => { const k = sil ? 1 : 0; if (FULL[k]) return FULL[k]; const c = D.createElement('canvas'); c.width = AW; c.height = AH; paint(c.getContext('2d'), 0, 0, sil); return (FULL[k] = c); };
 const art20 = sil => { const k = sil ? 1 : 0; if (A20[k]) return A20[k]; const c = D.createElement('canvas'); c.width = 20; c.height = 22; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(artFull(sil), 3, 8, 20, 22, 0, 0, 20, 22); return (A20[k] = c); };
 try { const prev = Wn.UNI21X; Wn.UNI21X = Object.assign({}, prev || {}, { icon: (it, sil) => { try { if (it && it.id === ID && !off()) return art20(sil); } catch (e) { fail('icon', e); } return prev && prev.icon ? prev.icon(it, sil) : null; } }); } catch (e) { fail('icon0', e); }
 // lobby crew stop + card art lookups (v650 crewSprite / K604 crew art) ask X647.art first
 function hookArt() {
  const X = Wn.X647; if (!X || typeof X.art !== 'function') return false; if (X.art.__x662) return true;
  const A0 = X.art; const A1 = function (id, sil) { if (id === ID && !off()) return artFull(sil); return A0.apply(this, arguments); };
  A1.__x662 = 1; X.art = A1; return true;
 }
 if (!hookArt()) { let n = 0; const iv = setInterval(() => { if (hookArt() || ++n > 40) clearInterval(iv); }, 250); }
 // the sideline crew spot draws one 20x22 canvas per hired crew card: his own
 try {
  if (typeof V17.drawSidelineCrew18 === 'function' && !V17.drawSidelineCrew18.__x662) {
   const d0 = V17.drawSidelineCrew18;
   const d1 = function (ctx) {
    let list = null; try { list = V17.sidelineCrew18 ? V17.sidelineCrew18() : null; } catch (e) {}
    const gi = list ? list.findIndex(c => c && c.id === ID) : -1;
    if (off() || gi < 0 || !ctx || typeof ctx.drawImage !== 'function') return d0.apply(this, arguments);
    const ownP = Object.prototype.hasOwnProperty.call(ctx, 'drawImage'), di = ctx.drawImage; let n = 0;
    ctx.drawImage = function (img, a, b, w, h) { try { if (arguments.length === 5 && img && img.width === 20 && img.height === 22) { const i = n++; if (i === gi) return di.call(this, art20(false), a, b, w, h); } } catch (e) {} return di.apply(this, arguments); };
    try { return d0.apply(this, arguments); } finally { if (ownP) ctx.drawImage = di; else delete ctx.drawImage; }
   };
   d1.__x662 = 1; for (const k in d0) try { d1[k] = d0[k]; } catch (e) {} V17.drawSidelineCrew18 = d1;
  }
 } catch (e) { fail('bench', e); }

 /* ================= his card: the Christmas crew look (Chucks's yule run.py = v641frost cardUrl) ================= */
 const CU = new Map();
 function yuleCard(el, sil) {
  const key = sil ? 's' : 'n'; if (CU.has(key)) return CU.get(key);
  const KK = Wn.K604; if (!KK || !KK.specOf || !KK.draw) return null;
  let s = null;
  try { const tmp = D.createElement('div'); tmp.innerHTML = V17.cardHtml('crew_oc_x641frost'); const e2 = tmp.firstElementChild; e2.classList.remove('k604'); s = KK.specOf(e2); } catch (e) {}
  if (!s && el) s = KK.specOf(el);
  if (!s) return null;
  const src = artFull(sil), d = src.getContext('2d').getImageData(0, 0, AW, AH).data; let x0 = AW, y0 = AH, x1 = -1, y1 = -1;
  for (let y = 0; y < AH; y++) for (let q = 0; q < AW; q++) if (d[(y * AW + q) * 4 + 3]) { x0 = Math.min(x0, q); y0 = Math.min(y0, y); x1 = Math.max(x1, q); y1 = Math.max(y1, y); }
  const w0 = x1 - x0 + 1, h0 = y1 - y0 + 1, ph = Math.round(h0 * .5), pw = Math.round(w0 * .26), c2 = D.createElement('canvas');
  c2.width = w0 + 2 + pw * 2; c2.height = h0 + 2 + ph; const x2 = c2.getContext('2d'); x2.imageSmoothingEnabled = false; x2.drawImage(src, x0, y0, w0, h0, 1 + pw, 1 + ph, w0, h0);
  Object.assign(s, { pal: 'AA', bpal: 'L', banner: ['#1f7a32', '#ffffff', '#c8202a'], dark: ['#3a0a12', '#082414'], halo: '#ffffff', artedge: '#ffffff', c1: '#c8202a', c2: '#1f7a32', tags: [],
   first: 'YULE SNATCHER', last: '', ab: 'CREW THIEF', pos: 'CRW', label: 'LEGENDARY CREW', rar: 2, rr605: 1, sil: !!sil, art: Wn.CREW751 && CREW751.crew(ID, sil) || c2, artFeet: 1, artKey: null });
  const c = KK.draw(s);
  try { if (!sil && Wn.X631 && X631.candy) X631.candy(c); } catch (e) { fail('candy', e); }
  if (sil) { const x = c.getContext('2d'); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }
  const u = c.toDataURL(); if (!Wn.CREW751 || s.art.hi || CREW751.ready) CU.set(key, u); LOG.cards++; return u;
 }
 /* ================= MR. BAGGA: mascot plate (purple + gold), gold window, legendary glow + shine ================= */
 const SP = 'CU30-BAGGA02M01MRp_BAGGA', BU = new Map();
 function baggaCard(el) {
  const sil = el.classList.contains('lk'), key = sil ? 's' : 'n'; if (BU.has(key)) return BU.get(key);
  const KK = Wn.K604; if (!KK || !KK.specOf || !KK.draw) return null;
  const s = KK.specOf(el); if (!s || s.art && s.art.wait) return null;
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), hex = v => '#' + v.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  const mix = (p, q, t) => { const A = hx(p), B = hx(q); return hex(A.map((v, i) => v + (B[i] - v) * t)); }, sh = (c, f) => hex(hx(c).map(v => Math.min(255, Math.floor(v * f))));
  const L = '#ffcc33', dark = [mix(sh(L, .45), '#202a33', .4), mix(sh(L, .22), '#121a21', .4)];
  const c = KK.draw(Object.assign({}, s, { pal: 'MAS', bpal: 'MAS', banner: ['#ffcc33', '#2a0b48', '#a67a12'], dark: dark, halo: L, artedge: '#ffd24a', ring: '#e2ad1c', sil: sil }));
  const u = c.toDataURL(); BU.set(key, u); LOG.cards++; return u;
 }
 function isYule(el) { const v = el.getAttribute('data-v') || ''; if (v === ID) return true; if (el.getAttribute('data-pid')) return false; const a = String(el.getAttribute('aria-label') || '').toUpperCase(); return a === 'THE YULE SNATCHER' || a.indexOf('THE YULE SNATCHER ') === 0 || a.indexOf('THE YULE SNATCHER,') === 0 || a.indexOf('THE YULE SNATCHER (') === 0; }
 const isBagga = el => el.getAttribute('data-pid') === SP || el.getAttribute('data-v') === SP;
 function fixCard(el) {
  try {
   if (!el || !el.classList || !el.classList.contains('k604')) return;
   const im = el.querySelector(':scope > img.k604i'); if (!im) return;
   let u = null;
   if (!off() && isYule(el)) { u = yuleCard(el, el.classList.contains('lk')); if (u) el.classList.add('x641xc', 'k604l'); }
   else if (!off() && !Wn.__rl_no662bagga && isBagga(el)) { u = baggaCard(el); if (u) el.classList.add('k604l', 'x662bg'); }
   if (u && im.getAttribute('src') !== u) im.src = u;
  } catch (e) { fail('fix', e); }
 }
 try {
  const st = D.createElement('style'); st.id = 'x662css';
  st.textContent = 'html body :is(.c17,.cd).k604.x662bg{box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 6px #ffcc33!important;animation:x662glow 2.6s ease-in-out infinite!important}' +
   '@keyframes x662glow{0%,100%{box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 4px #ffcc33}50%{box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 10px #ffcc33}}' +
   'html body .pk17.ys662{background:linear-gradient(160deg,#07050c,#2c2546 45%,#3a0a12 75%,#1f7a32)!important;border:3px solid #ffcc33!important}html body .pk17.ys662 b,html body .pk17.ys662 small{color:#fff!important;text-shadow:1px 1px 0 #000}';
  (D.head || D.documentElement).appendChild(st);
  const mo = new MutationObserver(ms => { for (const m of ms) { const t = m.target; if (!t || t.nodeType !== 1) continue; if (m.type === 'attributes') fixCard(t.tagName === 'IMG' ? t.parentNode : t); else for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; if (n.classList && n.classList.contains('k604')) fixCard(n); if (n.querySelectorAll) n.querySelectorAll('.k604').forEach(fixCard); } } });
  const go = () => { try { mo.observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-k604', 'src'] }); D.querySelectorAll('.k604').forEach(fixCard); } catch (e) { fail('mo', e); } };
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
 } catch (e) { fail('css', e); }

 /* ================= the ability ================= */
 const SLOTS = () => { try { return V17.CREW_SLOTS.map(s => s[0]); } catch (e) { return ['trainer', 'speed', 'strength', 'oc', 'dc', 'fo', 'gk']; } };
 const llCrew = () => { try { return Wn.RK15LL && RK15LL.store && RK15LL.store.crew || null; } catch (e) { return null; } };
 function mineHired() { try { const s = ST(); if (!s || !has(ID)) return false; return s.crew && s.crew[SLOT] === ID || llCrew() === ID; } catch (e) { return false; } }
 // the game's crew formula (items17 crewBoost)
 function crewBoost(L, out) {
  const f = L.f || .25, c = L.crew || {}, k = (slot, mul) => c[slot] != null && isFinite(+c[slot]) ? (+c[slot] + 1) * mul * f : 0;
  const add = (s, v) => { if (v) out[s] = (out[s] || 0) + v; };
  add('spd', k('speed', 2)); add('str', k('strength', 2)); add('acc', k('oc', 1.5)); add('fin', k('oc', 1.5)); add('stk', k('oc', 1.5)); add('def', k('dc', 2)); add('fo', k('fo', 2)); add('sav', k('gk', 2));
  return out;
 }
 function sideHas(G, L, i) {
  const c = L[i] && L[i].crew; if (c && c[MARK]) return true;
  const online = !!(G.meta && G.meta.online) || !!(G.g17 && G.g17.online);
  if (!online && i === 0 && L[0] && L[0].who === 'you' && mineHired() && c && c[SLOT] != null) return true;
  return false;
 }
 function snatch(G) {
  if (off() || !G || !G.g17 || !G.g17.L) return;
  const L = G.g17.L, ids = (G.g17.used || []);
  const h = [sideHas(G, L, 0), sideHas(G, L, 1)];
  if (!h[0] && !h[1]) return;
  const out = { sides: [] };
  for (let i = 0; i < 2; i++) {
   if (!h[i] || !L[i]) continue;
   const old = Object.assign({}, L[i].crew || {}), now = {};
   for (const s of SLOTS()) if (old[s] != null) now[s] = old[s];
   if (!old[MARK]) delete now[SLOT];   // offline: his own slot value (he gives no boost)
   const opp = L[1 - i] && L[1 - i].crew || {}, oppReal = SLOTS().filter(s => opp[s] != null && isFinite(+opp[s]));
   let copied = [];
   if (!h[1 - i] && oppReal.length) for (const s of oppReal) { const v = +opp[s]; if (now[s] == null || v > +now[s]) now[s] = v; copied.push(s); }
   const b0 = crewBoost({ f: L[i].f, crew: old }, {}), b1 = crewBoost({ f: L[i].f, crew: now }, {});
   L[i] = Object.assign({}, L[i], { crew: Object.assign({}, now, old[MARK] ? { [MARK]: 1 } : {}) });
   try {
    if (G.g17.fx !== false) {
     const B = Object.assign({}, (typeof BOOST !== 'undefined' && BOOST) || {});
     for (const pid of ids[i] || []) { const o = Object.assign({}, B[pid] || {}); for (const k of new Set(Object.keys(b0).concat(Object.keys(b1)))) { const v = (o[k] || 0) - (b0[k] || 0) + (b1[k] || 0); if (Math.abs(v) < 1e-9) delete o[k]; else o[k] = v; } B[pid] = o; }
     BOOST = B;
    }
   } catch (e) { fail('boost', e); }
   out.sides.push({ side: i, copied: copied, crew: now });
   LOG.copies++;
  }
  G.ys662 = out; LOG.last = JSON.stringify(out);
 }
 // Charlie: outside a game (lobby STATS, player card stats, ratings) he adds NO crew boost - the stats views read
 // myLoadout, whose crew carries his DC slot value (+1.5 DEFENSE showed as a COACH/CREW bar). Outside V17.gameStart his slot
 // is left out; inside it (where the copy runs) nothing changes. Kill __rl_no662stat.
 let GS = 0;
 function noOwn(L) {
  try { if (!L || typeof L !== 'object' || !L.crew || L.crew[SLOT] == null || GS > 0 || off() || Wn.__rl_no662stat || !mineHired()) return L;
   const c = Object.assign({}, L.crew); delete c[SLOT]; LOG.noOwn = (LOG.noOwn | 0) + 1; return Object.assign({}, L, { crew: c }); } catch (e) { return L; }
 }
 function hookML() {
  for (const [o, k] of [[Wn, 'myLoadout'], [Wn.V17, 'myLoadout']]) {
   const f0 = o && o[k]; if (typeof f0 !== 'function' || f0.__x662s) continue;
   const f1 = function () { return noOwn(f0.apply(this, arguments)); };
   for (const q in f0) try { f1[q] = f0[q]; } catch (e) {} f1.__x662s = 1; o[k] = f1;
  }
 }
 hookML(); setInterval(() => { try { hookML(); } catch (e) {} }, 1000);
 function hookStart() {
  if (typeof V17.gameStart !== 'function') return false; if (V17.gameStart.__x662) return true;
  const S0 = V17.gameStart;
  const S1 = function (G) { let r; GS++; try { r = S0.apply(this, arguments); } finally { GS--; } try { snatch(G); } catch (e) { fail('snatch', e); } return r; };
  for (const q in S0) try { S1[q] = S0[q]; } catch (e) {} S1.__x662 = 1; V17.gameStart = S1; return true;
 }
 function hookPay() {
  if (typeof V17.lobPay !== 'function') return false; if (V17.lobPay.__x662) return true;
  const P0 = V17.lobPay;
  const P1 = function () {
   let r = P0.apply(this, arguments);
   try {
    if (!off() && mineHired()) {
     r = r ? Object.assign({}, r) : { gear: {}, crew: {}, cel: {}, f: .25 };
     const c = Object.assign({}, r.crew || {});
     if (c[SLOT] != null && (llCrew() === ID || (ST().crew || {})[SLOT] === ID)) delete c[SLOT];
     c[MARK] = 1; r.crew = c;
    }
   } catch (e) { fail('pay', e); }
   return r;
  };
  for (const q in P0) try { P1[q] = P0[q]; } catch (e) {} P1.__x662 = 1; V17.lobPay = P1; return true;
 }
 // loaded last: wrap now and keep the wrappers outermost if another add-on re-wraps later
 setInterval(() => { try { if (V17.gameStart && !V17.gameStart.__x662) hookStart(); if (V17.lobPay && !V17.lobPay.__x662) hookPay(); } catch (e) {} }, 1000);
 hookStart(); hookPay();

 /* ================= the shop: one big banner, 60 dimes, bought once ================= */
 const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 function price() { try { const L = Wn.LIVEOPS, p = L && L.price ? L.price(LID) : null; return p != null ? p : COST; } catch (e) { return COST; } }
 function shown() { try { const L = Wn.LIVEOPS; if (!L || typeof L.shopOn !== 'function' || typeof L.section !== 'function') return true; const h = L.price(LID) != null || L.section(LID) != null; return h ? L.shopOn(LID) : true; } catch (e) { return true; } }
 function reg() { const L = Wn.LIVEOPS; if (!L || !L.PACK_META) return false; if (!L.PACK_META[LID]) L.PACK_META[LID] = ['THE YULE SNATCHER (CREW)', COST, 'Legendary Christmas crew. No boosts: copies the opponent crew ability. Big banner. Bought once.']; return true; }
 if (!reg()) { let n = 0; const iv = setInterval(() => { if (reg() || ++n > 40) clearInterval(iv); }, 500); }
 function tile() {
  const own = has(ID), p = price(), s = ST(), ok = !!(s && (s.chinos | 0) >= p);
  let u = ''; try { u = yuleCard(null, false) || ''; } catch (e) {}
  return '<div class="pk17 ct479 ys662" id="ys662tile" data-lt600="#ffcc33"><img alt="" src="' + u + '" style="image-rendering:pixelated"><b>THE YULE SNATCHER</b><small>LEGENDARY CREW - ' + esc(DESC) + '</small>' +
   (own ? '<button type="button" class="s6buy own" data-a="v17noop" aria-label="THE YULE SNATCHER OWNED"><b>OWNED</b></button>'
        : '<button type="button" class="' + (ok ? 'y' : 'd') + '" data-a="ys662buy" data-v="ys662" aria-label="BUY THE YULE SNATCHER ' + p + ' DIMES">BUY ' + p + '</button>') + '</div>';
 }
 function hookShop() {
  if (typeof PANEL_RENDER === 'undefined' || typeof PANEL_RENDER.shop17 !== 'function') return false;
  if (PANEL_RENDER.shop17.__x662) return true;
  const R0 = PANEL_RENDER.shop17;
  const R1 = function () { let h = R0.apply(this, arguments); try { if (!off() && shown() && h.indexOf('id="ys662tile"') < 0) { const m = '<div class="scroll" id="shopList">'; if (h.indexOf(m) >= 0) h = h.replace(m, m + tile()); } } catch (e) { fail('tile', e); } return h; };
  for (const q in R0) try { R1[q] = R0[q]; } catch (e) {} R1.__x662 = 1; PANEL_RENDER.shop17 = R1;
  PANEL_ACT.ys662buy = function () {
   try {
    if (off()) return;
    const s = ST(); if (!s) return;
    if (has(ID)) { toast('YOU ALREADY HAVE THE YULE SNATCHER', '#7dff9a'); return; }
    if (!shown()) { toast('THE YULE SNATCHER IS NOT ON SALE RIGHT NOW', '#ff9a8a'); return; }
    const p = price();
    if ((s.chinos | 0) < p) { toast('NOT ENOUGH DIMES', '#ff9a8a'); return; }
    s.chinos -= p; try { s.stats.spent = (s.stats.spent | 0) + p; } catch (e) {}
    s.inv[ID] = 1; LOG.buys++;
    try { V17.save(); } catch (e) {}
    toast('THE YULE SNATCHER JOINED YOUR CREW CARDS', '#ffcc33');
   } catch (e) { fail('buy', e); }
  };
  return true;
 }
 if (!hookShop()) { let n = 0; const iv = setInterval(() => { if (hookShop() || ++n > 60) clearInterval(iv); }, 250); }

 Wn.YULE662 = { LOG, ID, snatch, crewBoost, mineHired, artFull, yuleCard, baggaCard, tile };
})();
