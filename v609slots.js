/* v609slots.js - BAGGA LAX 1.6 B9 (Friday): BADGE/PADS SLOT + MULTI-ITEM GEAR BOXES. Kill: window.__rl_no609slots (all).
 * Charlie: rename CHEST to BADGE/PADS (lobby gear boxes + locker room). Badges, rib pads, gloves and future pads all go there.
 *   One item per KIND, several kinds per box: BADGE/PADS = badge + rib pads + gloves, COLLAR = collar + throat guard
 *   (goalies), HELMET = helmet + visor. Never two of a kind (cleats + shoes = footwear = one). Box bans, goalie-only throat
 *   guards and card-team-only badges stay. The box shows every item in it; tapping it opens a picker with one labelled row
 *   per kind. AUTO BEST / ALL OFF cover every kind. Old saves migrate with nothing lost; online stays compatible.
 * Cause: the gear store keeps one item per slot key (e.chest). Badges and rib pads both used 'chest', so a badge and rib
 *   pads could never be worn together, and the CHEST box / tray only knew one item.
 * Fix:
 *   - Rib pads get their own key 'pads' (item.slot 'pads', ids unchanged); 'gloves' is reserved for glove items (none yet).
 *     Badges stay in 'chest' (v35 / honors25 / v600t10 badge logic keeps working). items17 SLOTS + the add-on slot lists
 *     (v581gear, v361, v332, v28) know the two new keys, so every copy / save / card / loadout path carries them.
 *   - Save migration (every gear store: season, quick team, world, match, card loadouts, career card): a rib pad found in
 *     'chest' moves to 'pads' (only if 'pads' is empty; nothing is ever deleted). Runs at load and every few seconds (cloud
 *     restores), cheap.
 *   - Online: the loadout message is the same object ({pid: {slot: id}}); new phones send 'pads', older phones ignore it (rib
 *     pads don't show on the player anyway). Rib pads arriving in 'chest' from an older phone are read as pads.
 *   - Boxes (items17 gearBox hook): HELMET / COLLAR / BADGE-PADS draw every equipped item, shrunk to fit (8 px = 2x icon,
 *     nearest-neighbour), label BADGE/PADS fitted to the box.
 *   - Picker (items17 drawTray hook, lobby + pregame GEAR + card screen): one labelled row per kind the player may wear
 *     (COLLARS / THROAT GUARDS ...), same tiles / colours / buttons as before; per-row < > pages, rows page with ^ v when
 *     more than fit. Tap = put on (replaces the same kind only); tap the worn one again = take it off.
 *   - AUTO BEST: after the normal pass (+ v605ab shoes / throat guards), every player gets the best owned rib pads (and the
 *     best helpful gloves) he can wear, best players first.
 * No item ids, rl_* keys or net message names change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.SLOTS609) return;
 const off = () => !!(Wn.__rl_no609slots || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, mig: 0, norm: 0, ab: 0, items: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 6) try { console.warn('v609slots', w, e); } catch (x) {} };
 const BY = id => (Wn.V17 && V17.BY && id) ? V17.BY[id] : null;
 const TILES = {
  helmet: [['helmet', 'HELMETS'], ['visor', 'VISORS'], ['shell', 'CHROME']],
  collar: [['collar', 'COLLARS'], ['throat', 'THROAT', 'GUARDS']],
  chest: [['chest', 'BADGES'], ['pads', 'RIB PADS'], ['gloves', 'GLOVES']]
 };
 const TILEOF = { visor: 'helmet', shell: 'helmet', throat: 'collar', pads: 'chest', gloves: 'chest' };
 const tile = s => TILEOF[s] || s;

 /* ---------- items: rib pads -> 'pads' (future gloves: item.glove609 or slot 'gloves') ---------- */
 const isPad = it => !!it && (it.rib601b4 != null || it.rib601 != null || it.pad609) && !it.b35 && !it.tew25;
 function items() {
  if (!Wn.V17 || !V17.I) return false;
  let n = 0;
  for (const it of V17.I) {
   if (!it || !it.slot) continue;
   if ((it.slot === 'chest') && isPad(it)) { it.slot = 'pads'; n++; }
   else if (it.slot === 'chest' && it.glove609) { it.slot = 'gloves'; n++; }
  }
  LOG.items += n;
  return !!(BY('chest_w601spare') && BY('chest_w601spare').slot === 'pads');
 }

 /* ---------- migration: a pads item in 'chest' moves to 'pads' ---------- */
 function fix(e) {
  if (!e || typeof e !== 'object') return false;
  const it = BY(e.chest);
  if (it && (it.slot === 'pads' || it.slot === 'gloves')) {
   if (!e[it.slot]) { e[it.slot] = e.chest; delete e.chest; return true; }
  }
  return false;
 }
 function migStore(st) { let n = 0; if (st && typeof st === 'object') for (const pid in st) if (fix(st[pid])) n++; return n; }
 function migrate() {
  if (off() || !Wn.V17 || !V17.ST) return 0;
  let n = 0, n28 = 0;
  try {
   const S = V17.ST();
   if (S) {
    n += migStore(S.equip) + migStore(S.mequip) + migStore(S.wequip);
    if (S.tequip && typeof S.tequip === 'object') for (const t in S.tequip) n += migStore(S.tequip[t]);
   }
   if (n) V17.save();
  } catch (e) { fail('mig17', e); }
  try { if (Wn.V28 && V28.cardStore) { n28 = migStore(V28.cardStore()); if (n28 && V28.save) V28.save(); } } catch (e) { fail('mig28', e); }
  try { if (Wn.V523 && V523.store) migStore(V523.store()); } catch (e) { fail('mig523', e); }
  LOG.mig += n + n28;
  return n + n28;
 }
 // a gear map read at game start (own or an older phone's): rib pads in 'chest' are pads
 function normGear(gear) {
  if (!gear || typeof gear !== 'object') return;
  for (const pid in gear) { const e = gear[pid]; if (e && typeof e === 'object' && fix(e)) LOG.norm++; }
 }
 try {
  if (Wn.V17 && typeof V17.gameStart === 'function') {
   const GS0 = V17.gameStart;
   V17.gameStart = function (G) {
    try { if (!off() && G && G.meta && G.meta.lob17) for (const L of G.meta.lob17) if (L && L.gear) normGear(L.gear); } catch (e) { fail('lob17', e); }
    const r = GS0.apply(this, arguments);
    try { if (!off() && G && G.g17 && G.g17.gear) normGear(G.g17.gear); } catch (e) { fail('gs', e); }
    return r;
   };
  }
 } catch (e) { fail('wrapGS', e); }

 /* ---------- drawing helpers ---------- */
 const RRv = () => { try { return RR; } catch (e) { return 5; } };
 function miniW(s, k) { const r = RRv(), cell = Math.max(1, Math.round((k || .65) * r)) / r; return s.length * 4 * cell - cell; }
 function fitK(s, w) { for (const k of [.65, .5, .4, .3]) if (miniW(s, k) <= w) return k; return .3; }
 const ownIds = (slot, e) => (TILES[slot] || []).map(([k]) => e && e[k]).filter(id => !!BY(id));

 // gear box: draw every item in a multi box. Returns null for single boxes (items17 draws them as before).
 function box(slot, x, y, w, h, e, H17) {
  if (off() || !TILES[slot]) return null;
  const ids = ownIds(slot, e), lab = slot === 'chest' ? 'BADGE/PADS' : slot.toUpperCase();
  const k = fitK(lab, w);
  if (!ids.length) return { any: false, top: 'rgba(255,255,255,.18)', k: k };
  const best = ids.map(BY).sort((a, b) => (b.rar | 0) - (a.rar | 0))[0];
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  try {
   if (ids.length === 1) { const s = Math.min(w - 2, h - 6); H17.drawIcon(ids[0], x + (w - s) / 2, y + 1, s); }
   else {
    const s = 8, room = w - 2 - s, step = Math.min(s + 1, room / (ids.length - 1)), tot = step * (ids.length - 1) + s, x0 = x + Math.round((w - tot) / 2), y0 = y + 2 + Math.max(0, Math.floor((h - 6 - s) / 2) - 1);
    ids.forEach((id, i) => H17.drawIcon(id, x0 + Math.round(i * step), y0, s));
   }
  } finally { g.imageSmoothingEnabled = sm; }
  return { any: true, top: H17.rarC(best), k: k };
 }

 /* ---------- the sectioned picker ---------- */
 function rowsFor(slot, pid, H17) {
  const out = [];
  for (const [k, l1, l2] of TILES[slot]) {
   const cat = V17.I.filter(it => it && it.slot === k);
   if (!cat.length) continue;
   const e = H17.eqOf(pid) || {};
   // the kind is shown when the rules let this player wear at least one item of it (or he wears one now)
   let ok = !!e[k];
   if (!ok) for (const it of cat) { let why = null; try { why = H17.canEquip(pid, it.id); } catch (er) { why = 'NOT GEAR'; } if (!why || /^NONE LEFT/.test(why)) { ok = true; break; } }
   if (!ok) continue;
   const ids = cat.filter(it => H17.has(it.id) || e[k] === it.id).filter(it => { let why = null; try { why = H17.canEquip(pid, it.id); } catch (er) { why = 'x'; } return !why || e[k] === it.id; }).map(it => it.id);
   out.push({ k: k, l1: l1, l2: l2 || '', ids: ids });
  }
  return out;
 }
 const TH = 30;
 function tray(T, L, pid, live, H17) {
  if (off() || !T || !TILES[T.slot]) return false;
  const nowT = (() => { try { return now(); } catch (e) { return performance.now() / 1e3; } })();
  const rows = rowsFor(T.slot, pid, H17), maxRows = 3;
  T.rp = Math.max(0, Math.min(T.rp | 0, Math.max(0, rows.length - maxRows)));
  const vis = rows.slice(T.rp, T.rp + maxRows), Hh = H;
  const th = Math.max(62, 13 + Math.max(1, vis.length) * TH + 2), y = Hh - th;
  rect(0, y, L, th, 'rgba(5,8,11,.94)');
  rect(0, y, L, 1, '#ffe14d');
  const nm = T.slot === 'chest' ? 'BADGE/PADS' : T.slot === 'helmet' ? 'HELMET' : 'COLLAR';
  text((nm + ' FOR ' + H17.lastName(PP(pid))).slice(0, 34), 4, y + 3, 1, '#ffe14d');
  textMini('DRAG ONTO THE BOX (OR TAP)', L - 50, y + 3, '#8fe3f0');
  T.items = [];
  const dr = H17.drag(), eq = H17.eqOf(pid) || {};
  if (!rows.length) text(T.slot === 'chest' ? 'NO BADGES OR PADS YET' : 'NONE YET - OPEN PACKS IN STRING SHOP', L / 2, y + 26, 1, '#aab3ba', 'center');
  const X0 = 36, cw = 24, gap = 2, right = L - 56, per = Math.max(1, Math.floor((right - X0 - 28 + gap) / (cw + gap)));
  T.pg = T.pg || {};
  vis.forEach((R, ri) => {
   const ry = y + 12 + ri * TH;
   if (ri) rect(4, ry - 1, right - 4, 1, 'rgba(255,255,255,.08)');
   const lc = eq[R.k] ? '#ffe14d' : '#c9d6d9';
   if (R.l2) { textMini(R.l1, 18, ry + 9, lc); textMini(R.l2, 18, ry + 16, lc); } else textMini(R.l1, 18, ry + 12, lc);
   const pages = Math.max(1, Math.ceil(R.ids.length / per));
   const pg = T.pg[R.k] = Math.max(0, Math.min(T.pg[R.k] | 0, pages - 1));
   if (!R.ids.length) textMini('NONE YET - OPEN PACKS IN STRING SHOP', X0 + 70, ry + 12, '#7f9aa6');
   R.ids.slice(pg * per, pg * per + per).forEach((id, i) => {
    const it = BY(id), x = X0 + i * (cw + gap), on = eq[R.k] === id;
    rect(x, ry, cw, 28, on ? '#3a3410' : '#14222c');
    rect(x, ry, cw, 2, H17.rarC(it));
    if (on) rect(x, ry + 26, cw, 2, '#ffe14d');
    if (!(dr && dr.id === id && dr.moved)) H17.drawIcon(id, x + 3, ry + 3, 18);
    const n = H17.freeCount(id) + (on ? 1 : 0);
    if (it.sec === 'tape' || it.b35 || ((V17.ST().inv || {})[id] || 0) > 1) textMini('x' + Math.max(0, n), x + cw / 2, ry + 21, '#cfe');
    T.items.push({ id: id, x: x, y: ry, w: cw, h: 28 });
    if (live) hit('TRAY ' + id, x, ry, cw, 28, () => {
     if (nowT < 0) return;
     try { if (now() < H17.swallow()) return; } catch (e) {}
     const cur = (H17.eqOf(pid) || {})[R.k];
     if (cur === id) H17.unequip(pid, R.k); else H17.equip(pid, id);
    }, (on ? 'TAKE OFF ' : 'EQUIP ') + it.n);
   });
   if (live && pages > 1) {
    if (Wn.__rl_no615pg) {
    H17.smallBtn('<', right - 27, ry + 8, 12, 12, () => { T.pg[R.k] = (pg + pages - 1) % pages; }, '#8fe3f0', live);
    H17.smallBtn('>', right - 13, ry + 8, 12, 12, () => { T.pg[R.k] = (pg + 1) % pages; }, '#8fe3f0', live);
    } else {   // B13 (Charlie: "next / prev sometimes doesn't move"): every row's < > had the SAME key ('<' / '>'), so the tap
     // layer kept one row's buttons and the other rows' arrows paged the wrong row. Own key per row; the page is read at tap
     // time (two quick taps = two pages), and both arrows wrap (last page > = first page). Kill: __rl_no615pg
     const pgGo = d => () => { const n = Math.max(1, Math.ceil(R.ids.length / per)); T.pg[R.k] = (((T.pg[R.k] | 0) + d) % n + n) % n; };
     H17.smallBtn('<', right - 27, ry + 8, 12, 12, null, '#8fe3f0', false); hit('TRAYPG ' + R.k + ' PREV', right - 29, ry + 6, 15, 16, pgGo(-1), 'PREVIOUS ' + R.l1);
     H17.smallBtn('>', right - 13, ry + 8, 12, 12, null, '#8fe3f0', false); hit('TRAYPG ' + R.k + ' NEXT', right - 14, ry + 6, 15, 16, pgGo(1), 'NEXT ' + R.l1);
    }
   }
  });
  if (live) {
   if (rows.length > maxRows) {
    H17.smallBtn('^', L - 52, y + 12, 21, 12, () => { T.rp = Math.max(0, (T.rp | 0) - 1); }, '#8fe3f0', live);
    H17.smallBtn('v', L - 27, y + 12, 21, 12, () => { T.rp = Math.min(rows.length - maxRows, (T.rp | 0) + 1); }, '#8fe3f0', live);
   }
   const subs = TILES[T.slot].map(s => s[0]), cur = subs.filter(s => eq[s]);
   if (cur.length) H17.smallBtn('TAKE OFF', L - 52, Hh - 30, 46, 11, () => { for (const s of subs) if ((H17.eqOf(pid) || {})[s]) H17.unequip(pid, s); }, '#ff9a8a', live);
   H17.smallBtn('CLOSE', L - 52, Hh - 16, 46, 11, () => { H17.close(); }, '#c9d6d9', live);
  }
  if (dr && dr.moved) H17.drawIcon(dr.id, dr.x - 10, dr.y - 10, 20);
  return true;
 }

 /* ---------- AUTO BEST: pads (+ helpful gloves) for every player ---------- */
 const P = pid => (typeof PLAYERS !== 'undefined' && PLAYERS[pid]) || null;
 const can = (pid, id) => { try { return !V17.canEquip(pid, id) && V17.freeCount(id) > 0; } catch (e) { return false; } };
 function val(G, it, pid) {
  let v = 0;
  if (it.rib601b4 != null) v += (+it.rib601b4 || 0) * 100;
  try { if (G && G.score) v += G.score(it.id, pid); } catch (e) {}
  return v;
 }
 function extra(G, L) {
  const S = V17.ST && V17.ST(); if (!S || !S.inv || !L || !L.ids) return 0;
  const owned = Object.keys(S.inv).filter(id => (S.inv[id] | 0) > 0).map(BY).filter(Boolean);
  let n = 0;
  const ids = L.ids.slice().sort((a, b) => ((P(b) || {}).ovr || 0) - ((P(a) || {}).ovr || 0));
  for (const k of ['pads', 'gloves']) {
   const list = owned.filter(it => it.slot === k);
   if (!list.length) continue;
   for (const pid of ids) {
    if (!P(pid)) continue;
    const e = V17.eqOf(pid) || {};
    const best = list.filter(it => val(G, it, pid) > 0 && (e[k] === it.id || can(pid, it.id))).sort((a, b) => val(G, b, pid) - val(G, a, pid) || (b.rar | 0) - (a.rar | 0))[0];
    if (!best || e[k] === best.id) continue;
    if (e[k] && BY(e[k]) && val(G, BY(e[k]), pid) >= val(G, best, pid)) continue;
    try { if (V17.equip(pid, best.id)) { n++; LOG.ab++; } } catch (er) { fail('ab', er); }
   }
  }
  if (n) try { V17.save(); } catch (e) {}
  return n;
 }
 let tries = 0;
 (function hookAB() {
  const G = Wn.V581G;
  if (!G || typeof G.autoBest !== 'function' || !G.autoBest.__ab605) { if (++tries < 60) setTimeout(hookAB, 500); else if (G && typeof G.autoBest === 'function') wrapAB(G); return; }
  wrapAB(G);
 })();
 function wrapAB(G) {
  if (G.autoBest.__ab609) return;
  const a0 = G.autoBest;
  const a1 = function (L) {
   const n = a0.apply(this, arguments);
   if (off() || n < 0) return n;
   try { return n + extra(G, L || (G.lobbyNow && G.lobbyNow())); } catch (e) { fail('autoBest', e); return n; }
  };
  a1.__ab609 = 1; a1.__ab605 = G.autoBest.__ab605;
  G.autoBest = a1;
 }

 Wn.SLOTS609 = {
  LOG: LOG, TILES: TILES, tile: s => off() ? (s === 'visor' ? 'helmet' : s) : tile(s), migrate: migrate, normGear: normGear,
  box: (...a) => { try { return box(...a); } catch (e) { fail('box', e); return null; } },
  tray: (...a) => { try { return tray(...a); } catch (e) { fail('tray', e); return false; } }
 };
 // boot: items first (rib pads come from v601winter), then the save
 let bt = 0;
 (function boot() {
  if (off()) return;
  let ok = false; try { ok = items(); } catch (e) { fail('items', e); }
  if (!ok && ++bt < 60) { setTimeout(boot, 250); return; }
  try { migrate(); } catch (e) { fail('boot', e); }
 })();
 setInterval(() => { try { if (!off()) { items(); migrate(); } } catch (e) { fail('tick', e); } }, 3000);
})();
