/* v705gift.js - BAGGA LAX 1.6.2 / 1.7 (Friday): NEW-PLAYER STARTER GIFTS AS COLLECT POP-UPS (Charlie's exact list).
 * Was (fresh save, first open): v598 opened the STARTER GIFT pack by itself on the menu (13 BASIC custom cards incl. a
 *  goalie) and slipped in 1 BASIC head coach card with only a toast; c30.js gave 2 more custom cards (1 common, 1 rare,
 *  "V30 GIFT") silently at boot; v691 queued the FREE MASCOT PACK (collect pop-up) before the tutorial even started.
 * Now, brand-new saves only (OB705 nw), after the main tutorial, one COLLECT pop-up at a time in the standard v27 queue:
 *  1 ROOKIE CARDS  - the v598 starter cards (13 = 12+ with a goalie: a valid card team; collect = the normal pack reveal)
 *  2 HEAD COACH    - one COMMON field coach card (v598's own picker, so the card team can be saved)
 *  3 MASCOT PACK   - v691's own pop-up (kept, never doubled; moved behind 1 + 2)
 *  4 BASIC PACK    - opened free with the normal pack animation
 *  5 STOCKING PACK - v610's stocking, opened free with the normal pack animation
 *  Removed for brand-new saves: v598's automatic gift reveal / coach toast (now pop-ups 1 + 2) and c30's 2 silent
 *  "V30 GIFT" custom cards (taken back on that first launch only, before the player ever sees them).
 * Once per player: NEW key rl_gift705own = { cards, coach, basic, stock, coachTid } (rl_*own: kept by v652keep, synced
 *  with the account). A player who already has the v598 gift (rl_gift598 / rlx_gift598) never gets 1 + 2 again.
 *  Existing players get nothing from this file. Kill: __rl_no705gift (this file), master __rl_no705new.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.GIFT705) return;
 const off = () => !!(Wn.__rl_no705gift || Wn.__rl_no705new || Wn.__rl_v124gb);
 const L = Wn.GIFT705 = { err: [], log: [], opened: [], ready: true };
 if (off()) return;
 const fail = (w, e) => { try { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); } catch (x) {} };
 const KEY = 'rl_gift705own';
 const st = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
 const put = o => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(st(), o, { v: 1 }))); } catch (e) {} try { if (Wn.acct23 && acct23.dirty) acct23.dirty(); } catch (e) {} };
 const isNew = () => !!(Wn.OB705 && OB705.isNew && OB705.isNew());
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const oldGift = () => { try { return !!(localStorage.getItem('rl_gift598') || localStorage.getItem('rlx_gift598')); } catch (e) { return true; } };
 const isNewNow = isNew();
 if (!isNewNow) { L.log.push('not new'); return; }
 L.ready = false;   // v705new holds the v27 queue until our pop-ups are queued + first (no mascot pack ahead of them)

 // v598's automatic reveal stays off for this save (our pop-up 1 opens it)
 if (!oldGift()) Wn.__rl_no598gift = true;
 // c30's silent 2-card "V30 GIFT" on this very first launch: take it back (nothing has shown it yet)
 try {
  const S0 = Wn.OB705.S;
  if (!S0.c30 && Wn.C30 && C30.LOG && Array.isArray(C30.LOG.gift) && C30.LOG.gift.length && Date.now() - (S0.t || 0) < 120000) {
   const g = C30.LOG.gift[0], ids = Array.isArray(g) ? g : g && (g.ids || g.got) || [];
   const S = V22.st(); let n = 0;
   for (const id of ids) { const pid = typeof id === 'string' ? id : id && id.id; if (pid && S.cards && S.cards[pid]) { delete S.cards[pid]; n++; } }
   if (n) { try { V22.save(); } catch (e) {} L.log.push('c30 gift back ' + n); }
   S0.c30 = 1; Wn.OB705.save();
  }
 } catch (e) { fail('c30', e); }

 const tileImg = id => { try { return V17.iconUrl(id); } catch (e) { return ''; } };
 const packImg = k => { try { return V17.packUrl(k); } catch (e) { return ''; } };
 const CL = {
  ob705cards: () => ({ id: 'ob705cards', head: 'ROOKIE CARDS!', sub: '13 ROOKIE CARDS - NAME THEM IN THE LOCKER ROOM. ENOUGH FOR A CARD TEAM.', col: '#7dff7a', groups: [{ tiles: [{ img: packImg('gift598'), n: 'STARTER GIFT', col: '#7dff7a' }] }] }),
  ob705coach: () => ({ id: 'ob705coach', head: 'HEAD COACH CARD!', sub: 'PUT HIM IN YOUR CARD TEAM\'S HEAD COACH SLOT.', col: '#ffcc33', groups: [{ tiles: [{ img: '', n: coachName(), col: '#ffcc33' }] }] }),
  ob705basic: () => ({ id: 'ob705basic', head: 'FREE BASIC PACK!', sub: 'TAP COLLECT TO OPEN', col: '#8fe3f0', groups: [{ tiles: [{ img: packImg('basic'), n: 'BASIC PACK', col: '#8fe3f0' }] }] }),
  ob705stock: () => ({ id: 'ob705stock', head: 'FREE STOCKING!', sub: 'TAP COLLECT TO OPEN', col: '#ff6a5a', groups: [{ tiles: [{ img: packImg('st610'), n: 'STOCKING PACK', col: '#ff6a5a' }] }] })
 };
 function coachName() { try { const t = st().coachTid; return t ? String(T(t).coach || T(t).name || 'HEAD COACH').toUpperCase() : 'HEAD COACH'; } catch (e) { return 'HEAD COACH'; } }
 const pend = {};
 const ORDER = ['ob705cards', 'ob705coach', 'mfp691', 'ob705basic', 'ob705stock'];
 const want = () => { const s = st(), w = []; if (!s.cards && !oldGift()) w.push('ob705cards'); if (!s.coach && (!oldGift() || s.cards)) w.push('ob705coach'); if (!s.basic) w.push('ob705basic'); if (!s.stock && Wn.V17 && V17.PACKS && V17.PACKS.st610) w.push('ob705stock'); return w; };
 function queueTick() {
  try {
   const T6 = Wn.TUT618; if (!T6 || !T6.S || !T6.S.main || T6.on) return;   // after the tutorial
   if (!Wn.V27 || !V27.queue || !V27.claims) return;
   if (!st().coachTid && !st().coach) { try { const c = WT598.coachPick(Math.random, 0); if (c && WT598.coachRar(c) === 0) put({ coachTid: c }); } catch (e) {} }
   const have = V27.claims().map(c => c && c.id);
   for (const id of want()) if (!have.includes(id) && !pend[id]) { if (V27.queue(CL[id]())) L.log.push('queued ' + id); }
   // order: rookie cards, coach, mascot pack, basic, stocking (others keep their place after ours)
   const a = V27.claims(), ours = a.filter(c => ORDER.includes(c.id)).sort((p, q) => ORDER.indexOf(p.id) - ORDER.indexOf(q.id)), rest = a.filter(c => !ORDER.includes(c.id));
   const b = ours.concat(rest); if (b.map(c => c.id).join() !== a.map(c => c.id).join() && !D.getElementById('c27')) { LS.set('v27claims', b); L.log.push('reordered'); }
   if (!L.ready) { const q = V27.claims().map(c => c.id), w = want(); if (w.every(id => q.includes(id) || pend[id])) { const firstOurs = q.findIndex(id => ORDER.includes(id)); if (firstOurs < 0 || ORDER.includes(q[firstOurs]) && q.slice(0, firstOurs).every(id => !ORDER.includes(id))) L.ready = true; } }
  } catch (e) { fail('queue', e); }
 }
 setInterval(queueTick, 900);
 // v691 opens its mascot pack only when no pop-up shows: hold the next pop-up until it has (one reveal at a time)
 setInterval(() => {
  try {
   const M = Wn.MFP691;
   const c27 = D.getElementById('c27'), wait = !off() && M && M.queued > M.opened && Wn.V27 && (!V27.claims().some(c => c && c.id === 'mfp691') || c27 && c27.dataset.id === 'mfp691');
   let m = D.querySelector('#tut26card[data-g705]');
   if (wait && !m) { m = D.createElement('div'); m.id = 'tut26card'; m.dataset.g705 = '1'; m.style.display = 'none'; D.body.appendChild(m); }
   else if (!wait && m) m.remove();
  } catch (e) { fail('mfp', e); }
 }, 150);

 function freePack(kind) {
  const s = V17.ST(); s.freePacks = s.freePacks || {}; s.freePacks[kind] = (s.freePacks[kind] | 0) + 1;
  const LO = Wn.LIVEOPS, so0 = LO && typeof LO.shopOn === 'function' ? LO.shopOn : null;
  if (so0) LO.shopOn = function () { return true; };
  let p = null; try { p = V17.buyPack(kind); } catch (e) { fail('buy ' + kind, e); } finally { if (so0) LO.shopOn = so0; }
  if (!p) { s.freePacks[kind] = Math.max(0, (s.freePacks[kind] | 0) - 1); return false; }
  screen = 'pack17'; try { panelDirty(); } catch (e) {} try { V17.save(); } catch (e) {}
  return true;
 }
 function giveCards() {
  const G = Wn.WT598; if (!G || !G.giveGift) return false;
  // v598 grants its coach inside giveGift: hold that back (pop-up 2 gives it) - giveCoach says 'not new' for that one call
  const V = Wn.V232, gc = V && V.giveCoach; let r = false;
  if (gc) V.giveCoach = function (tid, why) { if (why === 'STARTER GIFT') return 'held'; return gc.apply(this, arguments); };
  try { r = G.giveGift(); } finally { if (gc) V.giveCoach = gc; }
  return r;
 }
 function grant(id, n) {
  if (n > 40) return;
  const busy = (typeof game !== 'undefined' && game && !game.over) || SCR() !== 'menu';
  if (busy) return setTimeout(() => grant(id, n + 1), 250);
  let ok = false;
  try {
   if (id === 'ob705cards') { if (!st().cards) { put({ cards: Date.now() }); ok = giveCards(); if (!ok) put({ cards: 0 }); } }
   else if (id === 'ob705coach') { if (!st().coach) { put({ coach: Date.now() }); let t = st().coachTid; if (!t) { try { t = WT598.coachPick(Math.random, 0); } catch (e) {} } ok = !!(t && V232.giveCoach(t, 'STARTER GIFT', false)); if (!ok) put({ coach: 0 }); } }
   else if (id === 'ob705basic') { if (!st().basic) { put({ basic: Date.now() }); ok = freePack('basic'); if (!ok) put({ basic: 0 }); } }
   else if (id === 'ob705stock') { if (!st().stock) { put({ stock: Date.now() }); ok = freePack('st610'); if (!ok) put({ stock: 0 }); } }
  } catch (e) { fail('grant ' + id, e); }
  delete pend[id];
  if (ok) { const ms = () => { try { if (Wn.TUT26 && TUT26.catalog && TUT26.catalog()) TUT26.markSeen(); } catch (e) {} }; ms(); setTimeout(ms, 400); setTimeout(ms, 1500); }   // the gift pack itself is never 'NEW IN THE YARD SALE'
  L.opened.push(id + (ok ? '' : ' FAILED'));
 }
 D.addEventListener('click', ev => {
  try {
   const b = ev.target && ev.target.closest && ev.target.closest('#c27_ok'); if (!b) return;
   const d = D.getElementById('c27'); if (!d || !CL[d.dataset.id]) return;
   if (off()) return;
   const id = d.dataset.id; pend[id] = 1; setTimeout(() => grant(id, 0), 0);
  } catch (e) { fail('click', e); }
 }, true);
})();
