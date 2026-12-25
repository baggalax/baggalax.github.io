/* v610celly.js - BAGGA LAX 1.6 B10: SNOW ANGEL + SLEIGH RIDE cellys, CHIMNEY DROP run out, SNOW BURST goal FX.
 * Charlie (B10): each plays its OWN animation in the game AND in every preview (locker celly preview, pass tile preview).
 *  - SNOW ANGEL (celly_w610angel, rare): he flops onto his back, flaps arms + legs, the angel stays in the snow, he hops up.
 *  - SLEIGH RIDE (celly_w610sleigh, legendary): he drops his stick flat like a sleigh, jumps on and rides it off with a
 *    jingle and a snow spray, gold bell on the stick head.
 *  - CHIMNEY DROP (run_w610chimney, legendary run out, RUN OUTS tab): a snowy brick chimney pops up at centre, your players
 *    drop out of it one by one in a puff of soot, land and run to their spots. Tap = skip. Offline games, like the sleigh.
 *  - SNOW BURST (fx_w610burst, rare goal FX, RUN OUTS tab "GOAL FX"): your goals explode in a burst of snowflakes at the net.
 * Hooks: like v601xmas (render pre/post for cellys + V17.drawCelly35 for clips; startFaceoff / walkTick2314 / drawGear /
 *  drawPregame for the run out; goal14 for the goal FX). Players are drawn through RL12.draw / drawPlayer, so box games get
 *  box sprites (v601boxspr). Run outs share rl_run601 (one run out at a time); goal FX on/off: rl_gfx610.
 * Kill switches: __rl_no610 (all), __rl_no610cel, __rl_no610run, __rl_no610gfx.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CEL610 || Wn.__rl_no610 || Wn.__rl_v124gb || !Wn.V17 || !V17.BY || typeof RL12 === 'undefined') return;
 const off = () => !!(Wn.__rl_no610 || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [], angel: 0, ride: 0, chim: 0, burst: 0, skips: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const lsGet = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsSet = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const has = id => { try { const s = V17.ST(); return !!(s && s.inv && s.inv[id] > 0); } catch (e) { return false; } };
 const ANGEL = 'celly_w610angel', RIDE = 'celly_w610sleigh', CHIM = 'run_w610chimney', BURST = 'fx_w610burst';
 const add = it => { it.b2504 = 1; it.w601 = 1; it.x489 = 1; it.x610 = 1; if (!V17.BY[it.id]) { V17.BY[it.id] = it; V17.I.push(it); } };
 add({ id: ANGEL, n: 'SNOW ANGEL', sec: 'celly', slot: 'celly', rar: 1, art: 'celly', ck: 'w610angel', d: 'WINTER PASS. HE FLOPS ON HIS BACK AND MAKES A SNOW ANGEL. COSMETIC ONLY.' });
 add({ id: RIDE, n: 'SLEIGH RIDE', sec: 'celly', slot: 'celly', rar: 2, art: 'celly', ck: 'w610sleigh', d: 'WINTER PASS. HE DROPS HIS STICK LIKE A SLEIGH, HOPS ON AND RIDES IT OFF. COSMETIC ONLY.' });
 add({ id: CHIM, n: 'CHIMNEY DROP', sec: 'run601', rar: 2, art: 'w610', d: 'WINTER PASS. A RUN OUT: A SNOWY CHIMNEY POPS UP AND YOUR TEAM DROPS OUT OF IT. PICK IT IN LOCKER ROOM > RUN OUTS. OFFLINE GAMES. COSMETIC ONLY.' });
 add({ id: BURST, n: 'SNOW BURST', sec: 'run601', gfx610: 1, rar: 1, art: 'w610', d: 'WINTER PASS. GOAL FX: YOUR GOALS EXPLODE IN SNOWFLAKES AT THE NET. TURN IT ON IN LOCKER ROOM > RUN OUTS. COSMETIC ONLY.' });
 const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
 const cl = (v, a, b) => Math.max(a, Math.min(b, v)), eo = u => 1 - (1 - u) * (1 - u);

 /* ---------- icons ---------- */
 function cvIcon(fn) { const c = document.createElement('canvas'); c.width = 20; c.height = 20; const x = c.getContext('2d'); fn((a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }); return c; }
 const ICON = {
  [ANGEL]: s => cvIcon(r => { const k = s ? '#05080b' : null; r(2, 3, 16, 14, k || '#dfeaf3'); r(4, 5, 4, 6, k || '#ffffff'); r(12, 5, 4, 6, k || '#ffffff'); r(8, 4, 4, 4, k || '#ffffff'); r(7, 8, 6, 5, k || '#ffffff'); r(6, 13, 3, 3, k || '#ffffff'); r(11, 13, 3, 3, k || '#ffffff'); if (!s) { r(9, 5, 2, 2, '#f0c090'); r(8, 9, 4, 3, '#c8202a'); } }),
  [RIDE]: s => cvIcon(r => { const k = s ? '#05080b' : null; r(2, 14, 15, 1, k || '#ffcc33'); r(16, 11, 1, 3, k || '#ffcc33'); r(15, 10, 1, 1, k || '#ffcc33'); r(3, 12, 12, 2, k || '#3a3a44'); r(16, 9, 3, 3, k || '#ffffff'); r(6, 5, 5, 7, k || '#c8202a'); r(7, 2, 3, 3, k || '#f0c090'); r(6, 1, 5, 2, k || '#c8202a'); if (!s) { r(18, 12, 1, 1, '#ffcc33'); r(1, 16, 1, 1, '#ffffff'); r(3, 17, 1, 1, '#ffffff'); } }),
  [CHIM]: s => cvIcon(r => { const k = s ? '#05080b' : null; r(5, 7, 10, 12, k || '#a8381e'); r(4, 5, 12, 3, k || '#f4f4f4'); if (!s) { for (let y = 9; y < 19; y += 3) { r(5, y, 10, 1, '#6a2412'); r(9 + (y % 2 ? 0 : 3), y - 2, 1, 2, '#6a2412'); } r(8, 1, 2, 2, '#9aa4aa'); r(11, 0, 3, 2, '#c0c8ce'); } }),
  [BURST]: s => cvIcon(r => { const k = s ? '#05080b' : null; r(9, 1, 2, 18, k || '#ffffff'); r(1, 9, 18, 2, k || '#ffffff'); for (let i = 0; i < 6; i++) { r(3 + i * 2, 3 + i * 2, 2, 2, k || '#cfe9ff'); r(15 - i * 2, 3 + i * 2, 2, 2, k || '#cfe9ff'); } if (!s) r(8, 8, 4, 4, '#9fd8ff'); })
 };
 const prevX = Wn.UNI21X;
 Wn.UNI21X = Object.assign({}, prevX || {}, { icon: (it, s) => { try { if (it && ICON[it.id] && !off()) return ICON[it.id](s); } catch (e) { fail('icon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; } });

 /* ================= cellys ================= */
 const DUR = { w610angel: 3.8, w610sleigh: 3.6 };
 const skinA = a => { try { return typeof skinOf === 'function' ? skinOf(a.pl) : 0; } catch (e) { return 0; } };
 const fr = n => RL12.FR[n] ? n : 'idle';
 function body(n, x, y, kit, face, a, rot) {   // a player sprite (box games: box frames through v601boxspr's RL12.draw)
  try {
   scaled12(Math.round(x), Math.round(y), () => {
    if (rot) { g.save(); g.translate(Math.round(x), Math.round(y) - 6); g.rotate(rot); g.translate(-Math.round(x), -(Math.round(y) - 6)); }
    try { if (window.PRO730 && PRO730.body && PRO730.body(fr(n), Math.round(x), Math.round(y), kit, face, a && a.pl, 0, true, { raw: 1, shadow: false })) return; RL12.draw(g, fr(n), Math.round(x), Math.round(y), kit, face, { skin: skinA(a), shadow: false }); } finally { if (rot) g.restore(); }
   });
  } catch (e) { fail('body', e); }
 }
 function drawAngel(c, t) {
  const a = (c.a610 || c.actors || [])[0]; if (!a) return;
  const kit = a.kit || {}, d = c.side === 1 ? -1 : 1, x0 = c.sx, y = c.sy;
  const lx = x0 + d * 10, ly = y - 2;                                   // where he lies (head to the left)
  // the angel imprint grows while he flaps (it stays when he gets up)
  const flap = t < 1.0 ? 0 : t < 2.8 ? (t - 1.0) / 1.8 : 1;
  if (flap > 0) {
   const sp = Math.round(2 + 5 * Math.min(1, flap * 1.4));
   g.fillStyle = 'rgba(223,234,243,.95)';
   g.beginPath(); g.ellipse(lx - 5, ly - 2, 4, sp, 0, 0, Math.PI * 2); g.fill();     // wings (left of his body = above, right = below)
   g.beginPath(); g.ellipse(lx + 3, ly - 2, 5, sp - 1, 0, 0, Math.PI * 2); g.fill();  // skirt (legs)
   g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(lx - 9, ly - 2, 3, 3, 0, 0, Math.PI * 2); g.fill();   // head
   R(lx - 9, ly - 2 - sp, 1, 1, '#b8d4ea'); R(lx - 9, ly - 2 + sp, 1, 1, '#b8d4ea');
  }
  if (t < .6) { const u = t / .6; body('run' + (Math.floor(t * 10) % 4), x0 + d * 10 * u, y, kit, d > 0, a); return; }
  if (t < 1.0) { const u = (t - .6) / .4; R(lx - 4, ly, 9, 2, 'rgba(0,0,0,.2)'); body('idle', lx, y - 2 * Math.sin(u * Math.PI), kit, true, a, -u * Math.PI / 2); return; }   // flops back
  if (t < 2.8) {
   const pro = !!(window.PRO730 && PRO730.on()); body(pro ? 'bench_cheer' + (Math.sin((t - 1) * 12) > 0 ? 1 : 0) : 'idle', lx, y, kit, true, a, -Math.PI / 2);   // new models: face up, his own arms flap
   const ph = Math.sin((t - 1) * 12), ay = Math.round(ph * 3);                   // arms + legs sweep in the snow
   const jc = kit.jersey || '#c8202a', sk = '#f0c090';
   if (!pro) { R(lx - 6, ly - 5 + ay, 1, 3, jc); R(lx - 6, ly - 6 + ay, 1, 1, sk); R(lx - 6, ly + 1 - ay, 1, 3, jc); R(lx - 6, ly + 4 - ay, 1, 1, sk); }
   if (Math.floor(t * 10) % 2) for (let i = 0; i < 3; i++) R(lx - 8 + i * 5, ly - 6 - (i % 2), 1, 1, '#ffffff');
   return;
  }
  const u = (t - 2.8) / (DUR.w610angel - 2.8);
  body(u < .35 ? 'getup0' : u < .6 ? 'getup1' : (Math.floor(t * 5) % 2 ? 'bench_cheer0' : 'bench_cheer1'), x0 + d * 18, y, kit, d > 0, a);
  if (u > .4 && Math.floor(t * 3) % 2 === 0) { try { const s = 'SNOW ANGEL!', w = textW(s, 1); R(lx - w / 2 - 2, ly - 20, w + 4, 9, '#e9f1f7'); text(s, lx - w / 2, ly - 18, 1, '#1b3a5a'); } catch (e) {} }
 }
 function drawRide(c, t) {
  const a = (c.a610 || c.actors || [])[0]; if (!a) return;
  const kit = a.kit || {}, d = c.side === 1 ? -1 : 1, x0 = c.sx, y = c.sy;
  // 0-.7 drops the stick flat, .7-1.0 jumps on, 1.0-3.0 rides off (speeds up), 3.0+ skids to a stop + waves
  const ride = t < 1.0 ? 0 : t < 3.0 ? eo((t - 1.0) / 2.0) : 1, X = x0 + d * (4 + 70 * ride), gy = y;
  const sx = X - d * 2;                                                 // the stick lies under him
  const bob = t > 1.0 && t < 3.0 ? Math.round(Math.sin(t * 22)) : 0;
  if (t >= .5) {   // the stick as a sleigh: shaft = runner, head curled up at the front, bell on it
   R(sx - 8, gy, 17, 1, '#3a3a44'); R(sx - 8, gy + 1, 17, 1, '#ffcc33');
   const hx = sx + d * 9; R(hx, gy - 3, 2, 4, '#ffffff'); R(hx + d, gy - 4, 2, 2, '#cfd6da'); R(hx + d * 2, gy - 1, 1, 1, '#ffcc33');
   if (t > 1.0 && t < 3.0) for (let i = 1; i <= 4; i++) R(sx - d * (8 + i * 3), gy - (i % 2) - 1, 1, 1, i % 2 ? '#ffffff' : '#dfeaf3');   // snow spray
   if (t > 1.0 && t < 3.2 && Math.floor(t * 8) % 2) R(sx - d * 4, gy - 16, 1, 1, '#ffe14d');
  }
  if (t < .5) { body('shoot1', x0, y, kit, d > 0, a); R(x0 + d * 4, y - 8 + 16 * (t / .5), 1, 1, '#3a3a44'); return; }
  if (t < 1.0) { const u = (t - .5) / .5; body('bench_cheer0', X, gy - 1 - Math.round(4 * Math.sin(u * Math.PI)), kit, d > 0, a); return; }
  body(t < 3.0 ? 'bench_idle0' : (Math.floor(t * 5) % 2 ? 'bench_cheer0' : 'bench_cheer1'), X, gy - 1 + bob, kit, d > 0, a);
  if (t > 1.2 && Math.floor(t * 3) % 2 === 0) { try { const s = 'SLEIGH RIDE!', w = textW(s, 1); R(X - w / 2 - 2, gy - 34, w + 4, 9, '#c8202a'); text(s, X - w / 2, gy - 32, 1, '#ffffff'); } catch (e) {} }
 }
 const DRAW = { w610angel: drawAngel, w610sleigh: drawRide };
 const offCel = () => off() || !!Wn.__rl_no610cel;
 let CUR = null;
 function pre() {
  const G = typeof game !== 'undefined' ? game : null, c = G && G.c17;
  if (CUR && (!c || c !== CUR)) { CUR = null; }
  if (!c || c.v610 || !DRAW[c.ck] || offCel()) return;
  c.v610 = 1; c.a610 = c.actors; c.actors = []; c.dur = DUR[c.ck]; CUR = c; LOG[c.ck === 'w610angel' ? 'angel' : 'ride']++;
 }
 function post() {
  const G = typeof game !== 'undefined' ? game : null, c = G && G.c17;
  if (!c || !c.v610 || !DRAW[c.ck] || screen !== 'banner' || G.tutorial) return;
  g.save();
  try { g.translate(-Math.round(camX), 0); DRAW[c.ck](c, c.t); } catch (e) { fail('post', e); } finally { g.restore(); }
  try { const x = Math.round(W / 2 - 60), y = H - 11; rect(x, y + 1, 32, 10, '#000'); rect(x, y, 32, 10, '#ffffff'); text('SKIP', x + 16, y + 3, 1, '#0b1a20', 'center'); } catch (e) {}
 }

 /* ================= SNOW BURST goal FX ================= */
 const offFx = () => off() || !!Wn.__rl_no610gfx;
 const fxOn = () => !offFx() && has(BURST) && lsGet('gfx610', null) === 'burst';
 let BU = null;
 function burst(x, y) { const P = []; for (let i = 0; i < 46; i++) { const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 70; P.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - 10, big: i % 5 === 0 }); } BU = { t: 0, x: x, y: y, P: P, ms: performance.now() }; LOG.burst++; }
 function drawBurst(ctxOff) {
  if (!BU) return;
  const n = performance.now(), dt = Math.min(.05, (n - BU.ms) / 1000); BU.ms = n; BU.t += dt;
  if (BU.t > 1.4) { BU = null; return; }
  const k = BU.t;
  if (k < .25) { g.globalAlpha = 1 - k / .25; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.arc(BU.x - ctxOff, BU.y, 4 + k * 60, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
  for (const p of BU.P) {
   p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy = p.vy * .96 + 22 * dt;
   g.globalAlpha = cl(1.4 - k, 0, 1);
   const X = Math.round(p.x - ctxOff), Y = Math.round(p.y);
   if (p.big) { R(X - 1, Y, 3, 1, '#ffffff'); R(X, Y - 1, 1, 3, '#ffffff'); } else R(X, Y, 1, 1, Math.floor(k * 12) % 2 ? '#ffffff' : '#cfe9ff');
  }
  g.globalAlpha = 1;
 }
 try {
  const G14 = Wn.goal14;
  if (typeof G14 === 'function') Wn.goal14 = function (shooter) {
   const r = G14.apply(this, arguments);
   try { const G = game; if (fxOn() && G && !G.tutorial && shooter && (shooter.team === 'O' || shooter.team === 'G2')) burst(GX + 2, CY); } catch (e) { fail('g14', e); }
   return r;
  };
 } catch (e) { fail('wrapg', e); }

 /* ================= CHIMNEY DROP run out ================= */
 const offRun = () => off() || !!Wn.__rl_no610run;
 const RS = () => lsGet('run601', null);
 const chimOn = () => !offRun() && RS() === 'chimney' && has(CHIM);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const online = G => !!(G && (G.online || (G.meta && G.meta.online)));
 const eligible = G => !!G && !G.tutorial && !G.practice && !online(G) && !G.brave;
 const TOT = 4.6;
 let RUN = null, lastMs = 0;
 function mk(G) {
  const vw = typeof W === 'number' ? W : 390, cx0 = typeof camX === 'number' ? camX : 0;
  const lu = G.lu && G.lu[0], ids = lu ? [...(lu.A || []), ...(lu.M || []), ...(lu.D || []), lu.LSM].filter(id => id && PP(id)).slice(0, 8) : [];
  const cx = cx0 + vw * .35, gy = CY + 14;
  const A = ids.map((id, i) => ({ i, p: { team: 'O', idx: 95 + i, x: cx, y: gy, tx: cx, ty: gy, anim: 0, pl: PP(id), e610: true }, lx: cx + 18 + (i % 4) * 14, ly: gy - 18 + Math.floor(i / 4) * 24 + (i % 2) * 6, hx: cx + 120 + (i % 4) * 18, hy: gy - 30 + Math.floor(i / 4) * 30 + (i % 2) * 8, h: 0 }));
  return { G, t: 0, A, cx, gy, kit: G.uk || {}, fx: [] };
 }
 function chimH(t) { return t < .6 ? eo(t / .6) : t < 3.8 ? 1 : 1 - eo(cl((t - 3.8) / .7, 0, 1)); }
 function tick(S, dt) {
  S.t += dt;
  for (const a of S.A) {
   const p = a.p, t0 = .7 + a.i * .32, ox = p.x, oy = p.y;
   if (S.t < t0) { p.x = S.cx; p.y = S.gy; a.h = -99; continue; }                              // still in the chimney
   const u = cl((S.t - t0) / .5, 0, 1);
   if (u < 1) { p.x = S.cx + (a.lx - S.cx) * u; p.y = S.gy + (a.ly - S.gy) * u; a.h = 26 + 14 * Math.sin(u * Math.PI) - 26 * u; if (u < .15 && S.fx.length < 60) for (let k = 0; k < 4; k++) S.fx.push({ x: S.cx + (Math.random() - .5) * 8, y: S.gy - 30, vx: (Math.random() - .5) * 20, vy: -10 - Math.random() * 10, t: 0, life: .9, soot: 1 }); }
   else { const v = eo(cl((S.t - t0 - .5 - .35) / 1.1, 0, 1)); p.x = a.lx + (a.hx - a.lx) * v; p.y = a.ly + (a.hy - a.ly) * v; a.h = 0; }
   if (Math.hypot(p.x - ox, p.y - oy) > .05) p.anim = (p.anim || 0) + 1;
  }
  if (Math.random() < .5 && S.t < 3.8 && S.fx.length < 70) S.fx.push({ x: S.cx + (Math.random() - .5) * 6, y: S.gy - 30 * chimH(S.t), vx: (Math.random() - .5) * 6, vy: -14, t: 0, life: 1.2, smoke: 1 });
  for (const f of S.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; }
  S.fx = S.fx.filter(f => f.t < f.life);
 }
 function drawChimney(x, gy, k) {
  const hgt = Math.round(30 * k); if (hgt <= 0) return;
  const X = Math.round(x), top = gy - hgt;
  R(X - 9, gy, 18, 2, 'rgba(0,0,0,.25)');
  R(X - 8, top, 16, hgt, '#000'); R(X - 7, top + 1, 14, hgt - 1, '#a8381e');
  for (let y = top + 4, r = 0; y < gy; y += 3, r++) { R(X - 7, y, 14, 1, '#6a2412'); for (let bx = X - 7 + (r % 2 ? 2 : 0); bx < X + 7; bx += 5) R(bx, y - 2, 1, 2, '#6a2412'); }
  R(X - 9, top - 3, 18, 4, '#000'); R(X - 8, top - 2, 16, 3, '#f4f4f4'); R(X - 6, top - 3, 5, 1, '#ffffff'); R(X + 2, top + 1, 2, 2, '#f4f4f4');   // snow cap
  R(X - 6, top - 1, 12, 1, '#2a1a12');                                                                               // the opening
 }
 function drawRun(S) {
  drawChimney(S.cx, S.gy, chimH(S.t));
  for (const f of S.fx) { g.globalAlpha = Math.max(0, 1 - f.t / f.life); R(f.x, f.y, f.smoke ? 2 : 1, f.smoke ? 2 : 1, f.soot ? '#3a3a3a' : '#c0c8ce'); g.globalAlpha = 1; }
  const L = S.A.filter(a => a.h > -99).sort((a, b) => a.p.y - b.p.y);
  for (const a of L) {
   const p = a.p, y0 = p.y;
   p.y = y0 - (a.h || 0);
   R(p.x - 3, y0, 7, 1, 'rgba(0,0,0,.2)');
   try { drawPlayer(p, S.kit, true); } catch (e) { fail('pl', e); }
   p.y = y0;
   try { if (typeof tagQ !== 'undefined' && tagQ && tagQ.delete) tagQ.delete(p); } catch (e) {}
  }
  if (S.t > 1.0 && S.t < 3.4 && Math.floor(S.t * 4) % 2 === 0) { try { text('HO HO HO!', S.cx - 18, S.gy - 46, 1, '#ffe14d', 'left', '#000'); } catch (e) {} }
 }
 function finish(how) { const S = RUN; if (!S) return; RUN = null; if (how === 'skip') LOG.skips++; S.G.s610 = 'done'; }
 function stepRun() {
  const S = RUN; if (!S) return;
  const G = G0(); if (G !== S.G || offRun()) { RUN = null; if (G === S.G) S.G.s610 = 'done'; return; }
  const n = performance.now(); let dt = (n - lastMs) / 1000; lastMs = n;
  try { if (typeof paused !== 'undefined' && paused) return; } catch (e) {}
  tick(S, cl(dt, 0, .05));
  if (S.t >= TOT) finish('done');
 }
 function hold(G) {
  if (!G || G.s610 === 'done' || !eligible(G) || SCR() !== 'pregame') return false;
  if (RUN && RUN.G === G) return true;
  if (!chimOn()) { G.s610 = 'done'; return false; }
  try { RUN = mk(G); lastMs = performance.now(); LOG.chim++; if (!RUN.A.length) { RUN = null; G.s610 = 'done'; return false; } } catch (e) { fail('start', e); G.s610 = 'done'; RUN = null; return false; }
  return true;
 }
 try {
  const SF0 = Wn.startFaceoff;
  if (typeof SF0 === 'function') Wn.startFaceoff = function (opening) { try { if (opening === true && !offRun() && hold(G0())) return; } catch (e) { fail('sf', e); } return SF0.apply(this, arguments); };
  const WT0 = Wn.walkTick2314;
  if (typeof WT0 === 'function') Wn.walkTick2314 = function (G) { try { if (!offRun() && G && !G.walk && hold(G)) return; } catch (e) { fail('wt', e); } return WT0.apply(this, arguments); };
  const DG0 = Wn.drawGear;
  if (typeof DG0 === 'function') Wn.drawGear = function () {
   const r = DG0.apply(this, arguments);
   try { if (RUN && SCR() === 'pregame') { stepRun(); if (RUN) { const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; drawRun(RUN); g.imageSmoothingEnabled = sm; } } } catch (e) { fail('draw', e); RUN = null; }
   return r;
  };
  const DPG0 = Wn.drawPregame;
  if (typeof DPG0 === 'function') Wn.drawPregame = function () {
   if (RUN && !offRun()) {
    try {
     const vw = W;
     rect(0, 0, vw, 16, 'rgba(0,0,0,.55)');
     text('CHIMNEY DROP ' + (RUN.t < .7 ? '- HERE IT COMES' : RUN.t < 3.8 ? '- DOWN THE CHIMNEY' : '- PLAY BALL'), vw / 2, 5, 1, '#ffe14d', 'center', '#000');
     hit('C610 TAP', 0, 16, vw, H - 16, () => finish('skip'), 'SKIP ENTRANCE');
     const sx = vw - 46; hit('C610 SKIP', sx, 2, 42, 12, () => finish('skip'), 'SKIP');
     rect(sx, 2, 42, 12, 'rgba(0,0,0,.6)'); text('SKIP >', sx + 21, 6, 1, '#ffffff', 'center');
     return;
    } catch (e) { fail('ui', e); }
   }
   return DPG0.apply(this, arguments);
  };
 } catch (e) { fail('hooks', e); }

 /* ================= render hooks (cellys + goal FX) ================= */
 try {
  if (typeof render === 'function') {
   const R0 = render;
   render = function () {
    if (off()) return R0.apply(this, arguments);
    try { pre(); } catch (e) { fail('pre', e); }
    try { return R0.apply(this, arguments); }
    finally {
     try { post(); } catch (e) { fail('postr', e); }
     try { if (BU) { g.save(); try { g.setTransform(RR, 0, 0, RR, 0, 0); drawBurst(Math.round(camX)); } finally { g.restore(); } } } catch (e) { fail('bu', e); }
    }
   };
  }
  if (typeof V17.drawCelly35 === 'function') {
   const D0 = V17.drawCelly35;
   V17.drawCelly35 = function () { const r = D0.apply(this, arguments); try { const c = game && game.c17; if (!offCel() && c && DRAW[c.ck]) DRAW[c.ck](c, c.t); } catch (e) { fail('clip', e); } return r; };
  }
 } catch (e) { fail('render', e); }

 /* ================= previews: locker celly canvases, pass tiles, run outs ================= */
 function kitNow() {
  try { const tid = (Wn.BOX601 && BOX601.lobby && BOX601.lobby() && BOX601.myTeam && BOX601.myTeam()) || (typeof lobbyTeam === 'function' && lobbyTeam()); if (tid && typeof lobbyKit === 'function') return lobbyKit(tid); } catch (e) {}
  return { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' };
 }
 const T0 = new WeakMap();
 function celFrame(cv, ck) {   // one frame of a celly on a preview canvas (canvas.cprev17 160x64 / our own)
  const dur = DUR[ck]; if (!T0.has(cv)) T0.set(cv, performance.now());
  const t = Math.min((performance.now() - T0.get(cv)) / 1e3 % (dur + .8), dur);
  const x = cv.getContext('2d'), kk = g, fx = ck === 'w610sleigh' ? 24 : 56, fy = cv.height - 12;
  x.imageSmoothingEnabled = false; g = x;
  try {
   x.setTransform(cv.width / 160, 0, 0, cv.width / 160, 0, 0);
   const h = cv.height * 160 / cv.width;
   x.fillStyle = '#7ec4ff'; x.fillRect(0, 0, 160, h - 14); x.fillStyle = '#e9f1f7'; x.fillRect(0, h - 14, 160, 14);
   DRAW[ck]({ sx: fx, sy: h - 12, side: 0, actors: [{ kit: kitNow(), pl: null }] }, t);
  } catch (e) { fail('pv', e); } finally { x.setTransform(1, 0, 0, 1, 0, 0); g = kk; }
 }
 function sceneCanvas(kind) {   // pass preview: a looping scene canvas
  const SW = 160, SHh = 70, k = 3, out = document.createElement('canvas'); out.width = SW * k; out.height = SHh * k; out.dataset.pv610 = kind; out.style.width = '320px'; out.style.maxWidth = '86vw'; out.style.height = 'auto'; out.style.imageRendering = 'pixelated';
  const x = out.getContext('2d'); x.imageSmoothingEnabled = false;
  const t0 = performance.now(), kit = kitNow();
  const S = kind === 'chim' ? { t: 0, A: [0, 1, 2, 3, 4].map(i => ({ i, p: { team: 'O', x: 50, y: 52, anim: 0, pl: null }, lx: 66 + (i % 3) * 14, ly: 40 + Math.floor(i / 3) * 18, hx: 110 + (i % 3) * 14, hy: 36 + Math.floor(i / 3) * 20, h: 0 })), cx: 50, gy: 54, kit: kit, fx: [] } : null;
  let last = t0;
  function frame() {
   if (!out.isConnected && performance.now() - t0 > 2000) return;
   const n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n;
   const kk = g; g = x;
   try {
    x.setTransform(k, 0, 0, k, 0, 0);
    if (kind === 'chim') {
     x.fillStyle = '#2c7639'; x.fillRect(0, 0, SW, SHh); x.fillStyle = '#e9f1f7'; x.fillRect(0, SHh - 8, SW, 8);
     if (S.t >= TOT + .6) { S.t = 0; S.fx = []; }
     tick(S, dt);
     drawChimney(S.cx, S.gy, chimH(S.t)); for (const f of S.fx) { x.globalAlpha = Math.max(0, 1 - f.t / f.life); R(f.x, f.y, f.smoke ? 2 : 1, f.smoke ? 2 : 1, f.soot ? '#3a3a3a' : '#c0c8ce'); x.globalAlpha = 1; }
     for (const a of S.A.filter(a => a.h > -99)) { const yy = a.p.y - (a.h || 0); try { scaled12(Math.round(a.p.x), Math.round(yy), () => RL12.draw(x, 'run' + (Math.floor(n / 120 + a.i) % 4), Math.round(a.p.x), Math.round(yy), kit, true, { skin: a.i % 4, shadow: false })); } catch (e) {} }
    } else {   // goal FX: a net + a burst every 1.8 s
     x.fillStyle = '#2c7639'; x.fillRect(0, 0, SW, SHh);
     const gx = 110, gy = 36; R(gx, gy - 8, 1, 17, '#ff7a1a'); R(gx, gy - 8, 8, 1, '#ff7a1a'); R(gx, gy + 8, 8, 1, '#ff7a1a'); for (let i = 0; i < 8; i += 2) for (let j = -7; j < 8; j += 2) R(gx + 1 + i, gy + j, 1, 1, '#d8d8d8');
     const ph = ((n - t0) / 1000) % 1.8;
     if (!out._b || ph < out._ph) { burst(gx + 2, gy); out._b = BU; BU = null; }
     out._ph = ph;
     const keep = BU; BU = out._b; drawBurst(0); out._b = BU; BU = keep;
     const bx = 20 + Math.min(1, ph / .25) * (gx - 20); if (ph < .25) R(bx, gy, 2, 2, '#ffffff');
    }
   } catch (e) { fail('scene', e); } finally { x.setTransform(1, 0, 0, 1, 0, 0); g = kk; }
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return out;
 }
 function celCanvas(ck) { const c = document.createElement('canvas'); c.width = 480; c.height = 192; c.className = 'cprev610'; c.dataset.ck610 = ck; c.style.width = '320px'; c.style.imageRendering = 'pixelated'; return c; }
 const prevW = (Wn.W610 = Wn.W610 || {}).preview;
 Wn.W610.preview = id => (prevW && prevW(id)) || (id === CHIM ? sceneCanvas('chim') : id === BURST ? sceneCanvas('burst') : id === ANGEL ? celCanvas('w610angel') : id === RIDE ? celCanvas('w610sleigh') : null);
 function swap(root) {
  for (const cv of (root || document).querySelectorAll('canvas.cprev17[data-c="' + ANGEL + '"], canvas.cprev17[data-c="' + RIDE + '"]')) { cv.dataset.ck610 = V17.BY[cv.dataset.c].ck; cv.classList.replace('cprev17', 'cprev610'); }
 }
 const loop = () => { try { if (!offCel()) { swap(document); for (const cv of document.querySelectorAll('canvas.cprev610')) if (DRAW[cv.dataset.ck610]) celFrame(cv, cv.dataset.ck610); } } catch (e) { fail('loop', e); } requestAnimationFrame(loop); };
 requestAnimationFrame(loop);
 // shop / Live-Ops "preview" + "you got it" popups use CPREV600.pop(id): our cellys play there too
 try {
  if (Wn.CPREV600 && CPREV600.pop) {
   const P0 = CPREV600.pop;
   CPREV600.pop = function (id) { const r = P0.apply(this, arguments); try { if (id === ANGEL || id === RIDE) setTimeout(() => swap(document), 0); } catch (e) {} return r; };
  }
 } catch (e) {}

 /* ================= locker RUN OUTS tab: CHIMNEY DROP + GOAL FX tiles ================= */
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 function tile(id, on, act, label, sub) {
  const own = has(id); let img = ''; try { img = ICON[id](!own).toDataURL(); } catch (e) {}
  return '<button type="button" class="c17 uni17 r' + V17.BY[id].rar + (own ? '' : ' lk') + (on ? ' wr17' : '') + '" data-a="' + act + '" data-v="1" aria-label="' + esc(label + (on ? ' (ON)' : own ? '' : ' (LOCKED)')) + '"><div class="art"><img alt="" src="' + img + '"></div><div class="nm">' + esc(label) + '</div><div class="rr">' + (on ? 'ON' : own ? 'TAP = ON' : 'WINTER PASS') + '</div>' + (sub ? '<small class="wh17">' + sub + '</small>' : '') + '</button>';
 }
 function wrapLocker() {
  if (typeof PANEL_RENDER === 'undefined') return;
  const cur = PANEL_RENDER.locker17;
  if (typeof cur !== 'function' || cur.__c610 || !cur.__f590) return;
  const f = function () {
   const h = cur.apply(this, arguments);
   try {
    if (off() || typeof h !== 'string' || h.indexOf('f590runs') < 0) return h;
    const i = h.indexOf('<div class="grid17">', h.indexOf('f590runs')); if (i < 0) return h;
    const j = i + '<div class="grid17">'.length;
    const run = tile(CHIM, chimOn(), 'c610run', 'CHIMNEY DROP', '');
    const fx = '</div><div class="sh17 c610gfx">GOAL FX <span>' + (has(BURST) ? 1 : 0) + ' / 1</span></div><div class="grid17">' + tile(BURST, fxOn(), 'c610gfx', 'SNOW BURST', 'GOAL FX');
    const k = h.indexOf('</div>', j);   // end of the run outs grid (tiles are buttons, no nested grid)
    let out = h.slice(0, j) + run + h.slice(j);
    const e = out.indexOf('</div></div>', out.indexOf('f590runs'));
    if (e > 0 && !Wn.__rl_no610gfx) out = out.slice(0, e) + fx + out.slice(e);
    void k;
    return out;
   } catch (e) { fail('lock', e); return h; }
  };
  for (const kk of Object.keys(cur)) f[kk] = cur[kk];
  f.__c610 = 1; f.__f590 = 1; PANEL_RENDER.locker17 = f;
 }
 setInterval(() => { try { if (SCR() === 'locker17') wrapLocker(); } catch (e) {} }, 300);
 setTimeout(wrapLocker, 700);
 try {
  PANEL_ACT.c610run = () => {
   if (!has(CHIM)) { try { V17.toast('CHIMNEY DROP: IN THE WINTER PASS', '#7dff7a'); } catch (e) {} return; }
   if (RS() === 'chimney') { lsSet('run601', null); return; }
   lsSet('run601', 'chimney');
   try { const o = JSON.parse(localStorage.getItem('rl_run15') || 'null'); if (o && o.on && PANEL_ACT.f590runp) PANEL_ACT.f590runp(o.on); } catch (e) {}
   lsSet('run601', 'chimney');
  };
  PANEL_ACT.c610gfx = () => {
   if (!has(BURST)) { try { V17.toast('SNOW BURST: IN THE WINTER PASS', '#7dff7a'); } catch (e) {} return; }
   lsSet('gfx610', fxOn() ? null : 'burst');
  };
 } catch (e) { fail('acts', e); }
 Wn.CEL610 = { LOG, DRAW, DUR, burst, drawChimney, ICON, run: () => RUN && { t: RUN.t, n: RUN.A.length }, skip: () => finish('skip'), fxOn, chimOn, sceneCanvas, celCanvas };
})();
