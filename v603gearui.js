/* v603gearui.js - BAGGA LAX 1.6 B6: UNIFORM button taps + AUTO BEST / TAKE ALL OFF in the pregame GEAR menu
 * A) UNIFORM (lobby) / UNIFORMS (pregame) "sometimes needs several taps".
 *    Cause: no duplicate handler or debounce was found (one hit box each, never rebuilt between frames, 10/10 headless
 *    taps open it). The hit boxes are the only weak spot: lobby UNIFORM is 50 x 10 game px (22 css px tall, under half a
 *    fingertip) wedged under LOCKER ROOM; pregame UNIFORMS is 56 x 13. A finger that lands a little low hits nothing
 *    (lobby: the empty strip under it; pregame: the strip above the player name), so the tap is lost.
 *    Fix: the touch area (not the drawing) grows into the empty space next to the button: lobby UNIFORM down to the
 *    bottom edge, pregame UNIFORMS down to the top of the player tile. Never over another button.
 * B) Pregame GEAR (every mode) had no AUTO BEST / TAKE ALL OFF, the lobby locker has them.
 *    Fix: the same two buttons (AUTO BEST, ALL OFF - same labels as the lobby) next to the HELMET slot of the pregame GEAR screen, same look and the same "tap again:
 *    SURE?" guard as the lobby, running v581gear's own autoBest / offTeam on the team shown (the game's own
 *    V17.canEquip / equip / unequip, so box players follow the box gear rules and owned counts are respected).
 *    Locker League's GEAR screen keeps its own pair (v590b), so it is skipped here.
 * Kill switches: window.__rl_no603gui = true (all), __rl_no603uni (A), __rl_no603pgb (B).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.GEARUI603) return;
 const off = () => !!(Wn.__rl_no603gui || Wn.__rl_v124gb);
 const LOG = { err: 0, last: null, grow: 0, ab: 0, ao: 0 };
 const fail = (w, e) => { LOG.err++; LOG.last = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const specs = () => { try { return uiSpecs; } catch (e) { return null; } };
 const HH = () => { try { return H; } catch (e) { return 180; } };
 const overlaps = (a, b) => !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
 // grow spec s (in place) to the wanted rect, but stop above any other hit box it would cover
 function grow(re, want) {
  const L = specs(); if (!L) return;
  const s = L.find(q => re.test(q.key)); if (!s || s.__g603) return;
  const n = { x: s.x, y: s.y, w: s.w, h: s.h };
  const t = Object.assign({}, n, want(n));
  for (const o of L) if (o !== s && !/CLOSE CARD BG/.test(o.key) && overlaps(t, o) && !overlaps(n, o)) { if (o.y >= n.y + n.h) t.h = Math.min(t.h, o.y - t.y); }
  if (t.h > n.h) { s.y = t.y; s.h = t.h; s.__g603 = 1; LOG.grow++; }
 }
 // A) lobby UNIFORM: v590b registers it at the end of V17.drawHome
 try {
  const DH0 = Wn.V17 && V17.drawHome;
  if (typeof DH0 === 'function') V17.drawHome = function (L, modal, o) {
   const r = DH0.apply(this, arguments);
   try { if (!off() && !Wn.__rl_no603uni && !(o && o.gearOnly) && !modal) grow(/^menu\|UNIFORM$/, n => ({ h: Math.max(n.h, HH() - n.y) })); } catch (e) { fail('lobbyUni', e); }
   return r;
  };
 } catch (e) { fail('wrapDH', e); }
 // A) pregame UNIFORMS: v590uni registers it at the end of drawPregame
 try {
  const DP0 = Wn.drawPregame;
  if (typeof DP0 === 'function') Wn.drawPregame = function () {
   const r = DP0.apply(this, arguments);
   try { if (!off() && !Wn.__rl_no603uni) grow(/^pregame\|rk15unis$/, n => ({ h: Math.max(n.h, 24) })); } catch (e) { fail('preUni', e); }
   return r;
  };
 } catch (e) { fail('wrapDP', e); }

 // B) pregame GEAR: AUTO BEST / TAKE ALL OFF
 const toast = (s, c) => { try { V17.toast(s, c); } catch (e) {} };
 function mk(label, bg, fn) {
  const b = D.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-label', label);
  b.style.cssText = 'pointer-events:auto;font:bold 9px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.5px;text-transform:uppercase;color:#0b1a20;background:' + bg + ';border:2px solid #05080b;border-radius:0;box-shadow:0 2px 0 #000;padding:0 4px;white-space:nowrap;overflow:hidden;cursor:pointer;touch-action:manipulation;-webkit-appearance:none;image-rendering:pixelated';
  b.addEventListener('click', e => {
   e.preventDefault(); e.stopPropagation();
   try { if (Wn.SFX && SFX.tap) SFX.tap(); } catch (x) {}
   if (!b.__arm || Date.now() - b.__arm > 3000) {   // tap once = SURE?, tap again within 3 s = do it (same as the lobby pair)
    b.__arm = Date.now(); b.textContent = 'SURE?'; b.style.background = '#ffd23a';
    setTimeout(() => { if (b.__arm && Date.now() - b.__arm >= 2900) { b.__arm = 0; b.textContent = label; b.style.background = bg; } }, 3050);
    return;
   }
   b.__arm = 0; b.textContent = label; b.style.background = bg;
   try { fn(); } catch (er) { fail(label, er); }
   try { if (typeof panelDirty === 'function') panelDirty(); } catch (x) {}
  });
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => b.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  return b;
 }
 let box = null;
 const g17on = () => { try { return typeof screen !== 'undefined' && screen === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && !GEAR17.ll15; } catch (e) { return false; } };
 function tick() {
  const G = Wn.V581G;
  const h = !off() && !Wn.__rl_no603pgb && g17on() ? D.querySelector('.hb[aria-label="GEAR HELMET"]') : null;
  let ok = !!(h && h.offsetParent && G && G.autoBest && G.offTeam);
  try { if (ok && V17.modal && V17.modal()) ok = false; } catch (e) {}
  if (!ok) { if (box) box.style.display = 'none'; return; }
  if (!box || !box.isConnected || box.parentNode !== h.parentNode) {
   if (box) box.remove();
   box = D.createElement('div'); box.id = 'g603pre'; box.style.cssText = 'position:absolute;z-index:3;display:flex;flex-direction:column;gap:3px;pointer-events:none';
   box.appendChild(mk('AUTO BEST', '#7dff7a', () => { const n = G.autoBest(G.lobbyNow()); LOG.ab++; toast(n >= 0 ? 'AUTO BEST: ' + n + ' ITEMS ON' : 'PICK A TEAM FIRST', n >= 0 ? '#7dff7a' : '#ff9a8a'); }));
   box.appendChild(mk('ALL OFF', '#c9d6d9', () => { const n = G.offTeam(G.lobbyNow()); LOG.ao++; toast(n >= 0 ? n + ' ITEMS BACK IN THE LOCKER' : 'PICK A TEAM FIRST', '#c9d6d9'); }));
   h.parentNode.appendChild(box);
  }
  const w = Math.max(64, Math.round(h.offsetWidth * 1.4)), bh = Math.max(14, Math.floor((h.offsetHeight - 3) / 2));
  box.style.display = 'flex'; box.style.left = (h.offsetLeft + h.offsetWidth + 3) + 'px'; box.style.top = h.offsetTop + 'px'; box.style.width = w + 'px';
  for (const b of box.children) b.style.height = bh + 'px';
 }
 setInterval(() => { try { tick(); } catch (e) { fail('tick', e); if (box) box.style.display = 'none'; } }, 250);
 Wn.GEARUI603 = { LOG: LOG };
})();
