/* v602boxmenu.js - BAGGA LAX 1.6 B5: BOX LAX BUTTON UNDER ONLINE (snow + LIMITED) + BOX MENU + BOX SEASON.
 * Charlie's B5 spec:
 *  - The BOX LAX button leaves the regular modes (GAME MODES) and sits UNDER PLAY ONLINE on the PLAY screen: snow piled on
 *    top and dripping down, the label BOX LAX and a LIMITED badge.
 *  - Its menu (the box lobby): START BOX SEASON (CONTINUE BOX SEASON once one exists), PLAYMAKER, PRACTICE, plus END SEASON
 *    once a season exists, and BACK. BOX TEAMS (the team picker: your team, then an opponent = a quick box game) stays as
 *    the small row under them so a team can be chosen.
 *  - BOX SEASON = the pro season's own mechanics (makeSeason-style schedule, standings, PLAY / SIM WEEK hub, playoffs,
 *    lineups) with the 14 box teams and their real rosters (no draft: box teams keep their NLL rosters). Every season game
 *    is a box game (the rink, 5 on 5, box rules).
 *    It lives in its OWN save (new key rl_box602season): while you are in the box season the game's `season` holds the box
 *    season and any save of 'season' goes to rl_box602season, so the PRO season save is never touched; leaving the box
 *    season (back to the menus) puts the pro season back.
 * Kill switch: window.__rl_no602bm = true (the 1.6 B1-B4 box button + lobby come back).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXMENU602 || !Wn.BOX601) return;
 const off = () => !!(Wn.__rl_no602bm || Wn.__rl_v124gb || !BOX601.on());
 const LOG = { err: 0, lastErr: null, swaps: 0, made: 0, redirect: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v602bm', w, e); } catch (x) {} };
 const RED = '#ff4f5e', KEY = 'box602season';

 /* ---------- box season save + swap ---------- */
 const SW = { on: false, pro: null };
 let BOXS = null; try { BOXS = LS.get(KEY, null); } catch (e) {}
 try {
  const set0 = LS.set, get0 = LS.get;
  LS.set = function (k, v) { if (k === 'season' && SW.on) { BOXS = v; LOG.redirect++; return set0.call(this, KEY, v); } return set0.apply(this, arguments); };
  LS.get = function (k, d) { if (k === 'season' && SW.on) return BOXS != null ? BOXS : d; return get0.apply(this, arguments); };
 } catch (e) { fail('ls', e); }
 function swapIn() { if (SW.on) return; SW.pro = season; season = BOXS; SW.on = true; LOG.swaps++; }
 function swapOut() { if (!SW.on) return; BOXS = season; try { LS.set(KEY, BOXS); } catch (e) {} SW.on = false; try { LS.set(KEY, BOXS); } catch (e) {} season = SW.pro; SW.pro = null; LOG.swaps++; }
 const inGame = () => { try { return !!(game && !game.over && GAME_SCREENS.includes(screen)); } catch (e) { return false; } };
 const SEASON_SCR = ['draft', 'season', 'seasonStats', 'vsRoster', 'lineup', 'roster',   // 1.6 B29c: + draft (box draft)
  'pregame', 'final', 'post', 'banner', 'faceoff', 'live', 'defense', 'cpu', 'scene', 'penalty', 'timeout', 'playbook', 'coachPick', 'qbreak', 'summary', 'pmSave'];
 setInterval(() => {   // leave the box season = the pro season comes back
  try { if (SW.on && !inGame() && !SEASON_SCR.includes(screen)) swapOut(); } catch (e) { fail('guard', e); }
 }, 250);
 function makeBoxSeason(teamId) {
  BOX601.build(); BOX601.reg(true);
  const ids = [teamId].concat(BOX601.TEAMS.map(t => t.id).filter(id => id !== teamId).sort(() => Math.random() - .5));
  if (ids.length % 2) ids.push('BYE');
  const n = ids.length, rounds = [], arr = ids.slice();
  for (let r = 0; r < n - 1; r++) { const gm = []; for (let i = 0; i < n / 2; i++) gm.push(r % 2 ? [arr[n - 1 - i], arr[i]] : [arr[i], arr[n - 1 - i]]); rounds.push(gm); arr.splice(1, 0, arr.pop()); }
  rounds.length = Math.min(rounds.length, typeof SEASON_GAMES === 'number' ? SEASON_GAMES : 11);
  const table = {}, rosters = {}, lineups = {};
  for (const t of BOX601.TEAMS) { table[t.id] = { w: 0, l: 0, gf: 0, ga: 0 }; rosters[t.id] = t.roster.slice(); lineups[t.id] = autoLineup(rosters[t.id]); }
  LOG.made++;
  return { v7: true, v8: true, box602: true, team: teamId, league: 'BOX', teams: ids.filter(i => i !== 'BYE'), week: 0, rounds: rounds, table: table, results: [], phase: 'reg', playoff: null, champ: null, year: 2027, rosters: rosters, lineups: lineups };
 }
 function startOrContinue() {
  const t = BOX601.myTeam();
  if (!BOXS) {
   if (!t) { try { V17.toast('PICK YOUR BOX TEAM FIRST', '#ffe14d'); } catch (e) {} BOX601.openPick(); return; }
   BOXS = makeBoxSeason(t); try { LS.set(KEY, BOXS); } catch (e) {}
  }
  BOX601.reg(true);
  swapIn();
  screen = 'season';
  try { panelDirty(); } catch (e) {}
 }
 function endSeason() {
  if (!BOXS) return;
  if (!Wn.confirm || Wn.confirm('END YOUR BOX SEASON? THE STANDINGS ARE DELETED.')) {
   if (SW.on) swapOut();
   BOXS = null; try { LS.set(KEY, null); } catch (e) {}
   try { V17.toast('BOX SEASON ENDED', '#ffe14d'); } catch (e) {}
  }
 }
 // every season game while the box season is in = a box game
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, home, meta) {
   if (!off() && SW.on && season && season.box602 && mode === 'season') { BOX601.reg(true); meta = Object.assign({}, meta || {}, { box601: 1, label: (meta && meta.label) || 'BOX SEASON' }); return NG0.call(this, user, opp, mode, home, meta); }
   return NG0.apply(this, arguments);
  };
 } catch (e) { fail('ng', e); }
 // keep the box teams registered while the box season is up (names, kits, rosters)
 setInterval(() => { try { if (SW.on) BOX601.reg(true); } catch (e) {} }, 500);

 /* ---------- menus ---------- */
 const lobbyOn = () => { try { return BOX601.lobby(); } catch (e) { return false; } };
 try {
  const MB0 = Wn.menuBars;
  Wn.menuBars = function () {
   const rows = MB0.apply(this, arguments);
   if (off() || !Array.isArray(rows)) return rows;
   try {
    if (lobbyOn()) {
     const out = [[{ label: BOXS ? 'CONTINUE BOX SEASON' : 'START BOX SEASON', fn: startOrContinue, big: true, sc: 2, bg: RED, m37: 1, h37: 24, box601L: 1 }],
      [{ label: 'PLAYMAKER', fn: () => { try { openPlaymaker('menu'); } catch (e) { fail('pm', e); } }, big: true, sc: 2, bg: '#ff9a4a', m37: 1, h37: 16 }],
      [{ label: 'PRACTICE', fn: () => { try { if (Wn.M37 && M37.pracFirst) M37.pracFirst(); if (Wn.PRAC18) PRAC18.open(); } catch (e) { fail('prac', e); } }, big: true, sc: 2, bg: '#ff5ad2', m37: 1, h37: 16 }]];
     if (BOXS) out.push([{ label: 'END SEASON', fn: endSeason, big: true, sc: 2, bg: '#c9d6d9', m37: 1, h37: 14 }]);
     out.push([{ label: 'BOX TEAMS', fn: () => BOX601.openPick(), bg: '#cfe8f4', m37: 1, h37: 12 }]);
     out.push([{ label: 'BACK', fn: () => { try { M37.go('play'); } catch (e) { M37.page = 'play'; } }, bg: '#c9d6d9', m37: 'back', h37: 12 }]);
     return out;
    }
    if (!Wn.M37 || M37.page !== 'play' || !Wn.V469) return rows;
    // out of the regular modes ...
    const clean = rows.filter(r => !(r && r[0] && r[0].box601 && !r[0].box602));
    if (V469.page === 'reg') return clean;
    // ... and under PLAY ONLINE on the PLAY screen
    if (V469.page === 'pick' && !clean.some(r => r && r[0] && r[0].box602)) {
     const oi = clean.findIndex(r => r && r.some(e => e && /ONLINE/.test(e.label || '')));
     const tpl = oi >= 0 ? clean[oi][0] : {};
     const row = [{ label: 'BOX LAX', fn: () => BOX601.openLobby(), bg: RED, m37: 1, h37: 16, t469: tpl.t469 || 'pick', big469: 1, box602: 1 }];
     if (oi >= 0) clean.splice(oi + 1, 0, row); else clean.splice(Math.max(0, clean.length - 1), 0, row);
     for (const r of clean) for (const e of r || []) if (e && e.h37 >= 40 && !e.box602) e.h37 = 31;   // make room: the two tall bars give up 9 px each
    }
    return clean;
   } catch (e) { fail('bars', e); return rows; }
  };
  const MBr0 = Wn.menuBar;
  Wn.menuBar = function (b) {
   const r = MBr0.apply(this, arguments);
   try { if (!off() && b && b.box602 && b.w > 0) snowCap(b); } catch (e) { fail('cap', e); }
   return r;
  };
 } catch (e) { fail('menu', e); }
 // snow piled on the button, dripping down its face, and a LIMITED badge (same corner tag style as FREE on the Yard Sale)
 function snowCap(b) {   // everything stays INSIDE the button (the bars above / below are flush against it)
  const S = '#ffffff', s2 = '#dfeef7', s3 = '#b9dcef', x0 = b.x, y0 = b.y, w = b.w;
  for (let x = x0; x < x0 + w; x++) {
   const k = ((x * 7) % 11), hgt = 1 + (k > 7 ? 2 : k > 4 ? 1 : 0);             // a lumpy pile, 1-3 px deep, on the top edge
   rect(x, y0, 1, hgt, S); if (k === 3 || k === 9) px(x, y0 + hgt - 1, s2);
  }
  for (let x = x0 + 5, i = 0; x < x0 + w - 4; x += 9, i++) {                       // drips + icicles hanging down the face
   if (x > x0 + w * .22 && x < x0 + w * .78) continue;                           // the label's middle stays clear
   const L = 1 + ((i * 5) % 3);
   rect(x, y0 + 2, 2, L, s2); px(x, y0 + 2 + L, s3); if (i % 2) rect(x + 4, y0 + 2, 1, 1 + (i % 3), 'rgba(200,232,248,.9)');
  }
  const lab = 'LIMITED', tw = textW(lab), cy = y0 + Math.round((b.h - 7) / 2);
  let sc = b.h >= 20 ? 3 : 2; const fit = q => textW(b.label, q) + 5 * q + 16 <= w; while (sc > 1 && !fit(sc)) sc--;
  const half = (textW(b.label, sc) + 5 * sc) / 2, lx = x0 + w / 2 - half, rx = x0 + w / 2 + half;
  let cx = x0 + w - tw - 8;
  if (cx < rx + 4) cx = x0 + 6;                                                     // no room right of the label: left end
  if (cx + tw + 5 > lx - 2 && cx < rx + 4) return;                                  // no room either side: the red bar says it alone
  rect(cx - 1, cy - 1, tw + 6, 9, '#000'); rect(cx, cy, tw + 4, 7, '#e8262b'); text(lab, cx + 2, cy + 1, 1, '#ffffff');
 }

 /* ---------- box lobby: the small PASS button in the top cluster = the WINTER PASS ---------- */
 try {
  const DH0 = Wn.V17 && V17.drawHome;
  if (typeof DH0 === 'function') V17.drawHome = function (L) {
   const box = !off() && lobbyOn() && Wn.WINTER601;
   const h0 = Wn.hit;
   if (box) Wn.hit = function (key, x, y, w, h, fn, label) { if (key === 'PASS') return h0.call(this, 'WINTER PASS', x, y, w, h, () => WINTER601.open(), 'WINTER PASS'); return h0.apply(this, arguments); };
   let r;
   try { r = DH0.apply(this, arguments); } finally { Wn.hit = h0; }
   try {
    if (box && !Wn.__rl_no595top) {
     const WS = WINTER601.state, lv = Math.min(100, WS.stars || 0), x = L - 27, y = 1;
     rect(x, y + 1, 25, 12, '#000'); rect(x, y, 25, 12, '#7dff7a'); rect(x, y, 25, 1, 'rgba(255,255,255,.5)');
     for (let i = 1; i < 24; i += 3) px(x + i, y, '#ffffff');               // snow on its top edge
     const FM = (t, cx, yy, mw, c, k) => { if (Wn.RK15 && RK15.miniFit) RK15.miniFit(t, cx, yy, mw, c, k); else textMini(t, cx, yy, c); };
     FM('WINTER', L - 14.5, 2.5, 21, '#0b1a20', .75); FM('LV' + lv, L - 14.5, 7.5, 21, '#1a4a16', .55);
    }
   } catch (e) { fail('wbtn', e); }
   return r;
  };
 } catch (e) { fail('wrapLeft', e); }

 Wn.BOXMENU602 = { LOG: LOG, SW: SW, season: () => BOXS, start: startOrContinue, end: endSeason, swapOut: swapOut, make: makeBoxSeason };
})();
