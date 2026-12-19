/* v670ult.js - BAGGA LAX 1.6.2 / 1.7 (Friday): ULTIMATE CARDS ARE RATED OUT OF 120 (Charlie, Dec 12 2026).
 * Ask: an ULTIMATE card (v331 ULT331, ids 'U_' + card id) can go past 100, but it must be really hard. Item boosts follow the
 *  v667 tiers (full to 90, half 90-95, a quarter 95-100, ONE EIGHTH above 100, hard max 120). The upgrade's own +5 counts in
 *  full up to 100 (never less than today), only the part past 100 counts one eighth.
 * Cause: v331 make() adds +5 to every rating and clamps at 99 (ULT_BOOST), and every card screen caps ratings / bars at 99.
 * Fix (kill window.__rl_no670ult, read at each sweep - the cards go back to v331's own ratings):
 *  - every Ultimate card's ratings = source card + the +5 through the tiers above (rounded down); OVR recomputed (ovrOf).
 *    Same numbers on every phone (only from the source card's ratings).
 *  - curOvr14 (OVR shown on lobby / rosters): an Ultimate's OVR may pass 99 (never 120), v638 growth included (full to 100,
 *    one eighth past it);
 *  - v638 card: Ultimate stat values up to 120 and their bars scale to /120 (STICKFX667.cap, the hook in v638stats.js).
 *  - In play (v667stickfx): ratings past 99 on an Ultimate add a little more (heavy diminishing returns); others unchanged.
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ULT670) return;
 const LOG = Wn.ULT670 = { fixed: 0, back: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 10) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no670ult || Wn.__rl_v124gb);
 const U = () => { try { return typeof ULT331 !== 'undefined' ? ULT331 : Wn.ULT331 || null; } catch (e) { return null; } };
 const BOOST5 = (() => { try { return typeof ULT_BOOST !== 'undefined' ? ULT_BOOST : 5; } catch (e) { return 5; } })();
 // the Ultimate upgrade (Charlie, Dec 12 follow-up): the +5 counts in full up to 100 (never less than v331 gives today);
 // only the part past 100 counts one eighth. Hard max 120. (Item boosts on top follow v667's tiers.)
 function up(v, T) {
  const raw = v + T;
  if (raw <= 100) return Math.max(0, Math.floor(raw + 1e-9));
  const base = Math.max(v, 100);
  return Math.max(0, Math.min(120, Math.floor(base + (raw - base) / 8 + 1e-9)));
 }
 LOG.up = up;
 function fix(p) {
  if (!p || !p.r || typeof p.r !== 'object' || !p.ult331) return;
  const u = U(); if (!u) return;
  if (off()) {
   if (p.__r670) { p.r = p.__r670; delete p.__r670; delete p.__u670; try { delete p.ovr; p.ovr = ovrOf(p); } catch (e) {} LOG.back++; }
   return;
  }
  if (p.__u670) return;
  let b = null; try { b = PP(u.srcOf(p.id)); } catch (e) {}
  if (!b || !b.r) return;
  const r = {};
  for (const k of Object.keys(b.r)) { const v = +b.r[k] || 0; r[k] = up(v, BOOST5); }
  try { Object.defineProperty(p, '__r670', { value: p.r, configurable: true, writable: true }); } catch (e) { p.__r670 = p.r; }
  p.r = r; p.__u670 = 1;
  try { delete p.ovr; p.ovr = ovrOf(p); } catch (e) { fail('ovr', e); }
  LOG.fixed++;
 }
 function sweep() {
  try { if (typeof PLAYERS === 'undefined') return; for (const id in PLAYERS) if (id.charCodeAt(0) === 85 && id.charCodeAt(1) === 95) fix(PLAYERS[id]); } catch (e) { fail('sweep', e); }
 }
 function hook() {
  const u = U(); if (!u || typeof u.make !== 'function' || u.make.__670) return;
  const M0 = u.make;
  u.make = function (id) { const p = M0.apply(this, arguments); try { fix(p); } catch (e) { fail('make', e); } return p; };
  u.make.__670 = 1;
  const C0 = Wn.curOvr14;
  if (typeof C0 === 'function' && !C0.__670) {
   const C = function (id) {
    const r = C0.apply(this, arguments);
    try {
     if (off() || !u.isU(String(id))) return r;
     const p = PP(id); fix(p); if (!p) return r;
     // the game's own OVR for him (season boosts as game.js curOvr14), then v638 growth on top through the Ultimate rule
     // (full to 100, one eighth past it, max 120) - v638 itself stops at 99
     let inner = p.ovr;
     try {
      const S = arguments[1] || (typeof season !== 'undefined' ? season : null), b = typeof boostFor14 === 'function' ? boostFor14(S) : null, bo = b && b[id];
      if (bo) { const pb = !Wn.PRAC18_SKIP && typeof Wn.prac18Boost === 'function' ? (Wn.prac18Boost(S) || {})[id] || 0 : 0, rr = {}; for (const k of SKILLS) rr[k] = p.r[k] + (bo[k] || 0) - pb; inner = ovrOf({ pos: p.pos, r: rr }) + pb; }
     } catch (e) {}
     let a = 0; try { a = Wn.NS638 && typeof NS638.ovrAdd === 'function' ? NS638.ovrAdd(id) | 0 : 0; } catch (e) {}
     return Math.max(0, Math.min(120, up(inner, a)));
    } catch (e) { return r; }
   };
   for (const k of Object.keys(C0)) try { C[k] = C0[k]; } catch (e) {}
   C.__670 = 1; Wn.curOvr14 = C;
  }
 }
 // JERSEY NUMBER (Dec 12, Charlie): an Ultimate shows its base card's number everywhere (card face, lobby, rosters, in game) -
 //  field, box and custom cards, owned ones too. Cause: the number came from the card id ('U_' + id has no number of its own,
 //  so seedNum15 hashed the U_ id into another number). Now a U_ id answers with its base card's number. Kill __rl_no670num
 const numOff = () => off() || !!Wn.__rl_no670num;
 const baseOf = id => { try { const u = U(); let b = String(id); for (let i = 0; i < 3 && u && u.isU(b); i++) b = u.srcOf(b); return b !== String(id) ? b : null; } catch (e) { return null; } };
 let SN0 = null;
 function baseNum(b) {
  const p = (() => { try { return PP(b); } catch (e) { return null; } })();
  if (p && p.num != null && p.num !== '') return p.num;
  if (p && p.wnum != null && p.wnum !== '') return p.wnum;
  try { const N = typeof baseNums15 === 'function' ? baseNums15() : null; if (N && N[b] != null) return N[b]; } catch (e) {}
  try { if (p && typeof realNum15 === 'function') { const v = realNum15(p); if (v != null) return v; } } catch (e) {}
  return SN0 ? SN0(b) : null;
 }
 function hookNum() {
  const S0 = Wn.seedNum15;
  if (typeof S0 === 'function' && !S0.__670) {
   SN0 = S0;
   const S = function (id) { try { if (!numOff()) { const b = baseOf(id); if (b) { const v = baseNum(b); if (v != null) return v; } } } catch (e) {} return S0.apply(this, arguments); };
   S.__670 = 1; Wn.seedNum15 = S;
  }
  const J0 = Wn.jerseyNo;
  if (typeof J0 === 'function' && !J0.__670) {
   const J = function (pl, src, tid) {
    try {
     const b = pl && !numOff() ? baseOf(pl.id) : null;
     if (b) {
      const sz = tid && typeof SZ_REG !== 'undefined' && SZ_REG[tid];
      if (!(sz && sz.nums && sz.nums[pl.id] != null)) { const bp = PP(b) || { id: b }; return J0.call(this, bp, src, tid); }   // a number this team set for the Ultimate itself stays
     }
    } catch (e) {}
    return J0.apply(this, arguments);
   };
   J.__670 = 1; Wn.jerseyNo = J;
  }
 }
 hookNum();
 hook(); sweep();
 let n = 0; const iv = setInterval(() => { hook(); hookNum(); if (++n > 20) clearInterval(iv); }, 500);
 setInterval(sweep, 2000);
 LOG.fix = fix; LOG.sweep = sweep;
})();
