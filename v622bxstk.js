/* v622bxstk.js - BAGGA LAX 1.6 B22 (Friday): BOX LOBBY HERO STICK (Charlie's decision from b22_sticks.png)
 * Asks: in the BOX lobby hero only - (1) the shaft reaches as far down (relative to the feet) as the FIELD lobby hero's,
 *  (2) the shaft is drawn IN FRONT of the glove all the way down, (3) no black outline round the shaft and no black ring
 *  round the head / mesh (every stick, glow sticks too).
 * Cause: (1)+(2) the box hero frames (bx_idle / bx_lobby* / cage frames, v605 '~s605' variants) end the shaft one row
 *  higher above taller feet than the field 'idle' frame, and their glove cells ('G'/'g') sit on the shaft line, so the
 *  glove covered it. (3) v590stick's hero-scale redraw (1.6 B9b) adds a dark half-px outline round the shaft and the head.
 * Fix (kill __rl_no622bxstk, read live):
 *  - while the box lobby hero is baked (screen menu, box lobby page, hero pid set) its frame is swapped for a lobby-only
 *    copy '<frame>~h622': shaft cells ('X') over the glove on the shaft line, shaft extended 2 rows down so it ends where the field
 *    hero's does on screen (measured: field end 44 px = 2 sprite px lower at 852x393 @2x, same feet line). The game,
 *    bench, cards and every other frame keep their own rows.
 *  - while that hero is drawn (Wn.__box622hero), v590stick skips the dark shaft outline and the head's dark ring (hunk in
 *    v590stick.js, same kill switch). Head art, colours, glow ring and the field / every other stick draw: unchanged.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BXSTK622 || typeof RL12 === 'undefined' || !RL12.FR) return;
 const L = Wn.BXSTK622 = { made: [], err: [] };
 const off = () => !!Wn.__rl_no622bxstk;
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const boxHero = () => { try { return !off() && scr() === 'menu' && Wn.M37 && M37.page === 'box601' && !!Wn.__v17hp; } catch (e) { return false; } };
 const isX = c => c === 'X';
 const EXT = 2;   // measured (852x393 @2x, saber_blue): field hero shaft ends 44 screen px = 2 sprite px lower than the box hero's, same feet line
 function make(name) {
  const nn = name + '~h622'; if (RL12.FR[nn]) return nn;
  const f = RL12.FR[name]; if (!f || !f[3]) return null;
  const R = f[3].map(r => [...r]);   // array of chars (private letters stay one cell)
  const xs = []; R.forEach((row, r) => row.forEach((c, q) => { if (isX(c)) xs.push([q, r]); }));
  if (xs.length < 2) return null;
  const r0 = Math.min(...xs.map(p => p[1])), r1 = Math.max(...xs.map(p => p[1]));
  const colAt = r => { const here = xs.filter(p => p[1] === r); if (here.length) return here[here.length - 1][0]; const below = xs.filter(p => p[1] > r).sort((a, b) => a[1] - b[1])[0]; const above = xs.filter(p => p[1] < r).sort((a, b) => b[1] - a[1])[0]; return (below || above)[0]; };
  // (2) the shaft line through the glove: glove cells on it become shaft
  for (let r = r0; r <= r1; r++) { const q = colAt(r); if (R[r][q] !== 'X' && /[Gg.]/.test(R[r][q])) R[r][q] = 'X'; }
  // (1) longer: same rows above the bottom of the feet as the field hero
  const want = r1 + EXT;
  const qEnd = colAt(r1);
  for (let r = r1 + 1; r <= want && r < R.length; r++) { if (R[r][qEnd] === '.' || /[Gg]/.test(R[r][qEnd])) R[r][qEnd] = 'X'; else break; }
  const nf = f.slice(); nf[3] = R.map(r => r.join(''));
  RL12.FR[nn] = nf; L.made.push(nn + ' end ' + r1 + '>' + Math.min(want, R.length - 1));
  return nn;
 }
 L.make = make;
 const LB0 = Wn.lobbyBake;
 if (typeof LB0 === 'function') Wn.lobbyBake = function (name, kit, skin, gray, flip) {
  try { if (!gray && typeof name === 'string' && /^bx_/.test(name) && name.indexOf('~h622') < 0 && boxHero()) { const nn = make(name); if (nn) { const a = Array.prototype.slice.call(arguments); a[0] = nn; return LB0.apply(this, a); } } } catch (e) { if (L.err.length < 10) L.err.push(String(e && e.message || e)); }
  return LB0.apply(this, arguments);
 };
 const LH0 = Wn.lobbyHero;
 if (typeof LH0 === 'function') Wn.lobbyHero = function () {
  const on = boxHero() && !arguments[5];
  const p0 = Wn.__box622hero; if (on) Wn.__box622hero = true;
  try { return LH0.apply(this, arguments); } finally { Wn.__box622hero = p0; }
 };
})();
