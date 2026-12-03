/* v631gfix7.js - BAGGA LAX 1.6 B30 (Friday): BLANK GREEN SCREEN - CANVAS WATCHDOG + HTML FALLBACK + CANVAS MEMORY.
 * Load after v631gfix6.js (late loader list in v361p.js).
 * Bug (Charlie, iPhone, several times, also with the B30 canvas guard in): the whole screen = the dark green stripes, no
 *  buttons, taps die. The tap log: screen 'menu', rAF alive, no frame error. The stripes are the LAST picture the game canvas
 *  painted (bgStripes(true) under an HTML page such as WINTER PASS); the canvas then stopped painting: the canvas-drawn guard
 *  (v631gfix4 SNAG screen) never showed either, so nothing reached the canvas any more. On iOS WebKit a 2D canvas can stop
 *  painting without any JS error when its backing store is lost (backgrounding: "pg hid 1" in the log, or the total canvas
 *  memory limit) - drawing calls then silently do nothing.
 * Fix (kill __rl_no631wd):
 *  1) CANVAS WATCHDOG (twice a second, off the field, page visible): the game canvas is checked for (a) a lost context
 *     (isContextLost / contextlost event), (b) a zero-size canvas, (c) a frame that is not being painted (a probe pixel the
 *     game paints every frame in its own corner... we don't draw anything: we read 9 points of the real picture; on the lobby
 *     they are never all the plain stripes / all empty). Two bad checks in a row -> REPAIR: free the add-on art caches
 *     (they are drawn again when needed - same art), re-allocate the game canvas (resize()), get its 2D context again, redraw
 *     the page (panel key reset). Still bad 1.5 s later -> the HTML fallback.
 *  2) HTML FALLBACK (not canvas): a full-screen page with "THE SCREEN STOPPED DRAWING", the last error the game kept (file:line +
 *     message, small) and two real HTML buttons: BACK TO LOBBY (repair + lobby) and RESTART GAME (reload; saves are kept).
 *     It goes away by itself as soon as the canvas paints again. The canvas SNAG guard (v631gfix4) also opens it when the lobby
 *     drawing keeps failing, so a failing lobby always has a working button.
 *  3) CANVAS MEMORY: the intro canvas (12 MB at 2622x1206) is freed once the intro is over (width = height = 0); temporary
 *     canvases that are no longer on screen are freed by the repair. No art, item or feature changes; same pictures.
 *  4) QUICK MATCH TEAM = LOBBY TEAM (kill __rl_no631qlt): a quick game as a CARD TEAM (field / college SZ0P / SZ0C, box SZ0X)
 *     now makes it the lobby team like a real team does (game.js newGame only stored real / world / N/A teams; card teams
 *     went through qt26 only for college card teams). Field: qt26 (the game's own path, qteam16). Box: rl_box601 team = the
 *     box card team, and the box lobby shows it (registered box card team), its players incl. Clause / new cards.
 * B30h: while an HTML page (locker, shop ...) covers the canvas, an empty canvas is repaired quietly and the fallback is not
 *  shown over the working page (iPhone: CANVAS EMPTY @ locker17); it can still show once the page is closed (kill __rl_no631wdpg).
 * Read-back: window.WD631 { checks, bad, repairs, fallback, last }. Last error kept in rlx_menuerr631 / err18 / SAFE630.err.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.WD631 || Wn.__rl_no631 || Wn.__rl_v124gb) return;
 const L = Wn.WD631 = { checks: 0, bad: 0, repairs: 0, fallback: 0, last: '', lost: 0, freed: 0, errs: [] };
 const off_ = () => !!(Wn.__rl_no631wd || Wn.__rl_no631);
 const fail = (w, e) => { if (L.errs.length < 20) L.errs.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const GM = () => { try { return game; } catch (e) { return null; } };
 const OFF = () => { try { return off; } catch (e) { return null; } };

 /* ---------- last error the game kept ---------- */
 function lastErr() {
  const out = [];
  try { const a = JSON.parse(localStorage.getItem('rlx_menuerr631') || '[]'); if (a.length) out.push(a[a.length - 1].s); } catch (e) {}
  try { const e = Wn.SAFE630 && SAFE630.err; if (e && e.length) out.push(e[e.length - 1]); } catch (e) {}
  try { const e = LS.get('err18', null); if (e && e.msg) out.push((e.where || '') + '@' + (e.scr || '') + ': ' + e.msg + (e.stack ? ' ' + String(e.stack).split('\n')[1] : '')); } catch (e) {}
  try { if (Wn.BLANK631 && BLANK631.last) out.push('blank ' + JSON.stringify(BLANK631.last).slice(0, 120)); } catch (e) {}
  if (L.last) out.push('wd: ' + L.last);
  return out.filter(Boolean).slice(0, 3).join(' | ').slice(0, 420) || 'NO ERROR KEPT';
 }
 L.lastErr = lastErr;

 /* ---------- HTML fallback ---------- */
 let fb = null;
 function showFb(why) {
  if (fb && fb.isConnected) { fb.querySelector('.e').textContent = why + ' - ' + lastErr(); return; }
  L.fallback++;
  fb = D.createElement('div'); fb.id = 'wd631';
  fb.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#0b0f14;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font:bold 14px ui-monospace,Menlo,monospace;color:#e8f4f6;text-transform:uppercase;padding:max(12px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));box-sizing:border-box;touch-action:manipulation';
  fb.innerHTML = '<div style="font-size:22px;color:#2cc4dc">BAGGA LAX</div><div style="color:#ffe14d">THE SCREEN STOPPED DRAWING</div>' +
   '<div style="display:flex;gap:12px"><button type="button" data-w="lobby" style="font:inherit;padding:12px 18px;background:#7dff7a;color:#0b1a20;border:0;box-shadow:0 3px 0 #000">BACK TO LOBBY</button>' +
   '<button type="button" data-w="reload" style="font:inherit;padding:12px 18px;background:#c9d6d9;color:#0b1a20;border:0;box-shadow:0 3px 0 #000">RESTART GAME</button></div>' +
   '<div class="e" style="font:10px/1.3 ui-monospace,Menlo,monospace;color:#7f9aa6;text-transform:none;max-width:92vw;word-break:break-all;text-align:center"></div>';
  fb.querySelector('.e').textContent = why + ' - ' + lastErr();
  const act = ev => {
   const b = ev.target.closest && ev.target.closest('[data-w]'); if (!b) return;
   ev.preventDefault(); ev.stopPropagation();
   if (b.dataset.w === 'reload') { try { Wn.V17 && V17.save && V17.save(); } catch (e) {} location.reload(); return; }
   repair('button', true); hideFb(true);
  };
  fb.addEventListener('click', act); fb.addEventListener('touchend', act, { passive: false });
  (D.body || D.documentElement).appendChild(fb);
 }
 function hideFb() { if (fb) { try { fb.remove(); } catch (e) {} fb = null; } }
 L.show = showFb; L.hide = hideFb;

 /* ---------- repair ---------- */
 const introCv = new Set();
 function grabIntro() { try { for (const c of D.querySelectorAll('#intro30 canvas')) introCv.add(c); } catch (e) {} }
 grabIntro();
 function freeCaches() {
  let n = 0;
  try { grabIntro(); const I = Wn.__rl30intro; if (I && I.done && performance.now() - (I.t1 || 0) > 1500) for (const c of introCv) { if (c.width) { c.width = 0; c.height = 0; n++; } } } catch (e) {}
  // add-on caches that are redrawn on demand (same art): v631 card faces, team card faces, box card art
  try { if (Wn.X631G3 && X631G3.CU) X631G3.CU.clear(); } catch (e) {}
  try { if (Wn.X631G6 && X631G6.ART) X631G6.ART.clear(); } catch (e) {}
  L.freed += n; return n;
 }
 function repair(why, toLobby) {
  L.repairs++; L.last = why + '@' + SCR();
  freeCaches();
  try { const o = OFF(); if (o) { const w = o.width, h = o.height; o.width = 0; o.width = w || 2; o.height = h || 2; } } catch (e) { fail('realloc', e); }
  try { if (typeof resize === 'function') resize(); } catch (e) { fail('resize', e); }
  try { const o = OFF(); if (o) g = o.getContext('2d'); g.imageSmoothingEnabled = false; } catch (e) { fail('ctx', e); }
  try { const c = typeof cv !== 'undefined' ? cv : null; if (c) { const w = c.width; c.width = 0; c.width = w || 2; } } catch (e) {}
  try { panelKey = ''; } catch (e) {}
  try { if (typeof panelDirty === 'function') panelDirty(); } catch (e) {}
  if (toLobby) {
   try { paused = false; } catch (e) {}
   try { if (!(GM() && !GM().over)) { screen = 'menu'; if (Wn.LOB604 && LOB604.goLobby) LOB604.goLobby(); } } catch (e) {}
  }
 }
 L.repair = repair;

 /* ---------- watchdog ---------- */
 try { const o = OFF(); if (o && o.addEventListener) { o.addEventListener('contextlost', () => { L.lost++; L.last = 'contextlost'; }); o.addEventListener('contextrestored', () => { L.last = 'contextrestored'; try { g = o.getContext('2d'); } catch (e) {} }); } } catch (e) {}
 const STR = [[31, 67, 41], [27, 58, 38], [19, 40, 25], [16, 35, 23]];   // bgStripes (light + dark)
 const isStripe = (r, gg, b) => STR.some(c => Math.abs(c[0] - r) <= 4 && Math.abs(c[1] - gg) <= 4 && Math.abs(c[2] - b) <= 4);
 function paintState() {   // 'ok' | 'lost' | 'empty' | 'stripes'
  const o = OFF(); if (!o || !o.width || !o.height) return 'empty';
  let cx = null; try { cx = o.getContext('2d'); } catch (e) {}
  if (!cx) return 'lost';
  try { if (typeof cx.isContextLost === 'function' && cx.isContextLost()) return 'lost'; } catch (e) {}
  let n = 0, empty = 0, st = 0;
  try {
   for (let j = 1; j <= 3; j++) for (let i = 1; i <= 3; i++) {
    const x = Math.floor(o.width * (i * .25)), y = Math.floor(o.height * (j * .25));
    const d = cx.getImageData(x, y, 1, 1).data; n++;
    if (!d[3]) empty++; else if (isStripe(d[0], d[1], d[2])) st++;
   }
  } catch (e) { return 'ok'; }   // tainted / not readable: never act on it
  if (empty === n) return 'empty';
  if (st === n) return 'stripes';
  return 'ok';
 }
 L.paintState = paintState;
 let bad = 0, repT = 0, lastMenuThrow = 0;
 setInterval(() => {
  try {
   if (off_() || D.hidden) { bad = 0; return; }
   L.checks++;
   const s = SCR(), G = GM();
   let inGame = false; try { inGame = !!(G && !G.over && GAME_SCREENS.includes(s)); } catch (e) {}
   if (Wn.__rl30intro && __rl30intro.shown && !__rl30intro.done) { bad = 0; return; }
   // the canvas lobby guard keeps failing -> HTML fallback (it has a working button)
   try { const mt = Wn.X631G4 ? X631G4.LOG.menuThrow : 0; if (s === 'menu' && mt - lastMenuThrow >= 6) { lastMenuThrow = mt; showFb('LOBBY DRAW ERROR'); return; } lastMenuThrow = mt; } catch (e) {}
   let ps = paintState();
   // stripes are a normal picture under an HTML page, or on the lobby for a moment: only the lobby (no page) counts
   if (ps === 'stripes') {
    let page = false; try { const p = D.getElementById('panel'); page = !!(p && p.style.display !== 'none' && p.childElementCount); } catch (e) {}
    if (page || s !== 'menu') ps = 'ok';
   }
   if (inGame && ps === 'stripes') ps = 'ok';
   if (ps === 'ok') { bad = 0; if (fb) hideFb(); return; }
   bad++; L.bad++;
   if (bad === 2) { repair('canvas ' + ps, false); repT = performance.now(); return; }
   // B30h: an HTML page (locker, shop ...) covers the whole game canvas: an empty canvas under it is not seen - repair quietly
   // (every 3 s at most), but never cover the working page with the fallback (kill __rl_no631wdpg)
   if (!Wn.__rl_no631wdpg) { let page = false; try { const p = D.getElementById('panel'); page = !!(p && p.style.display !== 'none' && p.childElementCount && p.offsetParent !== null); } catch (e) {}
    if (page) { if (bad > 2 && performance.now() - repT > 3000) { repair('canvas ' + ps + ' (page)', false); repT = performance.now(); } return; } }
   if (bad >= 5 && performance.now() - repT > 1400) showFb('CANVAS ' + ps.toUpperCase());
  } catch (e) { fail('dog', e); }
 }, 500);

 /* ---------- 4) quick match team = lobby team ---------- */
 const offQ = () => !!(Wn.__rl_no631qlt || Wn.__rl_no631);
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function (user, opp, mode, home, meta) {
   const r = NG0.apply(this, arguments);
   try {
    const z = typeof SZ_REG !== 'undefined' ? SZ_REG[user] : null;
    if (!offQ() && mode === 'quick' && z && z.sz && !(meta && (meta.online || meta.tut || meta.pm609)) && !(GM() && (GM().tutorial || GM().practice))) {
     if (meta && meta.box601) { if (z.bct612) { LS.set('box601', Object.assign({}, LS.get('box601', {}) || {}, { team: user })); L.qlt = 'box ' + user; } }
     else if (!z.col26 && !z.box601 && typeof qt26 === 'function') { qt26(user); L.qlt = 'field ' + user; }
    }
   } catch (e) { fail('qlt', e); }
   return r;
  };
 } catch (e) { fail('ngw', e); }
 const bctT = () => { try { const v = LS.get('box601', null), t = v && v.team; return t && /^SZ0X/.test(String(t)) && SZ_REG[t] && SZ_REG[t].bct612 ? t : null; } catch (e) { return null; } };
 try {
  if (Wn.BOX601 && typeof BOX601.myTeam === 'function') { const M0 = BOX601.myTeam; BOX601.myTeam = function () { const r = M0.apply(this, arguments); if (r || offQ()) return r; return bctT() || r; }; }
  const LT0 = Wn.lobbyTeam;
  if (typeof LT0 === 'function') Wn.lobbyTeam = function () {
   try { if (!offQ() && SCR() === 'menu' && Wn.M37 && M37.page === 'box601') { const t = bctT(); if (t) return t; } } catch (e) {}
   return LT0.apply(this, arguments);
  };
 } catch (e) { fail('lt', e); }
 // the intro's canvas (full screen) is freed once the intro is over
 const iv = setInterval(() => { try { grabIntro(); const I = Wn.__rl30intro; if (!I || (I.done && performance.now() - (I.t1 || 0) > 1500)) { freeCaches(); if (![...introCv].some(c => c.width)) clearInterval(iv); } } catch (e) {} }, 1000);
 setTimeout(() => clearInterval(iv), 120000);
})();
