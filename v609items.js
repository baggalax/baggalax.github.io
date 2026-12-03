/* v609items.js - BAGGA LAX 1.6 B9 (Friday): ITEM MATRIX FIXES. Kill: window.__rl_no609items (all) + per part.
 * A) GLOW STICK HEAD (__rl_no609itemsglow). Bug (Charlie, box lobby): the glow-stick head is a big blurry purple blob next
 *    to the helmet. Cause: v590stick paints the head's glow ring see-through (rgba .62) on top of the baked see-through
 *    stick glow (.4), so on the big hero sprite the head sits in a soft, stacked, two-tone cloud. Fix: the head ring is one
 *    crisp half-pixel ring in a solid, lighter shade of the glow colour (no see-through layers), the same on every
 *    head size (lobby hero, cards, game). Shaft glow unchanged.
 * B) CAREER CARD GEAR (__rl_no609itemscar). Bug: in the CAREER lobby, items can't be added to the career card.
 *    Cause: the career lobby (v609flow) shows your career player CAR459-ME as the hero, and its gear boxes write to the
 *    season gear store (ST.equip), which drops non-roster players and which career games never read. Career games and
 *    the locker's ADD ITEMS screen use the career card's own loadout (v28 card store, key CAR459-L-<career id>, kept in
 *    rl_cc523 by v523career). Fix: in the career lobby the gear boxes use that card loadout (the v28 'card28' store) for
 *    CAR459-ME (an alias of the live career card id, not saved, not counted twice), so the boxes, the hero, the locker
 *    card, the career card screen and career games all show the same items, and they save with the career.
 *    Items put on CAR459-ME in the season store during B9 testing move onto the career card once (nothing lost).
 * C) SANTA HAT on field players in game: verified drawing (quick game, every direction, near + far players). The device
 *    report came from the B7/B8 gear store bug fixed in v609gear.js (lobby equips never reached the game); no change here.
 * D) BOX GOALIE OUT OF HIS CREASE (__rl_no609itemsbxgk): Santa hat + box shoes vanished when he stood / ran outside the
 *    crease (v602boxgk swapped the frame after the hat / shoe variants were chosen). The variants are re-applied.
 * No ids, rl_* keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.ITEMS609) return;
 const off = p => !!(Wn.__rl_no609items || Wn.__rl_v124gb || (p && Wn['__rl_no609items' + p]));
 const LOG = { err: 0, lastErr: null, car: 0, carMove: 0, glow: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 6) try { console.warn('v609items', w, e); } catch (x) {} };
 Wn.ITEMS609 = { LOG: LOG };

 /* ---------- A) tight glow ring colour ---------- */
 const GC = new Map();
 Wn.GLOW609 = function (glow) {
  if (off('glow') || !glow) return null;
  let c = GC.get(glow); if (c !== undefined) return c;
  const m = String(glow).match(/[\d.]+/g);
  if (m && m.length >= 3) { const L = v => Math.round(+v + (255 - +v) * .45); c = 'rgb(' + L(m[0]) + ',' + L(m[1]) + ',' + L(m[2]) + ')'; }
  else c = null;
  GC.set(glow, c); LOG.glow++;
  return c;
 };

 /* ---------- B) career card gear in the career lobby ---------- */
 const ME = () => (Wn.CAR459 && CAR459.ME) || 'CAR459-ME';
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const lid = () => { try { return Wn.V523 && V523.on && V523.on() && V523.liveId ? V523.liveId() : null; } catch (e) { return null; } };
 const store = () => { try { return Wn.V28 && V28.cardStore && V28.on && V28.on('loadout') ? V28.cardStore() : null; } catch (e) { return null; } };
 function carScene() {
  try {
   if (off('car') || scr() !== 'menu' || !Wn.LOBBY609 || !LOBBY609.S || LOBBY609.S.mode !== 'car' || LOBBY609.S.list) return false;
   if (!lid() || !store()) return false;
   const st = lobbyState(); return !!st && st.pid === ME();
  } catch (e) { return false; }
 }
 // CAR459-ME in the card store = the live career card's loadout (not enumerable: never saved, never counted twice)
 function alias() {
  const S = store(); if (!S) return false;
  const d = Object.getOwnPropertyDescriptor(S, ME());
  if (d && d.get && d.get.__c609) return true;
  if (d && !d.get) { if (d.value && typeof d.value === 'object' && Object.keys(d.value).length) moveIn(d.value); try { delete S[ME()]; } catch (e) {} }
  const get = function () { const id = lid(); return id ? S[id] : undefined; }; get.__c609 = 1;
  Object.defineProperty(S, ME(), { configurable: true, enumerable: false, get: get, set: function (v) { const id = lid(); if (id) S[id] = v; } });
  return true;
 }
 function moveIn(e) {
  const S = store(), id = lid(); if (!S || !id || !e || typeof e !== 'object') return;
  const cur = S[id] && typeof S[id] === 'object' ? S[id] : {};
  let n = 0; for (const k in e) if (e[k] && !cur[k]) { cur[k] = e[k]; n++; }
  if (n) { S[id] = cur; LOG.carMove += n; try { V28.save(); } catch (er) {} }
 }
 // B9 test equips that went to the season store
 function rescue() {
  try {
   const ST = V17.ST(), e = ST && ST.equip && ST.equip[ME()];
   if (!e || typeof e !== 'object' || !lid() || !store()) return;
   moveIn(e); delete ST.equip[ME()]; V17.save();
  } catch (er) { fail('rescue', er); }
 }
 let lastJ = null;
 function saveTick() {
  const S = store(), id = lid(); if (!S || !id) return;
  const j = JSON.stringify(S[id] || null);
  if (lastJ !== null && j !== lastJ) { try { V28.save(); } catch (e) {} LOG.car++; }
  lastJ = j;
 }
 try {
  const DH0 = Wn.V17 && V17.drawHome;
  if (typeof DH0 === 'function') V17.drawHome = function (L, modal, o) {
   try { if (o && o.gearOnly && carScene() && alias()) o = Object.assign({}, o, { kind: 'card28' }); } catch (e) { fail('dh', e); }
   return DH0.call(this, L, modal, o);
  };
 } catch (e) { fail('wrapDH', e); }
 // the career lobby hero reads his look through V28.cardGear (heroGear merges card gear): CAR459-ME = the career card
 try {
  const CG0 = Wn.V28 && V28.cardGear;
  if (typeof CG0 === 'function') V28.cardGear = function (pid) {
   try {
    if (!off('car') && pid === ME() && scr() === 'menu' && Wn.LOBBY609 && LOBBY609.S && LOBBY609.S.mode === 'car') {
     const S = store(), id = lid(), e = S && id ? S[id] : null;
     return e && typeof e === 'object' && Object.keys(e).length ? e : null;
    }
   } catch (e) { fail('cg', e); }
   return CG0.apply(this, arguments);
  };
 } catch (e) { fail('wrapCG', e); }
 /* ---------- D) box goalie out of his crease keeps his gear look (__rl_no609itemsbxgk) ----------
  * Bug (item matrix, in game): a BOX GOALIE standing or running outside his crease lost the Santa hat and his box shoes.
  * Cause: v602boxgk swaps the frame for its out-of-crease stand / run frame AFTER the hat (v601winter) and shoe / stick
  * (v601var) variants were chosen, so the plain frame was drawn. Fix: the same two variant builders run on the new frame. */
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) {
   let n = F0.apply(this, arguments);
   try {
    if (!off('bxgk') && typeof n === 'string' && /^bxgoalie_(stand_side|run[01])/.test(n) && p && p.pl && Wn.V17 && V17.gearOfP) {
     const gr = V17.gearOfP(p.pl, p._kit);
     if (gr) {
      if (Wn.VAR601 && VAR601.variant && n.indexOf('~v:') < 0) n = VAR601.variant(n, gr) || n;
      const h = gr.helmet && V17.BY[gr.helmet];
      if (h && h.hat601 && n.indexOf('~h') < 0 && Wn.WINTER601 && WINTER601.variant) n = WINTER601.variant(n, true, '') || n;
      LOG.bxgk = (LOG.bxgk || 0) + 1;
     }
    }
   } catch (e) { fail('bxgk', e); }
   return n;
  };
 } catch (e) { fail('wrapF12', e); }
 setInterval(() => { try { if (!off('car') && lid() && store()) { alias(); rescue(); saveTick(); } } catch (e) { fail('tick', e); } }, 700);
})();
