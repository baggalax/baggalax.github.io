/* v720chal.js - BAGGA LAX 1.6.3 / 1.7 (Friday, Dec 17 2026): ONLINE CHALLENGE. Kill switch: window.__rl_no720chal
 * Ask (Charlie): replace the "someone is queuing" message (v683qpop) with a CHALLENGE button on the Locker League (FIND MATCH)
 *  lobby: a player list in the RANKINGS row format with a search bar, online players first (green + ONLINE); tap a player to
 *  challenge them. Online = an in-game ACCEPT / DECLINE pop-up; offline = a push notification (if they have them on). Opening
 *  the app from that notification shows the ACCEPT / DECLINE pop-up first, and it stays up longer (5 min, not 60 s).
 * Cause / old way: v683qpop only knew about ONE lone searcher (pulse.lone) and could only JOIN a search already running; there
 *  was no way to pick a player, and nothing for players with the app closed.
 * Fix (add-on; game.js / items17 / index.html / sw.js untouched; no item ids, existing storage keys or net messages changed):
 *  - Server routes /api/rk15/ch/* (players, send, list, cancel, accept, decline, ack, pref). ACCEPT makes the match exactly like
 *    FIND MATCH pairing (room + ranked match + both queue rows), so both phones simply run the normal FIND MATCH search and get
 *    it as a found match: same countdown, same ranked rules, same rewards (incl. Rush Hour).
 *  - Lobby: CHALLENGE = a full-size button right of FIND MATCH (same row + height, game button style; v590ll calls drawCol,
 *    v601llq keeps its SEARCHING chip on FIND MATCH). PENDING while one is out.
 *  - List: DOM overlay, .rk15row rows (same as RANKINGS), search bar, ONLINE block (green) then everyone in rank order, paged.
 *  - Receiver: pulse.ch (v680net) / ch/list -> pop-up "<NAME> WANTS TO CHALLENGE YOU" (team, rank, countdown, ACCEPT / DECLINE).
 *    In a match: a small corner banner instead (never pauses play). Cold start: ch/list at boot, pop-up on top of every other
 *    pop-up; on ACCEPT the pop-ups under it are put aside and come back after the match.
 *  - Challenger: PENDING pop-up (CANCEL / HIDE -> corner banner), polls every 3 s (also the heartbeat the server needs to
 *    accept). DECLINED / EXPIRED / LEFT notices show when in the online lobby (also later, after leaving that screen).
 *  - SETTINGS: ONLINE ALERTS is now CHALLENGE NOTIFICATIONS (v680net, saved flag PF.c in rl_og680, sent to the server).
 *  - No server routes (old Worker): the button says COMING SOON and does nothing; no calls fail loudly.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CH720) return;
 const O = () => Wn.OG680;
 const off = () => !!(Wn.__rl_no720chal || !Wn.OG680 || OG680.off());
 const LOG = { list: 0, miss: 0, sent: 0, acc: 0, dec: 0, err: [], shown: [], stash: 0 };
 const fail = (w, e) => { try { LOG.err.push(w + ': ' + String(e && e.message || e)); if (LOG.err.length > 20) LOG.err.shift(); } catch (x) {} };
 const S = { have: null, inc: [], out: null, done: [], nextList: 0, busy: false, missT: 0, gone: new Set(), acked: new Set(), pend: null, hideOut: false, noteUp: null, booted: false, bootT: Date.now(), pop: null, list: null, stash: null, going: 0 };
 const PF = () => (O() && O().PF) || {};
 const cn = s => { try { return RK15.cname(s); } catch (e) { return String(s || '').toUpperCase(); } };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
 const sNow = () => { try { return O().sNow(); } catch (e) { return Date.now(); } };
 const scr = () => { try { return typeof screen !== 'undefined' ? screen : ''; } catch (e) { return ''; } };
 const signed = () => { try { return O().signed(); } catch (e) { return false; } };
 const inGame = () => { try { return O().inGame(); } catch (e) { return false; } };
 const introUp = () => { try { const I = Wn.__rl30intro; if (I && I.shown && !I.done) return true; const el = document.getElementById('intro30'); return !!(el && el.isConnected && getComputedStyle(el).display !== 'none' && !(I && I.done)); } catch (e) { return false; } }; // the launch intro (BAGGA LAX title) = the loading screen: the challenge comes right after it
 const myU = () => { try { return String(RK15.mine().u || '').toLowerCase(); } catch (e) { return ''; } };
 function rankTxt(w) { try { const o = { tier: w.tier || 'SQUID', div: w.div || 1, ranked: true }; const l = RK15.fmt ? RK15.fmt(o) : RK15.lbl(o.tier, o.div); return w.rank ? l + ' - ' + (w.tied ? '#' + w.rank + ' TIED' : 'RANK #' + Number(w.rank).toLocaleString()) : l; } catch (e) { return String(w.tier || ''); } }
 const tierCol = w => { try { return RK15.tierOf(w.tier || 'SQUID').L; } catch (e) { return '#cfe'; } };
 const mmss = ms => { try { return O().hms(ms); } catch (e) { return Math.ceil(ms / 1e3) + 'S'; } };
 // ---------- server (own fetch: a missing route = COMING SOON, never marks ranked DOWN) ----------
 const tok = () => { try { return Wn.V23 && V23.A ? (V23.A() || {}).tok || '' : ''; } catch (e) { return ''; } };
 const dev = () => { try { return Wn.RLNET && RLNET.dev || localStorage.getItem('rl_dev') || ''; } catch (e) { return ''; } };
 async function call(op, body) {
  try {
   const r = await fetch(((Wn.RK15 && RK15.api) || '/api/rk15') + '/ch/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: dev(), tok: tok() }, body || {})) });
   let j = null; try { j = await r.json(); } catch (e) { j = null; }
   if (!j || (r.status === 404 && /no route|unknown/i.test(j.error || ''))) return { ok: false, missing: true, status: r.status, error: 'CHALLENGES COMING SOON' };
   if (!j.ok) return Object.assign({ ok: false, status: r.status }, j, { error: j.error || 'SOMETHING WENT WRONG' });
   return j;
  } catch (e) { return { ok: false, net: true, error: 'NO CONNECTION' }; }
 }
 // ---------- incoming / outgoing state ----------
 function mergeInc(arr, full) {
  if (!Array.isArray(arr)) return;
  const t = Date.now(), keep = full ? [] : S.inc.filter(c => !arr.some(x => x.id === c.id));
  for (const c of arr) if (c && c.id && c.who && +c.exp > 0) keep.push(Object.assign({}, c, { skew: (+c.now || t) - t }));
  S.inc = keep;
 }
 const left = c => +c.exp - (Date.now() + (c.skew || 0));
 function curInc() { return S.inc.find(c => !S.gone.has(c.id) && left(c) > 500) || null; }
 async function list(why) {
  if (S.busy) return; S.busy = true; LOG.list++;
  try {
   const j = await call('list');
   if (j.missing) { S.have = false; LOG.miss++; S.nextList = Date.now() + 6e5; return; }
   if (!j.ok) { S.nextList = Date.now() + (j.status === 401 ? 6e4 : 15e3); return; }
   S.have = true;
   mergeInc(j.inc, true);
   if (j.off != null && !!j.off !== !!PF().c) setPref(); // keep the server in step with this phone's switch
   const prev = S.out;
   S.out = j.out && j.out.st === 'pend' ? Object.assign({}, j.out, { skew: (+j.out.now || Date.now()) - Date.now() }) : null;
   if (S.out && prev && prev.id === S.out.id && prev.pushed != null) S.out.pushed = prev.pushed;
   S.done = (Array.isArray(j.done) ? j.done : []).filter(d => d && d.id && !S.acked.has(d.id)); // a reply that crossed my ack never brings it back
   for (const d of S.done) if (d.st === 'acc') onAccepted(d);
  } finally { S.busy = false; S.booted = true; }
 }
 function onAccepted(d) { // my challenge was accepted: into the match (once), like FIND MATCH
  if (S.going === d.id) return;
  S.going = d.id; ack(d.id);
  if ((+d.now || Date.now()) - (+d.t1 || 0) > 45e3) return; // stale (I was away): nothing to join
  closePop(); closeList(); try { O().cornerOff('ch720out'); } catch (e) {}
  toast(cn(d.who && d.who.u) + ' ACCEPTED!');
  goMatch();
 }
function ack(id) { S.acked.add(id); call('ack', { id: id }).catch(() => {}); S.done = S.done.filter(x => x.id !== id); }
 function setPref() { call('pref', { off: PF().c ? 1 : 0 }).catch(() => {}); }
 // ---------- go into the match: the normal FIND MATCH search picks up the paired match ----------
 function stash() { // the pop-ups that were waiting under mine wait until I'm back on the menu after the match
  const out = { els: [], pop: null };
  try {
   const vw = innerWidth, vh = innerHeight;
   for (const el of document.body.children) {
    if (/^ch720|^og680|^intro3/.test(el.id || '') || el.id === 'game' || el.id === 'panel' || el.id === 'stage' || /^rk15/.test(el.id || '') || el.tagName === 'SCRIPT' || el.tagName === 'CANVAS') continue;
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || (cs.position !== 'fixed' && cs.position !== 'absolute') || (+cs.zIndex || 0) < 20) continue;
    const r = el.getBoundingClientRect(); if (r.width * r.height < vw * vh * 0.45) continue;
    out.els.push([el, el.style.visibility]); el.style.visibility = 'hidden';
   }
  } catch (e) { fail('stash', e); }
  try { if (Wn.V17 && V17.pop && V17.pop() && V17.setPop) { out.pop = V17.pop(); V17.setPop(null); } } catch (e) {}
  if (out.els.length || out.pop) { S.stash = out; LOG.stash += out.els.length + (out.pop ? 1 : 0); }
 }
 function unstash() {
  const s = S.stash; if (!s) return; S.stash = null;
  for (const [el, v] of s.els) try { el.style.visibility = v || ''; } catch (e) {}
  try { if (s.pop && V17.setPop && !V17.pop()) V17.setPop(s.pop); } catch (e) {}
 }
 function goMatch() {
  stash();
  const L = Wn.RK15LL;
  if (L && (L.mode === 'search' || L.mode === 'offer')) { if (L.mode === 'offer') L.mode = 'search'; return; } // the running search's next queue call gets it
  try { O().goSearch('ch720'); } catch (e) { fail('go', e); }
 }
 // ---------- DOM (game pixel-UI style, like the lobby pop-ups) ----------
 const FONT = 'bold 12px ui-monospace,Menlo,Consolas,monospace';
 const BTN = bg => 'font:inherit;text-transform:uppercase;color:#0b1a20;background:' + bg + ';border:2px solid #0b1a20;border-radius:0;box-shadow:inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.25),0 3px 0 #000;padding:7px 4px;cursor:pointer;touch-action:manipulation;flex:1 1 0;min-width:0;min-height:32px;white-space:normal;line-height:13px';
 const stop = el => ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true }));
 const css = document.createElement('style');
 css.textContent = '#ch720list .rk15row{margin:0 0 4px}#ch720list .rk15row.ch720on{border:2px solid #7dff7a;background:linear-gradient(90deg,rgba(20,110,40,.85),rgba(40,170,70,.55));box-shadow:0 0 6px rgba(125,255,122,.45)}#ch720list .rk15row.ch720on .nm{color:#eaffea}#ch720list .rk15row.ch720on .tr{color:#d7ffd2}' +
  '#ch720list .ch720tag{flex:0 0 auto;background:#7dff7a;color:#0b1a20;font-size:9px;padding:2px 4px;border:1px solid #0b1a20;box-shadow:0 1px 0 #000}#ch720list .rk15row.ch720x{opacity:.5;cursor:default}#ch720list .ch720sh{color:#ffd23a;font-size:10px;margin:6px 0 4px;letter-spacing:1px}#ch720list .ch720sh.on{color:#7dff7a}' +
  '#ch720list input{font:bold 16px ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;background:#05080b;color:#fff;border:2px solid #2cc4dc;border-radius:0;padding:5px 8px;flex:1 1 auto;min-width:0;outline:none;box-sizing:border-box;height:34px}#ch720list input::placeholder{color:#5f7884}';
 document.head.appendChild(css);
 // pop-up: always the TOP layer (a challenge from a notification must be the first thing on screen)
 function pop(o) {
  try {
   let el = document.getElementById('ch720pop');
   if (!el) { el = document.createElement('div'); el.id = 'ch720pop'; stop(el); }
   el.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(3,6,9,.72);padding:max(8px,env(safe-area-inset-top)) max(10px,calc(env(safe-area-inset-right) + 6px)) max(8px,env(safe-area-inset-bottom)) max(10px,calc(env(safe-area-inset-left) + 6px));box-sizing:border-box;font:' + FONT + ';text-transform:uppercase';
   if (el.parentNode !== document.body || el !== document.body.lastElementChild) document.body.appendChild(el); // last in the DOM: wins ties
   const ac = o.accent || '#7dff7a';
   el.innerHTML = '<div class="bx" style="background:#14222b;border:2px solid #0b1a20;box-shadow:0 0 0 2px ' + ac + ',0 6px 0 #000;padding:10px 12px;max-width:420px;width:100%;max-height:100%;overflow:auto;box-sizing:border-box;text-align:center"><div class="t" style="color:' + ac + ';font-size:14px;line-height:17px;text-shadow:2px 2px 0 #000;margin-bottom:6px"></div><div class="l"></div><div class="b" style="display:flex;gap:8px;margin-top:10px"></div></div>';
   el.querySelector('.t').textContent = o.title || '';
   const L = el.querySelector('.l');
   (o.lines || []).forEach(([s, c, k, wrap]) => { const d = document.createElement('div'); d.textContent = s; if (k) d.className = k; d.style.cssText = 'color:' + (c || '#cfe') + ';font-size:11px;line-height:15px;overflow:hidden;text-overflow:ellipsis;' + (wrap ? 'white-space:normal' : 'white-space:nowrap'); L.appendChild(d); });
   const B = el.querySelector('.b');
   (o.buttons || []).forEach(([lab, bg, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.setAttribute('aria-label', lab); b.dataset.ch = lab; b.style.cssText = BTN(bg); b.addEventListener('click', e => { e.stopPropagation(); if (b.disabled) return; try { fn(b); } catch (x) { fail('btn', x); } }); B.appendChild(b); });
   S.pop = o.id; el.dataset.id = o.id; el.dataset.k = o.k || '';
   return el;
  } catch (e) { fail('pop', e); return null; }
 }
 const popEl = () => document.getElementById('ch720pop');
 const popUp = (id, k) => { const el = popEl(); return !!(el && el.style.display !== 'none' && (!id || el.dataset.id === id) && (k == null || el.dataset.k === String(k))); };
 function closePop(id) { const el = popEl(); if (el && (!id || el.dataset.id === id)) { el.style.display = 'none'; S.pop = null; el.dataset.id = ''; el.dataset.k = ''; } }
 function popLine(cls, s, col) { try { const d = popEl() && popEl().querySelector('.' + cls); if (d && d.textContent !== s) d.textContent = s; if (d && col) d.style.color = col; } catch (e) {} }
 function popBusy(on) { try { popEl().querySelectorAll('button').forEach(b => { b.disabled = !!on; b.style.opacity = on ? '.55' : ''; }); } catch (e) {} }
 let toastT = 0;
 function toast(s) {
  try {
   let el = document.getElementById('ch720toast');
   if (!el) { el = document.createElement('div'); el.id = 'ch720toast'; el.style.cssText = 'position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483647;background:#0b1a20;border:2px solid #7dff7a;box-shadow:0 3px 0 #000;color:#7dff7a;font:' + FONT + ';text-transform:uppercase;padding:6px 10px;pointer-events:none;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis'; document.body.appendChild(el); }
   el.textContent = s; el.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => { el.style.display = 'none'; }, 2600);
  } catch (e) {}
 }
 // ---------- receiver: "<NAME> WANTS TO CHALLENGE YOU" ----------
 function showInc(c) {
  const w = c.who || {}, push = c.via === 'push';
  LOG.shown.push(c.id);
  pop({ id: 'inc', k: c.id, accent: '#7dff7a', title: cn(w.u) + ' WANTS TO CHALLENGE YOU', lines: [[cn(w.team || 'CARD TEAM'), '#ffd23a'], [rankTxt(w), tierCol(w)], ['LOCKER LEAGUE - RANKED - NORMAL RULES + REWARDS', '#9fb8c4'], ['', '#ffffff', 'cd'], ['', '#ff8a8a', 'er', 1]], buttons: [
   ['ACCEPT', '#7dff7a', b => accept(c)],
   ['DECLINE', '#c9d6d9', () => decline(c)]] });
  tickInc(c);
 }
 function tickInc(c) { const ms = left(c); popLine('cd', ms > 0 ? 'EXPIRES IN ' + mmss(ms) : 'EXPIRED', ms < 10e3 ? '#ffb347' : '#ffffff'); }
 async function accept(c) {
  if (inGame()) return;
  let ok = true; try { if (typeof cardTeams === 'function') ok = cardTeams().length > 0; } catch (e) {}
  if (!ok) { popLine('er', 'MAKE A CARD TEAM FIRST: PLAY > ONLINE > ADD CARD TEAM'); return; }
  popBusy(true); popLine('er', 'JOINING...', '#7dff7a');
  const j = await call('accept', { id: c.id });
  if (!j.ok) { popBusy(false); popLine('er', j.error || 'COULD NOT ACCEPT', '#ff8a8a'); if (j.st && j.st !== 'pend') { S.gone.add(c.id); setTimeout(() => { if (popUp('inc', c.id)) closePop('inc'); }, 2200); } return; }
  LOG.acc++; S.gone.add(c.id); closePop('inc'); closeList(); try { O().cornerOff('ch720in'); } catch (e) {}
  goMatch();
 }
 async function decline(c) {
  LOG.dec++; S.gone.add(c.id); closePop('inc');
  call('decline', { id: c.id }).catch(() => {});
 }
 // ---------- challenger: PENDING ----------
 function showOut() {
  const o = S.out; if (!o) return;
  const w = o.who || {}, via = o.via === 'push' ? (o.pushed === 0 ? 'OFFLINE - NOTIFICATIONS OFF? IT STAYS OPEN 5 MIN' : 'OFFLINE - SENT THEM A NOTIFICATION') : 'ONLINE - THEY GOT A POP-UP';
  pop({ id: 'out', k: o.id, accent: '#ffd23a', title: 'CHALLENGE SENT', lines: [[cn(w.u) + ' - ' + cn(w.team || 'CARD TEAM'), '#ffffff'], [via, '#9fb8c4'], ['PENDING', '#ffd23a', 'cd'], ['', '#ff8a8a', 'er', 1]], buttons: [
   ['CANCEL', '#ff8a7a', () => cancelOut()],
   ['HIDE', '#c9d6d9', () => { S.hideOut = true; closePop('out'); }]] });
  tickOut();
 }
 function tickOut() { const o = S.out; if (!o) return; const ms = +o.exp - (Date.now() + (o.skew || 0)); popLine('cd', 'PENDING - ' + mmss(Math.max(0, ms))); }
 async function cancelOut() {
  const o = S.out; if (!o) { closePop('out'); return; }
  popBusy(true);
  const j = await call('cancel', { id: o.id });
  popBusy(false);
  if (!j.ok && !j.missing) { popLine('er', j.error || 'TRY AGAIN'); return; }
  S.out = null; closePop('out'); try { O().cornerOff('ch720out'); } catch (e) {}
  if (j.st && j.st !== 'can') list('cancel');
  else toast('CHALLENGE CANCELLED');
 }
 const NOTE = { dec: ' DECLINED YOUR CHALLENGE', exp: " DIDN'T ANSWER - CHALLENGE EXPIRED", gone: ' ACCEPTED BUT YOU WERE AWAY', can: '' };
 function showNote(d) {
  S.noteUp = d.id;
  pop({ id: 'note', k: d.id, accent: d.st === 'dec' ? '#ff8a7a' : '#ffd23a', title: cn(d.who && d.who.u) + (NOTE[d.st] || ' - CHALLENGE OVER'), lines: [['CHALLENGE SOMEONE ELSE OR FIND A MATCH', '#9fb8c4', '', 1]], buttons: [
   ['OK', '#c9d6d9', () => { ack(d.id); S.noteUp = null; closePop('note'); }],
   ['CHALLENGE', '#7dff7a', () => { ack(d.id); S.noteUp = null; closePop('note'); openList(); }]] });
 }
 // ---------- the player list ----------
 const LS_ = { q: '', off: 0, next: 0, total: 0, online: [], rows: [], busy: false, err: '', seq: 0 };
 function openList() {
  if (off()) return;
  if (S.have === false) { toast('CHALLENGES COMING SOON'); return; }
  if (S.out) { S.hideOut = false; showOut(); return; }
  let el = document.getElementById('ch720list');
  if (!el) {
   el = document.createElement('div'); el.id = 'ch720list'; stop(el);
   el.style.cssText = 'position:fixed;inset:0;z-index:62;display:none;flex-direction:column;gap:6px;background:rgba(8,14,20,.97);color:#e8f4f6;padding:max(6px,env(safe-area-inset-top)) max(10px,calc(env(safe-area-inset-right) + 6px)) max(6px,env(safe-area-inset-bottom)) max(10px,calc(env(safe-area-inset-left) + 6px));box-sizing:border-box;font:bold 11px/1.25 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.3px;text-transform:uppercase;touch-action:manipulation';
   el.innerHTML = '<div style="display:flex;align-items:center;gap:8px;flex:0 0 auto"><div style="flex:1 1 auto;min-width:0"><div style="color:#ffd23a;font-size:15px;text-shadow:2px 2px 0 #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">CHALLENGE A PLAYER</div><div class="st" style="color:#9fb8c4;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">ONLINE PLAYERS FIRST - TAP A PLAYER</div></div><button type="button" data-ch="BACK" style="' + BTN('#c9d6d9') + ';flex:0 0 auto;width:84px">BACK</button></div>' +
    '<div style="display:flex;gap:8px;flex:0 0 auto"><input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" placeholder="SEARCH PLAYERS BY USERNAME" aria-label="SEARCH PLAYERS"></div>' +
    '<div class="sc" style="flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-right:4px"></div>';
   document.body.appendChild(el);
   el.querySelector('[data-ch="BACK"]').addEventListener('click', e => { e.stopPropagation(); closeList(); });
   const inp = el.querySelector('input'); let qt = 0;
   inp.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => load(true), 300); });
   inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { clearTimeout(qt); load(true); inp.blur(); } });
   inp.addEventListener('keyup', e => e.stopPropagation());
   const sc = el.querySelector('.sc');
   sc.addEventListener('scroll', () => { if (sc.scrollTop + sc.clientHeight > sc.scrollHeight - 80) load(false); }, { passive: true });
   sc.addEventListener('click', e => { const r = e.target.closest && e.target.closest('.rk15row'); if (!r || r.classList.contains('ch720x')) return; e.stopPropagation(); pick(r.dataset.u); });
  }
  el.querySelector('input').value = ''; LS_.q = '';
  el.style.display = 'flex'; S.list = true;
  load(true);
 }
 function closeList() { const el = document.getElementById('ch720list'); if (el) { el.style.display = 'none'; try { el.querySelector('input').blur(); } catch (e) {} } S.list = false; }
 const listUp = () => { const el = document.getElementById('ch720list'); return !!(el && el.style.display !== 'none'); };
 function rowHtml(r) {
  const cls = 'rk15row' + (r.on ? ' ch720on' : '') + (r.jk ? ' jk' : '') + (r.tied && !r.on ? ' tied' : '') + (r.cn === false ? ' ch720x' : '');
  const no = r.tied ? '<span class="no t">#' + Number(r.r || 0).toLocaleString() + '<br>TIED</span>' : '<span class="no">' + Number(r.r || 0).toLocaleString() + '</span>';
  const tr = r.cn === false ? 'CHALLENGES OFF' : r.tied ? 'SQUID I - NO RANKED GAME YET' : RK15.lbl(r.tier, r.div);
  let badge = ''; try { badge = RK15.tag(r.tied ? 'SQUID' : r.tier, r.tied ? 1 : r.div); } catch (e) {}
  return '<div class="' + cls + '" data-u="' + esc(r.u) + '" role="button" aria-label="CHALLENGE ' + esc(r.u) + '">' + no + badge + '<span class="nm"' + (r.pb && window.NAME750 && NAME750.tag(r.u, false, r.pb) ? ' style="' + esc(NAME750.tag(r.u, false, r.pb)) + '"' : '') + '>' + esc(RK15.safeName(r.u)) + '</span><span class="tr">' + esc(tr) + '</span>' + (r.on ? '<span class="ch720tag">ONLINE</span>' : '') + '</div>';
 }
 function paint() {
  const el = document.getElementById('ch720list'); if (!el) return;
  const sc = el.querySelector('.sc');
  let h = '';
  if (LS_.online.length) h += '<div class="ch720sh on">ONLINE NOW (' + LS_.online.length + ')</div>' + LS_.online.map(rowHtml).join('');
  if (LS_.rows.length) h += '<div class="ch720sh">' + (LS_.q ? 'MORE PLAYERS' : 'ALL PLAYERS - RANKINGS ORDER') + '</div>' + LS_.rows.map(rowHtml).join('');
  if (!LS_.online.length && !LS_.rows.length) h = '<div class="rk15more" style="text-align:center;color:#9fb8c4;padding:14px">' + esc(LS_.busy ? 'LOADING...' : LS_.err || (LS_.q ? 'NO PLAYER NAMED "' + LS_.q.toUpperCase() + '"' : 'NO PLAYERS YET')) + '</div>';
  else if (LS_.next < LS_.total) h += '<div class="rk15more" style="text-align:center;color:#9fb8c4;padding:6px">LOADING MORE...</div>';
  sc.innerHTML = h;
 }
 async function load(reset) {
  const el = document.getElementById('ch720list'); if (!el) return;
  const q = String(el.querySelector('input').value || '').trim();
  if (reset) { LS_.q = q; LS_.off = 0; LS_.next = 0; LS_.total = 0; LS_.online = []; LS_.rows = []; LS_.err = ''; } else if (LS_.busy || LS_.next >= LS_.total) return;
  const seq = ++LS_.seq; LS_.busy = true; if (reset) { paint(); el.querySelector('.sc').scrollTop = 0; }
  const j = await call('players', { q: LS_.q, off: LS_.next, n: 40 });
  if (seq !== LS_.seq) return;
  LS_.busy = false;
  if (!j.ok) { if (j.missing) S.have = false; LS_.err = j.missing ? 'CHALLENGES COMING SOON' : j.error || 'NO CONNECTION'; paint(); return; }
  S.have = true;
  const me = myU(), seen = new Set(LS_.online.concat(LS_.rows).map(r => String(r.u).toLowerCase()));
  const clean = a => (Array.isArray(a) ? a : []).filter(r => r && r.u && String(r.u).toLowerCase() !== me && !seen.has(String(r.u).toLowerCase()) && seen.add(String(r.u).toLowerCase()));
  if (reset) LS_.online = clean(j.online);
  LS_.rows = LS_.rows.concat(clean(j.rows)); LS_.next = +j.next || 0; LS_.total = +j.total || 0;
  try { el.querySelector('.st').textContent = (LS_.online.length ? LS_.online.length + ' ONLINE NOW' : 'NOBODY ONLINE RIGHT NOW') + ' - TAP A PLAYER TO CHALLENGE'; } catch (e) {}
  paint();
 }
 function pick(u) {
  const r = LS_.online.concat(LS_.rows).find(x => String(x.u) === String(u)); if (!r) return;
  if (String(r.u).toLowerCase() === myU()) return;
  pop({ id: 'ask', k: r.u, accent: '#ffd23a', title: 'CHALLENGE ' + cn(r.u) + '?', lines: [[cn(r.team || 'CARD TEAM'), '#ffd23a'], [rankTxt({ tier: r.tier, div: r.div, rank: r.r, tied: r.tied }), tierCol(r)], [r.on ? 'ONLINE - THEY GET A POP-UP (60 S)' : 'OFFLINE - THEY GET A NOTIFICATION (OPEN 5 MIN)', r.on ? '#7dff7a' : '#9fb8c4'], ['', '#ff8a8a', 'er', 1]], buttons: [
   ['CHALLENGE', '#7dff7a', () => send(r)],
   ['BACK', '#c9d6d9', () => closePop('ask')]] });
 }
 async function send(r) {
  popBusy(true); popLine('er', 'SENDING...', '#7dff7a');
  const j = await call('send', { u: r.u });
  if (!j.ok) {
   popBusy(false); popLine('er', j.error || 'COULD NOT SEND', '#ff8a8a');
   if (j.why === 'open') { closePop('ask'); list('open').then(() => { if (S.out) showOut(); }); }
   return;
  }
  LOG.sent++;
  S.out = Object.assign({}, j.out, { skew: (+j.out.now || Date.now()) - Date.now() }); S.hideOut = false; S.nextList = Date.now() + 3e3;
  closeList(); showOut();
 }
 // ---------- the CHALLENGE button on the Locker League lobby ----------
 const inLobby = () => { try { const L = Wn.RK15LL; return scr() === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && L && L.mode === 'lobby' && !L.view; } catch (e) { return false; } };
 const lobbyFree = () => { try { const L = Wn.RK15LL; return !L.more && !(typeof lobby !== 'undefined' && lobby && lobby.card) && !(Wn.V17 && V17.pop && V17.pop()) && !document.querySelector('#rk15pick[style*="flex"]'); } catch (e) { return true; } };
 const BTNY = { y: 0, h: 0, x: 0, w: 0 };
 // v590ll's lobby column calls these: CHALLENGE is a full-size button right of FIND MATCH (same row, same height, same style)
 function colW(RW) { if (off() || !inLobby()) return 0; return Math.max(46, Math.round(RW * .38)); }
 function drawCol(x, y, w, h, live) {
  const soon = S.have === false || (Wn.RK15 && RK15.down), pend = !!S.out;
  const bg = soon ? '#7f8f99' : pend ? '#ffd23a' : '#ff9a4a', sub = soon ? 'COMING SOON' : pend ? 'PENDING - ' + cn(S.out.who && S.out.who.u) : 'PICK A PLAYER';
  BTNY.x = x; BTNY.y = y; BTNY.w = w; BTNY.h = h;
  live = live && lobbyFree() && !popUp() && !listUp();
  if (live) hit('CH720 CHALLENGE', x, y, w, h, () => { if (soon) { toast('CHALLENGES COMING SOON'); return; } openList(); }, 'CHALLENGE');
  RK15.btn(x, y, w, h, bg, null, { noLabel: 1 });
  const lab = 'CHALLENGE', fg = '#0b1a20', tw = textW(lab, 1) + 6, ty = y + Math.max(2, Math.round((h - 5 - 8) / 2));
  if (tw <= w - 4) { const x0 = Math.round(x + (w - tw) / 2); for (let i = 0; i < 3; i++) rect(x0 + i, ty + Math.round(i / 2), 1, Math.max(1, 5 - 2 * Math.round(i / 2)), fg); text(lab, x0 + 6, ty, 1, fg); }
  else RK15.miniFit(lab, x + w / 2, ty + .5, w - 4, fg, .9);
  RK15.miniFit(sub, x + w / 2, ty + 8, w - 6, 'rgba(11,26,32,.75)', .75);
 }
 // ---------- main loop ----------
 function tick() {
  const o = O();
  if (off() || !signed()) { if (o) { o.cornerOff('ch720in'); o.cornerOff('ch720out'); } if (popUp()) closePop(); closeList(); return; }
  const t = Date.now(), game = inGame(), lob = inLobby();
  // polling: at boot at once; 3 s while my challenge is out (heartbeat); 5 s in the online lobby / list; else the pulse brings incoming
  const every = S.have === false ? 6e5 : S.out ? 3e3 : (lob || listUp()) ? 5e3 : (o && o.P && o.P.have) ? 6e4 : 15e3;
  if (!S.busy && (t >= S.nextList || !S.booted) && !document.hidden) { S.nextList = t + every; list('tick'); }
  if (S.out && S.nextList - t > 3e3) S.nextList = t + 3e3;
  // incoming
  const c = PF().c ? null : curInc();
  if (!c) { o.cornerOff('ch720in'); if (popUp('inc')) closePop('inc'); if (S.pend) S.pend = null; }
  else if (game) {
   if (popUp('inc')) closePop('inc');
   const w = c.who || {};
   o.corner('ch720in', { text: S.pend === c.id ? cn(w.u) + ' - ANSWER AFTER THIS GAME ' + mmss(left(c)) : cn(w.u) + ' WANTS TO CHALLENGE YOU ' + mmss(left(c)), dot: '#7dff7a', tap: () => { S.pend = c.id; }, close: () => { S.gone.add(c.id); S.pend = null; o.cornerOff('ch720in'); } });
  } else {
   o.cornerOff('ch720in');
   if (popUp('inc', c.id)) tickInc(c);
   else if (!introUp() && !popUp('ask') && !popUp('out') && !(popUp('inc') && S.pop === 'inc') && scr() !== 'final') {
    if (popUp('note')) closePop('note'), S.noteUp = null; // an incoming challenge first; the note comes back
    showInc(c);
   }
  }
  if (popUp() && popEl() !== document.body.lastElementChild) { const t2 = document.getElementById('ch720toast'); if (!(t2 && t2 === document.body.lastElementChild && popEl().nextElementSibling === t2)) document.body.appendChild(popEl()); } // stay the top layer: a pop-up added later waits under mine
  if (popUp('inc') && popEl().dataset.k && !S.inc.some(x => x.id === popEl().dataset.k && left(x) > 0 && !S.gone.has(x.id))) closePop('inc'); // cancelled / expired / answered elsewhere
  // outgoing
  if (S.out) {
   if (game) { // a game started: I can't be pulled into a match now -> cancel it
    const id = S.out.id; S.out = null; closePop('out'); o.cornerOff('ch720out'); call('cancel', { id: id }).then(j => { if (j && j.st === 'acc') list('race'); }).catch(() => {});
   } else {
    const ms = +S.out.exp - (t + (S.out.skew || 0));
    if (popUp('out')) tickOut();
    else if (S.hideOut || popUp()) o.corner('ch720out', { text: 'CHALLENGE PENDING: ' + cn(S.out.who && S.out.who.u) + ' ' + mmss(Math.max(0, ms)), dot: '#ffd23a', tap: () => { S.hideOut = false; showOut(); }, close: () => cancelOut() });
    else showOut();
    if (popUp('out') || !S.hideOut) o.cornerOff('ch720out');
   }
  } else { o.cornerOff('ch720out'); if (popUp('out')) { closePop('out'); } }
  // results of my challenges (DECLINED / EXPIRED / AWAY): only in the online lobby, never over another pop-up
  if (!S.out && lob && !popUp() && !listUp() && lobbyFree()) { const d = S.done.find(x => x.st !== 'acc' && x.st !== 'can'); if (d) showNote(d); }
  for (const d of S.done) if (d.st === 'can') ack(d.id);
  // back on the menu after the match: the pop-ups that waited under mine come back
  if (S.stash && !game && (scr() === 'menu') && !(Wn.RLNET && (RLNET.code || RLNET.inGame)) && !(Wn.RK15LL && /search|found|offer/.test(RK15LL.mode || ''))) unstash();
 }
 setInterval(() => { try { tick(); } catch (e) { fail('tick', e); } }, 500);
 try { new MutationObserver(() => { try { const el = popEl(); if (el && el.style.display !== 'none' && document.body.lastElementChild !== el && !(document.body.lastElementChild && document.body.lastElementChild.id === 'ch720toast')) document.body.appendChild(el); } catch (e) {} }).observe(document.body, { childList: true }); } catch (e) { fail('mo', e); } // a pop-up added later goes under mine at once
 document.addEventListener('visibilitychange', () => { if (!document.hidden) S.nextList = 0; });
 // the pulse (v680net) carries the incoming challenges: an open app shows the pop-up within one pulse
 try { O() && O().sub(P => { if (off()) return; if (Array.isArray(P.ch)) { S.have = S.have === false ? null : S.have; mergeInc(P.ch, true); } }); } catch (e) { fail('sub', e); }
 // the old queue pop-up is gone (v683qpop is no longer loaded): its Live-Ops row too
 try {
  const LO = Wn.RK15 && RK15.LIVEOPS;
  if (Array.isArray(LO)) { for (let i = LO.length - 1; i >= 0; i--) if (LO[i] && LO[i].id === 'mode_qpop683') LO.splice(i, 1); if (!LO.some(x => x.id === 'mode_chal720')) LO.push({ id: 'mode_chal720', kind: 'mode', name: 'ONLINE CHALLENGE', past: false, text: 'CHALLENGE on the Locker League lobby: pick any player (online first). Online = pop-up 60 s, offline = push 5 min. Normal ranked match.' }); }
 } catch (e) { fail('liveops', e); }
 if (!Wn.__rl_no720chal) Wn.__rl_no683qpop = true; // if an old loader still loads the queue pop-up: off (this replaces it)
 Wn.CH720 = { LOG, S, off, call, colW, drawCol, list, openList, closeList, showInc, setPref, pop, closePop, popUp, listUp, BTN: BTNY, stash, unstash, get have() { return S.have; } };
})();
