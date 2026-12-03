/* v601vs.js - BAGGA LAX 1.6 B4: BOX "GET READY" (pregame / versus) fixes (Charlie's screenshot, box quick game).
 * 1) The box GOALIE stood FRONT-facing on the versus screen while the skaters stand side-on facing the opponent.
 *    Cause: v601boxspr maps every side (versus) goalie frame to bxgoalie_stand_front. Fix: side views use the approved
 *    bxgoalie_stand_side (lobby / locker front hero unchanged).
 * 2) The box SKATER's big side hero: the equipped (wider) stick head is drawn over the top-right of the box helmet (the
 *    flat-back box helmet is wider than the field one, so the gear head centred on the frame's head overlaps it), plus
 *    its dark outline pixels on the helmet. Fix (same idea as the B3 front-hero cleanup): on box SIDE hero bakes the
 *    helmet (its fill + outline cells) is put back on top after the stick-head pass, so the stick sits behind the helmet.
 * 3) BACK at the top-left of GET READY looked doubled ("BACK" + "GEAR" on top of each other). Cause: v498vgear draws its
 *    GEAR button at the same spot as BACK (6,4) for N/A + vets teams; box teams are registered like N/A teams (GH_REG), so
 *    it showed in every box game (and for any N/A team in field play: an existing issue). Fix: when GEAR would land on a
 *    BACK, it goes right next to it (x 50, where the field GET READY screen puts its GEAR).
 * No ids, storage keys or net messages change. Kill switch: window.__rl_no601vs = true (parts: __rl_no601vsgk,
 *   __rl_no601vshelm, __rl_no601vsbtn).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.VS601 || typeof RL12 === 'undefined') return;
 const off = () => !!(Wn.__rl_no601vs || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, gk: 0, helm: 0, btn: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601vs', w, e); } catch (x) {} };

 /* 1) side-view box goalie */
 for (const fn of ['vsFrame', 'lobbyFrame']) {
  try {
   const f0 = Wn[fn];
   if (typeof f0 !== 'function') continue;
   Wn[fn] = function () {
    const n = f0.apply(this, arguments);
    try { if (!off() && !Wn.__rl_no601vsgk && n === 'bxgoalie_stand_front' && (fn === 'vsFrame' || arguments[1]) && RL12.FR.bxgoalie_stand_side) { LOG.gk++; return 'bxgoalie_stand_side'; } } catch (e) { fail(fn, e); }
    return n;
   };
  } catch (e) { fail('wrap ' + fn, e); }
 }

 /* 2) helmet back on top of the stick head (box side heroes) */
 const SIDE = /^bx_(idle|run\d|shoot\d|cradle\d|hit\d|getup\d)(~|$)/;
 const isHelm = c => c === 'H' || c === 'h' || c === 'w';
 function cellsOf(name) {
  const f = RL12.FR[name]; if (!f) return null;
  const R = f[3], h = R.length, w = R[0].length, at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? '.' : R[y][x];
  const out = [];
  for (let y = 0; y < Math.min(h, 12); y++) for (let x = 0; x < w; x++) {
   const c = at(x, y);
   if (isHelm(c)) out.push([x, y]);
   else if (c === 'o' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => isHelm(at(x + a, y + b)))) out.push([x, y]);
  }
  return { out, w, h };
 }
 function helm(c, name, flip) {
  if (!c || !c.getContext || c.__vs601n > 8) return;
  const k = cellsOf(name); if (!k || c.width !== k.w || c.height !== k.h) return;
  const x = c.getContext('2d');
  c.__vs601n = (c.__vs601n || 0) + 1;
  if (!c.__vs601) {        // first sight = straight out of the bake, before the stick pass edits it: remember the helmet
   const im = x.getImageData(0, 0, k.w, k.h);
   c.__vs601 = k.out.map(([q, r]) => { const X = flip ? k.w - 1 - q : q, i = (r * k.w + X) * 4; return [X, r, im.data[i], im.data[i + 1], im.data[i + 2], im.data[i + 3]]; }).filter(p => p[5] > 0);
   return;
  }
  const im = x.getImageData(0, 0, k.w, k.h), d = im.data;
  let n = 0;
  for (const [X, r, a, b, cc, al] of c.__vs601) { const i = (r * k.w + X) * 4; if (d[i] !== a || d[i + 1] !== b || d[i + 2] !== cc || d[i + 3] !== al) { d[i] = a; d[i + 1] = b; d[i + 2] = cc; d[i + 3] = al; n++; } }
  if (n) { x.putImageData(im, 0, 0); LOG.helm++; }
 }
 function wrapLB() {
  const LB = Wn.lobbyBake;
  if (typeof LB !== 'function' || LB.__vs601) return;
  const f1 = function (name, kit, skin, gray, flip) {
   const c = LB.apply(this, arguments);
   try { const nm = c && c.__f597 && RL12.FR[c.__f597] ? c.__f597 : String(name); if (!off() && !Wn.__rl_no601vshelm && SIDE.test(nm)) helm(c, nm, !!flip); } catch (e) { fail('lb', e); }
   return c;
  };
  for (const kk of Object.keys(LB)) { try { f1[kk] = LB[kk]; } catch (e) {} }
  f1.__vs601 = 1; Wn.lobbyBake = f1;
 }
 // the versus hero's gear stick head is drawn on the SCREEN after the body (not into the bake): put the helmet back on top
 // of it there too, same pixels, same place (lobbyHero's own geometry + breathing offset)
 function wrapLH() {
  const LH = Wn.lobbyHero;
  if (typeof LH !== 'function' || LH.__vs601) return;
  const f1 = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
   const r = LH.apply(this, arguments);
   try {
    if (off() || Wn.__rl_no601vshelm || !side || typeof lobbyFrame !== 'function') return r;
    const name = lobbyFrame(pos, side), f = RL12.FR[name];
    if (!f || !SIDE.test(name)) return r;
    const c = Wn.lobbyBake(name, kit, skin, gray, !!flip), P = c && c.__vs601;
    if (!P || !P.length) return r;
    const x0 = lobbyHeroGeo(cx, pos, k, flip, side).x0 + Math.round(slide || 0), y0 = Math.round(feetY - f[1] * k);
    const breathe = Math.round((Math.sin((t || 0) * 2.4) + 1) * .75), cut = Math.max(1, f[1] - 12), a0 = g.globalAlpha;
    g.globalAlpha = alpha == null ? 1 : alpha;
    for (const [X, rr, R, G, B, A] of P) { g.fillStyle = 'rgba(' + R + ',' + G + ',' + B + ',' + (A / 255) + ')'; g.fillRect(x0 + X * k, y0 + rr * k - (rr < cut ? breathe : 0), k, k); }
    g.globalAlpha = a0; LOG.helm++;
   } catch (e) { fail('lh', e); }
   return r;
  };
  for (const kk of Object.keys(LH)) { try { f1[kk] = LH[kk]; } catch (e) {} }
  f1.__vs601 = 1; Wn.lobbyHero = f1;
 }
 try { wrapLB(); } catch (e) {}
 setTimeout(() => { // the versus hero's gear stick head is drawn on the SCREEN after the body (not into the bake): put the helmet back on top
 // of it there too, same pixels, same place (lobbyHero's own geometry + breathing offset)
 function wrapLH() {
  const LH = Wn.lobbyHero;
  if (typeof LH !== 'function' || LH.__vs601) return;
  const f1 = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
   const r = LH.apply(this, arguments);
   try {
    if (off() || Wn.__rl_no601vshelm || !side || typeof lobbyFrame !== 'function') return r;
    const name = lobbyFrame(pos, side), f = RL12.FR[name];
    if (!f || !SIDE.test(name)) return r;
    const c = Wn.lobbyBake(name, kit, skin, gray, !!flip), P = c && c.__vs601;
    if (!P || !P.length) return r;
    const x0 = lobbyHeroGeo(cx, pos, k, flip, side).x0 + Math.round(slide || 0), y0 = Math.round(feetY - f[1] * k);
    const breathe = Math.round((Math.sin((t || 0) * 2.4) + 1) * .75), cut = Math.max(1, f[1] - 12), a0 = g.globalAlpha;
    g.globalAlpha = alpha == null ? 1 : alpha;
    for (const [X, rr, R, G, B, A] of P) { g.fillStyle = 'rgba(' + R + ',' + G + ',' + B + ',' + (A / 255) + ')'; g.fillRect(x0 + X * k, y0 + rr * k - (rr < cut ? breathe : 0), k, k); }
    g.globalAlpha = a0; LOG.helm++;
   } catch (e) { fail('lh', e); }
   return r;
  };
  for (const kk of Object.keys(LH)) { try { f1[kk] = LH[kk]; } catch (e) {} }
  f1.__vs601 = 1; Wn.lobbyHero = f1;
 }
 try { wrapLB(); } catch (e) {} }, 1500);

 /* 3) GEAR beside BACK on GET READY */
 try {
  const B0 = Wn.button;
  if (typeof B0 === 'function') Wn.button = function (lab, x, y) {
   try {
    // GET READY draws its BACK at (6,4) (not through button()); v498vgear's GEAR uses the same spot
    if (lab === 'GEAR' && x === 6 && y === 4 && !off() && !Wn.__rl_no601vsbtn && typeof screen !== 'undefined' && screen === 'pregame') { const a = Array.prototype.slice.call(arguments); a[1] = 50; LOG.btn++; return B0.apply(this, a); }
   } catch (e) { fail('btn', e); }
   return B0.apply(this, arguments);
  };
 } catch (e) { fail('wrapBtn', e); }
 Wn.VS601 = { LOG, helm };
})();
