/* v682rush.js - BAGGA LAX 1.6 / 1.7 (Friday): RANKED RUSH HOUR, 4:00-5:30 PM New York time, every day (Charlie, Dec 12 2026).
 *  Kill switch: window.__rl_no682rush
 * Ask: every online win in Ranked Rush Hour = 2x rank points + 20 dimes; every completed online loss = +5 dimes (rank loss
 *  normal). Same for everyone, no picking, wins vs real players and ghosts. Server time decides, server validates.
 *  Show it: a bright pulsing RUSH HOUR tag with the countdown on the ONLINE button (PLAY page) and the PLAY tile (home
 *  lobby); before it starts the same tag says the local start time, and STARTS IN mm:ss in the hour before. A banner in the
 *  Locker League lobby. A pop-up when it starts / when the app opens during it (PLAY / IGNORE / DON'T SHOW AGAIN); in a game
 *  only a small corner banner (never pauses or covers play; tapping it opens the pop-up after the game).
 * How: the window + the clock come from OG680's pulse (server time; DST handled by the server). The server adds
 *  rush = { on, x2, dimes } to a Locker League 'result' answer when the match started inside the window; this file pays
 *  those dimes ONCE per match id (V17.addChinos). The 2x is already inside the server's rank points (delta).
 *  No server update = no pulse = nothing shown, nothing paid (today's behaviour).
 */
(function () {
 'use strict';
 const Wn = window;
 const O = () => Wn.OG680;
 const off = () => !!(Wn.__rl_no682rush || !Wn.OG680 || OG680.off());
 const LOG = { pop: 0, paid: 0, err: [] };
 const fail = (w, e) => { try { LOG.err.push(w + ': ' + String(e && e.message || e)); if (LOG.err.length > 20) LOG.err.shift(); } catch (x) {} };
 const R = () => { const o = O(); return o && o.P.have && o.P.rush || null; };
 function st() { // { on, left, until, start, end }
  const r = R(); if (!r) return null;
  const n = O().sNow(), s = +r.start, e = +r.end;
  if (n >= s && n < e) return { on: true, left: e - n, start: s, end: e, r: r };
  if (n < s) return { on: false, until: s - n, start: s, end: e, r: r };
  return null; // past the end: wait for the next pulse to send tomorrow's window
 }
 const startTxt = s => { try { return new Date(s).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toUpperCase(); } catch (e) { return '4:00 PM'; } };
 function tagTxt() {
  const S = st(); if (!S) return null;
  if (S.on) return 'RUSH HOUR ' + O().hms(S.left);
  if (S.until <= 36e5) return 'RUSH HOUR IN ' + O().hms(S.until);
  return 'RUSH HOUR ' + startTxt(S.start);
 }
 const rewardLines = r => { const a = r && r.winDimes != null ? r.winDimes | 0 : 20, b = r && r.lossDimes != null ? r.lossDimes | 0 : 5; return [['WIN: 2X RANK POINTS + ' + a + ' DIMES', '#7dff7a'], ['LOSS: +' + b + ' DIMES', '#cfe']]; };
 // ---------- pop-up / corner banner ----------
 const PF = () => O().PF;
 let pend = false; // tapped the in-game banner: open the pop-up after the game
 function showPop(S) {
  LOG.pop++;
  O().popup({ id: 'rush', accent: '#ff5a2a', title: 'RANKED RUSH HOUR IS ON', lines: [['ENDS IN ' + O().hms(S.left), '#ffd23a', 'rl682'], ...rewardLines(S.r)], buttons: [
   ['PLAY', '#ff9a3d', () => { O().popClose('rush'); seen(S); O().goSearch('rush'); }],
   ['IGNORE', '#c9d6d9', () => { O().popClose('rush'); seen(S); }],
   ["DON'T SHOW AGAIN", '#5a6570', () => { O().popClose('rush'); seen(S); PF().r = 1; O().savePF(); }]] });
 }
 const seen = S => { PF().rs = S.start; O().savePF(); };
 function tick() {
  if (off()) { try { O() && O().popClose('rush'); O() && O().cornerOff('rush'); } catch (e) {} return; }
  const S = st(), o = O();
  if (!S || !S.on || PF().r || !o.signed()) { o.cornerOff('rush'); if (o.popOpen('rush')) o.popClose('rush'); pend = false; return; }
  if (o.popOpen('rush') && (o.inGame() || o.llBusy())) o.popClose('rush'); // a match started under it: never over play
  if (o.popOpen('rush')) { o.popLine('rl682', 'ENDS IN ' + o.hms(S.left)); return; }
  if (PF().rs === S.start && !pend) { o.cornerOff('rush'); return; } // already shown / answered for this Rush Hour
  if (o.inGame()) { o.corner('rush', { text: pend ? 'RUSH HOUR - AFTER THIS GAME' : 'RANKED RUSH HOUR ' + o.hms(S.left), dot: '#ff5a2a', tap: () => { pend = true; }, close: () => { pend = false; seen(S); o.cornerOff('rush'); } }); return; }
  o.cornerOff('rush');
  if (o.llBusy() || o.popOpen() || o.overlayUp()) return;
  if (typeof screen !== 'undefined' && screen === 'final') return; // the score screen first
  pend = false; showPop(S);
 }
 setInterval(() => { try { tick(); } catch (e) { fail('tick', e); } }, 500);
 // ---------- canvas tags: ONLINE button (PLAY page), PLAY tile (home), Locker League lobby banner ----------
 function pill(x, y, s, big) { // bright, pulsing; x,y = top-right corner
  const t = performance.now() / 1000, a = .72 + .28 * Math.abs(Math.sin(t * 3)), w = textW(s) + 8, h = 9;
  g.save(); g.globalAlpha = a;
  rect(x - w, y + 1, w, h, '#000'); rect(x - w, y, w, h, big ? '#ff5a2a' : '#ff7a1a'); rect(x - w, y, w, 1, '#ffd23a');
  text(s, x - w + 4, y + 2, 1, '#ffffff');
  g.restore(); void big;
 }
 function drawTags() {
  const s = tagTxt(); if (!s || typeof uiSpecs === 'undefined') return;
  const sc = typeof screen !== 'undefined' ? screen : '';
  if (sc === 'menu') {
   for (const u of uiSpecs) {
    const k = String(u.key || ''), lb = String(u.label || '');
    if (lb === 'ONLINE' && /^menu/.test(k) && u.w > 60) pill(Math.round(u.x + u.w - 14), Math.round(u.y + 2), s, true);
    else if (lb === 'PLAY' && /^menu/.test(k) && u.w > 60 && u.h > 30) {
     // Dec 27 (Charlie: RUSH HOUR covered END SEASON): with the END SEASON chip in the card's bottom-right, the tag hangs on the
     // card's bottom edge right under the chip (like START HERE hangs on the top edge), clear of PRACTICE / PLAYMAKER below
     const e0 = uiSpecs.find(e => /END SEASON/.test(String(e.label || '') + String(e.key || '')) && e.x < u.x + u.w && e.x + e.w > u.x && e.y < u.y + u.h && e.y + e.h > u.y);
     pill(Math.round(u.x + u.w - 6), Math.round(e0 ? Math.max(u.y + u.h - 4, e0.y + e0.h - 1) : u.y + u.h - 12), s, true);
    }
   }
  }
  if (sc === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && Wn.RK15LL && RK15LL.mode === 'lobby' && !RK15LL.view && !RK15LL.anim) {
   const f = uiSpecs.find(u => /^gear17\|FIND MATCH$/.test(String(u.key || ''))); if (!f) return;
   const S = st(), b = S && S.on ? 'RUSH HOUR - 2X RANK - ' + O().hms(S.left) : s;
   const t = performance.now() / 1000, a = .8 + .2 * Math.abs(Math.sin(t * 3)), w = Math.min(f.w - 4, textW(b) + 10), x = Math.round(f.x + f.w / 2 - w / 2), y = Math.round(f.y + f.h - 4);
   g.save(); g.globalAlpha = a; rect(x, y + 1, w, 9, '#000'); rect(x, y, w, 9, S && S.on ? '#ff5a2a' : '#a8461a'); rect(x, y, w, 1, '#ffd23a');
   if (textW(b) <= w - 6) text(b, x + w / 2, y + 2, 1, '#ffffff', 'center'); else RK15.miniFit(b, x + w / 2, y + 2.5, w - 6, '#ffffff', .8);
   g.restore();
  }
 }
 const r0 = Wn.render;
 if (typeof r0 === 'function') Wn.render = function () { const r = r0.apply(this, arguments); try { if (!off()) drawTags(); } catch (e) { fail('draw', e); } return r; };
 // ---------- pay the Rush Hour dimes the server confirmed (once per match) ----------
 function wrapCall() {
  const C0 = Wn.RK15 && RK15.call; if (!C0 || C0.__r682) return;
  const C1 = async function (k, a) {
   const j = await C0.apply(this, arguments);
   try {
    if (k === 'result' && !off() && j && j.ok && j.rush && j.st === 'done') {
     const mid = String(j.mid || (a && a.mid) || ''), d = Math.max(0, Math.min(50, j.rush.dimes | 0)), P = PF(), paid = Array.isArray(P.paid) ? P.paid : [];
     if (mid && d > 0 && !paid.includes(mid)) {
      paid.push(mid); P.paid = paid.slice(-40); O().savePF();
      LOG.paid += d; if (Wn.V17 && V17.addChinos) V17.addChinos(d, 'RUSH HOUR');
     }
    }
   } catch (e) { fail('pay', e); }
   return j;
  };
  for (const q in C0) try { C1[q] = C0[q]; } catch (e) {}
  C1.__r682 = 1; RK15.call = C1;
 }
 setInterval(() => { try { wrapCall(); } catch (e) {} }, 1000); try { wrapCall(); } catch (e) {}
 Wn.RUSH682 = { LOG, st, tagTxt, showPop };
})();
