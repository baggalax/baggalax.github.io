/* v601shoes.js - BAGGA LAX 1.6 B4: BOX SHOE ICONS + LOCKER "CLEATS + SHOES" + gear box label.
 * Bug: BOX KICKS (10 colours), GLASS EATERS, OLD SCHOOL, LOW POST, TURF BUZZ, CARPET CRAWLERS, RINK RATS, HARDWOOD all
 *   showed the generic CLEATS icon (only YETI STOMPERS had its own art). Cause: v601winter only registered an icon for the
 *   yeti; every other shoe fell through to the cleat drawing (art 'cleat').
 * Fix: each shoe gets its own 20x20 icon (mockup winter_items_footwear.png): lows vs high-tops, turf soles, retro stripe,
 *   gold trim, in the item's colours - chained into UNI21X.icon like v601winter (locker, shop, pass, pack reveal all use it).
 * Charlie: the locker CLEATS tab is "CLEATS + SHOES" and splits into a CLEATS section (field) then a SHOES section (box),
 *   each with its own header + rarity rows. The gear slot box says SHOES in the box lobby / box gear screen (no room for
 *   "CLEATS/SHOES" in a 20 px box); field screens keep CLEATS.
 * No ids, storage keys or net messages change. Kill switch: window.__rl_no601shoes = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.SHOES601) return;
 const off = () => !!(Wn.__rl_no601shoes || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, split: 0, icons: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 5) try { console.warn('v601shoes', w, e); } catch (x) {} };
 const BY = id => { try { return Wn.V17 && V17.BY[id] || null; } catch (e) { return null; } };
 const isShoe = id => { const it = BY(id); return !!(it && it.w601 && it.slot === 'cleats'); };
 const sh = (h, f) => { const n = parseInt(String(h).slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v * f : v + (255 - v) * -f))).toString(16).padStart(2, '0')).join(''); };
 const lum = h => { const n = parseInt(String(h).slice(1), 16); return (n >> 16 & 255) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };

 /* ---------- icons ---------- */
 const LOW = ['....ooo..........', '...oUwUo.........', '...oUwUUoo.......', '..oUUUUUUUoo.....', '.oUUUUUUUUUUoo...', 'oUUUUUUUUUUUUUo..', 'oSSSSSSSSSSSSSSo.', '.ooooooooooooooo.'];
 const HIGH = ['..oooo...........', '.oUUUUo..........', '.oUwUUo..........', '.oUUUUo..........', '.oUwUUUoo........', '.oUUUUUUUoo......', 'oUUUUUUUUUUoo....', 'oUUUUUUUUUUUUUo..', 'oSSSSSSSSSSSSSSo.', '.ooooooooooooooo.'];
 const LOWP = ['.....ooooo.......', '..ooUUUUUUoo.....', 'oUUUUUUUUUUUUoo..', 'oUUAAAAAAUUUUUUo.', 'oSSSSSSSSSSSSSSSo', '.ooooooooooooooo.'];
 const TURF = ['....ooo..........', '...oUwUo.........', '...oUwUUoo.......', '..oUUUUUUUoo.....', '.oUUUUUUUUUUoo...', 'oUUUUUUUUUUUUUo..', 'oSsSsSsSsSsSsSSo.', '.ooooooooooooooo.'];
 const OLD = ['..oooo...........', '.oUUUUo..........', '.oUwUUo..........', '.oUUUAo..........', '.oUUAUUoo........', '.oUAUUUUUoo......', 'oUAUUUUUUUUoo....', 'oAUUUUUUUUUUUUo..', 'oSSSSSSSSSSSSSSo.', '.ooooooooooooooo.'];
 const GLASS = ['..oooo...........', '.oUUUUo..........', '.oUGUUo..........', '.oUUUUo..........', '.oUGUUUoo........', '.oUUUUUUUoo......', 'oUUUUUUUUUUoo....', 'oUUUUUUUUUUUUUo..', 'oGGGGGGGGGGGGGGo.', 'oSSSSSSSSSSSSSSo.', '.ooooooooooooooo.'];
 const SHAPE = { buzz: TURF, carpet: TURF, rink: TURF, hard: HIGH, old: OLD, low: LOWP, glass: GLASS };
 const SOLE = { rink: '#ff7a1a', old: '#c08a4a' };
 function draw(rows, pal, sil) {
  const c = document.createElement('canvas'); c.width = c.height = 20;
  const x = c.getContext('2d'), oy = Math.floor((20 - rows.length) / 2) + 1, ox = 1;
  rows.forEach((r, y) => { for (let i = 0; i < r.length; i++) { const p = pal[r[i]]; if (p) { x.fillStyle = sil ? '#05080b' : p; x.fillRect(i + ox, y + oy, 1, 1); } } });
  return c;
 }
 const IC = {};
 function icon(it, sil) {
  const k = String(it.id).replace(/^cleats_w601/, '');
  if (k === 'yeti') return null;                     // v601winter's own art
  const key = it.id + (sil ? 's' : '');
  if (IC[key]) return IC[key];
  const col = it.col || '#1b1b1f', light = lum(col) > 200;
  const pal = { o: '#000000', U: col, w: light ? sh(col, .78) : sh(col, -.45), A: light ? '#2a55d8' : sh(col, .62), S: SOLE[k] || (lum(col) < 60 && k !== 'glass' ? '#f2f2f2' : '#f2f2f2'), s: '#9aa3ab', G: '#ffcc33' };
  if (k === 'old') pal.A = '#2a55d8';
  if (k === 'rink') pal.s = sh(SOLE.rink, .7);
  LOG.icons++;
  return (IC[key] = draw(SHAPE[k] || LOW, pal, sil));
 }
 try {
  const prevX = Wn.UNI21X;
  Wn.UNI21X = Object.assign({}, prevX || {}, {
   icon: (it, s) => { try { if (!off() && it && isShoe(it.id)) { const c = icon(it, s); if (c) return c; } } catch (e) { fail('icon', e); } return prevX && prevX.icon ? prevX.icon(it, s) : null; }
  });
 } catch (e) { fail('chain', e); }

 /* ---------- locker: CLEATS + SHOES ---------- */
 const TAB = 'CLEATS + SHOES';
 function countOf(cards) { const own = cards.filter(c => !c.classList.contains('lk')).length; return own + ' / ' + cards.length; }
 function split(root) {
  if (!root) return;
  root.querySelectorAll('.row.tabs button').forEach(b => { if (b.textContent.trim() === 'CLEATS') b.textContent = TAB; });
  root.querySelectorAll('#lockList .sec17').forEach(sec => {
   if (sec.__s601 || sec.classList.contains('shoe601')) return;
   const hd = sec.querySelector(':scope > .sh17');
   if (!hd || !/^\s*CLEATS\b/.test(hd.firstChild && hd.firstChild.textContent || hd.textContent)) return;
   const all = [...sec.querySelectorAll('.c17[data-v]')];
   const shoes = all.filter(c => isShoe(c.getAttribute('data-v')));
   sec.__s601 = 1;
   if (!shoes.length) return;
   const sec2 = sec.cloneNode(true);
   sec2.classList.add('shoe601');
   // CLEATS: drop the shoes; SHOES: keep only the shoes; empty rarity rows go
   const prune = (s, keepShoe) => {
    s.querySelectorAll('.c17[data-v]').forEach(c => { if (isShoe(c.getAttribute('data-v')) !== keepShoe) c.remove(); });
    s.querySelectorAll('.tr535').forEach(tr => { const cs = [...tr.querySelectorAll('.c17[data-v]')]; if (!cs.length) tr.remove(); else { const sp = tr.querySelector('.th535 span'); if (sp) sp.textContent = countOf(cs); } });
    const h = s.querySelector(':scope > .sh17'), cs = [...s.querySelectorAll('.c17[data-v]')];
    if (h) { const sp = h.querySelector('span'); h.firstChild.textContent = (keepShoe ? 'SHOES' : 'CLEATS') + ' '; if (sp) sp.textContent = countOf(cs); }
   };
   prune(sec, false); prune(sec2, true);
   sec2.__s601 = 1;
   sec.parentNode.insertBefore(sec2, sec.nextSibling);
   LOG.split++;
  });
 }
 try {
  setInterval(() => { try { if (!off() && typeof screen !== 'undefined' && screen === 'locker17') split(document.getElementById('panel')); } catch (e) { fail('split', e); } }, 150);
  const R0 = Wn.panelDirty;
 } catch (e) { fail('lk', e); }
 // the render HTML too (so the first paint is already split, no flicker): a wrapper on locker17 that splits a template
 function wrapLocker() {
  const cur = Wn.PANEL_RENDER && PANEL_RENDER.locker17;
  if (typeof cur !== 'function' || cur.__sh601) return;
  const f = function () {
   const h = cur.apply(this, arguments);
   if (off() || typeof h !== 'string' || h.indexOf('lockList') < 0) return h;
   try { const tp = document.createElement('template'); tp.innerHTML = h; const d = document.createElement('div'); d.appendChild(tp.content); split(d); return d.innerHTML; } catch (e) { fail('wrapL', e); return h; }
  };
  f.__sh601 = 1; PANEL_RENDER.locker17 = f;
 }
 let tries = 0; const iv = setInterval(() => { try { wrapLocker(); } catch (e) {} if (++tries > 20) clearInterval(iv); }, 500);

 /* ---------- gear screen: the CLEATS box says SHOES for a box player ---------- */
 const boxNow = () => { try { if (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) return true; const G = typeof game !== 'undefined' ? game : null; return !!(G && G.box601 && typeof screen !== 'undefined' && screen !== 'menu'); } catch (e) { return false; } };
 try {
  const TM0 = Wn.textMini;
  if (typeof TM0 === 'function') Wn.textMini = function (s) {
   if (s === 'CLEATS' && !off() && typeof screen !== 'undefined' && (screen === 'gear17' || screen === 'menu') && boxNow()) { const a = Array.prototype.slice.call(arguments); a[0] = 'SHOES'; return TM0.apply(this, a); }
   return TM0.apply(this, arguments);
  };
 } catch (e) { fail('tm', e); }
 Wn.SHOES601 = { LOG, isShoe, icon, split };
})();
