// ===== BAGGA LAX v603mm.js - 1.6 B6: RANKED MATCH - FASTER IN, A REAL "MATCH FOUND" SCREEN, NO DEAD SCREEN IF THEY LEAVE =====
// Problem (Charlie): FIND MATCH -> playing takes long; players quit while they wait.
// Measured (two-phone sim + code): queue poll every 2 s; 3 s MATCH FOUND countdown before the room is even opened; then the
//   plain room screen (looks dead) while both phones write team / ready through the room server (0.7 s lobby polls, ready
//   re-sends in 1.5 s turns, see B77); then pregame: 2.3 s before the coin flip, up to 6 s for the toss pick, 1.5 s show;
//   then the faceoff set ~5 s. Room->faceoff in the sim (instant server) = ~18 s, ~7 s of it fixed waits.
// Client fixes (no rule, protocol or server change):
//  1. Vs a player the room opens THE MOMENT the match is found (the 3 s countdown is replaced by the loading screen below,
//     which shows the same two players). Bots keep their 5 s countdown (it is their pregame).
//  2. MATCH FOUND loading screen over the room until kick-off: both names + teams, a progress bar with the real step
//     (JOINING ROOM -> OPPONENT IN -> TEAMS IN -> BOTH READY -> STARTING), and LEAVE.
//  3. Pregame of a ranked player match: the coin flip starts after 0.8 s instead of 2.3 s.
//  4. Opponent gone while loading (left the room / not seen for 8 s / link dead before kick-off): straight back to
//     searching with "OPPONENT LEFT - FINDING NEW MATCH" (that match id is never taken again, as B74).
//  5. Timing log of every step: window.__mm603.log (FIND -> found -> room -> teams -> ready -> start -> pregame -> coin ->
//     faceoff), also printed to the console once per match.
// Kill switch: window.__rl_no603mm.
(function () {
 'use strict';
 const Wn = window, LL = Wn.RK15LL, N = Wn.RLNET;
 if (!LL || !N || Wn.__mm603) return;
 const off = () => !!Wn.__rl_no603mm;
 const MM = Wn.__mm603 = { log: [], cur: null, left: 0, err: null };
 const nowS = () => performance.now() / 1000;
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 const fail = (w, e) => { MM.err = w + ': ' + String(e && e.message || e).slice(0, 160); };
 function mark(k) {
  const c = MM.cur; if (!c || c.m[k] != null) return;
  c.m[k] = +(nowS() - c.t0).toFixed(2);
  if (k === 'faceoff') { MM.log.push(c); if (MM.log.length > 10) MM.log.shift(); try { console.log('[mm603]', JSON.stringify(c.m)); } catch (e) {} }
 }
 let prevSrch = false, msg = null, msgT = 0, inRoomT = 0, sawGuest = false, pvpKey = null;
 function leaveToSearch(why) {
  MM.left++;
  try { const mid = LL.match && LL.match.mid; if (mid) (LL.left74 = LL.left74 || new Set()).add(mid); } catch (e) {}
  try { if (N.inGame && N.endOnlineGame) N.endOnlineGame('OPPONENT LEFT'); } catch (e) {}
  try { if (N.code) N.leave(); } catch (e) {}
  LL.pvp = null; LL.match = null; try { game = null; } catch (e) {}
  try { N.myTeam = null; N.oppTeam = null; } catch (e) {}
  msg = 'OPPONENT LEFT - FINDING NEW MATCH'; msgT = nowS();
  try { LL.open(); } catch (e) { fail('open', e); }
  let n = 0; const iv = setInterval(() => {   // press FIND MATCH as soon as the lobby has drawn it
   try { const inLL = scr() === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && LL.mode === 'lobby' && !LL.view; const s = inLL ? (typeof uiSpecs !== 'undefined' ? uiSpecs : []).find(u => /FIND MATCH$/.test(String(u.label)) && typeof u.fn === 'function') : null; if (s) { clearInterval(iv); s.fn(); MM.cur = { t0: nowS(), m: { find: 0 }, again: why }; } else if (++n > 60) clearInterval(iv); } catch (e) { clearInterval(iv); }
  }, 100);
 }
 // ---- watch the flow ----
 setInterval(() => {
  try {
   if (off()) return;
   const t = nowS(), s = scr(), G = G0();
   // search started (FIND MATCH) / found
   const srch = LL.mode === 'search' || LL.mode === 'offer';
   if (srch && !prevSrch && !(MM.cur && MM.cur.again && t - MM.cur.t0 < 2)) MM.cur = { t0: t, m: { find: 0 } };
   prevSrch = srch;
   if (LL.mode === 'found' && LL.match) {
    mark('found');
    // 1: a real player -> open the room now (the countdown's end does it on the next frame)
    if (!LL.match.bot && LL.__f603 !== (LL.match.mid || LL.match.code)) { LL.__f603 = LL.match.mid || LL.match.code; LL.foundT = (LL.foundT || t) - 30; }
   }
   const P = LL.pvp, inRoom = !!(P && N.code && N.code === P.code);
   if (P && pvpKey !== P.code) { pvpKey = P.code; inRoomT = 0; sawGuest = false; }
   if (inRoom && !MM.cur) MM.cur = { t0: t, m: {} };   // came in without FIND MATCH on this phone (e.g. a rejoin): time from the room
   if (inRoom && !N.inGame) {
    mark('room');
    if (!inRoomT) inRoomT = t;
    const L = N.lobby || {}, st = L.state || {}, o = N.side === 'h' ? 'g' : 'h';
    if (L.hasGuest) { sawGuest = true; mark('opp_in'); }
    if (st.hteam && st.gteam) mark('teams');
    if (st.hready && st.gready) mark('ready');
    if (st.start) mark('start');
    // 4: opponent gone while loading
    const seen = L.seen && L.seen[o];
    const gone = (sawGuest && N.side === 'h' && L.hasGuest === false) || (seen != null && seen > 8000 && t - inRoomT > 8) || (t - inRoomT > 45 && !st.start);
    if (gone) leaveToSearch(sawGuest ? 'left' : 'timeout');
   }
   if (N.inGame && P && G) {
    if (s === 'pregame') {
     mark('pregame');
     // 3: coin flip after 0.8 s (host runs the pregame clock; 2.2 s was the old wait)
     if (N.side === 'h' && !G.__pre603 && (G.preT || 0) > .8 && (G.preT || 0) < 2.2) { G.__pre603 = 1; G.preT = 2.25; }
     if (G.coin && G.coin.phase === 'done') mark('coin');
     if (N.link && !N.link.connected && !G.coin) leaveToSearch('dead');
    }
    if (s === 'faceoff') { mark('coin'); mark('faceoff'); }
   }
  } catch (e) { fail('tick', e); }
 }, 100);
 // ---- 2: the MATCH FOUND loading screen ----
 const R0 = Wn.render;
 const step = () => {
  const L = N.lobby || {}, st = L.state || {};
  if (st.start || N.inGame) return [ 5, 'STARTING' ];
  if (st.hready && st.gready) return [ 4, 'BOTH READY' ];
  if (st.hteam && st.gteam) return [ 3, 'TEAMS IN - GETTING READY' ];
  if (L.hasGuest || N.side === 'g') return [ 2, 'OPPONENT IN - SENDING TEAMS' ];
  return [ 1, 'JOINING ROOM' ];
 };
 function drawLoading() {
  const P = LL.pvp, L = N.lobby || {}, st = L.state || {}, host = N.side === 'h';
  const m = LL.match || {}, o = m.opp || {};
  const meN = (Wn.RK15 && RK15.mine && RK15.mine().u) || 'YOU', opN = o.u || 'OPPONENT';
  const tn = id => { try { return id ? T(id).name || id : ''; } catch (e) { return ''; } };
  const meT = tn(host ? st.hteam : st.gteam) || tn(P && P.tid), opT = tn(host ? st.gteam : st.hteam) || (o.team && o.team.name) || '';
  rect(0, 0, W, H, '#060a0e');
  const cx = Math.round(W / 2), t = nowS();
  for (let y = 0; y < H; y += 4) rect(cx - 1, y, 2, 2, 'rgba(255,210,58,.35)');
  const bw = Math.min(150, Math.round(W * .42));
  rect(cx - 60, 14, 120, 13, '#0b1a20'); rect(cx - 60, 14, 120, 1, '#7dff7a'); text('MATCH FOUND', cx, 18, 1, '#7dff7a', 'center');
  const side = (x, nm, tm, col) => { rect(x - bw / 2, 40, bw, 40, 'rgba(11,26,32,.95)'); rect(x - bw / 2, 40, bw, 1, col); text(String(nm).toUpperCase().slice(0, 18), x, 48, 1, '#ffffff', 'center', '#000'); text(String(tm || '...').toUpperCase().slice(0, 22), x, 62, 1, '#ffe14d', 'center'); };
  side(Math.round(W * .25), meN, meT, '#8fe3f0'); side(Math.round(W * .75), opN, opT, '#ff9a4a');
  g.fillStyle = '#ffa63d'; g.beginPath(); g.arc(cx, 60, 11, 0, Math.PI * 2); g.fill(); text('VS', cx, 57, 1, '#ffffff', 'center', '#000');
  const [k, lab] = step(), pw = Math.round(W * .7), px = cx - Math.round(pw / 2), py = 98;
  const want = k / 5, M = drawLoading; M.p = M.p == null ? 0 : M.p + (want - M.p) * .12;
  rect(px - 1, py - 1, pw + 2, 10, '#000'); rect(px, py, pw, 8, '#1c2a33'); rect(px, py, Math.round(pw * Math.min(1, M.p + .02 * Math.sin(t * 4) + .02)), 8, '#7dff7a');
  text(lab + '...', cx, py + 14, 1, '#cfe', 'center');
  text('LOADING THE MATCH - DON\'T LEAVE, IT IS COMING', cx, py + 26, 1, '#9fb8c4', 'center');
  // swallow taps under the screen, keep a way out
  hit('MM603 BG', 0, 0, W, H, () => {}, 'MM603 BG');
  button('LEAVE', cx - 24, H - 22, 48, 13, () => { try { const mid = LL.match && LL.match.mid; if (mid) (LL.left74 = LL.left74 || new Set()).add(mid); N.leave(); } catch (e) {} LL.pvp = null; try { LL.open(); } catch (e) {} }, { bg: '#c9d6d9' });
 }
 if (typeof R0 === 'function') Wn.render = function () {
  const r = R0.apply(this, arguments);
  try {
   if (!off()) {
    const P = LL.pvp;
    if (P && N.code === P.code && !N.inGame && (scr() === 'onLobby' || scr() === 'vsRoster')) drawLoading(); else drawLoading.p = null;
    if (msg && nowS() - msgT < 3) { const w = textW(msg) + 12; rect(Math.round(W / 2 - w / 2), 17, w, 12, '#05080b'); rect(Math.round(W / 2 - w / 2), 17, w, 1, '#ff9a4a'); text(msg, W / 2, 20, 1, '#ffb14d', 'center'); } else msg = null;
   }
  } catch (e) { fail('draw', e); }
  return r;
 };
})();
