/* v602pass.js - BAGGA LAX 1.6 B5: PASSES - ITEM TYPE ON EVERY TILE + TAP TO PREVIEW, WINTER PASS LETTY RULE + PLACEMENT.
 * Charlie's B5 spec:
 *  - WINTER PASS + REGULAR PASS: every reward tile shows its item TYPE (SHORTS, CELLY, STICK, SHOES, RUN OUT, CHEST, HELMET,
 *    PACK ...). Tapping a tile opens a PREVIEW: gear ON A PLAYER (the game's own gear bake), cellys PLAY (the shop
 *    preview, v600cprev / v602fix), packs list what is inside, everything else its card.
 *  - WINTER PASS LETTY: Letty from ANY game mode counts (not only box), but only AFTER the pass is bought. Nothing before
 *    purchase counts (v601winter counted box games before you bought: that XP is now taken back the same frame, quietly).
 *    Same values in every mode: +9 a win, +3 a loss (5 = 1 level), like the regular pass levels.
 *  - PLACEMENT: main screen = a WINTER PASS tile right under PASS (the row below, left column); box lobby = the PASS tile
 *    IS the Winter Pass there (the regular pass is not in the box lobby).
 * No new ids or storage keys (the winter pass save is v601winter's rl_winter601). Kill switch: window.__rl_no602pass.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PASS602 || !Wn.V17 || !V17.BY) return;
 const off = () => !!(Wn.__rl_no602pass || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, xp: [], taken: 0, prev: 0, tags: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v602pass', w, e); } catch (x) {} };
 const W6 = () => Wn.WINTER601 || null;
 const XPW = 9, XPL = 3;

 /* ---------- letty rule ---------- */
 try {
  const GO0 = V17.gameOver;
  if (typeof GO0 === 'function') V17.gameOver = function (G, win) {
   const w = W6(), WS = w && w.state, first = !!(G && !G.w602xp);
   const snap = WS ? { notch: WS.notch, stars: WS.stars } : null;
   const toast0 = V17.toast;
   if (WS && !WS.owned && !off()) V17.toast = function (s) { if (/WINTER PASS XP|WINTER PASS LETTY/i.test(String(s))) return; return toast0.apply(this, arguments); };
   let r;
   try { r = GO0.apply(this, arguments); } finally { V17.toast = toast0; }
   try {
    if (!off() && WS && G && first && !G.tutorial && !G.practice) {
     G.w602xp = 1;
     if (!WS.owned) {                       // nothing counts before purchase
      if (snap && (WS.notch !== snap.notch || WS.stars !== snap.stars)) { WS.notch = snap.notch; WS.stars = snap.stars; try { LS.set('winter601', WS); } catch (e) {} LOG.taken++; }
     } else if (!G.box601) {                // box games already add it (v601winter); every other mode adds it here
      w.addXP(!!win); LOG.xp.push([G.mode, !!win]);
     }
    }
   } catch (e) { fail('xp', e); }
   return r;
  };
 } catch (e) { fail('wrapOver', e); }
 // the pass screen's words
 try {
  const R0 = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.win601;
  if (typeof R0 === 'function') PANEL_RENDER.win601 = function () {
   let h = R0.apply(this, arguments);
   if (off()) return h;
   try {
    h = h.replace(/LEVELS UP FROM PLAYING BOX LAX\./, 'LEVELS UP FROM EVERY GAME YOU PLAY (ANY MODE) ONCE YOU OWN IT.')
     .replace(/\+(\d+) (LETTY|XP) A BOX WIN, \+(\d+) A BOX LOSS/, '+$1 $2 A WIN, +$3 A LOSS')
     .replace(/BOX WIN \+(\d+) (LETTY|XP), BOX LOSS \+(\d+) (LETTY|XP)/, 'WIN +$1 $2, LOSS +$3 $4')
     .replace(/(LETTY|XP) COUNTS BEFORE YOU BUY\.?/, 'ONLY $1 AFTER YOU BUY COUNTS.')
     .replace(/<em class="w601only">BOX LAX ONLY<\/em>/, '<em class="w601only">ANY MODE - AFTER YOU BUY</em>');
   } catch (e) { fail('words', e); }
   return h;
  };
 } catch (e) { fail('wrapRender', e); }

 /* ---------- item type on every tile ---------- */
 const SLOTT = { helmet: 'HELMET', visor: 'VISOR', collar: 'COLLAR', chest: 'CHEST', legs: 'SHORTS', cleats: 'CLEATS', stick: 'STICK', tape: 'TAPE', celly: 'CELLY', chirp: 'CHIRP', gloves: 'GLOVES' };   // 1.6 B10: + GLOVES (mittens)
 function typeOf(t) {
  if (!t) return '';
  if (t.gift != null) return 'GIFT';
  if (t.pack) return 'PACK';
  if (t.bundle) return 'CHIRPS';
  if (t.fill) return t.k === 'stick_reg' ? 'STICK' : 'TAPE';
  const it = t.id && V17.BY[t.id]; if (!it) return '';
  if (it.leg20 || it.sec === 'legacy') return 'LEGACY';
  if (it.crew) return 'CREW';
  if (it.gfx610) return 'GOAL FX';   // 1.6 B10
  if (it.sec === 'fit610') return 'UNIFORM';
  if (it.sec === 'run601' || /^run_/.test(it.id) || it.sec === 'runout') return 'RUN OUT';
  if (it.sec === 'trophy') return 'TROPHY';
  if (it.slot === 'cleats') return it.w601 || /shoe|kicks|box/i.test(it.id + ' ' + it.n) ? 'SHOES' : 'CLEATS';
  if (it.slot && SLOTT[it.slot]) return SLOTT[it.slot];
  if (it.sec && SLOTT[it.sec]) return SLOTT[it.sec];
  if (/uni/.test(it.sec || '') || /^uni/.test(it.id)) return 'UNIFORM';
  return String(it.sec || 'ITEM').toUpperCase().slice(0, 7);
 }
 function tiersNow() {
  const scr = typeof screen === 'string' ? screen : '';
  if (scr === 'win601' && W6()) {
   const WS = W6().state, T = W6().tiers();
   return T.map((t, i) => t.gift != null && WS.gid && WS.gid[i] ? (/^p:/.test(WS.gid[i]) ? { pack: WS.gid[i].slice(2) } : { id: WS.gid[i] }) : t);
  }
  if (scr === 'pass17') return V17.PASS || [];
  return null;
 }
 function tag() {
  if (off()) return;
  const list = document.getElementById('w601List') || document.getElementById('passList'); if (!list) return;
  const T = tiersNow(); if (!T) return;
  const tiles = list.querySelectorAll('.bt17');
  tiles.forEach((el, i) => {
   if (el.dataset.ty602) return;
   const ty = typeOf(T[i]); el.dataset.ty602 = ty || '-'; el.dataset.i602 = i;
   if (!ty) return;
   const b = document.createElement('b'); b.className = 'ty602'; b.textContent = ty; el.appendChild(b); LOG.tags++;
  });
 }
 try {
  const st = document.createElement('style');
  st.textContent = '#panel .bt17{position:relative;cursor:pointer}#panel .bt17 .ty602{position:absolute;left:3px;right:3px;top:13px;text-align:center;font-size:7px;line-height:9px;font-weight:normal;letter-spacing:.5px;color:#0b1a20;background:#8fe3f0;border:1px solid #000;pointer-events:none;white-space:nowrap;overflow:hidden}' +
   '#panel .bt17.lg23 .ty602{background:#ffe14d}' +
   '.pv602{position:fixed;inset:0;z-index:61;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center}.pv602 .bx{background:#0f1a22;border:3px solid #8fe3f0;box-shadow:0 0 0 2px #000;padding:8px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;max-width:94vw;max-height:94vh;overflow:auto;color:#c9d6d9;font-size:9px;text-align:center}' +
   '.pv602 .tt{color:#ffe14d;font-size:13px}.pv602 canvas{image-rendering:pixelated;border:2px solid #000;background:#2c7639}.pv602 ul{margin:0;padding:0;list-style:none;columns:2;font-size:9px;text-align:left}.pv602 button{font-family:inherit;font-size:11px;padding:5px 12px;border:2px solid #000;background:#ffcc33;color:#0b1a20}';
  document.head.appendChild(st);
 } catch (e) { fail('css', e); }

 /* ---------- tap = preview ---------- */
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 function kitNow() { try { const tid = typeof lobbyTeam === 'function' && lobbyTeam(); if (tid && typeof lobbyKit === 'function') return lobbyKit(tid); } catch (e) {} return { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8', shorts: '#2c6bd8' }; }
 function gearCanvas(id) {   // the item ON a player: the lobby hero frame baked with only this item
  const it = V17.BY[id]; if (!it || !it.slot || typeof V17.bakeGear !== 'function') return null;
  if (Wn.PRO730 && PRO730.on() && PRO730.gearPic) { const h = PRO730.gearPic(id, kitNow(), false, '#2c7639'); if (h) return h; }
  const gr = {}; gr[it.slot] = id;
  const c = V17.bakeGear('bench_idle0', kitNow(), false, 0, gr, false);
  if (!c) return null;
  const k = 5, out = document.createElement('canvas'); out.width = (c.width + 8) * k; out.height = (c.height + 6) * k;
  const x = out.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#2c7639'; x.fillRect(0, 0, out.width, out.height);
  x.drawImage(c, 4 * k, 3 * k, c.width * k, c.height * k);
  return out;
 }
 function close() { const m = document.querySelector('.pv602'); if (m) m.remove(); }
 function packBody(k) {
  const P = V17.PACKS && V17.PACKS[k]; if (!P) return '';
  const ids = P.bundle || (P.ids) || null;
  if (ids && ids.length) return '<ul>' + ids.map(id => '<li>' + esc((V17.BY[id] || {}).n || id) + '</li>').join('') + '</ul>';
  return '<div>' + esc(P.d || (P.n + ': 5 CARDS, OPEN IT FREE IN THE YARD SALE')) + '</div>';
 }
 function preview(t) {
  if (!t) return;
  close();
  const ty = typeOf(t);
  if (t.id && V17.BY[t.id] && V17.BY[t.id].sec === 'celly' && Wn.CPREV600) { CPREV600.pop(t.id); LOG.prev++; return; }   // cellys play
  const m = document.createElement('div'); m.className = 'pv602';
  try { const pn = document.getElementById('panel'); if (pn) m.style.fontFamily = getComputedStyle(pn).fontFamily; } catch (e) {}
  let title = '', body = '', cv = null;
  if (t.pack) { const P = V17.PACKS[t.pack] || {}; title = P.n || 'PACK'; body = packBody(t.pack); }
  else if (t.gift != null) { title = 'WINTER ITEM'; body = '<div>A WINTER ITEM OF THIS RARITY THAT YOU DON\'T HAVE YET.</div>'; }
  else if (t.fill) { title = t.k === 'stick_reg' ? 'REGULAR STICK x' + t.n : 'TAPE x' + t.n; }
  else if (t.bundle) { title = 'CHIRPS'; body = '<ul>' + (t.ids || []).map(id => '<li>' + esc((V17.BY[id] || {}).n || id) + '</li>').join('') + '</ul>'; }
  else if (t.id && V17.BY[t.id]) {
   const it = V17.BY[t.id]; title = it.n;
   try { cv = gearCanvas(t.id); } catch (e) { fail('bake', e); }
   if (!cv) { try { body = V17.cardHtml ? V17.cardHtml(t.id, { count: null }) : ''; } catch (e) {} }
   body += '<div>' + esc(it.d || '') + '</div>';
  }
  m.innerHTML = '<div class="bx"><div class="tt">PREVIEW - ' + esc(ty) + ': ' + esc(title) + '</div><div class="cv"></div>' + body + '<button type="button" data-x="ok">CLOSE</button></div>';
  if (cv) m.querySelector('.cv').appendChild(cv);
  m.addEventListener('click', ev => { if (ev.target.closest('[data-x]') || ev.target === m) close(); });
  document.body.appendChild(m); LOG.prev++;
 }
 document.addEventListener('click', e => {
  try {
   if (off()) return;
   const el = e.target && e.target.closest && e.target.closest('#w601List .bt17, #passList .bt17');
   if (!el || e.target.closest('button,[data-a]')) return;
   const T = tiersNow(); const i = +el.dataset.i602; if (!T || !(i >= 0)) return;
   preview(T[i]);
  } catch (x) { fail('tap', x); }
 }, true);
 setInterval(() => { try { tag(); } catch (e) { fail('tag', e); } }, 250);

 /* ---------- placement: home (under PASS) + box lobby (the PASS tile is the Winter Pass) ---------- */
 function winterTile(kind) {
  const WS = W6() && W6().state, n = W6() ? W6().tiers().length : 100, lv = WS ? Math.min(n, WS.stars || 0) : 0, ready = WS && WS.owned && (WS.got || 0) < lv;
  return { key: 'WINTER PASS', lab: 'WINTER PASS', label: 'WINTER PASS', sub: 'LV ' + lv + '/' + n, fn: () => { try { W6().open(); } catch (e) {} }, bg: '#7dff7a', badge: ready ? '!' : null, icon: 'star', ang: 1, kind: kind || 'small', w602: 1 };
 }
 try {
  const H = Wn.V40H;
  if (H && typeof H.layout === 'function') {
   const L0 = H.layout;
   H.layout = function () {
    const rows = L0.apply(this, arguments);
    try {
     if (off() || !W6() || !Array.isArray(rows)) return rows;
     const boxLobby = Wn.BOX601 && BOX601.lobby && BOX601.lobby();
     const pi = rows.findIndex(r => r && r.some(b => b && b.key === 'PASS'));
     if (pi < 0) return rows;
     if (boxLobby) { const r = rows[pi], j = r.findIndex(b => b.key === 'PASS'); rows[pi] = r.slice(); rows[pi][j] = winterTile(r[j].kind); return rows; }
     const nr = rows[pi + 1];
     if (nr && !nr.some(b => b && b.w602)) {    // three across: no icons in this row so every label reads
      const k = nr.length, rest = nr.map(b => Object.assign({}, b, { icon: null, wf: (1 - .3) / k }));
      rows[pi + 1] = [Object.assign(winterTile(nr[0].kind), { icon: null, wf: .3 })].concat(rest);
     }
    } catch (e) { fail('layout', e); }
    return rows;
   };
  }
 } catch (e) { fail('wrapLayout', e); }

 // v578ui draws TEAM CREW / CHIRP LOADOUT for a 2-across row (icons at fixed spots): in the 3-across row they get a
 // compact face (label only), so nothing overlaps
 try {
  const H = Wn.V40H;
  if (H && typeof H.draw === 'function' && typeof H.rects === 'function') {
   const D0 = H.draw;
   H.draw = function () {
    const r = D0.apply(this, arguments);
    try {
     if (!off()) {
      const R = {}; for (const q of H.rects()) R[q.key] = q;
      const w = R['WINTER PASS'];
      if (w) for (const [k, bg, lab] of [['TEAM CREW', '#ff9a4a', 'TEAM CREW'], ['CHIRP LOADOUT', '#fff6e0', 'CHIRP LOADOUT']]) {
       const q = R[k]; if (!q || Math.abs(q.y - w.y) > 2) continue;
       rect(q.x, q.y + 2, q.w, q.h, '#000'); rect(q.x, q.y, q.w, q.h, bg); rect(q.x, q.y, q.w, 1, 'rgba(255,255,255,.5)'); rect(q.x, q.y + q.h - 2, q.w, 2, 'rgba(0,0,0,.16)');
       if (k === 'CHIRP LOADOUT') { rect(q.x, q.y, 1, q.h, '#0b1a20'); rect(q.x + q.w - 1, q.y, 1, q.h, '#0b1a20'); rect(q.x, q.y, q.w, 1, '#0b1a20'); rect(q.x, q.y + q.h - 1, q.w, 1, '#0b1a20'); }
       text(lab, q.x + q.w / 2, q.y + Math.round((q.h - 5) / 2), 1, '#0b1a20', 'center');
      }
      if (w) {   // the Winter Pass tile itself: snow on top + level, in the hub's style
       rect(w.x, w.y + 2, w.w, w.h, '#000'); rect(w.x, w.y, w.w, w.h, '#7dff7a'); rect(w.x, w.y, w.w, 1, '#ffffff');
       for (let x = w.x; x < w.x + w.w; x += 3) rect(x, w.y, 2, 1 + (x % 2), '#ffffff');
       const WS = W6() && W6().state, lv = WS ? Math.min(100, WS.stars || 0) : 0;
       text('WINTER PASS', w.x + w.w / 2, w.y + 6, 1, '#0b1a20', 'center');
       textMini('LV ' + lv + '/100' + (WS && WS.owned ? '' : ' - BUY IT'), w.x + w.w / 2, w.y + 14, 'rgba(11,26,32,.75)', .75);
      }
     }
    } catch (e) { fail('hub', e); }
    return r;
   };
  }
 } catch (e) { fail('wrapDraw', e); }
 Wn.PASS602 = { LOG: LOG, typeOf: typeOf, preview: preview, tiersNow: tiersNow };
})();
