/* v744dime.js - BAGGA LAX: THE NEW DIME + DIMES THAT FLY INTO YOUR COUNTER (Charlie, Dec 24).
 * 1) Every dime in the game is Charlie's own picture (pack743/dime.webp), drawn at full detail, not on the pixel grid, with a
 *    shine that sweeps over it and a little sparkle. (lobby counter, shop, buttons, piles, dime toss, buy screen)
 * 2) Getting a lot of dimes at once (bought, Pro, pass, a reward: MIN or more) = a pouch pops up, tap it, it opens, the dimes
 *    pour out and fly to your counter while the number runs up. The few dimes a game pays never do this.
 * The dimes are already saved before any of this shows; this file only draws. Kill: window.__rl_no744dime (all),
 * window.__rl_no744fly (only the pouch). */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.DIME744) return;
 const off = () => !!(Wn.__rl_no744dime || Wn.__rl_v124gb);
 if (off()) return;
 const MIN = 15, VER = '?v=17440', DIR = 'pack743/';
 const LOG = { err: 0, lastErr: null, fly: 0, draws: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v744dime', w, e); } catch (x) {} };
 const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
 const load = n => { const i = new Image(); i.src = DIR + n + '.webp' + VER; return i; };
 const IM = load('dime'), P0 = load('pouch'), P1 = load('pouch_open'), ok = () => IM.complete && IM.naturalWidth > 0;

 /* ---------- 1) the picture ---------- */
 const cache = new Map();
 function pic(px) {   // his picture at exactly this many screen pixels (halved step by step, so small ones stay clear)
  px = Math.max(4, Math.round(px)); let c = cache.get(px); if (c) return c;
  let s = IM, w = IM.naturalWidth; while (w / 2 >= px) { const h = D.createElement('canvas'); h.width = h.height = w = w >> 1; const y = h.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(s, 0, 0, w, w); s = h; }
  c = D.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, px, px); if (cache.size > 40) cache.clear(); cache.set(px, c); return c;
 }
 const now = () => performance.now() / 1000;
 function spark(x, cx, cy, r, a) { if (a <= 0) return; x.globalAlpha = a; x.fillStyle = '#fff'; const w = Math.max(1, r * .22); x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, d = i % 2 ? w : r; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(q) * d, cy + Math.sin(q) * d); } x.closePath(); x.fill(); x.globalAlpha = 1; }
 function shiny(x, cx, cy, px, t) {   // device pixels: dime + sweep + sparkle
  const c = pic(px), r = px / 2; x.drawImage(c, Math.round(cx - r), Math.round(cy - r));
  if (calm()) return; const p = (t % 2.8 + 2.8) % 2.8 / .75; 
  if (p < 1) { const X = cx - r + (p * 1.7 - .35) * px, w = px * .17; x.save(); x.beginPath(); x.arc(cx, cy, r * .97, 0, 7); x.clip(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.moveTo(X, cy - r); x.lineTo(X + w, cy - r); x.lineTo(X + w - px * .35, cy + r); x.lineTo(X - px * .35, cy + r); x.fill(); x.restore(); }
  const s = (t % 2.8 + 2.8) % 2.8 - .62; if (s > 0 && s < .55) spark(x, cx + r * .52, cy - r * .56, Math.max(2.5, r * .62) * Math.sin(s / .55 * Math.PI), Math.sin(s / .55 * Math.PI));
 }
 const C = Wn.V39C;
 if (C && typeof C.drawCoin === 'function') {
  const d0 = C.drawCoin, c0 = C.coin, F = C.FACE401;
  const draw = function (x, y, big, t) {
   if (typeof SA2403B !== 'undefined' && SA2403B && typeof sa2403By === 'function') y = sa2403By(y);
   const m = g.getTransform(), rr = Math.abs(m.a) || 1, cx = m.a * (x + 4) + m.c * (y + 4) + m.e, cy = m.b * (x + 4) + m.d * (y + 4) + m.f; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); shiny(g, cx, cy, (big ? 16 : 9.4) * rr, t == null ? now() : t); g.restore(); LOG.draws++;
  };
  C.drawCoin = function (x, y, big, t) { if (off() || !ok()) return d0.apply(this, arguments); return draw(x, y, big, t); };
  C.coin = function (x, y, big) { if (off() || !ok()) return c0.apply(this, arguments); try { draw(x, y, !!big); return true; } catch (e) { fail('coin', e); return c0.apply(this, arguments); } };
  if (F && F.sprite) { const s0 = F.sprite; F.sprite = function (map, cell) { return off() || !ok() ? s0.apply(this, arguments) : pic(map.length * cell); }; }   // piles, flick
 }
 const css = D.createElement('style');
 css.textContent = `
 span.coin17{width:17px!important;height:17px!important;background-image:url(${DIR}dime96.webp${VER})!important;background-size:100% 100%!important;image-rendering:auto!important;vertical-align:-4px!important}
 .bal17 span.coin17{width:22px!important;height:22px!important;background-image:url(${DIR}dime.webp${VER})!important;vertical-align:-6px!important}
 span.coin17::before{content:"";position:absolute;right:4%;top:2%;width:52%;height:52%;background:radial-gradient(circle,#fff 0 12%,transparent 30%),linear-gradient(#fff,#fff) center/10% 100% no-repeat,linear-gradient(#fff,#fff) center/100% 10% no-repeat;transform:scale(0);animation:sp744 2.8s ease-in-out infinite;z-index:1}
 @keyframes sp744{0%,20%,42%,100%{transform:scale(0) rotate(0)}31%{transform:scale(1) rotate(45deg)}}
 #iap41 img.coin{image-rendering:auto!important}
 #fly744{position:fixed;inset:0;z-index:2147481500;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;overflow:hidden;font:bold 12px/1.25 ui-monospace,Menlo,Consolas,monospace;color:#fff;text-align:center}
 #fly744 .bg{position:absolute;inset:0;background:radial-gradient(ellipse 75% 70% at 50% 55%,rgba(74,39,153,.95),rgba(24,18,70,.95) 48%,rgba(8,9,20,.96) 100%)}
 #fly744 .ry{position:absolute;left:50%;top:55%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(rgba(64,240,232,.20) 0 12deg,transparent 12deg 30deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 42%);mask:radial-gradient(circle,#000 0,transparent 42%);animation:ry743 24s linear infinite}
 #fly744 .am{position:absolute;left:0;right:0;top:max(16%,58px);font-size:clamp(20px,8vh,46px);color:#5dfff0;text-shadow:0 3px 0 #04303c,0 0 16px rgba(64,240,232,.7)}
 #fly744 .ti{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));font-size:clamp(13px,4.2vh,22px);text-shadow:0 2px 0 #000;animation:tp743 .7s ease-in-out infinite}
 #fly744 .po{position:absolute;left:50%;top:58%;transform-origin:50% 100%;filter:drop-shadow(0 6px 0 rgba(0,0,0,.4))}
 #fly744 canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
 #fly744 .ct{position:absolute;display:flex;align-items:center;justify-content:flex-end;gap:6px;padding:4px 10px 4px 5px;background:#14222c;border:2px solid #ffcc33;border-radius:4px;box-shadow:0 3px 0 #000,0 0 14px rgba(255,204,51,.45);font-size:18px;color:#ffe14d;white-space:nowrap;transform-origin:20px 50%}
 #fly744 .ct img{width:26px;height:26px}
 @media (prefers-reduced-motion:reduce){span.coin17::before,#fly744 *{animation:none!important}}`;
 D.head.appendChild(css);

 /* ---------- 2) the pouch ---------- */
 const t = (...a) => { try { if (typeof tone === 'function') tone(...a); } catch (e) {} };
 const S = { drop() { t(140, .16, 'triangle', .12, .2, -70); t(1900, .05, 'square', .02, .24); }, open() { [659, 880, 1175, 1568].forEach((f, i) => t(f, .11, 'square', .04, i * .05)); t(150, .2, 'triangle', .1); }, land(i) { t(1250 + (i % 7) * 90, .035, 'square', .028); t(2500 + (i % 5) * 160, .05, 'sine', .022, .01); }, done() { [1047, 1319, 1568, 2093].forEach((f, i) => t(f, .14, 'square', .04, i * .06)); } };
 const an = (el, k, o) => { try { return el && el.animate && !calm() ? el.animate(k, o) : null; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } }, bal = () => { try { return Math.floor(V17.ST().chinos || 0); } catch (e) { return null; } };
 let last = null, add = 0, since = 0, cur = null;
 function counter() {   // where your dimes show right now: the shop's balance or the lobby's counter
  for (const e of [...D.querySelectorAll('#panel .bal17'), ...D.querySelectorAll('button.hb[aria-label^="CHINOS"],button.hb[aria-label^="DIMES"]')]) { const r = e.getBoundingClientRect(); if (r.width > 8 && r.height > 6 && r.top >= -4 && r.left >= -4) return r; }
  return null;
 }
 function show(from, to) {
  if (cur) return; LOG.fly++; const n = to - from, m = D.createElement('div'); m.id = 'fly744'; m.setAttribute('role', 'button'); m.setAttribute('aria-label', '+' + n + ' DIMES. TAP TO OPEN');
  m.innerHTML = '<div class="bg"></div><div class="ry"></div><div class="am">+' + n.toLocaleString('en-US') + ' DIMES</div><img class="po" alt=""><canvas></canvas><div class="ct"><img alt=""><b></b></div><div class="ti">TAP TO OPEN!</div>';
  const q = s => m.querySelector(s), po = q('.po'), cv = q('canvas'), ct = q('.ct'), num = q('.ct b'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, x = cv.getContext('2d'); cv.width = W * dpr; cv.height = H * dpr;
  const big = Math.min(1.25, .8 + Math.log10(Math.max(10, n)) * .14), ph = Math.min(H * .46, W * .3) * big, pw = ph * 88 / 96; po.src = P0.src; po.style.cssText = `width:${pw}px;height:${ph}px;margin:${-ph / 2}px 0 0 ${-pw / 2}px`;
  q('.ct img').src = IM.src; const R = counter(), fmt = v => Math.round(v).toLocaleString('en-US'); num.textContent = fmt(to); D.body.appendChild(m);
  const cw = ct.offsetWidth, ch = ct.offsetHeight; let L = R ? R.left + R.width / 2 - cw / 2 : W / 2 - cw / 2, T = R ? R.top + R.height / 2 - ch / 2 : 8; L = Math.max(6, Math.min(W - cw - 6, L)); T = Math.max(4, T); ct.style.cssText = `left:${L}px;top:${T}px;width:${cw}px`; num.textContent = fmt(from);
  const X = cur = { el: m, st: 'wait', t0: performance.now() }; S.drop(); an(m, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  an(po, [{ transform: `translateY(${-H}px) rotate(-10deg)` }, { transform: 'translateY(0) scale(1.2,.78)', offset: .55 }, { transform: 'translateY(-10px) scale(.94,1.08)', offset: .8 }, { transform: 'none' }], { duration: 440, easing: 'ease-in' });
  const sit = setInterval(() => { if (X.st !== 'wait') return clearInterval(sit); an(po, [{ transform: 'none' }, { transform: 'rotate(-4deg) scale(1.03)' }, { transform: 'rotate(4deg) scale(1.03)' }, { transform: 'none' }], { duration: 260 }); }, 1100), auto = setTimeout(() => go(), 6000);
  const end = () => { if (X.st === 'end') return; X.st = 'end'; clearInterval(sit); clearTimeout(auto); const a = an(m, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); setTimeout(() => { m.remove(); if (cur === X) cur = null; }, a ? 200 : 0); };
  function go() {
   if (X.st !== 'wait' || performance.now() - X.t0 < 420) return; X.st = 'fly'; clearInterval(sit); clearTimeout(auto); q('.ti').style.display = 'none'; S.open(); po.src = P1.src;
   an(po, [{ transform: 'scale(1.25,.72)' }, { transform: 'scale(.88,1.16)', offset: .4 }, { transform: 'scale(1.05,.96)', offset: .7 }, { transform: 'none' }], { duration: 380 });
   if (calm() || !ok()) { num.textContent = fmt(to); S.done(); setTimeout(end, 900); return; }
   const mx = W / 2, my = H * .58 - ph * .36, tx = L + 18, ty = T + ch / 2, N = Math.round(Math.max(14, Math.min(46, 10 + Math.sqrt(n) * 1.5))), sz = Math.max(20, Math.min(46, H * .085)), out = N * 26, B = [];
   for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.7, v = H * (.75 + Math.random() * .7); B.push({ d: i * 26 / 1000, x: mx + (Math.random() - .5) * pw * .3, y: my, vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v, w: Math.random() * 6, s: 5 + Math.random() * 8, k: .8 + Math.random() * .4, f: .55 + Math.random() * .25 + i * .012, done: 0 }); }
   let T0 = performance.now(), pt = T0, hit = 0, shown = from, first = 0, lastS = 0; const LEN = Math.min(2300, 500 + n * 9);
   (function step(nw) {
    if (X.st !== 'fly') return; nw = nw || performance.now(); const e = (nw - T0) / 1000, dt = Math.min(.034, (nw - pt) / 1000); pt = nw; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(dpr, 0, 0, dpr, 0, 0); let live = 0;
    for (const b of B) {
     const u = e - b.d; if (u < 0) { live++; continue; } if (b.done) continue; live++;
     if (u < b.f) { b.vy += H * 2.1 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > H * .93) { b.y = H * .93; b.vy *= -.45; } b.x0 = b.x; b.y0 = b.y; }
     else { const p = Math.min(1, (u - b.f) / .46), z = p * p * (3 - 2 * p), cxx = (b.x0 + tx) / 2 + (b.x0 - tx) * .12, cyy = Math.max(b.y0, ty) + H * .05; b.x = (1 - z) * (1 - z) * b.x0 + 2 * z * (1 - z) * cxx + z * z * tx; b.y = (1 - z) * (1 - z) * b.y0 + 2 * z * (1 - z) * cyy + z * z * ty; b.z = 1 - z * .45; if (p >= 1) { b.done = 1; hit++; if (!first) first = nw; S.land(hit); an(ct, [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 110 }); continue; } }
     const s = sz * b.k * (b.z || 1), sq = Math.max(.16, Math.abs(Math.cos(b.w + u * b.s))); x.save(); x.translate(b.x, b.y); x.scale(sq, 1); x.drawImage(IM, -s / 2, -s / 2, s, s); x.restore(); const tw = Math.sin(b.w * 3 + u * 9); if (tw > .86) spark(x, b.x + s * .2, b.y - s * .24, s * .34 * (tw - .86) / .14, .95);
    }
    if (first) { const k = Math.min(1, (nw - first) / LEN), v = k >= 1 && !live ? to : Math.min(to, Math.floor(from + n * k)); if (v !== shown) { shown = v; num.textContent = fmt(v); if (nw - lastS > 45) { lastS = nw; t(900 + 500 * k, .025, 'square', .018); } } }
    if (live || shown < to) return requestAnimationFrame(step);
    num.textContent = fmt(to); S.done(); an(ct, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 320 }); try { POP742.burst(tx, ty + 6, 2, 26); } catch (z) {} setTimeout(end, 750);
   })(T0);
  }
  X.go = go; m.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { audioInit(); } catch (z) {} try { go(); } catch (z) { fail('go', z); end(); } });
  for (const k of ['click', 'touchstart', 'touchend', 'mousedown', 'pointerup']) m.addEventListener(k, e => e.stopPropagation(), { passive: true });
 }
 const OK = ['menu', 'shop17', 'win601', 'pass17', 'locker17', 'bnd17'];
 function tick() {
  const b = bal(); if (b == null) return; if (last == null) { last = b; return; }
  if (b - last >= MIN) { add += b - last; since = performance.now(); } last = b;
  if (!add || cur || Wn.__rl_no744fly || performance.now() - since < 350 || OK.indexOf(SCR()) < 0) return;
  if (Wn.PACK743 && PACK743.cur()) return; try { if (typeof tutGate !== 'undefined' && tutGate) return; } catch (e) {}
  if ([...D.querySelectorAll('#c27,#c419,#vc494pop,#fw37,#rw742,#tut507card')].some(e => e.getBoundingClientRect().width > 0)) return;
  const n = Math.min(add, b); add = 0; if (n >= MIN) show(b - n, b);
 }
 setInterval(() => { try { if (!off()) tick(); } catch (e) { fail('tick', e); } }, 120);
 Wn.DIME744 = { LOG: LOG, pic: pic, shiny: shiny, ok: ok, IM: IM, show: show, cur: () => cur, MIN: MIN };
})();
