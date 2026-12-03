/* v617hud.js - BAGGA LAX 1.6 B15 (Friday). In-game HUD: pause in the top bar, hide-UI toggle, lower shot buttons + layout
 * editor, island side from the orientation. Load after v616fix.js (late loader list in v361p.js).
 * 1) PAUSE IN THE TOP BAR (kill __rl_no617pause)
 *  Ask (Charlie): pause sat on the field / rink (v463pz + v582hud: x 4, y 17, on the BAGGA LAX board). Now it lives in the score
 *  bar, in the gap left of CLIP (right of the clock / jumbotron), CLIP style plate, tap box = the whole bar height. Same box is
 *  used by game.js drawHUD and practice18 drawPracHud (V463PZ.box), so field, box and practice all move. The level tag (FISH...)
 *  keeps fitting around it (v39b hudPlace reads the top-bar hit boxes).
 * 2) HIDE-UI TOGGLE (kill __rl_no617hide)
 *  Small X bottom-right (eye icon when hidden). Hidden = no PLAYBOOK / CHIRP / SUB, no OFFENSE SET / MAN-ZONE chips
 *  (drawGameButtons, drawPlaybookBtn, drawChirpBtn skipped, so their taps go too), no THEIR D / THEIR O label. Score bar,
 *  clock, TIMEOUT, CLIP, pause, shot column, joystick, DOWN, prompts stay. Remembered for the session (sessionStorage).
 * 3) SHOT COLUMN LOWER + EDIT BUTTON LAYOUT (kill __rl_no617lay)
 *  Default: field = the 4 buttons stacked from the bottom-right thumb area up (28 u tall max); box = a 2 x 2 block under the
 *  cage rows. SETTINGS > CONTROLS > EDIT BUTTON LAYOUT: drag the buttons over a sample screen (OFFENCE: BTB FAKE PASS JUMP,
 *  DEFENCE: CHECK SWITCH), RESET DEFAULT, SAVE, CANCEL. Saved as screen fractions (centres) in rl_btnlay617 (new key, this
 *  device only). Used by every mode with the column (field, box, practice); swaps with possession. Buttons stay inside the
 *  safe area (never in the score bar, never on the X toggle) and can't overlap (a drop on another button goes back).
 *  The field strip (v612fieldcam) keeps following the DEFAULT column.
 * 4) ISLAND SIDE (kill __rl_no617ori)
 *  iOS reports the same left / right inset in both landscape ways, so the column always kept clear of the right inset.
 *  screen.orientation.angle (or window.orientation) says where the island is: 90 = island LEFT (right inset free, the column
 *  goes out to half the inset = clear of the rounded corner), 270 / -90 = island RIGHT (column inside the safe edge). The strip
 *  follows in both. Debug readout: window.__rl_dbgori = 1.
 * No item ids, existing storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.HUD617) return;
 const L = Wn.HUD617 = { err: [], pause: 0, hid: 0 };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const isPaused = () => { try { return !!paused; } catch (e) { return false; } };
 const PLAY = { faceoff: 1, live: 1, defense: 1, banner: 1, cpu: 1, netview: 1 };
 const inPlay = () => { const G = G0(); return !!G && !G.tutorial && !!PLAY[scr()] && !isPaused(); };

 /* ---------- 4) island side ---------- */
 function angle() {
  try { const so = Wn.screen && Wn.screen.orientation; if (so && typeof so.angle === 'number') return so.angle; } catch (e) {}   // Wn.screen: the game's own global 'screen' (a string) hides the real one
  try { if (typeof Wn.orientation === 'number') return Wn.orientation; } catch (e) {}
  return null;
 }
 const ORI = Wn.ORI617 = {
  side() { if (Wn.__rl_no617ori) return ''; const a = angle(); if (a === 90) return 'L'; if (a === 270 || a === -90) return 'R'; return ''; },
  angle: angle, n: 0
 };
 const bump = () => { ORI.n++; };
 try { Wn.addEventListener('orientationchange', bump); if (Wn.screen.orientation && Wn.screen.orientation.addEventListener) Wn.screen.orientation.addEventListener('change', bump); } catch (e) {}

 /* ---------- 1) pause in the top bar ---------- */
 const offP = () => !!(Wn.__rl_no617pause || Wn.__rl_v124gb);
 function topBox() {
  const G = G0(), cx = W / 2, clipX = W - 92 - 1 - 4 - 22;
  let half = 16;
  try { if (G) { const r1 = G.brave ? 'BRAVEHEART' : perLabel(G) + ' ' + (G.ot ? 'SUDDEN' : fmtClock(G.clock)); half = Math.ceil(Math.max(textW(r1, 1), textW('SHOT :00', 1)) / 2); if (G.box601) half = Math.max(half, 25); } } catch (e) {}
  const x0 = Math.ceil(cx + half + 2), x1 = clipX - 2, w = Math.max(12, Math.min(20, x1 - x0));
  return { x: x1 - w - 1, y: 0, w: w + 2, h: 17, ix: x1 - w, iy: 2, t617: 1 };
 }
 try {
  const P = Wn.V463PZ;
  if (P && typeof P.box === 'function') {
   const B0 = P.box, D0 = P.draw;
   P.box = function () { if (offP()) return B0.apply(this, arguments); try { L.pause++; return topBox(); } catch (e) { fail('pbox', e); return B0.apply(this, arguments); } };
   P.draw = function (b) {
    if (!b || !b.t617) return D0.apply(this, arguments);
    const x = b.ix, w = b.w - 2, y = 2, h = 13;
    rect(x, y + 1, w, h - 1, '#000'); rect(x, y, w, h - 1, 'rgba(40,50,60,.9)'); rect(x, y, w, 1, 'rgba(255,255,255,.25)');
    const c = Math.round(x + w / 2); rect(c - 3, y + 3, 2, 6, '#fff'); rect(c + 1, y + 3, 2, 6, '#fff');
   };
  }
 } catch (e) { fail('pz', e); }

 /* ---------- 2) hide-UI toggle ---------- */
 const offH = () => !!(Wn.__rl_no617hide || Wn.__rl_v124gb);
 let HID = false; try { HID = sessionStorage.getItem('rl_hideui617') === '1'; } catch (e) {}
 const hiding = () => HID && !offH() && inPlay();
 function setHid(v) { HID = !!v; try { sessionStorage.setItem('rl_hideui617', HID ? '1' : '0'); } catch (e) {} try { SFX.tap && SFX.tap(); } catch (e) {} }
 L.setHid = setHid; L.hidden = () => HID;
 // B15 QA (Jonny): v39pb puts PLAYBOOK in the first free spot of the top bar / bottom row, judged by the hit boxes ALREADY
 // registered this frame; PAUSE, the shot column and the X register later, so on D it took PAUSE's gap and in box it sat
 // under PASS / the X. Their boxes are added as invisible placeholders while PLAYBOOK picks its spot (kill __rl_no617pb).
 try {
  const PB0 = Wn.drawPlaybookBtn;
  if (typeof PB0 === 'function') Wn.drawPlaybookBtn = function () {
   const ph = [];
   try {
    if (!Wn.__rl_no617pb && typeof screenKey === 'function') {
     const k0 = screenKey() + '|', add = (n, r) => { if (r && isFinite(r.x)) { const o = { key: k0 + n + '617~', label: n, x: r.x, y: r.y, w: r.w, h: r.h, fn: () => {} }; ph.push(o); uiSpecs.push(o); } };
     try { if (!offP() && Wn.V463PZ) add('PAUSE', V463PZ.box()); } catch (e) {}
     try { if (!offH()) add('UI', xBox()); } catch (e) {}
     try { if (Wn.HUD614 && HUD614.layout) { const m0 = HUD614.mode && HUD614.mode(); for (const m of ['O', 'D']) { const d = HUD614.layoutDef(), o = BTN.apply(d, m, !!(G0() && G0().box601)); for (const k of ['s1', 's2', 's3', 's4', 's5']) if (o[k]) add('COL' + m + k, o[k]); } } } catch (e) {}
    }
   } catch (e) {}
   try { return PB0.apply(this, arguments); }
   finally { for (const o of ph) { const i = uiSpecs.indexOf(o); if (i >= 0) uiSpecs.splice(i, 1); } }
  };
 } catch (e) { fail('pb', e); }
 for (const n of ['drawGameButtons', 'drawPlaybookBtn', 'drawChirpBtn']) {
  try { const F = Wn[n]; if (typeof F !== 'function') continue; Wn[n] = function () { if (hiding()) { L.hid++; return; } return F.apply(this, arguments); }; } catch (e) { fail('w' + n, e); }
 }
 // THEIR D / THEIR O label: textW(label) -> rect(plate) -> text(label); hide the plate and the text
 let skipR = 0;
 const RE_TD = /^THEIR [DO]: /;
 try {
  const TW0 = Wn.textW, R0 = Wn.rect, T0 = Wn.text;
  if (typeof TW0 === 'function') Wn.textW = function (s) { if (skipR === 0 && typeof s === 'string' && RE_TD.test(s) && hiding()) skipR = 2; return TW0.apply(this, arguments); };
  if (typeof R0 === 'function') Wn.rect = function () { if (skipR === 2) { skipR = 1; return; } return R0.apply(this, arguments); };
  if (typeof T0 === 'function') Wn.text = function (s) { if (typeof s === 'string' && RE_TD.test(s) && hiding()) { skipR = 0; return; } if (skipR === 1) skipR = 0; return T0.apply(this, arguments); };
 } catch (e) { fail('td', e); }
 function xBox() {
  let dy = 0; try { dy = sa2403Dy(H - 12, 12); } catch (e) {}
  let xr = W - 2, w = 34; try { if (Wn.HUD614 && HUD614.layoutDef) { const d = HUD614.layoutDef(); xr = d.s1.x + d.s1.w; w = d.s1.w; } } catch (e) {}
  // B15 QA (Jonny): under the column's right edge in field AND box (left of the box block it sat on SUB / PLAYBOOK)
  return { x: xr - 16, y: H - 12 - dy, w: 16, h: 11, dy: dy };
 }
 L.xBox = xBox;
 function drawX() {
  const b = xBox(), x = b.x, y = b.y;
  hit('UI617', x - 2, y - 2, b.w + 4, b.h + 3, () => setHid(!HID), HID ? 'SHOW UI' : 'HIDE UI');
  rect(x, y + 1, b.w, b.h - 1, '#000'); rect(x, y, b.w, b.h - 1, 'rgba(20,28,36,.78)'); rect(x, y, b.w, 1, 'rgba(255,255,255,.22)');
  const cx = x + 8, cy = y + 5;
  if (!HID) { for (let i = -2; i <= 2; i++) { px(cx + i, cy + i, '#fff'); px(cx + i, cy - i, '#fff'); px(cx + i + 1, cy + i, '#fff'); px(cx + i + 1, cy - i, '#fff'); } }
  else { rect(cx - 4, cy - 1, 9, 3, '#fff'); rect(cx - 3, cy - 2, 7, 1, '#fff'); rect(cx - 3, cy + 2, 7, 1, '#fff'); rect(cx - 1, cy - 1, 3, 3, '#0b1a20'); px(cx, cy, '#2cc4dc'); }
 }

 /* ---------- 3) column layout ---------- */
 const KEY = 'rl_btnlay617', BW = 34, BH = 22;
 const offL = () => !!(Wn.__rl_no617lay || Wn.__rl_v124gb);
 let SAVED = null, SAVEDraw = null;
 // 1.6 B30 v634 (Friday, kill __rl_no634pinch): PINCH A BUTTON TO RESIZE in EDIT BUTTON LAYOUT. Per-button size (scale, default 1,
 //  min .8, max 1.5) saved with the layout as sz = { f: field, b: box } -> { O: { key: scale }, D: {...} }; old saves = size 1.
 const offPZ = () => !!(Wn.__rl_no634pinch || offL()), SMIN = .8, SMAX = 1.5;
 const sclOf = (S, m, t, k) => { if (offPZ() || !S || !S.sz || !S.sz[m] || !S.sz[m][t]) return 1; const v = +S.sz[m][t][k]; return isFinite(v) && v > 0 ? Math.max(SMIN, Math.min(SMAX, v)) : 1; };
 function loadSaved() { let r = null; try { r = localStorage.getItem(KEY); } catch (e) {} if (r === SAVEDraw) return SAVED; SAVEDraw = r; SAVED = null; try { const o = JSON.parse(r || 'null'); if (o && o.O && o.D) SAVED = o; } catch (e) {} return SAVED; }
 const chkOn = () => !Wn.__rl_no617chk;
 const DKEYS = () => chkOn() ? ['check', 'switch'] : ['hit', 'check', 'switch'];
 const OKEYS = ['btb', 'fake', 'pass', 'jump', 'bull'];
 // B17 (Friday): REMOVE / RESTORE buttons in EDIT BUTTON LAYOUT. New key rl_btnhide619 = { O: [keys], D: [keys] } (per device;
 //  missing = all shown). A hidden button is not drawn and takes no touches in games; RESET DEFAULT shows all. Kill: __rl_no619hide
 const HKEY = 'rl_btnhide619', hideOff = () => !!(Wn.__rl_no619hide || Wn.__rl_v124gb);
 let HID619 = null, HID619raw = null;
 function loadHid() { let r = null; try { r = localStorage.getItem(HKEY); } catch (e) {} if (r === HID619raw && HID619) return HID619; HID619raw = r; HID619 = { O: [], D: [] }; try { const o = JSON.parse(r || "null"); if (o && Array.isArray(o.O) && Array.isArray(o.D)) HID619 = { O: o.O.slice(), D: o.D.slice() }; } catch (e) {} return HID619; }
 const isHid = (t, k) => (k === 'pass' && !!(Wn.LAY620 && LAY620.noPass())) || !hideOff() && loadHid()[t].indexOf(k) >= 0;   // B18 v620lay: no PASS button unless added
 const OFFR = { x: -999, y: -999, w: 0, h: 0 };
 // default rects, by key, for one mode (field / box)
 function defaults(d, isBox) {
  try { if (Wn.LAY620 && LAY620.defaults) { const r620 = LAY620.defaults(d, isBox, xBox().dy); if (r620) return r620; } } catch (e) { fail('lay620', e); }   // B18 v620lay: one stack (kill __rl_no620lay)
  const cy = typeof CY === 'number' ? CY : 90, dy = xBox().dy, xr = d.s1.x + d.s1.w, w = d.s1.w, g2 = 4;
  const y1 = H - 15 - dy;   // bottom edge: above the bottom HUD row + the X toggle (field and box)
  const O = {}, D = {};
  if (isBox) {
   const top = cy + 24, h = Math.max(12, Math.min(26, Math.floor((y1 - top - 3) / 2))), rB = y1 - h, rT = rB - h - 3, cR = xr - w, cL = xr - 2 * w - 3;
   O.btb = { x: cL, y: rT, w: w, h: h }; O.fake = { x: cR, y: rT, w: w, h: h }; O.pass = { x: cL, y: rB, w: w, h: h }; O.jump = { x: cR, y: rB, w: w, h: h };
   O.bull = { x: cR, y: Math.max(21, cy - 23 - h), w: w, h: h };   // above the cage rows, right edge
  } else {
   // top to bottom: BULL, BTB, FAKE, PASS, JUMP (JUMP lowest = thumb)
   const ord = ['bull', 'btb', 'fake', 'pass', 'jump'], n = ord.length, gp = 3, h = Math.max(14, Math.min(22, Math.floor((y1 - 21 - (n - 1) * gp) / n)));   // 22 u max: the block sits low, top stays free
   ord.forEach((k, i) => { O[k] = { x: xr - w, y: y1 - (n - i) * h - (n - 1 - i) * gp, w: w, h: h }; });
  }
  // defence: the same spots in order (CHECK in BTB's, SWITCH in FAKE's); old 3-button set: HIT, CHECK, SWITCH
  DKEYS().forEach((k, i) => { D[k] = Object.assign({}, O[['btb', 'fake', 'pass'][i]]); });
  return { O: O, D: D };
 }
 // the bottom HUD row (CHIRP .. SET / MAN-ZONE / SUB) and the X: custom buttons stay off them
 function hudBand() { let dy = 0; try { dy = sa2403Dy(H - 11, 11); } catch (e) {} const cx = W / 2; return { x: cx - 52, y: H - 17 - dy, w: 165, h: 17 + dy }; }
 function clampR(r) {
  if (Wn.ISL628) r = ISL628.snap(r);   /* B28 v628isl: edge-saved buttons hug this orientation's column edge */
  let x = Math.max(1, Math.min((Wn.ISL624 ? ISL624.xr(W - 1) : W - 1) - r.w, r.x)),   /* B24 v624isl: right edge = the island-safe column edge */ y = Math.max(19, Math.min(H - 1 - r.h, r.y));
  const b = hudBand(), xb = xBox();
  for (const o of [b, { x: xb.x - 2, y: xb.y - 2, w: xb.w + 4, h: xb.h + 3 }]) if (x < o.x + o.w && o.x < x + r.w && y < o.y + o.h && o.y < y + r.h) y = o.y - r.h - 1;
  return { x: Math.round(x), y: Math.round(Math.max(19, y)), w: r.w, h: r.h };
 }
 function custom(isBox) {
  const S = loadSaved(); if (!S) return null;
  const md = isBox ? 'b' : 'f';
  const ovr = (a, b) => a.x < b.x + b.w + 1 && b.x < a.x + a.w + 1 && a.y < b.y + b.h + 1 && b.y < a.y + a.h + 1;
  const mk = (o, t) => { const out = {}, placed = [];
   for (const k in o) { const v = o[k]; if (!Array.isArray(v)) continue; const sc = sclOf(S, md, t, k), bw = Math.round(BW * sc), bh = Math.round(BH * sc); let r = clampR({ x: v[0] * W - bw / 2, y: v[1] * H - bh / 2, w: bw, h: bh });
    // never on top of another button (a save from another screen size, or two pushed off the HUD row): step up, then left
    for (let n = 0; n < 12 && placed.some(q => ovr(q, r)); n++) { const q = placed.find(q => ovr(q, r)); const up = q.y - r.h - 2; r = up >= 19 ? clampR(Object.assign({}, r, { y: up })) : clampR(Object.assign({}, r, { x: q.x - r.w - 2, y: q.y })); }
    out[k] = r; placed.push(r); }
   return out; };
  return { O: mk(S.O, 'O'), D: mk(S.D, 'D') };
 }
 let CK = '', CV = null;
 function rectsFor(d, isBox) {
  const key = [W, H, d.s1.x, d.s1.w, isBox ? 1 : 0, SAVEDraw, chkOn() ? 1 : 0, xBox().dy, Wn.LAY620 && LAY620.passBtn() ? 1 : 0].join('|');
  loadSaved();
  if (CK === key && CV) return CV;
  const def = defaults(d, isBox), cu = custom(isBox);
  CV = { O: Object.assign({}, def.O, cu ? cu.O : {}), D: Object.assign({}, def.D, cu ? cu.D : {}) };
  CK = [W, H, d.s1.x, d.s1.w, isBox ? 1 : 0, SAVEDraw, chkOn() ? 1 : 0, xBox().dy, Wn.LAY620 && LAY620.passBtn() ? 1 : 0].join('|');
  return CV;
 }
 const BTN = Wn.BTN617 = {
  KEY: KEY,
  apply(d, m, isBox) {
   if (offL() || !d || !d.s1) return d;
   const R = rectsFor(d, isBox), o = Object.assign({}, d);
   if (m === 'O') { o.s1 = R.O.btb; o.s2 = R.O.fake; o.s3 = R.O.pass; o.s4 = R.O.jump; if (!Wn.__rl_no617bull) o.s5 = R.O.bull; }
   else if (chkOn()) { o.s1 = R.D.check; o.s2 = R.D.switch; o.s3 = R.D.switch; o.s4 = R.O.jump; }
   else { o.s1 = R.D.hit; o.s2 = R.D.check; o.s3 = R.D.switch; o.s4 = R.O.jump; }
   const lo = [o.s1, o.s2, o.s3, o.s4].concat(o.s5 ? [o.s5] : []).reduce((a, r) => Math.min(a, r.x), W);
   o.gap = { x: lo, y: Math.max(o.s1.y + o.s1.h, o.s4.y + o.s4.h) + 2, w: d.s1.w, h: 1 };
   if (!hideOff()) {   // B17: removed buttons go off screen (not drawn, no touches)
    if (m === 'O') { [['s1', 'btb'], ['s2', 'fake'], ['s3', 'pass'], ['s4', 'jump'], ['s5', 'bull']].forEach(([s, k]) => { if (o[s] && isHid('O', k)) o[s] = OFFR; }); }
    else if (chkOn()) { if (isHid('D', 'check')) o.s1 = OFFR; if (isHid('D', 'switch')) { o.s2 = OFFR; o.s3 = OFFR; } o.s4 = OFFR; }
    else { if (isHid('D', 'hit')) o.s1 = OFFR; if (isHid('D', 'check')) o.s2 = OFFR; if (isHid('D', 'switch')) o.s3 = OFFR; }
   }
   return o;
  },
  rects: rectsFor, defaults: defaults
 };

 /* ---------- render: X toggle + orientation readout ---------- */
 const RD0 = Wn.render;
 Wn.render = function () {
  const r = RD0.apply(this, arguments);
  try {
   const show = !offH() && inPlay() && !(G0() && G0().brave);
   const dbg = !!Wn.__rl_dbgori;
   if (show || dbg) {
    g.save();
    try {
     g.setTransform(RR, 0, 0, RR, 0, 0); g.globalAlpha = 1;
     if (show) drawX();
     if (dbg) {
      let s = ''; try { const S4 = Wn.RL473 || {}, env = S4.env || {}; s = 'ORI A=' + angle() + ' WO=' + (typeof Wn.orientation === 'number' ? Wn.orientation : '-') + ' ISL=' + (ORI.side() || '?') + ' L=' + Math.round(+env.l || 0) + ' R=' + Math.round(+env.r || 0) + ' RU=' + Math.round(+S4.ru || 0) + ' W=' + Math.round(W); } catch (e) { s = 'ORI ?'; }
      const tw = textW(s, 1) + 4; rect(2, 19, tw, 8, 'rgba(0,0,0,.8)'); text(s, 4, 20, 1, '#7dff7a');
     }
    } finally { g.restore(); }
   }
  } catch (e) { fail('render', e); }
  return r;
 };

 /* ---------- 5) BULL DODGE button (kill __rl_no617bull) ----------
  * HOLD it: after the game's own bull hold time (BULL.press = DZ.hitHold) the game's doBull fires toward the move stick (else the
  * way he faces): same target pick, odds (strength + run speed vs the defender's strength / D), truck / stood-up outcomes.
  * Release before that = nothing (HOLD hint). Release ends the hold. */
 const BU = { p: null, fired: 0, hint: -9, n: 0 };
 const offB = () => !!(Wn.__rl_no617bull || Wn.__rl_v124gb);
 const tS = () => performance.now() / 1e3;
 const press = () => { try { return BULL.press || .3; } catch (e) { return .3; } };
 BTN.bull = {
  on: () => !!BU.p,
  k: () => BU.p && !BU.fired ? Math.min(1, (tS() - BU.p.t0) / press()) : 0,
  lab: () => BU.p ? (BU.fired ? 'GO!' : 'HOLD') : (tS() - BU.hint < .8 ? 'HOLD' : null),
  st: BU
 };
 function bullDir() {
  try { const m = Wn.V472PASS && V472PASS.moveDir ? V472PASS.moveDir() : null; if (m && (m.x || m.y)) return [m.x, m.y]; } catch (e) {}
  try { return bullFwd(); } catch (e) { return [1, 0]; }
 }
 function bullTick() {
  if (!BU.p || BU.fired) return;
  if (tS() - BU.p.t0 >= press()) { BU.fired = 1; let r = null; try { const d = bullDir(); r = doBull(d[0], d[1]); } catch (e) { fail('bull', e); } if (r) BU.n++; }
 }
 Wn.addEventListener('pointerdown', e => {
  try {
   if (offB()) return; const k = e.target && e.target.dataset && e.target.dataset.k; if (!k || !/\|bull614$/.test(k)) return;
   e.preventDefault(); e.stopPropagation(); BU.p = { id: e.pointerId, t0: tS() }; BU.fired = 0;
  } catch (x) { fail('bpd', x); }
 }, true);
 const bUp = e => { if (!BU.p || e.pointerId !== BU.p.id) return; if (!BU.fired) BU.hint = tS(); BU.p = null; };
 Wn.addEventListener('pointerup', bUp, true); Wn.addEventListener('pointercancel', bUp, true);
 try { const ST0 = Wn.step; Wn.step = function () { const r = ST0.apply(this, arguments); try { if (BU.p && !inPlay()) BU.p = null; bullTick(); } catch (e) { fail('btick', e); } return r; }; } catch (e) { fail('bstep', e); }

 /* ---------- 6) no hold-anywhere gestures while the button column is up (kill __rl_no617hold) ----------
  * Offence: the game's "hold the right side = bull dodge" (bullArmed) is off: only BULL bull-dodges.
  * Defence: the right-side hold on their carrier (role 'dhold': tap = check, hold = hit) does nothing: only CHECK does. */
 const gate = () => { try { return !Wn.__rl_no617hold && !Wn.__rl_v124gb && !!(Wn.HUD614 && !HUD614.off && HUD614.own && HUD614.own()); } catch (e) { return false; } };
 L.gate = gate; L.gated = { bull: 0, dhold: 0 };
 try { const BA0 = Wn.bullArmed; if (typeof BA0 === 'function') Wn.bullArmed = function (pt) { if (pt && !pt.pad617 && gate()) { return false; } return BA0.apply(this, arguments); }; } catch (e) { fail('ba', e); }
 let NOHOLD = 0;
 try {
  const IU0 = Wn.inUp;
  if (typeof IU0 === 'function') Wn.inUp = function (id) {
   let pt = null; try { pt = pointers.get(id); } catch (e) {}
   const gated = !!(pt && pt.role === 'dhold' && pt.pad && gate());
   if (gated) { NOHOLD++; L.gated.dhold++; }
   try { return IU0.apply(this, arguments); } finally { if (gated) NOHOLD--; }
  };
  for (const n of ['dHit', 'dCheck']) { const F = Wn[n]; if (typeof F === 'function') Wn[n] = function () { if (NOHOLD) return null; return F.apply(this, arguments); }; }
 } catch (e) { fail('iu', e); }
 // the defence hold ring under their carrier is not drawn for a gated hold
 try { const ID0 = Wn.inDown; if (typeof ID0 === 'function') Wn.inDown = function (id) { const r = ID0.apply(this, arguments); try { const pt = pointers.get(id), G = G0(); if (pt && pt.role === 'dhold' && pt.pad && gate() && G && G.dHold && G.dHold.id === pt.id) G.dHold = null; } catch (e) {} return r; }; } catch (e) { fail('id', e); }

 /* ---------- 3b) EDIT BUTTON LAYOUT editor ---------- */
 const ED = L.ED = { open: false, tab: 'O', pos: null, drag: null, msg: null, reset: false, el: null, press: null };
 const LAB = { bull: 'BULL', btb: 'BTB', fake: 'FAKE', pass: 'PASS', jump: 'JUMP', check: 'CHECK', hit: 'HIT', switch: 'SWITCH' };
 const COL = { bull: ['#6a3a10', '#c8742a'], btb: ['#5b1f9a', '#9050e0'], fake: ['#d8261c', '#ff4a3a'], jump: ['#0f6fa8', '#2fa8e8'], pass: ['#127a3a', '#2ec060'], hit: ['#8a1a1a', '#d03a2a'], check: ['#a86a10', '#e89a28'], switch: ['#0f6a7a', '#2cc4dc'] };
 function defLayout() { let d = null; try { d = Wn.HUD614 && HUD614.layoutDef ? HUD614.layoutDef() : null; } catch (e) {} return d || { s1: { x: W - 36, y: 30, w: 34, h: 28 } }; }
 function edDefaults() { const R = defaults(defLayout(), false), o = { O: {}, D: {} }; for (const t of ['O', 'D']) for (const k in R[t]) { const r = R[t][k]; o[t][k] = { cx: r.x + r.w / 2, cy: r.y + r.h / 2 }; } return o; }
 function edOpen() {
  const S = loadSaved(), d = edDefaults();
  if (S) for (const t of ['O', 'D']) for (const k in d[t]) { const v = S[t] && S[t][k]; if (Array.isArray(v)) { const r = clampR({ x: v[0] * W - BW / 2, y: v[1] * H - BH / 2, w: BW, h: BH }); d[t][k] = { cx: r.x + BW / 2, cy: r.y + BH / 2 }; } }
  ED.sz = { f: { O: {}, D: {} }, b: { O: {}, D: {} } }; ED.pinch = null; if (S && S.sz && !offPZ()) for (const m of ['f', 'b']) for (const t of ['O', 'D']) for (const k of Object.keys((S.sz[m] && S.sz[m][t]) || {})) ED.sz[m][t][k] = sclOf(S, m, t, k);
  ED.hid = JSON.parse(JSON.stringify(loadHid())); ED.pos = d; ED.tab = 'O'; ED.open = true; ED.reset = false; ED.msg = null; ED.drag = null; ED.custom = !!S;
  overlay(true);
 }
 function edClose() {
  ED.open = false; ED.drag = null; overlay(false);
  try { if (Wn.V468CTL && V468CTL.st) { V468CTL.st.open = true; V468CTL.st.lastDraw = 1e15; } } catch (e) {}
 }
 L.edOpen = edOpen; L.edClose = edClose;
 function size(k) { return ED.custom || ED.moved ? { w: BW, h: BH } : (() => { const R = defaults(defLayout(), false), r = (R.O[k] || R.D[k]); return r ? { w: r.w, h: r.h } : { w: BW, h: BH }; })(); }
 const edM = () => (Wn.EDBG621 && EDBG621.box ? 'b' : 'f');
 const edS = (t, k) => { if (offPZ() || !ED.sz) return 1; const v = ED.sz[edM()][t][k]; return v ? v : 1; };
 const rOf = (t, k) => { const p = ED.pos[t][k], sc = edS(t, k), s = { w: Math.round(BW * sc), h: Math.round(BH * sc) }, r = { x: p.cx - s.w / 2, y: p.cy - s.h / 2, w: s.w, h: s.h }; return Wn.EDBG621 ? EDBG621.place(r, ED) : r; };   // B19 v621edbg: box view = the game's net nudge
 const ov = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
 function clampC(p) { return { cx: Math.max(BW / 2 + 1, Math.min((Wn.ISL624 ? ISL624.xr(W - 1) : W - 1) - BW / 2, p.cx)), cy: Math.max(19 + BH / 2, Math.min(H - 1 - BH / 2, p.cy)) }; }
 function ctlBtns() {
  const y = 2, h = 12; let bw = Math.max(40, Math.floor((W - 16 - 4 * 3) / 5)); let x = 8;
  const out = [];
  const rk = !!(Wn.EDBG621 && EDBG621.on());   // B19 v621edbg: FIELD / BOX toggle (6 buttons)
  if (rk) bw = Math.max(36, Math.floor((W - 16 - 5 * 3) / 6));
  for (const [k, lab, bg] of [['O', 'OFFENCE', '#ffe14d'], ['D', 'DEFENCE', '#ffe14d']].concat(rk ? [['rink', EDBG621.box ? 'SHOW FIELD' : 'SHOW BOX', '#2cc4dc']] : [], [['reset', 'RESET DEFAULT', '#ff8a5a'], ['save', 'SAVE', '#7dff7a'], ['cancel', 'CANCEL', '#c9d6d9']])) { out.push({ k: k, lab: lab, bg: bg, x: x, y: y, w: bw, h: h }); x += bw + 3; }
  return out;
 }
 function edDraw() {
  // sample game screen (B19 v621edbg: a real game frame when it can; else this placeholder)
  const real = !!(Wn.EDBG621 && EDBG621.draw(ED.tab));
  if (!real) {
  rect(0, 0, W, H, '#2e7a3a');
  for (let x = 0; x < W; x += 24) rect(x, 17, 12, H - 17, 'rgba(255,255,255,.04)');
  rect(4, 22, W - 8, 1, 'rgba(255,255,255,.7)'); rect(4, H - 18, W - 8, 1, 'rgba(255,255,255,.7)'); rect(Math.round(W * .3), 22, 1, H - 40, 'rgba(255,255,255,.5)');
  const gx = Math.round(W * .72), gy = Math.round(H / 2);
  g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; g.beginPath(); g.arc(gx, gy, 16, 0, Math.PI * 2); g.stroke(); g.restore();
  rect(gx + 2, gy - 5, 5, 10, '#ff8a3d'); rect(gx + 3, gy - 4, 3, 8, 'rgba(255,255,255,.6)');
  for (const [x, y, c] of [[Math.round(W * .45), 60, '#ff6a4a'], [Math.round(W * .55), 110, '#ff6a4a'], [Math.round(W * .5), 80, '#1f4a9a'], [Math.round(W * .62), 70, '#1f4a9a']]) { rect(x - 2, y - 8, 5, 8, c); rect(x - 2, y - 11, 5, 3, '#f0c090'); }
  g.save(); g.globalAlpha = .55; g.strokeStyle = '#fff'; g.beginPath(); g.arc(34, H - 40, 18, 0, Math.PI * 2); g.stroke(); g.restore(); text('MOVE', 34, H - 43, 1, 'rgba(255,255,255,.7)', 'center');
  rect(0, 0, W, 16, '#05080b'); rect(0, 16, W, 1, '#22323c');
  // the bottom HUD row (CHIRP / SET / MAN-ZONE / SUB / PLAYBOOK) - buttons can't go there
  { const b = hudBand(); rect(b.x, b.y, b.w, b.h, 'rgba(0,0,0,.45)'); const lb = ['CHIRP', 'SET', 'MAN', 'SUB']; const cw = Math.floor((b.w - 6) / 4); lb.forEach((t, i) => { rect(b.x + 2 + i * (cw + 1), b.y + 4, cw, 10, 'rgba(30,40,50,.9)'); textMini(t, b.x + 2 + i * (cw + 1) + cw / 2, b.y + 6.5, '#9fb8c4'); }); }
  // the X toggle (fixed)
  const xb = xBox(); rect(xb.x, xb.y, xb.w, xb.h - 1, 'rgba(20,28,36,.78)'); text('X', xb.x + 8, xb.y + 3, 1, '#fff', 'center');
  }
  // controls
  for (const b of ctlBtns()) { const on = b.k === ED.tab; rect(b.x, b.y + 1, b.w, b.h, '#000'); rect(b.x, b.y, b.w, b.h, (b.k === 'O' || b.k === 'D') ? (on ? b.bg : '#3a4a55') : b.bg); const lw = textW(b.lab, 1); if (lw <= b.w - 4) text(b.lab, b.x + b.w / 2 + .5, b.y + 3, 1, (b.k === 'O' || b.k === 'D') && !on ? '#cfe' : '#0b1a20', 'center'); else textMini(b.lab, b.x + b.w / 2, b.y + 3.5, '#0b1a20'); }
  const m = ED.msg && performance.now() - ED.msg.t < 1600 ? ED.msg.s : (ED.tab === 'O' ? 'OFFENCE: DRAG BTB / FAKE / ' + (Wn.LAY620 && LAY620.noPass() ? '' : 'PASS / ') + 'JUMP / BULL' : 'DEFENCE: DRAG CHECK / SWITCH') + (offPZ() ? '' : ' - PINCH A BUTTON TO RESIZE') + '  -  SAVE TO KEEP';
  const mw = textW(m, 1) + 6; rect(Math.round(W / 2 - mw / 2), 20, mw, 9, 'rgba(0,0,0,.7)'); text(m, W / 2, 22, 1, ED.msg && performance.now() - ED.msg.t < 1600 ? '#ff9a8a' : '#ffe14d', 'center');
  // the buttons of this tab
  const keys = ED.tab === 'O' ? OKEYS : DKEYS();
  if (!hideOff() && ED.hid) {
   const T = trayR();
   if (T.length) { text('HIDDEN BUTTONS (TAP TO BRING BACK)', 8, 35, 1, '#c9d6d9', 'left', '#000'); for (const t of T) { const c = COL[t.k]; rect(t.x, t.y + 1, t.w, t.h, '#000'); rect(t.x, t.y, t.w, t.h, c[0]); rect(t.x + 1, t.y + 1, t.w - 2, t.h - 2, 'rgba(0,0,0,.35)'); text('+ ' + LAB[t.k], t.x + t.w / 2 + .5, t.y + 3, 1, '#fff', 'center', '#000'); } }
  }
  for (const k of keys) {
   if (k === 'bull' && Wn.__rl_no617bull) continue;
   if (edHid(k)) continue;
   const r = rOf(ED.tab, k), c = COL[k], dr = ED.drag && ED.drag.k === k;
   rect(r.x + 1, r.y + 2, r.w, r.h, 'rgba(0,0,0,.5)');
   rect(r.x, r.y, r.w, r.h, dr ? '#ffe14d' : '#0b1a20'); rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, c[0]); rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, c[1]); rect(r.x + 2, r.y + 2, r.w - 4, 1, 'rgba(255,255,255,.35)');
   { const fs = !offPZ() && r.w >= 48 && r.h >= 30 ? 2 : 1; text(LAB[k], r.x + r.w / 2 + .5, r.y + Math.round(r.h / 2) - (fs === 2 ? 5 : 3), fs, '#fff', 'center', '#000'); }
   if (ED.pinch && ED.pinch.k === k) { const pc = Math.round(edS(ED.tab, k) * 100) + '%'; text(pc, r.x + r.w / 2 + .5, r.y - 8, 1, '#ffe14d', 'center', '#000'); }
   if (!hideOff() && ED.hid && !dr) { const x = xR(r); rect(x.x, x.y, x.w, x.h, '#000'); rect(x.x + 1, x.y + 1, x.w - 2, x.h - 2, '#c0302a'); text('X', x.x + 5, x.y + 2, 1, '#fff', 'center'); }
  }
 }
 function toU(e) { const ui = document.getElementById('ui') || document.querySelector('canvas'); const b = ui.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; }
 function say(s) { ED.msg = { s: s, t: performance.now() }; }
 function edSave() {
  const def = edDefaults(); let same = true;
  for (const t of ['O', 'D']) for (const k in ED.pos[t]) { const a = ED.pos[t][k], b = def[t][k]; if (!b || Math.abs(a.cx - b.cx) > .5 || Math.abs(a.cy - b.cy) > .5) same = false; }
  let sz = null; if (!offPZ() && ED.sz) for (const m of ['f', 'b']) for (const t of ['O', 'D']) for (const k in ED.sz[m][t]) { const v = +ED.sz[m][t][k]; if (v && Math.abs(v - 1) > .02) { sz = sz || { f: { O: {}, D: {} }, b: { O: {}, D: {} } }; sz[m][t][k] = +v.toFixed(2); same = false; } }
  try { if (same) localStorage.removeItem(KEY); else { const o = { v: 1, O: {}, D: {} }; for (const t of ['O', 'D']) for (const k in ED.pos[t]) { const p = ED.pos[t][k]; o[t][k] = [+(p.cx / W).toFixed(4), +(p.cy / H).toFixed(4)]; } if (sz) o.sz = sz; localStorage.setItem(KEY, JSON.stringify(o)); } } catch (e) { fail('save', e); }
  if (!hideOff() && ED.hid) { try { if (!ED.hid.O.length && !ED.hid.D.length) localStorage.removeItem(HKEY); else localStorage.setItem(HKEY, JSON.stringify({ v: 1, O: ED.hid.O, D: ED.hid.D })); } catch (e) { fail("hsave", e); } HID619 = null; }
  CK = ''; try { V17.toast && V17.toast(same ? 'BUTTON LAYOUT: DEFAULT' : 'BUTTON LAYOUT SAVED', '#7dff7a'); } catch (e) {}
  edClose();
 }
 function ctlTap(k) {
  try { SFX.tap && SFX.tap(); } catch (e) {}
  if (k === 'O' || k === 'D') ED.tab = k;
  else if (k === 'rink') { try { EDBG621.toggle(); } catch (e) {} }
  else if (k === 'reset') { ED.pos = edDefaults(); ED.sz = { f: { O: {}, D: {} }, b: { O: {}, D: {} } }; ED.pinch = null; ED.hid = { O: [], D: [] }; ED.reset = true; say('DEFAULT LAYOUT - TAP SAVE TO KEEP'); }
  else if (k === 'save') edSave();
  else if (k === 'cancel') edClose();
 }
 const edHid = k => (k === 'pass' && !!(Wn.LAY620 && LAY620.noPass())) || !hideOff() && !!ED.hid && ED.hid[ED.tab].indexOf(k) >= 0;   // B18 v620lay
 const xR = r => ({ x: r.x + r.w - 7, y: r.y - 3, w: 9, h: 9 });   // the X badge (top-right corner of each button)
 function trayR() {   // HIDDEN BUTTONS tray: bottom-left, above the bottom HUD row, right of the MOVE stick area
  if (hideOff() || !ED.hid) return [];
  const L0 = ED.hid[ED.tab].filter(k => (ED.tab === 'O' ? OKEYS : DKEYS()).indexOf(k) >= 0), out = []; let x = 8; const y = 44;
  for (const k of L0) { const w = Math.max(30, textW(LAB[k], 1) + 14); out.push({ k: k, x: x, y: y, w: w, h: 13 }); x += w + 3; }
  return out;
 }
 const inR = (p, r, m) => p.x >= r.x - m && p.x <= r.x + r.w + m && p.y >= r.y - m && p.y <= r.y + r.h + m;
 function pdown(e) {
  if (!ED.open) return; e.preventDefault(); e.stopPropagation();
  if (ED.drag && !ED.pinch && !offPZ() && e.pointerId !== ED.drag.id) {   // v634: a 2nd finger while holding a button = PINCH to resize it
   const a = ED.dragPt || toU(e), b = toU(e), k = ED.drag.k, t = ED.tab;
   ED.pinch = { k: k, t: t, a: ED.drag.id, b: e.pointerId, pa: a, pb: b, d0: Math.max(6, Math.hypot(a.x - b.x, a.y - b.y)), s0: edS(t, k), c: { cx: ED.pos[t][k].cx, cy: ED.pos[t][k].cy } };
   ED.pos[t][k] = ED.drag.from ? { cx: ED.pos[t][k].cx, cy: ED.pos[t][k].cy } : ED.pos[t][k];
   return;
  }
  if (ED.drag || ED.press) return;   // one finger at a time
  const p = toU(e);
  for (const b of ctlBtns()) if (inR(p, b, 1)) { ED.press = { k: b.k, id: e.pointerId, b: b }; return; }
  if (!hideOff() && ED.hid) {
   for (const t of trayR()) if (inR(p, t, 1)) { ED.hid[ED.tab] = ED.hid[ED.tab].filter(q => q !== t.k); say(LAB[t.k] + ' BACK - TAP SAVE TO KEEP'); try { SFX.tap && SFX.tap(); } catch (x) {} return; }
   for (const k of (ED.tab === 'O' ? OKEYS : DKEYS())) { if (edHid(k) || k === 'bull' && Wn.__rl_no617bull) continue; if (inR(p, xR(rOf(ED.tab, k)), 1)) { ED.hid[ED.tab].push(k); say(LAB[k] + ' REMOVED - TAP SAVE TO KEEP'); try { SFX.tap && SFX.tap(); } catch (x) {} return; } }
  }
  const keys = (ED.tab === 'O' ? OKEYS : DKEYS()).filter(k => !edHid(k)).slice().reverse();
  for (const k of keys) { const r = rOf(ED.tab, k); if (inR(p, r, 2)) { const c = ED.pos[ED.tab][k]; ED.drag = { k: k, id: e.pointerId, dx: c.cx - p.x, dy: c.cy - p.y, from: { cx: c.cx, cy: c.cy } }; ED.dragPt = p; return; } }
 }
 function pmove(e) {
  if (ED.open && ED.pinch && (e.pointerId === ED.pinch.a || e.pointerId === ED.pinch.b)) {
   e.preventDefault(); const P = ED.pinch, p = toU(e); if (e.pointerId === P.a) P.pa = p; else P.pb = p;
   const sc = Math.max(SMIN, Math.min(SMAX, P.s0 * Math.hypot(P.pa.x - P.pb.x, P.pa.y - P.pb.y) / P.d0));
   ED.sz[edM()][P.t][P.k] = Math.round(sc * 100) / 100;
   const w = Math.round(BW * sc), h = Math.round(BH * sc);   // keep it on screen at its new size (centre stays put when it can)
   ED.pos[P.t][P.k] = { cx: Math.max(w / 2 + 1, Math.min((Wn.ISL624 ? ISL624.xr(W - 1) : W - 1) - w / 2, P.c.cx)), cy: Math.max(19 + h / 2, Math.min(H - 1 - h / 2, P.c.cy)) };
   return;
  }
  if (!ED.open || !ED.drag || e.pointerId !== ED.drag.id) return; e.preventDefault();
  const p = toU(e); ED.dragPt = p; ED.pos[ED.tab][ED.drag.k] = clampC({ cx: p.x + ED.drag.dx, cy: p.y + ED.drag.dy });
 }
 function pup(e, cancel) {
  if (!ED.open) return; e.preventDefault(); e.stopPropagation();
  if (ED.pinch && (e.pointerId === ED.pinch.a || e.pointerId === ED.pinch.b)) {   // v634: pinch over - keep it unless it now overlaps
   const P = ED.pinch; ED.pinch = null; ED.drag = null;
   const r = rOf(P.t, P.k), xb = xBox(), keys = P.t === 'O' ? OKEYS : DKEYS();
   const bad = cancel || keys.some(k => k !== P.k && !edHid(k) && !(k === 'bull' && Wn.__rl_no617bull) && ov(r, rOf(P.t, k), 1)) || ov(r, { x: xb.x - 2, y: xb.y - 2, w: xb.w + 4, h: xb.h + 3 }, 0) || ov(r, hudBand(), 0);
   if (bad) { ED.sz[edM()][P.t][P.k] = P.s0; ED.pos[P.t][P.k] = P.c; if (!cancel) say("BUTTONS CAN'T OVERLAP"); }
   else { ED.moved = true; say(LAB[P.k] + ' ' + Math.round(edS(P.t, P.k) * 100) + '% - TAP SAVE TO KEEP'); }
   return;
  }
  if (ED.press && e.pointerId === ED.press.id) { const b = ED.press.b, k = ED.press.k; ED.press = null; if (!cancel && inR(toU(e), b, 3)) ctlTap(k); return; }
  const D = ED.drag; if (!D || e.pointerId !== D.id) return; ED.drag = null;
  if (cancel) { ED.pos[ED.tab][D.k] = D.from; return; }
  const r = rOf(ED.tab, D.k), xb = xBox();
  const keys = ED.tab === 'O' ? OKEYS : DKEYS();
  const bad = keys.some(k => k !== D.k && ov(r, rOf(ED.tab, k), 1)) || ov(r, { x: xb.x - 2, y: xb.y - 2, w: xb.w + 4, h: xb.h + 3 }, 0) || ov(r, hudBand(), 0);
  if (bad) { ED.pos[ED.tab][D.k] = D.from; say("BUTTONS CAN'T OVERLAP"); } else ED.moved = true;
 }
 function overlay(on) {
  if (on && !ED.el) {
   const el = ED.el = document.createElement('div'); el.id = 'ed617';
   el.style.cssText = 'position:fixed;inset:0;z-index:60;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;background:transparent';
   el.addEventListener('pointerdown', pdown, { passive: false });
   el.addEventListener('pointermove', pmove, { passive: false });
   el.addEventListener('pointerup', e => pup(e, false), { passive: false });
   el.addEventListener('pointercancel', e => pup(e, true), { passive: false });
   el.addEventListener('touchstart', e => e.preventDefault(), { passive: false });   // no iOS scroll / zoom / ghost click under the editor
   el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); }, true);
   document.body.appendChild(el);
  }
  if (ED.el) ED.el.style.display = on ? 'block' : 'none';
 }
 // drawn instead of the settings page while open (menu settings and in-game pause settings)
 try {
  const DS0 = Wn.drawSettings;
  if (typeof DS0 === 'function') Wn.drawSettings = function () {
   if (!ED.open || offL()) { if (ED.open) edClose(); return DS0.apply(this, arguments); }
   try { edDraw(); } catch (e) { fail('ed', e); edClose(); }
  };
 } catch (e) { fail('ds', e); }
 // anything that leaves the settings screen closes the editor
 setInterval(() => { try { if (ED.open && !/settings/i.test(scr()) && !(isPaused() && G0())) edClose(); } catch (e) {} }, 400);
 // SETTINGS > CONTROLS (phone page): EDIT BUTTON LAYOUT under DONE
 try {
  const PM = Wn.V472PASS;
  if (PM && typeof PM.drawCtl === 'function') {
   const DC0 = PM.drawCtl;
   PM.drawCtl = function (o) {
    const r = DC0.apply(this, arguments);
    try { if (!offL() && o && o.phone) { const w = Math.min(150, W - 16); button('EDIT BUTTON LAYOUT', Math.round(W / 2 - w / 2), 155, w, 17, () => { try { SFX.tap && SFX.tap(); } catch (e) {} edOpen(); }, { bg: '#2cc4dc', fg: '#0b1a20', fit: true }); } } catch (e) { fail('ctl', e); }
    return r;
   };
  }
 } catch (e) { fail('pm', e); }
})();
