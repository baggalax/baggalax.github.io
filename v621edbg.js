/* v621edbg.js - BAGGA LAX 1.6 B19 (Friday): EDIT BUTTON LAYOUT OVER A REAL GAME SCREEN (kill __rl_no621edbg)
 * Ask (Charlie, B18 + B19): the button editor's background must be a real game render (field with real sprites, net, HUD; and
 *  a box toggle with the real rink + net), the buttons over their real in-game spots.
 * Cause: v617hud edDraw painted placeholder rectangles (green box, fake net circle, 4 pixel men, fake HUD row).
 * Fix: when the editor opens, one real frame is rendered off-screen by the game's own code and cached (per field / box and
 *  canvas size): a PRACTICE game (newGame 'practice' = no item wear, no stats, no save, no net), the game's own
 *  setupPossession (your ball, offence set) or startDefense (their ball), the game's own render() - with the shot column off
 *  for that one frame (v614 + its v609 fallback; the editor draws the buttons you drag). Box = BOX601.start with the same practice mode (real rink,
 *  boards, box net). Everything the render touched is put back in the same call (game, screen, paused, camera, fx, hit
 *  boxes, BOOST, counters, localStorage), so an open game under the pause menu is untouched. The editor's top row gets a
 *  FIELD / BOX toggle; the fake HUD row + X are not drawn over the real ones. On any error: the old placeholder (as before).
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.EDBG621) return;
 const off_ = () => !!(Wn.__rl_no621edbg || Wn.__rl_v124gb);
 const L = Wn.EDBG621 = { box: false, n: 0, ms: 0, err: [], cache: {}, net: {} };
 const fail = (w, e) => { if (L.err.length < 12) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 function lsSnap() { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } } catch (e) {} return o; }
 function lsBack(o) { try { const ks = []; for (let i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i)); for (const k of ks) if (!(k in o)) localStorage.removeItem(k); for (const k in o) if (localStorage.getItem(k) !== o[k]) localStorage.setItem(k, o[k]); } catch (e) {} }
 function build(box, side) {
  const t0 = performance.now();
  const sv = { game: game, screen: screen, paused: paused, camX: camX, fx: fx.slice(), BOOST: BOOST, ngc: newGameCount, ui: uiSpecs, muted: muted, NG: Wn.newGame, k614: Wn.__rl_no614btn, k609: Wn.__rl_no609, ls: lsSnap(), menuT: menuT };
  let cv = null;
  try {
   muted = true; uiSpecs = [];
   if (box && Wn.BOX601 && BOX601.TEAMS && BOX601.TEAMS.length > 1) {
    const NG = sv.NG; Wn.newGame = function (u, o, m, h, meta) { return NG.call(this, u, o, 'practice', h, meta); };
    try { BOX601.start(BOX601.TEAMS[0], BOX601.TEAMS[1]); } finally { Wn.newGame = NG; }
   } else newGame(TEAMS[0].id, (TEAMS.find((t, i) => i > 0 && !t.sz && !t.world) || TEAMS[1]).id, 'practice', true, { night: false, label: 'PRACTICE' });
   if (!game || game === sv.game || (box && !game.box601)) throw new Error('no sandbox game');
   const G = game;
   if (side === 'D' && typeof startDefense === 'function') { try { startDefense(); } catch (e) { fail('def', e); } }
   if (!G.players || !G.players.length || side !== 'D') { setupPossession(MIDX + 60, CY); screen = 'live'; }
   if (screen !== 'live' && screen !== 'defense') screen = side === 'D' ? 'defense' : 'live';
   paused = false; G.clock = G.qlen || G.clock;
   // let the game's own step() run 0.75 s (camera, field-camera strip, run cycles, defenders settle) - practice game only
   for (let i = 0; i < 45; i++) { try { step(1 / 60); } catch (e) { fail('step', e); break; } if (game !== G) break; }
   if (game !== G) throw new Error('sandbox left');
   if (side !== 'D' && !(G.carrier && G.carrier.team === 'O')) { setupPossession(MIDX + 60, CY); screen = 'live'; for (let i = 0; i < 20; i++) try { step(1 / 60); } catch (e) { break; } }
   Wn.__rl_no614btn = true; Wn.__rl_no609 = true; menuT += 1000;   // no toasts / pops in the picture
   if (typeof Wn.drawPops === 'function') { sv.DP = Wn.drawPops; Wn.drawPops = function () {}; }
   g.setTransform(RR, 0, 0, RR, 0, 0); g.clearRect(0, 0, W, H); g.globalAlpha = 1;
   render();
   if (box) { try { L.net[(side === 'D' ? 'D' : 'O') + off.width + 'x' + off.height] = Wn.LAY620 && LAY620.netReal ? LAY620.netReal() : null; } catch (e) {} }
   L.keys = uiSpecs.map(u => u.key.split('|').pop()).join(' ');
   cv = document.createElement('canvas'); cv.width = off.width; cv.height = off.height;
   const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(off, 0, 0);
   L.n++;
  } catch (e) { fail('build', e); cv = null; }
  finally {
   Wn.__rl_no614btn = sv.k614; Wn.__rl_no609 = sv.k609; Wn.newGame = sv.NG; if (sv.DP) Wn.drawPops = sv.DP;
   game = sv.game; screen = sv.screen; paused = sv.paused; camX = sv.camX; fx.length = 0; for (const f of sv.fx) fx.push(f);
   BOOST = sv.BOOST; newGameCount = sv.ngc; uiSpecs = sv.ui; muted = sv.muted; menuT = sv.menuT;
   lsBack(sv.ls);
   try { g.setTransform(RR, 0, 0, RR, 0, 0); g.clearRect(0, 0, W, H); } catch (e) {}
  }
  L.ms = Math.round(performance.now() - t0);
  return cv;
 }
 function get(side) {
  const k = (L.box ? 'B' : 'F') + side + off.width + 'x' + off.height;
  if (!(k in L.cache)) L.cache[k] = build(L.box, side);
  return L.cache[k];
 }
 // edDraw asks first: true = the real frame is drawn (the placeholder field is skipped)
 L.draw = function (tab) {
  if (off_()) return false;
  try {
   const cv = get(tab === 'D' ? 'D' : 'O'); if (!cv) return false;
   g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0); g.restore();
   g.setTransform(RR, 0, 0, RR, 0, 0);
   rect(0, 0, W, 16, 'rgba(5,8,11,.85)');   // the editor's own top row sits over the score bar
   return true;
  } catch (e) { fail('draw', e); return false; }
 };
 // box view: a default-layout button that sits on the box net is drawn (and dragged from) where the game puts it
 // (v620lay rule: same size + height, just left of the net). Saved layouts can't be on the net (v619 editor rule).
 L.place = function (r, ED) {
  try {
   if (off_() || !L.box || !ED || ED.custom || ED.moved) return r;
   let custom = false; try { custom = !!localStorage.getItem('rl_btnlay617'); } catch (e) {}
   if (custom) return r;
   const z = L.net[(ED.tab === 'D' ? 'D' : 'O') + off.width + 'x' + off.height];
   if (z && r.x < z.x + z.w && z.x < r.x + r.w && r.y < z.y + z.h && z.y < r.y + r.h) return Object.assign({}, r, { x: Math.max(1, z.x - r.w - 2) });
  } catch (e) { fail('place', e); }
  return r;
 };
 L.on = () => !off_();
 L.toggle = () => { L.box = !L.box; };
 L.reset = () => { L.cache = {}; };
})();
