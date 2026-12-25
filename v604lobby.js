/* v604lobby.js - Bagga Lax 1.6 B7: the NEW LOBBY (Charlie approved Chucks's mockups lobby_with_play.png,
 *   lobby_with_play_crew_empty.png, play_menu_v2.png).
 * Was: the app opened on a HOME hub (YARD SALE / LOCKER ROOM / PASS ... tiles + a PLAY / SETTINGS / HOW TO PLAY menu);
 *   the locker-room lobby (big player + gear) only showed after PLAY > PLAY REGULAR > QUICK MATCH (or BOX LAX), with a
 *   mode menu on the right and small buttons squeezed round the player.
 * Now: the app opens straight in the lobby (the last one you used: field or box with its snow, else the first mode
 *   you have a team in). Hero on the LEFT with his gear slots, one CREW card slot next to HELMET, a top NAV BAR of
 *   chunky tabs (DIMES, YARD SALE, LOCKER ROOM, PASS, WINTER, WEEKLY, CHIRPS, CLIPS), a big PLAY button (all game modes),
 *   PRACTICE + PLAYMAKER, TEAMS + RATINGS, STATS + EDIT NAMES by the hero, AUTO BEST / ALL OFF / UNIFORM bottom left.
 *   PLAY opens PICK A MODE (colour tiles, one line each) with BACK TO LOBBY; SETTINGS / HOW TO PLAY / TUTORIAL /
 *   FRIENDS / MUTE live on that screen.
 * How (no game.js edits): wraps drawMenu. The old menu still runs every frame into a hidden canvas (all its side
 *   effects - weekly claim pops, migrations, timers - stay exactly as they were; its hit boxes are thrown away), then
 *   the new lobby is drawn with the game's own pieces (lobbyRoom, drawLobbyLeft, V17.drawHome gear slots, V40H tiles'
 *   own handlers, menuBars entries). Every button calls the SAME function the old button called.
 *   The tutorial gate / first-run flow is untouched (old menu draws while tutGate is on).
 * New storage key: rl_lob604 (last lobby: 'quick' | 'season' | 'world' | 'college' | 'box601').
 * Kill switch: window.__rl_no604lobby = true (read every frame; the old menu comes straight back).
 * B8b (Charlie, on device):
 *  - PLAY layout (drawModes605, kill __rl_no605play): ONLINE big on the left (QUICK GAME small under it), PRO / WORLD /
 *    BOX (snow + LIMITED) / COLLEGE big 2x2 in the centre with one-line descriptions, ULTIMATE / FRANCHISE / CAREER small
 *    below, SPECIAL GAMES medium on the right -> its own page: every live special (LIVEOPS, EVT569 theme + timer) and
 *    any other button the old PLAY page grows (auto-added event tiles). Distinct colour + pixel icon per mode. Same
 *    runMode paths as before. Mute moved off the panel edge into the bottom row.
 *  - END SEASON chip removed from the BOX tile (now on the season hubs, v605uiend.js; comes back if that file is off).
 *  - CREW SLOT (kill __rl_no605crew): drawn while a gear tray is open too, and its card face is painted into the canvas
 *    under the DOM copy, so it never blinks out (tray / pop / item pick / DOM rebuild).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.LOB604 || typeof Wn.drawMenu !== 'function') return;
 const LOG = { err: [], frames: 0, modes: 0, runs: [], ctx: null };
 const fail = (w, e) => { if (LOG.err.length < 30) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 200)); };
 const off = () => !!(Wn.__rl_no604lobby || Wn.__rl_v124gb || Wn.__rl_no37m || !Wn.M37 || !Wn.V17 || !Wn.V40H);
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const gate = () => { try { return !!tutGate; } catch (e) { return false; } };
 let SP605 = false;   // B8b: the SPECIAL GAMES page is open (inside PLAY)
 const M = 8;                                          // safe margin each side (8 game px = 17 css px at 852 wide)
 const LOBBY = ['quick', 'season', 'world', 'college', 'box601'];
 // 1.6 B12 (v612lobby.js): extra mode lobbies drawn with this same lobby (FRANCHISE 'fr525', SPECIAL GAMES 'sp612'); never saved as
 // the opening lobby (rl_lob604 keeps the five base pages). Kill: window.__rl_no612lob
 const xLob = p => { try { return !Wn.__rl_no612lob && !!Wn.LOB612 && LOB612.isPage(p); } catch (e) { return false; } };
 const isBase = p => LOBBY.indexOf(p) >= 0;
 const isLobby = p => isBase(p) || xLob(p);
 const hasSeason = () => { try { return !!(season && !(season.phase === 'done' && season.seen)); } catch (e) { return false; } };
 const now = () => performance.now() / 1e3;
 const tNow = () => (typeof menuT === 'number' ? menuT : now());

 /* ---------- lobby context (which lobby the app opens in) ---------- */
 let ctx = null;
 try { const s = LS.get('lob604', null); if (s && isBase(s.ctx)) ctx = s.ctx; } catch (e) {}
 function setCtx(p) { if (!isBase(p) || p === ctx) return; ctx = p; LOG.ctx = p; try { LS.set('lob604', { ctx: p }); } catch (e) {} }
 function hasTeam(p) {
  try { if (p === 'box601') return !!(Wn.BOX601 && BOX601.on() && BOX601.myTeam()); return !!M37.hasTeam(p); } catch (e) { return false; }
 }
 function pickCtx() {
  if (ctx && (ctx !== 'box601' || (Wn.BOX601 && BOX601.on()))) return ctx;
  for (const p of ['quick', 'season', 'box601', 'world', 'college']) if (hasTeam(p)) return p;
  return 'quick';
 }
 function goLobby(p) {
  p = p || pickCtx(); SP605 = false;
  try { if (Wn.V469) V469.page = p === 'box601' ? 'pick' : 'reg'; } catch (e) {}
  if (p === 'box601' && Wn.BOX601 && BOX601.openLobby) { BOX601.openLobby(); if (M37.page !== 'box601') M37.go('quick'); }
  else M37.go(p === 'box601' ? 'quick' : p);
  setCtx(M37.page);
 }

 /* ---------- hidden pass: the old menu, for its side effects only ---------- */
 let dummy = null, HIDN = 0;
 const HID = ['rect', 'text', 'textMini', 'px'], NOOP = function () {};
 function hiddenOld(DM0, self, args) {
  let n0 = 0; try { n0 = uiSpecs.length; } catch (e) {}
  if (!dummy) { const c = D.createElement('canvas'); c.width = 8; c.height = 8; dummy = c.getContext('2d'); }
  const g0 = g; let caught = null;
  const P = HID.map(k => Wn[k]);
  g = dummy; HID.forEach(k => { if (typeof Wn[k] === 'function') Wn[k] = NOOP; });   // nothing of it is seen: skip the pixel work
  try { DM0.apply(self, args); } catch (e) { caught = e; }
  finally {
   g = g0; HID.forEach((k, i) => { Wn[k] = P[i]; });
   try { const sp = uiSpecs.splice(n0); for (const s of sp) { if (/^CHINOS/.test(s.label)) FN.chinos = s.fn; } } catch (e) {}
  }
  if (caught) fail('old', caught);
 }
 const FN = { chinos: null, stats: null };
 // 1.6 B8 v607 (Friday): PLAY ran the hidden old-menu pass EVERY frame (~9 ms at 4x CPU). Same rule as the lobby now: the
 // first frame on the screen, then every 5th frame (its only uses are side effects + the CHINOS hook, kept). Kill: __rl_no607hid
 let HIDM = 0;
 function hidModes(DM0, self, args) {
  let fresh = true; try { fresh = !(now() - (LOG.lastModes || 0) < 250); } catch (e) {}
  if (fresh) HIDM = 0;
  if (HIDM++ % 5 === 0 || Wn.__rl_no607hid || Wn.__rl_lob604full) hiddenOld(DM0, self, args);
 }

 /* ---------- drawing helpers (the game's chunky button: drop, frame, top shine, dark bottom edge, glint) ---------- */
 function glint(x, y, w, h, k) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const sx = x + Math.round(w * k);
  g.fillStyle = 'rgba(255,255,255,.38)'; g.beginPath(); g.moveTo(sx, y); g.lineTo(sx + 6, y); g.lineTo(sx + 6 - h * .5, y + h); g.lineTo(sx - h * .5, y + h); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(sx + 8, y); g.lineTo(sx + 10, y); g.lineTo(sx + 10 - h * .5, y + h); g.lineTo(sx + 8 - h * .5, y + h); g.closePath(); g.fill();
  g.restore();
 }
 function chunk(x, y, w, h, bg, o) {
  o = o || {};
  rect(x, y + 2, w, h, '#000');
  rect(x, y, w, h, '#0b1a20'); rect(x + 1, y + 1, w - 2, h - 2, bg);
  rect(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.55)'); if (h >= 13) rect(x + 1, y + 2, w - 2, 1, 'rgba(255,255,255,.18)');
  rect(x + 1, y + h - 3, w - 2, 2, 'rgba(0,0,0,.25)'); rect(x + 1, y + 1, 2, h - 2, 'rgba(0,0,0,.16)');
  if (!o.flat) glint(x + 1, y + 1, w - 2, h - 3, o.gk != null ? o.gk : .16 + ((x * 7 + y * 3) % 10) / 60);
  px(x + w - 4, y + 2, '#ffffff'); if (h >= 12) { px(x + w - 3, y + 3, 'rgba(255,255,255,.7)'); px(x + w - 5, y + 3, 'rgba(255,255,255,.4)'); }
  if (o.chev) for (let i = 0; i < 3; i++) rect(x + w - 9 + i, y + Math.round(h / 2) - 3 + i, 1, 7 - 2 * i, 'rgba(11,26,32,.55)');
 }
 function fitText(s, cx, y, mw, col) { // scale-1 text, squeezed (never cut) when the box is narrow
  if (textW(s, 1) <= mw) { text(s, cx, y, 1, col, 'center'); return; }
  if (Wn.RK15 && RK15.miniFit) RK15.miniFit(s, cx, y + .5, mw, col, .75); else textMini(s, cx, y + .5, col);
 }
 // 1.6 B12 (Charlie: "if this red square on yard sale means something's new make it an ! mark"): a tab's '!' badge (YARD SALE:
 // free daily pack / stick ready; PASS / WINTER: a reward ready to claim) was drawn as a plain red square. Now a red badge with a
 // white pixel '!', same red / outline / shine as the WEEKLY count badge. Counts stay numbers. Kill: window.__rl_no612bang
 function bang612(x, y) {
  rect(x - 1, y - 1, 9, 11, '#05080b'); rect(x, y, 7, 9, '#ff3b3b'); rect(x, y, 7, 1, 'rgba(255,255,255,.45)');
  rect(x + 3, y + 2, 1, 4, '#ffffff'); rect(x + 3, y + 7, 1, 1, '#ffffff');
 }
 function bang615(x, y) {   // B13: 5 x 7 red badge + outline, white '!' - 1 px clear of the tab's top / bottom, 3 px from its right edge
  rect(x - 1, y - 1, 7, 9, '#05080b'); rect(x, y, 5, 7, '#ff3b3b'); rect(x, y, 5, 1, 'rgba(255,255,255,.45)');
  rect(x + 2, y + 1, 1, 3, '#ffffff'); rect(x + 2, y + 5, 1, 1, '#ffffff');
 }
 function dot(x, y, n) {
  const s = n == null ? '' : String(n), w = s ? Math.max(7, textW(s, 1) + 3) : 5, h = s ? 9 : 5;
  rect(x - 1, y - 1, w + 2, h + 2, '#05080b'); rect(x, y, w, h, '#ff3b3b'); rect(x, y, w, 1, 'rgba(255,255,255,.45)');
  if (s) text(s, x + 2, y + 2, 1, '#ffffff');
 }
 const IC = {
  bolt: ['....###', '...###.', '..###..', '.######', '...###.', '..###..', '.###...', '.##....', '#......'],
  troph: ['#######', '#y#y#y#', '#yyyyy#', '.#yyy#.', '..#y#..', '..#y#..', '.#yyy#.', '#######'],
  globe: ['..###..', '.#w#w#.', '#ww#ww#', '#######', '#ww#ww#', '.#w#w#.', '..###..'],
  flake: ['....#....', '.#..#..#.', '..#.#.#..', '...###...', '#########', '...###...', '..#.#.#..', '.#..#..#.', '....#....'],
  mflake: ['#.#.#', '.###.', '#####', '.###.', '#.#.#'],
  bars: ['.....##', '.....##', '...####', '...####', '.######', '.######', '#######'],
  cap: ['...###...', '.#######.', '#########', '.#.....#.', '.#.....#.', '..#####..'],
  star: ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  coach: ['.###.', '#####', '.###.', '..#..', '#####', '#.#.#', '..#..', '.#.#.'],
  card: ['#####', '#www#', '#w#w#', '#www#', '#####', '#ww.#', '#####'],
  medal: ['#...#', '.#.#.', '..#..', '.###.', '#yyy#', '#yyy#', '.###.'],
  x: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  back: ['..#', '.##', '###', '.##', '..#'],
  flag: ['#######.', '#++#++#.', '#++#++#.', '#######.', '#++#++#.', '#######.', '#.......', '#.......'],
  wifi: ['..#####..', '.#.....#.', '#..###..#', '..#...#..', '....#....', '...###...', '....#....'],
  ring: ['.#####.', '#.....#', '#.###.#', '#.#.#.#', '#.###.#', '#.....#', '.#####.']
 };
 const PAL = { k: '#05080b', w: '#ffffff', r: '#ff4f5e', y: '#ffd23a' };
 function ico(n, x, y, col, fill, k) { k = k || 1; const R = IC[n]; if (!R) return; R.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = row[i]; if (c === '.') continue; const cc = c === '#' ? col : c === '+' ? fill : PAL[c]; if (cc) rect(x + i * k, y + j * k, k, k, cc); } }); }
 const icW = n => IC[n][0].length, icH = n => IC[n].length;
 function btnHit(key, x, y, w, h, fn, label, live) { if (live && typeof fn === 'function') hit(key, x, y, w, h, () => { try { fn(); } catch (e) { fail(key, e); } }, label || key); }
 // run fn with the canvas shifted by dx; its hit boxes move with it
 function shifted(dx, fn) {
  let n0 = 0; try { n0 = uiSpecs.length; } catch (e) {}
  g.save(); g.translate(dx, 0);
  try { fn(); } finally { g.restore(); try { for (let i = n0; i < uiSpecs.length; i++) uiSpecs[i].x += dx; } catch (e) {} }
 }

 /* ---------- nav bar ---------- */
 let TILC = null, TILT = 0, TILK = '';
 function tiles() {
  const k = M37.page + '|' + W + '|' + H;
  if (TILC && TILK === k && now() - TILT < .35) return TILC;
  const out = tiles0(); TILC = out; TILT = now(); TILK = k; return out;
 }
 function tiles0() {
  const out = {};
  const p0 = M37.page, v0 = Wn.V469 ? V469.page : null; M37.page = 'home';   // the HOME hub's own tiles (same handlers, badges and labels)
  try { for (const r of V40H.layout(Math.round(W * .6))) for (const b of r) if (b && b.key && typeof b.fn === 'function') out[b.key] = b; } catch (e) { fail('tiles', e); }
  finally { M37.page = p0; if (Wn.V469 && v0 != null) V469.page = v0; }
  return out;
 }
 function dimes(x, live) {
  let n = 0; try { n = V17.ST().chinos | 0; } catch (e) {}
  const cw = textW(String(n)) + 32;
  rect(x, 3, cw, 11, '#000'); rect(x, 2, cw, 11, '#14222c'); rect(x, 2, cw, 1, '#ffcc33');
  try { V39C.coin(x + 2, 4); } catch (e) { rect(x + 3, 5, 6, 6, '#ffcc33'); }
  text(String(n), x + 12, 5, 1, '#ffe14d'); textMini('DIMES', x + 12 + textW(String(n)) + 13, 5.5, '#cfe');
  btnHit('LOB604 DIMES', x - 1, 1, cw + 2, 14, () => openChinos(), 'CHINOS ' + n, live);
  return cw;
 }
 function openChinos() {
  if (FN.chinos) return FN.chinos();
  try { V17.openShop(); } catch (e) {}
 }
 function bubble(x, y, w, h, c) {
  rect(x + 1, y + 2, w - 2, h, '#000'); rect(x, y + 3, w, h - 2, '#000');
  rect(x + 1, y, w - 2, h, c); rect(x, y + 1, w, h - 2, c);
  rect(x + 1, y, w - 2, 1, 'rgba(255,255,255,.45)'); rect(x + 1, y + h - 2, w - 2, 2, 'rgba(0,0,0,.18)'); rect(x, y + 1, 2, h - 2, 'rgba(0,0,0,.22)');
  glint(x + 1, y + 1, w - 2, h - 3, .55); px(x + w - 4, y + 2, '#ffffff');
  rect(x + 4, y + h, 4, 1, c); rect(x + 4, y + h + 1, 2, 1, c); rect(x + 8, y + h, 1, 1, '#000'); rect(x + 6, y + h + 1, 1, 1, '#000'); rect(x + 4, y + h + 2, 2, 1, '#000');
 }
 let NBC = null, NBK = '';
 function navBar(live) {
  // static nav bar: drawn once into an offscreen canvas, re-drawn only when its look changes (dimes, badges, size); hits are registered every frame
  let key = '', c0 = null, gm = null;
  try {
   const TL = tiles(); key = W + 'x' + H + '|' + (typeof cv !== 'undefined' ? cv.width + 'x' + cv.height : '') + '|' + (V17.ST().chinos | 0) + '|' + Object.keys(TL).map(k => k + ':' + (TL[k] && TL[k].badge)).join(',');
   gm = g.getTransform(); key += '|' + gm.a + ',' + gm.d + ',' + gm.e + ',' + gm.f;
  } catch (e) { key = ''; }
  if (!key || Wn.__rl_lob604nocache) return navBar0(live);
  if (NBC && NBK === key) {          // hits only: pixel calls are no-ops, then blit the saved bar
   const g0 = g, P = HID.map(k => Wn[k]);
   g = dummy || (dummy = D.createElement('canvas').getContext('2d')); HID.forEach(k => { if (typeof Wn[k] === 'function') Wn[k] = NOOP; });
   try { navBar0(live); } finally { g = g0; HID.forEach((k, i) => { Wn[k] = P[i]; }); }
   g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(NBC, 0, 0); g.restore();
   try { V39C.coin(M + 2, 4); } catch (e) {}      // the spinning dimes coin stays live
   return;
  }
  try {
   const hpx = Math.min(cv.height, Math.ceil(19 * gm.d + Math.abs(gm.f)));
   const oc = D.createElement('canvas'); oc.width = cv.width; oc.height = hpx;
   const og = oc.getContext('2d'); og.imageSmoothingEnabled = false; og.setTransform(gm);
   const g0 = g, coin0 = Wn.V39C && V39C.coin; g = og;
   try { if (coin0) V39C.coin = NOOP; navBar0(live); } finally { g = g0; if (coin0) V39C.coin = coin0; }
   NBC = oc; NBK = key;
   g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(oc, 0, 0); g.restore();
   try { V39C.coin(M + 2, 4); } catch (e) {}
  } catch (e) { fail('navcache', e); NBC = null; NBK = ''; }
 }
 function navBar0(live) {
  rect(0, 0, W, 15, '#05080b'); rect(0, 15, W, 1, '#22323c');
  const x0 = M, cw = dimes(x0, live), TL = tiles();
  const TB = [];
  const add = (key, lab, bg, o) => { const e = TL[key]; if (e) TB.push(Object.assign({ e: e, lab: lab, bg: bg }, o || {})); };
  add('SHOP', 'YARD SALE', '#7dff7a');
  add('LOCKER ROOM', 'LOCKER ROOM', '#8fe3f0');
  add('PASS', 'PASS', '#ffd23a');
  add('WINTER PASS', 'WINTER', '#8fffb0', { snow: 1 });
  add('WEEKLY', 'WEEKLY', '#b9a8ff');
  add('CHIRP LOADOUT', 'CHIRPS', '#fff3dc', { bub: 1 });
  add('CLIPS', 'CLIPS', '#ff5ad2', { clap: 1 });
  TB.push({ e: { key: 'HELP', label: 'HELP', fn: openHelp }, lab: '?', bg: '#ffe14d', help: 1 });
  const badge = e => { const b = e.badge; if (b == null || b === '' || b === false) return null; return /^\d+$/.test(String(b)) ? String(b) : 'dot'; };
  const pad615 = !Wn.__rl_no615bang && !Wn.__rl_no612bang;   // B13 (QA): the '!' badge sat tight on the tab edges - smaller badge, 2 px inside
  const nat = t => t.help ? 13 : textW(t.lab, 1) + 8 + (badge(t.e) ? (badge(t.e) === 'dot' ? (pad615 ? 10 : 7) : 9) : 0) + (t.clap ? 12 : 0);
  const gap = 3, xs = x0 + cw + 5, avail = W - M - xs;
  let ws = TB.map(nat); const tot = ws.reduce((a, b) => a + b, 0) + gap * (TB.length - 1);
  if (tot <= avail) { const nw = TB.filter(t => !t.help).length, ex = Math.floor((avail - tot) / Math.max(1, nw)); ws = ws.map((w, i) => TB[i].help ? w : w + ex); }
  else { const hw = TB.some(t => t.help) ? 13 : 0, k = (avail - hw - gap * (TB.length - 1)) / (tot - hw - gap * (TB.length - 1)); ws = ws.map((w, i) => TB[i].help ? w : Math.floor(w * k)); }
  let x = xs;
  TB.forEach((t, i) => {
   const w = ws[i], b = badge(t.e), bw = b ? (b === 'dot' ? (pad615 ? 10 : 7) : 9) : 0;
   if (t.bub) bubble(x, 2, w, 10, t.bg); else chunk(x, 2, w, 11, t.bg);
   if (t.snow) { rect(x, 2, w, 2, '#ffffff'); px(x + 4, 4, '#ffffff'); px(x + w - 6, 4, '#ffffff'); }
   let tx0 = x, tw = w - bw;
   if (t.clap) { try { V40H.icon('clapper', x + 4, 3, 1); } catch (e) {} tx0 = x + 12; tw = w - 12 - bw; }
   if (t.help) text('?', x + w / 2 + 1, 5, 1, '#0b1a20', 'center'); else fitText(t.lab, tx0 + tw / 2 + 1, t.bub ? 4 : 5, tw - 5, '#0b1a20');
   if (b === 'dot') { if (Wn.__rl_no612bang) dot(x + w - 7, 4); else if (pad615) bang615(x + w - 10, 4); else bang612(x + w - 8, 3); } else if (b) dot(x + w - 9, 3, b);
   btnHit('LOB604 TAB ' + t.e.key, x, 0, w, 16, t.e.fn, t.e.label || t.lab, live);
   x += w + gap;
  });
 }

 /* ---------- old lobby pieces, re-placed ---------- */
 let ON = false, LW = 0, nameShrink = null;
 function patchOnce() {
  if (patchOnce.done) return; patchOnce.done = 1;
  const r0 = Wn.rect, t0 = Wn.text, s0 = Wn.sa2403Dy, p0 = Wn.pen32;
  if (typeof r0 === 'function') Wn.rect = function (x, y, w, h, c) {
   if (ON && y === 15 && h === 9 && c === 'rgba(5,10,14,.6)') { const a = Array.prototype.slice.call(arguments); a[1] = 19; return r0.apply(this, a); } // uniform plate under the nav bar
   if (ON && y === 3 && h === 10 && c === '#05080b') return;   // team sign: the right panel shows the team now
   return r0.apply(this, arguments);
  };
  if (typeof t0 === 'function') Wn.text = function (s, x, y, sc, c, al) {
   if (ON && al === 'center' && sc === 1 && (y === 17) && Math.abs(x - Math.round(x)) < 1 && c === '#ffd23a') { const a = Array.prototype.slice.call(arguments); a[2] = 21; return t0.apply(this, a); }
   if (ON && al === 'center' && sc === 1 && y === 5) return;     // team sign text
   if (ON && y === 147 && sc === 2 && al === 'center' && typeof s === 'string' && textW(s, 2) > nameMax()) { nameShrink = s; const a = Array.prototype.slice.call(arguments); a[3] = 1; a[2] = 149; const nw = textW(s, 1); r0(Math.round(x - nw / 2 - 3), 147, nw + 6, 9, 'rgba(0,0,0,.55)'); return t0.apply(this, a); }
   return t0.apply(this, arguments);
  };
  if (typeof s0 === 'function') Wn.sa2403Dy = function (y, hh) { if (ON && y === 158 && hh === 15) return 1; return s0.apply(this, arguments); };
  if (typeof p0 === 'function') Wn.pen32 = function (x, y, sc, pid) {
   if (ON && nameShrink && sc === 2) { const a = Array.prototype.slice.call(arguments); a[0] = Math.round(LW * .48) + Math.ceil(textW(nameShrink, 1) / 2) + 3; a[2] = 1; a[1] = 149; return p0.apply(this, a); }
   return p0.apply(this, arguments);
  };
  const b0 = Wn.button;
  if (typeof b0 === 'function') Wn.button = function (label, x, y, w, h, fn) { if (ON && label === 'STATS') { FN.stats = fn; return; } return b0.apply(this, arguments); };
 }
 let GEO = null;
 const nameMax = () => GEO ? GEO.nameMax : 999;
 function geo() {
  const LL = Math.max(184, Math.min(222, Math.round(W * .567))), hx = Math.round(LL * .48), RX = LL + 6, rw = W - M - 2 - RX;
  const lw = W < 360 ? 52 : 60, gdx = 5, Lg = LL - 11;
  const statsX = hx + 44, statsW = Math.min(50, Lg - 23 + gdx - 2 - statsX + 24);
  return { LL: LL, hx: hx, RX: RX, rw: rw, lw: lw, gdx: gdx, Lg: Lg, statsX: statsX, statsW: Math.max(40, statsW), nameMax: Math.max(40, 2 * Math.min(hx - (M + lw + 2), statsX - 2 - hx)) };
 }
 function lobbyKitNow(st) { try { return Wn.UNI21 && UNI21.on() && !st.locked && st.tid ? UNI21.heroKit(0, st.tid) : lobbyKit(st.tid); } catch (e) { return lobbyKit(st.tid); } }
 function trophyIds() {
  try { const ST = V17.ST(); return ['trophy_pro', 'trophy_globe', 'trophy_online', 'trophy_tbowl570', 'trophy_vets489'].filter(id => ST.trophies[id] && V17.BY[id]); } catch (e) { return []; }
 }
 function trophy(id, x, y, s) {
  const c = V17.icon(id); if (!c) return;
  rect(x + 4, y + s - 1, s - 8, 2, 'rgba(0,0,0,.35)');
  if (id === 'trophy_vets489') { rect(x + Math.round(s * .3), y + s - 4, Math.round(s * .4), 3, '#6b4423'); rect(x + Math.round(s * .3), y + s - 4, Math.round(s * .4), 1, '#8a5a30'); }
  try { g.drawImage(c, x, y, s, s); } catch (e) {}
 }
 const shelf612 = () => { try { return !Wn.__rl_no612shelf && !!Wn.SHELF612; } catch (e) { return false; } };   // 1.6 B12: every trophy on the right shelf
 function drawTrophies(G0) {
  if (shelf612()) return [];
  const won = trophyIds(); if (!won.length) return [];
  const x0 = G0.hx + 36, x1 = G0.LL - 2, s = 18, st = s + 2;
  const fit = Math.max(0, Math.min(3, Math.floor((x1 - x0 + 2) / st)));
  const floor = won.slice(0, fit);
  floor.forEach((id, i) => trophy(id, x0 + i * st, 139 - s, s));
  return won.slice(fit);
 }
 const sure = {};
 function armBtn(key, x, y, w, h, bg, lab, fn, live, sc) {
  const a = sure[key] && now() - sure[key] < 3;
  chunk(x, y, w, h, a ? '#ffd23a' : bg);
  rect(x + 1, y + h - 2, w - 2, 2, 'rgba(0,0,0,.25)');
  const s = a ? 'SURE?' : lab;
  if (sc === 2 && textW(s, 2) <= w - 6) text(s, x + w / 2 + 1, y + Math.round((h - 10) / 2), 2, '#0b1a20', 'center');
  else fitText(s, x + w / 2 + 1, y + Math.round((h - 5) / 2), w - 6, '#0b1a20');
  btnHit('LOB604 ' + key, x, y, w, h + 2, () => {
   if (!fn) return;
   if (fn.direct) return fn();
   if (!sure[key] || now() - sure[key] >= 3) { sure[key] = now(); return; }
   sure[key] = 0; fn();
  }, lab, live);
 }
 function toast(s, c) { try { V17.toast(s, c); } catch (e) {} }
 function autoBest() { const G = Wn.V581G; if (!G || !G.autoBest) return; const n = G.autoBest(G.lobbyNow()); toast(n >= 0 ? 'AUTO BEST: ' + n + ' ITEMS ON' : 'PICK A TEAM FIRST', n >= 0 ? '#7dff7a' : '#ff9a8a'); try { panelDirty(); } catch (e) {} }
 function allOff() { const G = Wn.V581G; if (!G || !G.offTeam) return; const n = G.offTeam(G.lobbyNow()); toast(n >= 0 ? n + ' ITEMS BACK IN THE LOCKER' : 'PICK A TEAM FIRST', n >= 0 ? '#c9d6d9' : '#ff9a8a'); try { panelDirty(); } catch (e) {} }
 function openUnis() { try { if (Wn.B590 && B590.openUnis) return B590.openUnis(); } catch (e) {} try { V17.openLocker(); } catch (e) {} }

 /* ---------- crew card slot (one crew member, all modes) ---------- */
 const CREW = { el: null, key: '', at: 0, css: false };
 function crewId() {
  try { const ST = V17.ST(); for (const [k] of V17.CREW_SLOTS) { const id = ST.crew[k]; if (id && V17.BY[id] && (ST.inv[id] | 0) > 0) return id; } } catch (e) {}
  return null;
 }
 function copyCss() {
  if (CREW.css) return; CREW.css = true;
  try { const out = []; for (const sh of D.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules) if (r.selectorText && r.selectorText.indexOf('#panel') >= 0 && /c17|gfa16|gfl16|v22|lg23|r[0-3]\b/.test(r.selectorText)) out.push(r.cssText.split('#panel').join('.lob604c')); }
   const st = D.createElement('style'); st.textContent = out.join('\n') + '\n.lob604c{font:bold 11px/1.25 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.3px;text-transform:uppercase;color:#e8f4f6}' +
    '#lob604crew{position:fixed;z-index:6;pointer-events:none;display:none}#lob604crew .c{transform-origin:0 0;position:absolute;left:0;top:0}' +
    'body.lob604on #g581lobby{display:none!important}' +
    '#lob604pick{position:fixed;inset:0;z-index:40;background:rgba(5,8,11,.92);display:none;flex-direction:column;align-items:center;padding:12px 16px;box-sizing:border-box;overflow:auto;touch-action:manipulation}' +
    '#lob604pick .hd{display:flex;gap:8px;align-items:center;width:100%;max-width:760px;margin-bottom:8px;color:#ffe14d;font-size:13px}#lob604pick .hd .t{flex:1}' +
    '#lob604pick .hd small{display:block;color:#9fb8c4;font-size:9px;margin-top:2px}' +
    '#lob604pick .b{font:bold 10px ui-monospace,Menlo,monospace;text-transform:uppercase;color:#0b1a20;border:2px solid #0b1a20;box-shadow:0 2px 0 #000;padding:5px 8px;cursor:pointer}' +
    '#lob604pick .grid{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:760px}' +
    '#lob604pick .grid button{background:none;padding:3px;cursor:pointer;border:0;outline:0;font:inherit;color:inherit}#lob604pick .grid button.on{outline:3px solid #7dff7a}' +
    '#lob604pick .none{color:#9fb8c4;font-size:11px;margin:20px}';
   try { const pn = D.getElementById('panel'); if (pn) { const pf = getComputedStyle(pn); st.textContent += '\n.lob604c{font-family:' + pf.fontFamily + ';letter-spacing:' + pf.letterSpacing + '}'; } } catch (e) {}
   D.head.appendChild(st); } catch (e) { fail('css', e); }
 }
 function crewSlot(x, y, w, h, live) {
  const id = crewId();
  if (!id) {
   rect(x - 1, y - 1, w + 2, h + 2, '#0b141a'); rect(x, y, w, h, 'rgba(0,0,0,.45)');
   for (let i = 0; i < w; i += 3) { rect(x + i, y, 2, 1, '#2c4452'); rect(x + i, y + h - 1, 2, 1, '#2c4452'); }
   for (let j = 0; j < h; j += 3) { rect(x, y + j, 1, 2, '#2c4452'); rect(x + w - 1, y + j, 1, 2, '#2c4452'); }
   text('+', x + w / 2 + 1, y + 11, 2, '#9fb8c4', 'center'); text('CREW', x + w / 2 + 1, y + 26, 1, '#9fb8c4', 'center');
  } else { rect(x - 1, y - 1, w + 2, h + 2, '#05080b'); crewPaint(id, x, y, w, h); }
  btnHit('LOB604 CREW', x - 2, y - 1, w + 4, h + 2, openCrewPick, 'CREW', live);
  CREW.want = { id: id, x: x, y: y, w: w, h: h };
 }
 // B8b (kill __rl_no605crew): the crew card is also painted into the canvas under its DOM copy, from the card's own face
 // image, so the slot never goes blank: not while a gear slot pop / item tray / card is up (the DOM copy hides then, it
 // would sit on top of them) and not for the frames the DOM copy is rebuilt or re-decoded.
 const CPAINT = { src: '', img: null, id: '' };
 function crewPaint(id, x, y, w, h) {
  if (Wn.__rl_no605crew) return;
  try {
   const im = CREW.el && CREW.el.querySelector('img.k604i');
   if (im && im.src && im.src !== CPAINT.src && (im.complete || CPAINT.id !== id)) { const n = new Image(); n.src = im.src; CPAINT.src = im.src; CPAINT.img = n; CPAINT.id = id; }
   const I = CPAINT.img; if (!I || CPAINT.id !== id || !I.complete || !I.naturalWidth) return;
   const k = Math.min(h / I.naturalHeight, w / I.naturalWidth), dw = I.naturalWidth * k, dh = I.naturalHeight * k;
   g.drawImage(I, x + (w - dw) / 2, Wn.__rl_no612crew ? y : y + Math.floor((h - dh) / 2), dw, dh);   // B12: centred (it is the only copy now)
   CPAINT.last = LOG.frames;
  } catch (e) { fail('crewPaint', e); }
 }
 function placeCrew(show) {
  copyCss();
  if (!CREW.el) { CREW.el = D.createElement('div'); CREW.el.id = 'lob604crew'; CREW.el.className = 'lob604c'; D.body.appendChild(CREW.el); }
  const el = CREW.el, w = CREW.want;
  if (!show || !w || !w.id) { if (el.style.display !== 'none') el.style.display = 'none'; CREW.key = ''; return; }
  const cv = D.getElementById('game') || D.querySelector('canvas'); if (!cv) return;
  const b = cv.getBoundingClientRect(), s = b.width / W;
  const left = Math.round(b.left + w.x * s) + 'px', top = Math.round(b.top + w.y * s) + 'px';
  if (el.style.left !== left) el.style.left = left; if (el.style.top !== top) el.style.top = top;
  el.style.display = 'block';
  const key = w.id + '|' + Math.round(b.width);
  if (key === CREW.key) return; CREW.key = key;
  try { el.innerHTML = '<div class="c">' + V17.cardHtml(w.id, {}) + '</div>'; } catch (e) { fail('crewHtml', e); el.innerHTML = ''; return; }
  const n = el.querySelector('.c'), card = n && n.firstElementChild; if (!card) return;
  const r = card.getBoundingClientRect(); if (!r.height) { CREW.key = ''; return; }
  const k = Math.min((w.h * s) / r.height, (w.w * s) / r.width);
  n.style.transform = 'scale(' + k + ')';
  n.style.left = Math.round((w.w * s - r.width * k) / 2) + 'px';
 }
 setInterval(() => { try { if (CREW.el && now() - CREW.at > .2) placeCrew(false); if (now() - LOG.lastLobby > .3) D.body.classList.remove('lob604on'); } catch (e) {} }, 150);
 LOG.lastLobby = 0;
 let pickEl = null;
 function openCrewPick() {
  copyCss();
  try {
   const ST = V17.ST(), cur = crewId();
   const own = V17.I.filter(it => it.crew && (ST.inv[it.id] | 0) > 0).sort((a, b) => (b.rar - a.rar) || (V17.CREW_SLOTS.findIndex(s => s[0] === a.crew) - V17.CREW_SLOTS.findIndex(s => s[0] === b.crew)));
   if (!pickEl) {
    pickEl = D.createElement('div'); pickEl.id = 'lob604pick'; pickEl.className = 'lob604c'; D.body.appendChild(pickEl);
    pickEl.addEventListener('click', e => {
     const b = e.target.closest('[data-c604]'); if (!b) return; e.preventDefault(); e.stopPropagation();
     const v = b.getAttribute('data-c604');
     try { if (Wn.SFX && SFX.tap) SFX.tap(); } catch (x) {}
     if (v === 'x') { pickEl.style.display = 'none'; return; }
     if (v === 'info') { pickEl.style.display = 'none'; try { V17.openCrew(); } catch (x) {} return; }
     if (v === 'none') { try { for (const [k] of V17.CREW_SLOTS) if (V17.ST().crew[k]) PANEL_ACT.v17cdel(k); } catch (x) { fail('crewNone', x); } pickEl.style.display = 'none'; CREW.key = ''; return; }
     try { if (Wn.CREW604 && CREW604.hire) CREW604.hire(v); else PANEL_ACT.v17chire(v); } catch (x) { fail('crewHire', x); }
     pickEl.style.display = 'none'; CREW.key = '';
    });
    ['pointerdown', 'touchstart', 'mousedown'].forEach(t => pickEl.addEventListener(t, e => e.stopPropagation(), { passive: true }));
   }
   const cards = own.map(it => '<button type="button" data-c604="' + it.id + '" class="' + (it.id === cur ? 'on' : '') + '" aria-label="' + it.n + '">' + V17.cardHtml(it.id, {}) + '</button>').join('');
   pickEl.innerHTML = '<div class="hd"><div class="t">PICK YOUR CREW<small>ONE CREW MEMBER AT A TIME, IN EVERY MODE. TAP ONE TO MAKE HIM YOUR CREW.</small></div>' +
    '<button type="button" class="b" data-c604="info" style="background:#ff9a4a">CREW INFO</button>' +
    (cur ? '<button type="button" class="b" data-c604="none" style="background:#c9d6d9">NO CREW</button>' : '') +
    '<button type="button" class="b" data-c604="x" style="background:#c9d6d9" aria-label="CLOSE">X</button></div>' +
    (own.length ? '<div class="grid">' + cards + '</div>' : '<div class="none">NO CREW CARDS YET - FIND THEM IN YARD SALE PACKS AND THE PASS</div>');
   pickEl.style.display = 'flex';
  } catch (e) { fail('crewPick', e); try { V17.openCrew(); } catch (x) {} }
 }
 const pickOpen = () => !!(pickEl && pickEl.style.display === 'flex');

 /* ---------- HELP page (the '?' tab): tutorial replay, controls, modes, support, back ---------- */
 let helpEl = null;
 const helpOpen = () => !!(helpEl && helpEl.style.display === 'flex');
 const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 function openLink(p) { try { if (Wn.RL41 && RL41.link) return RL41.link(p); } catch (e) {} try { Wn.open(p, '_blank'); } catch (e) {} }
 function openHelp() {
  copyCss();
  try {
   if (!helpEl) {
    helpEl = D.createElement('div'); helpEl.id = 'lob604help'; helpEl.className = 'lob604c'; D.body.appendChild(helpEl);
    const st = D.createElement('style');
    st.textContent = '#lob604help{position:fixed;inset:0;z-index:40;background:#0b141a;display:none;flex-direction:column;box-sizing:border-box;padding:8px max(16px,env(safe-area-inset-right)) 8px max(16px,env(safe-area-inset-left));touch-action:manipulation;color:#cfe;text-transform:uppercase}' +
     '#lob604help .top{display:flex;gap:8px;align-items:center;flex:0 0 auto;margin-bottom:6px}#lob604help .top .t{flex:1;color:#ffe14d;font-size:18px;text-shadow:2px 2px 0 #000}' +
     '#lob604help .b{font:inherit;font-size:11px;text-transform:uppercase;color:#0b1a20;border:2px solid #0b1a20;box-shadow:0 2px 0 #000,inset 0 1px 0 rgba(255,255,255,.55);padding:6px 10px;cursor:pointer;white-space:nowrap}' +
     '#lob604help .body{flex:1 1 auto;overflow:auto;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:10px;align-content:start}' +
     '#lob604help .tut{grid-column:1/-1;display:flex;gap:10px;align-items:center}#lob604help .tut .b{font-size:16px;padding:10px 18px;background:#7dff7a}#lob604help .tut small{color:#9fb8c4;font-size:10px;line-height:1.3}' +
     '#lob604help h3{margin:0 0 4px;color:#ffe14d;font-size:12px;font-weight:bold}#lob604help .box{background:#14222c;border-top:2px solid #2cc4dc;padding:6px 8px;box-shadow:0 2px 0 #000}' +
     '#lob604help ul{margin:0;padding:0;list-style:none}#lob604help li{font-size:10px;line-height:1.35;margin:0 0 4px}#lob604help li b{color:#ffe14d}';
    D.head.appendChild(st);
    helpEl.addEventListener('click', e => {
     const b = e.target.closest('[data-h604]'); if (!b) return; e.preventDefault(); e.stopPropagation();
     try { if (Wn.SFX && SFX.tap) SFX.tap(); } catch (x) {}
     const v = b.getAttribute('data-h604'); helpEl.style.display = 'none';
     if (v === 'tut') { try { startTutorial(); } catch (x) { fail('tut', x); } }        // replays the tutorial; progress and saves are untouched
     else if (v === 'how') { try { screen = 'help'; } catch (x) {} }
     else if (v === 'sup') openLink('support.html');
    });
    ['pointerdown', 'touchstart', 'mousedown'].forEach(t => helpEl.addEventListener(t, e => e.stopPropagation(), { passive: true }));
   }
   let ctl = []; try { ctl = (typeof TUT !== 'undefined' ? TUT : []).filter(r => r && r[0] && r[1]).slice(0, 12); } catch (e) {}
   const modes = MODES.map(m => '<li><b>' + escH(m.lab) + '</b> - ' + escH(m.d) + '</li>').join('') + '<li><b>PRACTICE</b> - DRILLS WITH GHOSTS. NO CLOCK, NO SCORE.</li><li><b>PLAYMAKER</b> - DRAW YOUR OWN PLAYS, THEN RUN THEM.</li>';
   helpEl.innerHTML = '<div class="top"><div class="t">HELP</div>' +
    '<button type="button" class="b" data-h604="sup" style="background:#8fe3f0">CONTACT / SUPPORT</button>' +
    '<button type="button" class="b" data-h604="back" style="background:#c9d6d9" aria-label="BACK TO LOBBY">BACK</button></div>' +
    '<div class="body"><div class="tut"><button type="button" class="b" data-h604="tut">&#9654; TUTORIAL</button><small>PLAY THE TUTORIAL AGAIN FROM THE START.<br>YOUR TEAMS, ITEMS AND PROGRESS STAY EXACTLY AS THEY ARE.</small></div>' +
    '<div class="box"><h3>HOW TO PLAY</h3><ul>' + ctl.map(r => '<li><b>' + escH(r[0]) + '</b> - ' + escH(r[1]) + '</li>').join('') + '</ul>' +
    '<button type="button" class="b" data-h604="how" style="background:#ffd23a;margin-top:4px">FULL HOW TO PLAY</button></div>' +
    '<div class="box" style="border-top-color:#ff5fd2"><h3>GAME MODES</h3><ul>' + modes + '</ul></div></div>';
   helpEl.style.display = 'flex';
   try { const b = helpEl.querySelector('.body'); if (b) b.scrollTop = 0; } catch (e) {}
  } catch (e) { fail('help', e); }
 }

 /* ---------- the lobby ---------- */
 function ctxBars() {
  try { return menuBars(hasSeason()).flat().filter(Boolean); } catch (e) { fail('bars', e); return []; }
 }
 const findE = (L, re) => L.find(e => e && re.test(String(e.label))) || null;
 function teamTitle(st) {
  try { if (st.locked || !st.tid) return null; const t = T(st.tid); return ((t.city || '') + ' ' + (t.name || '')).trim(); } catch (e) { return null; }
 }
 function drawLobby(DM0, self, args) {
  // the hidden old-menu pass is only for its side effects (claim pops, migrations): every 5th frame is plenty (perf)
  if (HIDN++ % 5 === 0 || Wn.__rl_lob604full) hiddenOld(DM0, self, args);
  LOG.frames++; LOG.lastLobby = now(); CREW.at = now();
  D.body.classList.add('lob604on');
  setCtx(M37.page);
  patchOnce();
  const G0 = GEO = geo(), { LL, hx, RX, rw, lw, gdx, Lg } = G0;
  let card = false, ask = false, tray = false, pop = false;
  try { card = !!lobby.card; } catch (e) {}
  try { ask = !!ASK22 || !!tutAsk; } catch (e) {}
  try { tray = !!(V17.tray && V17.tray()); pop = !!V17.modal(); } catch (e) {}
  const modal = card || ask || pop || pickOpen() || helpOpen(), live = !modal;
  const st = lobbyState(), t = tNow();
  bgStripes();
  try { lobbyRoom(W, lobbyKitNow(st), st.locked, t); } catch (e) { fail('room', e); }
  // left: room again + sitters + hero + arrows + name + number tag (STATS moved, team sign off, uniform plate lowered)
  let cl0; try { cl0 = lobby.cload2402; lobby.cload2402 = { x: -300, y: -300, w: 44, h: 11 }; } catch (e) {}
  ON = true; LW = LL; nameShrink = null;
  let n0 = 0; try { n0 = uiSpecs.length; } catch (e) {}
  try { drawLobbyLeft(LL, live && !tray); } catch (e) { fail('left', e); } finally { ON = false; try { lobby.cload2402 = cl0; } catch (e) {} }
  try { // the player / jersey arrows' touch areas stop at the gear columns (the slots moved in 5 px for the notch margin)
   const lo = M + 21, hi = Lg - 23 + gdx - 1;
   for (let i = n0; i < uiSpecs.length; i++) { const s = uiSpecs[i]; if (!/\|(LOBBY|UNI L) (PREV|NEXT)$/.test(s.key)) continue; if (s.x < lo) { s.w -= lo - s.x; s.x = lo; } if (s.x + s.w > hi) s.w = hi - s.x; }
  } catch (e) {}
  try { if (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) { g.save(); g.globalAlpha = .8; for (let i = 0; i < 18; i++) { const x = LL + (i * 41.7 + Math.sin(t * .7 + i) * 4) % (W - LL), y = 16 + (i * 23.1 + t * (6 + i % 4 * 2)) % (H - 16); px(Math.round(x), Math.round(y), '#ffffff'); } g.restore(); } } catch (e) {}
  const shelf = drawTrophies(G0);
  const showLeft = !tray;
  if (showLeft) {
   // bottom left: AUTO BEST + ALL OFF stacked on UNIFORM
   const by = 121;
   armBtn('AUTO BEST', M, by, lw, 14, '#7dff7a', 'AUTO BEST', autoBest, live);
   armBtn('ALL OFF', M, by + 18, lw, 14, '#c9d6d9', 'ALL OFF', allOff, live);
   const uf = openUnis; uf.direct = 1;
   armBtn('UNIFORM', M, by + 36, lw, 15, '#ffd23a', 'UNIFORM', uf, live, 2);
   // STATS (yellow) + EDIT NAMES (lavender) right of the hero
   const sx = G0.statsX, sw = G0.statsW;
   const statsFn = () => { if (FN.stats) return FN.stats(); try { lobby.card = st.locked ? { kind: 'locked' } : { kind: 'stats', pid: st.pid }; } catch (e) {} }; statsFn.direct = 1;
   armBtn('STATS', sx, 142, sw, 13, st.locked ? '#7d848b' : '#ffd23a', 'STATS', statsFn, live);
   if (Wn.ED31 && ED31.open && !Wn.__rl_no32ed) { const ef = () => ED31.open(); ef.direct = 1; armBtn('EDIT NAMES', sx, 160, sw, 13, window.PRO749 && PRO749.nameCol ? PRO749.nameCol() : '#b9a8ff', 'EDIT NAMES', ef, live); }
   // the crew slot, right of HELMET (HELMET slot: x 8..28, y 17..34)
   crewSlot(M + 23 + 4, 18, 23, 38, live);
  } else if (!Wn.__rl_no605crew) crewSlot(M + 23 + 4, 18, 23, 38, false);   // B8b: the crew slot stays while a gear tray is open
  else CREW.want = null;
  // right panel
  rect(RX - 4, 17, rw + 8, H - 17, 'rgba(5,8,11,.62)');
  const title = teamTitle(st) || (st.locked ? 'NO TEAM YET' : '');
  if (title) { if (textW(title, 2) <= rw) text(title, RX + rw / 2, 22, 2, st.locked ? '#aab3ba' : '#ffe14d', 'center', '#000'); else fitText(title, RX + rw / 2, 24, rw, st.locked ? '#aab3ba' : '#ffe14d'); }
  const py = 44, ph = 52;
  rect(RX - 2, py - 2, rw + 4, ph + 6, '#ffd23a'); rect(RX - 1, py - 1, rw + 2, ph + 4, '#05080b');
  chunk(RX, py, rw, ph, '#7dff7a', { chev: 1 });
  for (const [a, b] of [[8, 5], [40, 3], [70, 6], [120, 4], [140, 8]]) if (a < rw - 10) px(RX + a, py + b, '#ffffff');
  { const sc = textW('PLAY', 3) + 14 <= rw - 16 ? 3 : 2, pw = textW('PLAY', sc) + 14, sx = Math.round(RX + rw / 2 - pw / 2 - 3);
   for (let i = 0; i < 8; i++) rect(sx + i, py + 11 + i, 1, 16 - 2 * i, '#0b1a20');
   text('PLAY', sx + 14, py + 11 + (sc === 2 ? 3 : 0), sc, '#0b1a20');
   fitText('ALL GAME MODES', RX + rw / 2 - 3, py + 35, rw - 20, '#1d5a2a'); }
  { const tg = 'START HERE', gw = textW(tg, 1) + 8; rect(RX + rw - gw - 2, py - 7, gw, 10, '#05080b'); rect(RX + rw - gw - 1, py - 6, gw - 2, 8, '#ffd23a'); text(tg, RX + rw - gw / 2 - 2, py - 4, 1, '#0b1a20', 'center'); }
  btnHit('LOB604 PLAY', RX - 2, py - 7, rw + 4, ph + 9, openModes, 'PLAY', live);
  const bars = ctxBars(), pr = findE(bars, /^PRACTICE$/), pm = findE(bars, /^PLAYMAKER$/);
  const hw = Math.floor((rw - 4) / 2), ry = 106;
  chunk(RX, ry, hw, 16, '#ff5fd2', { chev: hw >= 50 }); fitText('PRACTICE', RX + hw / 2 - (hw >= 50 ? 2 : 0), ry + 6, hw - (hw >= 50 ? 14 : 6), '#0b1a20');
  chunk(RX + hw + 4, ry, rw - hw - 4, 16, '#ff9a3d', { chev: hw >= 50 }); fitText('PLAYMAKER', RX + hw + 4 + (rw - hw - 4) / 2 - (hw >= 50 ? 2 : 0), ry + 6, rw - hw - 4 - (hw >= 50 ? 14 : 6), '#0b1a20');
  btnHit('LOB604 PRACTICE', RX, ry, hw, 18, pr && pr.fn, 'PRACTICE', live);
  btnHit('LOB604 PLAYMAKER', RX + hw + 4, ry, rw - hw - 4, 18, pm && pm.fn, 'PLAYMAKER', live);
  const tr = M37.page === 'box601' ? findE(bars, /^BOX TEAMS$/) : null, TL = tr ? null : tiles(), trE = tr || (TL && (TL['HOME TEAMS + RATINGS'] || Object.values(TL).find(e => /TEAMS \+ RATINGS/.test(e.label || e.lab || ''))));
  const tl = tr ? 'BOX TEAMS + RATINGS' : 'TEAMS + RATINGS', ty = 126;
  chunk(RX, ty, rw, 15, '#8fe3f0', { chev: 1 });
  { const lw2 = Math.min(textW(tl, 1), rw - 30), bx = Math.round(RX + rw / 2 - (lw2 + 12) / 2 - 3); ico('bars', bx, ty + 4, '#0b1a20'); fitText(tl, bx + 11 + lw2 / 2, ty + 5, lw2, '#0b1a20'); }
  btnHit('LOB604 TEAMS', RX, ty, rw, 17, trE && trE.fn, 'TEAMS + RATINGS', live);
  // 1.6 B8 v607 (Friday): a menu notice ('NO ACCOUNT YET: TAP FRIENDS TO MAKE ONE', 2.6 s) was drawn over this record line.
  // While a notice shows it takes the record line's slot (between TEAMS + RATINGS and the trophy shelf) and the record
  // line waits until it is gone, so nothing overlaps. Kill: window.__rl_no607msg
  const msg607 = !Wn.__rl_no607msg && (() => { try { return typeof menuMsg !== 'undefined' && !!menuMsg; } catch (e) { return false; } })();
  if (!msg607) try { const rec = 'QUICK ' + record.w + '-' + record.l + '  TITLES ' + LS.get('titles', 0); if (textW(rec, 1) <= rw) text(rec, RX, 146, 1, '#cfe'); else fitText(rec, RX + rw / 2, 146, rw, '#cfe'); } catch (e) {}
  // trophy shelf (the ones the floor has no room for)
  const vs = 'V1.6', vw = 34, vx = W - M - vw;
  if (shelf612()) { try { SHELF612.draw({ x: RX, y: 153, x1: W - M - 2, vx: vx, vy: 165, y1: H - 1, live: live, rw: rw }); } catch (e) { fail('shelf612', e); } }
  else if (shelf.length) { const n = Math.max(0, Math.min(shelf.length, Math.floor((vx - RX - 4) / 22))); if (n) { const sh = 155; rect(RX, sh + 18, n * 22 + 10, 3, '#6b4423'); rect(RX, sh + 21, n * 22 + 10, 1, '#3a2412'); shelf.slice(0, n).forEach((id, i) => trophy(id, RX + 6 + i * 22, sh, 18)); } }
  rect(vx, 165, vw, 10, 'rgba(5,8,11,.75)'); text(vs, vx + 3, 167, 1, '#7dff7a');
  navBar(live);
  // gear slots + their tray / pop (drawn last so a tray or pop sits on top of everything)
  const k595 = Wn.__rl_no595top; Wn.__rl_no595top = true;   // box: v602boxmenu's little WINTER button belongs to the old top cluster (the nav bar has WINTER now)
  try {
   // 1.6 B29c (Charlie: lobby PLAY button shaking): a challenge reward waiting (CLAIM pop) made itself the 'modal' that closed it
   // every few frames, so the lobby flickered and the reward never showed. The CLAIM pop no longer closes itself. Kill __rl_no630claim
   let mH = modal; try { if (!Wn.__rl_no630claim && pop && lobby.claim18 && !card && !ask && !pickOpen() && !helpOpen()) mH = false; } catch (e) {}
   if (pop) V17.drawHome(Lg, mH, { gearOnly: true, kind: 'main' });
   else shifted(gdx, () => V17.drawHome(Lg, mH, { gearOnly: true, kind: 'main' }));
  } catch (e) { fail('gear', e); } finally { Wn.__rl_no595top = k595; }
  lobby.bars = [{ label: 'PLAY', x: RX, y: py, w: rw, h: ph }, { label: 'PRACTICE', x: RX, y: ry, w: hw, h: 16 }, { label: 'PLAYMAKER', x: RX + hw + 4, y: ry, w: rw - hw - 4, h: 16 }, { label: 'TEAMS + RATINGS', x: RX, y: ty, w: rw, h: 15 }];
  placeCrew(showLeft && !modal && !pop && !tray);
  try { if (typeof menuMsg !== 'undefined' && menuMsg) menuMsg597(RX, msg607 ? 143 : 145, msg607 ? rw + 22 : rw, msg607 ? RX + (rw + 22) / 2 : RX + rw / 2); } catch (e) {}
  if (card) { try { drawLobbyCard(); } catch (e) { fail('card', e); } }
  else if (!pop && !tray && !modal) { try { if (Wn.V34 && V34.flipDraw) V34.flipDraw(); } catch (e) {} }
  try { drawAsk22(); } catch (e) {}
  try { if (Wn.TOUR17) TOUR17.draw(modal); } catch (e) {}
 }

 /* ---------- PICK A MODE ---------- */
 // each tile runs the old menu's own buttons in order (same fns as before), starting from the PLAY screen
 const MODES = [
  { k: 'quick', lab: 'QUICK GAME', d: 'ONE GAME. PICK ANY TWO TEAMS.', c: '#ff5fd2', ic: 'bolt', path: [/^PLAY REGULAR$/, /^QUICK MATCH$/], lobby: 'quick', big: 1 },
  { k: 'season', lab: 'PRO SEASON', d: 'FULL SEASON. WIN THE TROPHY.', c: '#ffd23a', ic: 'troph', path: [/^PLAY REGULAR$/, /^PROFESSIONAL$/], lobby: 'season', big: 1 },
  { k: 'online', lab: 'ONLINE / RANKED', d: 'PLAY REAL PEOPLE. CLIMB RANKS.', c: '#7dff7a', ic: 'globe', path: [/^PLAY ONLINE$/], big: 1 },
  { k: 'box', lab: 'BOX LAX', d: 'INDOOR 6V6 ON THE RINK.', c: '#ff4f5e', ic: 'flake', path: [/^BOX LAX$/], lobby: 'box601', big: 1, snow: 1, limited: 1 },
  { k: 'world', lab: 'WORLD GAMES', d: 'PICK A COUNTRY. WIN GOLD.', c: '#2cc4dc', ic: 'globe', path: [/^PLAY REGULAR$/, /^WORLD GAMES$/], lobby: 'world' },
  { k: 'college', lab: 'COLLEGE', d: 'RUN A COLLEGE PROGRAM.', c: '#ff9a3d', ic: 'cap', path: [/^PLAY REGULAR$/, /^COLLEGE$/], lobby: 'college' },   // B8: press START COLLEGE (was left on the college lobby page with no way to start)
  { k: 'ult', lab: 'ULTIMATE', d: 'THE ULTIMATE TOURNAMENT.', c: '#b9a8ff', ic: 'star', path: [/^PLAY REGULAR$/, /^ULTIMATE$/] },
  { k: 'fran', lab: 'FRANCHISE', d: "YOU'RE THE COACH.", c: '#ffb14d', ic: 'coach', path: [/^PLAY CAREER$/, /^FRANCHISE TEAM$/] },
  { k: 'car', lab: 'CAREER CARD', d: "YOU'RE THE PLAYER.", c: '#9dffd0', ic: 'card', path: [/^PLAY CAREER$/, /^CAREER CARD$/] },
 ];
 // any other button on the old PLAY screen (event buttons like SPECIAL GAMES / VETERANS TOURNAMENT, and anything added
 // later) gets its own tile automatically, so no path is ever lost
 const KNOWN_PICK = /^(PLAY ONLINE|ONLINE|BOX LAX|PLAY REGULAR|PLAY CAREER|BACK)$/;
 const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
 function extras(pick) {
  return pick.filter(e => e && e.label && !KNOWN_PICK.test(e.label) && typeof e.fn === 'function').map(e => ({
   k: 'x:' + e.label, lab: e.label, d: e.sub6 || (/TOURNAMENT|SPECIAL|EVENT|CUP|BOWL/.test(e.label) ? 'LIMITED EVENT.' : 'MORE WAYS TO PLAY.'),
   c: '#ff7a8a', ic: 'medal', path: [new RegExp('^' + esc(e.label) + '$')], limited: /TOURNAMENT|SPECIAL|EVENT|CUP|BOWL/.test(e.label) ? 1 : 0 }));
 }
 function openModes() {
  SP605 = false;
  setCtx(M37.page);
  M37.go('play'); try { if (Wn.V469) V469.page = 'pick'; } catch (e) {}
  LOG.modes++;
 }
 function barsAt(page, v469) { // the old menu's buttons on a page, without leaving the current one
  const p0 = M37.page, v0 = Wn.V469 ? V469.page : null;
  try { M37.page = page; if (Wn.V469 && v469) V469.page = v469; return menuBars(hasSeason()).flat().filter(Boolean); }
  catch (e) { fail('barsAt', e); return []; }
  finally { M37.page = p0; if (Wn.V469 && v0 != null) V469.page = v0; }
 }
 function say(s) { try { menuMsg = { s: s, t: 2.2 }; SFX.bad && SFX.bad(); } catch (e) {} }
 function runMode(m, restart) {
  LOG.runs.push(m.k + (restart ? '+r' : '')); if (LOG.runs.length > 30) LOG.runs.shift();
  try {
   M37.go('play'); if (Wn.V469) V469.page = 'pick';
   for (const re of m.path) {
    const e = findE(menuBars(hasSeason()).flat().filter(Boolean), re);
    if (!e || typeof e.fn !== 'function') { say(m.lab + ' IS NOT OPEN YET'); M37.go('play'); if (Wn.V469) V469.page = 'pick'; return; }
    e.fn();
    if (scr() !== 'menu') return;
   }
   if (m.lobby && isLobby(M37.page)) {
    setCtx(M37.page);
    const rows = menuBars(hasSeason());
    const main = restart ? findE(rows.flat().filter(Boolean), /^RESTART /) : (rows[0] && rows[0][0]);
    if (main && typeof main.fn === 'function' && !/^BACK$/.test(main.label)) main.fn();
   }
  } catch (e) { fail('run ' + m.k, e); }
 }
 function avail(m, pick) { return !!findE(pick, m.path[0]); }
 function tile(m, x, y, w, h, live, big) {
  chunk(x, y, w, h, m.c, { chev: 1 });
  const k = big ? 2 : 1, ih = icH(m.ic) * k, iw = icW(m.ic) * k;
  ico(m.ic, x + (big ? 7 : 5), y + Math.round((h - ih) / 2), '#0b1a20', '#ffffff', k);
  const tx = x + (big ? Math.max(26, 7 + iw + 5) : 9 + iw), mw = x + w - 12 - tx;
  if (big) {
   const sc = textW(m.lab, 2) <= mw ? 2 : 1;
   text(m.lab, tx, y + (sc === 2 ? 6 : 8), sc, '#0b1a20');
   const d = m.k === 'season' && hasSeason() ? 'CONTINUE YOUR SEASON.' : m.d;
   if (textW(d, 1) <= mw) text(d, tx, y + h - 11, 1, 'rgba(11,26,32,.72)'); else textMini(d, tx + mw / 2, y + h - 10, 'rgba(11,26,32,.72)');
  } else {
   if (textW(m.lab, 1) <= mw) text(m.lab, tx, y + 4, 1, '#0b1a20'); else if (Wn.RK15 && RK15.miniFit) RK15.miniFit(m.lab, tx + mw / 2, y + 4, mw, '#0b1a20', .75);
   if (h >= 18) textMini(m.d, tx + Math.min(mw, textW(m.d) * .75) / 2, y + 12, 'rgba(11,26,32,.72)');
  }
  if (m.snow) { rect(x, y, w, 2, '#eef6fb'); for (const d2 of [5, 19, 40, 63, 90, 120, 150]) if (d2 < w - 4) { rect(x + d2, y + 2, 2, 1 + d2 % 2, '#eef6fb'); px(x + d2 + 4, y + 2, 'rgba(200,232,248,.9)'); } }
  if (m.limited) {
   const s = 'LIMITED', lw = textW(s, 1) + 11, lx = x + w - lw - 12, ly = big ? y + 5 : y - 4;
   if (big || lx > tx + Math.min(mw, textW(m.lab, 1)) + 2) { rect(lx - 1, ly - 1, lw + 2, 12, '#05080b'); rect(lx, ly, lw, 10, '#ffffff'); rect(lx, ly, lw, 2, '#dff1fb'); text(s, lx + 8, ly + 3, 1, '#ff3b3b'); ico('mflake', lx + 2, ly + 3, '#3fa6ff'); }
  }
  btnHit('LOB604 MODE ' + m.k, x, y, w, h + 2, () => runMode(m), m.lab, live);
  // END SEASON chip for the box season (old box lobby menu had END SEASON; the box tile only ever CONTINUEs)
  if (m.lobby === 'box601' && live && (Wn.__rl_no605end || !Wn.END605)) {
   let on = false; try { on = !!(Wn.BOXMENU602 && BOXMENU602.season()); } catch (e) {}
   if (on) { const s = 'END SEASON', cw = textW(s, 1) + 8, cx = x + w - cw - 14, cy = y + h - 12; rect(cx - 1, cy - 1, cw + 2, 11, '#05080b'); rect(cx, cy, cw, 9, '#ffffff'); text(s, cx + cw / 2, cy + 2, 1, '#0b1a20', 'center'); btnHit('LOB604 END SEASON', cx - 2, cy - 2, cw + 4, 13, () => { try { BOXMENU602.end(); } catch (e) { fail('endSeason', e); } }, 'END SEASON', live); }
  }
  // RESTART chip (old mode page's RESTART PRO SEASON / WORLD GAMES button)
  if (m.lobby && m.lobby !== 'box601' && live) {
   const rb = barsAt(m.lobby, 'reg'), r = findE(rb, /^RESTART /);
   if (r) { const s = 'RESTART', cw = textW(s, 1) + 8, cx = x + w - cw - 14, cy = y + h - 12; rect(cx - 1, cy - 1, cw + 2, 11, '#05080b'); rect(cx, cy, cw, 9, '#ffffff'); text(s, cx + cw / 2, cy + 2, 1, '#0b1a20', 'center'); btnHit('LOB604 RESTART ' + m.k, cx - 2, cy - 2, cw + 4, 13, () => runMode(m, true), r.label, live); }
  }
 }
 function drawModes(DM0, self, args) {
  if (!Wn.__rl_no605play) { try { return drawModes605(DM0, self, args); } catch (e) { fail('modes605', e); } }
  hidModes(DM0, self, args);
  LOG.lastModes = now();
  let ask = false; try { ask = !!ASK22 || !!tutAsk || !!lobby.card; } catch (e) {}
  let pop = false; try { pop = !!V17.modal(); } catch (e) {}
  const live = !ask && !pop;
  bgStripes(); rect(0, 0, W, H, 'rgba(0,0,0,.35)');
  rect(0, 0, W, 16, 'rgba(5,8,11,.6)');
  dimes(M, live);
  { const sc = 2, tw = textW('BAGGA ', sc) + textW('LAX', sc), tx = W - M - tw; text('BAGGA', tx, 3, sc, '#2cc4dc', 'left', '#000'); text('LAX', tx + textW('BAGGA ', sc), 3, sc, '#ffffff', 'left', '#000'); }
  const x = M, y = 17, w = W - 2 * M, h = 140;
  rect(x - 1, y - 1, w + 2, h + 4, '#000'); rect(x, y, w, h, '#14222c'); rect(x, y, w, 2, '#ffe14d');
  text('PICK A MODE', x + 8, y + 6, 2, '#ffe14d', 'left', '#000');
  const pick = barsAt('play', 'pick'), reg = barsAt('play', 'reg');
  const MS = MODES.filter(m => avail(m, pick)).concat(extras(pick));
  const big = MS.filter(m => m.big), small = MS.filter(m => !m.big);
  const gx = x + 6, gw = w - 12, gap = 4, gy0 = y + 21;
  const bh = 30, cw = Math.floor((gw - gap) / 2);
  big.forEach((m, i) => tile(m, gx + (i % 2) * (cw + gap), gy0 + Math.floor(i / 2) * (bh + gap), i % 2 ? gw - cw - gap : cw, bh, live, true));
  const okSmall = small.filter(m => { if (m.path.length > 1 && m.path[0].source.indexOf('REGULAR') >= 0) return !!findE(reg, m.path[1]); return true; });
  const sy0 = gy0 + Math.ceil(big.length / 2) * (bh + gap) + 1, cols = 3, sw = Math.floor((gw - gap * (cols - 1)) / cols), rowsN = Math.max(1, Math.ceil(okSmall.length / cols));
  const sh = Math.min(20, Math.floor((y + h - 4 - sy0 - gap * (rowsN - 1)) / rowsN));
  okSmall.forEach((m, i) => { const c = i % cols, r = Math.floor(i / cols); tile(m, gx + c * (sw + gap), sy0 + r * (sh + gap), c === cols - 1 ? gw - (cols - 1) * (sw + gap) : sw, sh, live, false); });
  // bottom row: BACK TO LOBBY, then the old HOME menu's SETTINGS / HOW TO PLAY / TUTORIAL / FRIENDS, mute, version
  const by = 162, bw = Math.min(120, Math.round(W * .28));
  chunk(x, by, bw, 14, '#c9d6d9'); ico('back', x + 7, by + 4, '#0b1a20'); fitText('BACK TO LOBBY', x + bw / 2 + 4, by + 4, bw - 18, '#0b1a20');
  btnHit('LOB604 BACK', x, by - 2, bw, 18, () => goLobby(ctx), 'BACK TO LOBBY', live);
  const home = barsAt('home', 'pick');
  const extra = ['SETTINGS', 'HOW TO PLAY', 'TUTORIAL', 'FRIENDS'].map(l => findE(home, new RegExp('^' + l))).filter(Boolean);
  const vs = 'V1.6', vw = textW('V1.6 B8', 1) + 4, ex0 = x + bw + 5, ex1 = W - M - vw - 22;
  if (extra.length) {
   const ew = Math.floor((ex1 - ex0 - 3 * (extra.length - 1)) / extra.length);
   extra.forEach((e, i) => { const bx = ex0 + i * (ew + 3); chunk(bx, by, ew, 14, e.label === 'SETTINGS' ? '#ffd23a' : e.label === 'FRIENDS' ? '#7dff7a' : '#8fe3f0', { flat: 1 }); fitText(e.label.replace(/ \(.*$/, ''), bx + ew / 2 + 1, by + 4, ew - 8, '#0b1a20'); btnHit('LOB604 X ' + e.label, bx, by - 2, ew, 18, e.fn, e.label, live); });
  }
  text(vs, W - M - vw + 2, by + 4, 1, '#7dff7a');
  try { if (!pop) { const n0 = uiSpecs.length, mdx = (W - M - vw - 19) - (W - 16), mdy = by + 1 - (H - 15); g.save(); g.translate(mdx, mdy); try { drawMuteBtn(); } finally { g.restore(); for (let i = n0; i < uiSpecs.length; i++) { const q = uiSpecs[i]; q.x += mdx; q.y += mdy; if (q.y < by - 1) { q.h -= by - 1 - q.y; q.y = by - 1; } if (q.y + q.h > H) q.h = H - q.y; } } } } catch (e) { fail('mute', e); }
  lobby.bars = [];
  try { if (typeof menuMsg !== 'undefined' && menuMsg) menuMsg597(x + bw + 5, by - 14, w - bw - 5, x + bw + 5 + (w - bw - 5) / 2); } catch (e) {}
  if (pop) { try { V17.drawHome(Math.round(W * .6), true, { gearOnly: true, kind: 'main' }); } catch (e) {} }
  try { if (lobby.card) drawLobbyCard(); } catch (e) {}
  try { drawAsk22(); } catch (e) {}
 }

 /* ---------- B8b PLAY layout (v605): ONLINE left, 2x2 PRO / WORLD / BOX / COLLEGE centre, ULTIMATE / FRANCHISE / CAREER
  * below, SPECIAL GAMES (events + any auto-added event tile) right. Kill switch __rl_no605play (B7/B8 grid comes back). ---------- */
 const MODES605 = {
  online: { k: 'online', lab: 'ONLINE', d: 'PLAY REAL PEOPLE.', d2: 'CLIMB THE RANKS.', c: '#7dff7a', ic: 'wifi', path: [/^PLAY ONLINE$/] },
  quick: { k: 'quick', lab: 'QUICK GAME', d: 'ANY TWO TEAMS.', c: '#ff5fd2', ic: 'bolt', path: [/^PLAY REGULAR$/, /^QUICK MATCH$/], lobby: 'quick' },
  season: { k: 'season', lab: 'PRO', d: 'WIN THE TROPHY.', c: '#ffd23a', ic: 'troph', path: [/^PLAY REGULAR$/, /^PROFESSIONAL$/], lobby: 'season' },
  world: { k: 'world', lab: 'WORLD', d: 'PICK A COUNTRY.', c: '#2cc4dc', ic: 'flag', path: [/^PLAY REGULAR$/, /^WORLD GAMES$/], lobby: 'world' },
  box: { k: 'box', lab: 'BOX', d: 'INDOOR ON THE RINK.', c: '#ff4f5e', ic: 'flake', path: [/^BOX LAX$/], lobby: 'box601', snow: 1, limited: 1 },
  college: { k: 'college', lab: 'COLLEGE', d: 'RUN A PROGRAM.', c: '#ff9a3d', ic: 'cap', path: [/^PLAY REGULAR$/, /^COLLEGE$/], lobby: 'college' },
  ult: { k: 'ult', lab: 'ULTIMATE', d: 'ULTIMATE TOURNAMENT.', c: '#b9a8ff', ic: 'star', path: [/^PLAY REGULAR$/, /^ULTIMATE$/] },
  fran: { k: 'fran', lab: 'FRANCHISE', d: "YOU'RE THE COACH.", c: '#5b8cff', ic: 'coach', path: [/^PLAY CAREER$/, /^FRANCHISE TEAM$/] },
  car: { k: 'car', lab: 'CAREER', d: "YOU'RE THE PLAYER.", c: '#9dffd0', ic: 'card', path: [/^PLAY CAREER$/, /^CAREER CARD$/] }
 };
 function lmini(s, x, y, mw, col) { // left-aligned scale-1 text, squeezed when it does not fit
  if (textW(s, 1) <= mw) { text(s, x, y, 1, col); return; }
  if (Wn.RK15 && RK15.miniFit) RK15.miniFit(s, x + mw / 2, y + .5, mw, col, .75); else textMini(s, x + mw / 2, y + .5, col);
 }
 function badge605(s, rx, y, ic) { const lw = textW(s, 1) + (ic ? 11 : 6), lx = rx - lw; rect(lx - 1, y - 1, lw + 2, 12, '#05080b'); rect(lx, y, lw, 10, '#ffffff'); rect(lx, y, lw, 2, '#dff1fb'); text(s, lx + (ic ? 8 : 3), y + 3, 1, ic ? '#ff3b3b' : '#0b1a20'); if (ic) ico('mflake', lx + 2, y + 3, '#3fa6ff'); return lx; }
 function snow605(x, y, w) { rect(x, y, w, 2, '#eef6fb'); for (const d2 of [5, 19, 40, 63, 90, 120, 150]) if (d2 < w - 4) { rect(x + d2, y + 2, 2, 1 + d2 % 2, '#eef6fb'); px(x + d2 + 4, y + 2, 'rgba(200,232,248,.9)'); } }
 function bigTile605(m, x, y, w, h, live, labSc) {
  chunk(x, y, w, h, m.c);
  text(m.lab, x + 6, y + 7, labSc, '#0b1a20');
  let r = null;
  if (m.lobby && m.lobby !== 'box601' && live) r = findE(barsAt(m.lobby, 'reg'), /^RESTART /);   // old mode page's RESTART PRO SEASON / WORLD GAMES / COLLEGE
  const k = !r && !m.limited && w >= 96 ? 2 : 1, iw = icW(m.ic) * k, ih = icH(m.ic) * k;
  if (r) ico(m.ic, x + w - iw - 6, y + 6, '#0b1a20', '#ffffff', 1); else ico(m.ic, x + w - iw - 6, y + h - ih - 5, '#0b1a20', '#ffffff', k);
  const d = m.k === 'season' && hasSeason() ? 'CONTINUE YOUR SEASON.' : m.d;
  let dw = w - iw - 16;
  if (r) { const s = 'RESTART', cw = textW(s, 1) + 8, cx = x + w - cw - 5, cy = y + h - 13; rect(cx - 1, cy - 1, cw + 2, 11, '#05080b'); rect(cx, cy, cw, 9, '#ffffff'); text(s, cx + cw / 2, cy + 2, 1, '#0b1a20', 'center'); dw = cx - 4 - (x + 6); }
  lmini(d, x + 6, y + h - 11, dw, 'rgba(11,26,32,.75)');
  if (m.snow) snow605(x, y, w);
  if (m.limited) badge605('LIMITED', x + w - 5, y + 5, 1);
  btnHit('LOB604 MODE ' + m.k, x, y, w, h + 2, () => runMode(m), m.lab, live);
  if (r) { const cw = textW('RESTART', 1) + 8; btnHit('LOB604 RESTART ' + m.k, x + w - cw - 7, y + h - 15, cw + 4, 15, () => runMode(m, true), r.label, live); }
 }
 function smallTile605(m, x, y, w, h, live) {
  chunk(x, y, w, h, m.c, { chev: w >= 70 });
  const iw = icW(m.ic), ih = icH(m.ic); ico(m.ic, x + 5, y + Math.round((h - ih) / 2), '#0b1a20', '#ffffff', 1);
  const tx = x + 9 + iw, mw = x + w - (w >= 70 ? 12 : 4) - tx;
  lmini(m.lab, tx, y + Math.round(h / 2) - 6, mw, '#0b1a20');
  lmini(m.d, tx, y + Math.round(h / 2) + 2, mw, 'rgba(11,26,32,.72)');
  btnHit('LOB604 MODE ' + m.k, x, y, w, h + 2, () => runMode(m), m.lab, live);
 }
 function specials605(pick) { // live specials (each with its theme) + any other button on the old PLAY page
  const out = [];
  let on = []; try { on = (Wn.LIVEOPS && LIVEOPS.activeSpecials ? LIVEOPS.activeSpecials() : []).filter(s => s && s.id && !/^(gift_|mode_turkey565|tut_|mode_box601|mode_winter601)/.test(s.id)); } catch (e) {}
  for (const s of on) {
   let th = null, nm = s.id; try { th = Wn.EVT569 && EVT569.get(s.id); const c = LIVEOPS.catalog().find(x => x.id === s.id); if (c && c.name) nm = c.name; } catch (e) {}
   let left = ''; try { left = LIVEOPS.leftText(s.id) || ''; } catch (e) {}
   out.push({ k: 'sp:' + s.id, lab: (th && th.name) || nm, d: left || 'LIMITED EVENT.', c: (th && th.bg) || '#d66bff', ic: 'medal', limited: 1,
    go: () => { if (th && th.open) return th.open(); if (s.id === 'mode_vets489' && Wn.VETS489) return VETS489.openTour(); LIVEOPS.openSpecials([s]); } });
  }
  extras(pick).filter(e => !/^(SPECIAL GAMES|VETERANS TOURNAMENT)$/.test(e.lab) && !on.some(s => out.find(o => o.lab === e.lab))).forEach(e => {
   const b = pick.find(x => x && x.label === e.lab); if (b && (b.lo502 || b.v526 || b.v569)) return;
   out.push({ k: e.k, lab: e.lab, d: e.d, c: '#ff8fb8', ic: 'ring', limited: e.limited, go: () => runMode(e) });
  });
  return out;
 }
 function bottom605(x, w, live, backLab, backFn, pop) {
  const by = 162, bw = Math.min(120, Math.round(W * .28));
  chunk(x, by, bw, 14, '#c9d6d9'); ico('back', x + 7, by + 4, '#0b1a20'); fitText(backLab, x + bw / 2 + 4, by + 4, bw - 18, '#0b1a20');
  btnHit('LOB604 BACK', x, by - 2, bw, 18, backFn, backLab, live);
  const home = barsAt('home', 'pick');
  const extra = ['SETTINGS', 'HOW TO PLAY', 'TUTORIAL', 'FRIENDS'].map(l => findE(home, new RegExp('^' + l))).filter(Boolean);
  const vs = 'V1.6', vw = textW('V1.6 B8', 1) + 4, mute = 18, ex0 = x + bw + 5, ex1 = W - M - vw - mute - 4;
  if (extra.length) {
   const ew = Math.floor((ex1 - ex0 - 3 * (extra.length - 1)) / extra.length);
   extra.forEach((e, i) => { const bx = ex0 + i * (ew + 3); chunk(bx, by, ew, 14, e.label === 'SETTINGS' ? '#ffd23a' : e.label === 'FRIENDS' ? '#7dff7a' : '#8fe3f0', { flat: 1 }); fitText(e.label.replace(/ \(.*$/, ''), bx + ew / 2 + 1, by + 4, ew - 8, '#0b1a20'); btnHit('LOB604 X ' + e.label, bx, by - 2, ew, 18, e.fn, e.label, live); });
  }
  text(vs, W - M - vw + 2, by + 4, 1, '#7dff7a');
  // mute: its own 16 px button, moved into the gap left of the version (was hanging over the panel's bottom edge)
  try { if (!pop) { const n0 = uiSpecs.length, mdx = (ex1 + 3) - (W - 16), mdy = by - (H - 15 - (typeof sa2403Dy === 'function' ? sa2403Dy(H - 18, 15) : 0)); g.save(); g.translate(mdx, mdy); try { drawMuteBtn(); } finally { g.restore(); for (let i = n0; i < uiSpecs.length; i++) { const q = uiSpecs[i]; q.x += mdx; q.y += mdy; if (q.y < by - 2) { q.h -= by - 2 - q.y; q.y = by - 2; } if (q.y + q.h > H) q.h = H - q.y; } } } } catch (e) { fail('mute', e); }
  return { by: by, bw: bw };
 }
 function drawModes605(DM0, self, args) {
  hidModes(DM0, self, args);
  LOG.lastModes = now();
  let ask = false; try { ask = !!ASK22 || !!tutAsk || !!lobby.card; } catch (e) {}
  let pop = false; try { pop = !!V17.modal(); } catch (e) {}
  const live = !ask && !pop;
  bgStripes(); rect(0, 0, W, H, 'rgba(0,0,0,.35)');
  rect(0, 0, W, 16, 'rgba(5,8,11,.6)');
  dimes(M, live);
  { const sc = 2, tw = textW('BAGGA ', sc) + textW('LAX', sc), tx = W - M - tw; text('BAGGA', tx, 3, sc, '#2cc4dc', 'left', '#000'); text('LAX', tx + textW('BAGGA ', sc), 3, sc, '#ffffff', 'left', '#000'); }
  const x = M, y = 17, w = W - 2 * M, h = 140;
  rect(x - 1, y - 1, w + 2, h + 4, '#000'); rect(x, y, w, h, '#14222c'); rect(x, y, w, 2, SP605 ? '#d66bff' : '#ffe14d');
  const pick = barsAt('play', 'pick'), reg = barsAt('play', 'reg');
  const gx = x + 6, gw = w - 12, gap = 4, gy0 = y + 21;
  let bb;
  if (SP605) {
   text('SPECIAL GAMES', x + 8, y + 6, 2, '#d66bff', 'left', '#000');
   const L = specials605(pick);
   if (!L.length) { text('NOTHING ON RIGHT NOW.', x + w / 2, y + 62, 2, '#cfe', 'center', '#000'); text('EVENTS SHOW UP HERE WHEN THEY START.', x + w / 2, y + 84, 1, '#8fb3c0', 'center'); }
   const cols = W < 340 ? 2 : 3, cw = Math.floor((gw - gap * (cols - 1)) / cols), th = 30;
   L.slice(0, cols * 3).forEach((m, i) => { const c = i % cols, r = Math.floor(i / cols), tx = gx + c * (cw + gap), ty = gy0 + 4 + r * (th + 8);
    const tw = c === cols - 1 ? gw - (cols - 1) * (cw + gap) : cw;
    chunk(tx, ty, tw, th, m.c, { chev: 1 }); ico(m.ic, tx + 5, ty + 11, '#0b1a20', '#ffffff', 1);
    lmini(m.lab, tx + 15, ty + 7, tw - 28, '#0b1a20'); lmini(m.d, tx + 15, ty + 18, tw - 28, 'rgba(11,26,32,.75)');
    if (m.limited) badge605('LIMITED', tx + tw - 6, ty - 5, 1);
    btnHit('LOB604 SPECIAL ' + m.k, tx, ty, tw, th + 2, m.go, m.lab, live); });
   bb = bottom605(x, w, live, 'BACK TO MODES', () => { SP605 = false; }, pop);
  } else {
   text('PICK A MODE', x + 8, y + 6, 2, '#ffe14d', 'left', '#000');
   // columns: ONLINE (left, big) | 2x2 big tiles + 3 small (centre) | SPECIAL GAMES (right, medium)
   const lw = Math.round(gw * .2), rw = Math.round(gw * .18), cw = gw - lw - rw - 2 * gap, cx0 = gx + lw + gap, rx = cx0 + cw + gap;
   const bh = 38, sy = gy0 + 2 * (bh + gap), sh = y + h - 6 - sy;
   const has = m => !!findE(pick, m.path[0]) && (m.path.length < 2 || m.path[0].source.indexOf('REGULAR') < 0 || !!findE(reg, m.path[1]));
   // left: ONLINE (big) + QUICK GAME (small, same row as the small tiles)
   { const m = MODES605.online, oh = sy - gap - gy0; chunk(gx, gy0, lw, oh, m.c);
    const k = lw >= 60 ? 3 : 2; ico(m.ic, gx + Math.round((lw - icW(m.ic) * k) / 2), gy0 + 9, '#0b1a20', '#ffffff', k);
    const sc = textW(m.lab, 2) <= lw - 8 ? 2 : 1; text(m.lab, gx + lw / 2, gy0 + 9 + icH(m.ic) * k + 6, sc, '#0b1a20', 'center');
    fitText(m.d, gx + lw / 2, gy0 + oh - 22, lw - 8, 'rgba(11,26,32,.75)'); fitText(m.d2, gx + lw / 2, gy0 + oh - 13, lw - 8, 'rgba(11,26,32,.75)');
    btnHit('LOB604 MODE online', gx, gy0, lw, oh + 2, () => runMode(m), 'ONLINE / RANKED', live && has(m));
    if (!has(m)) rect(gx, gy0, lw, oh, 'rgba(5,8,11,.55)'); }
   if (has(MODES605.quick)) smallTile605(MODES605.quick, gx, sy, lw, sh, live);
   // centre 2x2
   const bw2 = Math.floor((cw - gap) / 2), big = ['season', 'world', 'box', 'college'].map(k => MODES605[k]);
   const labSc = big.every(m => textW(m.lab, 2) + 12 <= bw2) ? 2 : 1;
   big.forEach((m, i) => { const tx = cx0 + (i % 2) * (bw2 + gap), ty = gy0 + Math.floor(i / 2) * (bh + gap), tw = i % 2 ? cw - bw2 - gap : bw2;
    if (has(m)) bigTile605(m, tx, ty, tw, bh, live, labSc); else { chunk(tx, ty, tw, bh, '#5a6570', { flat: 1 }); text(m.lab, tx + 6, ty + 7, labSc, '#2a343b'); lmini('NOT OPEN YET', tx + 6, ty + bh - 11, tw - 12, '#2a343b'); } });
   // centre: three small
   const sm = ['ult', 'fran', 'car'].map(k => MODES605[k]), sw = Math.floor((cw - 2 * gap) / 3);
   sm.forEach((m, i) => { const tx = cx0 + i * (sw + gap), tw = i === 2 ? cw - 2 * (sw + gap) : sw; if (has(m)) smallTile605(m, tx, sy, tw, sh, live); else { chunk(tx, sy, tw, sh, '#5a6570', { flat: 1 }); lmini(m.lab, tx + 6, sy + Math.round(sh / 2) - 3, tw - 10, '#2a343b'); } });
   // right: SPECIAL GAMES (medium) - opens the events page (live specials + auto-added event tiles)
   { const L = specials605(pick), n = L.length, th = y + h - 6 - gy0, c = n ? '#d66bff' : '#7b6a86';
    chunk(rx, gy0, rw, th, c);
    const sc = textW('SPECIAL', 2) <= rw - 8 ? 2 : 1, nl = Math.min(3, n), bh2 = 14 + 6 + (sc === 2 ? 28 : 16) + 4 + 8 + nl * 8, y0 = gy0 + Math.max(6, Math.round((th - bh2) / 2));
    ico('medal', rx + Math.round((rw - 10) / 2), y0, '#0b1a20', '#ffffff', 2);
    text('SPECIAL', rx + rw / 2, y0 + 20, sc, '#0b1a20', 'center'); text('GAMES', rx + rw / 2, y0 + 20 + (sc === 2 ? 14 : 8), sc, '#0b1a20', 'center');
    const ly = y0 + 20 + (sc === 2 ? 32 : 20);
    fitText(n ? n + ' ON NOW' : 'NONE ON NOW', rx + rw / 2, ly, rw - 8, n ? '#ffffff' : '#2a2030');
    L.slice(0, 3).forEach((m, i) => fitText(m.lab, rx + rw / 2, ly + 10 + i * 8, rw - 8, 'rgba(11,26,32,.8)'));
    if (n) badge605('LIMITED', rx + rw - 4, gy0 - 5, 1);
    btnHit('LOB604 SPECIAL GAMES', rx, gy0, rw, th + 2, () => { SP605 = true; }, 'SPECIAL GAMES', live); }
   bb = bottom605(x, w, live, 'BACK TO LOBBY', () => goLobby(ctx), pop);
  }
  lobby.bars = [];
  try { if (typeof menuMsg !== 'undefined' && menuMsg) menuMsg597(x + bb.bw + 5, bb.by - 14, w - bb.bw - 5, x + bb.bw + 5 + (w - bb.bw - 5) / 2); } catch (e) {}
  if (pop) { try { V17.drawHome(Math.round(W * .6), true, { gearOnly: true, kind: 'main' }); } catch (e) {} }
  try { if (lobby.card) drawLobbyCard(); } catch (e) {}
  try { drawAsk22(); } catch (e) {}
 }

 /* ---------- the wrapper ---------- */
 const DM0 = Wn.drawMenu;
 Wn.drawMenu = function () {
  if (off() || gate() || scr() !== 'menu') return DM0.apply(this, arguments);
  try {
   let p = M37.page;
   if (p === 'home') { goLobby(pickCtx()); p = M37.page; }
   if (p === 'play') return drawModes(DM0, this, arguments);
   if (isLobby(p)) return drawLobby(DM0, this, arguments);
  } catch (e) { fail('draw', e); }
  return DM0.apply(this, arguments);
 };
 Wn.LOB604 = { NAV617: { bar: navBar0, armBtn: armBtn, chunk: chunk, fitText: fitText, geo: geo }, LOG: LOG, geo: () => geo(), ctx: () => ctx, goLobby: goLobby, openModes: openModes, runMode: k => { const m = MODES.find(x => x.k === k); if (m) runMode(m); }, openCrewPick: openCrewPick, openHelp: openHelp, MODES: MODES, CPAINT: CPAINT };
})();
