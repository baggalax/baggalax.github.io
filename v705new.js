/* v705new.js - BAGGA LAX 1.6.2 / 1.7 (Friday): NEW-PLAYER EXPERIENCE (core). Fresh-player playtest, Dec 12 2026.
 * Bug (playtest): first launch = intro + ACCOUNT screen (tiny offline link, raw "BAD ANSWER (501)") + 14-card UI tour +
 *  17-step main tutorial + yard-sale pop-ups + starter gift with no words, ~45 taps to the first faceoff. Grey "LOCKED"
 *  hero, dimes never explained, locked slots never say how to unlock, stacked jargon in the first games.
 * Cause: every system greets a brand-new save on its own (v37a account gate, v618 UI tour, tut26 'new in the yard sale',
 *  v598 gift, v27 collect queue); no single "is this a new player" state.
 * Fix (add-on only; game.js / items17 / index.html / sw.js untouched; no item ids, storage keys of others or net messages):
 *  - OB705 state (NEW key rl_ob705 = { v, nw, g, acct, tips, foa }): nw = this save started under the new onboarding
 *    (v618 fresh + main tutorial not done + no rl_ob705 yet). Existing saves get nw 0 = old behaviour except where noted.
 *  - ACCOUNT (Charlie Dec 12: stays the FIRST screen for new saves, v37a gate): PLAY OFFLINE is the secondary button. /
 *    NOT NOW); account stays reachable from PLAY > FRIENDS. Every account screen (all players): a big PLAY OFFLINE button,
 *    plain error words ("CAN'T REACH THE SERVER. YOU CAN PLAY OFFLINE."), invite banner compact / hidden while signed out,
 *    the online gate says MAKE AN ACCOUNT TO PLAY ONLINE; after signing up from LOCKER LEAGUE you go back to it.
 *  - New saves: no "NEW IN THE YARD SALE" pop-up (catalog marked seen), the v27 collect queue waits until the main
 *    tutorial is over (v705gift.js queues the starter gifts), friendly default hero + PLAY QUICK GAME TO PICK YOUR TEAM.
 *  - Discovery (all players, no new pop-ups): tap the dime counter = HOW TO EARN DIMES bubble (GET DIMES opens the old
 *    screen); tap an empty gear / crew slot = one HOW TO GET line; locker sections with nothing owned sit behind SHOW LOCKED
 *    (owned first); starter gift reveal says 13 ROOKIE CARDS - NAME THEM IN THE LOCKER ROOM and a flipped card opens his
 *    editor; 1.7: NEW? TRY FACEOFF ACADEMY link on a new player's first faceoff (opens FOA after that game).
 *  - In-game labels (THEIR D/O, OFF tags, coach call-outs) are NOT touched (Charlie, Dec 12).
 * Kill switch: window.__rl_no705new = true (MASTER: also turns off v705tut / v705flow / v705gift = old flow). Test hook OB705.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.OB705) return;
 const off = () => !!(Wn.__rl_no705new || Wn.__rl_v124gb);
 const O = Wn.OB705 = { err: [], log: [], off: off };
 if (off()) return;
 const fail = (w, e) => { try { if (O.err.length < 30) O.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); } catch (x) {} };
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const rt = () => performance.now() / 1e3;
 const stageIdle = () => { try { const st = D.getElementById('stage'); if (st && st.offsetParent !== null && (st.innerText || '').trim()) return false; if (Wn.V17 && V17.modal && V17.modal()) return false; return SCR() === 'menu'; } catch (e) { return false; } };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const signed = () => { try { return !!(Wn.V23 && V23.signedIn()); } catch (e) { return false; } };
 const online = G => { try { G = G || G0(); return !!(G && (G.online || G.meta && G.meta.online)) || !!(Wn.RLNET && RLNET.inGame); } catch (e) { return false; } };

 /* ---------------- fake 'legacy' save = brand-new (Jonny QA round 8) ----------------
  * Cause: game.js tutGate marks a save as an old pre-tutorial player (rl_tutDone = 'legacy') when ANY rl_ key exists at
  * boot. If storage is wiped while the page is open (QA harness clear + reload, a wipe from outside the app), the old
  * page's pagehide save writes rl_v17 / rl_invbak550 / rl_vets489start before the reload, so a brand-new player boots as
  * 'legacy': no fresh onboarding, no account screen, and the old SHOOTING TUTORIAL (tut26) can start.
  * Fix: a 'legacy' save with nothing played or earned (0 games, 0 packs, 0 dimes earned, no trophies, no account, no
  * rl_ob705 yet) IS a new player: v618 fresh state restored, tut26 / WHAT'S NEW left done, a running tut26 game closed. */
 try {
  let ob0 = null; try { ob0 = JSON.parse(localStorage.getItem('rl_ob705') || 'null'); } catch (e) {}
  if ((!ob0 || !(ob0.g | 0) && !ob0.lob && !ob0.acct) && localStorage.getItem('rl_tutDone') === '"legacy"' && !signed()) {
   if (ob0 && !ob0.nw) localStorage.removeItem('rl_ob705');   // written by the same wiped session: rebuilt below
   const st = Wn.V17 && V17.ST && V17.ST(), s0 = st && st.stats || {};
   const empty = st && !(s0.games | 0) && !(s0.packs | 0) && !(s0.earned | 0) && !(s0.wins | 0) && !(s0.spent | 0) && !(s0.chinos | 0) && !Object.keys(st.trophies || {}).length;
   const T6 = Wn.TUT618;
   if (empty && T6 && T6.S && !T6.S.main) {
    localStorage.removeItem('rl_tutDone');
    T6.S.fresh = 1; T6.S.nw = 1; T6.S.cur = null; try { T6.save(); } catch (e) {}
    lsS('tut26', true);
    try { if (Wn.TUT26 && TUT26.active && TUT26.active()) { TUT26.finish(); menuMsg = null; } } catch (e) {}
    try { const G = G0(); if (G && G.tutorial) { game = null; screen = 'menu'; } } catch (e) {}
    Wn.__rl_no641nwfresh = false;
    try { if (Wn.TUT627 && TUT627.K) { TUT627.K.nw = 1; lsS('tut627', TUT627.K); } } catch (e) {}
    try { if (Wn.TUT651 && TUT651.VER) lsS('tut651', { v: TUT651.VER }); } catch (e) {}
    O.log.push('fake legacy -> new');
   }
  }
 } catch (e) { fail('legacy', e); }

 /* ---------------- state: who is new ---------------- */
 let S = lsG('ob705', null);
 if (!S || typeof S !== 'object') {
  let nw = 0;
  try { const T = Wn.TUT618; nw = T && T.S && T.S.fresh && !T.S.main && !lsG('tutDone', false) ? 1 : 0; } catch (e) {}
  S = { v: 1, nw: nw, g: 0, acct: 0, tips: {}, foa: 0, t: Date.now() };
  lsS('ob705', S);
 }
 S.tips = S.tips || {};
 const save = () => lsS('ob705', S);
 O.S = S; O.save = save;
 O.isNew = () => !off() && !!S.nw;
 O.newbieGame = () => O.isNew() && (S.g | 0) < 3;
 O.log.push('nw=' + S.nw);
 // a new player never gets the old SHOOTING TUTORIAL (tut26): it is marked done and closed if it already started
 function noTut26() {
  if (!S.nw || off()) return;
  try {
   if (!lsG('tut26', false)) lsS('tut26', true);
   if (Wn.TUT26 && TUT26.active && TUT26.active()) { TUT26.finish(); try { menuMsg = null; } catch (e) {} O.log.push('tut26 closed'); }
   for (const c of D.querySelectorAll('#tut26card')) if (!c.dataset.ob705 && !c.dataset.g705) { c.remove(); O.log.push('tut26 card removed'); }   // its 'NEW SHOOTING!' intro card
   // 1.7: the @WATCHMOREBOX update news is for returning players (v638wmbnews read rl_tutDone = 'legacy' as returning)
   if (Wn.WMBN638) { if (!localStorage.getItem('rl_x638news')) localStorage.setItem('rl_x638news', String(Date.now())); const n = D.getElementById('x638news'); if (n && (S.g | 0) < 1) { n.remove(); O.log.push('news removed'); } }
  } catch (e) { fail('tut26', e); }
 }
 noTut26(); { let n = 0; const iv = setInterval(() => { noTut26(); if (++n > 60) clearInterval(iv); }, 300); }

 /* ---------------- games finished (offline, not practice / tutorial) ---------------- */
 const seenG = new WeakSet();
 setInterval(() => {
  try {
   const G = G0(); if (!G || seenG.has(G)) return;
   if (G.over && !G.practice && !G.tutorial && SCR() === 'final') { seenG.add(G); S.g = (S.g | 0) + 1; save(); O.log.push('game ' + S.g); }
  } catch (e) { fail('games', e); }
 }, 500);

 /* ---------------- one-line tips (one at a time, bottom centre, never over pause) ---------------- */
 let tipEl = null, tipQ = [], tipUntil = 0;
 function tipShow(s) {
  if (!tipEl) {
   tipEl = D.createElement('div'); tipEl.id = 'ob705tip';
   tipEl.style.cssText = 'position:fixed;left:50%;bottom:max(46px,calc(env(safe-area-inset-bottom) + 40px));transform:translateX(-50%);z-index:8800;pointer-events:none;max-width:min(420px,56vw);background:rgba(11,26,32,.86);border-top:1px solid #ffe14d;box-shadow:0 1px 0 #000;color:#fff;font:bold 9px/1.25 "Courier New",ui-monospace,monospace;text-transform:uppercase;padding:2px 6px;text-align:center;display:none';
   D.body.appendChild(tipEl);
  }
  tipEl.textContent = s; tipEl.style.display = 'block'; tipUntil = rt() + 3.6;
 }
 function tip(k, s) {   // once per save per key
  if (off() || S.tips[k]) return false;
  S.tips[k] = 1; save();
  if (tipQ.length < 2) tipQ.push(s);
  return true;
 }
 O.tip = tip;
 setInterval(() => {
  try {
   if (tipEl && tipEl.style.display === 'block' && rt() > tipUntil) tipEl.style.display = 'none';
   if ((!tipEl || tipEl.style.display !== 'block') && tipQ.length) tipShow(tipQ.shift());
  } catch (e) {}
 }, 250);

 /* ---------------- 1) PLAY FIRST, ACCOUNT LATER ---------------- */
 // Charlie (Dec 12): MAKE AN ACCOUNT is the first screen again for new players (v37a gate as before)
 // account screen (all players): big PLAY OFFLINE, plain errors, online-gate words, invite banner
 const st = D.createElement('style');
 st.textContent = '#acct23 #a37skip,#acct23 #ob705off{display:block;margin:6px auto 0;min-height:34px;min-width:180px;padding:6px 14px;font:bold 12px "Courier New",ui-monospace,monospace!important;text-transform:uppercase;background:#3a4a55!important;color:#e8f4f8!important;text-decoration:none!important;border:2px solid #8fe3f0;box-shadow:0 2px 0 #000!important;cursor:pointer}' +
  '#acct23 #ref40fr{min-height:0!important;padding:3px 8px!important;margin:2px 0!important;font-size:10px!important}#acct23.ob705out #ref40fr{display:none!important}';
 D.head.appendChild(st);
 const PLAIN = 'CAN\'T REACH THE SERVER. YOU CAN PLAY OFFLINE.';
 const RAW = /BAD ANSWER|\(\d{3}\)|FAILED TO FETCH|NETWORK|NO CONNECTION|LOAD FAILED|TIMED? ?OUT|SERVER ERROR/i;
 function plainErr(s) { return s && RAW.test(s) ? PLAIN : s; }
 O.plainErr = plainErr;
 function decorate(root) {
  try {
   const sin = signed();
   root.classList.toggle('ob705out', !sin);
   const e = root.querySelector('#e23'); if (e && e.textContent && RAW.test(e.textContent)) e.textContent = PLAIN;
   try { if (V23.st && V23.st.err && RAW.test(V23.st.err)) V23.st.err = PLAIN; } catch (x) {}
   const h1 = root.querySelector('.top h1');
   const hTxt = h1 ? (h1.textContent || (h1.querySelector('img') || {}).alt || '') : '';
   const gate = /SIGN IN TO PLAY ONLINE|MAKE AN ACCOUNT TO PLAY ONLINE/.test(hTxt);
   if (gate && !/MAKE AN ACCOUNT/.test(hTxt)) h1.textContent = 'MAKE AN ACCOUNT TO PLAY ONLINE';
   if (gate) { const g = root.querySelector('#g23'); if (g && !/^FREE, 10/.test(g.textContent)) g.textContent = 'FREE, 10 SECONDS. THEN YOU GO STRAIGHT TO ONLINE.'; }
   const a37 = root.querySelector('#a37skip');
   if (a37 && a37.textContent !== 'PLAY OFFLINE') a37.textContent = 'PLAY OFFLINE';
   let b = root.querySelector('#ob705off');
   const want = !sin && !a37;
   if (want && !b) {
    b = D.createElement('button'); b.type = 'button'; b.id = 'ob705off'; b.textContent = gate ? 'PLAY OFFLINE INSTEAD' : 'PLAY OFFLINE';
    b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); try { SFX.tap && SFX.tap(); } catch (x) {} try { if (Wn.A37 && A37.open) A37.skip(); else V23.close(); } catch (x) { fail('offbtn', x); } try { if (SCR() === 'online') screen = 'menu'; } catch (x) {} });
    root.appendChild(b);
   } else if (!want && b) b.remove();
  } catch (e) { fail('decorate', e); }
 }
 let acctMo = null;
 setInterval(() => {
  try {
   const root = D.getElementById('acct23'); if (!root) return;
   if (!acctMo) { acctMo = new MutationObserver(() => { if (!off()) decorate(root); }); acctMo.observe(root, { childList: true, subtree: true, characterData: true }); }
   if (root.offsetParent || root.style.display === 'block') decorate(root);
  } catch (e) { fail('acctTick', e); }
 }, 600);
 // online gate from LOCKER LEAGUE: after signing up, back to the Locker League (net.js gate already opens ONLINE)
 let gateFrom = null;
 try {
  if (Wn.V23 && typeof V23.open === 'function') {
   const OP = V23.open;
   V23.open = function (t, o) {
    try { if (!off() && o && o.gate && !signed()) gateFrom = /v590ll/.test(String(new Error().stack)) ? 'll' : 'net'; } catch (e) {}
    return OP.apply(this, arguments);
   };
  }
 } catch (e) { fail('v23open', e); }
 setInterval(() => {
  try {
   if (!gateFrom) return;
   if (signed()) {
    const f = gateFrom; gateFrom = null;
    if (f === 'll') setTimeout(() => { try { if (V23.isOpen && V23.isOpen()) V23.close(); screen = 'menu'; RK15LL.open(); O.log.push('ll after signup'); } catch (e) { fail('llback', e); } }, 900);
   } else if (!(V23.isOpen && V23.isOpen())) gateFrom = null;
  } catch (e) {}
 }, 400);

 /* ---------------- new saves: quiet first minutes ---------------- */
 // "NEW IN THE YARD SALE": a new save has seen the whole catalog
 if (S.nw && !S.ys) {
  Wn.__rl_skip26 = true;
  const iv = setInterval(() => { try { if (Wn.TUT26 && TUT26.catalog && TUT26.catalog() && TUT26.catalog().length) { TUT26.markSeen(); S.ys = 1; save(); Wn.__rl_skip26 = false; clearInterval(iv); O.log.push('ys seen'); } } catch (e) { fail('ys', e); } }, 800);
 }
 // the v27 collect queue (free packs, gifts) waits until the main tutorial is over (v27's menuFree27 waits while a
 // #tut26card exists - the retired tut26 card id, used here as a hidden "not now" marker)
 setInterval(() => {
  try {
   const T = Wn.TUT618, busy = !off() && S.nw && T && T.S && (!T.S.main || T.on || (S.g | 0) < 1 || !S.lob || (Wn.TUT705 && TUT705.LT && TUT705.LT.on) || (Wn.GIFT705 && GIFT705.ready === false));
   let m = D.querySelector('#tut26card[data-ob705]');
   if (busy && !m) { m = D.createElement('div'); m.id = 'tut26card'; m.dataset.ob705 = '1'; m.style.display = 'none'; D.body.appendChild(m); }
   else if (!busy && m && m.dataset.ob705) m.remove();
  } catch (e) { fail('q27', e); }
 }, 300);

 /* ---------------- canvas text / fx filters (lobby hero, first-games jargon) ---------------- */
 const heroNew = () => O.isNew() && SCR() === 'menu';
 const FRIEND = { jersey: '#ff7a3a', trim: '#2cc4dc', helm: '#ff7a3a' };
 try {
  const LK = Wn.lobbyKit; if (typeof LK === 'function') Wn.lobbyKit = function (tid) { if (!tid && heroNew()) return FRIEND; return LK.apply(this, arguments); };
  for (const n of ['lobbyRoom', 'lobbySitter', 'lobbyHero']) {
   const F = Wn[n]; if (typeof F !== 'function') continue;
   const ix = n === 'lobbyRoom' ? 2 : n === 'lobbySitter' ? 4 : 5;   // the 'locked' argument
   Wn[n] = function () { if (heroNew() && arguments[ix] === true) { const a = Array.prototype.slice.call(arguments); a[ix] = false; return F.apply(this, a); } return F.apply(this, arguments); };
  }
 } catch (e) { fail('hero', e); }
 // Charlie (Dec 12): no jargon hiding / one-time tips in games - THEIR D/O, OFF / follow tags and coach call-outs always show.
 try {
  const T0 = Wn.text;
  if (typeof T0 === 'function') Wn.text = function (s, x, y, sc, col, al, sh) {
   if (typeof s === 'string' && heroNew()) {
    if (s === 'LOCKED') return T0.call(this, 'ROOKIE', x, y, sc, '#ffffff', al, sh);
    if (s === 'NO TEAM YET') { T0.call(this, 'PLAY QUICK GAME', x, y - 5, 1, '#ffe14d', al, '#000'); return T0.call(this, 'TO PICK YOUR TEAM', x, y + 5, 1, '#ffe14d', al, '#000'); }
   }
   return T0.apply(this, arguments);
  };
 } catch (e) { fail('text', e); }

 /* ---------------- canvas taps: dime counter, empty slots ---------------- */
 let bub = null;
 function bubble(html, at, btn) {
  if (!bub) {
   bub = D.createElement('div'); bub.id = 'ob705bub';
   bub.style.cssText = 'position:fixed;z-index:8900;background:rgba(11,26,32,.96);border-top:2px solid #ffe14d;box-shadow:0 3px 0 #000;color:#e8f4f8;font:bold 10px/1.35 "Courier New",ui-monospace,monospace;text-transform:uppercase;padding:6px 9px;max-width:min(300px,80vw);display:none';
   D.body.appendChild(bub);
   const close = ev => { if (bub.style.display === 'block' && !bub.contains(ev.target)) bub.style.display = 'none'; };
   D.addEventListener('pointerdown', close, true);
   ['pointerdown', 'touchstart', 'mousedown'].forEach(t => bub.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  }
  bub.innerHTML = html; bub.style.display = 'block';
  const r = at || { x: 10, y: 10 };
  bub.style.left = Math.max(8, Math.min(innerWidth - 310, Math.round(r.x))) + 'px'; bub.style.top = Math.max(6, Math.min(innerHeight - 120, Math.round(r.y))) + 'px';
  if (btn) { const b = bub.querySelector('[data-ob]'); if (b) b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); bub.style.display = 'none'; try { btn(); } catch (e) { fail('bubbtn', e); } }; }
  clearTimeout(bub.__t); bub.__t = setTimeout(() => { if (bub) bub.style.display = 'none'; }, btn ? 8000 : 3200);
  bub.__scr = SCR();
 }
 O.bubble = bubble;
 setInterval(() => { try { if (bub && bub.style.display === 'block' && SCR() !== bub.__scr) bub.style.display = 'none'; } catch (e) {} }, 200);
 function cssPt(x, y) { const u = D.getElementById('ui') || D.getElementById('game'); if (!u) return { x: x, y: y }; const r = u.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + y / H * r.height }; }
 const DIMES = '<div style="color:#ffe14d;font-size:12px;margin-bottom:3px">HOW TO EARN DIMES</div>WIN A GAME: +4<br>LOSE A GAME: +2<br>WEEKLY CHALLENGES<br>LOCKER SALES BAR FULL (50): +10<br>RANKED RUSH HOUR WINS (4:00-5:30 PM ET)<div style="margin-top:5px;text-align:right"><button type="button" data-ob="1" style="font:inherit;background:#7dff7a;color:#0b1a20;border:2px solid #0b1a20;box-shadow:0 2px 0 #000;padding:4px 8px">GET DIMES</button></div>';
 const SLOT = { HELMET: 'helmet', COLLAR: 'collar', 'BADGE/PADS': 'pads', SHORTS: 'shorts', CLEATS: 'cleats', STICK: 'stick', TAPE: 'tape', CELLY: 'celly' };
 function ownsSlot(lab) {
  try {
   const st = V17.ST(), inv = st && st.inv || {}, k = SLOT[lab]; if (!k) return true;
   for (const it of V17.I) { if (!(inv[it.id] > 0)) continue; const s = String(it.slot || it.sec || it.cat || '').toLowerCase(); if (s === k || s.indexOf(k) === 0 || k === 'pads' && /pad|badge/.test(s)) return true; }
   return false;
  } catch (e) { return true; }
 }
 try {
  const HIT = Wn.hit;
  if (typeof HIT === 'function') Wn.hit = function (key, x, y, w, h, fn, label) {
   try {
    if (!off() && typeof fn === 'function' && typeof label === 'string' && SCR() === 'menu') {
     if (/^(CHINOS|DIMES) /.test(label)) { const f0 = fn; fn = function () { const p = cssPt(x, y + h + 2); bubble(DIMES, p, () => f0.apply(this, arguments)); }; fn.direct = f0.direct; }
     else { const m = /^GEAR (.+)$/.exec(label); if (m && SLOT[m[1]]) { const f0 = fn, lab = m[1]; fn = function () { const r = f0.apply(this, arguments); try { if (!ownsSlot(lab)) bubble('HOW TO GET A ' + esc(lab) + ': YARD SALE PACKS, WEEKLY CHALLENGES, PASS LEVELS.', cssPt(x + w + 2, y)); } catch (e) {} return r; }; fn.direct = f0.direct; }
      else if (label === 'CREW') { const f0 = fn; fn = function () { const r = f0.apply(this, arguments); try { const st = V17.ST(); if (!st || !st.crew || !Object.keys(st.crew).length) bubble('HOW TO GET CREW CARDS: YARD SALE PACKS + THE PASS.', cssPt(x + w + 2, y)); } catch (e) {} return r; }; fn.direct = f0.direct; } }
    }
   } catch (e) { fail('hitwrap', e); }
   return HIT.call(this, key, x, y, w, h, fn, label);
  };
 } catch (e) { fail('hit', e); }

 /* ---------------- locker: SHOW LOCKED + owned first ---------------- */
 let showLocked = false;
 const HOW = [[/MASCOT/, 'MASCOT PACKS (YARD SALE)'], [/COACH/, 'COACH CARDS: PACKS + WIN A TITLE'], [/LEGENDARY/, 'WIN A TITLE + FLIP CARDS'], [/CAREER/, 'FINISH A CAREER (PLAY > CAREER)'], [/LEGACY/, 'LEGACY PACKS + PASS LEVELS'], [/BOX/, 'BOX PLAYER PACKS (YARD SALE)'], [/CREW/, 'YARD SALE PACKS + THE PASS'], [/./, 'YARD SALE PACKS, WEEKLY CHALLENGES, PASS LEVELS']];
 function lockerTick() {
  const L = D.getElementById('lockList'); if (!L || L.dataset.ob705 === (showLocked ? '2' : '1')) return;
  let hid = 0;
  for (const sec of L.querySelectorAll(':scope > .sec17')) {
   if (sec.classList.contains('bc601')) continue;   // FIELD / BOX headers
   const txt = sec.innerText || '', n = sec.querySelectorAll('.c17').length, lk = sec.querySelectorAll('.c17.lk').length;
   const head = txt.slice(0, 60), empty = /(^|\s)0 OWNED/.test(head) || /(^|\s)0 \/ \d+/.test(head) || (n > 0 && lk === n);
   if (empty) { sec.style.display = showLocked ? '' : 'none'; hid++; if (!sec.querySelector('.ob705how')) { const h = (HOW.find(r => r[0].test(txt.split('\n')[0])) || HOW[HOW.length - 1])[1]; const d = D.createElement('div'); d.className = 'ob705how'; d.style.cssText = 'color:#8fe3f0;font-size:9px;margin:1px 0 3px'; d.textContent = 'HOW TO GET: ' + h; const hd = sec.firstElementChild; if (hd && hd.nextSibling) sec.insertBefore(d, hd.nextSibling); else sec.appendChild(d); } }
   else if (lk) {   // owned first inside a mixed section
    const ks = [...sec.querySelectorAll('.c17.lk')]; for (const k of ks) { const p = k.parentElement; if (p && p.lastElementChild !== k) p.appendChild(k); }
   }
  }
  let b = D.getElementById('ob705lk');
  if (hid) {
   if (!b) { b = D.createElement('button'); b.type = 'button'; b.id = 'ob705lk'; b.style.cssText = 'display:block;margin:6px auto;font:bold 11px "Courier New",ui-monospace,monospace;text-transform:uppercase;background:#3a4a55;color:#cfe;border:2px solid #0b1a20;box-shadow:0 2px 0 #000;padding:6px 12px';
    b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); showLocked = !showLocked; L.dataset.ob705 = ''; lockerTick(); }); }
   b.textContent = showLocked ? 'HIDE LOCKED' : 'SHOW LOCKED (' + hid + ')';
   if (b.parentElement !== L) L.appendChild(b);
  }
  L.dataset.ob705 = showLocked ? '2' : '1';
 }
 setInterval(() => { try { if (!off() && SCR() === 'locker17') lockerTick(); } catch (e) { fail('locker', e); } }, 350);

 /* ---------------- starter gift reveal: words + tap a card = his editor ---------------- */
 function giftTick() {
  const s = D.getElementById('stage'); if (!s || SCR() !== 'pack17') return;
  const hd = s.querySelector('.hd .tt, .hd div'); const t0 = s.querySelector('.hd') ? s.querySelector('.hd').innerText : '';
  if (!/STARTER GIFT/.test(t0)) return;
  const n = s.querySelectorAll('.pack17 > *').length || 13;
  const sub = s.querySelector('.hd .st'); const want = n + ' ROOKIE CARDS - NAME THEM IN THE LOCKER ROOM';
  if (sub && sub.textContent !== want) sub.textContent = want;
  void hd;
 }
 setInterval(() => { try { if (!off()) giftTick(); } catch (e) { fail('gift', e); } }, 300);
 D.addEventListener('click', ev => {
  try {
   if (off() || SCR() !== 'pack17') return;
   const c = ev.target.closest && ev.target.closest('.pack17 .fl17'); if (!c || !/\bon\b/.test(c.className)) return;
   const s = D.getElementById('stage'); if (!s || !/STARTER GIFT/.test(s.querySelector('.hd') ? s.querySelector('.hd').innerText : '')) return;
   const i = +c.dataset.v, list = Wn.WT598 && WT598.gift && WT598.gift.cards; if (!list || !list[i]) return;
   const pid = String(list[i]).split(/[|:]/).pop();
   ev.preventDefault(); ev.stopPropagation();
   V17.openLocker();
   setTimeout(() => { try { PANEL_ACT.v22card(pid); if (typeof panelDirty === 'function') panelDirty(); O.log.push('gift edit ' + pid); } catch (e) { fail('giftEd', e); } }, 60);
  } catch (e) { fail('giftClick', e); }
 }, true);

 /* ---------------- 1.7: NEW? TRY FACEOFF ACADEMY (first faceoff of a new player) ---------------- */
 let foaEl = null;
 setInterval(() => {
  try {
   const has = !!(Wn.FOA636 || Wn.FOATUT638), G = G0();
   const want = has && O.isNew() && !S.foa && G && SCR() === 'faceoff' && !G.practice && !online(G) && !(G.meta && G.meta.foa636);
   if (want && !foaEl) {
    foaEl = D.createElement('button'); foaEl.type = 'button'; foaEl.id = 'ob705foa'; foaEl.textContent = 'NEW? TRY FACEOFF ACADEMY';
    foaEl.style.cssText = 'position:fixed;left:max(8px,env(safe-area-inset-left));bottom:max(6px,env(safe-area-inset-bottom));z-index:8700;font:bold 9px "Courier New",ui-monospace,monospace;background:rgba(11,26,32,.85);color:#8fe3f0;border:1px solid #2cc4dc;padding:3px 6px;text-decoration:underline';
    foaEl.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); S.foa = 2; save(); foaEl.remove(); foaEl = null; tip('foa', 'FACEOFF ACADEMY OPENS AFTER THIS GAME.'); });
    D.body.appendChild(foaEl);
   } else if (!want && foaEl) { foaEl.remove(); foaEl = null; if (S.foa !== 2 && G && SCR() !== 'faceoff' && has && O.isNew()) { S.foa = 1; save(); } }
   if (S.foa === 2 && SCR() === 'menu' && !G) { S.foa = 1; save(); setTimeout(() => { try { LOB604.runMode('foa636'); } catch (e) { fail('foaOpen', e); } }, 400); }
  } catch (e) { fail('foa', e); }
 }, 400);
})();
