/* v634ball.js - BAGGA LAX 1.6 B30 (Friday): THE CARRIED BALL SITS IN THE STICK HEAD (box skaters + every goalie).
 * Bug (Charlie): box carrier BEEINGTON had the ball on his chest; box goalie BIANCOMBE (CLEAR) had it on his shoulder.
 * Cause: drawBallNow puts a held ball at RL12.pocket(frame) (v600pocket: the drawn head's mesh centre), but
 *  1) goalie frames (bxgoalie_*, g_*, *goalie*) have no pocket (null) -> the ball fell back to the game's hand spot;
 *  2) a LEFT-handed carrier got the old field stickHeadAt() offset, and ballVis12 only accepts '/^d8/' frames for him -
 *     box frames (bx_d8N_*, bx_cradle*) draw the stick IN the frame, so the ball landed off the drawn stick (chest);
 *  3) a goalie CLEARING (ball state 'clear', G.dclear.holder) was never treated as carried at all.
 * Fix (draw only, kill window.__rl_no634ball, read live): for a carrier drawn with a BOX frame or any GOALIE frame (and a
 *  clearing holder), the ball is drawn at the stick head of the sprite he was actually drawn with this frame (the first
 *  sprite drawn in his drawPlayer12: frame, anchor, mirror and canvas transform), else of p._fr / p._fright:
 *  RL12.pocket when it has one (the head v590stick draws), else the centre of the frame's own head mesh (M/m/n cells).
 *  In a box game a field frame name is read as its box twin (v601boxspr draws that). Same transform as the game's pocket path (anchor, mirror, PSC, smoothing offset). Dodges keep v600's real-head path;
 *  field skater frames are unchanged (their left-hand stick is drawn at stickHeadAt). Both phones draw the same (no state,
 *  no net). Read-back: window.BALL634 { n, miss }.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BALL634 || typeof RL12 === 'undefined' || !RL12.FR || typeof Wn.drawBallNow !== 'function') return;
 const L = Wn.BALL634 = { n: 0, miss: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no634ball || Wn.__rl_v124gb);
 const MC = new Map();
 function mesh(name) {   // centre of the frame's own head mesh, relative to the anchor (pocket convention)
  if (MC.has(name)) return MC.get(name);
  let o = null;
  try {
   const f = RL12.FR[name];
   if (f && f[3]) { let sx = 0, sy = 0, n = 0; f[3].forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = r[x]; if (c === 'M' || c === 'm' || c === 'n') { sx += x; sy += y; n++; } } }); if (n >= 6) o = [sx / n + .5 - f[0], sy / n + .5 - f[1]]; }
  } catch (e) { fail('mesh', e); }
  if (MC.size > 800) MC.clear();
  MC.set(name, o); return o;
 }
 // the real draw: the first sprite drawn for a player inside drawPlayer12 (RL12.draw or the gear bake V17.drawP) is his body;
 // keep its frame, anchor, mirror and canvas transform, so the ball follows exactly what was drawn (scale, goalie flips)
 let cur = null, curDone = false;
 const N = () => Wn.__pkN600 | 0;
 function rec(gg, name, x, y, faceRight) {
  if (!cur || curDone || typeof name !== 'string' || !gg || !gg.getTransform) return;
  curDone = true;
  try { cur._bd634 = { n: N(), ctx: gg, name, x: Math.round(x), y: Math.round(y), fr: faceRight !== false, T: gg.getTransform() }; } catch (e) {}
 }
 try {
  const DP0 = Wn.drawPlayer12;
  const SK = Wn.STICK590 || null;
  if (typeof DP0 === 'function') Wn.drawPlayer12 = function (p) {
   const c0 = cur, d0 = curDone; cur = p; curDone = false; if (SK) SK.pk = null;
   try { return DP0.apply(this, arguments); } finally {
    cur = c0; curDone = d0;
    try { if (SK && SK.pk && p) p._pk634 = { x: SK.pk.x, y: SK.pk.y, ctx: SK.pk.ctx, n: N() }; else if (p) p._pk634 = null; } catch (e) {}   // the head v590stick really drew (canvas px)
   }
  };
  const RD0 = RL12.draw;
  RL12.draw = function (gg, name, x, y, kit, faceRight) { try { rec(gg, name, x, y, faceRight); } catch (e) {} return RD0.apply(this, arguments); };
  // the frame finally baked for him (wrappers inside drawP can swap the frame, e.g. the box goalie front / side views)
  if (Wn.V17 && typeof V17.bakeGear === 'function') { const BG0 = V17.bakeGear; V17.bakeGear = function (name, kit, flip) { try { if (cur && cur._bd634 && cur._bd634.n === N() && typeof name === 'string' && RL12.FR[name]) { cur._bd634.name = name; cur._bd634.fr = !flip; } } catch (e) {} return BG0.apply(this, arguments); }; }
  if (Wn.V17 && typeof V17.drawP === 'function') { const VP0 = V17.drawP; V17.drawP = function (gg, name, p, kit, faceRight) { try { if (p) rec(gg, name, p.x, p.y, faceRight); } catch (e) {} return VP0.apply(this, arguments); }; }
 } catch (e) { fail('wrapDraw', e); }
 // v609gk draws YOUR goalie with the ball facing his move direction (side frames flipped L/R, front frame moving down,
 // back frame moving up) inside RL12.draw, from its own smoothed velocity (GK609.vel). Same rule here, so the ball goes in
 // the stick of the frame that is really on screen.
 const scrN = () => { try { return screen; } catch (e) { return ''; } };
 const gkHolder = G => { try { const s = scrN(); return s === 'live' ? G.carrier : s === 'defense' ? (G.dcar || (G.dclear && G.dclear.holder)) || null : null; } catch (e) { return null; } };
 const SIDE = /^(bxgoalie_run[01]|bxgoalie_stand_side|g_move[01]|g_idle)(~.*)?$/, SIDE2 = /^(bxgoalie_(kneel_(front|back|side|side_L)|stand_front|kd[1-3]))(~.*)?$/;
 function gkView(G, c, name, fr) {   // [frame, faceRight] as v609gk draws it
  try {
   if (Wn.__rl_no609gk || Wn.__rl_no609gkface || !(SIDE.test(name) || SIDE2.test(name))) return null;
   const v = Wn.GK609 && GK609.vel ? GK609.vel(c) : null; if (!v || !v.d) return null;
   const mine = !Wn.__rl_no609gkcrease && gkHolder(G) === c && (scrN() === 'live' || !(G.cpuClear || (G.cpu && G.cpu.holder === c)));
   let outC = false; try { outC = Math.hypot(c.x - (c.x < MIDX ? DGX : GX), c.y - CY) > CREASE + 1; } catch (e) {}
   if (!(SIDE.test(name) ? (outC || mine) : mine)) return null;
   const box = /^bx/.test(name), F = RL12.FR;
   if (v.d === 'L' || v.d === 'R') return [box && SIDE2.test(name) && F.bxgoalie_stand_side ? 'bxgoalie_stand_side' : name, v.d === 'R'];
   const n = v.d === 'D' ? (box ? 'bxgoalie_stand_front' : 'lobby_goalie') : (box ? 'bxgoalie_stand_back609' : 'lobby_goalie_back609');
   return F[n] ? [n, true] : null;
  } catch (e) { return null; }
 }
 const special = (c, n) => /^bx|goalie|^g_/.test(String(n)) || (typeof isKeeper === 'function' && (() => { try { return isKeeper(c); } catch (e) { return false; } })());
 function holderOf(G, b) {
  const scr = (() => { try { return screen; } catch (e) { return ''; } })();
  if (b.state === 'held') return scr === 'live' ? G.carrier : scr === 'defense' ? G.dcar : null;
  if (b.state === 'clear' && G.dclear && G.dclear.holder) return G.dclear.holder;
  return null;
 }
 const D0 = Wn.drawBallNow;
 Wn.drawBallNow = function () {
  try {
   const G = typeof game !== 'undefined' ? game : null, b = G && G.ball;
   if (!off() && b) {
    const c = holderOf(G, b);
    let nm = c && c._fr;
    // a box game draws field frame names through v601boxspr's box twin (stick IN the frame): use that twin's head
    try { if (nm && G.box601 && !/^bx|goalie|^g_/.test(nm) && Wn.BOXSPR601 && BOXSPR601.boxName && BOXSPR601.ctx && BOXSPR601.ctx()) { const bn = BOXSPR601.boxName(String(nm).split('~')[0], false); if (bn && RL12.FR[bn]) nm = bn; } } catch (e) {}
    if (c && G.players && G.players.includes(c) && !c.dodgeA && nm && special(c, nm)) {
     const K = (c._pk634 && c._pk634.n === N() && c._pk634.ctx === g && c._pk634) || (c._pk600 && c._pk600.n === N() && c._pk600.ctx === g && c._pk600) || null;
     if (K) {   // best: the stick head v590stick just drew for him (its real transform)
      const Q = g.getTransform().inverse().transformPoint(new DOMPoint(K.x, K.y));
      try { if (typeof ballVis12 === 'function') ballVis12(b); } catch (e) {}
      ballDot(Math.round(Q.x) - 1, Math.round(Q.y) - 1); L.n++; L.head = (L.head || 0) + 1;
      return;
     }
     const R = c._bd634 && c._bd634.n === N() && c._bd634.ctx === g ? c._bd634 : null;
     if (R) {   // exact: the head of the sprite actually drawn, through its own transform
      let nm2 = R.name, fr2 = R.fr; const gv = gkView(G, c, String(R.name), R.fr); if (gv) { nm2 = gv[0]; fr2 = gv[1]; }
      let pk = null; try { pk = RL12.pocket(nm2, fr2); } catch (e) {}
      if (!pk) { const m = mesh(nm2); if (m) pk = [fr2 ? m[0] : 1 - m[0], m[1]]; }
      if (pk) {
       const P = R.T.transformPoint(new DOMPoint(R.x + pk[0], R.y + pk[1])), Q = g.getTransform().inverse().transformPoint(P);
       try { if (typeof ballVis12 === 'function') ballVis12(b); } catch (e) {}
       ballDot(Math.round(Q.x) - 1, Math.round(Q.y) - 1); L.n++; L.exact = (L.exact || 0) + 1;
       return;
      }
     }
     const fr = c._fright !== false;
     let pk = null; try { pk = RL12.pocket(nm, fr); } catch (e) {}
     if (!pk) { const m = mesh(nm); if (m) pk = [fr ? m[0] : 1 - m[0], m[1]]; }
     if (pk) {
      const S = typeof HAS12 !== 'undefined' && HAS12 && typeof PSC === 'number' ? PSC : 1;
      let ox = 0, oy = 0; try { if (typeof sm211on === 'function' && sm211on()) { ox = c._sox || 0; oy = c._soy || 0; } } catch (e) {}
      try { if (typeof ballVis12 === 'function') ballVis12(b); } catch (e) {}   // keep the game's smoothing state current
      ballDot(Math.round(Math.round(c.x + ox) + pk[0] * S) - 1, Math.round(Math.round(c.y + oy) + pk[1] * S) - 1);
      L.n++;
      return;
     }
     L.miss++;
    }
   }
  } catch (e) { fail('draw', e); }
  return D0.apply(this, arguments);
 };
})();
