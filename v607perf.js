/* v607perf.js - BAGGA LAX 1.6 B8 (Friday): PERFORMANCE round 2.
 * Bug: lobby / PLAY still ~45-55 ms per frame on a 4x-slowed CPU (goal 16).
 * Cause (profiled): the single biggest job per frame was the last line of game.js frame():
 *   ctx.clearRect + ctx.drawImage(off -> screen canvas) = a full-screen copy of the 1950x900 picture every frame
 *   (25-53 ms at 4x CPU: it also forces the whole frame's raster to finish inside JS).
 * Fix (same pixels): the game's own picture canvas (off) is shown directly. It sits in #stage right AFTER the screen canvas
 *   (#game), with the exact same CSS box (width / height / margin-left, copied whenever they change), position:absolute
 *   and pointer-events:none. #game stays where it was, on the same spot, and still takes every touch and every
 *   getBoundingClientRect() hit-test; it is just left empty (1x1 transparent backing). The frame-end clear + copy onto #game
 *   are skipped while this is on. #ui (z-index 2) still sits above both. document.querySelector('canvas') still finds #game
 *   first (v590ll), and canvases are excluded from the v590ll cover test.
 *   Kill: window.__rl_no607direct -> off is taken out of the page, #game gets its size back and the old copy runs again.
 * No ids, storage keys or network messages change. Online and offline identical (draw-only). */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl607perf) return;
 Wn.__rl607perf = 1;
 const LOG = Wn.PERF607 = { on: false, place: 0, fid: 0, inF: false, errs: [] };
 const fail = (w, e) => { LOG.errs.push(w + ': ' + (e && e.message || e)); if (LOG.errs.length > 30) LOG.errs.shift(); };
 let key = '';
 function undo() {
  LOG.on = false; key = '';
  try { if (off.parentNode) off.parentNode.removeChild(off); off.removeAttribute('style'); } catch (e) { fail('undo', e); }
  try { Wn.resize(); } catch (e) {}
 }
 function place() {
  try {
   if (typeof off === 'undefined' || typeof cv === 'undefined' || !cv.parentNode) return;
   if (Wn.__rl_no607direct) { if (LOG.on) undo(); return; }
   const P = cv.parentNode;
   if (off.parentNode !== P || off.previousSibling !== cv) { P.insertBefore(off, cv.nextSibling); key = ''; }
   const s = cv.style, k = s.width + '|' + s.height + '|' + s.marginLeft;
   if (k !== key) {
    key = k; LOG.place++;
    const o = off.style;
    o.position = 'absolute'; o.left = '0'; o.top = '0'; o.display = 'block'; o.pointerEvents = 'none';
    o.width = s.width; o.height = s.height; o.marginLeft = s.marginLeft || '';
    off.setAttribute('aria-hidden', 'true');
   }
   if (cv.width !== 1) cv.width = 1;
   if (cv.height !== 1) cv.height = 1;
   LOG.on = true;
  } catch (e) { fail('place', e); }
 }
 try {
  const cd0 = ctx.drawImage, cc0 = ctx.clearRect;
  ctx.drawImage = function (im) { if (LOG.on && im === off) return; return cd0.apply(this, arguments); };
  ctx.clearRect = function () { if (LOG.on) return; return cc0.apply(this, arguments); };
 } catch (e) { fail('ctx', e); }
 try {
  const F0 = Wn.frame;
  if (typeof F0 === 'function') Wn.frame = function () { place(); LOG.fid++; LOG.inF = true; try { return F0.apply(this, arguments); } finally { LOG.inF = false; } };
 } catch (e) { fail('wrapFrame', e); }
 LOG.sync = place;

 // ---------- 2) LOCKER virtual grid: fill card shells near the screen (shells come from cards22.js tile607) ----------
 // Each grid's visible row range is worked out from its first row (all cards are 84 x 117.6), shells in that range plus
 // one screen above / below become the real card (V22.cardHtml22 = the exact HTML a full render has), nearest rows first,
 // at most ~5 ms per frame. Shells further away stay empty (never all 2,500 at once). Kill: window.__rl_no607virt
 const VL = LOG.virt = { fill: 0, pumps: 0, errs: 0 };
 let pq = false;
 const tpl = document.createElement('template');
 function scrollerOf(el) {
  for (let s = el.parentElement; s && s !== document.body; s = s.parentElement) { const oy = getComputedStyle(s).overflowY; if (oy === 'auto' || oy === 'scroll') return s; }
  return null;
 }
 function fillOne(sh) {
  const pid = sh.getAttribute('data-v');
  let h = '';
  try { h = Wn.V22 && V22.cardHtml22 ? V22.cardHtml22(pid) : ''; } catch (e) { VL.errs++; }
  if (!h) { sh.removeAttribute('data-sh607'); return; }
  tpl.innerHTML = h;                                   // through the page's innerHTML wrappers, like the panel itself
  const el = tpl.content.firstElementChild;
  if (el) sh.replaceWith(el); else sh.removeAttribute('data-sh607');
  tpl.innerHTML = '';
  VL.fill++;
 }
 function pump() {
  pq = false;
  if (Wn.__rl_no607virt) return;
  const P = document.getElementById('panel');
  if (!P || P.style.display === 'none') return;
  const first = P.querySelector('.c17[data-sh607]');
  if (!first) return;
  VL.pumps++;
  const t0 = performance.now();
  try {
   const sc = scrollerOf(first), R = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight };
   const vh = Math.max(100, R.bottom - R.top), top = R.top - vh, bot = R.bottom + vh, mid = (R.top + R.bottom) / 2;
   const cand = [];
   for (const gd of P.querySelectorAll('.grid17')) {
    if (!gd.querySelector(':scope > .c17[data-sh607]')) continue;
    const gr = gd.getBoundingClientRect();
    if (gr.bottom < top || gr.top > bot) continue;
    const K = gd.children, n = K.length;
    const r0 = K[0].getBoundingClientRect();
    let cols = 1;
    while (cols < n && cols < 40 && Math.abs(K[cols].getBoundingClientRect().top - r0.top) < 2) cols++;
    const rowH = cols < n ? Math.max(1, K[cols].getBoundingClientRect().top - r0.top) : Math.max(1, r0.height);
    const a = Math.max(0, Math.floor((top - r0.top) / rowH)) * cols, b = Math.min(n, (Math.ceil((bot - r0.top) / rowH) + 1) * cols);
    for (let i = a; i < b; i++) { const k = K[i]; if (k && k.hasAttribute('data-sh607')) cand.push([ Math.abs(r0.top + Math.floor(i / cols) * rowH + rowH / 2 - mid), k ]); }
   }
   cand.sort((x, y) => x[0] - y[0]);
   let i = 0;
   for (; i < cand.length; i++) { if (i && performance.now() - t0 > 5) break; try { fillOne(cand[i][1]); } catch (e) { VL.errs++; } }
   if (i < cand.length) ask();
  } catch (e) { VL.errs++; fail('virt', e); }
 }
 function ask() { if (!pq) { pq = true; requestAnimationFrame(pump); } }
 VL.pump = pump;
 try {
  document.addEventListener('scroll', e => { const t = e.target; if (t && t.nodeType === 1 && t.closest && t.closest('#panel')) ask(); }, { capture: true, passive: true });
  const P = document.getElementById('panel');
  if (P) new MutationObserver(() => { if (P.querySelector('.c17[data-sh607]')) ask(); }).observe(P, { childList: true });
  addEventListener('resize', ask);
 } catch (e) { fail('virtHook', e); }
 // ---------- 4) one parse instead of a chain of identical re-parses ----------
 // The locker HTML passes through ~8 add-on layers that each do template.innerHTML = html, edit, return template.innerHTML.
 // When the next layer (or the panel itself) is handed the very same string the previous template just produced, and that
 // template was not touched since, its nodes are moved over instead of parsing the same 0.5-1 MB again. Never when the
 // text would be changed by the v39cur / v456ult innerHTML text swaps (CHINOS, ... SHOP), never with table markup in a
 // non-template (parse context differs). Same nodes as the parse gives. Kill: window.__rl_no607pc
 const PCL = LOG.pc = { hit: 0, miss: 0, store: 0 };
 try {
  const PD = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  const RISKY = /chino|string\s+shop|item\s+shop|the\s+shop|yard sale \(/i, TBL = /<(tr|td|th|tbody|thead|tfoot|col|colgroup|caption)\b/i;
  let PC = null; const pmo = new MutationObserver(() => {});
  if (PD && PD.get && PD.set) Object.defineProperty(Element.prototype, 'innerHTML', {
   configurable: true, enumerable: PD.enumerable,
   get: function () {
    const s = PD.get.call(this);
    try {
     if (!Wn.__rl_no607pc && s.length > 30000 && this instanceof HTMLTemplateElement) {
      pmo.disconnect(); pmo.takeRecords();
      pmo.observe(this.content, { childList: true, subtree: true, attributes: true, characterData: true });
      PC = { s: s, t: this }; PCL.store++;
     }
    } catch (e) { PC = null; }
    return s;
   },
   set: function (v) {
    try {
     if (PC && typeof v === 'string' && v.length === PC.s.length && PC.t !== this && v === PC.s) {
      const recs = pmo.takeRecords(), c = PC;
      PC = null; pmo.disconnect();
      const tp = this instanceof HTMLTemplateElement;
      if (!Wn.__rl_no607pc && !recs.length && !RISKY.test(v) && (tp || !TBL.test(v))) {
       (tp ? this.content : this).replaceChildren(...c.t.content.childNodes);
       PCL.hit++;
       return;
      }
     }
    } catch (e) { fail('pc', e); }
    PCL.miss++;
    return PD.set.call(this, v);
   }
  });
 } catch (e) { fail('pcHook', e); }

 // ---------- 5) item icons made in idle time ----------
 // The first LOCKER ROOM open of a session drew + encoded every item icon (~275 items, ~400 ms at 4x CPU) inside the tap.
 // They go into the same per-session cache (V17.iconUrl), now a few at a time (<= 3 ms) while the lobby is idle, from 5 s
 // after start. Same icons, earlier. Kill: window.__rl_no607warm
 const WL = LOG.warm = { n: 0 };
 let wi = 0, wl = null;
 function warm() {
  if (Wn.__rl_no607warm) return;
  try {
   if (!(Wn.V17 && V17.I && V17.iconUrl)) { setTimeout(warm, 2000); return; }
   if (!wl) wl = V17.I.map(i => i && i.id).filter(Boolean);
   if (typeof screen === 'undefined' || screen !== 'menu' || document.hidden) { setTimeout(warm, 1500); return; }
   const t0 = performance.now();
   while (wi < wl.length * 2 && performance.now() - t0 < 3) { const n = wl.length; V17.iconUrl(wl[wi % n], wi < n); wi++; WL.n++; }   // locked (silhouette) look first: most locker tiles
   if (wi < wl.length * 2) setTimeout(warm, 20);
  } catch (e) { fail('warm', e); }
 }
 setTimeout(warm, 5000);

 // ---------- 3) CARD CLOSE-UP straight away ----------
 // Tapping a card in the locker set the close-up and then rebuilt the WHOLE locker (render pipeline + every add-on) only to
 // add the pop-up at the end and the white 'sel' frame on that card (~1-1.5 s at 4x CPU). Now the pop-up HTML (V22.popHtml,
 // the exact same string the rebuild appends) goes straight onto the open locker, the 'sel' frame moves, and v40card's
 // pop-up sizing runs like after a rebuild. Closing removes it the same way. Kill: window.__rl_no607pop
 const PL = LOG.pop = { open: 0, close: 0, errs: 0 };
 const lockerUp = P => { try { return screen === 'locker17' && P && P.dataset.scr === 'locker17' && P.style.display !== 'none' && !!P.querySelector('#lockList') && !paused; } catch (e) { return false; } };
 const v22pop = P => P.querySelector(':scope > .pop17[data-a="v22close"]');
 function selTo(P, pid) {
  for (const e of P.querySelectorAll('.c17.sel[data-a="v22card"]')) if (!e.closest('.pop17')) e.classList.remove('sel');
  if (pid) for (const e of P.querySelectorAll('.c17[data-a="v22card"]')) if (e.getAttribute('data-v') === pid && !e.closest('.pop17')) e.classList.add('sel');
 }
 function wrapPop() {
  if (typeof PANEL_ACT === 'undefined' || !PANEL_ACT.v22card || PANEL_ACT.v22card.__p607) return;
  const o0 = PANEL_ACT.v22card, c0 = PANEL_ACT.v22close;
  PANEL_ACT.v22card = function (v) {
   const P = document.getElementById('panel'), up = !Wn.__rl_no607pop && lockerUp(P) && !P.querySelector(':scope > .pop17');
   const r = o0.apply(this, arguments);
   if (!up || r === PANEL_KEEP) return r;
   try {
    const h = Wn.V22 && V22.popHtml ? V22.popHtml() : '';
    if (!h) return r;
    tpl.innerHTML = h;                                 // same innerHTML wrappers as the panel
    const el = tpl.content.firstElementChild;
    if (!el) return r;
    selTo(P, v);
    P.appendChild(el); tpl.innerHTML = '';
    try { if (Wn.V40CARD && V40CARD.apply) V40CARD.apply(); } catch (e) {}
    PL.open++;
    return PANEL_KEEP;
   } catch (e) { PL.errs++; fail('pop', e); return r; }
  };
  PANEL_ACT.v22card.__p607 = 1;
  if (typeof c0 === 'function') PANEL_ACT.v22close = function () {
   const P = document.getElementById('panel'), pp = !Wn.__rl_no607pop && lockerUp(P) && v22pop(P);
   const r = c0.apply(this, arguments);
   if (!pp || r === PANEL_KEEP) return r;
   try { pp.remove(); selTo(P, null); PL.close++; return PANEL_KEEP; } catch (e) { PL.errs++; fail('popc', e); return r; }
  };
 }
 try { wrapPop(); setTimeout(wrapPop, 3000); } catch (e) { fail('wrapPop', e); }
 try {
  const st = document.createElement('style'); st.id = 'perf607css';
  st.textContent = '#panel .c17[data-sh607]{position:relative;display:inline-flex;box-sizing:border-box;vertical-align:top;width:84px;height:auto;min-height:0!important;aspect-ratio:60/84;padding:0!important;border:0!important;border-radius:3px;background:#101c24!important;box-shadow:inset 0 0 0 2px var(--sh607,#9aa3ab),inset 0 0 0 4px #0b1418!important;overflow:hidden}' +
   '#panel .c17[data-sh607]::before,#panel .c17[data-sh607]::after{content:none!important;display:none!important}' +
   '#panel .c17.r1[data-sh607]{--sh607:#3d8bff}#panel .c17.r2[data-sh607]{--sh607:#ffcc33}#panel .c17.lg23[data-sh607]{--sh607:#f5dd8f}#panel .c17.gh16[data-sh607]{--sh607:#dfe7ec}';
  (document.head || document.documentElement).appendChild(st);
 } catch (e) { fail('virtCss', e); }
})();
