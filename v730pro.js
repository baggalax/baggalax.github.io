/* v730pro.js - BAGGA LAX 1.7 (Friday): PRO PLAYERS - Settings toggle (test build).
 * The players are Charlie's own chibi models (v740chibi.js paints them; the humanoid Pro art was scrapped Dec 22).
 * This file is the plumbing: which classic frame the game asked for, whose stick, where on the screen.
 *  - In game: drawPlayer / drawDodger run as before on a scratch context (every add-on keeps its state); the sprite calls
 *    they make are recorded, the frame name is mapped to a new animation (CHIBI.pick) and drawn on the real canvas with the
 *    game's own stick renderer. If nothing matches, the recorded classic sprites are replayed.
 *  - Everything drawn outside drawPlayer with a player frame (subs, bench, handshake, anthem, run-ins, cellies, post game,
 *    cards) goes through RL12.draw and is swapped there.
 *  - Lobby / VS heroes and bench sitters: the full figure with the equipped stick, his fingers drawn over the shaft.
 * Storage: one local key rl_pro730 ('1' / '0'). Kill switches: window.__rl_nopro (all), __rl_nopro_side (outside), _vs, _room, _ball.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v730pro_loaded) return;
 Wn.__rl_v730pro_loaded = 1;
 const killed = () => !!(Wn.__rl_nopro || Wn.__rl_v124gb);
 const KEY = 'rl_pro730';
 const ST = { err: 0, lastErr: null, drawn: 0, fallback: 0, rerun: 0, miss: {}, comp: 0, lobby: 0, sit: 0, pk: 0 };
 const fail = (w, e) => { ST.err++; ST.lastErr = w + ': ' + String(e && e.message || e).slice(0, 200); if (ST.err < 6) try { console.warn('v730pro', w, e); } catch (x) {} };
 let pref = null;
 function getPref() { return true; }   // the new models are free for everyone: an old test build's 'PRO PLAYERS: OFF' (rl_pro730 = '0', rides the cloud save) must not hide them
 function setPref(v) { pref = !!v; try { localStorage.setItem(KEY, pref ? '1' : '0'); } catch (e) {} if (pref) load(); }
 const CH = () => Wn.CHIBI;
 const on = () => !killed() && getPref() && ready && CH().ok();

 const soon = () => !killed() && loading && !ready && !Wn.__rl_no1225flash;   // still loading: draw nobody rather than the old model (Dec 25)
 // ---------- assets ----------
 let ready = false, loading = false;
 function load() {
  if (ready || loading || killed() || !CH()) return;
  loading = true;
  CH().load().then(() => { ready = true; loading = false; ST.loadedAt = Date.now(); }, e => { loading = false; fail('load', e); });
 }

 const hx = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
 const mixA = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
 const lumA = c => .299 * c[0] + .587 * c[1] + .114 * c[2];
 function rgb2hsl(c) { const r = c[0] / 255, g2 = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g2 - b) / d + (g2 < b ? 6 : 0) : mx === g2 ? (b - r) / d + 2 : (r - g2) / d + 4; h /= 6; } return [h, s, l]; }
 function hsl2rgb(h, s, l) { const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; if (!s) return [l, l, l].map(v => Math.round(v * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)); }
 const cl01 = v => Math.max(0, Math.min(1, v));
 function stickColsP(p) {
  try { if (Wn.V17 && V17.handStickCols && p && p.pl) return V17.handStickCols(p); } catch (e) {}
  return null;
 }
 function skinOfId(id) {
  if (!id || !Wn.V17 || !V17.stickPal16) return null;
  const sp = V17.stickPal16(id); if (!sp) return null;
  const s16 = V17.hw16 && V17.hw16.s16on && V17.hw16.s16on();
  return { id: id, X: sp.X || '#282830', M: sp.M || '#ffffff', m: sp.m || '#cdd6da', n: sp.n || '#96a0a6', swirl: sp.swirl || null, lit: sp.lit609 || 0, glow: sp.glow || (s16 && sp.flame ? '#' + mixA(hx(sp.flame), [0, 0, 0], .45).map(v => v.toString(16).padStart(2, '0')).join('') : undefined) };
 }
 function stickColsPid(pid, kit) {
  try {
   if (!pid || !Wn.V17 || !V17.heroGear || !V17.stickPal16) return null;
   if (pid === 'LEG-0' && Wn.V361 && V361.legWood && !V361.legWood(PP(pid))) {} // falls through to gear
   const gr = V17.heroGear(pid, kit), id = gr && gr.stick;
   if (!id) return null;
   const sp = V17.stickPal16(id);
   if (!sp) return null;
   const s16 = V17.hw16 && V17.hw16.s16on && V17.hw16.s16on();
   return { id: id, X: sp.X || '#282830', M: sp.M || '#ffffff', m: sp.m || '#cdd6da', n: sp.n || '#96a0a6', swirl: sp.swirl || null, lit: sp.lit609 || 0, glow: sp.glow || (s16 && sp.flame ? '#' + mixA(hx(sp.flame), [0, 0, 0], .45).map(v => v.toString(16).padStart(2, '0')).join('') : undefined) };
  } catch (e) { fail('heroStick', e); return null; }
 }

 function lru(m, max) { if (m.size > max) { let k = 0; for (const key of m.keys()) { m.delete(key); if (++k > max / 4) break; } } }
 // ---------- in-game stick: the game's own hand-stick renderer (fix2) ----------
 // Charlie: the Pro stick looked different from the real stick (missing pixels, other head). The stick is now drawn by the
 // game's drawHandStick (shaft line + STICK590 head + every skin wrapper: sabers / glow, lit, cookie, turkey leg ...) at
 // classic pixels, under the player's own transform, from the Pro frame's butt to its tip.
 const HEADL = 7;   // classic head length (STICK590 head = 14 half pixels)
 // goalie: the classic goalie head (the M / m / n block of the game's g_idle frame) upright on the shaft, like every classic
 // goalie frame draws it; shaft = the game's line()
 let GKH = null;
 function gkHead() {
  if (GKH) return GKH;
  const f = RL12.FR.g_idle, rows = f && f[3], cells = [];
  if (!rows) return null;
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if ('Mmn'.indexOf(r[x]) >= 0) { cells.push([x, y, r[x]]); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } });
  GKH = { w: x1 - x0 + 1, h: y1 - y0 + 1, cells: cells.map(c => [c[0] - x0, c[1] - y0, c[2]]) };
  return GKH;
 }
 function drawGkStick(gx, T, B, Tp, sc) {
  const H0 = gkHead(); if (!H0) return null;
  const dx = Tp[0] - B[0], dy = Tp[1] - B[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const cx = Tp[0] - ux * H0.h * .5, cy = Tp[1] - uy * H0.h * .5, ex = cx - ux * H0.h * .4, ey = cy - uy * H0.h * .4;
  const col = { M: sc ? sc.M : '#ffffff', m: sc ? sc.m : '#cdd6da', n: sc ? sc.n : '#96a0a6' };
  const gs = g;
  gx.save();
  try {
   gx.setTransform(T); g = gx;
   if (sc && sc.glow) { gx.globalAlpha *= .35; line(Math.round(B[0]), Math.round(B[1]), Math.round(ex), Math.round(ey), sc.glow, 3); gx.globalAlpha /= .35; }
   line(Math.round(B[0]), Math.round(B[1]), Math.round(ex), Math.round(ey), sc ? sc.X : '#282830');
   const hx0 = Math.round(cx - H0.w / 2), hy0 = Math.round(cy - H0.h / 2);
   if (sc && sc.glow) { gx.fillStyle = sc.glow; gx.globalAlpha *= .35; gx.fillRect(hx0 - 1, hy0 - 1, H0.w + 2, H0.h + 2); gx.globalAlpha /= .35; }
   for (const c of H0.cells) { gx.fillStyle = col[c[2]]; gx.fillRect(hx0 + c[0], hy0 + c[1], 1, 1); }
  } catch (e) { fail('gkstick', e); } finally { g = gs; gx.restore(); }
  return { x: T.a * cx + T.c * cy + T.e, y: T.b * cx + T.d * cy + T.f };
 }
 // tape = the bottom third of the shaft, from the butt end up (Charlie, Dec 24); candy cane = red / white wraps
 const tapeAt = (tp, i) => /^#e8262b$/i.test(tp.col) && tp.candy ? (i & 1 ? '#f4f4f4' : tp.col) : tp.col;
 function tapeOf(gr) { try { const it = gr && gr.tape && V17.BY[gr.tape]; return it && it.col ? { col: it.col, candy: gr.tape === 'tape_w610candy' } : null; } catch (e) { return null; } }
 function tapeLine(gx, T, x0, y0, x1, y1, tp) {   // the same pixels the game's line() draws, first third
  const pts = []; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
  for (let n = 0; n < 200; n++) { pts.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  gx.save(); gx.setTransform(T); const n = Math.max(2, Math.round((pts.length + 6) / 3)); for (let i = 0; i < n && i < pts.length; i++) { gx.fillStyle = tapeAt(tp, i); gx.fillRect(pts[i][0], pts[i][1], 1, 1); } gx.restore();
 }
 // Dec 24 (Charlie: Good Stick shine): in a game the new players' sticks were drawn without saying whose they are, so v559's light
 // never ran on them. curP = the man being drawn. Kill: __rl_no1224gsg
 let curP = null;
 function gkShine(gx, T, B, Tp) {
  const Q = Wn.GS559, H0 = curP && !Wn.__rl_no1224gsg && Q && Q.sweep && gkHead(); if (!H0) return;
  const dx = Tp[0] - B[0], dy = Tp[1] - B[1], L = Math.hypot(dx, dy) || 1, cx = Tp[0] - dx / L * H0.h * .5, cy = Tp[1] - dy / L * H0.h * .5, hx0 = Math.round(cx - H0.w / 2), hy0 = Math.round(cy - H0.h / 2), ex = cx - dx / L * H0.h * .4, ey = cy - dy / L * H0.h * .4, pts = [], seen = new Set;
  for (const c of H0.cells) { pts.push(hx0 + c[0], hy0 + c[1], c[2] === 'M' ? 1 : 2); seen.add((hx0 + c[0]) + ',' + (hy0 + c[1])); }
  const n = Math.max(1, Math.round(Math.max(Math.abs(ex - B[0]), Math.abs(ey - B[1])))); for (let i = 0; i <= n; i++) { const x = Math.round(B[0] + (ex - B[0]) * i / n), y = Math.round(B[1] + (ey - B[1]) * i / n), k = x + ',' + y; if (!seen.has(k)) { seen.add(k); pts.push(x, y, 0); } }
  gx.save(); gx.setTransform(T); Q.sweep(gx, pts, curP); gx.restore();
 }
 function drawStickGame(gx, T, B, Tp, sc, long, goalie, tape) {
  if (goalie) { const r = drawGkStick(gx, T, B, Tp, sc); if (tape) { const L = Math.hypot(Tp[0] - B[0], Tp[1] - B[1]) || 1, k = Math.max(0, L - 9) / L; tapeLine(gx, T, Math.round(B[0]), Math.round(B[1]), Math.round(B[0] + (Tp[0] - B[0]) * k), Math.round(B[1] + (Tp[1] - B[1]) * k), tape); } gkShine(gx, T, B, Tp); return r; }
  const dx = Tp[0] - B[0], dy = Tp[1] - B[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const th = Math.max(2, L - HEADL);                           // the throat: the head ends on the Pro tip
  const hx = Math.round(B[0] + ux * th), hy = Math.round(B[1] + uy * th) - 3, bx = Math.round(B[0]), by = Math.round(B[1]);
  const gs = g, s0 = Wn.__v17sc, p0 = Wn.__v17p, DH = Wn.drawHandStick;
  gx.save();
  try {
   gx.setTransform(T); gx.imageSmoothingEnabled = false;
   g = gx; Wn.__v17sc = sc || null; if (curP && !p0 && !Wn.__rl_no1224gsg) Wn.__v17p = curP;
   // Dec 24 (Charlie: 'good stick tape stopped the shine'): v559 puts the tape on before its light; no light = right after the stick
   const tp = tape ? () => { Wn.__tape730 = null; tapeLine(gx, T, bx, by, hx, hy + 3, tape); } : null; Wn.__tape730 = Wn.__rl_no1224gst ? null : tp;
   if (typeof DH === 'function') DH(bx, by + 11, hx, hy, !!long);
   if (tp && (Wn.__tape730 || Wn.__rl_no1224gst)) tp();
  } catch (e) { fail('stick', e); } finally { g = gs; Wn.__tape730 = null; Wn.__v17sc = s0; Wn.__v17p = p0; gx.restore(); }
  const cx = B[0] + ux * (th + HEADL * .5), cy = B[1] + uy * (th + HEADL * .5);
  return { x: T.a * cx + T.c * cy + T.e, y: T.b * cx + T.d * cy + T.f };
 }
 // smooth downscale to the device size (halving steps keep the detail)
 function shrink(c, s, mirror, key) {
  if (c.__pu) return c.__pu(s, mirror);   // the new in-game moves keep their own small copies (v757puppet)
  let o = scaledC.get(key); ST.shq = (ST.shq || 0) + 1;
  if (o) return o; ST.shm = (ST.shm || 0) + 1;
  const tw = Math.max(1, Math.round(c.width * s)), th = Math.max(1, Math.round(c.height * s));
  let cur = c, cw = c.width, ch = c.height;
  while (cw / 2 >= tw * 1.15 && ch / 2 >= 1) {
   const nw = Math.max(tw, Math.round(cw / 2)), nh = Math.max(th, Math.round(ch / 2)), t = document.createElement('canvas');
   t.width = nw; t.height = nh; const tx = t.getContext('2d'); tx.imageSmoothingEnabled = true; tx.imageSmoothingQuality = 'high';
   tx.drawImage(cur, 0, 0, cw, ch, 0, 0, nw, nh); cur = t; cw = nw; ch = nh;
  }
  o = document.createElement('canvas'); o.width = tw; o.height = th;
  const ox = o.getContext('2d'); ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = 'high';
  if (mirror) { ox.translate(tw, 0); ox.scale(-1, 1); }
  ox.drawImage(cur, 0, 0, cw, ch, 0, 0, tw, th);
  scaledC.set(key, o); lru(scaledC, 700);
  return o;
 }

 const FIELDSZ = .86; let SZ = FIELDSZ;   // Charlie, Dec 24: a little smaller on the field (.92 -> .86 at 12:55) (cards and previews keep full size)
 const GKPLAY = 1.46, GKSCENE = 1.28; let GKSZ = GKSCENE;   // Charlie, Dec 24: the box goalie in all his pads is bigger than the players: a quarter taller (v601boxspr draws him at .875 in play, so play gets more)
 const K = 24 / 144 * 1.12;        // logical px per art px: his art is 144 px tall, in game a bit bigger than the classic 24 rows
 const scaledC = new Map;
 function numOfPl(pl) { try { if (!pl) return ''; let n = pl.num != null ? pl.num : pl.number != null ? pl.number : typeof gameNum15 === 'function' ? gameNum15(pl) : typeof jerseyNo === 'function' ? jerseyNo(pl) : ''; return String(n == null ? '' : n).replace(/\D/g, '').slice(-2); } catch (e) { return ''; } }
 function clausePl(pid) { try { return !!(Wn.X631 && X631.IDS && pid && pid === X631.IDS.CLAUSE); } catch (e) { return false; } }
 function masOf(kit) { try { const Q = Wn.MAS660; if (!Q || !Q.chestLogo || !kit) return null; const c = Q.chestLogo(kit); return c; } catch (e) { return null; } }
 // draw a frame: feet at logical (x, y). pk = CHIBI.pick result, Lk = look, sc = stick colours
 // PRO chrome helmets: every few seconds a band of light runs over the helmet (like the Good Stick's), a little different for each man
 const SHN = { c: null };
 const seedOf = L => { let h = 7; const s = String(L.num || '') + (L.hb ? L.hb.key : '') + L.skin.join(); for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) >>> 0; return h % 4600; };
 function shineOf(sm, seed, y0, big) {   // -> a canvas with just the light on the chrome, or null
  const per = 4600, dur = big ? 900 : 620, t = (performance.now() + seed) % per; if (t > dur && !big) return null; const W = sm.width, H = sm.height, c = SHN.c || (SHN.c = document.createElement('canvas')); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(sm.__cv ? sm.__cv() : sm, 0, 0); x.globalCompositeOperation = 'source-in';
  const hb = big ? H * .55 : H * .62, k = t / dur, ax = -W * .5 + (W * 1.7) * k, w = W * .17, G = x.createLinearGradient(ax, 0, ax + w * 1.6, w * .7); 
  if (t <= dur) { G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(.42, 'rgba(255,255,255,.85)'); G.addColorStop(.58, 'rgba(226,238,255,.5)'); G.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = G; }
  else { const s = Math.sin(performance.now() / 2600 + seed), R = x.createRadialGradient(W * (.5 + .13 * s), hb * .52, 0, W * (.5 + .13 * s), hb * .52, W * .16); R.addColorStop(0, 'rgba(255,255,255,.26)'); R.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = R; }   // lobby: a soft room light that slowly wanders on it
  x.fillRect(0, 0, W, H); return c;
 }
 // Dec 24 (Charlie: 'game is very laggy'): painting a pose for the first time takes a few ms. In a game at most ~5 ms of that per
 // picture: a player whose new pose has to wait shows his last one for a moment instead of the whole game stopping. Kill: __rl_no1224bud
 let fid = 0, bF = -1, bT = 0; try { const tk = () => { fid++; requestAnimationFrame(tk); }; requestAnimationFrame(tk); } catch (e) {}
 function drawFrame(gx, pk, x, y, Lk, sc, T, alpha, shadow, tape) {
  const tew = curTew; curTew = false; const L0 = Lk; let bud = SZ === FIELDSZ && !Wn.__rl_no1224bud; if (bud) try { bud = gx === g && !!game && !game.over && !/menu|locker/.test(screen); } catch (e) { bud = false; }
  const vL = q => q.pu ? L0 : q.m ? /back/.test(q.n) ? CH().flip(L0) : CH().flipW(L0) : L0;
  if (bud) {
   if (bF !== fid) { bF = fid; bT = 0; } const q = L0.__lp;
   if (bT > 5 && q && q.gk === pk.gk && q.body === pk.body && !CH().painted(pk.n, vL(pk)) && CH().painted(q.n, vL(q))) { ST.held = (ST.held || 0) + 1; pk = Object.assign({}, q, { dx: pk.dx, dy: pk.dy }); }
  }
  const f = CH().frame(pk.n); if (!f) return false; Lk = vL(pk); const tb = bud && !CH().painted(pk.n, Lk) ? performance.now() : 0; if (tb) { CH().paint(pk.n, Lk); bT += performance.now() - tb; } if (bud) L0.__lp = pk;
  const [, , , w0, h0, ax, ay, , S] = f, m = !!pk.m, r = CH().paint(pk.n, Lk), PX = r.mx != null ? r.mx : CH().PX, PT = r.mt != null ? r.mt : CH().PT, kb = K * SZ * (pk.body ? GKSZ : 1), sq = pk.sq || 1;
  x += pk.dx || 0; y += pk.dy || 0; const y0 = y, X0 = x + .5, Y0 = y + 1 - (pk.lift || 0) / 1;
  const px = q => m ? X0 - (q - ax) * kb : X0 + (q - ax) * kb, py = q => Y0 + (q - ay) * kb * sq;
  let T1 = T; if (pk.rot) T1 = T.translate(X0, Y0).rotate(pk.rot).translate(-X0, -Y0);
  let pocket = null;
  gx.save();
  try {
   if (shadow !== false) { gx.setTransform(T); gx.fillStyle = 'rgba(0,0,0,.25)'; const sw = pk.rot && Math.abs(pk.rot) > 60 ? 18 : pk.body ? 16 : 9; gx.fillRect(Math.round(x) - (sw >> 1) + (Math.abs(pk.rot || 0) > 60 ? (pk.rot > 0 ? 8 : -8) : 0), Math.round(y0), sw, 2); }
   if (alpha != null) gx.globalAlpha *= alpha;
   const flat = !(gx.canvas && gx.canvas.__hi1224) && Math.abs(T1.b) < 1e-6 && Math.abs(T1.c) < 1e-6 && T1.a > 0 && Math.abs(T1.a - T1.d) < 1e-6 && sq === 1, s = Math.round(T1.a * kb * 1000) / 1000;
   const put = (cv, tag, raw) => {
    if (cv.__cv && !(flat && !raw)) cv = cv.__cv();
    const W2 = cv.width, H2 = cv.height, lx = m ? px(W2 - PX) : px(-PX), ly = py(-PT);
    if (flat && !raw) { const c2 = shrink(cv, s, m, r.key + tag + '|' + s + (m ? 'M' : '')); gx.setTransform(1, 0, 0, 1, 0, 0); gx.imageSmoothingEnabled = false; gx.drawImage(c2, Math.round(T1.a * lx + T1.e) + (c2.__ox || 0), Math.round(T1.d * ly + T1.f) + (c2.__oy || 0)); }
    else { gx.setTransform(T1); gx.imageSmoothingEnabled = true; gx.imageSmoothingQuality = 'high'; if (m) { gx.translate(lx + W2 * kb, ly); gx.scale(-1, 1); gx.drawImage(cv, 0, 0, W2 * kb, H2 * kb * sq); } else gx.drawImage(cv, lx, ly, W2 * kb, H2 * kb * sq); }
   };
   if (tew && flat) { const p = Math.max(2, Math.round(T1.a * .8)), c2 = shrink(r.c, s, m, r.key + '|' + s + (m ? 'M' : '')), z = c2.__au || (c2.__au = aura(c2, p)), a0 = gx.globalAlpha; gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalAlpha = a0 * goldA(); gx.drawImage(z, Math.round(T1.a * (m ? px(r.c.width - PX) : px(-PX)) + T1.e) - 2 * p, Math.round(T1.d * py(-PT) + T1.f) - 2 * p); gx.globalAlpha = a0; }
   put(r.c, ''); const shn = r.sm && shineOf(r.sm, seedOf(Lk), PT); if (shn) put(shn, "", 1);
   if (S && !pk.ns) {
    const [ox, oy, ux, uy, t1, b1] = S, tl = pk.long ? b1 + (t1 - b1) * 1.38 : t1, B = [px(ox + ux * b1), py(oy + uy * b1)], Tp = [px(ox + ux * tl), py(oy + uy * tl)];
    const Z = pk.body ? GKSZ / 1.05 : 1; pocket = Z > 1 ? drawStickGame(gx, T1.translate(Tp[0], Tp[1]).scale(Z).translate(-Tp[0], -Tp[1]), [Tp[0] + (B[0] - Tp[0]) / Z, Tp[1] + (B[1] - Tp[1]) / Z], Tp, sc, pk.long, pk.gk, tape) : drawStickGame(gx, T1, B, Tp, sc, pk.long, pk.gk, tape); if (r.ov) put(r.ov, '|o');
   }
  } finally { gx.restore(); }
  ST.drawn++;
  return pocket || { x: T1.a * X0 + T1.c * (Y0 - 10) + T1.e, y: T1.b * X0 + T1.d * (Y0 - 10) + T1.f };
 }

 function dodgeOf(p) { if (p.dodgeA) return p.dodgeA; try { const d = game && game.dodge; if (d && d.who === p) return d; } catch (e) {} return null; }
 function isBoxGame() { try { return !!(game && game.box601); } catch (e) { return false; } }
 function goalieSide(p) {
  // which save side: the ball's side of the goalie, held for the whole save
  if (p._pro730s != null && p._pro730t === p.saveT0) return p._pro730s;
  let s = 1; try { const b = game && game.ball; if (b && b.x != null) s = b.x < p.x ? 0 : 1; } catch (e) {}
  p._pro730t = p.saveT0; p._pro730s = s; return s;
 }
 // fix2: the classic shot pull-back, BTB, quick stick, jump / dive shots are drawn by add-on rigs (v442 windOf / drawShotP,
 // v609 / v614 / v621 saveFr 'x609|btb|k' ...) INSIDE RL12.draw, after the frame name was recorded, so the Pro player kept
 // cradling. The same triggers are read here, with the same rules as the rigs.
 function windOf(p) {   // = v442anim windOf (pull-back progress 0..1, -1 = none)
  try {
   if (typeof screen === 'undefined' || screen !== 'live' || !game || game.carrier !== p || p.shot20 || p.dodgeA || p.down > 0) return -1;
   const A = Wn.SHOT26 && SHOT26.S && SHOT26.S.aim;
   if (!A) { const sp = typeof shootP !== 'undefined' ? shootP : null; if (sp && sp.t0 != null && typeof now === 'function') return Math.max(0, Math.min(1, (now() - sp.t0) / .28)); return -1; }
   if (A.f609 || A.f507) return -1;   // BTB / fake aim circles, not a pull-back
   return 0;
  } catch (e) { return -1; }
 }
 function otsAim(p) { try { return !!(Wn.V20 && V20.otsAim282 && V20.otsAim282(p)); } catch (e) { return false; } }
 function shotE(p) { const S = p && p.shot20; if (!S || !S.type) return -1; const e = (typeof menuT === 'number' ? menuT : 0) - S.t0; return e >= 0 && e < .5 ? e : -1; }

 const PLAY = { split: 'split', swim: 'swim', roll: 'roll', toe: 'toe', bull: 'bull', btb: 'btb', qa: 'qa', qb: 'qb', jump: 'jump', dive: 'dive', div: 'dive' };
 const SPEC = /^x6(?:09|14|21)\|(btb|jump|dive|qa|qb|qm)\|([\d.]+)/;
 const keeper = p => { try { return typeof isKeeper === 'function' && !!isKeeper(p); } catch (e) { return false; } };
 // the state of this player that decides his pose -> CHIBI.pick
 function envOf(p, fr, n) {
  const T0 = typeof menuT === 'number' ? menuT : 0, m = SPEC.exec(String(p.saveFr || '')), A = dodgeOf(p); let moving = false; try { moving = T0 - (p._mv == null ? -9 : p._mv) < .12; } catch (e) {}
  // speed (for a field goalie out of his crease)
  let fast = false; try { if (p._cx != null && T0 > p._ct) { const v = Math.hypot(p.x - p._cx, p.y - p._cy) / (T0 - p._ct); p._cv = (p._cv || 0) * .8 + v * .2; p._cvx = (p._cvx || 0) * .8 + (p.x - p._cx) / (T0 - p._ct) * .2; } p._cx = p.x; p._cy = p.y; p._ct = T0; fast = (p._cv || 0) > 26; if ((p._cv || 0) > 7) moving = true; } catch (e) {}   // Dec 24 (Charlie: players often not running): moving from his real speed (p._mv was never set)
  const d8 = /d8(S|N)_/.exec(n || ''), gk = keeper(p);
  const sv = p.saveT0 != null && T0 - p.saveT0 >= 0 && T0 - p.saveT0 < .45; let pass = -1; if (/^bxgoalie/.test(n || '') && p.shootT0 != null) { const q = (T0 - p.shootT0) / .35; if (q >= 0 && q < 1) pass = q; }
  // Dec 24 (Charlie): on a ground ball (loose ball, off faceoffs too) he runs AT it facing it - no backpedalling
  let lf = !fr; try { const b = game && game.ball, st = b && b.state; if ((st === 'loose' || st === 'chase') && !gk && Math.abs(p._cvx || 0) > 12 && (p._cv || 0) > 14) lf = (p._cvx || 0) < 0; } catch (e) {}
  // Dec 24 (Charlie): a BTB shot is taken with his back to the cage he shoots at (the one in his half), a BTB pass with his back to
  // the man it goes to. The pose used to be cut at the release: the follow-through now plays to its end after the ball is gone.
  let bt = null; try {
   if (!Wn.__rl_no1224btbf) {
    if (m && m[1] === 'btb') { const k0 = Math.min(.999, +m[2] || 0); lf = p._bp1224 ? p._bp1224 > 0 : p.x > MIDX; p._bb1224 = { t: T0, k: k0, l: lf, G: game }; }
    else if (p._bb1224) { const q = p._bb1224, el = T0 - q.t, held = game && game.carrier === p || game && game.dcar === p; if (q.G === game && q.k > .4 && el >= 0 && el < .42 && !held && !m && !A && !(p.down > 0)) { bt = ['btb', Math.min(.999, Math.max(q.k, .625) + el / .34)]; lf = q.l; } else p._bb1224 = null; }
   }
  } catch (e) {}
  return { left: lf, hand: (() => { try { return handOf17(p) >= 0 ? 'R' : 'L'; } catch (e) { return 'R'; } })(), box: isBoxGame(), keeper: gk, p: p, dodge: A && PLAY[A.kind] ? { kind: PLAY[A.kind], k: Math.max(0, Math.min(.999, (A.t || 0) / (A.dur || 1))) } : null, v: d8 ? d8[1] : p._v211 && p._v211at === T0 ? p._v211 : null,
   spec: bt || (m ? [m[1], Math.max(0, Math.min(.999, +m[2] || 0))] : null), shot: shotE(p), wind: windOf(p) >= 0 ? windOf(p) : otsAim(p) ? 1 : -1, moving: moving, fast: fast, save: sv ? String(p.saveFr || 'save_side') : '', sideSave: goalieSide(p) ? 1 : -1, pass: pass };
 }
 function lookOfP(p, kit, tone, bare) {
  let gr = null; try { gr = V17.gearOfP(p.pl, kit, p); } catch (e) {}
  const pid = p.pl && p.pl.id; return tewOf(pid, CH().look(kit, tone, gr, { pid: pid, opp: !Wn.__rl_no1226side && /^[DC]$/.test(p.team || '') ? 1 : 0, box: isBoxGame(), gk: keeper(p), num: numOfPl(p.pl), clause: clausePl(pid), mas: masOf(kit), bare: !!bare }));
 }
 let curTew = false; const tewOf = (pid, L) => { curTew = glowPid(pid); return L; };   // read by the next drawFrame

 // ---------- in-game hook ----------
 let scratch = null, cap = null, depth = 0;
 function scratchCtx() { if (!scratch) { const c = document.createElement('canvas'); c.width = c.height = 1; scratch = c.getContext('2d'); if (Wn.__pro730dbg) { const di = scratch.drawImage; scratch.drawImage = function () { if (!Wn.__pro730stk) Wn.__pro730stk = new Error().stack; return di.apply(this, arguments); }; } } return scratch; }
 function rec(kind, gx, args) {
  if (!cap || depth > 1) return false;
  const T = gx.getTransform();
  cap.push({ k: kind, a: Array.prototype.slice.call(args), T: T, al: gx.globalAlpha });
  return true;
 }
 function hookPrims() {
  if (RL12.draw && !RL12.draw.__p730) {
   const d0 = RL12.draw;
   const d1 = function (gx, n) { if (cap) { depth++; try { rec('R', gx, arguments); } finally { depth--; } return; } if (on() && outside(gx, arguments)) return; return d0.apply(this, arguments); };
   d1.__p730 = 1; d1.__orig = d0; RL12.draw = d1;
  }
  if (Wn.V17 && V17.drawP && !V17.drawP.__p730) {
   const v0 = V17.drawP;
   const v1 = function (gx, n, p) { if (cap) { if (!gearOk(p)) return false; depth++; try { rec('V', gx, arguments); } finally { depth--; } return true; } return v0.apply(this, arguments); };
   v1.__p730 = 1; v1.__orig = v0; V17.drawP = v1;
  }
  if (typeof Wn.draw12ns === 'function' && !Wn.draw12ns.__p730) {
   const n0 = Wn.draw12ns;
   const n1 = function () { if (cap) { depth++; try { rec('N', g, arguments); } finally { depth--; } return; } return n0.apply(this, arguments); };
   n1.__p730 = 1; n1.__orig = n0; Wn.draw12ns = n1;
  }
  if (typeof Wn.drawHandStick === 'function' && !Wn.drawHandStick.__p730) {
   const h0 = Wn.drawHandStick;
   const h1 = function () { if (cap) { rec('H', g, arguments); return; } return h0.apply(this, arguments); };
   h1.__p730 = 1; h1.__orig = h0; Wn.drawHandStick = h1;
  }
 }
 // players drawn outside drawPlayer: subs, bench, handshake, anthem, fights, run-ins, cellies, cards, shop previews
 const OUTN = /^(bx_|bx)?(idle|run\d|cradle\d|shoot\d|check\d|hit\d|hitreact|fall0|down|getup\d|pole_\w+|d8(S|SE|NE|N)_\w+|bench_(idle\d|clap|cheer\d)|f14_\w+|g_\w+|goalie_\w+|lobby\w*|scoop37_\w+|fo39_\w+)(~.*)?$/;
 function outside(gx, a) {
  try {
   const n = a[1]; if (typeof n !== 'string' || Wn.__rl_nopro_side || inBase || !a[4] || typeof a[4] !== 'object' || !a[4].jersey) return false;
   if (/^(ref|coach|prop|mas|__)/.test(n) || !OUTN.test(n)) { if (Wn.__p730miss) { const m = Wn.__p730miss; m[n] = (m[n] || 0) + 1; } return false; }
   const box = isBoxGame() || /^bx/.test(n), p = Wn.__v17p && Wn.__v17p.pl && Math.abs((Wn.__v17p.x || 0) - a[2]) < 1.5 ? Wn.__v17p : { x: a[2], y: a[3], pl: a[6] && a[6].act ? a[6].act.pl || null : null };
   const pk = CH().pick(n, { left: !a[5], hand: 'R', box: box, keeper: false, p: { x: a[2], y: a[3] }, dodge: null, spec: null, shot: -1, wind: -1, moving: /run/.test(n), fast: false, sideSave: 1, pass: -1, act: a[6] && a[6].act || null });
   if (!pk || !CH().has(pk.n)) return false; if (cellyBare(gx) && a[3] < BENCH_Y - 8) pk.ns = 1;
   const o = a[6] || {}, bare = /^(bx)?f14_[HNQ]B/.test(n) || !!(o.act && o.act.bare), Lk = p.pl ? lookOfP(p, a[4], o.skin | 0, bare) : CH().look(a[4], o.skin | 0, null, { box: box, gk: !!pk.gk, num: '', mas: masOf(a[4]), bare: bare });
   drawFrame(gx, pk, Math.round(a[2]), Math.round(a[3]), Lk, null, gx.getTransform(), o.alpha, o.shadow);
   ST.out = (ST.out || 0) + 1; return true;
  } catch (e) { fail('out', e); return false; }
 }
 // card / list / preview picture of a player: 8 px per sprite pixel, feet on a floor line. fits: [[w, h, floor], ...] in sprite pixels
 const cardC = new Map;
 function pic(nm, kit, gr, o) {   // o: { box, gk, skin, num, pl, sc, sil, fits, left }
  if (!on() || !kit || !kit.jersey || inBase) return null;
  try {
   const U = 8, box = !!o.box, gk = !!o.gk, pl = o.pl || null;
   const Lk = CH().look(kit, o.skin | 0, gr, { pid: pl && pl.id, box: box, gk: gk, num: o.num || '', clause: clausePl(pl && pl.id), mas: masOf(kit) }), key = nm + '|' + Lk.key + '|' + (gr && gr.stick || '') + '|' + JSON.stringify(o.fits) + (o.left ? 'L' : '') + (o.sil ? '|s' : '') + (o.pv ? '|pv' : '');
   let r = cardC.get(key); if (r) return r;
   const pk = CH().pick(nm, { left: !!o.left, hand: 'R', box: box, keeper: gk && !box, p: { x: 0 }, dodge: null, spec: null, shot: -1, wind: -1, moving: /run/.test(nm), fast: false, sideSave: 1, pass: -1 }); if (!pk || !CH().has(pk.n)) return null;
   const c = document.createElement('canvas'); c.width = 80 * U; c.height = 60 * U; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(U, U);
   SZ = 1; try { drawFrame(x, pk, 40, 56, Lk, o.sc || null, x.getTransform(), null, false, tapeOf(gr)); } finally { SZ = FIELDSZ; }
   const d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0; for (let q = 0; q < c.height; q += 2) for (let p = 0; p < c.width; p += 2) if (d[(q * c.width + p) * 4 + 3]) { if (p < x0) x0 = p; if (p > x1) x1 = p; if (q < y0) y0 = q; y1 = q; }
   const fit = (w, h, fl) => { const q = document.createElement('canvas'); q.width = w * U; q.height = h * U; const z = q.getContext('2d'); z.imageSmoothingQuality = 'high'; const bw = x1 - x0 + 2, bh = y1 - y0 + 2, k = Math.max(.7, Math.min(1, (w - 2) * U / bw, (fl - 1) * U / bh)); let cx = (x0 + x1) / 2 * .5 + 40.5 * U * .5; if (bw * k > (w - 3) * U * .8) cx = (x0 + x1) / 2;
    z.drawImage(c, 0, 0, c.width, c.height, w * U / 2 - cx * k, fl * U - (y1 + 2) * k, c.width * k, c.height * k); if (o.sil) { z.globalCompositeOperation = 'source-in'; z.fillStyle = '#05080b'; z.fillRect(0, 0, q.width, q.height); } return q; };
   const L = o.fits.map(f => fit(f[0], f[1], f[2])); r = L[0]; r.wide = L[1] || null; r.hi = U; r.wait = !!Lk.wait; if (!r.wait) { cardC.set(key, r); if (cardC.size > 40) cardC.delete(cardC.keys().next().value); } return r;
  } catch (e) { fail('pic', e); return null; }
 }
 function card(pid, kit, box, sil) {
  if (!on() || inBase) return null; const pl = typeof pid === 'object' ? pid : PP(pid); if (!pl || !kit) return null;
  const gk = pl.pos === 'G', nm = gk ? (box ? 'bxgoalie_kneel_front' : 'g_idle') : box ? 'bx_idle' : pl.pos === 'D' || pl.pos === 'LSM' ? 'pole_idle' : 'idle';
  let gr = null, sk = 0, sc = null; try { gr = V17.gearOfP(pl, kit); } catch (e) {} try { sk = skinOf(pl); } catch (e) {} try { sc = stickColsP({ x: 0, y: 0, pl: pl }); } catch (e) {}
  // Dec 25 (Charlie: 'All-American cards draw the stick the player has on that card, it should just be the normal stick, check all
  // types of cards'): every card shows the normal stick - no equipped / card stick, no tape. Kill: __rl_no1225cardstk
  if (!Wn.__rl_no1225cardstk) { if (gr) { gr = Object.assign({}, gr); delete gr.stick; delete gr.tape; } sc = null; }
  return pic(nm, kit, gr, { box: box, gk: gk, skin: sk, num: numOfPl(pl), pl: pl, sc: sc, sil: sil, fits: [[32, 32, 31], [48, 40, 38]] });
 }
 // one item on a player (shop / pass / locker previews): a canvas that finishes itself when the item picture has loaded
 function gearPic(id, kit, box, bg) {
  const it = Wn.V17 && V17.BY[id]; if (!it || !it.slot || !on()) return null; const gr = {}; gr[it.slot] = id; const gk = !!(it.gscGk || it.throat601);
  const mk = () => { Wn.__p730pv = 1; try { return mk0(); } finally { Wn.__p730pv = 0; } }, mk0 = () => pic(gk ? (box ? 'bxgoalie_kneel_front' : 'g_idle') : box ? 'bx_bench_idle0' : 'bench_idle0', kit, gr, { box: box, gk: gk, sc: it.slot === 'stick' ? skinOfId(id) : null, fits: [[34, 36, 34]], pv: 1 });
  let p = mk(); if (!p) return null; const out = document.createElement('canvas'); out.width = p.width; out.height = p.height; const x = out.getContext('2d');
  const paint = () => { x.fillStyle = bg; x.fillRect(0, 0, out.width, out.height); x.drawImage(p, 0, 0); }; paint(); let n = 0;
  const more = () => { if (!p.wait || ++n > 30) return; setTimeout(() => { const q = mk(); if (q) { p = q; paint(); } more(); }, 150); }; more();
  out.style.imageRendering = 'auto'; return out;
 }
 // Charlie, Dec 24: nobody holds a stick in a celly - only the ones where the stick IS the joke (guitar, sword fight, fishing rod)
 const PROP = { guitar: 1, sword: 1, fishing: 1 };
 const cellyBare = gx => { try { if (Wn.__cel753) return !PROP[Wn.__cel753]; const cv = gx && gx.canvas; if (cv && /\bcprev/.test(cv.className || '')) { const it = Wn.V17 && V17.BY[cv.dataset.c]; return !PROP[it ? it.ck : cv.dataset.ck610 || '']; } return !!(game && game.c17 && !PROP[game.c17.ck]); } catch (e) { return false; } };   // the celly previews too
 // a body drawn by a celly (items17 drawBody and its copies)
 function body(fr, x, y, kit, faceRight, pl, rot, ns, o) {
  if (!on() || !kit || !kit.jersey) return false;
  try {
   const n = String(fr); if (/^(ref|coach|prop|mas)/.test(n)) return false; const box = isBoxGame(), p = { x: x, y: y, pl: pl, saveFr: null }, gk = pl ? pl.pos === 'G' : false;
   const pk = CH().pick(n, { left: !faceRight, hand: (() => { try { return handOf17(p) >= 0 ? 'R' : 'L'; } catch (e) { return 'R'; } })(), box: box, keeper: gk && !box, p: { x: x }, dodge: null, spec: null, shot: -1, wind: -1, moving: /run/.test(n), fast: false, sideSave: 1, pass: -1 });
   if (!pk || !CH().has(pk.n)) return false; if (ns || cellyBare(typeof g !== 'undefined' ? g : null)) pk.ns = 1;
   o = o || {}; let gr = o.gr || null; if (!gr) try { gr = V17.gearOfP(pl, kit); } catch (e) {}
   const Lk = CH().look(kit, o.skin != null ? o.skin : (() => { try { return skinOf(pl); } catch (e) { return 0; } })(), gr, { pid: pl && pl.id, box: box, gk: !!pk.gk, num: numOfPl(pl), clause: clausePl(pl && pl.id), mas: masOf(kit), bare: /^(bx)?f14_[HNQ]B/.test(n) });
   let sc = null; try { sc = pl ? stickColsP(p) : null; } catch (e) {}
   const X = Math.round(x), Y = Math.round(y); let T = g.getTransform().translate(X, Y); if (rot) T = T.rotate(rot * 180 / Math.PI); T = o.raw ? g.getTransform() : T.scale(PSC, PSC).translate(-X, -Y);
   drawFrame(g, pk, X, Y, Lk, sc, T, null, o.shadow, tapeOf(gr)); ST.body = (ST.body || 0) + 1; return true;
  } catch (e) { fail('body', e); return false; }
 }
 // one player on any canvas (career scenes): feet at x, y; k = canvas px per sprite pixel
 function onCanvas(cx, fr, x, y, kit, faceRight, k, o) {
  if (!on() || !kit || !kit.jersey) return false; const g0 = g; cx.save(); cx.translate(x, y); cx.scale(k, k); g = cx; const z0 = SZ; SZ = 1; try { return body(fr, 0, 0, kit, faceRight, (o && o.pl) || null, 0, !!(o && o.ns), Object.assign({ raw: 1, shadow: false }, o || {})); } catch (e) { fail('oncv', e); return false; } finally { SZ = z0; g = g0; cx.restore(); }
 }
 function gearOk(p) { try { return !!(V17.gearOfP && V17.gearOfP(p && p.pl)); } catch (e) { return true; } }
 function replay(list, g0, p) {
  for (const c of list) {
   g0.save();
   try {
    g0.setTransform(c.T); g0.globalAlpha = c.al;
    if (c.k === 'R') RL12.draw.__orig.apply(RL12, [g0].concat(c.a.slice(1)));
    else if (c.k === 'V') V17.drawP.__orig.apply(V17, [g0].concat(c.a.slice(1)));
    else { const gs = g; g = g0; try { (c.k === 'N' ? Wn.draw12ns.__orig : Wn.drawHandStick.__orig).apply(null, c.a); } finally { g = gs; } }
   } catch (e) { fail('replay', e); } finally { g0.restore(); }
  }
 }
 function hookPlayer() { wrapDraw('drawPlayer'); wrapDraw('drawDodger'); }
 // hurt players on the end of the bench: helmet off, with the cast / boot / wrap / sling he has
 function hookHurt() {
  const D0 = Wn.drawInjured17; if (typeof D0 !== 'function' || D0.__p730) return;
  const D1 = function (side, bx, kit) {
   if (!on() || inBase) return D0.apply(this, arguments);
   try {
    const list = injSide17(side); if (!list.length) return 0; const box = isBoxGame();
    list.forEach((o, i) => {
     const x = (side === 'u' ? bx + 80 : bx + 97) + i * 13, k0 = injKind17(o.j.what), k = k0 === 'bootc' ? 'boot' : k0;
     g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(x) - 4, BENCH_Y, 7, 1);
     drawHero(g, box ? 'box' : 'field', CH().look(kit, skinOf(PP(o.pid)), null, { pid: o.pid, box: box, num: '' }), x, BENCH_Y + .5, K * FIELDSZ * PSC / 3, null, false, null, { fig: 'injured_' + k + (box ? '_box' : '_field') });
    });
    game.inj17 = (game.inj17 || 0) + 1; ST.hurt = (ST.hurt || 0) + 1; return list.length;
   } catch (e) { fail('hurt', e); return D0.apply(this, arguments); }
  };
  D1.__p730 = 1; Wn.drawInjured17 = D1; try { drawInjured17 = D1; } catch (e) {}
 }
 function wrapDraw(fname) {
  const D0 = Wn[fname];
  if (typeof D0 !== 'function' || D0.__p730) return;
  const D1 = function (p, kit, faceRight) {
   if (!on() || !p || cap) return D0.apply(this, arguments);
   hookPrims();
   const g0 = g, sc0 = scratchCtx(), list = [];
   let ok = false;
   sc0.setTransform(g0.getTransform()); sc0.globalAlpha = g0.globalAlpha;
   cap = list; g = sc0;
   try { D0.apply(this, arguments); ok = true; } catch (e) { fail('dp', e); } finally { g = g0; cap = null; }
   if (!ok) return;
   try {
    const norm = c => {
     const a = c.a;
     if (c.k === 'R') return { n: a[1], x: a[2], y: a[3], kit: a[4], fr: !!a[5], o: a[6] || {} };
     if (c.k === 'V') return { n: a[1], x: a[2] && a[2].x, y: a[2] && a[2].y, kit: a[3], fr: !!a[4], o: {} };
     if (c.k === 'N') return { n: a[0], x: a[1], y: a[2], kit: a[3], fr: !!a[4], o: { skin: a[5], shadow: a[6] } };
     return null;
    };
    let main = null, mc = null;
    for (const c of list) { const q = norm(c); if (q && typeof q.n === 'string' && !/^prop_/.test(q.n)) { main = q; mc = c; break; } }
    const dg = dodgeOf(p);
    if (!main && !(p.down > 0)) {
     // nothing recorded (dodge / shot animations drawn from add-on internals): pick from the player's state
     let held = false; try { held = !!(game && game.ball && game.ball.state === 'held' && (game.carrier === p || game.dcar === p)); } catch (e) {}
     let gkp = false; try { gkp = typeof isKeeper === 'function' && isKeeper(p); } catch (e) {}
     const nn = gkp ? (isBoxGame() ? 'bxgoalie_kneel_front' : 'g_idle') : dg && PLAY[dg.kind] ? 'run0' : p.shot20 ? (held ? 'shoot0' : 'shoot2') : held ? 'cradle0' : 'idle';
     const T0 = g0.getTransform(), X = Math.round(p.x), Y = Math.round(p.y), T = T0.translate(X, Y).scale(PSC, PSC).translate(-X, -Y);
     main = { n: nn, x: p.x, y: p.y, kit: kit, fr: !!faceRight, o: {} }; mc = { T: T, al: g0.globalAlpha }; ST.direct = (ST.direct || 0) + 1;
    }
    if (!main) { if (!list.length) { ST.rerun++; if (Wn.__pro730dbg && Wn.__pro730stk && !ST.stk) ST.stk = Wn.__pro730stk; Wn.__pro730stk = null; const r = D0.apply(this, arguments); try { const kk = fname + ':' + p._fr + (dodgeOf(p) ? '|' + dodgeOf(p).kind : ''); (ST.rr = ST.rr || {})[kk] = (ST.rr[kk] || 0) + 1; } catch (e) {} return r; } replay(list, g0, p); ST.fallback++; return; }
    const E = envOf(p, main.fr, main.n), tone = main.o.skin != null ? main.o.skin : skinOf(p.pl), Lk = lookOfP(p, main.kit || kit, tone); let pk = CH().pick(main.n, E);
    if (Wn.PUP757 && g0 === g) try { const q = PUP757.swap(p, E, pk, Lk, main.n); if (q) pk = q; } catch (e) { fail('pup', e); }   // live play: the new moves (v757puppet), today's frame when one is missing
    if (!pk || !CH().has(pk.n)) { curTew = false; ST.miss[main.n] = (ST.miss[main.n] || 0) + 1; replay(list, g0, p); ST.fallback++; return; }
    const sc = stickColsP(p);
    g0.save();
    let pkt = null;
    try { curP = p; g0.globalAlpha = mc.al; GKSZ = Math.abs(mc.T.a / (g0.getTransform().a * PSC) - .875) < .03 ? GKPLAY : GKSCENE; const up = pk.pu && (Math.abs(mc.T.b) > 1e-6 || Math.abs(mc.T.c) > 1e-6), X9 = Math.round(up ? p.x : main.x), Y9 = Math.round(up ? p.y : main.y); pkt = drawFrame(g0, pk, X9, Y9, Lk, sc, up ? g0.getTransform().translate(X9, Y9).scale(PSC, PSC).translate(-X9, -Y9) : mc.T, main.o.alpha, main.o.shadow, (() => { try { return tapeOf(V17.gearOfP(p.pl, main.kit || kit)); } catch (e) { return null; } })()); }
    finally { curP = null; GKSZ = GKSCENE; g0.restore(); }
    p._pro730 = pk.n; if (Wn.__pro730log) { const kk = main.n + '>' + pk.n + (pk.m ? 'M' : '') + (dodgeOf(p) ? '|' + dodgeOf(p).kind : '') + (pk.why ? '#' + pk.why : ''); Wn.__pro730log[kk] = (Wn.__pro730log[kk] || 0) + 1; }
    if (pkt && pkt.x != null) { p._pk638 = { x: pkt.x, y: pkt.y, ctx: g0, n: Wn.__pkN600 | 0 }; ST.pk++; }
   } catch (e) { fail('draw', e); replay(list, g0, p); }
  };
  for (const q in D0) try { D1[q] = D0[q]; } catch (e) {}
  D1.__p730 = 1; Wn[fname] = D1;
 }

 function lobbyBox() { try { if (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) return true; } catch (e) {} if (Wn.__rl_no1224boxlob) return false; try { const t = typeof lobbyTeam === 'function' ? String(lobbyTeam() || '') : ''; return /^BX[A-Z]{3}$/.test(t) || !!(Wn.BOX601 && BOX601.TEAMS && BOX601.TEAMS.some(q => q && q.id === t)); } catch (e) { return false; } }   // Dec 24 (Charlie): a box team in quick play / any mode = box models
 function heroName(pos, vs) {
  let s = ''; try { s = typeof lobbyStick === 'function' ? lobbyStick(pos) : ''; } catch (e) {}
  const box = vs ? isBoxGame() || lobbyBox() : lobbyBox(), gk = s === 'goalie' || pos === 'G';
  if (gk) return box ? 'boxg' : 'fieldg';
  if (s === 'pole' && !box) return 'fieldpole';
  return box ? 'box' : 'field';
 }
 // fix3 (Charlie: wrong cookie goalie art, sticks too big, head floating, shaft over the chest): the classic hero is drawn
 // by the game's own lobbyHero (every wrapper: gear bake, STICK590 head, cookie / saber art, box goalie stick variant) into
 // an offscreen canvas at 2 px per classic pixel; the stick is the pixels on the frame's stick cells (X / M / m / n) and
 // outside the body. Its head is kept as drawn; its shaft is lengthened / shortened so the one rigid stick runs butt -> fist
 // -> head along the Pro hands' line (pro.json lobstk b -> t); drawn at 0.6 x the classic lobby size.
 let heroBase = null, inBase = 0;
 const cstk = new Map, stableS = new Map, REST730 = /^(bx_lobby0|bxgoalie_stand_front|bench_idle0|lobby_pole|lobby_goalie|idle|pole_idle|g_idle)$/;
 function gearStickId(pid, kit) { try { const gr = V17.heroGear && V17.heroGear(pid, kit); return gr && gr.stick || ''; } catch (e) { return ''; } }
 function classicStick(pos, side, kit, skin, pid) {
  const lf = Wn.lobbyFrame, L0 = heroBase;
  if (typeof lf !== 'function' || typeof L0 !== 'function' || typeof lobbyHeroGeo !== 'function') return null;
  const hp0 = Wn.__v17hp;
  try {
   Wn.__v17hp = pid;
   const name = lf(pos, side), f = RL12.FR[name];
   if (!f) return null;
   const ph = Math.floor((typeof menuT === 'number' ? menuT : 0) * 6) % 3, sid = gearStickId(pid, kit);
   let lit = false; try { lit = !!(sid && V17.stickPal16 && V17.stickPal16(sid) && V17.stickPal16(sid).lit609); } catch (e) {}
   try { const it = sid && V17.BY && V17.BY[sid]; if (!lit && !Wn.__rl_no1224anim && it && (it.art === 'warp' || it.flame)) lit = true; } catch (e) {}   // Dec 24 (Charlie: 'the cyclone stick used to have the lights moving in it'): warp + flame sticks animate too
   // Dec 25: right after loading some files are still hooking into the classic hero (about 1 start in 15 kept a goalie stick with its
  // shaft over the head for the whole visit): what is cut out in the first 2.5 s is cut out once more afterwards. Kill: __rl_no1225restick
  const yg = !Wn.__rl_no1225restick && ST.loadedAt && Date.now() - ST.loadedAt < 2500 ? '|w' : '';
  const key = name + '|' + pid + '|' + sid + '|' + (lit ? ph : 0) + '|' + (kit ? kit.jersey + kit.trim + kit.helm : '') + '|' + skin + '|' + (side ? 1 : 0) + yg;
   // the classic lobby hero idles through other frames (box: cradle cg1-3, goalie stand -> kneel): the stick is always
   // taken from his resting frame, so it never jumps or picks up body pieces
   const rest = REST730.test(name.split('~')[0]), skey = key.replace(name, '#');
   if (!rest && stableS.has(skey)) return stableS.get(skey); if (!rest && !yg && stableS.has(skey + '|w')) return stableS.get(skey + '|w');
   let r = cstk.get(key);
   if (r !== undefined) return r;
   r = null;
   const rows = f[3], rw = rows[0].length, rh = rows.length, P = 24, K2 = 2, W2 = (rw + 2 * P) * K2, H2 = (rh + 2 * P) * K2;
   const c = document.createElement('canvas'); c.width = W2; c.height = H2;
   const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
   const off = lobbyHeroGeo(1000, pos, K2, false, side).x0 - 1000, X0 = P * K2, Y0 = P * K2;
   const gs = g, n0 = typeof uiSpecs !== 'undefined' ? uiSpecs.length : -1, gh = Wn.GHO16, fl = gh && gh.flame;
   try {
    g = x; inBase++; if (fl) gh.flame = () => {};
    L0.call(Wn, X0 - off, Y0 + f[1] * K2, pos, kit, skin, false, K2, -Math.PI / 4.8, 1, 0, false, side);
   } finally { g = gs; inBase--; if (fl) gh.flame = fl; if (n0 >= 0 && uiSpecs.length > n0) uiSpecs.length = n0; }
   const A = x.getImageData(0, 0, W2, H2).data; let hbR = -1; rows.forEach((r2, y2) => { if (/[Mmn]/.test(typeof r2 === 'string' ? r2 : r2.join(''))) hbR = y2; });
   const untape = Q => { try { const gr0 = V17.heroGear && V17.heroGear(pid, kit); if (!gr0 || !gr0.tape || hbR < 0) return; for (let cy = hbR + 1; cy <= hbR + 4 && cy + 4 < rh; cy++) for (let cx = 0; cx < rw; cx++) { if (rows[cy][cx] !== 'X') continue; let sy = -1, sx = cx; for (let d = 5; d < 11 && sy < 0; d++) for (const e2 of [0, 1, -1]) if (rows[hbR + d] && rows[hbR + d][cx + e2] === 'X') { sy = hbR + d; sx = cx + e2; break; } if (sy < 0) continue; for (let b = 0; b < K2; b++) for (let a = 0; a < K2; a++) { const o = ((Y0 + cy * K2 + b) * W2 + X0 + cx * K2 + a) * 4, i = ((Y0 + sy * K2 + b) * W2 + X0 + sx * K2 + a) * 4; for (let c2 = 0; c2 < 4; c2++) Q[o + c2] = Q[i + c2]; } } } catch (e) {} };
   untape(A);
   // 2nd pass without the STICK590 head: whatever it changed belongs to the stick (head outline over body cells too)
   x.clearRect(0, 0, W2, H2);
   const o590 = Wn.__rl_no590stick;
   try { g = x; inBase++; Wn.__rl_no590stick = true; if (fl) gh.flame = () => {}; L0.call(Wn, X0 - off, Y0 + f[1] * K2, pos, kit, skin, false, K2, -Math.PI / 4.8, 1, 0, false, side); }
   finally { g = gs; inBase--; Wn.__rl_no590stick = o590; if (fl) gh.flame = fl; if (n0 >= 0 && uiSpecs.length > n0) uiSpecs.length = n0; }
   const A2 = x.getImageData(0, 0, W2, H2).data; untape(A2); const keepM = new Uint8Array(W2 * H2);
   for (let y = 0; y < H2; y++) for (let xx = 0; xx < W2; xx++) {
    const i = (y * W2 + xx) * 4; if (!A[i + 3]) continue;
    const cx = Math.floor((xx - X0) / K2), cy = Math.floor((y - Y0) / K2), ch = cx >= 0 && cy >= 0 && cx < rw && cy < rh ? rows[cy][cx] : '.';
    const chg = A[i] !== A2[i] || A[i + 1] !== A2[i + 1] || A[i + 2] !== A2[i + 2] || A[i + 3] !== A2[i + 3];
    if (ch === 'X' || ch === 'M' || ch === 'm' || ch === 'n') keepM[y * W2 + xx] = 1; else if (chg) keepM[y * W2 + xx] = 2;
   }
   // a changed pixel belongs to the stick only next to its cells (the new head art); animated hats / sparkles elsewhere do not
   { const dil = new Uint8Array(W2 * H2), RR = 7; for (let y = 0; y < H2; y++) for (let xx = 0; xx < W2; xx++) if (keepM[y * W2 + xx] === 1) for (let b = -RR; b <= RR; b++) { const Y2 = y + b; if (Y2 < 0 || Y2 >= H2) continue; for (let a2 = -RR; a2 <= RR; a2++) { const X2 = xx + a2; if (X2 >= 0 && X2 < W2) dil[Y2 * W2 + X2] = 1; } }
     for (let q = 0; q < keepM.length; q++) if (keepM[q] === 2) keepM[q] = dil[q] ? 3 : 0; }
   // stick palette = colours on the stick cells + the 2nd render's head art; a pixel off the stick cells (head outline over
   // a body cell, glow ring) survives only in a stick colour or as glow (stick colour blended over the background);
   // body pieces (arm / glove / outline under a glow ring) are dropped. Charlie: dark specks beside the D-pole fist.
   const SP = []; { const seen = new Set; for (let q = 0; q < keepM.length; q++) if (keepM[q] === 1) { const i = q * 4, k3 = A[i] << 16 | A[i + 1] << 8 | A[i + 2]; if (!seen.has(k3)) { seen.add(k3); SP.push([A[i], A[i + 1], A[i + 2]]); } } }
   const GL = (() => { try { const sp = sid && V17.stickPal16 && V17.stickPal16(sid); const gw = sp && (sp.glow || sp.flame); return gw ? hx(gw) : null; } catch (e) { return null; } })();
   const stickCol = i => { const r0 = A[i], g0 = A[i + 1], b0 = A[i + 2]; for (const c of SP) if (Math.abs(c[0] - r0) + Math.abs(c[1] - g0) + Math.abs(c[2] - b0) <= 36) return true;
    if (GL) { const t = (r0 * GL[0] + g0 * GL[1] + b0 * GL[2]) / (Math.hypot(r0, g0, b0) * Math.hypot(GL[0], GL[1], GL[2]) || 1); if (t > .992 && r0 + g0 + b0 > 150) return true; } return false; };
   let dropped = 0; for (let q = 0; q < keepM.length; q++) if (keepM[q] === 3) { if (stickCol(q * 4)) keepM[q] = 1; else { keepM[q] = 0; dropped++; } }
   // pixels on empty cells only when they touch the stick (glow ring / skin art edge): no stray specks
   const near = (xx, y) => { for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const X2 = xx + a, Y2 = y + b; if (X2 >= 0 && Y2 >= 0 && X2 < W2 && Y2 < H2 && keepM[Y2 * W2 + X2] === 1) return true; } return false; };
   const A_ = A,  out = document.createElement('canvas'); out.width = W2; out.height = H2;
   const o2 = out.getContext('2d'), im = o2.createImageData(W2, H2), d = im.data;
   let topX = 1e9;
   for (let yy = 0; yy < rh; yy++) if (rows[yy].indexOf('X') >= 0) { topX = yy; break; }
   const pts = [], head = [], shaft = [];
   for (let y = 0; y < H2; y++) for (let xx = 0; xx < W2; xx++) {
    const i = (y * W2 + xx) * 4; if (!A[i + 3]) continue;
    const cx = Math.floor((xx - X0) / K2), cy = Math.floor((y - Y0) / K2), ch = cx >= 0 && cy >= 0 && cx < rw && cy < rh ? rows[cy][cx] : '.';
    if (!keepM[y * W2 + xx] && !(ch === '.' && near(xx, y) && stickCol(i))) continue;
    if (ch !== 'X' && A[i] + A[i + 1] + A[i + 2] < 100) continue;   // black outline specks of the classic body are not stick   // dark specks (body outline bits) dropped
    d[i] = A[i]; d[i + 1] = A[i + 1]; d[i + 2] = A[i + 2]; d[i + 3] = A[i + 3];
    // basic stick (nothing equipped): the dark classic shaft vanished on the dark lockers / jersey and the head looked
    // detached; the lobby basic stick gets the silver shaft of Charlie's lobby reference (equipped skins keep their colours)
    if (!sid && ch === 'X' && (A[i] + A[i + 1] + A[i + 2] < 270 || !Wn.__rl_no1224bas)) {   /* Dec 24 (Charlie: 'something's wrong with this stick'): the whole basic shaft is silver, not part kit-coloured */ const lft = ((xx - X0) & 1) === 0; const c3 = lft ? [158, 165, 176] : [196, 201, 210]; d[i] = c3[0]; d[i + 1] = c3[1]; d[i + 2] = c3[2]; }
    pts.push([xx, y]);
    const chg2 = A[i] !== A2[i] || A[i + 1] !== A2[i + 1] || A[i + 2] !== A2[i + 2];
    if (ch === 'M' || ch === 'm' || ch === 'n' || (ch === '.' && cy < topX) || (chg2 && keepM[y * W2 + xx] && ch !== 'X')) head.push([xx, y]); else if (ch === 'X') shaft.push([xx, y]);
   }
   if (head.length && shaft.length) {
    // only what is joined to the stick survives (stray bits of the classic hero beside the pole are not the stick)
    { const seen = new Uint8Array(W2 * H2), st2 = []; for (const q of shaft.concat(head)) { const k = q[1] * W2 + q[0]; if (!seen[k] && d[k * 4 + 3]) { seen[k] = 1; st2.push(k); } }
      while (st2.length) { const k = st2.pop(), x0 = k % W2, y0 = (k / W2) | 0; for (let b2 = -1; b2 <= 1; b2++) for (let a2 = -1; a2 <= 1; a2++) { const X2 = x0 + a2, Y2 = y0 + b2; if (X2 < 0 || Y2 < 0 || X2 >= W2 || Y2 >= H2) continue; const k2 = Y2 * W2 + X2; if (!seen[k2] && d[k2 * 4 + 3]) { seen[k2] = 1; st2.push(k2); } } }
      for (let k = 0; k < W2 * H2; k++) if (d[k * 4 + 3] && !seen[k]) { d[k * 4 + 3] = 0; }
      // tiny islands (a lone glove / helmet speck on a stick cell) are dropped too
      const lab = new Int32Array(W2 * H2); let nl = 0;
      for (let k0 = 0; k0 < W2 * H2; k0++) { if (!d[k0 * 4 + 3] || lab[k0]) continue; nl++; const comp = [k0]; lab[k0] = nl; for (let ci = 0; ci < comp.length; ci++) { const k = comp[ci], x0 = k % W2, y0 = (k / W2) | 0; for (let b2 = -1; b2 <= 1; b2++) for (let a2 = -1; a2 <= 1; a2++) { const X2 = x0 + a2, Y2 = y0 + b2; if (X2 < 0 || Y2 < 0 || X2 >= W2 || Y2 >= H2) continue; const k2 = Y2 * W2 + X2; if (!lab[k2] && d[k2 * 4 + 3]) { lab[k2] = nl; comp.push(k2); } } }
       if (comp.length < 12) for (const k of comp) { d[k * 4 + 3] = 0; seen[k] = 0; } }
      for (let q = pts.length - 1; q >= 0; q--) if (!seen[pts[q][1] * W2 + pts[q][0]]) pts.splice(q, 1); }
    // Dec 24 (Charlie: goalie shafts looked blocky): the classic goalie leans his stick, so the shaft came out in steps. Every row is
    // moved under the row that meets the head: one straight shaft. Kill: __rl_no1224str
    if (!Wn.__rl_no1224str) { const R9 = new Map; let xa = 1e9, xb = -1; for (const q of shaft) { if (!d[(q[1] * W2 + q[0]) * 4 + 3]) continue; const e = R9.get(q[1]); if (!e) R9.set(q[1], [q[0], q[0], 1]); else { e[0] = Math.min(e[0], q[0]); e[1] = Math.max(e[1], q[0]); e[2]++; } xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); }
     const cw = new Map; let w9 = 0, n9 = 0; R9.forEach(e => { const w = e[1] - e[0] + 1, c = (cw.get(w) || 0) + 1; cw.set(w, c); if (c > n9) { n9 = c; w9 = w; } });
     const ys = [...R9.keys()].sort((p, q) => p - q), hy = head.reduce((t, q) => t + q[1], 0) / head.length, up = hy < (ys[0] + ys[ys.length - 1]) / 2, hb = new Set(head.map(q => q[1]));
     let tpd = false; try { const q9 = V17.heroGear && V17.heroGear(pid, kit); tpd = !!(q9 && q9.tape); } catch (e2) {} const yh = up ? ys[0] : ys[ys.length - 1];   // the old picture has its tape right under the head: those rows take the bare shaft's colour
     if (xb - xa <= 7 && xb - xa + 1 > w9 && n9 > R9.size * .7) {
      const full = ys.filter(y => R9.get(y)[1] - R9.get(y)[0] + 1 === w9 && R9.get(y)[2] === w9), X9 = R9.get(up ? full[0] : full[full.length - 1])[0], src = new Map; for (const y of full) src.set(y, Array.from({ length: w9 }, (_, i) => { const o = (y * W2 + R9.get(y)[0] + i) * 4; return [d[o], d[o + 1], d[o + 2]]; }));
      for (const q of shaft) d[(q[1] * W2 + q[0]) * 4 + 3] = 0; const S9 = new Set(shaft.map(q => q[1] * W2 + q[0])); for (let i = pts.length - 1; i >= 0; i--) if (S9.has(pts[i][1] * W2 + pts[i][0])) pts.splice(i, 1); shaft.length = 0;
      for (let y = ys[0]; y <= ys[ys.length - 1]; y++) { let c = src.get(tpd && Math.abs(y - yh) < 6 * K2 ? y + (up ? 6 : -6) * K2 : y); for (let t = 1; !c && t < 40; t++) c = up ? src.get(y + t + (tpd ? 6 * K2 : 0)) || src.get(y - t) : src.get(y - t) || src.get(y + t); if (!c) continue; for (let i = 0; i < w9; i++) { const x = X9 + i, o = (y * W2 + x) * 4; if (d[o + 3] && hb.has(y)) continue; d[o] = c[i][0]; d[o + 1] = c[i][1]; d[o + 2] = c[i][2]; d[o + 3] = 255; pts.push([x, y]); shaft.push([x, y]); } }
     } }
    // the classic glove covered part of the shaft: the gap is filled with the shaft's own pixels (one continuous stick)
    { let sy0 = 1e9, sy1 = -1, xa = 1e9, xb = -1; for (const q of shaft) { sy0 = Math.min(sy0, q[1]); sy1 = Math.max(sy1, q[1]); xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); }
      // only gaps with shaft above AND below in the same column (a jogging shaft is not thickened)
      if (xb - xa <= 7) for (let xx = xa; xx <= xb; xx++) { let last = -1, gap = []; for (let y = sy1; y >= sy0; y--) { const i = (y * W2 + xx) * 4; if (d[i + 3]) { if (last >= 0 && gap.length && gap.length <= 24) for (const gy of gap) { const o = (gy * W2 + xx) * 4; d[o] = d[last]; d[o + 1] = d[last + 1]; d[o + 2] = d[last + 2]; d[o + 3] = d[last + 3]; pts.push([xx, gy]); shaft.push([xx, gy]); } gap = []; last = i; continue; } if (last >= 0) gap.push(y); } } }
    // Dec 27 (Charlie: 'the glow around the glow stick looks cut off in some places'): the baked glow ring only survived where its
    // blended colour still read as the glow tint or sat beside the stick, so over the helmet / jersey of the old picture it had
    // straight-edged holes. Glow sticks: the leftover ring is taken off and an even see-through ring is drawn all round the
    // solid stick (the approved lobby-hero glow: 2 half-px rings, .5 / .22); the soft blur in stickAt still goes on top. Kill: __rl_no1227glow
    if (!Wn.__rl_no1227glow && GL) { try { const sp7 = sid && V17.stickPal16 && V17.stickPal16(sid); if (sp7 && sp7.glow && !sp7.flame) {
     const N7 = W2 * H2, solid = new Uint8Array(N7), gn = Math.hypot(GL[0], GL[1], GL[2]) || 1;
     const inSP = i => { for (const c of SP) if (Math.abs(c[0] - d[i]) + Math.abs(c[1] - d[i + 1]) + Math.abs(c[2] - d[i + 2]) <= 36) return true; return false; };
     const tint = i => (d[i] * GL[0] + d[i + 1] * GL[1] + d[i + 2] * GL[2]) / ((Math.hypot(d[i], d[i + 1], d[i + 2]) * gn) || 1) > .99;
     for (let k = 0; k < N7; k++) { const i = k * 4; if (!d[i + 3]) continue; if (!inSP(i) && tint(i)) d[i + 3] = 0; else solid[k] = 1; }
     const lv = new Map; for (let k = 0; k < N7; k++) { if (!solid[k]) continue; const x7 = k % W2, y7 = (k / W2) | 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X7 = x7 + a, Y7 = y7 + b; if (X7 < 0 || Y7 < 0 || X7 >= W2 || Y7 >= H2) continue; const k2 = Y7 * W2 + X7; if (solid[k2]) continue; const dd = Math.max(Math.abs(a), Math.abs(b)) + (Math.abs(a) + Math.abs(b) > 3 ? 1 : 0); if (dd > 2) continue; const o7 = lv.get(k2); if (!o7 || dd < o7) lv.set(k2, dd); } }
     lv.forEach((dd, k) => { const i = k * 4; d[i] = GL[0]; d[i + 1] = GL[1]; d[i + 2] = GL[2]; d[i + 3] = dd === 1 ? 128 : 56; });
    } } catch (e7) { fail('glow1227', e7); } }
    o2.putImageData(im, 0, 0);
    const hc = head.reduce((a2, q) => [a2[0] + q[0], a2[1] + q[1]], [0, 0]).map(v => v / head.length);
    let bt = shaft[0], bd = -1; for (const q of shaft) { const dd = (q[0] - hc[0]) ** 2 + (q[1] - hc[1]) ** 2; if (dd > bd) { bd = dd; bt = q; } }   // butt = shaft end farthest from the head
    // classic lobby sticks stand upright: the source direction is exactly up when the shaft is one straight column, and
    // the butt is a pixel corner, so an upright target (D-pole) is a 1:1 copy of the sprite (no resampling at all)
    let sx0 = 1e9, sx1 = -1; for (const q of shaft) { sx0 = Math.min(sx0, q[0]); sx1 = Math.max(sx1, q[0]); }
    const vert = sx1 - sx0 <= 7, vup = hc[1] < bt[1];
    const b = vert ? [sx0, vup ? bt[1] + 1 : bt[1]] : [bt[0] + .5, bt[1] + .5], L = Math.hypot(hc[0] - b[0], hc[1] - b[1]) || 1, ux = vert ? 0 : (hc[0] - b[0]) / L, uy = vert ? (vup ? -1 : 1) : (hc[1] - b[1]) / L;
    let th = 1e9, tip = 0; for (const q of head) th = Math.min(th, (q[0] + .5 - b[0]) * ux + (q[1] + .5 - b[1]) * uy);
    for (const q of pts) tip = Math.max(tip, (q[0] + .5 - b[0]) * ux + (q[1] + .5 - b[1]) * uy);
    // 1-px / 2-px checker meshes (goalie heads): colour pairs that alternate on a diagonal grid; a turned head keeps a crisp
    // checker (picked by output parity) instead of breaking into noise
    const pairs = new Map, D = im.data, at = (x2, y2) => { if (x2 < 0 || y2 < 0 || x2 >= W2 || y2 >= H2) return 0; const i = (y2 * W2 + x2) * 4; return D[i + 3] ? ((D[i] << 16) | (D[i + 1] << 8) | D[i + 2]) + 1 : 0; };
    let chk = null;
    for (const s2 of [1, 2]) {
     const cnt = new Map;
     for (const q of head) { const a2 = at(q[0], q[1]), b2 = at(q[0] + s2, q[1]); if (!a2 || !b2 || a2 === b2) continue; if (at(q[0] + s2, q[1] + s2) === a2 && at(q[0], q[1] + s2) === b2 && (s2 === 1 || at(q[0] + 1, q[1]) === a2)) { const k2 = a2 < b2 ? a2 + ',' + b2 : b2 + ',' + a2; cnt.set(k2, (cnt.get(k2) || 0) + 1); } }
     let best = null, bn = 0; cnt.forEach((v, k2) => { if (v > bn) { bn = v; best = k2; } });
     if (best && bn >= 12) { const [a2, b2] = best.split(',').map(Number); chk = { s: s2, a: a2 - 1, b: b2 - 1 }; break; }
    }
    let bad = 0; for (let q = 0; q < W2 * H2; q++) { const i = q * 4; if (d[i + 3] && keepM[q] !== 1 && !stickCol(i)) bad++; }
    r = { bad: bad, dropped: dropped, c: out, a: im.data, b: b, u: [ux, uy], throat: th, tip: tip + .5, name: name, len: tip + .5, chk: chk, hw: 0, sw: vert ? sx1 - sx0 + 1 : 2, gs: /^stick_gsc_/.test(sid || '') ? 'gs' : sid === 'stick_x664excal' && !Wn.__rl_no1224exc ? 'exc' : flameOf(sid) ? 'fl' : '', flame: flameOf(sid), glow: (() => { try { const sp = sid && V17.stickPal16 && V17.stickPal16(sid); return sp && sp.glow || null; } catch (e) { return null; } })() };
    let v0 = 1e9, v1 = -1e9; for (const q of head) { const v = (q[0] + .5 - b[0]) * -uy + (q[1] + .5 - b[1]) * ux; v0 = Math.min(v0, v); v1 = Math.max(v1, v); } r.hw = v1 - v0 + 1;
   }
   cstk.set(key, r); if (cstk.size > 40) cstk.delete(cstk.keys().next().value);
   if (rest && r) { stableS.set(skey, r); if (stableS.size > 40) stableS.delete(stableS.keys().next().value); }
   return r;
  } catch (e) { fail('cstick', e); return null; } finally { Wn.__v17hp = hp0; }
 }
 // one resample pass: the stick laid along ang (screen radians) from its butt, its tip at tipLen (source px); the shaft
 // between butt and throat is stretched / squeezed, the head is copied as drawn. Majority of 6x6 samples per pixel.
 const rots = new WeakMap;   // Dec 26 (Charlie: 'my game keeps crashing back to the loading screen, mostly looking through public profiles'):
 // every stick of every profile kept up to 8 turned pictures, each with an 8x copy (~3 MB), and nothing was ever let go: 36 profiles
 // held ~1.2 GB and iOS closed the app. Now at most RMAX turned sticks are kept for the whole game, least used go first and their
 // pictures are emptied at once. Kill: __rl_no1226rot (old unlimited cache)
 const RALL = new Map, RMAX = 28; let rseq = 0;
 function rFree(r) { try { const u = r.c.__u8; if (u) { if (u.__gsc) { u.__gsc.width = u.__gsc.height = 0; u.__gsc = null; } u.width = u.height = 0; r.c.__u8 = null; } r.c.width = r.c.height = 0; r.a = null; r.__fl = null; } catch (e) {} }
 // RotSprite source: the stick's opaque box upscaled 8x with Scale2x (EPX) three times (keeps pixel-art shapes when turned)
 function up8(S) {
  if (S.up) return S.up;
  const sw = S.c.width, sh = S.c.height, a = S.a;
  let x0 = sw, y0 = sh, x1 = -1, y1 = -1;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (a[(y * sw + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(sw - 1, x1 + 1); y1 = Math.min(sh - 1, y1 + 1);
  let w = x1 - x0 + 1, h = y1 - y0 + 1, P = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * sw + x + x0) * 4; P[y * w + x] = a[i + 3] ? ((a[i] << 24 >>> 0) + (a[i + 1] << 16) + (a[i + 2] << 8) + a[i + 3]) >>> 0 : 0; }
  for (let pass = 0; pass < 3; pass++) {
   const W2 = w * 2, H2 = h * 2, Q = new Uint32Array(W2 * H2), at = (x, y) => P[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
   for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const E = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
    let e0 = E, e1 = E, e2 = E, e3 = E;
    if (A !== D && C !== B) { if (C === A) e0 = A; if (A === B) e1 = B; if (D === C) e2 = C; if (B === D) e3 = D; }
    const o = 2 * y * W2 + 2 * x; Q[o] = e0; Q[o + 1] = e1; Q[o + W2] = e2; Q[o + W2 + 1] = e3;
   }
   P = Q; w = W2; h = H2;
  }
  S.up = { P: P, w: w, h: h, x0: x0, y0: y0 };
  return S.up;
 }
 // the goalie head of the classic stick, exactly as drawn (no turning): the cut-out pixels past the throat
 function gkHeadOf(S) {
  if (S.gkh !== undefined) return S.gkh;
  let r = null;
  try {
   const sw = S.c.width, sh = S.c.height, a = S.a; let x0 = sw, y0 = sh, x1 = -1, y1 = -1;
   const inH = (x, y) => ((x + .5 - S.b[0]) * S.u[0] + (y + .5 - S.b[1]) * S.u[1]) >= S.throat - .5;
   for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (a[(y * sw + x) * 4 + 3] && inH(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
   if (x1 >= 0) {
    r = document.createElement('canvas'); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1;
    const x2 = r.getContext('2d'), im = x2.createImageData(r.width, r.height);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * sw + x) * 4; if (!a[i + 3] || !inH(x, y)) continue; const o = ((y - y0) * r.width + x - x0) * 4; im.data[o] = a[i]; im.data[o + 1] = a[i + 1]; im.data[o + 2] = a[i + 2]; im.data[o + 3] = a[i + 3]; }
    x2.putImageData(im, 0, 0);
   }
  } catch (e) { fail('gkhead', e); }
  S.gkh = r; return r;
 }
 // nearest-neighbour 8x copy (cached on the canvas): the sprite's design stays exact when it is drawn smoothly
 function up8c(c) { if (c.__u8) return c.__u8; const u = document.createElement('canvas'); u.width = c.width * 8; u.height = c.height * 8; const x = u.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, u.width, u.height); c.__u8 = u; return u; }
 function rotStick(S, ang, tipLen) {
  let tl = Math.max(S.throat + (S.tip - S.throat) + 2, tipLen || S.tip); tl = S.tip + Math.round(tl - S.tip);   // head shift = whole px
  const key = Math.round(ang * 200) + '|' + Math.round(tl * 2);
  let cache = rots.get(S); if (!cache) { cache = new Map; rots.set(S, cache); }
  let r = cache.get(key);
  if (r) { if (!Wn.__rl_no1226rot && r.__id) { RALL.delete(r.__id); RALL.set(r.__id, [cache, key, r]); } return r; }
  const sw = S.c.width, sh = S.c.height, sd = S.a, ux = S.u[0], uy = S.u[1], px0 = -uy, py0 = ux;
  const hl = S.tip - S.throat, thT = tl - hl, a0 = Math.atan2(S.u[1], S.u[0]);
  let rot = ang - a0; while (rot > Math.PI) rot -= 2 * Math.PI; while (rot < -Math.PI) rot += 2 * Math.PI;
  const turned = Math.abs(rot) > .02, ca = turned ? Math.cos(ang) : Math.round(Math.cos(ang) * 1e6) / 1e6, sa = turned ? Math.sin(ang) : Math.round(Math.sin(ang) * 1e6) / 1e6;
  const R = Math.ceil(tl + 12), W2 = R * 2, out = document.createElement('canvas'); out.width = out.height = W2;
  const ox = out.getContext('2d'), im = ox.createImageData(W2, W2), d = im.data, N = turned ? 8 : 6, U8 = turned ? up8(S) : null;
  for (let y = 0; y < W2; y++) for (let x = 0; x < W2; x++) {
   const cnt = new Map; let empty = 0;
   for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const qx = x + (i + .5) / N - R, qy = y + (j + .5) / N - R;
    let u = qx * ca + qy * sa; const v = -qx * sa + qy * ca;            // along / across the target line
    u = u > thT ? u - (thT - S.throat) : u * (S.throat / Math.max(1, thT));   // head as drawn, shaft resized
    const fx = S.b[0] + u * ux + v * px0, fy = S.b[1] + u * uy + v * py0;
    let vv;
    if (U8) { const X8 = Math.floor((fx - U8.x0) * 8), Y8 = Math.floor((fy - U8.y0) * 8); if (X8 < 0 || Y8 < 0 || X8 >= U8.w || Y8 >= U8.h) { empty++; continue; } vv = U8.P[Y8 * U8.w + X8]; if (!vv) { empty++; continue; } }
    else { const sx = Math.floor(fx), sy = Math.floor(fy); if (sx < 0 || sy < 0 || sx >= sw || sy >= sh) { empty++; continue; } const k = (sy * sw + sx) * 4; if (!sd[k + 3]) { empty++; continue; } vv = (sd[k] << 24 >>> 0) + (sd[k + 1] << 16) + (sd[k + 2] << 8) + sd[k + 3]; }
    cnt.set(vv, (cnt.get(vv) || 0) + 1);
   }
   if (empty * 2 >= N * N) continue;
   let best = 0, bn = -1; cnt.forEach((v, k) => { if (v > bn) { bn = v; best = k; } });
   const C = S.chk; if (C && turned) { const rgb = best >>> 8; if (rgb === C.a || rgb === C.b) best = (((Math.floor(x / C.s) + Math.floor(y / C.s)) & 1 ? C.b : C.a) << 8 | 255) >>> 0; }
   const o = (y * W2 + x) * 4; d[o] = best >>> 24; d[o + 1] = best >>> 16 & 255; d[o + 2] = best >>> 8 & 255; d[o + 3] = best & 255;
  }
  ox.putImageData(im, 0, 0);
  r = { c: out, b: [R, R], a: d, w: W2 };
  cache.set(key, r); if (cache.size > 8) { const k0 = cache.keys().next().value, r0 = cache.get(k0); cache.delete(k0); if (!Wn.__rl_no1226rot && r0) { RALL.delete(r0.__id); rFree(r0); } }
  if (!Wn.__rl_no1226rot) { r.__id = ++rseq; RALL.set(r.__id, [cache, key, r]); while (RALL.size > RMAX) { const [id, e] = RALL.entries().next().value; RALL.delete(id); if (e[0].get(e[1]) === e[2]) e[0].delete(e[1]); rFree(e[2]); } }
  return r;
 }
 const alphaOf = c => { if (!c.__al) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; c.__al = a; } return c.__al; };
 let lastSpecs = [], specT = 0;
 function grabSpecs() { if (specT) return; specT = setTimeout(() => { specT = 0; try { if (typeof uiSpecs !== 'undefined' && uiSpecs.length) lastSpecs = uiSpecs.slice(); } catch (e) {} }, 0); }
 function uiRects(side, cx) {
  const out = [];
  grabSpecs();
  try {
   const seen = new Set;
   for (const u of (uiSpecs || []).concat(lastSpecs)) {
    const sk = [u.label, Math.round(u.x), Math.round(u.y), Math.round(u.w), Math.round(u.h)].join(); if (seen.has(sk)) continue; seen.add(sk);
    const lab = String(u.label || '');
    if (!(u.w > 0 && u.h > 0) || /^(LOBBY PLAYER|VS PLAYER)/.test(lab) || u.w > W * .55 || u.h > H * .6) continue;
    out.push({ x: u.x - 1, y: u.y - 1, w: u.w + 2, h: u.h + 2 });
   }
  } catch (e) {}
  // the top bar + the uniform name plate over the hero (lobby) / the team label plates (VS)
  out.push({ x: 0, y: -40, w: W, h: 40 + (side ? 54 : 30) });   // VS: team / label / uniform plates reach y ~ 53
  return out;
 }
 // fix5 (Charlie: the player blends into lockers of his own uniform colour, worst on orange): with PRO on, the lobby room
 // uses the team's existing locker set (team colour 1 / colour 2) that contrasts most with the
 // kit he is wearing. Kill: window.__rl_nopro_room
 function contrastKit(kit) {
  if (!kit || !kit.jersey) return kit;
  const J = hx(kit.jersey), Jl = lumA(J), [Jh, Js] = rgb2hsl(J), c = [];
  let t = null; try { const tid = typeof lobbyTeam === 'function' ? lobbyTeam() : null; t = tid && typeof T === 'function' ? T(tid) : null; } catch (e) {}
  const c1 = t && t.c1 || kit.jersey, c2 = t && t.c2 || kit.trim;
  c.push({ jersey: c1, trim: c2 }, { jersey: c2, trim: c1 });   // the team's own locker sets (white lockers hid the silver / white stick heads)
  let best = null, bs = -1;
  for (const k of c) {
   if (!k.jersey || !/^#[0-9a-f]{6}$/i.test(k.jersey)) continue;
   const C = hx(k.jersey), [h, s2] = rgb2hsl(C), dh = Math.min(Math.abs(h - Jh), 1 - Math.abs(h - Jh)) * 2;
   const sc = Math.abs(lumA(C) - Jl) / 255 + .45 * dh * Math.min(s2, Js);
   if (sc > bs) { bs = sc; best = k; }
  }
  return best ? Object.assign({}, kit, best) : kit;
 }
 function hookRoom() {
  const R0 = Wn.lobbyRoom;
  if (typeof R0 !== 'function' || R0.__p730) return;
  const R1 = function (L, kit, locked, t) {
   if (!on() || locked || Wn.__rl_nopro_room || !kit) return R0.apply(this, arguments);
   let k2 = kit; try { k2 = contrastKit(kit); } catch (e) { fail('room', e); }
   return R0.call(this, L, k2, locked, t);
  };
  for (const q in R0) try { R1[q] = R0[q]; } catch (e) {}
  R1.__p730 = 1; Wn.lobbyRoom = R1;
 }

 // ---------- lobby / VS / bench ----------
 // hand, fist cell size and shoe line in texture px (432 px art); FIST = closed glove round the shaft (approved Dec 24)
 const FIST0 = ['..ooooooooo...', '.oWWWWWWWWgo..', 'oWWWWWWWWWWgo.', 'oWWWWWWWWWWggo', 'oddddddddddWgo', 'oWWWWWWWWWodgo', 'oWgWWWWWWgodgo', 'oddddddddddWgo', 'oWWWWWWWWWodgo', 'oWgWWWWWWgodgo', '.oddddddddddgo', '.oWWWWWWWWodgo', '.oggWWWWWgogo.', '..ooooooooooo.'];
 // Dec 24 (Charlie: 'the hand holding the stick looks backwards - I can't see a thumb'): the thumb now wraps over the top of the
 // shaft toward his body, its tip with a nail, the fingers curl under it. Kill: __rl_no1224thumb
 const FIST1 = ['.ooooooo......', 'oWWWWWWWoooo..', 'oWnWWWWWWWWgo.', 'oWWWWWWWWWWggo', '.ogggggddWWWgo', '.ooooooooddWgo', 'oWWWWWWWWWodgo', 'oddddddddddWgo', 'oWWWWWWWWWodgo', 'oWgWWWWWWgodgo', '.oddddddddddgo', '.oWWWWWWWWodgo', '.oggWWWWWgogo.', '..ooooooooooo.'];

 const HOLD = {"field_front": {"hand": [246.7, 325.5], "u": 3.43, "helm": 176.0}, "box_front": {"hand": [247.2, 329], "u": 3.34, "helm": 163.0}, "fieldg_front": {"hand": [246.7, 325.5], "u": 3.43, "helm": 176.0}, "boxg_front_body": {"b": [309.65, 220.59], "t": [138.68, 358.59], "helm": 128.0}, "sit_field_body": {"b": [122.3, 418.39], "t": [247.55, 127.63], "helm": 140.0}, "sit_box_body": {"b": [129.01, 418.35], "t": [246.56, 105.7], "helm": 129.0}};
 function figOf(nm) { return nm === 'fieldpole' || nm === 'field' ? 'field_front' : nm === 'fieldg' ? 'fieldg_front' : nm === 'box' ? 'box_front' : nm === 'boxg' ? 'boxg_front_body' : nm === 'sitbox' ? 'sit_box_body' : 'sit_field_body'; }
 // Dec 24 (Charlie: 'Goodstick doesn't have its shine anymore'): the new lobby stick is an image, so v559's sprite shine never
 // reached it. Same look and clock as v559: a white band with gold edges sweeps head -> butt every 1.8 s, then a sparkle. Kill: __rl_no730gs
 // the stick image itself carries the light (a 2nd image drawn over the stick here gets dropped by older drawImage hooks)
 // the Spooky stick's green flame (its old look: a soft halo, flames flickering on the head in 3 steps). Kill: __rl_no1224flame
 function flameOf(sid) { try { const it = !Wn.__rl_no1224flame && sid && V17.BY[sid]; return it && it.flame && !(V17.stickPal16(sid) || {}).lit609 ? it.flame : null; } catch (e) { return null; } }
 function flameStick(U8, R0, col) {
  const ph = Math.floor(performance.now() / 150) % 6; if (U8.__gsk === 'f' + ph) return U8.__gsc; const W = R0.c.width, H = R0.c.height; let E = R0.__fl;
  if (!E) { const d = R0.c.getContext('2d').getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 40, th = R0.b[0] + (R0.th || 0); E = []; let mx = 0; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (on(x, y)) mx = x; for (let x = Math.max(0, mx - 16); x <= mx + 1; x++) for (let y = 0; y < H; y++) if (!on(x, y) && (on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) E.push(x, y, on(x - 1, y) ? 1 : 0); R0.__fl = E; }
  const c = U8.__gsc || (U8.__gsc = document.createElement('canvas')); if (c.width !== U8.width) { c.width = U8.width; c.height = U8.height; } const x = c.getContext('2d'), k = U8.width / W; x.clearRect(0, 0, c.width, c.height); x.drawImage(U8, 0, 0);
  for (let i = 0; i < E.length; i += 3) { const a = E[i], b = E[i + 1], z = (a * 7 + b * 13 + ph * 5) % 6; if (z > 3) continue; x.fillStyle = z < 1 ? '#d6ffd0' : col; x.globalAlpha = z < 1 ? .95 : z < 3 ? .8 : .5; x.fillRect(a * k, b * k, k, k); if (E[i + 2] && z < 2) { x.globalAlpha = .55; x.fillStyle = col; x.fillRect((a + 1) * k, b * k, k, k); if (!z) x.fillRect((a + 2) * k, b * k, k, k); } }
  x.globalAlpha = 1; U8.__gsk = 'f' + ph; return c;
 }
 function gsStick(U8, R0, len, S0, only) {   // only: the light alone (drawn again over tape)
  try {
   if (S0 === 'fl') return U8;
   if (Wn.__rl_no730gs || Wn.__rl_no559gs) return U8;
   const ex = S0 === 'exc', S9 = Wn.GS559 || {}, PER = ex ? 1.6 : S9.PER || 1.8, SW = S9.SW || .55, ph = Wn.__gs730ph != null ? Wn.__gs730ph : (performance.now() / 1000) % PER; if (ph > SW + .12 && !ex) return U8;   // Excalibur: white shine + lightning sparks (its old lobby look)
   const sl = ex ? Math.floor(performance.now() / 120) % 24 : 0, st = (ph > SW ? 'tip' : Math.round(ph / SW * 30)) + (ex ? 'x' + sl : ''), M = { set: (k2, v) => { U8.__gsk = k2; } , size: 0 }; const CK = only ? '__gso' : '__gsc', KK = only ? '__gsok' : '__gsk'; M.set = k2 => { U8[KK] = k2; }; let c = U8[KK] === st ? U8[CK] : null; if (c) return c;   // one picture per stick, redrawn when the light moves (no pile of big canvases)
   let P = R0.__px; if (!P) { P = []; const q = R0.c, d = q.getContext('2d').getImageData(0, 0, q.width, q.height).data; for (let y = 0; y < q.height; y++) for (let x = 0; x < q.width; x++) if (d[(y * q.width + x) * 4 + 3] > 40) P.push(x, y); R0.__px = P; }
   c = U8[CK] || (U8[CK] = document.createElement('canvas')); if (c.width !== U8.width) { c.width = U8.width; c.height = U8.height; } const x = c.getContext('2d'), k = U8.width / R0.c.width, bx = R0.b[0]; x.clearRect(0, 0, c.width, c.height); if (!only) x.drawImage(U8, 0, 0);
   if (ex) {   // sparks: 2-3 short bolts hugging the blade, a new set every 0.12 s
    let r = sl * 9301 + 49297; const rn = () => (r = (r * 9301 + 49297) % 233280) / 233280, up = []; for (let i = 0; i < P.length; i += 2) if (P[i] - bx > len * .3) up.push(i);
    for (let b = 0; b < 2 + (rn() < .5 ? 1 : 0) && up.length; b++) { const i = up[Math.floor(rn() * up.length)]; let qx = P[i], qy = P[i + 1] - 1; x.fillStyle = ['#96ebff', '#ffffff', '#6ed2ff'][Math.floor(rn() * 3)]; for (let n = 0; n < 4; n++) { x.fillRect(qx * k, qy * k, k, k); qx += rn() < .5 ? 1 : 2; qy -= rn() < .67 ? 1 : 0; } }
   }
   if (ph > SW) { if (ex) { M.set(st, c); return c; } }
   if (st.toString().indexOf('tip') !== 0) {
    const ctr = len + 2 - (len + 4) * (parseInt(st) / 30);
    for (let pass = 0; pass < 2; pass++) { x.fillStyle = pass ? (ex ? '#dff6ff' : '#ffe14d') : '#ffffff'; for (let i = 0; i < P.length; i += 2) { const d = Math.abs(P[i] + .5 - bx - ctr); if (d > 3) continue; if ((d <= 1.5) === !!pass) continue; x.fillRect(P[i] * k, P[i + 1] * k, k, k); } }
   } else {
    let tx = -1, ty = 0; for (let i = 0; i < P.length; i += 2) if (P[i] > tx) { tx = P[i]; ty = P[i + 1]; }
    x.fillStyle = '#ffe14d'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) x.fillRect((tx + a) * k, (ty + b) * k, k, k); x.fillStyle = '#ffffff'; x.fillRect(tx * k, ty * k, k, k);
   }
   M.set(st, c); return c;
  } catch (e) { fail('gs730', e); return U8; }
 }
 // Dec 24 (Charlie: 'tape is really blocky on goalie shafts, it should be the size of the shaft'): the tape is as wide as the shaft
 // really is in the picture (it used the widest spot, so a leaning goalie shaft got tape twice as thick). -> [top, width] in stick px. Kill: __rl_no1224tpw
 // Dec 25 (Charlie: 'tape is a lot bigger on glow sticks and cyclones, it counts the glow as the shaft'): only solid shaft pixels
 // count, the see-through glow around a glow / cyclone / flame stick doesn't. Kill: __rl_no1225tpg
 function shaftBand(R0, S, n) {
  const sw = S.sw || 2; if (Wn.__rl_no1224tpw) return [0 + (S.sw ? 0 : -1), sw]; if (R0.__bd) return R0.__bd;
  const W = R0.w, d = R0.a, x0 = Math.round(R0.b[0]), y0 = Math.round(R0.b[1]), m = new Map; let best = null, bn = 0;
  for (let x = x0 + 1; x < x0 + Math.max(4, n); x++) { let a = -1, b = -1; for (let y = y0 - 9; y <= y0 + 9; y++) if (d[(y * W + x) * 4 + 3] > (Wn.__rl_no1225tpg ? 40 : 200)) { if (a < 0) a = y; b = y; } if (a < 0) continue; const k = a + ',' + b, c = (m.get(k) || 0) + 1; m.set(k, c); if (c > bn) { bn = c; best = [a - R0.b[1], b - a + 1]; } }
  return (R0.__bd = best || [S.sw ? 0 : -1, sw]);
 }
 function stickAt(gx, S, b, t, sc, gkHead, tape) {   // the equipped stick as an image from b to t (device px), sc = device px per sprite px
  const ang = Math.atan2(t[1] - b[1], t[0] - b[0]), len = Math.hypot(t[0] - b[0], t[1] - b[1]) / sc, hc = gkHead ? gkHeadOf(S) : null, R0 = rotStick(S, 0, hc ? len + (S.tip - S.throat) : len), U8 = up8c(R0.c); let head = null;
  gx.save();
  if (hc) { const hw = hc.width * sc, hh = hc.height * sc; head = [t[0] - hw / 2, t[1] - hh / 2, hw, hh]; gx.beginPath(); gx.rect(-9999, -9999, 99999, 99999); gx.rect(head[0] + sc, head[1] + sc, hw - 2 * sc, hh - 2 * sc); gx.clip('evenodd'); }
  gx.imageSmoothingEnabled = true; gx.imageSmoothingQuality = 'high'; gx.translate(b[0], b[1]); gx.rotate(ang);
  gx.beginPath(); gx.rect(0, -9999, hc && !Wn.__rl_no1224bxg2 ? Math.max(0, len * sc - Math.min(hc.width, hc.height) * sc * .3) : 99999, 19998); gx.clip();   // Dec 24 (Charlie: 'two sticks on goalie'): with a goalie head the shaft stops inside it - the stick's own head never shows
  const gsT = !!(tape && S.gs && S.gs !== 'fl' && !Wn.__rl_no1224gst), U9 = S.flame ? flameStick(U8, R0, S.flame) : S.gs && !gsT ? gsStick(U8, R0, len, S.gs) : U8;   // Dec 24 (Charlie: 'good stick tape stopped the shine'): with tape the light goes on after the tape
  if ((S.glow || S.flame) && !Wn.__rl_no1224glow) { gx.shadowColor = S.glow || S.flame; gx.shadowBlur = Math.max(4, sc * 2.2); }   // Dec 24 (Charlie: 'the glow is off on the head'): an even glow all round the stick
  gx.drawImage(U9, 0, 0, U8.width, U8.height, -R0.b[0] * sc, -R0.b[1] * sc - (S.sw ? S.sw * sc / 2 : 0), R0.w * sc, R0.w * sc);
  if (S.glow || S.flame) { gx.shadowBlur = 0; gx.shadowColor = 'rgba(0,0,0,0)'; }
  if (tape) {   // wraps: every 4th row a shade darker, the left half in shadow (as approved)
   const n = Math.round(len / 3), BD = shaftBand(R0, S, n), w = BD[1] * sc, y0 = BD[0] * sc - (S.sw ? S.sw * sc / 2 : 0), tc = hx(tape.col), lt = lumA(tc) > 187; for (let i = 0; i < n; i++) { let c = tape.candy && Math.floor(i / 3) % 2 ? [244, 244, 244] : tc, k = tape.candy ? 1 : i % 4 === 3 ? .86 : 1; if (!tape.candy && lumA(tc) < 40 && i % 4 === 3) { c = [58, 60, 68]; k = 1; } for (const h of [0, 1]) { gx.fillStyle = 'rgb(' + c.map(v => Math.round(v * k * (h ? 1 : .82))).join() + ')'; gx.fillRect(i * sc, y0 + h * w / 2, sc + .6, w / 2 + (h ? 0 : .5)); } }
  }
  if (gsT) { const L9 = gsStick(U8, R0, len, S.gs, true); if (L9 !== U8) gx.drawImage(L9, 0, 0, U8.width, U8.height, -R0.b[0] * sc, -R0.b[1] * sc - (S.sw ? S.sw * sc / 2 : 0), R0.w * sc, R0.w * sc); }
  gx.restore();
  if (head) { gx.save(); gx.imageSmoothingEnabled = true; gx.imageSmoothingQuality = 'high'; gx.drawImage(up8c(hc), 0, 0, hc.width * 8, hc.height * 8, head[0], head[1], head[2], head[3]); gx.restore(); }
  return head ? () => { gx.save(); gx.imageSmoothingEnabled = true; gx.imageSmoothingQuality = 'high'; gx.drawImage(up8c(hc), 0, 0, hc.width * 8, hc.height * 8, head[0], head[1], head[2], head[3]); gx.restore(); } : null;
 }
 const occC = new Map;
 function occOf(F) { let c = occC.get(F.c); if (c) return c; const t = F.t; c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const x = c.getContext('2d'), I = F.c.getContext('2d').getImageData(0, 0, F.w, F.h); for (let i = 0; i < t.oc.length; i++) if (!t.oc[i]) I.data[i * 4 + 3] = 0; x.putImageData(I, 0, 0); occC.set(F.c, c); if (occC.size > 20) occC.delete(occC.keys().next().value); return c; }
 // the small moves in the lobby: he breathes (down and up, feet planted), blinks (quick, not often), box players flip the
 // cage up every once in a while, and the stick tips a little. seed = one number per man, so they are never in step
 const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
 function idleMoves(seed, box) {
  if (Wn.__rl_no740idle) return null; if (Wn.__an740) return Wn.__an740;
  const t = performance.now() / 1000 + seed * 3.7, o = { dn: 7 * (.5 - .5 * Math.cos(t * 2.1)), blink: false, cage: 0, sway: 0 };
  const P = 5.6, n = Math.floor(t / P), u = t - n * P, b0 = .5 + rnd(n, seed) * (P - 1.2); o.blink = u > b0 && u < b0 + .12 || rnd(n, seed + 9) < .16 && u > b0 + .24 && u < b0 + .35;
  if (box) { const Q = 15, m = Math.floor(t / Q), w = t - m * Q - (3 + rnd(m, seed + 3) * 8); if (rnd(m, seed + 5) < .8 && w > 0 && w < 2.2) { const k = w < .24 ? w / .06 : w > 1.96 ? (2.2 - w) / .06 : 4; o.cage = Math.max(1, Math.min(4, 1 + Math.floor(k))); o.blink = false; } }
  const R = 9.5, r = Math.floor(t / R), s = t - r * R - (1 + rnd(r, seed + 7) * 6); if (s > 0 && s < 1.5) o.sway = Math.sin(s / 1.5 * Math.PI * 2) * Math.sin(s / 1.5 * Math.PI) * .10;
  return o;
 }
 const splitC = new WeakMap;
 function splitOf(F) {   // his planted legs and everything above them (shorts, body, hands, head)
  let r = splitC.get(F.c); if (r) return r;
  const w = F.w, h = F.h, I = F.c.getContext('2d').getImageData(0, 0, w, h), D = I.data, hem = Math.max(1, F.g.hem + 5), at = new Uint8Array(w * h), st = [];
  for (let y = F.bot - 12; y < F.bot; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (y >= hem && D[i * 4 + 3] && !at[i]) { at[i] = 1; st.push(i); } }
  while (st.length) { const i = st.pop(), x = i % w, y = i / w | 0; for (const q of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > hem ? i - w : -1, y < h - 1 ? i + w : -1]) if (q >= 0 && !at[q] && D[q * 4 + 3]) { at[q] = 1; st.push(q); } }
  const mk = keep => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), J = x.createImageData(w, h); J.data.set(D); for (let i = 0; i < at.length; i++) if (!!at[i] !== keep) J.data[i * 4 + 3] = 0; x.putImageData(J, 0, 0); return c; };
  r = { lo: mk(true), up: mk(false) }; splitC.set(F.c, r); return r;
 }
 // a whole figure with his stick: feet at logical (cx, feetY), A = logical px per texture px
 // Dec 24 (Charlie: 'space effect not moving on uniform'): the galaxy kit's stars twinkle again - 4 sets of stars take turns
 const TW = new WeakMap;
 function twinkle(F) {
  let L = TW.get(F.c);
  if (!L) {
   L = []; const t = F.t, d = F.c.getContext('2d').getImageData(0, 0, F.w, F.h).data, P = [[], [], [], []];
   for (let q = 0; q < F.w * F.h; q++) { const k = t.cls[q]; if (k !== 2 && k !== 4) continue; const i = q * 4; if (!d[i + 3]) continue; if (d[i] + d[i + 1] + d[i + 2] > 430 && d[i + 2] > 150) { const h = (Math.imul(((q / F.w) / 6 | 0) * 73 + ((q % F.w) / 6 | 0) * 151, 2654435761) >>> 0) % 4; P[h].push(q); } }
   for (let s = 0; s < 4; s++) { const c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const x = c.getContext('2d'), I = x.createImageData(F.w, F.h), D = I.data;
    for (const q of P[s]) { const i = q * 4; D[i] = D[i + 1] = D[i + 2] = 255; D[i + 3] = 255; for (const o of [-1, 1, -F.w, F.w]) { const j = (q + o) * 4; if (j >= 0 && j < D.length && !D[j + 3]) { D[j] = 200; D[j + 1] = 190; D[j + 2] = 255; D[j + 3] = 150; } } }
    for (const q of P[(s + 2) % 4]) { const i = q * 4; D[i] = 40; D[i + 1] = 24; D[i + 2] = 96; D[i + 3] = 170; }   // the opposite set fades out
    x.putImageData(I, 0, 0); L.push(c); }
   TW.set(F.c, L);
  }
  return L[Math.floor(performance.now() / 260) % 4];
 }
 // Dec 24: the BAGGATWAAN GLOW (award winners) drew a gold ring round the classic sprite's shape and got lost on the new models:
 // a gold ring in two tones round his own outline, breathing like the old one. Kill: __rl_no1224tew
 const glowPid = pid => { try { return !Wn.__rl_no1224tew && !!pid && !!Wn.HON25 && HON25.glowOn(pid); } catch (e) { return false; } };
 const goldA = () => .82 + .18 * Math.sin(performance.now() / 1000 * 4.2);
 function aura(c, p) {   // the picture grown by 2p (orange) and p (yellow); 2p px of room all round
  const o = document.createElement('canvas'), q = document.createElement('canvas'); o.width = q.width = c.width + 4 * p; o.height = q.height = c.height + 4 * p; const x = o.getContext('2d'), y = q.getContext('2d');
  for (const [r, col, al] of [[2 * p, '#ffa800', .6], [p, '#ffe25a', 1]]) { y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, q.width, q.height); for (let i = 0; i < 16; i++) y.drawImage(c, 2 * p + Math.round(r * Math.cos(i * Math.PI / 8)), 2 * p + Math.round(r * Math.sin(i * Math.PI / 8))); y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, q.width, q.height); if (r > p) { x.globalAlpha = al; x.drawImage(q, 0, 0); x.globalAlpha = 1; } else x.drawImage(q, 0, 0); }
  return o;
 }
 function drawHero(gx, nm, Lk, cx, feetY, A, S, mirror, alpha, o) {
  o = o || {}; const fn = o.fig || figOf(nm), H = HOLD[fn], hold = S && H && H.hand && !(nm === 'boxg' && !Wn.__rl_no1224bxg2), an = o.an || null, ex = [hold ? 'hold' : '', an && an.blink ? 'lb_blink' : '', an && an.cage && !(Lk.hb && Lk.hb.b) && !Lk.it.includes('shell_chrome') ? 'lb_cage' + an.cage : ''].filter(q => q && CH().has2(q, fn)).sort((p, q) => /blink/.test(p) - /blink/.test(q)), F = CH().figure(fn, Lk, ex.join('+')); if (!F) return null;
  const T = gx.getTransform(), ds = T.a * A, mid = F.ml + (F.w - 2 * F.ml) / 2, left = T.a * cx + T.e - (mirror ? F.w - mid : mid) * ds, top = T.d * feetY + T.f - F.g0 * ds;
  const X = q => mirror ? left + (F.w - q - F.ml) * ds : left + (q + F.ml) * ds, dn = an ? Math.round(an.dn * ds) : 0, Y = q => top + (q + F.mt) * ds + dn;
  gx.save();
  try {
   gx.setTransform(1, 0, 0, 1, 0, 0); if (alpha != null) gx.globalAlpha *= alpha;
   const img = (c, oy) => { gx.save(); gx.imageSmoothingEnabled = true; gx.imageSmoothingQuality = 'high'; if (mirror) { gx.translate(left + F.w * ds, top + (oy || 0)); gx.scale(-1, 1); gx.drawImage(c, 0, 0, F.w * ds, F.h * ds); } else gx.drawImage(c, left, top + (oy || 0), F.w * ds, F.h * ds); gx.restore(); };
   const SR = o.refS || S, gkS = nm === 'fieldg' || nm === 'boxg', sit = /^sit/.test(nm); let sc = 0;
   if (S) sc = (nm === 'boxg' ? .88 * H.helm / ((gkHeadOf(SR) || { width: 22 }).width) : (sit ? .40 : gkS ? .62 : .5) * H.helm / (SR.hw || 10)) * ds;
   if (S && sit) stickAt(gx, S, [X(H.b[0]), Y(H.b[1])], [X(H.t[0]), Y(H.t[1])], sc);
   if (o.tew) { const p = 5, z = F.au || (F.au = aura(F.c, p)), w = F.w * ds, h = F.h * ds, kx = w / F.c.width, ky = h / F.c.height; gx.save(); gx.globalAlpha *= goldA(); gx.imageSmoothingEnabled = true; if (mirror) { gx.translate(left + w, top + dn); gx.scale(-1, 1); gx.drawImage(z, -2 * p * kx, -2 * p * ky, z.width * kx, z.height * ky); } else gx.drawImage(z, left - 2 * p * kx, top + dn - 2 * p * ky, z.width * kx, z.height * ky); gx.restore(); }
   if (dn) { const q = splitOf(F); img(q.lo); img(q.up, dn); } else img(F.c); if (F.sm) { const z = shineOf(F.sm, seedOf(Lk), 0, true); if (z) img(z, dn); } if (Lk.sp === 'VTSF_1' && !Wn.__rl_no1224gal) { const z = twinkle(F); if (z) img(z, dn); }
   if (S && nm === 'boxg') { const hd = stickAt(gx, S, [X(H.b[0]), Y(H.b[1])], [X(H.t[0]), Y(H.t[1])], sc, true, o.tape); img(occOf(F), dn); if (hd && !Wn.__rl_no1224bxg2) hd(); }   // Dec 24: the big head stands in front of his pads
   if (hold) {
    const [hx0, hy0] = H.hand, pole = nm === 'fieldpole', ang = (pole ? 0 : gkS ? 9 : 11) * Math.PI / 180 + (an ? an.sway * (pole ? .5 : 1) : 0), dn = pole ? 432 - hy0 - 2 : .135 * 432, len = (pole ? 1.42 : .97) * 432; let ux = Math.sin(ang), uy = -Math.cos(ang), up = len - dn / Math.cos(ang);
    let tp = [X(hx0 + ux * up), Y(hy0 + uy * up)]; const bt = [X(hx0 - ux * dn), Y(hy0 - uy * dn)];
    // the head stays under the top bar and clear of the buttons: it slides down its own line
    if (o.rects) { const hr = (S.hw || 10) * sc * .55, clear = (x, y) => o.rects.every(R => { const rx = T.a * R.x + T.e, ry = T.d * R.y + T.f, rw = T.a * R.w, rh = T.d * R.h; return x + hr < rx || x - hr > rx + rw || y + hr * 1.6 < ry || y > ry + rh; }); let q = 0; while (q++ < 46 && !clear(tp[0], tp[1])) tp = [bt[0] + (tp[0] - bt[0]) * .98, bt[1] + (tp[1] - bt[1]) * .98]; }
    stickAt(gx, S, bt, tp, sc, false, o.tape);
    const t = F.t, gy = Math.round(hy0 + F.mt), gx0 = Math.round(hx0 + F.ml), q = []; for (let b = -14; b <= 4; b++) for (let a = -9; a <= 12; a++) { const i = ((gy + b) * t.w + gx0 + a) * 4; if (t.px[i + 3] && Math.max(t.px[i], t.px[i + 1], t.px[i + 2]) > 90) q.push([t.px[i], t.px[i + 1], t.px[i + 2]]); }
    q.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); const Wc = q.length ? q[q.length >> 1] : [240, 240, 240], cs = k => 'rgb(' + Wc.map(v => Math.round(v * k)).join() + ')', pal = { W: cs(1), g: cs(.86), d: cs(.6), n: cs(.74), o: '#08090c' }, u = H.u * ds, w = 14 * u, h = 14 * u, fx = X(hx0) - w / 2, fy = Y(hy0) - h / 2;
    (Wn.__rl_no1224thumb ? FIST0 : FIST1).forEach((row, y) => { for (let x = 0; x < row.length; x++) { const ch = mirror ? row[row.length - 1 - x] : row[x]; if (ch === '.') continue; const x0 = Math.round(fx + x * u), y0 = Math.round(fy + y * u); gx.fillStyle = pal[ch]; gx.fillRect(x0, y0, Math.round(fx + (x + 1) * u) - x0, Math.round(fy + (y + 1) * u) - y0); } });
   }
   return { left: left, top: top, ds: ds, dn: dn / T.d };
  } finally { gx.restore(); }
 }
 // Dec 24 (Charlie: 'the coach looks small for a second, or stays small'): the coach / crew stop took the size of whichever player
 // was drawn last (none, a goalie, a box player...). Now: the size a field player gets on that spot, the same every time. Kill: __rl_no1224stop
 function stopA(x, feetY, k) {
  try {
   if (Wn.__rl_no1224stop) return 0; const fy = feetY + 3, base = 30.5 * k / 432, R = uiRects(false, x); let A = fitFig('field', x, fy, false, R, base * .6, base * 1.62);
   for (const d2 of [3, -3, 6, -6, 9, -9]) A = Math.max(A, fitFig('field', x + d2, fy, false, R, base * .6, base * 1.62));
   const F = CH().figure('field_front', CH().look({ jersey: '#808080', trim: '#ffffff', helm: '#808080' }, 0, null, {})); if (F) A = Math.min(A, (fy - 32) / (F.g0 - F.top)); return A;
  } catch (e) { fail('stopA', e); return 0; }
 }
 const fits = new Map;
 function fitFig(nm, cx, feetY, mirror, rects, lo, hi) {   // biggest size whose body touches no button
  const F = CH().figure(figOf(nm), CH().look({ jersey: '#808080', trim: '#ffffff', helm: '#808080' }, 0, null, {})), key = nm + '|' + cx + '|' + feetY + '|' + (mirror ? 1 : 0) + '|' + lo + '|' + rects.map(r => [r.x, r.y, r.w, r.h].map(Math.round).join()).join(';');
  let v = fits.get(key); if (v != null) return v;
  const a = alphaOf(F.c), mid = F.w / 2, ok = A => { const left = cx - mid * A, top = feetY - F.g0 * A; for (const R of rects) for (let y = Math.floor(R.y); y < R.y + R.h; y += .5) for (let x = Math.floor(R.x); x < R.x + R.w; x += .5) { let qx = (x - left) / A, qy = (y - top) / A; if (mirror) qx = F.w - qx; if (qx >= 0 && qy >= 0 && qx < F.w && qy < F.h && a[(qy | 0) * F.w + (qx | 0)] > 40) return false; } return true; };
  if (!ok(lo)) v = lo; else if (ok(hi)) v = hi; else { let x = lo, y = hi; for (let i = 0; i < 12; i++) { const q = (x + y) / 2; if (ok(q)) x = q; else y = q; } v = x; }
  fits.set(key, v); if (fits.size > 80) fits.delete(fits.keys().next().value); return v;
 }
 function injured(pid) { try { let j = pid && typeof injOf17 === 'function' ? injOf17(pid) : null; if (!j && lobbyBox()) { const B = LS.get('box602season', null); j = B && B.inj && B.inj[pid] && B.inj[pid].g > 0 ? B.inj[pid] : null; } if (!j) return null; const k = injKind17(j.what); return k === 'bootc' ? 'boot' : k; } catch (e) { return null; } }
 function hookLobby() {
  hookRoom();
  const L0 = Wn.lobbyHero;
  if (typeof L0 === 'function' && !L0.__p730) {
   heroBase = L0;
   const L1 = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
    if (!inBase && soon()) return; if (inBase || !on() || side && Wn.__rl_nopro_vs) return L0.apply(this, arguments);
    try {
     const nm = heroName(pos, !!side), pid = Wn.__v17hp, box = /^box/.test(nm), isG = nm === 'fieldg' || nm === 'boxg', mirror = !!flip, fy = feetY + 3;
     let footX = (typeof lobbyHeroGeo === 'function' ? lobbyHeroGeo(cx, pos, k, flip, side).footX : cx) + Math.round(slide || 0);
     let S = null; try { S = classicStick(pos, false, kit, skin, pid); if (S && nm !== 'fieldpole' && /pole/.test(S.name)) S = classicStick('A', false, kit, skin, pid); } catch (e2) {}
     const T0 = g.getTransform(), base = 30.5 * k / 432, rects = uiRects(!!side, footX), ref = nm === 'fieldpole' ? 'field' : nm, lo = base * .6, hi = base * 1.62;
     let A = fitFig(ref, footX, fy, mirror, rects, lo, hi), dX = 0;
     if (!side) for (const d2 of [3, -3, 6, -6, 9, -9]) { const A2 = fitFig(ref, footX + d2, fy, mirror, rects, lo, hi); if (A2 > A * 1.02) { A = A2; dX = d2; } }
     footX += dX; if (isG) A = Math.min(A, fitFig(box ? 'box' : 'field', footX, fy, mirror, rects, lo, hi) * (nm === 'boxg' ? 1.05 : 1));
     const inj = side ? null : injured(pid); if (inj) {   // hurt: helmet off, no stick, no items, the cast / boot / wrap / sling he has
      const fn = 'injured_' + inj + (box ? '_box' : '_field'); if (CH().meta().fi[fn] != null) { drawHero(g, nm, CH().look(kit, skin, null, { pid: pid, box: box, num: '' }), footX, fy, A, null, mirror, alpha, { fig: fn }); if (gray && typeof lobbyLock === 'function') lobbyLock(footX, feetY - 12 * k, 3); ST.lobby++; ST.inj = (ST.inj || 0) + 1; return; }
     }
     let gr = null, pl = null; try { gr = V17.heroGear && V17.heroGear(pid, kit); pl = pid && typeof PP === 'function' ? PP(pid) : null; } catch (e2) {}
     if (!side && !isG) { ST.lobA = A; ST.lobK = k; } const Lk = CH().look(kit, skin, gr, { pid: pid, box: box, gk: isG, num: '', clause: clausePl(pid), mas: masOf(kit) }), F1 = CH().figure(figOf(nm), Lk), o = { rects: rects, tew: !gray && glowPid(pid), tape: tapeOf(gr), an: idleMoves(side ? 11 + Math.round(cx) % 7 : 1, box) };
     if (o.an && o.an.cage && Lk.it.some(q => /^(helm|visor|leather|shell|s_)/.test(q))) o.an.cage = 0;
     try { o.refS = classicStick(isG ? 'G' : 'A', false, kit, skin, null) || S; } catch (e3) {}
     // Dec 24 (Charlie: 'helmet items are making players shrink'): the size is set by the man without hats / antlers / ears, so a
     // hat never changes how big he is (a tall hat may reach up under the bar). Kill: __rl_no1224hat
     let F0 = F1; if (F1 && !Wn.__rl_no1224hat) try { F0 = CH().figure(figOf(nm), CH().look(kit, skin, null, { pid: pid, box: box, gk: isG, num: '', mas: masOf(kit) })) || F1; } catch (e4) {}
     const top1227 = side && Wn.__vsTop1227 != null && !Wn.__rl_no1227big ? Wn.__vsTop1227 : null;   // Dec 27 (Charlie: bigger pregame players): the VS screens pass where their labels end
     if (F0) A = Math.min(A, (fy - (side ? (top1227 != null ? top1227 : 55) : 32)) / (F0.g0 - F0.top));   // the man stays under the top bar / plates
     const gho = Wn.GHO16 && GHO16.on && GHO16.on() && pl && pl.gho16 && GHO16.flame;
     if (gho) try { GHO16.flame(footX, feetY, k, t, 0); } catch (e) {}
     const info = drawHero(g, nm, Lk, footX, fy, A, S, mirror, alpha, o);
     if (gho) try { GHO16.flame(footX, feetY, k, t, 1); } catch (e) {}
     if (gray && typeof lobbyLock === 'function') { const a0 = g.globalAlpha; g.globalAlpha = alpha; try { lobbyLock(footX, feetY - 12 * k + (info && !Wn.__rl_no1224lock ? info.dn : 0), 3); } finally { g.globalAlpha = a0; } }
     ST.lobby++; Wn.__pro730hero = { nm: nm, x: footX, y: feetY, k: k, side: !!side, A: Math.round(A * 1000) / 1000, h: Math.round(432 * A), info: info, stick: S ? S.name : null };
     return;
    } catch (e) { fail('hero', e); return L0.apply(this, arguments); }
   };
   for (const q in L0) try { L1[q] = L0[q]; } catch (e) {}
   L1.__p730 = 1; Wn.lobbyHero = L1;
  }
  const S0 = Wn.lobbySitter;
  if (typeof S0 === 'function' && !S0.__p730) {
   const S1 = function (x, seatY, kit, skin, gray, k, t, ph) {
    if (soon()) return;
    if (!on()) return S0.apply(this, arguments);
    try {
     g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(Math.round(x - 8 * k), seatY + 11 * k / 2 - 1, Math.round(16 * k), 2);
     let S2 = null; try { S2 = classicStick('A', false, kit, skin, null); } catch (e2) {}
     const sp = !Wn.__rl_no1226sit && !gray && Wn.__v17sit || null; let sg = null; if (sp) try { sg = V17.heroGear && V17.heroGear(sp, kit); if (sg) { sg = Object.assign({}, sg); delete sg.stick; delete sg.tape; } } catch (e3) {}   // Dec 26 (Charlie: a profile shows all of his players' items): the men on the bench wear their own gear, hair and mascot
     drawHero(g, lobbyBox() ? 'sitbox' : 'sitfield', CH().look(kit, skin, sg, { box: lobbyBox(), num: '', pid: sp, clause: clausePl(sp), mas: sp ? masOf(kit) : null }), x, seatY + 11.2 * k / 2, .396 * k * 70 / 432, S2, false, null, { an: idleMoves(20 + Math.round(x) % 13, false) });
     if (gray && typeof lobbyLock === 'function') lobbyLock(x, seatY - 24, 1); ST.sit++; return;
    } catch (e) { fail('sit', e); return S0.apply(this, arguments); }
   };
   for (const q in S0) try { S1[q] = S0[q]; } catch (e) {}
   S1.__p730 = 1; Wn.lobbySitter = S1;
  }
 }

 // ---------- settings button ----------
 let setTop = null, setGen = 0;
 function hookSettings() {
  const DS0 = Wn.drawSettings;
  if (typeof DS0 !== 'function' || DS0 === setTop) return;   // stay the outermost wrapper (later add-ons move CHIRPS)
  const gen = ++setGen;
  const DS1 = function (inGame) {
   const r = DS0.apply(this, arguments);
   try {
    if (gen !== setGen || killed() || typeof button !== 'function' || typeof uiSpecs === 'undefined') return r;
    const ch = uiSpecs.find(u => /^CHIRPS/.test(String(u.label || '')));
    if (!ch) return r;   // layout not found: no button
    const qg = uiSpecs.find(u => /^QUICK GAME RULES/.test(String(u.label || '')));
    // the free band right of USERNAME, under QUICK GAME RULES / CHALLENGE and over CHIRPS (CHIRPS is moved down 11 px later in the frame)
    const x = Math.round(ch.x), w = Math.round(ch.w), h = 10, yy = (qg ? Math.round(qg.y + qg.h + 2) : Math.round(ch.y));
    const v = getPref(), lab = 'PRO PLAYERS: ' + (v ? (ready ? 'ON' : 'LOADING') : 'OFF');
    const opt = { bg: v ? '#ffd23a' : '#3a4a55', fg: v ? '#0b1a20' : '#cfe' }, fn = () => { setPref(!getPref()); try { SFX.tap && SFX.tap(); } catch (e) {} };
    // other layout wrappers can move a new button: probe where it lands (scratch canvas, spec removed) and correct
    const probe = yv => { const gs = g, n0 = uiSpecs.length; g = scratchCtx(); try { button(lab, x, yv, w, h, () => {}, opt); } finally { g = gs; } const sp = uiSpecs.length > n0 ? uiSpecs[uiSpecs.length - 1] : null; uiSpecs.length = n0; return sp ? sp.y : yv; };
    let y1 = yy;
    for (let k = 0; k < 3; k++) { const got = probe(y1); if (Math.abs(got - yy) < .5) break; y1 += yy - got; }
    button(lab, x, y1, w, h, fn, opt);
   } catch (e) { fail('settings', e); }
   return r;
  };
  for (const q in DS0) try { DS1[q] = DS0[q]; } catch (e) {}
  DS1.__p730 = 1; Wn.drawSettings = DS1; setTop = DS1;
 }

 // ---------- ball sized to the Pro stick head (cosmetic: the ball's position is untouched) ----------
 function hookBall() {
  const B0 = Wn.ballDot;
  if (typeof B0 !== 'function' || B0.__p730) return;
  const B1 = function (x, y) {
   if (!on() || Wn.__rl_nopro_ball) return B0.apply(this, arguments);
   try {
    const T = g.getTransform(), cx = Math.round(x) + 1, cy = Math.round(y) + 1;
    const ts = Math.hypot(T.a, T.b) * PSC, d = Math.max(3, Math.round(5 * ts * .62)), dx = T.a * cx + T.c * cy + T.e, dy = T.b * cx + T.d * cy + T.f;
    const x0 = Math.round(dx - d / 2), y0 = Math.round(dy - d / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#0b0b10'; g.beginPath(); g.arc(x0 + d / 2, y0 + d / 2, d / 2 + 1, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x0 + d / 2, y0 + d / 2, d / 2, 0, 7); g.fill();
    g.restore();
    if (game) { game.whiteBallFrames = (game.whiteBallFrames || 0) + 1; game.glowFrames = 0; }
    ST.ball = (ST.ball || 0) + 1;
    return;
   } catch (e) { fail('ball', e); return B0.apply(this, arguments); }
  };
  for (const q in B0) try { B1[q] = B0[q]; } catch (e) {}
  B1.__p730 = 1; Wn.ballDot = B1;
 }

 function install() { try { document.documentElement.classList.toggle('pro740', !!on()); hookPlayer(); hookHurt(); hookLobby(); hookSettings(); hookPrims(); hookBall(); } catch (e) { fail('install', e); } }
 // Dec 24 (Charlie: 'none of the celly previews are the real sprite'): the little celly preview canvases (160 x 64, shown big) drew
 // the new players at a few pixels tall. Each preview canvas now has 4x the pixels behind it; the celly code still sees 160 x 64
 // (its width / height and transforms are scaled for it), so every celly draws as before, just sharp. Kill: __rl_no1224hipv
 const HR = 4, CP = HTMLCanvasElement.prototype, WD = Object.getOwnPropertyDescriptor(CP, 'width'), HD = Object.getOwnPropertyDescriptor(CP, 'height'), XP = CanvasRenderingContext2D.prototype;
 function hiPrev(cv) {
  if (cv.__hi1224 || !WD || !HD) return; const w = WD.get.call(cv), h = HD.get.call(cv); if (!w || !h || w > 400) return;
  const r = cv.getBoundingClientRect(); if (!cv.style.width && r.width) { cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px'; }
  cv.__hi1224 = 1; WD.set.call(cv, w * HR); HD.set.call(cv, h * HR);
  Object.defineProperty(cv, 'width', { configurable: true, get: () => WD.get.call(cv) / HR, set: v => WD.set.call(cv, v * HR) });
  Object.defineProperty(cv, 'height', { configurable: true, get: () => HD.get.call(cv) / HR, set: v => HD.set.call(cv, v * HR) });
  const x = cv.getContext('2d'); if (!x) return;
  x.setTransform = function (a, b, c, d, e, f) { if (a && typeof a === 'object') { const m = a; return XP.setTransform.call(this, m.a * HR, m.b * HR, m.c * HR, m.d * HR, m.e * HR, m.f * HR); } return XP.setTransform.call(this, a * HR, b * HR, c * HR, d * HR, e * HR, f * HR); };
  x.resetTransform = function () { return XP.setTransform.call(this, HR, 0, 0, HR, 0, 0); };
  x.getTransform = function () { const m = XP.getTransform.call(this); return new DOMMatrix([m.a / HR, m.b / HR, m.c / HR, m.d / HR, m.e / HR, m.f / HR]); };
  XP.setTransform.call(x, HR, 0, 0, HR, 0, 0);
 }
 setInterval(() => { try { if (Wn.__rl_no1224hipv || !on()) return; for (const cv of document.querySelectorAll('canvas[class*="cprev"]')) hiPrev(cv); } catch (e) { fail('hipv', e); } }, 120);
 Wn.PRO730 = { onCanvas: onCanvas, stopA: stopA, scl: () => K * SZ, body: body, card: card, pic: pic, gearPic: gearPic, ST: ST, on: () => on(), pref: getPref, set: setPref, ready: () => ready, busy: () => soon(), load: load, cstick: classicStick, drawHero: drawHero, drawFrame: drawFrame, envOf: envOf, lookOfP: lookOfP, masOf: masOf, clausePl: clausePl, clear: () => { scaledC.clear(); cstk.clear(); stableS.clear(); fits.clear(); if (CH()) CH().clear(); } };
 if (killed()) return;
 install();
 // other add-ons re-wrap some of these later: keep ours on top
 setTimeout(install, 0); setTimeout(install, 1500); setInterval(install, 4000);
 if (getPref()) load();
})();
