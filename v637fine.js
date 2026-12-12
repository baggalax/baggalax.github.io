/* v637fine.js - BAGGA LAX 1.7: FINE LINES + SMOOTH RINGS. Kill switch: window.__rl_no637fine = true.
 * Ask (Charlie, Dec 5): "the dotted lines ... since it's pixels it's confusing, make the dotted lines pixels so small that
 *  it almost looks like an actual straight line, same for the circle around players for any circle like if you're the
 *  player it's green etc. make those pixels so small that the circle looks perfect."
 * How: the rings under / around players are loops of 1 px dots at round-off positions (game.js and add-ons). Inside the
 *  world-drawing functions those dots are collected and drawn as one thin smooth line through the same points (same
 *  colour, same place, same size), at the screen's real resolution. ringPx (charge / progress rings) draws a thin smooth
 *  arc. FINE.line (used by v636foa for the exit / counter lines) is a thin, finely dotted straight line.
 *  Dots that don't form a ring (sparks, single pixels) are drawn exactly as before.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FINE637) return;
 const off = () => !!(Wn.__rl_no637fine || Wn.__rl_v124gb);
 const F = Wn.FINE637 = { errs: [], rings: 0 };
 const fail = (w, e) => { if (F.errs.length < 12) F.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const G2 = () => { try { return g; } catch (e) { return null; } };
 const rr = () => { try { return RR || 1; } catch (e) { return 1; } };
 const yT = y => { try { return SA2403B ? sa2403By(y) : y; } catch (e) { return y; } };
 const LW = () => Math.max(1 / rr(), .5);   // line width in game pixels: about half a game pixel (2 screen pixels on a phone)

 // a thin straight line, finely dotted in two colours (c2 optional)
 F.line = function (x0, y0, x1, y1, c1, c2) {
  const gx = G2(); if (!gx) return;
  gx.save();
  try {
   gx.lineWidth = LW(); gx.lineCap = 'butt';
   const a = [x0 + .5, yT(y0) + .5], b = [x1 + .5, yT(y1) + .5];
   gx.setLineDash([1.1, .5]); gx.strokeStyle = c1; gx.beginPath(); gx.moveTo(a[0], a[1]); gx.lineTo(b[0], b[1]); gx.stroke();
   if (c2) { gx.lineDashOffset = -1.1; gx.setLineDash([.5, 1.1]); gx.strokeStyle = c2; gx.beginPath(); gx.moveTo(a[0], a[1]); gx.lineTo(b[0], b[1]); gx.stroke(); }
  } finally { gx.restore(); }
 };
 // a thin smooth ring (part of one: frac 0..1, starting at the top, clockwise like ringPx)
 F.ell = function (cx, cy, rx, ry, col, frac) {
  const gx = G2(); if (!gx) return;
  const f = frac == null ? 1 : Math.max(0, Math.min(1, frac)); if (f <= 0) return;
  gx.save();
  try { gx.lineWidth = LW(); gx.strokeStyle = col; gx.beginPath(); gx.ellipse(cx + .5, yT(cy) + .5, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + f * 6.2832); gx.stroke(); }
  finally { gx.restore(); }
 };

 /* ---- ringPx: a smooth arc ---- */
 try {
  const R0 = Wn.ringPx;
  if (typeof R0 === 'function' && !R0.__x637) {
   const R1 = function (cx, cy, r, frac, col) { if (off()) return R0.apply(this, arguments); try { F.ell(cx, cy, r, r, col, frac); return; } catch (e) { fail('ring', e); } return R0.apply(this, arguments); };
   R1.__x637 = 1; Wn.ringPx = R1;
  }
 } catch (e) { fail('ringw', e); }

 /* ---- dot rings inside the world draws: collect the off-grid dots, draw the rings smooth ---- */
 let depth = 0, buf = [], busy = 0;
 const P0 = Wn.px;
 function flush() {
  if (!buf.length) return;
  const pts = buf; buf = [];
  const gx = G2(); busy++;
  try {
   let i = 0;
   while (i < pts.length) {
    let j = i + 1;
    while (j < pts.length && pts[j].c === pts[i].c && Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y) <= 5) j++;
    const run = pts.slice(i, j);
    if (run.length >= 6 && gx) {   // a ring (or an arc of one): one thin line through the points
     F.rings++;
     gx.save();
     try {
      gx.lineWidth = LW(); gx.lineJoin = 'round'; gx.strokeStyle = run[0].c; gx.beginPath();
      run.forEach((p, k) => { const X = p.x + .5, Y = yT(p.y) + .5; if (k) gx.lineTo(X, Y); else gx.moveTo(X, Y); });
      const a = run[0], b = run[run.length - 1];
      if (Math.hypot(a.x - b.x, a.y - b.y) <= 6) gx.closePath();
      gx.stroke();
     } finally { gx.restore(); }
    } else for (const p of run) P0(p.x, p.y, p.c);   // sparks / single dots: as before
    i = j;
   }
  } catch (e) { fail('flush', e); for (const p of pts) try { P0(p.x, p.y, p.c); } catch (e2) {} }
  finally { busy--; }
 }
 const frac = v => Math.abs(v - Math.round(v)) > 1e-6;
 function PX(x, y, c) {
  if (depth > 0 && !busy && !off() && (frac(x) || frac(y))) { buf.push({ x: x, y: y, c: c }); return; }
  if (buf.length && !busy) flush();
  return P0.apply(this, arguments);
 }
 // anything else drawn in between (players, the ball) lands on top of a ring that came before it, like before; a ring is
 // drawn before the camera / scale changes, so it stays where it was
 let gxW = null;
 function hookG() {
  const gx = G2(); if (!gx || gxW === gx) return; gxW = gx;
  for (const k of ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'putImageData', 'save', 'restore', 'translate', 'scale', 'rotate', 'setTransform', 'transform', 'resetTransform', 'clearRect']) {
   const f0 = gx[k]; if (typeof f0 !== 'function') continue;
   gx[k] = function () { if (buf.length && !busy) flush(); return f0.apply(this, arguments); };
  }
 }
 const WRAP = ['drawLiveWorld', 'drawDefWorld', 'drawCpuWorld', 'foDraw131', 'drawBallNow', 'drawPlaymaker'];
 function wrapAll() {
  if (typeof P0 !== 'function') return;
  if (Wn.px !== PX) { if (Wn.px === P0) Wn.px = PX; }
  for (const n of WRAP) {
   const f0 = Wn[n]; if (typeof f0 !== 'function' || f0.__x637f) continue;
   const f1 = function () {
    if (off()) return f0.apply(this, arguments);
    try { hookG(); } catch (e) {}
    depth++;
    try { return f0.apply(this, arguments); }
    finally { depth--; if (!depth) try { flush(); } catch (e) { fail('fl', e); } }
   };
   f1.__x637f = 1; Wn[n] = f1;
  }
 }
 try { wrapAll(); setTimeout(wrapAll, 1500); setTimeout(wrapAll, 5000); } catch (e) { fail('wrap', e); }
})();
