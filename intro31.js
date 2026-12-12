/* intro31.js - BAGGA LAX 1.6 B30: CHRISTMAS LOADING SCREEN ART + SNOWBALL SKIP (kill window.__rl_no31intro).
 * Charlie: his loading picture (intro31.jpg - the old Santa swapped for the real NICHOLAS CLAUSE box goalie sprite) becomes the
 *  loading screen, with falling snow and a slow breathing zoom. Tapping SKIP: a snowball flies at the screen, splats, the snow covers the screen, then slides down and
 *  melts off to show the lobby underneath.
 * intro30.js asks INTRO31 for: ok() (picture loaded?), bg(...) (draws the picture + snow; 'full' = skip intro30's text) and
 *  splat(done) on skip. Anything that throws -> intro30's old look / old fade (each call is wrapped there).
 * No storage, no ids, no network.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.INTRO31) return;
 const IMG = new Image(); let loaded = 0;
 IMG.onload = () => { loaded = 1; }; IMG.onerror = () => { loaded = -1; }; IMG.src = 'intro31.jpg?v=16360';
 // Charlie: the snowball IS the lacrosse ball in his picture. PATCH = that spot of the picture with the ball painted out (fog),
 //  drawn over the ball when SKIP fires so the ball itself leaves the picture and flies at the screen.
 const PATCH = new Image(); let pOk = 0; PATCH.onload = () => { pOk = 1; }; PATCH.src = 'intro31p.png?v=16374';
 const BALL = { x: 1120, y: 652, r: 62, px: 1030, py: 566 };   // ball centre / radius and patch spot, in picture pixels
 let LAST = null;   // where bg() last drew the picture on the canvas (dx, dy, sc)
 const reduce = () => { try { return Wn.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
 const off = () => !!Wn.__rl_no31intro;
 const pic = () => loaded === 1 && IMG.naturalWidth > 0;
 // 1.6.2 (Charlie, Dec 9: "sometimes the old loading screen pops up for a second"): until the picture has loaded, intro30 drew
 //  its OLD loading screen (dark stripes + BAGGA LAX text). Now the Christmas screen owns the loading screen from the first
 //  frame: its own backdrop colours + falling snow while the picture loads, then the picture fades in. Old: __rl_no642ld
 const ok = () => !off() && (pic() || (loaded === 0 && !Wn.__rl_no642ld));   // picture failed to load -> old screen as before
 let picT = 0;
 const LOG = Wn.__rl31 = { err: 0, splat: 0, why: '' };
 // snow: fixed seeded flakes in 0..1 space; they fall + drift with time
 const FL = []; { let s = 31; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 110; i++) FL.push({ x: r(), y: r(), v: .035 + r() * .07, d: r() * 6.28, z: r() < .25 ? 2 : 1 }); }
 const T0 = performance.now();
 // Charlie's loading picture, whole (title + text are in the picture), fitted to the screen; falling snow on top and a slow
 // breathing zoom (slight movement). Returns 'full' so intro30 skips its own text. Portrait (turn-your-phone) keeps the old look.
 function bg(g, W, H, dpr, L) {
  // 1.6.2: the sideways (phone held upright) intro also gets the Christmas screen; it used to fall back to the old one. Old: __rl_no642side
  if (!ok() || (L.side && Wn.__rl_no642side)) return false;
  const t = (performance.now() - T0) / 1000;
  // backdrop for the letterbox bars: the picture's own top + bottom colours
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d3466'); gr.addColorStop(.62, '#2a3f72'); gr.addColorStop(.75, '#0d1530'); gr.addColorStop(1, '#070b1a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (!pic()) { snow(g, W, H, dpr, t); return 'full'; }   // picture still loading: backdrop + snow only (never the old screen)
  if (!picT) picT = performance.now();
  const fa = reduce() ? 1 : Math.min(1, (performance.now() - picT) / 250);
  const iw = IMG.naturalWidth, ih = IMG.naturalHeight;
  g.save(); g.globalAlpha = fa;
  const z = reduce() ? 1 : 1 + .012 * (Math.sin(t * .9) + 1) / 2;
  const sc = Math.min(W / iw, H / ih) * z, dw = iw * sc, dh = ih * sc, dx = (W - dw) / 2, dy = (H - dh) / 2;
  g.imageSmoothingEnabled = true;
  // the bars: the picture's own left / right edge columns stretched out, so the sky + fog run on to the screen edges
  if (dx > 1) { g.drawImage(IMG, 0, 0, 3, ih, 0, dy, Math.ceil(dx) + 2, dh); g.drawImage(IMG, iw - 3, 0, 3, ih, Math.floor(dx + dw) - 2, dy, W - Math.floor(dx + dw) + 2, dh); }
  if (dy > 1) { g.drawImage(IMG, 0, 0, iw, 3, 0, 0, W, Math.ceil(dy) + 2); g.drawImage(IMG, 0, ih - 3, iw, 3, 0, Math.floor(dy + dh) - 2, W, H - Math.floor(dy + dh) + 2); }
  g.drawImage(IMG, dx, dy, dw, dh);
  g.restore();
  LAST = { dx: dx, dy: dy, sc: sc, W: W, H: H };
  snow(g, W, H, dpr, t);
  return 'full';
 }
 // falling snow over the whole screen
 function snow(g, W, H, dpr, t) {
  const px = Math.max(2, Math.round(dpr * 2));
  g.fillStyle = 'rgba(255,255,255,.85)';
  for (const f of FL) {
   const yy = ((f.y + t * f.v) % 1) * H, xx = (((f.x + Math.sin(t * .8 + f.d) * .01) % 1) + 1) % 1 * W;
   g.fillRect(Math.round(xx), Math.round(yy), px * f.z, px * f.z);
  }
 }
 // the SKIP splat: ball flies in -> white screen -> snow slides down + melts -> lobby
 function splat(el, cv, g, L, done) {
  if (!ok() || reduce()) return false;
  LOG.splat++;
  try { el.style.zIndex = '2147483000'; el.style.pointerEvents = 'auto'; el.style.visibility = 'visible'; } catch (e) {}
  const dpr = L.dpr, W = cv.width, H = cv.height, t0 = performance.now();
  const sx = W * .5, sy = H * .42;
  // start the flying ball on the picture's own ball (same spot + size), or the old centre if the picture spot is unknown
  const Lp = LAST && LAST.W === W && LAST.H === H ? LAST : null;
  const bx = Lp ? Lp.dx + BALL.x * Lp.sc : sx, by = Lp ? Lp.dy + BALL.y * Lp.sc : sy, br = Lp ? BALL.r * Lp.sc : Math.max(W, H) * .02;
  let s = 31; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const BL = []; for (let i = 0; i < 34; i++) BL.push({ x: r() * W, y: r() * H, r: (.04 + r() * .1) * Math.max(W, H) });
  const COLS = []; const cw = Math.max(6, Math.round(14 * dpr)); for (let x = 0; x < W + cw; x += cw) COLS.push({ x: x, v: .7 + r() * .6, d: Math.round(r() * 3) });
  const base = document.createElement('canvas'); base.width = W; base.height = H; const bg2 = base.getContext('2d'); bg2.drawImage(cv, 0, 0);
  try { if (Lp && pOk && PATCH.naturalWidth > 0) { bg2.imageSmoothingEnabled = true; bg2.drawImage(PATCH, Lp.dx + BALL.px * Lp.sc, Lp.dy + BALL.py * Lp.sc, PATCH.naturalWidth * Lp.sc, PATCH.naturalHeight * Lp.sc); } } catch (e) {}
  const px = Math.max(2, Math.round(3 * dpr));
  const pixCircle = (x, y, rad, fill, shade) => {
   const q = Math.max(px, Math.round(rad / 9));
   for (let yy = -rad; yy <= rad; yy += q) for (let xx = -rad; xx <= rad; xx += q) {
    const d = Math.hypot(xx + q / 2, yy + q / 2); if (d > rad) continue;
    g.fillStyle = shade && (xx + yy) > rad * .55 ? shade : fill; g.fillRect(Math.round(x + xx), Math.round(y + yy), q, q);
   }
  };
  function step() {
   const ms = performance.now() - t0;
   try {
    if (ms < 420) {                     // 1. the picture's ball leaves the picture and flies at the screen (grows, slight wobble)
     const p = ms / 420, e = p * p * p;
     g.drawImage(base, 0, 0);
     const rad = Math.round(br + (Math.max(W, H) * .78 - br) * e);
     const x = bx + (sx - bx) * e + Math.sin(p * 9) * 6 * dpr * p, y = by + (sy - by) * e - Math.sin(p * Math.PI) * H * .05;
     pixCircle(x, y, rad + Math.max(px, Math.round(rad / 9)), '#14121c');   // the ball's dark pixel outline, like the picture
     pixCircle(x, y, rad, '#ffffff', '#e4ebf2');
    } else if (ms < 600) {              // 2. SPLAT: the screen is covered in snow
     g.fillStyle = '#f4f8fc'; g.fillRect(0, 0, W, H);
     for (const b of BL) pixCircle(b.x, b.y, b.r, '#ffffff', '#e2ebf3');
     if (ms < 460) { el.style.background = 'transparent'; }
    } else if (ms < 1540) {             // 3. the snow slides down + melts off -> the lobby shows through
     const p = (ms - 600) / 940, e = p * p;
     el.style.background = 'transparent';
     g.clearRect(0, 0, W, H);
     g.globalAlpha = 1;   // Charlie: the snow stays solid white while it slides off (no see-through melt)
     for (const c of COLS) {
      const top = Math.round(e * H * 1.15 * c.v) - Math.round(c.d * px);
      if (top >= H) continue;
      g.fillStyle = '#f4f8fc'; g.fillRect(c.x, top, cw, H - top);
      g.fillStyle = '#dde8f1'; g.fillRect(c.x, top, cw, px);
      g.fillStyle = '#ffffff'; g.fillRect(c.x + (cw >> 2), top - px * (1 + c.d), cw >> 1, px * (1 + c.d));   // a drip
     }
     g.globalAlpha = 1;
    } else { g.clearRect(0, 0, W, H); try { base.width = base.height = 0; } catch (e2) {} done(); return; }   // free the full-screen copy (iOS canvas memory)
   } catch (e) { LOG.err++; try { base.width = base.height = 0; } catch (e2) {} done(); return; }
   requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  return true;
 }
 Wn.INTRO31 = { ok, bg, splat, LOG };
})();
