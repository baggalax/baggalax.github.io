/* v631gfix2.js - BAGGA LAX 1.6 B30 (Friday): CAREER + FRANCHISE GEAR IN BOX, CAREER SAVE SAFETY.
 * 1) BOX GEAR RULES FOR EVERY BOX PLAYER (Charlie: career card in a WINTER BOX SEASON, franchise in BOX mode).
 *    Cause: the box gear rules (v602boxgear: no VISOR, no LEATHER helmet, no baggy / short shorts on a box goalie) only
 *    looked at box ids (BX***-n). Your CAREER player (CAR459-ME) in a box winter, BOX FRANCHISE players, field cards sent to
 *    box with the TRANSFER PORTAL and anyone in a box game kept their field-only items on.
 *    Fix: the same rules for them while they are in box: (a) worn items are filtered the same way (eqOf hook + the game's
 *    gear map at newGame) - the items stay saved on the player and come back the moment he is a field player again
 *    (career back to pro, franchise back to FIELD): never stuck, never lost; (b) V17.canEquip says NOT ALLOWED IN BOX LAX
 *    for them, so AUTO BEST and the pickers put box-legal items on instead. Field play is unchanged.
 *    Franchise items: v525franlobby already gives items back to the locker for players who left the team (FM6U box, pruned on
 *    lobby open; switching FIELD / BOX franchise = a different roster = those items go back to the locker). Checked.
 *    Kill: window.__rl_no631bxg.
 * 2) CAREER SAVE SAFETY (report: "lost all career card progress, then it wouldn't let me off the menu").
 *    - Backup: every valid career save (rl_car459 + its pro league rl_car459fr) is copied to x631_car459bak / x631_car459frbak
 *      (local, not rl_ = never pushed over a cloud save, no "storage full" popup spam). If the main save is ever missing or
 *      unreadable (bad JSON, no player) and the backup is good, the backup is put back before the career is read.
 *    - CAR459.clear() only runs for an explicit delete (window.__rl_car459del = true while calling it). The old automatic
 *      repair (v471sep, 0-game careers) can no longer wipe a career.
 *    - Way back: the CAREER panel (screen car459) always has a BACK TO LOBBY button when its own back / lobby button is
 *      missing (a broken or half-loaded career screen can't trap you), and a career screen that throws while drawing shows
 *      a short message + BACK TO LOBBY instead of a blank panel.
 *    Kill: window.__rl_no631car.
 * New local keys: x631_car459bak, x631_car459frbak (backups). No ids, rl_* keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X631G2 || Wn.__rl_no631 || Wn.__rl_v124gb) return;
 const LOG = { err: 0, errs: [], hid: 0, refuse: 0, bak: 0, restored: [], blockedClear: 0, back: 0, caught: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };

 /* ================= 1) box gear rules for every box player ================= */
 const offB = () => !!(Wn.__rl_no631bxg || Wn.__rl_no631 || Wn.__rl_no602gear);
 const isBoxId = pid => /^BX[A-Z]{3}-\d+$/.test(String(pid || ''));
 const ME = 'CAR459-ME';
 function inBox(pid) {
  if (!pid || isBoxId(pid)) return false;          // box ids: v602boxgear already does it
  try { if (pid === ME && Wn.CAR459 && CAR459.get) { const C = CAR459.get(); if (C && (C.stage === 'box' || C.lvl === 'box')) return true; } } catch (e) {}
  try { if (Wn.FM460 && FM460.isBox && FM460.isBox() && /^FM6/.test(String(pid))) return true; } catch (e) {}
  try { if (Wn.PT612 && PT612.effBox && !isBoxId(pid) && PT612.isPt && PT612.isPt(pid) && PT612.effBox(pid) && (Wn.__rl_no637ptfield || (!Wn.__rl_no643card && typeof screen !== 'undefined' && screen === 'card28') || (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) || (typeof game !== 'undefined' && game && game.box601 && !game.over))) return true; } catch (e) {}   // 1.7: field gear outside box
  try { const G = typeof game !== 'undefined' ? game : null; if (G && G.box601 && !G.over && Array.isArray(G.players) && G.players.some(p => p && p.pl && p.pl.id === pid)) return true; } catch (e) {}
  return false;
 }
 const banned = (pid, slot, id) => { try { return !!(Wn.BOXGEAR602 && BOXGEAR602.banned && BOXGEAR602.banned(pid, slot, id)); } catch (e) { return false; } };
 function clean(pid, e) {
  if (offB() || !e || typeof e !== 'object' || !inBox(pid)) return e;
  let o = e;
  for (const k of Object.keys(e)) if (banned(pid, k, e[k])) { if (o === e) o = Object.assign({}, e); delete o[k]; LOG.hid++; }
  return o;
 }
 function hookEq() {
  if (!Wn.V35 || !V35.b35 || typeof V35.b35.eqHook !== 'function') return false;
  if (V35.b35.eqHook.__x631) return true;
  // B30: v602boxgear's own eqOf hook was found missing at runtime (eqHook replaced after it hooked), so box ids get the
  // same filter here too when its hook is not in the chain (filtering twice is harmless)
  const H0 = V35.b35.eqHook, has602 = !!H0.__602;
  const H = function (pid, e) { const o = H0.apply(this, arguments); if (!has602 && !offB() && isBoxId(pid) && Wn.BOXGEAR602 && BOXGEAR602.clean) { try { return BOXGEAR602.clean(pid, o); } catch (x) { return o; } } return clean(pid, o); };
  for (const k of Object.keys(H0)) { try { H[k] = H0[k]; } catch (x) {} }   // keep the other files' 'already wrapped' marks (no re-wrap ping-pong)
  H.__x631 = 1; H.__602 = 1; V35.b35.eqHook = H; LOG.hooks = (LOG.hooks | 0) + 1;
  return true;
 }
 try {
  if (Wn.V17 && typeof V17.canEquip === 'function') {
   const C0 = V17.canEquip;
   V17.canEquip = function (pid, id) {
    const r = C0.apply(this, arguments);
    try { if (!r && !offB() && inBox(pid)) { const it = V17.BY[id]; if (it && it.slot && banned(pid, it.slot, id)) { LOG.refuse++; return 'NOT ALLOWED IN BOX LAX'; } } } catch (e) {}
    return r;
   };
  }
 } catch (e) { fail('can', e); }
 try {
  const NG0 = Wn.newGame;
  if (typeof NG0 === 'function') Wn.newGame = function () {
   const r = NG0.apply(this, arguments);
   try { const G = typeof game !== 'undefined' ? game : null; if (!offB() && G && G.box601 && G.g17 && G.g17.gear) for (const pid in G.g17.gear) if (!isBoxId(pid)) { const e = G.g17.gear[pid]; let o = e; for (const k of Object.keys(e || {})) if (banned(pid, k, e[k])) { if (o === e) o = Object.assign({}, e); delete o[k]; LOG.hid++; } G.g17.gear[pid] = o; } } catch (e) { fail('ng', e); }
   return r;
  };
 } catch (e) { fail('ng0', e); }

 /* ================= 2) career save safety ================= */
 const offC = () => !!(Wn.__rl_no631car || Wn.__rl_no631);
 const MK = 'rl_car459', MF = 'rl_car459fr', BK = 'x631_car459bak', BF = 'x631_car459frbak';
 const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
 const setRaw = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
 const okCar = raw => { if (!raw) return false; try { const o = JSON.parse(raw); return !!(o && o.v === 1 && o.me && o.me.n); } catch (e) { return false; } };
 const okAny = raw => { if (!raw) return false; try { const o = JSON.parse(raw); return o != null && typeof o === 'object'; } catch (e) { return false; } };
 let lastB = null, lastF = null;
 function backup() {
  if (offC()) return;
  const m = get(MK);
  if (okCar(m) && m !== lastB) {
   if (setRaw(BK, m)) { lastB = m; LOG.bak++; }
   const f = get(MF); if (okAny(f) && f !== lastF && setRaw(BF, f)) lastF = f;
  }
 }
 function restore(why) {
  if (offC()) return false;
  const m = get(MK);
  if (okCar(m)) return false;
  const b = get(BK); if (!okCar(b)) return false;
  // only when the main save is gone or broken (an explicit delete removes the backup too)
  if (!setRaw(MK, b)) return false;
  const f = get(MF), bf = get(BF); if (!okAny(f) && okAny(bf)) setRaw(MF, bf);
  LOG.restored.push([why, Date.now(), m == null ? 'missing' : 'broken']);
  try { if (typeof LSM !== 'undefined' && LSM.clear) LSM.clear(); } catch (e) {}
  return true;
 }
 let lastTry = 0;
 try { restore('boot'); } catch (e) { fail('restore0', e); }
 try {
  const CA = Wn.CAR459;
  if (CA && typeof CA.get === 'function') {
   const G0 = CA.get;
   CA.get = function () {
    let C = G0.apply(this, arguments);
    try { const t = Date.now(); if (!C && !offC() && t - lastTry > 2000) { lastTry = t; if (restore('get')) C = G0.apply(this, arguments); } } catch (e) { fail('get', e); }
    return C;
   };
   if (typeof CA.has === 'function') { const H0 = CA.has; CA.has = function () { try { if (!offC() && !H0.apply(this, arguments)) return !!CA.get(); } catch (e) {} return H0.apply(this, arguments); }; }
  }
  if (CA && typeof CA.clear === 'function') {
   const C0 = CA.clear;
   CA.clear = function () {
    if (!offC() && !Wn.__rl_car459del) { LOG.blockedClear++; try { console.warn('v631gfix2: career clear blocked (not an explicit delete)'); } catch (e) {} return false; }
    const r = C0.apply(this, arguments);
    try { localStorage.removeItem(BK); localStorage.removeItem(BF); lastB = lastF = null; } catch (e) {}
    return r;
   };
  }
 } catch (e) { fail('wrapCA', e); }
 // a NEW career replaces the old one on purpose: the backup follows the new save (next backup tick)
 setInterval(() => { try { backup(); } catch (e) { fail('bak', e); } }, 2500);
 try { const now = () => { try { backup(); } catch (e) {} }; Wn.addEventListener('pagehide', now); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') now(); }); } catch (e) {}

 // way back from the career panel
 function backToLobby() {
  try { if (Wn.CAR459 && CAR459.unregGame) CAR459.unregGame(); } catch (e) {}
  try { screen = 'menu'; } catch (e) {}
  try { if (Wn.M37 && M37.page === 'car') M37.page = 'home'; } catch (e) {}
  try { panelDirty(); } catch (e) {}
 }
 try { if (typeof PANEL_ACT !== 'undefined') PANEL_ACT.x631back = () => { LOG.back++; backToLobby(); }; } catch (e) {}
 const BACKBTN = '<button type="button" class="d" data-a="x631back" aria-label="BACK TO LOBBY" style="position:sticky;top:0;z-index:5">BACK TO LOBBY</button>';
 try {
  const R0 = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.car459;
  if (typeof R0 === 'function') PANEL_RENDER.car459 = function () {
   let h;
   try { h = R0.apply(this, arguments); }
   catch (e) { if (offC()) throw e; LOG.caught++; fail('render', e); return '<div class="note" style="padding:8px">THE CAREER SCREEN HIT A SNAG - YOUR CAREER IS SAVED.</div>' + BACKBTN; }
   try {
    if (!offC() && typeof h === 'string' && !/data-a="(car459"[^>]*data-v="(back|lobby|menu|home)"|v479back|x631back|[^"]*back[^"]*")/i.test(h) && !/>\s*(BACK|LOBBY|MENU)\s*</.test(h)) h = BACKBTN + h;
   } catch (e) {}
   return h;
  };
 } catch (e) { fail('panel', e); }

 setInterval(() => { try { hookEq(); } catch (e) {} }, 1000);   // re-hook if a later file replaces eqHook again
 hookEq();
 setTimeout(backup, 1500);
 Wn.X631G2 = { LOG, inBox, clean, backup, restore, backToLobby };
})();
