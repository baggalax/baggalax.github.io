/* v612fieldcam.js - Bagga Lax 1.6 B12 (Friday): FIELD SLIDES LEFT SO THE RIGHT BUTTON COLUMN HAS ITS OWN STRIP.
 * Charlie: "Move the actual field over so there's room for buttons on the right ... field should work the exact same,
 *  only move it the exact amount for the buttons to fit, keep the field the same size, less view of the other side."
 * Cause: the field camera stops at FL - W + PADW (game.js step, v473safe clamps the same), so at the attack end the end line,
 *  the area behind the net and part of the crease sat under the BTB / FAKE / JUMP (CHECK / HIT) column on the right edge.
 * Fix (RENDER ONLY - field coordinates, AI, subs, midline, clears, faceoffs, penalties, net messages untouched):
 *  - Field games only (not Box Lax, not the tutorial). The strip = the column's real left edge, read at runtime from
 *    v614btns (HUD614.layout, includes the safe-area / island inset), else v609shots (HUD609.rect), else v614's formula. Field end line (FL) sits 3 u left of the column.
 *  - The game's own camera keeps running unchanged inside step() (every camera rule, online camera, replays capture).
 *    Outside step() camX holds the SHOWN camera = the game camera mapped piecewise-linearly: left end unchanged, midfield
 *    view centred in the visible part (0 .. column), right end pushed right by exactly the column strip. The map only ever
 *    moves the view right (things move left on screen, away from the column). The offset eases in (no jumps).
 *  - Guard: ball, carrier and your controlled player always stay >= 6 u left of the column (camera pushed right, capped).
 *  - Taps (teammates, passes, wall, picks, joystick) read camX between frames = the shown camera, so they match the picture.
 *  - v473safe's world-pass clamp (old max) is bypassed for the shown camera; the off-screen teammate arrows treat the
 *    column edge as the screen edge (arrow left of the buttons).
 * Kill switch: window.__rl_no612fieldcam = true (live: camera goes back to the game's own on the next frame).
 * Read-back: window.FC612 { on, off, colX, hi1, guard }.  No ids, saves, rl_* keys or net protocol touched.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v612fc_loaded) return; Wn.__rl_v612fc_loaded = 1;
 if (typeof step !== 'function' || typeof render !== 'function') return;
 const KILL = () => !!Wn.__rl_no612fieldcam;
 const M = 3, GUARD = 6, PAN = 150;
 const S = Wn.FC612 = { on: false, off: 0, colX: null, hi1: 0, guard: 0, gameCam: null, err: 0 };
 let lastEff = null, inStep = 0, narrowing = false, colKey = '', colAt = -1e9;
 function err(e) { if (S.err++ < 5) try { console.warn('v612fc', e && e.message); } catch (x) {} }
 function sOn() { try { return !!(Wn.RL473 && RL473.on); } catch (e) { return false; } }
 function lu() { try { return sOn() ? +RL473.lu || 0 : 0; } catch (e) { return 0; } }
 function ru() { try { return sOn() ? +RL473.ru || 0 : 0; } catch (e) { return 0; } }
 function active() {
  if (KILL()) return false;
  const G = game;
  if (!G || !G.players || G.box601 || G.tutorial || G.brave) return false;
  return true;
 }
 // the column's left edge in safe (logical 0..W) units; stable per screen size
 function colX() {
  const env = (Wn.RL473 && RL473.env) || {};
  const key = [W, H, lu(), ru(), +env.r || 0, +env.l || 0, typeof CY === 'number' ? CY : 0].join(',');
  const t = typeof menuT === 'number' ? menuT : 0;
  if (key === colKey && S.colX != null && Math.abs(t - colAt) < 2) return S.colX;
  let x = null;
  // 1) the B12 column (v614btns): its layout is the same in every state (offence / defence), read its real left edge
  try {
   if (Wn.HUD614 && !HUD614.off && typeof HUD614.layout === 'function') {
    const L = (!Wn.__rl_no617lay && HUD614.layoutDef) ? HUD614.layoutDef() : HUD614.layout();   // B15: the strip follows the DEFAULT column (custom layouts never move the field)
    if (L) for (const k of ['s1', 's2', 's3', 's4', 'gap']) { const r = L[k]; if (r && isFinite(r.x)) x = x == null ? r.x : Math.min(x, r.x); }
   }
  } catch (e) { err(e); }
  // 2) the B11 column (v609shots)
  try {
   if (x == null && Wn.HUD609 && HUD609.rect) {
    const s0 = screen; screen = 'live';
    try { for (const k of ['btb', 'fake', 'jump']) { const r = HUD609.rect(k); if (r && isFinite(r.x)) x = x == null ? r.x : Math.min(x, r.x); } } finally { screen = s0; }
   }
  } catch (e) { err(e); }
  // 3) fallback = v614's own formula (any right inset: the column ends 2 u inside the safe edge)
  if (x == null) { const R = ru(); x = R > 0 ? W - 2 - 30 : W + R - 3 - 30; }
  x = Math.max(W * .6, Math.min(W + ru(), x));
  colKey = key; colAt = t; S.colX = x;
  return x;
 }
 // game camera -> shown camera (the safe W is the current W outside the v473 world pass)
 function fwd(c) {
  const xc = colX(), L = lu(), R = ru();
  const lo = L, hi0 = FL - W + PADW - R, hi1 = FL + M - xc;
  S.hi1 = hi1;
  if (!(hi1 > hi0 + .5) || !(hi0 > lo + 20)) return c;
  const cm0 = Math.max(lo + 1, Math.min(hi0 - 1, MIDX - W / 2)), cm1 = Math.max(lo + 1, Math.min(hi1 - 1, MIDX - xc / 2));
  if (c <= lo) return c;
  if (c >= hi0) return hi1;
  return c <= cm0 ? lo + (c - lo) * (cm1 - lo) / (cm0 - lo) : cm1 + (c - cm0) * (hi1 - cm1) / (hi0 - cm0);
 }
 function huddle() { try { return typeof huddleOn === 'function' && huddleOn(); } catch (e) { return false; } }
 function guard(cam) {
  const G = game, xc = colX(), lim = xc - GUARD;
  let need = cam;
  const chk = o => { if (o && isFinite(o.x)) need = Math.max(need, o.x - lim); };
  try {
   if (G.ball && G.ball.state !== 'dead') chk(G.ball);
   chk(G.carrier);
   // B13 (Charlie, iPhone: "when the ball goes to the other end I can't see it"): on DEFENCE the guard pushed for G.ctrl, your
   // OFFENCE player left at the other end, and shoved the ball off the LEFT edge. Defence = the defender you control (G.dctl),
   // and the push never takes the ball / carrier closer than 10 u to the left edge (the ball always wins). Kill: __rl_no615cam.
   const nb = !Wn.__rl_no615cam;
   if (typeof screen === 'string' && (screen === 'live' || screen === 'defense')) { const me = nb && screen === 'defense' ? G.dctl : G.ctrl; chk(me && me.x != null ? me : null); }
   if (nb) { let keep = Infinity; for (const o of [G.ball && G.ball.state !== 'dead' ? G.ball : null, G.carrier]) if (o && isFinite(o.x)) keep = Math.min(keep, o.x - 10); if (isFinite(keep)) need = Math.min(need, Math.max(cam, keep)); }
  } catch (e) { err(e); }
  const hi1 = FL + M - xc;
  need = Math.min(need, Math.max(cam, hi1));
  S.guard = need - cam;
  return need;
 }
 const ST0 = Wn.step;
 Wn.step = function (dt) {
  if (!active()) {
   if (S.on) { if (S.gameCam != null && camX === lastEff) camX = S.gameCam; S.on = false; S.off = 0; }
   S.gameCam = null; lastEff = null;
   return ST0.apply(this, arguments);
  }
  // camX was the shown camera; anything that set camX since (new game, faceoff setup, replay) set a GAME camera
  if (S.on && S.gameCam != null && camX === lastEff) camX = S.gameCam;
  let r;
  inStep++;
  try { r = ST0.apply(this, arguments); }
  finally {
   inStep--;
   try {
    if (active()) {
     // v473safe kept the game camera inside lu .. FL - W + PADW - ru every frame (its world-pass clamp, now bypassed for
     // the shown camera): keep that same game camera so step() logic sees exactly what it saw before
     if (sOn()) { const lo = lu(), hi0 = FL - W + PADW - ru(); if (hi0 >= lo) camX = Math.max(lo, Math.min(hi0, camX)); }
     const gc = camX; S.gameCam = gc;
     const d = Math.max(0, Math.min(.1, +dt || 0));
     const tgt = huddle() ? 0 : fwd(gc) - gc;
     // eases are capped at PAN u/s so the shown camera never moves more than a few units per frame beyond the game's own
     const cap = (v, t, k) => { const st = (t - v) * Math.min(1, d * k), mx = PAN * d; return v + Math.max(-mx, Math.min(mx, st)); };
     if (!S.on) { S.off = tgt; S.ng = 0; } else S.off = cap(S.off, tgt, 6);
     if (Math.abs(tgt - S.off) < .05) S.off = tgt;
     let eff = gc + S.off;
     // attack: while our team has the ball and the cage is on screen, ease the camera so the cage sits left of the column
     let ng = 0;
     try {
      const G = game, b = G.ball, ours = G.carrier ? G.carrier.team === 'O' : !!(b && (b.state === 'pass' || b.state === 'shot') && b.from && b.from.team === 'O');
      // the cage is "in play" once its no-push screen x is inside the screen (hysteresis: in at W+ru+6, out at W+ru+22)
      const xs = GX - eff, edge = W + ru();
      S.cage = !!(S.cage ? xs < edge + 22 : xs < edge + 6);
      if (!huddle() && screen === 'live' && b && ours && S.cage) ng = Math.max(0, Math.min(FL + M - colX(), GX + 12 - (colX() - GUARD)) - eff);
     } catch (e) { err(e); }
     S.ng = S.on ? cap(S.ng || 0, ng, 5) : ng;
     eff += S.ng;
     if (!huddle()) eff = guard(eff);
     camX = eff; lastEff = eff; S.on = true;
    } else if (S.on) { S.on = false; S.off = 0; S.gameCam = null; lastEff = null; }
   } catch (e) { err(e); }
  }
  return r;
 };
 // render: draw with the shown camera; render-time camera writes (v473 clamp, huddle ease) are undone after the frame
 const RD0 = Wn.render;
 Wn.render = function () {
  if (!S.on || !active()) return RD0.apply(this, arguments);
  const c = camX;
  try { return RD0.apply(this, arguments); } finally { if (S.on) { camX = c; lastEff = c; } }
 };
 // v473safe clamps the camera to the OLD max when the world pass starts: re-apply the shown camera (minus its l shift)
 if (typeof rantWatch === 'function') {
  const RW0 = Wn.rantWatch || rantWatch;
  Wn.rantWatch = function () {
   if (!S.on || !active()) return RW0.apply(this, arguments);
   const c = camX;
   const r = RW0.apply(this, arguments);
   try { if (Wn.RL473 && RL473.mode === 'world') camX = c - lu(); else camX = c; } catch (e) { err(e); }
   return r;
  };
 }
 // off-screen teammate arrows / mate taps: the column edge is the right screen edge
 function narrow(fn) {
  if (typeof fn !== 'function') return fn;
  return function () {
   if (narrowing || inStep || !S.on || !active() || (Wn.RL473 && RL473.mode === 'world')) return fn.apply(this, arguments);
   const w0 = W, xc = Math.floor(colX()) - 1;
   if (xc >= w0) return fn.apply(this, arguments);
   W = xc; narrowing = true;
   try { return fn.apply(this, arguments); } finally { W = w0; narrowing = false; }
  };
 }
 for (const n of ['offMates', 'drawEdgeMates', 'edgeY']) { try { if (typeof Wn[n] === 'function') Wn[n] = narrow(Wn[n]); } catch (e) { err(e); } }
 // mateTapCss: its width comes from k (CSS px per unit), so narrow W only for the off / clamp test
 try {
  if (typeof Wn.mateTapCss === 'function') { const MT0 = Wn.mateTapCss; Wn.mateTapCss = narrow(MT0); }
 } catch (e) { err(e); }
})();
