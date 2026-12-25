/* v609lobby.js - BAGGA LAX 1.6 B9 (Friday): PLAY OPENS A MODE LIST ON THE RIGHT + MODE LOBBIES (Charlie's flow change).
 * Kill switch: window.__rl_no609lobby = true (B8 flow: PLAY opens the full PICK A MODE screen).
 * Ask (Charlie): keep the buttons and look, only change the flow.
 *  - PLAY "ALL GAME MODES" opens the game modes as a list on the RIGHT of the lobby (same tile art as PICK A MODE: the
 *    lobby's chunky button, mode colour, mode icon, name + line). It scrolls by touch when it does not fit. The hero,
 *    locker, gear slots and tabs stay on the left / top.
 *  - Picking a mode turns the lobby into that mode's lobby (same locker scene): QUICK / PRO / WORLD / COLLEGE / BOX switch
 *    to their own lobby page (as before); ULTIMATE / FRANCHISE / CAREER keep the scene. The PLAY button then starts that
 *    mode through the old menu's own path (LOB604.runMode = exactly what the PICK A MODE tile did): START / CONTINUE
 *    SEASON for season modes, PLAY for quick. END SEASON sits under PLAY while a PRO / WORLD / BOX season runs (same end
 *    logic as the hub's END SEASON, v605uiend, with a YES / NO confirm). ONLINE opens its own screen (own buttons);
 *    SPECIAL GAMES opens its own list.
 *  - "< MODES" (on the PLAY button, like START HERE) goes back to the mode list.
 *  Tabs, PRACTICE / PLAYMAKER / TEAMS (+ BOX TEAMS), gear, crew: untouched. No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.LOBBY609) return;
 const off = () => !!(Wn.__rl_no609lobby || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, opens: 0, picks: [], starts: [], ends: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v609lobby', w, e); } catch (x) {} };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const S = { list: false, mode: null, scroll: 0, ask: false, rect: null, drawn: 0 };
 Wn.LOBBY609 = { LOG: LOG, S: S };   // B12: + MODES / seasonOn below
 const LOBBY = ['quick', 'season', 'world', 'college', 'box601'];
 // the PICK A MODE tiles (v604lobby MODES605: same names, lines, colours, icons, order)
 const MODES = [
  { k: 'online', lab: 'ONLINE', d: 'PLAY REAL PEOPLE.', c: '#7dff7a', ic: 'wifi' },
  { k: 'quick', lab: 'QUICK GAME', d: 'ANY TWO TEAMS.', c: '#ff5fd2', ic: 'bolt', page: 'quick' },
  { k: 'season', lab: 'PRO', d: 'WIN THE TROPHY.', c: '#ffd23a', ic: 'troph', page: 'season', end: 'pro' },
  { k: 'world', lab: 'WORLD', d: 'PICK A COUNTRY.', c: '#2cc4dc', ic: 'flag', page: 'world', end: 'world' },
  { k: 'box', lab: 'BOX', d: 'INDOOR ON THE RINK.', c: '#ff4f5e', ic: 'flake', page: 'box601', end: 'box', snow: 1 },
  { k: 'college', lab: 'COLLEGE', d: 'RUN A PROGRAM.', c: '#ff9a3d', ic: 'cap', page: 'college' },
  { k: 'ult', lab: 'ULTIMATE', d: 'ULTIMATE TOURNAMENT.', c: '#b9a8ff', ic: 'star' },
  { k: 'fran', lab: 'FRANCHISE', d: "YOU'RE THE COACH.", c: '#5b8cff', ic: 'coach' },
  { k: 'car', lab: 'CAREER', d: "YOU'RE THE PLAYER.", c: '#9dffd0', ic: 'card' },
  { k: 'special', lab: 'SPECIAL GAMES', d: 'LIMITED EVENTS.', c: '#d66bff', ic: 'medal' }
 ];
 // 1.6 B12 (v612lobby.js, kill __rl_no612lob): FRANCHISE gets its own lobby page (fr525) + the SPECIAL GAMES lobby (sp612);
 // LOB612.mode(m) returns { page, go, start, sub } for those, null when off.
 const x612 = m => { try { return m && !Wn.__rl_no612lob && Wn.LOB612 ? LOB612.mode(m) : null; } catch (e) { return null; } };
 const isLob = p => LOBBY.indexOf(p) >= 0 || (() => { try { return !Wn.__rl_no612lob && !!Wn.LOB612 && LOB612.isPage(p); } catch (e) { return false; } })();
 const byK = k => MODES.find(m => m.k === k) || (() => { try { return !Wn.__rl_no612lob && Wn.LOB612 ? LOB612.extra(k) : null; } catch (e) { return null; } })();
 const pageOf = m => { const x = x612(m); return x && x.page || m.page; };
 const PLAYLAB = { season: 'PRO', world: 'WORLD GAMES', college: 'COLLEGE', box: 'BOX', ult: 'ULTIMATE', fran: 'FRANCHISE', car: 'CAREER', quick: 'QUICK GAME', online: 'ONLINE' };
 /* ---------- the lobby's own button art (copied from v604lobby: chunk / glint / ico) ---------- */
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
  if (!o.flat) glint(x + 1, y + 1, w - 2, h - 3, .16 + ((x * 7 + y * 3) % 10) / 60);
  px(x + w - 4, y + 2, '#ffffff'); if (h >= 12) { px(x + w - 3, y + 3, 'rgba(255,255,255,.7)'); px(x + w - 5, y + 3, 'rgba(255,255,255,.4)'); }
  if (o.chev) for (let i = 0; i < 3; i++) rect(x + w - 9 + i, y + Math.round(h / 2) - 3 + i, 1, 7 - 2 * i, 'rgba(11,26,32,.55)');
 }
 const IC = {
  bolt: ['....###', '...###.', '..###..', '.######', '...###.', '..###..', '.###...', '.##....', '#......'],
  troph: ['#######', '#y#y#y#', '#yyyyy#', '.#yyy#.', '..#y#..', '..#y#..', '.#yyy#.', '#######'],
  flake: ['....#....', '.#..#..#.', '..#.#.#..', '...###...', '#########', '...###...', '..#.#.#..', '.#..#..#.', '....#....'],
  cap: ['...###...', '.#######.', '#########', '.#.....#.', '.#.....#.', '..#####..'],
  star: ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  coach: ['.###.', '#####', '.###.', '..#..', '#####', '#.#.#', '..#..', '.#.#.'],
  card: ['#####', '#www#', '#w#w#', '#www#', '#####', '#ww.#', '#####'],
  medal: ['#...#', '.#.#.', '..#..', '.###.', '#yyy#', '#yyy#', '.###.'],
  back: ['..#', '.##', '###', '.##', '..#'],
  x: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  flag: ['#######.', '#++#++#.', '#++#++#.', '#######.', '#++#++#.', '#######.', '#.......', '#.......'],
  wifi: ['..#####..', '.#.....#.', '#..###..#', '..#...#..', '....#....', '...###...', '....#....']
 };
 const PAL = { w: '#ffffff', y: '#ffd23a' };
 function ico(n, x, y, col, fill) { const R = IC[n]; if (!R) return; R.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = row[i]; if (c === '.') continue; const cc = c === '#' ? col : c === '+' ? fill : PAL[c]; if (cc) rect(x + i, y + j, 1, 1, cc); } }); }
 function fit(s, cx, y, mw, col) { if (textW(s, 1) <= mw) { text(s, cx, y, 1, col, 'center'); return; } if (Wn.RK15 && RK15.miniFit) RK15.miniFit(s, cx, y + .5, mw, col, .75); else textMini(s, cx, y + .5, col); }
 function lfit(s, x, y, mw, col) { if (textW(s, 1) <= mw) { text(s, x, y, 1, col); return; } if (Wn.RK15 && RK15.miniFit) RK15.miniFit(s, x + mw / 2, y + .5, mw, col, .75); else textMini(s, x + mw / 2, y + .5, col); }
 function hitB(key, x, y, w, h, fn, label, live) { if (live) hit('LOB609 ' + key, x, y, w, h, () => { try { fn(); } catch (e) { fail(key, e); } }, label); }

 Wn.LOBBY609.MODES = MODES;
 /* ---------- season state per mode ---------- */
 function seasonOn(m) {
  try {
   if (m.end === 'pro') return !!(season && !season.box602 && !season.fr458 && !season.online && season.phase !== 'done');
   if (m.end === 'world') return !!(wgame && wgame.phase !== 'done');
   if (m.end === 'box') return !!(Wn.BOXMENU602 && BOXMENU602.season());
   if (m.end === 'college') return !!(Wn.COL25 && COL25.cur());   // 1.6 B21: v621colend.js sets college.end (kill __rl_no621colend)
  } catch (e) {}
  return false;
 }
 function playSub(m) {
  if (!m) return 'ALL GAME MODES';
  { const x = x612(m); if (x && x.sub) return x.sub(); }
  if (m.end && m.end !== 'college') return seasonOn(m) ? 'CONTINUE SEASON' : (m.k === 'world' ? 'START WORLD GAMES' : 'START SEASON');
  if (m.k === 'college') return 'START COLLEGE';
  if (m.k === 'quick') return 'QUICK GAME';
  return m.lab;
 }
 function endSeason(m) {   // = v605uiend doEnd (same keys, same archive), then back to this mode's lobby
  LOG.ends.push(m.end);
  try {
   if (m.end === 'box') { const c = Wn.confirm; Wn.confirm = () => true; try { BOXMENU602.end(); } finally { Wn.confirm = c; } }
   else if (m.end === 'pro') { try { if (season && typeof szArchPush2314 === 'function' && !(typeof no2314 === 'function' && no2314())) szArchPush2314(season); } catch (e) { fail('arch', e); } season = null; LS.set('season', null); }
   else if (m.end === 'college') { if (Wn.COLEND621) COLEND621.end(); return; }
   else if (m.end === 'world') { try { if (wgame && typeof wgArchPush2314 === 'function' && !(typeof no2314 === 'function' && no2314())) wgArchPush2314(wgame); } catch (e) { fail('warch', e); } wgame = null; LS.set('wg', null); try { setHome172('season'); } catch (e) {} }
   try { V17.toast(m.end === 'world' ? 'WORLD GAMES ENDED' : m.end === 'box' ? 'BOX SEASON ENDED' : 'SEASON ENDED', '#ffe14d'); } catch (e) {}
   try { LOB604.goLobby(m.page); } catch (e) {}
   try { panelDirty(); } catch (e) {}
  } catch (e) { fail('end', e); }
 }
 /* ---------- actions ---------- */
 function pick(m) {
  LOG.picks.push(m.k); S.list = false; S.scroll = 0;
  if (m.k === 'online') { S.mode = null; LOB604.runMode('online'); if (scr() === 'menu' && M37.page === 'play') { try { LOB604.goLobby(); } catch (e) {} } return; }   // not signed in: its account prompt shows over the lobby
  if (m.k === 'special') { S.mode = null; S.fromSp = true; openSpecial(); return; }
  S.mode = m.k;
  { const x = x612(m); if (x && x.go) { try { x.go(); } catch (e) { fail('go612', e); } return; } }
  if (m.page) { try { LOB604.goLobby(m.page); } catch (e) { fail('go', e); } }
  if (m.page === 'box601' && M37.page !== 'box601') { S.mode = null; LOB604.runMode('box'); }   // box not open on this save: the old path explains it
 }
 function start() {
  const m = byK(S.mode); if (!m) return;
  LOG.starts.push(m.k);
  { const x = x612(m); if (x && x.start) { x.start(); return; } }
  LOB604.runMode(m.k);
 }
 function openSpecial() {
  LOB604.openModes();
  let n = 0; const t = setInterval(() => { try { const u = uiSpecs.find(s => /LOB604 SPECIAL GAMES$/.test(s.key)); if (u) { clearInterval(t); u.fn(); } else if (++n > 30) clearInterval(t); } catch (e) { clearInterval(t); } }, 50);
 }
 /* ---------- drawing over the lobby's right panel ---------- */
 function syncMode() {
  const m = byK(S.mode); if (!m) return;
  const pg = pageOf(m); if (pg && M37.page !== pg) S.mode = null;   // the lobby was switched some other way (tabs, end of a game in another mode)
 }
 function overlay() {
  const p = M37.page; if (!isLob(p)) return;
  syncMode();
  let G; try { G = LOB604.geo(); } catch (e) { return; }
  const RX = G.RX, rw = G.rw, playIdx = uiSpecs.findIndex(s => /\|LOB604 PLAY$/.test(s.key) || s.key === 'LOB604 PLAY');
  const live = playIdx >= 0;                                 // v604 registers PLAY only when no popup is up
  if (!live && !Wn.__rl_no1224pop) return;   // Dec 24 (Charlie video: PLAY QUICK GAME / BACK TO MODES flashing through the STATS pop-up): a pop-up is up - the panel stays under it
  const py = 44, ph = 52;
  if (S.list) { drawList(RX, rw, live); return; }
  const m = byK(S.mode);
  if (live) uiSpecs[playIdx].fn = () => { if (S.mode) start(); else { S.list = true; S.scroll = 0; LOG.opens++; } };
  if (!m) return;
  // 1.6 B9b (Charlie): in a mode lobby the big PLAY names the mode ("PLAY PRO" ...) and starts it; kill __rl_no609b9bplay
  const nb = !Wn.__rl_no609b9bplay;
  if (nb) {
   const L = 'PLAY ' + (PLAYLAB[m.k] || m.lab);
   rect(RX + 3, py + 6, rw - 8, 26, '#7dff7a');
   const sc = textW(L, 3) + 14 <= rw - 16 ? 3 : textW(L, 2) + 12 <= rw - 14 ? 2 : 1, pw = (sc > 1 ? textW(L, sc) : Math.min(textW(L, 1), rw - 30)) + (sc === 3 ? 14 : 10), sx = Math.round(RX + rw / 2 - pw / 2 - 3);
   const ch = sc === 3 ? 8 : 5, cy = py + (sc === 3 ? 11 : sc === 2 ? 13 : 15);
   for (let i = 0; i < ch; i++) rect(sx + i, cy + i, 1, ch * 2 - 2 * i, '#0b1a20');
   if (sc > 1) text(L, sx + ch + 6, py + (sc === 3 ? 11 : 14), sc, '#0b1a20');
   else fit(L, sx + ch + 4 + (pw - ch - 4) / 2, py + 16, rw - 30, '#0b1a20');
  }
  // the PLAY button's second line = this mode's action; a "< MODES" tag on the left like START HERE on the right
  const endOn = !!(m.end && seasonOn(m)), ecw = textW('END SEASON', 1) + 8;
  rect(RX + 4, py + 33, rw - 22, 10, '#7dff7a');
  if (endOn) { const lw = rw - ecw - 18; fit(playSub(m), RX + 6 + lw / 2, py + 35, lw, '#1d5a2a'); }
  else fit(playSub(m), RX + rw / 2 - 3, py + 35, rw - 24, '#1d5a2a');
  { const tg = nb ? 'BACK TO MODES' : 'MODES', sh = textW('START HERE', 1) + 12, gw = Math.min(textW(tg, 1) + 14, rw - sh - 4), gx = RX + 2; rect(gx, py - 7, gw, 10, '#05080b'); rect(gx + 1, py - 6, gw - 2, 8, '#c9d6d9'); ico('back', gx + 4, py - 5, '#0b1a20'); lfit(tg, gx + 9, py - 4, gw - 11, '#0b1a20');
   hitB('MODES', gx - 2, py - 10, gw + 6, 14, () => { S.list = true; S.scroll = 0; }, 'BACK TO MODES', live);
   if (live) { const u = uiSpecs[playIdx]; if (u && u.y < py + 4) { const cut = py + 4 - u.y; u.y += cut; u.h -= cut; } } }   // PLAY's touch box starts under the tag
  if (!nb) { const s = m.lab, sw = Math.min(textW(s, 1) + 8, rw - 90), sx = RX + rw - 8 - sw; rect(sx, py + 4, sw, 9, 'rgba(11,26,32,.22)'); fit(s, sx + sw / 2, py + 6, sw - 4, '#0b1a20'); }
  if (endOn) {
   const s = 'END SEASON', cw = ecw, cx = RX + rw - cw - 6, cy = py + ph - 13;
   rect(cx - 1, cy - 1, cw + 2, 11, '#05080b'); rect(cx, cy, cw, 9, '#ffffff'); text(s, cx + cw / 2, cy + 2, 1, '#0b1a20', 'center');
   if (live) { const u = uiSpecs[playIdx]; if (u) { /* END SEASON keeps its own touch box inside PLAY */ } }
   hitB('END SEASON', cx - 2, cy - 2, cw + 4, 14, () => { S.ask = true; }, 'END SEASON', live && !S.ask);
  }
  if (S.ask) drawAsk(m, RX, rw);
 }
 function drawAsk(m, RX, rw) {
  // 1.6 B12 (Charlie): this popup also started at y44 over BACK TO MODES / START HERE; now y50, BACK TO MODES stays tappable. Kill: __rl_no612lobbtn
  const nb12 = !Wn.__rl_no612lobbtn, bx = RX - 2, by = nb12 ? 50 : 44, bw = rw + 4, bh = 64;
  hit('LOB609 BLOCK', 0, 0, W, H, () => {}, 'END SEASON CONFIRM');
  if (nb12) { const u = uiSpecs.find(q => /(^|\|)LOB609 MODES$/.test(q.key)); if (u) hit('LOB609 MODES ASK', u.x, u.y, u.w, Math.min(u.h, by - 1 - u.y), () => { S.ask = false; S.list = true; S.scroll = 0; }, u.label); }
  rect(bx - 1, by - 1, bw + 2, bh + 2, '#000'); rect(bx, by, bw, bh, '#14222c'); rect(bx, by, bw, 2, '#ffe14d');
  fit(m.end === 'world' ? 'END WORLD GAMES?' : 'END THIS SEASON?', bx + bw / 2, by + 9, bw - 8, '#ffe14d');
  fit("THIS CAN'T BE UNDONE.", bx + bw / 2, by + 21, bw - 8, '#cfe');
  const w2 = Math.floor((bw - 18) / 2), yb = by + bh - 22;
  chunk(bx + 6, yb, w2, 15, '#ff8a7a'); fit('YES, END', bx + 6 + w2 / 2, yb + 5, w2 - 6, '#0b1a20');
  chunk(bx + bw - 6 - w2, yb, w2, 15, '#c9d6d9'); fit('NO', bx + bw - 6 - w2 / 2, yb + 5, w2 - 6, '#0b1a20');
  hit('LOB609 END YES', bx + 6, yb, w2, 17, () => { S.ask = false; endSeason(m); }, 'END SEASON YES');
  hit('LOB609 END NO', bx + bw - 6 - w2, yb, w2, 17, () => { S.ask = false; }, 'END SEASON NO');
 }
 function homeBars() {   // the old menu's HOME page buttons (SETTINGS / FRIENDS ...), read without leaving the lobby
  const p0 = M37.page, v0 = Wn.V469 ? V469.page : null;
  try { M37.page = 'home'; if (Wn.V469) V469.page = 'pick'; let hs = false; try { hs = !!(season && !(season.phase === 'done' && season.seen)); } catch (e) {} return menuBars(hs).flat().filter(Boolean); }
  catch (e) { fail('home', e); return []; }
  finally { M37.page = p0; if (Wn.V469 && v0 != null) V469.page = v0; }
 }
 let HB = null, HBt = 0;
 function footer(RX, rw, y, live) {
  const t = performance.now(); if (!HB || t - HBt > 1000) { HB = homeBars(); HBt = t; }
  const B = ['SETTINGS', 'FRIENDS'].map(l => HB.find(e => e && typeof e.fn === 'function' && new RegExp('^' + l).test(String(e.label)))).filter(Boolean);
  let mu = false; try { mu = !!muted; } catch (e) {}
  const items = B.map(e => ({ lab: e.label.replace(/ \(.*$/, ''), c: /SETTINGS/.test(e.label) ? '#ffd23a' : '#7dff7a', fn: e.fn, a: e.label }))
   .concat([{ lab: mu ? 'SOUND OFF' : 'SOUND ON', c: '#c9d6d9', a: 'MUTE', fn: () => { muted = !muted; LS.set('muted', muted); if (!muted) { try { audioInit(); SFX.tap(); } catch (e) {} } } }]);
  const gap = 3, n = items.length, w = Math.floor((rw - gap * (n - 1)) / n);
  items.forEach((it, i) => { const x = RX + i * (w + gap), ww = i === n - 1 ? rw - (n - 1) * (w + gap) : w;
   chunk(x, y, ww, 14, it.c, { flat: 1 }); fit(it.lab, x + ww / 2, y + 4, ww - 6, '#0b1a20');
   hitB('FOOT ' + it.a, x, y - 1, ww, 17, it.fn, it.a, live); });
 }
 function drawList(RX, rw, live) {
  // the list covers the right panel (PLAY / PRACTICE / PLAYMAKER / TEAMS) while it is open; their touch boxes go too
  for (let i = uiSpecs.length - 1; i >= 0; i--) if (/LOB604 (PLAY|PRACTICE|PLAYMAKER|TEAMS)$/.test(uiSpecs[i].key)) uiSpecs.splice(i, 1);
  const x0 = RX - 4, y0 = 17, w0 = rw + 8, h0 = H - 17;
  rect(x0, y0, w0, h0, '#14222c'); rect(x0, y0, w0, 2, '#ffe14d');
  text('PICK A MODE', RX, y0 + 6, 1, '#ffe14d', 'left', '#000');
  { const cw = 14, cx = RX + rw - cw; chunk(cx, y0 + 3, cw, 12, '#c9d6d9', { flat: 1 }); ico('x', cx + 5, y0 + 6, '#0b1a20'); hitB('CLOSE', cx - 3, y0 + 1, cw + 6, 16, () => { S.list = false; }, 'CLOSE MODES', live); }
  const ft = !Wn.__rl_no609b9bpick, top = y0 + 19, bot = H - (ft ? 21 : 3), th = 22, gap = 4, n = MODES.length, full = n * (th + gap) - gap, maxS = Math.max(0, full - (bot - top));
  S.scroll = Math.max(0, Math.min(maxS, S.scroll));
  S.rect = { x: x0, y: top, w: w0, h: bot - top, max: maxS };
  g.save(); g.beginPath(); g.rect(x0, top, w0, bot - top); g.clip();
  MODES.forEach((m, i) => {
   const y = Math.round(top + i * (th + gap) - S.scroll); if (y + th < top - 2 || y > bot) return;
   chunk(RX, y, rw, th, m.c, { chev: 1 });
   ico(m.ic, RX + 5, y + Math.round((th - IC[m.ic].length) / 2), '#0b1a20', '#ffffff');
   const tx = RX + 9 + IC[m.ic][0].length, mw = RX + rw - 12 - tx;
   lfit(m.lab, tx, y + 4, mw, '#0b1a20'); lfit(m.k === 'season' && seasonOn(m) ? 'CONTINUE YOUR SEASON.' : m.d, tx, y + 13, mw, 'rgba(11,26,32,.72)');
   if (m.snow) { rect(RX, y, rw, 2, '#eef6fb'); for (const d2 of [5, 19, 40, 63, 90]) if (d2 < rw - 4) rect(RX + d2, y + 2, 2, 1 + d2 % 2, '#eef6fb'); }
   const vy0 = Math.max(y, top), vy1 = Math.min(y + th, bot);
   if (vy1 - vy0 >= 8) hitB('MODE ' + m.k, RX, vy0, rw, vy1 - vy0, () => { if (!drag.moved) pick(m); }, m.lab, live);
  });
  g.restore();
  if (ft) footer(RX, rw, H - 17, live);   // 1.6 B9b: the old PICK A MODE screen's SETTINGS / FRIENDS / SOUND live here now (TUTORIAL + HOW TO PLAY: the ? tab)
  if (maxS > 0) { const sh = Math.max(12, (bot - top) * (bot - top) / full), sy = top + (bot - top - sh) * (S.scroll / maxS); rect(RX + rw + 1, Math.round(sy), 2, Math.round(sh), 'rgba(255,255,255,.55)'); }
 }
 /* ---------- touch scroll for the list ---------- */
 const drag = { id: null, y: 0, s0: 0, moved: false, t: 0 };
 function toLog(e) { try { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; } catch (x) { return null; } }
 D.addEventListener('pointerdown', e => {
  if (off() || !S.list || !S.rect || scr() !== 'menu') return;
  const p = toLog(e); if (!p) return; const R = S.rect;
  if (p.x < R.x || p.x > R.x + R.w || p.y < R.y || p.y > R.y + R.h) return;
  drag.id = e.pointerId; drag.y = p.y; drag.s0 = S.scroll; drag.moved = false; drag.t = performance.now();
 }, true);
 D.addEventListener('pointermove', e => {
  if (drag.id == null || e.pointerId !== drag.id) return;
  const p = toLog(e); if (!p) return; const dy = p.y - drag.y;
  if (Math.abs(dy) > 4) drag.moved = true;
  if (drag.moved) S.scroll = Math.max(0, Math.min(S.rect ? S.rect.max : 0, drag.s0 - dy));
 }, true);
 const up = e => { if (drag.id == null || (e && e.pointerId !== drag.id)) return; drag.id = null; setTimeout(() => { drag.moved = false; }, 60); };
 D.addEventListener('pointerup', up, true); D.addEventListener('pointercancel', up, true);
 D.addEventListener('click', e => { if (drag.moved) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
 D.addEventListener('wheel', e => { if (!off() && S.list && S.rect) S.scroll = Math.max(0, Math.min(S.rect.max, S.scroll + e.deltaY * .25)); }, { passive: true });

 /* ---------- hook: after the lobby draws ---------- */
 try {
  const DM0 = Wn.drawMenu;
  Wn.drawMenu = function () {
   // 1.6 B9b (Charlie: "the old PICK A MODE screen still shows"): any path that lands on the old full-screen mode page
   // (BACK buttons, end of a game / season, MENU after a match, online back-out, a mode that is not open yet ...) goes to
   // the lobby with the game-modes list open instead. SPECIAL GAMES (opened from the list) keeps its page. Kill __rl_no609b9bpick
   try {
    if (!off() && !Wn.__rl_no609b9bpick && Wn.LOB604 && scr() === 'menu' && Wn.M37) {
     if (isLob(M37.page)) S.lastPage = M37.page;
     if (M37.page === 'play' && !S.fromSp) { LOG.redir = (LOG.redir || 0) + 1; S.mode = null; LOB604.goLobby(S.lastPage || undefined); if (M37.page !== 'play') { S.list = true; S.scroll = 0; } }
    }
   } catch (e) { fail('redir', e); }
   const r = DM0.apply(this, arguments);
   try {
    if (off()) { S.list = false; S.ask = false; return r; }
    if (scr() !== 'menu' || !Wn.LOB604) return r;
    if (M37.page === 'play' && S.fromSp) {   // SPECIAL GAMES opened from the list: its BACK goes back to the list in the lobby
     const u = uiSpecs.find(q => /LOB604 BACK$/.test(q.key) && /BACK TO MODES/.test(q.label || ''));
     if (u) u.fn = () => { S.fromSp = false; try { LOB604.goLobby(); } catch (e) {} S.list = true; S.scroll = 0; };
     else if (uiSpecs.some(q => /LOB604 BACK$/.test(q.key))) S.fromSp = false;
     return r;
    }
    if (!isLob(M37.page)) { S.list = false; S.ask = false; return r; }
    if (!(LOB604.LOG && performance.now() / 1e3 - LOB604.LOG.lastLobby < .1)) return r;
    overlay(); S.drawn++;
   } catch (e) { fail('overlay', e); }
   return r;
  };
 } catch (e) { fail('wrap', e); }
})();
