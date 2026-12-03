/* v631gfix12.js - BAGGA LAX 1.6 B30 (Friday): FIELD HELMET HOLE UNDER THE STICK (stickless draws). Load after v631gfix11.js.
 * Bug (Charlie): the right side of a field player's helmet, under the stick head, was missing (background showed through).
 * Cause: in the field front / back / diagonal frames (d8S / d8N / d8SE / d8NE idle, run, cradle; _R and _L) the stick head
 *  sits on the helmet's edge outline for 3 rows. Drawn with the frame's own stick that is right, but the stickless draws
 *  (dodges: draw12ns / V17.draw12nsGear, players without a stick: V17.drawP nostick) blank every stick cell, so those
 *  3 edge cells came out empty.
 * Fix (kill __rl_no631hf, read live): only for those stickless draws, the frame is swapped for a variant ('~hf631') in which
 *  each empty-to-be edge cell that has a helmet cell as its mirror twin (helmets are symmetric) gets that helmet cell. Core
 *  frames are not edited; the draws with a stick (in-frame) are untouched, so the stick still covers the helmet there.
 * 2) Box roster note: TEAMS + RATINGS on a box team no longer says "POLES (D/LSM) CARRY LONG STICKS" (kill __rl_no631pole).
 *  Raw no-gear dodges go through the game's own gear path for that one call (empty item set, as v631gfix8 does).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X631G12 || Wn.__rl_no631 || typeof RL12 === 'undefined' || !RL12.FR || !Wn.V17) return;
 const L = Wn.X631G12 = { made: 0, fills: 0, forced: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = () => !!(Wn.__rl_no631hf || Wn.__rl_no631);
 const PAT = /^d8(S|N|SE|NE)_(idle|run\d|cr\d|pidle|prun\d)_[RL]$/, STK = /[MmnXY]/, HL = /[oHhw]/;
 const MISS = new Set();
 function fillName(name) {
  if (typeof name !== 'string' || name.indexOf('~hf631') >= 0 || !PAT.test(name.split('~')[0])) return name;
  const v = name + '~hf631';
  if (RL12.FR[v]) return v;
  if (MISS.has(name)) return name;
  const f = RL12.FR[name]; if (!f || !Array.isArray(f[3])) return name;
  const R = f[3].map(r => r.split(''));
  let ch = R.findIndex(r => r.indexOf('C') >= 0); if (ch < 0) ch = Math.min(R.length, 10);
  let top = -1; for (let y = 0; y < ch; y++) if (R[y].some(c => HL.test(c))) { top = y; break; }
  let n = 0;
  if (top >= 0) {
   const xs = []; R[top].forEach((c, x) => { if (HL.test(c)) xs.push(x); });
   const c2 = Math.min(...xs) + Math.max(...xs), add = [];
   for (let y = top; y < ch; y++) for (let x = 0; x < R[y].length; x++) {
    const c = R[y][x]; if (!HL.test(c)) continue;
    const mx = c2 - x; if (mx === x || mx < 0 || mx >= R[y].length) continue;
    const inr = R[y][mx + (mx > x ? -1 : 1)];   // the cell next to it, toward the head, must be head (no floating pixel)
    if (STK.test(R[y][mx]) && inr && inr !== '.' && !STK.test(inr)) add.push([mx, y, c === 'w' ? 'H' : c]);
   }
   for (const [x, y, c] of add) { R[y][x] = c; n++; }
  }
  if (!n) { MISS.add(name); return name; }
  RL12.FR[v] = [f[0], f[1], f[2], R.map(r => r.join(''))];
  L.made++; L.fills += n;
  return v;
 }
 // 1) the gear bakes that blank the stick
 try {
  const G0 = V17.draw12nsGear;
  if (typeof G0 === 'function') V17.draw12nsGear = function (name) {
   try { if (!off()) { const v = fillName(name); if (v !== name) { const a = Array.prototype.slice.call(arguments); a[0] = v; return G0.apply(this, a); } } } catch (e) { fail('nsg', e); }
   return G0.apply(this, arguments);
  };
  const P0 = V17.drawP;
  if (typeof P0 === 'function') V17.drawP = function (gx, n, p) {
   try { if (!off() && p && p.ns17) { const v = fillName(n); if (v !== n) { const a = Array.prototype.slice.call(arguments); a[1] = v; return P0.apply(this, a); } } } catch (e) { fail('dp', e); }
   return P0.apply(this, arguments);
  };
 } catch (e) { fail('wrapV17', e); }
 // 2) a raw no-gear stickless draw (draw12ns raster): take the gear path for that one call (empty item set) so 1) applies
 try {
  const N0 = Wn.draw12ns;
  if (typeof N0 === 'function') Wn.draw12ns = function (name) {
   const p = Wn.__v17p, G = (() => { try { return game; } catch (e) { return null; } })();
   if (off() || typeof name !== 'string' || !PAT.test(name.split('~')[0]) || !p || !p.pl || !G || G.box601 || !V17.heroGear) return N0.apply(this, arguments);
   const pid = p.pl.id; let made = null, had = null;
   try {
    if (!G.g17) { made = { gear: {} }; G.g17 = made; }
    if (!G.g17.gear) G.g17.gear = {};
    if (!G.g17.gear[pid]) { had = G.g17; G.g17.gear[pid] = {}; L.forced++; }
   } catch (e) {}
   try { return N0.apply(this, arguments); }
   finally { try { if (had) delete had.gear[pid]; if (made && G.g17 === made) G.g17 = null; } catch (e) {} }
  };
 } catch (e) { fail('wrapNS', e); }
 // 3) TEAMS + RATINGS roster of a BOX team: the "POLES (D/LSM) CARRY LONG STICKS" note is a field rule (box has no long
 //    poles) -> left out on box rosters (box team / box card team). Field rosters unchanged. Kill __rl_no631pole.
 try {
  if (typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER && typeof PANEL_RENDER.roster === 'function') {
   const R0 = PANEL_RENDER.roster;
   PANEL_RENDER.roster = function () {
    const h = R0.apply(this, arguments);
    try {
     if (Wn.__rl_no631pole || Wn.__rl_no631 || typeof h !== 'string' || typeof PS === 'undefined' || !PS || !PS.rosterTeam) return h;
     const id = String(PS.rosterTeam), t = typeof T === 'function' ? T(id) : null;
     if (/^SZ0X/.test(id) || (t && t.id === id && t.box601)) return h.replace('  -  POLES (D/LSM) CARRY LONG STICKS', '');
    } catch (e) { fail('pole', e); }
    return h;
   };
  }
 } catch (e) { fail('wrapRoster', e); }
 L.fillName = fillName;
})();
