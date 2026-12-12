/* v657cagebar.js - BAGGA LAX 1.7 / 1.6.2 (Friday): BOX HERO CAGE BAR ALWAYS BLACK (skaters + goalies, every lobby).
 * Bug (Charlie, box lobby, quick game, his own green / white box team "YH", #39 TRANSITION, WHITE uniform): one cell of the
 *   black cage bar across the front of the helmet showed the helmet's darker green shade (right end of the bar).
 * Cause: not reproduced on the stock box teams (every box front frame, variant, stick / helmet / uniform bake checked clean).
 *   The bar is one outline row in the frame art; a helmet-colour cell on it comes from a frame variant or a gear / kit bake
 *   layer that recolours that cell.
 * Fix (generic, kill window.__rl_no657bar, read live): every lobby hero bake of a box FRONT frame (bx_lobby*, bxgoalie
 *   stand / kneel front, kd1-3 and all their ~variants) is checked once: on the cage-bar row (the long outline run right
 *   above the face cage row) every cell between the bar's two ends is repainted with the bar's own outline colour, so no
 *   helmet or shade colour can sit on it. Works for locked (grey) heroes too (the bar's own colour is used). Frames, ids,
 *   saves, keys and net messages are unchanged; only the cached lobby bake canvas is touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BAR657) return;
 const LOG = Wn.BAR657 = { fixed: 0, px: 0, seen: 0, size: 0, err: [] };
 const off = () => !!(Wn.__rl_no657bar || Wn.__rl_v124gb);
 const NAME = /^(bx_lobby|bxgoalie_(stand_front|kneel_front|kd\d))/;
 const rowsOf = nm => { try { const f = RL12.FR[nm]; return f && Array.isArray(f[3]) ? f[3].map(r => Array.isArray(r) ? r.join('') : String(r)) : null; } catch (e) { return null; } };
 function barOf(rows) {   // [row, first q, last q] of the cage bar
  for (let r = 1; r < rows.length - 1 && r < 30; r++) {
   if (!/[sScZ]/.test(rows[r + 1])) continue;
   const m = /o{6,}/.exec(rows[r]); if (!m) continue;
   // the bar may have one odd cell inside it ('ooooooooho'): take the outline span that covers the helmet width above
   let a = m.index, b = m.index + m[0].length - 1;
   const row = rows[r];
   while (b + 2 < row.length && row[b + 1] !== 'o' && row[b + 1] !== '.' && row[b + 2] === 'o' && !/[MmnX]/.test(row[b + 1])) b += 2;
   while (a - 2 >= 0 && row[a - 1] !== 'o' && row[a - 1] !== '.' && row[a - 2] === 'o' && !/[MmnX]/.test(row[a - 1])) a -= 2;
   return [r, a, b];
  }
  return null;
 }
 function fix(c, nm, flip) {
  if (!c || !c.getContext || c.__b657) return;
  c.__b657 = (c.__b657n = (c.__b657n || 0) + 1) > 4 ? 1 : 0;   // look again on the next few calls (later passes edit the cache)
  const rows = rowsOf(nm); if (!rows) return;
  const Wd = rows[0].length, Hd = rows.length;
  if (c.width !== Wd || c.height !== Hd) { LOG.size++; return; }
  const bar = barOf(rows); if (!bar) return;
  const [r, a, b] = bar, x = c.getContext('2d');
  const im = x.getImageData(0, r, Wd, 1), d = im.data;
  const X = q => flip ? Wd - 1 - q : q;
  // the bar colour = the most common colour among its outline cells
  const cnt = {};
  for (let q = a; q <= b; q++) { if (rows[r][q] !== 'o') continue; const i = X(q) * 4; if (d[i + 3] < 200) continue; const k = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; cnt[k] = (cnt[k] || 0) + 1; }
  const best = Object.keys(cnt).sort((p, s) => cnt[s] - cnt[p])[0]; if (!best) return;
  const [R, G, B] = best.split(',').map(Number);
  let n = 0;
  for (let q = a; q <= b; q++) { const i = X(q) * 4; if (d[i] !== R || d[i + 1] !== G || d[i + 2] !== B || d[i + 3] !== 255) { d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255; n++; } }
  if (n) { x.putImageData(im, 0, r); LOG.fixed++; LOG.px += n; }
 }
 function wrap() {
  const LB = Wn.lobbyBake;
  if (typeof LB !== 'function' || LB.__b657) return;
  const f1 = function (name, kit, skin, gray, flip) {
   const c = LB.apply(this, arguments);
   try {
    if (!off()) {
     const nm = c && c.__f597 && RL12.FR[c.__f597] ? c.__f597 : String(name);
     if (NAME.test(nm)) { LOG.seen++; fix(c, nm, !!flip); }
    }
   } catch (e) { if (LOG.err.length < 8) LOG.err.push(String(e && e.message || e).slice(0, 140)); }
   return c;
  };
  for (const k of Object.keys(LB)) { try { f1[k] = LB[k]; } catch (e) {} }
  f1.__b657 = 1; Wn.lobbyBake = f1;
 }
 try { wrap(); } catch (e) {}
 setInterval(() => { try { wrap(); } catch (e) {} }, 2000);   // stay outermost if a later add-on re-wraps lobbyBake
})();
