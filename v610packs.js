/* v610packs.js - BAGGA LAX 1.6 B10: CHRISTMAS PACKS (in game shop + Live-Ops catalog) + the shared trusted date.
 * Charlie (B10): STOCKING PACK (small), PRESENT PACK (medium), SANTA'S SACK PACK (big, a guaranteed holiday item),
 *  12 DAYS PACK (12 tiles, one opens per day). Prices in line with the current packs (basic 5, rare 15, crew 25, stick 30,
 *  turkey 45, legendary 50): STOCKING 12, PRESENT 30, SANTA'S SACK 60, 12 DAYS 45 (Live-Ops panel price wins).
 *  Contents: holiday items from the PACK pool only (EVERGREEN / FROST SCARF, CANDY CANE / TINSEL TAPE, SNOWPLOW / ICE BOOTS,
 *  TINSEL STICK - v610xmas HOL) + normal card rolls. Pass-exclusive items and the advent ELF SHOES never come from a pack.
 *    STOCKING: 1 holiday + 2 cards (basic odds). PRESENT: 2 holiday + 3 cards (rare odds).
 *    SANTA'S SACK: 1 guaranteed RARE holiday item + 1 holiday + 5 cards (one legendary-odds slot).
 *    12 DAYS: bought once; tile N opens on day N (missed days stack, like the advent calendar); tile 12 = a rare holiday item.
 * The three packs use the game's own buy + pack-open screen (v17buy -> buyPack -> V38P.open). 12 DAYS has its own popup.
 * Trusted date (W610.date): LIVEOPS.now() (the server's Date header when the config was fetched); never goes backwards; with
 *  no server time a day can run at most 1 day past the last server-confirmed day (clock-rolling guard). Test: __rlLiveNow.
 * New keys: rl_clk610, rl_d12610. Kill switches: __rl_no610 (all), __rl_no610pk.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.PACK610 || Wn.__rl_no610 || Wn.__rl_v124gb || !Wn.V17 || !V17.PACKS) return;
 const off = () => !!(Wn.__rl_no610 || Wn.__rl_v124gb || Wn.__rl_no610pk);
 const LOG = { err: 0, errs: [], opened: [], d12: [] };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 10) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const lsGet = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsSet = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const STf = () => { try { return V17.ST(); } catch (e) { return null; } };

 /* ================= trusted date ================= */
 const dayN = ms => { const d = new Date(ms); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
 function trusted() { try { if (Wn.__rlLiveNow != null) return true; const L = Wn.LIVEOPS; return !!(L && L.src === 'net' && L.offset !== undefined); } catch (e) { return false; } }
 function nowMs() { try { const L = Wn.LIVEOPS; return L && L.now ? L.now() : Date.now(); } catch (e) { return Date.now(); } }
 function today() {   // day number (local calendar day) we trust
  const s = lsGet('clk610', null) || {}, n = dayN(nowMs()), tr = trusted();
  let eff = n;
  if (tr) s.tr = Math.max(s.tr || 0, n);
  else { const base = s.tr || s.first || n; eff = Math.min(n, base + 1); }   // offline: a rolled-forward clock buys at most 1 day
  if (!s.first) s.first = eff;
  eff = Math.max(eff, s.hi || 0);                                           // never backwards (no re-earning after a roll back)
  s.hi = eff; s.trusted = tr;
  lsSet('clk610', s);
  return eff;
 }
 const dateOf = n => { const d = new Date(n * 864e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; };
 (Wn.W610 = Wn.W610 || {}).date = { today, dayN, dateOf, trusted, nowMs };

 /* ================= packs ================= */
 const HOL = () => (Wn.XMAS610 && XMAS610.HOL || []).filter(id => V17.BY[id]);
 const holOf = rar => HOL().filter(id => (V17.BY[id].rar | 0) === rar);
 const pick = (L, r) => L.length ? L[Math.floor(r() * L.length) % L.length] : null;
 const BASIC = [88.5, 10.5, 1], RARE = [60, 35, 5], LEG = [25, 45, 30];
 const PK = {
  st610: { n: 'STOCKING PACK', cost: 12, col: '#c8202a', lab: 'STOCKING', sub: '3 ITEMS', d: '1 HOLIDAY ITEM + 2 CARDS', slots: [['h'], ['c', BASIC], ['c', BASIC]] },
  pr610: { n: 'PRESENT PACK', cost: 30, col: '#1f7a32', lab: 'PRESENT', sub: '5 ITEMS', d: '2 HOLIDAY ITEMS + 3 CARDS', slots: [['h'], ['h'], ['c', RARE], ['c', RARE], ['c', BASIC]] },
  sk610: { n: "SANTA'S SACK PACK", cost: 60, col: '#ffcc33', lab: 'SACK', sub: '7 ITEMS', d: 'A GUARANTEED RARE HOLIDAY ITEM + 1 MORE + 5 CARDS', slots: [['hr'], ['h'], ['c', LEG], ['c', RARE], ['c', RARE], ['c', BASIC], ['c', BASIC]] }
 };
 const D12 = { n: '12 DAYS PACK', cost: 45, col: '#7a3fd0', lab: '12 DAYS', sub: '1 A DAY', d: '12 GIFTS - ONE OPENS EACH DAY (MISSED DAYS STACK). DAY 12 = A RARE HOLIDAY ITEM.' };
 function roll(slot, r) {
  if (slot[0] === 'hr') return pick(holOf(1), r) || pick(HOL(), r);
  if (slot[0] === 'h') return pick(r() < .25 ? holOf(1) : holOf(0), r) || pick(HOL(), r);
  try { return V17.rollCard(slot[1], r); } catch (e) { fail('roll', e); return pick(HOL(), r); }
 }
 function openK(kind, r) { r = typeof r === 'function' ? r : Math.random; const out = PK[kind].slots.map(s => roll(s, r)).filter(Boolean); LOG.opened.push([kind, out.length]); return out; }
 function price(id, d) { try { const L = Wn.LIVEOPS, p = L && L.price ? L.price(id) : null; return p != null ? p : d; } catch (e) { return d; } }
 function install() {
  for (const k in PK) if (!V17.PACKS[k]) V17.PACKS[k] = { n: PK[k].n, cost: PK[k].cost, cat: 'v38', v38: 1, x610: 1, d: PK[k].d, slots: PK[k].slots.map(() => BASIC.slice()) };
  if (Wn.V38P && !V38P.__x610) {
   const M0 = V38P.mine, O0 = V38P.open, A0 = V38P.art;
   V38P.mine = k => PK[k] ? !off() : M0(k);
   V38P.open = (k, r) => PK[k] ? openK(k, r) : O0(k, r);
   V38P.art = k => PK[k] ? { col: PK[k].col, lab: PK[k].lab, sub: PK[k].sub } : k === 'd12610' ? { col: D12.col, lab: D12.lab, sub: D12.sub } : A0(k);
   V38P.__x610 = 1;
  }
 }
 function costSync() { try { for (const k in PK) if (V17.PACKS[k]) V17.PACKS[k].cost = price('pack_' + k, PK[k].cost); } catch (e) {} }
 function reg() {   // Live-Ops catalog (panel + website shop): PACK_META rows, price from the panel
  const L = Wn.LIVEOPS; if (!L || !L.PACK_META) return false;
  const T = { st610: 'CHRISTMAS 1.6 B10. 1 holiday item (scarf / tape / snow boots / tinsel stick) + 2 cards.', pr610: 'CHRISTMAS 1.6 B10. 2 holiday items + 3 cards (rare odds).', sk610: "CHRISTMAS 1.6 B10. A guaranteed RARE holiday item + 1 more holiday item + 5 cards (one legendary-odds slot)." };
  for (const k in PK) if (!L.PACK_META['pack_' + k]) L.PACK_META['pack_' + k] = [PK[k].n, PK[k].cost, T[k]];
  if (!L.PACK_META.pack_d12610) L.PACK_META.pack_d12610 = [D12.n, D12.cost, 'CHRISTMAS 1.6 B10. Bought once: 12 gift tiles, one opens per day (missed days stack). Day 12 = a rare holiday item. Pass-exclusive items never included.'];
  return true;
 }
 try { const L = Wn.LIVEOPS; if (L && L.catalog && !L.catalog.__x610) { const C0 = L.catalog; L.catalog = function () { const r = C0.apply(this, arguments); try { return r.filter(c => !(c && c.kind === 'item' && V17.BY[c.id] && V17.BY[c.id].adv610)); } catch (e) { return r; } }; L.catalog.__x610 = 1; } } catch (e) {}   // advent-only (ELF SHOES, SANTA): never sold
 function shown(id) { try { const L = Wn.LIVEOPS; if (!L || typeof L.shopOn !== 'function' || typeof L.section !== 'function') return true; const h = L.price(id) != null || L.section(id) != null; return h ? L.shopOn(id) : true; } catch (e) { return true; } }

 /* ================= 12 DAYS ================= */
 const d12 = () => lsGet('d12610', null);
 function d12Content(i, seed) {   // fixed per purchase (seeded), tile 12 = rare holiday
  let s = (seed + i * 7919) >>> 0; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  if (i === 11) return pick(holOf(1), r) || pick(HOL(), r);
  return i % 2 === 0 ? (pick(holOf(0), r) || pick(HOL(), r)) : roll(['c', i >= 6 ? RARE : BASIC], r);
 }
 function d12Ready() { const S = d12(); if (!S) return 0; const n = Math.min(12, today() - S.day + 1); return Math.max(0, n - (S.open || []).length); }
 function buyD12() {
  const st = STf(); if (!st) return;
  if (d12() && (d12().open || []).length < 12) { openD12(); return; }
  const c = price('pack_d12610', D12.cost);
  if ((st.chinos | 0) < c) { try { V17.toast('NOT ENOUGH DIMES - 12 DAYS PACK IS ' + c, '#ff9a8a'); } catch (e) {} return; }
  st.chinos -= c; if (st.stats) st.stats.spent = (st.stats.spent || 0) + c;
  lsSet('d12610', { day: today(), seed: (Math.random() * 4294967296) >>> 0, open: [], items: {} });
  try { V17.save(); } catch (e) {}
  openD12();
 }
 function openTile(i) {
  const S = d12(); if (!S || !(i >= 0 && i < 12)) return;
  S.open = S.open || []; if (S.open.indexOf(i) >= 0) return;
  if (d12Ready() <= 0) { try { V17.toast('NEXT 12 DAYS TILE OPENS TOMORROW', '#ff9a8a'); } catch (e) {} return; }
  const id = d12Content(i, S.seed);
  S.open.push(i); S.items = S.items || {}; S.items[i] = id; lsSet('d12610', S);
  try { if (id) V17.grant(id, 1); V17.save(); V17.toast('12 DAYS: ' + (V17.BY[id] ? V17.BY[id].n : id), '#7dff7a'); } catch (e) { fail('grant', e); }
  LOG.d12.push([i, id]);
  openD12();
 }
 function css() {
  if (document.getElementById('x610pcss')) return;
  const s = document.createElement('style'); s.id = 'x610pcss';
  s.textContent = '.x610pop{position:fixed;inset:0;z-index:62;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center}' +
   '.x610pop .bx{font:bold 11px/1.25 ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;background:#0f1a22;border:3px solid #ffcc33;box-shadow:0 0 0 2px #000,0 0 18px rgba(255,204,51,.35);padding:8px 10px;max-width:94vw;max-height:94vh;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:6px;font-family:inherit}' +
   '.x610pop .tt{color:#ffcc33;font-size:13px;letter-spacing:1px;text-align:center}.x610pop .st{color:#c9d6d9;font-size:8px;text-align:center}' +
   '.x610pop .g12{display:grid;grid-template-columns:repeat(6,48px);gap:5px}.x610pop .t12{width:48px;height:48px;border:2px solid #000;background:#7a3fd0;color:#fff;font-size:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;font-family:inherit;padding:0}' +
   '.x610pop .t12.op{background:#22303a;cursor:default}.x610pop .t12.rd{background:#c8202a;animation:x610sh .6s infinite}.x610pop .t12 img{width:24px;height:24px;image-rendering:pixelated}.x610pop .t12.lk{opacity:.55;cursor:default}' +
   '@keyframes x610sh{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}' +
   '.x610pop button.ok{font-family:inherit;font-size:11px;padding:5px 12px;border:2px solid #000;background:#ffcc33;color:#0b1a20;cursor:pointer}';
  document.head.appendChild(s);
 }
 function closeD12() { const m = document.querySelector('.x610pop.d12'); if (m) m.remove(); }
 function openD12() {
  css(); closeD12();
  const S = d12(); if (!S) return;
  const ready = d12Ready(), open = S.open || [];
  const tiles = [];
  for (let i = 0; i < 12; i++) {
   const o = open.indexOf(i) >= 0, id = o && S.items ? S.items[i] : null;
   let im = ''; try { if (id) im = '<img alt="" src="' + V17.iconUrl(id) + '">'; } catch (e) {}
   tiles.push('<button type="button" class="t12' + (o ? ' op' : ready > 0 ? ' rd' : ' lk') + '" data-i="' + i + '" aria-label="DAY ' + (i + 1) + (o ? ' (OPEN)' : '') + '"><b>' + (i + 1) + '</b>' + (o ? im : '<span>' + (i === 11 ? '★' : '?') + '</span>') + '</button>');
  }
  const m = document.createElement('div'); m.className = 'x610pop d12';
  try { const pn = document.getElementById('panel'); if (pn) m.style.fontFamily = getComputedStyle(pn).fontFamily; } catch (e) {}
  m.innerHTML = '<div class="bx"><div class="tt">12 DAYS PACK</div><div class="st">' + (open.length >= 12 ? 'ALL 12 OPEN - MERRY CHRISTMAS!' : ready > 0 ? 'YOU CAN OPEN ' + ready + ' TILE' + (ready > 1 ? 'S' : '') + ' - TAP ONE' : 'NEXT TILE OPENS TOMORROW') + '</div><div class="g12">' + tiles.join('') + '</div><button type="button" class="ok" data-x="1">CLOSE</button></div>';
  m.addEventListener('click', ev => { const t = ev.target.closest('.t12'); if (t && !t.classList.contains('op')) { openTile(+t.dataset.i); return; } if (ev.target.closest('[data-x]') || ev.target === m) closeD12(); });
  document.body.appendChild(m);
 }

 /* ================= shop row ================= */
 function row() {
  costSync();
  const st = STf(); if (!st) return '';
  const tiles = [];
  for (const k in PK) {
   if (!shown('pack_' + k) || !V17.PACKS[k]) continue;
   let img = ''; try { img = V17.packUrl(k); } catch (e) {}
   const P = V17.PACKS[k], fp = st.freePacks && st.freePacks[k] || 0, ok = fp > 0 || st.chinos >= P.cost;
   tiles.push('<div class="spk17 ' + k + '"><img alt="" src="' + img + '"><b>' + esc(P.n) + '</b><small>' + esc(PK[k].d) + '</small><button type="button" data-a="v17buy" data-v="' + k + '" class="' + (fp > 0 ? 'y' : ok ? '' : 'd') + '" aria-label="BUY ' + esc(P.n) + '">' + (fp > 0 ? 'OPEN FREE' : P.cost + ' DIMES') + '</button></div>');
  }
  if (shown('pack_d12610')) {
   let img = ''; try { img = V17.packUrl('d12610'); } catch (e) {}
   const S = d12(), c = price('pack_d12610', D12.cost), r = S ? d12Ready() : 0, live = S && (S.open || []).length < 12;
   tiles.push('<div class="spk17 d12610"><img alt="" src="' + img + '"><b>12 DAYS PACK</b><small>' + esc(D12.d) + '</small><button type="button" data-a="x610d12" class="' + (live ? 'y' : st.chinos >= c ? '' : 'd') + '" aria-label="12 DAYS PACK">' + (live ? (r > 0 ? 'OPEN TODAY\'S TILE' : 'SEE YOUR TILES') : c + ' DIMES') + '</button></div>');
  }
  if (!tiles.length) return '';
  return '<div class="sh17 spt17" id="x610shop">CHRISTMAS PACKS <span>HOLIDAY ITEMS - PASS ITEMS NEVER IN PACKS</span></div><div class="shop17 sp17">' + tiles.join('') + '</div>';
 }
 function wrap() {
  const cur = typeof PANEL_RENDER !== 'undefined' && PANEL_RENDER.shop17;
  if (typeof cur !== 'function' || cur.__x610) return;
  if (Wn.SHOP602 && !PANEL_RENDER.__x610seen) { PANEL_RENDER.__x610seen = Date.now(); return; }   // give v601winter / v602shop a moment to wrap first
  if (Date.now() - (PANEL_RENDER.__x610seen || 0) < 1500) return;
  const f = function () {
   const h = cur.apply(this, arguments);
   try {
    if (off() || typeof h !== 'string' || h.indexOf('id="x610shop"') >= 0) return h;
    const r = row(); if (!r) return h;
    const i = h.indexOf('<div class="sh17');
    return i >= 0 ? h.slice(0, i) + r + h.slice(i) : h + r;
   } catch (e) { fail('shop', e); return h; }
  };
  for (const k of Object.keys(cur)) f[k] = cur[k];
  f.__x610 = 1; f.__w602 = 1; f.__w601 = 1; PANEL_RENDER.shop17 = f;
 }
 try { if (typeof PANEL_ACT !== 'undefined') PANEL_ACT.x610d12 = () => { if (!off()) buyD12(); }; } catch (e) {}
 try { install(); } catch (e) { fail('install', e); }
 if (!reg()) { let n = 0; const iv = setInterval(() => { if (reg() || ++n > 40) clearInterval(iv); }, 250); }
 setInterval(() => { try { if (!off()) wrap(); } catch (e) {} }, 400);
 Wn.PACK610 = { LOG, PK, D12, openK, buyD12, openD12, openTile, d12Ready, d12Content, today, row };
})();
