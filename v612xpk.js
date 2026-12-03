/* v612xpk.js - BAGGA LAX 1.6 B12 (Friday): CHRISTMAS ITEM PACKS + WINTER PASS NEXT TO GAME PASS + ADVENT CALENDAR IN THE SHOP.
 * Charlie (B12 list):
 *  1) STOCKING / PRESENT / SANTA'S SACK are ITEM packs, not player packs.
 *     Bug: the Yard Sale (v580shop valueOf) reads every pack with a v38 flag as a PLAYER CARD pack, so the three tiles said
 *     "3 / 5 / 7 NEW PLAYERS"; the tile text said "+ 2 CARDS". The packs never gave player cards, but the text said so.
 *     Fix: chips + texts say ITEMS (shop tile, Yard Sale chips, section header, Live-Ops catalog text). The regular-item roll
 *     now also re-rolls the LEGACY legends (leg20 = old player legends, ~6% of legendary rolls), so a pack can never hand out
 *     a player of any kind.
 *  2) Contents pull from the winter items (XMAS610.HOL: scarves, candy cane / tinsel tape, snow boots, tinsel stick, Rudolph)
 *     AND the regular pack items, winter more likely: the holiday slots stay holiday (as B10); every other slot rolls its
 *     rarity with the OLD pack odds (basic / rare / legendary tables) and is then a winter item of that rarity 60% of the
 *     time (WINTER_SHARE) or a regular item of that rarity (the game's own V17.rollCard pool) otherwise.
 *     => about 7 in 10 items are winter. Pass-exclusive + advent-only items never come from a pack (unchanged).
 *  3) Amounts: unchanged code path - the packs still open through buyPack, whose stack30 gives the SAME amounts as every
 *     old pack (common 6-16, rare 1-3, legendary 1-2, tape / collars a fixed stack, crew 1). Checked in the B12 harness.
 *  4) SHOP: the WINTER PASS tile sits right after the GAME PASS (same PACKS grid, same card style).
 *  5) SHOP: ADVENT CALENDAR tile next to the Winter Pass. November: shown, locked ("ON SALE DEC 1"). Dec 1-25 (trusted local
 *     date, v610packs W610.date): buyable. Bought: "OPEN ADVENT CALENDAR" -> the v610advent locker-door calendar (its rules:
 *     1 pick a day, missed days stack, any door but 25 until Dec 25). From Dec 26 it is gone for non-owners. Non-owners can
 *     look at the calendar (box lobby) but cannot open doors (v610advent asks ADV612.locked()).
 *     PRICE: no advent price existed anywhere -> ADVENT_PRICE_DIMES = 30 (Charlie sets it). A Live-Ops panel row
 *     'pack_adv612' with a price also works. With no price the tile says PRICE NOT SET and nothing can be bought.
 * New storage key: rl_adv612 ({ y, t, p } = bought for year y). No id / protocol change.
 * Kill switches: __rl_no612xpk (all), __rl_no612pkmix (pack contents + texts), __rl_no612shop (shop moves), __rl_no612adv
 *  (advent purchase gate: off = the B10 free calendar).
 * Loads after v610packs.js, v610advent.js, v612winter.js (Rudolph in HOL), v602shop.js, v580shop.js, v581shop.js.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.XPK612 || !Wn.V17 || !V17.BY || !V17.PACKS) return;
 const ADVENT_PRICE_DIMES = 30;   // <-- CHARLIE: the Advent Calendar price in dimes (e.g. 40). null = not on sale yet.
 const WINTER_SHARE = .6;           // a mixed slot is a winter item this often (when a winter item of that rarity exists)
 const all = () => !!(Wn.__rl_no612xpk || Wn.__rl_v124gb || Wn.__rl_no610);
 const offMix = () => all() || !!(Wn.__rl_no612pkmix || Wn.__rl_no610pk);
 const offShop = () => all() || !!Wn.__rl_no612shop;
 const offAdv = () => all() || !!(Wn.__rl_no612adv || Wn.__rl_no610adv);
 const LOG = { err: 0, errs: [], opened: [], buys: [], moves: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const lsGet = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsSet = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const STf = () => { try { return V17.ST(); } catch (e) { return null; } };
 const toast = (s, c) => { try { V17.toast(s, c || '#ff9a8a'); } catch (e) {} };

 /* ================= 1-3: pack contents ================= */
 const BASIC = [88.5, 10.5, 1], RARE = [60, 35, 5], LEG = [25, 45, 30];   // the old pack tables (items17 basic / v610 rare + legendary slots)
 const MIX = {
  st610: [['h'], ['m', BASIC], ['m', BASIC]],
  pr610: [['h'], ['h'], ['m', RARE], ['m', RARE], ['m', BASIC]],
  sk610: [['hr'], ['h'], ['m', LEG], ['m', RARE], ['m', RARE], ['m', BASIC], ['m', BASIC]]
 };
 const TXT = {
  st610: ['3 ITEMS - 1 WINTER ITEM + 2 MORE (WINTER MORE LIKELY)', ['3 ITEMS', 'MOSTLY WINTER'], 'CHRISTMAS ITEM PACK (NO PLAYER CARDS). 3 items: 1 winter item + 2 more items, winter or regular (winter more likely, basic odds).'],
  pr610: ['5 ITEMS - 2 WINTER ITEMS + 3 MORE (WINTER MORE LIKELY, RARE ODDS)', ['5 ITEMS', 'MOSTLY WINTER'], 'CHRISTMAS ITEM PACK (NO PLAYER CARDS). 5 items: 2 winter items + 3 more, winter or regular (winter more likely, rare odds).'],
  sk610: ['7 ITEMS - A RARE WINTER ITEM + 1 WINTER + 5 MORE (ONE LEGENDARY-ODDS SLOT)', ['7 ITEMS', 'RARE WINTER'], "CHRISTMAS ITEM PACK (NO PLAYER CARDS). 7 items: a guaranteed RARE winter item + 1 winter item + 5 more, winter or regular (winter more likely, one legendary-odds slot)."]
 };
 const HOL = () => (Wn.XMAS610 && XMAS610.HOL || []).filter(id => V17.BY[id] && !V17.BY[id].adv610);
 const holOf = rar => HOL().filter(id => (V17.BY[id].rar | 0) === rar);
 const pick = (L, r) => L.length ? L[Math.floor(r() * L.length) % L.length] : null;
 const rarRoll = (o, r) => { const x = r() * 100; return x < o[0] ? 0 : x < o[0] + o[1] ? 1 : 2; };
 const FORCE = [[100, 0, 0], [0, 100, 0], [0, 0, 100]];
 const okReg = id => { const it = V17.BY[id]; return !!it && !it.pc27 && !it.leg20 && !it.adv610 && !it.trophy; };   // an ITEM, never a player
 function regular(rar, r) {
  for (let i = 0; i < 12; i++) { let id = null; try { id = V17.rollCard(FORCE[rar], r); } catch (e) { fail('roll', e); break; } if (okReg(id)) return id; }
  return rar > 0 ? regular(rar - 1, r) : pick(HOL(), r);
 }
 function roll(slot, r) {
  if (slot[0] === 'hr') return pick(holOf(1), r) || pick(HOL(), r);
  if (slot[0] === 'h') return pick(r() < .25 ? holOf(1) : holOf(0), r) || pick(HOL(), r);
  const rar = rarRoll(slot[1], r), w = holOf(rar);
  if (w.length && r() < WINTER_SHARE) return pick(w, r);
  return regular(rar, r);
 }
 function openMix(kind, r) {
  r = typeof r === 'function' ? r : Math.random;
  const out = MIX[kind].map(s => roll(s, r)).filter(Boolean);
  LOG.opened.push([kind, out.length]); if (LOG.opened.length > 300) LOG.opened.shift();
  return out;
 }
 function texts() {
  if (offMix()) return;
  const P610 = Wn.PACK610 && PACK610.PK;
  for (const k in TXT) {
   if (P610 && P610[k]) P610[k].d = TXT[k][0];          // shop tile text (v610 row() reads this object)
   if (V17.PACKS[k]) V17.PACKS[k].d = TXT[k][0];
   try { const L = Wn.LIVEOPS; if (L && L.PACK_META && L.PACK_META['pack_' + k]) L.PACK_META['pack_' + k][2] = TXT[k][2]; } catch (e) {}
  }
 }
 function hookOpen() {
  if (!Wn.V38P || V38P.open.__x612) return !!Wn.V38P;
  const O0 = V38P.open;
  const f = function (k, r) { return MIX[k] && !offMix() && V38P.mine(k) ? openMix(k, r) : O0.apply(this, arguments); };
  for (const q of Object.keys(O0)) { try { f[q] = O0[q]; } catch (e) {} }
  f.__x612 = 1; V38P.open = f;
  return true;
 }

 /* ================= 5: advent calendar ownership ================= */
 const DT = () => (Wn.W610 && W610.date) || null;
 function when() {   // trusted local date
  const d = DT(); if (!d) return null;
  try { return d.dateOf(d.today()); } catch (e) { return null; }
 }
 function price() { try { const L = Wn.LIVEOPS, p = L && L.price ? L.price('pack_adv612') : null; if (p != null) return p; } catch (e) {} return ADVENT_PRICE_DIMES; }
 function owned() { const t = when(), S = lsGet('adv612', null); return !!(t && S && S.y === t.y); }
 function locked() { return !offAdv() && !owned(); }
 function liveRow() { try { const L = Wn.LIVEOPS; if (!L || typeof L.shopOn !== 'function') return true; const has = L.price('pack_adv612') != null || (L.section && L.section('pack_adv612') != null); return has ? L.shopOn('pack_adv612') : true; } catch (e) { return true; } }
 function state() {   // soon | buy | noprice | own | hide
  const t = when(); if (!t || offAdv()) return 'hide';
  const own = owned();
  if (t.m === 12) { if (own) return 'own'; if (t.d >= 26) return 'hide'; return price() == null ? 'noprice' : 'buy'; }
  if (t.m === 11) return liveRow() ? 'soon' : 'hide';
  return 'hide';
 }
 function buy() {
  const s = state();
  if (s === 'own') { try { ADV610.open(); } catch (e) { fail('open', e); } return; }
  if (s === 'soon') { toast('THE ADVENT CALENDAR GOES ON SALE DECEMBER 1'); return; }
  if (s === 'noprice') { toast('THE ADVENT CALENDAR IS NOT ON SALE YET'); return; }
  if (s !== 'buy') { toast('THE ADVENT CALENDAR IS CLOSED FOR THE YEAR'); return; }
  const st = STf(), c = price(), t = when(); if (!st || c == null || !t) return;
  if ((st.chinos | 0) < c) { toast('NOT ENOUGH DIMES - THE ADVENT CALENDAR IS ' + c); return; }
  st.chinos -= c; if (st.stats) st.stats.spent = (st.stats.spent || 0) + c;
  lsSet('adv612', { y: t.y, t: Date.now(), p: c });
  try { V17.save(); } catch (e) {}
  LOG.buys.push([t.y, t.m, t.d, c]);
  toast('ADVENT CALENDAR UNLOCKED!', '#7dff7a');
  setTimeout(() => { try { ADV610.open(); } catch (e) { fail('open', e); } }, 60);
 }
 function goShop() { try { if (V17.openShop) { V17.openShop(); return; } } catch (e) {} try { screen = 'shop17'; panelDirty(); } catch (e) {} }

 // shop art: a small locker-door advent calendar (44x60, same frame as the pack art)
 let ICON = null;
 function icon() {
  if (ICON) return ICON;
  try {
   const c = D.createElement('canvas'); c.width = 44; c.height = 60; const x = c.getContext('2d');
   const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a * 2, b * 2, w * 2, h * 2); };
   R(0, 2, 22, 28, '#000'); R(1, 3, 20, 26, '#1f7a32'); R(1, 3, 20, 5, '#c8202a'); R(1, 3, 20, 1, '#f4f4f4');
   R(5, 1, 2, 3, '#ffcc33'); R(15, 1, 2, 3, '#ffcc33');
   const cols = ['#ffcc33', '#f4f4f4', '#e8262b'];
   for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { if ((r === 1 || r === 2) && (q === 1 || q === 2)) continue; R(2 + q * 5, 9 + r * 5, 3, 3, cols[(r * 4 + q) % 3]); R(4 + q * 5, 10 + r * 5, 1, 1, '#000'); }
   R(7, 14, 8, 8, '#000'); R(8, 15, 6, 6, '#ffcc33'); R(10, 15, 2, 6, '#c8202a'); R(8, 17, 6, 2, '#c8202a'); R(9, 13, 2, 2, '#c8202a'); R(11, 13, 2, 2, '#c8202a');   // door 25: a gold present
   ICON = c.toDataURL();
  } catch (e) { ICON = ''; }
  return ICON;
 }
 function advTile() {
  const s = state(); if (s === 'hide') return '';
  const st = STf(), c = price(), can = s === 'buy' && st && (st.chinos | 0) >= c;
  const lab = s === 'own' ? 'OPEN ADVENT CALENDAR' : s === 'soon' ? 'ON SALE DEC 1' : s === 'noprice' ? 'PRICE NOT SET' : c + ' DIMES';
  return '<div class="pk17 adv612" id="adv612tile"><img alt="" src="' + icon() + '" style="image-rendering:pixelated"><b>ADVENT CALENDAR</b><small>25 DOORS - PICK 1 A DAY DEC 1-25 (MISSED DAYS STACK) - DOOR 25 = SANTA, LEGENDARY CREW</small>' +
   '<button type="button" data-a="adv612" data-st="' + s + '" class="' + (s === 'own' ? 'y' : can ? '' : 'd') + '" aria-label="ADVENT CALENDAR: ' + lab + '">' + lab + '</button></div>';
 }

 /* ================= 4 + 5: shop source (old tile list; v580 builds the Yard Sale from it) ================= */
 const HDR0 = 'CHRISTMAS PACKS <span>HOLIDAY ITEMS - PASS ITEMS NEVER IN PACKS</span>';
 const HDR1 = 'CHRISTMAS PACKS <span>ITEM PACKS - WINTER + REGULAR ITEMS, WINTER MORE LIKELY - NO PLAYER CARDS</span>';
 function edit(h) {
  if (!offMix()) h = h.replace(HDR0, HDR1);
  if (offShop() || h.indexOf('id="adv612tile"') >= 0) return h;
  const wr = /<div class="spk17 w602" id="w602tile">[\s\S]*?<\/button><\/div>/.exec(h);
  let wt = '';
  if (wr) { wt = wr[0].replace('class="spk17 w602"', 'class="pk17 w602 x612wp"'); h = h.slice(0, wr.index) + h.slice(wr.index + wr[0].length); }
  const add = wt + advTile();
  if (!add) return h;
  const pi = h.indexOf('<div class="pk17 pass">'), pe = pi >= 0 ? h.indexOf('</button></div>', pi) : -1;
  if (pe >= 0) { const at = pe + '</button></div>'.length; return h.slice(0, at) + add + h.slice(at); }
  if (wr) return h.slice(0, wr.index) + add + h.slice(wr.index);   // no game pass tile (Live-Ops off): stay where the winter pass was
  const si = h.indexOf('<div class="shop17">'); return si >= 0 ? h.slice(0, si + 20) + add + h.slice(si + 20) : h;
 }
 function wrap() {
  const cur = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.shop17;
  if (typeof cur !== 'function' || cur.__x612) return;
  if (!(cur.__x610 || (Wn.__rl_no610 || Wn.__rl_no610pk) && cur.__w602)) return;   // wait for v601 / v602 / v610 to wrap first
  const f = function () {
   const h = cur.apply(this, arguments);
   try { return all() || typeof h !== 'string' ? h : edit(h); } catch (e) { fail('shop', e); return h; }
  };
  for (const k of Object.keys(cur)) f[k] = cur[k];
  f.__x612 = 1; PANEL_RENDER.shop17 = f;
 }

 /* ================= Yard Sale (v580) after-build pass ================= */
 function card(sel) { const b = D.querySelector('#panel .u580root ' + sel); return b ? b.closest('.s6pk,.s6i') : null; }
 function domPass() {
  const pn = D.getElementById('panel'); if (!pn || pn.dataset.scr !== 'shop17' || all()) return;
  const root = pn.querySelector('.u580root'); if (!root) return;
  if (!offMix()) for (const k in TXT) {
   const v = root.querySelector('.s6pk.r-' + k + ' .s6pv');
   if (v && v.dataset.x612 !== '1') { v.innerHTML = TXT[k][1].map(t => '<span>' + esc(t) + '</span>').join(''); v.dataset.x612 = '1'; }
  }
  if (offShop()) return;
  const gp = card('[data-a="v17pass"]'), wp = card('[data-a="w602open"]'), ad = card('[data-a="adv612"]');
  const near = (a, b) => { if (a && b && a.nextElementSibling !== b) { a.after(b); LOG.moves++; } };   // same card kind only (checked below)
  if (gp && wp && gp.className.split(' ')[0] === wp.className.split(' ')[0]) near(gp, wp);
  const anchor = wp || gp; if (anchor && ad && anchor.className.split(' ')[0] === ad.className.split(' ')[0]) near(anchor, ad);
  const b = root.querySelector('[data-a="adv612"]');
  if (b && b.dataset.st !== 'buy' && b.dataset.x612 !== '1') {   // texts with a digit ("DEC 1") are not prices
   b.dataset.x612 = '1';
   b.classList.remove('ok', 'no', 'big', 'own', 'free'); b.classList.add('alt'); if (b.dataset.st === 'own') b.classList.add('x612own');
   b.textContent = b.dataset.st === 'own' ? 'OPEN ADVENT CALENDAR' : b.dataset.st === 'soon' ? 'ON SALE DEC 1' : 'PRICE NOT SET';
   const w = b.closest('.s6buyw'); if (w) w.querySelectorAll('.s6need,.s6was').forEach(n => n.remove());
  }
 }
 function css() {
  if (D.getElementById('x612css')) return;
  const s = D.createElement('style'); s.id = 'x612css';
  s.textContent = '#panel button.s6buy.alt.x612own{background:#7dff7a!important;color:#0b1a20!important}#panel .pk17.adv612 img,#panel .pk17.w602 img{image-rendering:pixelated}';
  D.head.appendChild(s);
 }
 let qd = false;
 const kick = () => { if (qd) return; qd = true; Promise.resolve().then(() => { qd = false; try { domPass(); } catch (e) { fail('dom', e); } }); };

 /* ================= install ================= */
 try { if (typeof PANEL_ACT !== 'undefined') PANEL_ACT.adv612 = () => { if (!offAdv()) buy(); }; } catch (e) { fail('act', e); }
 try { css(); } catch (e) {}
 let tries = 0;
 const iv = setInterval(() => { try { texts(); const ok = hookOpen(); try { const L = Wn.LIVEOPS; if (L && L.PACK_META && ADVENT_PRICE_DIMES != null && !L.PACK_META.pack_adv612) L.PACK_META.pack_adv612 = ['ADVENT CALENDAR', ADVENT_PRICE_DIMES, 'CHRISTMAS 1.6 B12. On sale Dec 1-25 (shown locked in November). 25 doors, 1 pick a day, missed days stack, door 25 = SANTA (legendary crew) on Dec 25.']; } catch (e) {} if (ok && ++tries > 20) clearInterval(iv); } catch (e) { fail('install', e); } }, 250);
 setInterval(() => { try { if (!all()) wrap(); } catch (e) {} }, 400);
 (function boot() { const pn = D.getElementById('panel'); if (!pn || typeof MutationObserver !== 'function') { setTimeout(boot, 600); return; } new MutationObserver(() => { if (pn.dataset.scr === 'shop17') kick(); }).observe(pn, { childList: true, subtree: true }); })();
 Wn.ADV612 = { locked, owned, state, price, buy, goShop, ADVENT_PRICE_DIMES };
 Wn.XPK612 = { LOG, MIX, TXT, openMix, roll, regular, WINTER_SHARE, domPass, edit };
})();
