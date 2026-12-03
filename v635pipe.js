/* v635pipe.js - BAGGA LAX 1.6 B31 (Friday): BOX FAKE-THEN-SHOOT NO LONGER RINGS THE PIPE.
 * Charlie (Dec 3): "I'm still hitting pipe every time I fake then shoot up close".
 * Cause: a box crease tap shot goes SHOT26 up -> fire0 -> releaseShot. Inside releaseShot, v626boxgk already judges the
 *  fake (goal / save), clears the pipe and aims the ball. Then fire0 carries on after releaseShot returns and re-aims the
 *  ball with its own spread; a spread near the post re-adds a PIPE (shot26 fire0 'ec' check), undoing the fake result.
 * Fix: right after SHOT26.up, if v626 judged this shot (b.box602.kind 'v626...'), its result stands: pipe cleared, ball
 *  re-aimed at v626's spot at the same speed. Every other shot unchanged. Kill: window.__rl_no635pipe
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PIPE635 || Wn.__rl_no635pipe) return;
 const L = { fixed: 0, err: [] };
 const SH = Wn.SHOT26;
 if (!SH || typeof SH.up !== 'function') return;
 function keep() {
  try {
   if (Wn.__rl_no635pipe) return;
   const G = game, b = G && G.ball, d = b && b.box602;
   if (!b || b.state !== 'shot' || !d || !/^v626/.test(String(d.kind || '')) || typeof d.ty !== 'number') return;
   if (!b.pipe && Math.abs((b.y + b.vy * (GX - b.x) / Math.max(1, b.vx)) - d.ty) < 1) return;
   b.pipe = null; b.block = null;
   const sp = Math.hypot(b.vx, b.vy) || 200, a = Math.atan2(d.ty - b.y, GX - b.x);
   b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
   if (b.target) b.target.y = d.ty;
   L.fixed++;
  } catch (e) { if (L.err.length < 8) L.err.push(String(e && e.message || e).slice(0, 120)); }
 }
 const U0 = SH.up;
 SH.up = function () { const r = U0.apply(this, arguments); keep(); return r; };
 Wn.PIPE635 = { L: L, keep: keep };
})();
