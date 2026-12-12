/* v649grid.js - BAGGA LAX 1.7 / 1.6.2 (Friday): PICK-A-TEAM GRID SCROLLS (kill window.__rl_no649grid, read live)
 * Ask (Charlie): the PLAY AS grid (ONE BIG LEAGUE - PICK YOUR TEAM) paged the card teams + N/A teams with
 *  '< CARD TEAMS n/m >' at the bottom right. Instead: one list, scroll down with a finger to see them below.
 * Cause of the paging: v477teams.js V33.proTiles sliced the card-team tiles into pages of (32 - pro teams) when
 *  they did not fit the 8 x 4 grid, and V33.proExtra drew the < n/m > arrows.
 * Fix (every canvas teamGrid PRO tab that paged that way: season PLAY AS, quick play PICK YOUR TEAM / PICK OPPONENT,
 *  TEAMS + ROSTERS; box / pool / WORLD / N/A / COLLEGE grids never paged and are untouched):
 *  - proTiles runs with v477's paging switched off for that call -> every pro, card, N/A and vets tile, same order,
 *    same tiles, same tile code in game.js teamGrid.
 *  - the tile loop draws inside a clip (under the title / subtitle, above the BACK bar) shifted up by the scroll;
 *    the tiles' tap boxes are shifted the same way and cut to the visible part (hidden tiles have no tap box).
 *  - finger drag (touch events, non-passive so iOS never pans) / mouse drag / mouse wheel scroll the list; a drag
 *    never picks (the click it would make is dropped, v620's tap included), a still tap picks as before.
 *  - a 2 px scroll bar at the right edge; scroll resets to the top each time the grid opens.
 * Same teams, same pick handlers, no ids, storage keys or net messages. Kill: window.__rl_no649grid = true (paging back).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.V649 || typeof Wn.teamGrid !== 'function' || !Wn.V33 || !V33.proTiles) return;
 const off = () => !!(Wn.__rl_no649grid || Wn.__rl_v124gb);
 const L = Wn.V649 = { y: 0, max: 0, top: 24, bot: 150, open: false, i0: 0, last: 0, sig: '', depth: 0, err: [], drags: 0, dropped: 0 };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const now = () => performance.now();

 function bottom() {
  const by = H - 27;
  let dy = 0;
  try { if (typeof sa2403Dy === 'function') dy = sa2403Dy(by, 21) || 0; } catch (e) {}
  return by - dy - 3;
 }
 // after the tile loop: back to normal drawing, move + cut the tiles' tap boxes, scroll bar
 function close() {
  if (!L.open) return;
  L.open = false;
  try { g.restore(); } catch (e) { fail('restore', e); }
  try {
   let maxB = 0;
   for (let i = uiSpecs.length - 1; i >= L.i0; i--) {
    const s = uiSpecs[i];
    if (!/\|TEAM-/.test(String(s.key))) continue;
    maxB = Math.max(maxB, s.y + s.h + 2);
    const y = s.y - L.y, y0 = Math.max(y, L.top), y1 = Math.min(y + s.h, L.bot);
    if (y1 - y0 < 4) { uiSpecs.splice(i, 1); continue; }
    s.y = y0; s.h = y1 - y0;
   }
   L.max = Math.max(0, Math.ceil(maxB + 1 - L.bot));
   if (L.y > L.max) L.y = L.max;
   if (L.max > 0) {
    const vh = L.bot - L.top, full = vh + L.max, sh = Math.max(10, Math.round(vh * vh / full)), sy = L.top + Math.round((vh - sh) * L.y / L.max);
    rect(W - 4, L.top, 2, vh, 'rgba(255,255,255,.12)');
    rect(W - 4, sy, 2, sh, 'rgba(255,255,255,.6)');
   }
  } catch (e) { fail('close', e); }
 }

 // proTiles: no paging; open the clip for the tile loop that follows
 const PT0 = V33.proTiles;
 V33.proTiles = function (opts) {
  if (off() || !L.depth || L.open) return PT0.apply(this, arguments);
  const k = Wn.__rl_no477;
  let r;
  Wn.__rl_no477 = true;
  try { r = PT0.apply(this, arguments); } finally { Wn.__rl_no477 = k; }
  try {
   const sig = (typeof screenKey === 'function' ? screenKey() : '') + '|' + L.title;
   if (sig !== L.sig || now() - L.last > 300) { L.y = 0; L.max = 0; }
   L.sig = sig; L.last = now();
   L.top = 24; L.bot = Math.max(bottom(), 145);   // the old 4-row grid (to y 144) always fits: no scroll unless it paged before
   L.y = Math.max(0, Math.min(L.max, Math.round(L.y)));
   g.save();
   g.beginPath(); g.rect(0, L.top, W, L.bot - L.top); g.clip();
   g.translate(0, -L.y);
   L.i0 = uiSpecs.length;
   L.open = true;
  } catch (e) { fail('open', e); }
  return r;
 };
 const PE0 = V33.proExtra;
 V33.proExtra = function () {
  close();
  return PE0 ? PE0.apply(this, arguments) : undefined;
 };
 const TG0 = Wn.teamGrid;
 Wn.teamGrid = function (title, sub, onPick, opts) {
  if (off()) return TG0.apply(this, arguments);
  const a = Array.prototype.slice.call(arguments);
  if (opts && typeof opts.extra === 'function') { const ex = opts.extra; a[3] = Object.assign({}, opts, { extra: function () { close(); return ex.apply(this, arguments); } }); }
  L.depth++; L.title = String(title);
  try { return TG0.apply(this, a); } finally { L.depth--; close(); }
 };

 /* ---------- input: drag / wheel ---------- */
 const live = () => !off() && L.max > 0 && now() - L.last < 250;
 function toLog(e) { try { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H, k: r.height / H }; } catch (x) { return null; } }
 const inView = p => p && p.x >= 0 && p.x <= W && p.y >= L.top && p.y <= L.bot;
 const drag = L.drag = { id: null, x: 0, y: 0, s0: 0, moved: false, k: 1, endT: -9 };
 const begin = (id, e) => { const p = toLog(e); if (!live() || !inView(p)) return; drag.id = id; drag.x = e.clientX; drag.y = e.clientY; drag.s0 = L.y; drag.moved = false; drag.k = p.k || 1; };
 const move = (e) => {
  // same line as v620's tap rule: up to 12 px is a tap (no scroll), past it a drag (no pick); rebased so the list does not jump
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 12) { drag.moved = true; L.drags++; drag.y = e.clientY; }
  const dy = e.clientY - drag.y;
  if (drag.moved) L.y = Math.max(0, Math.min(L.max, Math.round(drag.s0 - dy / drag.k)));
  return drag.moved;
 };
 const end = () => { if (drag.moved) drag.endT = now(); drag.id = null; };
 const find = (e, id) => { for (const t of e.changedTouches) if (t.identifier === id) return t; return null; };
 Wn.addEventListener('touchstart', e => { try { if (drag.id == null && e.touches.length === 1) begin('t' + e.changedTouches[0].identifier, e.changedTouches[0]); } catch (x) { fail('ts', x); } }, { passive: true, capture: true });
 Wn.addEventListener('touchmove', e => {
  if (drag.id == null || drag.id[0] !== 't') return;
  const t = find(e, +drag.id.slice(1)); if (!t) return;
  if (move(t) && e.cancelable) e.preventDefault();
 }, { passive: false, capture: true });
 const tEnd = e => { if (drag.id && drag.id[0] === 't' && find(e, +drag.id.slice(1))) end(); };
 Wn.addEventListener('touchend', tEnd, { passive: true, capture: true });   // runs after v620's touchend tap: that click is dropped by the guard below
 Wn.addEventListener('touchcancel', tEnd, { passive: true, capture: true });
 Wn.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' && drag.id == null && e.button === 0) begin('p' + e.pointerId, e); }, true);
 Wn.addEventListener('pointermove', e => { if (drag.id === 'p' + e.pointerId) move(e); }, true);
 const pEnd = e => { if (drag.id === 'p' + e.pointerId) end(); };
 Wn.addEventListener('pointerup', pEnd, true); Wn.addEventListener('pointercancel', pEnd, true);
 Wn.addEventListener('click', e => {
  if (off()) return;
  if ((drag.id != null && drag.moved) || now() - drag.endT < 400) { e.stopImmediatePropagation(); e.preventDefault(); L.dropped++; }
 }, true);
 Wn.addEventListener('wheel', e => {
  if (!live() || !inView(toLog(e))) return;
  const k = (toLog(e) || {}).k || 1, d = e.deltaMode === 1 ? e.deltaY * 10 : e.deltaY / k;
  L.y = Math.max(0, Math.min(L.max, Math.round(L.y + d)));
  if (e.cancelable) e.preventDefault();
 }, { passive: false });
})();
