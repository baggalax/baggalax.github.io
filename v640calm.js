/* v640calm.js - BAGGA LAX 1.7 (Friday): NO DEBUG SCREEN FOR PLAYERS ON A SMALL HICCUP (kill window.__rl_no640calm, read live)
 * Bug (Charlie, Dec 7, iPhone + Android tester): the "THE SCREEN STOPPED DRAWING" page (v631gfix7 #wd631, COPY DEBUG LOG) /
 *  "THE LOBBY HIT A SNAG" picture (v631gfix4) shows up after many taps, on both phones.
 * Causes:
 *  1) one lobby layer throwing now and then (one frame in a few): v631gfix4 draws its SNAG picture for that frame, and its
 *     repair ladder never climbs (any good frame resets it), so it keeps happening; v631gfix7 then opens the HTML page as
 *     soon as 6 throws land inside half a second ("LOBBY DRAW ERROR") - even though the lobby draws fine in between.
 *  2) the canvas check (9 pixels) can read "empty" / "stripes" for a few seconds while a full-screen HTML page that is not
 *     #panel covers the lobby (FOA board, card page, book ...) or while a phone is slow to paint after a page closes; the
 *     page opened after 2.5 s.
 * Fix:
 *  1) a lobby frame that throws is drawn again at once with the lobby hero skipped (the add-on layers on him are the usual
 *     thrower), so the player sees the lobby, not the SNAG picture; the hero comes back after 3 s of good frames. The error
 *     is still kept (rlx_menuerr631) for the debug log.
 *  2) throws while the lobby is still drawing fine (a good frame in the last 4 s) no longer count toward the HTML page;
 *     it opens only when the lobby really can't draw for 4 s.
 *  3) the HTML page for a canvas problem stays hidden while another full-screen page covers the game, and otherwise waits
 *     until the canvas has been bad for 6 s in total (the quiet repairs keep running); it goes away the moment the canvas
 *     paints again, as before. A real dead screen still gets BACK TO LOBBY / RESTART GAME.
 *  4) THE GAME LOOP NEVER DIES (Charlie, Dec 7, Android tester video: the main tutorial ran its cards over a frozen lobby -
 *     the practice had started, but the picture never changed; then "CANVAS EMPTY" after a pack): the game's frame() only
 *     asks for the next frame at its very end, and a few things before that (watchScreen, safe18, the add-on frame wrappers)
 *     are not inside a try. One throw there = no next frame ever: the picture freezes, the tutorial's own checks stop, and
 *     after the next resize the canvas is blank. Fix: a throw in a frame is caught and kept (rlx_menuerr631, so it is in the
 *     debug log) and the next frame is still asked for; and if no frame has run for 0.7 s while the app is on screen, the
 *     loop is started again. Nothing is drawn differently.
 * No ids, storage keys, art or net messages change. Read-back: window.CALM640 { retry, ok, fail, hidden, shown, sup, fthrow, kick }.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.CALM640) return;
 const off = () => !!Wn.__rl_no640calm;
 const L = Wn.CALM640 = { retry: 0, ok: 0, fail: 0, hidden: 0, shown: 0, sup: 0, fthrow: 0, kick: 0, errs: [] };
 const err = (w, e) => { if (L.errs.length < 12) L.errs.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const now = () => performance.now();
 const G4 = () => Wn.X631G4 || null;

 /* ---- 1) a throwing lobby frame is redrawn without the hero ---- */
 let heroBackT = 0;
 try {
  const DM0 = Wn.drawMenu;
  if (typeof DM0 === 'function' && G4()) Wn.drawMenu = function () {
   const g = G4(); if (off() || !g) return DM0.apply(this, arguments);
   const before = g.LOG.__real != null ? g.LOG.__real : g.LOG.menuThrow;
   const r = DM0.apply(this, arguments);
   const after = g.LOG.__real != null ? g.LOG.__real : g.LOG.menuThrow;
   if (after === before) {
    if (g.MG.noHero && heroBackT && now() > heroBackT && Wn.__x640skip) { g.MG.noHero = false; Wn.__x640skip = false; heroBackT = 0; }
    return r;
   }
   // that frame threw (v631gfix4 drew its SNAG picture): draw it again at once without the hero
   L.retry++;
   const was = g.MG.noHero;
   g.MG.noHero = true; Wn.__x640skip = true; heroBackT = now() + 3000;
   try { uiSpecs.length = 0; } catch (e) {}
   const b2 = g.LOG.__real != null ? g.LOG.__real : g.LOG.menuThrow;
   let r2;
   try { r2 = DM0.apply(this, arguments); } catch (e) { err('retry', e); }
   const a2 = g.LOG.__real != null ? g.LOG.__real : g.LOG.menuThrow;
   if (a2 === b2) L.ok++; else { L.fail++; if (!was) { /* v631gfix4 keeps climbing its own ladder */ } }
   return r2 !== undefined ? r2 : r;
  };
 } catch (e) { err('dm', e); }

 /* ---- 2) throws while the lobby still draws fine don't open the HTML page ---- */
 try {
  const g = G4();
  if (g && g.LOG && !Object.getOwnPropertyDescriptor(g.LOG, 'menuThrow').get) {
   let real = g.LOG.menuThrow | 0, sup = 0;
   Object.defineProperty(g.LOG, '__real', { configurable: true, get: () => real });
   Object.defineProperty(g.LOG, 'menuThrow', { configurable: true, enumerable: true,
    get: () => off() ? real : real - sup,
    set: v => { const d = (v | 0) - (off() ? real : real - sup); real += d;
     try { if (d > 0 && !off() && now() - (g.MG.lastOk || 0) < 4000) { sup += d; L.sup += d; } } catch (e) {} } });
  }
 } catch (e) { err('mt', e); }

 /* ---- 3) the canvas page waits, and never covers another full-screen page ---- */
 const covered = fb => {
  try {
   for (const el of D.body.children) {
    if (el === fb || el.id === 'game' || el.tagName === 'CANVAS' || el.tagName === 'SCRIPT') continue;
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width >= innerWidth * .9 && r.height >= innerHeight * .9 && (cs.position === 'fixed' || cs.position === 'absolute') && el.childElementCount) return true;
   }
  } catch (e) {}
  return false;
 };
 let badT = 0;
 const why = fb => { try { const e = fb.querySelector('.e'); return e ? e.textContent : ''; } catch (e) { return ''; } };
 function judge() {
  const fb = D.getElementById('wd631');
  if (!fb) { badT = 0; return; }
  if (off()) { fb.style.display = 'flex'; return; }
  if (!badT) badT = now();
  const lobbyErr = /^LOBBY DRAW ERROR/.test(why(fb));
  let show;
  if (lobbyErr) show = true;   // already gated by 2): the lobby hasn't drawn for 4 s
  else show = !covered(fb) && now() - badT > 3500;   // + the 2.5 s it already waited = about 6 s
  const want = show ? 'flex' : 'none';
  if (fb.style.display !== want) { fb.style.display = want; if (show) L.shown++; else L.hidden++; }
 }
 try {
  const mo = new MutationObserver(() => { const fb = D.getElementById('wd631'); if (fb && !fb.__x640) { fb.__x640 = 1; judge(); } });
  const start = () => { try { mo.observe(D.body, { childList: true }); } catch (e) {} };
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
  setInterval(() => { try { judge(); } catch (e) { err('judge', e); } }, 250);
 } catch (e) { err('mo', e); }
 /* ---- 4) the game loop never dies ---- */
 const offLoop = () => !!(Wn.__rl_no640calm || Wn.__rl_no640loop);
 let lastF = now(), lastKick = 0;
 function keepThrow(e) {
  try {
   L.fthrow++; err('frame', e);
   const st = String(e && e.stack || '').split('\n').slice(0, 4).map(x => x.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').slice(0, 90)).join(' < ');
   const s = 'FRAME: ' + String(e && e.message || e).slice(0, 120) + ' @ ' + st;
   const k = 'rlx_menuerr631', a = JSON.parse(localStorage.getItem(k) || '[]');
   if (!a.length || a[a.length - 1].s !== s) { a.push({ t: Date.now(), s, scr: (() => { try { return screen; } catch (x) { return '?'; } })() }); while (a.length > 8) a.shift(); localStorage.setItem(k, JSON.stringify(a)); }
  } catch (x) {}
 }
 try {
  const F0 = Wn.frame;
  if (typeof F0 === 'function') Wn.frame = function () {
   lastF = now();
   if (offLoop()) return F0.apply(this, arguments);
   try { return F0.apply(this, arguments); }
   catch (e) { keepThrow(e); try { requestAnimationFrame(Wn.frame); } catch (x) {} }   // the throw came before the game asked for its next frame
  };
  setInterval(() => {
   try {
    if (offLoop() || D.hidden) { lastF = now(); return; }
    const t = now();
    if (t - lastF > 700 && t - lastKick > 700) { lastKick = t; L.kick++; requestAnimationFrame(Wn.frame); }
   } catch (e) { err('kick', e); }
  }, 250);
 } catch (e) { err('loop', e); }
})();
