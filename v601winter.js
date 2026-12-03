/* v601winter.js - BAGGA LAX 1.6 B1: WINTER PASS + WINTER ITEMS + BOX PLAYER PACKS (Charlie's Christmas spec + mockups
 * winter_pass.png, winter_items_sticks.png, winter_items_footwear.png, santa_hat.png).
 * New feature (no bug). What it adds:
 *  - WINTER ITEMS (new ids, all b2504 = never in normal card packs / weeklies; Live-Ops lists them automatically from V17.BY):
 *    sticks: NORTH POLE CANE, GINGER SNAP (rare), LIT STICK (legendary, lights flicker), SUCKER PUNCH x6 colours (common);
 *    the existing CANDY CANE STICK is in the pass too. Footwear: YETI STOMPERS (legendary snow shoes), BOX KICKS x10 colours,
 *    TURF BUZZ, RINK RATS, LOW POST (common), CARPET CRAWLERS, HARDWOOD, OLD SCHOOL (rare), GLASS EATERS (legendary).
 *    Chest: SPARE RIBS / BBQ RIBS rib pads (rare). Helmet: SANTA HAT (rare) - a topper in the helmet colour, white trim + pom.
 *    The hat and the rib pads are drawn into the sprite FRAME itself (new frame names <frame>~h / ~r / ~b), so every pose,
 *    the lobby idles, gear bakes and uniforms keep working; players without them draw exactly as before.
 *  - WINTER PASS: 100 levels in sets of 5 (winter item, BOX PLAYER PACK, a card pack, rare winter item, legendary / rare),
 *    level 100 = JOHNNY TALLY (legacy, v601tally.js). Levels ONLY from Box Lax games: +9 XP a box win, +3 a box loss
 *    (5 XP = 1 level), the same for CPU-or-human results, online or offline. 120 chinos (dimes) to own it;
 *    XP counts before you buy. 'WINTER ITEM' gift slots are the spare slots for more winter items: they give a winter item
 *    of that rarity you don't have yet (new winter items join that pool by being in WIDS).
 *    Same layout as the Season 1 pass: the pass screen's own renderer is run with the winter tiers + winter state swapped in.
 *  - BOX PLAYER PACK / LEGEND BOX PLAYER PACK: 5 box player cards (real NLL rosters, parody names), never one you have while
 *    there are others left. Won in the pass, opened free in the YARD SALE (a WINTER PACKS row shows while you have one).
 * New storage key: rl_winter601 (via LS 'winter601'). No existing id, storage key or net message changes.
 * Kill switch: window.__rl_no601win = true (before load). */
(function () {
 'use strict';
 const Wn = window;
 const off = () => !!(Wn.__rl_no601win || Wn.__rl_v124gb);
 if (off() || Wn.WINTER601 || !Wn.V17 || !V17.BY || !Array.isArray(V17.I) || typeof RL12 === 'undefined') return;
 const LOG = { err: 0, lastErr: null, xp: [], grants: [], packs: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601winter', w, e); } catch (x) {} };
 const STf = () => { try { return V17.ST(); } catch (e) { return null; } };
 const lsGet = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsSet = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

 /* ================= ITEMS ================= */
 const W = '#f4f4f4';
 const add = it => { it.b2504 = 1; it.w601 = 1; it.x489 = 1; if (!V17.BY[it.id]) { V17.BY[it.id] = it; V17.I.push(it); } return it.id; };
 const STK = (id, n, rar, col, col2, swirl, d, x) => add(Object.assign({ id, n, sec: 'stick', slot: 'stick', rar, art: 'cstick', col, col2, swirl: swirl || null, brk: .012, d: 'WINTER PASS. ' + d + ' LESS LIKELY TO BREAK.' }, x || {}));
 const SHOE = (id, n, rar, col, col2, d, x) => add(Object.assign({ id, n, sec: 'cleats', slot: 'cleats', rar, art: 'cleat', col, col2, d: 'WINTER PASS. ' + d + ' STYLE ONLY.' }, x || {}));
 const WID = { c: [], r: [], l: [] };
 const put = (r, id) => { WID['crl'[r]].push(id); return id; };
 try {
  put(1, 'stick_candycane');
  put(1, STK('stick_w601pole', 'NORTH POLE CANE', 1, '#2fae4a', '#2fae4a', '#ffffff', 'GREEN + WHITE CANDY CANE.'));
  put(1, STK('stick_w601ginger', 'GINGER SNAP', 1, '#b8702e', '#8a4e1e', W, 'GINGERBREAD HEAD, ICING SWIRL.'));
  put(2, STK('stick_w601lit', 'LIT STICK', 2, '#1f6a2a', '#24402a', '#ff3b3b', 'STRUNG WITH CHRISTMAS LIGHTS - THEY BLINK.', { flame: '#ffe14d', w601lit: 1 }));
  for (const [k, n, c] of [['cherry', 'CHERRY', '#e8262b'], ['grape', 'GRAPE', '#8a3ad8'], ['lemon', 'LEMON', '#ffd22e'], ['lime', 'LIME', '#6fe04a'], ['blue', 'BLUE RAZZ', '#3f8cff'], ['orange', 'ORANGE', '#ff8a2a']])
   put(0, STK('stick_w601sp_' + k, 'SUCKER PUNCH ' + n, 0, c, W, null, 'A LOLLIPOP HEAD ON A WHITE STICK.'));
  put(2, SHOE('cleats_w601yeti', 'YETI STOMPERS', 2, '#7a4a22', '#3fa6ff', 'SNOW SHOES. BIG FURRY FEET.'));
  for (const [k, n, c] of [['black', 'BLACK', '#1b1b1f'], ['white', 'WHITE', '#f2f2f2'], ['red', 'RED', '#e8262b'], ['blue', 'BLUE', '#2a55d8'], ['green', 'GREEN', '#2fbf4a'], ['yellow', 'YELLOW', '#ffcc22'], ['pink', 'PINK', '#ff7ac0'], ['orange', 'ORANGE', '#ff7a1a'], ['purple', 'PURPLE', '#7a3ad8'], ['sky', 'SKY', '#8ec8ff']])
   put(0, SHOE('cleats_w601kick_' + k, 'BOX KICKS ' + n, 0, c, W, 'FLAT BOX SHOES.'));
  put(0, SHOE('cleats_w601buzz', 'TURF BUZZ', 0, '#1b1b1f', W, 'TURF SHOES.'));
  put(1, SHOE('cleats_w601carpet', 'CARPET CRAWLERS', 1, '#3fe08a', W, 'TURF SHOES.'));
  put(0, SHOE('cleats_w601rink', 'RINK RATS', 0, '#8a9096', '#ff7a1a', 'TURF SHOES.'));
  put(1, SHOE('cleats_w601hard', 'HARDWOOD', 1, '#e8262b', W, 'HIGH-TOP HOOP SHOES.'));
  put(1, SHOE('cleats_w601old', 'OLD SCHOOL', 1, W, '#2a55d8', 'RETRO HOOP SHOES.'));
  put(0, SHOE('cleats_w601low', 'LOW POST', 0, '#ffcc22', W, 'LOW HOOP SHOES.'));
  put(2, SHOE('cleats_w601glass', 'GLASS EATERS', 2, '#16161a', '#ffcc33', 'HIGH-TOP HOOP SHOES. GOLD TRIM.'));
  put(1, add({ id: 'chest_w601spare', n: 'SPARE RIBS', sec: 'chest', slot: 'chest', rar: 1, art: 'w601', rib601: 'r', col: W, d: 'WINTER PASS. WHITE RIB PADS OVER THE JERSEY. STYLE ONLY.' }));
  put(1, add({ id: 'chest_w601bbq', n: 'BBQ RIBS', sec: 'chest', slot: 'chest', rar: 1, art: 'w601', rib601: 'b', col: '#1b1b1f', d: 'WINTER PASS. BLACK RIB PADS OVER THE JERSEY. STYLE ONLY.' }));
  put(1, add({ id: 'helm_w601santa', n: 'SANTA HAT', sec: 'helmet', slot: 'helmet', rar: 1, art: 'w601', hat601: 1, col: '#e8262b', d: 'WINTER PASS. A SANTA HAT ON TOP OF THE HELMET, IN THE HELMET COLOUR, WHITE TRIM + POM. STYLE ONLY.' }));
 } catch (e) { fail('items', e); }

 /* ================= ICONS (20x20, chained into UNI21X.icon like v565) ================= */
 function cv(rows, pal) {
  const c = document.createElement('canvas'); c.width = 20; c.height = 20;
  const x = c.getContext('2d'), oy = Math.floor((20 - rows.length) / 2);
  rows.forEach((r, y) => { for (let i = 0; i < r.length; i++) { const p = pal[r[i]]; if (p) { x.fillStyle = p; x.fillRect(i, y + oy, 1, 1); } } });
  return c;
 }
 const sil = (pal, on) => { if (!on) return pal; const o = {}; for (const k in pal) o[k] = '#05080b'; return o; };
 const ICON = {
  helm_w601santa: s => cv(['..........oo', '.........oWWo', '......oooWWo', '....ooRRRoo.', '...oRRRRRo..', '..oRRRRRRo..', '.oRRRRRRRRo.', '.oWWWWWWWWWo', '.oWWWWWWWWWo', '..ooooooooo.'].map(r => '....' + r), sil({ o: '#000', R: '#e8262b', W: '#ffffff' }, s)),
  chest_w601spare: s => cv(['..oo......oo..', '.oWWo....oWWo.', '.oWWWooooWWWo.', 'oWWWWWWWWWWWWo', 'ovvvvvvvvvvvvo', 'oWWWWWWWWWWWWo', 'ovvvvvvvvvvvvo', 'oWWWWWWWWWWWWo', 'ovvvvvvvvvvvvo', 'oWWWWWWWWWWWWo', '.oooooooooooo.'].map(r => '...' + r), sil({ o: '#000', W: '#ffffff', v: '#c0c8ce' }, s)),
  chest_w601bbq: s => cv(['..oo......oo..', '.oKKo....oKKo.', '.oKKKooooKKKo.', 'oKKKKKKKKKKKKo', 'oRRRRRRRRRRRRo', 'oKKKKKKKKKKKKo', 'oRRRRRRRRRRRRo', 'oKKKKKKKKKKKKo', 'oRRRRRRRRRRRRo', 'oKKKKKKKKKKKKo', '.oooooooooooo.'].map(r => '...' + r), sil({ o: '#000', K: '#26262b', R: '#a8281e' }, s)),
  cleats_w601yeti: s => cv(['.....oooooo......', '....oFFFFFFo.....', '...oFFFFFFFFo....', '.ooFFFFFFFFFFoo..', 'oBBBBBBBBBBBBBBo.', 'oBbBbBbBbBbBbBBBo', 'oBBBBBBBBBBBBBBBo', '.oooooooooooooo..'].map(r => '..' + r), sil({ o: '#000', F: '#eef4f8', B: '#7a4a22', b: '#3fa6ff' }, s)),
  w601gift_c: s => gift('#e8262b', '#2fae4a', s), w601gift_r: s => gift('#2a55d8', '#ffffff', s)
 };
 function gift(box, rib, s) {
  return cv(['......oo..oo......', '.....oGGooGGo.....', '......oGGGGo......', '.oooooooGGoooooooo', '.oBBBBBBGGBBBBBBo.', '.oBBBBBBGGBBBBBBo.', '.oGGGGGGGGGGGGGGo.', '.oBBBBBBGGBBBBBBo.', '.oBBBBBBGGBBBBBBo.', '.oBBBBBBGGBBBBBBo.', '.oBBBBBBGGBBBBBBo.', '.oooooooooooooooo.'].map(r => '.' + r), sil({ o: '#000', B: box, G: rib }, s));
 }
 const prevX = Wn.UNI21X;
 Wn.UNI21X = Object.assign({}, prevX || {}, {
  icon: (it, s) => { try { if (it && ICON[it.id]) return ICON[it.id](s); } catch (e) { fail('icon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; }
 });

 /* ================= HAT + RIB PADS: frame variants ================= */
 const isH = ch => ch === 'H' || ch === 'h' || ch === 'w';
 const FRONTN = /^bench|^lobby|^d8[SN]_|^bx_lobby|^bx_d8|^bx_bench|^bxgoalie_(stand|kneel)_front/;
 function hatRows(name, rows) {
  const R = rows.map(r => r.split('')), h = R.length;
  let y1 = -1;
  for (let y = 0; y < h && y1 < 0; y++) if (R[y].filter(isH).length >= 3) y1 = y;
  if (y1 < 0) return null;
  const hc = R[y1].map((c, i) => isH(c) ? i : -1).filter(i => i >= 0), a = Math.min(...hc), b = Math.max(...hc);
  const d = FRONTN.test(name) ? 1 : -1;                                  // the pom droops to the right on front views, backwards on side views
  for (let y = y1; y < Math.min(h, y1 + 2); y++) for (let x = 0; x < R[y].length; x++) if (isH(R[y][x])) R[y][x] = 'W';   // white trim band
  const add = 3, pad = 8, w0 = R[0].length;
  const N = [];
  for (let i = 0; i < add; i++) N.push(Array(w0 + 2 * pad).fill('.'));
  const A = R.map(r => Array(pad).fill('.').concat(r, Array(pad).fill('.')));
  const all = N.concat(A), A0 = a + pad, B0 = b + pad, yo = y1 - 1 + add;   // yo = the outline row above the helmet
  const m = x => d > 0 ? x : A0 + B0 - x;
  const S = (y, x, ch) => { const xx = m(x); if (y >= 0 && y < all.length && xx >= 0 && xx < all[0].length) all[y][xx] = ch; };
  if (yo >= 0) { S(yo, A0 - 1, 'o'); for (let x = A0; x <= B0; x++) S(yo, x, 'H'); S(yo, B0 + 1, 'o'); }
  const t2 = yo - 1, t1 = yo - 2, t0 = yo - 3;
  S(t2, A0, 'o'); for (let x = A0 + 1; x <= B0 + 1; x++) S(t2, x, 'H'); S(t2, B0 + 2, 'o');
  S(t1, A0 + 2, 'o'); for (let x = A0 + 3; x <= B0 + 3; x++) S(t1, x, 'H'); S(t1, B0 + 4, 'W'); S(t1, B0 + 5, 'W'); S(t1, B0 + 6, 'o');
  for (let x = A0 + 4; x <= B0 + 3; x++) S(t0, x, 'o'); S(t0, B0 + 4, 'W'); S(t0, B0 + 5, 'W'); S(t0, B0 + 6, 'o');
  S(t2, B0 + 4, 'o'); S(t2, B0 + 5, 'o');
  S(t0 - 1, B0 + 4, 'o'); S(t0 - 1, B0 + 5, 'o');
  // trim unused padding (keep the anchor right)
  let top = 0; while (top < all.length && all[top].every(c => c === '.')) top++;
  let L = 0; while (L < pad && all.every(r => r[L] === '.')) L++;
  let Rt = all[0].length; while (Rt > w0 + pad && all.every(r => r[Rt - 1] === '.')) Rt--;
  return { rows: all.slice(top).map(r => r.slice(L, Rt)), dx: pad - L, dy: add - top };
 }
 function ribRows(rows, kind) {
  const R = rows.map(r => r.split(''));
  let belt = -1;
  for (let y = R.length - 1; y >= 0; y--) { const n = R[y].filter(c => c === 'j').length; if (n >= 5) { belt = y; break; } }
  if (belt < 0) return null;
  const bc = R[belt].map((c, i) => c === 'j' ? i : -1).filter(i => i >= 0), lo = Math.min(...bc), hi = Math.max(...bc);
  let t = belt - 1; while (t > 0 && R[t - 1].slice(lo, hi + 1).filter(c => c === 'J').length >= 3) t--;
  const A = kind === 'b' ? 'k' : 'W', B = kind === 'b' ? 'o' : 'v';
  let n = 0;
  for (let y = t + 1; y < belt; y++, n++) for (let x = lo; x <= hi; x++) if (R[y][x] === 'J') R[y][x] = n % 2 ? B : A;
  return R.map(r => r.join(''));
 }
 function variant(name, hat, rib) {
  if (!name || (!hat && !rib)) return name;
  const v = name + '~' + (hat ? 'h' : '') + (rib || '');
  if (RL12.FR[v]) return v;
  const f = RL12.FR[name];
  if (!f) return name;
  try {
   let rows = f[3], ax = f[0], ay = f[1];
   if (rib) { const r2 = ribRows(rows, rib); if (r2) rows = r2; }
   if (hat) { const o = hatRows(name, rows); if (o) { rows = o.rows; ax += o.dx; ay += o.dy; } }
   RL12.FR[v] = [ax, ay, f[2], rows];
   return v;
  } catch (e) { fail('variant ' + name, e); return name; }
 }
 const look = gr => gr ? { hat: !!(gr.helmet && V17.BY[gr.helmet] && V17.BY[gr.helmet].hat601), rib: gr.chest && V17.BY[gr.chest] && V17.BY[gr.chest].rib601 || '' } : null;
 function anyOwned() { const s = STf(); return !!(s && s.inv && ['helm_w601santa', 'chest_w601spare', 'chest_w601bbq'].some(id => (s.inv[id] || 0) > 0)); }
 let ownC = { t: 0, v: false };
 const owned3 = () => { const t = Date.now(); if (t - ownC.t > 1500) ownC = { t, v: anyOwned() }; return ownC.v; };
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) {
   const n = F0.apply(this, arguments);
   try { if (!off() && owned3() && p && p.pl) { const L = look(V17.gearOfP(p.pl, p._kit)); if (L && (L.hat || L.rib)) return variant(n, L.hat, L.rib); } } catch (e) { fail('f12', e); }
   return n;
  };
  const LF0 = Wn.lobbyFrame;
  if (typeof LF0 === 'function') Wn.lobbyFrame = function () {
   const n = LF0.apply(this, arguments);
   try { const pid = Wn.__v17hp; if (!off() && pid && owned3()) { const L = look(V17.heroGear(pid)); if (L && (L.hat || L.rib)) return variant(n, L.hat, L.rib); } } catch (e) { fail('lf', e); }
   return n;
  };
 } catch (e) { fail('wrapF', e); }

 /* ================= BOX PLAYER PACKS ================= */
 const PK = {
  bxp601: { n: 'BOX PLAYER PACK', col: '#c9d1d9', lab: 'BOX', slots: [[88.5, 10.5, 1], [88.5, 10.5, 1], [88.5, 10.5, 1], [88.5, 10.5, 1], [60, 35, 5]] },
  bxl601: { n: 'LEGEND BOX PLAYER PACK', col: '#ffcc33', lab: 'BOX', slots: [[0, 0, 100], [25, 45, 30], [25, 45, 30], [25, 45, 30], [25, 45, 30]] }
 };
 function boxPool() {
  try { if (Wn.BOX601 && BOX601.build) BOX601.build(); } catch (e) {}
  const by = [[], [], []];
  try { for (const t of (Wn.BOX601 && BOX601.TEAMS) || []) for (const pid of t.roster || []) if (PP(pid)) by[V22.rarOf(pid)].push(pid); } catch (e) { fail('pool', e); }
  return by;
 }
 const ownedP = pid => { try { return V22.owned(pid); } catch (e) { return false; } };
 function openBox(kind, r) {
  r = typeof r === 'function' ? r : Math.random;
  const by = boxPool(), taken = new Set, out = [];
  for (const o of PK[kind].slots) {
   const x = r() * 100, rar = x < o[0] ? 0 : x < o[0] + o[1] ? 1 : 2;
   let pid = null;
   for (const q of rar === 2 ? [2, 1, 0] : rar === 1 ? [1, 0, 2] : [0, 1, 2]) {
    const L = by[q].filter(id => !ownedP(id) && !taken.has(id));
    if (L.length) { pid = L[Math.floor(r() * L.length) % L.length]; break; }
   }
   if (!pid) { const L = by[rar].length ? by[rar] : by[0].concat(by[1], by[2]); pid = L[Math.floor(r() * L.length) % L.length]; }
   if (!pid) continue;
   taken.add(pid);
   try { const ci = V27.cardItem(pid); const it = V17.BY[ci]; if (it) { it.box601 = 1; it.d = 'BOX PLAYER CARD: ' + it.n + ' - OVR ' + PP(pid).ovr + '. SUB HIM ONTO YOUR TEAM IN QUICK PLAY + ONLINE.'; } out.push(ci); } catch (e) { fail('card', e); }
  }
  LOG.packs.push({ kind, n: out.length });
  return out;
 }
 try {
  for (const k in PK) if (!V17.PACKS[k]) V17.PACKS[k] = { n: PK[k].n, cost: 9999, cat: 'v38', v38: 1, w601: 1, slots: PK[k].slots.map(s => s.slice()) };
  if (Wn.V38P) {
   const M0 = V38P.mine, O0 = V38P.open, A0 = V38P.art;
   V38P.mine = k => PK[k] ? !off() : M0(k);
   V38P.open = (k, r) => PK[k] ? openBox(k, r) : O0(k, r);
   V38P.art = k => PK[k] ? { col: PK[k].col, lab: PK[k].lab } : A0(k);
  }
 } catch (e) { fail('packs', e); }
 // the YARD SALE: a WINTER PACKS row while you hold one (they only come from the Winter Pass)
 function wrapShop() {
  const cur = PANEL_RENDER.shop17;
  if (typeof cur !== 'function' || cur.__w601) return;
  const f = function () {
   const h = cur.apply(this, arguments);
   try {
    const s = STf(), ks = Object.keys(PK).filter(k => s && s.freePacks && s.freePacks[k] > 0);
    if (off() || !ks.length || typeof h !== 'string') return h;
    const row = '<div class="sh17 spt17" id="w601packs">WINTER PACKS <span>FROM THE WINTER PASS - OPEN THEM FREE - BOX PLAYER CARDS</span></div><div class="shop17 sp17">' + ks.map(k => {
     let img = ''; try { img = V17.packUrl(k); } catch (e) {}
     return '<div class="spk17 ' + k + '"><img alt="" src="' + img + '"><b>' + esc(PK[k].n) + '</b><small>' + (k === 'bxl601' ? '5 BOX PLAYER CARDS - 1 GUARANTEED LEGENDARY' : '5 BOX PLAYER CARDS YOU DON\'T HAVE') + '</small><button type="button" data-a="v17buy" data-v="' + k + '" class="y" aria-label="OPEN ' + esc(PK[k].n) + '">OPEN FREE x' + s.freePacks[k] + '</button></div>';
    }).join('') + '</div>';
    const i = h.indexOf('<div class="sh17');
    return i >= 0 ? h.slice(0, i) + row + h.slice(i) : h + row;
   } catch (e) { fail('shop', e); return h; }
  };
  f.__w601 = 1; PANEL_RENDER.shop17 = f;
 }

 /* ================= WINTER PASS ================= */
 const KEY = 'winter601', XPW = 9, XPL = 3, PRICE = 120;
 const WS = (() => { const o = lsGet(KEY, null); return o && typeof o === 'object' ? Object.assign({ owned: false, notch: 0, stars: 0, got: 0, gid: {} }, o) : { owned: false, notch: 0, stars: 0, got: 0, gid: {} }; })();
 const saveWS = () => lsSet(KEY, WS);
 const TALLY = 'leg_w601tally';
 function tiers() {
  const OTHER = ['chirp', 'tape', 'gear', 'basic', 'stick', 'rare'].filter(k => V17.PACKS[k]);
  const C = ['stick_w601sp_cherry', 'cleats_w601kick_red', 'cleats_w601buzz', 'stick_w601sp_lime', 'cleats_w601kick_black', 'cleats_w601kick_white', 'stick_w601sp_grape', 'cleats_w601rink', 'cleats_w601kick_green', 'stick_w601sp_lemon',
   'cleats_w601kick_blue', 'cleats_w601low', 'stick_w601sp_blue', 'cleats_w601kick_yellow', 'cleats_w601kick_pink', 'stick_w601sp_orange', 'cleats_w601kick_orange', 'cleats_w601kick_purple', 'cleats_w601kick_sky', 'g:0'];
  const R5 = ['stick_candycane', 'helm_w601santa', 'stick_w601pole', 'celly_w601snow', 'stick_w601ginger', 'cleats_w601hard', 'cleats_w601old', 'chest_w601spare', 'chest_w601bbq', TALLY];
  const L5 = ['p:bxl601', 'p:bxl601', 'stick_w601lit', 'p:bxl601', 'cleats_w601yeti', 'p:bxl601', 'cleats_w601glass', 'p:bxl601', 'run_w601sleigh', 'p:bxl601'];
  const T = [];
  const tier = s => s.startsWith('p:') ? { pack: s.slice(2) } : s.startsWith('g:') ? { gift: +s.slice(2) } : V17.BY[s] ? { id: s } : { gift: s === TALLY ? 2 : (V17.BY[s] ? V17.BY[s].rar : 1) };
  for (let i = 0; i < 20; i++) {
   T.push(tier(C[i]));
   T.push({ pack: 'bxp601' });
   T.push({ pack: OTHER[i % OTHER.length] || 'basic' });
   T.push(i === 0 ? tier('cleats_w601carpet') : { gift: 1 });
   T.push(tier(i % 2 === 0 ? L5[i / 2] : R5[(i - 1) / 2]));
  }
  try { if (Wn.W610 && W610.tiers && !Wn.__rl_no610pass) W610.tiers(T, WS); } catch (e) { fail('t610', e); }   // 1.6 B10: the Christmas items fill the empty WINTER ITEM tiles
  return T;
 }
 const GIFT_ID = ['w601gift_c', 'w601gift_r', 'w601gift_r'];
 const GIFT_N = ['WINTER ITEM', 'RARE WINTER ITEM', 'LEGENDARY WINTER ITEM'];
 function giftPick(rar) {
  const s = STf(), fixed = new Set(tiers().map(t => t.id).filter(Boolean)), L = WID['crl'[rar]].filter(id => V17.BY[id]);
  const fresh = L.filter(id => !fixed.has(id) && !(s && s.inv && s.inv[id] > 0));   // never one a later fixed level gives anyway
  return fresh.length ? fresh[Math.floor(Math.random() * fresh.length)] : null;
 }
 function grantTier(t, i) {
  const s = STf();
  if (t.pack) { s.freePacks[t.pack] = (s.freePacks[t.pack] || 0) + 1; return V17.PACKS[t.pack] ? V17.PACKS[t.pack].n : t.pack; }
  let id = t.id;
  if (t.gift != null) {
   id = giftPick(t.gift);
   if (!id) { const k = t.gift >= 2 ? 'bxl601' : 'bxp601'; s.freePacks[k] = (s.freePacks[k] || 0) + 1; WS.gid[i] = 'p:' + k; return PK[k].n; }   // no new winter item left yet: a box pack
   WS.gid[i] = id;
  }
  V17.grant(id, 1);
  return V17.BY[id] ? V17.BY[id].n : id;
 }
 function sync(show) {
  if (!WS.owned) return 0;
  const T = tiers(), to = Math.min(T.length, WS.stars);
  let n = 0, last = '';
  while (WS.got < to) { try { last = grantTier(T[WS.got], WS.got); LOG.grants.push(WS.got + 1); } catch (e) { fail('grant', e); } WS.got++; n++; }
  if (n) { saveWS(); try { V17.save(); } catch (e) {} if (show) try { V17.toast(n === 1 ? 'WINTER PASS: ' + last : 'WINTER PASS: ' + n + ' REWARDS', '#7dff7a'); } catch (e) {} }
  return n;
 }
 function addXP(win) {
  const xp = win ? XPW : XPL;
  WS.notch = (WS.notch || 0) + xp; WS.stars = Math.floor(WS.notch / 5); saveWS();
  LOG.xp.push(xp);
  try { V17.toast('+' + xp + ' WINTER PASS XP', '#7dff7a'); } catch (e) {}
  sync(true);
 }
 try {
  const GO0 = V17.gameOver;
  if (typeof GO0 === 'function') V17.gameOver = function (G, win) {
   const first = !!(G && !G.w601xp);
   const r = GO0.apply(this, arguments);
   try { if (!off() && first && G.box601 && !G.tutorial && !G.practice) { G.w601xp = 1; addXP(!!win); } } catch (e) { fail('over', e); }
   return r;
  };
 } catch (e) { fail('wrapOver', e); }

 const PH = {};                                                              // placeholder items, only while the pass draws
 function render() {
  const s = STf(), P = V17.PASS, T = tiers();
  const keepP = P.slice(), keepV = P.v332, keepS = s.pass;
  const shown = T.map((t, i) => {
   if (t.gift == null) return t;
   if (WS.gid[i] && /^p:/.test(WS.gid[i])) return { pack: WS.gid[i].slice(2) };
   if (WS.gid[i] && V17.BY[WS.gid[i]]) return { id: WS.gid[i] };
   const id = GIFT_ID[t.gift];
   PH[id] = { id: id, n: GIFT_N[t.gift], sec: 'w601gift', rar: Math.min(2, t.gift), art: 'w601', x489: 1 };
   return { id: id };
  });
  for (const id in PH) if (!V17.BY[id]) V17.BY[id] = PH[id];
  let h = '';
  try {
   P.length = 0; for (const t of shown) P.push(t); P.v332 = 1;
   s.pass = { owned: WS.owned, stars: WS.stars, got: WS.got, notch: WS.notch, v332: keepS && keepS.v332 };
   h = PANEL_RENDER.pass17();
  } finally {
   s.pass = keepS; P.length = 0; for (const t of keepP) P.push(t); P.v332 = keepV;
   for (const id in PH) if (V17.BY[id] === PH[id]) delete V17.BY[id];
  }
  const sub = 'LEVELS UP FROM PLAYING BOX LAX. +' + XPW + ' XP A BOX WIN, +' + XPL + ' A BOX LOSS (5 XP = 1 LEVEL). 100 LEVELS IN SETS OF 5: WINTER ITEMS + BOX PLAYER PACKS (OPEN THEM FREE IN THE YARD SALE). LEVEL 100 = JOHNNY TALLY. ' + (WS.owned ? 'OWNED.' : PRICE + ' CHINOS - XP COUNTS BEFORE YOU BUY.');
  h = h.replace(/SEASON 1 GAME PASS/, 'WINTER PASS')
   .replace(/(<div class="st">)[\s\S]*?(<\/div>)/, (m, a, b) => a + esc(sub) + b)
   .replace(/(data-a="v17pass"[^>]*>)([^<]*?)BUY \d+/g, (m, a, b) => a + b + 'BUY ' + PRICE)
   .replace(/data-a="v17pass"/g, 'data-a="w601buy"').replace(/data-a="v17back"/g, 'data-a="w601back"')
   .replace(/- WIN \+\d+ XP, LOSS \+\d+ XP/, '- BOX WIN +' + XPW + ' XP, BOX LOSS +' + XPL + ' XP')
   .replace(/(<div class="notch18">[\s\S]*?)(<\/div>)/, (m, a, b) => a + '<em class="w601only">BOX LAX ONLY</em>' + b)
   .replace(/id="passList"/, 'id="w601List"');
  try { if (Wn.V40LETTY && V40LETTY.map) h = V40LETTY.map(h); } catch (e) {}
  return CSS + h.replace('<div class="pass17" id="w601List"', '<div class="w601lights" aria-hidden="true"></div><div class="pass17" id="w601List"');
 }
 const CSS = '<style>#panel .w601only{display:inline-block;margin-left:8px;padding:1px 6px;background:#e8262b;color:#fff;font-style:normal;box-shadow:0 2px 0 #000}' +
  '#panel #w601List{background:radial-gradient(#ffffff 1px,transparent 1.5px) 0 0/23px 19px,radial-gradient(rgba(255,255,255,.6) 1px,transparent 1.5px) 11px 9px/31px 27px,#0b1622}' +
  '#panel .w601lights{flex:0 0 6px;height:6px;margin:2px 0;pointer-events:none;background:repeating-linear-gradient(90deg,#e8262b 0 3px,transparent 3px 12px,#7dff7a 12px 15px,transparent 15px 24px,#ffe14d 24px 27px,transparent 27px 36px,#3fa6ff 36px 39px,transparent 39px 48px);animation:w601tw 1.2s steps(2) infinite}' +
  '@keyframes w601tw{50%{opacity:.45}}@media (prefers-reduced-motion:reduce){#panel .w601lights{animation:none}}</style>';
 function scroll() {
  const el = document.getElementById('w601List');
  if (!el || el.dataset.s601) return;
  el.dataset.s601 = 1;
  const t = el.children[Math.max(0, Math.min(WS.stars, 100) - 3)];
  if (t) el.scrollLeft = t.offsetLeft - 8;
 }
 function open() {
  if (off()) return;
  try { sync(true); } catch (e) {}
  screen = 'win601';
  try { panelDirty(); } catch (e) {}
  setTimeout(scroll, 60); setTimeout(scroll, 300);
 }
 try {
  if (!PANEL_SCREENS.includes('win601')) PANEL_SCREENS.push('win601');
  PANEL_RENDER.win601 = function () { try { return render(); } catch (e) { fail('render', e); return '<div class="hd"><div><div class="tt">WINTER PASS</div></div><div class="sp"></div><button type="button" data-a="w601back" class="g">BACK</button></div>'; } };
  PANEL_ACT.w601back = () => { screen = 'menu'; };
  PANEL_ACT.w601buy = () => {
   const s = STf();
   if (WS.owned) return;
   if (!s || s.chinos < PRICE) { try { V17.toast('THE WINTER PASS IS ' + PRICE + ' CHINOS - WIN GAMES FOR +10', '#ff9a8a'); } catch (e) {} return; }
   s.chinos -= PRICE; s.stats.spent = (s.stats.spent || 0) + PRICE;
   WS.owned = true; saveWS();
   try { V17.save(); } catch (e) {}
   try { V17.toast('WINTER PASS UNLOCKED!', '#7dff7a'); } catch (e) {}
   sync(true);
  };
 } catch (e) { fail('panel', e); }
 setTimeout(wrapShop, 300);
 Wn.addEventListener('load', () => setTimeout(wrapShop, 400));
 setInterval(() => { try { if (typeof screen === 'string' && screen === 'shop17') wrapShop(); } catch (e) {} }, 800);

 Wn.WINTER601 = { on: () => !off(), open, state: WS, tiers, sync, addXP, openBox, variant, WID, LOG, PK };
})();
