/* v616fix.js - BAGGA LAX 1.6 B14 (Friday). Load LAST (end of the late loader list in v361p.js).
 * 1) LOBBY PANEL UNDER EVERY POPUP (kill __rl_no616pop)
 *  Bug (Charlie, B13 career lobby): the player STATS popup opened, but BACK TO MODES, PLAY CAREER and "CAREER CARD: PLAY OR
 *   SIM" were drawn ON TOP of it, covering THIS SEASON.
 *  Cause: v604 draws the lobby and then its popups (card close-up / stats, ASK22 confirms, tutorial, gear pickers, crew pick,
 *   help) last, so they sit on top. But the mode-lobby add-ons (v609lobby overlay, v609flow career line, v612 career line +
 *   special chip) paint AFTER v604 has finished, i.e. over the popup. They only check "the lobby was drawn this frame"
 *   (LOB604.LOG.lastLobby), never "a popup is up". (Their touch boxes were already off: v604 only registers PLAY with no popup.)
 *  Fix: v604 hands its own popup flag to TOUR17.draw(modal) as the very last call of the lobby draw. When that flag is on, the
 *   lobby-drawn-this-frame stamp is hidden for the rest of this frame, so every later lobby overlay (all modes: quick, box,
 *   pro, world, college, ultimate, franchise, career, special, online) skips itself; the stamp is put back after drawMenu.
 *   Overlays that ARE popups (END SEASON confirm, PICK A LEAGUE) are not v604 popups, so they still draw.
 * 2) BOX SHOES ONLY ON BOX PLAYERS (kill __rl_no616shoe)
 *  Bug (Charlie): "It's letting me put shoes on field players too."
 *  Cause: box shoes are 'cleats' slot items (w601 tag); items17 canEquip has no field/box footwear rule.
 *  Fix: rule = a box shoe can't go on a FIELD player (field id and not sent to box with a TRANSFER PORTAL). Applied to
 *   V17.canEquip + V17.equip (AUTO BEST, locker, card close-up, box gear UI, other add-ons), and the lobby / pregame CLEATS
 *   tray hides box shoes for a field player (same one-frame slot hide v612stk uses for the nutcracker). Box players keep
 *   field cleats (v614shoes draws them as shoes). Saves: a box shoe on a field player goes back to the locker.
 * 3) BACK / CLOSE taps on iPhone (kill __rl_no616tap)  - see the part 3 comment below.
 * No item ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FIX616) return;
 const L = Wn.FIX616 = { err: [], popHid: 0, shoeRefused: 0, shoeHid: 0, shoeMoved: 0, zfix: 0, cancelFire: 0 };
 const gb = () => !!Wn.__rl_v124gb;
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };

 /* ---------- 1) lobby overlays under popups ---------- */
 let held = null;   // the hidden lastLobby stamp (restored after drawMenu)
 function hookTour() {
  if (!Wn.TOUR17 || typeof TOUR17.draw !== 'function') return false;
  if (TOUR17.draw.__616) return true;
  const D0 = TOUR17.draw;
  const D1 = function (modal) {
   const r = D0.apply(this, arguments);
   try {
    if (modal && !Wn.__rl_no616pop && !gb() && Wn.LOB604 && LOB604.LOG && scr() === 'menu') {
     const LG = LOB604.LOG, t = performance.now() / 1e3;
     if (t - LG.lastLobby < .02) { held = LG.lastLobby; LG.lastLobby = -1e6; L.popHid++; L.popAt = t; }
    }
   } catch (e) { fail('tour', e); }
   return r;
  };
  D1.__616 = 1; TOUR17.draw = D1;
  return true;
 }
 if (!hookTour()) { let n = 0; const iv = setInterval(() => { if (hookTour() || ++n > 40) clearInterval(iv); }, 250); }
 L.popOpen = () => { try { return performance.now() / 1e3 - (L.popAt || -9) < .1; } catch (e) { return false; } };
 try {
  const DM0 = Wn.drawMenu;
  if (typeof DM0 === 'function') Wn.drawMenu = function () {
   held = null;
   try { return DM0.apply(this, arguments); }
   finally { if (held != null) { try { LOB604.LOG.lastLobby = held; } catch (e) {} held = null; } }
  };
 } catch (e) { fail('dm', e); }

 /* ---------- 2) box shoes: box players only ---------- */
 const shoeOff = () => !!(Wn.__rl_no616shoe || gb());
 const BY = id => { try { return (id && V17.BY[id]) || null; } catch (e) { return null; } };
 const isShoe = id => { const it = BY(id); return !!(it && it.w601 && it.slot === 'cleats'); };
 const PPf = pid => { try { return typeof PP === 'function' ? PP(pid) : null; } catch (e) { return null; } };
 function fieldCtx642() {   // a FIELD lobby is up or a FIELD game is running
  const sc = (() => { try { return screen; } catch (e) { return ''; } })();
  try { if (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) return false; } catch (e) {}
  if (sc === 'card28' && !Wn.__rl_no643card) return false;   // his own card's equip screen: his own league decides (below)
  try {   // gear screen (Locker League / match gear): a FIELD team's lineup
   if (sc === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.tid) { const t = String(GEAR17.tid); return !(/^BX[A-Z]{3}$/.test(t) || (Wn.BCT612 && BCT612.isMine && BCT612.isMine(t))); }
  } catch (e) {}
  const G = (() => { try { return game; } catch (e) { return null; } })();
  if (G && sc !== 'menu' && sc !== 'gear17' && !G.over) return !G.box601;
  try { if (document.body.classList.contains('lob604on') && Wn.LOB604 && performance.now() / 1000 - LOB604.LOG.lastLobby < .5) return true; } catch (e) {}
  return false;
 }
 L.fieldCtx642 = fieldCtx642;
 function fieldOnly(pid, noCtx) {   // true = this player plays FIELD (no box shoes)
  if (pid == null) return false;
  // 1.6.2 (Charlie, Dec 9; kill __rl_no642shoe): a box player sent to FIELD with a TRANSFER PORTAL has field item rules
  //  (no box shoes), and a box player in a FIELD lineup (field lobby / field game: quick team, card team, online) can't wear
  //  box shoes there either. Box lobby / box game / box card close-ups unchanged.
  if (!Wn.__rl_no642shoe) {
   try { if (!noCtx && fieldCtx642()) return true; } catch (e) {}
   try { if (Wn.PT612 && typeof PT612.effBox === 'function') return !PT612.effBox(pid); } catch (e) {}
  }
  try { if (Wn.PT612 && typeof PT612.baseBox === 'function') return !PT612.baseBox(pid) && !PT612.isPt(pid); } catch (e) {}
  const p = PPf(pid);
  return !(/^BX[A-Z]{3}-\d+$/.test(String(pid)) || (p && p.box601));
 }
 function why(pid, id) {
  if (shoeOff() || !isShoe(id) || !PPf(pid)) return null;
  if (!fieldOnly(pid)) return null;
  let bx = false; try { bx = !!(Wn.PT612 && PT612.effBox(pid)); } catch (e) {}
  return bx ? 'NO BOX SHOES IN FIELD LINEUPS - HE WEARS CLEATS HERE' : 'BOX SHOES ARE FOR BOX PLAYERS - FIELD PLAYERS WEAR CLEATS';
 }
 L.shoeWhy = why;
 const wrapCan = f => { const g = function (pid, id) { return why(pid, id) || f.apply(this, arguments); }; g.__616 = 1; return g; };
 const wrapEq = f => { const g = function (pid, id) {
  const w = why(pid, id);
  if (w) { L.shoeRefused++; try { if (typeof V17.toast === 'function') V17.toast(w, '#ff9a8a'); } catch (e) {} return false; }
  return f.apply(this, arguments);
 }; g.__616 = 1; return g; };
 function hookV17() {
  if (!Wn.V17 || typeof V17.canEquip !== 'function') return false;
  if (!V17.canEquip.__616) V17.canEquip = wrapCan(V17.canEquip);
  if (typeof V17.equip === 'function' && !V17.equip.__616) V17.equip = wrapEq(V17.equip);
  return true;
 }
 // CLEATS tray (items17 drawTray lists trayIds() with its internal canEquip): box shoes are hidden for a field player for
 // this one draw (slot cleared, put back right after, before any tap can run)
 let hid = [];
 function showAll() { for (const it of hid) if (!it.slot) it.slot = 'cleats'; hid = []; }
 function hideShoes() {
  try { for (const it of V17.I) if (it && it.w601 && it.slot === 'cleats') { it.slot = null; hid.push(it); } } catch (e) {}
  if (hid.length) { L.shoeHid++; try { queueMicrotask(showAll); } catch (e) {} setTimeout(showAll, 0); }
 }
 function hookTray() {
  if (!Wn.SLOTS609 || typeof SLOTS609.tray !== 'function') return false;
  if (SLOTS609.tray.__616) return true;
  const T0 = SLOTS609.tray;
  const T1 = function (T, Lw, pid, live, H) {
   try { if (!shoeOff() && T && T.slot === 'cleats' && pid != null && fieldOnly(pid)) hideShoes(); } catch (e) { fail('hide', e); }
   try {
    if (H && typeof H === 'object' && !shoeOff()) {
     const H2 = Object.assign({}, H);
     if (typeof H.canEquip === 'function') H2.canEquip = wrapCan(H.canEquip);
     if (typeof H.equip === 'function') H2.equip = wrapEq(H.equip);
     arguments[4] = H2;
    }
   } catch (e) { fail('tray', e); }
   return T0.apply(this, arguments);
  };
  T1.__616 = 1; SLOTS609.tray = T1;
  return true;
 }
 if (!hookV17() || !hookTray()) { let n = 0; const iv = setInterval(() => { const a = hookV17(), b = hookTray(); if ((a && b) || ++n > 40) clearInterval(iv); }, 250); }
 // saves from before this rule: a box shoe on a field player goes back to the locker
 function cleanup() {
  if (shoeOff() || !Wn.V17) return 0;
  let S = null; try { S = V17.ST(); } catch (e) {}
  if (!S) return 0;
  let n = 0, card = false;
  const C = (() => { try { return Wn.V28 && V28.cardStore ? V28.cardStore() : null; } catch (e) { return null; } })();
  const stores = [S.equip, S.mequip, S.wequip].concat(Object.values(S.tequip || {}));
  if (C) stores.push(C);
  for (const s of stores) {
   if (!s || typeof s !== 'object') continue;
   for (const pid in s) {
    const e = s[pid];
    if (!e || !e.cleats || !isShoe(e.cleats) || !PPf(pid) || !fieldOnly(pid, true)) continue;
    const e2 = Object.assign({}, e); delete e2.cleats; s[pid] = e2; n++;
    if (s === C) card = true;
   }
  }
  if (n) { L.shoeMoved += n; try { V17.save(); } catch (e) {} if (card) try { V28.save(); } catch (e) {} }
  return n;
 }
 L.cleanup = cleanup;
 setTimeout(() => { try { cleanup(); } catch (e) { fail('clean', e); } }, 1600);
 setInterval(() => { try { const s = scr(); if (s === 'menu' || s === 'gear17') cleanup(); } catch (e) { fail('clean2', e); } }, 4000);
})();

/* ---------- 4) WINTER PASS shop tile art (kill __rl_no616wp) ----------
 * Ask (Charlie): the WINTER PASS tile showed a player picture (Johnny Tally icon). Now a big block with "WINTER PASS" like
 * the GAME PASS tile (.bp17, same size), in icy colours (white / ice blue, snow dots). v602shop builds the tile; we only swap
 * its <img> for the block in the shop HTML. */
(function () {
 const Wn = window, D = document;
 const off = () => !!(Wn.__rl_no616wp || Wn.__rl_v124gb);
 try {
  const st = D.createElement('style'); st.id = 'wp616css';
  st.textContent = '#panel .bp17.wp616{background:radial-gradient(circle at 20% 18%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 74% 30%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 38% 78%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 84% 84%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 56% 10%,#fff 0 1px,transparent 1.5px),linear-gradient(#f4fbff,#9fdcf5 60%,#5cb8e0);color:#0b2a44;text-shadow:0 1px 0 #fff;flex:0 0 auto}';
  (D.head || D.documentElement).appendChild(st);
 } catch (e) {}
 const RE = /(<div class="spk17 w602" id="w602tile">)<img[^>]*>/;
 function wrap() {
  const cur = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.shop17;
  if (typeof cur !== 'function' || cur.__wp616) return;
  const f = function () {
   const h = cur.apply(this, arguments);
   try { if (!off() && typeof h === 'string' && RE.test(h)) return h.replace(RE, '$1<div class="bp17 wp616">WINTER<br>PASS</div>'); } catch (e) {}
   return h;
  };
  for (const k of Object.keys(cur)) { try { f[k] = cur[k]; } catch (e) {} }
  f.__wp616 = 1; PANEL_RENDER.shop17 = f;
 }
 wrap(); setTimeout(wrap, 1500); setInterval(() => { try { if (screen === 'shop17') wrap(); } catch (e) {} }, 700);
})();

/* ---------- 5) FIELD REF = BLACK BALL CAP (kill __rl_no616cap) ----------
 * Bug (Charlie): field refs wore a helmet. Cause: v603ref made the field ref from the player frame and only recoloured the
 * helmet pixels black, so the whole helmet shape (crown + back flap) stayed. Fix: the field ref frames (ref603_idle, run0-3)
 * get a ball cap: black crown with a short brim over the eyes, bare head / neck under it. Box ref frames (refbx603_) are
 * untouched (box helmet). RL12 mirrors the frame, so every facing uses it. */
(function () {
 const Wn = window;
 if (Wn.__rl_no616cap || Wn.__rl_v124gb) return;
 const T = ['.....ooooo.....', '...ookkkkkoo...', '..okkkkkkkkko..', '.okkkkkkkkkkko.', '.osskkkkkkkkkkko', 'osssssSSSZSSSSo', 'oossssSSSSSSSSS'];
 let done = false;
 function cap() {
  if (done) return true;
  if (typeof RL12 === 'undefined' || !RL12.FR || !RL12.FR.ref603_idle) return false;
  for (const n of ['idle', 'run0', 'run1', 'run2', 'run3']) {
   const f = RL12.FR['ref603_' + n]; if (!f || f.cap616) continue;
   const rows = f[3].slice(); let t = -1, x0 = 0;
   for (let r = 0; r < rows.length; r++) { const i = rows[r].indexOf('ooooo'); if (i >= 0 && rows[r + 1] && /k/.test(rows[r + 1])) { t = r; x0 = i - 5; break; } }
   if (t < 0) continue;
   for (let k = 0; k < T.length && t + k < rows.length; k++) {
    let row = rows[t + k].split('');
    const tp = T[k];
    for (let c = 0; c < tp.length; c++) { const x = x0 + c; if (x < 0) continue; while (row.length <= x) row.push('.'); row[x] = tp[c]; }
    // clear what is left of the old helmet on this row (to the left of the template)
    for (let x = 0; x < x0; x++) if (row[x] === 'k') row[x] = '.';
    rows[t + k] = row.join('');
   }
   const w = Math.max.apply(null, rows.map(r => r.length));
   const nf = [f[0], f[1], f[2], rows.map(r => r.padEnd(w, '.'))]; nf.cap616 = 1;
   RL12.FR['ref603_' + n] = nf;
  }
  done = true; return true;
 }
 if (!cap()) { let n = 0; const iv = setInterval(() => { if (cap() || ++n > 60) clearInterval(iv); }, 250); }
})();

/* ---------- 3) BACK / CLOSE taps on iPhone (kill __rl_no616tap) ----------
 * Bug (Charlie, B13 iPhone): "back buttons aren't working" again. v611fix fires a button on finger-up, but two cases were left:
 *  a) canvas buttons are #ui .hb elements stacked in CREATION order, not in the order they are drawn: a button made earlier
 *     (lobby PLAY, a full-screen popup BLOCK from a past frame) can sit ABOVE one registered later in the same frame (a popup's
 *     BACK / CLOSE), so the finger lands on the wrong element (v611 then sees a different button at lift and drops the tap).
 *     Fix: after each syncUI every .hb gets z-index = its draw order (later drawn = on top), same as what you see.
 *  b) iOS sends touchcancel instead of touchend when the page changes under a still finger or a system edge gesture starts
 *     (back buttons sit in the top-left corner). v611 just dropped the tap. Fix: a touchcancel on a button, finger still
 *     (< 9 px), < 700 ms, the same button (or its rebuilt twin) still at that point (elementFromPoint), not in a scroll list
 *     -> that button's click runs once (the v611 duplicate guard still blocks a second click). */
(function () {
 const Wn = window, D = document;
 const off = () => !!(Wn.__rl_no616tap || Wn.__rl_v124gb);
 const L = Wn.FIX616;
 try {
  const S0 = Wn.syncUI;
  if (typeof S0 === 'function') Wn.syncUI = function () {
   const r = S0.apply(this, arguments);
   if (off()) return r;
   try {
    const seen = new Set(); let z = 1;
    for (const s of uiSpecs) {
     if (seen.has(s.key)) continue; seen.add(s.key);
     const e = uiEls.get(s.key); if (!e || !e.el) continue;
     const zs = String(z++); if (e.el.style.zIndex !== zs) { e.el.style.zIndex = zs; L.zfix++; }
    }
   } catch (e) {}
   return r;
  };
 } catch (e) {}
 const SEL = '#ui .hb, #panel [data-a], button, [role=button]';
 let T = null;
 if (L) { L.reset3 = () => { T = null; }; L.age3 = () => T ? performance.now() - T.t0 : 0; }   // B15 v617touch: app switch / banner resets
 const scroller = el => { for (let p = el && el.parentElement; p && p !== D.body; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 2) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY)) return p; } return null; };
 const ident = el => el.classList.contains('hb') ? '#ui .hb[data-k="' + CSS.escape(el.dataset.k || '') + '"]' : el.dataset && el.dataset.a != null ? '#panel [data-a="' + CSS.escape(el.dataset.a) + '"]' + (el.dataset.v != null ? '[data-v="' + CSS.escape(el.dataset.v) + '"]' : ':not([data-v])') : el.id ? '#' + CSS.escape(el.id) : null;
 Wn.addEventListener('touchstart', e => {
  T = null;
  if (off() || !e.touches || e.touches.length !== 1) return;
  try {
   const t = e.changedTouches[0], el = e.target && e.target.closest ? e.target.closest(SEL) : null;
   if (!el || el.disabled || scroller(el)) return;
   T = { id: t.identifier, x: t.clientX, y: t.clientY, mx: t.clientX, my: t.clientY, t0: performance.now(), el: el, sel: ident(el), ev: e };
  } catch (x) { T = null; }
 }, { passive: true, capture: true });
 Wn.addEventListener('touchmove', e => { if (!T) return; for (const t of e.changedTouches) if (t.identifier === T.id) { T.mx = t.clientX; T.my = t.clientY; if (Math.hypot(t.clientX - T.x, t.clientY - T.y) > 9) T = null; } }, { passive: true, capture: true });
 Wn.addEventListener('touchend', () => { T = null; }, { passive: true, capture: false });
 Wn.addEventListener('touchcancel', e => {
  const R = T; T = null;
  if (!R || off() || R.ev.defaultPrevented) return;
  try {
   if (performance.now() - R.t0 > 700) return;
   let el = R.el.isConnected ? R.el : (R.sel ? D.querySelector(R.sel) : null);
   if (!el || el.disabled) return;
   const top = D.elementFromPoint(R.mx, R.my), at = top && top.closest ? top.closest(SEL) : null;
   if (!(at === el || (at && R.sel && at.matches(R.sel)))) return;
   L.cancelFire++;
   at.click();
  } catch (x) {}
 }, { passive: true, capture: true });
})();

/* ---------- 6) SHOT BUTTONS ONLY IN LIVE PLAY (kill __rl_no616hud) ----------
 * Bug (Charlie): BTB / FAKE / PASS / JUMP and HIT / CHECK showed over the PAUSE menu and other screens.
 * Cause: v614 draws its column whenever screen is 'live' / 'defense'; PAUSE (paused flag), the goal celly (game.c17), confirm
 *  popups (ASK22) and DOM panels / dialogs keep that screen underneath. Fix: for those frames v614's render step is told it is
 *  off (its own __rl_no614btn test, set only around render), so it draws nothing and registers no touch boxes. */
(function () {
 const Wn = window, D = document;
 const off = () => !!(Wn.__rl_no616hud || Wn.__rl_v124gb);
 function blocked() {
  try {
   if (typeof paused !== 'undefined' && paused) return true;
   const G = typeof game !== 'undefined' ? game : null;
   if (G && (G.c17 || G.over)) return true;
   if (typeof ASK22 !== 'undefined' && ASK22) return true;
   const p = D.getElementById('panel'); if (p && p.offsetParent && p.innerHTML.length > 20 && getComputedStyle(p).display !== 'none') return true;
   if (D.querySelector('[role=dialog]:not([hidden]), #pt612dlg, #acct23')) { for (const e of D.querySelectorAll('[role=dialog], #pt612dlg, #acct23')) if (e.offsetParent || getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none') return true; }
  } catch (e) {}
  return false;
 }
 Wn.FIX616.hudBlocked = blocked;
 function wrap() {
  const R0 = Wn.render;
  if (typeof R0 !== 'function' || R0.__616) return;
  const R1 = function () {
   let s = null;
   try { const sc = screen; if (!off() && (sc === 'live' || sc === 'defense') && blocked() && !Wn.__rl_no614btn) { s = true; hiding = true; Wn.__rl_no614btn = true; Wn.FIX616.hudHid = (Wn.FIX616.hudHid | 0) + 1; } } catch (e) {}
   try { return R0.apply(this, arguments); } finally { if (s) { Wn.__rl_no614btn = false; hiding = false; } }
  };
  R1.__616 = 1; Wn.render = R1;
  // while hidden v614 still "owns" the column, so v609 / v507 / v555 do not draw their old buttons instead
  try { if (Wn.HUD614 && typeof HUD614.own === 'function' && !HUD614.own.__616) { const O0 = HUD614.own; const O1 = function () { return hiding ? true : O0.apply(this, arguments); }; O1.__616 = 1; HUD614.own = O1; } } catch (e) {}
 }
 let hiding = false;
 wrap();
})();

/* ---------- 7) BTB / FAKE AIM CIRCLES AT ANY RANGE (kill __rl_no616circ) ----------
 * Bug (Charlie): "When I click BTB or FAKE the circles aren't popping up from far out."
 * Cause: v614 only hands an armed BTB / FAKE to the old circle versions (v609 purple / v507 red circles) when SHOT26's crease
 *  circles are up (near the cage); far out nothing was drawn, although B13 (v614 tap615) already gives far-out taps their
 *  rules: BTB = a tap on a circle does nothing (pull back + aim at a circle to BTB), FAKE = a tap on a circle fakes that way
 *  (you keep the ball, then pull back to shoot). Fix: while BTB / FAKE is armed and the crease circles are NOT up, the 4 aim
 *  circles are drawn at the cage (BTB purple, FAKE red - the same art), also during the pull-back aim. Close up nothing
 *  changes (the old circle versions draw + take the tap). Field + box + practice (same game screens). */
(function () {
 const Wn = window;
 const off = () => !!(Wn.__rl_no616circ || Wn.__rl_v124gb || Wn.__rl_no614btn);
 function far() { try { return !(SHOT26.circlesOn() && SHOT26.inTap()); } catch (e) { return false; } }
 function draw(k) {
  const SH = SHOT26, t = performance.now() / 1e3, R = SH.CFG.circR;
  const fill = k === 'btb' ? 'rgba(150,80,230,' : 'rgba(255,48,36,', line = k === 'btb' ? '#e6c8ff' : '#ff3b2e';
  for (const q of SH.circles()) {
   g.fillStyle = fill + (.5 + .15 * Math.sin(t * 9)).toFixed(2) + ')';
   g.beginPath(); g.arc(q.x + .5, q.y + .5, R, 0, Math.PI * 2); g.fill();
   g.strokeStyle = line; g.lineWidth = 1;
   g.beginPath(); g.arc(q.x + .5, q.y + .5, R - .5, 0, Math.PI * 2); g.stroke();
  }
  Wn.FIX616.circDraw = (Wn.FIX616.circDraw | 0) + 1;
 }
 const DPL0 = Wn.drawPlayers;
 if (typeof DPL0 === 'function') Wn.drawPlayers = function () {
  try {
   if (!off() && Wn.HUD614 && HUD614.ARM && screen === 'live' && Wn.SHOT26) {
    const k = HUD614.ARM.k, G = typeof game !== 'undefined' ? game : null, c = G && G.carrier;
    if ((k === 'btb' || k === 'fake') && c && c.team === 'O' && far() && !(HUD614.PF && HUD614.PF.on)) draw(k);
   }
  } catch (e) {}
  return DPL0.apply(this, arguments);
 };
})();

/* ---------- 8) ARMED BTB / FAKE: THE FIRST PULL-BACK SHOOTS (kill __rl_no616arm) ----------
 * Bug (Charlie): stick held, tap FAKE or BTB, pull back to shoot: "the shot doesn't go at first".
 * Cause: not the touches (the game tracks each finger by its own id). B13's far-out rule (v614 tap615) decided "a quick TAP
 *  on a circle" by the shot's HELD value <= .16 s, but SHOT26 sends held = power x 0.9 s from the PULL LENGTH, and every
 *  short pull or close-range shot has power .15 -> held .135. So a real short pull-back with BTB armed was swallowed (BTB far
 *  tap = nothing) and with FAKE armed it only faked; the 2nd, longer pull worked. A real tap on a circle far out never reached
 *  releaseShot at all (SHOT26 cancels a far tap with no pull), so the far-out circle taps did not work either.
 * Fix: tap615 is no longer guessed from held (every pull-back with BTB / FAKE armed is a shot: BTB = the BTB shot, FAKE =
 *  pump fake then the shot, as B12). A real tap is decided where the finger lifts (SHOT26.up: pull < its own pullMin and
 *  never pulled further): far out + armed + on a circle -> BTB: nothing (pull back + aim to BTB); FAKE: a fake that way
 *  only (v614's own fake-only path), then pull back to shoot. Close up nothing changes (the old circle versions). */
(function () {
 const Wn = window;
 if (!Wn.SHOT26 || !Wn.HUD614 || !HUD614.ARM) return;
 const off = () => !!(Wn.__rl_no616arm || Wn.__rl_v124gb || Wn.__rl_no614btn);
 let B13 = Wn.__rl_no615far;
 Object.defineProperty(Wn, '__rl_no615far', { configurable: true, get: () => B13 || !off() && !inFake, set: v => { B13 = v; } });
 let inFake = false;
 const CFG = SHOT26.CFG || {};
 const U0 = SHOT26.up;
 if (typeof U0 === 'function') SHOT26.up = function (pt, cancel) {
  try {
   const A = SHOT26.S && SHOT26.S.aim, k = HUD614.ARM.k;
   if (!off() && !cancel && A && pt && A.id === pt.id && (k === 'btb' || k === 'fake') && !A.tq && screen === 'live' && !(SHOT26.circlesOn() && SHOT26.inTap())) {
    const sc = pt.k || (typeof SCALE !== 'undefined' ? SCALE : 1), pull = Math.max(0, A.ax - A.tx) * sc, pm = CFG.pullMin || 20;
    if (pull < pm && (A.maxPull || 0) < pm) {
     const q = SHOT26.quad(A.wx, A.wy, true);
     if (q) {
      SHOT26.S.aim = null;
      Wn.FIX616.farTap = (Wn.FIX616.farTap | 0) + 1;
      if (k === 'fake') {   // v614 fakes to the OTHER side of the corner it is given: hand it the mirrored corner
       inFake = true;
       try { Wn.releaseShot(.1, (q.corner + 2) % 4); } finally { inFake = false; }
      }
      return;
     }
    }
   }
  } catch (e) { Wn.FIX616.err.push('up: ' + String(e && e.message || e).slice(0, 100)); }
  return U0.apply(this, arguments);
 };
})();

/* ---------- 9) PASSER PRO: NO TAP PASSES (kill __rl_no616pp) ----------
 * Bug (Charlie): with PASSER PRO on, tapping ANYWHERE still passed. Rule: in PASSER PRO the PASS button passes (to the
 *  teammate the stick points at); a tap on a teammate or on open space does not. SHOOTER PRO (and tutorials) keep tap-to-pass.
 * Cause: v472 PASSER PRO was built as "tap the right side = pass to the ring target", through game.js inUp -> throwPass.
 * Fix: while game.js inUp runs (a finger lifting on the field) in PASSER PRO, its throwPass is not run. The PASS button
 *  (v614, pointerdown), controller passes, the wall pass (double tap on the boards: no button for it, so it stays) and
 *  shots / dodges / pick calls are untouched. */
(function () {
 const Wn = window;
 const off = () => !!(Wn.__rl_no616pp || Wn.__rl_v124gb);
 let inUpNow = 0;
 const passer = () => { try { return !!(Wn.V472PASS && V472PASS.mode() === 'passer'); } catch (e) { return false; } };
 const IU0 = Wn.inUp;
 if (typeof IU0 === 'function') Wn.inUp = function () { inUpNow++; try { return IU0.apply(this, arguments); } finally { inUpNow--; } };
 function wrapTP() {
  const T0 = Wn.throwPass;
  if (typeof T0 !== 'function' || T0.__616) return;
  const T1 = function () {
   try {
    const G = typeof game !== 'undefined' ? game : null;
    if (inUpNow > 0 && !off() && passer() && G && !G.tutorial && screen === 'live') { Wn.FIX616.ppBlock = (Wn.FIX616.ppBlock | 0) + 1; return false; }
   } catch (e) {}
   return T0.apply(this, arguments);
  };
  T1.__616 = 1; Wn.throwPass = T1;
 }
 wrapTP();
})();
