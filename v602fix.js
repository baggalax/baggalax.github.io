/* v602fix.js - BAGGA LAX 1.6 B5: SMALL FIXES (Chucks + Charlie).
 * 1. BOX CARDS SAID 'UTA' + the Utah kit. Cause: T(id) (game.js, a const lookup) only finds box teams (BX***) while
 *    v601box has them in GH_REG (box game / box lobby); anywhere else it falls back to TEAMS[0] = Utah. Fix: the box teams
 *    are also on SZ_REG as NON-enumerable keys, so T('BXBUF') always finds Buffalo (abbr + colours) while every list
 *    that walks the registries (seasons, grids, N/A groups) still never sees them.
 * 2. HALLOWEEN PACK wrapper printed 'HW581'. Cause: items17 packUrl labels a pack by V38P.art(kind).lab, else its key
 *    upper-cased; hw581 (v581shop bundle) has neither. Fix: V38P.art answers for hw581 (HALLOWEEN, orange) and, in
 *    general, any pack with a name and no art gets its name (minus PACK) instead of its key.
 * 3. WALK THE PLANK showed FIREWORKS. Cause: the plank (and both v491 cellies) have no locker icon of their own, so they
 *    share the game's blank fallback <img>; v491's HTML pass gave that blank img the icon of the nearest v491 id within 900
 *    characters - the plank tile right after FIREWORKS got the fireworks icon. Fix: v491vetsitems swaps only an img whose
 *    own tile is a v491 celly (1 line), and the plank tile gets its own icon (PLANK600.iconFor). BUILD A SNOWMAN previews
 *    played the generic celly poses (items17's preview doesn't know it): its preview canvas now plays the real snowman.
 * 4. JOHNNY TALLY: the legacy LEVEL 100 tile in the Winter Pass gets the same pale gold card background as the legacy
 *    cards (Old Foxworth = the Gary Gait knock-off, LEG-0); he wears his normal uniform again (v601tally2).
 * Kill switches: __rl_no602fix (all), __rl_no602cel (3 only).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FIX602) return;
 const off = () => !!(Wn.__rl_no602fix || Wn.__rl_v124gb);
 const LOG = { err: 0, reg: 0, lab: 0, plank: 0, snow: 0 };
 if (off()) return;

 /* 1. box teams always resolvable by T(id) */
 function regBox() {
  try {
   if (!Wn.BOX601 || !Array.isArray(BOX601.TEAMS) || typeof SZ_REG === 'undefined') return false;
   for (const t of BOX601.TEAMS) if (!Object.prototype.hasOwnProperty.call(SZ_REG, t.id)) { Object.defineProperty(SZ_REG, t.id, { value: t, enumerable: false, configurable: true, writable: true }); LOG.reg++; }
   return true;
  } catch (e) { LOG.err++; return false; }
 }
 if (!regBox()) { let n = 0; const iv = setInterval(() => { if (regBox() || ++n > 40) clearInterval(iv); }, 250); }

 /* 2. pack labels */
 try {
  if (Wn.V38P && typeof V38P.art === 'function') {
   const A0 = V38P.art;
   V38P.art = function (k) {
    const a = A0.apply(this, arguments);
    if (a) return a;
    try {
     if (k === 'hw581') { LOG.lab++; return { col: '#ff7a1a', lab: 'HALLOWEEN' }; }
     const P = Wn.V17 && V17.PACKS && V17.PACKS[k];
     if (P && P.n && /\d/.test(k) && !/^(rare|legendary|daily|basic)$/.test(k)) { LOG.lab++; return { col: P.col || '#9aa3ab', lab: String(P.n).toUpperCase().replace(/ PACK$/, '').slice(0, 10) }; }
    } catch (e) {}
    return a;
   };
  }
 } catch (e) { LOG.err++; }

 /* 3. plank icon + snowman preview */
 function fixTiles(root) {
  if (Wn.__rl_no602cel || !root || !root.querySelectorAll) return;
  if (Wn.PLANK600 && PLANK600.iconFor) for (const el of root.querySelectorAll('.c17[data-v="celly_wplank"]')) {
   const im = el.querySelector('.art img'), u = PLANK600.iconFor(el.classList.contains('lk'));
   if (im && u && im.getAttribute('src') !== u) { im.setAttribute('src', u); LOG.plank++; }
  }
  for (const cv of root.querySelectorAll('canvas.cprev17[data-c="celly_w601snow"]')) { cv.classList.replace('cprev17', 'cprev602'); LOG.snow++; }
 }
 const T0 = new WeakMap();
 function snowFrame(cv) {
  if (!Wn.XMAS601 || !XMAS601.drawSnow) return;
  const dur = XMAS601.SNOWDUR || 4.2;
  if (!T0.has(cv)) T0.set(cv, performance.now());
  const t = Math.min((performance.now() - T0.get(cv)) / 1e3 % (dur + .8), dur);
  let kit = { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' };
  try { const tid = typeof lobbyTeam === 'function' && lobbyTeam(); if (tid && typeof lobbyKit === 'function') kit = lobbyKit(tid); } catch (e) {}
  const x = cv.getContext('2d'), kk = g, fx = 60, fy = cv.height - 12;
  x.imageSmoothingEnabled = false; g = x;
  try {
   x.setTransform(1, 0, 0, 1, 0, 0);
   x.fillStyle = '#7ec4ff'; x.fillRect(0, 0, cv.width, cv.height - 14);
   x.fillStyle = '#e9f1f7'; x.fillRect(0, cv.height - 14, cv.width, 14);
   XMAS601.drawSnow({ sx: fx, sy: fy, side: 0, actors: [{ kit: kit, pl: null }] }, t);
  } catch (e) { LOG.err++; } finally { x.setTransform(1, 0, 0, 1, 0, 0); g = kk; }
 }
 try {
  const mo = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) fixTiles(n.parentNode || n); });
  const go = () => { try { fixTiles(document.body); mo.observe(document.body, { childList: true, subtree: true }); } catch (e) { LOG.err++; } };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  const loop = () => { try { if (!Wn.__rl_no602cel) for (const cv of document.querySelectorAll('canvas.cprev602')) snowFrame(cv); } catch (e) { LOG.err++; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
 } catch (e) { LOG.err++; }

 /* 4. Johnny Tally's legacy pass tile: the pale gold legacy card background */
 try {
  const st = document.createElement('style');
  st.textContent = '#panel[data-scr="win601"] .bt17.lg23{background:linear-gradient(#f8e7a8,#e2c672);border-color:#d9b95c}' +
   '#panel[data-scr="win601"] .bt17.lg23 small,#panel[data-scr="win601"] .bt17.lg23 i{color:#3a2c08}#panel[data-scr="win601"] .bt17.lg23 em{color:#6e5414}';
  document.head.appendChild(st);
 } catch (e) { LOG.err++; }

 Wn.FIX602 = { LOG: LOG };
})();
