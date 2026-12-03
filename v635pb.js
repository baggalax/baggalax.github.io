/* v635pb.js - BAGGA LAX 1.6 B31 (Friday): BOX PLAYS AND FIELD PLAYS ARE SEPARATE PLAYBOOKS.
 * Charlie (Dec 3): "I'm also seeing my box plays in my playbook while I'm on field that shouldn't happen they should be separate".
 * Before: every saved play lived in one list (localStorage 'plays'); a play drawn in the BOX Playmaker was stored as a
 *  field play (x scaled back) and showed in the field playbook, and field plays ran in box squeezed to the rink.
 * Now: a play saved in the box Playmaker is tagged box635:1. In a box game / the box Playmaker / box playbook you see only
 *  box plays; everywhere else only field plays. Saving, editing, deleting and reordering in one book never touches the other
 *  (playsSave puts the other book's plays back). Plays saved before this update: a box one is spotted by its 6th skater
 *  parked behind the cage on the box rink's middle line (y 91, which the box Playmaker writes); everything else is field.
 * Same storage key, no new keys, no protocol change. Kill: window.__rl_no635pb (read live) -> one shared list as before.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PB635 || Wn.__rl_no635pb) return;
 if (typeof Wn.playsAll !== 'function' || typeof Wn.playsSave !== 'function') return;
 const off = () => !!Wn.__rl_no635pb;
 const L = { err: [], tag: 0 };
 const fail = (w, e) => { if (L.err.length < 8) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 120)); };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 function boxCtx() {
  const G = G0(), s = scr();
  try { if (/^(playmaker|pmSave|plays|pb29)$/.test(s) && Wn.FLOW609 && FLOW609.S && !(G && !G.over && !G.pm609)) return !!FLOW609.S.pmBox; } catch (e) {}
  return !!(G && G.box601 && (!G.over || s === 'final' || s === 'penalty' || s === 'timeout' || s === 'playbook'));
 }
 function isBoxPlay(p) {
  if (!p) return false;
  if (p.box635 != null) return !!p.box635;
  try { const s5 = p.start && p.start[5]; return !!(s5 && s5[1] === 91 && s5[0] >= 380); } catch (e) { return false; }
 }
 const raw = () => { try { const v = LS.get('plays', []); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
 const PA0 = Wn.playsAll, PS0 = Wn.playsSave;
 Wn.playsAll = function () {
  const all = PA0.apply(this, arguments);
  if (off()) return all;
  try { const bx = boxCtx(); return all.filter(p => isBoxPlay(p) === bx); } catch (e) { fail('all', e); return all; }
 };
 Wn.playsSave = function (list) {
  if (off() || !Array.isArray(list)) return PS0.apply(this, arguments);
  try {
   const bx = boxCtx(), ids = new Set(list.map(p => p && p.id).filter(Boolean));
   const other = raw().filter(p => p && Array.isArray(p.start) && Array.isArray(p.steps) && isBoxPlay(p) !== bx && !ids.has(p.id));
   if (bx) for (const p of list) if (p && Array.isArray(p.start) && Array.isArray(p.steps) && p.box635 == null) { p.box635 = 1; L.tag++; }
   if (!bx) for (const p of list) if (p && Array.isArray(p.start) && Array.isArray(p.steps) && p.box635 == null && isBoxPlay(p)) p.box635 = 0;   // a play kept in the field book stays field
   return PS0.call(this, list.concat(other));
  } catch (e) { fail('save', e); return PS0.apply(this, arguments); }
 };
 Wn.PB635 = { L: L, boxCtx: boxCtx, isBoxPlay: isBoxPlay };
})();
