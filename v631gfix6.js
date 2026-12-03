/* v631gfix6.js - BAGGA LAX 1.6 B30 (Friday): CAREER WINTER BOX SEASON LOOKS LIKE BOX. Load after v631gfix5.js.
 * Bug (Charlie): during the career's winter BOX season (v630car) the career card (season screen, lobby card slot, career
 *  tiles, locker) and the career lobby (hero, bench, gear slots) still showed field players: field helmet, uniform, stick.
 * Cause: box sprites switch on only in a box context (v601boxspr: a box game, the BOX LAX lobby, or __box601spr). The career
 *  lobby is not the BOX LAX lobby, and card art decides box only from the card itself (a BX*** id or the player's box601
 *  flag, v605uicard) - your career player (CAR459-ME / his live card CAR459-L-*) is neither, so he was always drawn as field.
 * Fix (kill __rl_no631cbx, read live):
 *  - while the career is in its box winter (C.stage 'box' / C.lvl 'box'): the career lobby (PLAY CAREER page) is drawn in box
 *    context (hero, bench, team players, gear on them = the box quick play lobby look) and your career player + his live
 *    card carry the box601 flag, so every card drawn of him (career season screen, lobby card slot, career tiles, locker,
 *    pickers) gets box art in his box team's kit (the card art cache is per team, so the field card stays field).
 *  - when the box winter ends (back to the pro winter) the flag comes off and everything is field again.
 *  Box gear rules for him while in box: already v631gfix2 (+ v602 for his box teammates). No ids, keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X631G6 || Wn.__rl_no631 || Wn.__rl_v124gb || !Wn.CAR459) return;
 const LOG = { err: 0, errs: [], on: 0, offs: 0, rend: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(Wn.__rl_no631cbx || Wn.__rl_no631);
 const ME = () => CAR459.ME || 'CAR459-ME';
 function carBox() {
  if (off()) return false;
  try { const C = CAR459.get(); return !!(C && (C.stage === 'box' || C.lvl === 'box')); } catch (e) { return false; }
 }
 const liveId = () => { try { return Wn.V480 && V480.liveId ? V480.liveId() : null; } catch (e) { return null; } };
 const ids = () => [ME(), liveId()].filter(Boolean);
 // box601 flag on the career player while he plays his box winter (put on only by us: x631cbx marks it)
 function flags() {
  const want = carBox();
  for (const id of ids()) {
   const p = typeof PLAYERS !== 'undefined' ? PLAYERS[id] : null; if (!p) continue;
   if (want && !p.box601) { p.box601 = true; p.x631cbx = 1; LOG.on++; }
   else if (!want && p.x631cbx) { delete p.box601; delete p.x631cbx; LOG.offs++; }
  }
 }
 setInterval(() => { try { flags(); } catch (e) { fail('flags', e); } }, 400);
 // card art: the flag must be there the moment the art is drawn (V22.artCanvas / artUrl)
 try {
  if (Wn.V22) for (const fn of ['artCanvas', 'artUrl']) {
   const A0 = V22[fn]; if (typeof A0 !== 'function') continue;
   V22[fn] = function (pid) { try { if (ids().indexOf(pid) >= 0) flags(); } catch (e) {} return A0.apply(this, arguments); };
  }
 } catch (e) { fail('art', e); }

 // card art: like the box cards (v604 boxArt / v601tally2): the box idle frame, his gear, his box team's kit
 const ART = new Map();
 function boxArt(pid, tid, sil) {
  const k = pid + '|' + tid + '|' + (sil ? 's' : 'n');
  if (ART.has(k)) return ART.get(k);
  const p = typeof PP === 'function' ? PP(pid) : PLAYERS[pid]; if (!p || typeof RL12 === 'undefined') return null;
  const gk = p.pos === 'G', name = gk ? (RL12.FR.bxgoalie_stand_front ? 'bxgoalie_stand_front' : 'g_idle') : (RL12.FR.bx_idle ? 'bx_idle' : 'idle'), f = RL12.FR[name]; if (!f) return null;
  const c = document.createElement('canvas'); c.width = 32; c.height = 32;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const ax = Math.round(16 - f[3][0].length / 2 + f[0]), ay = 30;
  let kit = null; try { kit = V22.kitOf ? V22.kitOf(pid, tid) : null; } catch (e) {}
  if (!kit) { try { const t = T(tid); kit = { jersey: t.c1, trim: t.c2, helm: t.c1 }; } catch (e) {} }
  const k1 = Wn.__box601spr, k2 = Wn.__rl_no601spr; Wn.__box601spr = 1; Wn.__rl_no601spr = false;
  try {
   const drawn = !gk && V17.drawP && V17.drawP(x, name, { x: ax, y: ay, pl: p }, kit, true);
   if (!drawn) RL12.draw(x, name, ax, ay, kit, true, { skin: typeof skinOf === 'function' ? skinOf(p) : 0 });
  } catch (e) { fail('boxArt', e); } finally { Wn.__box601spr = k1; Wn.__rl_no601spr = k2; }
  if (sil) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#05080b'; x.fillRect(0, 0, 32, 32); x.globalCompositeOperation = 'source-over'; }
  if (ART.size > 40) ART.clear();
  ART.set(k, c); LOG.art = (LOG.art | 0) + 1;
  return c;
 }
 function hookArt() {
  const H = Wn.HON25; if (!H || typeof H.art !== 'function') return false;
  if (H.art.__x631c) return true;
  const A0 = H.art;
  const A1 = function (pid, tid, sil) {
   try { if (!off() && ids().indexOf(pid) >= 0 && carBox()) { flags(); const t = tid || (CAR459.get() || {}).team; if (t && /^BX/.test(String(t))) { const c = boxArt(pid, t, sil); if (c) return c; } } } catch (e) { fail('art1', e); }
   return A0.apply(this, arguments);
  };
  for (const k of Object.keys(A0)) { try { A1[k] = A0[k]; } catch (e) {} }
  A1.__x631c = 1; H.art = A1; return true;
 }
 setInterval(() => { try { hookArt(); } catch (e) {} }, 1000); hookArt();   // stays outermost (v605 / v601tally2 hook later)
 // the career lobby in box context
 const carScene = () => { try { return screen === 'menu' && Wn.LOBBY609 && LOBBY609.S && LOBBY609.S.mode === 'car' && !LOBBY609.S.list; } catch (e) { return false; } };
 try {
  const R0 = Wn.render;
  if (typeof R0 === 'function') Wn.render = function () {
   if (off() || !carScene() || !carBox()) return R0.apply(this, arguments);
   const k = Wn.__box601spr; Wn.__box601spr = true; LOG.rend++;
   try { flags(); return R0.apply(this, arguments); } finally { Wn.__box601spr = k; }
  };
 } catch (e) { fail('render', e); }
 Wn.X631G6 = { LOG, carBox, flags, ART };
})();
