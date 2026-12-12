/* v609lock.js - BAGGA LAX 1.6 B9 (Friday): THE WHOLE LOCKER IS READY ON ENTRY. Kill: __rl_no609lock (all),
 * __rl_no609lockpre (no lobby warm-up), __rl_no609lockfill (shells stay as in B8).
 * Bug (Charlie, ~2,600 cards): fast swipes show cards with no face for a moment ("old cards"), and faces take long to load.
 * Cause: the v607 locker keeps all but the first 18 cards of a row as SHELLS (the card's outer tag, an empty frame) and
 *   fills a shell with the real card only when it scrolls within one screen; v604card then paints its face in 5-10 ms
 *   batches (a quick placeholder first). A flick outruns both, so empty frames / placeholders show.
 * Fix: (1) WARM-UP in idle time from the lobby: every owned card's real face is painted once into v604card's own face
 *   cache (same pipeline, a hidden off-screen holder, a chunk at a time, only while the lobby is idle). Faces are cached by
 *   look (duplicates share one), 60x84 px each (displayed with pixelated scaling, so no bigger bitmap is needed).
 *   (2) LOCKER: every shell gets its finished face at once (one <img> from the cache, decoded sync), so the whole list is
 *   real on entry; v607 still swaps in the full card markup near the screen (same face, no visible change).
 *   No ids, storage keys or net messages change. Read-back: window.LOCK609.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.LOCK609) return;
 const no = k => !!(Wn.__rl_no609lock || Wn.__rl_v124gb || Wn.__rl_no604card || (k && Wn['__rl_no609lock' + k]));
 const LOG = Wn.LOCK609 = { err: 0, lastErr: null, cards: 0, faces: 0, done: false, t0: 0, tReady: 0, filled: 0, chunks: 0, chk: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const URL = new Map();     // pid -> finished face url
 let box = null, queue = null, els = [], busy = false, idleAt = 0;
 function owned() { try { return Object.keys(V22.st().cards || {}).filter(pid => { try { return !!PP(pid); } catch (e) { return false; } }); } catch (e) { return []; } }
 function lobbyIdle() {
  if (scr() !== 'menu') return false;
  try { if (D.getElementById('panel') && D.getElementById('panel').style.display !== 'none' && D.getElementById('panel').offsetParent) return false; } catch (e) {}
  return true;
 }
 const ph = () => { try { return new Set(Wn.K604 && K604.fbs ? K604.fbs.values() : []); } catch (e) { return new Set(); } };
 function harvest() {
  const P = ph(); let left = 0;
  for (const el of els) {
   const pid = el.getAttribute('data-pid'), im = el.querySelector(':scope > img.k604i'), u = im && im.getAttribute('src');
   if (u && !P.has(u)) URL.set(pid, u); else left++;
  }
  return left;
 }
 function tick() {
  let nC = 0; try { nC = Object.keys(V22.st().cards || {}).length; } catch (e) {}
  if (LOG.done && !no() && nC !== LOG.nC && (scr() === 'locker17' || lobbyIdle())) {     // cards added since the warm-up (packs, rewards, a loaded save): warm them too
   LOG.nC = nC;
   try { const miss = owned().filter(p => !URL.has(p)); if (miss.length) { queue = miss; LOG.done = false; LOG.t0 = performance.now(); } } catch (e) {}
  }
  // 1.7: since B32 (v636: faces are painted only for cards on screen) the hidden warm-up holder is never painted - it only
  // built every owned card's HTML + art (thousands on a big collection) in the background of the lobby and kept them, for
  // nothing. That is the 'cards drawn before you are in the locker' pattern behind the screen-stopped-drawing glitch, so the
  // warm-up is off; the locker paints the cards you look at, as now. Back on: window.__rl_on641lockpre = true
  if (!Wn.__rl_on641lockpre) { if (box) { try { box.remove(); } catch (e) {} box = null; els = []; } queue = null; return; }
  if (no() || no('pre') || LOG.done) return;
  if (!(Wn.K604 && K604.specOf && Wn.V22 && V22.cardHtml22)) return;
  if (!queue) { queue = owned().filter(p => !URL.has(p)); LOG.cards = queue.length; LOG.nC = nC; LOG.t0 = performance.now(); }
  const inLocker = scr() === 'locker17';
  if (!lobbyIdle() && !inLocker) { idleAt = 0; return; }          // games / other screens: pause the warm-up
  // 1.7 (Charlie: the screen-stopped-drawing glitch; last time it was cards drawn before you were in the locker): the lobby
  // warm-up now waits until the lobby has been quiet for 5 s (never in the first 15 s after the app opens or right after a
  // game / page), paints smaller batches, keeps fewer hidden cards at once, and stops while the app is in the background.
  // In the locker it runs as before. Old pace: __rl_no641lockpace
  if (!Wn.__rl_no641lockpace && !inLocker) {
   const t = performance.now(); if (!idleAt) idleAt = t;
   if (D.hidden || t < 15000 || t - idleAt < 5000) return;
  }
  if (!box) { box = D.createElement('div'); box.id = 'lock609'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:fixed;left:-4000px;top:0;width:90px;height:90px;overflow:hidden;pointer-events:none;contain:strict;visibility:hidden'; D.body.appendChild(box); }
  try {
   const pend = K604.pend ? K604.pend.size : 0;
   if (queue.length && pend < (Wn.__rl_no641lockpace || inLocker ? 120 : 30)) {          // next chunk: v604card queues + paints their faces in its own frame budget
    const ids = queue.splice(0, Wn.__rl_no641lockpace || inLocker ? 80 : 20), tpl = D.createElement('template');
    tpl.innerHTML = ids.map(pid => { try { return V22.cardHtml22(pid); } catch (e) { return ''; } }).join('');
    const nodes = Array.from(tpl.content.children); box.append(...nodes); els.push(...nodes); LOG.chunks++;
   } else if (!queue.length && pend === 0) {
    const left = harvest(); LOG.faces = URL.size;
    if (!left || els.length === 0) { LOG.done = true; LOG.tReady = performance.now() - LOG.t0; box.remove(); box = null; els = []; fillAll(); }
   }
   if (els.length > (Wn.__rl_no641lockpace ? 600 : 160)) { harvest(); const P = ph(); els = els.filter(el => { const im = el.querySelector(':scope > img.k604i'), u = im && im.getAttribute('src'); if (u && !P.has(u)) { el.remove(); return false; } return true; }); }
  } catch (e) { fail('tick', e); }
 }
 /* ---------- locker: shells show their finished face at once ---------- */
 function fill(sh) {
  if (sh.__f609) return;
  const pid = sh.getAttribute('data-pid'), u = pid && URL.get(pid); if (!u) return;
  const im = D.createElement('img'); im.className = 'k604i'; im.alt = ''; im.decoding = 'sync'; im.src = u;
  sh.insertBefore(im, sh.firstChild); sh.classList.add('k604'); sh.__f609 = 1; LOG.filled++;
 }
 function fillAll() {
  if (no() || no('fill') || scr() !== 'locker17') return;
  try { for (const sh of D.querySelectorAll('#panel .c17[data-sh607]')) fill(sh); } catch (e) { fail('fill', e); }
 }
 try { new MutationObserver(() => { if (scr() === 'locker17' && URL.size) fillAll(); }).observe(D.body, { childList: true, subtree: true }); } catch (e) { fail('mo', e); }
 try {
  const st = D.createElement('style'); st.id = 'lock609css';
  st.textContent = '#panel .c17[data-sh607]>img.k604i{display:block;position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none}';
  D.head.appendChild(st);
  setInterval(() => { st.disabled = no() || no('fill'); }, 1000);
 } catch (e) { fail('css', e); }
 setInterval(() => { if (!busy) { busy = true; try { tick(); } finally { busy = false; } } }, 120);
 LOG.urls = URL; LOG.fill = fillAll;
})();
