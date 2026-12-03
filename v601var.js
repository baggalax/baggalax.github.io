/* v601var.js - BAGGA LAX 1.6 B4: GEAR ON THE PLAYER (frame variants) - box shoes, box goalie stick + tape, box goalie
 * collar at the neck, throat guard plate.
 * Bugs (Charlie):
 *  1) BOX SHOES (Box Kicks x10, Yeti Stompers, Glass Eaters, Old School, Low Post, Turf Buzz, Carpet Crawlers, Rink Rats,
 *     Hardwood) drew as a CLEAT on field frames and as the fixed black box shoe on box frames.
 *     Cause: the bake only recolours the cleat letter 'K' (field frames); box frames draw the shoe upper with the fixed
 *     letter 'k' and the sole with 'W', so the item never reached the box player, and on the field it was a cleat row.
 *     Fix: a player wearing a winter shoe gets a frame variant: the upper becomes 'K' (= the item colour, through the
 *     game's own bake), the sole gets the shoe's sole colour, high-tops cover the ankle row, snow shoes get the fur + band.
 *  2) BOX GOALIE STICK + TAPE: the box goalie's short shaft is drawn in body letters ('v') so it never took the equipped
 *     goalie stick's shaft colour, and tape is only drawn under a right-way-up head. Fix: shaft cells take the stick's
 *     shaft colour, the shaft cells next to the (upside-down) head take the tape colour. Head colours were already right.
 *  3) BOX GOALIE COLLAR on the SHOULDERS: the bake puts the collar on the first row with 3+ jersey pixels; on the box
 *     goalie that is the flared shoulder pads. Fix: in a collar wearer's box goalie frames the jersey pixels above the neck
 *     use an alias letter (same jersey colour), so the collar row is the neck right under the chin.
 *  4) THROAT GUARDS drew as a collar ring. Fix: goalies wearing one get a curved plate hanging under the mask chin
 *     (front + side, field + box goalie), in the guard colour (the collar tint) with a darker lower curve.
 * How: frame variants named <frame>~<keys> are added to RL12.FR (like v601winter's hat), chosen in frame12 (game) and
 * lobbyFrame (lobby / locker / gear hero) for the players who wear the gear. Extra colours use private letters added to
 * RL12.palette. Players without that gear draw exactly as before. No ids, storage keys or net messages change.
 * Kill switches: window.__rl_no601var (all), __rl_no601shoe, __rl_no601gks, __rl_no601gkc, __rl_no601thr.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.VAR601 || typeof RL12 === 'undefined' || !RL12.FR) return;
 const off = () => !!(Wn.__rl_no601var || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, made: 0, names: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601var', w, e); } catch (x) {} };
 const BY = id => { try { return id && Wn.V17 && V17.BY[id] || null; } catch (e) { return null; } };

 /* ---------- private palette letters ---------- */
 const DYN = {}, DC = {};
 let nx = 0xE000;
 const AJ = '', Aj = '';            // jersey aliases (kit colour, not counted as jersey by the collar finder)
 const C = col => { if (DC[col]) return DC[col]; const c = String.fromCharCode(nx++); DC[col] = c; DYN[c] = col; return c; };
 try {
  const P0 = RL12.palette;
  RL12.palette = function () {
   const p = P0.apply(this, arguments);
   try { Object.assign(p, DYN); p[AJ] = p.J; p[Aj] = p.j; } catch (e) {}
   return p;
  };
 } catch (e) { fail('pal', e); }
 const hex = (h, f) => { try { const n = parseInt(String(h).slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v * f : v + (255 - v) * -f))).toString(16).padStart(2, '0')).join(''); } catch (e) { return h; } };

 /* ---------- helpers ---------- */
 const base = n => String(n).split('~')[0];
 const isBoxGk = n => /^bxgoalie_/.test(base(n));
 const isGk = n => /^bxgoalie_|^g_|^lobby_goalie/.test(base(n));
 const grid = rows => rows.map(r => r.split(''));
 const STK = { X: 1, M: 1, m: 1, n: 1 };
 function chin(R) {   // the mask's chin bar: the last row with 3+ 'C' cells; its x span
  for (let y = R.length - 1; y >= 0; y--) { const xs = []; R[y].forEach((c, x) => { if (c === 'C') xs.push(x); }); if (xs.length >= 3) return { y, a: Math.min(...xs), b: Math.max(...xs) }; }
  return null;
 }
 function helmBottom(R) {   // back views (no chin bar): the bottom row of the helmet
  for (let y = R.length - 1; y >= 0; y--) { const xs = []; R[y].forEach((c, x) => { if (c === 'H' || c === 'h' || c === 'w') xs.push(x); }); if (xs.length >= 3 && y < R.length / 2) return { y, a: Math.min(...xs), b: Math.max(...xs) }; }
  return null;
 }
 // collar row = the neck row under the chin: alias every jersey pixel above it / beside it
 function neck(R, ch, keep) {
  for (let y = 0; y <= ch.y + 1 && y < R.length; y++) R[y].forEach((c, x) => {
   if (y === ch.y + 1 && x >= ch.a && x <= ch.b && keep) return;
   if (c === 'J') R[y][x] = AJ; else if (c === 'j') R[y][x] = Aj;
  });
 }

 /* ---------- 1) SHOES ---------- */
 const W1 = C('#f2f2f2'), TAN = C('#c08a4a'), ORG = C('#ff7a1a'), GOLD = C('#ffcc33'), BLU = C('#3fa6ff'), FUR = C('#eef4f8'), BRN = C('#7a4a22'), NAVY = C('#2a55d8');
 const SPEC = { yeti: { up: FUR, sole: BRN, sock: BLU }, buzz: { sole: W1 }, carpet: { sole: W1 }, rink: { sole: ORG }, hard: { sole: W1, hi: 1 },
  old: { sole: TAN, hi: 1, acc: NAVY }, low: { sole: W1 }, glass: { sole: W1, hi: 1, acc: GOLD } };
 function shoeSpec(id) {
  const it = BY(id);
  if (!it || !it.w601 || it.slot !== 'cleats') return null;
  const k = String(id).replace(/^cleats_w601/, '');
  return /^kick_/.test(k) ? { sole: W1 } : SPEC[k] || { sole: W1 };
 }
 function shoeRows(R, n, sp) {
  const h = R.length, y0 = Math.max(0, h - 7), box = /^bx/.test(base(n)), U = box ? 'k' : 'K';
  const up = [];
  for (let y = y0; y < h; y++) R[y].forEach((c, x) => { if (c === U) up.push([x, y]); });
  if (!up.length) return false;
  const at = (x, y) => y >= 0 && y < h ? R[y][x] : null;
  const upCh = sp.up || 'K';
  const did = new Set();
  for (const [x, y] of up) {
   R[y][x] = upCh;
   const below = at(x, y + 1);
   if (box ? below === 'W' : below === 'o') R[y + 1][x] = sp.sole;            // the sole (box: the white sole row; field: under the cleat)
   const ab = at(x, y - 1);
   if (ab === 'W' && (sp.hi || sp.sock)) R[y - 1][x] = sp.sock || upCh;       // high-tops cover the ankle; snow shoes: the band
   did.add(y);
  }
  if (sp.acc) {   // one accent pixel per foot (old school stripe / gold trim), on the front-most upper pixel of each foot run
   const ys = [...did];
   for (const y of ys) { const xs = up.filter(p => p[1] === y).map(p => p[0]).sort((a, b) => a - b); let prev = -9; for (const x of xs) { if (x !== prev + 1) R[y][x] = sp.acc; prev = x; } }
  }
  return true;
 }

 /* ---------- 2) BOX GOALIE STICK + TAPE ---------- */
 function gkStickRows(R, st, tp) {
  const h = R.length;
  let gy = -1; for (let y = 0; y < h && gy < 0; y++) if (R[y].some(c => c === 'G' || c === 'g')) gy = y;
  if (gy < 0) return false;
  const head = []; R.forEach((r, y) => r.forEach((c, x) => { if (c === 'M') head.push([x, y]); }));
  if (!head.length) return false;
  const top = Math.min(...head.map(p => p[1]));
  const sh = []; for (let y = gy - 1; y < h; y++) R[y].forEach((c, x) => { if (c === 'v') sh.push([x, y]); });
  if (!sh.length) return false;
  const shaft = st && (st.col2 || st.col);
  const tape = tp && tp.col;
  for (const [x, y] of sh) {
   const near = top - y >= 0 && top - y <= 2;
   if (tape && near) R[y][x] = C(Wn.TAPE612 ? TAPE612.at(tape, x, y) : tape);   // 1.6 B11: striped tape
   else if (shaft) R[y][x] = C(shaft);
  }
  return true;
 }

 /* ---------- 4) THROAT GUARD PLATE ---------- */
 function plateRows(R, it) {
  const ch = chin(R);
  if (!ch) { const hb = helmBottom(R); if (!hb) return false; neck(R, hb, true); return true; }   // back views: only the strap at the neck
  neck(R, ch, false);
  const h = R.length, y1 = ch.y + 1, y2 = ch.y + 2;
  if (y1 >= h) return false;
  const lo = C(hex(it.col, .72)), hi = C(hex(it.col, -.45));
  for (let x = ch.a; x <= ch.b; x++) if (!STK[R[y1][x]]) R[y1][x] = 'J';   // the collar tint paints these = the guard colour
  if (!STK[R[y1][ch.a + 1]]) R[y1][ch.a + 1] = hi;                            // a glint
  if (y2 < h) for (let x = ch.a + 1; x <= ch.b - 1; x++) if (!STK[R[y2][x]]) R[y2][x] = lo;   // the curve
  if (R[y1].filter(c => c === 'J').length < 3) return false;
  return true;
 }

 /* ---------- variants ---------- */
 function mods(n, gr) {
  const out = [];
  if (!gr) return out;
  const b = base(n);
  if (!Wn.__rl_no601shoe && gr.cleats) { const sp = shoeSpec(gr.cleats); if (sp) out.push(['s' + gr.cleats.replace(/^cleats_w601/, ''), R => shoeRows(R, n, sp)]); }
  const thr = gr.collar && BY(gr.collar) && BY(gr.collar).throat601 ? BY(gr.collar) : null;
  if (isBoxGk(b) && !Wn.__rl_no601gks && (gr.stick || gr.tape)) { const st = BY(gr.stick), tp = BY(gr.tape); if (st || tp) out.push(['g' + (gr.stick || '') + '|' + (gr.tape || ''), R => gkStickRows(R, st, tp)]); }
  if (thr && isGk(b) && !Wn.__rl_no601thr) out.push(['t' + thr.id, R => plateRows(R, thr)]);
  else if (gr.collar && BY(gr.collar) && isBoxGk(b) && !Wn.__rl_no601gkc) out.push(['c', R => { const ch = chin(R) || helmBottom(R); if (!ch) return false; neck(R, ch, true); return true; }]);
  return out;
 }
 function variant(n, gr) {
  if (off() || !n || !RL12.FR[n] || String(n).indexOf('~v:') >= 0) return n;
  const M = mods(n, gr);
  if (!M.length) return n;
  const v = n + '~v:' + M.map(m => m[0]).join('.');
  if (RL12.FR[v]) return v;
  try {
   const f = RL12.FR[n], R = grid(f[3]);
   let any = false;
   for (const m of M) { try { if (m[1](R)) any = true; } catch (e) { fail('mod ' + m[0], e); } }
   if (!any) { RL12.FR[v] = f; return v; }
   RL12.FR[v] = [f[0], f[1], f[2], R.map(r => r.join(''))];
   LOG.made++; if (LOG.names.length < 60) LOG.names.push(v);
   return v;
  } catch (e) { fail('variant ' + n, e); return n; }
 }
 const GC = new WeakMap();
 function gearP(p) {
  try {
   if (!p || !p.pl || !Wn.V17 || !V17.gearOfP) return null;
   const t = performance.now(), c = GC.get(p.pl);
   if (c && t - c.t < 400) return c.g;
   const g = V17.gearOfP(p.pl, p._kit);
   GC.set(p.pl, { t, g });
   return g;
  } catch (e) { return null; }
 }
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) {
   const n = F0.apply(this, arguments);
   try { if (!off() && p && p.pl) return variant(n, gearP(p)); } catch (e) { fail('f12', e); }
   return n;
  };
  for (const fn of ['lobbyFrame', 'vsFrame']) {
   const L0 = Wn[fn];
   if (typeof L0 === 'function') Wn[fn] = function () {
    const n = L0.apply(this, arguments);
    try { const pid = Wn.__v17hp; if (!off() && pid && Wn.V17 && V17.heroGear) return variant(n, V17.heroGear(pid)); } catch (e) { fail(fn, e); }
    return n;
   };
  }
 } catch (e) { fail('wrap', e); }
 Wn.VAR601 = { LOG, variant, C, AJ, Aj, DYN, on: () => !off() };
})();
