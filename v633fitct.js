/* v633fitct.js - BAGGA LAX 1.6.1 (Friday): A CARD TEAM'S WHALE / CROWN ALSO SHOWS ONLINE (both phones). Load after v635hole.js.
 * Bug (Charlie, iPhone, Locker League online): the card team wore its team uniform online instead of the special fit it wears
 *  offline (owner rule: online = offline).
 * Cause: online a card team plays under its v331 alias id (SZ1xxx). V446.wears(tid) keeps the WHALE / CROWN choice under the
 *  card team's OWN id, so wears(alias) = false: v590uni's online gameKits never put the fit on my side, and the room payload
 *  (flow74 / v590b) did not send rk15fit for it, so the other phone drew the team uniform too. (Same alias gap B77 fixed for
 *  Ranked Unis in v590uni wornKey.)
 * Fix (kill window.__rl_no633fitct, read live): V446.wears(alias) answers with the card team's choice (alias -> card team via
 *  the existing rl_bl331_alias map) when the alias itself has none. Nothing else changes: no ids, storage keys or net fields;
 *  the opponent's phone reads the same existing szn.rk15fit field.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FITCT633 || !Wn.V446 || typeof V446.wears !== 'function') return;
 const L = Wn.FITCT633 = { n: 0, err: [] };
 const off = () => !!(Wn.__rl_no633fitct || Wn.__rl_v124gb);
 const isAlias = id => /^SZ1[A-Z2-9]{3}$/.test(String(id || ''));
 function ctOf(alias) {
  try {
   const m = JSON.parse(localStorage.getItem('rl_bl331_alias') || 'null') || (Wn.LS && LS.get('bl331_alias', null)) || {};
   for (const k of Object.keys(m)) if (m[k] === alias && k !== alias) return k;
  } catch (e) { if (L.err.length < 10) L.err.push(String(e && e.message || e)); }
  return null;
 }
 const w0 = V446.wears;
 V446.wears = function (tid) {
  const r = w0.apply(this, arguments);
  if (r || off() || !isAlias(tid)) return r;
  try { const ct = ctOf(tid); if (ct && w0.call(this, ct)) { L.n++; return true; } } catch (e) { if (L.err.length < 10) L.err.push(String(e && e.message || e)); }
  return r;
 };
 // the online fit kit = the offline one: v590uni adds fit45 with Object.assign (keeps a special-set g27 such as GALAXY / CAMO),
 // offline v445 / v446 fitKit drops it (only Ranked rk15 looks stay). Same rule here, online, both sides.
 const U = Wn.UNI21;
 if (U && typeof U.gameKits === 'function') {
  const gk0 = U.gameKits;
  U.gameKits = function (user, opp, userHome, mode, meta) {
   const r = gk0.apply(this, arguments);
   try {
    if (off() || !Array.isArray(r) || !((meta && meta.online) || mode === 'online')) return r;
    for (let i = 0; i < 2; i++) { const k = r[i]; if (k && (k.fit45 === 'whale' || k.fit45 === 'crown') && typeof k.g27 === 'string' && !/^rk15/.test(k.g27) && !Wn.__rl_no563fit) { const o = Object.assign({}, k); delete o.g27; r[i] = o; } }
   } catch (e) { if (L.err.length < 10) L.err.push(String(e && e.message || e)); }
   return r;
  };
 }
})();
