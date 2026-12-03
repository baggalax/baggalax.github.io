/* v611tbowl.js - Bagga Lax 1.6 B11 (Friday): SPECIAL GAMES -> one TURKEY BOWL button
 * Bug (Charlie): PLAY > PICK A MODE > SPECIAL GAMES opened a list to pick from, but the Turkey Bowl is the only special game,
 *   so the list was an extra, pointless step.
 * Fix: while the Turkey Bowl is live (Live-Ops special mode_tbowl570, TBOWL570.live()), the SPECIAL GAMES row in the modes
 *   list is drawn as a TURKEY BOWL button (same chunky row: shine, dark edge, chevron; Turkey Bowl colours from its own theme:
 *   burnt orange + flannel plaid, cream text, the drumstick icon) and its tap goes straight into the Turkey Bowl flow
 *   (TBOWL570.open(): team picks / table / next game). The SPECIAL GAMES tile on the old PLAY page does the same.
 *   When the Turkey Bowl is not live, SPECIAL GAMES is untouched (its list is still there for other events).
 * No new ids, items or keys (the Turkey Bowl itself is already registered in Live-Ops as mode_tbowl570).
 * Kill switch: window.__rl_no611tb = true (read live).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.TB611) return;
 const L = Wn.TB611 = { drawn: 0, taps: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const on = () => { try { return !Wn.__rl_no611tb && !Wn.__rl_v124gb && !!Wn.TBOWL570 && !Wn.__rl_no570 && TBOWL570.live() && typeof TBOWL570.open === 'function'; } catch (e) { return false; } };
 const TH = { bg: '#c8641e', bg2: '#a84c12', fg: '#fff3c4', sh: '#4a1e06', sub: '#ffe9a8' };
 const DRUM = { rows: ['..ooo......', '.oMmmo.....', 'oMmmmmo....', 'ommmmmo....', 'ommmmmo....', '.ommmmbo...', '..ooobbbo..', '......obbww', '.......owww', '........ow.'],
  pal: { o: '#2a1606', m: '#9b5a26', M: '#d98a4a', b: '#f4ecd8', w: '#f4ecd8' } };
 function go() { L.taps++; try { if (Wn.LOBBY609) { LOBBY609.S.list = false; LOBBY609.S.mode = null; } } catch (e) {} try { TBOWL570.open(); } catch (e) { fail('open', e); } }
 function sub() { try { const t = Wn.LIVEOPS && LIVEOPS.leftText ? LIVEOPS.leftText(TBOWL570.MID) : ''; return t ? String(t).toUpperCase() : 'THANKSGIVING TOURNAMENT.'; } catch (e) { return 'THANKSGIVING TOURNAMENT.'; } }
 function fitText(s, x, y, mw, col, shc) { let t = s; while (t.length > 3 && textW(t, 1) > mw) t = t.slice(0, -1); if (t !== s) t = t.slice(0, -1) + '.'; text(t, x, y, 1, col, 'left', shc); }
 // the list row: same box as v609's chunk(RX, y, rw, 22) - painted over it, clipped to the list window
 function paintRow(x, y, w, h, clip) {
  g.save();
  try {
   if (clip) { g.beginPath(); g.rect(clip.x, clip.y, clip.w, clip.h); g.clip(); }
   rect(x, y + h, w, 2, '#05080b');                     // drop edge
   rect(x, y, w, h, TH.bg);
   g.globalAlpha = .28;                                // flannel plaid
   for (let i = 6; i < w; i += 12) rect(x + i, y, 3, h, TH.bg2);
   for (let j = 5; j < h; j += 9) rect(x, y + j, w, 2, TH.bg2);
   g.globalAlpha = 1;
   rect(x, y, w, 1, 'rgba(255,255,255,.35)'); rect(x, y + h - 2, w, 2, 'rgba(0,0,0,.28)');   // top shine, dark bottom edge
   g.fillStyle = 'rgba(255,255,255,.22)'; const sx = x + Math.round(w * .32); g.beginPath(); g.moveTo(sx, y); g.lineTo(sx + 6, y); g.lineTo(sx + 6 - h * .5, y + h); g.lineTo(sx - h * .5, y + h); g.closePath(); g.fill();
   const iy = y + Math.round((h - DRUM.rows.length) / 2);
   DRUM.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = DRUM.pal[r[i]]; if (c) rect(x + 4 + i, iy + j, 1, 1, c); } });
   const tx = x + 4 + 11 + 4, mw = x + w - 12 - tx;
   fitText('TURKEY BOWL', tx, y + 4, mw, TH.fg, TH.sh); fitText(sub(), tx, y + 13, mw, TH.sub, TH.sh);
   const cx = x + w - 7, cy = y + Math.round(h / 2);    // chevron
   for (let k = 0; k < 4; k++) rect(cx + k, cy - 3 + k, 1, 7 - 2 * k, TH.fg);
  } catch (e) { fail('paint', e); }
  g.restore();
 }
 const DM0 = Wn.drawMenu;
 if (typeof DM0 === 'function') Wn.drawMenu = function () {
  const r = DM0.apply(this, arguments);
  try {
   if (!on()) return r;
   for (const u of uiSpecs) {
    if (/\|LOB609 MODE special$/.test(u.key)) {
     u.fn = go; u.label = 'TURKEY BOWL';
     const S = Wn.LOBBY609 && LOBBY609.S, R = S && S.rect;
     let y = u.y; if (R && u.h < 21.5 && Math.abs(u.y - R.y) < .5) y = u.y + u.h - 22;   // scrolled half out at the top
     paintRow(u.x, y, u.w, 22, R ? { x: R.x, y: R.y, w: R.w, h: R.h } : null); L.drawn++;
    } else if (/\|LOB604 SPECIAL GAMES$/.test(u.key)) { u.fn = go; u.label = 'TURKEY BOWL'; }
   }
  } catch (e) { fail('draw', e); }
  return r;
 };
})();
