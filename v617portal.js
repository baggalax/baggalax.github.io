/* v617portal.js - BAGGA LAX 1.6 B15 (Friday): TRANSFER PORTAL PURCHASE REVEAL (kill __rl_no617ptrev)
 * Bug (Charlie): buying the TRANSFER PORTAL gave no feedback (only a short toast line).
 * Fix: after a portal is really bought (PT612.count() went up), a reveal pops in the centre, in the pack / item reveal style:
 *  the portal art (the Yard Sale tile's own icon) scales in big and swirls, purple sparkles, "TRANSFER PORTAL x1",
 *  "YOU HAVE n", "USE IT FROM ANY CARD", the dimes counter counting down from the old total to the new one, OK button.
 *  OK or a tap anywhere closes it (after 0.4 s, so the BUY tap can't close it). ~1.5 s animation, then it waits.
 * Also (hunk in v612portal.js, kill __rl_no617ptleg): LEGACY player cards (box legacy like Johnny Tally and the field legacies)
 *  get USE TRANSFER PORTAL like every other owned card (same rules: not while on a card team, kept helmet, purple outline,
 *  pool filters, save), and a box legacy portaled to field gets the same field rating floor as box cards.
 * No item ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.REV617) return;
 const L = Wn.REV617 = { shown: 0 };
 const off = () => !!(Wn.__rl_no617ptrev || Wn.__rl_v124gb || !Wn.PT612);
 const css = D.createElement('style');
 css.textContent = '#rev617{position:fixed;inset:0;z-index:70;background:rgba(8,2,20,.82);display:flex;align-items:center;justify-content:center;flex-direction:column;font:bold 12px ui-monospace,Menlo,Consolas,monospace;color:#fff;text-transform:uppercase;letter-spacing:1px;touch-action:manipulation;-webkit-user-select:none;user-select:none}' +
  '#rev617 .pt{width:min(34vh,150px);height:min(34vh,150px);image-rendering:pixelated;animation:rv617in .7s cubic-bezier(.2,1.4,.4,1) both, rv617sw 2.4s linear .7s infinite;filter:drop-shadow(0 0 14px #b45cff)}' +
  '#rev617 .t{color:#e2b8ff;font-size:18px;margin-top:10px;text-shadow:2px 2px 0 #2a0848;animation:rv617f .4s .6s both}#rev617 .s{color:#fff;margin-top:4px;animation:rv617f .4s .8s both}#rev617 .h{color:#7dff7a;margin-top:4px;animation:rv617f .4s 1s both}' +
  '#rev617 .d{color:#ffe14d;margin-top:6px;animation:rv617f .4s .9s both}#rev617 button{margin-top:10px;font:inherit;font-size:13px;color:#0b1a20;background:#7dff7a;border:2px solid #0b1a20;box-shadow:0 3px 0 #000;padding:6px 26px;animation:rv617f .4s 1.2s both}' +
  '#rev617 i{position:absolute;width:4px;height:4px;background:#e2b8ff;box-shadow:0 0 6px #b45cff;animation:rv617sp 1.5s ease-out both}' +
  '@keyframes rv617in{0%{transform:scale(.1) rotate(-200deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}@keyframes rv617sw{to{transform:rotate(360deg)}}@keyframes rv617f{from{opacity:0;transform:translateY(6px)}to{opacity:1}}@keyframes rv617sp{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}';
 D.head.appendChild(css);
 const chinos = () => { try { return V17.ST().chinos | 0; } catch (e) { return 0; } };
 function iconSrc() { const im = D.querySelector('#pt612tile img, #pt612shop img, .pt612b img'); return im ? im.src : ''; }
 function show(n, d0, d1, src) {
  const old = D.getElementById('rev617'); if (old) old.remove();
  const el = D.createElement('div'); el.id = 'rev617'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'TRANSFER PORTAL BOUGHT');
  el.innerHTML = (src ? '<img class="pt" alt="" src="' + src + '">' : '<div class="pt" style="border-radius:50%;background:radial-gradient(#e2b8ff,#7a2bd6 45%,#2a0848 70%)"></div>') +
   '<div class="t">TRANSFER PORTAL x1</div><div class="s">YOU HAVE ' + n + '</div><div class="d">DIMES <span>' + d0 + '</span></div><div class="h">USE IT FROM ANY CARD</div><button type="button" aria-label="OK">OK</button>';
  for (let i = 0; i < 18; i++) { const s = D.createElement('i'), a = i / 18 * 6.283, r = 70 + (i % 3) * 30; s.style.cssText = 'left:50%;top:42%;--x:' + Math.round(Math.cos(a) * r) + 'px;--y:' + Math.round(Math.sin(a) * r) + 'px;animation-delay:' + (.5 + (i % 5) * .08) + 's'; el.appendChild(s); }
  D.body.appendChild(el); L.shown++;
  const sp = el.querySelector('.d span'), t0 = performance.now();
  const tick = () => { if (!el.isConnected) return; const k = Math.min(1, (performance.now() - t0 - 900) / 700); sp.textContent = String(Math.round(d0 + (d1 - d0) * Math.max(0, k))); if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  const close = e => { if (performance.now() - t0 < 400) return; if (e) { e.preventDefault(); e.stopPropagation(); } el.remove(); try { if (typeof panelDirty === 'function') panelDirty(); } catch (x) {} };
  el.addEventListener('click', close, true);
  el.addEventListener('touchend', e => { if (e.cancelable) e.preventDefault(); close(e); }, { passive: false });
 }
 L.show = show;
 function wrap() {
  try {
   if (typeof PANEL_ACT === 'undefined' || !PANEL_ACT.pt612buy || PANEL_ACT.pt612buy.__r617) return;
   const f0 = PANEL_ACT.pt612buy;
   const f = function () {
    const n0 = Wn.PT612 ? PT612.count() : 0, d0 = chinos(), src = iconSrc();
    const r = f0.apply(this, arguments);
    try { if (!off() && PT612.count() > n0) show(PT612.count(), d0, chinos(), src); } catch (e) {}
    return r;
   };
   f.__r617 = 1; PANEL_ACT.pt612buy = f;
  } catch (e) {}
 }
 wrap(); setInterval(wrap, 1000);
 // LEGACY card close-up (locker item popup of a legacy player item, leg20 = his card id): USE TRANSFER PORTAL under TAP TO EQUIP
 let legSel = null;
 D.addEventListener('click', e => { try { const b = e.target.closest && e.target.closest('[data-a="v17lsel"]'); if (b) legSel = b.getAttribute('data-v'); } catch (x) {} }, true);
 function legBtn() {
  try {
   if (Wn.__rl_no617ptleg || !Wn.PT612 || PT612.count() <= 0) return;
   const eq = D.querySelector('#panel [data-a="v28equip"]'); if (!eq || D.querySelector('#panel .pt612b')) return;
   const it = legSel && V17.BY[legSel], pid = it && it.leg20; if (!pid) return;
   if (!(Wn.V20 && V20.ownedLeg && V20.ownedLeg().indexOf(pid) >= 0)) return;
   const b = D.createElement('button'); b.type = 'button'; b.className = 'pt612b'; b.setAttribute('data-a', 'pt612use'); b.setAttribute('data-v', pid); b.setAttribute('aria-label', 'USE TRANSFER PORTAL');
   const src = iconSrc(); b.innerHTML = (src ? '<img alt="" src="' + src + '" style="width:12px;height:12px;image-rendering:pixelated">' : '') + '<span>USE TRANSFER PORTAL</span><i>' + PT612.count() + '</i>';
   eq.insertAdjacentElement('afterend', b); L.leg = (L.leg | 0) + 1;
  } catch (e) {}
 }
 try { new MutationObserver(() => legBtn()).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
})();
