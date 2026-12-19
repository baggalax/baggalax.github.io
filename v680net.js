/* v680net.js - BAGGA LAX 1.6 / 1.7 (Friday): ONLINE PULSE - the shared client for GHOST TEAMS, RANKED RUSH HOUR and the
 *  "SOMEONE'S ONLINE" QUEUE POP-UP (Charlie, Dec 12 2026). Kill switch: window.__rl_no680 (all four 68x add-ons read it).
 * Ask: Rush Hour + the queue pop-up need to know, while the app is open, (1) the server's clock and the Rush Hour window,
 *  (2) whether exactly one player is searching. Nothing in the app asked the server that before.
 * How: one small POST /api/rk15/pulse every 15 s (the server can ask for 10-30 s) while signed in and the app is visible.
 *  The answer: { now, rush: { on, start, end, win2x, winDimes, lossDimes }, lone: { u, team, tier, div, t0 } | null }.
 *  Times on screen use the SERVER clock (skew = server now - phone now); the server alone decides rewards.
 * Safe before the server update: the pulse uses its own fetch (never RK15.call, whose 404 handling would mark the ranked
 *  server DOWN). No route / bad answer / no connection = OG680.have false, nothing is shown, re-check every 10 min.
 * Also here: the two shared pieces of UI (normal pop-up, small non-blocking corner banner for in-game), the saved
 *  "don't show again" flags (new key rl_og680; no existing key touched) and the ONLINE ALERTS switch in SETTINGS.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.OG680) return;
 const off = () => !!(Wn.__rl_no680 || Wn.__rl_no590 || !Wn.RK15 || (RK15.off && RK15.off()));
 const KEY = 'rl_og680';
 const LOG = { n: 0, ok: 0, miss: 0, err: [] };
 const fail = (w, e) => { try { LOG.err.push(w + ': ' + String(e && e.message || e)); if (LOG.err.length > 20) LOG.err.shift(); } catch (x) {} };
 // ---------- saved flags ----------
 let PF = {}; try { PF = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { PF = {}; }
 if (typeof PF !== 'object' || Array.isArray(PF)) PF = {};
 const savePF = () => { try { localStorage.setItem(KEY, JSON.stringify(PF)); } catch (e) {} };
 // ---------- server calls (own fetch: a missing route must never mark ranked DOWN) ----------
 const tok = () => { try { return Wn.V23 && V23.A ? (V23.A() || {}).tok || '' : ''; } catch (e) { return ''; } };
 const dev = () => { try { return Wn.RLNET && RLNET.dev || localStorage.getItem('rl_dev') || ''; } catch (e) { return ''; } };
 const signed = () => { try { return !!(RK15.signedIn && RK15.signedIn()); } catch (e) { return false; } };
 async function call(path, body) {
  try {
   const r = await fetch((RK15.api || '/api/rk15') + '/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: dev(), tok: tok() }, body || {})) });
   let j = null; try { j = await r.json(); } catch (e) { j = null; }
   if (!r.ok || !j || !j.ok) return { ok: false, missing: r.status === 404 || !j, status: r.status };
   return j;
  } catch (e) { return { ok: false, missing: true, status: 0 }; }
 }
 // ---------- the pulse ----------
 const P = { have: null, skew: 0, rush: null, lone: null, at: 0, every: 15, busy: false, nextT: 0, subs: [] };
 const sNow = () => Date.now() + P.skew;
 async function pulse(force) {
  if (P.busy || off() || !signed()) return;
  if (!force && Date.now() < P.nextT) return;
  P.busy = true; LOG.n++;
  try {
   const t0 = Date.now(), j = await call('pulse', { scr: inGame() ? 'game' : 'menu' }), t1 = Date.now();
   if (!j.ok) { LOG.miss++; P.have = false; P.rush = null; P.lone = null; P.ch = null; P.nextT = Date.now() + (j.status === 401 ? 6e4 : 6e5); }
   else {
    LOG.ok++; P.have = true;
    if (+j.now > 0) P.skew = Math.round(+j.now - (t0 + t1) / 2);
    P.rush = j.rush && +j.rush.start > 0 && +j.rush.end > +j.rush.start ? j.rush : null;
    P.lone = j.lone && typeof j.lone.u === 'string' ? j.lone : null;
    P.ch = Array.isArray(j.ch) ? j.ch : null; // 1.6.3 / 1.7 CHALLENGE (v720chal): incoming challenges ride on the pulse
    P.every = Math.max(10, Math.min(30, +j.every || 15)); P.at = Date.now(); P.nextT = Date.now() + P.every * 1e3;
   }
  } finally { P.busy = false; }
  for (const f of P.subs) try { f(P); } catch (e) { fail('sub', e); }
 }
 setInterval(() => { try { if (!document.hidden) pulse(false); } catch (e) { fail('tick', e); } }, 1000);
 document.addEventListener('visibilitychange', () => { if (!document.hidden) { P.nextT = 0; } });
 // ---------- where the player is ----------
 const scr = () => { try { return typeof screen !== 'undefined' ? screen : ''; } catch (e) { return ''; } };
 function inGame() { // playing a match right now (any game screen except the final score)
  const s = scr();
  try { if (typeof GAME_SCREENS !== 'undefined' && GAME_SCREENS.includes(s) && s !== 'final') return true; } catch (e) {}
  if (s === 'paused' || s === 'netview') return true;
  try { if (Wn.RLNET && RLNET.inGame && s !== 'final' && s !== 'menu') return true; } catch (e) {}
  return false;
 }
 function llBusy() { // in Locker League matchmaking (searching / bot offer / match found) or an online room
  try { const L = Wn.RK15LL; if (L && (L.mode === 'search' || L.mode === 'offer' || L.mode === 'found')) return true; } catch (e) {}
  try { if (Wn.RLNET && (RLNET.code || RLNET.inGame)) return true; } catch (e) {}
  return false;
 }
 // ---------- open Locker League and search (PLAY on the Rush Hour pop-up, JOIN on the queue pop-up) ----------
 function goSearch(why) {
  const L = Wn.RK15LL; if (!L) return false;
  try {
   const ok = () => typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && L.mode === 'lobby' && !L.view;
   if (!(scr() === 'gear17' && ok())) { try { if (typeof screen !== 'undefined' && screen !== 'menu' && !inGame()) screen = 'menu'; } catch (e) {} L.open(); }
   let n = 0; const iv = setInterval(() => { try { if (++n > 40) { clearInterval(iv); return; } if (ok() && scr() === 'gear17') { clearInterval(iv); L.search600(); LOG.go = why; } } catch (e) { clearInterval(iv); fail('go', e); } }, 100);
   return true;
  } catch (e) { fail('goSearch', e); return false; }
 }
 // ---------- UI: pop-up + corner banner (DOM, pixel style of the lobby pop-ups) ----------
 const FONT = 'bold 12px ui-monospace,Menlo,Consolas,monospace';
 const BTN = bg => 'font:inherit;text-transform:uppercase;color:#0b1a20;background:' + bg + ';border:2px solid #0b1a20;border-radius:0;box-shadow:inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.25),0 3px 0 #000;padding:6px 4px;cursor:pointer;touch-action:manipulation;flex:1 1 0;min-width:0;white-space:normal;line-height:13px;word-break:normal';
 const stop = el => ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true }));
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
 let popEl = null, popId = '';
 // o = { id, accent, title, lines: [[text, color]], buttons: [[label, bg, fn]] }
 function popup(o) {
  try {
   if (!popEl) {
    popEl = document.createElement('div'); popEl.id = 'og680pop';
    popEl.style.cssText = 'position:fixed;inset:0;z-index:61;display:none;align-items:center;justify-content:center;background:rgba(3,6,9,.6);padding:max(8px,env(safe-area-inset-top)) max(10px,calc(env(safe-area-inset-right) + 6px)) max(8px,env(safe-area-inset-bottom)) max(10px,calc(env(safe-area-inset-left) + 6px));box-sizing:border-box;font:' + FONT + ';text-transform:uppercase';
    stop(popEl); document.body.appendChild(popEl);
   }
   popId = o.id; const ac = o.accent || '#ffd23a';
   popEl.innerHTML = '<div style="background:#14222b;border:2px solid #0b1a20;box-shadow:0 0 0 2px ' + ac + ',0 6px 0 #000;padding:10px 12px;max-width:400px;width:100%;max-height:100%;overflow:auto;box-sizing:border-box;text-align:center"><div class="t" style="color:' + ac + ';font-size:14px;text-shadow:2px 2px 0 #000;margin-bottom:6px"></div><div class="l"></div><div class="b" style="display:flex;gap:6px;margin-top:9px"></div></div>';
   popEl.querySelector('.t').textContent = o.title || '';
   const L = popEl.querySelector('.l');
   (o.lines || []).forEach(([s, c, k]) => { const d = document.createElement('div'); d.textContent = s; if (k) d.className = k; d.style.cssText = 'color:' + (c || '#cfe') + ';font-size:11px;line-height:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; L.appendChild(d); });
   const B = popEl.querySelector('.b');
   (o.buttons || []).forEach(([lab, bg, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.setAttribute('aria-label', lab); b.dataset.og = lab; b.style.cssText = BTN(bg); b.addEventListener('click', e => { e.stopPropagation(); try { fn(); } catch (x) { fail('btn', x); } }); B.appendChild(b); });
   popEl.style.display = 'flex';
   return popEl;
  } catch (e) { fail('popup', e); return null; }
 }
 const popOpen = id => !!(popEl && popEl.style.display !== 'none' && (!id || popId === id));
 function overlayUp() { // another full-screen pop-up of the game is open (pack reveal, reward, account ...): wait for it
  try {
   const vw = innerWidth, vh = innerHeight;
   for (const el of document.body.children) {
    if (el === popEl || el.id === 'game' || /^og680/.test(el.id || '') || el.tagName === 'SCRIPT' || el.tagName === 'CANVAS') continue;
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || (cs.position !== 'fixed' && cs.position !== 'absolute')) continue;
    if ((+cs.zIndex || 0) < 20 || cs.pointerEvents === 'none') continue;
    const r = el.getBoundingClientRect(); if (r.width * r.height > vw * vh * 0.45) return true;
   }
  } catch (e) {}
  return false;
 }
 function popClose(id) { if (popEl && (!id || popId === id)) { popEl.style.display = 'none'; popId = ''; } }
 function popLine(cls, s) { try { const d = popEl && popEl.querySelector('.' + cls); if (d && d.textContent !== s) d.textContent = s; } catch (e) {} }
 // corner banner: top-left, small, never blocks the game (only the banner itself takes a tap). id -> element
 const CORNER = {};
 function corner(id, o) {
  try {
   let el = CORNER[id];
   if (!el) {
    el = CORNER[id] = document.createElement('div'); el.id = 'og680c_' + id;
    el.style.cssText = 'position:fixed;left:max(4px,calc(env(safe-area-inset-left) + 2px));z-index:59;display:none;align-items:center;gap:5px;max-width:min(46vw,300px);padding:3px 6px;box-sizing:border-box;background:rgba(11,26,32,.86);border:1px solid #000;font:bold 10px ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;color:#fff;pointer-events:auto;cursor:pointer;touch-action:manipulation;opacity:.92';
    el.innerHTML = '<span class="d" style="width:6px;height:6px;flex:none"></span><span class="s" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span><span class="x" style="flex:none;color:#9fb8c4;padding-left:4px">X</span>';
    stop(el);
    el.addEventListener('click', e => { e.stopPropagation(); const f = e.target && e.target.classList && e.target.classList.contains('x') ? el._close : el._tap; try { f && f(); } catch (x) { fail('corner', x); } });
    document.body.appendChild(el);
   }
   el._tap = o.tap; el._close = o.close;
   el.querySelector('.d').style.background = o.dot || '#ffd23a';
   el.style.borderLeft = '3px solid ' + (o.dot || '#ffd23a');
   const s = el.querySelector('.s'); if (s.textContent !== o.text) s.textContent = o.text;
   // stacked under each other, under the safe area; the game's HUD bar is 17 game px tall: sit below it
   const ids = Object.keys(CORNER).filter(k => CORNER[k].style.display !== 'none' || k === id), i = Math.max(0, ids.indexOf(id));
   el.style.top = 'calc(max(4px,env(safe-area-inset-top)) + ' + hudPx(i) + 'px)';
   el.style.display = 'flex';
   return el;
  } catch (e) { fail('corner', e); return null; }
 }
 function hudPx(i) { try { const c = document.getElementById('game'), r = c.getBoundingClientRect(); return Math.round(r.top + r.height * 18 / H) + i * 22; } catch (e) { return 40 + i * 22; } }
 function cornerOff(id) { const el = CORNER[id]; if (el) el.style.display = 'none'; }
 const cornerOn = id => !!(CORNER[id] && CORNER[id].style.display !== 'none');
 // ---------- countdown text ----------
 function hms(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(x).padStart(2, '0'); }
 // ---------- SETTINGS: one ONLINE ALERTS button (turns the two pop-ups back on / off) ----------
 // 1.6.3 / 1.7 (v720chal): ONLINE ALERTS -> CHALLENGE NOTIFICATIONS (PF.c, also sent to the server: no pop-ups + no pushes when OFF).
 // The old SOMEONE SEARCHING row is gone with the queue pop-up; RANKED RUSH HOUR keeps its row. Kill __rl_no720chal = old panel.
 const chOn = () => { try { return !!(Wn.CH720 && !CH720.off()); } catch (e) { return false; } };
 function alertsPanel() {
  const row = (k, lab) => [lab + ': ' + (PF[k] ? 'OFF' : 'ON'), PF[k] ? '#5a6570' : '#7dff7a', () => { PF[k] = PF[k] ? 0 : 1; savePF(); if (k === 'c') { try { CH720.setPref(); } catch (e) {} } alertsPanel(); }];
  const ch = chOn();
  popup({ id: 'alerts', accent: '#2cc4dc', title: ch ? 'CHALLENGE NOTIFICATIONS' : 'ONLINE ALERTS', lines: ch ? [['IN-GAME POP-UPS + PHONE NOTIFICATIONS', '#9fb8c4']] : [], buttons: [] });
  if (ch) { const d = popEl.querySelector('.l div'); if (d) { d.style.whiteSpace = 'normal'; d.style.fontSize = '10px'; } }
  const B = popEl.querySelector('.b'); B.style.flexDirection = 'column';
  [ch ? row('c', 'CHALLENGE NOTIFICATIONS') : row('q', 'SOMEONE SEARCHING'), row('r', 'RANKED RUSH HOUR'), ['DONE', '#c9d6d9', () => popClose('alerts')]].forEach(([lab, bg, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.dataset.og = lab; b.style.cssText = BTN(bg); b.addEventListener('click', e => { e.stopPropagation(); fn(); }); B.appendChild(b); });
 }
 const DS0 = Wn.drawSettings;
 if (typeof DS0 === 'function') Wn.drawSettings = function (inGameArg) {
  const r = DS0.apply(this, arguments);
  try {
   if (!off() && !inGameArg && typeof hit === 'function') {
    const w = 104, h = 10, ch = (typeof uiSpecs !== 'undefined' ? uiSpecs : []).find(u => /^CHIRPS/.test(String(u.label || '')));
    if (!ch) return r; // layout not found: draw nothing
    const x = Math.round(ch.x + ch.w - w), yy = Math.round(ch.y - h - 1); // the free space right of USERNAME, over the CHIRPS bar
    const c7 = chOn(), any = c7 ? !!PF.c : PF.q || PF.r, lab = c7 ? 'CHALLENGE NOTIFICATIONS: ' + (PF.c ? 'OFF' : 'ON') : 'ONLINE ALERTS: ' + (PF.q && PF.r ? 'OFF' : any ? 'SOME' : 'ON');
    rect(x, yy + 1, w, h, '#000'); rect(x, yy, w, h, any ? '#3a4a55' : '#2cc4dc'); rect(x, yy, w, 1, 'rgba(255,255,255,.35)');
    if (textW(lab, 1) > w - 4 && Wn.RK15 && RK15.miniFit) RK15.miniFit(lab, x + w / 2, yy + 3, w - 4, any ? '#ffe14d' : '#0b1a20', .8); else text(lab, x + w / 2, yy + 2.5, 1, any ? '#ffe14d' : '#0b1a20', 'center');
    hit('OG680 ALERTS', x, yy, w, h, () => alertsPanel(), c7 ? 'CHALLENGE NOTIFICATIONS' : 'ONLINE ALERTS');
   }
  } catch (e) { fail('settings', e); }
  return r;
 };
 // Live-Ops panel rows (v590rk's catalog hook reads RK15.LIVEOPS at call time)
 try {
  const LO = Wn.RK15 && RK15.LIVEOPS;
  if (Array.isArray(LO)) [
   { id: 'mode_ghost681', kind: 'mode', name: 'LOCKER LEAGUE GHOST TEAMS', past: false, text: 'No player found: a real player\'s published team, AI-played. Their rank never moves. CPU bot only if no ghost.' },
   { id: 'mode_rush682', kind: 'mode', name: 'RANKED RUSH HOUR (4:00-5:30 PM ET)', past: false, text: 'Daily. Online win: 2x rank points + 20 dimes. Completed loss: +5 dimes. Server time.' },
   { id: 'mode_qpop683', kind: 'mode', name: 'SOMEONE SEARCHING POP-UP', past: false, text: 'One player searching = everyone else online gets JOIN / IGNORE / DON\'T SHOW AGAIN.' }
  ].forEach(r => { if (!LO.some(x => x.id === r.id)) LO.push(r); });
 } catch (e) { fail('liveops', e); }
 Wn.OG680 = { LOG, P, PF, savePF, off, call, pulse, sNow, inGame, llBusy, goSearch, popup, popOpen, overlayUp, popClose, popLine, corner, cornerOff, cornerOn, hms, esc, alertsPanel, signed, sub: f => P.subs.push(f) };
})();
