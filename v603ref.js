/* v603ref.js - BAGGA LAX 1.6 B6: THE REFEREE IN THE PLAYERS' SPRITE STYLE (all modes) + THE BOX REF IN HIS CREASE.
 * Charlie (device): redraw the ref in the same sprite design as the players (same proportions + face style, striped
 *   shirt, black pants) in ALL modes; field refs keep their movement. In BOX the ref stays IN his referee crease (the
 *   half circle at the top boards on the centre line), never on the floor, and wears a BLACK BOX HELMET.
 * Before: drawRef() was a 9 x 15 px block man (game.js), not the RL12 player sprite; box used the two field refs that
 *   run the top + bottom touchlines (one walked along the bench boards on the floor).
 * Fix: ref frames are made at load from the PLAYER frames (idle + run0-3, so the same body, head and face): stick and
 *   gloves removed (bare hands), open face, black + white vertical stripes above the belt, black pants / socks / shoes.
 *   Field / other modes: a black cap (matte); box: the black helmet with its shine. drawRef draws them through
 *   RL12.draw at the players' scale (scaled12), facing the ball, running when he moves; the flag arm goes up on a call.
 *   Box: one ref, kept inside the referee crease (moves a few px with the ball, feet on the crease), flag throws as before.
 * No ids/keys/net touched (G.refs stays the same shape). Kill switches: __rl_no603ref (all), __rl_no603refbox (box spot).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.REF603) return;
 const off = () => !!(Wn.__rl_no603ref || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const LOG = { err: 0, lastErr: null, frames: 0, draws: 0, box: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v603ref', w, e); } catch (x) {} };
 const BODY = 'JjSsoGg';
 function makeFrame(src, box) {
  const f = RL12.FR[src]; if (!f) return null;
  const rows = f[3], h = rows.length;
  let belt = -1;
  for (let r = 0; r < h; r++) { const row = rows[r]; const j = (row.match(/j/g) || []).length, J = (row.match(/J/g) || []).length; if (j >= 5 && J <= 1) { belt = r; break; } }
  let collar = -1; for (let r = 0; r < h; r++) if (rows[r].indexOf('J') >= 0 || rows[r].indexOf('j') >= 0) { collar = r; break; }
  const out = rows.map((row, r) => {
   let s = '';
   for (let q = 0; q < row.length; q++) {
    const ch = row[q], L = row[q - 1] || '.', R = row[q + 1] || '.', below = belt >= 0 && r > belt;
    let o = ch;
    if (ch === 'M' || ch === 'm' || ch === 'n') o = '.';
    else if (ch === 'X') o = below && BODY.indexOf(L) >= 0 && BODY.indexOf(R) >= 0 ? 'X' : '.';
    else if (ch === 'G') o = 'S'; else if (ch === 'g') o = 's';
    else if (ch === 'c' || ch === 'C') o = 'S';
    else if (ch === 'H' || ch === 'h' || ch === 'w') o = box ? ch : (ch === 'w' ? 'X' : 'k');
    else if (ch === 'J' || ch === 'j') {
     if (below) o = ch === 'J' ? 'X' : 'k';
     else if (r === belt) o = 'k';
     else o = (q % 3 === 2) ? 'k' : (ch === 'J' ? 'W' : 'v');   // 2 white + 1 black (players draw at 0.6 scale: 1 + 1 stripes blur to grey)
    }
    else if (below && (ch === 'S' || ch === 'W')) o = 'X';
    else if (below && (ch === 's' || ch === 'v')) o = 'k';
    else if (ch === 'K') o = 'k';
    s += o;
   }
   return s;
  });
  if (collar < 0) return null;
  return [f[0], f[1], f[2], out];
 }
 const NAMES = ['idle', 'run0', 'run1', 'run2', 'run3'];
 function build() {
  if (typeof RL12 === 'undefined' || !RL12.FR) return false;
  if (RL12.FR.ref603_idle) return true;
  for (const n of NAMES) {
   const a = makeFrame(n, false), b = makeFrame(n, true);
   if (a) RL12.FR['ref603_' + n] = a;
   if (b) RL12.FR['refbx603_' + n] = b;
   LOG.frames += (a ? 1 : 0) + (b ? 1 : 0);
  }
  return !!RL12.FR.ref603_idle;
 }
 try { build(); } catch (e) { fail('build', e); }
 const KIT = { jersey: '#f4f4f4', trim: '#111111', helm: '#111111' };
 const isBox = G => !!(G && G.box601);

 try {
  const DR0 = Wn.drawRef;
  if (typeof DR0 === 'function') Wn.drawRef = function (r, throwing) {
   if (off() || !r) return DR0.apply(this, arguments);
   try {
    if (!build()) return DR0.apply(this, arguments);
    const G = G0(), box = isBox(G), pre = box ? 'refbx603_' : 'ref603_';
    const moving = (r.anim || 0) > 0, n = moving ? 'run' + (Math.floor((r.anim || 0) / 3) & 3) : 'idle';
    const bx = G && G.ball ? G.ball.x : r.x, fr = bx >= r.x;
    const X = Math.round(r.x), Y = Math.round(r.y);
    scaled12(X, Y, () => {
     RL12.draw(g, pre + n, X, Y, KIT, fr, { skin: 0 });
     if (throwing) { const ax = X + (fr ? 3 : -4); rect(ax, Y - 26, 1, 7, '#f2f2f2'); rect(ax, Y - 27, 1, 1, '#f0c090'); }
    });
    LOG.draws++;
    return;
   } catch (e) { fail('draw', e); }
   return DR0.apply(this, arguments);
  };
 } catch (e) { fail('wrapDraw', e); }

 // box: one ref, in the referee crease (top boards, centre line). The crease radius is 10 x 1.7 px (v601rink).
 try {
  const UR0 = Wn.updateRefs;
  if (typeof UR0 === 'function') Wn.updateRefs = function (G, dt) {
   const r = UR0.apply(this, arguments);
   try {
    if (!off() && !Wn.__rl_no603refbox && isBox(G) && G.refs && G.refs.length) {
     const R = 10 * 1.7 - 4, ref = G.refs[0];
     if (G.refs.length > 1) G.refs.length = 1;
     const b = G.ball, tx = Math.max(MIDX - R, Math.min(MIDX + R, MIDX + (b ? (b.x - MIDX) * .06 : 0)));
     const dx = tx - ref.x, mv = Math.max(-20 * dt, Math.min(20 * dt, dx));
     if (Math.abs(ref.x - MIDX) > R + 2 || Math.abs(ref.y - (FT + 9)) > 2) { ref.x = MIDX; ref.y = FT + 9; }
     else ref.x += mv;
     ref.y = FT + 9; ref.lo = MIDX - R; ref.hi = MIDX + R;
     ref.anim = Math.abs(dx) > 1.5 ? (ref.anim || 0) + dt * 40 : 0;
     LOG.box++;
    }
   } catch (e) { fail('box', e); }
   return r;
  };
 } catch (e) { fail('wrapUpd', e); }

 Wn.REF603 = { LOG: LOG, on: () => !off(), build: build };
})();
