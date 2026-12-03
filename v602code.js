/* v602code.js - BAGGA LAX 1.6 B5: ONE-USE TEST CODE (Charlie's test account).
 * The web build is public, so the code itself is NOT in here: only the SHA-256 of the normalized input (upper case, A-Z0-9)
 * is compared. RL562.take(code) is synchronous (v549code.js asks it before the server), so the hash is a small synchronous
 * SHA-256 (checked against crypto.subtle in the test) - a match is handled here and never reaches the server path; any
 * other input falls through exactly as before.
 * On a match: every item in the game (gear, sticks, heads, uniforms, cellys, run outs, chest, box + Winter Pass items,
 * legacy + crew cards) through the game's own V17.grant, every player card through the cards save, 1,000,000 dimes,
 * "TEST PACK UNLOCKED". The Top 10 badge is NOT granted (it only comes through its own count rule); trophies are not items.
 * ONE use: the used flag lives in the items save (V17.ST().code602) - saved on the device and carried by the account save
 * like the rest of the items state; a second try says "CODE ALREADY USED". No new storage keys, ids or net messages.
 * Kill switch: window.__rl_no602code = true.
 */
(function () {
 'use strict';
 const W = window;
 if (W.__rl_no602code || W.RL602CODE || !W.RL562 || typeof RL562.take !== 'function') return;
 const H = 'c5b63994ce6b08805e9bb9c1a79535d7d7f8c47819e5ee393f42e15157d1b3e0';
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
 const LOG = { n: 0, items: 0, cards: 0, err: 0 };
 function grantAll() {
  const ST = V17.ST();
  for (const it of V17.I) {
   if (!it || !it.id || it.trophy || it.sec === 'trophy' || /t10|top10/i.test(it.id) || it.sec === 'w601gift') continue;
   try { V17.grant(it.id, 1); LOG.items++; } catch (e) { LOG.err++; }
  }
  try {   // every player card (pro, college, world, box, ghosts ...) on his own team
   const C = W.V22 && V22.st && V22.st();
   if (C && C.cards && typeof PLAYERS === 'object') for (const pid in PLAYERS) { const p = PLAYERS[pid]; if (!p || C.cards[pid]) continue; C.cards[pid] = { t: p.team || null, w: 'TEST PACK' }; LOG.cards++; }
   if (W.V22 && V22.save) V22.save();
  } catch (e) { LOG.err++; }
  try { if (V17.addChinos) V17.addChinos(1000000); else ST.chinos = (ST.chinos || 0) + 1000000; } catch (e) { ST.chinos = (ST.chinos || 0) + 1000000; }
  ST.code602 = { used: true, at: Date.now() };
  try { V17.save(); } catch (e) {}
 }
 const T0 = RL562.take;
 RL562.take = function (raw) {
  try {
   if (!W.__rl_no602code && W.V17 && V17.ST) {
    const c = norm(raw);
    if (c && sha256(c) === H) {
     LOG.n++;
     const ST = V17.ST();
     if (ST.code602 && ST.code602.used) { say('CODE ALREADY USED', '#ff7a7a'); return true; }
     grantAll(); say('TEST PACK UNLOCKED', '#7dff7a');
     try { if (W.SFX && SFX.coin) SFX.coin(); } catch (e) {}
     return true;
    }
   }
  } catch (e) { LOG.err++; }
  return T0.apply(this, arguments);
 };
 W.RL602CODE = { LOG: LOG, sha256: sha256 };
})();
