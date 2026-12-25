/* v612stk.js - BAGGA LAX 1.6 B12 (Friday): STICKS BY POSITION + NUTCRACKER = LEGENDARY D POLE STICK.
 * Charlie (B12 list):
 *  (1) LOCKER ROOM > STICKS in position sections: FACE OFF, then GOALIE, then D POLE, then SHORTIE (short stick).
 *  (2) NUTCRACKER STICK: a LEGENDARY defensive stick, D POLES ONLY (field D + LSM). Same art in game + on cards. Its landed
 *      checks break the other man's stick more often than normal (not by much) and it CAN break legendary sticks.
 *      Legendary sticks now read: UNBREAKABLE* - EXCEPT BY SPECIAL DEFENSIVE STICKS.
 *  (3) Stick pickers list only sticks that player can use (like the other slots); AUTO BEST follows the same rule.
 * Cause: (1) the locker had one STICKS row (+ a FACEOFF row) sorted by rarity only. (2)/(3) items17 canEquip knows the
 *   faceoff tag (fo) and goalie tag (gscGk) but had no D-only tag, so the nutcracker went on anybody; stick snaps on
 *   checks have been off since 5.13 (V513.K.gear = false), so no stick could break any more.
 * Fix (add-on, game.js / items17.js untouched):
 *  - new tag dpole612 on stick_w610nut (id unchanged). Rule = D / LSM field players only; box has no poles, so no box ids.
 *    Applied to V17.canEquip + V17.equip (AUTO BEST, box gear UI, other add-ons) and to the v609 sectioned picker's own
 *    canEquip / equip helpers. A nutcracker already on a non-pole in a save goes back to the locker (once, on load).
 *  - NUTCRACKER break roll (offline only - online has no break sync, protocol unchanged): after a check the game LANDED
 *    (your dCheck on the defense screen, a CPU v14Check on the live screen) and the checker holds the nutcracker:
 *    chance = victim stick's normal first-break odds (brk x 1.5, faceoff sticks count as regular) x 1.5, min 2.5%,
 *    max 12%; legendary (unbreakable) sticks 2.5%. Same game cap as before (2 breaks a game). Uses the game's own
 *    V17.stickBreak (debris, STICK SNAPPED!, spare / sub, the broken stick is used up like any break).
 *    Every other checker: unchanged (no snaps).
 *  - NUTCRACKER is unbreakable* like the other legendary sticks (brk 0); texts updated (item text, WHAT IT DOES, slot).
 *  - Locker: the STICKS + FACEOFF STICKS rows are rebuilt into FACE OFF STICKS / GOALIE STICKS / D POLE STICKS /
 *    SHORTIE STICKS (each still split LEGENDARY / RARE / COMMON like v535); empty sections are skipped.
 *  - B12 follow-ups (Charlie): LIT STICK (+ every legendary stick) is unbreakable* too (brk 0, text updated).
 *    ONLINE = offline: the authority phone (which runs every check) rolls the same odds when BOTH phones have this file
 *    (hello 'n612h' / 'ver'.c612) and sends 'n612b' {pid, id}; both phones book it the 1.7.1 online way (g17.breaks,
 *    the stick leaves the gear map = "grabs a spare", your own broken stick is used up at game over). The ball pops like
 *    offline (CPU-path 'break' return; the other player's check via v553 = its strip). Server untouched (plain relay);
 *    an old app ignores the added type/field and an old peer = no nutcracker snaps that match (today's rules).
 *  - B13 (Charlie): every locker item tab split by type like STICKS: HELMETS / HATS + EARS / VISORS, COLLARS / THROAT
 *    GUARDS (tab: COLLARS + GUARDS), BADGES / RIB PADS / GLOVES, CLEATS / SHOES (also in ALL, where v601shoes could miss).
 * No item ids or storage keys change; net: only ADDED message types/fields. Kill switches: __rl_no612stk (all),
 *   __rl_no612stklk (stick sections), __rl_no612stkty (other tab sections), __rl_no612stkpos (D-only rule),
 *   __rl_no612stknut (nutcracker breaks), __rl_no612stknet (online part), __rl_no612stkleg (LIT brk). Read-back: window.STK612.
 */
(function () {
 'use strict';
 const W = window, D = document;
 if (W.STK612 || W.__rl_no612stk || !W.V17 || !V17.BY) return;
 const NUT = 'stick_w610nut';
 const LOG = W.STK612 = { err: 0, errs: [], brk: 0, rolls: 0, refused: 0, moved: 0, lk: 0, K: null };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 12) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const off = k => !!(W.__rl_no612stk || W.__rl_v124gb || (k && W['__rl_no612stk' + k]));
 const K = LOG.K = { mul: 1.5, k1: 1.5, min: .025, max: .12, leg: .025, maxGame: 2 };
 const BY = id => (id && V17.BY[id]) || null;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const PPf = pid => { try { return typeof PP === 'function' ? PP(pid) : null; } catch (e) { return null; } };
 // 1.6.2 (Charlie, Dec 9): a TRANSFER PORTAL player has his NEW league's item rules. Kill: __rl_no643card
 const isBox = (pid, p) => { try { if (!W.__rl_no643card && W.PT612 && typeof PT612.effBox === 'function') return !!PT612.effBox(pid); } catch (e) {} return /^BX[A-Z]{3}-\d+$/.test(String(pid)) || !!(p && p.box601); };

 /* ---------- item: legendary D pole stick, unbreakable* ---------- */
 const UNB = 'UNBREAKABLE* - EXCEPT BY SPECIAL DEFENSIVE STICKS.';
 const NUT_D = 'WINTER PASS. GOLD HEAD, RED SHAFT, GOLD BANDS. A LEGENDARY D POLE STICK: BREAKS STICKS MORE OFTEN ON CHECKS, EVEN LEGENDARY ONES.';
 const legUnb = it => !!(it && it.slot === 'stick' && !it.fo && (it.rar | 0) === 2 && it.brk === 0);
 function texts() {
  try {
   const n = BY(NUT);
   if (n && !off('pos')) { n.dpole612 = 1; n.rar = 2; n.brk = 0; n.d = NUT_D; }
   for (const it of V17.I) {
    // Charlie (B12): every legendary stick is unbreakable (LIT STICK was .012) - except by special defensive sticks
    if (it && it.slot === 'stick' && !it.fo && (it.rar | 0) === 2 && it.brk !== 0 && !off('leg')) it.brk = 0;
    if (!legUnb(it) || it.id === NUT) continue;
    const d = String(it.d || '');
    if (d.indexOf('UNBREAKABLE*') >= 0) continue;
    it.d = /NEVER BREAKS\.?/.test(d) ? d.replace(/NEVER BREAKS\.?/, UNB) : /LESS LIKELY TO BREAK\.?/.test(d) ? d.replace(/LESS LIKELY TO BREAK\.?/, UNB) : (d ? d.replace(/\s*$/, ' ') : '') + UNB;
   }
  } catch (e) { fail('texts', e); }
 }
 texts();
 // v38art re-writes the saber text on its own timer: keep ours on top for a while, then on every locker render
 { let n = 0; const iv = setInterval(() => { texts(); if (++n > 30) clearInterval(iv); }, 1000); }
 const ET0 = V17.effectText;
 if (typeof ET0 === 'function') V17.effectText = function (it) {
  const s = ET0.apply(this, arguments);
  try { if (!off() && legUnb(it) && typeof s === 'string') return fixEff(it, s); } catch (e) { fail('eff', e); }
  return s;
 };
 function fixEff(it, s) {
  s = s.replace(/NEVER BREAKS/, 'UNBREAKABLE* - EXCEPT BY SPECIAL DEFENSIVE STICKS');
  if (it.id === NUT && s.indexOf('D POLES ONLY') < 0) s = 'D POLES ONLY (D + LSM). ITS LANDED CHECKS BREAK THE OTHER MAN\'S STICK MORE OFTEN THAN NORMAL - EVEN LEGENDARY STICKS. ' + s;
  return s;
 }

 /* ---------- position rule ---------- */
 function why612(pid, id) {
  if (off() || off('pos')) return null;
  const it = BY(id);
  if (!it || !it.dpole612) return null;
  const p = PPf(pid);
  if (!p) return null;
  if (isBox(pid, p)) return 'D POLES ONLY - NO POLES IN BOX LAX';
  return p.pos === 'D' || p.pos === 'LSM' ? null : 'D POLES ONLY (D + LSM)';
 }
 LOG.why = why612;
 const wrapCan = f => function (pid, id) { const w = why612(pid, id); return w || f.apply(this, arguments); };
 const wrapEq = f => function (pid, id) {
  const w = why612(pid, id);
  if (w) { LOG.refused++; try { if (typeof V17.toast === 'function') V17.toast(w, '#ff9a8a'); } catch (e) {} return false; }
  return f.apply(this, arguments);
 };
 if (typeof V17.canEquip === 'function') V17.canEquip = wrapCan(V17.canEquip);
 if (typeof V17.equip === 'function') V17.equip = wrapEq(V17.equip);
 let hidden = false;
 function showNut() { if (!hidden) return; hidden = false; const it = BY(NUT); if (it && !it.slot) it.slot = 'stick'; }
 function hideNut() {
  const it = BY(NUT);
  if (!it || it.slot !== 'stick') return;
  it.slot = null; hidden = true; LOG.hid = (LOG.hid | 0) + 1;
  try { queueMicrotask(showNut); } catch (e) {}
  setTimeout(showNut, 0);
 }
 function hookTray() {
  if (!W.SLOTS609 || typeof SLOTS609.tray !== 'function') return false;
  if (SLOTS609.tray.__s612) return true;
  const T0 = SLOTS609.tray;
  const T1 = function (T, L, pid, live, H) {
   // STICK slot: v609 returns false and items17's own tray lists trayIds() with its internal canEquip (no hook there).
   // For a player who may not use the D-only stick it is hidden from that list for this one draw (slot cleared, put
   // back right after the frame's drawing, before any tap can run).
   try { if (T && T.slot === 'stick' && why612(pid, NUT)) hideNut(); } catch (e) { fail('hide', e); }
   try {
    if (H && typeof H === 'object' && !off()) {
     const H2 = Object.assign({}, H);
     if (typeof H.canEquip === 'function') H2.canEquip = wrapCan(H.canEquip);
     if (typeof H.equip === 'function') H2.equip = wrapEq(H.equip);
     arguments[4] = H2;
    }
   } catch (e) { fail('tray', e); }
   return T0.apply(this, arguments);
  };
  T1.__s612 = 1;
  SLOTS609.tray = T1;
  return true;
 }
 if (!hookTray()) { let n = 0; const iv = setInterval(() => { if (hookTray() || ++n > 40) clearInterval(iv); }, 250); }
 // a nutcracker already on a non-pole (saves from before this rule) goes back to the locker
 function cleanup() {
  if (off() || off('pos')) return 0;
  let S = null; try { S = V17.ST(); } catch (e) {}
  if (!S || !S.inv || !((S.inv[NUT] | 0) > 0)) return 0;
  let n = 0, card = false;
  const C = (() => { try { return W.V28 && V28.cardStore ? V28.cardStore() : null; } catch (e) { return null; } })();
  const stores = [S.equip, S.mequip, S.wequip].concat(Object.values(S.tequip || {}));
  if (C) stores.push(C);
  for (const s of stores) {
   if (!s || typeof s !== 'object') continue;
   for (const pid in s) {
    const e = s[pid];
    if (!e || e.stick !== NUT || !why612(pid, NUT)) continue;
    if (!PPf(pid)) continue;
    const e2 = Object.assign({}, e); delete e2.stick; s[pid] = e2; n++;
    if (s === C) card = true;
   }
  }
  if (n) {
   LOG.moved += n;
   try { V17.save(); } catch (e) {}
   if (card) try { V28.save(); } catch (e) {}
  }
  return n;
 }
 LOG.cleanup = cleanup;
 setTimeout(() => { try { cleanup(); } catch (e) { fail('clean', e); } }, 1500);
 setInterval(() => { try { const s = SCR(); if (s === 'menu' || s === 'lobby' || s === 'gear17') cleanup(); } catch (e) { fail('clean2', e); } }, 4000);

 /* ---------- NUTCRACKER break roll (offline + online) ---------- */
 const offline = G => !!G && !G.online && !(G.meta && G.meta.online) && !(W.RLNET && RLNET.inGame) && !G.tutorial;
 const NET = W.RLNET || null;
 const onlineG = G => !!G && !G.tutorial && !!(NET && NET.inGame);
 // ONLINE: only ADDED messages/fields (server = plain relay, like v545 / v551 / v553): 'ver'.c612 + hello 'n612h' = this
 // phone has the rule; 'n612b' {pid, id} = "this stick snapped" from the phone that ran the check (the authority phone).
 // Both phones must have it (else nobody rolls = today's online rules). An old app ignores the unknown type / field.
 const CP = LOG.net = { peer: false, hellos: 0, helloT: 0, sent: 0, got: 0 };
 let LINK = null;
 let REF = { G: null, g: null };   // v553 hides game.g17 while it runs a remote check: keep our own pointer to it
 const g17of = G => (G && G.g17) || (REF.G === G ? REF.g : null);
 function nutOn(G, d, g) {
  if (off() || off('nut') || !d || !d.pl || !G) return false;
  g = g || G.g17;
  if (!g || !g.fx || !g.gear) return false;
  const gr = g.gear[d.pl.id];
  if (!(gr && gr.stick === NUT)) return false;
  if (offline(G)) return !!g.on172;
  return onlineG(G) && !off('net') && !!NET.auth && CP.peer;
 }
 function odds(c, g) {
  if (!g) { const G = G0(); g = g17of(G); }
  const gr = g && g.gear && c && c.pl ? g.gear[c.pl.id] || {} : {};
  const it = BY(gr.stick || 'stick_reg') || BY('stick_reg');
  if (legUnb(it)) return K.leg;
  const reg = BY('stick_reg'), base = it.fo ? (reg ? reg.brk : .05) : +it.brk || 0;
  return Math.max(K.min, Math.min(K.max, base * K.k1 * K.mul));
 }
 LOG.odds = odds;
 const sideOf = (G, g, pid) => { const s = g.side ? g.side[pid] : null; if (s === 0 || s === 1) return s; const p = PPf(pid); return p && G.user && p.team === G.user ? 0 : p ? 1 : null; };
 // the old (1.7.1) online break: no sub / jog, "GRABS A SPARE"; each phone books its own side-0 break at game over
 function netBreak(G, g, c, pid, id) {
  if (!g.breaks) g.breaks = [];
  if (g.breaks.some(b => b.pid === pid)) return false;
  const sd = sideOf(G, g, pid);
  g.breaks.push({ pid: pid, id: id, side: sd, n612: 1 });
  g.nb = (g.nb | 0) + 1;
  if (g.gear[pid]) { g.gear[pid] = Object.assign({}, g.gear[pid]); delete g.gear[pid].stick; }
  if (c) {
   try { addFx('txt', c.x, c.y - 40, { s: 'STICK SNAPPED!', col: '#ff9a4a', life: 1.4 }); } catch (e) {}
   try { hit12 && hit12(.12); } catch (e) {}
  }
  return true;
 }
 // returns true when the victim's stick snapped
 function roll(G, c, d, g) {
  g = g || G.g17;
  if (!nutOn(G, d, g) || !c || !c.pl || c.ns17 || (c.pl.pos === 'G') || c.gk) return false;
  if ((g.nb | 0) >= K.maxGame) return false;
  const pid = c.pl.id, sd = sideOf(G, g, pid);
  if (sd !== 0 && sd !== 1) return false;
  if (g.breaks && g.breaks.some(b => b.pid === pid)) return false;
  LOG.rolls++;
  if (Math.random() >= odds(c, g)) return false;
  const id = (g.gear[pid] && g.gear[pid].stick) || 'stick_reg';
  if (offline(G)) V17.stickBreak(c, sd, id);
  else {
   if (!netBreak(G, g, c, pid, id)) return false;
   try { NET.link.send({ t: 'n612b', pid: pid, id: id }); CP.sent++; } catch (e) { fail('send', e); }
  }
  LOG.brk++;
  try { addFx('txt', d.x, d.y - 48, { s: 'NUTCRACKER!', col: '#ffcc33', life: 1.2 }); } catch (e) {}
  return true;
 }
 LOG.roll = roll;
 if (NET && NET.Link && NET.Link.prototype) {
  const LP = NET.Link.prototype, SEND0 = LP.send, GE0 = LP.gotEvent;
  LP.send = function (e) { try { if (e && e.t === 'ver' && !off() && !off('net')) e.c612 = 1; } catch (x) {} return SEND0.apply(this, arguments); };
  if (typeof GE0 === 'function') LP.gotEvent = function (e) {
   try {
    if (e && !off() && !off('net')) {
     if ((e.t === 'ver' && e.c612) || e.t === 'n612h') CP.peer = true;
     else if (e.t === 'n612b' && typeof e.pid === 'string' && typeof e.id === 'string') {
      const G = G0(), g = g17of(G);
      CP.got++;
      if (g && g.gear && netBreak(G, g, null, e.pid, e.id)) LOG.brk++;   // the text rides the snapshot fx
     }
    }
   } catch (x) { fail('got', x); }
   return GE0.apply(this, arguments);
  };
 }
 setInterval(() => {
  try {
   const G = G0();
   if (G && G.g17) REF = { G: G, g: G.g17 }; else if (!G) REF = { G: null, g: null };
   if (!NET || off() || off('net')) return;
   if (!NET.link) { CP.peer = false; CP.hellos = 0; LINK = null; return; }
   if (LINK !== NET.link) { LINK = NET.link; CP.peer = false; CP.hellos = 0; }
   const t = performance.now();
   if (CP.hellos < 12 && t - CP.helloT > 3000) { CP.helloT = t; CP.hellos++; try { NET.link.send({ t: 'n612h', c: 612 }); } catch (e) {} }
  } catch (e) { fail('tick', e); }
 }, 500);
 // YOUR checks (defense screen): a landed check ('land') or a strip ('dislodge') by a nutcracker D pole
 const DC0 = W.dCheck;
 if (typeof DC0 === 'function' && typeof V17.stickBreak === 'function') W.dCheck = function () {
  const G = G0();
  let c = null, d = null;
  try { if (G && SCR() === 'defense') { c = G.dcar; d = G.dctl; } } catch (e) {}
  const r = DC0.apply(this, arguments);
  try {
   if ((r === 'land' || r === 'dislodge') && c && d && nutOn(G, d)) {
    const held = r === 'land' && G.ball && G.ball.state === 'held' && G.dcar === c;
    if (roll(G, c, d) && held) {
     G.dDislodge = (G.dDislodge || 0) + 1;
     const a = Math.atan2(c.y - d.y, c.x - d.x) + (Math.random() * 3.2 - 1.6), v = 40 + Math.random() * 20;
     dPopLoose(c.x - 8, c.y - 1, Math.cos(a) * v, Math.sin(a) * v, 'check');
     try { st14('ct', d.pl); } catch (e) {}
     c.stun = .4;
     if (G.chk) G.chk.n = 0;
     return 'dislodge';
    }
   }
  } catch (e) { fail('dCheck', e); }
  return r;
 };
 // CPU checks (live screen): game.js calls v14Check(c, d) on every landed check; a v520 midfield miss takes cpuLanded back.
 // Online the authority phone also runs the other player's checks through v553 check553 -> v14Check with game.g17 hidden:
 // a snap there sets the check count to "strip" so check553 pops the ball the same way (offline = the 'break' return).
 const V140 = W.v14Check;
 if (typeof V140 === 'function' && typeof V17.stickBreak === 'function') W.v14Check = function (c, d) {
  const G = G0();
  const n0 = G ? G.cpuLanded | 0 : 0;
  const hid = !!(G && !G.g17), g = g17of(G);
  const r = V140.apply(this, arguments);
  if (r) return r;
  try {
   if (G && g && (G.cpuLanded | 0) >= n0 && roll(G, c, d, g)) {
    if (hid) { if (G.uchk) G.uchk.n = 99; return r; }
    return 'break';
   }
  } catch (e) { fail('v14', e); }
  return r;
 };

 /* ---------- locker: STICKS by position ---------- */
 const TIERS = [['L', 'LEGACY', '#f5dd8f'], [2, 'LEGENDARY', '#ffcc33'], [1, 'RARE', '#3d8bff'], [0, 'COMMON', '#9aa3ab']];
 const CATS = [['fo', 'FACE OFF STICKS'], ['gk', 'GOALIE STICKS'], ['dp', 'D POLE STICKS'], ['ss', 'SHORTIE STICKS']];
 const catOf = it => !it ? 'ss' : it.fo ? 'fo' : it.gscGk ? 'gk' : it.dpole612 ? 'dp' : 'ss';
 function tierOf(cd) {
  const it = BY(cd.getAttribute('data-v'));
  if (cd.classList.contains('lg23') || it && (it.leg20 || it.lg2313 && !W.__rl_no2313)) return 'L';
  const m = /(?:^|\s)r([0-2])(?:\s|$)/.exec(cd.className);
  if (m) return +m[1];
  return it && it.rar != null ? it.rar | 0 : 0;
 }
 const headName = sec => { const h = sec.querySelector(':scope > .sh17'); return h && h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild.nodeValue.trim() : ''; };
 // one section per type, rarity rows inside (the v535 look); empty types are skipped
 function buildSecs(cards, cats, catFn, cls) {
  const by = {};
  for (const [k] of cats) by[k] = [];
  for (const cd of cards) { const k = catFn(BY(cd.getAttribute('data-v'))); (by[k] || by[cats[cats.length - 1][0]]).push(cd); }
  const frag = D.createDocumentFragment();
  for (const [k, name] of cats) {
   const l = by[k];
   if (!l.length) continue;
   const un = l.filter(c => !c.classList.contains('lk')).length;
   const sec = D.createElement('div');
   sec.className = 'sec17 lk535 ' + cls + ' ' + cls + k;
   sec.innerHTML = '<div class="sh17">' + name + ' <span>' + un + ' / ' + l.length + '</span></div><div class="tiers535"></div>';
   const box = sec.querySelector('.tiers535');
   const groups = { L: [], 2: [], 1: [], 0: [] };
   for (const cd of l) (groups[tierOf(cd)] || groups[0]).push(cd);
   for (const [t, tn, col] of TIERS) {
    const g = groups[t];
    if (!g.length) continue;
    const u = g.filter(c => !c.classList.contains('lk')).length;
    const row = D.createElement('div');
    row.className = 'tr535';
    row.innerHTML = '<div class="th535" style="color:' + col + '">' + tn + ' <span>' + u + ' / ' + g.length + '</span></div><div class="grid17"></div>';
    const rg = row.querySelector('.grid17');
    for (const cd of g) rg.appendChild(cd);
    box.appendChild(row);
   }
   frag.appendChild(sec);
  }
  return frag;
 }
 const cardsIn = secs => { const out = []; for (const s of secs) for (const cd of s.querySelectorAll('.c17[data-v]')) if (cd.getAttribute('data-a') === 'v17lsel') out.push(cd); return out; };
 function restructure(L) {
  const secs = [...L.querySelectorAll(':scope > .sec17')];
  const st = secs.find(s => headName(s) === 'STICKS'), fo = secs.find(s => headName(s) === 'FACEOFF STICKS');
  if (!st) return false;
  const cards = cardsIn([st].concat(fo ? [fo] : []));
  if (!cards.length) return false;
  st.replaceWith(buildSecs(cards, CATS, catOf, 'stk231 stk612'));
  if (fo) fo.remove();
  return true;
 }
 /* B13 (Charlie): every item tab split by type the same way - the sub-types the multi-item slots already use (v609 TILES) */
 const HATS = it => /\b(HAT|HATS|ANTLERS|EARS|BEANIE|CAP|HORNS|CROWN)\b/.test(String(it && it.n || '')) && !/HELMET/.test(String(it && it.n || ''));
 const isPad = it => !!it && (it.slot === 'pads' || it.rib601b4 != null || it.rib601 != null || it.pad609);
 const TYPES = {
  'HELMETS + VISORS': [[['h', 'HELMETS'], ['hat', 'HATS + EARS'], ['v', 'VISORS']], it => !it ? 'h' : it.slot === 'shell' ? 'h' : it.slot === 'visor' ? 'v' : HATS(it) ? 'hat' : 'h'],
  'COLLARS': [[['c', 'COLLARS'], ['t', 'THROAT GUARDS']], it => it && it.slot === 'throat' ? 't' : 'c'],
  'BADGE/PADS': [[['b', 'BADGES'], ['p', 'RIB PADS'], ['g', 'GLOVES']], it => !it ? 'b' : it.slot === 'gloves' ? 'g' : isPad(it) ? 'p' : 'b'],
  // CLEATS (field) / SHOES (box): v601shoes' own test; it can miss in ALL after other tabs were open (cards still shells)
  'CLEATS': [[['c', 'CLEATS'], ['s', 'SHOES']], it => { try { return W.SHOES601 && it && SHOES601.isShoe(it.id) ? 's' : 'c'; } catch (e) { return 'c'; } }],
  'CHEST': [[['b', 'BADGES'], ['p', 'RIB PADS'], ['g', 'GLOVES']], it => !it ? 'b' : it.slot === 'gloves' ? 'g' : isPad(it) ? 'p' : 'b']
 };
 function byType(L) {
  let ch = false;
  for (const s of [...L.querySelectorAll(':scope > .sec17')]) {
   const T = TYPES[headName(s)];
   if (!T) continue;
   const cards = cardsIn([s]);
   if (!cards.length) continue;
   s.replaceWith(buildSecs(cards, T[0], T[1], 'ty612'));
   ch = true;
  }
  return ch;
 }
 function tabs(root) {
  let ch = false;
  for (const b of root.querySelectorAll('[data-a="v17sec"][data-v="collar"]')) if (b.textContent.trim() === 'COLLARS') { b.textContent = 'COLLARS + GUARDS'; ch = true; }
  return ch;
 }
 function fixPop(root) {
  // the popup's card has no data-v: find the stick by its title
  const pt = root.querySelector('.pop17 .pt17'), nm = pt ? pt.textContent.trim() : '';
  const it = nm ? V17.I.find(x => x && x.slot === 'stick' && x.n === nm) : null;
  if (!legUnb(it)) return false;
  let ch = false;
  for (const sp of root.querySelectorAll('.pop17 .pi17 > span')) {
   const t = sp.innerHTML;
   let t2 = t;
   if (/WHAT IT DOES:/.test(t)) t2 = t.replace(/(<\/b>\s*)([\s\S]*)$/, (m, a, b) => a + fixEff(it, b));
   else if (it.id === NUT && /STICK BOX/.test(t) && t.indexOf('D POLES ONLY') < 0) t2 = t.replace(/STICK BOX/, 'STICK BOX (D POLES ONLY)');
   if (t2 !== t) { sp.innerHTML = t2; ch = true; }
  }
  return ch;
 }
 function post(h) {
  if (off() || typeof h !== 'string' || h.indexOf('lockList') < 0) return h;
  texts();
  const T = D.createElement('template');
  T.innerHTML = h;
  const L = T.content.querySelector('#lockList');
  if (!L) return h;
  let ch = false;
  if (!off('lk')) try { ch = restructure(L) || ch; } catch (e) { fail('lk', e); }
  if (!off('ty')) { try { ch = byType(L) || ch; } catch (e) { fail('ty', e); } try { ch = tabs(T.content) || ch; } catch (e) { fail('tabs', e); } }
  try { ch = fixPop(T.content) || ch; } catch (e) { fail('pop', e); }
  if (ch) LOG.lk++;
  return ch ? T.innerHTML : h;
 }
 LOG.post = post;
 function hookLk() {
  try {
   if (typeof PANEL_RENDER !== 'object' || !PANEL_RENDER || typeof PANEL_RENDER.locker17 !== 'function') return false;
   if (PANEL_RENDER.locker17.__s612) return true;
   const R0 = PANEL_RENDER.locker17;
   const R1 = function () { const h = R0.apply(this, arguments); try { return post(h); } catch (e) { fail('post', e); return h; } };
   for (const k in R0) { try { R1[k] = R0[k]; } catch (e) {} }
   R1.__s612 = 1;
   PANEL_RENDER.locker17 = R1;
   // v601lkfix's setter wraps whatever is set; make sure our flag survives on the new top
   try { if (!PANEL_RENDER.locker17.__s612) PANEL_RENDER.locker17.__s612 = 1; } catch (e) {}
   return true;
  } catch (e) { fail('hookLk', e); return false; }
 }
 if (!hookLk()) { let n = 0; const iv = setInterval(() => { if (hookLk() || ++n > 60) clearInterval(iv); }, 500); }
 setTimeout(() => { try { if (PANEL_RENDER.locker17 && !PANEL_RENDER.locker17.__s612) hookLk(); } catch (e) {} }, 4500);
})();
