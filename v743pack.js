/* v743pack.js - BAGGA LAX: TAP TO RIP A PACK OPEN (Charlie, Dec 24).
 * Every pack - bought (banner packs too), earned, free, mascot - opens the same way: tap 1 shakes the bag, tap 2 shakes it
 * harder and the light of its best card leaks out, tap 3 rips the top off. The cards fly out of the bag and line up, then you
 * tap each one to flip it or use FLIP ALL (now one after the other).
 * A pack you EARN pops up by itself on the next menu (never in a game or over another pop-up). LATER leaves it in the shop,
 * free, exactly like before. Nothing is granted here: buyPack() grants the cards, this file only shows them. An earned pack
 * is used up on the first tap, not before, so closing the app never loses one.
 * Storage: rl_pend743 (earned packs not shown yet). Kill switch: window.__rl_no743pack (= the old v579 animation). */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.PACK743) return;
 const off = () => !!(Wn.__rl_no743pack || Wn.__rl_v124gb);
 if (off()) return;
 const LOG = { err: 0, lastErr: null, open: 0, earned: 0, later: 0, flips: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v743pack', w, e); } catch (x) {} };
 const panel = D.getElementById('panel'); if (!panel) return;
 const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
 const an = (el, k, o) => { try { return el && el.animate && !calm() ? el.animate(k, o) : null; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const isPack = s => s === 'pack17' || s === 'mas661pk';
 const COL = ['#e8eef5', '#4f9bff', '#ffcc33'];
 const burst = (x, y, r, n, up) => { try { if (Wn.POP742) POP742.burst(x, y, r, n, up); } catch (e) {} };

 /* ---------- sounds (follow the sound setting) ---------- */
 const t = (...a) => { try { if (typeof tone === 'function') tone(...a); } catch (e) {} };
 function noise(d, vol, f, when) {
  try {
   if (muted || !AC) return;
   const t0 = AC.currentTime + (when || 0), s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain();
   s.buffer = noiseBuf18(AC); b.type = 'bandpass'; b.Q.value = .7; b.frequency.setValueAtTime(f, t0); b.frequency.exponentialRampToValueAtTime(f * 2.2, t0 + d);
   g.gain.setValueAtTime(Math.max(2e-4, vol * MASTER_VOL), t0); g.gain.exponentialRampToValueAtTime(1e-4, t0 + d); s.connect(b); b.connect(g); g.connect(AC.destination); s.start(t0); s.stop(t0 + d + .02);
  } catch (e) {}
 }
 const S = {
  drop() { t(150, .14, 'triangle', .12, .2, -70); noise(.09, .1, 500, .2); },
  shake(n) { noise(.1, .16, 1500 + n * 500); noise(.08, .12, 2100 + n * 500, .11); t(210 + n * 90, .09, 'triangle', .08, 0, 120); },
  rip(r) { noise(.34, .3, 1700); [392, 523, 659, 784, 1047].slice(0, 3 + r).forEach((f, i) => t(f, .12, 'square', .04, .1 + i * .06)); t(130, .28, 'triangle', .14, .02, -70); },
  fly(i) { noise(.07, .07, 2600, i * .07); },
  land(i) { t(420 + i * 45, .045, 'square', .035); },
  flip(r) { t(700, .05, 'triangle', .07, 0, 300); if (r) (r === 2 ? [784, 988, 1175, 1568] : [784, 988]).forEach((f, i) => t(f, .13, 'square', .035, .2 + i * .07)); }
 };

 /* ---------- look ---------- */
 const P = '#panel:is([data-scr="pack17"],[data-scr="mas661pk"])';
 const css = D.createElement('style');
 css.textContent = `
 #bag743{position:fixed;inset:0;z-index:2147481000;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;overflow:hidden;font:bold 12px/1.25 ui-monospace,Menlo,Consolas,monospace;color:#fff;text-align:center}
 #bag743 .bg{position:absolute;inset:0;background:radial-gradient(ellipse 75% 70% at 50% 50%,#4a2799 0%,#26185e 42%,#120f33 75%,#080914 100%)}
 #bag743 .ry{position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(rgba(176,107,255,.26) 0 12deg,transparent 12deg 30deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 44%);mask:radial-gradient(circle,#000 0,transparent 44%);animation:ry743 24s linear infinite}
 #bag743.r1.lit .ry{background:repeating-conic-gradient(rgba(79,155,255,.42) 0 12deg,transparent 12deg 30deg)}
 #bag743.r2.lit .ry{background:repeating-conic-gradient(rgba(255,204,51,.45) 0 12deg,transparent 12deg 30deg)}
 @keyframes ry743{to{transform:rotate(360deg)}}
 #bag743 .tp,#bag743 .bt{position:absolute;left:0;right:0;pointer-events:none}
 #bag743 .tp{top:max(12px,env(safe-area-inset-top))}#bag743 .tp b{display:block;font-size:clamp(16px,5.4vh,30px);letter-spacing:1px;text-shadow:0 3px 0 #000,0 0 14px #a56bff}#bag743 .tp i{display:block;font-style:normal;color:#ffcc33;font-size:clamp(10px,3vh,16px);text-shadow:0 2px 0 #000}
 #bag743 .bt{bottom:max(14px,env(safe-area-inset-bottom))}#bag743 .bt b{display:inline-block;font-size:clamp(14px,4.4vh,24px);text-shadow:0 2px 0 #000;animation:tp743 .7s ease-in-out infinite}
 @keyframes tp743{50%{transform:scale(1.1)}}
 #bag743 .pp{display:flex;gap:8px;justify-content:center;margin-top:7px}#bag743 .pp i{width:22px;height:8px;background:#1a1244;border:2px solid #6f66a8;box-shadow:0 2px 0 #000}#bag743 .pp i.on{background:#ffcc33;border-color:#fff1a8}
 #bag743 .bob{position:absolute;left:50%;top:50%;animation:bob743 1.8s ease-in-out infinite}
 @keyframes bob743{50%{transform:translateY(-5px)}}
 #bag743 .bag{position:relative;filter:drop-shadow(0 7px 0 rgba(0,0,0,.45))}
 #bag743 .bag img{position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;-webkit-user-drag:none}
 #bag743 .gl{position:absolute;inset:-26%;border-radius:50%;opacity:0;pointer-events:none}
 #bag743 .lt{position:absolute;left:3%;right:3%;top:10%;height:7%;background:#fff;opacity:0;transform-origin:0 50%}
 #bag743 .fl{position:absolute;inset:0;opacity:0;pointer-events:none}
 #bag743 .ltr{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));padding:10px 14px;min-height:40px;border:0;font:inherit;color:#0b1a20;background:#c9d1d9;box-shadow:0 3px 0 #000,inset 0 2px 0 rgba(255,255,255,.6);cursor:pointer}
 ${P}{background:radial-gradient(ellipse 75% 70% at 50% 52%,#43238a 0%,#26185e 38%,#120f33 72%,#080914 100%)}
 ${P} .hd .tt{color:#fff;text-shadow:0 2px 0 #000,0 0 12px #a56bff}
 ${P} button{box-shadow:0 3px 0 #000,0 5px 10px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.18);transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
 ${P} button:active{filter:none;transform:scale(1.04,.86) translateY(2px)}
 ${P} .fl17:not(.on) .bk img{animation:bk743 2.2s ease-in-out infinite;animation-delay:var(--d743,0s);box-shadow:0 2px 0 #000,0 0 12px rgba(165,107,255,.45)}
 @keyframes bk743{50%{transform:translateY(-4px)}}
 ${P} .fl17.on.fr1{filter:drop-shadow(0 0 8px #4f9bff)}
 @media (prefers-reduced-motion:reduce){#bag743 *,${P} .fl17 *{animation:none!important}}`;
 D.head.appendChild(css);

 /* ---------- the torn edge: square teeth on the art's own pixel grid (packs are 44 x 60) ---------- */
 const [TOP, BOT] = (() => {
  const W = 44, H = 60, e = []; for (let x = 0, k = 0; x < W; x += 4, k++) { const y = [7, 9, 8, 10][k % 4]; e.push([x, y], [Math.min(W, x + 4), y]); }
  const pc = a => a.map(([x, y]) => (x / W * 100).toFixed(2) + '% ' + (y / H * 100).toFixed(2) + '%').join(',');
  return ['polygon(0 0,100% 0,' + pc(e.slice().reverse()) + ')', 'polygon(' + pc(e) + ',100% 100%,0 100%)'];
 })();

 const seen = new WeakSet(); let cur = null;
 const rarOf = X => { let r = 0; try { for (const id of X.cards) r = Math.max(r, V17.BY[id] ? V17.BY[id].rar | 0 : 0); } catch (e) {} return Math.min(2, r); };
 const nameOf = k => { try { return k === 'mas661' ? 'MASCOT PACK' : k === 'halloween' ? 'HALLOWEEN PACK' : V17.PACKS[k].n; } catch (e) { return 'PACK'; } };

 // o: { src, name, rar, head, first() -> rar | null (earned pack: use it up now), later(), cards() -> the face-down cards, done() }
 function bag(o) {
  if (cur) return null; LOG.open++;
  const px = Math.max(2, Math.floor(Math.min(innerHeight * .52 / 60, innerWidth * .34 / 44))), w = 44 * px, h = 60 * px, own = /gs486pack/.test(o.src);
  const m = D.createElement('div'); m.id = 'bag743'; m.setAttribute('role', 'button'); m.setAttribute('aria-label', o.name + '. TAP 3 TIMES TO OPEN');
  m.innerHTML = '<div class="bg"></div><div class="ry"></div><div class="tp"><i></i><b></b></div><div class="bob"><div class="bag"><div class="gl"></div><div class="lt"></div><img class="b" alt=""><img class="t" alt=""></div></div><div class="bt"><b>TAP TAP TAP!</b><div class="pp"><i></i><i></i><i></i></div></div><div class="fl"></div>';
  const q = s => m.querySelector(s), B = q('.bag'), bob = q('.bob'), top = q('img.t'), bot = q('img.b'), lt = q('.lt'), gl = q('.gl'), fl = q('.fl');
  bob.style.cssText = 'width:' + w + 'px;height:' + h + 'px;margin:' + -h / 2 + 'px 0 0 ' + -w / 2 + 'px'; B.style.cssText = 'width:' + w + 'px;height:' + h + 'px';
  top.src = bot.src = o.src; if (own) top.style.objectFit = bot.style.objectFit = 'contain', top.style.imageRendering = bot.style.imageRendering = 'auto'; top.style.clipPath = top.style.webkitClipPath = TOP; bot.style.clipPath = bot.style.webkitClipPath = BOT;
  q('.tp b').textContent = o.name; q('.tp i').textContent = o.head || '';
  const X = cur = { el: m, taps: 0, last: 0, ph: 'tap', rar: o.rar };
  const paint = () => { const c = COL[X.rar | 0]; m.classList.add('r' + (X.rar | 0)); lt.style.boxShadow = '0 0 ' + 5 * px + 'px ' + 2 * px + 'px ' + c; gl.style.background = 'radial-gradient(circle,' + c + ' 0,transparent 68%)'; fl.style.background = c; };
  paint();
  if (o.later) { const b = D.createElement('button'); b.type = 'button'; b.className = 'ltr'; b.textContent = 'LATER'; b.setAttribute('aria-label', 'OPEN LATER IN THE YARD SALE'); X.ltr = b; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); if (X.taps) return; LOG.later++; shut(); o.later(); }); m.appendChild(b); }
  const shut = () => { if (cur === X) cur = null; X.ph = 'end'; const a = an(m, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }); setTimeout(() => m.remove(), a ? 140 : 0); };
  X.shut = shut;
  function tap() {
   const now = performance.now();
   if (X.ph === 'fly') { X.anims.forEach(a => { try { a.finish(); } catch (e) {} }); return; }
   if (X.ph !== 'tap' || now - X.last < 80 || now - X.t0 < 180) return;
   X.last = now; X.taps++;
   if (X.taps === 1 && o.first) { let r = null; try { r = o.first(); } catch (e) { fail('first', e); } if (r == null) { shut(); return; } X.rar = r; paint(); }
   if (X.taps === 1 && X.ltr) X.ltr.remove();
   m.querySelectorAll('.pp i')[Math.min(2, X.taps - 1)].classList.add('on');
   if (X.taps < 3) return shake(X.taps);
   X.ph = 'rip'; rip();
  }
  function shake(n) {
   S.shake(n); const a = n === 1 ? 6 : 12, d = n === 1 ? 4 : 9, K = [{ transform: 'none' }]; for (let i = 0; i < 6; i++) { const s = (i % 2 ? 1 : -1) * (1 - i / 7); K.push({ transform: `translate(${s * d}px,${-d * .5 * (1 - i / 6)}px) rotate(${s * a}deg) scale(${1 + .03 * n * (1 - i / 6)})` }); } K.push({ transform: 'none' });
   an(B, K, { duration: 280 + n * 60 });
   const rot = n === 1 ? -3 : -8; top.style.transformOrigin = '100% 14%'; top.style.transition = 'transform .16s cubic-bezier(.3,1.8,.5,1)'; top.style.transform = `translateY(${-n * px * .5}px) rotate(${-rot}deg)`;
   lt.style.transition = 'transform .18s,opacity .1s'; lt.style.opacity = n === 1 ? .75 : 1; lt.style.transform = 'scaleX(' + (n === 1 ? .55 : 1) + ')';
   gl.style.transition = 'opacity .25s'; gl.style.opacity = n === 1 ? .22 : .7; if (n === 2) m.classList.add('lit');
   const b = B.getBoundingClientRect(); burst(b.left + b.width * .3, b.top + b.height * .13, n === 2 ? X.rar | 0 : 0, n === 1 ? 6 : 14, 1);
  }
  function rip() {
   const r = X.rar | 0; S.rip(r); m.classList.add('lit'); X.anims = [];
   const b = B.getBoundingClientRect(), mx = b.left + b.width / 2, my = b.top + b.height * .16; q('.bt').style.opacity = 0; bob.style.animation = 'none';
   an(B, [{ transform: 'none' }, { transform: 'scale(1.16,.84)', offset: .35 }, { transform: 'scale(.92,1.12)', offset: .65 }, { transform: 'none' }], { duration: 260 });
   setTimeout(() => {
    top.style.transition = 'none'; const a = an(top, [{ transform: top.style.transform, opacity: 1 }, { transform: `translate(${w * .75}px,${-h * .75}px) rotate(150deg)`, opacity: 1, offset: .7 }, { transform: `translate(${w * 1.05}px,${-h * .55}px) rotate(230deg)`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.2,.7,.5,1)', fill: 'forwards' }); if (!a) top.style.opacity = 0;
    an(fl, [{ opacity: .85 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' }); lt.style.opacity = 0; gl.style.opacity = .9; burst(mx, my, r, [26, 38, 60][r], 1);
    out(mx, my, 0);
   }, calm() ? 0 : 130);
  }
  // the real cards of the screen underneath fly out of the bag mouth and settle into their places
  function out(mx, my, tr) {
   let C = []; try { C = o.cards(); } catch (e) { fail('cards', e); }
   if (!C.length && tr < 40) return requestAnimationFrame(() => out(mx, my, tr + 1));
   X.ph = 'fly'; const n = C.length, T = 640, G = n > 7 ? 55 : 80, end = n ? T + G * (n - 1) : 0;
   C.forEach((el, i) => {
    const c = el.getBoundingClientRect(), z = c.width / 86 || 1, dx = (mx - c.left - c.width / 2) / z, dy = (my - c.top - c.height / 2) / z, f = n > 1 ? i / (n - 1) - .5 : 0, ux = dx * .55 + f * 60, uy = Math.max(dy - 85, (24 - c.top) / z), sp = (i % 2 ? 1 : -1) * 360;
    el.style.setProperty('--d743', -(i % 5) * .3 + 's');
    const a = an(el, [{ transform: `translate(${dx}px,${dy + 40}px) scale(.3) rotate(0deg)`, opacity: 0 }, { transform: `translate(${dx * .9}px,${dy}px) scale(.5) rotate(${sp * .15}deg)`, opacity: 1, offset: .12 }, { transform: `translate(${ux}px,${uy}px) scale(1.12) rotate(${sp * .6}deg)`, opacity: 1, offset: .46 }, { transform: `translate(0,${-7}px) scale(1.09) rotate(${sp}deg)`, opacity: 1, offset: .8 }, { transform: `translate(0,2px) scale(.96,.94) rotate(${sp}deg)`, opacity: 1, offset: .92 }, { transform: `none`, opacity: 1 }], { duration: T, delay: i * G, fill: 'backwards', easing: 'cubic-bezier(.3,.5,.5,1)' });
    if (a) { X.anims.push(a); S.fly(i); setTimeout(() => { if (X.ph === 'fly') S.land(i); }, i * G + T * .82); }
   });
   for (const s of ['.bg', '.ry', '.tp']) an(q(s), [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }) || (q(s).style.opacity = 0);
   const leave = Math.max(0, end - T * .55), a = an(B, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-10px) scale(1.04)', opacity: 1, offset: .25 }, { transform: `translateY(${h}px) scale(.8) rotate(-8deg)`, opacity: 0 }], { duration: 380, delay: leave, fill: 'forwards', easing: 'ease-in' }); if (a) X.anims.push(a); else B.style.opacity = 0;
   const T1 = performance.now(), fin = () => { if (!calm() && performance.now() - T1 < end + 40 && X.anims.some(k => k.playState !== 'finished')) return requestAnimationFrame(fin); if (cur === X) cur = null; X.ph = 'end'; m.remove(); try { o.done && o.done(); } catch (e) { fail('done', e); } }; fin();
  }
  m.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { audioInit(); } catch (x) {} try { tap(); } catch (x) { fail('tap', x); shut(); } });
  for (const k of ['click', 'touchstart', 'touchend', 'mousedown', 'pointerup']) m.addEventListener(k, e => e.stopPropagation(), { passive: true });
  X.tap = tap; X.t0 = performance.now(); D.body.appendChild(m); S.drop();
  if (o.later) an(m, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
  an(B, [{ transform: `translateY(${-innerHeight * .8}px) rotate(-14deg)` }, { transform: 'translateY(0) rotate(4deg) scale(1.14,.84)', offset: .6 }, { transform: 'translateY(-14px) rotate(-2deg) scale(.95,1.07)', offset: .8 }, { transform: 'none' }], { duration: 420, easing: 'ease-in' });
  return X;
 }
 const faceDown = () => [...panel.querySelectorAll('.pack17 .fl17')];
 D.addEventListener('keydown', e => { if (cur && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); try { cur.tap(); } catch (x) { fail('key', x); } } }, true);

 /* ---------- every pack that lands on a pack screen ---------- */
 function land(X) {
  if (!X || seen.has(X)) return; seen.add(X);
  if (X.kind === 'halloween' || !Array.isArray(X.cards) || !X.cards.length || X.flipped.some(Boolean) || cur) return;   // cur = an earned pack, its bag is already up
  bag({ src: V17.packUrl(X.kind), name: nameOf(X.kind), rar: rarOf(X), cards: faceDown });
 }
 const fresh = X => X && !(typeof menuT === 'number' && X.t0 != null && menuT - X.t0 > 3);
 const A = Wn.AN579;
 if (A && typeof A.stage === 'function') {
  const s0 = A.stage, a0 = A.active;
  A.stage = function (o) { if (!off() && o && /^pack-/.test(o.kind || '')) { try { land(V17.lastPack()); return null; } catch (e) { fail('stage', e); } } return s0.apply(this, arguments); };
  A.active = function () { return cur || a0.apply(this, arguments); };
 }
 new MutationObserver(() => { try { if (!off() && panel.dataset.scr === 'pack17' && SCR() === 'pack17' && Wn.V17 && V17.lastPack) { const X = V17.lastPack(); if (fresh(X)) land(X); } nextBtn(); } catch (e) { fail('land', e); } }).observe(panel, { childList: true, attributes: true, attributeFilter: ['data-scr'] });

 /* ---------- flips: pop + confetti in the card's rarity; FLIP ALL = one after the other ---------- */
 new MutationObserver(M => {
  if (off() || !isPack(panel.dataset.scr)) return;
  for (const x of M) { const el = x.target; if (!el.classList || !el.classList.contains('fl17') || !el.classList.contains('on') || /\bon\b/.test(x.oldValue || '')) continue; const r = el.classList.contains('fr2') ? 2 : el.classList.contains('fr1') ? 1 : 0; LOG.flips++; S.flip(r); an(el, [{ transform: 'scale(1)' }, { transform: `translateY(-8px) scale(${1.1 + r * .05})`, offset: .45 }, { transform: 'scale(.97)', offset: .8 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); setTimeout(() => { const c = el.getBoundingClientRect(); if (c.width) burst(c.left + c.width / 2, c.top + c.height * .4, r, [8, 18, 34][r]); }, 200); }
 }).observe(panel, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
 function flipAll() { faceDown().filter(e => !e.classList.contains('on')).forEach((el, i) => setTimeout(() => { try { if (el.isConnected && !el.classList.contains('on') && PANEL_ACT[el.dataset.a]) PANEL_ACT[el.dataset.a](el.dataset.v, el); } catch (e) { fail('flipall', e); } }, i * 110)); return Wn.PANEL_KEEP !== undefined ? Wn.PANEL_KEEP : PANEL_KEEP; }

 /* ---------- packs you EARN: pop up on the next menu ---------- */
 let base = null, wait = [], since = 0, from = null, total = 0;
 const lsG = () => { try { const v = LS.get('pend743', []); return Array.isArray(v) ? v : []; } catch (e) { return []; } }, lsS = () => { try { LS.set('pend743', wait); } catch (e) {} };
 const counts = () => { const s = Wn.V17 && V17.ST(), o = {}; if (!s) return null; for (const k in s.freePacks || {}) if (k !== 'gift598' && V17.PACKS[k]) o[k] = s.freePacks[k] | 0; return o; };
 function trim(c) { const u = {}; const n = wait.filter(k => (u[k] = (u[k] | 0) + 1) <= (c[k] | 0)); if (n.length !== wait.length) { wait = n; lsS(); } }   // opened in the shop in the meantime
 const OK = ['menu', 'shop17', 'win601', 'pass17', 'locker17', 'bnd17'];
 function clear() {
  if (cur || OK.indexOf(SCR()) < 0) return false;
  if (A && A.active()) return false;
  try { if (!LS.get('tutDone', false)) return false; } catch (e) {}
  try { if (typeof tutGate !== 'undefined' && tutGate) return false; } catch (e) {}
  if ([...D.querySelectorAll('#c27,#c419,#vc494pop,#fw37,#rw742,#acct23,.pop17,.pv602,.cp600,#tut507card,#tut26card,#df2503,#shop26')].some(e => e.offsetParent || e.getBoundingClientRect().width > 0)) return false;
  const e = D.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!e && (e.tagName === 'CANVAS' || e.classList.contains('hb') || panel.contains(e) || !!(e.closest && e.closest('.adv610')) || e === D.body || e.id === 'stage');
 }
 function earned() {
  const c = counts(); if (!c) return;
  if (!base) { wait = lsG(); base = c; trim(c); return; }
  let up = false; for (const k in c) for (let i = base[k] | 0; i < c[k]; i++) { wait.push(k); up = true; } base = c; trim(c);
  if (up) { lsS(); total = wait.length; since = performance.now(); }
  if (wait.length && performance.now() - since > 900 && clear()) offer();
 }
 function offer() {
  const k = wait[0]; if (!k || cur) return; if (total < wait.length) total = wait.length; if (!isPack(SCR())) from = SCR(); LOG.earned++;
  bag({
   src: V17.packUrl(k), name: nameOf(k), rar: 0, head: total > 1 ? 'YOU EARNED ' + total + ' PACKS!  ' + (total - wait.length + 1) + ' OF ' + total : 'YOU EARNED A PACK!', cards: faceDown,
   later() { wait = []; total = 0; lsS(); try { V17.toast('YOUR PACK IS FREE IN THE YARD SALE', '#7dff7a'); } catch (e) {} },
   first() {
    wait.shift(); lsS();
    const L = Wn.LIVEOPS, s0 = L && typeof L.shopOn === 'function' ? L.shopOn : null; if (s0) L.shopOn = () => true;   // an earned pack opens even when that pack is not on sale
    let X = null; try { X = V17.buyPack(k); } finally { if (s0) L.shopOn = s0; }
    if (!X) return null; base = counts(); seen.add(X); D.querySelectorAll('.adv610').forEach(e => { try { const b = e.querySelector('[data-close],.x,button'); e.style.display === 'none' || (Wn.ADV610 && ADV610.close ? ADV610.close() : b && 0); } catch (x) {} });
    screen = 'pack17'; panelDirty(); return rarOf(X);
   }
  });
 }
 function nextBtn() {
  if (!isPack(panel.dataset.scr) || !wait.length || panel.querySelector('[data-a="p743next"]')) return;
  const row = panel.querySelector('.pack17 ~ .row'); if (!row || panel.querySelector('[data-a="v17flipall"],[data-a="m661flipall"]')) return;
  const b = D.createElement('button'); b.type = 'button'; b.className = 'y'; b.dataset.a = 'p743next'; b.textContent = 'NEXT PACK (' + wait.length + ')'; row.insertBefore(b, row.firstChild);
 }

 /* ---------- the GOOD STICK pack has its own page (all four cards face up): same bag, same flips ---------- */
 function hookActs() {
  if (typeof PANEL_ACT === 'undefined') return;
  for (const k of ['v17flipall', 'm661flipall']) if (PANEL_ACT[k] && !PANEL_ACT[k].__743) { const f0 = PANEL_ACT[k], f = function () { return off() ? f0.apply(this, arguments) : flipAll(); }; f.__743 = 1; PANEL_ACT[k] = f; }
  if (PANEL_ACT.v17back && !PANEL_ACT.v17back.__743) { const f0 = PANEL_ACT.v17back, f = function () { if (!off() && from && SCR() === 'pack17') { screen = from; from = null; return; } return f0.apply(this, arguments); }; f.__743 = 1; PANEL_ACT.v17back = f; }
  if (!PANEL_ACT.p743next) PANEL_ACT.p743next = () => { offer(); return PANEL_KEEP; };
  if (PANEL_ACT.gsc501buy && !PANEL_ACT.gsc501buy.__743) {
   const f0 = PANEL_ACT.gsc501buy, f = function () {
    const had = V17.ST().inv.gsc_team | 0, im = D.querySelector('#gsc501tile img'), src = im && im.src || V17.packUrl('gsc581'), r = f0.apply(this, arguments);
    if (!off() && !had && (V17.ST().inv.gsc_team | 0)) bag({ src: src, name: 'GOOD STICK PACK', rar: 2, cards: gsCards });
    return r;
   }; f.__743 = 1; PANEL_ACT.gsc501buy = f;
  }
 }
 function gsCards() {
  const g = panel.querySelector('.grid17'), T = panel.querySelector('.hd .tt'), st = panel.querySelector('.hd .st'); if (!g || !T || !/NICE PULL/.test(T.textContent)) return [];
  const back = Wn.PK743 && PK743('back'), C = [...g.querySelectorAll('.c17')]; g.className = 'pack17'; T.textContent = 'GOOD STICK PACK'; st.textContent = 'TAP A CARD TO FLIP IT';
  return C.map(c => { const e = D.createElement('div'); e.className = 'fl17 fr2'; e.innerHTML = '<div class="in"><div class="bk"><img alt="" src="' + (back || '') + '"></div><div class="fr"></div></div>'; c.replaceWith(e); e.querySelector('.fr').appendChild(c); e.addEventListener('click', v => { v.stopPropagation(); if (e.classList.contains('on')) return; e.classList.add('on'); S.flip(2); setTimeout(() => { const b = e.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height * .4, 2, 22); }, 200); if (!g.querySelector('.fl17:not(.on)')) { T.textContent = 'NICE PULL!'; st.textContent = 'EVERY CARD IS IN YOUR LOCKER ROOM'; } }); return e; });
 }
 setInterval(() => { if (off()) return; try { hookActs(); } catch (e) { fail('hook', e); } try { earned(); } catch (e) { fail('earned', e); } }, 300);
 Wn.PACK743 = { LOG: LOG, bag: bag, cur: () => cur, wait: () => wait.slice(), offer: offer, clear: clear, why: () => [clear(), !!(A && A.active()), (() => { try { return LS.get('tutDone', false); } catch (e) { return 'e'; } })(), typeof tutGate !== 'undefined' && !!tutGate, wait.length] };
})();
