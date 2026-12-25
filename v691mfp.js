/* v691mfp.js - BAGGA LAX 1.6.2 / 1.7 (Friday): 1 FREE MASCOT PACK FOR EVERY PLAYER, ONCE.
 * New feature (Charlie): at login / the first lobby after this update every player (new players too) gets one free
 *  MASCOT PACK through the game's COLLECT pop-up ("FREE MASCOT PACK!" + the pack art). COLLECT opens it right away with
 *  the mascot pack's own opening (v661mascotui buyPack: v579 pack animation, best-card shake, flip reveal).
 * How:
 *  - Queued with V27.queue (the same login collect queue as v678boxcoach's backfill and v332's announcer), so it waits its
 *    turn: one pop-up at a time, only on a free main menu (no game, no tutorial, no other overlay), never stacked.
 *    Waits for a quiet moment after boot (no cloud-save load in progress) and never queues into an almost-full queue.
 *  - Once per player: NEW key rl_mfp691own = { v, done } (matches v652keep's rl_*own rule, so a cloud load keeps it; it
 *    syncs with the account, so a second device sees it as collected). Set the moment COLLECT is tapped, read again at that
 *    moment (a cloud copy that says collected = no second pack).
 *  - The open is free: v661's buyPack runs with the pack's price lent for that one synchronous call (dimes and 'spent' are
 *    put back exactly; on-sale check passed for that call only), so the cards, stacking, stats and reveal are the normal ones.
 *  - Live-Ops: listed as gift_mfp691 (info row, always on in this update).
 *  No item ids, other storage keys or net messages change. Offline + online the same (menu only).
 * Kill switch: window.__rl_no691mfp = true (read live: nothing queued, a waiting pop-up still collects but opens nothing
 *  and the flag stays unset).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 const off = () => !!Wn.__rl_no691mfp;
 const KEY = 'rl_mfp691own', CID = 'mfp691', PID = 'pack_mas660';
 const LOG = Wn.MFP691 = { queued: 0, opened: 0, err: [] };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e)); };
 const PACK_ART = (window.PK743 && PK743('mas661')) || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD1ElEQVR4Xu1aPWsVQRSdlRCRZxXEINoljxQSmwgBJQiChXZ2phA7sbURDIr4AYK/QOxESFIZKy2EgIRIhJgiwSImQUFFIykNkurJnbyz3r07u/O172WLHFjm687MuWfvzsy+t0rl0VJKX0Ctygc4scmJvlZr+ZKiq53X5cmJPqqjPNno9na+cnulVCLH50g4YTLcaySnXhMFIp3eZdRRA1dYTU0vpHz3Ko+7SUQ4B6B2CptQa4WL7qxR4b2OXwt0NPRIozNHrqvf26vqaGMoOJ2f/a7Onj8R3J/Pv/73XYZi5qEjcOO1Dw3vSYmsGryl0xinwUMiRxiTEFma2Jc0KavWn1SmsJUwPGuObuuJKfVVKiYc5J2xEubkQsj6OsftTeFkJRz7wMX0N4WTlXCMQjFkMa8MJythl0k3e5bUys5UsHM+/a2EXRQGXJwzjefTXyJzlqDGwUPnCkmTMoQfq291enzogk6HD447kQ/p/37rGTjnT2uEMoWL4Kp0SH+J3NZcNrm05kpv7iyp4YZZaVKW2mEvUSaSdWsOUdgWkzaUiiTgpTAUROy+eX47MxyUpFFJ0TRtY3lhVucuXnvsHPtRChcdSELhEvsSXquEDBc89S+uDmfG/fx1y+jDw7mfzsrCmahVQioSChdlIU4lCktlixQtgo/SlShcFVyUDlIYigJ3x45VwhlKA6YdM0jhbsGkuITTOgyrywMN3R/KhCqN/hhvZmNbj2vatILW4W6hMoWxw81s7J7WJGyKF7VDWcQuvfA2R7M/MQQpXPUOJ0HjF72lB60Su57/f3vGqhEbw3JVkPNQTHuvEibPq4KMWdNbeqUKf5q6F8T95Ph93c/lTcVbYbot0vOqELLTOa3Dcn2Uva7ceKR9mH81oNNvv8YzPqF9+umdTL3LC2/UKlH1ahGicNR52EUhF1Jl4wTFcOykMf0lSn8f7oaCNmeshOtAkjthXYdrDPMvP61WS18cpjKvk31y9osjOR14HfImO2tIEJIkSSelyU1lqiOgXZYl6YwAiyMqOf3RiaATYZAATJOX3YUysumYTHWQp9SG3CohFUbZB1C7DJycj+JGwlJhDh4eJueKQKRcYtSG3E5XY+T/CS1ToDl2WK3N/UlTAuoAKhPIDu2yLNt4exF4+BhDogggxMmiDuQ5IcrLsnQK7a7wIizBHYD6nYYXYamGqcyd6ARyB/hQmG41r5PxH4rsJzQvvyjV268vmdcvo7396sHNFZ1SmWx4PfLoS2XY874YX9qb5tV8GPY/oSF04gMnYF/hTitsQq0+XWx/Vpke0P8BW+dEDwiPdZQAAAAASUVORK5CYII=';
 const T0 = Date.now();
 const st = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
 const done = () => !!st().done;
 function setDone() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, done: Date.now() })); } catch (e) { fail('save', e); } try { if (Wn.acct23 && acct23.dirty) acct23.dirty(); } catch (e) {} }
 const claim = () => ({ id: CID, head: 'FREE MASCOT PACK!', sub: 'TAP COLLECT TO OPEN', col: '#ffd24a',
  groups: [{ tiles: [{ img: PACK_ART, n: 'MASCOT PACK', sub: '5 MASCOTS', col: '#b07cff' }] }] });
 const ready = () => !!(Wn.V27 && typeof V27.queue === 'function' && typeof V27.claims === 'function' && Wn.MAS661 && typeof MAS661.buyPack === 'function' && Wn.MAS660 && !MAS660.off() && Wn.V17 && V17.ST && V17.ST());
 function tick() {
  try {
   if (off() || done() || !ready() || Date.now() - T0 < 4000) return;
   try { if (Wn.V23 && V23.st && V23.st.busy) return; } catch (e) {}
   const a = V27.claims();
   if (a.some(c => c && c.id === CID)) return;
   if (a.length >= 15) return;   // never merged into another pop-up by v419c's full-queue rule
   if (V27.queue(claim())) LOG.queued++;
  } catch (e) { fail('tick', e); }
 }
 // bigger pack art on our pop-up (the tile's 40px icon is made for items)
 function art() {
  try { const d = D.getElementById('c27'); if (!d || d.dataset.id !== CID) return; const im = d.querySelector('.c27t img'); if (im && !im.__m691) { im.__m691 = 1; im.style.height = '72px'; im.style.width = '53px'; } } catch (e) {}
 }
 setInterval(() => { tick(); art(); }, 700);

 function freeOpen() {
  const s = V17.ST(); if (!s) return false;
  const M = MAS661, p = (typeof M.price === 'function' ? M.price(PID) : 25) | 0, spent0 = s.stats ? s.stats.spent : undefined, at0 = M.REV ? M.REV.at : 0;
  const L = Wn.LIVEOPS, so0 = L && typeof L.shopOn === 'function' ? L.shopOn : null;
  if (so0) L.shopOn = function (id) { return id === PID ? true : so0.apply(this, arguments); };
  s.chinos = (s.chinos | 0) + p;
  let ok = false;
  try { M.buyPack(); ok = !!(M.REV && M.REV.at !== at0); }
  catch (e) { fail('open', e); }
  finally {
   if (so0) L.shopOn = so0;
   if (ok) { if (s.stats) { if (spent0 === undefined) delete s.stats.spent; else s.stats.spent = spent0; } }
   else s.chinos = Math.max(0, (s.chinos | 0) - p);
   try { V17.save(); } catch (e) {}
  }
  return ok;
 }
 function openLater(n) {
  try {
   const busy = (typeof game !== 'undefined' && game) || D.getElementById('c27');
   if (busy && n < 40) return setTimeout(() => openLater(n + 1), 250);
   if (freeOpen()) { LOG.opened++; setDone(); }
   else { fail('open', 'refused'); try { localStorage.removeItem(KEY); } catch (e) {} }   // not opened: it comes back on the menu
  } catch (e) { fail('later', e); }
 }
 // COLLECT on our pop-up (capture: before v27 removes it)
 D.addEventListener('click', ev => {
  try {
   const b = ev.target && ev.target.closest && ev.target.closest('#c27_ok'); if (!b) return;
   const d = D.getElementById('c27'); if (!d || d.dataset.id !== CID) return;
   if (off() || done() || !ready()) return;   // already collected (other device / cloud copy): v27 just closes it
   setDone();                                  // once: set before the open, a double tap cannot open two
   setTimeout(() => openLater(0), 60);
  } catch (e) { fail('click', e); }
 }, true);

 /* Live-Ops: listed (Charlie's rule: every gift is in the panel) */
 const ROW = { id: 'gift_mfp691', kind: 'mode', name: 'GIFT: 1 FREE MASCOT PACK FOR EVERYONE', past: false, text: 'Every player (new players too) gets 1 free MASCOT PACK once, with a COLLECT pop-up that opens it. Once per account (flag rl_mfp691own). Always on in this update (v691mfp.js, kill switch __rl_no691mfp).' };
 function reg() {
  const L = Wn.LIVEOPS; if (!L || typeof L.catalog !== 'function') return false;
  if (!L.catalog.__m691) { const C0 = L.catalog; const C1 = function () { const r = C0.apply(this, arguments); try { if (Array.isArray(r) && !r.some(x => x && x.id === ROW.id)) r.push(Object.assign({}, ROW)); } catch (e) {} return r; }; C1.__m691 = 1; L.catalog = C1; }
  if (typeof L.exportCatalog === 'function' && !L.exportCatalog.__m691) { const E0 = L.exportCatalog; const E1 = function () { const s = E0.apply(this, arguments); try { const o = JSON.parse(s); if (Array.isArray(o.items) && !o.items.some(x => x && x.id === ROW.id)) o.items.push(Object.assign({}, ROW)); return JSON.stringify(o, null, 2); } catch (e) { return s; } }; for (const q in E0) try { E1[q] = E0[q]; } catch (e) {} E1.__m691 = 1; L.exportCatalog = E1; }
  return true;
 }
 if (!reg()) { let n = 0; const iv = setInterval(() => { if (reg() || ++n > 40) clearInterval(iv); }, 500); }
 LOG.freeOpen = freeOpen; LOG.claim = claim;
})();
