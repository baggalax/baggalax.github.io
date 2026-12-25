/* v631shop.js - BAGGA LAX 1.6 B30 (Friday): CHRISTMAS PACKS - THE 4 PACKS + YARD SALE BANNERS + ADVENT BANNER.
 * New content (Charlie approved sheet3_shop). Part 3 of 3 (v631art.js, v631xmas.js).
 *  Packs (the game's own buy + pack-open flow: data-a v17buy -> buyPack -> V38P.open -> pack17 reveal), one buy each:
 *   THE CLAUSE PACK 25         NICHOLAS CLAUSE card + COOKIES & MILK + BEARD GUARD (B30h: text says goalie throat guard)
 *   THE GINGERBREAD PACK 45    GARDEN CITY GINGERBREADS team + GINGERBREAD STICK + CAN'T CATCH ME + 1 of 3 cards (B30g)
 *   THE SANTA FE ELVES PACK 70 SANTA FE ELVES team + the game's ELF HAT + ELF SHOES + 1 of 3 cards (B30g, v631gfix3)
 *   BOX COLOR WAY PACK 40      every box COLOR WAY uniform you don't have yet (BUF, HAL, ROC, VAN, SD, LV). Price not set
 *                              by Charlie: 40, Live-Ops price wins (all four: LIVEOPS.price('pack_<id>')).
 *   Live-Ops: PACK_META rows pack_cl631 / pack_gb631 / pack_el631 / pack_cw631 (panel + website catalog). A row switched
 *   off in the panel hides its banner (like the v610 packs).
 *  Color ways also drop from normal card packs: a RARE slot is a color way 3% of the time (once per pack, ones you lack).
 *  YARD SALE: big full-width banners at the top of FEATURED (v580 hero look: ribbon, pack art, title, value chips, item
 *   icons, BUY + SEE INSIDE), each with its own winter look. The ADVENT CALENDAR moves out of the pack grid into its own
 *   banner at the top (same action / price / states as v612xpk: ADV612.buy).
 * New storage key: rl_x631pk (which of the 3 one-buy packs were bought).
 * Kill: window.__rl_no631 (all, at load) / __rl_no631shop (live: banners + packs hidden, advent tile back in place).
 * No existing ids, keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SHOP631 || Wn.__rl_no631 || Wn.__rl_v124gb || !Wn.V17 || !V17.PACKS || !Wn.X631) return;
 const off = () => !!(Wn.__rl_no631 || Wn.__rl_no631shop || Wn.__rl_v124gb);
 const LOG = { err: 0, errs: [], opened: [], cwDrops: 0, banners: 0 };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 const has = id => { const s = ST(); return !!(s && s.inv && (s.inv[id] | 0) > 0); };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const toast = (s, c) => { try { V17.toast(s, c || '#ffcc33'); } catch (e) {} };
 const X = Wn.X631, I = X.IDS;
 const cardId = () => { try { return X.cardFix() || 'pc27|' + I.CLAUSE; } catch (e) { return 'pc27|' + I.CLAUSE; } };
 const cwLeft = () => X.CWIDS.filter(id => V17.BY[id] && !has(id));

 /* ================= the packs ================= */
 const PK = {
  cl631: { n: 'THE CLAUSE PACK', cost: 25, col: '#c8202a', lab: 'CLAUSE', sub: '3 ITEMS', rb: ['NEW', 'red'], bd: '#ff3344',
   chips: ['NICHOLAS CLAUSE', 'COOKIES + MILK', 'BEARD GUARD'], d: 'NICHOLAS CLAUSE (BOX GOALIE CARD) + COOKIES & MILK (LEGENDARY GOALIE STICK) + BEARD GUARD (LEGENDARY GOALIE THROAT GUARD)',
   items: () => [cardId(), I.COOKIE, I.BEARD], own: () => { try { return !!(Wn.V22 && V22.owned && V22.owned(I.CLAUSE)) && has(I.COOKIE) && has(I.BEARD); } catch (e) { return false; } } },
  gb631: { n: 'THE GINGERBREAD PACK', cost: 45, col: '#a0561f', lab: 'GINGER', sub: '4 ITEMS', rb: ['NEW', 'green'], bd: '#ffb14d',
   chips: ['BOX TEAM', 'LEGENDARY STICK', 'RARE CELLY'], d: 'GARDEN CITY GINGERBREADS (BOX TEAM, 2 UNIFORMS) + GINGERBREAD STICK (LEGENDARY) + CAN\'T CATCH ME (RARE CELLY) + 1 OF 3 PLAYER CARDS',
   items: () => [I.TGB, I.GINGER, I.CELLY], tid: 'BXGCG', own: () => X.owned('BXGCG') },
  el631: { n: 'THE SANTA FE ELVES PACK', cost: 70, col: '#1fa046', lab: 'ELVES', sub: '4 ITEMS', rb: ['NEW', 'green'], bd: '#3dff7a',
   chips: ['BOX TEAM', 'ELF HAT', 'ELF SHOES'], d: 'SANTA FE ELVES (BOX TEAM, 2 UNIFORMS, POINTY EARS ON ANY TEAM) + ELF HAT + ELF SHOES + 1 OF 3 PLAYER CARDS',
   items: () => [I.TEL, 'helm_w610elf', 'cleats_w610elf'].filter(id => V17.BY[id]), tid: 'BXSFE', own: () => X.owned('BXSFE') },
  cw631: { n: 'BOX COLOR WAY PACK', cost: 40, col: '#5b2c8f', lab: 'COLOR', sub: 'UNIFORMS', rb: ['RARE', 'violet'], bd: '#b48aff',
   chips: ['6 BOX UNIFORMS', 'RARE'], d: '6 ALTERNATE BOX UNIFORMS: BUFFALO, HALIFAX, ROCHESTER, VANCOUVER, SAN DIEGO, LAS VEGAS',
   items: () => cwLeft(), own: () => !cwLeft().length }
 };
 const ORDER = ['cl631', 'gb631', 'el631', 'cw631'];
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 // one buy each: the buy is remembered (rl_x631pk) - the color way pack sells until you have all 6
 const owns = k => { if (k === 'cw631') return PK[k].own(); const B = lsG('x631pk', null); return !!(B && B[k]) || PK[k].own(); };
 function price(id, d) { try { const L = Wn.LIVEOPS, p = L && L.price ? L.price(id) : null; return p != null ? p : d; } catch (e) { return d; } }
 function costSync() { try { for (const k in PK) if (V17.PACKS[k]) V17.PACKS[k].cost = price('pack_' + k, PK[k].cost); } catch (e) {} }
 function shown(id) { try { const L = Wn.LIVEOPS; if (!L || typeof L.shopOn !== 'function' || typeof L.section !== 'function') return true; const h = L.price(id) != null || L.section(id) != null; return h ? L.shopOn(id) : true; } catch (e) { return true; } }
 // 1.7 (Charlie): an owned pack can be bought again for what repeats - its celly and stackable gear (sticks, tape, cleats ...);
 // the team, uniforms and cards come once. Kill __rl_no638again
 const rep631 = id => { const it = V17.BY[id]; if (!it || /^team_/.test(id) || it.pc27 || it.crew || it.trophy || it.sec === 'uni21' || it.leg20) return false; return it.sec === 'celly' || !!it.slot; };
 const again631 = k => { try { return PK[k].items().filter(id => id && V17.BY[id] && rep631(id)); } catch (e) { return []; } };
 function install() {
  for (const k in PK) if (!V17.PACKS[k]) V17.PACKS[k] = { n: PK[k].n, cost: PK[k].cost, cat: 'v38', v38: 1, x631: 1, d: PK[k].d, slots: (PK[k].tid ? [0, 1, 2, 3] : [0, 1, 2]).map(() => [100, 0, 0]) };
  if (Wn.V38P && !V38P.__x631) {
   const M0 = V38P.mine, O0 = V38P.open, A0 = V38P.art, N0 = V38P.noRepeat;
   V38P.mine = k => PK[k] ? !off() : M0(k);
   V38P.open = (k, r) => { if (!PK[k]) return O0(k, r); if (!Wn.__rl_no638again && owns(k) && k !== 'cw631') { const Lr = again631(k); LOG.opened.push([k, 'again', Lr.length]); if (Lr.length) return Lr; } const L = PK[k].items().concat(PK[k].tid && Wn.X631G3 ? [X631G3.packCard(PK[k].tid)] : []).filter(id => id && V17.BY[id]); LOG.opened.push([k, L.length]); return L.length ? L : O0('basic', r); };
   V38P.art = k => PK[k] ? { col: PK[k].col, lab: PK[k].lab, sub: PK[k].sub } : A0(k);
   if (typeof N0 === 'function') V38P.noRepeat = function (kind) { if (PK[kind]) return 0; return N0.apply(this, arguments); };   // fixed contents: never swapped
   V38P.__x631 = 1;
  }
 }
 function reg() {
  const L = Wn.LIVEOPS; if (!L || !L.PACK_META) return false;
  for (const k in PK) if (!L.PACK_META['pack_' + k]) L.PACK_META['pack_' + k] = [PK[k].n, PK[k].cost, 'CHRISTMAS 1.6 B30. ' + PK[k].d + '. One buy (owned = OWNED).'];
  return true;
 }
 // one buy each: owned = OWNED (never charge twice); the color way pack only sells what you lack
 try {
  if (typeof PANEL_ACT === 'object' && typeof PANEL_ACT.v17buy === 'function' && !PANEL_ACT.v17buy.__x631) {
   const B0 = PANEL_ACT.v17buy;
   const B1 = function (k) {
    if (!off() && PK[k]) {
     costSync(); X.buildPlayers();
     if (owns(k) && (Wn.__rl_no638again || k === 'cw631' || !again631(k).length)) { toast('YOU ALREADY HAVE ' + PK[k].n, '#7dff9a'); return; }
     if (!shown('pack_' + k)) { toast(PK[k].n + ' IS NOT ON SALE RIGHT NOW', '#ff9a8a'); return; }
     const s = ST(), b4 = s ? s.chinos : null;
     const r = B0.apply(this, arguments);
     try { if (s && b4 != null && s.chinos < b4) { if (k !== 'cw631') { const B = lsG('x631pk', {}) || {}; B[k] = Date.now(); lsS('x631pk', B); } X.ensure(); setTimeout(() => { try { X.ensure(); Wn.panelDirty && panelDirty(); } catch (e) {} }, 50); } } catch (e) { fail('buy', e); }
     return r;
    }
    return B0.apply(this, arguments);
   };
   B1.__x631 = 1; PANEL_ACT.v17buy = B1;
  }
 } catch (e) { fail('buywrap', e); }
 // color ways from normal card packs: a RARE slot turns into a color way you lack, 3% (once per pack)
 try {
  if (Wn.V27 && typeof V27.packCards === 'function') {
   const P0 = V27.packCards;
   V27.packCards = function (kind, cards) {
    const r = P0.apply(this, arguments);
    try {
     const P = V17.PACKS[kind];
     if (!off() && !Wn.__rl_no631cw && P && !P.cat && !P.v38 && !PK[kind] && !(Wn.V38P && V38P.mine && V38P.mine(kind)) && Array.isArray(cards)) {
      const L = cwLeft();
      if (L.length) for (let i = 0; i < cards.length; i++) { const it = V17.BY[cards[i]]; if (it && (it.rar | 0) === 1 && !it.pc27 && !it.crew && Math.random() < .03) { cards[i] = L[Math.floor(Math.random() * L.length) % L.length]; LOG.cwDrops++; break; } }
     }
    } catch (e) { fail('cw', e); }
    return r;
   };
  }
 } catch (e) { fail('cw0', e); }
 try { const E = V17.BY.cleats_w610elf; if (E && !E.x631d) { E.x631d = 1; E.d = String(E.d || '').replace('ADVENT CALENDAR EXCLUSIVE. ', 'ADVENT CALENDAR + THE SANTA FE ELVES PACK. ').replace(' NEVER IN PACKS, THE SHOP OR THE PASS.', ''); } } catch (e) {}

 /* ================= art: 44x60 pack pictures ================= */
 const ART = {};
 function packArt(k) {
  if (Wn.PK743 && PK743(k)) return PK743(k);
  if (ART[k]) return ART[k];
  const c = D.createElement('canvas'); c.width = 44; c.height = 60; const x = c.getContext('2d');
  const r = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const P = PK[k] || { col: '#2a8a5a' };
  r(2, 0, 40, 60, '#000'); r(3, 1, 38, 58, P.col);
  for (let i = 0; i < 38; i += 3) { r(3 + i, 1, 1, 3, '#ffffff'); r(3 + i, 56, 1, 3, '#ffffff'); }
  r(5, 6, 34, 40, '#0e1a24'); for (const [a, b] of [[8, 9], [33, 12], [12, 40], [35, 38], [20, 8], [29, 30]]) r(a, b, 1, 1, '#ffffff');
  if (k === 'cl631') {   // Santa face: hat, beard
   r(13, 12, 18, 3, '#ffffff'); r(15, 8, 14, 4, '#c8202a'); r(18, 5, 8, 3, '#c8202a'); r(25, 4, 4, 3, '#c8202a'); r(28, 3, 3, 3, '#ffffff');
   r(15, 15, 14, 7, '#f0c090'); r(18, 17, 2, 2, '#000'); r(24, 17, 2, 2, '#000'); r(21, 19, 2, 2, '#e88a7a');
   r(13, 21, 18, 9, '#ffffff'); r(15, 30, 14, 4, '#ffffff'); r(18, 34, 8, 3, '#ffffff'); r(19, 22, 6, 2, '#d6dde6');
   r(10, 38, 9, 7, '#c98a4a'); r(12, 40, 1, 1, '#3b2212'); r(16, 39, 1, 1, '#3b2212'); r(10, 43, 9, 2, '#f6f8fa'); r(26, 37, 7, 9, '#ffffff'); r(27, 36, 5, 1, '#d6dde6');
  } else if (k === 'gb631') {   // a gingerbread man
   r(17, 8, 10, 9, '#a0561f'); r(19, 11, 2, 2, '#fff'); r(23, 11, 2, 2, '#fff'); r(19, 14, 6, 1, '#fff');
   r(13, 18, 18, 6, '#a0561f'); r(10, 19, 4, 4, '#a0561f'); r(30, 19, 4, 4, '#a0561f'); r(11, 20, 1, 2, '#fff'); r(32, 20, 1, 2, '#fff');
   r(16, 24, 12, 8, '#a0561f'); r(21, 20, 2, 2, '#e8262b'); r(21, 26, 2, 2, '#1fa046'); r(15, 32, 5, 9, '#a0561f'); r(24, 32, 5, 9, '#a0561f'); r(15, 39, 5, 1, '#fff'); r(24, 39, 5, 1, '#fff');
  } else if (k === 'el631') {   // elf hat + ears
   r(22, 6, 3, 2, '#ffcc33'); r(20, 8, 4, 3, '#1fa046'); r(17, 11, 9, 4, '#1fa046'); r(14, 15, 16, 4, '#1fa046'); r(12, 19, 20, 3, '#ffffff');
   r(14, 22, 16, 11, '#f0c090'); r(9, 21, 5, 3, '#f0c090'); r(7, 19, 3, 3, '#f0c090'); r(30, 21, 5, 3, '#f0c090'); r(34, 19, 3, 3, '#f0c090');
   r(17, 25, 2, 2, '#000'); r(25, 25, 2, 2, '#000'); r(19, 29, 6, 1, '#c8202a'); r(14, 34, 16, 8, '#d61f2c'); r(14, 36, 16, 1, '#161616'); r(21, 36, 2, 1, '#ffcc33');
  } else if (k === 'cw631') {   // 6 jerseys
   const J = [['#151517', '#ff6a13'], ['#0b2545', '#00a3ad'], ['#4b5320', '#d4a017'], ['#151517', '#d4a017'], ['#4b2e83', '#f1b82d'], ['#151517', '#f4f4f4']];
   J.forEach(([a, b], i) => { const x0 = 7 + (i % 3) * 11, y0 = 10 + Math.floor(i / 3) * 17; r(x0, y0, 9, 11, a); r(x0 - 2, y0, 2, 4, a); r(x0 + 9, y0, 2, 4, a); r(x0 - 2, y0 + 4, 2, 1, b); r(x0 + 9, y0 + 4, 2, 1, b); r(x0 + 3, y0, 3, 1, b); });
  } else if (k === 'adv') {   // locker-door calendar
   r(7, 9, 30, 34, '#1f7a32'); r(7, 9, 30, 6, '#c8202a'); r(7, 9, 30, 1, '#f4f4f4');
   const cols = ['#ffcc33', '#f4f4f4', '#e8262b'];
   for (let rr = 0; rr < 4; rr++) for (let q = 0; q < 4; q++) { if ((rr === 1 || rr === 2) && (q === 1 || q === 2)) continue; r(9 + q * 7, 17 + rr * 6, 5, 4, cols[(rr * 4 + q) % 3]); r(12 + q * 7, 18 + rr * 6, 1, 1, '#000'); }
   r(16, 23, 12, 10, '#000'); r(17, 24, 10, 8, '#ffcc33'); r(21, 24, 2, 8, '#c8202a'); r(17, 27, 10, 2, '#c8202a');
  }
  r(5, 48, 34, 7, '#000'); r(6, 49, 32, 5, k === 'adv' ? '#c8202a' : P.col);
  ART[k] = c.toDataURL(); return ART[k];
 }
 try { if (typeof V17.packUrl === 'function') { const U0 = V17.packUrl; V17.packUrl = k => !off() && PK[k] ? packArt(k) : U0(k); } } catch (e) {}

 /* ================= YARD SALE banners ================= */
 const pxC = {};
 function px(s, cs, col, sh) {   // pixel letters from the game FONT (= v580 px)
  s = String(s).toUpperCase(); cs = Math.round(cs * 2); const k = s + '|' + cs + col + sh;
  if (!pxC[k]) {
   const c = D.createElement('canvas'), o = sh ? cs : 0; c.width = Math.max(1, (s.length * 4 - 1) * cs + o); c.height = 5 * cs + o;
   const x = c.getContext('2d');
   const dr = (ox, oy, cl) => { x.fillStyle = cl; for (let i = 0; i < s.length; i++) { const gl = FONT[s[i]] || FONT['?']; if (!gl) continue; for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (gl[r] && gl[r][q] === '#') x.fillRect(ox + (i * 4 + q) * cs, oy + r * cs, cs, cs); } };
   if (sh) dr(o, o, sh); dr(0, 0, col);
   pxC[k] = '<img class="s6px" alt="' + esc(s) + '" src="' + c.toDataURL() + '" style="width:' + c.width / 2 + 'px;height:' + c.height / 2 + 'px">';
  }
  return pxC[k];
 }
 const BG = {
  cl631: 'linear-gradient(90deg,rgba(200,32,42,.62),rgba(10,16,24,.92) 46%,rgba(31,122,50,.55))',
  gb631: 'linear-gradient(90deg,rgba(160,86,31,.62),rgba(10,16,24,.92) 46%,rgba(243,230,200,.30))',
  el631: 'linear-gradient(90deg,rgba(31,160,70,.6),rgba(10,16,24,.92) 46%,rgba(214,31,44,.5))',
  cw631: 'linear-gradient(90deg,rgba(91,44,143,.6),rgba(10,16,24,.92) 40%,rgba(255,106,19,.28) 70%,rgba(0,163,173,.3))',
  adv: 'linear-gradient(90deg,rgba(31,122,50,.62),rgba(10,16,24,.92) 46%,rgba(200,32,42,.55))'
 };
 function heroPack(k) {
  const P = PK[k], st = ST(); if (!P || !st || !shown('pack_' + k) || !V17.PACKS[k]) return '';
  const cost = V17.PACKS[k].cost, own = owns(k), can = (st.chinos | 0) >= cost;
  let icons = ''; try { icons = (k === 'cw631' ? X.CWIDS : P.items()).filter(id => V17.BY[id]).map(id => '<span' + (has(id) && k === 'cw631' ? ' class="x631got"' : '') + '><img alt="" src="' + V17.iconUrl(id) + '"></span>').join(''); } catch (e) { fail('icons', e); }
  const chips = P.chips.map(t => '<span>' + px(t, 2, '#0b1a20') + '</span>').join('<em>+</em>');
  const re = own && !Wn.__rl_no638again && k !== 'cw631' && again631(k).length > 0;
  const btn = own && !re ? '<div class="s6buyw"><button type="button" data-a="v17buy" data-v="' + k + '" class="s6buy own big" aria-label="' + esc(P.n) + ' OWNED"><b>OWNED</b></button></div>'
   : '<div class="s6buyw' + (re ? ' ag581' : '') + '">' + (re ? '<span class="own581">OWNED</span>' : '') + '<button type="button" data-a="v17buy" data-v="' + k + '" class="s6buy ' + (can ? 'ok' : 'no') + ' big" aria-label="BUY ' + esc(P.n) + ' ' + cost + ' DIMES"><small>' + (re ? 'BUY AGAIN' : 'BUY') + '</small><span class="coin17"></span><b>' + cost + '</b></button>' + (can ? '' : '<div class="s6need x631need">' + px('NEED ' + (cost - (st.chinos | 0)) + ' MORE', 1.5, '#ff9a8a') + '</div>') + '</div>';
  return '<div class="s6hero x631h x631-' + k + '" data-x631="' + k + '" style="--bd:' + P.bd + ';background-image:' + BG[k] + '"><div class="x631fx"></div><div class="s6shine"></div>' +
   '<span class="s6rb s6rb-' + P.rb[1] + '">' + px(P.rb[0], 2, '#ffffff') + '</span><div class="s6tmw"></div>' +
   '<div class="s6hl"><div class="s6frame"><img class="s6ha" alt="" src="' + packArt(k) + '"></div></div>' +
   '<div class="s6hm"><div class="s6ht">' + px(P.n, 2.5, '#ffffff', '#000000') + '</div><div class="s6val">' + chips + '</div><div class="s6icons">' + icons + '</div></div>' +
   '<div class="s6hr">' + btn + '<button type="button" data-a="x631see" data-v="' + k + '" class="s6ghost" aria-label="SEE WHAT\'S INSIDE ' + esc(P.n) + '">' + px('SEE INSIDE', 2, '#ffffff') + '</button></div></div>';
 }
 function heroAdv() {
  const A = Wn.ADV612; if (!A || !A.state) return '';
  let s = 'hide'; try { s = A.state(); } catch (e) {}
  if (s === 'hide') return '';
  const st = ST(), c = A.price ? A.price() : null, can = s === 'buy' && st && c != null && (st.chinos | 0) >= c;
  const btn = s === 'own' ? '<button type="button" data-a="x631adv" class="s6buy own big x631open" aria-label="OPEN ADVENT CALENDAR"><b>OPEN TODAY\'S DOOR</b></button>'
   : s === 'buy' ? '<button type="button" data-a="x631adv" class="s6buy ' + (can ? 'ok' : 'no') + ' big" aria-label="BUY ADVENT CALENDAR ' + c + ' DIMES"><small>BUY</small><span class="coin17"></span><b>' + c + '</b></button>'
   : '<button type="button" data-a="x631adv" class="s6buy no big" aria-label="ADVENT CALENDAR"><b>' + (s === 'soon' ? 'ON SALE DEC 1' : 'NOT ON SALE') + '</b></button>';
  return '<div class="s6hero x631h x631-adv" data-x631="adv" style="--bd:#ffcc33;background-image:' + BG.adv + '"><div class="x631fx"></div><div class="s6shine"></div>' +
   '<span class="s6rb s6rb-red">' + px('DEC 1-25', 2, '#ffffff') + '</span><div class="s6tmw"></div>' +
   '<div class="s6hl"><div class="s6frame"><img class="s6ha" alt="" src="' + packArt('adv') + '"></div></div>' +
   '<div class="s6hm"><div class="s6ht">' + px('ADVENT CALENDAR', 2.5, '#ffffff', '#000000') + '</div><div class="s6val"><span>' + px('25 DOORS', 2, '#0b1a20') + '</span><em>+</em><span>' + px('1 A DAY', 2, '#0b1a20') + '</span><em>+</em><span>' + px('DOOR 25 = SANTA', 2, '#0b1a20') + '</span></div></div>' +
   '<div class="s6hr"><div class="s6buyw">' + btn + '</div></div></div>';
 }
 function css() {
  if (D.getElementById('x631shopcss')) return;
  const s = D.createElement('style'); s.id = 'x631shopcss';
  s.textContent = '#panel .x631ban{display:flex;flex-direction:column;gap:inherit}' +
   '#panel .s6hero.x631h{position:relative;overflow:hidden}' +
   '#panel .s6hero.x631h .x631fx{position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.85;background-image:radial-gradient(circle,#fff 0 1px,transparent 1.6px),radial-gradient(circle,rgba(255,255,255,.7) 0 1px,transparent 1.4px);background-size:38px 34px,23px 21px;background-position:0 0,11px 7px;animation:x631snow 9s linear infinite}' +
   '@keyframes x631snow{to{background-position:-38px 136px,-12px 91px}}' +
   '#panel .s6hero.x631h>*:not(.x631fx){position:relative;z-index:1}#panel .s6hero.x631h>.s6shine{position:absolute}#panel .s6hero.x631h>.s6rb{position:absolute}' +
   '#panel .s6hero.x631-cl631{border-image:repeating-linear-gradient(45deg,#c8202a 0 6px,#ffffff 6px 12px,#1f7a32 12px 18px,#ffffff 18px 24px) 3}' +
   '#panel .s6hero.x631-cl631::before,#panel .s6hero.x631-adv::before{content:"";position:absolute;left:0;right:0;top:0;height:7px;z-index:2;pointer-events:none;background:radial-gradient(circle at 4px 0,#fff 0 4px,transparent 4.5px) 0 0/9px 7px repeat-x,linear-gradient(#fff,#fff) 0 0/100% 3px no-repeat}' +
   '#panel .s6hero.x631-gb631{border-image:repeating-linear-gradient(90deg,#ffffff 0 5px,#a0561f 5px 10px) 3}' +
   '#panel .s6hero.x631-el631{border-image:repeating-linear-gradient(135deg,#1fa046 0 7px,#ffcc33 7px 9px,#d61f2c 9px 16px,#ffcc33 16px 18px) 3}' +
   '#panel .s6hero.x631-cw631{border-image:linear-gradient(90deg,#ff6a13,#00a3ad,#d4a017,#4b2e83,#f4f4f4) 3}' +
   '#panel .s6hero.x631-adv{border-image:repeating-linear-gradient(90deg,#ffcc33 0 8px,#c8202a 8px 16px) 3}' +
   '#panel .s6hero.x631h .s6icons span.x631got{opacity:.35}' +
   '#panel .s6hero.x631h button.s6buy.own{background:#7dff7a!important;color:#0b1a20!important}' +
   '#panel .s6hero.x631h .x631need{margin-top:3px;text-align:center}' +
   '#panel .x631hide{display:none!important}' +
   '@media (prefers-reduced-motion:reduce){#panel .s6hero.x631h .x631fx{animation:none}}' +
   '.x631pop{position:fixed;inset:0;z-index:62;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center}' +
   '.x631pop .bx{font:bold 11px/1.25 ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;background:#0f1a22;border:3px solid #ffcc33;box-shadow:0 0 0 2px #000,0 0 18px rgba(255,204,51,.35);padding:8px 10px;max-width:94vw;max-height:92vh;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:6px;-webkit-text-size-adjust:100%}' +
   '.x631pop .tt{color:#ffcc33;font-size:13px;letter-spacing:1px;text-align:center}.x631pop .st{color:#c9d6d9;font-size:8px;text-align:center;max-width:320px}' +
   '.x631pop .rw{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:340px}.x631pop .it{width:72px;display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;font-size:7px;text-align:center}' +
   '.x631pop .it img{width:40px;height:40px;image-rendering:pixelated;background:#1a2430;border:2px solid #000}.x631pop .it i{font-style:normal;color:#ffcc33}.x631pop .it.got{opacity:.5}' +
   '.x631pop button.ok{font-family:inherit;font-size:11px;padding:5px 12px;border:2px solid #000;background:#ffcc33;color:#0b1a20;cursor:pointer}';
  D.head.appendChild(s);
 }
 const RAR = ['COMMON', 'RARE', 'LEGENDARY'];
 const rarTxt = it => it.sec === 'x631team' ? 'BOX TEAM' : it.pc27 ? (it.pc27 === I.CLAUSE ? 'N/A - BOX GOALIE' : '1 OF 3 CARDS') : RAR[Math.max(0, Math.min(2, it.rar | 0))] || '';
 function see(k) {
  const P = PK[k]; if (!P) return;
  css(); const old = D.querySelector('.x631pop'); if (old) old.remove();
  const ids = (k === 'cw631' ? X.CWIDS : P.items()).concat(P.tid && Wn.X631G3 ? X631G3.TC[P.tid].map(X631G3.cardIdOf) : []).filter(id => id && V17.BY[id]);
  const m = D.createElement('div'); m.className = 'x631pop';
  try { const pn = D.getElementById('panel'); if (pn) m.style.fontFamily = getComputedStyle(pn).fontFamily; } catch (e) {}
  m.innerHTML = '<div class="bx"><div class="tt">' + esc(P.n) + ' - ' + (V17.PACKS[k] ? V17.PACKS[k].cost : P.cost) + ' DIMES</div><div class="st">' + esc(P.d) + (k === 'cw631' ? '. YOU GET THE ONES YOU DON\'T HAVE YET.' : '') + '</div><div class="rw">' +
   ids.map(id => { const it = V17.BY[id]; let u = ''; try { u = V17.iconUrl(id); } catch (e) {} return '<div class="it' + (k === 'cw631' && has(id) ? ' got' : '') + '"><img alt="" src="' + u + '"><b>' + esc(it.n) + '</b><i>' + esc(rarTxt(it)) + '</i></div>'; }).join('') + '</div><button type="button" class="ok" data-x="1">CLOSE</button></div>';
  m.addEventListener('click', ev => { if (ev.target.closest('[data-x]') || ev.target === m) m.remove(); });
  D.body.appendChild(m);
 }
 try {
  if (typeof PANEL_ACT !== 'undefined') {
   PANEL_ACT.x631see = v => { if (!off()) see(v); };
   PANEL_ACT.x631adv = () => { try { if (Wn.ADV612 && ADV612.buy) ADV612.buy(); setTimeout(() => { try { panelDirty(); } catch (e) {} }, 80); } catch (e) { fail('adv', e); } };
  }
 } catch (e) { fail('acts', e); }
 function domPass() {
  const pn = D.getElementById('panel'); if (!pn || pn.dataset.scr !== 'shop17') return;
  const root = pn.querySelector('.u580root'); if (!root) return;
  const stage = root.querySelector('.s6stage') || root.querySelector('.s6hcol') || root;
  if (off()) { root.querySelectorAll('.x631ban').forEach(n => n.remove()); root.querySelectorAll('.x631hide').forEach(n => n.classList.remove('x631hide')); return; }
  // the old advent tile goes (its banner is at the top now)
  root.querySelectorAll('[data-a="adv612"]').forEach(b => { const t = b.closest('.s6pk,.s6i,.s6hero,.pk17,.spk17'); if (t && !t.classList.contains('x631h')) t.classList.add('x631hide'); });
  if (stage.querySelector(':scope > .x631ban')) return;
  costSync(); X.buildPlayers();
  const h = heroAdv() + ORDER.map(heroPack).join('');
  if (!h) return;
  const w = D.createElement('div'); w.className = 'x631ban'; w.innerHTML = h;
  stage.insertBefore(w, stage.firstChild);
  LOG.banners++;
 }
 let qd = false;
 const kick = () => { if (qd) return; qd = true; Promise.resolve().then(() => { qd = false; try { css(); domPass(); } catch (e) { fail('dom', e); } }); };
 (function boot() { const pn = D.getElementById('panel'); if (!pn || typeof MutationObserver !== 'function') { setTimeout(boot, 600); return; } new MutationObserver(() => { if (pn.dataset.scr === 'shop17') kick(); }).observe(pn, { childList: true, subtree: true }); })();

 try { install(); } catch (e) { fail('install', e); }
 if (!reg()) { let n = 0; const iv = setInterval(() => { if (reg() || ++n > 40) clearInterval(iv); }, 250); }
 setInterval(() => { try { if (!off()) { install(); costSync(); } } catch (e) {} }, 1500);
 Wn.SHOP631 = { LOG, PK, ORDER, packArt, see, domPass, price, cwLeft };
})();
