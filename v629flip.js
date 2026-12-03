/* v629flip.js - BAGGA LAX 1.6 B29 (Friday): LOBBY FLIP GUARD (kill window.__rl_no629flip, read live)
 * Bug (Charlie, iPhone video): after winning a box game (and right at app open) the lobby kept flipping between the BOX
 *  lobby (PLAY BOX / CONTINUE SEASON) and the field lobby (PLAY / ALL GAME MODES) every ~0.3-0.6 s: two lobby routes
 *  kept setting M37.page to 'box601' and 'quick' / 'play' in turn. Not reproduced on a clean save.
 * Fix: M37.page becomes an accessor. If two setters ping-pong it between two pages (4+ changes in 3 s), the setters that
 *  pull it away from the box lobby are refused (matched by call stack) while they keep trying; taps and all other changes
 *  go through. Who set it (one stack line per setter)
 *  is kept in FLIP629.who and shown on the 3-finger RESCUE line, so the real cause can be removed.
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 // 1.6 B29c: OFF. The real cause was found (v604lobby: a waiting challenge reward closed itself every few frames) and this
 // guard could fight the lobby's own page changes. Turn back on only for testing: window.__rl_629flipOn = true before load.
 if (Wn.FLIP629 || !Wn.M37 || !Wn.__rl_629flipOn) return;
 const M = Wn.M37;
 const L = Wn.FLIP629 = { flips: 0, held: 0, who: {}, pin: null, user: null };
 let pg = M.page;
 const hist = [];
 const now = () => performance.now();
 // 1.6 B29b: the loop is stopped by WHO sets the page, not by taps: when two setters ping-pong, only those setters (their
 // call stack, 6 frames deep) are refused while the loop keeps trying; every other change (your taps, game flow) goes through.
 const caller = () => { try { return String(new Error().stack || '').split('\n').slice(3, 9).map(x => x.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?v=\d+/, '').replace(/:\d+\)?$/, '')).join(' < '); } catch (e) { return '?'; } };
 try {
  Object.defineProperty(M, 'page', {
   configurable: true, enumerable: true,
   get: () => pg,
   set: v => {
    if (v === pg) return;
    if (!Wn.__rl_no629flip) {
     const t = now(), w = caller();
     if (L.pin && t < L.pin.until && v !== L.pin.p && L.pin.ws.has(w)) { L.held++; L.pin.until = t + 6000; return; }   // a looper: refused
     const k = w.slice(0, 110); L.who[k] = (L.who[k] || 0) + 1;
     hist.push({ t: t, v: v, w: w }); while (hist.length && t - hist[0].t > 3000) hist.shift();
     const vals = new Set(hist.map(h => h.v).concat([pg]));
     if (hist.length >= 4 && vals.size === 2) {
      L.flips++;
      const p = hist.some(h => h.v === 'box601') || pg === 'box601' ? 'box601' : pg;   // the box lobby, where the flip happens
      L.pin = { p: p, until: t + 6000, ws: new Set(hist.filter(h => h.v !== p).map(h => h.w)) };
      hist.length = 0;
      if (v !== p) { if (pg !== p) pg = p; return; }
     }
    }
    pg = v;
   }
  });
 } catch (e) { L.err = String(e && e.message || e); }
 // the RESCUE line shows it
 try {
  const P = Wn.PANEL629;
  if (P && typeof P.line === 'function') { const L0 = P.line; P.line = () => { let s = L0(); if (L.flips) { const top = Object.entries(L.who).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[1] + 'x ' + e[0]).join(' ; '); s += ' | FLIP ' + L.flips + ' held ' + L.held + ' ' + top; } return s; }; }
 } catch (e) {}
})();
