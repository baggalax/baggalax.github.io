/* v646pole.js - LOBBY: A LONG STICK'S HEAD STAYS ON TOP (Bagga Lax 1.6.2 / 1.7, Charlie Dec 10: "messed up for D-poles - when the
 *  top of the head is by the name, it messes up the head").
 * Cause: a D-pole (and a goalie's big stick) reaches above the player's helmet, up into the uniform name chip + its arrows over
 *  the big lobby player. The chip is drawn after the player, so it cut through the stick head.
 * Fix (draw only): after the whole screen is drawn, the part of the big player's sprite ABOVE his helmet (only stick there) is
 *  drawn again on top, exactly where and how it was drawn (same bake, scale, flip and breathing offset). The chip and arrows
 *  stay where they are and still work. Kill: window.__rl_no646pole (read live). */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.POLE646 || typeof Wn.lobbyHero !== 'function' || typeof Wn.render !== 'function') return;
 const off = () => !!(Wn.__rl_no646pole || Wn.__rl_v124gb);
 const L = Wn.POLE646 = { n: 0, err: [] };
 let rec = null;
 const top = {};
 function helmTop(name) {   // rows above the first helmet row = stick only
  if (name in top) return top[name];
  let r = -1; try { const rows = RL12.FR[name][3]; r = rows.findIndex(s => /[Hhw]/.test(s)); } catch (e) {}
  return (top[name] = r);
 }
 const LH0 = Wn.lobbyHero;
 Wn.lobbyHero = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
  const r = LH0.apply(this, arguments);
  try {
   if (!off() && !side && !gray && (alpha == null || alpha >= .99)) {
    const name = lobbyFrame(pos, side), f = RL12.FR[name], ht = helmTop(name);
    if (f && ht >= 3) {
     const x0 = lobbyHeroGeo(cx, pos, k, flip, side).x0 + Math.round(slide || 0), y0 = Math.round(feetY - f[1] * k);
     const br = Math.round((Math.sin(t * 2.4) + 1) * .75);
     rec = { name, kit, skin, flip: !!flip, k, x0, y0, br, ht, T: g.getTransform(), hp: Wn.__v17hp, at: performance.now() };
    }
   }
  } catch (e) { if (L.err.length < 8) L.err.push('hero: ' + String(e && e.message || e).slice(0, 120)); }
  return r;
 };
 const RD0 = Wn.render;
 Wn.render = function () {
  rec = null;
  const r = RD0.apply(this, arguments);
  try {
   if (rec && !off() && typeof screen !== 'undefined' && (screen === 'menu' || screen === 'gear17')) {
    const q = rec, hp0 = Wn.__v17hp;
    Wn.__v17hp = q.hp;
    let b = null; try { b = lobbyBake(q.name, q.kit, q.skin, false, q.flip); } finally { Wn.__v17hp = hp0; }
    if (b && b.width) {
     g.save();
     try {
      // never over the top bar (YARD SALE / LOCKER ROOM ...): clip to below it
      let tb = 0; try { if (Wn.V40H && V40H.rects) for (const r0 of V40H.rects()) if (r0 && r0.y < H * .25) tb = Math.max(tb, r0.y + r0.h + 1); } catch (e) {}
      g.setTransform(RR, 0, 0, RR, 0, 0); g.beginPath(); g.rect(0, tb, W, H - tb); g.clip();
      g.setTransform(q.T); g.imageSmoothingEnabled = false; g.drawImage(b, 0, 0, b.width, q.ht, q.x0, q.y0 - q.br, b.width * q.k, q.ht * q.k); L.n++; }
     finally { g.restore(); }
    }
   }
  } catch (e) { if (L.err.length < 8) L.err.push('draw: ' + String(e && e.message || e).slice(0, 120)); }
  return r;
 };
})();
