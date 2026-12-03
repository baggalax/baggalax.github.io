/* v623mitt.js - BAGGA LAX 1.6 B23 (Friday): MITTENS (GLOVES SLOT) SHOW ON EVERY PLAYER + SIT EXACTLY ON THE HANDS
 * Bug (Charlie, iPhone): gloves did not show on field players and looked messed up on box players.
 * Cause: v610xmas mittens() recolours the glove pixels in the TEAM glove colour (= what every glove already is, so on
 *  field sprites nothing changed), then adds a 1 px thumb OUTSIDE the hand (on the outline / empty space) and, on
 *  sprites with no glove cuff, turns 1-2 SLEEVE pixels white (B12 v612mitt). On the box sprites (broader hands, box
 *  goalie mitts) those extra pixels stuck out beside the glove = the messy look. The locker tile / preview icon is red.
 * Fix (kill window.__rl_no623mitt, read live for new frames): every mitten frame variant (v610 '~x610..m..', made for game
 *  sprites, lobby / vs heroes, previews) is corrected right when it is made: the hand's glove pixels (G / g of that frame)
 *  are the mitten in the item's own red (#c8202a, shade #931a22 where the frame had the glove's dark shade), the glove's
 *  own cuff pixels (T) stay the white fuzzy cuff, and the added thumb + sleeve pixels go back to what the frame had.
 *  So the mitten covers exactly the hand pixels of each frame (field short stick, pole, field goalie, box, box goalie,
 *  every direction) and matches its red locker icon. Other v610 variants (antlers, elf hat, boots...): untouched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.MITT623 || !Wn.XMAS610 || typeof XMAS610.C !== 'function' || typeof RL12 === 'undefined' || !RL12.FR) return;
 const L = Wn.MITT623 = { fixed: 0, err: [] };
 const off = () => !!Wn.__rl_no623mitt;
 const RED = XMAS610.C('#c8202a'), RED2 = XMAS610.C('#931a22'), CUFF = XMAS610.C('#f4f4f4');
 const done = new Set();
 function fix(v) {
  try {
   if (typeof v !== 'string' || done.has(v)) return;
   const i = v.indexOf('~x610'); if (i < 0) return;
   const letters = v.slice(i + 5).split('~')[0]; if (letters.indexOf('m') < 0) return;
   if (off()) return;
   done.add(v);
   const FR = RL12.FR, fv = FR[v], fs = FR[v.slice(0, i)];
   if (!fv || !fs || fv === fs) return;
   const dx = fv[0] - fs[0], dy = fv[1] - fs[1], S = fs[3], R = fv[3].map(r => r.split(''));
   const src = (x, y) => (y >= 0 && y < S.length && x >= 0 && x < S[y].length) ? S[y][x] : '.';
   let n = 0;
   for (let Y = 0; Y < R.length; Y++) for (let X = 0; X < R[Y].length; X++) {
    const c = R[Y][X], s = src(X - dx, Y - dy);
    if (c === 'G') { if (s === 'G') { R[Y][X] = RED; n++; } else if (s === 'g') { R[Y][X] = RED2; n++; } else R[Y][X] = s; }   // mitt = the hand; added thumb -> back
    else if (c === CUFF && s !== 'T' && (s === 'J' || s === 'j')) R[Y][X] = s;                                                 // sleeve 'cuff' -> back (the glove's own cuff T stays white)
   }
   if (n) { FR[v] = [fv[0], fv[1], fv[2], R.map(r => r.join(''))]; L.fixed++; }
  } catch (e) { if (L.err.length < 8) L.err.push(String(e && e.message || e)); }
 }
 L.fix = fix;
 const wrap = (o, k) => {
  if (!o || typeof o[k] !== 'function') return;
  const f0 = o[k];
  const f = function () { const r = f0.apply(this, arguments); fix(r); return r; };
  Object.keys(f0).forEach(q => { try { f[q] = f0[q]; } catch (e) {} });
  o[k] = f;
 };
 wrap(Wn, 'frame12'); wrap(Wn, 'lobbyFrame'); wrap(Wn, 'vsFrame');
 if (Wn.VAR601) wrap(VAR601, 'variant');
})();
