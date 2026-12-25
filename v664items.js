/* v664items.js - BAGGA LAX 1.7 (Friday): CHARLIE'S ITEMS BATCH (Chucks's approved previews, items_v2 + /root/t/iv2).
 * New items (all HIDDEN until the Live-Ops panel turns them on; b2504 keeps them out of every pack / random pool):
 *   stick_x664excal   EXCALIBUR            legendary D pole stick (D + LSM). The stick's own pixels recoloured: silver blade
 *                                          shaft, gold crossguard, purple grip, gem pommel, gold head. Lobby: the Good
 *                                          Stick's white shine sweep + small cyan / white lightning sparks. Field: plain stick.
 *   run_x664swarm     SWARM RUN-IN         rare run out (LOCKER ROOM > RUN OUTS): a swarm of bees buzzes round every player
 *                                          as the team runs on. Offline games (like every run out).
 *   celly_x664surf    CROWD SURF           legendary celly: fans pour out of the stands, lift the scorer (normal size) and
 *                                          carry him off; 2 refs tug then stay; a helmetless bodyguard flattens 2 fans.
 *   celly_x664fan     CRAZY FAN            rare celly: a fan runs out of the stands, hops on a table and smashes it.
 *   celly_x664bull    BULLFIGHT            rare celly: BODIE comes from the sideline on all fours, the scorer flares a red
 *                                          cape, the team makes a ring. Needs BODIE as the team's mascot.
 *   celly_x664stair   STAIRWAY BACKFLIP    rare celly: a human stairway, he runs up, backflips off the top.
 *   celly_x664round   ROUNDUP              rare celly: he lassos the defencemen + their goalie into one bundle.
 *   fx_x664disco      DISCO                legendary goal FX: a disco ball drops, purple / red / blue light show from the
 *                                          goal until the celly ends (the celly plays underneath).
 *   fx_x664bar        BROKEN CROSSBAR      rare goal FX: the crossbar snaps in half, the net falls apart, a short screen shake.
 *   celly_x664knight  KNIGHTING CEREMONY   rare celly: with EXCALIBUR only - he knights the closest teammate.
 * Rules: BULLFIGHT equips only on a team whose mascot is BODIE ("MUST ASSIGN BODIE AS TEAM MASCOT FIRST"); removing Bodie
 *   sends it back to the locker. KNIGHTING equips only on a player using EXCALIBUR ("PLAYER MUST BE USING EXCALIBUR STICK");
 *   taking Excalibur off sends it back. Goal FX: one at a time (shared with SNOW BURST). Online: cellys travel in the
 *   game's own celly payload; the goal FX rides the lobby payload as an extra field (fx664), so both phones show it.
 * Shop: every item is in the Live-Ops catalog (default prices below, the panel can change them), off until a row turns it on.
 * Hooks: render pre/post + V17.drawCelly35 (cellys), goal14 + drawGoal (goal FX), startFaceoff / walkTick2314 / drawGear /
 *   drawPregame (run out), V17.bakeGear / lobbyBake / lobbyHero (Excalibur), locker17 render (run out + goal FX tiles).
 * New storage key: rl_x664fx (goal FX pick). No existing ids, storage keys or net messages change.
 * Shop PREVIEW (Yard Sale): every item here plays the real thing in the shop's own preview popup (see SHOP PREVIEWS).
 * Kill switches: window.__rl_no664items (all), __rl_no664cel, __rl_no664fx, __rl_no664run, __rl_no664exc, __rl_no664gate,
 *   __rl_no664pv (shop previews).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.X664 || !Wn.V17 || !V17.BY || typeof RL12 === 'undefined') return;
 const off = () => !!(Wn.__rl_no664items || Wn.__rl_v124gb);
 const offC = () => off() || !!Wn.__rl_no664cel, offF = () => off() || !!Wn.__rl_no664fx, offR = () => off() || !!Wn.__rl_no664run, offE = () => off() || !!Wn.__rl_no664exc, offG = () => off() || !!Wn.__rl_no664gate;
 const LOG = { err: [], cel: {}, fx: {}, run: 0, refused: 0, back: 0, ai: 0, pv: 0 };
 const fail = (w, e) => { if (LOG.err.length < 30) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 180)); };
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 const has = id => { const s = ST(); return !!(s && s.inv && (s.inv[id] | 0) > 0); };
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const toast = (s, c) => { try { V17.toast(s, c || '#ff9a8a'); } catch (e) {} };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const K = () => (typeof PSC === 'number' ? PSC : .6);
 const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), cl = (v, a, b) => Math.max(a, Math.min(b, v));
 function rng(seed) { let s = (seed | 0) * 2654435761 >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
 const online = G => !!(G && ((G.meta && G.meta.online) || G.mode === 'online' || G.online || (Wn.RLNET && RLNET.inGame)));

 /* ================= the items ================= */
 const ID = { EXC: 'stick_x664excal', SWARM: 'run_x664swarm', SURF: 'celly_x664surf', FAN: 'celly_x664fan', BULL: 'celly_x664bull', STAIR: 'celly_x664stair', ROUND: 'celly_x664round', DISCO: 'fx_x664disco', BAR: 'fx_x664bar', KNIGHT: 'celly_x664knight' };
 const CK = { [ID.SURF]: 'x664surf', [ID.FAN]: 'x664fan', [ID.BULL]: 'x664bull', [ID.STAIR]: 'x664stair', [ID.ROUND]: 'x664round', [ID.KNIGHT]: 'x664knight' };
 // default shop prices (dimes) = what the shop already charges for the same type + rarity: legendary celly 150 (WALK THE
 // PLANK), rare celly 10 (CHICKEN DANCE), a single legendary item 15 (Live-Ops catalog default); run out / goal FX priced as
 // cellys of their rarity. The panel's own price always wins.
 const PRICE = { [ID.EXC]: 15, [ID.SWARM]: 10, [ID.SURF]: 25, [ID.FAN]: 10, [ID.BULL]: 10, [ID.STAIR]: 10, [ID.ROUND]: 10, [ID.DISCO]: 50, [ID.BAR]: 10, [ID.KNIGHT]: 10 };
 const add = it => { it.b2504 = 1; it.x664 = 1; if (!V17.BY[it.id]) { V17.BY[it.id] = it; V17.I.push(it); } return V17.BY[it.id]; };
 try {
  add({ id: ID.EXC, n: 'EXCALIBUR', sec: 'stick', slot: 'stick', rar: 2, art: 'cstick', col: '#ffcc33', col2: '#d6e2ee', brk: 0, dpole612: 1, d: 'LEGENDARY D POLE STICK. D POLES ONLY (D + LSM).' });
  add({ id: ID.SWARM, n: 'SWARM RUN-IN', sec: 'run601', rar: 1, art: 'w610', d: 'RARE RUN OUT. PICK IT IN LOCKER ROOM > RUN OUTS. OFFLINE GAMES.' });
  add({ id: ID.SURF, n: 'CROWD SURF', sec: 'celly', slot: 'celly', rar: 2, art: 'celly', ck: CK[ID.SURF], d: 'LEGENDARY CELLY.' });
  add({ id: ID.FAN, n: 'CRAZY FAN', sec: 'celly', slot: 'celly', rar: 1, art: 'celly', ck: CK[ID.FAN], d: 'RARE CELLY.' });
  add({ id: ID.BULL, n: 'BULLFIGHT', sec: 'celly', slot: 'celly', rar: 1, art: 'celly', ck: CK[ID.BULL], d: 'RARE CELLY. NEEDS BODIE AS TEAM MASCOT.', req664: 'NEEDS BODIE MASCOT' });
  add({ id: ID.STAIR, n: 'STAIRWAY BACKFLIP', sec: 'celly', slot: 'celly', rar: 1, art: 'celly', ck: CK[ID.STAIR], d: 'RARE CELLY.' });
  add({ id: ID.ROUND, n: 'ROUNDUP', sec: 'celly', slot: 'celly', rar: 1, art: 'celly', ck: CK[ID.ROUND], d: 'RARE CELLY.' });
  add({ id: ID.DISCO, n: 'DISCO', sec: 'run601', gfx610: 1, gfx664: 1, rar: 2, art: 'w610', d: 'LEGENDARY GOAL FX. TURN IT ON IN LOCKER ROOM > RUN OUTS.' });
  add({ id: ID.BAR, n: 'BROKEN CROSSBAR', sec: 'run601', gfx610: 1, gfx664: 1, rar: 1, art: 'w610', d: 'RARE GOAL FX. TURN IT ON IN LOCKER ROOM > RUN OUTS.' });
  add({ id: ID.KNIGHT, n: 'KNIGHTING CEREMONY', sec: 'celly', slot: 'celly', rar: 1, art: 'celly', ck: CK[ID.KNIGHT], d: 'RARE CELLY. NEEDS EXCALIBUR ON THE SAME PLAYER.', req664: 'NEEDS EXCALIBUR' });
 } catch (e) { fail('items', e); }
 const released = id => { try { return !!(Wn.LIVEOPS && LIVEOPS.shopOn && LIVEOPS.shopOn(id)); } catch (e) { return false; } };

 /* ================= Live-Ops: catalog prices ================= */
 function hookLive() {
  const L = Wn.LIVEOPS; if (!L || !L.price) return false; if (L.price.__x664) return true;
  const P0 = L.price; L.price = function (id) { const v = P0.apply(this, arguments); return v == null && PRICE[id] != null && !off() ? PRICE[id] : v; }; L.price.__x664 = 1;
  if (L.catalog && !L.catalog.__x664) { const C0 = L.catalog; L.catalog = function () { const r = C0.apply(this, arguments); try { if (Array.isArray(r)) r.forEach(row => { if (row && PRICE[row.id] != null) row.price = PRICE[row.id]; }); } catch (e) {} return r; }; L.catalog.__x664 = 1; }
  return true;
 }
 if (!hookLive()) { let n = 0; const iv = setInterval(() => { if (hookLive() || ++n > 40) clearInterval(iv); }, 500); }

 /* ================= palettes: fans, bodyguard, hidden ================= */
 const FC = [['#d8202c', '#3a2414', '#f0c090'], ['#2f78c4', '#141414', '#c8875a'], ['#ffcc33', '#e8c060', '#f0c090'], ['#7dff3a', '#5a3a1a', '#8a5a3a'], ['#ff7ae0', '#141414', '#f0c090'], ['#f4f4f4', '#a0522d', '#c8875a'], ['#1b1b1f', '#e8c060', '#f0c090'], ['#ff8a1a', '#3a2414', '#8a5a3a']];
 const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
 const FANP = FC.map(c => { const hair = c[1], sk = c[2]; return { H: hair, h: mixc(hair, '#000000', .35), w: mixc(hair, '#ffffff', .3), c: sk, S: sk, s: mixc(sk, '#000000', .2), Z: mixc(sk, '#ffffff', .3), G: sk, g: mixc(sk, '#000000', .2), C: c[0] }; });
 const GUARDP = { H: '#141414', h: '#0a0a0a', w: '#2a2a2a', c: '#8a5a3a', S: '#8a5a3a', s: '#6e4628', Z: '#a87050', G: '#8a5a3a', g: '#6e4628', C: '#1b1b1f' };
 const fanKit = i => ({ jersey: FC[i][0], trim: FC[i][0], helm: FC[i][1], g27: 'fan664_' + i });
 const GUARDK = { jersey: '#1b1b1f', trim: '#1b1b1f', helm: '#141414', g27: 'guard664' };
 const REFK = { jersey: '#111111', trim: '#ffffff', helm: '#111111' };
 function hookG27() {
  if (RL12.g27 && RL12.g27.__x664) return;
  const prev = RL12.g27;
  const f = function (kit, ch) {
   const k = kit && kit.g27;
   if (typeof k === 'string') {
    if (k.indexOf('fan664_') === 0) { const P = FANP[+k.slice(7)] || FANP[0]; return P[ch] || null; }
    if (k === 'guard664') return GUARDP[ch] || null;
   }
   return prev ? prev.apply(this, arguments) : null;
  };
  f.__x664 = 1; RL12.g27 = f;
 }
 hookG27(); setInterval(() => { try { hookG27(); } catch (e) {} }, 1500);

 /* ================= drawing helpers (world coords; sprite space = the game's player scale PSC) ================= */
 const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
 const skinOfPl = pl => { try { return pl && typeof skinOf === 'function' ? skinOf(pl) : 0; } catch (e) { return 0; } };
 const fr = n => RL12.FR[n] ? n : 'idle';
 // a sprite with its feet at (x, y); o: { sc, rot (radians, clockwise), alpha, skin, pl, gr, ns (no stick), shadow }
 function sp(name, x, y, kit, right, o) {
  o = o || {}; const n = fr(name), X = Math.round(x), Y = Math.round(y), s = K() * (o.sc || 1), f0 = RL12.FR[n];
  g.save();
  try {
   g.translate(X, Y); g.scale(s, s);
   if (o.rot) { const h = f0[3].length, w = f0[3][0].length; g.translate(0, -h / 2 + (o.lie ? (h - w) / 2 : 0)); g.rotate(o.rot); g.translate(0, h / 2 - (o.lie ? (h - w) / 2 : 0)); }
   g.translate(-X, -Y);
   if (o.alpha != null) g.globalAlpha = o.alpha;
   if (/^ref603_/.test(n) && !Wn.__rl_no1224fan && Wn.CREW751 && CREW751.ref) { const m = /run(\d)/.exec(n); if (CREW751.ref(g, 'ref', X, Y, !!right, m ? +m[1] * 1.5 + .1 : 0, false, null)) return; }   // Dec 24: refs in cellies = the new refs
   if (Wn.PRO730 && PRO730.body && PRO730.body(n, X, Y, kit, right, o.pl, 0, o.ns, { raw: 1, skin: o.skin, gr: o.gr, shadow: o.shadow === false || o.rot ? false : undefined })) return;   // new player models
   let gr = o.gr || (o.pl && G0() && G0().g17 && G0().g17.gear ? G0().g17.gear[o.pl.id] : null);
   if (o.ns && gr && gr.stick) { gr = Object.assign({}, gr); delete gr.stick; }   // no stick: the plain stick (frame pixels only) is baked, then cut out
   if ((gr || o.ns) && V17.bakeGear) {
    let cv = V17.bakeGear(n, kit, !right, o.skin != null ? o.skin : skinOfPl(o.pl), gr || {}, false);
    if (cv && o.ns) cv = noStick(cv, n, right);
    if (cv) { const pad = cv.pad17 || 0, w = f0[3][0].length, ax = right ? f0[0] : w - 1 - f0[0]; if (o.shadow !== false && !o.rot) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X - 4, Y, 9, 2); } g.drawImage(cv, X - ax - pad, Y - f0[1] - pad); return; }
   }
   RL12.draw(g, n, X, Y, kit, right, { skin: o.skin != null ? o.skin : skinOfPl(o.pl), shadow: o.shadow === false || o.rot ? false : undefined });
  } catch (e) { fail('sp ' + name, e); } finally { g.restore(); }
 }
 // Dec 13 (Charlie: "his original stick is still in the frame"): bakeGear ignores { nostick }, so the stick pixels of the
 // frame (shaft X + head M m n) are cut out of a copy of the baked sprite
 const NSC = new WeakMap(), STKCH = 'XMmn';
 function noStick(cv, name, right) {
  const hit = NSC.get(cv); if (hit) return hit;
  const f = RL12.FR[name]; if (!f) return cv;
  const rows = f[3], w = rows[0].length, pd = cv.pad17 || 0, o = D.createElement('canvas'); o.width = cv.width; o.height = cv.height;
  const x = o.getContext('2d'); x.drawImage(cv, 0, 0); if (cv.pad17) o.pad17 = cv.pad17;
  // gear sticks can be longer than the frame's own stick (pole shafts, heads above the frame): every pixel the frame has
  // no body cell for goes, outside the frame grid included
  const keep = D.createElement('canvas'); keep.width = o.width; keep.height = o.height; const kx = keep.getContext('2d');
  for (let r = 0; r < rows.length; r++) for (let q = 0; q < w; q++) { const ch = rows[r][q]; if (ch !== '.' && STKCH.indexOf(ch) < 0) kx.fillRect(pd + (right ? q : w - 1 - q), pd + r, 1, 1); }
  x.globalCompositeOperation = 'destination-in'; x.drawImage(keep, 0, 0); x.globalCompositeOperation = 'source-over';
  NSC.set(cv, o); return o;
 }
 /* ---------- fans + the bodyguard: no helmet, no stick (Charlie: "fans don't wear helmets") ----------
  * The player frame's helmet + cage are replaced by a bare head (hair, face, eyes); stick pixels go, gloves become hands,
  * shorts become jeans. Side frames get a side head, front frames (bench_*) a front head. Own bake, own palette. */
 const HEAD_S = ['..ooooo..', '.oHHHHHo.', 'oHHHHHHHo', 'oHHhSSSSo', 'oHhSSeSSo', '.ohSSSSSZ', '..oSSSso.', '...oSSo..'];
 const HEAD_F = ['..ooooo..', '.oHHHHHo.', 'oHHHHHHHo', 'oHSSSSSHo', 'oSSeSeSSo', 'oSSSSSSSo', '.oSSrrSo.', '..oSSSo..'];
 const FZ = new Map();
 function fanify(name) {
  name = fr(name); if (FZ.has(name)) return FZ.get(name);
  const f = RL12.FR[name], R0 = f[3], h = R0.length, w0 = R0[0].length, M = 3, w = w0 + 2 * M;
  const G = R0.map(r => ('.'.repeat(M) + r + '.'.repeat(M)).split(''));
  let r0 = 1e9, r1 = -1, q0 = 1e9, q1 = -1;
  G.forEach((row, r) => row.forEach((ch, q) => { if ('HhwcCZ'.indexOf(ch) >= 0) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); q0 = Math.min(q0, q); q1 = Math.max(q1, q); } }));
  const front = /^bench_/.test(name);
  if (r1 >= 0) {
   for (let r = r0 - 1; r <= r1; r++) if (G[r]) for (let q = q0 - 1; q <= q1 + 1; q++) if (G[r][q] != null && 'JjGg'.indexOf(G[r][q]) < 0) G[r][q] = '.';
   const HD = front ? HEAD_F : HEAD_S, top = r1 - HD.length + 1, left = front ? Math.round((q0 + q1) / 2) - 4 : q1 - 8;
   HD.forEach((row, i) => [...row].forEach((ch, j) => { if (ch !== '.' && G[top + i] && G[top + i][left + j] != null) G[top + i][left + j] = ch; }));
  }
  let belt = -1;
  G.forEach((row, r) => { if (belt < 0 && r > r1) { const s = row.join(''); if ((s.match(/j/g) || []).length >= 5 && (s.match(/J/g) || []).length <= 1) belt = r; } });
  G.forEach((row, r) => row.forEach((ch, q) => {
   if (STKCH.indexOf(ch) >= 0) row[q] = '.'; else if (ch === 'G') row[q] = 'S'; else if (ch === 'g') row[q] = 's';
   else if (belt >= 0 && r > belt && ch === 'J') row[q] = 'P'; else if (belt >= 0 && r > belt && ch === 'j') row[q] = 'p';
  }));
  const out = { rows: G.map(r => r.join('')), ax: f[0] + M, ay: f[1], w, h };
  FZ.set(name, out); return out;
 }
 const PANTS = ['#3a5a8a', '#2a2a30', '#c4aa78', '#3a5a8a', '#5a3a6a', '#3a5a8a', '#c4aa78', '#2a2a30'];
 const fanPal = i => { const c = FC[i] || FC[0]; return { o: '#0d0d0d', H: c[1], h: mixc(c[1], '#000000', .35), S: c[2], s: mixc(c[2], '#000000', .2), Z: mixc(c[2], '#ffffff', .3), e: '#141414', r: '#8a2a2a', J: c[0], j: mixc(c[0], '#000000', .28), P: PANTS[i % PANTS.length], p: mixc(PANTS[i % PANTS.length], '#000000', .3), W: '#f2f2f2', v: '#c4c4cc', K: '#f2f2f2', k: '#1c1c1e', C: c[0], c: c[2], T: c[0], t: c[0] }; };
 const GUARDPAL = { o: '#0d0d0d', H: '#141414', h: '#0a0a0a', S: '#8a5a3a', s: '#6e4628', Z: '#a87050', e: '#05080b', r: '#5a2a1a', J: '#1b1b1f', j: '#0e0e10', P: '#1b1b1f', p: '#0e0e10', W: '#2a2a2a', v: '#1b1b1f', K: '#1c1c1e', k: '#1c1c1e', C: '#1b1b1f', c: '#8a5a3a', T: '#1b1b1f', t: '#1b1b1f' };
 const FCV = new Map();
 function fanCv(name, pi, right) {
  const key = name + '|' + pi + '|' + (right ? 1 : 0); if (FCV.has(key)) return FCV.get(key);
  const F = fanify(name), pal = pi === 'guard' ? GUARDPAL : fanPal(pi | 0), c = D.createElement('canvas'); c.width = F.w; c.height = F.h; const x = c.getContext('2d');
  F.rows.forEach((row, r) => [...row].forEach((ch, q) => { if (ch === '.') return; x.fillStyle = pal[ch] || '#0d0d0d'; x.fillRect(right ? q : F.w - 1 - q, r, 1, 1); }));
  const o = { c, ax: right ? F.ax : F.w - 1 - F.ax, ay: F.ay, w: F.w, h: F.h };
  if (FCV.size > 200) FCV.clear(); FCV.set(key, o); return o;
 }
 // a fan with his feet at (x, y); o: { sc, rot (radians, around the sprite's middle), alpha, shadow }
 // Dec 24 (Charlie: 'the ref in the fan carry celly and the bodyguard and anyone else on the old sprite -> the new sprite'):
 // fans and the bodyguard are the new players without a helmet, in their shirt / pants / skin colours. Kill: __rl_no1224fan
 const hx3 = c => { const n = parseInt(String(c || '#888888').replace('#', '').slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
 function chibiFan(name, x, y, pi, right, o) {
  try {
   const C = Wn.CHIBI; if (Wn.__rl_no1224fan || !C || !C.ok() || !C.has('nh_side') || !Wn.PRO730 || !PRO730.on() || !PRO730.drawFrame) return false;
   const pal = pi === 'guard' ? GUARDPAL : fanPal(pi | 0), L = C.look({ jersey: pal.J, trim: pal.j, helm: pal.J, shorts: pal.P }, 0, null, { rgb: hx3(pal.S), num: '' });
   const m = /run(\d)/.exec(name), n = m ? 'nh_run_' + ((+m[1] * 2) & 7) : /^hit/.test(name) && C.has('nh_punch_1') ? 'nh_punch_1' : 'nh_side';
   const pk = { n: n, m: !!right, ns: 1 }; if (o.rot) pk.rot = o.rot * 180 / Math.PI;
   const X = Math.round(x), Y = Math.round(y), s = K() * (o.sc || 1);
   g.save(); try { g.translate(X, Y); g.scale(s, s); g.translate(-X, -Y); return !!PRO730.drawFrame(g, pk, X, Y, L, null, g.getTransform(), o.alpha, o.shadow === false || o.rot ? false : undefined); } finally { g.restore(); }
  } catch (e) { fail('cfan', e); return false; }
 }
 function fanSp(name, x, y, pi, right, o) {
  o = o || {}; if (chibiFan(name, x, y, pi, right, o)) return; const F = fanCv(fr(name), pi, right), s = K() * (o.sc || 1);
  g.save();
  try {
   g.translate(Math.round(x), Math.round(y)); g.scale(s, s);
   if (o.alpha != null) g.globalAlpha = o.alpha;
   if (o.shadow !== false && !o.rot) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-4, 0, 9, 2); }
   if (o.rot) { g.translate(0, -F.h / 2); g.rotate(o.rot); g.translate(0, F.h / 2); }
   g.drawImage(F.c, -F.ax, -F.ay);
  } catch (e) { fail('fan ' + name, e); } finally { g.restore(); }
 }
 // props in sprite pixels around a world anchor (0,0 = the anchor)
 function P(ax, ay, fn) { g.save(); try { g.translate(Math.round(ax), Math.round(ay)); g.scale(K(), K()); fn(); } catch (e) { fail('prop', e); } finally { g.restore(); } }
 const pr = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
 function sparkle(x, y, col, size, a) {   // fx.sparkle: a point + arms (sprite px, local)
  const A = a == null ? 1 : a / 255; g.globalAlpha = A; pr(x, y, 1, 1, col);
  g.globalAlpha = A * .7; for (let k = 1; k <= size; k++) { pr(x + k, y, 1, 1, col); pr(x - k, y, 1, 1, col); pr(x, y + k, 1, 1, col); pr(x, y - k, 1, 1, col); }
  g.globalAlpha = 1;
 }
 function lineP(x0, y0, x1, y1, col) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) pr(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), 1, 1, col); }
 const run = (i, k) => 'run' + ((Math.floor(i) + (k | 0)) & 3);
 // UX B for our own cellys: a teammate RUNS from where he stood to his spot (run frames x2 + dust), then holds his pose
 function arrive(a, tx, ty, t, T) {
  T = T || .5; const x0 = a && a.x0 != null ? a.x0 : tx, y0 = a && a.y0 != null ? a.y0 : ty;
  if (t >= T || Math.hypot(tx - x0, ty - y0) < 3) return { x: tx, y: ty, run: false };
  const k = ease(t / T); return { x: lerp(x0, tx, k), y: lerp(y0, ty, k), run: true, dx: tx - x0, dy: ty - y0 };
 }
 function runner(a, P_, t, kit, k) {
  const L = Math.hypot(P_.dx, P_.dy) || 1;
  for (let q = 1; q <= 3; q++) { g.globalAlpha = .78; R(P_.x - P_.dx / L * q * 2.4, P_.y - 1 - P_.dy / L * q * 2.4, 1, 1, '#e9f6e9'); g.globalAlpha = 1; }
  sp(run(t * 18, k), P_.x, P_.y, kit, P_.dx >= 0, { pl: a && a.pl });
 }

 /* ================= scene context ================= */
 // E = { sx, sy (scorer feet, world), side, m (+1: his goal on the right), FT, FB, actors [{kit, pl, x0, y0}], kit, okit, tid, t }
 function mates(E, n) { const A = E.actors.slice(1); const out = []; for (let i = 0; i < n; i++) out.push(A.length ? A[i % A.length] : { kit: E.kit, pl: null }); return out; }

 /* ---------- 3. CROWD SURF ---------- */
 const SURF_DUR = 6.6;
 function surf(E) {
  const t = E.t * 10, k = K(), SX = 270, SY = 112, X = cx => E.sx + (cx - SX) * k, Y = cy => E.sy + (cy - SY) * k, STY = E.FT - 5;
  const sc = E.actors[0] || { kit: E.kit }, fans = [0, 1, 2, 4];
  const under = [[SX - 9, SY + 2], [SX - 3, SY + 3], [SX + 3, SY + 2], [SX + 9, SY + 3]], starts = [215, 250, 300, 335], DOWNX = SX + (34 - 20) * 2.2;
  const LY = (x, y) => sp('idle', x, y, sc.kit, true, { pl: sc.pl, rot: -Math.PI / 2, lie: 1, shadow: false });
  if (t < 14) {
   sp('bench_cheer' + (Math.floor(t / 3) % 2), X(SX), Y(SY), sc.kit, true, { pl: sc.pl });
   g.save(); g.beginPath(); g.rect(-1e5, E.FT - 1, 2e5, 1e5); g.clip();   // they come out from under the ad board
   fans.forEach((n, i) => { const kk = ease(Math.min(1, t / 13)), x = lerp(X(starts[i]), X(under[i][0] + (i - 1.5) * 6), kk), y = lerp(STY, Y(under[i][1] - 6), kk); fanSp('run' + ((Math.floor(t) + i) % 4), x, y, n, true, { sc: lerp(.45, 1, Math.min(1, kk * 1.1)) }); });
   g.restore();
  } else if (t < 20) {
   const q = (t - 14) / 6;
   fans.forEach((n, i) => fanSp('bench_cheer' + ((Math.floor(t) + i) % 2), X(lerp(under[i][0] + (i - 1.5) * 6, under[i][0], q)), Y(under[i][1]), n, true));
   if (q < .3) sp('bench_cheer0', X(SX), Y(lerp(SY, SY - 19, ease(q))), sc.kit, true, { pl: sc.pl }); else LY(X(SX), Y(lerp(SY, SY - 19, ease(q))));
  } else {
   const dx = (t - 20) * 2.2, bob = Math.floor(t) % 2, downed = t >= 34;
   fans.forEach((n, i) => {
    if (downed && i < 2) {
     const x = DOWNX - 14 + i * 12; fanSp('idle', X(x), Y(under[i][1] + 10 + i * 4), n, true, { rot: -Math.PI / 2 });
     P(X(x), Y(under[i][1] - 6 - (Math.floor(t) % 2)), () => { for (let s = 0; s < 3; s++) sparkle(-5 + s * 5, 0, '#ffe650', 0); });
    } else fanSp('bench_cheer' + ((Math.floor(t) + i) % 2), X(under[i][0] + dx), Y(under[i][1] - bob), n, true);
   });
   LY(X(SX + dx), Y(SY - 19 - bob));
  }
  if (t >= 4) {   // the 2 refs: run in with the crowd, tug at the back, then stand by the pile to the end
   const tg = Math.floor(t) % 2; let rx, r1, r2, f1 = true, f2 = true;
   if (t < 20) { rx = lerp(150, SX - 24, Math.min(1, (t - 4) / 12)); r1 = 'ref603_run' + (Math.floor(t) % 4); r2 = 'ref603_run' + ((Math.floor(t) + 2) % 4); }
   else if (t < 34) { rx = SX + (t - 20) * 2.2 - 24 - tg; r1 = r2 = 'ref603_run' + (Math.floor(t) % 4); }
   else { rx = lerp(DOWNX - 24, DOWNX - 44, Math.min(1, (t - 34) / 4)); r1 = r2 = 'ref603_idle'; f2 = !(Math.floor(t / 4) % 2); }
   sp(r1, X(rx), Y(SY + 16), REFK, f1); sp(r2, X(rx + 2), Y(SY - 16), REFK, f2);
  }
  if (t >= 24) {   // the bodyguard (no helmet): runs in from the left, flattens 2 fans, stands guard to the end
   const gx = Math.min(DOWNX - 20, 100 + (t - 24) * 10);
   fanSp(32 <= t && t <= 35 ? 'hit' + (Math.floor(t) % 2) : t > 35 ? 'idle' : 'run' + (Math.floor(t) % 4), X(gx), Y(SY + 1), 'guard', true);
  }
 }

 /* ---------- 4. CRAZY FAN (Dec 13, Charlie: "one of those big white tables ... jump, dive and land on it, elbow in the
  *  table and then smashing it in half"): a fan (no helmet) runs out of the stands to a big white folding table, crouches,
  *  jumps, dives, lands elbow-first: the table snaps in half, both halves fold down, chips + dust fly, he pops up cheering. */
 const FAN_DUR = 3.8;
 const TOP = '#c48c50', DK = '#7a5228', OL = '#0d0d0d';
 const TW = '#f7f8fa', TW2 = '#e2e7eb', TE = '#c3cad0', TE2 = '#9aa3aa', LEG = '#8d959c', LEGD = '#5d646b';
 let TBL = null;
 function tableCv() {   // the intact folding table, sprite px; canvas (40 x 20), floor centre at (20, 19)
  if (TBL) return TBL;
  const c = D.createElement('canvas'); c.width = 40; c.height = 20; const x = c.getContext('2d'), p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a + 20, b + 19, w, h); };
  for (const s of [-1, 1]) {   // folding legs: back pair (darker, higher), front pair, the folding brace
   p(s * 13 - (s < 0 ? 0 : 1), -10, 2, 7, OL); p(s * 13 - (s < 0 ? 0 : 1) + (s < 0 ? 1 : 0), -10, 1, 6, LEGD);
   p(s * 16 - (s < 0 ? 1 : 0), -9, 2, 10, OL); p(s * 16 - (s < 0 ? 1 : 0) + (s < 0 ? 1 : 0), -9, 1, 9, LEG); p(s * 16 - (s < 0 ? 2 : -1), 0, 2, 1, OL);
   for (let q = 0; q < 4; q++) p(s * (15 - q), -3 - q, 1, 1, LEGD);
  }
  p(-19, -17, 39, 9, OL);   // the top: outline, white face (depth), front edge
  p(-18, -16, 37, 5, TW); p(-18, -16, 37, 1, '#ffffff'); p(-18, -11, 37, 2, TE); p(-18, -10, 37, 1, TE2);
  for (const [a, b] of [[-12, -14], [-4, -13], [5, -15], [11, -13], [-15, -12], [15, -14], [0, -12]]) p(a, b, 2, 1, TW2);
  return (TBL = c);
 }
 const DEB = (() => { const r = rng(91), o = []; for (let i = 0; i < 18; i++) o.push({ vx: (r() - .5) * 90, vy: -25 - r() * 55, gz: r() * 6 - 3, w: r() < .3 ? 2 : 1, c: [TW, TW, TE, TW2, LEG, '#ffffff'][Math.floor(r() * 6)] }); return o; })();
 // st: 0 intact, 1 broken; a: fold angle (rad); tt: seconds since the smash; j: impact jitter (px)
 function table(st, a, tt, j) { g.save(); try { g.scale(1.3, 1.3); table0(st, a, tt, j); } finally { g.restore(); } }
 function table0(st, a, tt, j) {
  const c = tableCv(); j = j || 0;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-19, 0, 39, 2);
  if (!st) { g.drawImage(c, -20 + j, -19); return; }
  for (const s of [-1, 1]) {   // each half folds down round its outer front leg; the snapped edge is jagged
   g.save(); g.translate(s * 16, -9); g.rotate(-s * a); g.translate(-s * 16, 9);
   g.beginPath(); if (s < 0) { g.moveTo(-21, -20); g.lineTo(0, -20); g.lineTo(-2, -15); g.lineTo(1, -12); g.lineTo(-1, -8); g.lineTo(-21, 2); }
   else { g.moveTo(21, -20); g.lineTo(1, -20); g.lineTo(3, -15); g.lineTo(0, -12); g.lineTo(2, -8); g.lineTo(21, 2); }
   g.closePath(); g.clip(); g.drawImage(c, -20, -19); g.restore();
  }
  // chips + bolts fly out of the break and settle on the floor
  for (const d of DEB) { const T = Math.min(tt, 1.4); let x = d.vx * T, y = -12 + d.vy * T + 110 * T * T; if (y > d.gz) { y = d.gz; x = d.vx * Math.min(T, (-d.vy + Math.sqrt(d.vy * d.vy + 4 * 110 * (12 + d.gz))) / 220); } pr(Math.round(x), Math.round(y), d.w, 1, d.c); }
  if (tt < .9) { const q = tt / .9; g.globalAlpha = .7 * (1 - q); g.fillStyle = '#eef1f3'; for (const [dx, r0] of [[-10, 3], [0, 4], [10, 3]]) { const r = r0 + q * 6; const R2 = Math.round(r); for (let yy = -R2; yy <= R2; yy++) for (let xx = -R2; xx <= R2; xx++) if (xx * xx + yy * yy * 3 <= R2 * R2 && (xx + yy + Math.round(q * 4)) % 3) pr(dx + xx, Math.round(-2 - q * 3) + yy, 1, 1, '#eef1f3'); } g.globalAlpha = 1; }
 }
 function pow(x0, y0, q) {   // impact star, local sprite px
  const r = 4 + q * 9; g.globalAlpha = 1 - q * .7;
  for (let a = 0; a < 8; a++) { const an = a / 8 * 6.28 + .2, L = a % 2 ? r * .6 : r; lineP(x0, y0, Math.round(x0 + Math.cos(an) * L), Math.round(y0 + Math.sin(an) * L * .7), a % 2 ? '#ffe14d' : '#ffffff'); }
  pr(x0 - 1, y0 - 1, 3, 3, '#ffffff'); g.globalAlpha = 1;
 }
 function crazyfan(E) {
  const t = E.t, k = K(), SX = 330, SY = 105, X = cx => E.sx + (cx - SX) * k, Y = cy => E.sy + (cy - SY) * k, STY = E.FT - 5, tx = 300, ty = 150, sc = E.actors[0] || { kit: E.kit };
  const FI = 3, Lx = tx - 30, T1 = 1.0, T2 = 1.22, T3 = 1.78, T4 = 1.9, T5 = 2.3, T6 = 2.95;
  sp('bench_cheer' + (Math.floor(t * 10 / 3) % 2), X(SX), Y(SY), sc.kit, true, { pl: sc.pl });
  const lie = (dx, dy, rot, jit) => { const F = fanCv('idle', FI, true); fanSp('idle', X(tx + dx) + (jit || 0), Y(ty + dy) + F.h / 2 * k, FI, true, { rot }); };
  const elbow = (dx, dy) => P(X(tx + dx), Y(ty + dy), () => { pr(-2, 4, 5, 6, OL); pr(-1, 4, 3, 2, FC[FI][0]); pr(-1, 6, 3, 3, FC[FI][2]); pr(-1, 6, 1, 3, mixc(FC[FI][2], '#000000', .2)); });   // the elbow, pointing down under his shoulder
  if (t < T1) {   // out of the stands (from under the ad board) to the table
   P(X(tx), Y(ty), () => table(0));
   const q = ease(t / T1);
   g.save(); g.beginPath(); g.rect(-1e5, E.FT - 1, 2e5, 1e5); g.clip();
   fanSp('run' + (Math.floor(t * 10) % 4), lerp(X(255), X(Lx), q), lerp(STY, Y(ty), q), FI, true, { sc: lerp(.4, 1, Math.min(1, q * 1.15)) });
   g.restore();
  } else if (t < T2) {   // crouch
   P(X(tx), Y(ty), () => table(0));
   fanSp('f14_kneelH', X(Lx), Y(ty), FI, true);
  } else if (t < T3) {   // jump up, then the dive: he turns flat, elbow out, and drops onto the middle of the table
   P(X(tx), Y(ty), () => table(0));
   const q = (t - T2) / (T3 - T2), hgt = lerp(0, 18, q) + 30 * Math.sin(Math.PI * q), x = lerp(Lx, tx - 2, q), rot = lerp(0, Math.PI / 2, ease(cl((q - .25) / .55, 0, 1)));
   g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(X(x) - 4 * k), Math.round(Y(ty)), Math.round(9 * k), Math.max(1, Math.round(2 * k)));
   if (rot < .2) fanSp('hit0', X(x), Y(ty - hgt), FI, true, { shadow: false });
   else { const cy = -hgt - 6 - 6 * (1 - rot / (Math.PI / 2)); lie(x - tx, cy, rot); if (q > .55) elbow(x - tx, cy); }
   if (q > .5) P(X(x), Y(ty - hgt), () => { g.globalAlpha = .6; for (let s = 0; s < 3; s++) lineP(-6 - s * 2, -14 + s * 4, -12 - s * 2, -20 + s * 4, '#ffffff'); g.globalAlpha = 1; });
  } else if (t < T4) {   // ELBOW IN THE TABLE: impact star, the table shudders
   const q = (t - T3) / (T4 - T3), j = (Math.floor(t * 60) % 2 ? 1 : -1) * k;
   P(X(tx) + j, Y(ty), () => table(0));
   lie(-2, -27, Math.PI / 2, j); elbow(-2, -27);
   P(X(tx), Y(ty), () => pow(1, -15, q));
  } else {   // snapped in half: the halves fold, he goes down through it, chips + dust, then he pops up cheering
   const tt = t - T4, a = .5 * ease(Math.min(1, tt / (T5 - T4))) + (tt > .4 ? Math.sin((tt - .4) * 20) * .04 * Math.max(0, 1 - (tt - .4) * 4) : 0);
   if (t < T6) {
    const q = ease(Math.min(1, tt / (T5 - T4)));
    P(X(tx), Y(ty), () => table(1, a, tt));
    lie(-2, lerp(-26, -10, q), Math.PI / 2 + (t > T5 ? Math.sin(t * 18) * .06 : 0));
    if (tt < .25) P(X(tx), Y(ty), () => pow(1, -12, .4 + tt * 2));
    if (t > T5) P(X(tx - 4), Y(ty - 20), () => { for (let s = 0; s < 3; s++) sparkle(-4 + s * 5, -(Math.floor(t * 10) % 2), '#ffe650', 0); });
   } else {
    P(X(tx), Y(ty), () => table(1, a, tt));
    const b = Math.floor(t * 10) % 2;
    fanSp('bench_cheer' + b, X(tx + 2), Y(ty + 6) - (b ? 2 * k : 0), FI, true);
   }
  }
 }

 /* ---------- 5. BULLFIGHT ---------- */
 const BULL_DUR = 4.6;
 const BODC = new Map();
 function bodieStand(tid, kit) { try { if (Wn.MAS660 && MAS660.body) return MAS660.body('bull', tid || null, tid ? kit : null); } catch (e) { fail('bodie', e); } return null; }
 function bbox(c) { if (c.__bb664) return c.__bb664; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return (c.__bb664 = x1 < 0 ? { x0: 0, y0: 0, x1: c.width - 1, y1: c.height - 1 } : { x0, y0, x1, y1 }); }
 function bodie4(stand, kit, left, step) {   // Bodie on all fours: his own head on a body in the team kit, 4 legs (Chucks's bodie4)
  const key = (kit && kit.jersey) + '|' + (left ? 1 : 0) + '|' + (step & 1) + '|' + (stand ? stand.width : 0); if (BODC.has(key)) return BODC.get(key);
  const c = D.createElement('canvas'); c.width = 22; c.height = 20; const x = c.getContext('2d'), J = (kit && kit.jersey) || '#00b1ff', Jd = mixc(J.length === 7 ? J : '#00b1ff', '#000000', .3), F = '#8a4a26';
  const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  p(6, 8, 15, 7, OL); p(7, 9, 13, 5, J); p(7, 13, 13, 1, Jd);
  [8, 11, 15, 18].forEach((lx, k) => { const o = (step + k) % 2; for (let yy = 15; yy <= 18; yy++) p(lx - (yy >= 17 ? o : 0), yy, 1, 1, F); p(lx - o, 19, 1, 1, OL); });
  p(20, 9, 1, 1, F); p(20, 8, 1, 1, F); p(21, 7, 1, 1, F);
  if (stand) { const s = D.createElement('canvas'); s.width = 17; s.height = 12; s.getContext('2d').drawImage(stand, 0, 0, 17, 12, 0, 0, 17, 12); const b = bbox(s); x.drawImage(s, b.x0, b.y0, b.x1 - b.x0 + 1, b.y1 - b.y0 + 1, 0, 5, b.x1 - b.x0 + 1, b.y1 - b.y0 + 1); }
  let out = c;
  if (!left) { out = D.createElement('canvas'); out.width = 22; out.height = 20; const y = out.getContext('2d'); y.translate(22, 0); y.scale(-1, 1); y.drawImage(c, 0, 0); }
  if (BODC.size > 60) BODC.clear(); BODC.set(key, out); return out;
 }
 function putC(cv, x, y, f) { if (!cv) return; if (f && Wn.CREW751) { P(x, y, () => CREW751.stand(g, f, 0, 0)); return; } const b = bbox(cv), u = Wn.MAS752 && MAS752.up(cv); if (u) { const s = .92, w = u.width / 20 * s, h = u.height / 20 * s; P(x, y, () => { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(u, -w / 2, -h + 1.2, w, h); g.restore(); }); return; } P(x, y, () => g.drawImage(cv, b.x0, b.y0, b.x1 - b.x0 + 1, b.y1 - b.y0 + 1, -Math.round((b.x1 - b.x0 + 1) / 2), -(b.y1 - b.y0 + 1), b.x1 - b.x0 + 1, b.y1 - b.y0 + 1)); }
 function cape(flare) { const Rr = '#d8202c', Rd = '#96121c'; const pts = [[0, -10], [-3 - flare, -11], [-5 - flare * 2, -2], [-3 - flare, 2], [0, -1]];
  g.fillStyle = Rr; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke(); lineP(-2 - flare, -8, -3 - flare, -1, Rd); }
 const MASHIDE = new Map();
 function bullfight(E) {
  const i = E.t * 10, k = K(), cx = 280, cy = 108, X = q => E.sx + (q - cx) * k, Y = q => E.sy + (q - cy) * k, SLx = X(cx + 40), SLy = E.FB + 5, sc = E.actors[0] || { kit: E.kit };
  const ring = [[-50, -20], [-52, 22], [52, -22], [50, 20], [-2, -30], [2, 32]], M = mates(E, 6);
  const L = [];
  ring.forEach(([dx, dy], q) => { const a = M[q], A = arrive(a, X(cx + dx), Y(cy + dy), E.t); L.push([A.y, () => A.run ? runner(a, A, E.t, a.kit, q) : sp((Math.floor(i) + q) % 4 < 2 ? 'bench_clap' : 'bench_idle0', A.x, A.y, a.kit, true, { pl: a.pl })]); });
  L.sort((u, v) => u[0] - v[0]); for (const q of L) q[1]();
  const stand = bodieStand(E.tid, E.kit); let b, bx, by, side = 0;
  if (i < 6) { b = stand; bx = SLx; by = SLy; }
  else if (i < 8) { b = bodie4(stand, E.kit, true, 0); bx = SLx; by = SLy; }
  else if (i < 18) { const q = ease(Math.min(1, (i - 8) / 9)); bx = lerp(SLx, X(cx + 34), q); by = lerp(SLy, Y(cy), q); b = bodie4(stand, E.kit, true, Math.floor(i)); }
  else if (i < 26) { bx = X(cx + 34); by = Y(cy); b = bodie4(stand, E.kit, true, 0); }
  else if (i < 34) { const q = (i - 26) / 7; bx = lerp(X(cx + 34), X(cx - 36), ease(q)); by = Y(cy); b = bodie4(stand, E.kit, true, Math.floor(i)); side = i >= 29 ? -9 : 0; }
  else { const q = Math.min(1, (i - 34) / 9); bx = lerp(X(cx - 36), X(cx - 24), q); by = Y(cy); b = bodie4(stand, E.kit, false, Math.floor(i)); side = i < 38 ? -9 : 0; }
  const flare = i < 26 ? Math.floor(i / 2) % 3 : (i >= 28 && i < 34 ? 3 : 1);
  sp('idle', X(cx), Y(cy + side), sc.kit, false, { pl: sc.pl });
  P(X(cx - 3), Y(cy - 5 + side), () => cape(flare));
  putC(b, bx, by, i < 6 && Wn.MAS752 ? MAS752.fig('bull', E.tid || null, E.tid ? E.kit : null, null) : null);
  if (i >= 18 && i < 26 && Math.floor(i) % 2) P(bx, by, () => { for (let s = 0; s < 3; s++) sparkle(8 + s * 2, -1, '#dcc8a0', 0); });
 }

 /* ---------- 6. STAIRWAY BACKFLIP ---------- */
 const STAIR_DUR = 3.0;
 const HC = new Map();
 function hgt(name, kit) { const k = name + (kit && kit.jersey); if (HC.has(k)) return HC.get(k); let h = 20; try { const c = RL12.bake(fr(name), kit, false, 0), b = bbox(c); h = b.y1 - b.y0 + 1; } catch (e) {} HC.set(k, h); return h; }
 function stairway(E) {
  const i = E.t * 10, k = K(), bx = 250, by = 120, X = q => E.sx + (q - bx) * k, Y = q => E.sy + (q - by) * k, sc = E.actors[0] || { kit: E.kit };
  const steps = ['f14_downH', 'f14_kneelH', 'bench_idle0'], xs = [262, 276, 290], M = mates(E, 3);
  steps.forEach((f, q) => { const a = M[q], A = arrive(a, X(xs[q]), Y(by), E.t); if (A.run) runner(a, A, E.t, a.kit, q); else sp(f, A.x, A.y, a.kit, true, { pl: a.pl }); });
  const tp = steps.map((f, q) => by - hgt(f, M[q].kit));
  if (i < 5) sp(run(i), X(lerp(220, bx, i / 4)), Y(by), sc.kit, true, { pl: sc.pl });
  else if (i < 14) { const q = (i - 5) / 8, idx = Math.min(2, Math.floor(q * 3)); sp(run(i), X(lerp(bx, xs[2], q)), Y(q > .1 ? tp[idx] + 1 : by), sc.kit, true, { pl: sc.pl, shadow: false }); }
  else if (i < 24) { const q = (i - 14) / 9; sp('idle', X(lerp(xs[2], xs[2] + 26, q)), Y(lerp(tp[2], by, q) - Math.sin(q * Math.PI) * 22), sc.kit, true, { pl: sc.pl, rot: q < .9 ? Math.PI * 2 * q : 0, shadow: false }); }
  else sp('bench_cheer' + (Math.floor(i) % 2), X(xs[2] + 26), Y(by), sc.kit, true, { pl: sc.pl });
 }

 /* ---------- 7. ROUNDUP ---------- */
 const ROUND_DUR = 3.2, ROPE = '#c8a060';
 function roundup(E) {
  const i = E.t * 10, k = K(), sx = 270, sy = 110, X = q => E.sx + (q - sx) * k, Y = q => E.sy + (q - sy) * k, sc = E.actors[0] || { kit: E.kit };
  const Dd = [[320, 90], [322, 116], [334, 103]], Gk = [350, 104], ok = E.okit || E.kit;
  sp('idle', X(sx), Y(sy), sc.kit, true, { pl: sc.pl });
  const kk = i < 14 ? 0 : Math.min(1, (i - 14) / 8);
  const pos = Dd.map(([x, y]) => [lerp(x, Gk[0] - 8, kk * .6), lerp(y, Gk[1], kk * .6)]).concat([Gk]);
  pos.slice(0, 3).forEach(([x, y]) => sp(kk < 1 || Math.floor(i) % 2 ? 'idle' : 'hitreact', X(x + (kk >= 1 ? Math.floor(i) % 2 : 0)), Y(y), ok, false));
  sp('g_idle', X(Gk[0]), Y(Gk[1]), ok, false);
  P(X(sx), Y(sy), () => {   // the rope, local sprite px from his feet
   if (i < 10) { const a = i * .9; for (let q = 0; q < 14; q++) { const an = q / 14 * 6.28; pr(Math.floor(Math.cos(an + a) * 7), Math.floor(-26 + Math.sin(an + a) * 2.5), 1, 1, ROPE); } lineP(3, -16, Math.round(Math.cos(a) * 7), -26, ROPE); }
   if (i >= 10 && i < 14) { const q = (i - 10) / 3, ex = lerp(3, Gk[0] - 8 - sx, q), ey = lerp(-16, Gk[1] - 14 - sy, q); lineP(3, -16, Math.round(ex), Math.round(ey), ROPE); for (let n = 0; n < 10; n++) { const an = n / 10 * 6.28; pr(Math.floor(ex + Math.cos(an) * 6), Math.floor(ey + Math.sin(an) * 3), 1, 1, ROPE); } }
   if (i >= 14) {
    const cxr = pos.reduce((s, p) => s + p[0], 0) / 4 - sx, cyr = pos.reduce((s, p) => s + p[1], 0) / 4 - 8 - sy, rx = lerp(26, 12, kk);
    for (const yy of [-6, 0, 6]) for (let n = 0; n < 60; n++) { const an = n / 60 * 6.28; pr(Math.floor(cxr + Math.cos(an) * rx), Math.floor(cyr + yy + Math.sin(an) * 2), 1, 1, ROPE); }
    lineP(3, -14, Math.round(cxr - rx), Math.round(cyr), ROPE);
    if (i >= 24 && Math.floor(i) % 3 === 0) for (let s = 0; s < 3; s++) sparkle(Math.round(cxr - 6 + s * 6), Math.round(cyr - 20), '#ffffff', 0);
   }
  });
 }

 /* ---------- 10. KNIGHTING CEREMONY ---------- */
 const KNIGHT_DUR = 3.0;
 const BLADE = '#d6e2ee', BLADE_HI = '#fafcff', GOLD = '#ffcc33', GOLD_D = '#a67a12', GRIP = '#5a2a6a', GEM = '#4ab4ff';
 const acol = t => { const q = (1 + Math.sin(t * 6.28)) / 2, A = [120, 220, 255], B = [255, 220, 110]; return 'rgb(' + A.map((v, j) => Math.round(v + (B[j] - v) * q)).join(',') + ')'; };
 function bladeLine(x0, y0, x1, y1, t) {   // Excalibur in the hand: grip + crossguard at the hand, blade to the tip, gold head, a soft halo
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), pts = []; for (let q = 0; q <= n; q++) pts.push([Math.round(lerp(x0, x1, q / n)), Math.round(lerp(y0, y1, q / n))]);
  g.globalAlpha = .5; const ac = acol(t); for (const [x, y] of pts.slice(3)) { pr(x + 1, y, 1, 1, ac); pr(x - 1, y, 1, 1, ac); pr(x, y + 1, 1, 1, ac); pr(x, y - 1, 1, 1, ac); } g.globalAlpha = 1;
  pts.forEach(([x, y], j) => pr(x, y, 1, 1, j < 2 ? GRIP : j % 3 === 0 ? BLADE_HI : BLADE));
  const [gx, gy] = pts[Math.min(2, pts.length - 1)], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  for (const s of [-2, -1, 0, 1, 2]) pr(Math.round(gx + nx * s), Math.round(gy + ny * s), 1, 1, Math.abs(s) < 2 ? GOLD : GOLD_D);
  pr(pts[0][0], pts[0][1], 1, 1, GEM);
  const [ex, ey] = pts[pts.length - 1]; for (const [ddx, ddy] of [[0, 0], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]]) pr(ex + ddx, ey + ddy, 1, 1, '#ffd24a');
 }
 function knighting(E) {
  const i = E.t * 10, k = K(), tm = [300, 112], st = [255, 112], X = q => E.sx + (q - st[0]) * k, Y = q => E.sy + (q - st[1]) * k, sc = E.actors[0] || { kit: E.kit }, mate = E.actors[1] || { kit: E.kit, pl: null };
  const A = arrive(mate, X(tm[0]), Y(tm[1]), E.t);
  if (A.run) runner(mate, A, E.t, mate.kit, 1); else sp(i < 5 ? 'idle' : 'f14_kneelH', A.x, A.y, mate.kit, false, { pl: mate.pl });
  if (i < 10) {
   const x = X(lerp(st[0], tm[0] - 12, i / 9));
   sp('pole_run' + (Math.floor(i) % 4), x, Y(tm[1]), sc.kit, true, { pl: sc.pl });
   const r = rng(Math.floor(i) + 11); P(x, Y(tm[1]), () => { for (let s = 0; s < 2; s++) sparkle(Math.round(2 + r() * 10), Math.round(-28 + r() * 16), r() < .5 ? '#ffffdc' : '#bef0ff', 1, 230); });
  } else {
   const sx = X(tm[0] - 12); sp('idle', sx, Y(tm[1]), sc.kit, true, { pl: sc.pl, ns: true });
   const ph = i - 10, tg = [[-2 - 12 + 12, -26], [-3, -13], [-2, -26], [4, -13], [-2, -26]].map(([dx, dy]) => [12 + dx, dy]);
   const seg = Math.min(4, Math.floor(ph / 4)), q = Math.min(1, (ph % 4) / 3), a = tg[seg], b = tg[Math.min(4, seg + 1)];
   const ex = Math.round(lerp(a[0], b[0], q)), ey = Math.round(lerp(a[1], b[1], q));
   P(sx, Y(tm[1]), () => {
    bladeLine(5, -12, ex, ey, i / 8);
    if ((ph % 4) >= 2.6 && seg < 3) for (let s = 0; s < 6; s++) { const an = s / 6 * 6.28; sparkle(Math.round(ex + Math.cos(an) * 4), Math.round(ey + Math.sin(an) * 3), '#fff0a0', 0); }
    if (i >= 26) for (let s = 0; s < 5; s++) sparkle(12 - 8 + s * 4, -28 - (Math.floor(i) % 2), '#ffe678', 1);
   });
  }
 }

 const SCENE = { x664surf: [surf, SURF_DUR], x664fan: [crazyfan, FAN_DUR], x664bull: [bullfight, BULL_DUR], x664stair: [stairway, STAIR_DUR], x664round: [roundup, ROUND_DUR], x664knight: [knighting, KNIGHT_DUR] };
 const TIDOF = side => { const G = G0(); return G ? (side === 0 ? G.user : G.opp) : null; };

 /* ================= celly flow (like v610 / v636: our scene replaces the game's actor poses) ================= */
 let CUR = null;
 function endCur() {
  if (!CUR) return;
  for (const p of CUR.h664 || []) p._c17h = false;
  MASHIDE.clear(); CUR = null;
 }
 function pre() {
  const G = G0(), c = G && G.c17;
  if (CUR && (!c || c !== CUR)) endCur();
  if (!c || c.x664 || !SCENE[c.ck] || offC()) return;
  const id = c.cid;
  // the CPU never shows a celly the shop has not released yet (it picks any celly of a rarity)
  if (c.side !== 0 && !online(G) && !released(id)) { const base = ['celly_sweep', 'celly_salute', 'celly_guitar'][Math.floor(Math.random() * 3)]; if (V17.BY[base]) { c.cid = base; c.ck = V17.BY[base].ck; LOG.ai++; } return; }
  c.x664 = 1; c.a664 = c.actors; c.actors = []; c.dur = SCENE[c.ck][1]; CUR = c; LOG.cel[c.ck] = (LOG.cel[c.ck] | 0) + 1;
  c.h664 = [];
  try {
   if (c.ck === 'x664round') {   // the defencemen + goalie he ropes are drawn by the celly: the real ones step out of view
    const opp = c.side === 0 ? 'D' : 'O', gx = c.side === 0 ? GX : DGX;
    const L = G.players.filter(p => p && p.team === opp && p.pl).sort((a, b) => Math.hypot(a.x - gx, a.y - CY) - Math.hypot(b.x - gx, b.y - CY)).slice(0, 4);
    for (const p of L) { p._c17h = true; c.h664.push(p); }
   }
   if (c.ck === 'x664bull') MASHIDE.set(TIDOF(c.side), 1);
  } catch (e) { fail('pre2', e); }
 }
 function envOf(c, t) {
  const G = G0(), side = c.side | 0;
  return { sx: c.sx, sy: c.sy, side, FT: typeof FT === 'number' ? FT : 32, FB: typeof FB === 'number' ? FB : 170, actors: c.a664 || [], kit: (c.a664 && c.a664[0] && c.a664[0].kit) || (side === 0 ? G.uk : G.ok), okit: side === 0 ? G.ok : G.uk, tid: TIDOF(side), t };
 }
 function drawScene(c, E) {
  const sc = SCENE[c.ck]; if (!sc) return;
  const m = c.side === 0 ? 1 : -1;
  g.save();
  try {
   if (m < 0) { g.translate(Math.round(E.sx), 0); g.scale(-1, 1); g.translate(-Math.round(E.sx), 0); }   // the other team scores to the left: the scene is mirrored
   sc[0](E);
  } finally { g.restore(); }
 }
 function post() {
  const G = G0(), c = G && G.c17;
  if (!c || !c.x664 || !SCENE[c.ck] || SCR() !== 'banner' || G.tutorial) return;
  g.save();
  try { g.translate(-Math.round(camX), 0); drawScene(c, envOf(c, c.t)); } catch (e) { fail('post', e); } finally { g.restore(); }
 }

 /* ================= GOAL FX (DISCO, BROKEN CROSSBAR) ================= */
 const fxPick = () => { const v = lsG('x664fx', null); return v === ID.DISCO || v === ID.BAR ? v : null; };
 const myFx = () => { const v = fxPick(); return v && has(v) && !offF() ? v : null; };
 const oppFx = G => { try { const L = G && G.meta && G.meta.lob17, o = L && L[1], v = o && o.fx664; return (v === ID.DISCO || v === ID.BAR) ? v : null; } catch (e) { return null; } };
 let FX = null;   // { id, side, gx, dir, ms, t, sh }
 function fxStart(id, side) {
  const dir = side === 0 ? 1 : -1, gx = side === 0 ? GX : DGX;
  FX = { id, side, gx, dir, t: 0, ms: performance.now(), seen: false };
  LOG.fx[id] = (LOG.fx[id] | 0) + 1;
  if (id === ID.BAR) shake();
 }
 function fxStep() {
  if (!FX) return;
  const G = G0(), n = performance.now(); let dt = (n - FX.ms) / 1000; FX.ms = n; try { if (typeof paused !== 'undefined' && paused) dt = 0; } catch (e) {}
  FX.t += Math.min(.05, Math.max(0, dt));
  const s = SCR(); if (s === 'banner') FX.seen = true;
  if (!G || (FX.seen && s !== 'banner') || FX.t > 30) FX = null;   // from the goal until the banner (and its celly) ends
 }
 function shake() {
  try {
   const cv = D.getElementById('game') || D.querySelector('canvas'); if (!cv) return;
   const t0 = performance.now(), s0 = cv.style.transform || '';
   const f = () => { const e = performance.now() - t0; if (e > 280 || off()) { cv.style.transform = s0; return; } const a = 3 * (1 - e / 280); cv.style.transform = s0 + ' translate(' + ((Math.random() - .5) * 2 * a).toFixed(1) + 'px,' + ((Math.random() - .5) * 2 * a).toFixed(1) + 'px)'; requestAnimationFrame(f); };
   requestAnimationFrame(f);
  } catch (e) { fail('shake', e); }
 }
 // ---- DISCO: drawn over the whole field (screen coords) after the frame, so the celly plays underneath ----
 const DCOL = ['#aa3cff', '#ff325a', '#3c6eff'];
 function discoBall(r, t) {   // local sprite px, (0,0) = the ball's centre
  pr(0, -60, 1, 60 - r, '#c8c8d2');
  for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) { let c = (Math.floor((xx + yy + t) / 2) % 2 + 2) % 2 ? '#e6ecf5' : '#96a0b4'; if (((xx + yy * 3 + t) % 7 + 7) % 7 === 0) c = '#ffffff'; pr(xx, yy, 1, 1, c); }
  g.strokeStyle = '#282832'; g.lineWidth = 1; g.beginPath(); g.arc(.5, .5, r + .5, 0, 7); g.stroke();
 }
 function drawDisco(F, cx) {
  const i = F.t * 10, ft = typeof FT === 'number' ? FT : 32, fb = typeof FB === 'number' ? FB : 170, m = F.side === 0 ? 1 : -1, r0 = rng(Math.floor(i) + 8);
  if (i >= 4) {
   const k = Math.min(1, (i - 4) / 3);
   R(0, 0, W, H, 'rgba(10,0,30,' + (150 / 255 * k).toFixed(3) + ')');
   // Dec 13 (Charlie: "cover the whole screen"): 6 beams fan out from the ball over the full width, mirror spots + sparkles everywhere
   const bx0 = cx, by0 = lerp(-8, 52, ease(Math.min(1, i / 7))) - 31 + ft;
   for (let n = 0; n < 6; n++) {
    const bot = ((n + .5) / 6 + Math.sin(i * .35 + n * 1.7) * .12) * W, hw = W * .045;
    g.globalAlpha = 62 / 255 * k; g.fillStyle = DCOL[n % 3]; g.beginPath(); g.moveTo(bx0 - 2, by0); g.lineTo(bot - hw, H); g.lineTo(bot + hw, H); g.lineTo(bx0 + 2, by0); g.closePath(); g.fill(); g.globalAlpha = 1;
   }
   if (Math.floor(i) % 5 === 0) { g.globalAlpha = 40 / 255; R(0, 0, W, H, DCOL[Math.floor(i / 5) % 3]); g.globalAlpha = 1; }
   const rs = rng(77); for (let q = 0; q < Math.floor(46 * k); q++) { const x = ((rs() * W + i * (4 + rs() * 6)) % W), y = (rs() * H + i * 2) % H, c = DCOL[q % 3]; g.globalAlpha = .55; R(x, y, 2, 2, q % 4 ? c : '#ffffff'); g.globalAlpha = 1; }
   const cols = DCOL.concat(['#ffffff']); for (let q = 0; q < Math.floor(22 * k); q++) { const x = r0() * W, y = r0() * H, c = cols[Math.floor(r0() * 4)], sz = r0() < .5 ? 0 : 1; P(x, y, () => sparkle(0, 0, c, sz)); }
  }
  const by = lerp(-8, 52, ease(Math.min(1, i / 7))) - 31 + ft;
  P(cx, by, () => {
   discoBall(7, Math.floor(i));
   if (i >= 5) { const r1 = rng(Math.floor(i) + 99); for (let q = 0; q < 10; q++) { const an = r1() * 6.28, rr = 10 + r1() * 50; pr(Math.round(Math.cos(an) * rr), Math.round(Math.sin(an) * rr * .6), 1, 1, '#ffffff'); } }
  });
 }
 // ---- BROKEN CROSSBAR: the goal frame + mesh are not drawn; the snapped bar, stubs and falling mesh instead ----
 const NETC = '#c9d6d9', ORC = '#ff7a1a', REDC = '#d8262b';
 function netPx() { const o = []; const M = typeof MOUTH === 'number' ? MOUTH : 6; for (let x = 1; x <= 9; x++) { const h = Math.round(M * (1 - x / 11)); for (let y = -h; y <= h; y++) if ((x + y) % 2 === 0) o.push([x, y]); } return o; }
 function drawBroken(F, box) {
  const tt = Math.min(17, F.t * 10), gx = F.gx, d = F.dir, cy = CY, M = typeof MOUTH === 'number' ? MOUTH : 6, O = box ? REDC : ORC;
  const P1 = (x, y, c) => R(x, y, 1, 1, c), ang = Math.min(70, tt * 14) * Math.PI / 180, dy = Math.max(0, tt - 3) * 1.5;
  for (const [rows, s] of [[[-6, -1], -1], [[1, 6], 1]]) {
   const pv = s < 0 ? cy - 7 : cy + 9;
   for (let y = cy + rows[0]; y <= cy + rows[1]; y++) { const r = Math.abs(y - pv), a = ang * s, x = gx + r * Math.sin(a) * (-1) * d, yy = s > 0 ? pv + r * Math.cos(a) + dy : pv - r * Math.cos(a) + dy; P1(Math.floor(x), Math.floor(yy), O); }
  }
  for (const yy of [-9, -8, -7, 7, 8, 9]) for (let x = -1; x <= 1; x++) P1(gx + x, cy + yy, O);
  if (tt < 14) { const r = rng(4); for (const [x, y] of netPx()) { const vx = -.4 + r() * 1.3, vy = -.6 + r() * .8, X = gx + (x + vx * tt) * d, Y = cy + y + vy * tt + .12 * tt * tt; P1(Math.floor(X), Math.floor(Y), NETC); } }
  if (tt < 3) P(gx, cy, () => { for (let a = 0; a < 10; a++) { const an = a / 10 * 6.28; sparkle(Math.round(Math.cos(an) * (3 + tt * 4) / K()), Math.round(Math.sin(an) * (3 + tt * 4) / K()), '#ffffff', 0); } });
  R(gx + 6 * d - (d < 0 ? 1 : 0), cy + Math.min(8, tt), 2, 2, '#ffffff');
 }
 try {
  const DG0 = Wn.drawGoal;
  if (typeof DG0 === 'function') Wn.drawGoal = function (gx) {
   if (!FX || FX.id !== ID.BAR || offF() || Math.abs(gx - FX.gx) > 1) return DG0.apply(this, arguments);
   // crease + goal line stay: only the frame colours and the mesh are skipped for this one call
   const box = (typeof CREASE !== 'undefined' && CREASE === 0) || !!(G0() && G0().box601);
   const LN = Wn.line, RC = Wn.rect, PX = Wn.px, skip = c => c === ORC || c === REDC || c === NETC || c === '#ffffff';
   Wn.line = function () { if (skip(arguments[4])) return; return LN.apply(this, arguments); };
   Wn.rect = function (x, y, w, h, c) { if (skip(c)) return; return RC.apply(this, arguments); };
   Wn.px = function (x, y, c) { if (skip(c)) return; return PX.apply(this, arguments); };
   let r; try { r = DG0.apply(this, arguments); } finally { Wn.line = LN; Wn.rect = RC; Wn.px = PX; }
   try { drawBroken(FX, box); } catch (e) { fail('broken', e); }
   return r;
  };
  const G14 = Wn.goal14;
  if (typeof G14 === 'function') Wn.goal14 = function (shooter) {
   const r = G14.apply(this, arguments);
   try {
    const G = G0();
    if (!offF() && G && !G.tutorial && shooter) {
     const mine = shooter.team === 'O' || shooter.team === 'G2', id = mine ? myFx() : (online(G) ? oppFx(G) : null);
     if (id) fxStart(id, mine ? 0 : 1);
    }
   } catch (e) { fail('g14', e); }
   return r;
  };
 } catch (e) { fail('fxwrap', e); }
 // online: the goal FX you have on rides in your lobby payload (extra field, the game ignores it)
 function hookPay() {
  if (typeof V17.lobPay !== 'function') return false; if (V17.lobPay.__x664) return true;
  const P0 = V17.lobPay;
  const P1 = function () { let r = P0.apply(this, arguments); try { const f = myFx(); if (f && !off()) { r = r ? Object.assign({}, r) : { gear: {}, crew: {}, cel: {}, f: .25 }; r.fx664 = f; } } catch (e) { fail('pay', e); } return r; };
  for (const q in P0) try { P1[q] = P0[q]; } catch (e) {} P1.__x664 = 1; V17.lobPay = P1; return true;
 }
 hookPay(); setInterval(() => { try { hookPay(); } catch (e) {} }, 2000);

 /* ================= render hooks ================= */
 try {
  if (typeof render === 'function') {
   const R0 = render;
   render = function () {
    if (off()) return R0.apply(this, arguments);
    try { pre(); } catch (e) { fail('pre', e); }
    try { return R0.apply(this, arguments); }
    finally {
     try { post(); } catch (e) { fail('postr', e); }
     try {
      fxStep();
      if (FX && FX.id === ID.DISCO && !offF()) {
       const G = G0(), c = G && G.c17, cx = c ? c.sx - camX : (FX.gx - camX) - 54 * FX.dir;
       g.save(); try { g.setTransform(RR, 0, 0, RR, 0, 0); g.imageSmoothingEnabled = false; drawDisco(FX, cx); } finally { g.restore(); }
      }
     } catch (e) { fail('disco', e); }
    }
   };
  }
  if (typeof V17.drawCelly35 === 'function') {   // replays / clips
   const D0 = V17.drawCelly35;
   V17.drawCelly35 = function () { const r = D0.apply(this, arguments); try { const c = G0() && G0().c17; if (!offC() && c && SCENE[c.ck]) { if (!c.a664) { c.a664 = c.actors; } drawScene(c, envOf(c, c.t)); } } catch (e) { fail('clip', e); } return r; };
  }
 } catch (e) { fail('render', e); }

 /* ================= BULLFIGHT: Bodie leaves the sideline while he is on the field ================= */
 const masHidden = tid => MASHIDE.has(tid);

 /* ================= SWARM RUN-IN (run out, offline games like every run out) ================= */
 const RS = () => lsG('run601', null);
 const swarmOn = () => !offR() && RS() === 'x664swarm' && has(ID.SWARM);
 const eligible = G => !!G && !G.tutorial && !G.practice && !online(G) && !G.brave;
 const SW_TOT = 5.0;
 let RUN = null, lastMs = 0;
 function bee(x, y, ph) { pr(x, y, 1, 1, '#ffcc28'); pr(x + 1, y, 1, 1, '#141418'); pr(x + 2, y, 1, 1, '#ffcc28'); pr(x + 1, y + (ph % 2 ? -1 : 0), 1, 1, '#ebf5ff'); }
 function swMk(G) {
  const vw = typeof W === 'number' ? W : 390, cx0 = typeof camX === 'number' ? camX : 0, ft = FT, fb = FB;
  const lu = G.lu && G.lu[0], ids = lu ? [...(lu.A || []), ...(lu.M || []), ...(lu.D || []), lu.LSM].filter(id => id && PP(id)).slice(0, 8) : [];
  const TG = [[200, 60], [230, 90], [170, 100], [215, 130], [160, 140], [250, 70], [190, 120], [245, 115]];
  const r0 = rng(3), bees = []; for (let q = 0; q < 9; q++) bees.push([r0() * 6.28, 6 + r0() * 7, .6 + r0() * .8, -14 + Math.floor(r0() * 11)]);
  const A = ids.map((id, n) => ({ n, p: { team: 'O', idx: 95 + n, x: cx0 + 60 + n * 6, y: fb + 5, anim: 0, pl: PP(id), e664: true }, sx: cx0 + 60 + n * 6, sy: fb + 5, tx: cx0 + TG[n][0] * vw / 390, ty: ft + (TG[n][1] - 31) * (fb - ft) / 140 }));
  return { G, t: 0, A, bees, kit: G.uk || {} };
 }
 function swTick(S, dt) {
  S.t += dt; const i = S.t * 10, t = Math.min(1, i / 23);
  for (const a of S.A) { const k = ease(Math.min(1, Math.max(0, t * 1.25 - a.n * .05))), p = a.p, ox = p.x, oy = p.y; p.x = lerp(a.sx, a.tx, k); p.y = lerp(a.sy, a.ty, k); a.k = k; if (Math.hypot(p.x - ox, p.y - oy) > .05) p.anim = (p.anim || 0) + 1; }
 }
 function swDraw(S) {
  const i = S.t * 10, L = S.A.slice().sort((a, b) => a.p.y - b.p.y);
  for (const a of L) {
   try { if (a.k < 1) sp(run(i, a.n), a.p.x, a.p.y, S.kit, a.tx >= a.sx, { pl: a.p.pl }); else drawPlayer(a.p, S.kit, true); } catch (e) { fail('swpl', e); }
   try { if (typeof tagQ !== 'undefined' && tagQ && tagQ.delete) tagQ.delete(a.p); } catch (e) {}
   P(a.p.x, a.p.y, () => { for (const [an, r, spd, hy] of S.bees) { const ang = an + i * .55 * spd + a.n; bee(Math.floor(Math.cos(ang) * r), Math.floor(hy + Math.sin(ang) * r * .45), Math.floor(i) + a.n); } });
  }
 }
 function swFinish() { const S = RUN; if (!S) return; RUN = null; S.G.s664 = 'done'; }
 function swStep() {
  const S = RUN; if (!S) return;
  const G = G0(); if (G !== S.G || offR()) { RUN = null; if (G === S.G) S.G.s664 = 'done'; return; }
  const n = performance.now(); let dt = (n - lastMs) / 1000; lastMs = n;
  try { if (typeof paused !== 'undefined' && paused) return; } catch (e) {}
  swTick(S, cl(dt, 0, .05)); if (S.t >= SW_TOT) swFinish();
 }
 function hold(G) {
  if (!G || G.s664 === 'done' || !eligible(G) || SCR() !== 'pregame') return false;
  if (RUN && RUN.G === G) return true;
  if (!swarmOn()) { G.s664 = 'done'; return false; }
  try { RUN = swMk(G); lastMs = performance.now(); LOG.run++; if (!RUN.A.length) { RUN = null; G.s664 = 'done'; return false; } } catch (e) { fail('swstart', e); G.s664 = 'done'; RUN = null; return false; }
  return true;
 }
 try {
  const SF0 = Wn.startFaceoff;
  if (typeof SF0 === 'function') Wn.startFaceoff = function (opening) { try { if (opening === true && !offR() && hold(G0())) return; } catch (e) { fail('sf', e); } return SF0.apply(this, arguments); };
  const WT0 = Wn.walkTick2314;
  if (typeof WT0 === 'function') Wn.walkTick2314 = function (G) { try { if (!offR() && G && !G.walk && hold(G)) return; } catch (e) { fail('wt', e); } return WT0.apply(this, arguments); };
  const DG0 = Wn.drawGear;
  if (typeof DG0 === 'function') Wn.drawGear = function () {
   const r = DG0.apply(this, arguments);
   try { if (RUN && SCR() === 'pregame') { swStep(); if (RUN) { const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.save(); try { g.translate(-Math.round(camX), 0); swDraw(RUN); } finally { g.restore(); } g.imageSmoothingEnabled = sm; } } } catch (e) { fail('swdraw', e); RUN = null; }
   return r;
  };
  const DPG0 = Wn.drawPregame;
  if (typeof DPG0 === 'function') Wn.drawPregame = function () {
   if (RUN && !offR()) {
    try {
     const vw = W; rect(0, 0, vw, 16, 'rgba(0,0,0,.55)');
     text('SWARM RUN-IN ' + (RUN.t < 2.3 ? '- HERE THEY COME' : '- PLAY BALL'), vw / 2, 5, 1, '#ffe14d', 'center', '#000');
     hit('X664 TAP', 0, 16, vw, H - 16, () => swFinish(), 'SKIP ENTRANCE');
     const sx = vw - 46; hit('X664 SKIP', sx, 2, 42, 12, () => swFinish(), 'SKIP'); rect(sx, 2, 42, 12, 'rgba(0,0,0,.6)'); text('SKIP >', sx + 21, 6, 1, '#ffffff', 'center');
     return;
    } catch (e) { fail('ui', e); }
   }
   return DPG0.apply(this, arguments);
  };
 } catch (e) { fail('runhooks', e); }

 /* ================= EXCALIBUR: the stick's own pixels recoloured ================= */
 const HEADM = { M: '#ffcc33', m: '#fff3b8', n: '#c8901a' };   // Dec 13: gold rim, light mesh (reads as a gold head at 1x)
 const isExc = gr => !!gr && gr.stick === ID.EXC && !offE();
 function paintExc(c, name, flip) {
  const f = RL12.FR[name]; if (!f) return; const Rr = f[3], w = Rr[0].length, pd = c.pad17 || 0, x = c.getContext('2d'), sh = [], hd = [];
  for (let r = 0; r < Rr.length; r++) for (let q = 0; q < w; q++) { const ch = Rr[r][q]; if (ch === 'X') sh.push([q, r]); else if (ch === 'M' || ch === 'm' || ch === 'n') hd.push([q, r, ch]); }
  if (!sh.length) return;
  const X = q => pd + (flip ? w - 1 - q : q);
  for (const [q, r, ch] of hd) { x.fillStyle = HEADM[ch]; x.fillRect(X(q), pd + r, 1, 1); }
  const hx0 = hd.length ? hd.reduce((s, p) => s + p[0], 0) / hd.length : sh[0][0], hy0 = hd.length ? hd.reduce((s, p) => s + p[1], 0) / hd.length : 0;
  sh.sort((a, b) => ((a[0] - hx0) ** 2 + (a[1] - hy0) ** 2) - ((b[0] - hx0) ** 2 + (b[1] - hy0) ** 2));
  const n = sh.length;
  sh.forEach(([q, r], i) => { x.fillStyle = i / Math.max(1, n - 1) < .7 ? (i % 3 === 0 ? BLADE_HI : BLADE) : GRIP; x.fillRect(X(q), pd + r, 1, 1); });
  const [gq, gr_] = sh[Math.floor(.7 * (n - 1))];
  for (const d of [-2, -1, 0, 1, 2]) { const q = gq + d; if (q < 0 || q >= w) continue; x.fillStyle = Math.abs(d) < 2 ? GOLD : GOLD_D; x.fillRect(X(q), pd + gr_, 1, 1); }
  const [eq, er] = sh[n - 1]; x.fillStyle = GEM; x.fillRect(X(eq), pd + er, 1, 1);
 }
 try {
  if (V17.bakeGear && !V17.bakeGear.__x664) {
   const BG0 = V17.bakeGear;
   const BG1 = function (name, kit, flip, skin, gr, gray, o) {
    const c = BG0.apply(this, arguments);
    try { if (c && !gray && !(o && o.nostick) && isExc(gr) && c.__x664 !== name + flip) { paintExc(c, String(name).replace(/__w45$/, ''), !!flip); c.__x664 = name + flip; } } catch (e) { fail('bake', e); }
    return c;
   };
   for (const k in BG0) try { BG1[k] = BG0[k]; } catch (e) {} BG1.__x664 = 1; V17.bakeGear = BG1;
  }
 } catch (e) { fail('bakewrap', e); }
 let PVX = false;   // shop preview: the hero being drawn holds EXCALIBUR (set only while the preview paints, see SHOP PREVIEWS)
 const heroStick = () => { if (PVX) return ID.EXC; try { const pid = Wn.__v17hp; if (!pid) return null; const gr = V17.heroGear ? V17.heroGear(pid) : V17.eqOf(pid); return gr && gr.stick; } catch (e) { return null; } };
 try {
  const LBK = new WeakMap(), LB0 = Wn.lobbyBake;
  if (typeof LB0 === 'function' && !LB0.__x664) {
   const LB1 = function (name, kit, skin, gray, flip) {
    const c = LB0.apply(this, arguments);
    try {
     if (offE() || gray || !c || typeof name !== 'string' || heroStick() !== ID.EXC) return c;
     const fn = name.replace(/__w45$/, ''), f = RL12.FR[fn]; if (!f || f[3][0].length !== c.width - 2 * (c.pad17 || 0)) return c;
     let o = LBK.get(c); if (o) return o;
     o = D.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); if (c.pad17) o.pad17 = c.pad17;
     for (const q in c) { try { if (q.indexOf('__') === 0 && !(q in o)) o[q] = c[q]; } catch (e) {} }
     paintExc(o, fn, !!flip); LBK.set(c, o); return o;
    } catch (e) { fail('lb', e); return c; }
   };
   for (const q in LB0) try { LB1[q] = LB0[q]; } catch (e) {} LB1.__x664 = 1; Wn.lobbyBake = LB1;
  }
 } catch (e) { fail('lbwrap', e); }
 // lobby hero: the Good Stick's shine (one white diagonal band sweeping down head + blade every 1.6 s) + lightning sparks
 try {
  if (typeof Wn.lobbyHero === 'function' && typeof lobbyFrame === 'function' && typeof lobbyHeroGeo === 'function') {
   const LH0 = Wn.lobbyHero;
   Wn.lobbyHero = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
    const r = LH0.apply(this, arguments);
    try {
     if (offE() || gray || !(k >= 2) || heroStick() !== ID.EXC) return r;
     const name = lobbyFrame(pos, side), f = RL12.FR[name]; if (!f) return r;
     const rows = f[3], w = rows[0].length, cells = [], blade = [];
     rows.forEach((row, rr) => [...row].forEach((ch, q) => { if (ch === 'X' || ch === 'M' || ch === 'm' || ch === 'n') cells.push([q, rr]); if (ch === 'X') blade.push([q, rr]); }));
     if (!cells.length) return r;
     const x0 = lobbyHeroGeo(cx, pos, k, flip, side).x0 + Math.round(slide || 0), y0 = Math.round(feetY - f[1] * k), X = q => Math.round(x0 + (flip ? w - 1 - q : q) * k), Y = rr => Math.round(y0 + rr * k);
     const tt = typeof menuT === 'number' ? menuT : performance.now() / 1000;
     const r0 = Math.min(...cells.map(c => c[1])), qs = cells.map(c => flip ? -c[0] : c[0]), q0 = Math.min(...qs), span = Math.max(...cells.map(c => c[1])) - r0 + 1 + (Math.max(...qs) - q0) * .5;
     const ph = (tt % 1.6) / 1.6, pos2 = ph * (span + 6) - 3;
     const a0 = g.globalAlpha; g.globalAlpha = alpha == null ? 1 : alpha;
     // the blade part only (the grip below the crossguard keeps its colour): the shine runs over the head + upper 70%
     const hx0 = cells.filter(c => !blade.includes(c)), hcy = hx0.length ? hx0.reduce((s, c) => s + c[1], 0) / hx0.length : r0;
     const bs = blade.slice().sort((a, b) => Math.abs(a[1] - hcy) - Math.abs(b[1] - hcy)), upper = new Set(bs.slice(0, Math.ceil(bs.length * .7)).map(c => c[0] + ',' + c[1]));
     g.fillStyle = '#ffffff';
     for (const [q, rr] of cells) { if (blade.length && !upper.has(q + ',' + rr) && rows[rr][q] === 'X') continue; if (Math.abs(rr - r0 + ((flip ? -q : q) - q0) * .5 - pos2) > 1.25) continue; g.fillRect(X(q), Y(rr), k, k); }
     // lightning: 2-3 short jagged 1-sprite-px bolts hugging the blade; each lives ~0.12 s
     const sl = Math.floor(tt / .12), rr2 = rng(sl + 5), up = bs.slice(0, Math.max(1, Math.ceil(bs.length * .7) - 3));
     const nb = 2 + (rr2() < .5 ? 1 : 0);
     for (let b = 0; b < nb && up.length; b++) {
      const [q, rw] = up[Math.floor(rr2() * up.length)], col = ['#96ebff', '#ffffff', '#6ed2ff'][Math.floor(rr2() * 3)], sd = flip ? -1 : 1;
      let cq = q + sd, cr = rw; const pts = [[cq, cr]], nn = 3 + Math.floor(rr2() * 3);
      for (let s = 0; s < nn; s++) { cq = q + sd * (rr2() < .5 ? 1 : 2); cr += rr2() < .67 ? 1 : 2; pts.push([cq, cr]); }
      g.fillStyle = col; for (const [a, bb] of pts) g.fillRect(X(a), Y(bb), k, k);
      g.fillStyle = '#ffffff'; g.fillRect(X(q), Y(rw), k, k);
     }
     g.globalAlpha = a0;
    } catch (e) { fail('hero', e); }
    return r;
   };
  }
 } catch (e) { fail('herowrap', e); }

 /* ================= equip rules (Bodie / Excalibur) + back to the locker ================= */
 const MSG = { [ID.BULL]: 'BULLFIGHT NEEDS BODIE AS YOUR TEAM MASCOT', [ID.KNIGHT]: 'KNIGHTING NEEDS EXCALIBUR ON THIS PLAYER' };
 function tidOfPid(pid) { const m = /^([A-Z0-9]+)-\d+$/.exec(String(pid || '')); if (m) return m[1]; try { return typeof lobbyTeam === 'function' ? lobbyTeam() : null; } catch (e) { return null; } }
 const bodieOn = tid => { try { const c = Wn.MAS660 && MAS660.cardOfTeam && MAS660.cardOfTeam(tid); return !!(c && c.k === 'bull'); } catch (e) { return false; } };
 function why(pid, id, stickNow) {
  if (offG()) return null;
  if (id === ID.BULL) return bodieOn(tidOfPid(pid)) ? null : MSG[id];
  if (id === ID.KNIGHT) { let s = stickNow; if (s === undefined) { try { s = V17.eqOf(pid).stick; } catch (e) { s = null; } } return s === ID.EXC ? null : MSG[id]; }
  return null;
 }
 const wrapCan = f => function (pid, id) { const w = why(pid, id); return w || f.apply(this, arguments); };
 // the warning: a short red banner on top of everything (the game's toasts are drawn on the canvas, under the DOM locker)
 function warn(msg) {
  try {
   let el = D.getElementById('wn664'); if (el) el.remove();
   el = D.createElement('div'); el.id = 'wn664'; el.setAttribute('role', 'alert'); el.textContent = msg;
   try { const pn = D.getElementById('panel'); if (pn) el.style.fontFamily = getComputedStyle(pn).fontFamily; } catch (e) {}
   el.style.cssText += ';position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);z-index:95;background:#ff5a4a;color:#fff;font-size:12px;letter-spacing:1px;padding:7px 14px;border:2px solid #000;box-shadow:0 3px 0 #000;max-width:90vw;text-align:center;pointer-events:none;transition:opacity .3s';
   D.body.appendChild(el); setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 350); }, 2400);
  } catch (e) { toast(msg); }
 }
 const wrapEq = f => function (pid, id) { const w = why(pid, id); if (w) { LOG.refused++; warn(w); return false; } return f.apply(this, arguments); };
 if (typeof V17.canEquip === 'function') V17.canEquip = wrapCan(V17.canEquip);
 if (typeof V17.equip === 'function') V17.equip = wrapEq(V17.equip);
 function hookTray() {
  if (!Wn.SLOTS609 || typeof SLOTS609.tray !== 'function') return false; if (SLOTS609.tray.__x664) return true;
  const T0 = SLOTS609.tray;
  const T1 = function (T, L, pid, live, H) {
   try { if (H && typeof H === 'object' && !off()) { const H2 = Object.assign({}, H); if (typeof H.canEquip === 'function') H2.canEquip = wrapCan(H.canEquip); if (typeof H.equip === 'function') H2.equip = wrapEq(H.equip); arguments[4] = H2; } } catch (e) { fail('tray', e); }
   return T0.apply(this, arguments);
  };
  T1.__x664 = 1; SLOTS609.tray = T1; return true;
 }
 if (!hookTray()) { let n = 0; const iv = setInterval(() => { if (hookTray() || ++n > 40) clearInterval(iv); }, 250); }
 // any other way it got on (drag, card gear, old save): it goes straight back to the locker
 function sweep() {
  if (offG()) return;
  const S = ST(); if (!S) return;
  const stores = [S.equip, S.mequip, S.wequip].concat(Object.values(S.tequip || {}));
  let n = 0, msg = null;
  for (const S2 of stores) if (S2 && typeof S2 === 'object') for (const pid in S2) {
   const e = S2[pid]; if (!e || typeof e !== 'object' || (e.celly !== ID.BULL && e.celly !== ID.KNIGHT)) continue;
   const pp = String(pid).replace(/^w:/, ''), w = e.celly === ID.KNIGHT ? why(pp, ID.KNIGHT, e.stick || null) : (/^([A-Z0-9]+)-\d+$/.test(pp) ? why(pp, ID.BULL) : null);
   if (w) { const e2 = Object.assign({}, e); delete e2.celly; S2[pid] = e2; n++; msg = w; }
  }
  if (n) { LOG.back += n; try { V17.save(); } catch (e) {} warn(msg + ' - BACK TO THE LOCKER'); try { if (typeof panelDirty === 'function') panelDirty(); } catch (e) {} }
 }
 setInterval(() => { try { sweep(); } catch (e) { fail('sweep', e); } }, 1000);

 /* ================= locker: RUN OUTS tab (SWARM RUN-IN) + GOAL FX (DISCO, BROKEN CROSSBAR) ================= */
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 function tile(id, on, act) {
  const own = has(id), it = V17.BY[id]; let img = ''; try { img = icon(id, !own).toDataURL(); } catch (e) {}
  return '<button type="button" class="c17 uni17 r' + it.rar + (own ? '' : ' lk') + (on ? ' wr17' : '') + '" data-a="' + act + '" data-v="' + id + '" aria-label="' + esc(it.n + (on ? ' (ON)' : own ? '' : ' (LOCKED)')) + '"><div class="art"><img alt="" src="' + img + '"></div><div class="nm">' + esc(it.n) + '</div></button>';
 }
 function wrapLocker() {
  if (typeof PANEL_RENDER === 'undefined') return;
  const cur = PANEL_RENDER.locker17;
  if (typeof cur !== 'function' || cur.__x664) return;
  const f = function () {
   let h = cur.apply(this, arguments);
   try {
    if (off() || typeof h !== 'string') return h;
    // only owned (or released) items show: hidden ones never appear before the shop turns them on
    const vis = id => has(id) || released(id);
    if (h.indexOf('f590runs') >= 0 && vis(ID.SWARM) && !offR()) { const i = h.indexOf('<div class="grid17">', h.indexOf('f590runs')); if (i >= 0) { const j = i + 20; h = h.slice(0, j) + tile(ID.SWARM, swarmOn(), 'x664run') + h.slice(j); } }
    const fx = [ID.DISCO, ID.BAR].filter(vis);
    if (fx.length && !offF()) {
     const t = fx.map(id => tile(id, myFx() === id, 'x664fx')).join('');
     h = h.replace(/(c610gfx">GOAL FX <span>)\d+ \/ \d+/, (m, a) => a + ['fx_w610burst', ID.DISCO, ID.BAR].filter(q => V17.BY[q] && has(q)).length + ' / ' + (1 + fx.length));
     const s = h.indexOf('c610gfx');
     if (s >= 0) { const i = h.indexOf('<div class="grid17">', s); if (i >= 0) { const j = i + 20; h = h.slice(0, j) + t + h.slice(j); } }
     else if (h.indexOf('f590runs') >= 0) { const e = h.indexOf('</div></div>', h.indexOf('f590runs')); if (e > 0) h = h.slice(0, e) + '</div><div class="sh17 c664gfx">GOAL FX</div><div class="grid17">' + t + h.slice(e); }
    }
   } catch (e) { fail('lock', e); }
   return h;
  };
  for (const kk of Object.keys(cur)) f[kk] = cur[kk];
  f.__x664 = 1; PANEL_RENDER.locker17 = f;
 }
 setInterval(() => { try { if (SCR() === 'locker17') wrapLocker(); } catch (e) {} }, 300);
 setTimeout(wrapLocker, 900);
 try {
  PANEL_ACT.x664run = () => {
   if (!has(ID.SWARM)) { toast('SWARM RUN-IN: IN THE SHOP', '#7dff7a'); return; }
   if (RS() === 'x664swarm') { lsS('run601', null); return; }
   try { const o = JSON.parse(localStorage.getItem('rl_run15') || 'null'); if (o && o.on && PANEL_ACT.f590runp) PANEL_ACT.f590runp(o.on); } catch (e) {}
   lsS('run601', 'x664swarm');
  };
  PANEL_ACT.x664fx = id => {
   if (!has(id)) { toast((V17.BY[id] ? V17.BY[id].n : 'GOAL FX') + ': IN THE SHOP', '#7dff7a'); return; }
   if (fxPick() === id) { lsS('x664fx', null); return; }
   lsS('x664fx', id); lsS('gfx610', null);   // one goal FX at a time
  };
  const C0 = PANEL_ACT.c610gfx; if (typeof C0 === 'function') PANEL_ACT.c610gfx = function () { const r = C0.apply(this, arguments); try { if (lsG('gfx610', null)) lsS('x664fx', null); } catch (e) {} return r; };
 } catch (e) { fail('acts', e); }

 /* ================= icons (every picker, shop tile, locker) ================= */
 const EXCG = [
  '....................',
  '............aaaa....',
  '...........aabbaa...',
  '..........aabcdbaa..',
  '..........abdcdcbaa.',
  '..........aecceddba.',
  '.........aacdcecdba.',
  '.........abbdccdbaa.',
  '.........abdbcebaa..',
  '.........abbbaaaa...',
  '........aaWSaa......',
  '.......aaWSaa.......',
  '......aaWSaa........',
  '.....aaWSaa.........',
  '...yaaWSaa..........',
  '....YaSaa...........',
  '...aaYPa............',
  '..aPpaYy............',
  '.awBpa..............',
  '.aBaa...............'];
 const IC = new Map();
 function icon(id, sil) {
  if (id === ID.EXC) { try { const c = V17.icon && V17.icon(id, sil); if (c && c.__x664) return c; } catch (e) {} }   // Dec 15: the old-style icon (excOld)
  const k = id + (sil ? '#s' : ''); if (IC.has(k)) return IC.get(k);
  const c = D.createElement('canvas'); c.width = 20; c.height = 20; const x = c.getContext('2d');
  const r = (a, b, w, h, col) => { x.fillStyle = sil ? '#05080b' : col; x.fillRect(a, b, w, h); };
  const fig = (ox, oy, col, up) => { r(ox - 2, oy - 4, 1, 4, col); r(ox + 1, oy - 4, 1, 4, col); r(ox - 2, oy - 10, 4, 6, col); r(ox - 2, oy - 14, 4, 4, '#1d4fa8'); if (up) { r(ox - 3, oy - 15, 1, 5, '#f0c090'); r(ox + 2, oy - 15, 1, 5, '#f0c090'); } };
  try {
   if (id === ID.EXC) {   // Dec 13 redo: the shop's stick icon shape (outlined head top-right, diagonal shaft), as a sword: gold D-pole head, silver blade, gold crossguard, purple grip, blue gem
    const PALX = { a: '#0d0d0d', b: '#ffcc33', c: '#fff3b8', d: '#c8901a', e: '#e6b82e', W: '#ffffff', S: '#aebccb', Y: '#ffd24a', y: '#a67a12', P: '#7a3a92', p: '#4a1f5c', B: '#4ab4ff', w: '#dff4ff' };
    EXCG.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch !== '.') r(xx, yy, 1, 1, PALX[ch]); }));
    if (!sil) { x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(17, 0, 1, 3); x.fillRect(16, 1, 3, 1); }
   }
   else if (id === ID.SWARM) { fig(7, 19, '#2c6bd8', false); fig(14, 19, '#2c6bd8', false); for (const [a, b] of [[3, 4], [10, 2], [16, 6], [6, 9], [15, 12]]) { r(a, b, 1, 1, '#ffcc28'); r(a + 1, b, 1, 1, '#141418'); r(a + 2, b, 1, 1, '#ffcc28'); r(a + 1, b - 1, 1, 1, '#ebf5ff'); } }
   else if (id === ID.SURF) { r(3, 7, 14, 4, '#2c6bd8'); r(15, 7, 3, 3, '#f0c090'); r(4, 11, 1, 3, '#f0c090'); r(8, 11, 1, 3, '#d8202c'); r(12, 11, 1, 3, '#ffcc33'); r(16, 11, 1, 3, '#ff7ae0'); for (const [a, col] of [[3, '#d8202c'], [7, '#2f78c4'], [11, '#ffcc33'], [15, '#ff7ae0']]) r(a, 14, 3, 5, col); r(9, 1, 2, 2, '#ffcc33'); r(8, 2, 4, 1, '#ffcc33'); }
   else if (id === ID.FAN) {   // Dec 13: the fan (hair, no helmet) over the big white table snapped in a V
    for (let q = 0; q < 8; q++) { r(1 + q, 12 + Math.round(q * .5), 1, 3, '#0d0d0d'); r(1 + q, 12 + Math.round(q * .5), 1, 2, q % 3 ? '#f7f8fa' : '#e2e7eb'); r(18 - q, 12 + Math.round(q * .5), 1, 3, '#0d0d0d'); r(18 - q, 12 + Math.round(q * .5), 1, 2, q % 3 ? '#f7f8fa' : '#e2e7eb'); }
    r(1, 15, 1, 4, '#8d959c'); r(18, 15, 1, 4, '#8d959c'); r(9, 18, 1, 1, '#ffffff'); r(11, 17, 1, 1, '#c3cad0'); r(5, 10, 1, 1, '#ffffff'); r(14, 9, 1, 1, '#ffffff');
    r(8, 1, 4, 2, '#5a3a1a'); r(8, 3, 4, 3, '#8a5a3a'); r(9, 4, 1, 1, '#141414'); r(11, 4, 1, 1, '#141414'); r(8, 6, 4, 4, '#7dff3a'); r(6, 3, 1, 4, '#8a5a3a'); r(13, 3, 1, 4, '#8a5a3a'); r(7, 6, 1, 1, '#7dff3a'); r(12, 6, 1, 1, '#7dff3a'); r(8, 10, 1, 2, '#3a5a8a'); r(11, 10, 1, 2, '#3a5a8a');
   }
   else if (id === ID.BULL) { r(2, 6, 9, 9, '#8a4a26'); r(1, 4, 2, 3, '#f2e6c8'); r(10, 4, 2, 3, '#f2e6c8'); r(4, 9, 1, 1, '#000'); r(8, 9, 1, 1, '#000'); r(3, 12, 7, 3, '#e2b48c'); r(13, 5, 5, 11, '#d8202c'); r(14, 6, 1, 9, '#96121c'); }
   else if (id === ID.STAIR) { r(1, 16, 6, 3, '#2c6bd8'); r(7, 12, 5, 7, '#2c6bd8'); r(12, 8, 4, 11, '#2c6bd8'); fig(16, 6, '#2c6bd8', true); r(4, 3, 1, 1, '#ffffff'); r(8, 1, 1, 1, '#ffffff'); }
   else if (id === ID.ROUND) { for (let q = 0; q < 24; q++) { const an = q / 24 * 6.28; r(Math.round(12 + Math.cos(an) * 6), Math.round(11 + Math.sin(an) * 4), 1, 1, '#c8a060'); } fig(4, 19, '#2c6bd8', true); fig(12, 17, '#d8202c', false); r(4, 6, 6, 1, '#c8a060'); }
   else if (id === ID.DISCO) { r(9, 0, 1, 5, '#c8c8d2'); for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) if (xx * xx + yy * yy <= 25) r(9 + xx, 10 + yy, 1, 1, (xx + yy) % 2 ? '#e6ecf5' : '#96a0b4'); r(7, 8, 1, 1, '#ffffff'); r(1, 3, 1, 1, '#aa3cff'); r(17, 4, 1, 1, '#ff325a'); r(2, 16, 1, 1, '#3c6eff'); r(17, 17, 1, 1, '#ffffff'); }
   else if (id === ID.BAR) { r(4, 2, 2, 5, '#ff7a1a'); r(6, 5, 4, 2, '#ff7a1a'); r(4, 13, 2, 5, '#ff7a1a'); r(6, 13, 4, 2, '#ff7a1a'); for (const [a, b] of [[12, 6], [14, 9], [11, 11], [15, 13], [13, 16], [16, 4]]) r(a, b, 1, 1, '#c9d6d9'); r(9, 9, 2, 2, '#ffffff'); }
   else if (id === ID.KNIGHT) { fig(13, 19, '#2c6bd8', false); r(11, 9, 4, 4, '#2c6bd8'); for (let q = 0; q < 9; q++) r(2 + q, 4 + Math.round(q * .4), 1, 1, q < 2 ? GRIP : BLADE); r(3, 3, 1, 3, GOLD); r(10, 8, 2, 1, '#ffd24a'); r(13, 6, 1, 1, '#ffe678'); r(16, 7, 1, 1, '#ffe678'); }
   else return null;
  } catch (e) { fail('icon ' + id, e); return null; }
  IC.set(k, c); return c;
 }
 const prevX = Wn.UNI21X;
 Wn.UNI21X = Object.assign({}, prevX || {}, { icon: (it, s) => { try { if (it && V17.BY[it.id] && V17.BY[it.id].x664 && !off()) { const c = icon(it.id, s); if (c) return c; } } catch (e) { fail('uicon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; } });
 // the cached item icon canvases items17 hands to the canvas pickers get our art too
 // Dec 15 (Charlie: Excalibur "has like a square on top and not a lacrosse head"): the icon is the game's own old-style stick
 // icon for Excalibur (items17 draws it from its colours: the real lacrosse head, gold) with the sword painted on the shaft:
 // silver blade (x + y = 20 / 21 lines), gold crossguard across it, purple grip, blue gem at the butt
 function excOld(c, sil) {
  try {
   const o = D.createElement('canvas'); o.width = 20; o.height = 20; const x = o.getContext('2d'); x.imageSmoothingEnabled = false;
   x.drawImage(c, 0, 0, c.width, c.height, 0, 0, 20, 20);
   const p = (a, b, col) => { x.fillStyle = sil ? '#05080b' : col; x.fillRect(a, b, 1, 1); };
   // Dec 15 c (Charlie: the handle sits lower on the real stick): crossguard at the hand, 2 px grip under it, gem at the butt
   for (let q = 2; q <= 10; q++) { const b = 20 - q; p(q, b, q <= 3 ? GRIP : q % 3 === 0 ? BLADE_HI : BLADE); if (q + 1 <= 11) p(q + 1, b, q <= 3 ? '#3a1848' : '#9aa8b8'); }
   for (const [a, b, col] of [[3, 15, GOLD_D], [4, 16, GOLD], [5, 17, GOLD], [6, 18, GOLD_D]]) p(a, b, col);
   p(1, 19, GEM);
   return o;
  } catch (e) { fail('excOld', e); return null; }
 }
 function paintIcons() {
  if (off() || !V17.icon) return;
  for (const id of Object.values(ID)) for (const s of [false, true]) { let c = null; try { c = V17.icon(id, s); } catch (e) {} if (!c || c.__x664) continue; const src = id === ID.EXC ? excOld(c, s) : icon(id, s); if (!src) continue; try { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height); c.__x664 = 1; } catch (e) {} }
 }
 setTimeout(paintIcons, 1200); setInterval(paintIcons, 5000);

 /* ================= previews: the locker celly canvases play our scene ================= */
 const T0 = new WeakMap();
 function kitNow() { try { const tid = typeof lobbyTeam === 'function' && lobbyTeam(); if (tid && typeof lobbyKit === 'function') return lobbyKit(tid); } catch (e) {} return { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' }; }
 function celFrame(cv, ck) {
  const sc = SCENE[ck]; if (!sc) return; const dur = sc[1];
  if (!T0.has(cv)) T0.set(cv, performance.now());
  const t = Math.min((performance.now() - T0.get(cv)) / 1e3 % (dur + .8), dur);
  const x = cv.getContext('2d'), kk = g; x.imageSmoothingEnabled = false; g = x;
  try {
   const vw = 160, s = cv.width / vw, h = cv.height / s; x.setTransform(s, 0, 0, s, 0, 0);
   x.fillStyle = '#3f9a45'; x.fillRect(0, 0, vw, h); x.fillStyle = '#1b2530'; x.fillRect(0, 0, vw, 6);
   const kit = kitNow(), tid = (() => { try { return lobbyTeam(); } catch (e) { return null; } })();
   const act = [0, 1, 2, 3, 4, 5, 6].map(() => ({ kit, pl: null }));
   const E = { sx: ck === 'x664stair' || ck === 'x664knight' ? 40 : ck === 'x664round' ? 50 : ck === 'x664fan' ? 110 : 80, sy: ck === 'x664fan' ? h - 34 : h - 16, side: 0, FT: 7, FB: h - 4, actors: act, kit, okit: kit.jersey && /^#(1|2|3)/i.test(kit.jersey) ? { jersey: '#d8202c', trim: '#ffffff', helm: '#d8202c' } : { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' }, tid, t };
   sc[0](E);
  } catch (e) { fail('pv', e); } finally { x.setTransform(1, 0, 0, 1, 0, 0); g = kk; }
 }
 const CKOF = Object.fromEntries(Object.entries(CK).map(([id, ck]) => [id, ck]));
 const loop = () => {
  try { if (!offC()) for (const id in CKOF) { for (const cv of D.querySelectorAll('canvas.cprev17[data-c="' + id + '"]')) cv.classList.replace('cprev17', 'cprev664'); for (const cv of D.querySelectorAll('canvas.cprev664[data-c="' + id + '"]')) { celFrame(cv, CKOF[id]); LOG.pv++; } } } catch (e) { fail('loop', e); }
  requestAnimationFrame(loop);
 };
 requestAnimationFrame(loop);

 /* ================= SHOP PREVIEWS (1.7, Charlie: "every one of these can be PREVIEWED in the shop") =================
  * Plugs into the shop's own preview (v600cprev: the PREVIEW button on a Yard Sale tile -> the .cp600 popup with its
  * title and CLOSE). For these items the popup's small picture becomes a field-sized stage painted with the game's own
  * drawStadium / drawField / drawGoal and the same code a match uses:
  *  - cellys: the SCENE functions above (BULLFIGHT: Bodie via MAS660; KNIGHTING: the scorer holds EXCALIBUR)
  *  - DISCO / BROKEN CROSSBAR: a shot into the goal (ballDot), then drawDisco / the drawGoal wrapper + drawBroken
  *  - SWARM RUN-IN: swMk / swTick / swDraw with the buyer's team
  *  - EXCALIBUR: the lobby hero (lobbyRoom / lobbyPad / lobbyHero) = the buyer's best D pole / LSM in his team kit
  *    holding it (a default D when he has none)
  * Plays once and holds the last frame; REPLAY plays it again; CLOSE closes (also skips). DISCO / BROKEN CROSSBAR /
  * SWARM RUN-IN / EXCALIBUR tiles get the shop's PREVIEW button (cellys already have it).
  * Nothing is bought, equipped or saved: the game object used while painting is a throwaway swapped in for that paint.
  * Kill switch: window.__rl_no664pv (the popup goes back to v600's small picture / card).
  */
 const offPV = () => off() || !!Wn.__rl_no664pv;
 const PVID = new Set(Object.values(ID)), PVBTN = [ID.DISCO, ID.BAR, ID.SWARM, ID.EXC];
 const VW = 380, VH = 180, KDEF = { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8', shorts: '#2c6bd8' }, KOPP = { jersey: '#d8202c', trim: '#ffffff', helm: '#d8202c', shorts: '#d8202c' };
 let PV = null;   // { id, cv, t0, S, last, shook }
 const tidNow = () => { try { const t = typeof lobbyTeam === 'function' && lobbyTeam(); if (t) return t; } catch (e) {} try { return season && season.team || null; } catch (e) { return null; } };
 const oppTid = tid => { try { const t = TEAMS.find(q => q && q.id && q.id !== tid); return t ? t.id : null; } catch (e) { return null; } };
 const kitOf = (tid, d) => { try { if (tid && typeof lobbyKit === 'function') return lobbyKit(tid) || d; } catch (e) {} return d; };
 const rosterIds = tid => { try { const S = typeof season !== 'undefined' ? season : null; return (teamRosterIds(tid, S && S.team === tid ? 'season' : undefined) || []).filter(id => PP(id)); } catch (e) { return []; } };
 const camFor = x => cl(Math.round(x - VW / 2), 0, FL - VW + (typeof PADW === 'number' ? PADW : 0));
 const fake = (t, tid, otid, kit, okit, gear, crowd) => ({ t, crowd: crowd ? 1 : 0, user: tid, opp: otid, userHome: true, uk: kit, ok: okit, g17: { gear: gear || {} }, meta: {}, players: [], twoPt: false, pv664: 1 });
 function stage(cv, G, fn) {   // paint on the preview canvas with the game's own drawing functions (g + game swapped for this paint only)
  const x = cv.getContext('2d'), kk = g, G1 = G0(), s = cv.width / VW;
  x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; x.fillStyle = '#0f141c'; x.fillRect(0, 0, cv.width, cv.height);
  g = x; if (G) game = G;
  try { x.setTransform(s, 0, 0, s, 0, 0); fn(); } catch (e) { fail('pv', e); }
  finally { if (G) game = G1; g = kk; x.setTransform(1, 0, 0, 1, 0, 0); }
 }
 function world(camx) { g.save(); try { g.translate(-camx, 0); try { drawStadium(); } catch (e) { fail('pvst', e); } try { drawField(); } catch (e) { fail('pvfl', e); } } finally { g.restore(); } }
 const inWorld = (camx, fn) => { g.save(); try { g.translate(-camx, 0); fn(); } finally { g.restore(); } };
 function team() { const tid = tidNow(), otid = oppTid(tid); return { tid, otid, kit: kitOf(tid, KDEF), okit: kitOf(otid, KOPP) }; }
 const SPOT = () => ({ sx: GX - 62, sy: CY + 6 });
 function pvCel(cv, id, t) {
  const ck = CK[id], sc = SCENE[ck]; if (!sc) return;
  const T = team(), { sx, sy } = SPOT(), camx = camFor(sx), r = rng(7), me = { id: 'pv664me' };
  const actors = [0, 1, 2, 3, 4, 5, 6].map(i => ({ kit: T.kit, pl: i ? null : me, x0: i ? Math.round(sx - 40 - r() * 80) : sx, y0: i ? Math.round(sy - 45 + r() * 90) : sy }));
  stage(cv, fake(t, T.tid, T.otid, T.kit, T.okit, ck === 'x664knight' ? { pv664me: { stick: ID.EXC } } : {}, 1), () => {
   world(camx);
   Wn.__cel753 = ck; try { inWorld(camx, () => sc[0]({ sx, sy, side: 0, FT, FB, actors, kit: T.kit, okit: T.okit, tid: T.tid, t: Math.min(t, sc[1]) })); } finally { Wn.__cel753 = null; }
  });
 }
 const SHOT = .55, GFX_T = 4.6;
 function pvGfx(cv, id, t) {
  const T = team(), { sx, sy } = SPOT(), camx = camFor(sx), tf = t - SHOT, mates = [[sx - 70, sy - 40], [sx - 85, sy + 35]];
  const F = tf >= 0 ? { id, side: 0, gx: GX, dir: 1, t: Math.min(tf, GFX_T), ms: 0, seen: true } : null;
  stage(cv, fake(t, T.tid, T.otid, T.kit, T.okit, {}, tf >= 0), () => {
   const keep = FX; FX = F && id === ID.BAR ? F : null;   // the drawGoal wrapper paints the broken bar for this paint only
   try { world(camx); } finally { FX = keep; }
   inWorld(camx, () => {
    if (tf < 0) {   // the shot: from his stick into the net
     const q = Math.min(1, t / SHOT), bx = lerp(sx + 4, GX - 2, q * q), by = lerp(sy - 10, CY - 2, q);
     sp(q < .3 ? 'idle' : 'run0', sx, sy, T.kit, true, {});
     R(bx - 1, by + 2, 2, 1, 'rgba(0,0,0,.3)'); try { ballDot(bx - 1, by - 1); } catch (e) { R(bx, by, 2, 2, '#ffffff'); }
     try { line(bx, by, bx - 10, by + 3, 'rgba(255,255,255,.5)'); } catch (e) {}
    } else {
     sp('bench_cheer' + (Math.floor(tf * 5) % 2), sx, sy, T.kit, true, {});
     mates.forEach(([x0, y0], k) => { const A = arrive({ x0, y0 }, sx - 14 + k * 6, sy + (k ? 10 : -10), tf, .7); if (A.run) runner(null, A, tf, T.kit, k); else sp('bench_clap', A.x, A.y, T.kit, true, {}); });
    }
   });
   if (F && id === ID.DISCO) { g.save(); try { drawDisco(F, sx - camx); } finally { g.restore(); } }
  });
  if (F && id === ID.BAR && !PV.shook) { PV.shook = 1; shakeEl(cv); }
 }
 function shakeEl(el) { const t0 = performance.now(); const f = () => { const e = performance.now() - t0; if (e > 280 || !el.isConnected) { el.style.transform = ''; return; } const a = 3 * (1 - e / 280); el.style.transform = 'translate(' + ((Math.random() - .5) * 2 * a).toFixed(1) + 'px,' + ((Math.random() - .5) * 2 * a).toFixed(1) + 'px)'; requestAnimationFrame(f); }; requestAnimationFrame(f); }
 function pvSwarm(cv, t) {
  const T = team(), camx = camFor(typeof MIDX === 'number' ? MIDX : FL / 2);
  if (!PV.S) {
   let ids = rosterIds(T.tid); if (!ids.length) try { ids = rosterIds(oppTid(null)); } catch (e) {}
   const S = swMk({ lu: [{ A: ids.slice(0, 8) }], uk: T.kit }), d = camx - (typeof camX === 'number' ? camX : 0);
   for (const a of S.A) { a.sx += d; a.tx += d; a.p.x += d; }
   PV.S = S; PV.last = t;
  }
  const S = PV.S; swTick(S, cl(t - PV.last, 0, .05)); PV.last = t;
  stage(cv, fake(t, T.tid, T.otid, T.kit, T.okit, {}, 0), () => {
   world(camx);
   inWorld(camx, () => swDraw(S));
   if (S.t < SW_TOT) { R(0, 0, VW, 16, 'rgba(0,0,0,.55)'); text('SWARM RUN-IN ' + (S.t < 2.3 ? '- HERE THEY COME' : '- PLAY BALL'), VW / 2, 5, 1, '#ffe14d', 'center', '#000'); }
  });
 }
 function pvExc(cv, t) {
  const T = team(), ovr = id => { try { return curOvr14(id); } catch (e) { return 0; } };
  const pid = rosterIds(T.tid).filter(id => /^(D|LSM)$/.test(PP(id).pos)).sort((a, b) => ovr(b) - ovr(a))[0] || null;
  const pos = pid ? PP(pid).pos : 'D', skin = pid ? skinOfPl(PP(pid)) : 0, cx = Math.round(VW / 2), feetY = 156, k = 4;
  stage(cv, null, () => {
   try { lobbyRoom(VW, T.kit, false, t); } catch (e) { R(0, 0, VW, VH, '#141c24'); }
   const hp = Wn.__v17hp; Wn.__v17hp = pid; PVX = true;
   try {
    try { lobbyPad(lobbyHeroGeo(cx, pos, k).footX, feetY + 1, lobbyGlow(T.tid), t); } catch (e) {}
    lobbyHero(cx, feetY, pos, T.kit, skin, false, k, t, 1, 0);
   } finally { PVX = false; Wn.__v17hp = hp; }
  });
 }
 function pvLoop() {
  if (!PV) return;
  if (!PV.cv.isConnected || offPV()) { PV = null; return; }
  const t = (performance.now() - PV.t0) / 1000, id = PV.id;
  try { fit(PV.cv); if (CK[id]) pvCel(PV.cv, id, t); else if (id === ID.DISCO || id === ID.BAR) pvGfx(PV.cv, id, t); else if (id === ID.SWARM) pvSwarm(PV.cv, t); else if (id === ID.EXC) pvExc(PV.cv, t); LOG.pvs = (LOG.pvs | 0) + 1; } catch (e) { fail('pvloop', e); }
  requestAnimationFrame(pvLoop);
 }
 function fit(cv) {   // as big as the screen allows (every phone + iPad), the in-game camera's shape
  const w = Math.round(Math.max(200, Math.min(innerWidth * .9, 720, (innerHeight * .94 - 172) * VW / VH))), h = Math.round(w * VH / VW);
  const s = Math.max(1, Math.round(w * (Wn.devicePixelRatio || 1) / VW));
  if (cv.width !== VW * s) { cv.width = VW * s; cv.height = VH * s; }
  if (cv.style.width !== w + 'px') { cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
 }
 function upgrade(id) {
  if (offPV() || !PVID.has(id)) return true;
  if (id === ID.EXC && Wn.ART706 && !Wn.__rl_no706 && !Wn.__rl_no706pv) return true;   // Dec 15: Excalibur previews as just the stick (v706art)
  const m = D.querySelector('.cp600'), bx = m && m.querySelector('.bx'), tt = bx && bx.querySelector('.tt'), row = bx && bx.querySelector('.row');
  if (!tt || !row) return false;
  if (m.dataset.pv664 || !/^(PREVIEW|YOU GOT IT)/.test(tt.textContent) || tt.textContent.indexOf((V17.BY[id] || {}).n) < 0) return true;
  m.dataset.pv664 = id;
  for (let n = tt.nextElementSibling; n && !n.classList.contains('st') && n !== row;) { const nx = n.nextElementSibling; n.remove(); n = nx; }
  const cv = D.createElement('canvas'); cv.className = 'pv664'; cv.setAttribute('aria-label', 'PREVIEW');
  tt.insertAdjacentElement('afterend', cv); fit(cv);
  const rp = D.createElement('button'); rp.type = 'button'; rp.className = 'gr'; rp.textContent = 'REPLAY';
  rp.addEventListener('click', ev => { ev.stopPropagation(); if (PV && PV.cv === cv) { PV.t0 = performance.now(); PV.S = null; PV.shook = 0; } });
  row.insertBefore(rp, row.firstChild);
  const was = !!PV; PV = { id, cv, t0: performance.now(), S: null, shook: 0 }; LOG.pvOpen = (LOG.pvOpen | 0) + 1;
  if (!was) requestAnimationFrame(pvLoop);
  return true;
 }
 // the shop's PREVIEW tap (v600cprev opens its popup first, in the same tap), then this stage replaces its picture
 D.addEventListener('click', ev => {
  const b = ev.target && ev.target.closest && ev.target.closest('[data-a="v600cprv"]');
  if (!b || offPV() || !PVID.has(b.dataset.v)) return;
  const id = b.dataset.v; if (!upgrade(id)) requestAnimationFrame(() => upgrade(id));
 }, true);
 // PREVIEW buttons for the goal FX, the run out and Excalibur: the shop's own button (same class + action as the cellys')
 function pvButtons() {
  if (offPV()) return; const pn = D.getElementById('panel'); if (!pn) return;
  for (const id of PVBTN) for (const b of pn.querySelectorAll('[data-a="lo502buy"][data-v="' + id + '"]')) {
   if (b.closest('.u580src')) continue;
   const host = b.closest('.s6hero, .s6pk, .s6card, .s6item, .spk17') || b.parentNode;
   if (!host || host.querySelector('[data-a="v600cprv"]')) continue;
   const p = D.createElement('button'); p.type = 'button'; p.className = 's6pv600'; p.dataset.a = 'v600cprv'; p.dataset.v = id; p.textContent = 'PREVIEW';
   b.insertAdjacentElement('afterend', p);
  }
 }
 const css664 = D.createElement('style');
 css664.textContent = '.cp600 canvas.pv664{max-width:none;image-rendering:pixelated;border:2px solid #000;background:#0f141c;touch-action:manipulation}';
 D.head.appendChild(css664);
 try { const mo = new MutationObserver(() => { try { pvButtons(); } catch (e) { fail('pvbtn', e); } }); const go = () => mo.observe(D.body, { childList: true, subtree: true }); if (D.body) go(); else D.addEventListener('DOMContentLoaded', go); } catch (e) { fail('pvmo', e); }

 /* ================= HIDDEN UNTIL LIVE (Charlie): items built ahead stay hidden everywhere until he turns them on =========
  * Bug: tut26's NEW IN THE YARD SALE popup (and the YARD SALE '!' badge, from the same list) listed these unreleased items,
  *  and the locker (ALL / STICKS / CELLYS) showed them as locked tiles: both use the game's vis16 rule, which lets b2504 items
  *  through. Rule now, ONLY for items registered as hidden-until-live (window.HIDDEN_UNTIL_LIVE ids, or hul: 1 on the item def;
  *  these v664 items are registered here): while Live-Ops has it off (LIVEOPS.shopOn false) and you don't own it, it is not
  *  visible - not in any NEW list / badge (V17.vis16: tut26 + the crew / pack pickers) and not in the locker (tiles out, the
  *  section's 'x / y' and the 'n / m UNLOCKED' total no longer count it). Every other item (old Live-Ops items switched off
  *  included) behaves exactly as before. Turned on = visible, and NEW at that moment. Kill __rl_no664hide. */
 const offH = () => !!(Wn.__rl_no664hide || Wn.__rl_v124gb);
 const HUL = Wn.HIDDEN_UNTIL_LIVE = Wn.HIDDEN_UNTIL_LIVE || [];
 for (const k in ID) if (HUL.indexOf(ID[k]) < 0) HUL.push(ID[k]);
 const registered = id => { try { if (HUL.indexOf(id) >= 0) return true; const it = V17.BY[id]; return !!(it && it.hul); } catch (e) { return false; } };
 const hiddenNow = id => { try { return registered(id) && !released(id) && !has(id); } catch (e) { return false; } };
 function hookVis() {
  if (!Wn.V17 || typeof V17.vis16 !== 'function' || V17.vis16.__x664h) return;
  const V0 = V17.vis16;
  const V1 = function (it) { const r = V0.apply(this, arguments); try { if (r && !offH() && it && it.id && hiddenNow(it.id)) { LOG.hid = (LOG.hid | 0) + 1; return false; } } catch (e) {} return r; };
  for (const q in V0) try { V1[q] = V0[q]; } catch (e) {} V1.__x664h = 1; V1.__v0 = V0; V17.vis16 = V1;
 }
 hookVis(); setInterval(() => { try { hookVis(); } catch (e) {} }, 1000);
 function hiddenIds() { const a = []; try { for (const id of HUL) if (hiddenNow(id)) a.push(id); for (const it of V17.I) if (it && it.hul && HUL.indexOf(it.id) < 0 && hiddenNow(it.id)) a.push(it.id); } catch (e) {} return a; }
 // locker: the game's own list is built with its internal vis16, so hidden tiles are taken out of the built panel and the
 // counts that included them go down by one each (the section's 'x / y' and the 'n / m UNLOCKED' total)
 const dec = (el, re) => { if (!el) return; const t = el.textContent, m = t.match(re); if (!m) return; el.textContent = t.replace(re, (a, x, y) => x + ' / ' + Math.max(+x, +y - 1)); };
 function lockSweep() {
  if (offH() || SCR() !== 'locker17') return;
  const P = D.getElementById('panel'); if (!P) return;
  for (const id of hiddenIds()) P.querySelectorAll('.c17[data-v="' + id + '"]').forEach(el => {
   try {
    const sec = el.closest('.sec17'), h = sec && sec.querySelector('.sh17');
    if (h) dec(h.querySelector('span') || h, /(\d+)\s*\/\s*(\d+)/);
   } catch (e) { fail('hidecount', e); }
   el.remove(); LOG.lockHid = (LOG.lockHid | 0) + 1;
  });
 }
 // the locker's 'n / m UNLOCKED' total (progress line + bar, and the ALL tab's help line) counted them too: m - hidden
 function totals() {
  if (offH() || SCR() !== 'locker17') return;
  const P = D.getElementById('panel'); if (!P) return;
  if (!hiddenIds().length) return;
  let want = 0; try { want = V17.I.filter(V17.vis16).length; } catch (e) { return; }   // the game's own total (every visible item), hidden ones out
  P.querySelectorAll('.u578prog > span, .det17').forEach(el => {
   if (el.children.length) return;
   const t = el.textContent, m = t.match(/(\d+)\s*\/\s*(\d+)(\s+UNLOCKED)/); if (!m || +m[2] === want) return;
   const a = +m[1], b = Math.max(a, want);
   el.textContent = t.replace(m[0], a + ' / ' + b + m[3]);
   const bar = el.parentNode && el.parentNode.querySelector('.u578bar > i'); if (bar && b > 0) bar.style.width = Math.max(3, Math.min(100, 100 * a / b)) + '%';
  });
 }
 setInterval(() => { try { lockSweep(); totals(); } catch (e) { fail('hide', e); } }, 200);
 try { new MutationObserver(() => { try { lockSweep(); } catch (e) {} }).observe(D.getElementById('panel') || D.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
 try { new MutationObserver(() => { try { totals(); } catch (e) {} }).observe(D.getElementById('panel') || D.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
 // the older build listed these as NEW and marked them seen (tut26 'shop26seen'): a hidden-until-live item is taken off that
 // seen list, so it shows as NEW the day it goes live (same key, nothing new saved; only these registered ids)
 function unseeHidden() {
  if (offH() || !Wn.LIVEOPS || !LIVEOPS.ready || typeof LS === 'undefined') return;
  const s = LS.get('shop26seen', null); if (!Array.isArray(s)) return;
  const hid = new Set(hiddenIds().map(id => 'item:' + id)), t = s.filter(x => !hid.has(x));
  if (t.length !== s.length) { LS.set('shop26seen', t); LOG.unseen = (LOG.unseen | 0) + s.length - t.length; }
 }
 setInterval(() => { try { unseeHidden(); } catch (e) { fail('unsee', e); } }, 5000);

 /* ================= requirements, said everywhere (Dec 13, Charlie: make it much clearer) =================
  * KNIGHTING CEREMONY: NEEDS EXCALIBUR. BULLFIGHT: NEEDS BODIE MASCOT. A red chip on the item card (locker, pickers, packs,
  * the shop's card views: everything V17.cardHtml draws); the shop tiles + the YOU GOT IT pop-up read X664.req(id). */
 const REQ = id => { const it = V17.BY[id]; return it && it.x664 && it.req664 && !offG() ? it.req664 : null; };
 try {
  if (typeof V17.cardHtml === 'function' && !V17.cardHtml.__x664r) {
   const CH0 = V17.cardHtml;
   const CH1 = function (id) { let h = CH0.apply(this, arguments); try { const r = REQ(id); if (r && typeof h === 'string' && h.lastIndexOf('</div>') > 0) { const i = h.lastIndexOf('</div>'); h = h.slice(0, i) + '<div class="rq664">' + r + '</div>' + h.slice(i); } } catch (e) { fail('req', e); } return h; };
   for (const q in CH0) try { CH1[q] = CH0[q]; } catch (e) {} CH1.__x664r = 1; V17.cardHtml = CH1;
  }
 } catch (e) { fail('reqwrap', e); }
 // locker tiles that are not built by cardHtml (built panel): the same chip, added to the tile
 function reqTiles() {
  if (offG()) return; const P = D.getElementById('panel'); if (!P) return;
  for (const id of [ID.KNIGHT, ID.BULL]) P.querySelectorAll('.c17[data-v="' + id + '"]').forEach(el => { if (!el.querySelector('.rq664')) el.insertAdjacentHTML('beforeend', '<div class="rq664">' + REQ(id) + '</div>'); });
 }
 try { new MutationObserver(() => { try { reqTiles(); } catch (e) {} }).observe(D.getElementById('panel') || D.body, { childList: true, subtree: true }); } catch (e) {}
 const cssR = D.createElement('style');
 cssR.textContent = '.rq664{display:block;margin:2px auto 0;padding:1px 3px;background:#ff5a4a;color:#fff;font-size:8px;line-height:1.2;letter-spacing:.3px;text-align:center;box-shadow:0 1px 0 #000;white-space:normal;max-width:100%;word-break:normal}';
 D.head.appendChild(cssR);

 /* ================= shop posters (Dec 13, Charlie: shop banners show the item big) =================
  * Each celly's tile picture = the celly itself at its best moment, painted by the same preview stage (stadium + field +
  * the scene), cropped round the action. Other items = their icon (the tile frames it). SHOPART600.art reads these. */
 const KEYT = { x664surf: [2.6, 274, 90], x664fan: [2.08, 260, 116], x664bull: [2.9, 274, 98], x664stair: [1.05, 276, 96], x664round: [2.6, 296, 98], x664knight: [2.3, 292, 98, 56] };
 const PST = new Map();
 function poster(id) {
  const ck = CK[id], kt = ck && KEYT[ck]; if (!kt || offC()) return null;
  const key = id + '|' + (tidNow() || ''); if (PST.has(key)) return PST.get(key);
  let u = null;
  try {
   const Z = 3, big = D.createElement('canvas'); big.width = VW * Z; big.height = VH * Z; pvCel(big, id, kt[0]);
   const w = kt[3] || 78, h = Math.round(w * 2 / 3), out = D.createElement('canvas'); out.width = w * Z; out.height = h * Z; const x = out.getContext('2d'); x.imageSmoothingEnabled = false;
   const x0 = cl(Math.round(kt[1] - w / 2), 0, VW - w), y0 = cl(Math.round(kt[2] - h / 2), 0, VH - h);
   x.drawImage(big, x0 * Z, y0 * Z, w * Z, h * Z, 0, 0, w * Z, h * Z);
   u = out.toDataURL();
  } catch (e) { fail('poster', e); }
  if (u) PST.set(key, u); return u;
 }
 function hookArt() {
  const A = Wn.SHOPART600; if (!A || typeof A.art !== 'function') return false; if (A.art.__x664) return true;
  const A0 = A.art; A.art = function (id) { try { const u = poster(id); if (u) return u; } catch (e) {} return A0.apply(this, arguments); }; A.art.__x664 = 1; return true;
 }
 if (!hookArt()) { let n = 0; const iv = setInterval(() => { if (hookArt() || ++n > 40) clearInterval(iv); }, 300); }

 Wn.X664 = { poster, req: REQ, LOG, ID, CK, PRICE, SCENE, hiddenNow, registered, icon, masHidden, why, released, fx: () => FX, fxStart, run: () => RUN && { t: RUN.t, n: RUN.A.length }, skip: swFinish, myFx, swarmOn, paintExc, sweep, drawDisco, drawBroken, envOf, pv: () => PV && { id: PV.id }, pvUpgrade: upgrade, pvAt: (cv, id, t) => { if (CK[id]) pvCel(cv, id, t); } };
})();
