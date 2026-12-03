/* v602boxinj.js - BAGGA LAX 1.6 B5: BOX INJURIES + LOST TEETH (box games only; field injuries untouched).
 * Charlie: in box the common injuries are CONCUSSIONS, BROKEN RIBS and LOST TEETH; everything else stays rare.
 * HOW (offline only, same gate as the rib pads / neck shot: never online, ranked, Locker League, tutorial or practice):
 *  - Every big hit in a box game rolls once here (about 1 in 70 hits = a few a season, not every game; max 2 per team per
 *    game). The type: LOST TEETH 50 %, CONCUSSION 24 %, BROKEN RIBS 20 %, anything else 6 %.
 *  - LOST TEETH (new, minor): 1-2 white teeth pop out of the cage, arc with a spin, bounce on the floor and slide to a stop
 *    (cartoony, no blood, no red). "LOST TEETH - <NAME> PLAYS ON" (2 in 3) or he sits one shift (the game's own sub).
 *  - CONCUSSION: helmet logic as the game has it (V17.injMul = helmet protection); he is out for the game; in a season the
 *    game's own injury list (injAdd, 2-3 games, counts as a concussion).
 *  - BROKEN RIBS: v601ribs (rib pads still protect).
 *  - Other: the game's own season injury roll (season only).
 *  - The field hit-injury roll is skipped in box so the mix above holds.
 * No ids or net messages; no storage keys beyond the season injury list the game already saves. Kill switch: __rl_no602inj.
 * v634 (Charlie, kill __rl_no634inj = the B5 teeth rules above): LOST TEETH is more common and short.
 *  - On top of the roll above, every big hit rolls 1 in 25 for LOST TEETH only (concussion / ribs / other rates + caps
 *    unchanged). Max 3 LOST TEETH per team per game (both rolls together).
 *  - A lost-teeth player always comes off for 30 s of GAME CLOCK (pauses with the clock; overtime counts live play): the
 *    game's own sub takes his spot, "LOST TEETH - <NAME> - BACK IN 30s". At the first stoppage after the 30 s he goes back
 *    in for that sub ("<NAME> IS BACK"). No injury list entry, no season effect. If no sub can take his spot he plays on.
 *    Goalies are never rolled here (as before: they play on). Same offline gate.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXINJ602) return;
 const off = () => !!(Wn.__rl_no602inj || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const LOG = { err: 0, lastErr: null, rolls: 0, ev: [] };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v602inj', w, e); } catch (x) {} };
 const P_HIT = 1 / 70, MIX = [['teeth', .50], ['conc', .24], ['ribs', .20], ['other', .06]];
 const P_TEETH = 1 / 25, TEETH_MAX = 3, OUT_S = 30, on634 = () => !Wn.__rl_no634inj;
 function okGame(G) {
  if (!G || !G.box601 || G.tutorial || G.practice || G.over || G.online) return false;
  const m = G.meta || {}; return !(m.online || m.ll15 || m.ranked || m.rk15);
 }
 const nm = p => { try { return lastName(p.pl); } catch (e) { return (p.pl && p.pl.n) || 'HE'; } };
 const cue = (s, col) => { try { addFx('cue', 0, 0, { s: s, col: col, life: 1.8 }); } catch (e) {} };
 function sub(G, p) { const side = p.team === 'O' ? 0 : 1; let s = null; try { s = subFor(side, p.pl.id); } catch (e) {} if (s) try { p.pl = PP(s); } catch (e) {} p.stun = Math.max(p.stun || 0, .6); return s; }
 function pick() { let r = Math.random(); for (const [k, w] of MIX) { if ((r -= w) < 0) return k; } return 'teeth'; }

 /* ---------- teeth: world-space particles ---------- */
 const TEETH = [];
 function teeth(p) {
  const n = Math.random() < .5 ? 1 : 2, dir = p.fallDir || (Math.random() < .5 ? -1 : 1);
  for (let i = 0; i < n; i++) TEETH.push({ x: p.x + dir * 3, y: p.y - 14, z: 0, vx: dir * (20 + Math.random() * 10) + (i ? -6 * dir : 0), vz: 58 + Math.random() * 12, floor: p.y + 1 + i * 2, t: 0, spin: 0, b: 0 });
 }
 function teethTick(dt) {
  for (const q of TEETH) {
   q.t += dt;
   if (q.b < 3) {
    q.vz -= 260 * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.spin += dt * 14;
    const fy = q.y + (q.floor - q.y) * Math.min(1, q.t / .55);           // the arc drifts down to the floor line under it
    q.dy = fy - q.z;
    if (q.z <= 0 && q.t > .1) { q.z = 0; q.vz = -q.vz * .38; q.vx *= .7; q.b++; if (Math.abs(q.vz) < 12) q.b = 3; }
   } else { q.vx *= Math.pow(.02, dt); q.x += q.vx * dt; q.dy = q.floor; q.spin = Math.round(q.spin); }   // slide to a stop
  }
  for (let i = TEETH.length - 1; i >= 0; i--) if (TEETH[i].t > 3.2) TEETH.splice(i, 1);
 }
 function teethDraw() {
  for (const q of TEETH) {
   const a = q.t > 2.6 ? Math.max(0, 1 - (q.t - 2.6) / .6) : 1;
   g.save(); g.globalAlpha = a;
   const x = Math.round(q.x), y = Math.round(q.dy != null ? q.dy : q.y), fr = Math.floor(q.spin) % 4;
   if (q.b > 0) px(x, Math.round(q.floor) + 1, 'rgba(0,0,0,.25)');   // shadow once it is down
   if (fr === 0 || fr === 2) { rect(x - 1, y - 3, 4, 5, '#2a3036'); rect(x, y - 2, 2, 3, '#ffffff'); px(x + 1, y, '#d8dde2'); }
   else { rect(x - 2, y - 2, 5, 4, '#2a3036'); rect(x - 1, y - 1, 3, 2, '#ffffff'); px(x + 1, y, '#d8dde2'); }
   g.restore();
  }
 }

 /* ---------- the roll ---------- */
 function roll(G, kind, p, IR0, self, args) {
  const side = p.team === 'O' ? 0 : 1;
  G.inj602 = G.inj602 || [0, 0];
  if (G.inj602[side] >= 2) return false;
  LOG.rolls++;
  let k = G.force602 || (Math.random() < P_HIT ? pick() : null);
  G.force602 = null;
  let extra = false;
  if (on634()) {
   G.teeth634 = G.teeth634 || [0, 0];
   if (k === 'teeth' && G.teeth634[side] >= TEETH_MAX) k = null;   // the 3-a-game teeth cap (B5's 2-a-game cap below is untouched)
   if (!k && G.teeth634[side] < TEETH_MAX && (G.forceTeeth634 || Math.random() < P_TEETH)) { k = 'teeth'; extra = true; }
   G.forceTeeth634 = false;
  }
  if (!k) return false;
  if (!extra) G.inj602[side]++;
  LOG.ev.push({ t: +(G.t || 0).toFixed(1), k: k, pid: p.pl && p.pl.id });
  if (k === 'teeth' && on634()) {
   G.teeth634[side]++;
   teeth(p);
   try { addFx('txt', p.x, p.y - 30, { s: 'LOST TEETH!', col: '#ffffff', life: 1.2 }); } catch (e) {}
   const who = nm(p), pid = p.pl.id;
   setTimeout(() => { try { if (G0() !== G || G.over) return; if (!(p.pl && p.pl.id === pid)) return; const s = sub(G, p); if (s) { (G.out634 = G.out634 || []).push({ side, pid, sid: s, at: (G.clk634 || 0) + OUT_S, nm: who }); cue('LOST TEETH - ' + who + ' - BACK IN 30s', '#ffe14d'); } else cue('LOST TEETH - ' + who + ' PLAYS ON', '#ffe14d'); } catch (e) { fail('out', e); } }, 600);
   return true;
  }
  if (k === 'teeth') {
   teeth(p);
   try { addFx('txt', p.x, p.y - 30, { s: 'LOST TEETH!', col: '#ffffff', life: 1.2 }); } catch (e) {}
   if (Math.random() < 2 / 3) cue('LOST TEETH - ' + nm(p) + ' PLAYS ON', '#ffe14d');
   else { const who = nm(p); setTimeout(() => { try { if (G0() === G && !G.over) { sub(G, p); cue('LOST TEETH - ' + who + ' SITS A SHIFT', '#ffe14d'); } } catch (e) {} }, 600); }
   return true;
  }
  if (k === 'conc') {
   let mul = 1; try { if (Wn.V17 && G.g17 && V17.injMul) mul = V17.injMul(p); } catch (e) {}
   if (Math.random() > Math.min(1, mul)) { cue('HELMET TOOK IT - ' + nm(p) + ' IS OK', '#7dff7a'); return true; }
   const who = p.pl, w = nm(p);
   if (G.mode === 'season' && typeof season !== 'undefined' && season && typeof injAdd === 'function') {
    const gms = Math.random() < .5 ? 2 : 3;
    try { injAdd(season, side === 0 ? G.user : G.opp, who.id, { what: 'CONCUSSION', g: gms, sev: 'OUT ' + gms + ' GAMES' }, true); LS.set('season', season); } catch (e) { fail('injAdd', e); }
   }
   setTimeout(() => { try { if (G0() === G && !G.over) { sub(G, p); cue('CONCUSSION - ' + w + ' IS OUT', '#ffb14d'); } } catch (e) {} }, 500);
   return true;
  }
  // ribs (v601ribs, pads protect) and other (the game's own season roll): forced through the original chain
  if (k === 'ribs') {
   G.forceRib601 = true;
   const keep = G.injN ? G.injN.slice() : null; G.injN = [99, 99];   // the field roll stays out of it
   try { IR0.apply(self, args); } finally { if (keep) G.injN = keep; else delete G.injN; G.forceRib601 = false; }
   return true;
  }
  if (G.mode === 'season') { G.forceInj = true; try { return IR0.apply(self, args); } finally { G.forceInj = false; } }
  return false;
 }
 try {
  const IR0 = Wn.injuryRoll;
  if (typeof IR0 === 'function') Wn.injuryRoll = function (kind, p) {
   const G = G0();
   try {
    if (!off() && okGame(G) && (kind === 'hit' || kind === 'cpuHit') && p && p.pl && !p.gk && p.team !== 'G' && p.team !== 'G2') return roll(G, kind, p, IR0, this, arguments);
   } catch (e) { fail('roll', e); }
   return IR0.apply(this, arguments);
  };
 } catch (e) { fail('wrap', e); }
 try {
  const S0 = Wn.step;
  Wn.step = function (dt) { const G = G0(), c0 = G ? G.clock : null; const r = S0.apply(this, arguments); try { if (TEETH.length) teethTick(dt || 1 / 60); } catch (e) { fail('tick', e); } try { if (G && G.out634 && G.out634.length) backIn(G, c0, dt || 1 / 60); } catch (e) { fail('back', e); } return r; };
  const DP0 = Wn.drawPlayers;
  if (typeof DP0 === 'function') Wn.drawPlayers = function () { const r = DP0.apply(this, arguments); try { if (TEETH.length && G0() && G0().box601) teethDraw(); } catch (e) { fail('draw', e); } return r; };
 } catch (e) { fail('wrap2', e); }
 // v634: the game clock he sits out (G.clk634 = clock seconds played this game; overtime: live play), then back in at a stoppage
 function backIn(G, c0, dt) {
  const scr = (() => { try { return screen; } catch (e) { return ''; } })();
  if (G.ot) { if (scr === 'live' || scr === 'defense') G.clk634 = (G.clk634 || 0) + dt; }
  else if (typeof c0 === 'number' && typeof G.clock === 'number' && c0 > G.clock) G.clk634 = (G.clk634 || 0) + Math.min(1, c0 - G.clock);
  if (G.over || scr === 'live' || scr === 'defense') return;   // only at a stoppage / shift change
  for (let i = G.out634.length - 1; i >= 0; i--) {
   const o = G.out634[i]; if ((G.clk634 || 0) < o.at) continue;
   G.out634.splice(i, 1);
   const gone = id => (G.ejected || []).includes(id) || (G.concOut || []).includes(id);
   if (gone(o.pid) || gone(o.sid)) continue;
   let back = null; try { back = subFor(o.side, o.sid, false, o.pid); } catch (e) { fail('subFor', e); }
   if (back === o.pid) { LOG.ev.push({ t: +(G.t || 0).toFixed(1), k: 'back', pid: o.pid }); cue(o.nm + ' IS BACK', '#7dff7a'); }
  }
 }
 Wn.BOXINJ602 = { LOG: LOG, TEETH: TEETH, teeth: teeth, MIX: MIX, P_HIT: P_HIT, P_TEETH: P_TEETH, TEETH_MAX: TEETH_MAX };
})();
