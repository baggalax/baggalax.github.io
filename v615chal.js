/* v615chal.js - BAGGA LAX 1.6 B13 (Friday): NEW PACK ITEMS IN THE WEEKLY CHALLENGE REWARDS.
 * Charlie (B13): add the new items (winter items, tapes, shoes, sticks, kits) to the challenge reward pools, never exclusive
 *  or earned ones.
 * Cause: items17 itemPool18 drops every b2504 item (bundle / pass / event items). All the B10-B12 winter items carry b2504,
 *  so even the ones that are ordinary PACK items (holiday packs + advent doors: XMAS610.HOL) could never be a weekly reward.
 * Fix: chal18 (items17, one hook line) asks CHAL615.more(week, rarity, list): from the first week this rule is on, the
 *  holiday PACK items of that rarity are added to the common / rare / legendary reward lists. Rule (read from the flags,
 *  so a later HOL item joins by itself): in XMAS610.HOL, not crew, not advent-exclusive (adv610), not a Winter Pass or
 *  Game Pass reward, not legacy / trophy / badge (b35) / Baggatwaan (tew25) / Turkey (tk565) / Halloween (hw) / stadium.
 *  Today: EVERGREEN SCARF, FROST SCARF, TINSEL TAPE, SNOWPLOW BOOTS (common), CANDY CANE TAPE, ICE BOOTS, TINSEL STICK (rare).
 *  Never: every Winter Pass item (incl. NUTCRACKER, LIT STICK, SANTA HAT, YETI, BOX KICKS, ELF EARS, BOUNCE BOOTS, UGLY
 *  SWEATER KIT), ELF SHOES + SANTA (advent), RUDOLPH (crew: crew is never a weekly reward), shop bundles (BABY BLUE,
 *  STARS + STRIPES, PLANK...), AA / ULTIMATE / TOP 10 badges, trophies, legacy players.
 * Weeks: the weekly list is rebuilt from the week number (same for everyone) and items17 fix29 re-reads PAID past weeks to
 *  hand out a missing item, so a past week must never change. New pools apply only to weeks >= FROM_WEEK (the week that
 *  starts Sun Nov 29 2026 11:59 PM) AND after the week this app version first ran on the phone (rl_chal615 = that week;
 *  new key, nothing else stored), so a week someone already played / claimed under the old app never changes.
 * Kill switch: __rl_no615chal (old pools). No item ids, existing keys or net messages changed.
 */
(function () {
 'use strict';
 const W0 = window;
 if (W0.CHAL615 || !W0.V17 || !V17.BY) return;
 const off = () => !!(W0.__rl_no615chal || W0.__rl_v124gb);
 const wkOf = ms => { try { return V17.weekNo(ms); } catch (e) { return 1e9; } };
 const FROM_WEEK = wkOf(new Date(2026, 10, 30, 12, 0, 0).getTime());
 let first = null;
 try { first = LS.get('chal615', null); } catch (e) {}
 if (!(typeof first === 'number' && isFinite(first))) { first = wkOf(Date.now()); try { LS.set('chal615', first); } catch (e) {} }
 const NOFLAG = ['crew', 'adv610', 'leg20', 'trophy', 'b35', 'tew25', 'tk565', 'hw', 'st28', 'j1', 'v491', 'shop600', 'gsc501'];
 let passC = null;
 function passIds() {
  if (passC) return passC;
  const s = new Set();
  try { for (const t of V17.PASS || []) { if (t.id) s.add(t.id); if (t.ids) t.ids.forEach(i => s.add(i)); } } catch (e) {}
  try {
   const walk = o => { if (!o) return; if (typeof o === 'string') { if (V17.BY[o]) s.add(o); return; } if (Array.isArray(o)) return o.forEach(walk); if (typeof o === 'object') for (const k in o) walk(o[k]); };
   if (W0.WINTER601 && WINTER601.tiers) walk(WINTER601.tiers());
  } catch (e) {}
  if (s.size) passC = s;
  return s;
 }
 function extra(rar) {
  const H = (W0.XMAS610 && Array.isArray(XMAS610.HOL)) ? XMAS610.HOL : [];
  const ps = passIds();
  return H.filter(id => { const it = V17.BY[id]; return it && (it.rar | 0) === rar && it.sec !== 'chirp' && !ps.has(id) && !NOFLAG.some(f => it[f]); }).slice().sort();
 }
 function on(wk) { return !off() && wk >= FROM_WEEK && wk > first; }
 function more(wk, rar, L) {
  if (!on(wk) || !Array.isArray(L)) return L;
  const add = extra(rar).filter(id => L.indexOf(id) < 0);
  return add.length ? L.concat(add) : L;
 }
 W0.CHAL615 = { more, extra, on, FROM_WEEK, first: () => first, passIds };
})();
