/* v633clip.js - BAGGA LAX 1.6 B31 (Friday): GREEN STRIPES ON THE LOBBY - LEAKED CANVAS CLIP (kill __rl_no633clip, read live).
 * Bug (Charlie, iPhone, again): screen 'menu', the game canvas shows only the dark stripes (the backdrop drawn UNDER an HTML
 *  page such as WINTER PASS), no page open, taps die; the B30 watchdog (v631gfix7) then shows "CANVAS EMPTY - wd: canvas
 *  stripes@menu".
 * Cause: the game paints every frame into one offscreen context 'g' (game.js frame: setTransform + clearRect + render, then a
 *  copy to the screen). setTransform / clearRect do NOT reset a clip region. Many draws clip with g.save(); g.clip(); ...;
 *  g.restore() (lobby bands, hero head band, clipBg, locker strips, card art ...). When one of them throws (or returns) between
 *  save and restore - e.g. while the page is coming back from the background ("pg hid 1": zero-size / lost art canvases) or
 *  in the frame right after an HTML page closes - the clip is never popped. From then on every frame can only paint inside
 *  that small clip: clearRect and the whole lobby draw outside it do nothing, so the canvas keeps the LAST full picture it
 *  had = the stripes that were under the HTML page. The lobby logic is fine (its buttons even register) - nothing reaches
 *  the pixels. v631gfix7's repair re-allocates the canvas (which resets the clip) but the next throw leaks it again.
 * Fix:
 *  1) save/restore depth of 'g' is counted; after each frame's render / panel sync every save that was not restored is popped
 *     (deepest first), so a leaked clip / transform / alpha can never outlive its frame. Balanced frames are untouched.
 *  2) every leak is logged (screen, M37 page, count) in localStorage rl_clip633 (last 12) + window.CLIP633.
 *  3) self-heal: on the lobby with no HTML page showing, if the frame still paints only stripes for ~1 s (v631gfix7 paintState),
 *     the stale menu state is cleared (paused, lobby card / swipe, panel key, a non-lobby M37 page -> lobby) and the clip stack
 *     is reset by re-allocating the canvas, so the lobby draws again without the fallback page.
 * No art, ids, saves, net or screens change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CLIP633) return;
 const off = () => !!(Wn.__rl_no633clip || Wn.__rl_v124gb);
 const C = Wn.CLIP633 = { leaks: 0, popped: 0, heals: 0, last: null, err: [] };
 const fail = (w, e) => { if (C.err.length < 10) C.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const G2 = () => { try { return g; } catch (e) { return null; } };
 let depth = 0, ctxP = null;
 function patch() {
  const c = G2(); if (!c || c === ctxP) return;
  ctxP = c; depth = 0;
  const S0 = c.save, R0 = c.restore;
  c.save = function () { depth++; return S0.apply(this, arguments); };
  c.restore = function () { if (depth > 0) depth--; return R0.apply(this, arguments); };
  c.__r633 = R0;
 }
 function log(where) {
  C.leaks++;
  const o = { t: Date.now(), n: depth, w: where, s: scr(), p: Wn.M37 ? M37.page : null };
  C.last = o;
  try { const k = 'rl_clip633', a = JSON.parse(localStorage.getItem(k) || '[]'); a.push(o); while (a.length > 12) a.shift(); localStorage.setItem(k, JSON.stringify(a)); } catch (e) {}
 }
 function unwind(where) {
  if (off() || depth <= 0) return;
  const c = G2(); if (!c || c !== ctxP) return;
  log(where);
  while (depth > 0) { depth--; C.popped++; try { c.__r633.call(c); } catch (e) { break; } }
 }
 patch();
 // render + syncPanel are called by game.js frame() through their global names
 const R0 = Wn.render;
 if (typeof R0 === 'function') Wn.render = function () {
  try { patch(); } catch (e) {}
  const d0 = depth;
  try { return R0.apply(this, arguments); }
  finally { try { if (depth > d0) unwind('render'); } catch (e) { fail('unwind', e); } }
 };
 const P0 = Wn.syncPanel;
 if (typeof P0 === 'function') Wn.syncPanel = function () {
  try { return P0.apply(this, arguments); }
  finally { try { if (depth > 0) unwind('panel'); } catch (e) { fail('unwindP', e); } }
 };
 const ST0 = Wn.step;
 if (typeof ST0 === 'function') Wn.step = function () {
  try { return ST0.apply(this, arguments); }
  finally { try { if (depth > 0) unwind('step'); } catch (e) { fail('unwindS', e); } }
 };

 /* ---------- 3) self-heal ---------- */
 const isLob = p => { try { return !!(Wn.LOB604 && p && (p === 'play' || /^(quick|season|world|college|box601|fr525|sp612|ult|car|career|home)/.test(p))); } catch (e) { return true; } };
 let badN = 0;
 setInterval(() => {
  try {
   if (off() || document.hidden || scr() !== 'menu' || !Wn.WD631 || typeof WD631.paintState !== 'function') { badN = 0; return; }
   const p = document.getElementById('panel');
   if (p && p.style.display !== 'none' && p.childElementCount && p.offsetParent !== null) { badN = 0; return; }
   if (WD631.paintState() !== 'stripes') { badN = 0; return; }
   if (++badN < 3) return;
   badN = 0; C.heals++;
   const st = {};
   try { st.paused = paused; paused = false; } catch (e) {}
   try { if (typeof lobby !== 'undefined' && lobby) { st.card = !!lobby.card; lobby.card = null; lobby.swipe = null; lobby.key = ''; } } catch (e) {}
   try { if (p) { st.panel = p.style.display + '/' + p.childElementCount; p.style.display = 'none'; p.innerHTML = ''; p.dataset.scr = ''; } panelKey = ''; } catch (e) {}
   try { st.page = Wn.M37 ? M37.page : null; if (Wn.M37 && !isLob(M37.page) && Wn.LOB604 && LOB604.goLobby) LOB604.goLobby(); } catch (e) {}
   try { st.depth = depth; const c = G2(); while (depth > 0 && c && c.__r633) { depth--; c.__r633.call(c); } } catch (e) {}
   try { if (typeof resize === 'function') resize(); } catch (e) {}
   try { panelDirty(); } catch (e) {}
   log('heal ' + JSON.stringify(st));
  } catch (e) { fail('heal', e); }
 }, 400);
})();
