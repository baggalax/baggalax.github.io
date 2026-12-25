/* v641frost.js - BAGGA LAX 1.6.2 / 1.7 (Friday + Chucks): JACK FROST crew card + the Christmas card look for SANTA + RUDOLPH.
 * Ask (Charlie, Dec 8): "add item jack frost crew card: he makes your in-game slow-mo (shooting, jumping etc.) a bit slower so
 *  you have more time to think. Very cool design: pale bluish-white skin, white hair, same sprite design as in game, a wooden
 *  staff that's a lacrosse stick. Same Christmas card background as the rest, and change Santa + Rudolph to the Christmas
 *  background. In the shop by itself as an item, big banner, 30 dimes."
 * JACK FROST (crew_oc_x641frost): RARE OFFENSIVE COORDINATOR (the game's normal rare OC boost - shooting + passing) and, while
 *  he is your OC, the game's slow-mo runs slightly slower (x0.88) in every mode, with a snowflake in the top bar while it runs. Art: 26x34 like Clampus (v638xfo): icon (UNI21X.icon), card (K604 card,
 *  candy-cane Christmas look), the sideline (his own art in his crew spot).
 * SANTA + RUDOLPH + JACK FROST cards: the Christmas look (the Clampus / Nicholas Clause card: red + green frame, candy stripes,
 *  snow). Their art and text are unchanged.
 * Shop: one big banner tile (JACK FROST, 30 dimes), bought once. No storage keys change except the item itself in inv.
 * Kill switches: window.__rl_no641frost (all), __rl_no641slow (the slow-mo only), __rl_no641xcard (the Christmas card look).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.FROST641 || !Wn.V17 || !V17.BY || !Array.isArray(V17.I)) return;
 const off = () => !!(Wn.__rl_no641frost || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [], buys: 0, slow: 0, cards: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const ID = 'crew_oc_x641frost', SANTA = 'crew_dc_w610santa', RUD = 'crew_dc_w612rudolph', COST = 70;
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 const has = id => { const s = ST(); return !!(s && s.inv && (s.inv[id] | 0) > 0); };

 /* ================= the item ================= */
 try {
  if (!V17.BY[ID]) {
   const it = { id: ID, n: 'JACK FROST', sec: 'crew', crew: 'oc', slotName: 'OFFENSIVE COORDINATOR', rar: 1, art: 'crew', look610: 'jackfrost641',
    b2504: 1, x489: 1, x641: 1, outfit: 'FROST HOODIE, ICE LACROSSE STAFF',
    d: 'RARE CREW. CHRISTMAS. OFFENSIVE COORDINATOR: SHOOTING + PASSING. SLOW-MO SLIGHTLY SLOWER.' };
   V17.BY[ID] = it; V17.I.push(it);
  }
  // the game's crew art table (sideline fallback): pale skin, white hair, frost-blue hoodie
  if (Wn.__v38crewLook && !Wn.__v38crewLook.jackfrost641) Wn.__v38crewLook.jackfrost641 = { h: '#f4f8ff', s: '#d8e8f6', T: '#2f78c4', P: '#27324a', B: '#d8e8f6' };
 } catch (e) { fail('item', e); }

 /* ================= his art (26x34, the Clampus size) ================= */
 const ROWS = [
  '....................ooo...',
  '..x................oIIIo..',
  '...o.o..o.o.......oInmnIx.',
  '..oHooHooHoHo.o...oImnmIo.',
  '..oHHoHHoHHHoHo...oInmnIo.',
  '.oHHHHHHHHHHHHo....oImIo..',
  'ohHHHHHHHHHHHHHo....oIo...',
  'ohHHhHHHHHHhHHHo....oWo...',
  '.oHhSSSSSSSShHo.....oWo...',
  '.ohSSSSSSSSSSho.....oWox..',
  '..oSSxESSSxESSo.....owo...',
  '..oSSEEsSSEEsSo.....oWo...',
  '..oSSSSSsSSSSSo.....oWo...',
  '...oSSSSmSmSSo......oWo...',
  '....ooSSSSSSoo......oWo...',
  '...oFFoosssooFFo....oWo...',
  '..oFFCCFFFFFFCCFo..oSWo...',
  '.oCCCcCCFxFCCcCCCooSSWo...',
  '.oCCCcCFxxxFCcCCCCoSWwo...',
  '.oCCCcCCFxFCCcCCcSSoWo....',
  '.oCCcCCCCCCCCcCCcSSoWo....',
  '.oSSCcCCCCCCCcCCoooowo....',
  '.oSSCcCCCCCCCcCCo..oWo....',
  '..ooCcCCCCCCCcCCo..oWo....',
  '...oFCFCFCFCFCFCo..oWo....',
  '...oFoFoFFoFoFoFo..oWo....',
  '...oPPPPPPPPPPPo...owo....',
  '...oPPPPpoPPPPPo...oWo....',
  '...oPPPPpoPPPPo....oWo....',
  '...oPPPpo.oPPPo....oWo....',
  '...oPPPpo.oPPPo...xoWo....',
  '...ohSSso.oSShso...oWo....',
  '..oSSSSSo.oSSSSSo..oWo....',
  '..ooooooo.ooooooo..ooo....'
 ];
 const PAL = { o: '#0d1620', H: '#f4f8ff', h: '#a9c4de', S: '#d8e8f6', s: '#a6bfd8', E: '#38e0ff', x: '#ffffff', m: '#5a7088',
  C: '#2f78c4', c: '#1d548e', F: '#e9f7ff', P: '#27324a', p: '#161e30', W: '#8f5c2c', w: '#5e3a18', I: '#e8f8ff', n: '#78bce8' };
 const AW = ROWS[0].length, AH = ROWS.length;
 function paint(x, ox, oy, sil) { ROWS.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.' || !PAL[ch]) continue; x.fillStyle = sil ? '#2a3a44' : PAL[ch]; x.fillRect(ox + i, oy + j, 1, 1); } }); }
 const FULL = {}, A20 = {};
 const artFull = sil => { const k = sil ? 1 : 0; if (FULL[k]) return FULL[k]; const c = D.createElement('canvas'); c.width = AW; c.height = AH; paint(c.getContext('2d'), 0, 0, sil); return (FULL[k] = c); };
 const art20 = sil => { const k = sil ? 1 : 0; if (A20[k]) return A20[k]; const c = D.createElement('canvas'); c.width = 20; c.height = 22; const x = c.getContext('2d'), z = Math.min(20 / AW, 22 / AH), w = Math.round(AW * z), h = Math.round(AH * z); x.imageSmoothingEnabled = false; x.drawImage(artFull(sil), Math.round((20 - w) / 2), 22 - h, w, h); return (A20[k] = c); };
 // the item icon (locker, shop, reveals): chained into UNI21X.icon like the winter / Clampus items
 try {
  const prev = Wn.UNI21X;
  Wn.UNI21X = Object.assign({}, prev || {}, { icon: (it, sil) => { try { if (it && it.id === ID && !off()) return art20(sil); } catch (e) { fail('icon', e); } return prev && prev.icon ? prev.icon(it, sil) : null; } });
 } catch (e) { fail('icon0', e); }
 // the sideline: his own art in his crew spot (V17.drawSidelineCrew18 draws one 20x22 canvas per hired crew card)
 try {
  if (typeof V17.drawSidelineCrew18 === 'function' && !V17.drawSidelineCrew18.__x641) {
   const d0 = V17.drawSidelineCrew18;
   const d1 = function (ctx) {
    let list = null; try { list = V17.sidelineCrew18 ? V17.sidelineCrew18() : null; } catch (e) {}
    const gi = list ? list.findIndex(c => c && c.id === ID) : -1;
    if (off() || gi < 0 || !ctx || typeof ctx.drawImage !== 'function') return d0.apply(this, arguments);
    const own = Object.prototype.hasOwnProperty.call(ctx, 'drawImage'), di = ctx.drawImage; let n = 0;
    ctx.drawImage = function (img, a, b, w, h) { try { if (arguments.length === 5 && img && img.width && img.height) { const i = n++; if (i === gi) { const s = art20(false); if (img.width === 20 && img.height === 22) return di.call(this, s, a, b, w, h); const c = D.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const z = Math.min(img.width / AW, img.height / AH), ww = Math.round(AW * z), hh = Math.round(AH * z); x.drawImage(artFull(false), Math.round((img.width - ww) / 2), img.height - hh, ww, hh); return di.call(this, c, a, b, w, h); } } } catch (e) { fail('bench', e); } return di.apply(this, arguments); };
    try { return d0.apply(this, arguments); } finally { if (own) ctx.drawImage = di; else delete ctx.drawImage; }
   };
   d1.__x641 = 1; for (const k in d0) try { d1[k] = d0[k]; } catch (e) {} V17.drawSidelineCrew18 = d1;
  }
 } catch (e) { fail('bench0', e); }

 /* ================= the slow-mo =================
  * Charlie (Dec 8): "only slightly slower, in all modes, nothing crazy - and a snowflake in a corner of the screen while it's
  *  slower so they know it's working". The game's slow-mo factor (SHOT26.slow, e.g. 0.4) is multiplied by 0.88 while Jack
  *  Frost is your OC. Online: only the HOST's phone runs the slow-mo clock (net.js sends it to the guest), so his effect counts
  *  when the host has hired him - both phones then run the same, slightly slower slow-mo. Tutorials: never. */
 const MUL = .88;
 let activeAt = -1;
 // your side's crew in THIS game (g17 loadout: the card team's crew card online / in Locker League, your crew elsewhere); the saved crew before a game
 const sideCrew = i => { try { const G = typeof game !== 'undefined' ? game : null; const L = G && G.g17 && G.g17.L && G.g17.L[i]; return L ? L.crew || {} : null; } catch (e) { return null; } };
 const mine = () => { try { const c = sideCrew(0); if (c) return c.oc === ID; const s = ST(); return !!(s && s.crew && s.crew.oc === ID && has(ID)); } catch (e) { return false; } };
 // 1.7 (Charlie: 'check it works online ... the other player gets the snowflake too'): each phone tells the other once a second
 // whether its OC is Jack Frost (tiny 'jf641' message on the game link; older phones ignore it). The host's slow-mo clock then
 // counts EITHER side's Jack Frost, and both phones show the flake. Kill: __rl_no641net
 const NETF = { peer: false, at: 0, sent: 0, got: 0 };
 const NETx = () => Wn.RLNET || null;
 const online = G => { const N = NETx(); return !!(N && N.inGame && N.link && G); };
 const peerFrost = () => { if (Wn.__rl_no641net) return false; const G = typeof game !== 'undefined' ? game : null; if (!online(G)) return false; if (NETF.peer && performance.now() - NETF.at < 4000) return true; const c = sideCrew(1); return !!(c && c.oc === ID); };
 const frostOn = () => { try { if (off() || Wn.__rl_no641slow) return false; const G = typeof game !== 'undefined' ? game : null; if (!G || G.tutorial) return false; return (mine() || peerFrost()) && !(Wn.V232 && (V232.crewOff && V232.crewOff(G) || V232.itemsOff && V232.itemsOff(G))); } catch (e) { return false; } };
 try {
  const N = NETx();
  if (N && N.Link && N.Link.prototype && typeof N.Link.prototype.gotEvent === 'function' && !N.Link.prototype.gotEvent.__x641) {
   const LP = N.Link.prototype, GE0 = LP.gotEvent;
   LP.gotEvent = function (e) { try { if (e && e.t === 'jf641') { NETF.peer = !!e.on; NETF.at = performance.now(); NETF.got++; return; } } catch (x) {} return GE0.apply(this, arguments); };
   LP.gotEvent.__x641 = 1;
  }
 } catch (e) { fail('net0', e); }
 setInterval(() => { try { const N = NETx(); if (Wn.__rl_no641net || off() || !N || !N.inGame || !N.link) return; N.link.send({ t: 'jf641', on: mine() ? 1 : 0 }); NETF.sent++; } catch (e) {} }, 1000);
 function hookSlow() {
  const S = Wn.SHOT26; if (!S || typeof S.slow !== 'function') return false; if (S.slow.__x641) return true;
  const s0 = S.slow;
  const s1 = function () { const f = s0.apply(this, arguments); try { if (f < 1 && frostOn()) { LOG.slow++; activeAt = performance.now(); return f * MUL; } } catch (e) {} return f; };
  s1.__x641 = 1; for (const k in s0) try { s1[k] = s0[k]; } catch (e) {} S.slow = s1; return true;
 }
 if (!hookSlow()) { let n = 0; const iv = setInterval(() => { if (hookSlow() || ++n > 40) clearInterval(iv); }, 250); }
 // the snowflake: a small pixel flake in the top bar (between the pause button and the right-hand chip), only while his
 // slow-mo is running; sized + placed from the game canvas so it fits every phone / iPad / computer screen
 let flake = null;
 function flakeEl() {
  if (flake) return flake;
  const F = ['....x....', '.x..x..x.', '..x.x.x..', '...xxx...', 'xxxxoxxxx', '...xxx...', '..x.x.x..', '.x..x..x.', '....x....'];
  const c = D.createElement('canvas'); c.width = 11; c.height = 11; const x = c.getContext('2d');
  F.forEach((r, j) => { for (let i = 0; i < 9; i++) { if (r[i] === '.') continue; x.fillStyle = r[i] === 'o' ? '#38e0ff' : '#e8f8ff'; x.fillRect(i + 1, j + 1, 1, 1); } });
  const d = x.getImageData(0, 0, 11, 11), o = x.createImageData(11, 11);   // dark outline so it reads on any background
  for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) { const k = (j * 11 + i) * 4; if (d.data[k + 3]) continue; let n = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = j + a, r = i + b; if (q >= 0 && r >= 0 && q < 11 && r < 11 && d.data[(q * 11 + r) * 4 + 3]) n = true; } if (n) { o.data[k] = 13; o.data[k + 1] = 22; o.data[k + 2] = 32; o.data[k + 3] = 255; } }
  const c2 = D.createElement('canvas'); c2.width = 11; c2.height = 11; const y = c2.getContext('2d'); y.putImageData(o, 0, 0); y.drawImage(c, 0, 0);
  flake = D.createElement('img'); flake.id = 'x641flake'; flake.alt = ''; flake.src = c2.toDataURL();
  flake.style.cssText = 'position:fixed;z-index:40;pointer-events:none;image-rendering:pixelated;display:none;filter:drop-shadow(0 0 3px #38e0ff)';
  (D.body || D.documentElement).appendChild(flake); return flake;
 }
 function tickFlake() {
  try {
   let guest = false; try { const N = NETx(); guest = !!(N && N.inGame && N.side !== 'h' && (mine() || peerFrost()) && +N.slo26 < 1 && performance.now() - (N.slo26At || 0) < 6000); } catch (e) {}
   const on = !off() && (activeAt > 0 && performance.now() - activeAt < 160 || guest) && typeof screen !== 'undefined' && (screen === 'live' || screen === 'defense' || screen === 'cpu');
   const el = on || flake ? flakeEl() : null; if (!el) return;
   if (!on) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
   let cvs = D.getElementById('game'), r = cvs ? cvs.getBoundingClientRect() : null;
   if (!r || r.width < 100) { cvs = [...D.querySelectorAll('canvas')].filter(c => c.offsetWidth > 100).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]; r = cvs ? cvs.getBoundingClientRect() : null; }
   if (!r || !r.width) return;
   const sz = Math.max(12, Math.round(r.height * .05)), t = performance.now() / 1000;
   el.style.width = el.style.height = sz + 'px';
   // 1.7: the top bar is full now (pause moved next to CLIP - the flake sat on CLIP): it hangs just under the bar, left of centre, on the
   // sponsor boards - no button, score, clock or label there in any mode
   el.style.left = Math.round(r.left + r.width * .45 - sz / 2) + 'px'; el.style.top = Math.round(r.top + r.height * (19 / 180)) + 'px';
   el.style.opacity = (.75 + .25 * Math.sin(t * 4)).toFixed(2); el.style.display = 'block';
  } catch (e) {}
 }
 (function loop() { tickFlake(); requestAnimationFrame(loop); })();

 /* ================= the Christmas card look: Jack Frost, Santa, Rudolph ================= */
 const XC = { [ID]: { ab: 'OFFENSE COACH', full: true }, [SANTA]: { ab: 'DEFENSE COACH' }, [RUD]: { ab: 'DEFENSE COACH' } };
 const CU = new Map();
 function cardUrl(el, id) {
  const sil = el.classList.contains('lk'), key = id + (sil ? 's' : 'n'); if (CU.has(key)) return CU.get(key);
  const KK = Wn.K604; if (!KK || !KK.specOf || !KK.draw) return null;
  const s = KK.specOf(el); if (!s) return null;
  const it = V17.BY[id] || {}, X = XC[id];
  Object.assign(s, { pal: 'AA', bpal: 'L', banner: ['#1f7a32', '#ffffff', '#c8202a'], dark: ['#3a0a12', '#082414'], halo: '#ffffff', artedge: '#ffffff', c1: '#c8202a', c2: '#1f7a32', tags: [], first: String(it.n || '').toUpperCase(), last: '', ab: X.ab, rr605: 1, sil: sil });
  if (X.full) try {
   const src = artFull(sil), d = src.getContext('2d').getImageData(0, 0, AW, AH).data; let x0 = AW, y0 = AH, x1 = -1, y1 = -1;
   for (let y = 0; y < AH; y++) for (let q = 0; q < AW; q++) if (d[(y * AW + q) * 4 + 3]) { x0 = Math.min(x0, q); y0 = Math.min(y0, y); x1 = Math.max(x1, q); y1 = Math.max(y1, y); }
   const w0 = x1 - x0 + 1, h0 = y1 - y0 + 1, c2 = D.createElement('canvas');
   // 1.7 (Charlie: 'Jack Frost looks way bigger on his card than other crew'): clear room above + at the sides, so the card scales him
   // down to the same size as the other crew (kill __rl_no641jfsz)
   const ph = Wn.__rl_no641jfsz ? 0 : Math.round(h0 * .5), pw = Wn.__rl_no641jfsz ? 0 : Math.round(w0 * .26);
   c2.width = w0 + 2 + pw * 2; c2.height = h0 + 2 + ph;
   const x2 = c2.getContext('2d'); x2.imageSmoothingEnabled = false; x2.drawImage(src, x0, y0, w0, h0, 1 + pw, 1 + ph, w0, h0);
   s.art = c2; s.artFeet = 1; s.artKey = null;
  } catch (e) { fail('art', e); }
  const c = KK.draw(s);
  try { if (!sil && Wn.X631 && X631.candy) X631.candy(c); } catch (e) { fail('candy', e); }
  if (sil) { const x = c.getContext('2d'); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }
  const u = c.toDataURL(); if (!Wn.CREW751 || CREW751.ready) CU.set(key, u); LOG.cards++; return u;
 }
 const NAMES = { 'JACK FROST': ID, 'SANTA': SANTA, 'RUDOLPH': RUD };
 function idOfEl(el) {
  const v = el.getAttribute('data-v') || ''; if (XC[v]) return v;
  if (el.getAttribute('data-pid')) return null;
  const a = String(el.getAttribute('aria-label') || '').toUpperCase();
  for (const n in NAMES) if (a === n || a.indexOf(n + ' ') === 0 || a.indexOf(n + ',') === 0 || a.indexOf(n + ' (') === 0) return NAMES[n];
  return null;
 }
 function fixCard(el) {
  try {
   if (off() || Wn.__rl_no641xcard || !el || !el.classList || !el.classList.contains('k604')) return;
   const id = idOfEl(el); if (!id) return;
   const im = el.querySelector(':scope > img.k604i'); if (!im) return;
   const u = cardUrl(el, id); if (!u) return;
   if (im.getAttribute('src') !== u) im.src = u;
   el.classList.add('x641xc');
  } catch (e) { fail('fix', e); }
 }
 try {
  const st = D.createElement('style'); st.id = 'x641frostcss';
  st.textContent = 'html body :is(.c17,.cd).k604.x641xc{box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 8px #ff3a3a,0 0 14px #ffffff!important}' +
   'html body .pk17.jf641{background:linear-gradient(160deg,#0e2a4a,#2f78c4 55%,#cfefff)!important;border:3px solid #e8f8ff!important}' +
   'html body .pk17.jf641 b,html body .pk17.jf641 small{color:#fff!important;text-shadow:1px 1px 0 #000}';
  (D.head || D.documentElement).appendChild(st);
  const mo = new MutationObserver(ms => { for (const m of ms) { const t = m.target; if (!t || t.nodeType !== 1) continue; if (m.type === 'attributes') fixCard(t.tagName === 'IMG' ? t.parentNode : t); else for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; if (n.classList && n.classList.contains('k604')) fixCard(n); if (n.querySelectorAll) n.querySelectorAll('.k604').forEach(fixCard); } } });
  const go = () => { try { mo.observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-k604', 'src'] }); D.querySelectorAll('.k604').forEach(fixCard); } catch (e) { fail('mo', e); } };
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
 } catch (e) { fail('css', e); }

 /* ================= the shop: one big banner, 30 dimes, bought once ================= */
 const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 function price() { try { const L = Wn.LIVEOPS, p = L && L.price ? L.price('jf641') : null; return p != null ? p : COST; } catch (e) { return COST; } }
 function tile() {
  const own = has(ID), p = price(), s = ST(), ok = !!(s && (s.chinos | 0) >= p);
  let u = ''; try { u = artFull(false).toDataURL(); } catch (e) {}
  return '<div class="pk17 ct479 jf641" id="jf641tile" data-lt600="#ffffff"><img alt="" src="' + u + '" style="image-rendering:pixelated"><b>JACK FROST</b><small>' + esc(V17.BY[ID].d) + '</small>' +
   (own ? '<button type="button" class="s6buy own" data-a="v17noop" aria-label="JACK FROST OWNED"><b>OWNED</b></button>'
        : '<button type="button" class="' + (ok ? 'y' : 'd') + '" data-a="jf641buy" data-v="jf641" aria-label="BUY JACK FROST ' + p + ' DIMES">BUY ' + p + '</button>') + '</div>';
 }
 try {
  if (typeof PANEL_RENDER !== 'undefined' && typeof PANEL_RENDER.shop17 === 'function' && !PANEL_RENDER.shop17.__x641) {
   const R0 = PANEL_RENDER.shop17;
   const R1 = function () { let h = R0.apply(this, arguments); try { if (!off() && h.indexOf('id="jf641tile"') < 0) { const m = '<div class="scroll" id="shopList">'; if (h.indexOf(m) >= 0) h = h.replace(m, m + tile()); } } catch (e) { fail('tile', e); } return h; };
   for (const q in R0) try { R1[q] = R0[q]; } catch (e) {}
   R1.__x641 = 1; PANEL_RENDER.shop17 = R1;
  }
  if (typeof PANEL_ACT !== 'undefined') PANEL_ACT.jf641buy = function () {
   try {
    if (off()) return;
    const s = ST(); if (!s) return;
    if (has(ID)) { try { V17.toast('YOU ALREADY HAVE JACK FROST', '#7dff9a'); } catch (e) {} return; }
    const p = price();
    if ((s.chinos | 0) < p) { try { V17.toast('NOT ENOUGH DIMES', '#ff9a8a'); } catch (e) {} return; }
    s.chinos -= p; try { s.stats.spent = (s.stats.spent | 0) + p; } catch (e) {}
    s.inv[ID] = 1; LOG.buys++;
    try { V17.save(); } catch (e) {}
    try { V17.toast('JACK FROST JOINED YOUR CREW CARDS', '#bfefff'); } catch (e) {}
   } catch (e) { fail('buy', e); }
  };
 } catch (e) { fail('shop', e); }

 Wn.FROST641 = { LOG: LOG, NETF: NETF, mine: mine, ID: ID, artFull: artFull, art20: art20, frostOn: frostOn, get active() { return activeAt > 0 && performance.now() - activeAt < 160; } };
})();
