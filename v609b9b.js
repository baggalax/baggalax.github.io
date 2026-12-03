/* v609b9b.js - BAGGA LAX 1.6 B9b (Friday). Kill switch (all): window.__rl_no609b9b. Parts:
 * A) EDIT NAMES: BOX tab (__rl_no609b9bnames). Ask (Charlie): rename box teams + players like every other league.
 *    Cause: the names system (names31) only registers the RL_DATA / college / world teams at boot; the box teams
 *    (v601box TEAMS6) were never handed to it, so EDIT NAMES had no BOX tab and saved names never reached box.
 *    Fix: at boot the 6 box teams + their players are registered with names31's own applyTeam (group 'BOX'), the same
 *    path every other team uses: saved renames apply to the box team (name, short name, badge letter) and its players
 *    (PLAYERS[id].n), the text-swap map picks them up, EXPORT / IMPORT / RESET ALL cover them (they work on the same
 *    stores). Box has no coaches and no league name, so no coach / league rows. Renames stay on this phone (ids unchanged).
 * B) BOX FIGHT GRAB OVER A BANNER (__rl_no609b9bgrab). Bug (Charlie): at a box faceoff the GRAB prompt showed on top of
 *    a PUSHING penalty banner and he couldn't grab. Cause: a fight starts as a banner ends (v14PreBanner); the box GRAB
 *    (v602boxfight) pauses the game while the 'banner' screen is still the current screen, so the old banner kept
 *    drawing under the GRAB bars (and looked like a call still waiting). Fix: while the GRAB runs, no banner / faceoff UI
 *    is drawn; the game is paused (no new calls can happen), the GRAB gets its full 1.8 s, then the fight and the queued
 *    banner (penalty, power play, faceoff) run in order as before.
 * C) CRASH GUARD (__rl_no609b9bchk): a long headless real-loop box game threw "Cannot read properties of null (reading
 *    'cd')" in updateDefense (G.chk = null). Every frame after that threw, so the game froze. Fix: a missing check-timer
 *    object is rebuilt (same fields the game creates) before updateLive / updateDefense run.
 * D) 1.6 B10: SAME PLAYER TWICE AFTER A FACEOFF (__rl_no609b10dup). Bug (Jonny QA): after a GOAL / BUZZER faceoff a
 *    stacked defender pair shook 9 px every frame for 1-2 s. Cause: liveFromFaceoff (field code) keeps the 3 faceoff men
 *    nearest the ball and fills the rest from the lineup unit (D[0..2] / A[0..2]); in box the faceoff men are whoever was
 *    on the floor, so a lineup card could already be on = the same card twice (one id, two bodies). The box guard follows
 *    players by card id, so the two bodies fought over one spot. Fix (box only, after every team rebuild): a second body
 *    with a card already on the floor takes the card of a man who was on the floor before the rebuild and is now missing
 *    (the nearest one), so the same five stay on and the guard skates him from where he really was. Nothing else changes.
 * No ids, rl_* keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.B9B || Wn.__rl_no609b9b || Wn.__rl_v124gb) return;
 const LOG = Wn.B9B = { err: 0, lastErr: null, names: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 /* ---------- A) box names ---------- */
 function boxNames() {
  if (Wn.__rl_no609b9bnames || !Wn.N31 || !N31.team || !Wn.BOX601 || !BOX601.TEAMS) return;
  try { BOX601.build(); } catch (e) { fail('build', e); return; }
  let bn = null; try { bn = typeof baseNums15 === 'function' ? baseNums15() : null; } catch (e) {}
  for (const t of BOX601.TEAMS) {
   if (!t || !t.roster || !t.roster.length || (N31.DEF.teams[t.id])) continue;
   const rows = t.roster.map(id => [ (PLAYERS[id] && PLAYERS[id].n) || '' ]), had = Object.prototype.hasOwnProperty.call(t, 'players');
   t.players = rows;
   try {
    N31.team(t, 'BOX', row => { const pid = t.roster[rows.indexOf(row)]; return { get: () => { try { return jerseyNo({ id: pid }); } catch (e) { return null; } }, set: v => { if (bn && pid) bn[pid] = v; } }; });
    rows.forEach((r, i) => { const p = PLAYERS[t.roster[i]]; if (p && r[0]) p.n = r[0]; });
    LOG.names++;
   } catch (e) { fail('team ' + t.id, e); }
   finally { if (!had) delete t.players; }
  }
  try { if (N31.ready) N31.ready(); } catch (e) {}
 }
 try { boxNames(); } catch (e) { fail('names', e); }
 /* ---------- C) check-timer guard ---------- */
 for (const fn of ['updateDefense', 'updateLive']) {
  try { const F0 = Wn[fn]; if (typeof F0 === 'function') Wn[fn] = function () { try { const G = typeof game !== 'undefined' ? game : null; if (!Wn.__rl_no609b9bchk && G && (!G.chk || typeof G.chk !== 'object')) { G.chk = { cd: 0, t: 0, n: 0 }; LOG.chk = (LOG.chk || 0) + 1; } } catch (e) {} return F0.apply(this, arguments); }; } catch (e) { fail('wrap ' + fn, e); }
 }
 /* ---------- D) no card twice after a rebuild ---------- */
 const LD = LOG.dup = { fix: 0, left: 0 };
 const skOf = (G, side) => (G.players || []).filter(p => p && p.pl && !(p.gk || p.role === 'G' || p.team === 'G' || p.team === 'G2') && p.team === side);
 function dedupe(G, before) {
  for (const side of ['O', 'D']) {
   const now = skOf(G, side), seen = new Map(), dups = [];
   for (const p of now.slice().sort((a, b) => (a.idx | 0) - (b.idx | 0))) { const id = p.pl.id; if (seen.has(id)) dups.push(p); else seen.set(id, p); }
   if (!dups.length) continue;
   const miss = (before[side] || []).filter(q => !seen.has(q.pl.id));
   for (const p of dups) {
    let bi = -1, bd = 1e9; miss.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; bi = i; } });
    if (bi < 0) { LD.left++; continue; }
    const q = miss.splice(bi, 1)[0]; p.pl = q.pl; seen.set(q.pl.id, p); LD.fix++;
   }
  }
 }
 for (const fn of ['liveFromFaceoff', 'setupPossession', 'startDefense', 'startDefenseLive', 'liveClear']) {
  try { const F0 = Wn[fn]; if (typeof F0 === 'function') Wn[fn] = function () {
   let G = null, before = null;
   try { G = typeof game !== 'undefined' ? game : null; if (!Wn.__rl_no609b10dup && G && G.box601 && !G.tutorial && Array.isArray(G.players)) before = { O: skOf(G, 'O').map(p => ({ pl: p.pl, x: p.x, y: p.y })), D: skOf(G, 'D').map(p => ({ pl: p.pl, x: p.x, y: p.y })) }; } catch (e) { fail('dupPre', e); }
   const r = F0.apply(this, arguments);
   try { if (before && game === G) dedupe(G, before); } catch (e) { fail('dup', e); }
   return r;
  }; } catch (e) { fail('wrap ' + fn, e); }
 }
 /* ---------- B) nothing under the GRAB ---------- */
 const grabOn = () => { try { return !Wn.__rl_no609b9bgrab && !!(Wn.BOXFIGHT602 && BOXFIGHT602.grab()); } catch (e) { return false; } };
 for (const fn of ['drawBanner', 'drawFaceoffUI']) {
  try { const F0 = Wn[fn]; if (typeof F0 === 'function') Wn[fn] = function () { if (grabOn()) { LOG.grabHide = (LOG.grabHide || 0) + 1; return; } return F0.apply(this, arguments); }; } catch (e) { fail('wrap ' + fn, e); }
 }
})();
