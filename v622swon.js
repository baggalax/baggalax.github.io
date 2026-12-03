/* v622swon.js - BAGGA LAX 1.6 B22 (Friday): UGLY SWEATER IN LOCKER LEAGUE ONLINE MATCHES
 * Bug (Charlie, iPhone): the Ugly Sweater still did not work online (B15 v617ll).
 * Cause: v617 makes V446.wears(tid) answer true only for "my team" = the room's lobby state team (st.hteam / st.gteam).
 *  A Locker League match against a player sends its team + uniform payload ONCE, in the same patch that first puts the team
 *  in the room (v590ll flow74 / its lost-patch re-send): at that moment st[me+'team'] is still empty, so wears() = false,
 *  no rk15fit 'sweater' is sent and the other phone draws the team uniform. (v590b's room sync that would fix it later skips
 *  Locker League rooms.) The B15 test used a plain friend room, where the team is already in the state.
 *  Also in the Locker League LOBBY the hero never showed it: v612 draws the sweater only where UNI21.canEdit(0) (false on
 *  gear17), and the LL default ranked uni (your tier's kit, no saved choice) sat on the team, which blocks the sweater.
 * Fix (kill __rl_no622swon, read live): with the sweater on, in the Locker League (its lobby, its paired room, its match vs a
 *  player or a bot) your LL team (store / match / room team + its v331 online alias) wears it the way the WHALE does there:
 *  V446.wears(team) = true (so no ranked uni, the 1.5f fit rule), hero kit / plate = the sweater, and (room + match only, not
 *  the lobby's UNIFORM list) the fit pick = 'sweater'. So the lobby hero + plate,
 *  the first room payload (rk15fit 'sweater' = the existing field + value B15 uses) and both phones' match kits agree.
 *  Picking a ranked uni / WHALE / team uniform turns the sweater off (v612, unchanged). Offline modes, friend rooms (v617),
 *  WHALE / CROWN: unchanged. Hunk: v590ll uniName598 says UGLY SWEATER (not THE WHALE) for a sweater fit.
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.SWON622 || !Wn.V446 || typeof V446.wears !== 'function' || !Wn.LL617) return;
 const L = Wn.SWON622 = { n: 0, err: [] };
 const off = () => !!(Wn.__rl_no622swon || Wn.__rl_no617sw || Wn.__rl_v124gb);
 const sw = () => { try { return !!(Wn.XMAS610 && XMAS610.sweaterOn && XMAS610.sweaterOn()); } catch (e) { return false; } };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const G0 = () => { try { return typeof game !== 'undefined' ? game : null; } catch (e) { return null; } };
 // Locker League context: its lobby (gear17 + ll15), its paired room, its match (vs a player or a bot)
 function llCtx() {
  try { if (scr() === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && !GEAR17.noteam) return true; } catch (e) {}
  try { const P = Wn.RK15LL && RK15LL.pvp; if (P && Wn.RLNET && RLNET.code && RLNET.code === P.code) return true; } catch (e) {}
  try { const G = G0(); if (G && G.meta && G.meta.ll15) return true; } catch (e) {}
  return false;
 }
 function llTids() {
  const o = [];
  try { const s = Wn.RK15LL && RK15LL.store; if (s && s.tid) o.push(s.tid); } catch (e) {}
  try { const P = Wn.RK15LL && RK15LL.pvp; if (P && P.tid) o.push(P.tid); } catch (e) {}
  try { if (typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && GEAR17.tid) o.push(GEAR17.tid); } catch (e) {}
  try { const G = G0(); if (G && G.meta && G.meta.ll15 && G.user) o.push(G.user); } catch (e) {}
  try { const m = JSON.parse(localStorage.getItem('rl_bl331_alias') || 'null') || {}; for (const t of o.slice()) if (m[t]) o.push(m[t]); } catch (e) {}   // the card team's online alias
  return o;
 }
 L.tids = llTids; L.ctx = llCtx;
 const on = () => !off() && sw() && llCtx();
 L.on = on;
 // my Locker League team wears the sweater: no ranked uni (default or saved - picking one turns the sweater off, v612),
 // and the existing fit pick answers 'sweater' (v446 hero / game kits, the flow74 payload's rk15fit)
 const w0 = V446.wears;
 V446.wears = function (tid) {
  try { if (tid && on() && llTids().indexOf(tid) >= 0) { L.n++; return true; } } catch (e) { if (L.err.length < 10) L.err.push(String(e && e.message || e)); }
  return w0.apply(this, arguments);
 };
 if (Wn.V445 && typeof V445.pick === 'function') {
  const p0 = V445.pick;
  V445.pick = function () { try { if (on() && scr() !== 'gear17') return 'sweater'; } catch (e) {} return p0.apply(this, arguments); };
 }
 // the LL lobby hero + its name plate (v612 draws a fit45 'sweater' kit on any lobby hero; v446's own hero hook uses its
 // private wears(), and v612's needs UNI21.canEdit(0), false on gear17)
 const mine = (i, tid) => !i && tid && on() && (scr() === 'gear17' || llTids().indexOf(tid) >= 0);   // side 0 of the LL lobby = my LL team (its plate may pass the card team's uniform id)
 if (Wn.UNI21 && typeof UNI21.heroKit === 'function') {
  const hk0 = UNI21.heroKit;
  UNI21.heroKit = function (i, tid) {
   const k = hk0.apply(this, arguments);
   try { if (k && k.fit45 !== 'sweater' && mine(i, tid) && scr() !== 'pregame' && Wn.XMAS610 && XMAS610.fitKit) return XMAS610.fitKit(k); } catch (e) {}
   return k;
  };
 }
 if (Wn.UNI21 && typeof UNI21.label === 'function') {
  const lb0 = UNI21.label;
  UNI21.label = function (i, tid) { try { if (mine(i, tid) && scr() !== 'pregame') return 'UGLY SWEATER'; } catch (e) {} return lb0.apply(this, arguments); };
 }
 if (Wn.UNI21 && typeof UNI21.drawToggle === 'function') {
  const dt0 = UNI21.drawToggle;
  UNI21.drawToggle = function (i, tid) { const r = dt0.apply(this, arguments); try { if (r && mine(i, tid) && scr() !== 'pregame') { r.txt = 'UGLY SWEATER'; r.locked = false; } } catch (e) {} return r; };
 }
})();
