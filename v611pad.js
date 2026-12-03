/* v611pad.js - Bagga Lax 1.6 B11 (Friday): THE GAME SHOWS SMALLER ON iPAD
 * Bug (Charlie, iPad): the whole game sat in a short strip with black bars above and below.
 * Cause: the game draws a fixed 180-unit-tall picture and only adapts its WIDTH (W 300..400 units). Phones are 16:9 or wider,
 *   so 180 tall always fills them. An iPad is 4:3 .. 3:2: W hits its 300 minimum, the picture is width-bound, and
 *   1024x768 got a 1024x614 game (154 px of black), 1366x1024 got 1366x820 (204 px).
 * Fix (phones never change: every rule below only switches on when the screen is taller than 300:180, i.e. never on a phone):
 *   1. IN A MATCH (live play, faceoffs, defense, stoppages): the view is simply taller. game.js resize() now asks RL611H for
 *      H (game.js: `const H` -> `let H`, plus one line in resize()). H = 300 * height / width (225 on a 4:3 iPad, cap 240), so the
 *      field fills the iPad edge to edge at the same pixel size as before; HUD, scoreboard and buttons keep their anchors
 *      (top / bottom), the camera just shows more of the field and stands.
 *   2. MENUS (lobby, PLAY list, hubs, shop, locker, pregame ...): every menu is laid out for 180 units, so a menu keeps its
 *      300x180 layout, centred, and the canvas runs on above and below it (like v473safe does for the iPhone notch sides):
 *      the frame is cleared in the page colour, full-height backgrounds and full-width header / footer bars are carried on
 *      to the screen edges, the base transform is moved down by the top strip, and cv.getBoundingClientRect() + #ui (the tap
 *      overlay) answer the 180-tall band, so every tap maps exactly as on a phone.
 *   3. Switching match <-> menu re-runs resize() once (canvas re-allocated once per switch, not per frame).
 *   4. Team benches (drawn at the old picture bottom, H - 1, where the sitting players are placed) are drawn with H = 180
 *      in the taller match view, so the seats, the box bench glass and the players stay together.
 * Read-back: window.PAD611 { mode: 'off'|'tall'|'band', H, tu, bu, switches }.
 * Kill switch: window.__rl_no611pad = true (read on every resize: old letterboxed layout).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.PAD611 || typeof Wn.resize !== 'function' || typeof cv === 'undefined' || typeof off === 'undefined') return;
 const S = Wn.PAD611 = { mode: 'off', H: 180, tu: 0, bu: 0, switches: 0, err: [] };
 const fail = (w, e) => { if (S.err.length < 20) S.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const killed = () => !!(Wn.__rl_no611pad || Wn.__rl_v124gb);
 const MATCH = { live: 1, faceoff: 1, defense: 1, banner: 1, cpu: 1, qbreak: 1, penalty: 1, timeout: 1, netview: 1, playbook: 1, coachPick: 1, subs: 1 };
 function inMatch() {
  try { return !!(typeof game !== 'undefined' && game && !game.over && MATCH[screen]); } catch (e) { return false; }
 }
 const tallScreen = (iw, ih, portrait) => !portrait && iw * 180 < 300 * ih;
 // game.js resize() calls this for H (falls back to 180 when this file is not loaded)
 Wn.RL611H = function (iw, ih, portrait) {
  if (killed() || !tallScreen(iw, ih, portrait) || !inMatch()) return 180;
  return Math.max(180, Math.min(240, Math.round(300 * ih / iw)));
 };
 function vp() {
  const vv = Wn.visualViewport, q = typeof vp2318 === 'function' ? vp2318() : null;
  const iw = q ? q[0] : Math.round(vv ? Math.min(Wn.innerWidth, vv.width * vv.scale) : Wn.innerWidth);
  const ih = q ? q[1] : Math.round(vv ? Math.min(Wn.innerHeight, vv.height * vv.scale) : Wn.innerHeight);
  return [iw, ih];
 }
 const gx = off.getContext('2d');
 const P = CanvasRenderingContext2D.prototype, fillRect0 = P.fillRect, drawImage0 = P.drawImage, getT0 = P.getTransform, translate0 = P.translate, setT0 = P.setTransform;
 const uiEl = D.getElementById('ui');
 // ---------- band mode (menus on a tall screen) ----------
 function band(on, iw, ih) {
  if (!on) {
   if (S.mode === 'band') { cv.style.height = Math.round(H * SCALE) + 'px'; if (uiEl) { uiEl.style.top = ''; uiEl.style.height = ''; uiEl.style.bottom = ''; } }
   S.tu = S.bu = 0; return;
  }
  const tot = Math.ceil(ih / SCALE - 0.01), extra = Math.max(0, tot - H), tu = Math.floor(extra / 2), bu = extra - tu;
  S.tu = tu; S.bu = bu;
  const k = SCALE, chFull = Math.round((H + tu + bu) * k);
  cv.style.height = chFull + 'px';
  const ph = Math.round(chFull * DPR); if (cv.height !== ph) cv.height = ph;
  off.height = (H + tu + bu) * RR; g.imageSmoothingEnabled = false;
  if (uiEl) { uiEl.style.top = Math.round(tu * k) + 'px'; uiEl.style.height = Math.round(H * k) + 'px'; uiEl.style.bottom = 'auto'; }
 }
 const R0 = Wn.resize;
 Wn.resize = function () {
  const r = R0.apply(this, arguments);
  try {
   const [iw, ih] = vp(), port = ih > iw * 1.05;
   const tall = !killed() && tallScreen(iw, ih, port);
   const m = !tall ? 'off' : H > 180 ? 'tall' : 'band';
   if (m !== S.mode) S.switches++;
   band(m === 'band', iw, ih);
   S.mode = m; S.H = H;
  } catch (e) { fail('resize', e); }
  return r;
 };
 // base transform: the menu's (0,0) sits S.tu units below the top edge of the buffer
 const ST0 = gx.setTransform;   // v473safe's instance wrapper (or the prototype)
 gx.setTransform = function (a, b, c, d, e, f) {
  const r = ST0.apply(this, arguments);
  if (S.mode === 'band' && S.tu && arguments.length >= 6 && a === RR && d === RR && !b && !c && !f) translate0.call(this, 0, S.tu);
  return r;
 };
 const atBase = m => S.mode === 'band' && m.a === RR && m.d === RR && !m.b && !m.c && Math.abs(m.f - S.tu * RR) < 0.01;
 const FR1 = gx.fillRect;
 gx.fillRect = function (x, y, w, h) {
  if (S.mode === 'band' && (S.tu || S.bu) && w > 0 && h > 0) {
   const T0 = y <= 0.5, B0 = y + h >= H - 0.5, full = w >= W - 0.5;
   if ((T0 && B0 || full && (T0 || B0)) && h < H + 8 && atBase(getT0.call(this))) {
    const y0 = T0 ? -S.tu : y, y1 = B0 ? H + S.bu : y + h;
    return FR1.call(this, x, y0, w, y1 - y0);
   }
  }
  return FR1.apply(this, arguments);
 };
 const DI1 = gx.drawImage;
 gx.drawImage = function (img, a1, a2, a3, a4, a5, a6, a7, a8) {
  const n = arguments.length;
  if (S.mode === 'band' && (S.tu || S.bu) && (n === 5 || n === 9)) {
   const dy = n === 5 ? a2 : a6, dh = n === 5 ? a4 : a8;
   if (dy <= 0.5 && dy + dh >= H - 0.5 && dh < H + 8 && atBase(getT0.call(this))) {
    // full-height background art: carried on over the top / bottom strips
    if (n === 5) return DI1.call(this, img, a1, -S.tu, a3, H + S.tu + S.bu);
    return DI1.call(this, img, a1, a2, a3, a4, a5, -S.tu, a7, H + S.tu + S.bu);
   }
  }
  return DI1.apply(this, arguments);
 };
 // taps: the canvas answers the 180-tall band (toLogical, v607 hit-tests, v605 press flash all read this)
 const GBR = cv.getBoundingClientRect;
 cv.getBoundingClientRect = function () {
  const r = GBR.call(this);
  if (S.mode !== 'band' || !(S.tu + S.bu)) return r;
  const k = r.height / (H + S.tu + S.bu), y = r.top + S.tu * k, h = H * k;
  try { return new DOMRect(r.left, y, r.width, h); } catch (e) { return { left: r.left, top: y, right: r.right, bottom: y + h, width: r.width, height: h, x: r.left, y: y }; }
 };
 // every frame: switch match <-> menu when needed; in band mode clear the whole buffer first (the strips have no owner)
 const RD0 = Wn.render;
 if (typeof RD0 === 'function') Wn.render = function () {
  try {
   if (!killed() || S.mode !== 'off') {
    const [iw, ih] = vp(), port = ih > iw * 1.05;
    if (tallScreen(iw, ih, port) || S.mode !== 'off') {
     const want = killed() || !tallScreen(iw, ih, port) ? 'off' : inMatch() ? 'tall' : 'band';
     if (want !== S.mode) Wn.resize();
    }
   }
   if (S.mode === 'band') { gx.save(); setT0.call(gx, 1, 0, 0, 1, 0, 0); gx.fillStyle = '#0b0f14'; fillRect0.call(gx, 0, 0, off.width, off.height); gx.restore(); }
  } catch (e) { fail('render', e); }
  return RD0.apply(this, arguments);
 };
 // the team benches are drawn at the bottom of the 180-tall picture (H - 1), where the sitting players are placed: in a
 // taller match view they are drawn with H = 180 so seats, glass and players stay together
 const DB0 = Wn.drawBench;
 if (typeof DB0 === 'function') Wn.drawBench = function () {
  if (S.mode !== 'tall' || H === 180) return DB0.apply(this, arguments);
  const h0 = H; H = 180;
  try { return DB0.apply(this, arguments); } finally { H = h0; }
 };
 try { Wn.resize(); } catch (e) { fail('init', e); }
})();
