/* v602shop.js - BAGGA LAX 1.6 B5: BOX PLAYER PACK + WINTER PASS IN THE SHOP (in game + Live-Ops catalog for the website).
 * Charlie: add the BOX PLAYER PACK to the shop's packs section in game AND on the shop website; add the WINTER PASS to the
 *   shop and the website too.
 * HOW (the existing pattern): Live-Ops packs are listed in v502live's PACK_META (LIVEOPS.PACK_META) - that list feeds
 *   LIVEOPS.exportCatalog(), the catalog the panel + website shop read, and the panel's price (LIVEOPS.price) is applied to
 *   V17.PACKS[key].cost. So: pack_bxp601 (BOX PLAYER PACK, default 30 dimes) and pack_winter601 (WINTER PASS, 120) join
 *   PACK_META; the catalog's old WINTER PASS line (box games only, XP before buying) gets the B5 rules.
 *   In game: a WINTER + BOX row at the top of the Yard Sale packs: BOX PLAYER PACK (the game's own buy = v17buy ->
 *   buyPack -> the v601winter box pack opener) and the WINTER PASS (opens its pass screen, BUY is there). A Live-Ops row
 *   that is switched off hides the tile (LIVEOPS.shopOn); no row at all = shown (both are 1.6 evergreen).
 * No new item ids (bxp601 is v601winter's pack key). Kill switch: window.__rl_no602shop.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.SHOP602) return;
 const off = () => !!(Wn.__rl_no602shop || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, rows: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const BXP = 'bxp601', IDP = 'pack_bxp601', IDW = 'pack_winter601', DEF_P = 30, DEF_W = 120;
 const LO = () => Wn.LIVEOPS || null;
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 function shown(id) {   // a Live-Ops row that exists and is OFF hides it; no row = shown
  try { const L = LO(); if (!L || typeof L.shopOn !== 'function' || typeof L.section !== 'function') return true; const has = L.price(id) != null || L.section(id) != null; return has ? L.shopOn(id) : true; } catch (e) { return true; }
 }
 function price(id, d) { try { const L = LO(), p = L && L.price ? L.price(id) : null; return p != null ? p : d; } catch (e) { return d; } }

 /* ---------- Live-Ops catalog ---------- */
 function reg() {
  const L = LO(); if (!L || !L.PACK_META) return false;
  if (!L.PACK_META[IDP]) L.PACK_META[IDP] = ['BOX PLAYER PACK', DEF_P, '1.6 BOX LAX. 5 box player cards (real NLL rosters, parody names), never one you have while others are left.'];
  if (!L.PACK_META[IDW]) L.PACK_META[IDW] = ['WINTER PASS', DEF_W, '1.6. 100 levels: winter items, Box Player Packs, Johnny Tally at 100. Letty from ANY mode counts, only after you buy it (+9 win, +3 loss).'];
  if (typeof L.exportCatalog === 'function' && !L.exportCatalog.__602) {
   const E0 = L.exportCatalog;
   L.exportCatalog = function () {
    const s = E0.apply(this, arguments);
    try {
     const o = JSON.parse(s);
     for (const it of o.items || []) if (it && it.id === 'mode_winter601') it.text = 'Always on in 1.6, no end date. 100 levels; Letty from ANY mode counts, only after the pass is bought (+9 win, +3 loss). 120 dimes. Winter items, Box Player Packs, Johnny Tally at 100. Also sold in the shop as pack_winter601.';
     return JSON.stringify(o, null, 2);
    } catch (e) { return s; }
   };
   L.exportCatalog.__602 = 1;
  }
  return true;
 }
 if (!reg()) { let n = 0; const iv = setInterval(() => { if (reg() || ++n > 40) clearInterval(iv); }, 250); }

 /* ---------- in game ---------- */
 function costSync() { try { if (Wn.V17 && V17.PACKS && V17.PACKS[BXP]) V17.PACKS[BXP].cost = price(IDP, DEF_P); } catch (e) {} }
 function row() {
  costSync();
  const ST = V17.ST(), P = V17.PACKS[BXP], W6 = Wn.WINTER601;
  const tiles = [];
  if (P && shown(IDP)) {
   let img = ''; try { img = V17.packUrl(BXP); } catch (e) {}
   const fp = ST.freePacks && ST.freePacks[BXP] || 0, ok = fp > 0 || ST.chinos >= P.cost;
   tiles.push('<div class="spk17 ' + BXP + '"><img alt="" src="' + img + '"><b>BOX PLAYER PACK</b><small>5 BOX PLAYER CARDS YOU DON\'T HAVE</small><button type="button" data-a="v17buy" data-v="' + BXP + '" class="' + (fp > 0 ? 'y' : ok ? '' : 'd') + '" aria-label="BUY BOX PLAYER PACK">' + (fp > 0 ? 'OPEN FREE' : P.cost + ' DIMES') + '</button></div>');
  }
  if (W6 && shown(IDW)) {
   const own = W6.state && W6.state.owned;
   let img = ''; try { img = V17.iconUrl('leg_w601tally'); } catch (e) {}
   tiles.push('<div class="spk17 w602" id="w602tile"><img alt="" src="' + img + '" style="image-rendering:pixelated"><b>WINTER PASS</b><small>100 LEVELS - JOHNNY TALLY AT 100 - LETTY FROM ANY MODE ONCE YOU OWN IT</small><button type="button" data-a="w602open" class="' + (own ? 'y' : '') + '" aria-label="WINTER PASS">' + (own ? 'OPEN' : price(IDW, DEF_W) + ' DIMES') + '</button></div>');
  }
  if (!tiles.length) return '';
  LOG.rows++;
  return '<div class="sh17 spt17" id="w602shop">BOX LAX + WINTER <span>LIMITED - THE CHRISTMAS UPDATE</span></div><div class="shop17 sp17">' + tiles.join('') + '</div>';
 }
 function wrap() {
  const cur = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.shop17;
  if (typeof cur !== 'function' || cur.__w602) return;
  if (Wn.WINTER601 && WINTER601.on() && !cur.__w601) return;   // after v601winter's wrap, and marked as wrapped for it (no re-wrap ping-pong)
  const f = function () {
   const h = cur.apply(this, arguments);
   try {
    if (off() || typeof h !== 'string' || h.indexOf('id="w602shop"') >= 0) return h;
    const r = row(); if (!r) return h;
    const i = h.indexOf('<div class="sh17');
    return i >= 0 ? h.slice(0, i) + r + h.slice(i) : h + r;
   } catch (e) { fail('shop', e); return h; }
  };
  f.__w602 = 1; f.__w601 = cur.__w601; PANEL_RENDER.shop17 = f;
 }
 try { if (typeof PANEL_ACT !== 'undefined') PANEL_ACT.w602open = () => { try { WINTER601.open(); } catch (e) {} }; } catch (e) {}
 setTimeout(wrap, 400); Wn.addEventListener('load', () => setTimeout(wrap, 600));
 setInterval(() => { try { if (typeof screen === 'string' && screen === 'shop17') { wrap(); costSync(); } } catch (e) {} }, 700);
 Wn.SHOP602 = { LOG: LOG, row: row };
})();
