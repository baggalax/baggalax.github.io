/* v637uni.js - BAGGA LAX 1.7: NO TEAM UNIFORMS ARE WORN PER TEAM. Kill switch: window.__rl_no637uni = true.
 * Ask (Charlie, Dec 4): "when I switch modes the uniform I have equipped should not be on anymore. I'll play a pro game
 *  wearing the FOA uniform then go to online and I'm wearing it. This is for all no team uniforms - it shouldn't move to
 *  all your teams, you'd have to equip it to that team. It can be on multiple teams, you just have to put it on each."
 * Cause: the UGLY SWEATER (rl_fit610) and the FOA region kits (rl_x636fit) were ONE on/off switch for every team and mode.
 *  (THE WHALE / THE CROWN were already per team: v446.)
 * Fix: a per-team memory (rl_uni637: { key: { sw, foa } }), key = the team id, with online kept apart ('on:' + team).
 *  When the team you are looking at / playing as changes, that team's choice is put back on the existing switches; when you
 *  change the switches, it is saved for that team only. The first team seen keeps what is on now (no one loses a uniform).
 *  Nothing else changes: the existing switches, pickers and kit code still do all the drawing.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.UT637) return;
 const off = () => !!(Wn.__rl_no637uni || Wn.__rl_v124gb);
 const U = Wn.UT637 = { errs: [], loads: 0, saves: 0, last: null };
 const fail = (w, e) => { if (U.errs.length < 12) U.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const rj = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
 const wj = (k, v) => { try { if (typeof LS !== 'undefined' && LS.set && /^rl_/.test(k)) { LS.set(k.slice(3), v); return; } } catch (e) {} try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };   // (LS.set = the cloud save sees it)
 const MENU = { menu: 1, gear17: 1, onLobby: 1, onMenu: 1, settings: 1, roster: 1, lineup: 1, season: 1, draft: 1 };
 const room = () => { try { return !!(Wn.RLNET && (RLNET.code || RLNET.inGame)); } catch (e) { return false; } };
 const llOn = () => { try { return scr() === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15; } catch (e) { return false; } };
 // the team on screen right now, and whether it's the online side
 function cur() {
  const s = scr();
  try {
   if (!MENU[s] && s !== 'pregame' && typeof game !== 'undefined' && game && game.user) {
    const onl = !!(game.online || (game.meta && game.meta.online) || game.mode === 'online' || (Wn.RLNET && RLNET.inGame));
    return (onl ? 'on:' : '') + game.user;
   }
   if (s === 'pregame' && typeof game !== 'undefined' && game && game.user) return ((game.meta && game.meta.online) || game.mode === 'online' ? 'on:' : '') + game.user;
  } catch (e) {}
  const onl = room() || llOn() || /^on/.test(s);
  let t = null;
  try { if (s === 'onLobby' && Wn.RLNET && RLNET.lobby) { const st = RLNET.lobby.state || {}; t = RLNET.side === 'h' ? st.hteam : st.gteam; } } catch (e) {}
  try { if (!t && s === 'gear17' && GEAR17 && GEAR17.tid) t = GEAR17.tid; } catch (e) {}
  try { if (!t && Wn.BOX601 && BOX601.lobby && BOX601.lobby() && BOX601.myTeam) t = BOX601.myTeam(); } catch (e) {}
  try { if (!t && typeof lobbyTeam === 'function') t = lobbyTeam(); } catch (e) {}
  return t ? (onl ? 'on:' : '') + t : null;
 }
 U.cur = cur;
 const swGet = () => { const o = rj('rl_fit610'); return !!(o && o.wear === true); };
 const swSetRaw = on => { const o = rj('rl_fit610') || {}; if (!!o.wear !== !!on) { o.wear = !!on; wj('rl_fit610', o); } };
 const foaGet = () => { const o = rj('rl_x636fit'); return (o && o.wear) || null; };
 const foaSetRaw = k => { const o = rj('rl_x636fit') || {}; if ((o.wear || null) !== (k || null)) { o.wear = k || null; wj('rl_x636fit', o); } };
 const KEY = 'rl_uni637';
 let M = rj(KEY); if (!M || typeof M !== 'object' || !M.t) M = { v: 1, t: {} };
 let lastT = null, lastSig = '';
 function sync(force) {
  if (off()) return;
  const t = force || cur(); if (!t) return;
  const now = { sw: swGet(), foa: foaGet() }, sig = JSON.stringify(now);
  if (t !== lastT) {
   if (lastT === null && !M.t[t]) { M.t[t] = now; wj(KEY, M); U.saves++; }   // first team seen keeps what is on now
   const w = M.t[t] || { sw: false, foa: null };
   swSetRaw(!!w.sw); foaSetRaw(w.foa || null);
   lastT = t; lastSig = JSON.stringify({ sw: !!w.sw, foa: w.foa || null }); U.loads++; U.last = t;
   try { if (typeof panelDirty === 'function') panelDirty(); } catch (e) {}
   return;
  }
  if (sig !== lastSig) { M.t[t] = now; wj(KEY, M); lastSig = sig; U.saves++; }   // you changed it: for this team only
 }
 U.sync = sync;
 setInterval(() => { try { sync(); } catch (e) { fail('sync', e); } }, 250);
 // a game's kits are picked once at the start: make sure the switches belong to that team first
 try {
  if (Wn.UNI21 && typeof UNI21.gameKits === 'function' && !UNI21.gameKits.__x637) {
   const gk0 = UNI21.gameKits;
   const gk1 = function (user, opp, userHome, mode, meta) {
    try { if (!off() && user) sync(((meta && meta.online) || mode === 'online' ? 'on:' : '') + user); } catch (e) { fail('gk', e); }
    return gk0.apply(this, arguments);
   };
   for (const k of Object.keys(gk0)) { try { gk1[k] = gk0[k]; } catch (e) {} }
   gk1.__x637 = 1; UNI21.gameKits = gk1;
  }
 } catch (e) { fail('gkw', e); }
})();
