/* v666stickdata.js - BAGGA LAX 1.6.2 / 1.7 (Friday): STICK STATS - THE TABLE (Charlie, Dec 12 2026).
 * What: every stick has SHOT SPEED (sps), ACCURACY (acc), DURABILITY (dur), HOLD (hld) and (v707) CHECK STRENGTH (chk),
 *  scale 1-100. Faceoff sticks also have RAKE (rak), CLAMP (clp), PLUNGE (plg). D poles have the big CHECK numbers.
 *  Basic stick (REGULAR STICK) = 1 in every stat. No stick in the game today goes above 50 in any stat.
 * Bands (sum of the 4 base stats): COMMON ~40-50, RARE ~90, LEGENDARY ~150. Faceoff / D pole extras follow the same tiers.
 * Built for ECD parts later: a stick's stats are the SUM of its parts (parts.whole today; later head / mesh / shaft /
 *  strings each add their own numbers, e.g. parts: { head: {sps: 10, acc: 20}, shaft: {dur: 30}, mesh: {hld: 25} }).
 *  Each stat is clamped to 1..100 after the sum.
 * Tweak: change a number below, nothing else. A stick that is not listed gets its rarity's default row (DEF).
 * Read: STICK666.stats(id) -> {sps, acc, dur, hld, [rak, clp, plg], [chk]}; STICK666.kind(id) -> 'fo' | 'dp' | 'ss'.
 * Kill: window.__rl_no666 (every stick = basic stats; no effects, no bars). No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.STICK666) return;
 const B = (sps, acc, dur, hld, x) => ({ parts: { whole: Object.assign({ sps: sps, acc: acc, dur: dur, hld: hld }, x || {}) } });
 const T = {
  // ---- basic ----
  stick_reg:        B(1, 1, 1, 1),            // REGULAR STICK - the basic stick: 1 in every stat
  // ---- COMMON (total ~40-50) ----
  stick_wood:       B(6, 10, 20, 12),         // TRADITIONAL WOOD - old school: leans DURABILITY, slow shot
  stick_blue:       B(10, 10, 10, 10),        // BLUE STICK - plain colour common: even
  stick_green:      B(10, 10, 10, 10),        // GREEN STICK - even
  stick_red:        B(10, 10, 10, 10),        // RED STICK - even
  stick_pink:       B(10, 10, 10, 10),        // PINK STICK - even
  stick_yellow:     B(10, 10, 10, 10),        // YELLOW STICK - even
  stick_white:      B(10, 10, 10, 10),        // WHITE STICK - even
  stick_black:      B(10, 10, 10, 10),        // BLACK STICK - even
  stick_orange:     B(10, 10, 10, 10),        // ORANGE STICK (Halloween) - even
  stick_babyblue:   B(10, 10, 10, 10),        // BABY BLUE STICK (Sky Chrome) - even
  stick_w601sp_cherry: B(16, 10, 12, 8),      // SUCKER PUNCH CHERRY - a punch: leans SHOT SPEED
  stick_w601sp_grape:  B(16, 10, 12, 8),      // SUCKER PUNCH GRAPE - same family
  stick_w601sp_lemon:  B(16, 10, 12, 8),      // SUCKER PUNCH LEMON - same family
  stick_w601sp_lime:   B(16, 10, 12, 8),      // SUCKER PUNCH LIME - same family
  stick_w601sp_blue:   B(16, 10, 12, 8),      // SUCKER PUNCH BLUE RAZZ - same family
  stick_w601sp_orange: B(16, 10, 12, 8),      // SUCKER PUNCH ORANGE - same family
  // ---- RARE (total ~90) ----
  stick_yinyang:    B(22, 22, 24, 22),        // YIN YANG - balance: even
  stick_candycane:  B(20, 22, 26, 22),        // CANDY CANE - hard candy shaft: a bit of DURABILITY
  stick_cottoncandy: B(18, 22, 20, 30),       // COTTON CANDY - soft pocket: leans HOLD
  stick_spooky:     B(30, 20, 20, 20),        // SPOOKY (green flame) - leans SHOT SPEED
  stick_pencil:     B(18, 32, 18, 22),        // #2 PENCIL - precise: leans ACCURACY
  stick_v491ss:     B(22, 23, 23, 22),        // STARS + STRIPES (Veterans) - even
  stick_v491rwb:    B(22, 23, 23, 22),        // RED WHITE + BLUE (Veterans) - even
  stick_v491hw:     B(22, 23, 23, 22),        // HONOR WHITE (Veterans) - even
  stick_tk565leg:   B(18, 18, 32, 22),        // TURKEY LEG - bone shaft: leans DURABILITY
  stick_w601pole:   B(20, 20, 28, 22),        // NORTH POLE CANE - candy cane shaft: some DURABILITY
  stick_w601ginger: B(28, 22, 18, 22),        // GINGER SNAP - snap: leans SHOT SPEED
  stick_w610tinsel: B(20, 24, 20, 26),        // TINSEL - leans HOLD + ACCURACY
  // ---- LEGENDARY (total ~150; unbreakable* ones get high DURABILITY, still <= 50) ----
  saber_red:        B(48, 36, 40, 26),        // THE GLOW STICK (RED) - the shooter: leans SHOT SPEED
  saber_green:      B(48, 36, 40, 26),        // THE GLOW STICK (GREEN)
  saber_blue:       B(48, 36, 40, 26),        // THE GLOW STICK (BLUE)
  saber_yellow:     B(48, 36, 40, 26),        // THE GLOW STICK (YELLOW)
  saber_purple:     B(48, 36, 40, 26),        // THE GLOW STICK (PURPLE)
  stick_w601lit:    B(40, 42, 40, 28),        // LIT STICK - leans ACCURACY
  stick_x631cookie: B(24, 30, 48, 48),        // COOKIES & MILK (goalies only) - DURABILITY + HOLD for a keeper
  stick_x631ginger: B(38, 38, 38, 36),        // GINGERBREAD STICK - even legendary
  // ---- D POLES (+ CHECK STRENGTH) ----
  stick_w610nut:    B(30, 40, 46, 34, { chk: 44 }),   // NUTCRACKER (legendary D pole) - breaks other sticks: big CHECK
  stick_x664excal:  B(30, 34, 50, 36, { chk: 50 }),   // EXCALIBUR (legendary D pole) - unbreakable: max DURABILITY + CHECK
  // ---- FACEOFF STICKS (+ RAKE / CLAMP / PLUNGE) ----
  fo_fogo:          B(10, 8, 12, 12, { rak: 12, clp: 14, plg: 12 }),   // FOGO STICK (common) - small tap boost: even moves
  fo_stallion:      B(20, 18, 24, 24, { rak: 24, clp: 28, plg: 26 }),  // COLT (rare) - leans CLAMP
  fo_x638raker:     B(20, 20, 26, 24, { rak: 40, clp: 22, plg: 22 }),  // THE RAKER (rare) - rake taps +8%: big RAKE
  fo_warp:          B(34, 30, 40, 40, { rak: 42, clp: 46, plg: 44 }),  // CYCLONE (legendary) - biggest tap boost: high all
  fo_x636beast:     B(32, 30, 48, 40, { rak: 44, clp: 48, plg: 46 }),  // THE BEAST (legendary collab) - never breaks: DURABILITY + CLAMP
  fo_x638krounter:  B(30, 30, 46, 44, { rak: 40, clp: 40, plg: 50 })   // KROUNTER (legendary) - the counter man: max PLUNGE
 };
 // default rows for sticks added later without a row (by rarity / kind)
 const DEF = { 0: [10, 10, 10, 10], 1: [22, 22, 24, 22], 2: [38, 38, 38, 36] }, DEFX = { fo: [14, 26, 44], dp: [16, 30, 46] };
 // v707 (Charlie, Dec 16): EVERY stick has CHECK now. D poles keep theirs (above); others by rarity, well under a D pole:
 // short sticks 4 / 8 / 14, faceoff sticks 3 / 6 / 10, goalie sticks 2 / 4 / 6 (common / rare / legendary), basic stick 1.
 const CHKX = { ss: [4, 8, 14], fo: [3, 6, 10], gk: [2, 4, 6] };
 const KEYS = ['sps', 'acc', 'dur', 'hld'], FOK = ['rak', 'clp', 'plg'];
 const NAME = { sps: 'SHOT SPEED', acc: 'ACCURACY', dur: 'DURABILITY', hld: 'HOLD', rak: 'RAKE', clp: 'CLAMP', plg: 'PLUNGE', chk: 'CHECK STRENGTH' };
 const off = () => !!(Wn.__rl_no666 || Wn.__rl_v124gb);
 const BY = id => { try { return (id && Wn.V17 && V17.BY[id]) || null; } catch (e) { return null; } };
 function kind(id) { const it = BY(id); if (it && it.fo) return 'fo'; if (it && it.dpole612) return 'dp'; const r = T[id] && T[id].parts.whole; return r && r.rak != null ? 'fo' : r && r.chk != null ? 'dp' : 'ss'; }
 const cl = v => Math.max(1, Math.min(100, Math.round(v)));
 function sumParts(row) { const o = {}; for (const p in row.parts) { const q = row.parts[p]; for (const k in q) o[k] = (o[k] || 0) + (+q[k] || 0); } return o; }
 const cache = {};
 function stats(id) {
  id = id || 'stick_reg';
  const kd = kind(id), base = { sps: 1, acc: 1, dur: 1, hld: 1 };
  if (kd === 'fo') Object.assign(base, { rak: 1, clp: 1, plg: 1 });
  base.chk = 1;
  if (off()) return base;
  if (cache[id]) return Object.assign({}, cache[id]);
  let s;
  if (T[id]) s = sumParts(T[id]);
  else {
   const it = BY(id); if (!it || it.slot !== 'stick') return base;
   const r = Math.max(0, Math.min(2, it.rar | 0)), d = DEF[r]; s = { sps: d[0], acc: d[1], dur: d[2], hld: d[3] };
   if (kd === 'fo') s.rak = s.clp = s.plg = DEFX.fo[r]; if (kd === 'dp') s.chk = DEFX.dp[r];
  }
  if (s.chk == null && id !== 'stick_reg' && !Wn.__rl_no707chk) { const it = BY(id), r = Math.max(0, Math.min(2, it ? it.rar | 0 : 0)), gk = !!(it && it.gscGk) || id === 'stick_x631cookie'; s.chk = (kd === 'fo' ? CHKX.fo : gk ? CHKX.gk : CHKX.ss)[r]; }
  const o = {}; for (const k in base) o[k] = cl(s[k] != null ? s[k] : 1);
  cache[id] = o;
  return Object.assign({}, o);
 }
 // f = 0 at stat 1 .. 1 at stat 50 (linear; above 50 keeps going, for ECD parts later, up to ~2 at 100)
 const f = v => Math.max(0, ((+v || 1) - 1) / 49);
 Wn.STICK666 = { T: T, DEF: DEF, KEYS: KEYS, FOK: FOK, NAME: NAME, stats: stats, kind: kind, f: f, off: off, sumParts: sumParts, clearCache: () => { for (const k in cache) delete cache[k]; } };
})();
