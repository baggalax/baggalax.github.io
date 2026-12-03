/* v629rescue.js - BAGGA LAX 1.6 B29 (Friday): 3-FINGER RESCUE for dead menu taps (kill window.__rl_no629rescue, read at load)
 * Bug (Charlie, iPhone): after a while no menu button answers (BACK etc.), so TAP DEBUG (hold the CONTROLS title) can't be
 *  reached to see why.
 * Fix / diagnosis: tap the screen with 3 fingers at once, anywhere, any screen:
 *  1) the tap paths forget every tracked finger (TAP620.reset, TOUCH617.reset);
 *  2) a leftover invisible full-screen layer at the screen centre or under the fingers (fixed, >= 90% of the screen,
 *     not the canvas / #ui, and see-through: opacity 0, hidden, or no background and no visible text) is set to
 *     pointer-events:none, and the layout editor's #ed617 is hidden if the editor is closed;
 *  3) TAP DEBUG turns on for this session (window.__rl_tapdbg = 1), so the v623 tap log box shows, plus a yellow line
 *     saying what was cleared. Screenshot it and send it to Friday.
 * Never during live play (stick + 2 buttons is 3 fingers): skipped while the shot column is up (HUD614.own) or game input is on.
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.RESCUE629 || Wn.__rl_no629rescue) return;
 const L = Wn.RESCUE629 = { n: 0, last: '' };
 const desc = el => { try { return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''); } catch (e) { return '?'; } };
 function seeThrough(el) {
  const s = getComputedStyle(el);
  if (+s.opacity < 0.05 || s.visibility === 'hidden') return true;
  const bg = s.backgroundColor, clear = !bg || bg === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(bg);
  return clear && s.backgroundImage === 'none' && !(el.innerText || '').trim();
 }
 function blockerAt(x, y) {
  const vw = Wn.innerWidth, vh = Wn.innerHeight;
  for (const el of D.elementsFromPoint(x, y)) {
   if (el === D.body || el === D.documentElement || el.tagName === 'CANVAS' || el.id === 'ui') return null;   // reached the game: nothing on top
   const s = getComputedStyle(el);
   if (s.pointerEvents === 'none') continue;
   const r = el.getBoundingClientRect();
   if (r.width >= vw * 0.9 && r.height >= vh * 0.9 && (s.position === 'fixed' || s.position === 'absolute') && seeThrough(el)) return el;
   return null;   // a real visible thing is on top
  }
  return null;
 }
 const inPlay = () => { try { if (Wn.HUD614 && HUD614.own && HUD614.own()) return true; } catch (x) {} try { if (typeof gameInputOn === 'function' && gameInputOn()) return true; } catch (x) {} return false; };
 function rescue(e) {
  const out = [];
  try { if (Wn.TAP620 && TAP620.reset) { TAP620.reset('rescue'); out.push('taps reset'); } } catch (x) {}
  try { if (Wn.TOUCH617 && TOUCH617.reset) TOUCH617.reset('rescue'); } catch (x) {}
  try { const ed = D.getElementById('ed617'); if (ed && ed.style.display !== 'none' && !/settings/i.test(String(typeof screen === 'string' ? screen : ''))) { ed.style.display = 'none'; out.push('ed617 hidden'); } } catch (x) {}
  const pts = [[Wn.innerWidth / 2, Wn.innerHeight / 2]];
  try { for (const t of e.touches) pts.push([t.clientX, t.clientY]); } catch (x) {}
  for (const [x, y] of pts) {
   for (let i = 0; i < 4; i++) {
    let b = null; try { b = blockerAt(x, y); } catch (q) {}
    if (!b) break;
    b.style.pointerEvents = 'none'; out.push('cleared ' + desc(b));
   }
  }
  L.n++; L.last = (out.length ? out.join(', ') : 'nothing found') + ' @' + String(typeof screen === 'string' ? screen : '?');
  Wn.__rl_tapdbg = 1;
  try {
   let m = D.getElementById('rs629');
   if (!m) { m = D.createElement('div'); m.id = 'rs629'; m.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:2147483000;pointer-events:none;background:#000c;color:#ffe14d;font:bold 11px ui-monospace,Menlo,monospace;padding:4px 6px;max-width:70vw'; D.body.appendChild(m); }
   m.textContent = 'RESCUE ' + L.n + ': ' + L.last + (Wn.PANEL629 && PANEL629.line ? ' | ' + PANEL629.line() : ' | no pg guard');
  } catch (x) {}
 }
 Wn.addEventListener('touchstart', e => { try { if (e.touches && e.touches.length >= 3 && e.changedTouches.length && !L.busy && !inPlay()) { L.busy = 1; rescue(e); setTimeout(() => { L.busy = 0; }, 800); } } catch (x) {} }, { capture: true, passive: true });
})();
