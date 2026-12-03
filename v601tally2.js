/* v601tally2.js - BAGGA LAX 1.6 B4: JOHNNY TALLY (Winter Pass level 100, legacy tier 100) drawn as a BOX player.
 * Bug: his card art (pass tile, card popup, pack reveal, locker) showed a FIELD player in a red kit.
 * Cause: the card art (cards22 artCanvas) uses its own internal kit table (LEGKIT) - v601tally only changed the exported
 *   V22.kitOf, so the art fell back to a team kit; and the art always draws the field frame 'idle'.
 * Fix: the legacy card art for LEG-4 is drawn from the BOX side frame (box helmet, ears, long sleeves, shoes) through
 *   cards22's own art hook (HON25.art, asked first by artCanvas), and his kit is the LEGACY GOLD kit in LEGKIT + kitOf,
 *   so every place that draws him (card art, lineup, lobby) uses it. The card itself keeps the game's legacy card
 *   styling (gold legacy frame, LEGACY row) like every other legacy player. In box games / the box lobby he is a box
 *   sprite like everyone there.
 * No ids, storage keys or net messages change. Kill switch: window.__rl_no601tally2 = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.TALLY601B) return;
 const off = () => !!(Wn.__rl_no601tally2 || Wn.__rl_v124gb);
 const PID = 'LEG-4';
 // B5 (Charlie): no LEGACY GOLD kit - he wears his normal box uniform (the legacy kit v601tally gave him: white helmet,
 // blue jersey); the GOLD is the card background (the pale gold legacy card, like Old Foxworth), see v602fix.js.
 const KIT0 = { jersey: '#e8b830', trim: '#5a3a0a', helm: '#e8b830', shorts: '#5a3a0a' };
 const KIT = (Wn.V22 && V22.LEGKIT && V22.LEGKIT[PID] && V22.LEGKIT[PID].jersey !== KIT0.jersey) ? Object.assign({}, V22.LEGKIT[PID]) : (Wn.V22 && V22.kitOf ? Object.assign({}, V22.kitOf(PID)) : KIT0);
 const LOG = { err: 0, lastErr: null, art: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601tally2', w, e); } catch (x) {} };
 try {
  if (Wn.V22) {
   if (V22.LEGKIT && !off()) V22.LEGKIT[PID] = Object.assign({}, KIT);
   const K0 = V22.kitOf;
   if (typeof K0 === 'function') V22.kitOf = function (pid) { if (pid === PID && !off()) return Object.assign({}, KIT); return K0.apply(this, arguments); };
  }
 } catch (e) { fail('kit', e); }
 const cache = {};
 function art(sil) {
  const k = sil ? 's' : 'n'; if (cache[k]) return cache[k];
  const name = RL12.FR.bx_idle ? 'bx_idle' : 'idle', f = RL12.FR[name];
  const c = document.createElement('canvas'); c.width = 32; c.height = 32;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const p = PP(PID), ax = Math.round(16 - f[3][0].length / 2 + f[0]), ay = 30;
  const was = Wn.__box601spr; Wn.__box601spr = 1;            // box context for the stick / frame passes
  try {
   const drawn = Wn.V17 && V17.drawP && V17.drawP(x, name, { x: ax, y: ay, pl: p }, KIT, true);
   if (!drawn) RL12.draw(x, name, ax, ay, KIT, true, { skin: 0 });
  } catch (e) { fail('draw', e); }
  finally { Wn.__box601spr = was; }
  if (sil) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#05080b'; x.fillRect(0, 0, 32, 32); x.globalCompositeOperation = 'source-over'; }
  LOG.art++;
  return (cache[k] = c);
 }
 function hook() {
  const H = Wn.HON25; if (!H || typeof H.art !== 'function' || H.art.__t601) return !!(H && H.art && H.art.__t601);
  const A0 = H.art;
  const A1 = function (pid, tid, sil) { if (pid === PID && !off() && typeof RL12 !== 'undefined') { try { return art(sil); } catch (e) { fail('art', e); } } return A0.apply(this, arguments); };
  A1.__t601 = 1; H.art = A1; return true;
 }
 if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 40) clearInterval(iv); }, 250); }
 Wn.TALLY601B = { LOG, KIT, art };
})();
