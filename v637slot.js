/* v637slot.js - BAGGA LAX 1.7: TAP A GEAR SLOT = A LOCKER-ROOM STYLE PAGE FOR THAT SLOT. Kill: window.__rl_no637slot = true.
 * Ask (Charlie, Dec 4): "when I click an item slot it should take me to a page like where those items are in my locker room
 *  - no tabs, only the items that go in that slot (neck = collars + guards). Only the ones AVAILABLE AND NOT ON PLAYERS.
 *  3 buttons top right: BACK, SAVE (tap the item, or items if the slot takes more than one, then SAVE = on the player) and
 *  RETURN ALL (every item of that kind comes back off every player to the locker room, and shows here to pick). Every slot,
 *  every mode. A search bar on each."
 * How: the game's gear tray (items17 drawTray, used by the lobby, pregame GEAR and the card screen) is opened by the slot
 *  boxes; the moment it opens, this page opens instead (same player, same gear store) and the tray closes. The page uses the
 *  locker room's own item cards (V17.cardHtml, its CSS) in one section per kind (HELMETS / VISORS, COLLARS / THROAT GUARDS,
 *  BADGES / RIB PADS / GLOVES - the v609 kinds; one pick per kind). An item shows only if a copy is free (not on any player in
 *  any mode: V17.freeCount) and this player may wear it (V17.canEquip). SAVE puts the picks on with V17.equip (the same call
 *  the tray made). RETURN ALL (tap twice) takes that slot's kinds off every player in every gear store, then lists them.
 * No item ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SLOT637) return;
 const off = () => !!(Wn.__rl_no637slot || Wn.__rl_v124gb || !Wn.V17);
 const S = Wn.SLOT637 = { errs: [], opens: 0, saves: 0, rets: 0 };
 const fail = (w, e) => { if (S.errs.length < 12) S.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const NAMES = { helmet: 'HELMET', collar: 'NECK', chest: 'BADGE / PADS', legs: 'SHORTS', cleats: 'CLEATS', stick: 'STICK', tape: 'TAPE', celly: 'CELLY' };
 const KN = { helmet: 'HELMETS', visor: 'VISORS', shell: 'CHROME', collar: 'COLLARS', throat: 'THROAT GUARDS', chest: 'BADGES', pads: 'RIB PADS', gloves: 'GLOVES', legs: 'SHORTS', cleats: 'CLEATS', stick: 'STICKS', tape: 'TAPE', celly: 'CELLYS' };
 function kinds(slot) {
  try { const T = Wn.SLOTS609 && !Wn.__rl_no609slots && SLOTS609.TILES && SLOTS609.TILES[slot]; if (T) return T.map(r => r[0]); } catch (e) {}
  return slot === 'helmet' ? ['helmet', 'visor', 'shell'] : slot === 'collar' ? ['collar', 'throat'] : slot === 'chest' ? ['chest', 'pads', 'gloves'] : [slot];
 }
 const nm = pid => { try { const p = typeof PP === 'function' ? PP(pid) : null; return p ? String(p.n || pid).toUpperCase() : String(pid); } catch (e) { return String(pid); } };
 let el = null, cur = null;
 function css() {
  if (D.getElementById('slot637css')) return;
  const out = [];
  try { for (const sh of D.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules) if (r.selectorText && r.selectorText.indexOf('#panel') >= 0 && /c17|grid17|sh17|sec17|det17|gfa16|gfl16|v22|lg23|r[0-3]\b/.test(r.selectorText)) out.push(r.cssText.split('#panel').join('#slot637')); } } catch (e) { fail('css', e); }
  const st = D.createElement('style'); st.id = 'slot637css';
  st.textContent = out.join('\n') +
   '\n#slot637{position:fixed;inset:0;z-index:41;background:#0b141a;display:none;flex-direction:column;box-sizing:border-box;padding:8px max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left));font:bold 11px/1.25 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.3px;text-transform:uppercase;color:#e8f4f6;touch-action:manipulation}' +
   '#slot637 .hd{display:flex;gap:8px;align-items:center;flex:0 0 auto}#slot637 .hd .t{flex:1;min-width:0;color:#ffe14d;font-size:16px;text-shadow:2px 2px 0 #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
   '#slot637 .hd small{display:block;color:#9fb8c4;font-size:9px;margin-top:2px;text-shadow:none;white-space:normal}' +
   '#slot637 .b{font:inherit;font-size:11px;color:#0b1a20;border:2px solid #0b1a20;box-shadow:0 2px 0 #000,inset 0 1px 0 rgba(255,255,255,.55);padding:6px 10px;cursor:pointer;white-space:nowrap}' +
   '#slot637 .b[disabled]{opacity:.45}' +
   '#slot637 .sr{display:flex;gap:6px;align-items:center;margin:0 0 6px;padding:6px 0;position:sticky;top:0;z-index:2;background:#0b141a}#slot637 .sr input{flex:1;min-width:0;font:inherit;font-size:16px;text-transform:uppercase;background:#14222c;color:#e8f4f6;border:2px solid #2cc4dc;padding:5px 8px;outline:0}' +
   '#slot637 .sr .n{color:#9fb8c4;font-size:10px}' +
   '#slot637 .bd{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch}' +
   '#slot637 .grid17{display:flex;flex-wrap:wrap;gap:8px}#slot637 .grid17 > .c17{cursor:pointer}#slot637 .c17.sel{outline:3px solid #7dff7a;outline-offset:1px}' +
   '#slot637 .none{color:#9fb8c4;font-size:11px;margin:16px 4px}#slot637 .hid{display:none!important}';
  try { const pn = D.getElementById('panel'); if (pn) { const pf = getComputedStyle(pn); st.textContent += '\n#slot637{font-family:' + pf.fontFamily + ';letter-spacing:' + pf.letterSpacing + '}'; } } catch (e) {}
  D.head.appendChild(st);
 }
 const V = () => Wn.V17;
 // 1.7 fix (Charlie: 'things are on the player and none of them are selected / I unselect and save and it's still on'):
 // what he wears is read by the ITEM's kind, not the key it's stored under (old saves keep rib pads / gloves under 'chest'),
 // and SAVE checks afterwards that every change really took, clearing any copy left in the card store.
 function onHim(slot, pid) {
  const ks = kinds(slot), o = {}, key = {};
  let e = {}; try { e = V().eqOf(pid) || {}; } catch (er) {}
  for (const k of ks) { const id = e[k], it = id && V().BY[id]; if (it && ks.indexOf(it.slot) >= 0 && !o[it.slot]) { o[it.slot] = id; key[it.slot] = k; } }
  for (const k in e) { const id = e[k], it = id && typeof id === 'string' && V().BY[id]; if (it && ks.indexOf(it.slot) >= 0 && !o[it.slot]) { o[it.slot] = id; key[it.slot] = k; } }
  for (const k of ks) if (!o[k]) o[k] = null;
  return { o, key };
 }
 function cardStoreOf() { try { return Wn.V28 && V28.cardStore ? V28.cardStore() : null; } catch (e) { return null; } }
 function forceOff(pid, id) {   // last resort: a copy the normal unequip couldn't reach (card loadout merge)
  const C = cardStoreOf(); let ch = false;
  if (C && C[pid] && typeof C[pid] === 'object') { const e = Object.assign({}, C[pid]); for (const k in e) if (e[k] === id) { delete e[k]; ch = true; } if (ch) { if (Object.keys(e).length) C[pid] = e; else delete C[pid]; try { V28.save(); } catch (er) {} } }
  return ch;
 }
 function listFor(slot, pid) {
  const ks = kinds(slot), out = {};
  for (const k of ks) out[k] = [];
  for (const it of V().I) {
   if (!it || !it.slot || ks.indexOf(it.slot) < 0) continue;
   const worn = cur && cur.orig && cur.orig[it.slot] === it.id;   // (on him now: always listed, shown selected)
   if (!worn) { try { if ((V().ST().inv[it.id] | 0) <= 0) continue; if (V().freeCount(it.id) <= 0) continue; if (V().canEquip(pid, it.id)) continue; } catch (e) { continue; } }
   out[it.slot].push(it);
  }
  // 1.7 (Charlie: 'sort by stick type and rarity - faceoff sticks first, legendaries first, then regular sticks, legendaries
  // first, etc.'): sticks group FACEOFF > regular > D-pole > goalie; every list then goes rarest first (a collab first within
  // its rarity), then by name. Kill __rl_no637sort = rarity only
  const grp = it => Wn.__rl_no637sort || it.slot !== 'stick' ? 0 : it.fo ? 0 : it.gscGk ? 3 : it.dpole612 ? 2 : 1;
  for (const k of ks) out[k].sort((a, b) => (grp(a) - grp(b)) || ((b.rar | 0) - (a.rar | 0)) || ((b.collab ? 1 : 0) - (a.collab ? 1 : 0)) || String(a.n).localeCompare(String(b.n)));
  return out;
 }
 function wearing(slot, pid) {
  try { const e = V().eqOf(pid) || {}; return kinds(slot).map(k => e[k] && V().BY[e[k]] ? V().BY[e[k]].n : null).filter(Boolean); } catch (e) { return []; }
 }
 function render() {
  if (!el || !cur) return;
  const { slot, pid } = cur, L = listFor(slot, pid), ks = kinds(slot), w = wearing(slot, pid), multi = ks.length > 1;
  const q = cur.q || '';
  let body = '', n = 0;
  for (const k of ks) {
   const list = L[k]; n += list.length;
   if (multi || !list.length) body += '<div class="sec17" data-k="' + k + '"><div class="sh17">' + esc(KN[k] || k) + ' <span>' + list.length + '</span></div>';
   else body += '<div class="sec17" data-k="' + k + '">';
   body += list.length ? '<div class="grid17">' + list.map(it => { try { return V().cardHtml(it.id, { count: V().freeCount(it.id), cls: cur.sel[k] === it.id ? 'sel' : '' }).replace('<div class="c17', '<div data-x637="' + esc(it.id) + '" data-k637="' + k + '" class="c17'); } catch (e) { return ''; } }).join('') + '</div>'
    : '<div class="none">NONE FREE - ' + (multi ? 'TAP RETURN ALL TO TAKE THEM OFF YOUR PLAYERS' : 'ALL ON PLAYERS (RETURN ALL) OR OPEN PACKS') + '</div>';
   body += '</div>';
  }
  const picks = changes();
  el.innerHTML = '<div class="hd"><div class="t">' + esc(NAMES[slot] || slot) + ' - ' + esc(nm(pid)) + '<small>' + (multi ? 'ONE PER KIND. ' : '') + 'TAP TO PICK, TAP AGAIN TO TAKE OFF, THEN SAVE. ON HIM NOW = PICKED. OTHER ITEMS ON PLAYERS DON\'T SHOW.' + (cur.arm ? '<br><b style="color:#ff6a5a">RETURN ALL TAKES EVERY ' + esc(NAMES[slot] || slot) + ' ITEM OFF EVERY PLAYER ON EVERY TEAM, IN EVERY MODE. TAP AGAIN TO DO IT.</b>' : '') + '</small></div>' +
   '<button type="button" class="b" data-s637="back" style="background:#c9d6d9">BACK</button>' +
   '<button type="button" class="b" data-s637="save" style="background:#7dff7a"' + (picks ? '' : ' disabled') + '>SAVE' + (picks > 1 ? ' (' + picks + ')' : '') + '</button>' +
   '<button type="button" class="b" data-s637="ret" style="background:' + (cur.arm ? '#ff6a5a' : '#ffd23a') + '">' + (cur.arm ? 'TAP AGAIN' : 'RETURN ALL') + '</button></div>' +
   '<div class="bd"><div class="sr"><input id="s34q" type="search" placeholder="SEARCH: NAME, LEGENDARY..." aria-label="SEARCH" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false"><span class="n"></span></div>' + body + '</div>';   // (the search sits in the scroll box: v617 sees it and adds no 2nd bar)
  const inp = el.querySelector('input'); inp.value = q;
  inp.addEventListener('input', () => { cur.q = inp.value; filter(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } e.stopPropagation(); });
  filter();
 }
 function filter() {
  if (!el || !cur) return;
  const ws = String(cur.q || '').toUpperCase().trim().split(/\s+/).filter(Boolean);
  let shown = 0, tot = 0;
  const RAR = ['COMMON', 'RARE', 'LEGENDARY', 'LEGENDARY'];
  el.querySelectorAll('[data-x637]').forEach(t => { tot++; const it = V().BY[t.getAttribute('data-x637')]; const s = ((t.textContent || '') + ' ' + (it ? it.n + ' ' + (RAR[it.rar | 0] || '') + ' ' + (KN[it.slot] || '') : '')).toUpperCase(); const ok = !ws.length || ws.every(w => s.indexOf(w) >= 0); t.classList.toggle('hid', !ok); if (ok) shown++; });
  const n = el.querySelector('.sr .n'); if (n) n.textContent = ws.length ? shown + '/' + tot : '';
 }
 const changes = () => { if (!cur) return 0; let n = 0; for (const k of kinds(cur.slot)) if ((cur.sel[k] || null) !== (cur.orig[k] || null)) n++; return n; };
 function updSel() {   // (no re-render: the search text and scroll stay)
  if (!el || !cur) return;
  el.querySelectorAll('[data-x637]').forEach(t => t.classList.toggle('sel', cur.sel[t.getAttribute('data-k637')] === t.getAttribute('data-x637')));
  const picks = changes(), sb = el.querySelector('[data-s637="save"]'), rb = el.querySelector('[data-s637="ret"]');
  if (sb) { sb.disabled = !picks; sb.textContent = 'SAVE' + (picks > 1 ? ' (' + picks + ')' : ''); }
  if (rb) { rb.textContent = 'RETURN ALL'; rb.style.background = '#ffd23a'; }
 }
 // 1.7 fix: the game keeps several gear stores (season, quick team, world, franchise, cards) and switches between them while
 // it draws a frame. Reading / writing in a tap handler could hit a different store than the slots on screen show. So the
 // page keeps the game's gear tray 'open' underneath (nothing of it is drawn) and does SAVE / RETURN ALL inside the tray's
 // own draw call, in the same store the slots use; if that call doesn't come within a moment, it runs straight away.
 let jobs = [], jobT = 0;
 function runJobs() { const j = jobs; jobs = []; clearTimeout(jobT); jobT = 0; for (const f of j) try { f(); } catch (e) { fail('job', e); } }
 function inCtx(f) { if (Wn.__rl_no637ctx || !cur || !cur.ctx) { f(); return; } jobs.push(f); if (!jobT) jobT = setTimeout(runJobs, 300); }
 function close() { try { V().setTray(null); } catch (e) {} jobs = []; try { const a = D.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) a.blur(); } catch (e) {} if (el) el.style.display = 'none'; cur = null; try { if (typeof panelDirty === 'function') panelDirty(); } catch (e) {} }
 function save() {
  if (!cur) return;
  const { pid } = cur; let ok = 0, bad = 0;
  for (const k of kinds(cur.slot)) {   // picked = on; was on + now unpicked = off
   const id = cur.sel[k] || null, was = cur.orig[k] || null; if (id === was) continue;
   const wk = (cur.okey && cur.okey[k]) || k;
   try {
    if (was) { V().unequip(pid, wk); if (wk !== k) V().unequip(pid, k); }   // the old one off first (whatever key it sat under)
    if (id) { if (V().equip(pid, id) !== false) ok++; } else ok++;
   } catch (e) { fail('equip', e); }
  }
  // check it took
  try {
   const now = onHim(cur.slot, pid).o;
   for (const k of kinds(cur.slot)) {
    const want = cur.sel[k] || null; if ((now[k] || null) === want) continue;
    if (!want && now[k]) { forceOff(pid, now[k]); try { V().unequip(pid, k); } catch (e) {} }
    if (want && now[k] !== want) { try { V().equip(pid, want); } catch (e) {} }
    if ((onHim(cur.slot, pid).o[k] || null) !== want) { bad++; fail('stuck', k + ' ' + (now[k] || '-') + ' want ' + (want || '-')); }
   }
  } catch (e) { fail('verify', e); }
  if (bad) try { V().toast && V().toast('COULDN\'T CHANGE ' + bad + ' ITEM' + (bad > 1 ? 'S' : '') + ' - TRY RETURN ALL', '#ff9a8a'); } catch (e) {}
  S.saves++;
  try { V().save(); } catch (e) {}
  close();
 }
 // take items off every player in every gear store (all teams, all modes, card loadouts) where pred(slotKey, itemId)
 function stripWhere(pred) {
  const ST = V().ST();
  const stores = [ST.equip, ST.mequip, ST.wequip].concat(Object.values(ST.tequip || {}));
  let c28 = null; try { c28 = Wn.V28 && V28.cardStore ? V28.cardStore() : null; } catch (e) {}
  if (c28) stores.push(c28);
  let n = 0;
  for (const S2 of stores) {
   if (!S2 || typeof S2 !== 'object') continue;
   for (const p in S2) { const e = S2[p]; if (!e || typeof e !== 'object') continue; let ch = false; const e2 = Object.assign({}, e); for (const k in e2) if (e2[k] && typeof e2[k] === 'string' && pred(k, e2[k])) { delete e2[k]; ch = true; n++; } if (ch) S2[p] = e2; }
  }
  try { V().save(); } catch (e) {}
  try { if (c28 && Wn.V28 && V28.save) V28.save(); } catch (e) {}
  return n;
 }
 S.stripWhere = stripWhere;
 function returnAll() {
  if (!cur) return;
  const ks = kinds(cur.slot), ST = V().ST();
  const stores = [ST.equip, ST.mequip, ST.wequip].concat(Object.values(ST.tequip || {}));
  let c28 = null; try { c28 = Wn.V28 && V28.cardStore ? V28.cardStore() : null; } catch (e) {}
  if (c28) stores.push(c28);
  let n = 0;
  for (const S2 of stores) {
   if (!S2 || typeof S2 !== 'object') continue;
   for (const p in S2) {
    const e = S2[p]; if (!e || typeof e !== 'object') continue;
    let ch = false; const e2 = Object.assign({}, e);
    for (const k in e2) { const id = e2[k], it = id && typeof id === 'string' && V().BY[id]; if (id && (ks.indexOf(k) >= 0 || (it && ks.indexOf(it.slot) >= 0))) { delete e2[k]; ch = true; n++; } }   // by the item's kind too (old saves)
    if (ch) S2[p] = e2;
   }
  }
  // badges kept by v35 (team badges) come off through their own call, for this player's store
  try { if (ks.indexOf('chest') >= 0 && Wn.V35 && V35.b35 && V35.b35.isB && V35.b35.isB((V().eqOf(cur.pid) || {}).chest)) V35.b35.off(cur.pid); } catch (e) {}
  try { V().save(); } catch (e) {}
  try { if (c28 && Wn.V28 && V28.save) V28.save(); } catch (e) {}
  S.rets++;
  try { V().toast && V().toast(n ? n + ' BACK IN YOUR LOCKER ROOM' : 'NOTHING WAS ON ANYONE', '#7dff7a'); } catch (e) {}
  cur.arm = false; { const h = onHim(cur.slot, cur.pid); cur.orig = h.o; cur.okey = h.key; } cur.sel = Object.assign({}, cur.orig); render();
 }
 function open(slot, pid) {
  css();
  if (!el) {
   el = D.createElement('div'); el.id = 'slot637'; D.body.appendChild(el);
   // 1.6.2 (Charlie, Dec 9: "sometimes it takes me a couple taps to select an item or take one off"): iOS sometimes drops the
   //  click after a touch (the page's timers change the screen right then). The tap now acts on finger-up itself (a still,
   //  quick tap on the same item, not a scroll); the click that may follow is ignored, and a plain click still works. Kill: __rl_no643tap
   let pd = null, fast = null;
   const hitOf = t => t && t.closest ? t.closest('[data-s637],[data-x637]') : null;
   const sTop = () => { try { const bd = el.querySelector('.bd'); return bd ? bd.scrollTop : 0; } catch (x) { return 0; } };
   el.addEventListener('pointerdown', e => { if (Wn.__rl_no643tap || (e.pointerType === 'mouse' && e.button)) { pd = null; return; } pd = { x: e.clientX, y: e.clientY, t: performance.now(), tg: hitOf(e.target), st: sTop() }; }, { passive: true });
   el.addEventListener('pointercancel', () => { pd = null; }, { passive: true });
   el.addEventListener('pointerup', e => {
    const d = pd; pd = null;
    try {
     if (!d || !d.tg || Wn.__rl_no643tap) return;
     if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || performance.now() - d.t > 900 || Math.abs(sTop() - d.st) > 3) return;
     const tg = hitOf(D.elementFromPoint(e.clientX, e.clientY) || e.target); if (tg !== d.tg || tg.disabled) return;
     fast = { tg: tg, t: performance.now() }; S.fast = (S.fast | 0) + 1;
     act(tg, e);
    } catch (x) { fail('up', x); }
   });
   el.addEventListener('click', e => {
    try {
     const tg = hitOf(e.target);
     if (tg && fast && performance.now() - fast.t < 800) { e.preventDefault(); e.stopPropagation(); fast = null; return; }   // already done on finger-up
     act(tg, e);
    } catch (x) { fail('click', x); }
   });
   function act(tg, e) {
    try {
     const b = tg && tg.hasAttribute('data-s637') ? tg : null, t = tg && tg.hasAttribute('data-x637') ? tg : null;
     if (!b && !t) return; if (e && e.cancelable) e.preventDefault(); if (e) e.stopPropagation();
     try { if (Wn.SFX && SFX.tap) SFX.tap(); } catch (x) {}
     if (t && cur) { const id = t.getAttribute('data-x637'), k = t.getAttribute('data-k637'); cur.sel[k] = cur.sel[k] === id ? null : id; try { if (cur.sel[k] === id && !Wn.__rl_no1224lth) { const it = V().BY[id], lth = q => !!q && /leather/.test(q); if (it && it.slot === 'shell') { for (const k2 in cur.sel) if (lth(cur.sel[k2])) cur.sel[k2] = null; } else if (lth(id)) { for (const k2 in cur.sel) { const q = cur.sel[k2], i2 = q && V().BY[q]; if (i2 && i2.slot === 'shell') cur.sel[k2] = null; } } } } catch (e) {} cur.arm = false; updSel(); return; }   // Dec 24 (Charlie): chrome and leather helmets never together
     const v = b.getAttribute('data-s637');
     if (v === 'back') close();
     else if (v === 'save') inCtx(save);
     else if (v === 'ret') { if (cur.arm) inCtx(returnAll); else { cur.arm = true; render(); } }
    } catch (x) { fail('click', x); }
   }
   ['pointerdown', 'touchstart', 'mousedown'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  }
  const h = onHim(slot, pid), orig = h.o;
  cur = { slot, pid, sel: Object.assign({}, orig), orig, okey: h.key, q: '', arm: false };
  el.style.display = 'flex';
  render(); S.opens++;
  try { const bd = el.querySelector('.bd'); if (bd) bd.scrollTop = 0; } catch (e) {}
 }
 /* ---- 1.7 (Charlie): LOCKER ROOM - a RETURN ALL on every item tab (helmets, collars, badge/pads, shorts, cleats, sticks,
  * faceoff sticks, tape, cellys): takes that tab's items off every player on every team, in every mode (tap twice, with the
  * warning), so they show up free to pick again. Kill __rl_no637lret ---- */
 const LSEC = { helmet: 'HELMETS + VISORS', collar: 'COLLARS', chest: 'BADGE/PADS', legs: 'SHORTS', cleats: 'CLEATS', stick: 'STICKS', fostick: 'FACEOFF STICKS', tape: 'TAPE', celly: 'CELLYS' };
 let lArm = null;
 function lockerBtn() {
  if (off() || Wn.__rl_no637lret) return;
  const pn = D.getElementById('panel'); if (!pn || pn.offsetParent === null && !pn.getClientRects().length) return;
  const onTab = pn.querySelector('.row.tabs [data-a="v17sec"].on'); const sec = onTab && onTab.getAttribute('data-v');
  const old = pn.querySelector('.x637lret');
  if (!sec || !LSEC[sec]) { if (old) old.remove(); return; }
  if (old && old.getAttribute('data-sec') === sec) return;
  if (old) old.remove();
  const det = pn.querySelector('.det17'); if (!det) return;
  const b = D.createElement('div'); b.className = 'x637lret'; b.setAttribute('data-sec', sec);
  b.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0 6px';
  const nm = String(onTab.textContent || LSEC[sec]).trim().toUpperCase() || LSEC[sec];
  const draw = () => { const arm = lArm === sec; b.innerHTML = '<button type="button" style="font:inherit;font-size:11px;color:#0b1a20;background:' + (arm ? '#ff6a5a' : '#ffd23a') + ';border:2px solid #0b1a20;box-shadow:0 2px 0 #000;padding:5px 10px;cursor:pointer">' + (arm ? 'TAP AGAIN: RETURN ALL ' + nm : 'RETURN ALL ' + nm) + '</button>' + (arm ? '<small style="color:#ff6a5a;font-size:10px">TAKES EVERY ONE OFF EVERY PLAYER ON EVERY TEAM, IN EVERY MODE.</small>' : ''); };
  draw();
  b.addEventListener('click', e => {
   const t = e.target.closest('button'); if (!t) return; e.preventDefault(); e.stopPropagation();
   try { if (Wn.SFX && SFX.tap) SFX.tap(); } catch (x) {}
   if (lArm !== sec) { lArm = sec; draw(); return; }
   lArm = null;
   const BY = V().BY, n = stripWhere((k, id) => { const it = BY[id]; return !!(it && (it.sec === sec || (sec === 'stick' && it.slot === 'stick' && !it.fo && it.sec !== 'fostick'))); });
   try { V().toast && V().toast(n ? n + ' BACK IN YOUR LOCKER ROOM' : 'NONE WERE ON ANYONE', '#7dff7a'); } catch (x) {}
   try { if (typeof panelDirty === 'function') panelDirty(); } catch (x) {}
   try { onTab.click(); } catch (x) {}
   draw();
  });
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => b.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  det.parentNode.insertBefore(b, det.nextSibling);
 }
 setInterval(() => { try { lockerBtn(); } catch (e) { fail('lret', e); } }, 400);
 S.open = open; S.close = close; S.isOpen = () => !!(el && el.style.display === 'flex');
 // the tray opens -> this page instead
 function hook() {
  const H = Wn.SLOTS609; if (!H || typeof H.tray !== 'function' || H.tray.__x637) return !!(H && H.tray && H.tray.__x637);
  const t0 = H.tray;
  const t1 = function (tray, L, pid, live) {
   try {
    if (tray && tray.x637) {   // our page is up: run its SAVE / RETURN ALL here (the store on screen), draw nothing
     if (!(el && el.style.display === 'flex' && cur)) { try { V().setTray(null); } catch (e) {} return true; }
     if (jobs.length && pid === cur.pid && live && (!cur.eq || V().eq() === cur.eq)) runJobs();   // the same store it opened in
     return true;
    }
    if (!off() && tray && pid && live && tray.slot && !(el && el.style.display === 'flex')) {
     open(tray.slot, pid);
     try { cur.eq = V().eq ? V().eq() : null; } catch (e) {}
     try { if (Wn.__rl_no637ctx) V().setTray(null); else { V().setTray({ slot: tray.slot, page: 0, x637: 1 }); cur.ctx = 1; } } catch (e) {}
     return true;
    }
   } catch (e) { fail('tray', e); }
   return t0.apply(this, arguments);
  };
  for (const k of Object.keys(t0)) { try { t1[k] = t0[k]; } catch (e) {} }
  t1.__x637 = 1; H.tray = t1; return true;
 }
 if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 80) clearInterval(iv); }, 250); }
 // leaving the screen (a game starts, another page) closes it
 let scr0 = null;
 setInterval(() => { try { const s = typeof screen !== 'undefined' ? screen : ''; if (scr0 !== null && s !== scr0 && S.isOpen()) close(); scr0 = s; } catch (e) {} }, 300);
})();
