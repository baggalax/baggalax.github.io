/* v613vault.js - BAGGA LAX 1.6 B11: ALL ACCESS VAULT CODE (Charlie's personal test code), same pattern as v605uicode.js.
 * The web build is public, so the code itself is NOT in here: only the SHA-256 of the normalized input (upper case, A-Z0-9).
 * RL562.take(code) is synchronous (v549code asks it before the server); a match is handled here and never reaches the
 * server path; any other input falls through exactly as before (TEST CODE 1 v602code.js / TEST CODE 2 v605uicode.js still work).
 * Bug/ask: Charlie needs one reusable code that owns EVERYTHING, now and in every future update, with no new code per update.
 * Fix: on a match a permanent flag is set in the items save (V17.ST().vault613 = {on, at}) and every item in the game's own
 *   catalog (V17.BY: every gear slot, sticks, tape, cleats, collars, throat guards, badges, pads, gloves, cellys, chirps,
 *   uniforms, run outs, kits, stadiums, legacy, player cards, crew cards, trophies, pass / advent / seasonal / exclusive items)
 *   that is not owned yet is granted through V17.grant (trophies: ST.trophies entry + V17.grant, quietly, no trophy show).
 *   FOREVER: while the flag is on, the same sync runs on every load (idle time, after the late loader, again a few seconds
 *   later for lazily registered items) and when the app comes back to the front, so items added in later updates arrive
 *   on their own. The item list is read live from V17.BY - no id list in here. Items the game takes back on its own
 *   (rank-derived TOP 10 badge, team cards that become a team unlock) are remembered (vault613.ret) and left alone;
 *   items the game refuses (Ghosts WHITE GHOST / SKELETON kits, Halloween-pack only, v493shop) stay refused.
 * Not touched: chinos / dimes / any currency, pass tiers + advent doors (their claim state), online / ranked data, net messages.
 * Second entry: "ALL ACCESS ON" + re-sync. No new storage keys (flag lives inside the items save), ids or net messages.
 * Kill switch: window.__rl_no613vault = true (code ignored, no syncing; already granted items stay).
 */
(function () {
 'use strict';
 const W = window;
 if (W.__rl_no613vault || W.RL613VAULT || !W.RL562 || typeof RL562.take !== 'function') return;
 const H = '879fe03e117c5edd401e489e16f73097c9aa3a3cc82d52f0b0066da1c792f810';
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
 const LOG = { n: 0, runs: 0, got: 0, last: '', ids: [], err: [] };
 const fail = (w, e) => { if (LOG.err.length < 30) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const on = () => { try { const v = !W.__rl_no613vault && W.V17 && V17.ST && V17.ST().vault613; return !!(v && v.on); } catch (e) { return false; } };
 // Items the game itself takes back right after a grant (it derives them from something else, e.g. the ranked TOP 10
 // badge from your locker rank, or the Turkey Trotters team card that turns into the team unlock) are remembered in
 // ST.vault613.ret and not re-granted, so there is no grant / take-back loop on every load. Found live: granted by
 // this file less than 60 s ago and gone again at the next pass (no game is played in that window). Read live, no id list.
 const recent = {};
 function sync(why) {
  if (!on() || !V17.BY || typeof V17.grant !== 'function') return { n: 0, fresh: 0 };
  const ST = V17.ST(), BY = V17.BY, V = ST.vault613, now = Date.now();
  if (!ST.inv || typeof ST.inv !== 'object') return { n: 0, fresh: 0 };
  if (!ST.trophies || typeof ST.trophies !== 'object') ST.trophies = {};
  if (!Array.isArray(V.ret)) V.ret = [];
  let n = 0, fresh = 0, dirty = false;
  LOG.runs++;
  for (const id in recent) {
   if (now - recent[id] < 60000 && !((ST.inv[id] || 0) > 0) && V.ret.indexOf(id) < 0 && V.ret.length < 200) { V.ret.push(id); dirty = true; }
   delete recent[id];
  }
  for (const id in BY) {
   const it = BY[id];
   if (!it || typeof it !== 'object' || V.ret.indexOf(id) >= 0) continue;
   try {
    if (it.trophy && !ST.trophies[id]) { ST.trophies[id] = { at: now }; dirty = true; }
    if ((ST.inv[id] || 0) > 0) continue;
    const isNew = !(ST.seen && ST.seen[id]);
    V17.grant(id, 1);
    if ((ST.inv[id] || 0) > 0) { n++; if (isNew) fresh++; recent[id] = now; if (LOG.ids.length >= 40) LOG.ids.shift(); LOG.ids.push(id); }
   } catch (e) { fail('grant ' + id, e); }
  }
  if (n || dirty) { try { V17.save(); } catch (e) { fail('save', e); } }
  LOG.got += n; LOG.last = (why || '') + ':' + n + '/' + fresh;
  return { n: n, fresh: fresh };
 }
 // load-time passes: idle, no frame cost; a toast only when an update brought items this save has never seen
 const idle = (f, ms) => setTimeout(() => { try { (W.requestIdleCallback || (g => g()))(() => { try { f(); } catch (e) { fail('idle', e); } }, { timeout: 2000 }); } catch (e) { fail('idle', e); } }, ms);
 const loadPass = why => () => { const r = sync(why); if (r.fresh > 0) say('ALL ACCESS: ' + r.fresh + ' NEW ITEM' + (r.fresh > 1 ? 'S' : ''), '#7dff7a'); };
 idle(loadPass('boot'), 600);
 idle(loadPass('late'), 6000);
 try { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') idle(loadPass('resume'), 300); }); } catch (e) {}

 const T0 = RL562.take;
 RL562.take = function (raw) {
  try {
   if (!W.__rl_no613vault && W.V17 && V17.ST) {
    const c = norm(raw);
    if (c && sha256(c) === H) {
     LOG.n++;
     const ST = V17.ST(), was = !!(ST.vault613 && ST.vault613.on);
     ST.vault613 = Object.assign({}, ST.vault613 || {}, { on: true, at: (ST.vault613 && ST.vault613.at) || Date.now() });
     try { V17.save(); } catch (e) {}
     sync('code'); idle(loadPass('code+'), 6000);
     try { V17.save(); } catch (e) {}
     say(was ? 'ALL ACCESS ON' : 'ALL ACCESS UNLOCKED', '#7dff7a');
     try { if (W.SFX && SFX.coin) SFX.coin(); } catch (e) {}
     return true;
    }
   }
  } catch (e) { fail('take', e); }
  return T0.apply(this, arguments);
 };
 W.RL613VAULT = { LOG: LOG, sync: sync, on: on };
})();
