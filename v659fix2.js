/* v659fix2.js - BAGGA LAX 1.6.2 / 1.7 HOTFIX (Friday): LIVE 1.6.2 LOBBY BUGS.
 * 1) ITEM BAR ON CREW / COACH / MASCOT STOPS. Bug (Charlie): on the coach / crew stop the item boxes (HELMET .. CELLY) still
 *    showed the last player's items (COLLAR, CLEATS ...). Cause: items17 drawHome reads lobbyState().pid for the boxes; on a
 *    v650 stop the lobby index (and pid) is still the last player's. Fix: while V17.drawHome draws a stop frame, lobbyState
 *    hands it no pid, so every box is EMPTY (and no item tray can open there). Players: unchanged. Kill __rl_no659bar.
 * 2) SANTA (NICHOLAS CLAUSE) IN THE FLYING DUTCHMAN (DAVY JONES ranked uni). Bug: the Santa hat sat on top of the Dutchman look.
 *    Cause: v631art puts his Santa hat on (WINTER601 '~h' hat frame) over every ranked uni. Fix: in the DAVY JONES kit his
 *    Santa hat is not added, so the uniform's own PIRATE TRICORN (its helmet colours) is drawn; his beard stays and the
 *    uniform's eyes (one glowing eye + patch) are drawn by the uniform as for anyone. Other kits: unchanged. Kill __rl_no659davy.
 * 3) DAVY JONES FACE WITH ANY HEAD ITEM (Charlie: ears, antlers, elf hat, Santa hat... on anyone in the Davy uni = wrong face).
 *    Cause: the Davy big front look (lobby hero, VS, crew / coach stops, profile) is v590stick's approved djF art,
 *    used only when the bake's frame is exactly bench_idle0 / lobby_pole / lobby_goalie. A head item is a FRAME VARIANT
 *    ('bench_idle0~x612e', '~x610a', '~x610e', '~h' ...), so the name check failed and the plain per-pixel recolour (other
 *    face, no tricorn) was drawn instead. Field / box / side sprites use the per-pixel look for everyone: unchanged.
 *    Fix: with a Davy kit and a head item on, those three front frames use the base frame (the djF art + its face draw as
 *    with no item); the head item's own pixels (antlers, elf ears, elf hat) are re-mounted on the Davy HELMET (the tricorn's real
 *    bounds from djF.png, every size, with the idle bob): above-helmet parts sit on its top, side parts hang from its sides,
 *    touching, never over the face. The elf hat sits ON the tricorn; the Santa hat is replaced by it (fix 2). Santa (v631 '~x631' beard variant) keeps fix 2 above. Kill __rl_no659davy2.
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FIX659B) return;
 const LOG = Wn.FIX659B = { bar: 0, davy: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };

 /* ---- 1) empty item boxes on a lobby stop ---- */
 const onStop = () => { try { const X = Wn.X650; return !!(X && X.state && X.state().stop); } catch (e) { return false; } };
 function hookHome() {
  if (!Wn.V17 || typeof V17.drawHome !== 'function' || V17.drawHome.__f659) return;
  const DH0 = V17.drawHome;
  const DH1 = function () {
   if (Wn.__rl_no659bar || typeof Wn.lobbyState !== 'function' || !onStop()) return DH0.apply(this, arguments);
   const LS0 = Wn.lobbyState;
   Wn.lobbyState = function () { const s = LS0.apply(this, arguments); return s && s.pid ? Object.assign({}, s, { pid: null }) : s; };
   LOG.bar++;
   try { return DH0.apply(this, arguments); } finally { Wn.lobbyState = LS0; }
  };
  for (const k in DH0) try { DH1[k] = DH0[k]; } catch (e) {}
  DH1.__f659 = 1; V17.drawHome = DH1;
 }
 hookHome(); setInterval(() => { try { hookHome(); } catch (e) { fail('home', e); } }, 1000);

 /* ---- 2) no Santa hat over the DAVY JONES tricorn ---- */
 let DAVY = 0;
 const isDavy = k => !!(k && (k.g27 === 'rk15davy' || k.rk15 === 'davy'));
 const withKit = (k, f, self, args) => { const d = isDavy(k) && !Wn.__rl_no659davy; if (d) DAVY++; try { return f.apply(self, args); } finally { if (d) DAVY--; } };
 function hookDavy() {
  const W6 = Wn.WINTER601;
  if (W6 && typeof W6.variant === 'function' && !W6.variant.__f659) {
   const V0 = W6.variant;
   W6.variant = function (n, hat) { if (DAVY > 0 && hat === true) { LOG.davy++; return n; } return V0.apply(this, arguments); };
   W6.variant.__f659 = 1;
  }
  const wrap = (name, kitOf) => {
   const f0 = Wn[name]; if (typeof f0 !== 'function' || f0.__f659) return;
   const f1 = function () { let k = null; try { k = kitOf(arguments); } catch (e) {} return withKit(k, f0, this, arguments); };
   for (const q in f0) try { f1[q] = f0[q]; } catch (e) {}
   f1.__f659 = 1; Wn[name] = f1;
  };
  wrap('lobbyHero', a => a[3]);          // lobby / profile hero (lobbyFrame + bake run inside)
  wrap('frame12', a => a[0] && a[0]._kit);
  wrap('draw12ns', a => a[3]);
  wrap('drawPlayer', a => a[1] || (a[0] && a[0]._kit));
 }
 hookDavy(); setTimeout(hookDavy, 1500);

 /* ---- 3) Davy face with any head item: base front frame + the item's sticking-out pixels on top ---- */
 const DFR = /^(bench_idle0|lobby_pole|lobby_goalie)~/;
 const off3 = () => !!(Wn.__rl_no659davy2 || Wn.__rl_v124gb);
 const headOn = gr => { try { return !!(gr && gr.helmet && gr.helmet !== 'helm_leather' && V17.BY[gr.helmet]); } catch (e) { return false; } };
 const baseOf = n => { if (typeof n !== 'string' || !DFR.test(n) || n.indexOf('~x631') >= 0) return null; const b = n.slice(0, n.indexOf('~')); return RL12.FR[b] ? b : null; };
 let VN = null;   // the variant the lobby hero would have drawn (for the item overlay)
 const OVC = new Map();
 function itemPx(vn, bn, kit, skin, gray, flip) {   // variant pixels where the base body has none: [[qb, rb, rgba]]
  const key = vn + '|' + bn + '|' + (kit.jersey + kit.helm + kit.trim) + '|' + skin + (flip ? 'L' : 'R');
  if (OVC.has(key)) return OVC.get(key);
  let out = null;
  try {
   const fv = RL12.FR[vn], fb = RL12.FR[bn], bv = lobbyBake(vn, kit, skin, gray, flip), bb = lobbyBake(bn, kit, skin, gray, flip);
   if (fv && fb && bv && bb && bv.getContext && bb.getContext) {
    const wv = fv[3][0].length, wb = fb[3][0].length, fxv = flip ? wv - 1 - fv[0] : fv[0], fxb = flip ? wb - 1 - fb[0] : fb[0];
    const dx = fxv - fxb, dy = fv[1] - fb[1], V = bv.getContext('2d').getImageData(0, 0, bv.width, bv.height).data, B = bb.getContext('2d').getImageData(0, 0, bb.width, bb.height).data;
    const RV = fv[3], j0 = fb[3].findIndex(t => /J/.test(t));   // head region only (above the jersey), never the stick
    out = [];
    for (let y = 0; y < bv.height; y++) for (let x = 0; x < bv.width; x++) {
     const i = (y * bv.width + x) * 4; if (V[i + 3] < 8) continue;
     const cv = RV[y] ? RV[y][flip ? wv - 1 - x : x] : undefined; if (cv === undefined || cv === '.' || /[XMmn]/.test(cv)) continue;
     const q = x - dx, r = y - dy; if (j0 >= 0 && r >= j0) continue;
     const inB = q >= 0 && r >= 0 && q < bb.width && r < bb.height;
     if (inB && B[((r * bb.width) + q) * 4 + 3] >= 8) continue;
     out.push([q, r, 'rgba(' + V[i] + ',' + V[i + 1] + ',' + V[i + 2] + ',' + (V[i + 3] / 255) + ')']);
    }
   }
  } catch (e) { fail('davy2px', e); out = null; }
  if (OVC.size > 60) OVC.clear(); OVC.set(key, out); return out;
 }
 // the Davy helmet's REAL bounds: the hero is drawn once off-screen exactly as the lobby draws him (same frame, size, flip, kit,
 // skin, no bob) and the tricorn is read from those pixels (top rows down to his face, the stick cells left out). Cached.
 const MEAS = new Map();
 function measure(LH0, bn, pos, k, flip, side, kit, skin) {
  const fb = RL12.FR[bn], fw = fb[3][0].length, fh = fb[3].length;
  const key = bn + '|' + pos + '|' + k + (flip ? 'L' : 'R') + (side || '') + '|' + kit.jersey + kit.helm + kit.trim + '|' + skin;
  if (MEAS.has(key)) return MEAS.get(key);
  let o = null;
  const c = document.createElement('canvas'); c.width = Math.ceil((fw + 10) * k); c.height = Math.ceil((fh + 12) * k);
  const fx = flip ? fw - 1 - fb[0] : fb[0], cx = (5 + fx + .5) * k, feet = (fh + 8) * k, tq = 3 * Math.PI / 4.8;   // sin(2.4 t) = -1: no bob
  const sv = g, sp = Wn.__v17hp; let x0 = 0, y0 = 0;
  try {
   Wn.__m659g = c.getContext('2d'); Wn.__m659g.imageSmoothingEnabled = false; (0, eval)('g = window.__m659g');
   DAVY++; try { x0 = lobbyHeroGeo(cx, pos, k, flip, side).x0; } finally { DAVY--; }
   y0 = Math.round(feet - fb[1] * k);
   LH0.call(null, cx, feet, pos, kit, skin, false, k, tq, 1, 0, flip, side);
  } catch (e) { fail('davy2m', e); } finally { Wn.__m659g = sv; (0, eval)('g = window.__m659g'); Wn.__v17hp = sp; VN = null; }
  try {
   const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, W0 = c.width;
   const stick = new Set(); fb[3].forEach((row, r) => { for (let q = 0; q < fw; q++) if (/[XMmn]/.test(row[q])) { const qq = flip ? fw - 1 - q : q; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) stick.add((qq + a) + ',' + (r + b)); } });
   const isStick = (x, y) => stick.has(Math.floor((x - x0) / k) + ',' + Math.floor((y - y0) / k));
   const bb = lobbyBake(bn, kit, skin, false, flip); let sk = null;
   if (bb) { const bd = bb.getContext('2d').getImageData(0, 0, bb.width, bb.height).data, off = Math.round((bb.width - fw) / 2); fb[3].some((row, r) => { const q = row.indexOf('S'); if (q < 0) return false; const qq = (flip ? fw - 1 - q : q) + off, ii = ((r + off) * bb.width + qq) * 4; if (bd[ii + 3] > 200) { sk = [bd[ii], bd[ii + 1], bd[ii + 2]]; return true; } return false; }); }
   const rows = []; let top = -1, face = -1;
   for (let y = 0; y < c.height && face < 0; y++) {
    let L = 1e9, R = -1e9, n = 0, skn = 0;
    for (let x = 0; x < W0; x++) { const i = (y * W0 + x) * 4; if (d[i + 3] < 40 || isStick(x, y)) continue; n++; if (x < L) L = x; if (x > R) R = x; if (sk && Math.abs(d[i] - sk[0]) + Math.abs(d[i + 1] - sk[1]) + Math.abs(d[i + 2] - sk[2]) < 24) skn++; }
    if (n) rows[y] = [L, R];
    if (top < 0 && n >= 2 * k) top = y;
    if (top >= 0 && skn >= Math.max(2, k / 2)) face = y;
   }
   if (top >= 0 && face > top) {
    let L = 1e9, R = -1e9; for (let y = top; y < face; y++) if (rows[y]) { L = Math.min(L, rows[y][0]); R = Math.max(R, rows[y][1]); }
    o = { top: top - y0, face: face - y0, L: L - x0, R: R - x0, rows: rows.map(e => e && [e[0] - x0, e[1] - x0]), dy: y0 };
   }
  } catch (e) { fail('davy2m2', e); }
  if (MEAS.size > 40) MEAS.clear(); MEAS.set(key, o); return o;
 }
 // the item pixels around a normal helmet, moved onto the Davy helmet (canvas px from the hero's x0 / y0): what sat ABOVE the
 // helmet sits on the tricorn's top, touching; what sat BESIDE it hangs from the tricorn's side at the same relative height,
 // touching. Nothing is drawn inside the tricorn or over the face.
 function fitHelm(P, bn, flip, k, A, gray, kit, skin) {
  try {
   const fb = RL12.FR[bn], R0 = fb[3], fw = R0[0].length, bb = lobbyBake(bn, kit, skin, gray, flip), off = bb ? Math.round((bb.width - fw) / 2) : 0;
   const face = R0.findIndex(t => /[cS]/.test(t)); if (face < 0 || !A) return null;
   let y0 = 1e9, x0 = 1e9, x1 = -1e9;
   for (let r = 0; r < face; r++) for (let q = 0; q < fw; q++) { const ch = R0[r][q]; if (ch === '.' || /[XMmn]/.test(ch)) continue; const qq = (flip ? fw - 1 - q : q) + off; y0 = Math.min(y0, r + off); x0 = Math.min(x0, qq); x1 = Math.max(x1, qq); }
   if (y0 > 1e8) return null;
   const bcx = (x0 + x1 + 1) / 2, acx = (A.L + A.R + 1) / 2, sx = ((A.R - A.L + 1) / k) / (x1 - x0 + 1), sy = ((A.face - A.top) / k) / Math.max(1, face + off - y0);
   const edge = Y => { let L = 1e9, R = -1e9; for (let y = Math.max(0, Y + A.dy); y < Y + A.dy + k; y++) { const e = A.rows[y]; if (e) { L = Math.min(L, e[0]); R = Math.max(R, e[1]); } } return L > R ? null : [L, R]; };
   const up = [], lf = [], rt = [];
   for (const p of P) (p[1] < y0 ? up : p[0] + .5 < bcx ? lf : rt).push(p);
   const out = [];
   for (const [q, r, c] of up) out.push([Math.round(acx + (q + .5 - bcx) * k * sx - k / 2), A.top - (y0 - r) * k, c]);
   for (const [G, sd] of [[lf, -1], [rt, 1]]) {
    if (!G.length) continue;
    const pts = G.map(([q, r, c]) => [q * k, Math.round(A.top + (r - y0) * k * sy), c]);
    let sh = sd < 0 ? 1e9 : -1e9;
    for (const [X, Y] of pts) { const e = edge(Y); if (!e) continue; if (sd < 0) sh = Math.min(sh, e[0] - (X + k)); else sh = Math.max(sh, e[1] + 1 - X); }
    if (Math.abs(sh) > 1e8) continue;
    for (const [X, Y, c] of pts) out.push([X + sh, Y, c]);
   }
   return out;
  } catch (e) { fail('davy2fit', e); return null; }
 }
 // The items are drawn INSIDE the hero draw (game.js lobbyHero's last step reports to window.__rlHeroLog), so the lobby idle
 // animation (v579: breathe parked, 1 px settle, drawn into its buffer) moves them with his head on every frame.
 let JOB = null, HOOKED = false;
 const v579park = a => { try { const A = Wn.AN579; return !!(A && A.on() && !Wn.__rl_no579idle && typeof screen !== 'undefined' && screen === 'menu' && !A.active() && !a[5] && !a[11] && a[6] >= 2 && (a[8] == null || a[8] >= .99) && Math.round(a[9] || 0) === 0); } catch (e) { return false; } };
 function items(J) {
  J.done = true;
  try {
   const [cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side] = J.a;
   const vn = VN;
   const hid = (() => { try { const pid = Wn.__v17hp, gr = pid && V17.heroGear ? V17.heroGear(pid) : null, it = gr && V17.BY[gr.helmet]; return !!(it && it.hat601); } catch (e) { return false; } })();   // the Santa hat: the tricorn replaces it (fix 2's rule)
   if (!vn || hid || gray || off3() || !isDavy(kit) || !(k >= 2)) return;
   const bn = baseOf(vn), fb = bn && RL12.FR[bn], P = fb && itemPx(vn, bn, kit, skin, gray, !!flip);
   if (!P || !P.length) return;
   const sJ = JOB; JOB = null;
   let A, M;
   try { A = measure(J.LH0, bn, pos, k, !!flip, side, kit, skin); M = A && fitHelm(P, bn, !!flip, k, A, gray, kit, skin); } finally { JOB = sJ; }   // canvas px from x0 / y0, on HIS helmet
   if (!M) return;
   let gx0; DAVY++; try { gx0 = lobbyHeroGeo(cx, pos, k, flip, side).x0; } finally { DAVY--; }
   const x0 = gx0 + Math.round(slide || 0), y0 = Math.round(feetY - fb[1] * k), cut = Math.max(1, fb[1] - 12);
   const br = J.inner && v579park(J.a) ? 0 : Math.round((Math.sin((t || 0) * 2.4) + 1) * .75), a0 = g.globalAlpha;   // the same breathe the hero got
   g.globalAlpha = alpha == null ? 1 : alpha;
   for (const [X, Y, c] of M) { g.fillStyle = c; g.fillRect(x0 + X, y0 + Y - (Y < cut * k ? br : 0), k, k); }
   g.globalAlpha = a0; LOG.davy2ov = (LOG.davy2ov | 0) + 1;
  } catch (e) { fail('davy2ov', e); }
 }
 function hookInner() {
  if (HOOKED || Wn.__rlHeroLog !== undefined) return;
  const keep = [];
  Wn.__rlHeroLog = { push: function () { try { if (JOB && !JOB.done && !off3()) { JOB.inner = true; items(JOB); } } catch (e) { fail('davy2in', e); } return keep.length; } };
  HOOKED = true;
 }
 function hookDavy2() {
  hookInner();
  const LF0 = Wn.lobbyFrame;
  if (typeof LF0 === 'function' && !LF0.__f659d) {
   const LF1 = function () {
    const n = LF0.apply(this, arguments);
    try {
     if (off3() || DAVY <= 0) return n;
     const b = baseOf(n); if (!b) return n;
     const pid = Wn.__v17hp, gr = pid && V17.heroGear ? V17.heroGear(pid) : null;
     if (!headOn(gr)) return n;
     VN = n; LOG.davy2 = (LOG.davy2 | 0) + 1; return b;
    } catch (e) { fail('davy2lf', e); return n; }
   };
   for (const q in LF0) try { LF1[q] = LF0[q]; } catch (e) {}
   LF1.__f659d = 1; Wn.lobbyFrame = LF1;
  }
  const LH0 = Wn.lobbyHero;
  if (typeof LH0 === 'function' && !LH0.__f659d) {
   const LH1 = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
    VN = null;
    const J = { a: arguments, LH0: LH0, done: false }, J0 = JOB; JOB = J;
    let r;
    try { r = LH0.apply(this, arguments); } finally { JOB = J0; }
    if (!J.done && !HOOKED) { J.inner = false; items(J); }   // no inner hook: draw after the hero (no idle-anim sync)
    VN = null;
    return r;
   };
   for (const q in LH0) try { LH1[q] = LH0[q]; } catch (e) {}
   LH1.__f659d = 1; Wn.lobbyHero = LH1;
  }
 }
 setTimeout(() => { try { hookDavy2(); } catch (e) { fail('davy2', e); } }, 1600);
})();
