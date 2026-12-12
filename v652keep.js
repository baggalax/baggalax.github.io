/* v652keep.js - BAGGA LAX 1.7 / 1.6.2 (Friday): A CLOUD-SAVE LOAD NEVER TAKES YOUR SEASON OR WHAT YOU BOUGHT.
 * Bugs (Charlie): his pro-season team vanished from the lobby; the RetroGhosts he owned were gone and he bought them again.
 * Cause found: acct23 applySave (USE CLOUD SAVE / "NEWER SAVE FROM YOUR OTHER DEVICE" / "TWO DIFFERENT SAVES" -> cloud)
 *  REPLACES the phone save with the cloud copy and DELETES every rl_ key the cloud copy does not have. Playing on two
 *  devices (iPhone + the browser copy on the same account) makes those prompts common, and the other device's copy can be
 *  older: no season (rl_season deleted), no Ghosts flag (rl_v17.gho493 + rl_gho493own gone). v550itemsafe already merges
 *  item COUNTS back after such a load, but not the season, team-ownership flags or one-time purchases.
 *  (Not reproduced through the crew picker itself: hiring / swapping / NO CREW only writes ST.crew - tested headless with a
 *  pro-season save, both trees, reload included. The crew change makes a cloud upload, which is when the prompt can show.)
 * Fix (runs once after each cloud load, using acct23's own pre-load backup rl_bak23):
 *  - SEASON: the phone had an unfinished season and the loaded copy has none -> the phone's season comes back.
 *  - PURCHASES: one-time ownership the phone had and the loaded copy lacks comes back: rl_v17 flags gho493 / gho493had /
 *    hw2316 and every rl_*own key (Ghosts, Veterans, Turkey Trotters ...). Nothing the loaded copy has is overwritten.
 *  - Each backup is handled once (rl_keep652 = its time). Kill: window.__rl_no652keep. No ids or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.KEEP652 || Wn.__rl_no652keep || Wn.__rl_v124gb) return;
 const L = Wn.KEEP652 = { err: [], log: [] };
 const fail = (w, e) => { try { if (L.err.length < 12) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); } catch (x) {} };
 const J = s => { try { return typeof s === 'string' ? JSON.parse(s) : s; } catch (e) { return null; } };
 const FLAGS = ['gho493', 'gho493had', 'hw2316'];
 function run() {
  let bak = null; try { bak = J(localStorage.getItem('rl_bak23')); } catch (e) {}
  if (!bak || !bak.data || !bak.t) return;
  let done = 0; try { done = +(localStorage.getItem('rl_keep652') || 0); } catch (e) {}
  if (done === bak.t) return;
  const D = bak.data;
  // 1) season
  try {
   const old = J(D.rl_season), now = J(localStorage.getItem('rl_season'));
   if (old && old.team && old.phase !== 'done' && !now) {
    let cur = null; try { cur = season; } catch (e) {}
    if (!cur) {
     localStorage.setItem('rl_season', typeof D.rl_season === 'string' ? D.rl_season : JSON.stringify(old));
     try { season = J(localStorage.getItem('rl_season')); } catch (e) {}
     L.log.push('season back: ' + old.team);
    }
   }
  } catch (e) { fail('season', e); }
  // 2) one-time ownership keys (rl_*own)
  try {
   for (const k of Object.keys(D)) {
    if (!/^rl_\w*own\w*$/.test(k) || k === 'rl_keep652') continue;
    const v = D[k], cur = localStorage.getItem(k);
    if (v && v !== 'null' && v !== 'false' && (cur == null || cur === 'null' || cur === 'false')) { localStorage.setItem(k, v); L.log.push('key back: ' + k); }
   }
  } catch (e) { fail('keys', e); }
  // 3) ownership flags in the item store (in memory + saved)
  try {
   const old = J(D.rl_v17), ST = Wn.V17 && V17.ST ? V17.ST() : null;
   if (old && ST) {
    let n = 0;
    for (const f of FLAGS) if (old[f] && !ST[f]) { ST[f] = old[f]; n++; L.log.push('flag back: ' + f); }
    if (n) try { V17.save(); } catch (e) { fail('save', e); }
   }
  } catch (e) { fail('flags', e); }
  try { localStorage.setItem('rl_keep652', String(bak.t)); } catch (e) {}
 }
 // after the item store is up (late loader); a few tries in case V17 is not ready yet
 let tries = 0;
 const iv = setInterval(() => { try { if ((Wn.V17 && V17.ST) || ++tries > 20) { clearInterval(iv); run(); } } catch (e) { fail('run', e); clearInterval(iv); } }, 250);
 L.run = run;
})();
