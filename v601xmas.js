/* v601xmas.js - BAGGA LAX 1.6 B1: BUILD A SNOWMAN celly + SANTA'S SLEIGH run out (mockups celly_build_a_snowman.png,
 * runout_santas_sleigh.png). New features (no bug).
 *  - BUILD A SNOWMAN (celly_w601snow, rare celly, Winter Pass): scoop snow, roll it, big bottom, stack it, head on, carrot +
 *    coal, a scarf in the team colour, pose. ~4 s, SKIP works like every celly. Hooked like v565's Chicken Dance (the scorer
 *    is drawn by the game's own sprite call, so in a Box Lax game he is a BOX sprite - v601boxspr maps every frame there).
 *  - SANTA'S SLEIGH (run_w601sleigh, legendary, Winter Pass): a RUN OUTS locker tile. Before the opening faceoff of an
 *    offline game your team flies in as the reindeer (antlers on), pulling the sleigh your coach drives, lands, unhitches
 *    and runs to its spots, then the sleigh flies off. Tap = skip. Same hooks as v490 (startFaceoff(true) + walkTick2314
 *    held while it plays, world layer in drawGear, caption + SKIP in drawPregame). Picking it turns the other run out off.
 * Box sprites in cellys: every celly / run out draws players through RL12.draw / drawPlayer, which v601boxspr maps to
 * box frames in box games. New storage key: rl_run601 (via LS 'run601'). No existing ids / keys / net messages change.
 * Kill switches: window.__rl_no601xmas (all), __rl_no601snow, __rl_no601sleigh. */
(function () {
 'use strict';
 const Wn = window;
 const off = () => !!(Wn.__rl_no601xmas || Wn.__rl_v124gb);
 if (off() || Wn.XMAS601 || !Wn.V17 || !V17.BY || typeof RL12 === 'undefined') return;
 const LOG = { err: 0, lastErr: null, snow: 0, sleigh: 0, skips: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601xmas', w, e); } catch (x) {} };
 const lsGet = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsSet = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const SNOW = 'celly_w601snow', SLEIGH = 'run_w601sleigh';
 const add = it => { it.b2504 = 1; it.w601 = 1; it.x489 = 1; if (!V17.BY[it.id]) { V17.BY[it.id] = it; V17.I.push(it); } };
 try {
  add({ id: SNOW, n: 'BUILD A SNOWMAN', sec: 'celly', slot: 'celly', rar: 1, art: 'celly', ck: 'w601snow', d: 'WINTER PASS. SCOOP, ROLL, STACK, CARROT + COAL, A SCARF IN YOUR TEAM COLOUR, POSE. COSMETIC ONLY.' });
  add({ id: SLEIGH, n: "SANTA'S SLEIGH", sec: 'run601', rar: 2, art: 'w601', d: "WINTER PASS. A RUN OUT: YOUR TEAM FLIES IN AS THE REINDEER, YOUR COACH DRIVES THE SLEIGH. PICK IT IN LOCKER ROOM > RUN OUTS. OFFLINE GAMES. COSMETIC ONLY." });
  if (Wn.WINTER601 && WINTER601.WID) { WINTER601.WID.r.push(SNOW); WINTER601.WID.l.push(SLEIGH); }
 } catch (e) { fail('items', e); }
 const has = id => { try { const s = V17.ST(); return !!(s && s.inv && s.inv[id] > 0); } catch (e) { return false; } };
 const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
 function ball(cx, cy, r, c) {
  cx = Math.round(cx); cy = Math.round(cy);
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = x * x + y * y; if (d <= (r + 1) * (r + 1) - 1 && d > r * r + r * .4) R(cx + x, cy + y, 1, 1, '#9fb0bc'); }
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .4) R(cx + x, cy + y, 1, 1, x > r * .3 && y > 0 ? '#dfe8ee' : c || '#ffffff');
 }

 /* ---------- icons (locker / pass) ---------- */
 function cvIcon(fn) { const c = document.createElement('canvas'); c.width = 20; c.height = 20; const x = c.getContext('2d'); fn((a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }); return c; }
 const ICON = {
  [SNOW]: s => cvIcon(r => { const k = s ? '#05080b' : null; r(7, 2, 6, 5, k || '#ffffff'); r(6, 7, 8, 1, k || '#e8262b'); r(5, 8, 10, 9, k || '#ffffff'); r(4, 10, 12, 6, k || '#ffffff'); if (!s) { r(8, 4, 1, 1, '#000'); r(11, 4, 1, 1, '#000'); r(9, 5, 3, 1, '#ff8a2a'); r(9, 10, 1, 1, '#000'); r(9, 13, 1, 1, '#000'); r(1, 9, 4, 1, '#7a4a22'); r(15, 9, 4, 1, '#7a4a22'); r(4, 17, 12, 1, '#9fb0bc'); } }),
  [SLEIGH]: s => (!s && !Wn.__rl_no612coach && sleighIcon612()) || cvIcon(r => { const k = s ? '#05080b' : null; r(3, 8, 12, 6, k || '#c8202a'); r(2, 7, 3, 3, k || '#c8202a'); r(14, 6, 3, 4, k || '#c8202a'); r(3, 8, 12, 1, k || '#ffcc33'); r(1, 15, 17, 1, k || '#ffcc33'); r(2, 14, 1, 1, k || '#ffcc33'); r(16, 14, 1, 1, k || '#ffcc33'); if (!s) { r(8, 4, 3, 4, '#e8262b'); r(8, 3, 3, 1, '#ffffff'); r(11, 2, 1, 1, '#ffffff'); r(8, 6, 3, 1, '#f0c090'); } })
 };
 // 1.6 B11: the icon's driver is the real coach sprite (team colours of the lobby team), not a block Santa
 function sleighIcon612() {
  try {
   if (!RL12.FR.coach_idle0) return null;
   let kit = { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' };
   try { const tid = typeof lobbyTeam === 'function' && lobbyTeam(); if (tid && typeof lobbyKit === 'function') kit = lobbyKit(tid) || kit; } catch (e) {}
   const c = document.createElement('canvas'); c.width = 20; c.height = 20; const x = c.getContext('2d');
   const f = RL12.FR.coach_idle0, rows = f[3], pal = RL12.palette(kit, 0);
   for (let yy = 0; yy < Math.min(9, rows.length); yy++) for (let xx = 0; xx < rows[yy].length; xx++) { const p = pal[rows[yy][xx]]; if (p) { x.fillStyle = p; x.fillRect(xx + 3, yy + 0, 1, 1); } }
   const r = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
   r(3, 8, 12, 6, '#c8202a'); r(2, 7, 3, 3, '#c8202a'); r(14, 6, 3, 4, '#c8202a'); r(3, 8, 12, 1, '#ffcc33'); r(1, 15, 17, 1, '#ffcc33'); r(2, 14, 1, 1, '#ffcc33'); r(16, 14, 1, 1, '#ffcc33');
   return c;
  } catch (e) { return null; }
 }
 const prevX = Wn.UNI21X;
 Wn.UNI21X = Object.assign({}, prevX || {}, { icon: (it, s) => { try { if (it && ICON[it.id]) return ICON[it.id](s); } catch (e) { fail('icon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; } });

 /* ================= BUILD A SNOWMAN ================= */
 const DUR = 4.2;
 const offSnow = () => off() || !!Wn.__rl_no601snow;
 function fr(name) { return RL12.FR[name] ? name : 'idle'; }
 function drawSnow(c, t) {
  const A = c.a601 || c.actors || [], a = A[0];
  if (!a) return;
  const x0 = c.sx, y = c.sy, d = (c.side === 1 ? -1 : 1), sx = x0 + d * 16;            // the snowman goes up in front of him
  let px = x0, f = 'idle', face = d > 0;
  // player pose by phase
  if (t < .5) f = 'idle';
  else if (t < 1.4) { const u = (t - .5) / .9; px = x0 + d * 6 * Math.sin(u * Math.PI); f = 'run' + (Math.floor(t * 10) % 4); }
  else if (t < 1.9) f = (t < 1.65) ? 'bench_cheer0' : 'idle';
  else if (t < 3.5) f = 'idle';
  else f = Math.floor(t * 5) % 2 ? 'bench_cheer0' : 'bench_cheer1';
  R(px - 4, y, 9, 2, 'rgba(0,0,0,.25)');
  try { scaled12(Math.round(px), Math.round(y), () => { RL12.draw(g, fr(f), Math.round(px), Math.round(y), a.kit, face, { skin: typeof skinOf === 'function' ? skinOf(a.pl) : 0, shadow: false }); }); } catch (e) { fail('snowP', e); }
  // snow: a scoop at his stick, then a ball that rolls + grows, then the stack
  const k = PSC || 1, gy = y - 1;
  if (t < .5) { if (Math.floor(t * 8) % 2) { R(x0 + d * 6, gy - 3, 1, 1, '#fff'); R(x0 + d * 8, gy - 4, 1, 1, '#fff'); } ball(x0 + d * 6, gy - 1, 1); return; }
  const bR = Math.round(2 + 3 * Math.min(1, (t - .5) / 1.0) * k);
  if (t < 1.5) { const bx = x0 + d * (6 + 10 * Math.min(1, (t - .5) / 1)); R(Math.min(x0, bx), gy, Math.abs(bx - x0), 1, '#e9f1f7'); ball(bx, gy - bR, bR); return; }
  const B = Math.max(4, bR), M = Math.max(3, B - 1), Hd = Math.max(2, B - 2);
  ball(sx, gy - B, B);
  const mY = gy - 2 * B - M + 1;
  if (t < 1.9) { const u = (t - 1.5) / .4; ball(sx, mY - (1 - u) * 10, M); return; }
  ball(sx, mY, M);
  const hY = mY - M - Hd + 1;
  if (t < 2.4) { const u = (t - 1.9) / .5; ball(sx, hY - (1 - Math.min(1, u)) * 8, Hd); return; }
  ball(sx, hY, Hd);
  // carrot + coal (2.4), arms, scarf (2.9)
  R(sx - 1, hY - 1, 1, 1, '#111'); R(sx + 1, hY - 1, 1, 1, '#111');
  R(sx + (d > 0 ? 0 : -2), hY + 1, 3, 1, '#ff8a2a');
  R(sx, mY - 1, 1, 1, '#111'); R(sx, mY + 1, 1, 1, '#111'); R(sx, gy - B, 1, 1, '#111');
  for (let i = 1; i <= 5; i++) { R(sx + M + i, mY - Math.floor(i / 2), 1, 1, '#7a4a22'); R(sx - M - i, mY - Math.floor(i / 2), 1, 1, '#7a4a22'); }
  if (t >= 2.9) {
   const sc = (a.kit && a.kit.jersey) || '#e8262b', st = (a.kit && a.kit.trim) || '#ffffff';
   const u = Math.min(1, (t - 2.9) / .4), w = Math.round((2 * Hd + 1) * u);
   R(sx - Hd, hY + Hd, w, 2, sc); if (u >= 1) { R(sx - Hd, hY + Hd + 1, 2 * Hd + 1, 1, st); R(sx + d * (Hd - 1), hY + Hd + 2, 2, 3, sc); }
  }
  if (t >= 3.5) for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i * .17) % 1; R(sx + Math.sin(i * 2.3 + t * 2) * 12, gy - 30 + ph * 26, 1, 1, '#ffffff'); }
  if (t >= 3.5 && Math.floor(t * 3) % 2 === 0) { try { const s = 'FROSTY!', w = textW(s, 1); R(sx - w / 2 - 2, hY - 14, w + 4, 9, '#e9f1f7'); text(s, sx - w / 2, hY - 12, 1, '#1b3a5a'); } catch (e) {} }
 }
 let CUR = null;
 function pre() {
  const G = typeof game !== 'undefined' ? game : null, c = G && G.c17;
  if (CUR && (!c || c !== CUR)) { for (const a of CUR.a601 || []) if (a.src) a.src._c17h = false; CUR = null; }
  if (!c || c.v601 || c.ck !== 'w601snow' || offSnow()) return;
  c.v601 = 1; c.a601 = c.actors; c.actors = []; c.dur = DUR; CUR = c; LOG.snow++;
 }
 function post() {
  const G = typeof game !== 'undefined' ? game : null, c = G && G.c17;
  if (!c || c.ck !== 'w601snow' || !c.v601 || screen !== 'banner' || G.tutorial) return;
  LOG.post = (LOG.post || 0) + 1;
  g.save();
  try { g.translate(-Math.round(camX), 0); drawSnow(c, c.t); } catch (e) { fail('post', e); } finally { g.restore(); }
  try { const x = Math.round(W / 2 - 60), y = H - 11; rect(x, y + 1, 32, 10, '#000'); rect(x, y, 32, 10, '#ffffff'); text('SKIP', x + 16, y + 3, 1, '#0b1a20', 'center'); } catch (e) {}
 }

 /* ================= SANTA'S SLEIGH ================= */
 const offSl = () => off() || !!Wn.__rl_no601sleigh;
 const RS = () => lsGet('run601', null);
 const sleighOn = () => !offSl() && RS() === 'sleigh' && has(SLEIGH);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const online = G => !!(G && (G.online || (G.meta && G.meta.online)));
 const eligible = G => !!G && !G.tutorial && !G.practice && !online(G) && !G.brave;
 const TOT = 4.8, cl = (v, a, b) => Math.max(a, Math.min(b, v)), eo = u => 1 - (1 - u) * (1 - u), ei = u => u * u;
 let RUN = null, lastMs = 0;
 function mk(G) {
  const vw = typeof W === 'number' ? W : 390, cx0 = typeof camX === 'number' ? camX : 0;
  const lu = G.lu && G.lu[0], ids = lu ? [...(lu.A || []), ...(lu.M || []), ...(lu.D || []), lu.LSM].filter(id => id && PP(id)).slice(0, 8) : [];
  const stopX = cx0 + vw * .22, gy = CY + 18;
  const A = ids.map((id, i) => {
   const row = i % 2, col = Math.floor(i / 2);
   return { i, row, col, p: { team: 'O', idx: 90 + i, x: stopX, y: gy, tx: stopX, ty: gy, anim: 0, pl: PP(id), e601: true }, hx: stopX + 60 + col * 16 + row * 6, hy: gy - 30 + row * 22 + (col % 2) * 6 };
  });
  return { G, t: 0, A, stopX, gy, kit: G.uk || {}, fx: [] };
 }
 function sled(S) {   // sleigh anchor: x, altitude
  const t = S.t, vw = typeof W === 'number' ? W : 390;
  if (t < 1.5) { const u = eo(cl(t / 1.5, 0, 1)); return { x: S.stopX - (vw * .6 + 60) * (1 - u), alt: 70 * (1 - u) }; }
  if (t < 3.6) return { x: S.stopX, alt: 0 };
  const u = ei(cl((t - 3.6) / 1.2, 0, 1)); return { x: S.stopX + (vw * .9 + 80) * u, alt: 95 * u };
 }
 function tick(S, dt) {
  S.t += dt;
  const v = sled(S);
  for (const a of S.A) {
   const p = a.p, ox = p.x, oy = p.y;
   const hx = v.x + 22 + a.col * 13, hy = S.gy - 4 + a.row * 9;                 // in harness: two lines in front of the sleigh
   if (S.t < 2.0) { p.x = hx; p.y = hy; a.h = v.alt + Math.sin(S.t * 9 + a.i) * (v.alt > 2 ? 1.5 : 0); }
   else { const u = eo(cl((S.t - 2.0 - a.i * .06) / .9, 0, 1)); p.x = hx + (a.hx - hx) * u; p.y = hy + (a.hy - hy) * u; a.h = 4 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0); }
   if (Math.hypot(p.x - ox, p.y - oy) > .05 || S.t < 1.5) p.anim = (p.anim || 0) + 1;
   a.fr = S.t < 2.9 ? true : p.x - ox >= 0;
  }
  if (S.t > 1.4 && S.t < 1.7 && S.fx.length < 30) for (let i = 0; i < 3; i++) S.fx.push({ x: v.x + (Math.random() - .3) * 40, y: S.gy, vx: (Math.random() - .5) * 30, vy: -6 - Math.random() * 6, t: 0, life: .6 });
  if (v.alt > 3 && S.fx.length < 40 && Math.random() < .6) S.fx.push({ x: v.x - 14, y: S.gy - v.alt - 2, vx: -12, vy: 2, t: 0, life: .7, star: 1 });
  for (const f of S.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; }
  S.fx = S.fx.filter(f => f.t < f.life);
 }
 function coachOnSleigh(x, feetY) {   // 1.6 B11: the user's coach (bench sprite), facing the way the sleigh flies
  try {
   const G = G0(); if (!G || typeof coachDraw18 !== 'function' || !RL12.FR.coach_idle0) return false;
   const team = typeof T === 'function' ? T(G.user) : null, look = typeof coachLook18 === 'function' ? coachLook18('u') : null;
   const fr = RL12.frame ? RL12.frame('coach_idle', typeof menuT === 'number' ? menuT : 0, 1.5) : 'coach_idle0';
   coachDraw18(g, RL12.FR[fr] ? fr : 'coach_idle0', x, feetY, G.uk || {}, true, { skin: typeof pickSkin === 'function' && team ? pickSkin('coach-' + team.id) : undefined, shadow: false }, look);
   return true;
  } catch (e) { fail('coach', e); return false; }
 }
 function drawSleigh(x, gy, alt) {
  const y = Math.round(gy - alt), X = Math.round(x);
  R(X - 16, gy, 32, 2, 'rgba(0,0,0,' + (alt > 2 ? .12 : .25) + ')');
  // runners
  R(X - 16, y - 1, 30, 1, '#ffcc33'); R(X - 17, y - 3, 1, 2, '#ffcc33'); R(X + 14, y - 4, 1, 3, '#ffcc33'); R(X + 15, y - 5, 1, 1, '#ffcc33');
  R(X - 10, y - 3, 1, 2, '#a07a1a'); R(X + 6, y - 3, 1, 2, '#a07a1a');
  // 1.6 B11 (Charlie): the team's REAL coach rides the sleigh (game.js coach sprite + his season look), sat behind the
  // front panel so his head + shoulders show; was a block "Santa". Off: __rl_no612coach -> the old block figure.
  const coach = !Wn.__rl_no612coach && coachOnSleigh(X + 2, y - 5);
  // body
  R(X - 15, y - 11, 24, 8, '#000'); R(X - 14, y - 10, 22, 6, '#c8202a'); R(X - 14, y - 10, 22, 1, '#ff5a5a'); R(X - 14, y - 5, 22, 1, '#ffcc33');
  R(X - 17, y - 14, 4, 6, '#000'); R(X - 16, y - 13, 2, 4, '#c8202a'); R(X + 8, y - 9, 4, 5, '#000'); R(X + 8, y - 8, 3, 3, '#c8202a');
  R(X - 12, y - 13, 7, 3, '#2a8a3a'); R(X - 11, y - 14, 2, 1, '#ffcc33');                    // the present sack
  // the coach, reins to the team
  if (!coach) {
   R(X - 2, y - 19, 6, 8, '#000'); R(X - 1, y - 18, 4, 3, '#f0c090'); R(X - 1, y - 15, 4, 4, '#2a3a4a');
   R(X - 2, y - 21, 6, 2, '#ffffff'); R(X - 1, y - 24, 4, 3, '#e8262b'); R(X + 3, y - 25, 2, 2, '#ffffff');
  }
  R(X + 3, y - 15, 22, 1, '#7a4a22');
 }
 function antlers(p, h) {
  const k = PSC || 1, x = Math.round(p.x), y = Math.round(p.y - h - 23 * k);
  const c = '#7a4a22';
  R(x - 3, y, 1, 3, c); R(x - 4, y - 1, 1, 1, c); R(x - 2, y + 1, 1, 1, c);
  R(x + 3, y, 1, 3, c); R(x + 4, y - 1, 1, 1, c); R(x + 2, y + 1, 1, 1, c);
 }
 function draw(S) {
  const v = sled(S);
  const showT = S.t < 3.6 || true;
  const L = S.A.slice().sort((a, b) => a.p.y - b.p.y);
  if (S.t < 2.0) R(v.x + 12, S.gy - v.alt - 6, 22 + Math.floor((S.A.length - 1) / 2) * 13, 1, 'rgba(122,74,34,.9)');   // the harness line
  if (showT) drawSleigh(v.x, S.gy, v.alt);
  for (const a of L) {
   const p = a.p, y0 = p.y;
   p.y = y0 - (a.h || 0);
   try { drawPlayer(p, S.kit, a.fr !== false); } catch (e) { fail('pl', e); }
   p.y = y0;
   if (S.t < 3.0) antlers(p, a.h || 0);
   try { if (typeof tagQ !== 'undefined' && tagQ && tagQ.delete) tagQ.delete(p); } catch (e) {}
  }
  for (const f of S.fx) { g.globalAlpha = Math.max(0, 1 - f.t / f.life); R(f.x, f.y, 1, 1, f.star ? (Math.floor(f.t * 20) % 2 ? '#ffe14d' : '#ffffff') : '#e9f1f7'); g.globalAlpha = 1; }
  if (S.t > 2.1 && S.t < 3.3 && Math.floor(S.t * 4) % 2 === 0) { try { const s = 'JINGLE!'; text(s, v.x - 20, S.gy - 40, 1, '#ffe14d', 'left', '#000'); } catch (e) {} }
 }
 function finish(how) { const S = RUN; if (!S) return; RUN = null; if (how === 'skip') LOG.skips++; S.G.s601 = 'done'; }
 function step() {
  const S = RUN; if (!S) return;
  const G = G0(); if (G !== S.G || offSl()) { RUN = null; if (G === S.G) S.G.s601 = 'done'; return; }
  const n = performance.now(); let dt = (n - lastMs) / 1000; lastMs = n;
  try { if (typeof paused !== 'undefined' && paused) return; } catch (e) {}
  dt = cl(dt, 0, .05);
  tick(S, dt);
  if (S.t >= TOT) finish('done');
 }
 function hold(G) {
  if (!G || G.s601 === 'done' || !eligible(G) || SCR() !== 'pregame') return false;
  if (RUN && RUN.G === G) return true;
  if (!sleighOn()) { G.s601 = 'done'; return false; }
  try { RUN = mk(G); lastMs = performance.now(); LOG.sleigh++; if (!RUN.A.length) { RUN = null; G.s601 = 'done'; return false; } } catch (e) { fail('start', e); G.s601 = 'done'; RUN = null; return false; }
  return true;
 }
 try {
  const SF0 = Wn.startFaceoff;
  if (typeof SF0 === 'function') Wn.startFaceoff = function (opening) { try { if (opening === true && !offSl() && hold(G0())) return; } catch (e) { fail('sf', e); } return SF0.apply(this, arguments); };
  const WT0 = Wn.walkTick2314;
  if (typeof WT0 === 'function') Wn.walkTick2314 = function (G) { try { if (!offSl() && G && !G.walk && hold(G)) return; } catch (e) { fail('wt', e); } return WT0.apply(this, arguments); };
  const DG0 = Wn.drawGear;
  if (typeof DG0 === 'function') Wn.drawGear = function () {
   const r = DG0.apply(this, arguments);
   try { if (RUN && SCR() === 'pregame') { step(); if (RUN) { const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; draw(RUN); g.imageSmoothingEnabled = sm; } } } catch (e) { fail('draw', e); RUN = null; }
   return r;
  };
  const DPG0 = Wn.drawPregame;
  if (typeof DPG0 === 'function') Wn.drawPregame = function () {
   if (RUN && !offSl()) {
    try {
     const vw = W;
     rect(0, 0, vw, 16, 'rgba(0,0,0,.55)');
     text("SANTA'S SLEIGH " + (RUN.t < 1.5 ? 'FLIES IN' : RUN.t < 3.6 ? 'HAS LANDED' : 'FLIES OFF'), vw / 2, 5, 1, '#ffe14d', 'center', '#000');
     hit('S601 TAP', 0, 16, vw, H - 16, () => finish('skip'), 'SKIP ENTRANCE');
     const sx = vw - 46; hit('S601 SKIP', sx, 2, 42, 12, () => finish('skip'), 'SKIP');
     rect(sx, 2, 42, 12, 'rgba(0,0,0,.6)'); text('SKIP >', sx + 21, 6, 1, '#ffffff', 'center');
     return;
    } catch (e) { fail('ui', e); }
   }
   return DPG0.apply(this, arguments);
  };
 } catch (e) { fail('hooks', e); }

 /* ---------- RUN OUTS locker tab: the sleigh tile (v590fix's grid) ---------- */
 function tile() {
  const own = has(SLEIGH), on = own && RS() === 'sleigh';
  let img = ''; try { img = ICON[SLEIGH](!own).toDataURL(); } catch (e) {}
  return '<button type="button" class="c17 uni17' + (own ? '' : ' lk') + (on ? ' wr17' : '') + '" data-a="s601run" data-v="sleigh" aria-label="SANTA\'S SLEIGH' + (on ? ' (ON)' : own ? '' : ' (LOCKED)') + '"><div class="art"><img alt="" src="' + img + '"></div><div class="nm">SANTA\'S SLEIGH</div><div class="rr">' + (on ? 'ON' : own ? 'TAP = ON' : 'WINTER PASS') + '</div></button>';
 }
 function wrapLocker() {
  const cur = PANEL_RENDER.locker17;
  if (typeof cur !== 'function' || cur.__s601 || !cur.__f590) return;
  const f = function () {
   const h = cur.apply(this, arguments);
   try {
    if (off() || typeof h !== 'string' || h.indexOf('f590runs') < 0) return h;
    const i = h.indexOf('<div class="grid17">', h.indexOf('f590runs'));
    if (i < 0) return h;
    const j = i + '<div class="grid17">'.length;
    return h.slice(0, j) + tile() + h.slice(j);
   } catch (e) { fail('lock', e); return h; }
  };
  f.__s601 = 1; f.__f590 = 1; PANEL_RENDER.locker17 = f;
 }
 setInterval(() => { try { if (SCR() === 'locker17') wrapLocker(); } catch (e) {} }, 300);
 setTimeout(wrapLocker, 600);
 try {
  PANEL_ACT.s601run = () => {
   if (!has(SLEIGH)) { try { V17.toast("SANTA'S SLEIGH: IN THE WINTER PASS", '#7dff7a'); } catch (e) {} return; }
   if (RS() === 'sleigh') { lsSet('run601', null); return; }
   lsSet('run601', 'sleigh');
   try { const o = JSON.parse(localStorage.getItem('rl_run15') || 'null'); if (o && o.on && PANEL_ACT.f590runp) PANEL_ACT.f590runp(o.on); } catch (e) {}   // the other run out goes off
  };
  const P0 = PANEL_ACT.f590runp;
  if (typeof P0 === 'function') PANEL_ACT.f590runp = function () { try { if (RS() === 'sleigh') lsSet('run601', null); } catch (e) {} return P0.apply(this, arguments); };
 } catch (e) { fail('acts', e); }

 /* ---------- celly render hooks (like v565) ---------- */
 try {
  if (typeof render === 'function') {
   const R0 = render;
   render = function () {
    if (off()) return R0.apply(this, arguments);
    try { pre(); } catch (e) { fail('pre', e); }
    try { return R0.apply(this, arguments); } finally { try { post(); } catch (e) { fail('postr', e); } }
   };
  }
  if (typeof V17.drawCelly35 === 'function') {
   const D0 = V17.drawCelly35;
   V17.drawCelly35 = function () { const r = D0.apply(this, arguments); try { const c = game && game.c17; if (!offSnow() && c && c.ck === 'w601snow') drawSnow(c, c.t); } catch (e) { fail('clip', e); } return r; };
  }
 } catch (e) { fail('celly', e); }
 Wn.XMAS601 = { on: () => !off(), LOG, SNOW, SLEIGH, drawSnow: drawSnow, SNOWDUR: DUR, run: () => RUN && { t: RUN.t, n: RUN.A.length }, skip: () => finish('skip') };
})();
