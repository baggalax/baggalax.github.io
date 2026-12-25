/* intro30.js - BAGGA LAX LOADING SCREEN (Dec 24 2026, Charlie's new loading design (logo now CHUBBO); the old dark / Christmas loading
 * screens are gone: intro31.js + its pictures were removed).
 * White screen: his CHUBBO logo (Dec 24: was CHUBO, CHUBO LABS before) and BAGGA LAX title (cut from his design, intro34_logo.png / intro35_title.png), the mode
 * line in purple, the lacrosse story (the original wording), the fictional note, a purple loading bar that fills in 1.5 s,
 * then TAP TO CONTINUE (taps before that do nothing); it continues by itself after 10 s.
 * Same element (#intro30) and the same state object (window.__rl30intro: shown, done, why, t0, t1 ...) other files read.
 * Phones held upright: the screen is turned sideways like the game. Kill switch: window.__rl_no30intro */
(function () {
 const el = document.getElementById('intro30');
 const ST = window.__rl30intro = { shown: false, done: false, why: '', t0: 0, ms: 10e3, fill: 1500, lay: null, pass: false, skipOnly: false, side: false };
 if (window.__rl_no30intro || !el) { if (el) el.remove(); ST.why = 'off'; ST.done = true; return; }
 const MODES = 'COLLEGE - PRO - WORLD - BOX - CAREER - FRANCHISE';
 const BODY = "Lacrosse is the oldest sport in North America. First played by Indigenous nations and still called the Creator's Game by the Haudenosaunee. Bagga comes from baaga'adowe, the Ojibwe word for playing lacrosse. We made Bagga Lax to bring more kids into the game and build real lacrosse IQ: reading slides, running sets, making the right pass. Grab your stick and go grow the game.";
 const NOTE = 'All players and teams in this game are fictional.';
 const F = typeof FONT !== 'undefined' && FONT || null;
 ST.pass = !!(navigator.webdriver && !window.__rl_30introReal);
 if (ST.pass) el.classList.add('pt');
 const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv);
 el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'CHUBBO. BAGGA LAX. ' + MODES + '. ' + BODY + ' ' + NOTE);
 const g = cv.getContext('2d');
 const LOGO = new Image(), TITLE = new Image(); LOGO.src = 'intro34_logo.png?v=17640'; TITLE.src = 'intro35_title.png?v=17650';
 const up = s => String(s).toUpperCase();
 function wrap(s, n) { const out = []; let line = ''; for (const w of up(s).split(/\s+/)) { if (!line) line = w; else if ((line + ' ' + w).length <= n) line += ' ' + w; else { out.push(line); line = w; } } if (line) out.push(line); return out; }
 // design space 1024 x 560 (his picture at half size), fitted into the screen
 const DW = 1024, DH = 560;
 function glyphs(s, cx, y, c, col) {   // centred on cx, c = design px per font px
  g.fillStyle = col; const x = cx - (s.length * 4 - 1) * c / 2;
  for (let i = 0; i < s.length; i++) { const gl = F && (F[s[i]] || F['?']) || null; if (!gl) continue; for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (gl[r][k] === '#') g.fillRect(x + (i * 4 + k) * c, y + r * c, c, c); }
 }
 function vp() { const vv = window.visualViewport; const w = Math.round(vv ? Math.min(window.innerWidth, vv.width * vv.scale) : window.innerWidth), h = Math.round(vv ? Math.min(window.innerHeight, vv.height * vv.scale) : window.innerHeight); return { w: w || window.innerWidth, h: h || window.innerHeight }; }
 function orient() {
  const v = vp(), side = !window.__rl_301introside && v.h > v.w * 1.05; ST.side = side;
  if (side) { el.classList.add('side'); Object.assign(el.style, { left: '0px', top: '0px', right: 'auto', bottom: 'auto', width: v.h + 'px', height: v.w + 'px', transformOrigin: '0 0', transform: 'translateX(' + v.w + 'px) rotate(90deg)' }); return { vw: v.h, vh: v.w }; }
  if (el.classList.contains('side')) { el.classList.remove('side'); for (const k of ['left', 'top', 'right', 'bottom', 'width', 'height', 'transformOrigin', 'transform']) el.style[k] = ''; }
  return { vw: v.w, vh: v.h };
 }
 let L = null;
 function layout() {
  const O = orient(), dpr = Math.min(window.devicePixelRatio || 1, 3), vw = O.vw, vh = O.vh;
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
  const s = Math.min(vw / DW, vh / DH) * .96, ox = (vw - DW * s) / 2, oy = (vh - DH * s) / 2;
  // body lines as wide as his picture (about 92 letters), fewer letters a line if the font would get too small
  const lines = wrap(BODY, 92);
  L = { dpr: dpr, s: s, ox: ox, oy: oy, vw: vw, vh: vh, lines: lines };
  ST.lay = { side: ST.side, vw: vw, vh: vh, scale: s };
  return L;
 }
 const ease = u => 1 - Math.pow(1 - u, 3);
 function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
 function draw(t) {
  if (!L) layout(); const { dpr, s, ox, oy } = L;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy); g.imageSmoothingEnabled = false;
  if (LOGO.complete && LOGO.naturalWidth) { const w = 760, h = w * LOGO.naturalHeight / LOGO.naturalWidth; g.drawImage(LOGO, (DW - w) / 2, 30 + (215 - h) / 2, w, h); }
  if (TITLE.complete && TITLE.naturalWidth) { const w = 290, h = w * TITLE.naturalHeight / TITLE.naturalWidth; g.drawImage(TITLE, (DW - w) / 2, 246, w, h); }
  glyphs(MODES, DW / 2, 306, 2.5, '#8a2be2');
  L.lines.forEach((ln, i) => glyphs(ln, DW / 2, 334 + i * 16, 2, '#111111'));
  glyphs(up(NOTE), DW / 2, 334 + L.lines.length * 16 + 4, 1.5, '#111111');
  // the loading bar: black pixel frame, purple fill with a lighter leading block
  const bx = 300, by = 442, bw = 424, bh = 40, u = ease(Math.min(1, t / ST.fill)) * (mdl() ? 1 : .92), fw = Math.max(0, (bw - 16) * u);
  g.fillStyle = '#111111'; rr(bx, by, bw, bh, 8); g.fill(); g.fillStyle = '#ffffff'; rr(bx + 5, by + 5, bw - 10, bh - 10, 5); g.fill();
  if (fw > 2) { g.fillStyle = '#8a1fff'; rr(bx + 8, by + 9, fw, bh - 18, 4); g.fill(); const lw = Math.min(fw, 40); g.fillStyle = '#b06bff'; rr(bx + 8 + fw - lw, by + 9, lw, bh - 18, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(bx + 10, by + 11, Math.max(0, fw - 4), 3); }
  const ready = canGo();
  if (!ready) glyphs('LOADING' + '...'.slice(0, 1 + Math.floor(t / 300) % 3), DW / 2, 500, 2.5, '#111111');
  else if (Math.floor((t - ST.fill) / 450) % 2 === 0) glyphs('TAP TO CONTINUE', DW / 2, 500, 2.5, '#111111');
 }
 // Dec 25 (Charlie: 'I saw the old models for a split second when I opened the app'): the screen stays until the new player models
 // are loaded (at most 30 s, or until loading them failed), whatever wants to close it. Kill: window.__rl_no1225flash
 let seen = 0;
 const mdl = () => { if (ST.pass || window.__rl_no1225flash || window.__rl_nopro) return true; if (performance.now() - ST.t0 > 30e3) return true; const P = window.PRO730; if (!P || !P.busy) return false; if (P.ready()) { if (!seen) seen = performance.now(); return performance.now() - seen > 120; } return !P.busy(); };
 let raf = 0;
 function frame() {
  if (ST.done) return;
  const t = performance.now() - ST.t0;
  try { draw(t); } catch (e) {}
  if (!mdl()) { raf = requestAnimationFrame(frame); return; }
  if (!window.__rl_30introHold) try { if (typeof screen === 'string' && screen !== 'menu' || typeof game !== 'undefined' && game) return go('game'); } catch (e) {}
  if (!window.__rl_30introHold) try { const pn = document.getElementById('panel'); if (pn && getComputedStyle(pn).display !== 'none') return go('panel'); } catch (e) {}
  if (t >= ST.ms) return go('auto');
  raf = requestAnimationFrame(frame);
 }
 function go(why) {
  if (ST.done) return; ST.done = true; ST.why = why; ST.t1 = performance.now();
  cancelAnimationFrame(raf); clearTimeout(ST.tm); for (const [t, f] of HL) window.removeEventListener(t, f, true);
  el.classList.add('out'); setTimeout(() => { try { el.remove(); } catch (e) {} }, 320);
 }
 function canGo() { return performance.now() - ST.t0 >= ST.fill && mdl(); }
 const HL = [];
 if (ST.pass) {
  for (const t of ['pointerdown', 'touchstart', 'mousedown']) { const f = () => go('tap'); HL.push([t, f]); window.addEventListener(t, f, true); }
 } else {
  el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (canGo()) go('tap'); }, true);
  el.addEventListener('touchstart', e => { e.stopPropagation(); if (canGo()) go('tap'); }, { capture: true, passive: true });
  const f = e => { if (/^(Enter| |Escape|Spacebar)$/.test(e.key) && canGo()) go('key'); }; HL.push(['keydown', f]); window.addEventListener('keydown', f, true);
 }
 const relay = () => { L = layout(); };
 window.addEventListener('resize', relay);
 if (window.visualViewport) window.visualViewport.addEventListener('resize', relay);
 window.addEventListener('orientationchange', () => { relay(); for (const t of [200, 600]) setTimeout(() => { if (!ST.done) relay(); }, t); });
 ST.shown = true; ST.t0 = performance.now(); layout(); frame();
 const late = () => { if (ST.done) return; if (mdl()) go('auto'); else ST.tm = setTimeout(late, 500); }; ST.tm = setTimeout(late, ST.ms + 500);
})();
