/* v631gfix.js - BAGGA LAX 1.6 B30 (Friday): GEAR-ON-SPRITE FIXES + PORTAL GEAR RULE + ADVENT LOBBY SPOT.
 * 1) STICK HEAD vs HEAD GEAR (Charlie, box lobby videos: ELF EARS "right ear looks wrong, should be UNDER the stick head,
 *    missing pixels", ELF HAT "stick head = white blob", antlers / Santa hat / beard same family).
 *    Cause: the head-gear frame variants ('~x612e' ears, '~x610a/e/..' antlers + elf hat, '~h' Santa hat, '~x631..') draw
 *    their pixels INTO the stick cells (M / m / n head, X shaft) of the frame when the stick stands next to the head (box
 *    lobby hero, bx_lobby0 + the cage idles bx_lobby_cg1-3, box idles). The current stick model (v590stick) finds the head
 *    from those cells, so a half-overwritten head was cut / mis-placed / drawn as a plain white blob, and the ear outline
 *    was lost where it touched the head.
 *    Fix: every such variant gets the frame's own stick cells back (same place after the variant's padding), so the stick
 *    is drawn OVER the ear / hat / antler (ear behind the stick head, as asked) and the head renderer sees the real head.
 *    Only variants built on a frame that already has its final stick (the suffix after the head gear has no stick step).
 *    Hooks: the outermost frame pickers (frame12, draw12ns, lobbyFrame, vsFrame, VAR601.variant) + v631art's own chain.
 *    Kill: window.__rl_no631stk.
 * 2) TRANSFER PORTAL gear (Charlie): a card keeps his items after a portal move (gear is stored per player id - kept);
 *    items his NEW league can't use go back to the locker: field -> box = VISOR + LEATHER helmets (the box gear rules,
 *    BOXGEAR602.banned, incl. baggy / short shorts on a box goalie); box -> field = BOX SHOES (SHOES601.isShoe). Every
 *    loadout (main, match, world, team, card) is cleaned for that player at the moment of the move. Kill: __rl_no631pt.
 * 3b) B30h: with a big lobby hero (Clause / box goalie) no spot was free and it fell back to the shelf: now it then sits
 *    icon-only at the right end above STATS (kill __rl_no631advf). Shelf only if there is no STATS button at all.
 * 3) ADVENT CALENDAR in the box lobby sat on the trophy shelf (covered the trophies). It now sits right above the lobby
 *    STATS button (same art, same tap = open the calendar); shelf spot unused. Falls back to the old spot when the STATS
 *    button is not on screen. Kill: __rl_no631adv.
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.X631G || Wn.__rl_no631 || Wn.__rl_v124gb || typeof RL12 === 'undefined' || !RL12.FR) return;
 const LOG = { err: 0, errs: [], fixed: 0, cells: 0, pt: [], adv: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };

 /* ================= 1) stick cells back in head-gear variants ================= */
 const offS = () => !!(Wn.__rl_no631stk || Wn.__rl_no631);
 const GEAR = /^(x61[02][a-z]*|x631[a-z]*|h[a-z]*)$/;   // head-gear variant steps (h = Santa hat; NOT h622)
 const STICK = c => c === 'M' || c === 'm' || c === 'n' || c === 'X';
 const DONE = new Set();
 function protect(n) {
  try {
   if (offS() || typeof n !== 'string' || DONE.has(n) || n.indexOf('~') < 0) return n;
   const parts = n.split('~');
   let i = 1; while (i < parts.length && !GEAR.test(parts[i])) i++;
   if (i >= parts.length) { DONE.add(n); return n; }
   // everything after the first head-gear step must be head gear too (a later stick step rebuilt the stick itself)
   for (let j = i; j < parts.length; j++) if (!GEAR.test(parts[j])) { DONE.add(n); return n; }
   // my elves' short body moves rows: not a plain padding - v631art protects its own steps before that
   if (parts.slice(i).some(p => /^x631[a-z]*s/.test(p))) { DONE.add(n); return n; }
   const base = parts.slice(0, i).join('~'), fb = RL12.FR[base], fv = RL12.FR[n];
   if (!fb || !fv || fb === fv || !fb[3] || !fv[3]) return n;
   DONE.add(n);
   const dx = fv[0] - fb[0], dy = fv[1] - fb[1];
   const R = fv[3].map(r => [...r]); let ch = 0;
   fb[3].forEach((row, y) => { [...row].forEach((c, x) => { if (!STICK(c)) return; const yy = y + dy, xx = x + dx; if (R[yy] && xx >= 0 && xx < R[yy].length && R[yy][xx] !== c) { R[yy][xx] = c; ch++; } }); });
   if (ch) { RL12.FR[n] = [fv[0], fv[1], fv[2], R.map(r => r.join(''))]; LOG.fixed++; LOG.cells += ch; }
   return n;
  } catch (e) { fail('protect', e); return n; }
 }
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function () { return protect(F0.apply(this, arguments)); };
  for (const fn of ['lobbyFrame', 'vsFrame']) { const L0 = Wn[fn]; if (typeof L0 === 'function') Wn[fn] = function () { return protect(L0.apply(this, arguments)); }; }
  const D0 = Wn.draw12ns;
  if (typeof D0 === 'function') Wn.draw12ns = function (name) { if (typeof name === 'string' && name.indexOf('~') > 0) protect(name); return D0.apply(this, arguments); };
  if (Wn.VAR601 && typeof VAR601.variant === 'function') { const V0 = VAR601.variant; VAR601.variant = function () { return protect(V0.apply(this, arguments)); }; }
  if (Wn.V17 && typeof V17.drawP === 'function') { const P0 = V17.drawP; V17.drawP = function (gx, n) { if (typeof n === 'string' && n.indexOf('~') > 0) protect(n); return P0.apply(this, arguments); }; }
  if (typeof Wn.lobbyBake === 'function') { const B0 = Wn.lobbyBake; Wn.lobbyBake = function (name) { if (typeof name === 'string' && name.indexOf('~') > 0) protect(name); return B0.apply(this, arguments); }; }
 } catch (e) { fail('wrap', e); }

 /* ================= 2) TRANSFER PORTAL: gear the new league can't use goes back to the locker ================= */
 const offP = () => !!(Wn.__rl_no631pt || Wn.__rl_no631);
 function badFor(pid, box, slot, id) {
  if (!id) return false;
  try {
   if (box) return !!(Wn.BOXGEAR602 && BOXGEAR602.banned && BOXGEAR602.banned(pid, slot, id));
   return slot === 'cleats' && !!(Wn.SHOES601 && SHOES601.isShoe && SHOES601.isShoe(id));
  } catch (e) { return false; }
 }
 function stores() {
  const S = Wn.V17 && V17.ST ? V17.ST() : null, out = [];
  if (S) { for (const k of ['equip', 'mequip', 'wequip']) if (S[k] && typeof S[k] === 'object') out.push(S[k]); if (S.tequip && typeof S.tequip === 'object') for (const t in S.tequip) if (S.tequip[t] && typeof S.tequip[t] === 'object') out.push(S.tequip[t]); }
  try { const c = Wn.V28 && V28.cardStore ? V28.cardStore() : null; if (c && typeof c === 'object') out.push(c); } catch (e) {}
  return out;
 }
 function cleanGear(pid, box) {
  const back = [];
  for (const st of stores()) for (const key of [pid, 'w:' + pid]) {
   const e = st[key]; if (!e || typeof e !== 'object') continue;
   for (const slot of Object.keys(e)) if (badFor(pid, box, slot, e[slot])) { back.push(e[slot]); delete e[slot]; }
   if (!Object.keys(e).length) delete st[key];
  }
  if (back.length) {
   try { V17.save(); } catch (e) {}
   try { if (Wn.V28 && typeof V28.save === 'function') V28.save(); } catch (e) {}
   const nm = it => (V17.BY[it] && V17.BY[it].n) || it;
   try { V17.toast([...new Set(back)].map(nm).join(' + ') + (box ? ' - NOT IN BOX LAX: BACK IN YOUR LOCKER' : ' - BOX ONLY: BACK IN YOUR LOCKER'), '#d9b3ff'); } catch (e) {}
  }
  return back;
 }
 function hookPortal() {
  const P = Wn.PT612; if (!P || typeof P.use !== 'function' || P.use.__x631) return !!(P && P.use && P.use.__x631);
  const U0 = P.use;
  const U1 = function (pid) {
   const r = U0.apply(this, arguments);
   try { if (r && !offP()) { const box = !!P.effBox(pid), back = cleanGear(pid, box); LOG.pt.push([pid, box ? 'box' : 'field', back]); if (LOG.pt.length > 20) LOG.pt.shift(); } } catch (e) { fail('pt', e); }
   return r;
  };
  U1.__x631 = 1; P.use = U1;
  return true;
 }
 // the portal dialog calls its own use() (closure): the YES tap is caught here too
 try {
  document.addEventListener('click', ev => {
   try {
    const t = ev.target && ev.target.closest && ev.target.closest('[data-pt="yes"]'); if (!t || offP() || !Wn.PT612) return;
    const before = JSON.stringify(PT612.st && PT612.st().c || {});
    setTimeout(() => { try { const S = PT612.st(), now = S && S.c || {}; const was = JSON.parse(before); const ids = new Set(Object.keys(was).concat(Object.keys(now))); for (const pid of ids) if (!!was[pid] !== !!now[pid]) { const box = !!PT612.effBox(pid), back = cleanGear(pid, box); LOG.pt.push([pid, box ? 'box' : 'field', back, 'tap']); } } catch (e) { fail('pttap', e); } }, 0);
   } catch (e) {}
  }, true);
 } catch (e) { fail('ptclick', e); }

 /* ================= 3) ADVENT CALENDAR: above STATS in the box lobby ================= */
 const offA = () => !!(Wn.__rl_no631adv || Wn.__rl_no631 || Wn.__rl_no610 || Wn.__rl_no610adv);
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const boxLobby = () => { try { return scr() === 'menu' && !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()) && !(document.getElementById('panel') && document.getElementById('panel').offsetParent) && !document.querySelector('.adv610,.pv602,.cp600,.x610pop,.x631pop') && (Wn.__rl_no646adv || !((typeof lobby !== 'undefined' && lobby && lobby.card) || (Wn.V17 && V17.pop && V17.pop()))); } catch (e) { return false; } };   // 1.6.2 Dec 10: not over a STATS card / popup
 let statsBox = null;
 try {   // the lobby STATS button (v617ll / v604lobby armBtn -> button()): remember where it is drawn this frame
  const B0 = Wn.button;
  if (typeof B0 === 'function') Wn.button = function (label, x, y, w, h) { if (label === 'STATS' && typeof x === 'number') statsBox = { x, y, w, h, t: performance.now() }; return B0.apply(this, arguments); };
  const A0 = Wn.armBtn;
  if (typeof A0 === 'function') Wn.armBtn = function (label, x, y, w, h) { if (label === 'STATS' && typeof x === 'number') statsBox = { x, y, w, h, t: performance.now() }; return A0.apply(this, arguments); };
 } catch (e) { fail('stats', e); }
 function statsNow() {
  try { const u = uiSpecs.find(s => s && s.label === 'STATS'); if (u) return { x: u.x, y: u.y, w: u.w, h: u.h }; } catch (e) {}
  if (statsBox && performance.now() - statsBox.t < 600) return statsBox;
  try { if (Wn.LL617 && LL617.stats) return LL617.stats; } catch (e) {}
  return null;
 }
 // where the lobby hero (+ his name / number under him) is: nothing may cover him
 let heroBox = null;
 try {
  const L0 = Wn.lobbyHero;
  if (typeof L0 === 'function') Wn.lobbyHero = function (cx, feetY, pos, kit, skin, gray, k, t, alpha, slide, flip, side) {
   try { if (!side && boxLobby()) { const n = lobbyFrame(pos, side), f = RL12.FR[n]; if (f) { const x0 = lobbyHeroGeo(cx, pos, k, flip, side).x0 + Math.round(slide || 0); heroBox = { x0: x0, y0: Math.round(feetY - f[1] * k), x1: x0 + f[3][0].length * k, y1: feetY + 26, t: performance.now() }; LOG.hero = heroBox; } } } catch (e) {}
   return L0.apply(this, arguments);
  };
 } catch (e) { fail('hero', e); }
 const hitsAny = (x0, y0, x1, y1, skip) => {
  const ov = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0, r = { x0, y0, x1, y1 };
  if (x0 < 1 || y0 < 1 || x1 > W - 1 || y1 > H - 1) return true;
  if (heroBox && performance.now() - heroBox.t < 800 && ov(r, heroBox)) return true;
  try { for (const u of uiSpecs) { if (!u || u === skip || u.label === 'ADVENT CALENDAR' || u.w >= W * .9) continue; if (ov(r, { x0: u.x, y0: u.y, x1: u.x + u.w, y1: u.y + u.h })) return true; } } catch (e) {}
  return false;
 };
 // first free spot: above STATS (with its label, then icon only), right of STATS, left of STATS
 function place(s, C) {
  const lw = Math.max(textW('ADVENT'), textW(C.picks > 0 ? C.picks + ' PICKS' : 'DEC ' + C.day)) + 4, w = 24, h = 19;
  const cand = [
   ['above', Math.round(s.x), Math.round(s.y) - h - 4, lw], ['above', Math.round(s.x), Math.round(s.y) - h - 4, 0],
   ['aboveC', Math.round(s.x + s.w / 2 - w / 2), Math.round(s.y) - h - 4, 0], ['aboveR', Math.round(s.x + s.w - w), Math.round(s.y) - h - 4, 0],
   ['right', Math.round(s.x + s.w) + 5, Math.round(s.y + s.h / 2 - h / 2), 0], ['left', Math.round(s.x) - w - 5, Math.round(s.y + s.h / 2 - h / 2), 0]
  ];
  for (const [k, x, y, l] of cand) if (!hitsAny(x - 2, y - 5, x + w + 2 + (l ? 4 + l : 0), y + h + 2)) return { k, x, y, lw: l };
  return null;
 }
 function drawCal(C, x, y, labelW) {
  const t = performance.now() / 1000, ready = C.picks > 0, w = 24, h = 19;
  const sh = ready && (t % 1.6) < .5 ? Math.round(Math.sin(t * 40) * 1.5) : 0; x += sh;
  rect(x + 1, y + 2, w, h, 'rgba(0,0,0,.45)'); rect(x, y, w, h, '#000'); rect(x + 1, y + 1, w - 2, h - 2, '#1f7a32');
  rect(x + 1, y + 1, w - 2, 4, '#c8202a'); rect(x + 1, y + 1, w - 2, 1, '#f4f4f4');
  rect(x + 5, y - 1, 2, 3, '#ffcc33'); rect(x + w - 7, y - 1, 2, 3, '#ffcc33');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const n = r * 5 + c, op = C.S && C.S.open && C.S.open[n + 1]; rect(x + 2 + c * 4, y + 6 + r * 4, 3, 3, op ? '#0f1a22' : (n % 3 === 0 ? '#ffcc33' : n % 3 === 1 ? '#f4f4f4' : '#e8262b')); }
  if (labelW > 0) { try { text('ADVENT', x + w + 4, y + 3, 1, '#ffe14d', 'left', '#000'); text(ready ? C.picks + ' PICK' + (C.picks > 1 ? 'S' : '') : 'DEC ' + C.day, x + w + 4, y + 11, 1, ready ? '#ffffff' : '#9fb2bd', 'left', '#000'); } catch (e) {} }
  if (ready) { const bx = x + w - 7, by = y - 5, pul = Math.floor(t * 4) % 2; rect(bx - 1, by, 9, 9, '#000'); rect(bx, by + 1, 7, 7, pul ? '#ff3b2e' : '#e8262b'); rect(bx + 3, by + 2, 1, 3, '#ffffff'); rect(bx + 3, by + 6, 1, 1, '#ffffff'); }
  hit('ADV610', x - 2, y - 5, w + 2 + Math.max(0, labelW), h + 7, () => { try { ADV610.open(); } catch (e) {} }, 'ADVENT CALENDAR');
 }
 try {
  const RD0 = Wn.render;
  if (typeof RD0 === 'function') Wn.render = function () {
   const on = !offA() && boxLobby() && !!(Wn.ADV610 && ADV610.cal);
   let C = null; try { if (on) C = ADV610.cal(); } catch (e) {}
   if (!(C && C.live)) return RD0.apply(this, arguments);
   const was = Wn.__rl_no610adv; Wn.__rl_no610adv = true;   // v610advent's own (shelf) drawing skips this frame; restored right after
   let r;
   try { r = RD0.apply(this, arguments); } finally { Wn.__rl_no610adv = was; }
   try {
    const s = statsNow();
    g.save();
    try {
     g.setTransform(RR, 0, 0, RR, 0, 0);
     const p = s ? place(s, C) : null;
     if (p) { drawCal(C, p.x, p.y, p.lw); LOG.adv++; LOG.spot = p.k; }
     else if (s && !Wn.__rl_no631advf) { drawCal(C, Math.round(s.x + s.w - 24), Math.round(s.y) - 19 - 4, 0); LOG.adv++; LOG.spot = 'aboveF'; }   /* B30h: a big hero (box goalie) blocked every free spot -> still above STATS, never the trophy shelf */
     else { const q = ADV610.spot ? ADV610.spot() : { x: Math.round(W * .585), y: 156 }; drawCal(C, q.x, q.y, 34); LOG.spot = 'shelf'; }
    } finally { g.restore(); }
   } catch (e) { fail('adv', e); }
   return r;
  };
 } catch (e) { fail('wrapR', e); }

 let n = 0; const iv = setInterval(() => { if (hookPortal() || ++n > 60) clearInterval(iv); }, 500);
 hookPortal();
 Wn.X631G = { LOG, protect, cleanGear, badFor, statsNow };
})();
