/* v713fix.js - BAGGA LAX 1.6.2 / 1.7 (Friday, Dec 13): LOCKER + CARD FIXES. Kill switch: window.__rl_no713 (read live).
 * 1) CARD BACKS. Bug: opened packs showed the old blue 'BAGGA LAX' back. Cause: the approved purple back (v643 ART643.__back)
 *    was only swapped in by v643's sweep of SHOP roots, once per shop build; the pack reveal (items17 renderPack, re-rendered
 *    on every flip) and the first-week reveal (v37c .fl37) never got it. Fix: every face-down card that appears anywhere
 *    (.fl17 .bk / .fl37 .bk) gets the approved back; MASCOT packs keep their own purple + gold Bodie back. Kill __rl_no713back2
 * 3) LOCKER ORDER. Bug: in every locker group locked tiles were mixed in with owned ones. Fix: each grid shows owned
 *    (unlocked) tiles first, then locked ones, keeping their own order inside each half. Kill __rl_no713sort
 * 9) LOCKER SCROLL. Bug: the list jumped up (often to the top) while scrolling. Cause: any panel re-render (panelDirty from
 *    many add-ons) rebuilds the locker; the game restores the scroll at once, but the list is shorter then (mascot section,
 *    v620 reorder, card art still to come), so the restore is clamped and the list jumps. Fix: after a locker re-render the
 *    position you were at is held until the list has grown back (stops as soon as you touch / scroll). Kill __rl_no713keep
 * 10) UNIFORM TILES. Bug: TEAM UNIFORMS tiles of special-set kits (Good Stick and every kit with a g27 look) showed a whole
 *    player sprite. Cause: items17 iconArt draws a PLAYER for a g27 kit when it is a Good Stick look; v612 repaints only item
 *    icons (V17.iconUrl), not V17.uniIcon17 (the picker's team tiles). Fix: uniIcon17 of a g27 kit = the same jersey +
 *    shorts icon every other uniform tile uses, in that kit's colours. Kill __rl_no713uni
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.FIX713) return;
 const LOG = Wn.FIX713 = { err: [], back: 0, sort: 0, keep: 0, uni: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = k => !!(Wn.__rl_no713 || Wn.__rl_v124gb || (k && Wn[k]));
 const scr = () => { try { return screen; } catch (e) { return ''; } };

 /* ---------- 1) card backs ---------- */
 let BACK = null;
 function backUrl() {
  if (BACK) return BACK;
  try {   // v643 keeps the approved back private: its own sweep swaps a face-down image for it, so ask it once on a dummy
   if (!Wn.S643 || typeof S643.sweep !== 'function') return null;
   const w = D.createElement('div'), dummy = 'data:image/png;base64,' + 'A'.repeat(80);
   w.innerHTML = '<div class="fl17"><div class="bk"><img src="' + dummy + '"></div></div>';
   S643.sweep(w);
   const s = w.querySelector('img').getAttribute('src');
   if (s && s !== dummy) BACK = s;
  } catch (e) { fail('backUrl', e); }
  return BACK;
 }
 function fixBacks(root) {
  if (off('__rl_no713back2') || !root || !root.querySelectorAll) return;
  const b = backUrl(); if (!b) return;
  const list = root.matches && root.matches('.bk img') ? [root] : root.querySelectorAll('.bk img');
  for (const im of list) {
   const fl = im.closest('.fl17, .fl37'); if (!fl || fl.classList.contains('mas661')) continue;
   if (im.getAttribute('src') !== b) { im.setAttribute('src', b); im.style.imageRendering = 'pixelated'; LOG.back++; }
  }
 }
 try {
  new MutationObserver(ms => { if (off('__rl_no713back2')) return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.querySelector ? n.querySelector('.bk img') || (n.matches && n.matches('.bk img')) : false)) fixBacks(n); })
   .observe(D.body || D.documentElement, { childList: true, subtree: true });
 } catch (e) { fail('obs', e); }

 /* ---------- 3) locker: unlocked tiles before locked ones in every group ---------- */
 const locked = t => !!(t.classList && (t.classList.contains('lk') || (t.firstElementChild && t.firstElementChild.classList.contains('lk') && t.classList.contains('mas661t'))));
 function sortGrids() {
  if (off('__rl_no713sort') || scr() !== 'locker17') return;
  const L = D.getElementById('lockList'); if (!L) return;
  for (const g of L.querySelectorAll('.grid17')) {
   const kids = [...g.children]; let seen = false, bad = false;
   for (const k of kids) { if (locked(k)) seen = true; else if (seen) { bad = true; break; } }
   if (!bad) continue;
   const un = kids.filter(k => !locked(k)), lk = kids.filter(locked);
   for (const k of un.concat(lk)) g.appendChild(k);
   LOG.sort++;
  }
 }

 /* ---------- 9) locker: keep the scroll position through panel re-renders ---------- */
 const HOLD = { top: 0, until: 0, el: null };
 const scroller = () => { const L = D.getElementById('lockList'); let e = L && L.parentElement; while (e && e !== D.body) { try { const o = getComputedStyle(e).overflowY; if (/auto|scroll/.test(o)) return e; } catch (x) {} e = e.parentElement; } return null; };
 const stopHold = () => { HOLD.until = 0; };
 ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(t => D.addEventListener(t, stopHold, { capture: true, passive: true }));
 function holdTick() {
  if (!HOLD.until) return;
  if (performance.now() > HOLD.until || scr() !== 'locker17') { HOLD.until = 0; return; }
  const sc = scroller(); if (sc && Math.abs(sc.scrollTop - HOLD.top) > 1 && sc.scrollHeight - sc.clientHeight >= HOLD.top - 1) { sc.scrollTop = HOLD.top; LOG.keep++; }
  requestAnimationFrame(holdTick);
 }
 try {
  const S0 = Wn.syncPanel;
  if (typeof S0 === 'function' && !S0.__f706) {
   const S1 = function () {
    let keep = null;
    try { if (!off('__rl_no713keep') && scr() === 'locker17' && panel && panel.dataset.scr === 'locker17') { const sc = scroller(); if (sc) keep = sc.scrollTop; } } catch (e) {}
    const f0 = typeof panel !== 'undefined' && panel ? panel.firstChild : null;
    const r = S0.apply(this, arguments);
    try { if (keep != null && keep > 0 && panel.firstChild !== f0) { HOLD.top = keep; HOLD.until = performance.now() + 2500; requestAnimationFrame(holdTick); } } catch (e) { fail('keep', e); }
    return r;
   };
   for (const q in S0) try { S1[q] = S0[q]; } catch (e) {} S1.__f706 = 1; Wn.syncPanel = S1;
  }
 } catch (e) { fail('sync', e); }

 /* ---------- 10) uniform picker tiles: jersey icon for every kit ---------- */
 const HALF = ['.....oooTT', '...ooJJJoT', '..oJJJJJJo', '.oJJJJJJJJ', 'oJJJJoJJJJ', 'oJJJo.oJJJ', '.ooo..oJJJ', '......oJJJ', '......oAAA', '......oSSS', '......oSSS', '......oSSo', '......oooo'];
 const HELM = ['.......oooooo.......', '......oHHHHHHoo.....', '......oHHHHHHHHo....', '.......oooooooo.....'];
 const UC = new Map();
 function jerseyUrl(kit) {
  const key = [kit.jersey, kit.trim, kit.helm, kit.shorts, kit.acc, kit.g27].join('|'); if (UC.has(key)) return UC.get(key);
  const c = D.createElement('canvas'); c.width = 20; c.height = 20; const x = c.getContext('2d');
  const gr = (rows, pal, oy) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, oy + j, 1, 1); } } });
  gr(HELM, { o: '#000', H: kit.helm || kit.jersey }, 0);
  gr(HALF.map(h => h + h.split('').reverse().join('')), { o: '#000', J: kit.jersey, T: kit.acc || kit.trim, A: kit.acc || kit.trim, S: kit.shorts || kit.jersey }, 5);
  if (kit.g27 === 'skel') { x.fillStyle = kit.trim || '#f2efe6'; x.fillRect(9, 8, 2, 5); for (const ry of [8, 10, 12]) { x.fillRect(7, ry, 2, 1); x.fillRect(11, ry, 2, 1); } x.fillRect(8, 15, 4, 1); }
  const u = c.toDataURL(); UC.set(key, u); return u;
 }
 function hookUni() {
  if (!Wn.V17 || typeof V17.uniIcon17 !== 'function' || V17.uniIcon17.__f706) return !!(Wn.V17 && V17.uniIcon17 && V17.uniIcon17.__f706);
  const U0 = V17.uniIcon17;
  const U1 = function (tid, k) {
   try { if (!off('__rl_no713uni') && Wn.UNI21 && UNI21.kitOf) { const kit = UNI21.kitOf(tid, k); if (kit && kit.g27 && kit.jersey) { LOG.uni++; return jerseyUrl(kit); } } } catch (e) { fail('uni', e); }
   return U0.apply(this, arguments);
  };
  for (const q in U0) try { U1[q] = U0[q]; } catch (e) {} U1.__f706 = 1; V17.uniIcon17 = U1; return true;
 }

 /* ---------- d) ITEMS STAY ON THROUGH A RELOAD ----------
  * Bug (Charlie, card team): helmet items fell off / did not save / were gone later. Cause: v28.js sanitize() runs while
  *  v28 loads (index.html, early) and deletes every card-loadout entry whose item id is not in V17.BY YET - add-on items
  *  (Santa hat, winter / holiday / newer items) are registered later by the late loader, so their entries were wiped and
  *  saved on every boot (any reload, cloud sync or app restart). Fix: a copy of the gear stores (card loadouts + team
  *  equips) is kept under a NEW key rl_gear713own; after boot, once every item is registered, an entry that is missing but
  *  in the copy is put back (only if the item exists, you own a free copy and the player can wear it). Kill __rl_no713gear */
 const GK = 'rl_gear713own';
 const stores = () => { const out = {}; try { const S = V17.ST(); for (const k of ['equip', 'mequip', 'wequip']) if (S[k] && typeof S[k] === 'object') out['v17.' + k] = S[k]; for (const t in (S.tequip || {})) if (S.tequip[t] && typeof S.tequip[t] === 'object') out['v17.t.' + t] = S.tequip[t]; } catch (e) {} try { if (Wn.V28 && V28.cardStore) { const c = V28.cardStore(); if (c && typeof c === 'object') out.v28 = c; } } catch (e) {} return out; };
 let gearReady = false, lastG = '';
 function gearSnap() {
  if (!gearReady || off('__rl_no713gear')) return;
  try { const j = JSON.stringify(stores()); if (j !== lastG) { lastG = j; localStorage.setItem(GK, j); } } catch (e) { fail('snap', e); }
 }
 function gearRestore() {
  if (off('__rl_no713gear')) { gearReady = true; return; }
  try {
   const old = JSON.parse(localStorage.getItem(GK) || 'null'), cur = stores(); let n = 0, v28 = false, v17 = false;
   if (old && typeof old === 'object') for (const sk in old) {
    const O = old[sk], C = cur[sk]; if (!O || !C) continue;
    for (const pid in O) for (const slot in O[pid]) {
     const id = O[pid][slot]; if (!id || (C[pid] && C[pid][slot])) continue;
     const it = V17.BY[id]; if (!it) continue;
     let free = 0; try { free = V17.freeCount(id); } catch (e) {}
     if (!(free > 0)) continue;
     try { if (V17.canEquip(pid.replace(/^w:/, ''), id)) continue; } catch (e) {}
     (C[pid] = C[pid] || {})[slot] = id; n++; if (sk === 'v28') v28 = true; else v17 = true;
    }
   }
   if (v28) try { V28.save(); } catch (e) {}
   if (v17) try { V17.save(); } catch (e) {}
   LOG.restored = n;
  } catch (e) { fail('restore', e); }
  gearReady = true; gearSnap();
 }
 setTimeout(gearRestore, 3500);
 setInterval(gearSnap, 1500);
 try { Wn.addEventListener('pagehide', gearSnap); D.addEventListener('visibilitychange', gearSnap); } catch (e) {}


 /* ---------- f) WORN-OUT TAPE COMES OFF ----------
  * Bug: a tape whose durability ran out (3 games, lobby TAPE bar empty) stayed on the player, and AUTO BEST put the same
  *  dead copy back instead of switching to the next best tape. Cause: items17 only breaks a tape in its end-of-game step
  *  (season / world); a copy that reached 3 any other way (wear pool v600 max(), a store switch, an old save) sat on him
  *  forever - the game just ignores it in play (gear drops tape >= 3) while the lobby, AUTO BEST and the locker still
  *  count it. Fix: any tape at 3 on a player is used up like a normal break (one copy gone, slot empty, toast), checked
  *  every 2 s and right after AUTO BEST, which then runs again so the next best tape goes on. Sticks already break and
  *  come off in items17 (the only other durability item). Kill __rl_no713tape */
 function tapeSweep(quiet) {
  if (off('__rl_no713tape') || !Wn.V17 || !V17.ST) return 0;
  let n = 0;
  try {
   const S = V17.ST(); if (!S.tape) return 0;
   for (const [st, pre] of [[S.equip, ''], [S.wequip, 'w:']]) if (st && typeof st === 'object') for (const pid in st) {
    const e = st[pid], id = e && e.tape; if (!id) continue;
    const k = pre + pid; if ((S.tape[k] | 0) < 3) continue;
    S.inv[id] = Math.max(0, (S.inv[id] | 0) - 1); delete e.tape; S.tape[k] = 0; n++;
    if (!quiet) try { V17.toast && V17.toast(String((PP(pid) || {}).n || 'HIS').toUpperCase().split(' ').pop() + "'S TAPE RAN OUT", '#ff9a8a'); } catch (x) {}
   }
   if (n) V17.save();
  } catch (e) { fail('tape', e); }
  LOG.tape = (LOG.tape | 0) + n; return n;
 }
 function hookAB() {
  const G = Wn.V581G; if (!G || typeof G.autoBest !== 'function' || G.autoBest.__f713) return;
  const A0 = G.autoBest;
  const A1 = function () { let r = A0.apply(this, arguments); try { for (let i = 0; i < 3 && tapeSweep(true); i++) r = A0.apply(this, arguments); } catch (e) { fail('ab', e); } return r; };
  for (const q in A0) try { A1[q] = A0[q]; } catch (e) {} A1.__f713 = 1; G.autoBest = A1;
 }
 setInterval(() => { try { hookAB(); tapeSweep(false); } catch (e) {} }, 2000);
 setInterval(() => { try { if (gearReady) fmtSweep(); } catch (e) {} }, 1500);


 /* ---------- g) VERSUS / GET READY: team names always on top ----------
  * Bug (online): helmet items (hats, antlers, ears) covered the team name over each team. Cause: drawVsScreen writes the
  *  names and then the hero chains (and later add-ons) draw hats over them. Fix: the team-name lines it wrote are written
  *  again, last, on top of everything drawn for that screen. Kill __rl_no713vs */
 try {
  const V0 = Wn.drawVsScreen;
  if (typeof V0 === 'function' && !V0.__f713) {
   const V1 = function (o) {
    if (off('__rl_no713vs') || !o || !o.L || !o.R) return V0.apply(this, arguments);
    const names = new Set(); try { for (const c of [o.L, o.R]) { const t = T(c.tid); if (t && t.name) names.add(t.name); } } catch (e) {}
    const T0 = Wn.text, rec = [];
    Wn.text = function (str) { if (names.has(str)) rec.push(Array.prototype.slice.call(arguments)); return T0.apply(this, arguments); };
    let r; try { r = V0.apply(this, arguments); } finally { Wn.text = T0; }
    try { for (const a of rec) T0.apply(null, a); } catch (e) { fail('vs', e); }
    return r;
   };
   for (const q in V0) try { V1[q] = V0[q]; } catch (e) {} V1.__f713 = 1; Wn.drawVsScreen = V1;
  }
 } catch (e) { fail('vsw', e); }

 /* ---------- h) CARD TEAM LOGO RIGHT AWAY ----------
  * Bug (online): a card team's logo (mascot head) showed only after that team was opened in quick play once. Cause: a card
  *  team's uniform set (UNI21 kits for SZ ids, built from its base team) is built + tagged the first time a quick lobby asks
  *  for it; until then the mascot code could not tell the team's own kit. Fix: after boot every card team (field + box) is
  *  registered and its kits are built once, like opening it in quick play does. Kill __rl_no713warm */
 function warm() {
  if (off('__rl_no713warm')) return;
  try { if (Wn.V33 && V33.regAll) V33.regAll(); } catch (e) {}
  try { if (Wn.BCT612 && BCT612.reg) BCT612.reg(); } catch (e) {}
  try {
   const ids = []; try { for (const k of ['pro', 'col']) (V33.list(k) || []).forEach(t => ids.push(t.id)); } catch (e) {} try { BCT612.list().forEach(t => ids.push(t.id)); } catch (e) {}
   for (const id of ids) { try { const n = UNI21.nK ? UNI21.nK(id) : 2; for (let k = 0; k < n; k++) UNI21.kitOf(id, k); if (UNI21.heroKit) UNI21.heroKit(0, id); } catch (e) {} }
   LOG.warm = ids.length;
   if (Wn.MAS660 && MAS660.clear) MAS660.clear();
  } catch (e) { fail('warm', e); }
 }
 setTimeout(warm, 2500);

 /* ---------- j) CUT A TEAMMATE AT X ----------
  * Bug: a teammate standing at X (behind the goal) could not be made to cut. Cause: the SHOT26 cage press takes every touch
  *  inside its corner circles / cage box first, and X sits right in it, so the swipe on him was read as a shot aim and the
  *  cut (game.js inDown -> cutMate) never started. Fix: a touch right on a teammate who is at X (inside the cut radius)
  *  goes to the normal teammate handling (tap = pass, swipe = CUT) instead of the shot. Shooting anywhere else is the same.
  *  Kill __rl_no713xcut */
 function hookXCut() {
  const S = Wn.SHOT26; if (!S || typeof S.down !== 'function' || S.down.__f713) return;
  const D0 = S.down;
  S.down = function (pt, p) {
   try {
    if (!off('__rl_no713xcut') && typeof nearestMateCss === 'function' && typeof atX231 === 'function' && pt && pt.zone === 'R') {
     const m = nearestMateCss(pt.scx, pt.scy, pt.k, MATE_PX * CUT181.hit);
     if (m && atX231(m) && !(game && m === game.carrier)) { LOG.xcut = (LOG.xcut | 0) + 1; return false; }
    }
   } catch (e) { fail('xcut', e); }
   return D0.apply(this, arguments);
  };
  for (const q in D0) try { S.down[q] = D0[q]; } catch (e) {} S.down.__f713 = 1;
 }

 /* ---------- k) FIELD PLAYERS KEEP THEIR FIELD BODY IN BOX (and box players theirs in field) ----------
  * Bug: a field card on a box team was drawn with the box body (box helmet, sleeves, shoes); a box card on a field team got
  *  the field body. Cause: v601boxspr switches sprites by CONTEXT (a box game / the box lobby), not by player. Fix: each
  *  player is drawn with the body of his own card: field players in a box game / lobby without the box mapping, box players
  *  (BX ids or box601 cards) in a field game / lobby with it - the per-card switch v605uicard already uses for cards. Goalies:
  *  same rule. Kill __rl_no713body */
 const isBoxP = pid => { const s = String(pid || ''); if (/^BX[A-Z]{3}-\d+$/.test(s)) return true; try { const p = PP(pid); return !!(p && p.box601); } catch (e) { return false; } };
 const boxCtx = () => { try { if (Wn.__rl_no601spr) return false; if (Wn.__box601spr) return true; const G = typeof game !== 'undefined' ? game : null; if (G && G.box601) return true; return !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()); } catch (e) { return false; } };
 function asBody(pid, fn) {
  if (off('__rl_no713body') || !pid) return fn();
  const box = isBoxP(pid), ctx = boxCtx(); if (box === ctx) return fn();
  const k1 = Wn.__rl_no601spr, k2 = Wn.__box601spr;
  if (box) Wn.__box601spr = true; else Wn.__rl_no601spr = true;
  try { return fn(); } finally { Wn.__rl_no601spr = k1; Wn.__box601spr = k2; }
 }
 function hookBody() {
  const D0 = Wn.drawPlayer12;
  if (typeof D0 === 'function' && !D0.__f713) {
   const D1 = function (p) { const a = arguments, t = this; return asBody(p && p.pl && p.pl.id, () => D0.apply(t, a)); };
   for (const q in D0) try { D1[q] = D0[q]; } catch (e) {} D1.__f713 = 1; Wn.drawPlayer12 = D1;
  }
  const L0 = Wn.lobbyHero;
  if (typeof L0 === 'function' && !L0.__f713) {
   const L1 = function () { const a = arguments, t = this; return asBody(Wn.__v17hp, () => L0.apply(t, a)); };
   for (const q in L0) try { L1[q] = L0[q]; } catch (e) {} L1.__f713 = 1; Wn.lobbyHero = L1;
  }
 }


 /* ---------- l) CARD TEAMS: BOX UNIFORMS FOR FIELD, FIELD UNIFORMS FOR BOX ----------
  * Ask: a field card team may wear a box team's uniform set and a box card team a field one (pro / world / college / N/A /
  *  collab). The art already exists (box bodies in field kits and the reverse). Cause it was not offered: V33.uniGroups had no
  *  BOX group; in box mode v620 answers BOX only; V33 / BCT612 validate refused the other kind; BCT612.build falls back to the
  *  first box team for a field uniform. Fix: both pickers list both kinds; saving keeps the picked uniform (the save checks
  *  run with a same-kind stand-in, then the real pick is written back); a box card team in a field uniform takes that team's
  *  colours / icon / kits (SZ_REG szBase). Kill __rl_no713xuni */
 const BOXT = () => (Wn.BOX601 && BOX601.TEAMS) || [];
 const isBoxT = id => !!id && (BOXT().some(t => t.id === id) || (() => { try { const t = T(id); return !!(t && t.id === id && t.box601); } catch (e) { return false; } })());
 const fieldOk = id => { try { const t = T(id); return !!(t && t.id === id && !t.box601 && !/^SZ0/.test(id)); } catch (e) { return false; } };
 const boxMode = () => { try { return !!(Wn.BCT620 && BCT620.on && BCT620.on()); } catch (e) { return false; } };
 function hookXUni() {
  const V = Wn.V33; if (!V || V.__f713x || off('__rl_no713xuni')) return;
  V.__f713x = 1;
  const UG0 = V.uniGroups;
  V.uniGroups = function () {
   const g = UG0.apply(this, arguments);
   if (off('__rl_no713xuni')) return g;
   try {
    if (boxMode()) {   // box card team: + every field set (asked with box mode off for a moment)
     let f = null; const s0 = screen; try { screen = '__x713'; f = UG0.apply(this, arguments); } finally { screen = s0; }
     const o = Object.assign({}, g); if (f) for (const k in f) if (k !== 'BOX' && f[k] && f[k].length) o[k] = f[k].filter(fieldOk);
     return o;
    }
    const o = Object.assign({}, g); o.BOX = BOXT().map(t => t.id); return o;
   } catch (e) { fail('xuni', e); return g; }
  };
  const OK0 = V.uniOk; V.uniOk = function (id) { if (!off('__rl_no713xuni') && (isBoxT(id) || fieldOk(id))) return true; return OK0.apply(this, arguments); };
  const VA0 = V.validate; V.validate = function (E) {
   if (!off('__rl_no713xuni') && E && !boxMode() && isBoxT(E.uni)) { const u = E.uni; E.uni = (TEAMS[0] || {}).id; try { return VA0.apply(this, arguments); } finally { E.uni = u; } }
   return VA0.apply(this, arguments);
  };
  const SV0 = V.saveTeam; V.saveTeam = function (E) {
   if (off('__rl_no713xuni') || !E || boxMode() || !isBoxT(E.uni)) return SV0.apply(this, arguments);
   const u = E.uni; E.uni = (TEAMS[0] || {}).id; let r;
   try { r = SV0.apply(this, arguments); } finally { E.uni = u; }
   try { if (r && r.id) { const t = (V.D[E.kind] || []).find(x => x.id === r.id); if (t) { t.uni = u; V.save(); V.reg(t, E.kind); } } } catch (e) { fail('xsave', e); }
   return r;
  };
  const B = Wn.BCT612;
  if (B) {
   const BV0 = B.validate; B.validate = function (E) {
    if (!off('__rl_no713xuni') && E && fieldOk(E.uni)) { const u = E.uni; E.uni = (BOXT()[0] || {}).id; try { return BV0.apply(this, arguments); } finally { E.uni = u; } }
    return BV0.apply(this, arguments);
   };
   const BS0 = B.saveTeam; B.saveTeam = function (E) {
    if (off('__rl_no713xuni') || !E || !fieldOk(E.uni)) return BS0.apply(this, arguments);
    const u = E.uni; E.uni = (BOXT()[0] || {}).id; let r;
    try { r = BS0.apply(this, arguments); } finally { E.uni = u; }
    try { if (r && r.id) { const t = B.list().find(x => x.id === r.id); if (t) { t.uni = u; LS.set('bct612', { v: 1, t: B.list() }); xuniReg(); } } } catch (e) { fail('xbsave', e); }
    return r;
   };
  }
 }
 function xuniReg() {   // a box card team in a FIELD uniform: that team's colours / icon / kit base
  if (off('__rl_no713xuni') || !Wn.BCT612 || typeof SZ_REG === 'undefined') return;
  try {
   for (const t of BCT612.list()) {
    const r = SZ_REG[t.id]; if (!r || !fieldOk(t.uni) || r.szBase === t.uni) continue;
    const b = T(t.uni); r.c1 = b.c1; r.c2 = b.c2; r.icon = b.icon; r.szBase = t.uni; LOG.xuni = (LOG.xuni | 0) + 1;
    try { if (typeof badgeUrls === 'object') delete badgeUrls[t.id]; } catch (e) {}
   }
  } catch (e) { fail('xreg', e); }
 }


 /* ---------- FORMAT GEAR RULE (Charlie, Dec 15): what a player may wear depends on the FORMAT he plays in ----------
  * Rule: on a FIELD team every player (box players too) wears field-legal items only: cleats, visors, leather helmets ...
  *  (no box shoes). On a BOX team every player (field players too) wears box-legal items only: box shoes (no field cleats,
  *  no visor, no leather helmet, no baggy / short shorts on a goalie). Bodies never change (k above).
  * Was: the refusals and the worn-item filters looked at the PLAYER (a BX id or a box601 card = always box rules, so a box
  *  card portaled to a field team could not wear cleats or a visor), v603's sweep stripped box ids in every store, and
  *  v656 refused field cleats to box players anywhere.
  * Now (kill __rl_no713fmt, which gives the old modules back): v603's BX sweep and v656 are switched off; one rule decides
  *  by format - in a game the game's format, in a lobby the format of the team on screen if he is on it, otherwise the
  *  format of his card (the transfer portal flips it; career / franchise box modes count as box). V17.canEquip, AUTO BEST
  *  and the pickers (they list by canEquip), the worn-gear hook and a store sweep all use it. When a player changes format
  *  (portal, card-team edit, draft, team switch) every item the new format does not allow comes off at once and goes back
  *  to the locker (the entry is removed from the gear store: nothing lost, nothing duplicated, counts = owned - in use).
  *  Clause keeps his throat guard lock. */
 const FMT_OFF = () => off('__rl_no713fmt');
 if (!FMT_OFF()) { Wn.__rl_no603bxg = true; Wn.__rl_no656cleat = true; Wn.__rl_no616shoe = true; }   // v616's shoe rule (screen-context based) too
 const bxId = pid => /^BX[A-Z]{3}-\d+$/.test(String(pid || ''));
 const isBoxTeam = tid => { if (!tid) return false; if (/^BX/.test(String(tid))) return true; try { const r = typeof SZ_REG !== 'undefined' && SZ_REG[tid]; if (r && r.box601) return true; const t = T(tid); return !!(t && t.id === tid && t.box601); } catch (e) { return false; } };
 const isShoeId = id => { const it = V17.BY[id]; return !!(it && it.w601 && it.slot === 'cleats'); };
 function cardBox(pid) {   // the format of his card (portal included) + career / franchise box modes
  try { if (pid === 'CAR459-ME' && Wn.CAR459 && CAR459.get) { const C = CAR459.get(); if (C) return C.stage === 'box' || C.lvl === 'box'; } } catch (e) {}
  try { if (/^FM6/.test(String(pid)) && Wn.FM460 && FM460.isBox) return !!FM460.isBox(); } catch (e) {}
  try { if (Wn.PT612 && PT612.effBox) return !!PT612.effBox(pid); } catch (e) {}
  try { if (bxId(pid)) return true; const p = PP(pid); return !!(p && p.box601); } catch (e) { return false; }
 }
 function teamOfStore(pid) {   // the team on screen when he is on it
  try { const L = Wn.V581G && V581G.lobbyNow && V581G.lobbyNow(); if (L && L.ids && L.ids.indexOf(pid) >= 0) return L.tid; } catch (e) {}
  return null;
 }
 function fmtBox(pid, tid) {
  try { const G = typeof game !== 'undefined' ? game : null; if (G && !G.over && Array.isArray(G.players) && G.players.some(p => p && p.pl && p.pl.id === pid)) return !!G.box601; } catch (e) {}
  const t = tid || teamOfStore(pid); if (t) return isBoxTeam(t);
  return cardBox(pid);
 }
 function onTeam(tid, pid) {   // he is on that team's roster (else his own card's format counts)
  try { const t = T(tid); const r = t && t.id === tid ? t.roster : null; if (!Array.isArray(r)) return true; return r.some(x => (x && x.id || x) === pid); } catch (e) { return true; }
 }
 function fmtNo(box, pid, slot, id) {   // the refusal text, or null when allowed in that format
  if (!id || !slot) return null;
  if (box) {
   try { if (Wn.BOXGEAR602 && BOXGEAR602.banned(pid, slot, id)) return 'NOT ALLOWED IN BOX LAX'; } catch (e) {}
   if (slot === 'cleats' && !isShoeId(id)) return 'BOX LAX: SHOES ONLY, NO CLEATS';
   return null;
  }
  if (slot === 'cleats' && isShoeId(id)) return 'BOX SHOES ARE FOR BOX LAX ONLY';
  return null;
 }
 function quietFmt(fn) {   // run the old chain with every per-player format rule off (this rule replaces them)
  const a = Wn.__rl_no602gear, b = Wn.__rl_no631bxg, c = Wn.__rl_no656cleat, d = Wn.__rl_no603bxg, e = Wn.__rl_no616shoe;
  Wn.__rl_no602gear = true; Wn.__rl_no631bxg = true; Wn.__rl_no656cleat = true; Wn.__rl_no603bxg = true; Wn.__rl_no616shoe = true;
  try { return fn(); } finally { Wn.__rl_no602gear = a; Wn.__rl_no631bxg = b; Wn.__rl_no656cleat = c; Wn.__rl_no603bxg = d; Wn.__rl_no616shoe = e; }
 }
 function hookFmt() {
  if (FMT_OFF() || !Wn.V17) return;
  const C0 = V17.canEquip;
  if (typeof C0 === 'function' && !C0.__f713) {
   const C1 = function (pid, id) {
    if (FMT_OFF()) return C0.apply(this, arguments);
    const a = arguments, t = this, r = quietFmt(() => C0.apply(t, a)); if (r) return r;
    const it = V17.BY[id]; return it ? fmtNo(fmtBox(pid), pid, it.slot, id) : r;
   };
   for (const q in C0) try { C1[q] = C0[q]; } catch (e) {} C1.__f713 = 1; V17.canEquip = C1;
  }
  const V = Wn.V35 && V35.b35;
  if (V && typeof V.eqHook === 'function' && !V.eqHook.__f713) {
   const H0 = V.eqHook;
   const H1 = function (pid, e) {
    if (FMT_OFF()) return H0.apply(this, arguments);
    const a = arguments, t = this, o = quietFmt(() => H0.apply(t, a));
    if (!o || typeof o !== 'object') return o;
    const box = fmtBox(pid); let r = o;
    for (const k of Object.keys(o)) if (fmtNo(box, pid, k, o[k])) { if (r === o) r = Object.assign({}, o); delete r[k]; }
    return r;
   };
   for (const q in H0) try { H1[q] = H0[q]; } catch (e) {} H1.__f713 = 1; V.eqHook = H1;
  }
 }
 function hookFmt2() {
  if (FMT_OFF() || !Wn.V17) return;
  const E0 = V17.equip;
  if (typeof E0 === 'function' && !E0.__f713) {
   const E1 = function (pid, id) {
    if (!FMT_OFF()) { const it = V17.BY[id]; const w = it && fmtNo(fmtBox(pid), pid, it.slot, id); if (w) { try { V17.toast && V17.toast(w, '#ff9a8a'); } catch (e) {} return false; } }
    return E0.apply(this, arguments);
   };
   for (const q in E0) try { E1[q] = E0[q]; } catch (e) {} E1.__f713 = 1; V17.equip = E1;
  }
  const S = Wn.SLOTS609;   // the lobby / pregame gear tray (items17's own canEquip / equip are handed in as H)
  if (S && typeof S.tray === 'function' && !S.tray.__f713) {
   const T0 = S.tray; let hid = [];
   const showAll = () => { for (const it of hid) if (!it.slot) it.slot = 'cleats'; hid = []; };
   const T1 = function (T, Lw, pid, live, H) {
    if (!FMT_OFF() && pid != null) {
     try {
      const box = fmtBox(pid);
      if (T && T.slot === 'cleats') { for (const it of V17.I) if (it && it.slot === 'cleats' && fmtNo(box, pid, 'cleats', it.id)) { it.slot = null; hid.push(it); } if (hid.length) { try { queueMicrotask(showAll); } catch (e) {} setTimeout(showAll, 0); } }
      if (H && typeof H === 'object') {
       const H2 = Object.assign({}, H);
       if (typeof H.canEquip === 'function') H2.canEquip = function (p, id) { const r = quietFmt(() => H.canEquip.apply(this, arguments)); if (r) return r; const it = V17.BY[id]; return it ? fmtNo(fmtBox(p), p, it.slot, id) : r; };
       if (typeof H.equip === 'function') H2.equip = function (p, id) { const it = V17.BY[id]; if (it && fmtNo(fmtBox(p), p, it.slot, id)) return false; return H.equip.apply(this, arguments); };
       arguments[4] = H2;
      }
     } catch (e) { fail('tray', e); }
    }
    return T0.apply(this, arguments);
   };
   for (const q in T0) try { T1[q] = T0[q]; } catch (e) {} T1.__f713 = 1; S.tray = T1;
  }
 }
 // the sweep: items a player may not wear in the format of THAT store go back to the locker
 let fmtToast = 0;
 function fmtSweep() {
  if (FMT_OFF() || !Wn.V17 || !V17.ST) return 0;
  const back = []; let v17 = false, v28 = false;
  try {
   const S = V17.ST(), G = typeof game !== 'undefined' ? game : null;
   if (G && !G.over && (G.started || G.box601)) return 0;   // never mid-game (the game's own gear map is already filtered)
   const list = [];
   for (const k of ['equip', 'mequip']) if (S[k]) list.push([S[k], null, 'v17']);
   if (S.wequip) list.push([S.wequip, '__field', 'v17']);
   for (const t in (S.tequip || {})) if (S.tequip[t]) list.push([S.tequip[t], t, 'v17']);
   try { const c = Wn.V28 && V28.cardStore && V28.cardStore(); if (c) list.push([c, null, 'v28']); } catch (e) {}
   for (const [st, tid, kind] of list) for (const key of Object.keys(st)) {
    const e = st[key]; if (!e || typeof e !== 'object') continue;
    const pid = String(key).replace(/^w:/, ''), box = tid === '__field' ? false : tid && onTeam(tid, pid) ? isBoxTeam(tid) : cardBox(pid);
    for (const slot of Object.keys(e)) if (fmtNo(box, pid, slot, e[slot])) { back.push(e[slot]); delete e[slot]; if (kind === 'v28') v28 = true; else v17 = true; }
   }
   if (v17) V17.save(); if (v28) try { V28.save(); } catch (e) {}
   if (back.length && Date.now() - fmtToast > 3000) { fmtToast = Date.now(); try { V17.toast([...new Set(back)].map(i => (V17.BY[i] && V17.BY[i].n) || i).join(' + ') + ' - WRONG FORMAT: BACK IN YOUR LOCKER', '#d9b3ff'); } catch (e) {} }
  } catch (e) { fail('fmtSweep', e); }
  LOG.fmt = (LOG.fmt | 0) + back.length; return back.length;
 }
 LOG.fmtBox = fmtBox; LOG.fmtSweep = fmtSweep;

 hookUni();
 setInterval(() => { try { hookUni(); sortGrids(); hookXCut(); hookBody(); hookXUni(); xuniReg(); hookFmt(); hookFmt2(); } catch (e) { fail('tick', e); } }, 300);
 LOG.backUrl = backUrl; LOG.tapeSweep = tapeSweep; LOG.sortGrids = sortGrids;
})();
