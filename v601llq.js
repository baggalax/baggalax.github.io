/* v601llq.js - BAGGA LAX 1.6 B2: LOCKER LEAGUE "PLAYERS SEARCHING NOW" (Charlie approved, 1.6 queue).
 * New feature (no bug):
 *  - FIND MATCH searching screen: "PLAYERS SEARCHING NOW: N" between CANCEL and your search panel, refreshed with the
 *    existing 2 s queue poll (no extra calls).
 *  - Locker League lobby: a small "N SEARCHING" chip in the FIND MATCH button's top-right corner, from the 'me' answer,
 *    refreshed every 15 s while the lobby is open.
 *  - N = the server's own live queue count: online.q (COUNT(*) of rk15q rows with mid IS NULL inside RK15_ALIVE), already
 *    sent by the 'queue' and 'me' endpoints. No server change, no new net message, no storage key.
 *  - Graceful: nothing is drawn until the server has sent a number (offline, server down, old server = no count shown).
 * Kill switch: window.__rl_no601llq = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601llq_loaded) return;
 Wn.__rl_v601llq_loaded = 1;
 const off = () => !!(Wn.__rl_no601llq || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, drawn: 0, refresh: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v601llq', w, e); } catch (x) {} };
 const num = o => o && typeof o.q === 'number' && isFinite(o.q) && o.q >= 0 ? Math.floor(o.q) : null;
 function searching() { const LL = Wn.RK15LL; return LL ? num(LL.online) : null; }
 function lobbyCount() { const R = Wn.RK15; return R && R.me && !R.down ? num(R.me.online) : null; }
 const mini = (s, cx, y, w, col, k) => { try { Wn.RK15.miniFit(s, cx, y, w, col, k || .8); } catch (e) { text(s, cx, y, 1, col, 'center'); } };
 let lastRef = 0;
 try {
  const DG0 = Wn.drawGear17;
  if (typeof DG0 === 'function') Wn.drawGear17 = function () {
   const r = DG0.apply(this, arguments);
   try {
    const LL = Wn.RK15LL, R = Wn.RK15;
    if (off() || !LL || typeof GEAR17 === 'undefined' || !GEAR17 || !GEAR17.ll15) return r;
    if (LL.mode === 'search' && !Wn.__rl_no598vs) {
     const n = searching();
     if (n != null) {
      const rx = Math.round(W / 2) + 4, rw = W - rx, cx = Math.round(rx + rw / 2), s = 'PLAYERS SEARCHING NOW: ' + Math.max(1, n).toLocaleString();
      const sw = Math.min(rw - 8, textW(s) + 8), bx = Math.round(cx - sw / 2);
      rect(bx, 138, sw, 8, 'rgba(5,8,11,.85)'); rect(bx, 138, sw, 1, '#7dff7a');
      mini(s, cx, 140, sw - 2, '#7dff7a', .8);
      LOG.drawn++;
     }
    } else if (LL.mode === 'lobby' && !LL.view && !LL.more && (Wn.__rl_no646stat || !((typeof lobby !== 'undefined' && lobby && lobby.card) || (Wn.V17 && V17.pop && V17.pop())))) {   // 1.6.2 Dec 10: not over a STATS card
     // keep the count fresh while the lobby is up (cheap: 1 'me' call / 15 s)
     if (R && R.refresh && !R.down && Date.now() - lastRef > 15e3) { lastRef = Date.now(); LOG.refresh++; try { R.refresh(true); } catch (e) {} }
     const n = lobbyCount();
     if (n != null) {
      const L = lobbyBounds().L, X = L + (Wn.__rl_no598lob ? 5 : 4), RW = W - X - (Wn.__rl_no598lob ? 5 : 6);
      const fy = Wn.__rl_no598lob ? 15 : Wn.__rl_no600kingpos ? 16 : 17;
      const s = n.toLocaleString() + ' SEARCHING', nar = W < 380;   // B4: narrow phones (667) = mini text in a 6 px chip, clear of FIND MATCH + the title
      const fm = (typeof uiSpecs !== 'undefined' ? uiSpecs : []).find(u => /\|FIND MATCH$/.test(String(u.key || ''))), w = Math.round(nar ? textW(s) * .8 + 5 : textW(s) + 6), x = (fm ? fm.x + fm.w : X + RW) - w - 2; // 1.6.3 (v720chal): FIND MATCH can be narrower (CHALLENGE beside it)
      const y = fy - 4;   // a tab over the button's top edge (like the NB chip), clear of the FIND MATCH label + title
      const ch = nar ? 6 : 7;
      rect(x - 1, y - 1, w + 2, ch + 2, '#0b1a20'); rect(x, y, w, ch, n > 0 ? '#7dff7a' : '#c9d6d9');
      if (nar) mini(s, x + w / 2, y + 1, w - 2, '#0b1a20', .8); else text(s, x + 3, y + 1, 1, '#0b1a20');
      LOG.drawn++;
     }
    }
   } catch (e) { fail('draw', e); }
   return r;
  };
 } catch (e) { fail('wrap', e); }
 Wn.LLQ601 = { LOG: LOG, searching: searching, lobbyCount: lobbyCount };
})();
