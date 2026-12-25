/* v747rank.js - BAGGA LAX ONLINE: BIG RANK UP (Charlie, Dec 24). The rank up of v590ll (startAnim -> LL.anim) plays here instead:
 * your old badge charges up and shakes, bursts, and the new badge slams in with a ring, light rays and confetti in the tier's
 * colour. A new division fills its pip; a new tier and JADE KING are longer and louder. The "NEW RANKED UNI" screen still follows.
 * Tap = skip. Points, rank and server calls are untouched. Kill switch: window.__rl_no747rank (= the old animation). */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.RANK747) return;
 const off = () => !!(Wn.__rl_no747rank || Wn.__rl_v124gb), LOG = { err: 0, lastErr: null, plays: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
 const an = (el, k, o) => { try { return el && el.animate && !calm() ? el.animate(k, o) : null; } catch (e) { return null; } };
 const t = (...a) => { try { if (typeof tone === 'function') tone(...a); } catch (e) {} };
 const css = D.createElement('style');
 css.textContent = `
 #rk747{position:fixed;inset:0;z-index:2147481800;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none;background:#0a0a1c;font:bold 14px/1.2 ui-monospace,Menlo,Consolas,monospace;color:#fff;text-align:center}
 #rk747 .bg{position:absolute;inset:0;background:radial-gradient(ellipse 70% 75% at 50% 48%,var(--c),#241759 46%,#0c0b22 88%);opacity:.42}
 #rk747 .ry{position:absolute;left:50%;top:48%;width:170vmax;height:170vmax;margin:-85vmax 0 0 -85vmax;background:repeating-conic-gradient(var(--c) 0 9deg,transparent 9deg 24deg);opacity:0;-webkit-mask:radial-gradient(circle,#000 0,transparent 46%);mask:radial-gradient(circle,#000 0,transparent 46%);animation:rk747 20s linear infinite}
 @keyframes rk747{to{transform:rotate(360deg)}}
 #rk747 .bd{position:absolute;left:50%;top:48%;height:min(46vh,40vw);transform:translate(-50%,-50%);image-rendering:pixelated;filter:drop-shadow(0 8px 0 rgba(0,0,0,.45))}
 #rk747 .w{position:absolute;left:50%;top:48%;width:0;height:0}#rk747 .w>*{position:absolute;left:0;top:0}
 #rk747 .rg{width:40vmin;height:40vmin;margin:-20vmin 0 0 -20vmin;border:1.6vmin solid var(--c);border-radius:50%;opacity:0}
 #rk747 .hl{position:absolute;left:0;right:0;top:max(4%,env(safe-area-inset-top));font-size:clamp(26px,10.5vh,64px);letter-spacing:3px;white-space:nowrap}#rk747 .hl i{display:inline-block;font-style:normal;color:#ffe14d;text-shadow:0 .07em 0 #6b3c00,0 .13em 0 #000,0 0 .4em rgba(255,204,51,.7);opacity:0}
 #rk747 .nm{position:absolute;left:0;right:0;bottom:max(15%,58px);font-size:clamp(18px,7vh,40px);color:var(--c);filter:brightness(1.25);text-shadow:0 3px 0 #000;opacity:0}
 #rk747 .pp{position:absolute;left:0;right:0;bottom:max(8.5%,36px);display:flex;gap:7px;justify-content:center;opacity:0}#rk747 .pp i{width:clamp(20px,4.6vw,44px);height:10px;background:#171136;box-shadow:0 2px 0 #000,inset 0 0 0 2px #6f66a8}#rk747 .pp i.x{background:var(--c);box-shadow:0 2px 0 #000,0 0 10px var(--c),inset 0 2px 0 rgba(255,255,255,.5)}
 #rk747 .tp{position:absolute;left:0;right:0;bottom:max(8px,env(safe-area-inset-bottom));font-size:11px;color:#c9bcff;opacity:0}
 #rk747 .fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
 @media (prefers-reduced-motion:reduce){#rk747 *{animation:none!important}}`;
 D.head.appendChild(css);
 let cur = null;
 function play(A) {
  const R = Wn.RK15, LL = Wn.RK15LL; LOG.plays++; const big = A.kind !== 'div', jade = A.kind === 'jade', T = R.TIERS.find(x => x.n === A.to.tier) || {}, col = jade ? '#3dff9a' : T.L || T.c || T.col || '#ffcc33', head = jade ? 'JADE KING!' : big ? 'NEW TIER!' : 'RANK UP!';
  const src = (o) => { const i = R.img(o.tier, o.div, 'shine'); return i && i.src || ''; }, m = D.createElement('div'); m.id = 'rk747'; m.style.setProperty('--c', col); m.setAttribute('role', 'button'); m.setAttribute('aria-label', head + ' ' + R.lbl(A.to.tier, A.to.div) + '. TAP TO CONTINUE');
  m.innerHTML = '<div class="bg"></div><div class="ry"></div><div class="w"><div class="rg"></div><div class="rg"></div></div><img class="bd o" alt=""><img class="bd n" alt="" style="opacity:0"><div class="hl">' + [...head].map(c => '<i>' + (c === ' ' ? '&nbsp;' : c) + '</i>').join('') + '</div><div class="nm"></div><div class="pp">' + (jade ? '' : [1, 2, 3, 4, 5].map(i => '<i class="' + (i < (A.to.div || 1) ? 'x' : '') + '"></i>').join('')) + '</div><div class="tp">TAP TO CONTINUE</div><div class="fl"></div>';
  const q = s => m.querySelector(s), o = q('.o'), n = q('.n'); o.src = src(A.from); n.src = src(A.to); q('.nm').textContent = R.lbl(A.to.tier, A.to.div); D.body.appendChild(m);
  const X = cur = { el: m, t: [], hit: 0, t0: performance.now() }, at = (ms, f) => X.t.push(setTimeout(() => { try { f(); } catch (e) { fail('step', e); } }, calm() ? 0 : ms)), CH = big ? 1150 : 760, BC = 'cubic-bezier(.2,.9,.4,1)';
  an(m, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); an(o, [{ transform: 'translate(-50%,-50%) scale(.6)' }, { transform: 'translate(-50%,-50%) scale(1.05)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 260 });
  const K = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = 1 + 9 * u * u, s = i % 2 ? 1 : -1; K.push({ transform: `translate(calc(-50% + ${s * a}px),calc(-50% + ${-s * a * .4}px)) rotate(${s * u * 4}deg) scale(${1 - .16 * u})`, filter: `brightness(${1 + 1.6 * u * u}) drop-shadow(0 0 ${u * 26}px ${col})` }); }
  at(240, () => an(o, K, { duration: CH - 240, fill: 'forwards' })); for (let i = 0; i < 9; i++) at(260 + i * (CH - 300) / 9, () => t(200 + i * 55, .08, 'square', .03 + i * .003, 0, 90));
  function slam() {
   if (X.hit) return; X.hit = 1; o.style.display = 'none'; n.style.opacity = 1; t(90, .4, 'triangle', .22, 0, -45); t(180, .16, 'square', .07, 0, -90); (jade ? [523, 659, 784, 1047, 1319, 1568, 2093] : big ? [523, 659, 784, 1047, 1319] : [659, 880, 1175]).forEach((f, i) => { t(f, .16, 'square', .05, .12 + i * .08); t(f * 2, .2, 'sine', .035, .14 + i * .08); });
   an(q('.fl'), [{ opacity: big ? 1 : .7 }, { opacity: 0 }], { duration: big ? 420 : 280 }); an(n, [{ transform: 'translate(-50%,-50%) scale(2.7) rotate(-9deg)', opacity: .2 }, { transform: 'translate(-50%,-50%) scale(.84) rotate(2deg)', opacity: 1, offset: .36 }, { transform: 'translate(-50%,-50%) scale(1.13)', offset: .6 }, { transform: 'translate(-50%,-50%) scale(.97)', offset: .8 }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 560, easing: BC });
   m.querySelectorAll('.rg').forEach((e, i) => an(e, [{ transform: 'scale(.4)', opacity: .95 }, { transform: 'scale(' + (big ? 4.6 : 3.2) + ')', opacity: 0 }], { duration: 620, delay: 90 + i * 130, easing: 'ease-out' })); an(m, [{ transform: 'none' }, { transform: 'translate(7px,-6px)' }, { transform: 'translate(-7px,5px)' }, { transform: 'translate(4px,-3px)' }, { transform: 'none' }], { duration: 230, delay: 120 });
   const r = q('.ry'); r.style.opacity = big ? .5 : .3; an(r, [{ opacity: 0 }, { opacity: big ? .5 : .3 }], { duration: 400 });
   const B = (x, y, k, up) => { try { POP742.burst(innerWidth * x, innerHeight * y, 2, k, up); } catch (e) {} }; B(.5, .46, big ? 60 : 34); if (big) { at2(420, () => { B(.12, .75, 26, 1); B(.88, .75, 26, 1); }); at2(1000, () => { B(.3, .4, 24); B(.7, .4, 24); }); } if (jade) at2(1600, () => B(.5, .5, 60));
   m.querySelectorAll('.hl i').forEach((e, i) => { e.style.opacity = 1; an(e, [{ transform: 'translateY(-70px) scale(1.7)', opacity: 0 }, { transform: 'translateY(8px) scale(.9,1.12)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 330, delay: 200 + i * 45, fill: 'backwards', easing: 'ease-out' }); });
   const nm = q('.nm'); nm.style.opacity = 1; an(nm, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 560, fill: 'backwards' }); const pp = q('.pp'); pp.style.opacity = 1; an(pp, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 760, fill: 'backwards' });
   at2(1020, () => { const c = pp.children[(A.to.div || 1) - 1]; if (c) { c.classList.add('x'); t(1568, .12, 'square', .05); t(2349, .2, 'sine', .05, .05); an(c, [{ transform: 'scale(.4,2.6)' }, { transform: 'scale(1.35,1.9)' }, { transform: 'none' }], { duration: 320 }); } const p = q('.tp'); p.style.opacity = 1; X.ok = 1; });
   at2(jade ? 9000 : big ? 7000 : 4500, end);
  }
  const at2 = (ms, f) => X.t.push(setTimeout(() => { if (X.end) return; try { f(); } catch (e) { fail('step2', e); } }, ms));
  function end() { if (X.end) return; X.end = 1; X.t.forEach(clearTimeout); t(520, .07, 'triangle', .05, 0, -240); if (A.reveal && Wn.RK15U) LL.reveal = { tier: A.to.tier, t0: performance.now() / 1000 }; const a = an(m, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); setTimeout(() => { m.remove(); if (cur === X) cur = null; }, a ? 200 : 0); }
  at(CH, slam); m.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!X.hit) { X.t.forEach(clearTimeout); X.t = []; slam(); } else if (X.ok || performance.now() - X.t0 > CH + 700) end(); });
  for (const k of ['click', 'touchstart', 'touchend', 'mousedown', 'pointerup']) m.addEventListener(k, e => e.stopPropagation(), { passive: true });
 }
 (function tick() { requestAnimationFrame(tick); try { const LL = Wn.RK15LL; if (off() || cur || !LL || !LL.anim || !Wn.RK15) return; const A = LL.anim; LL.anim = null; play(A); } catch (e) { fail('tick', e); } })();
 Wn.RANK747 = { LOG: LOG, play: play, cur: () => cur };
})();
