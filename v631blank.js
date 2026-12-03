/* v631blank.js - BAGGA LAX 1.6 B29c: BLANK GREEN SCREEN FIX #2 (kill window.__rl_no631blank, read live)
 * Bug (Charlie, again): after a couple of button taps the whole screen is just the dark green stripes (bgStripes(true)) with no
 *  buttons, and nothing can be tapped. That picture means: the current screen is not one the canvas draws AND the HTML panel
 *  that should be on top of it is hidden.
 * Causes this covers (v630safe only covered render() throwing):
 *  1. syncPanel(): panelKey is set BEFORE PANEL_RENDER[screen]() runs. If that render throws once, the panel stays hidden
 *     (display none from the screen before) and the key says "done" - it never tries again = blank for good.
 *     Fix: if it throws, clear the key so the next frame tries again; 3 throws in a row on the same screen -> back to the lobby.
 *  2. Any other way to land on a screen nothing draws (unknown screen name, a panel screen hidden by a stuck 'paused', a
 *     popup that set screen and died): a watchdog looks at what is really on screen twice a second - if the canvas shows only
 *     the plain dark stripes and no panel / popup covers the middle of the screen for ~1.5 s, it re-shows the panel once, then
 *     goes back to the lobby.
 * Every hit is logged (screen + error) in localStorage rl_blank631 (last 12) so the real culprit can be found from a phone.
 * No ids, saves, net messages or other screens change. In a game (GAME_SCREENS + live game) nothing here runs.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BLANK631) return;
 const dis = () => !!Wn.__rl_no631blank;
 const B = Wn.BLANK631 = { hits: 0, fixes: 0, homes: 0, last: null };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const gm = () => { try { return game; } catch (e) { return null; } };
 function log(o) {
  B.last = o; B.hits++;
  try { const k = 'rl_blank631', a = JSON.parse(localStorage.getItem(k) || '[]'); a.push(Object.assign({ t: Date.now() }, o)); while (a.length > 12) a.shift(); localStorage.setItem(k, JSON.stringify(a)); } catch (e) {}
 }
 function home(why) {
  B.homes++;
  try { if (Wn.SAFE630 && typeof SAFE630.home === 'function') { SAFE630.home('blank ' + why); return; } } catch (e) {}
  try { paused = false; } catch (e) {}
  try { screen = 'menu'; } catch (e) {}
  try { const p = document.getElementById('panel'); if (p) { p.style.display = 'none'; p.innerHTML = ''; p.dataset.scr = ''; } panelKey = ''; } catch (e) {}
  try { if (Wn.LOB604 && typeof LOB604.goLobby === 'function') LOB604.goLobby(); } catch (e) {}
 }
 B.home = home;
 // ---------- 1) syncPanel: a panel render that throws must not leave the panel hidden for good ----------
 let thr = 0, thrScr = '';
 try {
  const S0 = Wn.syncPanel;
  if (typeof S0 === 'function' && !S0.__b631) {
   const S1 = function () {
    try { const r = S0.apply(this, arguments); thr = 0; return r; }
    catch (e) {
     if (dis()) throw e;
     const s = scr();
     if (s !== thrScr) { thrScr = s; thr = 0; }
     thr++;
     try { panelKey = ''; } catch (x) {}               // try again next frame instead of staying blank
     if (thr === 1) log({ s: s, why: 'panel throw', e: String(e && e.message || e).slice(0, 140) });
     if (thr >= 3) { thr = 0; home(s); }
     return undefined;
    }
   };
   S1.__b631 = 1;
   Wn.syncPanel = S1;
  }
 } catch (e) {}
 // ---------- 2) watchdog: what is really on screen ----------
 const STR = [[16, 35, 23], [19, 40, 25]];          // bgStripes(true) colours
 const isStripe = (r, g, b) => STR.some(c => Math.abs(c[0] - r) <= 3 && Math.abs(c[1] - g) <= 3 && Math.abs(c[2] - b) <= 3);
 function canvasBlank() {
  let o = null; try { o = off; } catch (e) { return false; }   // game.js's offscreen canvas (everything is drawn there)
  if (!o || !o.width) return false;
  const c = o.getContext('2d'), w = o.width, h = o.height;
  let n = 0, s = 0;
  for (let j = 1; j <= 7; j++) for (let i = 1; i <= 11; i++) {
   const x = Math.floor(w * i / 12), y = Math.floor(h * (j + .5) / 9);
   const d = c.getImageData(x, y, 1, 1).data; n++; if (isStripe(d[0], d[1], d[2])) s++;
  }
  return s >= n - 2;                                  // a toast can cover a couple of points
 }
 function coverOK() { // something HTML (panel, popup, lobby page) is over the middle of the screen
  const p = document.getElementById('panel');
  if (p && p.style.display !== 'none' && p.innerHTML.trim().length > 20) return true;
  try {
   const cx = innerWidth / 2, cy = innerHeight / 2;
   for (const [x, y] of [[cx, cy], [cx * .5, cy], [cx * 1.5, cy], [cx, cy * .6]]) {
    const el = document.elementFromPoint(x, y);
    if (el && !(el.id === 'game' || el.id === 'stage' || el.id === 'ui' || el === document.body || el === document.documentElement)) return true;
   }
  } catch (e) {}
  return false;
 }
 let since = 0, tries = 0, wScr = '';
 setInterval(() => {
  try {
   if (dis() || document.hidden) { since = 0; return; }
   const s = scr(), G = gm();
   if (s === 'menu' && !G) { since = 0; tries = 0; return; }        // the lobby draws itself (v630safe watches its errors)
   let inGame = false; try { inGame = !!(G && !G.over && GAME_SCREENS.includes(s)); } catch (e) {}
   if (inGame) { since = 0; tries = 0; return; }
   if (Wn.__rl30intro && __rl30intro.shown && !__rl30intro.done) { since = 0; return; }
   if (!canvasBlank() || coverOK()) { since = 0; tries = 0; return; }
   if (s !== wScr) { wScr = s; tries = 0; }
   if (!since) { since = performance.now(); return; }
   if (performance.now() - since < 1400) return;
   since = 0;
   let inPanel = false; try { inPanel = PANEL_SCREENS.includes(s); } catch (e) {}
   if (tries === 0 && inPanel) {                                     // first: show the panel again
    tries = 1; B.fixes++;
    log({ s: s, why: 'blank -> panel again', p: (() => { try { return !!paused; } catch (e) { return '?'; } })() });
    try { paused = false; } catch (e) {}
    try { panelKey = ''; } catch (e) {}
    try { if (typeof panelDirty === 'function') panelDirty(); } catch (e) {}
    try { if (typeof syncPanel === 'function') syncPanel(); } catch (e) {}
    return;
   }
   log({ s: s, why: inPanel ? 'blank -> lobby' : 'unknown screen -> lobby', g: !!G });
   tries = 0;
   home(s);
  } catch (e) {}
 }, 500);
})();
