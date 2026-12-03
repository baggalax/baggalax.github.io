/* v609terms.js (kill switch: window.__rl_no609terms)
 * Ask (Charlie): in BOX only the hockey words: POWER PLAY for MAN UP / MAN-UP, PENALTY KILL for MAN DOWN / MAN-DOWN. Field stays MAN-UP / MAN-DOWN.
 * Cause: the words are hard-coded in game.js / v42pd.js / v404t.js / v602boxrules.js strings (Playmaker category tab, tutorial lines, penalty banner
 *        + panel, play lists), drawn through text() / textMini() / textFit333() or put in DOM panels. Category ids ('MAN-UP') stay as they are (storage, hits, plays).
 * Fix:   display-only swap, only while a box game (game.box601) or the box Playmaker (FLOW609.bx().in) is up. Wraps text / textMini / textFit333
 *        and a MutationObserver for DOM panels. Longer label = narrower cell via RK15.miniFit (tabs) or clipped to the screen width. */
(function (Wn) {
 'use strict';
 if (Wn.__rl_no609terms || Wn.__v609terms) return;
 Wn.__v609terms = 1;
 const RE = /MAN[ -](UP|DOWN)/gi;
 const inBox = () => { try { if (Wn.__rl_no609terms) return false; if (typeof game !== 'undefined' && game && game.box601) return true; const b = Wn.FLOW609 && FLOW609.bx && FLOW609.bx(); return !!(b && b.in); } catch (e) { return false; } };
 const swap = s => String(s).replace(RE, (m, d) => /^[a-z]/.test(m) ? (d.toLowerCase() === 'up' ? 'power play' : 'penalty kill') : (d.toUpperCase() === 'UP' ? 'POWER PLAY' : 'PENALTY KILL'));
 const has = s => typeof s === 'string' && s.length > 5 && /MAN[ -](UP|DOWN)/i.test(s);
 Wn.TERMS609 = { swap: swap, on: inBox };
 const fit = (s, cx, y, maxW, col, k) => { if (Wn.RK15 && RK15.miniFit) RK15.miniFit(s, cx, y, maxW, col, k); else textMini(s, cx, y, col, k); };
 try {
  const T0 = Wn.text;
  if (typeof T0 === 'function') Wn.text = function (s, x, y, sc, col, align, shadow) {
   if (has(s) && inBox()) {
    const a = Array.prototype.slice.call(arguments), n = swap(s), w = (typeof Wn.W === 'number' ? Wn.W : 380);
    // playmaker category tab (fixed-width tab, centred, 1 px font): shrink to the tab
    if (align === 'center' && (sc || 1) === 1 && String(s).toUpperCase() === 'MAN-UP' && y === 21) {
     const tabs = (Wn.PM_CATS ? PM_CATS.length : 6) + 1, tw = Math.floor((w - 4) / tabs) - 2;
     const old = typeof Wn.textW === 'function' ? textW(n, 1) : n.length * 4;
     if (old > tw - 4) { fit(n, x, y, tw - 4, col, .75); return tw - 4; }
    }
    a[0] = n;
    // centred / right text that would now run off the screen: clip-fit it
    if (typeof Wn.textW === 'function' && (sc || 1) >= 1) {
     const tw2 = textW(n, sc || 1);
     if (tw2 > w - 4 && align === 'center') { fit(n, x, y + 1, w - 6, col, .75); return w - 6; }
    }
    return T0.apply(this, a);
   }
   return T0.apply(this, arguments);
  };
  const M0 = Wn.textMini;
  if (typeof M0 === 'function') Wn.textMini = function (s, cx, y, col, k) {
   if (has(s) && inBox()) { const a = Array.prototype.slice.call(arguments); a[0] = swap(s); const w = typeof Wn.W === 'number' ? Wn.W : 380; if (a[0].length * 4 * (k || .65) > w - 6) { fit(a[0], cx, y, w - 8, col, k); return w - 8; } return M0.apply(this, a); }
   return M0.apply(this, arguments);
  };
  const F0 = Wn.textFit333;
  if (typeof F0 === 'function') Wn.textFit333 = function (s) {
   if (has(s) && inBox()) { const a = Array.prototype.slice.call(arguments); a[0] = swap(s); return F0.apply(this, a); }
   return F0.apply(this, arguments);
  };
 } catch (e) { try { console.warn('v609terms', e); } catch (_) {} }
 // DOM panels (penalty panel / playbook list)
 try {
  let busy = false;
  const walk = root => { if (!root || !inBox()) return; const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = it.nextNode())) { if (has(n.nodeValue) || /man[ -](up|down)/i.test(n.nodeValue)) n.nodeValue = swap(n.nodeValue); } };
  const mo = new MutationObserver(ms => { if (busy || !inBox()) return; busy = true; try { ms.forEach(m => { if (m.type === 'characterData') walk(m.target.parentNode); else m.addedNodes.forEach(nd => walk(nd.nodeType === 3 ? nd.parentNode : nd)); }); } finally { busy = false; } });
  const go = () => { if (document.body) mo.observe(document.body, { childList: true, subtree: true, characterData: true }); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
 } catch (e) {}
})(window);
