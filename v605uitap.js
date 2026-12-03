/* v605uitap.js - Bagga Lax 1.6 B8b: every canvas button reacts on the very next frame (Charlie: "the new lobby buttons take
 *   a while to open their screen").
 * Cause (measured, b8b/t/lat.js, CPU x4): a tap gave NO feedback until the target screen was built. Canvas buttons are
 *   invisible <button class="hb"> overlays that fire on 'click' (finger up); the button itself never changed look, so all
 *   the work of the next screen (LOCKER ROOM panel ~0.25 s on desktop, YARD SALE ~0.1 s; x3-4 on a phone) was felt as lag.
 * Fix: the moment a finger (or mouse) goes down on a canvas button, that button is drawn PRESSED on the next frame (a white
 *   flash + 1 px push, held while the finger is down and 110 ms after), on every canvas screen (lobby, PLAY, hubs ...).
 *   The button's own action is unchanged (same click, same function). For the heavy panel screens (YARD SALE, LOCKER ROOM,
 *   PASS ..., TEAMS, PLAYMAKER, the PLAY mode tiles) the click runs just after the frame that shows the press, so the
 *   press is always on screen first; buttons that need the tap itself (keyboard, sound, links, purchases) run at once. Drawn after the frame's render, inside the safe-area
 *   layout (v473safe) like every other UI pass. Nothing is drawn while a game is being played (screen 'live' etc.).
 * No ids, storage keys or net messages. Kill switch: window.__rl_no605tap = true (read live).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.TAP605 || typeof Wn.render !== 'function') return;
 const LOG = { err: [], downs: 0, drawn: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 200)); };
 const off = () => !!(Wn.__rl_no605tap || Wn.__rl_v124gb);
 const PLAYING = { live: 1, faceoff: 1, defense: 1, banner: 1, cpu: 1, pregame: 1, qbreak: 1, playmaker: 1 };
 let F = null;   // { k, x, y, w, h, t0, up }
 function down(e) {
  if (off()) return;
  try {
   const b = e.target && e.target.closest && e.target.closest('#ui .hb');
   if (!b) return;
   const k = b.dataset.k, s = (typeof uiSpecs !== 'undefined' ? uiSpecs : []).find(u => u.key === k);
   if (!s) return;
   F = { k: k, x: s.x, y: s.y, w: s.w, h: s.h, t0: performance.now(), up: 0, scr: k.split('|')[0] };
   LOG.downs++; LOG.lastDown = F.t0;
  } catch (x) { fail('down', x); }
 }
 function up() { if (F && !F.up) F.up = performance.now(); }
 D.addEventListener('touchstart', down, { capture: true, passive: true });
 D.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') down(e); }, true);
 D.addEventListener('touchend', up, { capture: true, passive: true });
 D.addEventListener('touchcancel', up, { capture: true, passive: true });
 D.addEventListener('pointerup', up, true);
 const R0 = Wn.render;
 Wn.render = function () {
  const r = R0.apply(this, arguments);
  try {
   if (!F || off()) return r;
   const t = performance.now();
   let sk = ''; try { sk = screenKey(); } catch (e) {}
   if ((F.up && t - F.up > 110) || t - F.t0 > 4000 || (sk && sk !== F.scr) || PLAYING[screen]) { F = null; return r; }
   // the same button is still on screen this frame? (follow it if it moved, drop it if it is gone)
   const s = (typeof uiSpecs !== 'undefined' ? uiSpecs : []).find(u => u.key === F.k);
   if (!s) return r;
   g.save();
   try {
    g.setTransform(RR, 0, 0, RR, 0, 0);   // the UI base (v473safe moves it into the safe area)
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.30)'; g.fillRect(Math.round(s.x), Math.round(s.y) + 1, Math.round(s.w), Math.round(s.h) - 1);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(Math.round(s.x), Math.round(s.y), Math.round(s.w), 1);
   } finally { g.restore(); }
   LOG.drawn++; LOG.lastDrawn = t;
  } catch (e) { fail('draw', e); }
  return r;
 };
 // heavy screens (DOM panels that take a while to build): the click runs right AFTER the frame that shows the press, so
 // the press is never stuck behind the build. Only panel screens that need no user-gesture (no keyboard, audio, links).
 const HEAVY = /\|LOB604 (TAB (SHOP|LOCKER ROOM|PASS|WINTER PASS|WEEKLY|CHIRP LOADOUT|CLIPS)|TEAMS|PLAYMAKER|PRACTICE|UNIFORM|CREW|BACK|MODE (season|world|box|college|ult|fran|car|quick)|RESTART [a-z]+)$/;
 if (typeof Wn.onUiClick === 'function') {
  const C0 = Wn.onUiClick;
  Wn.onUiClick = function (key, ev) {
   if (off() || !HEAVY.test(String(key)) || !F || F.k !== key || (LOG.lastDrawn && LOG.lastDrawn > F.t0)) return C0.apply(this, arguments);
   try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
   const a = arguments, self = this; LOG.deferred = (LOG.deferred || 0) + 1;
   requestAnimationFrame(() => setTimeout(() => { try { C0.apply(self, a); } catch (e) { fail('click', e); } }, 0));
  };
 }
 Wn.TAP605 = { LOG: LOG, cur: () => F };
})();
