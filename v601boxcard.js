/* v601boxcard.js - BAGGA LAX 1.6 B2: BOX CARDS STAY IN BOX (Charlie: "box cards only in box for now").
 * Bug: box player cards (Winter Pass BOX PLAYER PACKS, ids BX***-n) were ordinary V22 cards, so once the box rosters were
 *      built they showed up in Quick Play / online lineups (subExtra), autofill + card teams (ownedIds / okSub), the
 *      Locker League team push, and were mixed into the COMMON / RARE / LEGENDARY rows of the CARDS page.
 * Cause: V22 has no notion of a box card; every pool reads the same owned list.
 * Fix:  BOX_CARDS_FIELD_OK = false (window.BOX_CARDS_FIELD_OK = true lets them back into field play later).
 *  - outside a box context (box lobby, or a running box game / its timeout lineup) box cards are lifted out of every
 *    lineup / pool API: V22.ownedIds, subExtra, okSub, lobbyLineup; field + online games strip any box card a saved
 *    lineup still holds (V22.fixGame) and refill the slot from the roster.
 *  - CARDS page: FIELD header on top (the usual rows, box cards lifted out), then a BOX section with its own header.
 *  - box card popups / pack text say BOX LAX ONLY.
 * The save is never changed (cards stay owned; they are only hidden from field pools). No ids / keys / net messages touched.
 * Kill switch: window.__rl_no601bc = true (everything exactly as before this file).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601bc_loaded) return;
 Wn.__rl_v601bc_loaded = 1;
 if (Wn.BOX_CARDS_FIELD_OK === undefined) Wn.BOX_CARDS_FIELD_OK = false;
 const off = () => !!(Wn.__rl_no601bc || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, stripped: 0, hid: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v601boxcard', w, e); } catch (x) {} };
 const RX = /^BX[A-Z]{3}-\d+$/;
 const isBoxCard = id => { if (!id) return false; if (RX.test(String(id))) return true; try { const p = PP(id); return !!(p && p.box601); } catch (e) { return false; } };
 const isBoxTeam = tid => /^BX[A-Z]{3}$/.test(String(tid || ''));
 const scr = () => { try { return typeof screen !== 'undefined' ? screen : ''; } catch (e) { return ''; } };
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 const boxGame = G => !!(G && (G.box601 || G.meta && G.meta.box601 || isBoxTeam(G.user)));
 // box context = the box lobby, or a box game that is on screen (incl. its timeout lineup). A finished box game left in
 // `game` never counts once you are back on a menu / a field lineup.
 function boxCtx() {
  try {
   if (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) return true;
   const s = scr(), G = G0();
   if (!boxGame(G)) return false;
   if (s === 'lineup') return typeof PS !== 'undefined' && PS.luBack === 'timeout';
   return ['game', 'timeout', 'penalty', 'playbook', 'scene', 'coachPick'].includes(s);
  } catch (e) { return false; }
 }
 const hide = () => !off() && !Wn.BOX_CARDS_FIELD_OK && !boxCtx();
 const cardsObj = () => { try { const S = V22.st(); return S && S.cards; } catch (e) { return null; } };
 // run fn with the box cards lifted out of the in-memory save, then put them back exactly (save never written here)
 function without(fn, self, args) {
  const c = cardsObj(), stash = {};
  if (c) for (const k of Object.keys(c)) if (isBoxCard(k)) { stash[k] = c[k]; delete c[k]; }
  try { return fn.apply(self, args); } finally { if (c) for (const k in stash) c[k] = stash[k]; }
 }
 const ownedBox = () => { const c = cardsObj(); return c ? Object.keys(c).filter(isBoxCard) : []; };
 function wrap(name, mk) {
  if (!Wn.V22 || typeof V22[name] !== 'function' || V22[name].__bc601) return;
  const f0 = V22[name], f1 = mk(f0);
  for (const k of Object.keys(f0)) { try { f1[k] = f0[k]; } catch (e) {} }
  f1.__bc601 = 1; V22[name] = f1;
 }
 function install() {
  if (!Wn.V22) return;
  wrap('ownedIds', f0 => function () { const r = f0.apply(this, arguments); try { if (hide() && Array.isArray(r)) { const o = r.filter(id => !isBoxCard(id)); LOG.hid += r.length - o.length; return o; } } catch (e) { fail('ids', e); } return r; });
  wrap('okSub', f0 => function (id) { try { if (hide() && isBoxCard(id)) return false; } catch (e) {} return f0.apply(this, arguments); });
  for (const n of ['subExtra', 'lobbyLineup']) wrap(n, f0 => function () {
   let r = hide() ? without(f0, this, arguments) : f0.apply(this, arguments);
   try { if (n === 'subExtra' && hide() && Array.isArray(r)) r = r.filter(id => !isBoxCard(id)); } catch (e) {}
   return r;
  });
  // field / online / world games: a box card still in a saved lineup comes out, the roster fills the slot
  wrap('fixGame', f0 => function (G) {
   const r = f0.apply(this, arguments);
   try {
    if (!off() && !Wn.BOX_CARDS_FIELD_OK && G && G.lu && !boxGame(G)) {
     for (let i = 0; i < 2; i++) {
      if (!G.lu[i]) continue;
      const ros = teamRosterIds(i ? G.opp : G.user, G.src);
      const has = JSON.stringify(G.lu[i]).match(/"BX[A-Z]{3}-\d+"/);
      if (has) { G.lu[i] = V22.strip(G.lu[i], ros, isBoxCard); LOG.stripped++; }
     }
    }
   } catch (e) { fail('fix', e); }
   return r;
  });
  // CARDS page: FIELD on top (box cards lifted out of the rarity rows), then the BOX section
  wrap('playersHtml', f0 => function () {
   if (off()) return f0.apply(this, arguments);
   const h = without(f0, this, arguments);
   try {
    const ids = ownedBox().filter(id => { try { return !!PP(id); } catch (e) { return false; } })
     .sort((a, b) => PP(b).ovr - PP(a).ovr || (PP(a).n < PP(b).n ? -1 : 1));
    let body = '';
    for (const id of ids) { try { body += V22.cardHtml22(id); } catch (e) { fail('card', e); } }
    const big = (t, col) => '<div class="sec17 bc601"><div class="sh17" style="color:' + col + ';font-size:1.15em;letter-spacing:.08em">' + t + '</div></div>';
    return big('FIELD', '#7dff7a') + h + big('BOX', '#ff4f5e') +
     '<div class="sec17 row22"><div class="sh17" style="color:#ff4f5e">BOX PLAYERS <span>' + ids.length + ' OWNED</span></div><div class="grid17">' +
     (body || '<div class="note">NONE YET - BOX PLAYER PACKS FROM THE WINTER PASS LAND HERE. BOX CARDS PLAY IN BOX LAX ONLY.</div>') + '</div></div>';
   } catch (e) { fail('page', e); return h; }
  });
  wrap('popHtml', f0 => function () {
   const h = f0.apply(this, arguments);
   try { if (!off() && !Wn.BOX_CARDS_FIELD_OK && isBoxCard(V22.pop) && typeof h === 'string' && V22.CARDLINE) return h.split(V22.CARDLINE).join('BOX CARD: HE PLAYS IN BOX LAX GAMES ONLY.'); } catch (e) {}
   return h;
  });
 }
 // the BOX PLAYER CARD item text from the packs
 function fixText() {
  try {
   if (off() || Wn.BOX_CARDS_FIELD_OK || !Wn.V17 || !V17.BY) return;
   for (const k in V17.BY) { const it = V17.BY[k]; if (it && it.box601 && typeof it.d === 'string' && /QUICK PLAY \+ ONLINE/.test(it.d)) it.d = it.d.replace('SUB HIM ONTO YOUR TEAM IN QUICK PLAY + ONLINE.', 'HE PLAYS IN BOX LAX GAMES ONLY.'); }
  } catch (e) { fail('txt', e); }
 }
 try { install(); } catch (e) { fail('install', e); }
 // other add-ons re-wrap V22 on timers; keep ours outermost for a while, and keep the pack text right
 let n = 0;
 const iv = setInterval(() => { n++; try { install(); fixText(); } catch (e) {} if (n > 30) clearInterval(iv); }, 1000);
 try { if (Wn.V38P && V38P.open && !V38P.open.__bc601) { const O0 = V38P.open; V38P.open = function () { const r = O0.apply(this, arguments); fixText(); return r; }; V38P.open.__bc601 = 1; } } catch (e) {}
 Wn.BOXCARD601 = { LOG: LOG, isBoxCard: isBoxCard, boxCtx: boxCtx, hide: hide };
})();
