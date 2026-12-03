/* v603gearfx.js - BAGGA LAX 1.6 B6: BOX GEAR RENDER FIXES
 * A) SANTA HAT broke every other gear layer on the same player.
 *    Cause: v601winter's hat variant (<frame>~h) stores its rows as ARRAYS of letters, every other frame uses strings.
 *    The gear bake / v601var variants call rows.split() -> TypeError -> the whole gear bake failed (no hat, no collar,
 *    no shoes, no stick) on any player wearing the hat (box hero in the lobby: 37 errors per second).
 *    Fix: any frame written into RL12.FR with array rows is stored as strings (same pixels). Nothing else changes.
 * B) CLEATS on BOX players showed nothing (only the winter shoes did).
 *    Cause: box frames draw the shoe upper with the fixed letter 'k'; the gear bake only colours 'K' (field cleat letter).
 *    Fix: a box player wearing normal cleats gets a frame variant <frame>~k6 where the shoe upper cells are 'K', so the
 *    game's own bake paints them in the cleat colour (sole stays white). Winter shoes keep v601var's own variant.
 * C) GOOD STICK GOALIE STICK had no shine on the BOX goalie (field goalies shine).
 *    Cause: v559gsshine finds the stick by its shaft letter 'X'; the box goalie's short shaft is drawn in 'v' (and in
 *    private colour letters once v601var tints it), so the geometry was empty -> nothing drawn.
 *    Fix: the same pixel sweep (white core, gold edges, every 1.8 s, tip sparkle), on the box goalie's shaft + upside-down
 *    head cells, in game (at his 87.5% size) and on the lobby / locker hero. Same gate as v559 (Good Stick released).
 * D) BOX BENCH: players sitting on the box bench showed no gear.
 *    Cause: game.js drawBench draws bench sprites with plain RL12.draw (no gear bake; on the field only ghosts get one,
 *    v582gear). Fix: in BOX games only, each bench player's frame (the box bench frame + hat / shoe / cleat variants) is
 *    baked with his in-game gear (V17.gearOfP = game.g17.gear) and drawn in the same spot. Field bench unchanged.
 * Kill switches: window.__rl_no603gfx = true (all), __rl_no603k (B), __rl_no603gss (C), __rl_no603bn (D).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GEARFX603 || typeof RL12 === 'undefined' || !RL12.FR) return;
 const off = () => !!(Wn.__rl_no603gfx || Wn.__rl_v124gb);
 const LOG = { fixed: 0, err: 0 };
 const norm = f => {
  if (!Array.isArray(f) || !Array.isArray(f[3])) return f;
  if (!f[3].some(r => Array.isArray(r))) return f;
  LOG.fixed++;
  return [f[0], f[1], f[2], f[3].map(r => Array.isArray(r) ? r.join('') : r)];
 };
 try {
  const T = RL12.FR;
  for (const k in T) { const f = norm(T[k]); if (f !== T[k]) T[k] = f; }    // any already made
  RL12.FR = new Proxy(T, { set(t, k, v) { try { t[k] = off() ? v : norm(v); } catch (e) { LOG.err++; t[k] = v; } return true; } });
 } catch (e) { LOG.err++; }

 const BY = id => { try { return id && Wn.V17 && V17.BY[id] || null; } catch (e) { return null; } };
 const base = n => String(n).split('~')[0];
 /* ---------- B) cleat colour on box shoes ---------- */
 function cleatVar(n, gr) {
  if (off() || Wn.__rl_no603k || !n || !gr || !gr.cleats) return n;
  const it = BY(gr.cleats);
  if (!it || it.w601 || !/^bx/.test(base(n)) || /~k6/.test(n)) return n;
  const v = n + '~k6';
  if (RL12.FR[v]) return v;
  const f = RL12.FR[n]; if (!f) return n;
  const rows = f[3].map(r => String(r).split('')), h = rows.length;
  let any = 0;
  for (let y = Math.max(0, h - 7); y < h; y++) for (let x = 0; x < rows[y].length; x++) if (rows[y][x] === 'k') { rows[y][x] = 'K'; any++; }
  RL12.FR[v] = any ? [f[0], f[1], f[2], rows.map(r => r.join(''))] : f;
  LOG.k = (LOG.k || 0) + 1;
  return v;
 }
 const GC = new WeakMap();
 const gearP = p => { try { const t = performance.now(), c = GC.get(p.pl); if (c && t - c.t < 300) return c.g; const g0 = V17.gearOfP(p.pl, p._kit); GC.set(p.pl, { t, g: g0 }); return g0; } catch (e) { return null; } };
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) { const n = F0.apply(this, arguments); try { if (p && p.pl) return cleatVar(n, gearP(p)); } catch (e) { LOG.err++; } return n; };
  for (const fn of ['lobbyFrame', 'vsFrame']) {
   const L0 = Wn[fn];
   if (typeof L0 === 'function') Wn[fn] = function () { const n = L0.apply(this, arguments); try { const pid = Wn.__v17hp; if (pid && V17.heroGear) return cleatVar(n, V17.heroGear(pid)); } catch (e) { LOG.err++; } return n; };
  }
 } catch (e) { LOG.err++; }
 /* ---------- C) Good Stick shine on the box goalie ---------- */
 const GSI = { stick_gsc_goalie: 1, stick_gsc_shortie: 1 }, GOLD = '#ffe14d', WHITE = '#ffffff', PER = 1.8, SW = .55;
 let relT = -9, rel = false;
 const released = () => { const t = performance.now() / 1000; if (t - relT > 1) { relT = t; try { rel = !!(Wn.GSC501 && GSC501.packOn && GSC501.packOn()); } catch (e) { rel = false; } } return rel; };
 const gsOff = () => off() || !!(Wn.__rl_no603gss || Wn.__rl_no559gs || Wn.__rl_no501gsc);
 const phase = () => (Wn.GS559 && GS559.fix != null) ? GS559.fix : (performance.now() / 1000) % PER;
 const GEO = new Map();
 function geoOf(name, flip) {   // box goalie stick cells: shaft 'v' (0), head rim 'M' (1), mesh 'm'/'n' (2), from the BASE frame
  const key = base(name) + (flip ? '<' : '>');
  if (GEO.has(key)) return GEO.get(key);
  let G = null;
  try {
   const f = RL12.FR[base(name)], rows = f && f[3];
   if (rows) {
    const w = rows[0].length, pts = [];
    let gy = -1; for (let y = 0; y < rows.length && gy < 0; y++) if (/[Gg]/.test(rows[y])) gy = y;
    for (let r = 0; r < rows.length; r++) for (let q = 0; q < rows[r].length; q++) {
     const ch = rows[r][q], part = ch === 'v' && r >= gy - 1 ? 0 : ch === 'M' ? 1 : (ch === 'm' || ch === 'n') ? 2 : -1;
     if (part >= 0) pts.push([flip ? w - 1 - q : q, r, part]);
    }
    const head = pts.filter(p => p[2]), shaft = pts.filter(p => !p[2]);
    if (head.length && shaft.length) {
     const hx = head.reduce((a, p) => a + p[0], 0) / head.length, hy = head.reduce((a, p) => a + p[1], 0) / head.length;
     let b = shaft[0], bd = -1; for (const p of shaft) { const d = (p[0] - hx) ** 2 + (p[1] - hy) ** 2; if (d > bd) { bd = d; b = p; } }   // butt = top of the shaft
     let t = head[0], td = -1; for (const p of head) { const d = (p[0] - b[0]) ** 2 + (p[1] - b[1]) ** 2; if (d > td) { td = d; t = p; } }  // tip = far end of the head
     // the sweep runs from the shaft top (by the gloves) down to the head tip near the floor
     let ax = t[0] - b[0], ay = t[1] - b[1]; const L = Math.hypot(ax, ay) || 1; ax /= L; ay /= L;
     G = { c: pts.map(p => [p[0], p[1], Math.max(0, Math.min(L, (p[0] - b[0]) * ax + (p[1] - b[1]) * ay)) + (p[2] ? .8 * ((p[0] - b[0]) * -ay + (p[1] - b[1]) * ax) : 0), p[2]]), L, tx: t[0], ty: t[1] };
    }
   }
  } catch (e) { LOG.err++; }
  GEO.set(key, G);
  return G;
 }
 function paint(gx, G, ox, oy, k, ph) {
  if (!G) return 0;
  let n = 0; const fs0 = gx.fillStyle;
  if (ph < SW) {
   const ctr = -2.5 + (G.L + 5) * (ph / SW);
   for (let pass = 0; pass < 2; pass++) {
    gx.fillStyle = pass ? GOLD : WHITE;
    for (const [x, y, s, h] of G.c) {
     const d = Math.abs(s - ctr); if (d > (h ? .95 : 2.2)) continue;
     const white = h ? h === 2 : d <= 1.05; if (white === !!pass) continue;
     gx.fillRect(Math.round(ox + x * k), Math.round(oy + y * k), k, k); n++;
    }
   }
  } else if (ph < SW + .12) {
   const x = Math.round(ox + G.tx * k), y = Math.round(oy + G.ty * k);
   gx.fillStyle = GOLD; gx.fillRect(x - k, y, k, k); gx.fillRect(x + k, y, k, k); gx.fillRect(x, y - k, k, k); gx.fillRect(x, y + k, k, k);
   gx.fillStyle = WHITE; gx.fillRect(x, y, k, k); n = 5;
  }
  gx.fillStyle = fs0;
  return n;
 }
 const boxOn = () => { try { const G = typeof game !== 'undefined' ? game : null; return !!(G && G.box601) || !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()); } catch (e) { return false; } };
 try {
  const DP0 = Wn.drawPlayer12;
  if (typeof DP0 === 'function') Wn.drawPlayer12 = function (p, kit, faceRight) {
   const r = DP0.apply(this, arguments);
   try {
    if (!gsOff() && p && p.pl && /^bxgoalie_/.test(String(p._fr || '')) && released()) {
     const gr = gearP(p);
     if (gr && GSI[gr.stick]) {
      const name = p._fr, f = RL12.FR[name], G = geoOf(name, !p._fright);
      if (f && G) {
       const X = Math.round(p.x), Y = Math.round(p.y), w = f[3][0].length, ax = p._fright !== false ? f[0] : w - 1 - f[0];
       const run = () => {
        const gm = typeof game !== 'undefined' && game && game.box601;
        g.save(); if (gm) { g.translate(X, Y); g.scale(.875, .875); g.translate(-X, -Y); }
        try { if (paint(g, G, X - ax, Y - f[1], 1, phase())) LOG.gs = (LOG.gs || 0) + 1; } finally { g.restore(); }
       };
       if (typeof scaled12 === 'function') scaled12(p.x, p.y, run); else run();
      }
     }
    }
   } catch (e) { LOG.err++; }
   return r;
  };
  const LH0 = Wn.lobbyHero;
  if (typeof LH0 === 'function') Wn.lobbyHero = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
   const pid = Wn.__v17hp, nm0 = (() => { try { return lobbyFrame(pos, side); } catch (e) { return ''; } })();   // read before the draw (inner hooks clear __v17hp)
   const r = LH0.apply(this, arguments);
   try {
    if (!gsOff() && !gray && k > 0 && pid && boxOn() && released()) {
     const name = nm0;
     if (/^bxgoalie_/.test(name)) {
      const gr = V17.heroGear ? V17.heroGear(pid, kit) : null;
      if (gr && GSI[gr.stick] && !(V17.heroNoStick && V17.heroNoStick(pid))) {
       const f = RL12.FR[name], G = geoOf(name, !!flip);
       if (f && G) {
        const x0 = lobbyHeroGeo(cx, pos, k, flip, side).x0 + Math.round(slide || 0), y0 = Math.round(feetY - f[1] * k);
        const a0 = g.globalAlpha; g.globalAlpha = alpha == null ? 1 : alpha;
        if (paint(g, G, x0, y0, k, phase())) LOG.gsl = (LOG.gsl || 0) + 1;
        g.globalAlpha = a0;
       }
      }
     }
    }
   } catch (e) { LOG.err++; }
   return r;
  };
 } catch (e) { LOG.err++; }
 /* ---------- D) gear on the box bench ---------- */
 const BENCHM = { bench_idle0: 'bx_lobby0', bench_idle1: 'bx_lobby1', bench_cheer0: 'bx_bench_cheer0', bench_cheer1: 'bx_bench_cheer1' };
 let inB = false, bPl = null;
 try {
  const DB0 = Wn.drawBench, SK0 = Wn.skinOf;
  if (typeof DB0 === 'function' && typeof SK0 === 'function') {
   Wn.skinOf = function (p) { if (inB) bPl = p || null; return SK0.apply(this, arguments); };
   Wn.drawBench = function () {
    let box = false; try { box = !off() && !Wn.__rl_no603bn && typeof game !== 'undefined' && game && game.box601; } catch (e) {}
    if (!box) return DB0.apply(this, arguments);
    inB = true; bPl = null;
    try { return DB0.apply(this, arguments); } finally { inB = false; bPl = null; }
   };
   const RD0 = RL12.draw;
   RL12.draw = function (gg, name, x, y, kit, faceRight, opts) {
    if (inB && bPl && kit && BENCHM[name]) {
     const pl = bPl; bPl = null;
     try {
      const gr = V17.gearOfP ? V17.gearOfP(pl, kit) : null;
      if (gr && Object.keys(gr).length && RL12.FR[BENCHM[name]]) {
       let n = BENCHM[name];
       const hat = !!(gr.helmet && BY(gr.helmet) && BY(gr.helmet).hat601);
       try { if (hat && Wn.WINTER601 && WINTER601.variant) n = WINTER601.variant(n, true, '') || n; } catch (e) {}
       try { if (Wn.VAR601 && VAR601.variant) n = VAR601.variant(n, gr) || n; } catch (e) {}
       n = cleatVar(n, gr);
       const f = RL12.FR[n], c = f && V17.bakeGear(n, kit, !faceRight, (opts && opts.skin) | 0, gr, false, {});
       if (c) {
        const pad = c.pad17 || 0, w = f[3][0].length, ax = faceRight ? f[0] : w - 1 - f[0];
        const a0 = gg.globalAlpha; if (opts && opts.alpha != null) gg.globalAlpha = opts.alpha;
        gg.drawImage(c, Math.round(x) - ax - pad, Math.round(y) - f[1] - pad);
        gg.globalAlpha = a0; LOG.bench = (LOG.bench || 0) + 1;
        return;
       }
      }
     } catch (e) { LOG.err++; }
    }
    return RD0.apply(this, arguments);
   };
  }
 } catch (e) { LOG.err++; }
 Wn.GEARFX603 = { LOG: LOG, cleatVar: cleatVar, geoOf: geoOf };
})();
