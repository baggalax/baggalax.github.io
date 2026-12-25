/* v745set.js - BAGGA LAX: THE NEW SETTINGS PAGE (Charlie, Dec 24: the old one was bland and hard to navigate).
 * Four big tabs on the left (GAME, CONTROLS, SOUND, YOU), one setting per row with a plain title, a short line that says what
 * it does and a switch / picker, purple look with bounce and sounds. Menu settings AND the pause menu's settings.
 * Nothing is re-implemented: the old page still draws underneath and every row presses ITS button (uiSpecs label -> fn), so
 * each add-on's setting keeps working. A button this file doesn't know lands in the right tab under MORE, never lost.
 * The keyboard / controller key page and the button layout editor are still their own screens, opened from CONTROLS.
 * Kill switch: window.__rl_no745set (= the old page). */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SET745) return;
 const off = () => !!(Wn.__rl_no745set || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, open: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v745set', w, e); } catch (x) {} };
 const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
 const an = (el, k, o) => { try { return el && el.animate && !calm() ? el.animate(k, o) : null; } catch (e) { return null; } };
 const t = (...a) => { try { if (typeof tone === 'function') tone(...a); } catch (e) {} };
 const S = { open() { t(180, .16, 'sine', .07, 0, 520); t(420, .1, 'triangle', .025, .05, 500); }, tab() { t(380, .07, 'triangle', .09, 0, 420); }, on() { t(523, .06, 'square', .04); t(784, .09, 'triangle', .07, .05); }, off() { t(520, .08, 'triangle', .06, 0, -260); }, pick(i) { t(440 + i * 70, .06, 'square', .04); } };
 const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const ctl = () => Wn.V468CTL && V468CTL.st;

 /* ---------- little pixel icons ---------- */
 const IC = {
  game: ['...cccc...', '..cwwwwc..', '.cwwkkwwc.', 'cwwk..kwwc', 'cwk....kwc', 'cwk.kk.kwc', 'cwwk..kwwc', '.cwwkkwwc.', '..cwwwwc..', '...cccc...'],
  ctl: ['..........', '.pppppppp.', 'ppwppppypp', 'pwwwppypyp', 'ppwppppypp', 'pppppppppp', 'pppp..pppp', 'ppp....ppp', '.p......p.', '..........'],
  snd: ['.....g....', '....gg..g.', '...ggg...g', 'gggggg.g.g', 'gggggg..gg', 'gggggg..gg', 'gggggg.g.g', '...ggg...g', '....gg..g.', '.....g....'],
  you: ['...oooo...', '..oooooo..', '..okooko..', '..oooooo..', '...oooo...', '....oo....', '..bbbbbb..', '.bbbbbbbb.', '.bbbbbbbb.', '.bbbbbbbb.']
 }, PAL = { c: '#5dfff0', w: '#ffffff', k: '#170f3a', p: '#b48cff', y: '#ffcc33', g: '#7dff7a', o: '#ffc08a', b: '#ff8a5a' };
 const icon = k => { const c = D.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); IC[k].forEach((r, j) => [...r].forEach((q, i) => { if (PAL[q]) { x.fillStyle = PAL[q]; x.fillRect(i * 4, j * 4, 4, 4); } })); return c.toDataURL(); };
 const TABS = [['game', 'GAME'], ['ctl', 'CONTROLS'], ['snd', 'SOUND'], ['you', 'YOU']], ICU = {}; for (const [k] of TABS) ICU[k] = k === 'you' ? 'pack743/you.webp?v=17450' : icon(k);   // YOU = the real player sprite, helmet off

 const css = D.createElement('style');
 css.textContent = `
 #set745{position:fixed;inset:0;z-index:58;display:flex;flex-direction:column;background:radial-gradient(ellipse 80% 75% at 50% 60%,#4a2799 0%,#2a1a68 42%,#130f36 78%,#090a18 100%);color:#fff;font:bold 12px/1.25 ui-monospace,Menlo,Consolas,monospace;padding:max(6px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));box-sizing:border-box;touch-action:manipulation;user-select:none;-webkit-user-select:none;overflow:hidden}
 #set745 *{box-sizing:border-box}
 #set745 button{font:inherit;border:0;border-radius:4px;cursor:pointer;color:#0b1a20;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .13s cubic-bezier(.3,1.7,.5,1)}
 #set745 button:active{transform:scale(1.04,.88) translateY(2px)}
 #set745 .top{display:flex;align-items:center;gap:12px;flex:0 0 auto;padding:2px 2px 8px}
 #set745 h1{margin:0;font-size:clamp(20px,6.4vh,34px);letter-spacing:2px;text-shadow:0 3px 0 #000,0 0 14px #a56bff;flex:1}
 #set745 .done{min-height:40px;padding:0 26px;font-size:16px;background:linear-gradient(#a8ff9c,#4fe05a);box-shadow:0 4px 0 #0b3a14,0 0 0 2px #06180a,inset 0 2px 0 rgba(255,255,255,.6)}
 #set745 .mid{flex:1;min-height:0;display:flex;gap:12px}
 #set745 .nav{flex:0 0 clamp(104px,17vw,176px);display:flex;flex-direction:column;gap:8px}
 #set745 .nav button{flex:1 1 0;max-height:86px;min-height:44px;display:flex;align-items:center;gap:9px;padding:4px 10px;background:linear-gradient(#3b2f80,#251d58);color:#cfc4ff;box-shadow:0 4px 0 #0c0826,0 0 0 2px #0c0826,inset 0 2px 0 rgba(255,255,255,.14);font-size:clamp(11px,1.75vw,15px);text-align:left}
 #set745 .nav img{width:clamp(20px,3.2vw,32px);height:auto;aspect-ratio:1;image-rendering:pixelated;filter:drop-shadow(0 2px 0 #0c0826)}
 #set745 .nav button[data-t="you"] img{image-rendering:auto;width:clamp(28px,4.4vw,44px);margin:-4px}
 #set745 .nav button.on{background:linear-gradient(#ffe27a,#ffc21f);color:#2a1552;box-shadow:0 4px 0 #6b4800,0 0 0 2px #0c0826,0 0 16px rgba(255,204,51,.55),inset 0 2px 0 rgba(255,255,255,.7)}
 #set745 .pg{flex:1;min-width:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:2px 6px 12px 2px;display:flex;flex-direction:column;gap:9px;touch-action:pan-y}
 #set745 .rw{flex:0 0 auto;background:linear-gradient(rgba(66,50,142,.92),rgba(38,29,90,.92));border:2px solid #6b56c4;border-radius:6px;box-shadow:0 3px 0 #0c0826;padding:9px 12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
 #set745 .rw .tx{flex:1 1 170px;min-width:0}#set745 .rw b{display:block;font-size:15px;letter-spacing:.5px;text-shadow:0 2px 0 #0c0826}#set745 .rw small{display:block;margin-top:2px;color:#c9bcff;font-size:11px;font-weight:bold}
 #set745 .rw small.hi{color:#ffe14d}
 #set745 .sw{flex:0 0 auto;position:relative;width:84px;height:38px;background:#1a1342!important;box-shadow:inset 0 3px 0 rgba(0,0,0,.5),0 0 0 2px #0c0826;transition:none}
 #set745 .sw i{position:absolute;top:3px;left:3px;width:34px;height:32px;border-radius:3px;background:linear-gradient(#cfd6de,#8b95a3);box-shadow:0 2px 0 rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.6);transition:left .18s cubic-bezier(.3,1.7,.5,1)}
 #set745 .sw span{position:absolute;top:0;bottom:0;right:9px;display:flex;align-items:center;color:#9b8fd0;font-size:13px}
 #set745 .sw.on{background:linear-gradient(#2f9e44,#5df06a)!important}#set745 .sw.on i{left:47px;background:linear-gradient(#ffffff,#d6ffe0)}#set745 .sw.on span{right:auto;left:11px;color:#06260e}
 #set745 .sg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;flex:1 1 100%}
 #set745 .sg button{min-height:42px;padding:4px 3px;background:#1a1342;color:#b7abef;box-shadow:0 3px 0 #0c0826,inset 0 0 0 2px #4b3d99;font-size:clamp(10px,1.65vw,15px);overflow:hidden;white-space:nowrap}
 #set745 .sg button.on{background:var(--c,#ffcc33);color:#160f36;box-shadow:0 3px 0 #0c0826,0 0 14px var(--c,#ffcc33),inset 0 2px 0 rgba(255,255,255,.65)}
 #set745 .sg button u{display:flex;gap:2px;justify-content:center;margin-top:4px;text-decoration:none}#set745 .sg button u i{width:5px;height:5px;background:currentColor;opacity:.25}#set745 .sg button u i.x{opacity:1}
 #set745 .bn{flex:0 0 auto;width:clamp(110px,20vw,190px);height:auto;border-radius:3px;box-shadow:0 0 0 2px #0c0826,0 3px 0 #0c0826}
 #set745 .go{flex:0 0 auto;min-height:40px;padding:0 16px;font-size:14px;background:linear-gradient(#8df4ff,#2cc4dc);box-shadow:0 3px 0 #0b4552,0 0 0 2px #0c0826,inset 0 2px 0 rgba(255,255,255,.65);max-width:100%}
 #set745 .go.y{background:linear-gradient(#ffe27a,#ffc21f);box-shadow:0 3px 0 #6b4800,0 0 0 2px #0c0826,inset 0 2px 0 rgba(255,255,255,.7)}
 #set745 .nt{flex:0 0 auto;color:#bfb2ff;font-size:11px;padding:0 4px}
 @media (max-height:340px){#set745 .rw{padding:6px 10px}#set745 .top{padding-bottom:5px}#set745 .done{min-height:34px}}
 @media (min-height:600px){#set745 .rw{padding:16px 18px}#set745 .rw b{font-size:19px}#set745 .rw small{font-size:14px}#set745 .sg button{min-height:54px}#set745 .pg{gap:13px}#set745 .nav{gap:12px}}
 @media (prefers-reduced-motion:reduce){#set745 *{transition:none!important}}`;
 D.head.appendChild(css);

 /* ---------- what the page underneath offers right now ---------- */
 let el = null, tab = 'game', sig = '', raw = null, inG = false;
 const specs = () => (typeof uiSpecs !== 'undefined' ? uiSpecs : []).filter(s => typeof s.fn === 'function');
 const find = re => specs().find(s => re.test(String(s.label || '')));
 const press = re => { const s = typeof re === 'function' ? re() : find(re); if (s) { s.fn(); return true; } return false; };
 const isMuted = () => { try { return !!muted; } catch (e) { return false; } };
 const KNOWN = /^(SQUID|FISH|BEGINNER|GROSS|NASTY|BAGGATWAAN|\d:\d\d|4 QUARTERS|2 HALVES|CHIRPS: |MUSIC: |REDEEM CODE|DONE|BACK TO |CONTROLS$|CHALLENGE NOTIFICATIONS|ONLINE ALERTS|QUICK GAME RULES|PRO PLAYERS|TIMEOUT|PAUSE$|AUTO |SHOOTER PRO|PASSER PRO|TAP ANYWHERE|HOLD ANYWHERE|EDIT BUTTON LAYOUT|ADD PASS BUTTON|RESUME|QUIT|SETTINGS|SOUND: |MUTE)/;
 const isOn = l => / ON$/.test(l) || /: ON\b/.test(l);
 const DC = ['#7dff7a', '#8fe3f0', '#ffd23a', '#ffb14d', '#ff8a5a', '#ff5a4a'];
 // one row = { k: key, ti, de, kind: sw|sg|go, ... }
 function rows() {
  const R = [], sp = specs(), names = typeof DIFF_NAMES !== 'undefined' ? DIFF_NAMES : [], lab = s => String(s.label || '');
  const sw = (ti, de, on, fn) => R.push({ kind: 'sw', ti, de, on: !!on, fn }), go = (ti, de, b, fn, y) => R.push({ kind: 'go', ti, de, b, fn, y });
  const spec = (re, ti, de) => { const s = sp.find(q => re.test(lab(q))); if (s) sw(ti, de, isOn(lab(s)), () => press(re)); };
  if (tab === 'game') {
   if (sp.some(s => lab(s) === names[0])) { let de = ''; try { de = diffInfo2403(SETTINGS.diff); } catch (e) {} R.push({ kind: 'sg', ti: 'DIFFICULTY', de, hi: 1, sel: SETTINGS.diff, o: names.map((n, i) => ({ l: n, c: DC[i], lv: i + 1 })), fn: i => press(() => find(new RegExp('^' + names[i] + '$'))) }); }
   if (find(/^1:00$/)) { const q = QLEN_OPTS.map(fmtClock); R.push({ kind: 'sg', ti: 'QUARTER LENGTH', de: 'HOW LONG THE GAME CLOCK RUNS EACH QUARTER', sel: QLEN_OPTS.indexOf(SETTINGS.qlen), o: q.map(l => ({ l })), fn: i => press(() => find(new RegExp('^' + q[i] + '$'))) }); }
   if (find(/^4 QUARTERS/)) R.push({ kind: 'sg', ti: 'PERIODS', de: SETTINGS.halves ? '2 HALVES OF ' + fmtClock(SETTINGS.qlen * 2) + ' - 2 TIMEOUTS A HALF' : '4 QUARTERS OF ' + fmtClock(SETTINGS.qlen) + ' - 2 TIMEOUTS A HALF', sel: SETTINGS.halves ? 1 : 0, o: [{ l: '4 QUARTERS' }, { l: '2 HALVES' }], fn: i => press(i ? /^2 HALVES/ : /^4 QUARTERS/) });
   if (find(/^QUICK GAME RULES/)) go('QUICK GAME RULES', 'PENALTIES, SUBS AND MORE FOR QUICK GAMES', 'CHANGE', () => press(/^QUICK GAME RULES/), 1);
   R.push({ kind: 'nt', ti: inG ? 'DIFFICULTY CHANGES NOW. CLOCK AND PERIODS START NEXT GAME.' : 'FOR QUICK GAMES AND SEASON GAMES. SAVES BY ITSELF.' });
  } else if (tab === 'snd') {
   sw('SOUND', 'EVERY SOUND IN THE GAME', !isMuted(), () => { muted = !muted; LS.set('muted', muted); if (!muted) { try { audioInit(); } catch (e) {} } });
   spec(/^MUSIC: /, 'MUSIC', 'PLAYS IN THE LOBBY AND MENUS'); spec(/^CHIRPS: /, 'CHIRPS', 'PLAYERS TALK TRASH IN GAMES');
   if (Wn.V17 && V17.autoChirp) sw('AUTO CHIRP', 'YOUR GUYS CHIRP ON THEIR OWN AFTER BIG PLAYS', V17.autoChirp(), () => V17.autoChirp(!V17.autoChirp()));
  } else if (tab === 'ctl') {
   const P = Wn.V472PASS && !Wn.__rl_no472pass ? V472PASS : null;
   if (P) { const m = P.mode(); R.push({ kind: 'sg', ti: 'PASSING', de: m === 'passer' ? 'TAP AND IT GOES TO THE GUY YOU ARE RUNNING AT' : 'TAP THE TEAMMATE YOU WANT TO PASS TO', hi: 1, sel: m === 'passer' ? 1 : 0, o: [{ l: 'SHOOTER PRO' }, { l: 'PASSER PRO' }], fn: i => P.setMode(i ? 'passer' : 'shooter') }); }
   if (find(/^EDIT BUTTON LAYOUT/)) go('BUTTON LAYOUT', 'DRAG YOUR BUTTONS ANYWHERE, PINCH TO RESIZE', 'EDIT', () => { raw = 'ed'; press(/^EDIT BUTTON LAYOUT/); }, 1);
   if (typeof SET171 !== 'undefined') sw('AUTO SWITCH', 'ON DEFENSE YOU SWITCH TO THE CLOSEST GUY BY ITSELF', SET171.autoSw, () => { SET171.autoSw = !SET171.autoSw; set171Save(); });
   if (Wn.V17 && V17.autoCelly) sw('AUTO CELLY', 'YOUR CELLY PLAYS BY ITSELF WHEN YOU SCORE', V17.autoCelly(), () => V17.autoCelly(!V17.autoCelly()));
   spec(/^TAP ANYWHERE/, 'TAP ANYWHERE TO CHECK', 'ON DEFENSE, TAP THE RIGHT SIDE = CHECK'); spec(/^HOLD ANYWHERE/, 'HOLD ANYWHERE TO HIT', 'ON DEFENSE, HOLD THE RIGHT SIDE = BIG HIT'); spec(/^ADD PASS BUTTON/, 'PASS BUTTON', 'ADDS A PASS BUTTON ON OFFENSE');
   const st = ctl(); if (st && st.open && st.tab !== 'none') go('KEYBOARD + CONTROLLER', 'SEE AND CHANGE EVERY KEY AND BUTTON', 'OPEN', () => { raw = 'keys'; }, 1);
  } else {
   const u = sp.find(s => s.x < 12 && s.y > 100 && !KNOWN.test(lab(s))); if (u) { const none = /^(TAP|CLICK) TO SET$/.test(lab(u)); go('USERNAME', none ? 'PICK THE NAME OTHER PLAYERS SEE' : lab(u), none ? 'SET' : 'CHANGE', () => press(() => specs().find(s => s.x < 12 && s.y > 100 && !KNOWN.test(String(s.label || '')))), 1); }
   if (!inG && Wn.NAME750 && !NAME750.off()) {   // Charlie, Dec 24: banner + name color here too (without PRO the button shows what PRO is)
    const nb = NAME750.load(), p = NAME750.pro(), nm = (L, k) => (L.find(q => q[0] === k) || ['', ''])[1]; go('BANNER + NAME COLOR', p ? nm(NAME750.BAN, nb.b) + ' BANNER, ' + nm(NAME750.COL, nb.c) + ' NAME' : 'PART OF BAGGA LAX PRO', p ? 'CHANGE' : 'SEE PRO', () => NAME750.open(), 1); if (p) R[R.length - 1].ban = [nb.b, nb.c];
   }
   if (find(/^REDEEM CODE/)) go('REDEEM CODE', 'GOT A CODE? TYPE IT IN FOR FREE STUFF', 'ENTER CODE', () => press(/^REDEEM CODE/));
   const a = find(/^(CHALLENGE NOTIFICATIONS|ONLINE ALERTS)/); if (a) go(lab(a), 'WHO CAN PING YOU TO PLAY', 'CHANGE', () => press(/^(CHALLENGE NOTIFICATIONS|ONLINE ALERTS)/));
   if (!u && !a && inG) R.push({ kind: 'nt', ti: 'USERNAME AND NOTIFICATIONS ARE IN SETTINGS FROM THE LOBBY.' });
  }
  if (tab === 'game' || tab === 'ctl' && ctl() && ctl().tab === 'none') for (const s of sp) {   // anything new an add-on puts there
   const l = lab(s); if (!l || KNOWN.test(l) || s.x < 12 && s.y > 100 && tab === 'game' || inG && s.y < 24 && s.w < 60) continue;
   const re = new RegExp('^' + l.replace(/: (ON|OFF).*$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (/: (ON|OFF)\b/.test(l)) sw(l.replace(/: (ON|OFF).*$/, ''), '', isOn(l), () => press(re)); else go(l, '', 'OPEN', () => press(re));
  }
  return R;
 }
 function html(R) {
  return R.map((r, i) => r.kind === 'nt' ? '<div class="nt">' + esc(r.ti) + '</div>' : '<div class="rw" data-i="' + i + '"><div class="tx"><b>' + esc(r.ti) + '</b>' + (r.de ? '<small' + (r.hi ? ' class="hi"' : '') + '>' + esc(r.de) + '</small>' : '') + '</div>' +
   (r.ban ? '<canvas class="bn" width="260" height="64"></canvas>' : '') + (r.kind === 'sw' ? '<button type="button" class="sw' + (r.on ? ' on' : '') + '" role="switch" aria-checked="' + r.on + '" aria-label="' + esc(r.ti) + '"><span>' + (r.on ? 'ON' : 'OFF') + '</span><i></i></button>'
    : r.kind === 'go' ? '<button type="button" class="go' + (r.y ? ' y' : '') + '">' + esc(r.b) + '</button>'
     : '<div class="sg">' + r.o.map((o, j) => '<button type="button" data-j="' + j + '" class="' + (j === r.sel ? 'on' : '') + '"' + (o.c ? ' style="--c:' + o.c + '"' : '') + ' aria-pressed="' + (j === r.sel) + '">' + esc(o.l) + (o.lv ? '<u>' + [1, 2, 3, 4, 5, 6].map(q => '<i class="' + (q <= o.lv ? 'x' : '') + '"></i>').join('') + '</u>' : '') + '</button>').join('') + '</div>') + '</div>').join('');
 }
 let cur = [];
 function bans() {   // your banner with your name, small
  cur.forEach((r, i) => { if (!r.ban) return; const w = el.querySelector('.rw[data-i="' + i + '"]'), c = w && w.querySelector('.bn'); if (!c || c.dataset.k === r.ban.join() && r.ban[1] !== 'rainbow') return; c.dataset.k = r.ban.join(); const x = c.getContext('2d'), p = NAME750.pic(r.ban[0], 260, 64); x.clearRect(0, 0, 260, 64); if (p) x.drawImage(p, 0, 0);
   let u = 'PLAYER'; try { u = (RK15.mine().u || V23.A().u || 'PLAYER').toUpperCase(); } catch (e) {} const s = Math.max(2, Math.min(5, Math.floor(236 / (u.length * 4)))), g0 = g; x.save(); x.setTransform(s, 0, 0, s, 0, 0); try { g = x; text(u, Math.round(130 / s), Math.round((32 - 2.5 * s) / s), 1, NAME750.colOf(r.ban[1]), 'center', '#000'); } catch (e) { fail('ban', e); } finally { g = g0; x.restore(); } });
 }
 function paint(pop) {
  const pg = el.querySelector('.pg'), R = rows(), s = tab + '|' + JSON.stringify(R.map(r => [r.kind, r.ti, r.de, r.on, r.sel, r.b])); cur = R;
  if (s === sig && !pop) return bans(); const same = !pop && pg.children.length === R.length, y = pg.scrollTop; sig = s;
  if (same) R.forEach((r, i) => {   // update in place so switches slide
   const e = pg.children[i], b = e.querySelector('b'), d = e.querySelector('small'); if (r.kind === 'nt') { e.textContent = r.ti; return; } if (b.textContent !== r.ti) b.textContent = r.ti; if (d && d.textContent !== r.de) d.textContent = r.de;
   const q = e.querySelector('.sw'); if (q && r.kind === 'sw') { q.classList.toggle('on', r.on); q.setAttribute('aria-checked', r.on); q.querySelector('span').textContent = r.on ? 'ON' : 'OFF'; }
   e.querySelectorAll('.sg button').forEach((k, j) => { k.classList.toggle('on', j === r.sel); k.setAttribute('aria-pressed', j === r.sel); });
  });
  else { pg.innerHTML = html(R); pg.scrollTop = pop ? 0 : y; } bans();
  el.querySelectorAll('.nav button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  if (pop) [...pg.children].forEach((e, i) => an(e, [{ transform: 'translateX(34px) scale(.96)', opacity: 0 }, { transform: 'translateX(-4px) scale(1.01)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 280, delay: i * 45, fill: 'backwards', easing: 'ease-out' }));
 }
 function setTab(k) { tab = k; const st = ctl(); if (st) { st.open = k === 'ctl'; st.cap = null; if (st.open) st.lastDraw = 1e12; } requestAnimationFrame(() => requestAnimationFrame(() => { if (el) paint(true); })); el.querySelectorAll('.nav button').forEach(b => b.classList.toggle('on', b.dataset.t === tab)); }
 function build() {
  LOG.open++; el = D.createElement('div'); el.id = 'set745'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'SETTINGS');
  el.innerHTML = '<div class="top"><h1>SETTINGS</h1><button type="button" class="done">' + (inG ? 'BACK' : 'DONE') + '</button></div><div class="mid"><div class="nav">' + TABS.map(([k, n]) => '<button type="button" data-t="' + k + '"><img alt="" src="' + ICU[k] + '">' + n + '</button>').join('') + '</div><div class="pg"></div></div>';
  el.addEventListener('click', e => {
   try {
    e.stopPropagation(); try { audioInit(); } catch (x) {} const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('done')) return close();
    if (b.dataset.t) { if (b.dataset.t !== tab) { S.tab(); an(b, [{ transform: 'scale(.94)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 }); setTab(b.dataset.t); } return; }
    const w = b.closest('.rw'), r = w && cur[+w.dataset.i]; if (!r) return;
    if (r.kind === 'sg') { const j = +b.dataset.j; if (j === r.sel) return; r.fn(j); S.pick(j); an(b, [{ transform: 'scale(.9)' }, { transform: 'scale(1.09)' }, { transform: 'none' }], { duration: 240 }); }
    else { const was = r.on; r.fn(); if (r.kind === 'sw') { was ? S.off() : S.on(); } else S.tab(); }
    requestAnimationFrame(() => requestAnimationFrame(() => { if (el && !raw) paint(); }));
   } catch (x) { fail('click', x); }
  });
  for (const k of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'touchmove']) el.addEventListener(k, e => e.stopPropagation(), { passive: true });
  D.body.appendChild(el); S.open(); const st = ctl(); if (st && tab !== 'ctl') st.open = false; tab = 'game'; sig = ''; paint(true);
  an(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 }); an(el.querySelector('.top'), [{ transform: 'translateY(-20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
  el.querySelectorAll('.nav button').forEach((b, i) => an(b, [{ transform: 'translateX(-40px)', opacity: 0 }, { transform: 'translateX(5px)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: i * 45, fill: 'backwards', easing: 'ease-out' }));
 }
 function drop() { const e = el; el = null; sig = ''; raw = null; if (!e) return; e.style.pointerEvents = 'none'; const a = an(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'forwards' }); setTimeout(() => e.remove(), a ? 130 : 0); }
 function close() { S.off(); const st = ctl(); if (st) { st.open = false; st.cap = null; } if (inG) pauseSet = false; else screen = 'menu'; drop(); }
 function want() { try { if (off()) return false; if (screen === 'settings') { inG = false; return true; } if (typeof game !== 'undefined' && game && paused && pauseSet) { inG = true; return true; } } catch (e) {} return false; }
 let n = 0;
 (function tick() {
  requestAnimationFrame(tick);
  try {
   const w = want(); if (!w) { if (el) { const st = ctl(); if (st) st.open = false; drop(); } return; }
   if (!el) { if (specs().length > 6) build(); return; }
   const st = ctl();
   if (raw) { const ed = D.getElementById('ed617'), edOn = !!ed && ed.style.display !== 'none'; if (raw === 'ed') { raw = edOn ? 'ed1' : 'ed'; if (!edOn && ++n > 40) { raw = null; n = 0; } } else if (raw === 'ed1' ? !edOn : !(st && st.open)) { raw = null; n = 0; if (st && tab === 'ctl') st.open = true; sig = ''; } el.style.display = raw ? 'none' : 'flex'; return; }
   if (st && tab === 'ctl' && !st.open) st.open = true;
   if (++n % 12 === 0) paint();
  } catch (e) { fail('tick', e); }
 })();
 Wn.SET745 = { LOG: LOG, el: () => el, tab: k => setTab(k), rows: rows };
})();
