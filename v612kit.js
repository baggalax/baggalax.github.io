/* v612kit.js - BAGGA LAX 1.6 B12 (Friday): special kits = UNIFORM format, UGLY SWEATER in the UNIFORM list + it really goes on.
 * Bugs (Charlie, LOCKER ROOM > UNIFORMS):
 *  1) "ALL uniforms need to be in uniform format not look like a player" - the UGLY SWEATER KIT tile drew a full player
 *     (v610 lockerBlock baked a lobby sprite) and its item icon (shop / pass / packs / advent / reward popups, via
 *     UNI21X.icon) was a lone sweater. The Yard Sale WHALE / CROWN card drew two players.
 *  2) "shows up twice" - fixed at the cause in v610xmas.js (its locker17 wrapper re-wraps and added the block per layer).
 *  3) "not showing up on uniform tab" - the lobby UNIFORM button / pregame UNIFORMS list (RK15U showList) never had it.
 *  4) "doesn't go on" - tap set the flag, but the lobby hero never drew it (UNI21.heroKit + v446's lobby hooks only know
 *     WHALE / CROWN), and a card team's default RANKED uni (a g27 kit) beat it in the lobby and in games.
 *  5) the WHALE / CROWN hint in the locker rendered huge on iPhone: iOS text autosizing (landscape) on a long text block.
 * Fix:
 *  - KIT612.url(kind, kit): one 20x20 uniform icon, the exact format of every team / ranked / WHALE / CROWN uni tile
 *    (team helmet, jersey + sleeves, cuffs, collar, shorts with the leg gap, black outline). UGLY SWEATER = red knit,
 *    green + white zigzag band, snowflakes, green hem + cuffs, TEAM shorts + helmet (what the kit really keeps).
 *    Used by: the locker tile (v610 lockerBlock asks it), the item icon (XMAS610.ICON -> every iconUrl surface), the
 *    UNIFORM pickers, the Yard Sale WHALE / CROWN card. Player previews (PREVIEW buttons, pass preview) are unchanged.
 *  - UNIFORM pickers (#rk15pick, lobby button + pregame): an UGLY SWEATER section when owned (offline only, like the
 *    game rule in v610). Picking it = sweater on (team's ranked uni + WHALE / CROWN come off that team, like the WHALE
 *    does); picking any other uniform = sweater off. WEARING marks follow.
 *  - Lobby / matchup / card-team lobby hero: UNI21.heroKit gives the user side the sweater kit; lobbyHero / lobbyBake
 *    draw it through V445.bakeFit (the same path v446 uses for the WHALE). Games: v610 gameKits (unchanged rule).
 *  - Turning it on in the locker also clears the lobby team's ranked uni + WHALE (so it shows); tapping WHALE / a team
 *    uniform / a ranked uni in the locker takes the sweater off (one uniform at a time).
 *  - #panel / #rk15pick: -webkit-text-size-adjust:100% (no autosized hint text).
 * No ids, storage keys or net messages change (sweater flag stays rl_fit610). Online play is untouched (offline only).
 * Kill switch: window.__rl_no612kit (all; live). Load AFTER v610xmas.js, v590uni.js, v446fitpick.js, v529fitfix.js.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.KIT612 || Wn.__rl_v124gb || !Wn.V17 || !V17.BY) return;
 const off = () => !!(Wn.__rl_no612kit || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [] };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const X = () => Wn.XMAS610 || null;
 const SW_ID = 'fit_w610sweater';

 /* ---------- the uniform icon (same grid as v590uni fitIcon / uniIcon17) ---------- */
 const FC = { whale: { j: '#ff8cc6', t: '#1d2a5e' }, crown: { j: '#a6d8f7', t: '#4a6f8e' } };
 const cache = new Map();
 const shade = (hex, k) => { try { const n = parseInt(String(hex).slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join(''); } catch (e) { return hex; } };
 function grid(kind, kit) {
  const g = []; for (let y = 0; y < 20; y++) g.push(new Array(20).fill(null));
  const R = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
  const helm = (kit && kit.helm) || '#1d2a5e', team = (kit && kit.jersey) || '#2c6bd8';
  R(7, 2, 12, 3, helm); R(6, 4, 14, 4, helm);                               // helmet
  if (kind === 'sweater') {
   const RED = '#c8202a', GRN = '#1f7a32', WHT = '#f4f4f4';
   R(2, 7, 17, 9, RED); R(5, 7, 14, 13, RED);                              // sleeves + body
   [7, 8, 9].forEach(y => { g[y][2] = GRN; g[y][17] = GRN; });             // green cuffs
   R(8, 7, 11, 7, WHT);                                                    // white collar
   for (let x = 5; x <= 14; x++) g[10][x] = x % 2 ? GRN : WHT;             // zigzag band
   g[8][6] = g[8][13] = g[12][7] = g[12][12] = WHT;                        // snowflakes
   R(5, 13, 14, 13, GRN);                                                  // green hem
   R(5, 14, 14, 16, team); R(5, 16, 14, 16, shade(team, .72));             // TEAM shorts (the kit keeps them)
  } else {
   const F = FC[kind]; if (!F) return null;
   R(2, 7, 17, 9, F.j); R(5, 7, 14, 13, F.j); [7, 8, 9].forEach(y => { g[y][2] = F.t; g[y][17] = F.t; }); R(8, 7, 11, 7, F.t); R(5, 14, 14, 16, F.t);
   if (kind === 'crown') { R(7, 1, 12, 1, '#ffcc33'); g[0][7] = g[0][9] = g[0][11] = '#ffcc33'; }
  }
  g[16][9] = g[16][10] = null;                                              // the gap between the legs
  return g;
 }
 function paint(c, kind, kit, sil) {
  const g = grid(kind, kit); if (!g) return false;
  const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
  for (let y = 0; y < 20; y++) for (let i = 0; i < 20; i++) {
   if (g[y][i]) { x.fillStyle = sil ? '#05080b' : g[y][i]; x.fillRect(i, y, 1, 1); continue; }
   if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const yy = y + dy, xx = i + dx; return yy >= 0 && yy < 20 && xx >= 0 && xx < 20 && g[yy][xx]; })) { x.fillStyle = '#000'; x.fillRect(i, y, 1, 1); }
  }
  return true;
 }
 function canvas(kind, kit, sil) { const c = document.createElement('canvas'); c.width = 20; c.height = 20; c.dataset.kit612 = kind; return paint(c, kind, kit, sil) ? c : null; }
 function url(kind, kit, sil) {
  if (off()) return null;
  kit = kit || teamKit();
  const key = kind + '|' + (kit.helm || '') + '|' + (kit.jersey || '') + (sil ? '|s' : '');
  let u = cache.get(key); if (u) return u;
  try { const c = canvas(kind, kit, sil); u = c ? c.toDataURL() : null; } catch (e) { fail('url', e); u = null; }
  if (cache.size > 60) cache.clear(); if (u) cache.set(key, u); return u;
 }
 function myTeam() {
  try { const t = (Wn.BOX601 && BOX601.lobby && BOX601.lobby() && BOX601.myTeam && BOX601.myTeam()) || (typeof lobbyTeam === 'function' && lobbyTeam()); if (t) return t; } catch (e) {}
  try { if (typeof season !== 'undefined' && season && season.team) return season.team; } catch (e) {}
  return null;
 }
 function teamKit(tid) {
  try { tid = tid || myTeam(); if (tid && Wn.UNI21 && UNI21.kitOf && UNI21.savedK) { const k = UNI21.kitOf(tid, UNI21.savedK(tid)); if (k) return k; } } catch (e) {}
  try { if (tid && typeof lobbyKit === 'function') return lobbyKit(tid); } catch (e) {}
  return { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' };
 }

 /* ---------- 1: the item icon (every surface that asks V17.icon / iconUrl: shop, pass, packs, advent, rewards) ---------- */
 function hookIcon() {
  if (off()) return;
  const x = X(); if (!x || !x.ICON || x.ICON[SW_ID] && x.ICON[SW_ID].__k612) return;
  const I0 = x.ICON[SW_ID];
  const f = s => { try { if (!off()) { const c = canvas('sweater', teamKit(), !!s); if (c) return c; } } catch (e) { fail('icon', e); } return I0 ? I0(s) : null; };
  f.__k612 = 1; x.ICON[SW_ID] = f;
  // an icon made before this file loaded sits in the item art cache: repaint that same canvas
  try { for (const s of [false, true]) { const c = V17.icon && V17.icon(SW_ID, s); if (c && !c.dataset.kit612) { const w = c.width, h = c.height; if (w === 20 && h === 20) { paint(c, 'sweater', teamKit(), s); c.dataset.kit612 = 'sweater'; } } } } catch (e) { fail('icon2', e); }
 }
 hookIcon();
 if (typeof V17.iconUrl === 'function' && !V17.iconUrl.__k612) { // the url cache can hold the old sweater: answer it here
  const u0 = V17.iconUrl; V17.iconUrl = function (id, sil) { try { if (id === SW_ID && !off()) { const u = url('sweater', null, !!sil); if (u) return u; } } catch (e) {} return u0.apply(this, arguments); }; V17.iconUrl.__k612 = 1;
 }

 /* ---------- 1c: uniform CARD items (art 'uni21': pack contents, pack / advent reveals, rewards, shop rows) ----------
  * items17 iconArt draws a PLAYER for a special-set kit (kit.g27: Veterans camo, skeleton, ghost, Good Stick, Turkey ...)
  * when the item has no lk286 flag (or is a Good Stick kit). Those icons are repainted here in the jersey format of every
  * other uni tile (the same grid iconArt uses for the normal kits). */
 const HALF = ['.....oooTT', '...ooJJJoT', '..oJJJJJJo', '.oJJJJJJJJ', 'oJJJJoJJJJ', 'oJJJo.oJJJ', '.ooo..oJJJ', '......oJJJ', '......oAAA', '......oSSS', '......oSSS', '......oSSo', '......oooo'];
 const HELM = ['.......oooooo.......', '......oHHHHHHoo.....', '......oHHHHHHHHo....', '.......oooooooo.....'];
 function jersey(c, kit) {
  const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
  const gr = (rows, pal, oy) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, oy + j, 1, 1); } } });
  gr(HELM, { o: '#000', H: kit.helm || kit.jersey }, 0);
  gr(HALF.map(h => h + h.split('').reverse().join('')), { o: '#000', J: kit.jersey, T: kit.acc || kit.trim, A: kit.acc || kit.trim, S: kit.shorts || kit.jersey }, 5);
  if (kit.g27 === 'skel') { x.fillStyle = kit.trim || '#f2efe6'; x.fillRect(9, 8, 2, 5); for (const ry of [8, 10, 12]) { x.fillRect(7, ry, 2, 1); x.fillRect(11, ry, 2, 1); } x.fillRect(8, 15, 4, 1); }
 }
 const playerLook = it => { // true = items17 would draw a player for this uniform card
  try {
   if (!it || it.art !== 'uni21' || !it.uni21 || !Wn.UNI21 || !UNI21.kitOf) return null;
   const kit = UNI21.kitOf(it.uni21.tid, it.uni21.k); if (!kit || !kit.g27) return null;
   const lk = !!it.lk286 && !Wn.__rl_no286uniprev, gsc = kit.g27 === 'gscH' || kit.g27 === 'gscA';
   return !lk || gsc ? kit : null;
  } catch (e) { return null; }
 };
 const uniUrl = new Map();
 let uniN = -1;
 function sweepUni() {
  if (off() || !Wn.UNI21) return;
  const ids = Object.keys(V17.BY); if (ids.length === uniN) return; uniN = ids.length;
  for (const id of ids) {
   const it = V17.BY[id], kit = playerLook(it); if (!kit) continue;
   try { const c = V17.icon(id, false); if (c && !c.dataset.kit612 && c.width === 20 && c.height === 20) { jersey(c, kit); c.dataset.kit612 = 'uni'; } if (c) uniUrl.set(id, c.toDataURL()); } catch (e) { fail('uni', e); }
  }
 }
 try { sweepUni(); } catch (e) { fail('sweep', e); }
 setInterval(() => { try { sweepUni(); } catch (e) {} }, 2500);
 if (typeof V17.iconUrl === 'function' && !V17.iconUrl.__k612u) {
  const u1 = V17.iconUrl; V17.iconUrl = function (id, sil) { try { if (!sil && !off() && uniUrl.has(id)) return uniUrl.get(id); } catch (e) {} return u1.apply(this, arguments); }; V17.iconUrl.__k612u = 1; V17.iconUrl.__k612 = 1;
 }

 /* ---------- sweater state (v610 owns it: rl_fit610) ---------- */
 const swOwned = () => { try { const s = V17.ST(); return !!(s && s.inv && (s.inv[SW_ID] | 0) > 0) && !Wn.__rl_no610 && !Wn.__rl_no610fit; } catch (e) { return false; } };
 const swOn = () => { try { return !!(X() && X().sweaterOn && X().sweaterOn()); } catch (e) { return false; } };
 const lsW = on => { try { localStorage.setItem('rl_fit610', JSON.stringify({ wear: !!on })); } catch (e) {} };
 let quiet = 0;
 function clearOthers(tid) { // the sweater shows only if no ranked uni / WHALE sits on that team (the WHALE rule, v446 1.5f)
  if (!tid) return;
  try { if (Wn.RK15U && RK15U.clearRanked) RK15U.clearRanked(tid); } catch (e) {}
  try { if (Wn.V446 && V446.wears && V446.wears(tid)) V446.set(tid, false); } catch (e) {}
 }
 function swSet(on, tid) {
  if (!swOwned()) return;
  if (on) clearOthers(tid || myTeam());
  if (X() && X().setSweater) { if (quiet) lsW(on); else X().setSweater(on); } else lsW(on);
  try { if (typeof panelDirty === 'function') panelDirty(); } catch (e) {}
 }

 /* ---------- 4a: lobby heroes (menu, matchup, card-team / LL lobby) wear it ---------- */
 const scr = () => { try { return typeof screen !== 'undefined' ? screen : ''; } catch (e) { return ''; } };
 const ELIG = { menu: 1, matchup: 1, gear17: 1 };
 const rk = k => !!(k && /^rk15/.test(k.g27 || ''));
 const fitKit = k => { try { if (X() && X().fitKit) return X().fitKit(k); } catch (e) {} const o = Object.assign({}, k, { fit45: 'sweater' }); delete o.g27; return o; };
 if (Wn.UNI21 && typeof UNI21.heroKit === 'function' && !UNI21.heroKit.__k612) {
  const hk0 = UNI21.heroKit;
  UNI21.heroKit = function (i, tid) {
   const k = hk0.apply(this, arguments);
   try { if (!off() && !i && k && swOn() && ELIG[scr()] && !rk(k) && (!UNI21.canEdit || UNI21.canEdit(0))) return fitKit(k); } catch (e) {}
   return k;
  };
  UNI21.heroKit.__k612 = 1;
 }
 // the uniform name plate over the lobby hero says UGLY SWEATER (like THE WHALE in v446)
 const swHero = (i, tid) => { try { if (!off() && !i && scr() === 'pregame') return !!(typeof game !== 'undefined' && game && game.user === tid && game.uk && game.uk.fit45 === 'sweater'); return !off() && !i && tid && swOn() && ELIG[scr()] && (!UNI21.canEdit || UNI21.canEdit(0)) && !rk(UNI21.heroKit(0, tid)); } catch (e) { return false; } };
 if (Wn.UNI21 && typeof UNI21.drawToggle === 'function' && !UNI21.drawToggle.__k612) {
  const dt0 = UNI21.drawToggle; UNI21.drawToggle = function (i, tid) { const r = dt0.apply(this, arguments); try { if (r && swHero(i, tid)) { r.txt = 'UGLY SWEATER'; r.locked = false; } } catch (e) {} return r; }; UNI21.drawToggle.__k612 = 1;
 }
 if (Wn.UNI21 && typeof UNI21.label === 'function' && !UNI21.label.__k612) {
  const lb = UNI21.label; UNI21.label = function (i, tid) { try { if (swHero(i, tid)) return 'UGLY SWEATER'; } catch (e) {} return lb.apply(this, arguments); }; UNI21.label.__k612 = 1;
 }
 const isSw = kit =>!!(kit && kit.fit45 === 'sweater' && !off() && Wn.V445 && V445.bakeFit && V445.padFrame);
 let heroOn = 0;
 const lb0 = Wn.lobbyBake, lh0 = Wn.lobbyHero;
 if (typeof lb0 === 'function' && typeof lh0 === 'function' && typeof RL12 !== 'undefined') {
  Wn.lobbyBake = function (name, kit, skin, gray, flip) {
   if (heroOn && !gray && isSw(kit) && /__w45$/.test(name)) {
    try {
     const pid = Wn.__v17hp; let gr = null;
     try { gr = pid && V17.heroGear ? V17.heroGear(pid, kit) : null; } catch (e) {}
     const c = V445.bakeFit(name.slice(0, -5), kit, !!flip, skin | 0, gr || {}, false, true);
     if (c) return c;
    } catch (e) { fail('lb', e); }
   }
   return lb0.apply(this, arguments);
  };
  Wn.lobbyHero = function (cx, feetY, pos, kit, skin, gray, k, tt, alpha, slide, flip, side) {
   if (gray || !isSw(kit) || typeof lobbyFrame !== 'function') return lh0.apply(this, arguments);
   let name = null; try { name = lobbyFrame(pos, side); } catch (e) {}
   const nn = name && RL12.FR[name] && V445.padFrame(name);
   if (!nn || !RL12.FR[nn]) return lh0.apply(this, arguments);
   const lf0 = Wn.lobbyFrame; heroOn++;
   try { Wn.lobbyFrame = function (p, s) { const n = lf0.apply(this, arguments); return n === name ? nn : n; }; return lh0.apply(this, arguments); }
   finally { Wn.lobbyFrame = lf0; heroOn = Math.max(0, heroOn - 1); }
  };
 }

 /* ---------- 3: the UNIFORM pickers (#rk15pick: lobby UNIFORM button + pregame UNIFORMS) ---------- */
 let pickCtx = null; // {tid, online, pre}
 if (Wn.RK15U && typeof RK15U.openFor === 'function' && !RK15U.openFor.__k612) {
  const of0 = RK15U.openFor; RK15U.openFor = function (tid, online) { pickCtx = { tid: tid, online: !!online, pre: false }; return of0.apply(this, arguments); }; RK15U.openFor.__k612 = 1;
 }
 function ctx() {
  try { if (scr() === 'pregame' && typeof game !== 'undefined' && game) return { tid: game.user, online: !!(game.online || (game.meta && game.meta.online) || game.mode === 'online'), pre: true }; } catch (e) {}
  return pickCtx || { tid: myTeam(), online: false, pre: false };
 }
 function injectPick(el) {
  if (off() || !el || el.style.display === 'none' || !swOwned()) return;
  const c = ctx(); if (c.online && Wn.__rl_no615swon) return;
  const on = swOn();
  if (c.online && !el.querySelector('[data-u="sw612"]')) {   // B13 (Charlie): online the sweater is in the WHALE / CROWN section (its own tile there)
   const kit = teamKit(c.tid), btn = '<button type="button" class="c17 uni17" data-u="sw612" aria-label="UGLY SWEATER KIT"><div class="art"><img alt="" src="' + url('sweater', kit) + '" style="image-rendering:pixelated"></div><div class="nm">UGLY SWEATER KIT</div><div class="rr">TAP = WEAR</div></button>';
   const sec = [...el.querySelectorAll('.sec')].find(n => /WHALE|CROWN/.test(n.textContent || '')), gr0 = sec && sec.nextElementSibling;
   if (gr0 && gr0.classList.contains('grid17')) gr0.insertAdjacentHTML('beforeend', btn);
   else { const s2 = document.createElement('div'); s2.className = 'sec'; s2.textContent = 'WHALE / CROWN'; const g2 = document.createElement('div'); g2.className = 'grid17'; g2.innerHTML = btn; const foot = [...el.children].reverse().find(n => n.classList.contains('sec') && n.nextElementSibling == null && /CARD|RANKED|ONLINE|ONLY/i.test(n.textContent || '')); if (foot) { el.insertBefore(s2, foot); el.insertBefore(g2, foot); } else { el.appendChild(s2); el.appendChild(g2); } }
  }
  if (!el.querySelector('[data-u="sw612"]')) {
   const kit = teamKit(c.tid), sec = document.createElement('div'); sec.className = 'sec'; sec.textContent = 'UGLY SWEATER';
   const gr = document.createElement('div'); gr.className = 'grid17';
   gr.innerHTML = '<button type="button" class="c17 uni17" data-u="sw612" aria-label="UGLY SWEATER KIT"><div class="art"><img alt="" src="' + url('sweater', kit) + '" style="image-rendering:pixelated"></div><div class="nm">UGLY SWEATER KIT</div><div class="rr">TAP = WEAR</div></button>';
   const foot = [...el.children].reverse().find(n => n.classList.contains('sec') && n.nextElementSibling == null && /CARD|RANKED|ONLINE|ONLY/i.test(n.textContent || ''));
   if (foot) { el.insertBefore(sec, foot); el.insertBefore(gr, foot); } else { el.appendChild(sec); el.appendChild(gr); }
  }
  const b = el.querySelector('[data-u="sw612"]');
  if (on) { el.querySelectorAll('.wr17').forEach(t => { if (t !== b) { t.classList.remove('wr17'); const rr = t.querySelector('.rr'); if (rr && rr.textContent === 'WEARING') rr.textContent = 'TAP = WEAR'; } }); }
  b.classList.toggle('wr17', on); const rr = b.querySelector('.rr'); if (rr) rr.textContent = on ? 'WEARING' : 'TAP = WEAR';
 }
 let mo = null;
 function watchPick() {
  const el = document.getElementById('rk15pick'); if (!el || el.__k612) return;
  el.__k612 = 1;
  mo = new MutationObserver(() => { try { injectPick(el); } catch (e) { fail('inj', e); } });
  mo.observe(el, { childList: true, attributes: true, attributeFilter: ['style'] });
  // capture: runs before v590's own click handler
  el.addEventListener('click', e => {
   if (off()) return;
   const b = e.target.closest('[data-u]'); if (!b || !el.contains(b)) return;
   const key = b.getAttribute('data-u'), c = ctx();
   if (key === 'sw612') {
    e.stopPropagation(); e.preventDefault();
    const on = !swOn();
    swSet(on, c.tid);
    try { if (c.pre && typeof game !== 'undefined' && game && game.user === c.tid) { const base = UNI21.kitOf(c.tid, UNI21.savedK(c.tid)); base.k21 = UNI21.savedK(c.tid); game.uk = on ? fitKit(base) : base; } } catch (er) { fail('pre', er); }
    try { if (Wn.RK15U && RK15U.closePick) RK15U.closePick(); } catch (er) {}
    return;
   }
   if (swOn()) { quiet++; try { swSet(false); } finally { quiet--; } }   // any other uniform = the sweater comes off
  }, true);
  injectPick(el);
 }
 setInterval(() => { try { if (!off()) { watchPick(); hookIcon(); } } catch (e) {} }, 500);

 /* ---------- 4b: locker - wearing it clears what would hide it; another uniform takes it off ---------- */
 function hookAct() {
  if (typeof PANEL_ACT === 'undefined') return;
  const a = PANEL_ACT.x610sw;
  if (typeof a === 'function' && !a.__k612) {
   const f = function () { try { if (!off() && !swOn()) clearOthers(myTeam()); } catch (e) {} return a.apply(this, arguments); };
   f.__k612 = 1; PANEL_ACT.x610sw = f;
  }
  for (const k of ['v524fit', 'v17uni', 'rk15eq']) {
   const g = PANEL_ACT[k]; if (typeof g !== 'function' || g.__k612) continue;
   const f = function () { try { if (!off() && swOn()) { quiet++; try { swSet(false); } finally { quiet--; } } } catch (e) {} return g.apply(this, arguments); };
   for (const kk of Object.keys(g)) { try { f[kk] = g[kk]; } catch (e) {} }
   f.__k612 = 1; PANEL_ACT[k] = f;
  }
 }
 hookAct(); setInterval(() => { try { if (!off()) hookAct(); } catch (e) {} }, 700);

 /* ---------- 1b: Yard Sale WHALE / CROWN card: uniform art (the PREVIEW popup keeps the players) ---------- */
 function shopArt() {
  const p = document.getElementById('panel'); if (!p || p.offsetParent === null && !p.getClientRects().length) return;
  p.querySelectorAll('.fit45 .fh45 > .fld45').forEach(fl => {
   if (fl.closest('.pv45') || fl.__k612) return;
   const w = fl.parentElement.classList.contains('fc45') ? 'crown' : 'whale', u = url(w, teamKit());
   if (!u) return;
   fl.__k612 = 1; fl.innerHTML = '<img alt="" src="' + u + '" style="width:60px;height:60px;image-rendering:pixelated">';
  });
  // v580 FEATURED hero card for the pick (PICK ONE: WHALE OR CROWN): uniform art + a layout class (CSS below)
  p.querySelectorAll('.s6hero').forEach(h => {
   if (!h.querySelector('[data-a="v45pick"],[data-a="v45prev"]')) return;
   if (!h.classList.contains('k612pick')) h.classList.add('k612pick');
   const ims = h.querySelectorAll('.s6hl .s6ha2');
   ims.forEach((im, i) => { const w = i ? 'crown' : 'whale', u = url(w, teamKit()); if (u && im.getAttribute('src') !== u) { im.setAttribute('src', u); im.classList.add('k612u'); } });
  });
 }
 setInterval(() => { try { if (!off()) shopArt(); } catch (e) { fail('shop', e); } }, 300);
 // re-renders: swap at once (coalesced to one call per frame), so the old art never flashes
 let shopQ = 0;
 setInterval(function hookP() { const p = document.getElementById('panel'); if (!p || p.__k612mo) return; p.__k612mo = 1; try { new MutationObserver(() => { if (shopQ || off()) return; shopQ = requestAnimationFrame(() => { shopQ = 0; try { shopArt(); } catch (e) {} }); }).observe(p, { childList: true }); } catch (e) {} }, 500);

 /* ---------- 4c: the UGLY SWEATER ON / OFF toast sits on the uniform name plate row, above the hero's helmet
  * (v598 puts lobby toasts at y 54 = over the hero's head). Only while a sweater toast is in the list. ---------- */
 setTimeout(function wrapT() {
  const T0 = Wn.TOAST598; if (typeof T0 !== 'function') return; if (T0.__k612) return;
  const f = function (list) {
   let y0, hit = false;
   try { hit = !off() && Array.isArray(list) && list.some(t => t && /^UGLY SWEATER/.test(t.s || '')); } catch (e) {}
   if (!hit) return T0.apply(this, arguments);
   y0 = Wn.__t598y; Wn.__t598y = 20;
   try { return T0.apply(this, arguments); } finally { Wn.__t598y = y0; }
  };
  f.__k612 = 1; Wn.TOAST598 = f;
 }, 0);

 /* ---------- 5: no iOS text autosizing in the locker / pickers ---------- */
 try { const st = document.createElement('style'); st.id = 'k612css'; st.textContent = '#panel,#panel *,#rk15pick,#rk15pick *{-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
  /* 1.6 B12 (Charlie, Safari landscape): the PICK ONE card's 2 buy + 2 need + 2 preview stack (136px max, overflow visible) climbed
   * over the WHALE OR CROWN title and the WHALE button was the big one. Now: card grows to fit, buttons in a 2x2 grid, same size,
   * title scales down instead of running under them; on narrow cards the buttons wrap under the title. */
  '#panel .s6hero.k612pick{height:auto;min-height:150px;flex-wrap:wrap;align-content:center;row-gap:6px;padding-top:22px;padding-bottom:10px;box-sizing:border-box}' +
  '#panel .s6hero.k612pick .s6hm{flex:1 1 150px;padding-top:0}#panel .s6hero.k612pick .s6ht img{max-width:100%;height:auto!important}' +
  '#panel .s6hero.k612pick .s6hr{flex:1 1 230px;max-width:300px;display:grid;grid-template-columns:1fr 1fr;gap:5px 6px;align-items:start;padding-top:0;max-height:none}' +
  '#panel .s6hero.k612pick .s6buyw{min-width:0}#panel .s6hero.k612pick button.s6buy,#panel .s6hero.k612pick button.s6buy.big{width:100%;min-width:0!important;padding:6px 4px!important;font-size:11px!important;box-sizing:border-box;white-space:nowrap}' +
  '#panel .s6hero.k612pick button.s6buy b,#panel .s6hero.k612pick button.s6buy.big b{font-size:14px!important}#panel .s6hero.k612pick button.s6buy small{font-size:9px}' +
  '#panel .s6hero.k612pick .s6ghost{width:100%;min-width:0;box-sizing:border-box}#panel .s6hero.k612pick .s6ghost img{max-width:100%;height:auto!important}' +
  '#panel .s6hero.k612pick .s6ha2.k612u{width:44px;height:44px}' +
  /* every FEATURED card: a long title scales down inside its column instead of running under the buy button (short heights) */
  '#panel .s6hero .s6ht{min-width:0;max-width:100%}#panel .s6hero .s6ht img.s6px{max-width:100%;height:auto!important}'; document.head.appendChild(st); } catch (e) {}

 Wn.KIT612 = { LOG: LOG, url: url, canvas: canvas, swOn: swOn, swSet: swSet, teamKit: teamKit };
})();
