/* v746look.js - BAGGA LAX: THE PASS LOOK ON EVERY SCREEN (Charlie approved it, Dec 24).
 * Same screens, same buttons, same places. What changes: purple glow backgrounds instead of flat black / dark green, buttons with
 * light and depth that squash and bounce, titles that glow, rows and cards that pop in when a screen opens, small sounds,
 * pop-ups that bounce. Buttons drawn on the game picture (lobby, online, pick a team, pause, final) get the same bounce: a copy of
 * the button springs up over it when you press. Off while the ball is in play. Kill switch: window.__rl_no746look */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.LOOK746) return;
 const off = () => !!(Wn.__rl_no746look || Wn.__rl_v124gb);
 if (off()) return;
 const LOG = { err: 0, lastErr: null, open: 0, pops: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v746look', w, e); } catch (x) {} };
 const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
 const an = (el, k, o) => { try { return el && el.animate && !calm() ? el.animate(k, o) : null; } catch (e) { return null; } };
 const t = (...a) => { try { if (typeof tone === 'function') tone(...a); } catch (e) {} };
 const S = { open() { t(180, .14, 'sine', .055, 0, 480); t(420, .09, 'triangle', .02, .05, 460); }, pop() { t(360, .06, 'triangle', .06, 0, 380); } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const panel = D.getElementById('panel'); if (!panel) return;
 const OWN = ['win601', 'pass17', 'pack17', 'mas661pk'];                       // already in the new look
 const PLAY = ['timeout', 'penalty', 'pmSave', 'plays', 'playbook', 'coachPick', 'pb29'];   // open over a game: keep the field showing through
 const P = '#panel[data-lk]', GAME = () => { try { return typeof game !== 'undefined' && !!game && !game.over && (GAME_SCREENS.includes(SCR()) || PLAY.includes(SCR())); } catch (e) { return false; } };

 const css = D.createElement('style');
 css.textContent = `
 ${P}{background:radial-gradient(ellipse 80% 75% at 50% 58%,#3d2180 0%,#241759 40%,#120f33 74%,#080914 100%)}
 #panel[data-lk="g"]{background:radial-gradient(ellipse 80% 75% at 50% 58%,rgba(61,33,128,.86),rgba(18,15,51,.92) 74%,rgba(8,9,20,.95))}
 ${P} .hd .tt{text-shadow:0 2px 0 #000,0 0 12px #a56bff}
 ${P} button{box-shadow:0 3px 0 #000,0 4px 8px rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.38),inset 0 -3px 0 rgba(0,0,0,.16);transition:transform .13s cubic-bezier(.3,1.7,.5,1)}
 ${P} button.d{background:#2f2663;color:#d9ceff}
 ${P} button:active{filter:none;transform:scale(1.04,.88) translateY(2px)}
 ${P} button.on{box-shadow:0 3px 0 #000,0 0 14px rgba(255,225,77,.55),inset 0 2px 0 rgba(255,255,255,.6)}
 .pop17 .pbox17,#pop644 .b,#og680pop>div,#pop643>div{border-radius:6px}
 .pop17{background:radial-gradient(ellipse at 50% 50%,rgba(58,30,120,.8),rgba(6,5,18,.9))!important}
 .pop17 .pbox17{background:linear-gradient(#35297a,#1b1547)!important;border-color:#b48cff!important;box-shadow:0 0 0 2px #000,0 6px 0 #000,0 0 34px rgba(165,107,255,.5)!important}
 #og680pop{background:radial-gradient(ellipse at 50% 50%,rgba(58,30,120,.74),rgba(6,5,18,.86))!important}
 #og680pop>div{background:linear-gradient(#35297a,#1b1547)!important}
 #og680pop button,.pop17 button{border-radius:4px;transition:transform .13s cubic-bezier(.3,1.7,.5,1)}
 #og680pop button:active,.pop17 button:active{transform:scale(1.04,.88) translateY(2px)}
 .cp746{position:fixed;pointer-events:none;z-index:50;image-rendering:pixelated}
 @media (prefers-reduced-motion:reduce){${P} button{transition:none}}`;
 D.head.appendChild(css);

 /* ---------- panels: mark, then pop the rows in once per opening ---------- */
 let last = '';
 function mark() {
  const s = panel.dataset.scr || '', show = panel.style.display !== 'none';
  if (!show || !s || OWN.includes(s)) { delete panel.dataset.lk; last = show ? s : ''; return; }
  const g = PLAY.includes(s) && GAME(), v = g ? 'g' : 'm'; if (panel.dataset.lk !== v) panel.dataset.lk = v;
  if (s === last) return; last = s; LOG.open++; if (g) return;
  S.open(); an(panel.querySelector('.hd'), [{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
  const H = innerHeight, box = panel.querySelector('.scroll,.grid17,.pack17'), L = (box ? [...box.children] : [...panel.children].filter(e => !e.classList.contains('hd'))).slice(0, 40); let i = 0;
  const flat = L.length === 1 && L[0].children.length > 1 ? [...L[0].children].slice(0, 40) : L;
  for (const e of flat) { if (i > 13) break; if (e.tagName === 'TR' || e.tagName === 'STYLE' || e.tagName === 'SCRIPT') continue; const r = e.getBoundingClientRect(); if (!r.height || r.top > H || r.bottom < 0) continue; an(e, [{ translate: '0 22px', scale: '.96', opacity: 0 }, { translate: '0 -3px', scale: '1.012', opacity: 1, offset: .7 }, { translate: '0 0', scale: '1', opacity: 1 }], { duration: 270, delay: 30 + i * 28, fill: 'backwards', easing: 'ease-out' }); i++; }
 }
 new MutationObserver(() => { try { mark(); } catch (e) { fail('mark', e); } }).observe(panel, { childList: true, attributes: true, attributeFilter: ['data-scr', 'style'] });
 // pop-ups bounce in
 const POP = /(^| )(pop17|adv610|x610pop)( |$)/;
 const bounce = n => { const b = n.querySelector('.pbox17,.bx') || n.firstElementChild; an(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 }); an(b, [{ transform: 'scale(.7)' }, { transform: 'scale(1.06)', offset: .6 }, { transform: 'scale(.985)', offset: .82 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); S.pop(); LOG.pops++; };
 let popN = null, og = false;
 new MutationObserver(M => { try { for (const m of M) for (const n of m.addedNodes) if (n.nodeType === 1 && (POP.test(n.className || '') || n.id === 'pop644')) bounce(n); } catch (e) { fail('pop', e); } }).observe(D.body, { childList: true });
 new MutationObserver(() => { try { const n = panel.querySelector('.pop17'), k = n ? n.textContent.slice(0, 60) : null; if (n && k !== popN) bounce(n); popN = k; } catch (e) { fail('pop2', e); } }).observe(panel, { childList: true });
 setInterval(() => { const e = D.getElementById('og680pop'), o = !!e && e.style.display !== 'none'; if (o && !og && e.firstElementChild) { an(e.firstElementChild, [{ transform: 'scale(.7)' }, { transform: 'scale(1.06)', offset: .6 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' }); S.pop(); } og = o; }, 90);

 /* ---------- the canvas screens: purple stripes with a soft glow, and a quick rise when the screen changes ---------- */
 let glow = null, gk = '';
 function stripes(dark) {
  const k = W + 'x' + H; if (!glow || gk !== k) {
   gk = k; glow = D.createElement('canvas'); glow.width = Math.ceil(W / 2); glow.height = Math.ceil(H / 2); const x = glow.getContext('2d'), w = glow.width, h = glow.height, G = x.createRadialGradient(w / 2, h * .58, 4, w / 2, h * .58, w * .62);
   G.addColorStop(0, '#45268f'); G.addColorStop(.42, '#281a64'); G.addColorStop(.78, '#141038'); G.addColorStop(1, '#0a0a1c'); x.fillStyle = G; x.fillRect(0, 0, w, h);
   x.globalAlpha = .055; x.fillStyle = '#c9a6ff'; for (let i = -h; i < w; i += 26) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.lineTo(i + h + 12, 0); x.lineTo(i + 12, h); x.fill(); }
  }
  g.save(); g.imageSmoothingEnabled = true; g.drawImage(glow, 0, 0, W, H); g.restore(); if (dark) rect(0, 0, W, H, 'rgba(0,0,0,.16)');
 }
 const b0 = Wn.bgStripes; if (typeof b0 === 'function') Wn.bgStripes = function () { if (off() || GAME()) return b0.apply(this, arguments); try { return stripes.apply(this, arguments); } catch (e) { fail('bg', e); return b0.apply(this, arguments); } };
 const stage = D.getElementById('stage'); let ls = SCR();
 const RISE = ['online', 'onJoin', 'onLobby', 'pickTeam', 'pickOpp', 'matchup', 'help', 'gear17', 'season', 'menu'];
 (function tick() { requestAnimationFrame(tick); const s = SCR(); if (s === ls) return; const f = ls; ls = s; if (off() || !RISE.includes(s) || !RISE.includes(f)) return; an(D.getElementById('game'), [{ transform: 'scale(.975)', opacity: .35 }, { transform: 'scale(1.006)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 210, easing: 'ease-out' }); if (s !== 'menu') S.open(); })();

 /* ---------- pressing a button drawn on the picture ---------- */
 const cv = D.getElementById('game');
 D.addEventListener('pointerdown', e => {
  try {
   if (off() || calm() || GAME()) return; const b = e.target && e.target.closest && e.target.closest('button.hb'); if (!b || !cv) return;
   const r = b.getBoundingClientRect(), c = cv.getBoundingClientRect(); if (r.width < 14 || r.height < 9 || r.width > c.width * .8 || r.height > c.height * .6) return;
   const kx = cv.width / c.width, ky = cv.height / c.height, pad = 2, w = r.width + pad * 2, h = r.height + pad * 2 + 2, m = D.createElement('canvas'); m.className = 'cp746'; m.width = Math.round(w * kx); m.height = Math.round(h * ky); m.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${w}px;height:${h}px`;
   m.getContext('2d').drawImage(cv, Math.round((r.left - pad - c.left) * kx), Math.round((r.top - pad - c.top) * ky), m.width, m.height, 0, 0, m.width, m.height); D.body.appendChild(m);
   const a = an(m, [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(1.03,.9) translateY(2px)', filter: 'brightness(1.25)', offset: .25 }, { transform: 'scale(1.06,1.1)', filter: 'brightness(1.12)', offset: .6 }, { transform: 'none', filter: 'brightness(1)' }], { duration: 230, easing: 'ease-out' }); setTimeout(() => m.remove(), a ? 230 : 0); LOG.pops++;
  } catch (x) { fail('press', x); }
 }, true);
 Wn.LOOK746 = { LOG: LOG };
})();
