/* v634guard.js - BAGGA LAX 1.6 B30 (Friday): NO INJURY THAT LEAVES A TEAM SHORT.
 * Ask (Charlie): before any injury takes a player out (box + field, every kind: lost teeth, concussions, ribs, season
 *  injuries, fight concussions, ejections that remove a player), check the team can still fill every spot. If taking him
 *  out would leave his team without a full lineup, he is not injured (no roll). Same for the season injury list, so a team
 *  can always play its next game.
 * How (wraps only, outermost; the game's own rules decide who can sub):
 *  - In a game: the game's own sub finder subFor(side, pid, false, 'list') must return at least one healthy player for his
 *    spot (goalie for a goalie, skater for a skater, injured / ejected / concussed players excluded). If not:
 *    injuryRoll (field roll + v602 box roll: teeth / concussion / ribs / other) returns false, concussionStart returns false,
 *    and in offline games the 3rd-penalty EJECTION is not made (the penalty itself still counts).
 *  - Season list (injAdd): after this injury the team must still have a healthy goalie (for a goalie) or as many healthy
 *    skaters as its lineup uses (for a skater); if not, the entry is not added.
 *  Online games: injuries and ejections are untouched (both phones must agree; nothing new is sent).
 * Kill switch: window.__rl_no634guard (read live). No ids, storage keys or net messages. Read-back: window.GUARD634.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GUARD634) return;
 const L = Wn.GUARD634 = { blocked: { roll: 0, conc: 0, eject: 0, list: 0 }, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no634guard || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const online = G => !!(G && (G.online || (G.meta && G.meta.online)));
 const sideOf = p => p && (p.team === 'O' ? 0 : p.team === 'D' ? 1 : null);
 // true = he can come off (a healthy player can take his spot), or he is not in a lineup spot at all
 function canLose(side, pid) {
  const G = G0();
  if (!G || !G.lu || side == null || !pid || typeof subFor !== 'function') return true;
  let l = null; try { l = subFor(side, pid, false, 'list'); } catch (e) { fail('list', e); return true; }
  return !Array.isArray(l) || l.length > 0;
 }
 L.canLose = canLose;
 try {
  const IR0 = Wn.injuryRoll;
  if (typeof IR0 === 'function') Wn.injuryRoll = function (kind, p) {
   try { const G = G0(); if (!off() && G && !online(G) && p && p.pl && !canLose(sideOf(p), p.pl.id)) { L.blocked.roll++; return false; } } catch (e) { fail('roll', e); }
   return IR0.apply(this, arguments);
  };
 } catch (e) { fail('wrapRoll', e); }
 try {
  const C0 = Wn.concussionStart;
  if (typeof C0 === 'function') Wn.concussionStart = function (p) {
   try {
    const G = G0();
    if (!off() && G && !online(G) && p && p.pl) { let s = null; try { s = typeof side14 === 'function' ? side14(p) : sideOf(p); } catch (e) { s = sideOf(p); } if (!canLose(s, p.pl.id)) { L.blocked.conc++; return false; } }
   } catch (e) { fail('conc', e); }
   return C0.apply(this, arguments);
  };
 } catch (e) { fail('wrapConc', e); }
 try {
  const P0 = Wn.penCountUp;
  if (typeof P0 === 'function') Wn.penCountUp = function (whoP, side) {
   try {
    const G = G0(), pl = whoP && whoP.pl;
    if (!off() && G && pl && !G.tutorial && !online(G)) {
     const fk = G.dup2504 && G.dup2504.includes(pl.id) ? side + '|' + pl.id : pl.id;
     const n = ((G.pf && G.pf[fk]) || 0) + 1, ej = typeof isEjected === 'function' ? isEjected(pl) : false;
     if (n >= 3 && !ej && !canLose(side === 'U' ? 0 : 1, pl.id)) { G.pf = G.pf || {}; G.pf[fk] = n; L.blocked.eject++; return false; }   // the penalty counts, no ejection
    }
   } catch (e) { fail('pen', e); }
   return P0.apply(this, arguments);
  };
 } catch (e) { fail('wrapPen', e); }
 // season list: the team must still be able to play its next game
 function listOk(teamId, pid) {
  if (typeof teamRosterIds !== 'function' || typeof PP !== 'function') return true;
  const me = PP(pid); if (!me) return true;
  let ros = []; try { ros = teamRosterIds(teamId, 'season') || []; } catch (e) { return true; }
  const hurt = id => { try { return typeof injOf === 'function' && !!injOf(id); } catch (e) { return false; } };
  const ok = ros.filter(id => id !== pid && PP(id) && !hurt(id));
  if (me.pos === 'G') return ok.some(id => PP(id).pos === 'G');
  let need = 0;
  try { const G = G0(); if (G && G.lu && typeof SLOTS !== 'undefined' && typeof slotGet === 'function') { const side = teamId === G.user ? 0 : teamId === G.opp ? 1 : -1; if (side >= 0) { const s = new Set(); for (const k of SLOTS) { const id = slotGet(G.lu[side], k[0]); if (id && PP(id) && PP(id).pos !== 'G') s.add(id); } need = s.size; } } } catch (e) {}
  if (!need) return true;   // no lineup to compare with: leave it to the game
  return ok.filter(id => PP(id).pos !== 'G').length >= need;
 }
 L.listOk = listOk;
 try {
  const A0 = Wn.injAdd;
  if (typeof A0 === 'function') Wn.injAdd = function (S, teamId, pid) {
   try { if (!off() && !online(G0()) && !listOk(teamId, pid)) { L.blocked.list++; return; } } catch (e) { fail('list', e); }
   return A0.apply(this, arguments);
  };
 } catch (e) { fail('wrapAdd', e); }
})();
