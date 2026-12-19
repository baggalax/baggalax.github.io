/* v707shop.js - BAGGA LAX 1.6.2 / 1.7 (Chucks + Friday, Dec 16 2026): EVERY SHOP ENTRY SWITCHABLE FROM LIVE-OPS.
 * Charlie: "add or remove any item or pack just by texting" -> one liveops.json shop row turns any entry on or off.
 * Catalog + the exact row for each entry: /root/b162/SHOP_CATALOG.md (+ shop_catalog.json).
 * Was: (1) the add-on banners (Yule Snatcher, mascot pack, Kragor, Transfer Portal, Winter Pass, Box Player Pack, Advent,
 *  Christmas packs, Clause / Gingerbread / Elves / Box Color Way, FOA Beast, WMB, Christmas Face-Off) only obeyed a row that
 *  also had a price or a section: {"id":X,"enabled":false} alone did nothing. (2) JACK FROST, CAREER MODE and the TEAMS tiles
 *  had no Live-Ops check at all.
 * Now: (1) LIVEOPS.section(id) answers 'shop' for a row that is present but switched off (enabled:false / ended), so every
 *  one of those banners sees the row and hides; rows that are on, and missing rows, behave exactly as before.
 *  (2) a shop row with enabled:false hides ADVENT CALENDAR in December (pack_adv612; it was date-gated only),
 *  JACK FROST (crew_oc_x641frost), CAREER MODE (car479) and any TEAMS tile
 *  (team643_<TEAMID>, e.g. team643_GHO); no row = shown as today.
 * Nothing visible changes by default. No ids, saves, prices or net messages change. Kill switch: window.__rl_no707shop.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SHOP707) return;
 const L7 = Wn.SHOP707 = { err: [], hid: 0 };
 const fail = (w, e) => { if (L7.err.length < 10) L7.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no707shop || Wn.__rl_v124gb);
 const LO = () => Wn.LIVEOPS || null;
 const rowOf = id => { try { const c = LO() && LO().cfg; return c && Array.isArray(c.shop) ? c.shop.find(r => r && r.id === id) || null : null; } catch (e) { return null; } };
 // a row that is there but off (enabled:false, ended, outside its window)
 const rowOff = id => { if (off()) return false; const r = rowOf(id); if (!r) return false; try { return !LO().shopOn(id); } catch (e) { return r.enabled === false; } };
 Wn.SHOP707.rowOff = rowOff;

 /* (1) section(): a switched-off row counts as "has a row" */
 function hookSection() {
  const L = LO(); if (!L || typeof L.section !== 'function') return false; if (L.section.__s707) return true;
  const S0 = L.section;
  const S1 = function (id) { const v = S0.apply(this, arguments); try { if (v == null && rowOff(id)) return 'shop'; } catch (e) { fail('sec', e); } return v; };
  S1.__s707 = 1; L.section = S1; return true;
 }
 if (!hookSection()) { let n = 0; const iv = setInterval(() => { if (hookSection() || ++n > 60) clearInterval(iv); }, 250); }
 setInterval(() => { try { hookSection(); } catch (e) {} }, 3000);

 /* Live-Ops only keeps rows whose id is in its catalog: CAREER MODE and the TEAMS tiles join it (as packs, no price change) */
 const TEAMS = ['GHO', 'TKT', 'VTARM', 'VTNAV', 'VTAF', 'VTMAR', 'VTCG', 'VTSF'];
 function register() {
  const L = LO(); if (!L || !L.PACK_META) return false; if (L.PACK_META.car479) return true;
  try {
   let t = TEAMS; try { const el = D.querySelectorAll('.s643t[data-t643]'); if (el.length) t = TEAMS.concat([...el].map(e => e.dataset.t643)); } catch (e) {}
   L.PACK_META.car479 = ['CAREER MODE (SHOP BANNER)', 20, 'Career Mode ticket banner. A row with enabled:false hides it.'];
   for (const id of new Set(t)) L.PACK_META['team643_' + id] = ['TEAM FOR SALE: ' + id, id === 'GHO' ? 1000 : id === 'TKT' ? 200 : 100, 'TEAMS section tile. A row with enabled:false hides it.'];
   if (L.refresh) setTimeout(() => { try { L.refresh(); } catch (e) {} }, 0);
  } catch (e) { fail('reg', e); }
  return true;
 }
 if (!register()) { let n = 0; const iv = setInterval(() => { if (register() || ++n > 60) clearInterval(iv); }, 250); }
 L7.TEAMS = TEAMS;

 /* (2) tiles with no Live-Ops check of their own */
 const HERO = { 'tile:jf641tile': ['crew_oc_x641frost'], 'car479': ['car479'], 'tile:adv612tile': ['pack_adv612'] };
 // entries found by their own button (ALL PACKS cards, the x631 advent banner): advent is date-gated (Dec 1-25) only
 const BTN = [['[data-a="adv612"],[data-a="x631adv"]', 'pack_adv612']];
 function pass() {
  if (off()) return;
  const P = D.getElementById('panel'); if (!P) return;
  const root = P.querySelector('.u580root'); if (!root) return;
  const last = Wn.V580 && V580.last;
  if (last && Array.isArray(last.big)) root.querySelectorAll('.s6hero[data-i]').forEach(h => {
   const id = last.big[+h.dataset.i], ids = HERO[id]; if (!ids) return;
   const hide = ids.some(rowOff); if (hide && !h.hidden) { h.hidden = true; h.dataset.h707 = 1; L7.hid++; } else if (!hide && h.dataset.h707) { h.hidden = false; delete h.dataset.h707; }
  });
  for (const [sel, id] of BTN) { const hide = rowOff(id); P.querySelectorAll(sel).forEach(b => { const h = b.closest('.s6hero, .s6pk, .s6i'); if (!h || h.closest('.u580src')) return; if (hide && !h.hidden) { h.hidden = true; h.dataset.h707 = 1; L7.hid++; } else if (!hide && h.dataset.h707) { h.hidden = false; delete h.dataset.h707; } }); }
  root.querySelectorAll('.s643t[data-t643]').forEach(t => {
   const hide = rowOff('team643_' + t.dataset.t643); if (hide && !t.hidden) { t.hidden = true; t.dataset.h707 = 1; L7.hid++; } else if (!hide && t.dataset.h707) { t.hidden = false; delete t.dataset.h707; }
  });
 }
 let q = 0;
 const go = () => { try { new MutationObserver(() => { if (q) return; q = 1; Promise.resolve().then(() => { q = 0; try { pass(); } catch (e) { fail('pass', e); } }); }).observe(D.getElementById('panel') || D.body, { childList: true, subtree: true }); } catch (e) { fail('mo', e); } };
 if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();
 L7.pass = pass;
})();
