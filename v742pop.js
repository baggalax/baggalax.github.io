/* v742pop.js - BAGGA LAX UI POLISH, PROOF SCREENS: THE WINTER PASS + THE REGULAR PASS.
 * Charlie (Dec 24): same layout, same buttons, same places, but poppy like Brawl Stars (medium strength), purple in the glows
 * and backgrounds, new sounds OK. Nothing here moves a button or changes what one does.
 *  - screen opens with a quick rise, tiles pop in one after the other, snow drifts behind them, purple glow + vignette
 *  - buttons squash when pressed and bounce back; BUY breathes and shines when you can afford it
 *  - LETTY bar fills up to where you are with a shine; the level number counts up
 *  - a level you reached since you last looked: the tile pops, then shows CLAIM (pulsing). Tap = it flips, confetti, a big
 *    reward pop with light rays. The reward itself is already saved the moment the level is reached (v601winter sync), so
 *    CLAIM is only the reveal: not tapping it loses nothing.
 *  - rare tiles glow blue, legendary tiles glow gold with slow light rays; previews pop in and fade out
 * Light: only transform / opacity animations, one small canvas that runs only while confetti is in the air, tiles out of view
 * are paused, everything off with the phone's Reduce Motion. Sounds use the game's own tone() = the sound setting.
 * Storage: rl_pop742 (levels not opened yet). Kill switch: window.__rl_no742pop. */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.POP742) return;
 const off = () => !!(Wn.__rl_no742pop || Wn.__rl_v124gb);
 if (off()) return;
 const LOG = { err: 0, lastErr: null, open: 0, claims: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v742pop', w, e); } catch (x) {} };
 const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
 const panel = D.getElementById('panel'); if (!panel) return;
 // the two passes: same code, each with its own list, state and price. A new pass only needs a line here
 const PASSES = {
  win601: { list: 'w601List', buy: 'w601buy', price: () => 120, st: () => Wn.WINTER601 && WINTER601.state, max: () => 100, k: 'w' },
  pass17: { list: 'passList', buy: 'v17pass', price: () => { const m = /BUY\s+(\d+)/.exec((panel.querySelector('[data-a="v17pass"]') || {}).textContent || ''); return m ? +m[1] : 50; }, st: () => { try { return V17.ST().pass; } catch (e) { return null; } }, max: () => (V17.PASS || []).length || 100, k: 'r' }
 };
 const cur = () => PASSES[panel.dataset.scr] || null;
 const here = () => !!cur() && panel.style.display !== 'none';

 /* ---------- sounds (tone() already follows the sound setting) ---------- */
 const t = (...a) => { try { if (typeof tone === 'function') tone(...a); } catch (e) {} };
 const S = {
  whoosh() { t(180, .16, 'sine', .07, 0, 520); t(420, .1, 'triangle', .025, .05, 500); },
  pop() { t(380, .07, 'triangle', .1, 0, 420); t(900, .05, 'sine', .04, .05); },
  tick(i) { t(520 + i * 70, .05, 'square', .035); },
  unlock() { t(660, .08, 'square', .045); t(990, .1, 'triangle', .08, .06); t(1320, .16, 'sine', .06, .12); },
  claim(r) { const N = r === 2 ? [523, 659, 784, 1047, 1319, 1568] : r === 1 ? [523, 659, 784, 1047] : [587, 784, 988]; N.forEach((f, i) => { t(f, .13, 'square', .045, i * .07); t(f * 2, .16, 'sine', .035, i * .07 + .02); }); if (r === 2) t(2093, .5, 'triangle', .06, .44); },
  shut() { t(520, .07, 'triangle', .05, 0, -240); }
 };

 /* ---------- confetti: one canvas, drawn small and scaled up (chunky pixels), alive only while something flies ---------- */
 let cv = null, cx = null, bits = [], raf = 0, last = 0; const Q = 3;
 function fxOn() {
  if (!cv) { cv = D.createElement('canvas'); cv.id = 'fx742'; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;image-rendering:pixelated'; cx = cv.getContext('2d'); }
  const w = Math.ceil(innerWidth / Q), h = Math.ceil(innerHeight / Q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  if (!cv.parentNode) D.body.appendChild(cv);
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
 }
 function step(now) {
  const dt = Math.min(.04, (now - last) / 1000); last = now; cx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => (b.life -= dt) > 0 && b.y < cv.height + 4);
  for (const b of bits) {
   b.vy += b.g * dt; b.vx *= 1 - 1.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.s * dt;
   cx.globalAlpha = Math.min(1, b.life * 3); cx.fillStyle = b.c;
   if (b.star) { const k = b.life * 9 % 2 < 1 ? 1 : 2, X = b.x | 0, Y = b.y | 0; cx.fillRect(X - k, Y, 2 * k + 1, 1); cx.fillRect(X, Y - k, 1, 2 * k + 1); }
   else { const w = Math.max(1, Math.abs(Math.cos(b.r)) * b.w); cx.fillRect((b.x - w / 2) | 0, b.y | 0, Math.ceil(w), b.h); }
  }
  cx.globalAlpha = 1;
  if (bits.length) raf = requestAnimationFrame(step); else { raf = 0; cv.remove(); }
 }
 const COL = [['#f4f4f4', '#c9d1d9', '#8fe3f0', '#b89cff'], ['#3d8bff', '#8fe3f0', '#ffffff', '#b06bff'], ['#ffcc33', '#fff1a8', '#ff9a4a', '#b06bff', '#ffffff']];
 function burst(x, y, r, n, up) {
  if (calm()) return;
  n = Math.min(n, 90 - bits.length); const C = COL[r] || COL[0];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * (up ? 2 : 6.2), v = (40 + Math.random() * 95) * (up ? 1.25 : 1), star = Math.random() < .3; bits.push({ x: x / Q, y: y / Q, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: star ? 25 : 130, c: C[i % C.length], life: .7 + Math.random() * .9, r: Math.random() * 6, s: 5 + Math.random() * 10, w: 2 + Math.random() * 2, h: 1 + (Math.random() * 2 | 0), star: star }); }
  if (n > 0) fxOn();
 }

 /* ---------- look ---------- */
 const P = '#panel:is([data-scr="win601"],[data-scr="pass17"])';
 const css = D.createElement('style');
 css.textContent = `
 ${P}{background:radial-gradient(ellipse 75% 70% at 50% 62%,#43238a 0%,#26185e 38%,#120f33 72%,#080914 100%)}
 ${P} .hd .tt{color:#fff;text-shadow:0 2px 0 #000,0 0 12px #a56bff}
 ${P} button{position:relative;overflow:hidden;flex-shrink:0;box-shadow:0 3px 0 #000,0 5px 10px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.18);transform-origin:50% 60%}
 ${P} button:active{filter:none}
 ${P} button[data-dn]{transform:scale(1.04,.86) translateY(2px);box-shadow:0 1px 0 #000,inset 0 2px 0 rgba(0,0,0,.18)}
 ${P} .notch18{background:linear-gradient(90deg,#2a1760,#1a1244 60%,#241457);border-color:#ffcc33;box-shadow:0 0 14px rgba(165,107,255,.35),inset 0 0 0 1px rgba(255,255,255,.08)}
 ${P} .notch18 b{display:inline-block;text-shadow:0 1px 0 #000}
 ${P} .nb18{position:relative;overflow:hidden}
 ${P} .nb18 i.on{background:linear-gradient(#d8ffd0 0 2px,#5df06a 2px 60%,#23b54a);border-color:#b8ffb0;box-shadow:0 0 6px rgba(93,240,106,.6)}
 ${P} .hd .st img.v40lic,${P} .notch18 small img.v40lic{width:13px!important;height:13px!important;margin:0 1px!important;vertical-align:-3px!important}
 ${P} .pass17{position:relative;background:none!important;border-color:#6b45c9;box-shadow:inset 0 0 26px rgba(12,6,40,.9)}
 #snow742{position:absolute;overflow:hidden;pointer-events:none;z-index:0;background:linear-gradient(180deg,#43278c,#2a1b6c 45%,#191248)}
 #snow742 i{position:absolute;left:0;top:-38px;width:100%;height:calc(100% + 76px);background:radial-gradient(#fff 1px,transparent 1.5px) 0 0/46px 38px,radial-gradient(rgba(214,190,255,.75) 1px,transparent 1.5px) 21px 17px/46px 38px;opacity:.5;animation:snow742 7s linear infinite;will-change:transform}
 ${P}[data-scr="pass17"] #snow742 i{background:radial-gradient(#ffd23a 1px,transparent 1.5px) 0 0/62px 38px,radial-gradient(rgba(143,227,240,.8) 1px,transparent 1.5px) 31px 19px/62px 38px;opacity:.38;animation-direction:reverse;animation-duration:9s}
 @keyframes snow742{to{transform:translateY(38px)}}
 ${P} .bt17{z-index:1;opacity:1;overflow:visible;border-width:2px;background:linear-gradient(#2c2660,#191543);border-color:#6f66a8;box-shadow:0 3px 0 #0a0820,0 6px 10px rgba(0,0,0,.35);transform-origin:50% 80%}
 ${P} .bt17 i{color:#cfc4ff}
 ${P} .bt17.r1{background:linear-gradient(#23489c,#172459);border-color:#4f9bff;box-shadow:0 3px 0 #0a0820,0 0 10px rgba(79,155,255,.45)}
 ${P} .bt17.r2{background:linear-gradient(#7a4a12,#4a1f6e);border-color:#ffcc33;box-shadow:0 3px 0 #0a0820,0 0 14px rgba(255,204,51,.55)}
 ${P} .bt17.r2.lg23{background:linear-gradient(#fff0b8,#e6bd55);border-color:#ffe27a}
 ${P} .bt17:not(.got):not(.open) img{filter:brightness(.72) saturate(.8)}
 ${P} .bt17:not(.got):not(.open) em{color:#8d85b8}
 ${P} .bt17.open:not(.got) em{color:#ffd23a}
 ${P} .bt17.got{background:linear-gradient(#1f7a5a,#123f4c);border-color:#7dff7a}
 ${P} .bt17.got.r1{background:linear-gradient(#2a6bd0,#174a72);border-color:#7dff7a}
 ${P} .bt17.got.r2{background:linear-gradient(#c98a1e,#6b2f9c);border-color:#ffe27a}
 ${P} .bt17.got.r2.lg23{background:linear-gradient(#fff6cf,#f0c95e)}
 ${P} .bt17 .sh742{position:absolute;inset:0;overflow:hidden;border-radius:2px;pointer-events:none;z-index:2}
 ${P} .bt17 .sh742::after,.sw742{content:"";position:absolute;top:-20%;bottom:-20%;left:-60%;width:38%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.6) 45%,rgba(255,255,255,.12) 60%,transparent);transform:translateX(0) skewX(-14deg);pointer-events:none}
 ${P} .bt17[data-vis] .sh742::after{animation:sh742 5.5s ease-in-out infinite;animation-delay:var(--sd,0s)}
 @keyframes sh742{0%,72%{transform:translateX(0) skewX(-14deg)}100%{transform:translateX(560%) skewX(-14deg)}}
 ${P} .bt17 .ry742{position:absolute;inset:0;overflow:hidden;border-radius:2px;pointer-events:none;z-index:-1}
 ${P} .bt17 .ry742::before,.rays742{content:"";position:absolute;left:50%;top:45%;width:170px;height:170px;margin:-85px 0 0 -85px;background:repeating-conic-gradient(rgba(255,226,122,.34) 0 14deg,transparent 14deg 36deg)}
 ${P} .bt17[data-vis] .ry742::before{animation:ry742 16s linear infinite}
 @keyframes ry742{to{transform:rotate(360deg)}}
 ${P} .bt17.new742{border-color:#fff;animation:nw742 1s ease-in-out infinite}
 ${P} .bt17.new742 em{align-self:stretch;margin:0 4px;padding:2px 0;color:#0b1a20!important;background:#7dff7a;border-radius:2px;box-shadow:0 2px 0 #000;font-size:8px;font-weight:bold}
 @keyframes nw742{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
 ${P} .w601lights{opacity:.95}
 ${P} button.y.can742{animation:can742 1.3s ease-in-out infinite}
 @keyframes can742{0%,100%{transform:scale(1);box-shadow:0 3px 0 #000,0 0 6px rgba(255,210,58,.5),inset 0 2px 0 rgba(255,255,255,.45)}50%{transform:scale(1.06);box-shadow:0 3px 0 #000,0 0 18px rgba(255,210,58,.95),inset 0 2px 0 rgba(255,255,255,.45)}}
 .sw742{animation:sw742 4.6s ease-in-out infinite}
 @keyframes sw742{0%,70%{transform:translateX(0) skewX(-14deg)}100%{transform:translateX(520%) skewX(-14deg)}}
 #rw742{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 50%,rgba(58,30,120,.86),rgba(6,5,18,.92));cursor:pointer;font:bold 11px/1.25 ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;text-align:center;overflow:hidden}
 #rw742 .rays742{width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;top:50%;animation:ry742 22s linear infinite;-webkit-mask:radial-gradient(circle,#000 0,transparent 46%);mask:radial-gradient(circle,#000 0,transparent 46%)}
 #rw742.q0 .rays742{background:repeating-conic-gradient(rgba(143,227,240,.24) 0 12deg,transparent 12deg 30deg)}#rw742.q1 .rays742{background:repeating-conic-gradient(rgba(79,155,255,.38) 0 12deg,transparent 12deg 30deg)}
 #rw742 .cd{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:190px;padding:14px 22px 12px;border:3px solid #8fe3f0;border-radius:6px;background:linear-gradient(#35297a,#1b1547);box-shadow:0 0 0 2px #000,0 6px 0 #000,0 0 34px rgba(143,227,240,.45);color:#fff}
 #rw742.q1 .cd{border-color:#4f9bff;box-shadow:0 0 0 2px #000,0 6px 0 #000,0 0 38px rgba(79,155,255,.7)}#rw742.q2 .cd{border-color:#ffcc33;background:linear-gradient(#6a3a9c,#2a1552);box-shadow:0 0 0 2px #000,0 6px 0 #000,0 0 46px rgba(255,204,51,.75)}
 #rw742 .cd img{height:min(120px,30vh);image-rendering:pixelated;filter:drop-shadow(0 4px 0 rgba(0,0,0,.5))}
 #rw742 .cd b{font-size:15px;text-shadow:0 2px 0 #000}#rw742 .cd u{text-decoration:none;padding:2px 9px;color:#0b1a20;background:#c9d1d9;box-shadow:0 2px 0 #000}#rw742.q1 .cd u{background:#5fa6ff}#rw742.q2 .cd u{background:#ffcc33}
 #rw742 .cd small{color:#cfc4ff;font-size:9px}
 @media (prefers-reduced-motion:reduce){${P} *,${P} *::before,${P} *::after,#rw742 *,#snow742 i{animation:none!important}}`;
 D.head.appendChild(css);

 /* ---------- levels reached but not opened yet ---------- */
 const KEY = 'pop742';
 const STS = (() => { let o = null; try { o = LS.get(KEY, null); } catch (e) {} return o && typeof o === 'object' ? o : {}; })();
 const save = () => { try { LS.set(KEY, STS); } catch (e) {} };
 function stOf(p) { const w = p.st(); let o = STS[p.k]; if (!o || !Array.isArray(o.un)) { if (!w) return null; o = STS[p.k] = { got: w.owned ? w.got | 0 : 0, un: [], lv: w.stars | 0, n: (w.notch | 0) % 5 }; save(); } return o; }   // levels opened before this update are not asked for again
 function track() { for (const k in PASSES) { const p = PASSES[k], w = p.st(), st = stOf(p); if (!w || !st || !w.owned) continue; const g = w.got | 0; if (g > st.got) { for (let i = st.got; i < g; i++) st.un.push(i); st.got = g; save(); } else if (g < st.got) { st.got = g; st.un = st.un.filter(i => i < g); save(); } } }

 const an = (el, k, o) => { try { return el && el.animate && !calm() ? el.animate(k, o) : null; } catch (e) { return null; } };
 const BOUNCE = 'cubic-bezier(.3,1.6,.5,1)';
 let io = null, wasOwned = null, shownFor = '';

 function decorate() {
  if (!here()) { shownFor = ''; const s = D.getElementById('snow742'); if (s) s.remove(); return; }
  const p = cur(), list = D.getElementById(p.list); if (!list || list.dataset.p742) return; list.dataset.p742 = 1;
  const fresh = shownFor !== p.k, w = p.st() || {}; track(); const st = stOf(p); if (!st) return; if (fresh) wasOwned = !!w.owned; shownFor = p.k;
  const tiles = [...list.querySelectorAll('.bt17')], first = Math.max(0, Math.min(w.stars | 0, tiles.length) - 3);
  // snow sits behind the tiles and does not scroll with them
  const snow = D.createElement('div'); snow.id = 'snow742'; snow.innerHTML = '<i></i>'; panel.insertBefore(snow, list);
  const fitSnow = () => { snow.style.left = list.offsetLeft + 1 + 'px'; snow.style.top = list.offsetTop + 1 + 'px'; snow.style.width = list.clientWidth + 'px'; snow.style.height = list.clientHeight + 'px'; }; fitSnow(); requestAnimationFrame(fitSnow);
  if (io) io.disconnect();
  io = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) e.target.dataset.vis = 1; else delete e.target.dataset.vis; }, { root: list });
  tiles.forEach((el, i) => {
   const r2 = el.classList.contains('r2'), r1 = el.classList.contains('r1'), got = el.classList.contains('got');
   if (r2 || r1) { const s = D.createElement('span'); s.className = 'sh742'; el.appendChild(s); el.style.setProperty('--sd', (i % 7) * .45 + 's'); io.observe(el); }
   if (r2) { const y = D.createElement('span'); y.className = 'ry742'; el.appendChild(y); }
   if (got && st.un.includes(i)) { el.classList.add('new742'); const em = el.querySelector('em'); if (em) em.textContent = 'CLAIM'; }
   if (fresh && i >= first && i < first + 13) an(el, [{ transform: 'translateY(26px) scale(.7)', opacity: 0 }, { transform: 'translateY(-4px) scale(1.06)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], { duration: 340, delay: 60 + (i - first) * 34, easing: 'ease-out', fill: 'backwards' });
  });
  const tagW = panel.querySelector('.w601only'); if (tagW && w.owned) tagW.textContent = 'ANY MODE';
  const buy = panel.querySelector('[data-a="' + p.buy + '"]');
  if (buy) { let c = 0; try { c = V17.ST().chinos | 0; } catch (e) {} const s = D.createElement('span'); s.className = 'sw742'; buy.appendChild(s); if (c >= p.price()) buy.classList.add('can742'); }
  if (wasOwned === false && w.owned) { S.claim(2); burst(innerWidth / 2, innerHeight * .55, 2, 80, 1); an(list, [{ filter: 'brightness(2.2)' }, { filter: 'brightness(1)' }], { duration: 500 }); }
  wasOwned = !!w.owned;
  if (fresh) {
   LOG.open++; S.whoosh();
   an(panel.querySelector('.hd'), [{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
   an(panel.querySelector('.notch18'), [{ transform: 'scaleX(.9)', opacity: 0 }, { transform: 'scaleX(1.015)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 60, fill: 'backwards', easing: 'ease-out' });
   an(list, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
   bar(w, tiles, st, p.max());
  }
 }
 // the LETTY bar runs from where you last saw it to where it is now
 function bar(w, tiles, st, mx) {
  const lv = Math.min(mx, w.stars | 0), n = lv >= mx ? 5 : (w.notch | 0) % 5, from = Math.min(st.lv | 0, lv), up = lv > from, no = [...panel.querySelectorAll('.nb18 i')], b = panel.querySelector('.notch18 b');
  if (!calm()) no.slice(0, n).forEach((el, i) => { if (!up && i < (st.n | 0)) return; an(el, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.5)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 320 + i * 110, fill: 'backwards' }); setTimeout(() => { if (here()) S.tick(i); }, 330 + i * 110); });
  if (n && !calm()) { const nb = panel.querySelector('.nb18'); if (nb) { const s = D.createElement('span'); s.className = 'sw742'; nb.appendChild(s); } }
  if (up && b) { const T0 = performance.now(), dur = Math.min(900, 260 + (lv - from) * 60); const f = now => { if (!b.isConnected) return; const k = calm() ? 1 : Math.min(1, (now - T0) / dur); b.textContent = 'LEVEL ' + Math.round(from + (lv - from) * k) + ' / ' + mx; if (k < 1) requestAnimationFrame(f); else an(b, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 300, easing: BOUNCE }); }; requestAnimationFrame(f); }
  // the levels you just reached open one after the other
  st.un.filter(i => i >= from).slice(-4).forEach((i, k) => setTimeout(() => { const el = tiles[i]; if (!el || !el.isConnected) return; S.unlock(); an(el, [{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.22) rotate(-3deg)', filter: 'brightness(2.4)', offset: .35 }, { transform: 'scale(.95)', filter: 'brightness(1.2)', offset: .7 }, { transform: 'scale(1)', filter: 'brightness(1)' }], { duration: 420 }); const q = el.getBoundingClientRect(); if (q.right > 0 && q.left < innerWidth) burst(q.left + q.width / 2, q.top + q.height / 2, rarOf(el), 12); }, 620 + k * 260));
  st.lv = lv; st.n = n; save();
 }
 const rarOf = el => el.classList.contains('r2') || el.classList.contains('lg23') ? 2 : el.classList.contains('r1') ? 1 : 0;

 /* ---------- CLAIM ---------- */
 function claim(el, i) {
  if (el.dataset.cl) return; el.dataset.cl = 1; LOG.claims++;
  const st = stOf(cur()); st.un = st.un.filter(x => x !== i); save();
  const r = rarOf(el), img = el.querySelector('img'), name = (el.querySelector('small') || {}).textContent || '', q = el.getBoundingClientRect(), src = img ? img.src : '', ty = (el.querySelector('.ty602') || {}).textContent || '';
  S.pop(); el.classList.remove('new742'); const em = el.querySelector('em'); if (em) em.textContent = 'GOT IT';
  burst(q.left + q.width / 2, q.top + q.height / 2, r, 26);
  const go = () => reward(r, src, name, ty, q); const a = an(el, [{ transform: 'perspective(400px) rotateY(0) scale(1)' }, { transform: 'perspective(400px) rotateY(180deg) scale(1.14)' }, { transform: 'perspective(400px) rotateY(360deg) scale(1)' }], { duration: 380, easing: 'ease-in-out' });
  setTimeout(go, a ? 250 : 0);
 }
 function reward(r, src, name, ty, q) {
  const o = D.getElementById('rw742'); if (o) o.remove();
  const m = D.createElement('div'); m.id = 'rw742'; m.className = 'q' + r;
  m.innerHTML = '<div class="rays742"></div><div class="cd"><u></u><img alt=""><b></b><small>TAP TO CONTINUE</small></div>';
  m.querySelector('u').textContent = ['COMMON', 'RARE', 'LEGENDARY'][r] + (ty ? ' ' + ty : ''); m.querySelector('img').src = src; m.querySelector('b').textContent = name;
  D.body.appendChild(m); S.claim(r);
  const cd = m.querySelector('.cd'), dx = q.left + q.width / 2 - innerWidth / 2, dy = q.top + q.height / 2 - innerHeight / 2;
  an(m, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  an(cd, [{ transform: `translate(${dx}px,${dy}px) scale(.25)` }, { transform: 'scale(1.12)', offset: .62 }, { transform: 'scale(.97)', offset: .82 }, { transform: 'none' }], { duration: 430, easing: 'ease-out' });
  setTimeout(() => { if (m.isConnected) { const c = cd.getBoundingClientRect(), n = [14, 22, 38][r]; burst(c.left, c.top + c.height * .4, r, n, 1); burst(c.right, c.top + c.height * .4, r, n, 1); } }, 240);
  const t0 = performance.now(); m.addEventListener('click', () => { if (performance.now() - t0 < 260 || m.dataset.x) return; m.dataset.x = 1; S.shut(); const a = an(m, [{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'forwards' }); an(cd, [{ transform: 'none' }, { transform: 'scale(.8)' }], { duration: 130, fill: 'forwards' }); setTimeout(() => m.remove(), a ? 125 : 0); });
 }
 Wn.addEventListener('click', e => {
  try { const el = here() && e.target && e.target.closest && e.target.closest('.pass17 .bt17.new742'); if (!el) return; e.preventDefault(); e.stopImmediatePropagation(); try { audioInit(); } catch (x) {} claim(el, [...el.parentNode.querySelectorAll('.bt17')].indexOf(el)); } catch (x) { fail('claim', x); }
 }, true);

 /* ---------- press: squash, then bounce back ---------- */
 let dn = null;
 D.addEventListener('pointerdown', e => { const b = here() && e.target && e.target.closest && e.target.closest('#panel button,#panel .pass17 .bt17'); if (!b) return; dn = b; if (b.tagName === 'BUTTON') b.dataset.dn = 1; else an(b, [{ transform: 'scale(1)' }, { transform: 'scale(.94)' }], { duration: 70 }); }, true);
 const upP = () => { const b = dn; dn = null; if (!b) return; delete b.dataset.dn; if (b.isConnected) an(b, [{ transform: 'scale(1.04,.86)' }, { transform: 'scale(.96,1.1)', offset: .4 }, { transform: 'scale(1.03,.97)', offset: .7 }, { transform: 'none' }], { duration: 260 }); };
 D.addEventListener('pointerup', upP, true); D.addEventListener('pointercancel', upP, true);

 /* ---------- previews pop in, fade out (pass screen only) ---------- */
 new MutationObserver(M => {
  if (!here()) return;
  for (const m of M) {
   for (const n of m.addedNodes) if (n.nodeType === 1 && /(^| )(pv602|cp600)( |$)/.test(n.className) && !n.dataset.g742) { S.whoosh(); an(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 }); const b = n.querySelector('.bx') || n.firstElementChild; an(b, [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .6 }, { transform: 'scale(.98)', offset: .82 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-out' }); }
   for (const n of m.removedNodes) if (n.nodeType === 1 && /(^| )(pv602|cp600)( |$)/.test(n.className) && !n.dataset.g742 && !calm()) { const g = n.cloneNode(true); g.dataset.g742 = 1; g.style.pointerEvents = 'none'; n.querySelectorAll('canvas').forEach((c, i) => { const d = g.querySelectorAll('canvas')[i]; try { d.getContext('2d').drawImage(c, 0, 0); } catch (e) {} }); D.body.appendChild(g); S.shut(); an(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'forwards' }); setTimeout(() => g.remove(), 120); }
  }
 }).observe(D.body, { childList: true });
 new MutationObserver(() => { try { decorate(); } catch (e) { fail('decorate', e); } }).observe(panel, { childList: true, attributes: true, attributeFilter: ['data-scr'] });
 Wn.addEventListener('resize', () => { const s = D.getElementById('snow742'), l = here() && D.getElementById(cur().list); if (s && l) { s.style.left = l.offsetLeft + 1 + 'px'; s.style.top = l.offsetTop + 1 + 'px'; s.style.width = l.clientWidth + 'px'; s.style.height = l.clientHeight + 'px'; } });
 try { track(); } catch (e) { fail('track', e); }
 Wn.POP742 = { LOG: LOG, S: S, burst: burst, st: STS, PASSES: PASSES, bits: () => bits.length, decorate: decorate };
})();
