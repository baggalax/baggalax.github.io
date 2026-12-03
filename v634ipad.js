/* v634ipad.js - BAGGA LAX 1.6 B30 (Friday): iPAD BOX GAME - ZOOMED OUT + CENTRED, RINK UNCHANGED. Load after v611pad.js, v603boxrink.js, v473safe.js.
 * Ask (Charlie): on iPad the box rink covered the whole screen (button column on the rink). Keep the rink EXACTLY the same in
 *  game units (physics / positions / distances, phone vs iPad online unchanged); only change the DISPLAY: zoom the box game out
 *  a little so a crowd strip is free on the right for a bigger column, and centre the game vertically (no huge empty band).
 * How (kill __rl_no634ipad, read live; box matches on a tall screen = iPad only, phones + field untouched):
 *  - the game is laid out like a phone: H = 180, W = the iPad's normal width x 1.15 (the zoom), scale = screen width / W.
 *  - ONE vertical offset (tu units): the whole picture (scoreboard, rink, benches, bottom HUD row, buttons) is drawn tu units
 *    down (base transform), the canvas element answers that band (cv.getBoundingClientRect -> toLogical: taps, aim, move
 *    stick) and the DOM tap layer #ui is moved to the same band - so every touch maps exactly as before. The spare height is
 *    split evenly above and below and filled with the arena crowd (copied from the stands right of the rink), never black.
 *  - the rink length is still worked out from the UN-zoomed width (BOX603RINK.len), so FL / GX / every distance is identical.
 *  X634Z.on() tells v634boxlay that the bigger iPad column applies.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.X634Z || Wn.__rl_v124gb || typeof cv === 'undefined' || typeof off === 'undefined') return;
 const Z = 1.15;
 const S = { on: false, tu: 0, bu: 0, Wz: 0 };
 const LOG = { err: 0, errs: [], resz: 0, len: 0, fill: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const killed = () => !!(Wn.__rl_no634ipad || Wn.__rl_no611pad || Wn.__rl_v124gb);
 const tall = (iw, ih) => !(ih > iw * 1.05) && iw * 180 < 300 * ih;
 const MATCH = { live: 1, faceoff: 1, defense: 1, banner: 1, cpu: 1, qbreak: 1, penalty: 1, timeout: 1, netview: 1, playbook: 1, coachPick: 1, subs: 1 };
 const boxMatch = () => { try { return typeof game !== 'undefined' && !!game && !!game.box601 && !game.over && !!MATCH[screen]; } catch (e) { return false; } };
 function vp() {
  const vv = Wn.visualViewport, q = typeof vp2318 === 'function' ? vp2318() : null;
  const iw = q ? q[0] : Math.round(vv ? Math.min(Wn.innerWidth, vv.width * vv.scale) : Wn.innerWidth);
  const ih = q ? q[1] : Math.round(vv ? Math.min(Wn.innerHeight, vv.height * vv.scale) : Wn.innerHeight);
  return [iw, ih];
 }
 const want = () => { if (killed() || !boxMatch()) return false; const [iw, ih] = vp(); return tall(iw, ih); };
 // the width this iPad has WITHOUT the zoom (v611 tall match view): the rink is sized from it, as before
 function baseW() { const [iw, ih] = vp(); const h = Math.max(180, Math.min(240, Math.round(300 * ih / iw))); return Math.max(300, Math.min(400, Math.round(h * iw / ih))); }
 const uiEl = D.getElementById('ui');
 function apply() {
  const [iw, ih] = vp();
  const dpr = Math.min(Wn.devicePixelRatio || 1, 3);
  H = 180; W = Math.min(400, Math.round(baseW() * Z)); SCALE = iw / W;
  if (H * SCALE > ih) SCALE = ih / H;   // never taller than the screen
  const tot = Math.ceil(ih / SCALE - 0.01), extra = Math.max(0, tot - H), tu = Math.floor(extra / 2), bu = extra - tu;
  S.tu = tu; S.bu = bu; S.Wz = W;
  const cw = Math.round(W * SCALE), ch = Math.round((H + tu + bu) * SCALE);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr); if (cv.width !== pw) cv.width = pw; if (cv.height !== ph) cv.height = ph;
  RR = Math.max(1, Math.min(5, Math.round(SCALE * dpr)));
  off.width = W * RR; off.height = (H + tu + bu) * RR;
  try { g.imageSmoothingEnabled = false; } catch (e) {}
  if (uiEl) { uiEl.style.top = Math.round(tu * SCALE) + 'px'; uiEl.style.height = Math.round(H * SCALE) + 'px'; uiEl.style.bottom = 'auto'; }
  LOG.resz++;
 }
 function unapply() { if (uiEl) { uiEl.style.top = ''; uiEl.style.height = ''; uiEl.style.bottom = ''; } S.tu = S.bu = 0; }
 try {
  const R0 = Wn.resize;
  if (typeof R0 === 'function') Wn.resize = function () {
   const r = R0.apply(this, arguments);
   try { const w = want(); if (w) { apply(); S.on = true; } else if (S.on) { S.on = false; unapply(); R0.apply(this, arguments); } } catch (e) { fail('resize', e); }
   return r;
  };
 } catch (e) { fail('wrapResize', e); }
 // the one offset: base transform tu units down
 try {
  const gx = off.getContext('2d'), ST0 = gx.setTransform, tr0 = CanvasRenderingContext2D.prototype.translate;
  gx.setTransform = function (a, b, c, d, e, f) {
   const r = ST0.apply(this, arguments);
   if (S.on && S.tu && arguments.length >= 6 && a === RR && d === RR && !b && !c && !f) tr0.call(this, 0, S.tu);
   return r;
  };
 } catch (e) { fail('wrapT', e); }
 // ... and the same offset for every touch (toLogical and every hit-test read the canvas box)
 try {
  const GBR = cv.getBoundingClientRect;
  cv.getBoundingClientRect = function () {
   const r = GBR.call(this);
   if (!S.on || !(S.tu + S.bu)) return r;
   const k = r.height / (H + S.tu + S.bu), y = r.top + S.tu * k, h = H * k;
   try { return new DOMRect(r.left, y, r.width, h); } catch (e) { return { left: r.left, top: y, right: r.right, bottom: y + h, width: r.width, height: h, x: r.left, y: y }; }
  };
 } catch (e) { fail('wrapGBR', e); }
 // a crowd tile (dark stands + fans, like the arena stands), made once per pixel size
 let CT = null, CTr = 0;
 function crowd(rr) {
  if (CT && CTr === rr) return CT;
  const u = 48, v = 24, c = D.createElement('canvas'); c.width = u * rr; c.height = v * rr;
  const x = c.getContext('2d'); x.fillStyle = '#141a26'; x.fillRect(0, 0, c.width, c.height);
  let sd = 1234567; const rnd = () => { sd = (sd * 1103515245 + 12345) >>> 0; return (sd >>> 8) / 16777216; };
  const COLS = ['#2a3550', '#3a4766', '#56607a', '#7a6a58', '#8a4a3a', '#4a6a8a', '#c0a070', '#6a2a2a', '#d8d0c0'];
  for (let row = 0; row < v; row += 3) { x.fillStyle = '#0c1018'; x.fillRect(0, (row + 2) * rr, c.width, rr); for (let col = (row / 3) % 2; col < u; col += 2) { if (rnd() < .78) { x.fillStyle = COLS[Math.floor(rnd() * COLS.length)]; x.fillRect(col * rr, row * rr, rr, rr * 2); } } }
  CT = c; CTr = rr; return c;
 }
 // the spare strips: the arena crowd (the stands right of the rink, tiled), never empty
 try {
  const RD0 = Wn.render;
  if (typeof RD0 === 'function') Wn.render = function () {
   try { const w = want(); if (w !== S.on) Wn.resize(); } catch (e) { fail('sw', e); }
   const r = RD0.apply(this, arguments);
   try {
    if (S.on && (S.tu || S.bu)) {
     const gx = off.getContext('2d'); gx.save(); gx.setTransform(1, 0, 0, 1, 0, 0);
     const t = crowd(RR), tw = t.width, th = t.height;
     const fillStrip = (y0, hh) => { for (let y = y0; y < y0 + hh; y += th) for (let x = 0; x < off.width; x += tw) gx.drawImage(t, 0, 0, tw, Math.min(th, y0 + hh - y), x, y, tw, Math.min(th, y0 + hh - y)); };
     if (S.tu) fillStrip(0, S.tu * RR);
     if (S.bu) fillStrip((S.tu + H) * RR, S.bu * RR);
     gx.restore(); LOG.fill++;
    }
   } catch (e) { fail('fill', e); }
   return r;
  };
 } catch (e) { fail('wrapRender', e); }
 // the rink length from the un-zoomed width (same rink as before on this iPad)
 try {
  const R = Wn.BOX603RINK;
  if (R && typeof R.len === 'function') {
   const L0 = R.len;
   R.len = function (w) {
    try { if (!killed() && typeof W === 'number' && w === W) { const [iw, ih] = vp(); if (tall(iw, ih)) { const b = baseW(); if (b !== w) { LOG.len++; return L0.call(this, b); } } } } catch (e) { fail('len', e); }
    return L0.apply(this, arguments);
   };
  }
 } catch (e) { fail('wrapLen', e); }
 Wn.X634Z = { LOG, S, on: () => S.on, Z: Z, baseW: baseW };
})();
