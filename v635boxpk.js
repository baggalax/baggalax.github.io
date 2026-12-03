/* v635boxpk.js - BAGGA LAX 1.6 B31 (Friday): BOX PLAYER PACKS = BOX CARDS ONLY, NO REPEATS.
 * Charlie (Dec 3): "Shouldn't be getting collab cards in box packs and definitely shouldn't get repeats" (LEGEND BOX PLAYER
 *  PACK gave STUCKIE + PEPCA, Good Stick Co. COLLAB cards, both REPEAT).
 * Cause: v601winter's openBox picks 5 box cards you don't have, but buyPack then runs the FIELD pack hooks on them:
 *  V27.packCards (v538gscards' 10% Good Stick boost swaps any player card for a GSC card, owned ones included) and
 *  V38P.noRepeat (rerolls from the field card pool). So box cards became collab / field cards, often repeats.
 * Fix: for the two box packs (bxp601 / bxl601) the field hooks are skipped; the box no-repeat pass below swaps any card you
 *  already have (or a second copy in the same pack) for a box card of the same rarity you don't have (then the next rarity
 *  down / up, like openBox). Only when you own every box card can one repeat. Other packs unchanged.
 * Kill switch: window.__rl_no635boxpk = true -> exactly as before.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_no635boxpk) return;
 const KINDS = { bxp601: 1, bxl601: 1 };
 const LOG = { skipped: 0, swapped: [], errs: [] };
 const fail = (w, e) => { try { if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 140)); } catch (x) {} };
 const off = () => !!Wn.__rl_no635boxpk;
 const owned = pid => { try { return !!V22.owned(pid); } catch (e) { return false; } };
 const rarOf = pid => { try { return V22.rarOf(pid) | 0; } catch (e) { return 0; } };
 const isBox = pid => { try { return !!(PLAYERS[pid] && PLAYERS[pid].box601); } catch (e) { return false; } };
 function pool() {
  try { if (Wn.BOX601 && BOX601.build) BOX601.build(); } catch (e) {}
  const by = [[], [], []];
  try { for (const t of (Wn.BOX601 && BOX601.TEAMS) || []) for (const pid of t.roster || []) if (PLAYERS[pid]) by[Math.max(0, Math.min(2, rarOf(pid)))].push(pid); } catch (e) { fail('pool', e); }
  return by;
 }
 const ORDER = { 2: [2, 1, 0], 1: [1, 0, 2], 0: [0, 1, 2] };
 function cardOf(pid) {
  const ci = V27.cardItem(pid);
  try { const it = V17.BY[ci]; if (it && !it.box601) { it.box601 = 1; it.d = 'BOX PLAYER CARD: ' + it.n + ' - OVR ' + PLAYERS[pid].ovr + '. SUB HIM ONTO YOUR TEAM IN QUICK PLAY + ONLINE.'; } } catch (e) {}
  return ci;
 }
 function boxNoRepeat(kind, cards, r) {
  if (!Array.isArray(cards)) return 0;
  r = typeof r === 'function' ? r : Math.random;
  const by = pool(), seen = new Set; let n = 0;
  for (let i = 0; i < cards.length; i++) {
   const cid = cards[i], it = Wn.V17 && V17.BY[cid];
   const pid = it && it.pc27 ? it.pc27 : typeof cid === 'string' && cid.indexOf('pc27|') === 0 ? cid.slice(5) : null;
   if (pid && isBox(pid) && !owned(pid) && !seen.has(pid)) { seen.add(pid); continue; }
   const rar = it && typeof it.rar === 'number' ? it.rar : pid ? rarOf(pid) : 0;
   let np = null;
   for (const q of ORDER[rar] || ORDER[0]) {
    const L = by[q].filter(id => !owned(id) && !seen.has(id));
    if (L.length) { np = L[Math.floor(r() * L.length) % L.length]; break; }
   }
   if (!np && pid && isBox(pid) && !seen.has(pid)) { seen.add(pid); continue; }   // you own every box card: keep it
   if (!np) { const L = by[0].concat(by[1], by[2]).filter(id => !seen.has(id)); np = L.length ? L[Math.floor(r() * L.length) % L.length] : null; }
   if (!np) continue;
   try { cards[i] = cardOf(np); seen.add(np); n++; if (LOG.swapped.length < 40) LOG.swapped.push([kind, cid, np]); } catch (e) { fail('swap', e); }
  }
  return n;
 }
 function install() {
  let ok = true;
  try {
   if (Wn.V27 && typeof V27.packCards === 'function' && !V27.packCards.__b635) {
    const c0 = V27.packCards;
    const c1 = function (kind) { if (!off() && KINDS[kind]) { LOG.skipped++; return 0; } return c0.apply(this, arguments); };
    for (const k of Object.keys(c0)) { try { c1[k] = c0[k]; } catch (e) {} }
    c1.__b635 = 1; V27.packCards = c1;
   } else if (!Wn.V27) ok = false;
  } catch (e) { fail('pc', e); }
  try {
   if (Wn.V38P && typeof V38P.noRepeat === 'function' && !V38P.noRepeat.__b635) {
    const n0 = V38P.noRepeat;
    const n1 = function (kind, cards, r) {
     if (!off() && KINDS[kind]) { try { return boxNoRepeat(kind, cards, r); } catch (e) { fail('nr', e); return 0; } }
     return n0.apply(this, arguments);
    };
    for (const k of Object.keys(n0)) { try { n1[k] = n0[k]; } catch (e) {} }
    n1.__b635 = 1; V38P.noRepeat = n1;
   } else if (!Wn.V38P) ok = false;
  } catch (e) { fail('nr0', e); }
  return ok;
 }
 if (!install()) { let t = 0; const iv = setInterval(() => { if (install() || ++t > 40) clearInterval(iv); }, 250); }
 Wn.BOXPK635 = { LOG, boxNoRepeat, install };
})();
