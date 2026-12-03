/* v605uicode.js - BAGGA LAX 1.6 B8b: ONE-USE TEST CODE 2 (Charlie's test account), same pattern as v602code.js.
 * The web build is public, so the code itself is NOT in here: only the SHA-256 of the normalized input (upper case, A-Z0-9).
 * RL562.take(code) is synchronous (v549code asks it before the server); a match is handled here and never reaches the
 * server path; any other input falls through exactly as before (TEST CODE 1 in v602code.js still works).
 * On a match ("TEST PACK 2 UNLOCKED"), all through the game's own grant functions:
 *   - HEAD COACH cards (V232.giveCoach): the legendary coach, rare pro coaches, a rare college coach (HON25 list) and a
 *     common pro + college coach - at least 5, one of every coach rarity / type.
 *   - EVERY trophy and award: V17.award() for every trophy item (pro, world games, online, PLL, MLL, mega, natty,
 *     ultimate, Turkey Bowl, Veterans Honor Medal ...) - the same call a real win makes.
 *   - 3 ULTIMATE, 3 ULTIMATE ALL-AMERICAN and 3 ULTIMATE BAGGATWAAN cards (HON25.grant + ULT331.make, top players).
 *   - MR. BAGGA in every version: the super-rare custom card (C30 + V27 pack card item, as a pack gives it) and his
 *     ULTIMATE, ALL-AMERICAN, BAGGATWAAN and ULTIMATE AA / TW versions where the game can make them.
 * ONE use: its own flag in the items save (V17.ST().code605), separate from TEST CODE 1 (code602). Second try:
 * "CODE ALREADY USED". No new storage keys, ids or net messages. Kill switch: window.__rl_no605code = true.
 */
(function () {
 'use strict';
 const W = window;
 if (W.RL605CODE || !W.RL562 || typeof RL562.take !== 'function') return;
 const H = 'ace22a1738728c3461d0603c44435f1a177f742e2c9d7b5da1ce07db2772b6da';
 const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
 function sha256(str) {
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const b = Array.from(new TextEncoder().encode(str)), l = b.length * 8;
  b.push(0x80); while (b.length % 64 !== 56) b.push(0);
  for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
  let h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const r = (x, n) => (x >>> n) | (x << (32 - n)), w = new Array(64);
  for (let o = 0; o < b.length; o += 64) {
   for (let i = 0; i < 16; i++) w[i] = (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3];
   for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
   let [a, bb, c, d, e, f, g, hh] = h;
   for (let i = 0; i < 64; i++) {
    const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
    hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
   }
   h = [h[0] + a, h[1] + bb, h[2] + c, h[3] + d, h[4] + e, h[5] + f, h[6] + g, h[7] + hh].map(x => x | 0);
  }
  return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
 }

 const say = (s, col) => { try { menuMsg = { s: s, t: 2.6 }; } catch (e) {} try { if (W.V17 && V17.toast) V17.toast(s, col || '#7dff7a'); } catch (e) {} };
 const LOG = { n: 0, coaches: [], trophies: [], ult: [], bagga: [], err: [] };
 const fail = (w, e) => { if (LOG.err.length < 30) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const PPx = id => { try { return PP(id); } catch (e) { return (W.PLAYERS || {})[id]; } };
 const C22 = () => (W.V22 && V22.st && V22.st().cards) || {};
 function addCard(pid) { const p = PPx(pid); if (!p) return false; const C = C22(); if (!C[pid]) C[pid] = { t: p.team || null, w: 'TEST PACK 2' }; return true; }
 function coaches() {
  if (!W.V232 || !V232.giveCoach) return;
  // picked by the coach's own name (the team's coach, as v232 coachName reads it): one of each rarity / type
  const want = { leg: 1, rare: 2, rare25: 1, common: 1, college: 1 }, pick = [];
  const rar = n => { try { return V232.coachRar2403(n); } catch (e) { return 0; } };
  const R25 = ((W.HON25 && HON25.COACH_RARE25) || []).map(x => String(x).toUpperCase());
  const isCol = t => { try { return !!(W.COL25 && COL25.isCol && COL25.isCol(t)); } catch (e) { return false; } };
  let teams = []; try { teams = TEAMS.map(t => t.id); } catch (e) {}
  try { if (W.COL25 && COL25.IDS) teams = teams.concat(COL25.IDS.filter(t => teams.indexOf(t) < 0)); } catch (e) {}
  for (const t of teams) {
   let n = ''; try { const o = T(t); n = String(o.coach || o.name + ' HEAD COACH').toUpperCase(); } catch (e) { continue; }
   const k = rar(n) === 2 ? 'leg' : rar(n) === 1 ? 'rare' : R25.indexOf(n) >= 0 ? 'rare25' : isCol(t) ? 'college' : 'common';
   if (want[k] > 0) { want[k]--; pick.push([t, n, k]); }
  }
  for (const [t, n, k] of pick) { let r = null; try { r = V232.giveCoach(t, 'TEST PACK 2', true); } catch (e) { fail('coach ' + t, e); } LOG.coaches.push(t + ':' + n + ':' + k + ':' + r); }
 }
 function trophies() {
  const seen = new Set();
  const all = (V17.I || []).concat(Object.values(V17.BY || {})).filter(it => it && it.id && (it.trophy || it.sec === 'trophy'));
  for (const it of all) {
   if (seen.has(it.id)) continue; seen.add(it.id);
   try { if (Array.isArray(V17.I) && !V17.I.some(x => x.id === it.id)) V17.I.push(it); V17.award(it.id); LOG.trophies.push(it.id); } catch (e) { fail('trophy ' + it.id, e); }
  }
 }
 function ultimates() {
  if (!W.HON25 || !W.ULT331) return;
  const ok = id => { const p = PPx(id); return p && !p.leg && !p.c30 && /^[A-Z]{2,5}-\d+$/.test(id) && !/^(GHO|GSC|TKT|LEG|VT|BX|CU30|CR59)/.test(id) && !HON25.kindOf(id); };
  const top = Object.keys(PLAYERS).filter(ok).sort((a, b) => (PPx(b).ovr || 0) - (PPx(a).ovr || 0));
  const take = (n, k) => { let i = 0; for (const b of top) { if (i >= n) break; let src = b; if (k) { const g = HON25.grant(k, b, PPx(b).team); if (!g || !g.pid) continue; try { HON25.make(g.pid); } catch (e) {} src = g.pid; } const u = 'U_' + src; try { ULT331.make(u); } catch (e) {} if (addCard(u)) { LOG.ult.push(u); i++; } top.splice(top.indexOf(b), 1); } };
  take(3, null); take(3, 'aa'); take(3, 'tew');
  try { ULT331.ensureOwned(); } catch (e) {}
 }
 function mrBagga() {
  const SP = (W.V40O && V40O.SPID) || 'CU30-BAGGA02M01MRp_BAGGA';
  try {
   if (W.C30 && C30.make) C30.make(SP);
   if (W.V40O && V40O.fix) V40O.fix(SP);
   if (W.V27 && V27.cardItem) { const ci = V27.cardItem(SP); try { V17.grant(ci, 1); } catch (e) {} }
   if (addCard(SP)) LOG.bagga.push(SP);
  } catch (e) { fail('bagga', e); }
  if (!PPx(SP)) return;
  const vers = [];
  try { const a = HON25.grant('aa', SP, PPx(SP).team); if (a && a.pid) { HON25.make(a.pid); vers.push(a.pid); } } catch (e) {}
  try { const t = HON25.grant('tew', SP, PPx(SP).team); if (t && t.pid) { HON25.make(t.pid); vers.push(t.pid); } } catch (e) {}
  for (const v of [SP].concat(vers.slice())) { const u = 'U_' + v; try { ULT331.make(u); } catch (e) {} if (PPx(u)) vers.push(u); }
  for (const v of vers) if (addCard(v)) LOG.bagga.push(v);
 }
 function grantAll() {
  const ST = V17.ST();
  try { coaches(); } catch (e) { fail('coaches', e); }
  try { ultimates(); } catch (e) { fail('ult', e); }
  try { mrBagga(); } catch (e) { fail('bagga', e); }
  try { if (W.V22 && V22.save) V22.save(); } catch (e) {}
  try { trophies(); } catch (e) { fail('trophies', e); }
  ST.code605 = { used: true, at: Date.now() };
  try { V17.save(); } catch (e) {}
 }
 const T0 = RL562.take;
 RL562.take = function (raw) {
  try {
   if (!W.__rl_no605code && W.V17 && V17.ST) {
    const c = norm(raw);
    if (c && sha256(c) === H) {
     LOG.n++;
     const ST = V17.ST();
     if (ST.code605 && ST.code605.used) { say('CODE ALREADY USED', '#ff7a7a'); return true; }
     grantAll(); say('TEST PACK 2 UNLOCKED', '#7dff7a');
     try { if (W.SFX && SFX.coin) SFX.coin(); } catch (e) {}
     return true;
    }
   }
  } catch (e) { fail('take', e); }
  return T0.apply(this, arguments);
 };
 W.RL605CODE = { LOG: LOG };
})();
