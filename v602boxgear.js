/* v602boxgear.js - BAGGA LAX 1.6 B5: BOX GEAR RULES (box players only; field gear untouched).
 * Charlie: no VISORS on any box player; no LEATHER helmets on any box player (skaters + goalies); box GOALIES can't wear
 *   BAGGY SHORTS or SHORT SHORTS. Not offered in box pickers; if one is equipped it falls back to the default (box helmet /
 *   no visor / team shorts) in box.
 * HOW: items17's eqOf(pid) already passes every player's equips through V35.b35.eqHook (a global hook). Box players have
 *   their own ids (BX***-n), so the hook drops the banned slots for those ids only - the save is never changed (field cards
 *   keep their gear), every bake / game / lobby / card that reads a box player's gear gets the clean set. Pickers: while the
 *   box lobby is up (or a box player's gear is open), the banned tiles are hidden.
 * Kill switch: window.__rl_no602gear = true. No ids, keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXGEAR602) return;
 const off = () => !!(Wn.__rl_no602gear || Wn.__rl_v124gb);
 const LOG = { drop: 0, hide: 0, err: 0 };
 const isBoxId = pid => /^BX[A-Z]{3}-\d+$/.test(String(pid || ''));
 const item = id => (Wn.V17 && V17.BY && V17.BY[id]) || null;
 const leather = id => { const it = item(id); return /leather/i.test(String(id)) || !!(it && /LEATHER/.test(it.n || '')); };
 const GKSHORTS = { shorts_baggy: 1, shorts_short: 1 };
 const isGk = pid => { try { const p = PP(pid); return !!(p && (p.pos === 'G' || p.pos === 'g')); } catch (e) { return false; } };
 function banned(pid, slot, id) {
  if (!id) return false;
  if (slot === 'visor') return true;
  if (slot === 'helm' || slot === 'helmet') return leather(id);
  if ((slot === 'legs' || slot === 'shorts') && GKSHORTS[id]) return isGk(pid);
  return false;
 }
 function clean(pid, e) {
  if (off() || !isBoxId(pid) || !e || typeof e !== 'object') return e;
  let o = e;
  for (const k of Object.keys(e)) if (banned(pid, k, e[k])) { if (o === e) o = Object.assign({}, e); delete o[k]; LOG.drop++; }
  return o;
 }
 function hook() {
  if (!Wn.V35 || !V35.b35 || typeof V35.b35.eqHook !== 'function' || V35.b35.eqHook.__602) return !!(Wn.V35 && V35.b35 && V35.b35.eqHook && V35.b35.eqHook.__602);
  const H0 = V35.b35.eqHook;
  const H = function (pid, e) { return clean(pid, H0.apply(this, arguments)); };
  H.__602 = 1; V35.b35.eqHook = H;
  return true;
 }
 if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 40) clearInterval(iv); }, 250); }
 // the in-game gear map (game.g17.gear) is built at newGame: clean it for box games too
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function () {
   const r = NG0.apply(this, arguments);
   try { const G = game; if (G && G.box601 && G.g17 && G.g17.gear) for (const pid in G.g17.gear) G.g17.gear[pid] = clean(pid, G.g17.gear[pid]); } catch (e) { LOG.err++; }
   return r;
  };
 } catch (e) { LOG.err++; }
 // pickers: hide the banned tiles while box gear is on screen
 function boxCtx() { try { return (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) || (typeof game !== 'undefined' && game && game.box601); } catch (e) { return false; } }
 setInterval(() => {
  try {
   if (off() || !boxCtx()) return;
   for (const el of document.querySelectorAll('.c17[data-v]')) {
    const id = el.getAttribute('data-v'), it = item(id); if (!it) continue;
    const bad = it.slot === 'visor' || ((it.slot === 'helm' || it.slot === 'helmet') && leather(id));
    if (bad && el.style.display !== 'none') { el.style.display = 'none'; LOG.hide++; }
   }
  } catch (e) { LOG.err++; }
 }, 300);
 Wn.BOXGEAR602 = { LOG: LOG, clean: clean, banned: banned };
})();
