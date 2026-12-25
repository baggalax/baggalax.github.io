/* v755room.js - BAGGA LAX: THE 3D LOCKER ROOM (Charlie, Dec 24: "the lockers are coming to like a corner, and then there's like an
 *  overhead light in the locker room"). The lobby's background: two rows of lockers in the team's colors that meet in the corner behind
 *  your player, benches along both walls, tiles on the floor and a light panel over him that lights the middle and leaves the sides dark.
 *  Real pixel art at the players' own pixel size, worked out once per team and size, then just a picture (the dust in the light moves).
 *  Used wherever the old lobbyRoom was: lobby, rankings, versus, shop previews, PRO clip. The box lobby keeps its snow + light string.
 *  lobbyRoom (game.js) asks ROOM755.draw first. Kill switch (read live): window.__rl_no755 = true = the old flat lockers. */
(function () {
 'use strict';
 const Wn = window, D = document; if (Wn.ROOM755) return; const LOG = { err: 0, lastErr: null, made: 0, ms: 0 }, fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const on = () => !Wn.__rl_no755 && !Wn.__rl_v124gb;
 // the camera: horizon at y 62; at the corner 1 unit = 1 game pixel; |dx| px from the corner everything is (1 + dx / 130) times as big
 const HY = 62, F = 130, FL = 38, CE = -31, TOP = -23, BOT = 35, LW = .083, BK = 1.2, SEAT = 28, PX = 3, M = 90;
 const LX = 0, LZ = 104, LV = CE + 2;   // the light: over the player, a little in front of the corner
 const hx = c => { const n = parseInt(String(c).slice(1, 7), 16); return /^#[0-9a-f]{6}/i.test(c || '') ? [n >> 16, n >> 8 & 255, n & 255] : [90, 97, 104]; };
 const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
 const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
 function make(w, cx, c1, c2, ya, h, snow) {   // the picture covers x -M .. w + M
  const t0 = performance.now(), W2 = (w + 2 * M) * PX, H2 = h * PX, c = D.createElement('canvas'); c.width = W2; c.height = H2; const g2 = c.getContext('2d'), I = g2.createImageData(W2, H2), P = I.data;
  const A = hx(c1), B = hx(c2), lumA = A[0] * .3 + A[1] * .59 + A[2] * .11, k1 = lumA > 150 ? 150 / lumA : lumA < 34 ? 1.5 : 1, L1 = A.map(v => Math.min(255, v * k1 + (lumA < 34 ? 16 : 0))), WOOD = [178, 122, 68];
  for (let py = 0; py < H2; py++) for (let qx = 0; qx < W2; qx++) {
   const X = (qx + .5) / PX - M - cx, y = (py + .5) / PX + ya, dx = Math.abs(X), sg = X < 0 ? 0 : 1, m = 1 + dx / F, v = (y - HY) / m; let r, gg, b, wx, wy, wv, nx = 0, ny = 0, nv = 0, em = 0, flat = 0;   // wx, wv, wy = the point in the room (side, height, depth toward us)
   const vb = v / BK, bench = dx > 15 && vb < SEAT + 3.4 && v > SEAT, legs = dx > 15 && vb >= SEAT + 3.4 && vb < FL && (() => { const s = dx / (F + dx) * 1; const a = (s + .012) / .21 % 1; return a < .045; })();
   if (bench || legs) {   // the bench in front of the lockers
    const front = vb >= SEAT, mb = front ? m * BK : (y - HY) / SEAT; r = WOOD[0]; gg = WOOD[1]; b = WOOD[2]; wx = X / mb; wy = F / mb; wv = front ? vb : SEAT; if (front) { nx = sg ? -.7 : .7; ny = .7; if (vb > SEAT + 2.6 || legs) { r *= .55; gg *= .55; b *= .55; } else if (vb < SEAT + .8) { r *= 1.25; gg *= 1.25; b *= 1.2; } if (legs) { r = 74; gg = 80; b = 92; } } else { nv = -1; const q = (v - SEAT) / (SEAT * (BK - 1)); if (q > .46 && q < .54) { r *= .6; gg *= .6; b *= .6; } }
   } else if (v > FL) {   // the floor
    const mf = (y - HY) / FL; wx = X / mf; wy = F / mf; wv = FL; nv = -1; const d = F - wy, a = (d + wx) / 15, e = (d - wx) / 15, fa = a - Math.floor(a), fe = e - Math.floor(e), wide = .035 * Math.max(1, 1.4 / mf); if (snow) { const n = rnd(Math.floor(a * 5) * 31 + Math.floor(e * 5) * 7); r = 206 + n * 26; gg = 218 + n * 24; b = 232 + n * 20; }
    else { const n = (Math.floor(a) + Math.floor(e) & 1) ? 6 : 0, z = rnd(Math.floor(a * 6) * 13 + Math.floor(e * 6) * 57) * 5; r = 74 + n + z; gg = 82 + n + z; b = 100 + n + z; if (fa < wide || fe < wide) { r *= .62; gg *= .62; b *= .66; }
     const R = Math.hypot(wx, wy - 64); if (R > 27 && R < 30.5) { r = r * .3 + B[0] * .7; gg = gg * .3 + B[1] * .7; b = b * .3 + B[2] * .7; } else if (R <= 27) { r = r * .72 + L1[0] * .28; gg = gg * .72 + L1[1] * .28; b = b * .72 + L1[2] * .28; } }
    { const q = (mf / m - 1) / (BK * 1.12 - 1), e = Math.min(1, Math.max(0, (dx - 5) / 22)); if (q < 1.35) flat = .5 * e * Math.min(1, (1.35 - q) / .35); }   // dark under the bench
   } else if (v < CE) {   // the ceiling + the light
    const mc = (HY - y) / -CE; wx = X / mc; wy = F / mc; wv = CE; nv = 1; const d = F - wy; r = 58; gg = 64; b = 80; const a = (d + wx) / 21, e = (d - wx) / 21; if (a - Math.floor(a) < .06 || e - Math.floor(e) < .06) { r *= .6; gg *= .6; b *= .6; }
    const ax = Math.abs(wx), az = Math.abs(d - 18); if (ax < 22 && az < 9.6) { em = 1; if (ax > 20.6 || az > 8.4) { r = 150; gg = 160; b = 178; } else { const q = ax < .5 || az < .35 ? .9 : 1; r = 255 * q; gg = 255 * q; b = 248 * q; } }
   } else {   // a wall: lockers from TOP to BOT
    const s = dx / (F + dx), li = Math.floor(s / LW), a = s / LW - li, wz = F * (1 - s); wx = (sg ? 1 : -1) * F * s; wy = wz; wv = v; nx = sg ? -.7 : .7; ny = .7;
    if (v < TOP - 1.6) { r = 88; gg = 94; b = 112; const ry = Math.floor((v - CE) / 2.6), bx = s * 26 + (ry & 1) * .5; if ((v - CE) / 2.6 - ry < .16 || bx - Math.floor(bx) < .07) { r *= .74; gg *= .74; b *= .74; } }
    else if (v < TOP) { [r, gg, b] = B; const n = v < TOP - 1.2 ? 1.25 : .9; r *= n; gg *= n; b *= n; }
    else if (v > BOT) { r = 34; gg = 38; b = 48; }
    else {
     const q = (v - TOP) / (BOT - TOP), n = .9 + rnd(li * 2 + sg + 5) * .2, dW = Math.min(.12, .036 * (1 + 1.1 / m)); [r, gg, b] = L1; r *= n; gg *= n; b *= n; const oa = sg ? a : 1 - a;
     if (a < dW * .55 || a > 1 - dW * .55 || q < .012 || q > .988) { r *= .2; gg *= .2; b *= .22; }                 // the gap
     else if (a < dW * 1.5 || q < .03) { r = r * 1.22 + 14; gg = gg * 1.22 + 14; b = b * 1.22 + 14; }                 // lit edge
     else if (a > 1 - dW * 1.5 || q > .97) { r *= .7; gg *= .7; b *= .7; }
     else if (a > .24 && a < .76 && (q > .07 && q < .19 || q > .85 && q < .93)) { const z = (q > .5 ? q - .85 : q - .07) / .03, f = z - Math.floor(z); if (f < .5) { r *= .3; gg *= .3; b *= .34; } else if (f > .8) { r = r * 1.2 + 10; gg = gg * 1.2 + 10; b = b * 1.2 + 10; } }   // vents
     else if (a > .28 && a < .72 && q > .235 && q < .305) { const ed = a < .32 || a > .68 || q < .245 || q > .295; r = ed ? 30 : B[0]; gg = ed ? 32 : B[1]; b = ed ? 38 : B[2]; }   // name plate
     else if (oa > .78 && oa < .9 && q > .44 && q < .56) { const ed = q > .54 || q < .45; r = ed ? 60 : 205; gg = ed ? 66 : 212; b = ed ? 78 : 222; if (q > .49 && q < .505) { r *= .4; gg *= .4; b *= .4; } }   // handle
     else if (rnd(li * 7 + sg * 3) > .72 && a > .3 && a < .62 && q > .6 && q < .7) { const st = [[255, 210, 60], [255, 120, 160], [120, 230, 140]][(li + sg) % 3]; r = st[0] * .8; gg = st[1] * .8; b = st[2] * .8; }   // a sticker
     if (snow && q < .035 + rnd(Math.floor(s * 190) + sg * 40) * .05) { r = 238; gg = 244; b = 250; }
     if (v > SEAT + 2) flat = .55 * Math.min(1, Math.max(0, (dx - 5) / 14));
    }
    const cor = Math.max(0, 1 - dx / 7); flat = Math.max(flat, cor * .55);   // the corner itself is a dark line
   }
   if (!em) {   // light: a panel over him + a little blue everywhere
    const lx = LX - wx, ly = LZ - wy, lv = LV - wv, d2 = lx * lx + ly * ly + lv * lv, d1 = Math.sqrt(d2) || 1, dot = Math.max(0, (nx * lx + ny * ly + nv * lv) / d1), up = Math.max(0, -lv / d1); let i = dot * (.35 + .65 * up) * 5400 / (d2 + 1000); if (nv === 1) i = .5 * 700 / (d2 + 400); i *= 1 - flat;
    const fade = Math.max(.42, 1 - dx / 520), n = Math.floor(((i > 1.7 ? 1.7 : i) * 11) + BAY[(py & 3) * 4 + (qx & 3)] / 16 * .85) / 11;
    r = r * (.17 * fade * (1 - flat * .5) + n * 1.02); gg = gg * (.2 * fade * (1 - flat * .5) + n); b = b * (.33 * fade * (1 - flat * .5) + n * .95); r += 3; gg += 5; b += 14 * fade;
    // the beam + the glow round the panel
    const by = y - 28; if (by > 0) { const hw = 20 + by * .36, q = dx / hw; if (q < 1.15) { const z = Math.max(0, 1 - Math.pow(q / 1.15, 3)) * Math.max(0, 1 - by / 135) * 46; const zz = Math.floor(z / 3 + BAY[(py & 3) * 4 + (qx & 3)] / 16) * 3; r += zz; gg += zz; b += zz * 1.12; } }
    const gl = Math.hypot(Math.max(0, dx - 20) * 1.1, Math.max(0, Math.abs(y - 26) - 3) * 1.7); if (gl < 34) { const z = Math.floor((1 - gl / 34) * (1 - gl / 34) * 120 / 5 + BAY[(py & 3) * 4 + (qx & 3)] / 16) * 5; r += z; gg += z; b += z; }
   }
   const o = (py * W2 + qx) * 4; P[o] = r; P[o + 1] = gg; P[o + 2] = b; P[o + 3] = 255;
  }
  g2.putImageData(I, 0, 0); LOG.made++; LOG.ms = Math.round(performance.now() - t0); return c;
 }
 const pics = new Map; let last = null;
 const snowy = () => { try { return on() && !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()); } catch (e) { return false; } };
 function draw(L, kit, locked, t) {
  if (!on()) return false;
  try {
   const c1 = locked ? '#5a6168' : kit.jersey, c2 = locked ? '#3c4248' : kit.trim, sn = snowy(), full = typeof W === 'number' && L === W, lob = typeof screen !== 'undefined' && screen === 'menu' && D.body.classList.contains('lob604on');
   let w = L, x0 = 0, cx = Math.round(L * .48); const tail = L < 130 && (L - 4) % 28 === 0;   // the strip by the notch: the same room goes on to the left
   if (tail && last) { w = last.w; cx = last.cx; x0 = L - 4; } else if (lob) { const LL = Math.max(184, Math.min(222, Math.round(W * .567))); if (full || L === LL) { w = W; cx = Math.round(LL * .48); } }
   const T = g.getTransform(); let ya = 0, yb = H; if (T.d > 0 && !T.b && g.canvas.height >= H * T.d && g.canvas.height < (H + 130) * T.d && T.f >= 0) { ya = Math.max(-80, Math.min(0, Math.floor(-T.f / T.d))); yb = Math.min(H + 120, Math.max(H, Math.ceil((g.canvas.height - T.f) / T.d))); }   // a tall iPad: the room goes on above and below the menu
   const key = [w, cx, c1, c2, ya, yb, sn ? 1 : 0].join('|'); let c = pics.get(key); if (!c) { c = make(w, cx, c1, c2, ya, yb - ya, sn); if (pics.size > 5) pics.delete(pics.keys().next().value); pics.set(key, c); }
   g.save(); g.beginPath(); g.rect(0, ya, L, yb - ya); if (!tail) g.clip(); g.imageSmoothingEnabled = false; CanvasRenderingContext2D.prototype.drawImage.call(g, c, x0 - M, ya, c.width / PX, c.height / PX); g.restore(); if (tail) return true;
   last = { w: w, cx: cx, a: T.a, e: T.a * cx + T.e, at: performance.now() };
   for (let i = 0; i < 14; i++) { const sp = .02 + rnd(i) * .03, ph = (t * sp + rnd(i + 30)) % 1, y = 28 + ph * 104, q = (rnd(i + 60) - .5) * (30 + y * .5) + Math.sin(t * .5 + i * 2) * 3; g.fillStyle = 'rgba(255,255,240,' + (.34 * Math.sin(ph * Math.PI)).toFixed(3) + ')'; g.fillRect(cx + q, y, i % 3 ? .67 : 1, i % 3 ? .67 : 1); }   // dust in the light
   if (sn) { const C = ['#ff4f5e', '#7dff7a', '#ffe14d', '#3fa6ff', '#ff9a3d']; for (const s of [-1, 1]) for (let i = 0, d = 4; d < 400; i++, d += 5 * (1 + d / F)) { const x = cx + s * d; if (x < 0 || x > L) continue; const m = 1 + d / F, y = HY + (TOP + 1 + Math.sin(i * .9) * .9) * m, k = 1.3 * m, o = (Math.floor(t * 2.2) + i) % 3 !== 0; if (o) { g.globalAlpha = .28; g.fillStyle = C[i % 5]; g.fillRect(x - k, y - k, k * 3, k * 3); g.globalAlpha = 1; } g.fillStyle = o ? C[i % 5] : '#50545c'; g.fillRect(x, y, k, k); } }
   return true;
  } catch (e) { fail('draw', e); return false; }
 }
 // where the bench is under a sitting player (x in the same drawing space the room was drawn in)
 const seat = x => HY + SEAT * BK * (1 + Math.abs(x) / F);
 function hook() { const S0 = Wn.lobbySitter; if (typeof S0 !== 'function' || S0.__x755) return; const S1 = function (x, y) { try { if (on() && last && y > 100 && y < 118 && performance.now() - last.at < 400) { const T = g.getTransform(), d = (T.a * x + T.e - last.e) / T.a, a = Array.prototype.slice.call(arguments); a[1] = Math.round(seat(d) + 1.5); return S0.apply(this, a); } } catch (e) { fail('sit', e); } return S0.apply(this, arguments); }; for (const k in S0) try { S1[k] = S0[k]; } catch (e) {} S1.__x755 = 1; Wn.lobbySitter = S1; }
 hook(); let n = 0; const iv = setInterval(() => { hook(); if (++n > 30) clearInterval(iv); }, 1000);
 Wn.ROOM755 = { LOG: LOG, draw: draw, on: on, snowy: snowy, seat: seat, clear: () => pics.clear() };
})();
