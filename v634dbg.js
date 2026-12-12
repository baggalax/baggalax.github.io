/* v634dbg.js - BAGGA LAX 1.6 B30 (Friday): DEBUG LOG YOU CAN COPY ON A PHONE.
 * Ask (Charlie): the self-heal add-ons log to localStorage (rl_clip633, rl_blank631, rlx_menuerr631), which he can't read
 *  on his iPhone.
 * Fix (kill window.__rl_no634dbg, read live):
 *  1) "THE SCREEN STOPPED DRAWING" HTML fallback (v631gfix7, #wd631) gets a small COPY DEBUG LOG button (added when the
 *     page appears; the BACK TO LOBBY / RESTART buttons are untouched).
 *  2) hidden: hold the version label ("V1.6 B30", lobby) for 2 s and let go -> the same log is copied + toast
 *     "DEBUG LOG COPIED". Taps shorter than 2 s do nothing new.
 * The log = build, screen size, the latest entries of those three keys (game data only: screens, counts, error text).
 *  Nothing personal (no names, saves, ids, device id or contact info); anything shaped like an e-mail is masked.
 * No ids, storage keys or net messages change. Read-back: window.DBG634 { text(), copy(), LOG }.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.DBG634) return;
 const off = () => !!Wn.__rl_no634dbg;
 const LOG = { copies: 0, fails: 0, holds: 0, fb: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 120)); };
 const KEYS = [['rl_clip633', 6], ['rl_blank631', 6], ['rlx_menuerr631', 6], ['rl_sz643err', 4], ['szlost645', 5]];
 const scrub = s => String(s).replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '<email>');

 function text() {
  const L = ['BAGGA LAX DEBUG LOG', 'build: V1.6 B' + (Wn.RL_BUILD || '?') + '  screen: ' + (() => { try { return screen; } catch (e) { return '?'; } })() + '  view: ' + innerWidth + 'x' + innerHeight + '  time: ' + new Date().toISOString().slice(0, 16)];
  for (const [k, n] of KEYS) {
   let raw = null; try { raw = localStorage.getItem(k); } catch (e) {}
   if (raw == null) { L.push('[' + k + '] (empty)'); continue; }
   let v = null; try { v = JSON.parse(raw); } catch (e) {}
   if (Array.isArray(v)) { L.push('[' + k + '] ' + v.length + ' entries, latest ' + Math.min(n, v.length) + ':'); v.slice(-n).forEach(e => L.push('  ' + JSON.stringify(e).slice(0, 400))); }
   else L.push('[' + k + '] ' + String(raw).slice(0, 1200));
  }
  return scrub(L.join('\n')).slice(0, 8000);
 }

 // copy: clipboard API (needs a user gesture on iOS - we only call it from a tap / release) + the old textarea way
 function copy(done) {
  const s = text();
  let ok = false;
  try {
   const ta = D.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;font-size:16px';
   (D.body || D.documentElement).appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, s.length); } catch (e) {}
   try { ok = D.execCommand && D.execCommand('copy'); } catch (e) {}
   ta.remove();
  } catch (e) { fail('ta', e); }
  const fin = r => { if (r) LOG.copies++; else LOG.fails++; try { done && done(r); } catch (e) {} };
  try {
   if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(s).then(() => fin(true), () => fin(ok)); return; }
  } catch (e) { fail('clip', e); }
  fin(ok);
 }

 let tEl = null, tT = 0;
 function toast(msg, good) {
  try {
   if (!tEl) { tEl = D.createElement('div'); tEl.id = 'toast634'; tEl.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:2147483646;pointer-events:none;font:bold 14px ui-monospace,Menlo,monospace;text-transform:uppercase;padding:8px 14px;background:rgba(5,10,14,.92);border:2px solid #7dff7a;color:#7dff7a;box-shadow:0 3px 0 #000;white-space:nowrap'; (D.body || D.documentElement).appendChild(tEl); }
   tEl.textContent = msg; tEl.style.borderColor = tEl.style.color = good ? '#7dff7a' : '#ff9a8a'; tEl.style.display = 'block';
   clearTimeout(tT); tT = setTimeout(() => { if (tEl) tEl.style.display = 'none'; }, 2200);
  } catch (e) { fail('toast', e); }
 }
 const result = r => toast(r ? 'DEBUG LOG COPIED' : 'COPY FAILED - TRY AGAIN', r);

 /* ---------- 1) the HTML fallback page ---------- */
 function addBtn(fb) {
  if (off() || !fb || fb.querySelector('[data-w634]')) return;
  const b = D.createElement('button'); b.type = 'button'; b.setAttribute('data-w634', '1'); b.textContent = 'COPY DEBUG LOG';
  b.style.cssText = 'font:bold 11px ui-monospace,Menlo,monospace;padding:8px 12px;background:#2a3a44;color:#e8f4f6;border:0;box-shadow:0 2px 0 #000;text-transform:uppercase';
  const go = ev => { ev.preventDefault(); ev.stopPropagation(); copy(r => { result(r); b.textContent = r ? 'LOG COPIED - PASTE IT TO US' : 'COPY FAILED - TAP AGAIN'; }); };
  b.addEventListener('click', go); b.addEventListener('touchend', go, { passive: false });
  const e = fb.querySelector('.e'); if (e) fb.insertBefore(b, e); else fb.appendChild(b);
  LOG.fb++;
 }
 try {
  const mo = new MutationObserver(() => { const fb = D.getElementById('wd631'); if (fb) addBtn(fb); });
  const start = () => { mo.observe(D.body, { childList: true }); const fb = D.getElementById('wd631'); if (fb) addBtn(fb); };
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
 } catch (e) { fail('mo', e); }

 /* ---------- 2) hold the version label 2 s ---------- */
 let lab = null;   // last place the label was drawn: client-pixel box
 try {
  const t0 = Wn.text;
  if (typeof t0 === 'function') {
   const t1 = function (s, x, y, sc, col, align) {
    try {
     if (s === 'V1.6' && !off() && typeof g !== 'undefined' && g && g.canvas) {
      const k = sc || 1, w = (typeof textW === 'function' ? textW('V1.6 B' + (Wn.RL_BUILD || '00'), k) : 40), x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      const T = g.getTransform ? g.getTransform() : null, cv = g.canvas;
      const P = (px, py) => T ? [T.a * px + T.c * py + T.e, T.b * px + T.d * py + T.f] : [px, py];
      const a = P(x0 - 6, y - 8), b = P(x0 + w + 6, y + 8 * k + 8);
      lab = { a, b, cw: cv.width, ch: cv.height, t: Date.now() };
     }
    } catch (e) {}
    return t0.apply(this, arguments);
   };
   for (const kk of Object.keys(t0)) { try { t1[kk] = t0[kk]; } catch (e) {} }
   Wn.text = t1;
  }
 } catch (e) { fail('text', e); }
 const stage = () => { let best = null; for (const c of D.querySelectorAll('canvas')) { const r = c.getBoundingClientRect(); if (r.width > 0 && (!best || r.width * r.height > best.w * best.h)) best = { r, w: r.width, h: r.height }; } return best && best.r; };
 function onLabel(cx, cy) {
  if (!lab || Date.now() - lab.t > 1500) return false;   // the label must be on screen right now
  const r = stage(); if (!r) return false;
  const X = q => r.left + q / lab.cw * r.width, Y = q => r.top + q / lab.ch * r.height;
  return cx >= X(Math.min(lab.a[0], lab.b[0])) && cx <= X(Math.max(lab.a[0], lab.b[0])) && cy >= Y(Math.min(lab.a[1], lab.b[1])) && cy <= Y(Math.max(lab.a[1], lab.b[1]));
 }
 let hold = null, lastT = 0;
 const HOLD = 2000;
 const mouseOk = () => Date.now() - lastT > 1500;   // iOS fires mouse events after a touch: one copy only
 function down(x, y, id) { if (off() || !onLabel(x, y)) { hold = null; return; } hold = { x, y, id, t: Date.now(), tm: setTimeout(() => { if (hold) { hold.ready = true; LOG.holds++; } }, HOLD) }; }
 function move(x, y, id) { if (hold && hold.id === id && Math.hypot(x - hold.x, y - hold.y) > 18) { clearTimeout(hold.tm); hold = null; } }
 function up(id) { if (!hold || hold.id !== id) return; const h = hold; hold = null; clearTimeout(h.tm); if (h.ready || Date.now() - h.t >= HOLD) copy(result); }
 try {
  const O = { capture: true, passive: true };
  D.addEventListener('touchstart', e => { lastT = Date.now(); const t = e.changedTouches && e.changedTouches[0]; if (t && e.touches.length === 1) down(t.clientX, t.clientY, 't' + t.identifier); else if (hold) { clearTimeout(hold.tm); hold = null; } }, O);
  D.addEventListener('touchmove', e => { const t = e.changedTouches && e.changedTouches[0]; if (t) move(t.clientX, t.clientY, 't' + t.identifier); }, O);
  D.addEventListener('touchend', e => { lastT = Date.now(); const t = e.changedTouches && e.changedTouches[0]; if (t) up('t' + t.identifier); }, O);
  D.addEventListener('touchcancel', () => { if (hold) { clearTimeout(hold.tm); hold = null; } }, O);
  D.addEventListener('mousedown', e => { if (mouseOk()) down(e.clientX, e.clientY, 'm'); }, O);
  D.addEventListener('mousemove', e => { if (hold) move(e.clientX, e.clientY, 'm'); }, O);
  D.addEventListener('mouseup', () => up('m'), O);
 } catch (e) { fail('ev', e); }

 Wn.DBG634 = { text, copy, LOG, label: () => lab };
})();
