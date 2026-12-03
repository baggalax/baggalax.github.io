/* v631gfix10.js - BAGGA LAX 1.6 B30 (Friday): ELVES / CLAUSE / BEARD DODGES IN BOX USE BOX SPRITES. Load after v631gfix9.js.
 * Bug (Charlie): Santa Fe Elves box players drew as FIELD sprites (field helmet, cleats, no box gear) during dodges.
 * Cause: the dodge drawer calls draw12ns with raw field names ('run2', d8 ...). v631art (outer wrapper) turns the raw name
 *  into its elf / Clause / beard variant ('run2~x610es~x631es') BEFORE the inner wrappers run, so v601boxspr's box mapping
 *  and v626dodgegear's gear variants (both only act on a raw name) never see it: field frame, no box gear.
 *  Gingerbreads / regular players were not hit (v631art leaves their names raw). Same loss of gear variants for elves on field.
 * Fix (kill __rl_no631dbx, read live): for a raw dodge name that v631art would change, this outermost wrapper first applies
 *  the same steps the normal path uses (box name in a box game, then the gear variants, as v626dodgegear does); v631art then
 *  adds its variant on top, exactly like the frame12 path. Every other draw12ns call passes through untouched.
 */
(function () {
 'use strict';
 const W = window;
 if (W.X631G10 || W.__rl_no631 || W.__rl_v124gb || typeof W.draw12ns !== 'function' || typeof RL12 === 'undefined' || !W.X631A) return;
 const L = W.X631G10 = { n: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(W.__rl_no631dbx || W.__rl_no631);
 const has = n => !!RL12.FR[n];
 const boxOn = () => { try { if (W.__rl_no601spr) return false; return !!(typeof game !== 'undefined' && game && game.box601); } catch (e) { return false; } };
 const BENCHM = { bench_idle0: 'bx_lobby0', bench_idle1: 'bx_lobby1', bench_cheer0: 'bx_bench_cheer0', bench_cheer1: 'bx_bench_cheer1' };
 function boxName(n) {   // = v626dodgegear / v601boxspr rules for a field player
  if (BENCHM[n] && has(BENCHM[n])) return BENCHM[n];
  if (/^pole_|^lobby_pole|^bx|^g_|goalie/.test(n)) return n;
  if (has('bx_' + n)) return 'bx_' + n;
  const m = /^d8([NS])[A-Z]*_(idle|run\d|cr\d|pidle|prun\d)_[RL]$/.exec(n);
  if (m) {
   const pose = m[2].replace(/^cr/, 'cradle').replace(/^pidle$/, 'idle').replace(/^prun/, 'run');
   const d = 'bx_d8' + m[1] + '_' + (/^cradle/.test(pose) ? 'idle' : pose) + '_R';
   if (has(d)) return d;
   if (has('bx_' + pose)) return 'bx_' + pose;
  }
  return n;
 }
 function gearFrame(n, gr) {   // = v626dodgegear gearFrame
  const step = (f, ...a) => { try { const r = f && f(n, ...a); if (r && has(r)) n = r; } catch (e) { fail('gf', e); } };
  if (/^bx/.test(n)) {
   step(W.GEARFX603 && GEARFX603.cleatVar, gr);
   step(W.SPR605 && SPR605.variant, gr, false);
  }
  step(W.W612 && W612.variant, gr);
  if (W.VAR601) step(VAR601.variant, gr);
  try { const it = gr.helmet && V17.BY[gr.helmet]; if (it && it.hat601 && W.WINTER601 && WINTER601.variant) step(WINTER601.variant, true, ''); } catch (e) {}
  return n;
 }
 const N0 = W.draw12ns;
 W.draw12ns = function (name) {
  try {
   const p = W.__v17p;
   if (!off() && p && p.pl && typeof name === 'string' && name.indexOf('~') < 0 && has(name) && !(X631A.off && X631A.off())) {
    const kit = arguments[3] || p._kit, gr = W.V17 && V17.gearOfP ? V17.gearOfP(p.pl, kit) : null;
    if (X631A.variant(name, p.pl, gr, kit) !== name) {   // only names v631art would turn into a variant
     let v = boxOn() ? boxName(name) : name;
     if (!W.__rl_no626dodgegear) v = gearFrame(v, gr || {});
     if (v !== name && has(v)) { const a = Array.prototype.slice.call(arguments); a[0] = v; L.n++; return N0.apply(this, a); }
    }
   }
  } catch (e) { fail('ns', e); }
  return N0.apply(this, arguments);
 };
})();
