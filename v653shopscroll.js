/* v653shopscroll.js - BAGGA LAX 1.7 / 1.6.2 (Friday): THE YARD SALE KEEPS ITS SCROLL SPOT.
 * Bug (Charlie): after SEE INSIDE, a BUY or opening a pack, coming back to the Yard Sale jumped to the top.
 * Cause: game.js syncPanel rebuilds the panel (innerHTML) on every screen / version change and only puts the scroll back
 *  for an inner '.scroll' list on the SAME screen. The Yard Sale scrolls the panel itself, and a pack opening is another
 *  screen (pack17), so its spot was lost every time.
 * Also: SEE INSIDE (and any tap that re-renders the shop) made it jump DOWN: v580shop rebuilds the tiles and puts
 *  its scroll back, but the browser's scroll anchoring then moved the view to a node that changed (777 -> 2224 px).
 *  Scroll anchoring is off inside the panel while the Yard Sale is up.
 * Fix: while the Yard Sale (shop17) is up its scroll spot is remembered; each time it is drawn again (after a buy, a SEE
 *  INSIDE popup, a pack reveal, the hidden-pack screens) the spot is put back (again after images load, which changes the
 *  height). Leaving to the lobby and opening the Yard Sale fresh from its tab starts at the top as before.
 * Kill: window.__rl_no653shop (read live). Nothing else in the shop changes.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SHOP653 || Wn.__rl_v124gb || typeof Wn.syncPanel !== 'function') return;
 const L = Wn.SHOP653 = { saves: 0, restores: 0 };
 const off = () => !!Wn.__rl_no653shop;
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const P = () => D.getElementById('panel');
 let spot = null, lastScr = '';
 const SHOP = 'shop17';
 function read() { const p = P(); if (!p) return null; const sc = p.querySelector('.scroll'); return { top: p.scrollTop, inner: sc ? sc.scrollTop : 0, id: sc ? sc.id : '' }; }
 function apply(s) {
  const p = P(); if (!p || !s) return;
  if (s.top && p.scrollTop !== s.top) p.scrollTop = s.top;
  if (s.inner && s.id) { const n = D.getElementById(s.id); if (n && n.scrollTop !== s.inner) n.scrollTop = s.inner; }
 }
 // remember the spot while scrolling the shop
 D.addEventListener('scroll', () => { try { if (!off() && scr() === SHOP && P() && P().dataset.scr === SHOP) { spot = read(); L.saves++; } } catch (e) {} }, true);
 const css = D.createElement('style'); css.textContent = '#panel[data-scr="shop17"],#panel[data-scr="shop17"] *{overflow-anchor:none!important}';
 (D.head || D.documentElement).appendChild(css);
 setInterval(() => { const d = off(); if (css.disabled !== d) css.disabled = d; }, 500);
 const S0 = Wn.syncPanel;
 Wn.syncPanel = function () {
  const s = scr(), before = P() && P().dataset.scr;
  if (!off() && before === SHOP) { try { const r = read(); if (r && (r.top || r.inner)) spot = r; } catch (e) {} }
  const res = S0.apply(this, arguments);
  try {
   const after = P() && P().dataset.scr;
   if (off()) return res;
   if (after === SHOP && before !== SHOP) {
    // back to the shop: from a pack / popup screen keep the spot; from the lobby (fresh open) start at the top
    if (spot && lastScr && lastScr !== 'menu' && lastScr !== '') {
     const s0 = spot; apply(s0); L.restores++;
     requestAnimationFrame(() => apply(s0)); setTimeout(() => apply(s0), 250); setTimeout(() => apply(s0), 700);
    } else spot = null;
   } else if (after === SHOP && before === SHOP && spot) {
    apply(spot);   // same screen re-rendered (a buy, panelVer bump): keep the spot
   }
   if (after) lastScr = after; else if (s === 'menu') lastScr = 'menu';
  } catch (e) {}
  return res;
 };
})();
