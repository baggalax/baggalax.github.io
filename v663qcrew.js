/* v663qcrew.js - BAGGA LAX 1.6.2 / 1.7 (Friday): CREW WORKS IN FRIENDLY QUICK GAMES (Charlie).
 * Was: the quick-game loadout (items17 myLoadout(..., 'match') + lobPay) leaves crew out on purpose, so a hired crew member
 *   (and the Yule Snatcher) did nothing in quick games, vs the CPU or a friend online; season, World Games and Locker League
 *   applied crew.
 * Now (add-on only, no game.js / items17 edits):
 *   - VS CPU: your one crew member (the lobby CREW slot, v604 rule) goes into your quick-game loadout and the CPU gets one
 *     member at the same rarity (v604's CPU rule; its role picked from the opponent team id, the same on every phone).
 *     Boosts use the game's own crew formula ((rarity + 1) x mul x f) and only count with ITEM EFFECTS on, exactly as crew
 *     boosts do in the other modes. If neither side has gear (no item loadout yet), the game's g17 loadout is created the
 *     same way gameStart builds it.
 *   - ONLINE FRIENDLY: your lobby payload (V17.lobPay) carries your crew member {role: rarity}, the same field season /
 *     Locker League payloads already use. Each phone builds both sides from the two payloads (items17 online path), so both
 *     agree. Locker League rooms are untouched (v600crew74 owns them).
 *   - The game's QUICK CREW switch (V232 crewOff: settings / the online room's choice) still turns crew off.
 *   - YULE SNATCHER: same rule as any crew - v662 runs after this and copies the opponent's crew in quick games too.
 *   - EFFECTS / crew descriptions: the boost lines say they count in quick games too (the trainer's injury effect is a
 *     season thing and is unchanged).
 * NEXT UPDATE (Charlie, approved): CREW OFF WITH ITEM EFFECTS OFF, in every mode.
 *   Was: a quick game with ITEM EFFECTS OFF still put your crew member into the loadout, and the special crew cards
 *     (Santa, Rudolph, Frost...) read g17.L crew directly, so a crew card could still act with effects off.
 *   Now: no quick-game crew with effects off, and any game whose g17.fx is false (season, World Games, Locker League,
 *     online: the same flag on both phones) starts with both crews emptied. Picking NO for ITEM EFFECTS (the QUICK GAME
 *     panel or the ITEM EFFECTS THIS GAME / SEASON / RUN? question) with a crew card equipped first shows
 *     ITEM EFFECTS OFF = NO CREW THIS GAME (CONTINUE / BACK), in the game's own popup style. Kill __rl_no663fxwarn
 * No ids, storage keys or new net fields. Kill switch: window.__rl_no663qcrew (read live).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.QCREW663 || !Wn.V17 || !V17.CREW_SLOTS) return;
 const LOG = { err: [], vsCpu: 0, built: 0, pay: 0, last: null };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 180)); };
 const off = () => !!(Wn.__rl_no663qcrew || Wn.__rl_v124gb);
 const SLOTS = () => V17.CREW_SLOTS.map(s => s[0]);
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 // the lobby CREW slot: first hired crew card you own (v604 / v650 rule)
 function myCrew() {
  const s = ST(); if (!s || !s.crew) return null;
  for (const k of SLOTS()) { const id = s.crew[k]; if (id && V17.BY[id] && (s.inv[id] | 0) > 0) return { slot: k, id: id, rar: Math.max(0, Math.min(2, V17.BY[id].rar | 0)) }; }
  return null;
 }
 const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
 function crewBoost(L, out) {   // items17 crewBoost
  const f = L.f || .25, c = L.crew || {}, k = (slot, mul) => c[slot] != null && isFinite(+c[slot]) ? (+c[slot] + 1) * mul * f : 0;
  const add = (s, v) => { if (v) out[s] = (out[s] || 0) + v; };
  add('spd', k('speed', 2)); add('str', k('strength', 2)); add('acc', k('oc', 1.5)); add('fin', k('oc', 1.5)); add('stk', k('oc', 1.5)); add('def', k('dc', 2)); add('fo', k('fo', 2)); add('sav', k('gk', 2));
  return out;
 }
 const isLL = G => !!(G && (G.meta && G.meta.ll15 || (Wn.RLNET && RLNET.st && RLNET.st.ll15)));
 const isOnline = G => !!(G && (G.online || G.meta && G.meta.online));
 const sz = id => { try { return typeof SZ_REG !== 'undefined' ? SZ_REG[id] : null; } catch (e) { return null; } };
 function crewOff(G) { try { return !!(Wn.V232 && V232.crewOff && V232.crewOff(G)); } catch (e) { return false; } }
 function rosterIds(tid) { try { return (T(tid).roster || []).filter(id => PP(id)); } catch (e) { return []; } }
 function apply(G) {
  if (off() || !G || G.mode !== 'quick' || G.tutorial || isOnline(G) || isLL(G) || crewOff(G)) return;
  const fxOn = ST() && ST().itemFx !== false;
  if (!fxOn || (G.g17 && G.g17.fx === false)) return;   // ITEM EFFECTS OFF = no crew
  const me = myCrew(); if (!me) return;
  if (sz(G.user) && !(sz(G.user).mine)) return;   // a CPU card team on your side: not your crew
  let X = G.g17;
  if (!X) {   // no item loadout at all yet: build it the way items17 gameStart does
   const ids = [rosterIds(G.user), rosterIds(G.opp)], side = {};
   ids.forEach((a, i) => a.forEach(pid => { side[pid] = i; }));
   X = G.g17 = { L: [null, null], gear: {}, side: side, cel: {}, breaks: [], saved: [], used: ids.map(a => a.slice()), night: !!G.night, fx: fxOn, on172: false, online: false, debris: [], ghosts: [], pend: [], ns: [], nb: 0, nd: 0, scN: (G.scorers || []).length, src: 'match' };
   LOG.built++;
  }
  const L = X.L, before = [L[0], L[1]].map(l => crewBoost({ f: l && l.f, crew: l && l.crew || {} }, {}));
  L[0] = Object.assign({ gear: {}, cel: {}, f: .25, who: 'you' }, L[0] || {}, { crew: { [me.slot]: me.rar } });
  if (!sz(G.opp) && (!L[1] || L[1].who === 'cpu')) {
   const sl = SLOTS(), slot = sl[hash('q663|' + G.opp) % sl.length];
   L[1] = Object.assign({ gear: {}, cel: {}, f: L[0].f || .25, who: 'cpu' }, L[1] || {}, { crew: { [slot]: me.rar } });
  }
  const after = [L[0], L[1]].map(l => crewBoost({ f: l && l.f, crew: l && l.crew || {} }, {}));
  if (X.fx !== false && fxOn) {
   try {
    const B = Object.assign({}, (typeof BOOST !== 'undefined' && BOOST) || {});
    for (let i = 0; i < 2; i++) {
     const ks = new Set(Object.keys(before[i]).concat(Object.keys(after[i]))); if (!ks.size) continue;
     for (const pid of (X.used && X.used[i]) || []) { const o = Object.assign({}, B[pid] || {}); for (const k of ks) { const v = (o[k] || 0) - (before[i][k] || 0) + (after[i][k] || 0); if (Math.abs(v) < 1e-9) delete o[k]; else o[k] = v; } if (Object.keys(o).length) B[pid] = o; else delete B[pid]; }
    }
    BOOST = B;
   } catch (e) { fail('boost', e); }
  }
  LOG.vsCpu++; LOG.last = JSON.stringify(L.map(l => l && l.crew));
  return true;
 }
 function hookStart() {
  if (typeof V17.gameStart !== 'function') return false; if (V17.gameStart.__x663) return true;
  const S0 = V17.gameStart;
  // the Yule Snatcher (v662) runs inside this wrapper; in a quick game his copy only has crew to look at once apply()
  // has added it, so it is run again here (only then - other modes are left exactly as before)
  const S1 = function (G) { const r = S0.apply(this, arguments); try { if (apply(G) && Wn.YULE662 && YULE662.snatch) YULE662.snatch(G); } catch (e) { fail('apply', e); } try { fxNoCrew(G); } catch (e) { fail('fxoff', e); } return r; };
  for (const q in S0) try { S1[q] = S0[q]; } catch (e) {} S1.__x663 = 1; V17.gameStart = S1;
  return true;
 }
 // online friendly: put your crew member into the lobby payload (Locker League rooms: v600crew74 decides, untouched)
 function llRoom() { try { const P = Wn.RK15LL && RK15LL.pvp; return !!(P && Wn.RLNET && RLNET.code === P.code); } catch (e) { return false; } }
 function hookPay() {
  if (typeof V17.lobPay !== 'function') return false; if (V17.lobPay.__x663) return true;
  const P0 = V17.lobPay;
  const P1 = function () {
   let r = P0.apply(this, arguments);
   try {
    if (!off() && !llRoom()) { const me = myCrew(); if (me && !(r && r.crew && r.crew.ys662)) { r = r ? Object.assign({}, r) : { gear: {}, crew: {}, cel: {}, f: .25 }; r.crew = Object.assign({}, r.crew || {}, { [me.slot]: me.rar }); LOG.pay++; } }   // the Snatcher's own slot: no value (v662 marker only)
   } catch (e) { fail('pay', e); }
   return r;
  };
  for (const q in P0) try { P1[q] = P0[q]; } catch (e) {} P1.__x663 = 1; V17.lobPay = P1; return true;
 }
 // EFFECTS + crew text: the boost lines now count in quick games too
 function hookText() {
  if (typeof V17.effectText !== 'function') return false; if (V17.effectText.__x663) return true;
  const E0 = V17.effectText;
  const E1 = function (it) {
   const s = E0.apply(this, arguments);
   try { if (!off() && it && it.crew && it.crew !== 'trainer' && typeof s === 'string' && /^\+/.test(s) && !/QUICK GAMES/.test(s)) { const mul = it.crew === 'oc' ? 1.5 : 2, q = Math.round((Math.max(0, Math.min(2, it.rar | 0)) + 1) * mul * .25 * 100) / 100; return s.replace(/YOUR WHOLE SEASON TEAM/, 'YOUR TEAM') + ' QUICK GAMES: +' + q + ' (ITEM EFFECTS ON).'; } } catch (e) {}
   return s;
  };
  for (const q in E0) try { E1[q] = E0[q]; } catch (e) {} E1.__x663 = 1; V17.effectText = E1; return true;
 }
 // ITEM EFFECTS OFF: both crews empty for the whole game (every mode; g17.fx is the game's own flag, the same on both phones)
 function fxNoCrew(G) {
  if (off() || !G || !G.g17 || G.g17.fx !== false || !Array.isArray(G.g17.L)) return;
  const L = G.g17.L; let n = 0;
  for (let i = 0; i < 2; i++) if (L[i] && L[i].crew && Object.keys(L[i].crew).length) { L[i] = Object.assign({}, L[i], { crew: {} }); n++; }
  if (n) LOG.fxOff = (LOG.fxOff | 0) + 1;
 }
 // the warning before ITEM EFFECTS goes OFF with a crew card equipped (v35 QUICK GAME panel NO, v333 question NO)
 const D = document, warnOff = () => off() || !!Wn.__rl_no663fxwarn;
 let pass = null;
 function warnBox(word, go) {
  if (D.getElementById('fx663')) return;
  const d = D.createElement('div'); d.id = 'fx663';
  d.style.cssText = 'position:fixed;inset:0;z-index:89;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.66);font:bold 11px/1.25 "Courier New",ui-monospace,monospace;text-transform:uppercase;color:#cfe;touch-action:manipulation;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box';
  const box = D.createElement('div'); box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-label', 'ITEM EFFECTS OFF = NO CREW THIS ' + word);
  box.style.cssText = 'background:#14222b;border-top:2px solid #ffcc33;box-shadow:0 3px 0 #000;padding:8px 12px 10px;max-width:92%;text-align:center;box-sizing:border-box';
  const h = D.createElement('div'); h.textContent = 'ITEM EFFECTS OFF = NO CREW THIS ' + word;
  h.style.cssText = 'color:#ffcc33;font-size:15px;text-shadow:2px 2px 0 #000;margin-bottom:8px';
  box.appendChild(h);
  const row = D.createElement('div'); row.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap';
  for (const [lab, id, yes] of [['CONTINUE', 'fx663c', true], ['BACK', 'fx663b', false]]) {
   const b = D.createElement('button'); b.type = 'button'; b.id = id; b.textContent = lab;
   b.style.cssText = 'font:inherit;font-size:13px;min-width:92px;min-height:44px;padding:8px 10px;border:0;box-shadow:0 2px 0 #000;' + (yes ? 'background:#ffd23a;color:#0b1a20' : 'background:#3a4a55;color:#cfe');
   b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); d.remove(); try { if (Wn.SFX && SFX.tap) SFX.tap(); } catch (e) {} LOG.warn = (LOG.warn || []).concat([yes ? 'c' : 'b']).slice(-10); if (yes) go(); });
   row.appendChild(b);
  }
  box.appendChild(row); d.appendChild(box); D.body.appendChild(d);
 }
 function fxNoTarget(t) {   // the NO button of an ITEM EFFECTS choice -> the word for the warning (null = not one)
  if (!t || !t.id) return null;
  if (t.id === 'qb35fxn') { const y = D.getElementById('qb35fxy'); return y && y.getAttribute('aria-pressed') === 'true' ? 'GAME' : null; }   // only a YES -> NO switch
  if (t.id === 'ask333n') { const a = D.getElementById('ask333'); if (!a || a.dataset.q !== 'fx') return null; try { if (Wn.V17 && V17.itemFx && !V17.itemFx()) return null; } catch (e) {} const tt = a.textContent || ''; return /THIS SEASON/.test(tt) ? 'SEASON' : /THIS RUN/.test(tt) ? 'RUN' : 'GAME'; }
  return null;
 }
 D.addEventListener('click', ev => {
  try {
   if (warnOff()) return;
   const t = ev.target && ev.target.closest ? ev.target.closest('button') : null, word = fxNoTarget(t);
   if (!word) return;
   if (pass === t) { pass = null; return; }   // CONTINUE: the game's own NO runs
   if (!myCrew()) return;                      // no crew card equipped: no warning
   ev.preventDefault(); ev.stopImmediatePropagation();
   warnBox(word, () => { pass = t; t.click(); });
  } catch (e) { fail('warn', e); }
 }, true);
 hookStart(); hookPay(); hookText();
 setInterval(() => { try { hookStart(); hookPay(); hookText(); } catch (e) {} }, 1000);
 Wn.QCREW663 = { LOG, apply, myCrew, crewBoost, fxNoCrew };
})();
