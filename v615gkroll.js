/* v615gkroll.js - BAGGA LAX 1.6 B13 (Friday): GOALIE ROLL DODGE = A REAL SPIN (field + box).
 * Bug (Charlie): "when the GOALIE does a roll dodge it never shows his front or back view, the single side image just looks
 *  like it's spinning".
 * Cause: the goalie roll is drawn from his ONE side frame: box (v602boxgk / v603boxgkd) flips it and squashes it (scale x),
 *  field draws the side pose; the goalie sprite set has no turn views in the roll.
 * Fix: while a goalie's roll / spin dodge runs, his frame steps through 4 real views, like a spin: SIDE (facing his way) ->
 *  BACK -> SIDE (other way) -> FRONT (spin the other way: front first). Front = the game's own front goalie frame
 *  (field: lobby_goalie, box: bxgoalie_stand_front, as on the bench); back = that same front frame with the cage / face
 *  painted over in the helmet colour (new frame '<front>~bk615', made once). Every view goes through VAR601.variant + the
 *  game's drawPlayer12 / V17.drawP, so his equipped items (helmet, hats, throat guard, pads, shoes, stick tape) and uniform
 *  are drawn on every view. Field + box, every direction, user + CPU, offline + online (drawing only, both phones the same).
 * Kill switch: window.__rl_no615gkroll. No ids, storage keys or net messages changed. Load after v602boxgk / v603boxgkd.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GKROLL615 || typeof Wn.drawDodger12 !== 'function' || typeof Wn.frame12 !== 'function' || typeof RL12 === 'undefined') return;
 const off = () => !!(Wn.__rl_no615gkroll || Wn.__rl_v124gb);
 const LOG = { frames: 0, views: {}, err: 0, lastErr: null };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const FR = () => RL12.FR;
 const keeper = p => { try { return !!p && isKeeper(p); } catch (e) { return false; } };
 // back view: the front frame, face rows (helmet line -> chin) filled with the helmet colour inside the helmet outline
 function backOf(front) {
  const n = front + '~bk615', F = FR();
  if (F[n]) return n;
  const f = F[front]; if (!f) return front;
  const R = f[3].map(r => r.split(''));
  let hr = -1, best = 0;
  R.forEach((r, i) => { const c = r.filter(ch => ch === 'H').length; if (c > best) { best = c; hr = i; } });
  if (hr < 0) return front;
  const row = R[hr]; let a = row.indexOf('o'), b = row.lastIndexOf('o');
  const hs = row.join('').search(/H/), he = row.join('').lastIndexOf('H');
  if (a < 0 || a > hs) a = hs - 1; if (b < he) b = he + 1;
  const chin = R.findIndex((r, i) => i > hr && r.join('').slice(a, b + 1).indexOf('C') >= 0);
  const end = chin > hr ? chin : Math.min(R.length, hr + 4);
  for (let i = hr + 1; i < end; i++) for (let c = a + 1; c < b; c++) if (R[i][c] && R[i][c] !== '.') R[i][c] = 'H';
  F[n] = [f[0], f[1], f[2], R.map(r => r.join(''))].concat(f.slice(4));
  return n;
 }
 let OVR = null;
 const F0 = Wn.frame12;
 Wn.frame12 = function (p) { if (OVR && OVR.p === p) return OVR.n; return F0.apply(this, arguments); };
 const DD0 = Wn.drawDodger12;
 Wn.drawDodger12 = function (p, kit, faceRight) {
  const A = p && p.dodgeA;
  if (off() || !A || (A.kind !== 'roll' && A.kind !== 'spin') || !keeper(p) || typeof drawPlayer12 !== 'function') return DD0.apply(this, arguments);
  try {
   const G = game, box = !!G.box601, k = Math.max(0, Math.min(1, A.t / (A.dur || .3))), ph = Math.min(3, Math.floor(k * 4)), spinR = (A.spin || 1) > 0;
   const t = typeof menuT === 'number' ? menuT : 0, front = box ? 'bxgoalie_stand_front' : 'lobby_goalie';
   const side = box ? 'bxgoalie_run' + (Math.floor(t * 8) & 1) : 'g_move' + (Math.floor(t * 8) & 1);
   const turn1 = spinR ? 'back' : 'front', turn2 = spinR ? 'front' : 'back';
   const view = ph === 0 ? 'side' : ph === 1 ? turn1 : ph === 2 ? 'side2' : turn2;
   let base = view === 'front' ? front : view === 'back' ? backOf(front) : side;
   if (!FR()[base]) return DD0.apply(this, arguments);
   let n = base;
   try { const gr = (Wn.V17 && V17.gearOfP ? V17.gearOfP(p.pl, kit) : null) || {}; const B = id => id && V17.BY[id];   // v601winter's hat / rib pads first (its frame12 rule), then the shared VAR601 chain (shoes, box gear, xmas, ears)
    const hat = !!(B(gr.helmet) && B(gr.helmet).hat601), rib = (B(gr.chest) && B(gr.chest).rib601) || (B(gr.pads) && B(gr.pads).rib601) || '';
    if ((hat || rib) && Wn.WINTER601 && WINTER601.variant && WINTER601.on()) n = WINTER601.variant(n, hat, rib) || n;
    if (Wn.VAR601 && VAR601.variant) n = VAR601.variant(n, gr) || n; } catch (e) { fail('var', e); }
   const fr = view === 'side2' ? !faceRight : faceRight;
   LOG.frames++; LOG.views[view] = (LOG.views[view] || 0) + 1; LOG.last = n;
   OVR = { p: p, n: n };
   try { return drawPlayer12(p, kit, fr); } finally { OVR = null; }
  } catch (e) { fail('draw', e); OVR = null; return DD0.apply(this, arguments); }
 };
 Wn.GKROLL615 = { LOG: LOG, backOf: backOf };
})();
