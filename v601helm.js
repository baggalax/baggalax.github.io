/* v601helm.js - BAGGA LAX 1.6 B2: FIELD HERO HELMET 1 PX TOO WIDE ON THE RIGHT (Charlie's lobby / gear-screen screenshot).
 * Bug: the big field hero (bench_idle0/1: lobby, gear screen, bench sitters) has one extra dark pixel on the RIGHT end of the
 *      helmet's top outline, next to the stick head, so the helmet looks 1 px wider on the right than on the left.
 * Cause: the lobby bake runs a 1 px outline ring round the (wider, gear) stick head. Its top-left ring pixel lands in an
 *      empty frame cell right beside the helmet cap (frame cell 9,0). v590stick clears the old head + its ring within 2 px of
 *      the old head and keeps a dark pixel that touches the body, so that one pixel (3 px from the old head, touching the
 *      helmet outline) stays.
 * Fix: once per baked canvas, a dark pixel in an EMPTY frame cell near the old head, in the top rows, that has no body FILL
 *      cell beside it (left / right / up / down) is not anybody's outline -> cleared. Real outlines always sit beside fill,
 *      so the helmet's own outline and the body stay exactly as drawn. Flipped bakes are mirrored. Box sprites (bx*) and
 *      every other frame are untouched.
 * B3 (Charlie, box lobby on device): the BOX front hero (bx_lobby*) had a black bar + block on the RIGHT of the helmet and
 *      the stick shaft disappeared into a black blob. Same cause, bigger: the bake's outline ring round the old (box) stick
 *      head and its short shaft sits in empty frame cells that touch the helmet / glove outline, so v590stick keeps it.
 *      Fix: on bx_* frames every dark pixel in an empty cell near the old head (3 px) or the shaft (1 px) with no body
 *      FILL beside it is cleared - the shaft (X cells) and the real outlines stay, so the shaft reads down to the glove.
 *      Kill: window.__rl_no601bxstk.
 * Kill switch: window.__rl_no601helm = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601helm_loaded) return;
 Wn.__rl_v601helm_loaded = 1;
 const off = () => !!(Wn.__rl_no601helm || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, fixed: 0, px: [] };
 const FR = /^bench_idle\d(~|$)/   /* B4: also gear variants (bench_idle0~h, ~v:...) */, BXF = /^bx_/;
 function fix(c, name, flip) {
  if (!c || c.__h601 || !c.getContext || typeof RL12 === 'undefined' || !RL12.FR) return;
  const f = RL12.FR[name]; if (!f || !f[3]) return;
  const rows = f[3], Hd = rows.length, Wd = rows[0].length;
  // the stick-head pass (v590stick) edits this cached canvas on its first DRAW, after the bake returns: look again on the
  // next few calls (cheap: a handful of calls per canvas, then never again)
  c.__h601n = (c.__h601n || 0) + 1;
  if (c.__h601n > 6) c.__h601 = 1;
  if (c.width !== Wd || c.height !== Hd) { LOG.size = [name, c.width, c.height, Wd, Hd]; return; }
  const ch = (q, r) => q < 0 || r < 0 || q >= Wd || r >= Hd ? '.' : rows[r][q];
  const fill = (q, r) => { const k = ch(q, r); return k !== '.' && k !== 'o' && !'Mmn'.includes(k); };
  const head = []; for (let r = 0; r < Hd; r++) for (let q = 0; q < Wd; q++) if ('Mmn'.includes(ch(q, r))) head.push([q, r]);
  if (!head.length) return;
  const x = c.getContext('2d'), im = x.getImageData(0, 0, Wd, Hd), d = im.data;
  let n = 0;
  if (BXF.test(name)) { // B3 box heroes: the whole stick zone (old head + shaft), see the header
   if (Wn.__rl_no601bxstk) return;
   const shaft = []; for (let r = 0; r < Hd; r++) for (let q = 0; q < Wd; q++) if (ch(q, r) === 'X') shaft.push([q, r]);
   for (let r = 0; r < Hd; r++) for (let q = 0; q < Wd; q++) {
    if (ch(q, r) !== '.') continue;
    if (!head.some(([a, b]) => Math.abs(a - q) <= 3 && Math.abs(b - r) <= 3) && !shaft.some(([a, b]) => Math.abs(a - q) <= 1 && Math.abs(b - r) <= 1)) continue;
    const X = flip ? Wd - 1 - q : q, i = (r * Wd + X) * 4;
    if (d[i + 3] < 20 || d[i] + d[i + 1] + d[i + 2] >= 240) continue;
    if (fill(q - 1, r) || fill(q + 1, r) || fill(q, r - 1) || fill(q, r + 1)) continue;
    d[i + 3] = 0; n++; LOG.px.push([name, q, r, flip ? 1 : 0]);
   }
   if (n) { x.putImageData(im, 0, 0); LOG.fixed++; }
   return;
  }
  for (let r = 0; r < Math.min(4, Hd); r++) for (let q = 0; q < Wd; q++) {
   if (ch(q, r) !== '.') continue;
   if (!head.some(([a, b]) => Math.abs(a - q) <= 4 && Math.abs(b - r) <= 2)) continue;
   const X = flip ? Wd - 1 - q : q, i = (r * Wd + X) * 4;
   if (d[i + 3] < 20 || d[i] + d[i + 1] + d[i + 2] >= 240) continue;   // 240: the locked (gray) hero maps black to ~50,53,57
   if (fill(q - 1, r) || fill(q + 1, r) || fill(q, r - 1) || fill(q, r + 1)) continue;
   // only the helmet side: it must touch the helmet's own outline ('o' cell), not hang on the stick
   if (!(ch(q - 1, r) === 'o' || ch(q, r + 1) === 'o')) continue;
   d[i + 3] = 0; n++; LOG.px.push([name, q, r, flip ? 1 : 0]);
  }
  if (n) { x.putImageData(im, 0, 0); LOG.fixed++; c.__h601 = 1; }
 }
 function wrap() {
  const LB = Wn.lobbyBake;
  if (typeof LB !== 'function' || LB.__h601) return;
  const f1 = function (name, kit, skin, gray, flip) {
   const c = LB.apply(this, arguments);
   try { const nm = c && c.__f597 && RL12.FR[c.__f597] ? c.__f597 : String(name); if (!off() && (FR.test(nm) || BXF.test(nm))) fix(c, nm, !!flip); } catch (e) { LOG.err++; LOG.lastErr = String(e && e.message || e).slice(0, 160); }
   return c;
  };
  for (const k of Object.keys(LB)) { try { f1[k] = LB[k]; } catch (e) {} }
  f1.__h601 = 1; Wn.lobbyBake = f1;
 }
 try { wrap(); } catch (e) {}
 setTimeout(() => { try { wrap(); } catch (e) {} }, 1200);
 Wn.HELM601 = { LOG: LOG, fix: fix };
})();
