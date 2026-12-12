/* v612winter.js - BAGGA LAX 1.6 B11 (Friday): WINTER GEAR (Charlie's B11 list). New items + small effects, no bug.
 *  - ELF EARS (helm_w612ears, rare, Winter Pass level 39): a HELMET item, cosmetic only. Pointy skin-coloured ears poke out of
 *    the helmet: both sides in front / back views, one ear (back of the head) in side and diagonal views. Drawn into the
 *    sprite frame like v610xmas's antlers ('~x612e' frame variants via frame12 / lobbyFrame / vsFrame / VAR601.variant), so
 *    field skaters, poles, goalies, box skaters, box goalies, lobby heroes, versus, bench and gear previews all get them.
 *  - CANDY CANE TAPE (tape_w610candy, existing id): now RARE with red + white stripes (TAPE612.at: every tape pixel site -
 *    items17 skater bake, v601var + v605spr box goalie stick, v565turkey leg - asks it for the colour of that pixel).
 *  - RUDOLPH (crew_dc_w612rudolph, RARE crew card, DEFENSIVE COORDINATOR, holiday packs): the normal rare DC boost (the
 *    game's crew formula) + slightly better COMMUNICATION: when his team's defense slides or rotates, the slider / the
 *    rotating man reacts ~30% sooner (react .05-.2 s -> .035-.14 s). Same rule for whichever side has him; CPU crews are
 *    generic (rarity only), so only a hired Rudolph counts. Crew-off modes (V232.crewOff) and tutorials: nothing.
 *  - BOUNCE BOOTS (cleats_w612bounce, rare box shoe, Winter Pass level 49): in BOX only, the JUMP button's jump is 1 px
 *    higher (6 -> 7 px) and hangs 10% longer (.55 -> .6 s). Shot odds unchanged. CPU has no JUMP, so no CPU change needed.
 *  - GRIP: every shoe / cleat gives a little grip = fewer ankle slips when a defender is crossed up (game.js ankleChance,
 *    used by field AND box, user AND CPU dodges): grip 1 common, 2 rare, 3 legendary (+1 for defensive cleats like GREMLIN,
 *    max 3): slip chance x (1 - .06 x grip) -> at most -18%. No shoes = unchanged. Item texts say GRIP +N.
 *  - AUTO BEST footwear (after v581gear + v605ab): defenders (D, LSM, SSDM, G) first get the best-grip footwear, then
 *    offence: BOUNCE BOOTS in box when owned, else the best grip. Field players get cleats, box players get shoes; a player
 *    with no footwear of his kind left keeps what AUTO BEST gave him.
 *  - Santa's sleigh run out (v601xmas) now draws the team's real coach sprite on the sleigh (edit in v601xmas.js).
 *  - Winter Pass: levels from Letty in ANY mode after buying - already v602pass (checked in the B11 harness, not changed).
 * New ids: helm_w612ears, cleats_w612bounce, crew_dc_w612rudolph (Live-Ops lists them from V17.BY). No storage keys or net
 *  messages change (jump height / ears are drawn from each player's synced gear).
 * Kill switches: __rl_no612 (all, at load), live: __rl_no612ears, __rl_no612tape, __rl_no612rud, __rl_no612bounce,
 *  __rl_no612grip, __rl_no612ab.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.W612 || Wn.__rl_no612 || Wn.__rl_v124gb || !Wn.V17 || !V17.BY || !Array.isArray(V17.I) || typeof RL12 === 'undefined') return;
 const no = k => !!(Wn.__rl_no612 || Wn.__rl_v124gb || (k && Wn['__rl_no612' + k]));
 const LOG = { err: 0, errs: [], made: 0, grip: 0, rud: 0, ab: 0, bounce: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const BY = id => (id && V17.BY[id]) || null;
 const STf = () => { try { return V17.ST(); } catch (e) { return null; } };
 const G0 = () => { try { return game; } catch (e) { return null; } };

 /* ================= ITEMS ================= */
 const EARS = 'helm_w612ears', BOUNCE = 'cleats_w612bounce', RUD = 'crew_dc_w612rudolph', CANDY = 'tape_w610candy';
 const add = it => { it.b2504 = 1; it.x612 = 1; if (!V17.BY[it.id]) { V17.BY[it.id] = it; V17.I.push(it); } return V17.BY[it.id]; };
 add({ id: EARS, n: 'ELF EARS', sec: 'helmet', slot: 'helmet', rar: 1, art: 'w612', x489: 1, w601: 1, ears612: 1, col: '#f0c090', d: 'WINTER PASS. POINTY ELF EARS POKING OUT OF YOUR HELMET. COSMETIC ONLY.' });
 add({ id: BOUNCE, n: 'BOUNCE BOOTS', sec: 'cleats', slot: 'cleats', rar: 1, art: 'w612', x489: 1, w601: 1, bounce612: 1, col: '#3fd15a', col2: '#ff8a2a', d: 'WINTER PASS. BOX SHOES WITH SPRINGY SOLES: A SLIGHTLY HIGHER, LONGER JUMP (BOX JUMP BUTTON).' });
 add({ id: RUD, n: 'RUDOLPH', sec: 'crew', crew: 'dc', slotName: 'DEFENSIVE COORDINATOR', rar: 1, art: 'crew', look610: 'rudolph612', hol612: 1, outfit: 'REINDEER SUIT, ANTLERS, A GLOWING RED NOSE', d: 'HOLIDAY PACKS. DEFENSIVE COORDINATOR: DEFENSE, CHECKS + SLIDES. BETTER COMMUNICATION: HIS SLIDES AND ROTATIONS COME A BEAT QUICKER. REINDEER SUIT, ANTLERS, RED NOSE.' });
 const candy = BY(CANDY);
 const STRIPE = { '#e8262b': '#f4f4f4' };   // tape colour -> the second stripe colour
 if (candy && !no('tape')) { candy.rar = 1; candy.x489 = 1; candy.stripe612 = '#f4f4f4'; candy.d = 'HOLIDAY PACKS. RED + WHITE CANDY CANE STRIPES.'; }
 Wn.TAPE612 = { at: (col, x, y) => { try { if (!no('tape') && col && STRIPE[String(col).toLowerCase()] && ((x + y) & 1)) return STRIPE[String(col).toLowerCase()]; } catch (e) {} return col; }, cols: () => Object.keys(STRIPE).concat(Object.values(STRIPE)) };
 // Rudolph joins the holiday pack pool (rare holiday slot; like the other HOL items: packs + advent doors, never the shop)
 try { if (Wn.XMAS610 && Array.isArray(XMAS610.HOL) && XMAS610.HOL.indexOf(RUD) < 0) XMAS610.HOL.push(RUD); } catch (e) { fail('hol', e); }

 /* ================= GRIP ================= */
 function grip(it) {
  if (!it || it.slot !== 'cleats') return 0;
  let g = (it.rar | 0) + 1;
  if (it.eff && it.eff.def > 0) g++;
  return Math.min(3, g);
 }
 const GRIPK = .06;
 // item texts: footwear says its grip (replaces "STYLE ONLY")
 function texts() {
  for (const it of V17.I) {
   if (!it || it.slot !== 'cleats' || it.__g612) continue;
   const g = grip(it); if (!g) continue;
   it.__g612 = 1; it.d = (String(it.d || '').replace(/\s*STYLE ONLY\.?/, '').trim() + ' GRIP +' + g + ' (FEWER SLIPS ON D).').trim();
  }
 }
 try { texts(); setTimeout(texts, 3000); } catch (e) { fail('txt', e); }
 const GC = new WeakMap();
 function gearP(p) { try { if (!p || !p.pl || !V17.gearOfP) return null; const t = performance.now(), c = GC.get(p.pl); if (c && t - c.t < 400) return c.g; const g = V17.gearOfP(p.pl, p._kit); GC.set(p.pl, { t, g }); return g; } catch (e) { return null; } }
 try {
  const A0 = Wn.ankleChance;
  if (typeof A0 === 'function') Wn.ankleChance = function (c, d) {
   const v = A0.apply(this, arguments);
   try {
    if (no('grip') || !v || !d) return v;
    const G = G0(); if (!G || G.tutorial) return v;
    const gr = gearP(d), g = gr ? grip(BY(gr.cleats)) : 0;
    if (g) { LOG.grip++; return v * (1 - GRIPK * g); }
   } catch (e) { fail('grip', e); }
   return v;
  };
 } catch (e) { fail('wrapAnkle', e); }

 /* ================= BOUNCE BOOTS (box JUMP, v609shots asks W612.jump) ================= */
 const isBox = () => { const G = G0(); return !!(G && G.box601); };
 function bouncy(p) { try { if (no('bounce') || !p || !isBox()) return false; const gr = gearP(p), it = gr && BY(gr.cleats); return !!(it && it.bounce612); } catch (e) { return false; } }

 /* ================= RUDOLPH: communication ================= */
 function rudSide(side) {   // 'U' = your team (g17.L[0]); CPU crews are rarity-only, so only your hired card can be Rudolph
  try {
   if (no('rud')) return false;
   const G = G0(); if (!G || G.tutorial || !G.g17 || !G.g17.L) return false;
   if (Wn.V232 && V232.crewOff && V232.crewOff(G)) return false;
   if (side !== 'U') return false;
   const L = G.g17.L[0]; if (!L || !L.crew || L.crew.dc == null) return false;
   const S = STf(); return !!(S && S.crew && S.crew.dc === RUD && (S.inv[RUD] | 0) > 0);
  } catch (e) { return false; }
 }
 const RUDK = .7;
 function quick(d) { if (d && typeof d.react === 'number' && d.react > 0) { d.react *= RUDK; LOG.rud++; } }
 try {
  const S0 = Wn.step;
  if (typeof S0 === 'function') Wn.step = function () {
   const G = G0();
   const a = G && [G.slide, G.rot && G.rot.d, G.dSlide, G.dRot && G.dRot.d];
   const r = S0.apply(this, arguments);
   try {
    if (a && G === G0() && !no('rud')) {
     // live: the defending team ('D') is the CPU side; defense screen: your team defends (G.dSlide / G.dRot)
     if (G.slide && G.slide !== a[0] && rudSide('C')) quick(G.slide);
     if (G.rot && G.rot.d && G.rot.d !== a[1] && rudSide('C')) quick(G.rot.d);
     if (G.dSlide && G.dSlide !== a[2] && rudSide('U')) quick(G.dSlide);
     if (G.dRot && G.dRot.d && G.dRot.d !== a[3] && rudSide('U')) quick(G.dRot.d);
    }
   } catch (e) { fail('rud', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 /* ================= ART: elf ears frame variants ================= */
 const EAR_S = '\uE900', EAR_s = '\uE901';   // 1.7: ear skin letters (= S / s) - see ears()
 try {
  const P0 = RL12.palette;
  if (typeof P0 === 'function' && !P0.__e639) { RL12.palette = function () { const p = P0.apply(this, arguments); try { if (p) { p[EAR_S] = p.S; p[EAR_s] = p.s; } } catch (e) {} return p; }; RL12.palette.__e639 = 1; }
  const G0 = RL12.g27;   // special kits (skeleton...) recolour by letter: an ear letter asks for skin
  if (typeof G0 === 'function' && !G0.__e639) { RL12.g27 = function (kit, ch) { const a = Array.prototype.slice.call(arguments); if (ch === EAR_S) a[1] = 'S'; else if (ch === EAR_s) a[1] = 's'; return G0.apply(this, a); }; RL12.g27.__e639 = 1; }
 } catch (e) { fail('earpal', e); }
 const base = n => String(n).split('~')[0];
 const FRONTN = /^bench|^lobby|^d8[SN]_|^bx_lobby|^bx_d8[SN]_|^bx_bench|^bxgoalie_(stand|kneel)_front|^bxgoalie_kneel_back|^bxgoalie_.*(front|back)/;
 const isH = ch => ch === 'H' || ch === 'h' || ch === 'w';
 const at = (R, x, y) => y >= 0 && y < R.length && x >= 0 && x < R[0].length ? R[y][x] : null;
 const put = (R, x, y, c) => { if (y >= 0 && y < R.length && x >= 0 && x < R[0].length) R[y][x] = c; };
 function pad(F, top, side) { const w = F.R[0].length + side * 2; const R = []; for (let i = 0; i < top; i++) R.push(Array(w).fill('.')); for (const r of F.R) R.push(Array(side).fill('.').concat(r, Array(side).fill('.'))); F.R = R; F.ax += side; F.ay += top; }
 function helm(R) {   // the helmet's block: the first rows with helmet pixels (the top of the sprite)
  let y0 = -1;
  for (let y = 0; y < R.length; y++) if (R[y].filter(isH).length >= 2) { y0 = y; break; }
  if (y0 < 0) return null;
  // the shell's columns from its top rows; lower rows only count while their helmet pixels stay inside those columns
  // (box goalie pads have white 'w' trim further down - not part of the head)
  const cols = []; for (let y = y0; y < Math.min(R.length, y0 + 2); y++) R[y].forEach((c, x) => { if (isH(c)) cols.push(x); });
  let ha = Math.min(...cols) - 1, hb = Math.max(...cols) + 1;
  let y1 = y0;
  while (y1 + 1 < R.length && y1 - y0 < 6) { const xs = []; R[y1 + 1].forEach((c, x) => { if (isH(c)) xs.push(x); }); if (!xs.length || Math.min(...xs) < ha - 1 || Math.max(...xs) > hb + 1) break; y1++; ha = Math.min(ha, Math.min(...xs)); hb = Math.max(hb, Math.max(...xs)); }
  return { y0, y1, ha: ha + 1, hb: hb - 1 };
 }
 function ears(F, name) {
  pad(F, 3, 3);
  const R = F.R, Hm = helm(R); if (!Hm) return false;
  const front = FRONTN.test(base(name));
  const ym = Math.min(R.length - 1, Hm.y1 + 1, Hm.y0 + 4);   // beside the face / cage, just under the helmet shell: the tips reach up its side
  const row = R[ym]; const xs = []; row.forEach((c, x) => { if (c !== '.') xs.push(x); }); if (!xs.length) return false;
  // the head's own width on that row (skip a stick / arm far out to the side: take the run around the helmet pixels)
  const hx = []; for (let y = Hm.y0; y <= Hm.y1; y++) R[y].forEach((c, x) => { if (isH(c) && x >= Hm.ha - 1 && x <= Hm.hb + 1) hx.push(x); });
  if (!hx.length) return false;
  const ha = Math.min(...hx), hb = Math.max(...hx);
  let a = ha, b = hb; while (a > 0 && row[a - 1] !== '.' ) a--; while (b < row.length - 1 && row[b + 1] !== '.') b++;
  if (a < ha - 3) a = ha - 1; if (b > hb + 3) b = hb + 1;
  const cells = [];
  const ear = (ex, d) => {   // ex = the head's edge pixel, d = outward
   cells.push([ex + d, ym, 's'], [ex + d, ym - 1, 'S'], [ex + 2 * d, ym - 1, 'S'], [ex + 2 * d, ym - 2, 'S'], [ex + 3 * d, ym - 3, 'S']);
  };
  if (front) { ear(a, -1); ear(b, 1); }
  else {   // side / diagonal frames face right: one ear on the back of the head, pointing up and back
   const ex = a + 1;
   cells.push([ex + 1, ym, 's'], [ex, ym - 1, 'S'], [ex + 1, ym - 1, 'S'], [ex - 1, ym - 2, 'S'], [ex, ym - 2, 'S'], [ex - 2, ym - 3, 'S']);
  }
  // 1.7 (Charlie, Dec 6: 'visor totally wrong' with ELF EARS on): the ears were plain skin letters, so the visor (items17
  // bakeGear: the first skin rows under the helmet) started on the ear tips - the glass covered the eyes + the wrong rows and
  // the ears turned visor-coloured. Ears now use their own skin letters (same colours, palette aliases below), so the visor
  // finds the real face. Kill: window.__rl_no639ear (read when an ear frame is first made).
  const EC = c => Wn.__rl_no639ear ? c : c === 'S' ? EAR_S : c === 's' ? EAR_s : c;
  for (const [x, y, c] of cells) put(R, x, y, EC(c));
  const mine = new Set(cells.map(c => c[0] + ',' + c[1]));
  for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [-1, -1], [1, -1]]) { const nx = x + dx, ny = y + dy; if (!mine.has(nx + ',' + ny) && at(R, nx, ny) === '.') put(R, nx, ny, 'o'); }
  return true;
 }
 function variant(n, gr) {
  if (no('ears') || !n || typeof n !== 'string' || n.indexOf('~x612') >= 0 || !RL12.FR[n] || !gr) return n;
  const hm = BY(gr.helmet); if (!hm || !hm.ears612) return n;
  const v = n + '~x612e';
  if (RL12.FR[v]) return v;
  try {
   const f = RL12.FR[n], F = { ax: f[0], ay: f[1], R: f[3].map(r => r.split('')) };
   const ok = ears(F, n);
   RL12.FR[v] = ok ? [F.ax, F.ay, f[2], F.R.map(r => r.join(''))] : f;
   LOG.made++;
   return v;
  } catch (e) { fail('variant', e); return n; }
 }
 let ownC = { t: 0, v: false };
 const owned = () => { const t = Date.now(); if (t - ownC.t > 1200) { const s = STf(); ownC = { t, v: !!(s && s.inv && (s.inv[EARS] | 0) > 0) }; } return ownC.v; };
 const anyEars = () => { try { const G = G0(); if (G && G.g17 && G.g17.gear) for (const k in G.g17.gear) { const h = G.g17.gear[k] && G.g17.gear[k].helmet; if (h === EARS) return true; } } catch (e) {} return false; };
 let anyC = { t: 0, v: false };
 const need = () => { if (owned()) return true; const t = Date.now(); if (t - anyC.t > 1500) anyC = { t, v: anyEars() }; return anyC.v; };   // online: the other phone's elf ears
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) { const n = F0.apply(this, arguments); try { if (!no('ears') && need() && p && p.pl) return variant(n, gearP(p)); } catch (e) { fail('f12', e); } return n; };
  for (const fn of ['lobbyFrame', 'vsFrame']) {
   const L0 = Wn[fn];
   if (typeof L0 === 'function') Wn[fn] = function () { const n = L0.apply(this, arguments); try { const pid = Wn.__v17hp; if (!no('ears') && need() && pid && V17.heroGear) return variant(n, V17.heroGear(pid)); } catch (e) { fail(fn, e); } return n; };
  }
  if (Wn.VAR601 && typeof VAR601.variant === 'function') { const V0 = VAR601.variant; VAR601.variant = function (n, gr) { const r = V0.apply(this, arguments); try { return variant(r, gr); } catch (e) { return r; } }; }
 } catch (e) { fail('wrap', e); }

 /* ================= ICONS (20x20) ================= */
 function cv(rows, pal, s) {
  const c = document.createElement('canvas'); c.width = 20; c.height = 20;
  const x = c.getContext('2d'), oy = Math.floor((20 - rows.length) / 2);
  rows.forEach((r, y) => { for (let i = 0; i < r.length; i++) { const p = pal[r[i]]; if (p) { x.fillStyle = s ? '#05080b' : p; x.fillRect(i, y + oy, 1, 1); } } });
  return c;
 }
 const ICON = {
  [EARS]: s => cv(['o................o', 'So..............oS', 'oSo....oooo....oSo', '.oSo.ooHHHHoo.oSo.', '..oSoHHHHHHHHoSo..', '..osSHHHwHHHHSso..', '...oSHHHHHHHHSo...', '....oHHHHHHHHo....', '....oooooooooo....', '....oCCCCCCCCo....', '....oCoCoCoCCo....', '.....oooooooo.....'].map(r => '.' + r), { o: '#000', S: '#f0c090', s: '#c8905a', H: '#2fae4a', w: '#ffffff', C: '#9aa3ab' }, s),
  [BOUNCE]: s => cv(['....oooooo........', '...oUUUUUUo.......', '...oUAUUUUo.......', '...oUUUUUUoo......', '...oUUUUUUUUoo....', '..oUUUUUUUUUUUo...', '..oUUUUUUUUUUUUo..', '..oWWWWWWWWWWWWo..', '...oooooooooooo...', '....o.o.o.o.o.....', '....OoOoOoOoO.....', '.....o.o.o.o......', '....ooooooooo.....'].map(r => '.' + r), { o: '#000', U: '#3fd15a', A: '#ff8a2a', W: '#f2f2f2', O: '#c8c8d0' }, s),
  [CANDY]: s => cv(['......oooooooo......', '....ooRWRWRWRWoo....', '...oWRWRWRWRWRWRo...', '..oRWRWoooWRWRWRWo..', '..oWRWo...oWRWRWRo..', '..oRWRo...oRWRWRWo..', '..oWRWRoooWRWRWRWo..', '...oRWRWRWRWRWRWo...', '....ooWRWRWRWRoo....', '......oooooooo......'], { o: '#000', R: '#e8262b', W: '#f4f4f4' }, s)
 };
 const prevX = Wn.UNI21X;
 Wn.UNI21X = Object.assign({}, prevX || {}, { icon: (it, s) => { try { if (it && ICON[it.id] && !no(it.id === CANDY ? 'tape' : '')) return ICON[it.id](s); } catch (e) { fail('icon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; } });

 /* ================= WINTER PASS tiles (v610xmas W610.tiers hook): two spare rare WINTER ITEM tiles ================= */
 const PASS = [[38, EARS], [48, BOUNCE]];
 try {
  if (Wn.W610 && typeof W610.tiers === 'function') {
   const T0 = W610.tiers;
   W610.tiers = function (T, WS) {
    const r = T0.apply(this, arguments);
    try {
     if (!no()) for (const [i, id] of PASS) {
      if (!T[i] || T[i].gift == null || !BY(id)) continue;
      if (WS && WS.gid && WS.gid[i] && (WS.got || 0) > i) continue;   // already earned as a random winter item
      T[i] = { id: id };
     }
    } catch (e) { fail('tiers', e); }
    return r;
   };
   W610.PASS612 = PASS;
  }
 } catch (e) { fail('pass', e); }

 /* ================= AUTO BEST footwear ================= */
 const P = pid => (typeof PLAYERS !== 'undefined' && PLAYERS[pid]) || null;
 const isBoxP = pid => /^BX/.test(String(pid)) || !!(P(pid) && P(pid).box601);
 const DEFP = { D: 1, LSM: 1, SSDM: 1, G: 1 };
 const can = (pid, id) => { try { return !V17.canEquip(pid, id) && V17.freeCount(id) > 0; } catch (e) { return false; } };
 function feet612(AG, L) {
  const S = STf(); if (!S || !S.inv || !L || !L.ids || !L.ids.length) return 0;
  const shoes = Object.keys(S.inv).filter(id => (S.inv[id] | 0) > 0).map(BY).filter(it => it && it.slot === 'cleats');
  if (!shoes.length) return 0;
  const sc = (it, pid) => { let s = 0; try { s = AG.score ? AG.score(it.id, pid) : 0; } catch (e) {} return s; };
  const rank = (it, pid) => grip(it) * 1e6 + sc(it, pid) * 100 + (it.rar | 0) * 10 + (it.leg20 ? 5 : 0);
  const ovr = pid => (P(pid) || {}).ovr || 0;
  const ids = L.ids.filter(P).slice().sort((a, b) => (DEFP[P(b).pos] ? 1 : 0) - (DEFP[P(a).pos] ? 1 : 0) || ovr(b) - ovr(a));
  const was = {};
  for (const pid of ids) { let e = {}; try { e = V17.eqOf(pid) || {}; } catch (er) {} was[pid] = e.cleats || null; if (e.cleats) try { V17.unequip(pid, 'cleats'); } catch (er) {} }
  let n = 0;
  for (const pid of ids) {
   const box = isBoxP(pid), def = !!DEFP[P(pid).pos];
   const mine = shoes.filter(it => (box ? !!it.w601 : !it.w601) && can(pid, it.id));
   let best = null;
   if (box && !def) best = mine.filter(it => it.bounce612)[0] || null;
   if (!best) best = mine.sort((a, b) => rank(b, pid) - rank(a, pid))[0] || null;
   if (best) { try { if (V17.equip(pid, best.id)) { n++; if (best.id !== was[pid]) LOG.ab++; continue; } } catch (e) { fail('eq', e); } }
   if (was[pid] && can(pid, was[pid])) try { V17.equip(pid, was[pid]); } catch (e) {}   // nothing of his kind: keep what he had
  }
  try { V17.save(); } catch (e) {}
  return n;
 }
 let tries = 0;
 (function hook() {
  const AG = Wn.V581G;
  if (!AG || typeof AG.autoBest !== 'function' || !AG.autoBest.__ab605) { if (++tries < 40) return setTimeout(hook, 500); if (!AG || typeof AG.autoBest !== 'function') return; }
  if (AG.autoBest.__ab612) return;
  const a0 = AG.autoBest;
  const a1 = function (L) {
   const n = a0.apply(this, arguments);
   if (no('ab') || n < 0) return n;
   try { feet612(AG, L || (AG.lobbyNow && AG.lobbyNow())); } catch (e) { fail('ab', e); }
   return n;
  };
  a1.__ab612 = 1; a1.__ab605 = 1;
  AG.autoBest = a1;
 })();

 Wn.W612 = { LOG, grip, variant, ears, ICON, PASS, rudSide, feet612, bouncy,
  jumpMul: p => bouncy(p) ? 7 / 6 : 1,           // v609shots: box jump height 6 -> 7 px
  jumpDur: (c, d) => bouncy(c) ? d * 1.1 : d,
  ids: { EARS, BOUNCE, RUD, CANDY } };
})();
