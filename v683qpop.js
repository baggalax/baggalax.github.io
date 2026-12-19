/* v683qpop.js - BAGGA LAX 1.6 / 1.7 (Friday): "SOMEONE'S ONLINE" QUEUE POP-UP (Charlie, Dec 12 2026). Kill: window.__rl_no683qpop
 * Ask: when a player starts searching in Locker League and NOBODY else is searching, every other signed-in player with the
 *  app open gets a notice: their username, card team, rank + JOIN / IGNORE / DON'T SHOW AGAIN. Menus: a normal pop-up.
 *  In a game: a small corner banner that never pauses or covers play; tapping it opens the pop-up after the game (if they
 *  are still searching). Not shown when someone else is searching too, once they found a match, or after DON'T SHOW AGAIN
 *  (saved; SETTINGS > ONLINE ALERTS turns it back on). JOIN = straight into a match with them.
 * How: OG680's pulse carries lone = { u, team, tier, div, t0 } (the server sends it only when exactly one player, not me,
 *  is in the queue and unmatched). JOIN opens Locker League and starts the normal search with join:<their name>; a patched
 *  server pairs the two of us at once (any rank gap). The match itself is the normal Locker League match (no protocol change).
 *  No server update = no lone = nothing shown.
 */
(function () {
 'use strict';
 const Wn = window;
 const O = () => Wn.OG680;
 const off = () => !!(Wn.__rl_no683qpop || !Wn.OG680 || OG680.off());
 const LOG = { pop: 0, join: 0, err: [] };
 const fail = (w, e) => { try { LOG.err.push(w + ': ' + String(e && e.message || e)); if (LOG.err.length > 20) LOG.err.shift(); } catch (x) {} };
 const DONE = new Set(); // u|t0 answered this session (IGNORE, JOIN, closed banner)
 let pend = null, join = null; // pend: tapped the in-game banner; join: { u, until }
 const key = l => String(l.u).toLowerCase() + '|' + (l.t0 || 0);
 const cn = s => { try { return RK15.cname(s); } catch (e) { return String(s || '').toUpperCase(); } };
 function rankTxt(l) { try { const o = { tier: l.tier || 'SQUID', div: l.div || 1, ranked: true }; RK15.norm && RK15.norm(o); return RK15.fmt ? RK15.fmt(o) : RK15.lbl(o.tier, o.div); } catch (e) { return String(l.tier || ''); } }
 function showPop(l) {
  LOG.pop++;
  const k = key(l);
  O().popup({ id: 'queue', accent: '#7dff7a', title: cn(l.u) + ' IS SEARCHING', lines: [[cn(l.team || 'CARD TEAM'), '#ffd23a'], [rankTxt(l), (RK15.tierOf ? RK15.tierOf(l.tier || 'SQUID').L : '#cfe')]], buttons: [
   ['JOIN', '#7dff7a', () => { DONE.add(k); O().popClose('queue'); doJoin(l); }],
   ['IGNORE', '#c9d6d9', () => { DONE.add(k); O().popClose('queue'); }],
   ["DON'T SHOW AGAIN", '#5a6570', () => { DONE.add(k); O().popClose('queue'); O().PF.q = 1; O().savePF(); }]] });
 }
 function doJoin(l) { LOG.join++; join = { u: String(l.u), until: Date.now() + 45e3 }; O().goSearch('join'); }
 function tick() {
  const o = O();
  if (off() || !o.signed() || o.PF.q) { if (o) { o.cornerOff('queue'); if (o.popOpen('queue')) o.popClose('queue'); } pend = null; return; }
  const l = o.P.have ? o.P.lone : null, me = (() => { try { return String(RK15.mine().u || '').toLowerCase(); } catch (e) { return ''; } })();
  const live = l && String(l.u).toLowerCase() !== me && !DONE.has(key(l)) ? l : null;
  if (!live || o.llBusy()) { o.cornerOff('queue'); if (o.popOpen('queue')) o.popClose('queue'); if (!live) pend = null; return; }
  if (o.popOpen('queue') && o.inGame()) o.popClose('queue'); // a match started under it: never over play
  if (o.popOpen('queue')) return;
  if (o.inGame()) {
   const k = key(live);
   o.corner('queue', { text: pend === k ? cn(live.u) + ' - JOIN AFTER THIS GAME' : cn(live.u) + ' IS SEARCHING', dot: '#7dff7a', tap: () => { pend = k; }, close: () => { DONE.add(k); pend = null; o.cornerOff('queue'); } });
   return;
  }
  o.cornerOff('queue');
  if (typeof screen !== 'undefined' && screen === 'final') return;
  if (o.popOpen() || o.overlayUp()) return; // another pop-up (Rush Hour, a game pop-up) first
  pend = null; showPop(live);
 }
 setInterval(() => { try { tick(); } catch (e) { fail('tick', e); } }, 500);
 // JOIN: the normal FIND MATCH queue call carries join:<their name> (an older server ignores it)
 function wrapCall() {
  const C0 = Wn.RK15 && RK15.call; if (!C0 || C0.__q683) return;
  const C1 = function (k, a) {
   const args = Array.prototype.slice.call(arguments);
   try { if (k === 'queue' && join && Date.now() < join.until && !off()) a = Object.assign({}, a || {}, { join: join.u }); else if (k === 'queue' && join && Date.now() >= join.until) join = null; } catch (e) {}
   if (k === 'cancel' || k === 'bot') join = null;
   args[1] = a; return C0.apply(this, args);
  };
  for (const q in C0) try { C1[q] = C0[q]; } catch (e) {}
  C1.__q683 = 1; RK15.call = C1;
 }
 setInterval(() => { try { wrapCall(); } catch (e) {} }, 1000); try { wrapCall(); } catch (e) {}
 Wn.QPOP683 = { LOG, showPop, doJoin, get join() { return join; }, get pend() { return pend; } };
})();
