/* v669stickui.js - BAGGA LAX 1.6.2 / 1.7 (Friday + Chucks): TAP A STICK = ITS STATS (numbers + bars) (Charlie, Dec 12 2026).
 * Ask: tapping a stick anywhere it is shown (locker, shop, item pages, SEE INSIDE, a player's item select) shows its stats as
 *  numbers + bars in the same style as the player stat bars. Faceoff stats only on faceoff sticks, CHECK STRENGTH only on
 *  D poles. Minimal text.
 * How: (1) every item pop-up (.pbox17: locker info card, the big card, SEE INSIDE / shop cards) that is about one stick gets
 *  a STICK STATS block under its info lines; (2) a tap on a stick card that opens no pop-up (slot page select, shop tiles)
 *  shows the same block in a small bubble at the top of the panel (no taps blocked, goes away on the next tap or after 4 s).
 * Data: STICK666.stats(id) (v666stickdata.js). Kill: window.__rl_no669ui (read live). No ids, saves or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.STKUI669) return;
 const LOG = Wn.STKUI669 = { pop: 0, bub: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no669ui || Wn.__rl_no666 || Wn.__rl_v124gb || !Wn.STICK666 || !Wn.V17);
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 let NM = null, NMn = 0;
 function names() {
  try { const I = V17.I || []; if (NM && NMn === I.length) return NM; NM = {}; NMn = I.length; for (const it of I) if (it && it.slot === 'stick' && it.n) NM[String(it.n).trim().toUpperCase()] = it.id; } catch (e) { NM = NM || {}; }
  return NM;
 }
 const idOfName = s => s ? names()[String(s).replace(/\s+X\d+$/, '').trim().toUpperCase()] || null : null;
 const ORDER = ['sps', 'acc', 'dur', 'hld', 'rak', 'clp', 'plg', 'chk'];
 const NAME = { sps: 'SHOT SPEED', acc: 'ACCURACY', dur: 'DURABILITY', hld: 'HOLD', rak: 'RAKE', clp: 'CLAMP', plg: 'PLUNGE', chk: 'CHECK STR' };
 const col = v => v >= 40 ? '#7dff7a' : v >= 20 ? '#ffd23a' : '#ff8a7a';
 function html(id) {
  const s = STICK666.stats(id);
  const rows = ORDER.filter(k => s[k] != null).map(k => '<div class="r669"><span>' + NAME[k] + '</span><b><i style="width:' + Math.max(1, Math.min(100, s[k])) + '%;background:' + col(s[k]) + '"></i></b><em>' + s[k] + '</em></div>').join('');
  return '<div class="st669" data-s669="' + esc(id) + '"><div class="h669">STICK STATS</div><div class="g669">' + rows + '</div></div>';
 }
 LOG.html = html;
 const css = D.createElement('style');
 css.textContent = '.st669{margin:4px 0 2px;width:100%;font-size:9px;line-height:1.15;text-align:left}.st669 .h669{color:#ffe14d;margin:2px 0 2px}' +
  '.st669 .g669{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}.st669 .r669{display:grid;grid-template-columns:62px 1fr 16px;align-items:center;gap:4px;margin:1px 0}.st669 .r669 span{color:#cfe;white-space:nowrap;overflow:hidden}' +
  '.st669 .r669 b{display:flex;height:6px;background:#22313d;overflow:hidden}.st669 .r669 b i{display:block;height:100%}.st669 .r669 em{font-style:normal;text-align:right;color:#fff}' +
  '@media (max-height:430px){.st669{font-size:8px;line-height:1.05;margin:0}.st669 .h669{margin:0 0 1px}.st669 .r669{margin:0;grid-template-columns:56px 1fr 14px}.st669 .r669 b{height:5px}}' +
  '#b669{position:absolute;z-index:99990;top:4px;left:50%;transform:translateX(-50%);width:min(230px,86%);box-sizing:border-box;padding:4px 7px;background:#0b141a;border:2px solid #000;outline:1px solid #2c4452;pointer-events:none;color:#fff;font-size:9px}' +
  '#b669 .n669{font-size:9px;margin-bottom:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
 (D.head || D.documentElement).appendChild(css);

 /* (1) pop-ups about one stick */
 function stickOfBox(box) {
  const t = box.querySelector('.pt17, .v40t, h1, h2'); let id = t ? idOfName(t.textContent.replace(/^SELL\s+/, '')) : null;
  if (id) return id;
  const cards = box.querySelectorAll('.c17');
  if (cards.length === 1) { const nm = cards[0].querySelector('.nm'); id = idOfName(nm && nm.textContent) || idOfName(cards[0].getAttribute('aria-label')); }
  return id;
 }
 function scan() {
  if (off()) return;
  const boxes = D.querySelectorAll('.pbox17');
  for (const box of boxes) {
   if (box.querySelector('.st669')) continue;
   if (box.querySelector('.qty17')) continue;                 // SELL page: keep it as it is
   const id = stickOfBox(box); if (!id) continue;
   const host = box.querySelector('.pi17') || box.querySelector('.v40info') || box;
   // right under the rarity line, so it is on screen on the smallest phones (the long text below may scroll / shrink as before)
   try { const first = host !== box && host.firstElementChild; if (first) { first.insertAdjacentHTML('afterend', html(id)); if (host.closest('.v40big') && innerHeight < 430) host.style.gap = '2px'; } else host.insertAdjacentHTML('beforeend', html(id)); LOG.pop++; hideBub(); } catch (e) { fail('ins', e); }
  }
 }
 let qd = false;
 const q = () => { if (qd) return; qd = true; requestAnimationFrame(() => { qd = false; try { scan(); } catch (e) { fail('scan', e); } }); };
 try { new MutationObserver(q).observe(D.body || D.documentElement, { childList: true, subtree: true }); } catch (e) { fail('mo', e); }

 /* (2) a tap on a stick card that opens nothing: the bubble */
 let bubT = null;
 function hideBub() { const b = D.getElementById('b669'); if (b) b.remove(); if (bubT) { clearTimeout(bubT); bubT = null; } }
 function showBub(id, at) {
  hideBub();
  const host = at || D.getElementById('panel'); if (!host || !host.getClientRects().length) return;          // (a fixed overlay has no offsetParent)
  const it = V17.BY[id]; if (!it) return;
  const RC = ['#cfe', '#5ab0ff', '#ffcc33'];
  if (host.id === 'slot637' && getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const b = D.createElement('div'); b.id = 'b669';
  b.innerHTML = '<div class="n669" style="color:' + (RC[it.rar | 0] || '#fff') + '">' + esc(it.n) + '</div>' + html(id);
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.appendChild(b); LOG.bub++;
  bubT = setTimeout(hideBub, 4000);
 }
 const cardId = card => { const x = card.getAttribute('data-x637') || card.getAttribute('data-v'); if (x && V17.BY[x] && V17.BY[x].slot === 'stick') return x; const nm = card.querySelector('.nm'); return idOfName(nm && nm.textContent) || idOfName(card.getAttribute('aria-label')); };
 let last = 0;
 function onTap(e) {
  if (off()) return;
  try {
   if (e.target && e.target.closest && e.target.closest('#b669')) return;
   const card = e.target && e.target.closest && e.target.closest('.c17, [data-x637]');
   if (!card || card.closest('.pbox17')) { if (e.type === 'click') hideBub(); return; }
   const id = cardId(card), at = card.closest('#slot637') || null;
   if (!id) { hideBub(); return; }
   const now = Date.now(); if (now - last < 450) return; last = now;   // pointerup + click of the same tap
   setTimeout(() => { try { if (off()) return; const pop = [...D.querySelectorAll('.pbox17 .st669')].some(x => x.getClientRects().length); if (!pop) showBub(id, at); } catch (x) {} }, 160);
  } catch (x) { fail('tap', x); }
 }
 D.addEventListener('pointerup', onTap, true);
 D.addEventListener('click', onTap, true);
 LOG.scan = scan; LOG.showBub = showBub; LOG.idOfName = idOfName;
})();
