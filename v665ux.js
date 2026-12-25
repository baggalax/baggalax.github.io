/* v665ux.js - BAGGA LAX 1.7 (Friday): GOAL POP-UP + CELLY MOVEMENT (Chucks's approved ux_A / ux_B previews).
 * A. GOAL POP-UP. Ask (Charlie): the big GOAL! banner across the middle of the field covered the celly.
 *    Cause: drawBanner (and drawCpu for a CPU-drive goal) draw a full-width 36 px band at y 64 with the text at scale 4.
 *    Fix: for goal banners only, the same text and colours in a small box under the ad board: box 104 x 22 game px at y 33
 *    (wider only if the sub-line needs it), "GOAL!" at scale 2, the sub-line under it. Every other banner is unchanged.
 * B. CELLY MOVEMENT. Ask (Charlie): teammates jumped to their celly spots instead of running there.
 *    Cause: items17 celPose slides each actor from where he stood to his spot in .35-.5 s while showing the celly's own
 *    frame (bench_idle0, idle...), so a long trip reads as a teleport.
 *    Fix: while an actor is still travelling to his spot (same timing, same path as before), he is drawn with run frames at
 *    double speed facing the way he runs, with a short dust trail; once there, the celly's own pose takes over. Works for
 *    every celly drawn by items17 (all base cellys and add-ons that keep the game's actors). Add-on cellys that draw their
 *    own scene already animate their runners.
 * Kill switches: window.__rl_no665ux (all), __rl_no665pop (A), __rl_no665run (B). No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.UX665 || !Wn.V17) return;
 const off = () => !!(Wn.__rl_no665ux || Wn.__rl_v124gb);
 const LOG = Wn.UX665 = { err: [], pop: 0, cpu: 0, run: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };

 /* ================= A. goal pop-up ================= */
 const offPop = () => off() || !!Wn.__rl_no665pop;
 const isGoal = s => /GOAL/.test(String(s || '')) && !/NO GOAL/.test(String(s || ''));
 const grabOn = () => { try { return !Wn.__rl_no609b9bgrab && !!(Wn.BOXFIGHT602 && BOXFIGHT602.grab()); } catch (e) { return false; } };
 function pop(txt, sub, col, t, flashOn) {
  const s = Math.min(1, t * 6), o = Math.round((1 - s) * -160);
  const sc = textW(txt, 2) > 100 ? 1 : 2;
  const bw = Math.max(104, sub ? textW(sub, 1) + 10 : 0), bx = Math.round(W / 2 - bw / 2), by = 33;
  rect(bx, by, bw, 22, 'rgba(0,0,0,' + (.7 * s).toFixed(3) + ')');
  text(txt, W / 2 + o, sc === 2 ? 36 : 38, sc, flashOn && Math.floor(t * 8) % 2 ? '#ffffff' : col, 'center', '#000');
  if (sub) text(sub, W / 2 - o, 49, 1, '#fff', 'center');
 }
 try {
  const DB0 = Wn.drawBanner;
  if (typeof DB0 === 'function') Wn.drawBanner = function () {
   try {
    const G = G0(), bn = G && G.banner;
    if (!offPop() && bn && bn.kind !== 'cputo' && isGoal(bn.txt)) {
     if (grabOn()) return;
     const k = bn.kind, col = k === 'goal' || k === 'fowin' ? '#ffe14d' : k === 'keep' || k === 'ours' || k === 'rturnU' ? '#7dff7a' : '#ff5a4a';
     pop(bn.txt, bn.sub, col, G.bannerT || 0, k === 'goal');
     LOG.pop++;
     return;
    }
   } catch (e) { fail('banner', e); }
   return DB0.apply(this, arguments);
  };
  const DC0 = Wn.drawCpu;
  if (typeof DC0 === 'function') Wn.drawCpu = function () {
   const G = G0(), C = G && G.cpu, res = C && C.res;
   if (offPop() || !res || !isGoal(res.txt)) return DC0.apply(this, arguments);
   C.res = null;   // the CPU screen's own big band is not drawn for a goal; the small pop-up instead
   try { DC0.apply(this, arguments); } finally { C.res = res; }
   try { const B = C.beats && C.beats[C.bi], t = B && B.t || 0; pop(res.txt, res.sub, res.col, t, res.txt === 'GOAL'); LOG.cpu++; } catch (e) { fail('cpu', e); }
  };
 } catch (e) { fail('wrapA', e); }

 /* ================= B. celly runners ================= */
 const offRun = () => off() || !!Wn.__rl_no665run;
 const HIDE = '__x665h';
 // RL12.draw: an actor that is running to his spot is drawn by us, not by the celly's own pose
 function hookDraw() {
  if (typeof RL12 === 'undefined' || !RL12.draw) return false;
  if (RL12.draw.__x665) return true;
  const d0 = RL12.draw;
  const d1 = function (gx, name, x, y, kit) { if (kit && kit[HIDE]) return; return d0.apply(this, arguments); };
  for (const k in d0) try { d1[k] = d0[k]; } catch (e) {}
  d1.__x665 = 1; RL12.draw = d1; return true;
 }
 const skinOfPl = pl => { try { return typeof skinOf === 'function' ? skinOf(pl) : 0; } catch (e) { return 0; } };
 function drawRunner(fr, x, y, kit, faceRight, pl) {
  if (window.PRO730 && PRO730.body && PRO730.body(fr, x, y, kit, faceRight, pl, 0)) return;
  const X = Math.round(x), Y = Math.round(y);
  scaled12(X, Y, () => {
   const G = G0(), gr = pl && G && G.g17 && G.g17.gear ? G.g17.gear[pl.id] : null, f0 = RL12.FR[fr];
   if (gr && V17.bakeGear && f0) {
    const cv = V17.bakeGear(fr, kit, !faceRight, skinOfPl(pl), gr, false);
    if (cv) { const pad = cv.pad17 || 0, w = f0[3][0].length, ax = faceRight ? f0[0] : w - 1 - f0[0]; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X - 4, Y, 9, 2); g.drawImage(cv, X - ax - pad, Y - f0[1] - pad); return; }
   }
   RL12.draw(g, fr, X, Y, kit, faceRight, { skin: skinOfPl(pl) });
  });
 }
 const WIN = .5;   // every celPose path has reached its spot by .5 s (scorer .35, special mates .4, the ring .5)
 function runners(c) {
  const out = [], cp = V17.celPose; if (typeof cp !== 'function' || !c || !c.actors || !c.actors.length || c.t >= WIN) return out;
  c.actors.forEach((a, i) => {
   try {
    if (!a || a.kit == null) return;
    const p = cp(c, a, i, c.t), q = cp(c, a, i, Math.min(WIN, c.t + .03)), e = cp(c, a, i, WIN);
    const sp = Math.hypot(q.x - p.x, q.y - p.y) / .03, left = Math.hypot(e.x - p.x, e.y - p.y);
    if (sp < 40 || left < 2 || Math.hypot(e.x - a.x0, e.y - a.y0) < 4) return;
    out.push({ a, i, x: p.x, y: p.y, dx: e.x - a.x0, dy: e.y - a.y0 });
   } catch (e) { fail('pose', e); }
  });
  return out;
 }
 try {
  const DG0 = Wn.drawGear;
  if (typeof DG0 === 'function') Wn.drawGear = function () {
   const G = G0(), c = G && G.c17;
   if (offRun() || !c || SCR() !== 'banner' || G.tutorial || !hookDraw()) return DG0.apply(this, arguments);
   let R = [];
   try { R = runners(c); } catch (e) { fail('run', e); }
   if (!R.length) return DG0.apply(this, arguments);
   const saved = R.map(r => [r.a, r.a.kit, r.a.pl]);
   // the hidden copy: no gear lookup (pl without id), RL12.draw skips the kit
   for (const r of R) { r.a.kit = Object.assign({}, r.a.kit, { [HIDE]: 1 }); if (r.a.pl) r.a.pl = Object.assign({}, r.a.pl, { id: '__x665' }); }
   let res;
   try { res = DG0.apply(this, arguments); } finally { for (const [a, k, pl] of saved) { a.kit = k; a.pl = pl; } }
   try {
    g.save(); g.translate(-Math.round(camX), 0);
    try {
     R.sort((u, v) => u.y - v.y);
     for (const r of R) {
      const fr = 'run' + ((Math.floor(c.t * 18) + r.i) & 3), right = r.dx >= 0, L = Math.hypot(r.dx, r.dy) || 1;
      for (let q = 1; q <= 3; q++) { g.fillStyle = 'rgba(233,246,233,.78)'; g.fillRect(Math.round(r.x - r.dx / L * q * 2.4), Math.round(r.y - 1 - r.dy / L * q * 2.4), 1, 1); }
      drawRunner(fr, r.x, r.y, r.a.kit, right, r.a.pl);   // (kit / pl are the real ones again here)
     }
     LOG.run++;
    } finally { g.restore(); }
   } catch (e) { fail('draw', e); }
   return res;
  };
 } catch (e) { fail('wrapB', e); }
})();
