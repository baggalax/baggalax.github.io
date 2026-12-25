/* v661mascotui.js - BAGGA LAX 1.6.2 / 1.7 (Friday + Chucks): TEAM MASCOTS - the screens. Needs v660mascot.js (MAS660).
 * LOCKER ROOM (CARDS + ALL tabs): a MASCOTS row. Duplicates stack on one card with a count badge (x10). Tap a stack =
 *   SELECT A TEAM TO ASSIGN MASCOT (tabs PRO / COLLEGE / WORLD / BOX / N/A / COLLAB / CARD TEAMS, styled like TEAMS + RATINGS);
 *   assigning splits one card off the stack as that team's card (stack -1). Tap an assigned card = WITHDRAW FROM TEAM.
 *   One mascot per team: assigning to a team that has one sends the old one back to its stack.
 * EDIT NAMES (N/A tab): the LEGACY CARDS tile is now CARDS with LEGACY / SHOP CARDS / MASCOT CARDS. A mascot's new name shows
 *   on his card and in the lobby.
 * SHOP: MASCOT PACK in ALL PACKS > CARD PACKS (Bodie's head on a purple + gold wrapper, 5 cards at BASIC pack odds
 *   88.5 / 10.5 / 1, 25 dimes, never KRAGOR), opened with the game's flip reveal (.pack17 / .fl17). KRAGOR (legendary yeti)
 *   is a big banner, 20 dimes. Live-Ops rows: pack_mas660, mas660kragor (price / on-off from the panel win).
 * LOCKER LEAGUE: the published team gets an additive 'mas' field { k, n, tid } (older apps ignore it), so another
 *   player's profile shows THEIR mascot, never the viewer's.
 * ONLINE ROOMS (next update, Charlie): the lobby payload (V17.lobPay -> room h17 / g17, stored whole by the server) gets an
 *   additive 'mas' { k } when the team has a mascot, so the opponent's phone shows it as this team's logo (v660 netCard).
 *   No mascot / collab team = no field (shield). Kill: __rl_no660net (or this file's kill switch).
 * NEXT UPDATE (Charlie's phone test): CARDS page tabs (CAREER / FIELD / BOX / COACH / CREW / MASCOT, jump to the section,
 *   kill __rl_no661ctabs); assigned mascots first (__rl_no661asgfirst); MASCOT PACK opens with the game's pack animation
 *   (__rl_no661pkanim) incl. the best-card shake on a rare+ pack (__rl_no661best); KRAGOR buy shows the COLLECT pop-up (__rl_no661col); SEE INSIDE for the mascot pack, Kragor and the
 *   Yule Snatcher in the shop's own popup (was behind the ALL PACKS popup).
 * Save: only MAS660's rl_mas660own (+ dimes / stats in the game's own item store when you buy). Kill: window.__rl_no661mascotui
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.MAS661 || !Wn.MAS660) return;
 const M = Wn.MAS660, DATA = M.DATA;
 const LOG = { err: [], buys: 0, packs: 0, assigns: 0, withdraws: 0, renames: 0 };
 const fail = (w, e) => { if (LOG.err.length < 30) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 200)); };
 const off = () => M.off() || !!Wn.__rl_no661mascotui;
 const esc = M.esc;
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 const toast = (s, c) => { try { V17.toast(s, c || '#ffe14d'); } catch (e) {} };
 const sfx = n => { try { if (Wn.SFX && SFX[n]) SFX[n](); } catch (e) {} };
 const PACK_ART = (window.PK743 && PK743('mas661')) || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD1ElEQVR4Xu1aPWsVQRSdlRCRZxXEINoljxQSmwgBJQiChXZ2phA7sbURDIr4AYK/QOxESFIZKy2EgIRIhJgiwSImQUFFIykNkurJnbyz3r07u/O172WLHFjm687MuWfvzsy+t0rl0VJKX0Ctygc4scmJvlZr+ZKiq53X5cmJPqqjPNno9na+cnulVCLH50g4YTLcaySnXhMFIp3eZdRRA1dYTU0vpHz3Ko+7SUQ4B6B2CptQa4WL7qxR4b2OXwt0NPRIozNHrqvf26vqaGMoOJ2f/a7Onj8R3J/Pv/73XYZi5qEjcOO1Dw3vSYmsGryl0xinwUMiRxiTEFma2Jc0KavWn1SmsJUwPGuObuuJKfVVKiYc5J2xEubkQsj6OsftTeFkJRz7wMX0N4WTlXCMQjFkMa8MJythl0k3e5bUys5UsHM+/a2EXRQGXJwzjefTXyJzlqDGwUPnCkmTMoQfq291enzogk6HD447kQ/p/37rGTjnT2uEMoWL4Kp0SH+J3NZcNrm05kpv7iyp4YZZaVKW2mEvUSaSdWsOUdgWkzaUiiTgpTAUROy+eX47MxyUpFFJ0TRtY3lhVucuXnvsHPtRChcdSELhEvsSXquEDBc89S+uDmfG/fx1y+jDw7mfzsrCmahVQioSChdlIU4lCktlixQtgo/SlShcFVyUDlIYigJ3x45VwhlKA6YdM0jhbsGkuITTOgyrywMN3R/KhCqN/hhvZmNbj2vatILW4W6hMoWxw81s7J7WJGyKF7VDWcQuvfA2R7M/MQQpXPUOJ0HjF72lB60Su57/f3vGqhEbw3JVkPNQTHuvEibPq4KMWdNbeqUKf5q6F8T95Ph93c/lTcVbYbot0vOqELLTOa3Dcn2Uva7ceKR9mH81oNNvv8YzPqF9+umdTL3LC2/UKlH1ahGicNR52EUhF1Jl4wTFcOykMf0lSn8f7oaCNmeshOtAkjthXYdrDPMvP61WS18cpjKvk31y9osjOR14HfImO2tIEJIkSSelyU1lqiOgXZYl6YwAiyMqOf3RiaATYZAATJOX3YUysumYTHWQp9SG3CohFUbZB1C7DJycj+JGwlJhDh4eJueKQKRcYtSG3E5XY+T/CS1ToDl2WK3N/UlTAuoAKhPIDu2yLNt4exF4+BhDogggxMmiDuQ5IcrLsnQK7a7wIizBHYD6nYYXYamGqcyd6ARyB/hQmG41r5PxH4rsJzQvvyjV268vmdcvo7396sHNFZ1SmWx4PfLoS2XY874YX9qb5tV8GPY/oSF04gMnYF/hTitsQq0+XWx/Vpke0P8BW+dEDwiPdZQAAAAASUVORK5CYII=';
 const IDS = { pack: 'pack_mas660', kragor: 'mas660kragor' }, COST = { pack: 25, kragor: 60 };
 function price(id) { try { const L = Wn.LIVEOPS, p = L && L.price ? L.price(id) : null; return p != null ? p : COST[id === IDS.pack ? 'pack' : 'kragor']; } catch (e) { return COST[id === IDS.pack ? 'pack' : 'kragor']; } }
 function shown(id) { try { const L = Wn.LIVEOPS; if (!L || typeof L.shopOn !== 'function' || typeof L.section !== 'function') return true; const h = L.price(id) != null || L.section(id) != null; return h ? L.shopOn(id) : true; } catch (e) { return true; } }
 function reg() {   // Charlie's standing rule: every new shop item is in the Live-Ops panel
  const L = Wn.LIVEOPS; if (!L || !L.PACK_META) return false;
  if (!L.PACK_META[IDS.pack]) L.PACK_META[IDS.pack] = ['MASCOT PACK', COST.pack, '5 mascot cards at basic odds (88.5 / 10.5 / 1). Never Kragor. Duplicates stack.'];
  if (!L.PACK_META[IDS.kragor]) L.PACK_META[IDS.kragor] = ['KRAGOR (MASCOT)', COST.kragor, 'Legendary yeti mascot. Big banner. Bought once.'];
  return true;
 }
 if (!reg()) { let n = 0; const iv = setInterval(() => { if (reg() || ++n > 40) clearInterval(iv); }, 500); }

 /* ---------- pixel text (the game's own font, like v580 / Chucks's mock) ---------- */
 const PXC = new Map();
 function px(s, cs, col, sh) {
  const k = s + '|' + cs + col + sh; if (PXC.has(k)) return PXC.get(k);
  s = String(s).toUpperCase(); const c = D.createElement('canvas'), o = sh ? cs : 0; c.width = Math.max(1, (s.length * 4 - 1) * cs + o); c.height = 5 * cs + o;
  const x = c.getContext('2d'); let sv;
  try { sv = (0, eval)('g'); Wn.__m661g = x; (0, eval)('g = window.__m661g'); if (sh) text(s, o, o, cs, sh); text(s, 0, 0, cs, col); }
  catch (e) { fail('px', e); } finally { Wn.__m661g = sv; try { (0, eval)('g = window.__m661g'); } catch (e) {} }
  const h = '<img class="s6px" alt="' + esc(s) + '" src="' + c.toDataURL() + '" style="width:' + c.width / 2 + 'px;height:' + c.height / 2 + 'px;image-rendering:pixelated">';
  PXC.set(k, h); return h;
 }

 /* ---------- CSS ---------- */
 const CSS = '' +
  '.mas660c{cursor:pointer}.mas660c .mas660n{position:absolute;left:5%;top:5%;z-index:3;font:bold 10px/1 ui-monospace,Menlo,monospace;color:#fff;background:#24093f;border:1px solid #ffd24a;padding:1px 3px;border-radius:2px;pointer-events:none}' +
  '.mas661sec .grid17{display:flex;flex-wrap:wrap;gap:6px}.mas661sec .mas661t{display:flex;flex-direction:column;align-items:center;gap:2px}.mas661sec .mas661t small{font-size:9px;color:#ffd24a;max-width:84px;text-align:center;line-height:1.1}' +
  '#mas661pick,#mas661wd{position:fixed;inset:0;z-index:46;display:none;flex-direction:column;background:repeating-linear-gradient(135deg,#0b1a20 0 10px,#0e2028 10px 20px);color:#e8f4f6;padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));box-sizing:border-box}' +
  '#mas661pick .hd{display:flex;align-items:center;gap:8px;flex:none}#mas661pick .tt{flex:1;min-width:0}#mas661pick .tt b{display:block}#mas661pick .tt small{display:block;color:#8fe3f0;font-size:10px;margin-top:2px}' +
  '#mas661pick .tabs{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0;flex:none}#mas661pick .tabs button{font:inherit;font-size:11px;padding:4px 8px;border:2px solid #05080b;background:#3a4a55;color:#cfe;box-shadow:0 2px 0 #000;cursor:pointer}' +
  '#mas661pick .tabs button.on{color:#0b1a20}#mas661pick .grid{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:4px;align-content:start;-webkit-overflow-scrolling:touch}' +
  '#mas661pick .tm{display:flex;align-items:center;gap:5px;font:inherit;font-size:10px;text-align:left;padding:4px;border:2px solid #05080b;background:#22313b;color:#fff;box-shadow:0 2px 0 #000;cursor:pointer;min-height:30px}' +
  '#mas661pick .tm img{width:18px;height:21px;image-rendering:pixelated;flex:none}#mas661pick .tm span{flex:1;min-width:0;line-height:1.15}#mas661pick .tm i{font-style:normal;color:#ffd24a;font-size:9px;display:block}' +
  '#mas661pick .x,#mas661wd .x{font:inherit;font-size:12px;padding:6px 12px;border:2px solid #05080b;background:#c9d6d9;color:#0b1a20;box-shadow:0 2px 0 #000;cursor:pointer}' +
  '#mas661pick .none{padding:14px;color:#9fb8c4}' +
  '#mas661wd{align-items:center;justify-content:center;background:rgba(5,8,11,.84)}#mas661wd .bx{background:#1b2430;border:3px solid #05080b;box-shadow:0 4px 0 #000,inset 0 0 0 2px #2c4452;padding:12px;display:flex;gap:12px;align-items:center;max-width:94vw}' +
  '#mas661wd .bx .c17{width:96px}#mas661wd .col{display:flex;flex-direction:column;gap:8px;min-width:170px}#mas661wd .col b{font-size:14px}#mas661wd .col small{color:#8fe3f0}' +
  '#mas661wd .wd{font:inherit;font-size:13px;padding:8px 10px;border:2px solid #05080b;background:#ff8a7a;color:#0b1a20;box-shadow:0 2px 0 #000;cursor:pointer}' +
  '.s6pk.r-mascot{border-color:#ffcc33!important;background:linear-gradient(160deg,#2a0b48,#4b1d86 60%,#7a3cc8)!important}' +
  '.pk17.kr661{background:linear-gradient(160deg,#14052a,#4b1d86 55%,#7a3cc8)!important;border:3px solid #ffd24a!important}.pk17.kr661 b,.pk17.kr661 small{color:#fff!important;text-shadow:1px 1px 0 #000}' +
  '.fl17.mas661 .fr .c17{width:100%}' +
  '#ed31 .mas661cards .row{gap:6px}#ed31 .mas661cards .ef{display:flex;align-items:center;gap:6px;margin:3px 0}#ed31 .mas661cards .ef img{width:30px;height:42px;image-rendering:pixelated}';
 function css() { if (D.getElementById('mas661css')) return; const s = D.createElement('style'); s.id = 'mas661css'; s.textContent = CSS; (D.head || D.documentElement).appendChild(s); }
 css();
 const pfont = () => { try { const pn = D.getElementById('panel'); if (pn) { const pf = getComputedStyle(pn); return 'font-family:' + pf.fontFamily + ';letter-spacing:' + pf.letterSpacing; } } catch (e) {} return ''; };

 /* ================= LOCKER ROOM: the MASCOTS row ================= */
 function lockTab() { try { const b = D.querySelector('#panel .tabs button.on'); return b ? b.getAttribute('data-v') || '' : ''; } catch (e) { return ''; } }
 function secHtml() {
  const s = M.store(), own = DATA.order.filter(k => M.owned(k)).length;
  let h = '';
  const asg = k => { let o = ''; for (const c of s.cards.filter(q => q.k === k)) {
    const t = M.teamCols ? (typeof T === 'function' ? T(c.tid) : null) : null;
    o += '<div class="mas661t">' + M.cardHtml(k, c.tid, { u: c.u, cls: 'mas661a', lazy: 1, name: c.nm, ty: c.ty }) + '<small>' + esc(t ? String(t.name || c.tid).toUpperCase() : c.tid) + ' - TAP TO NAME</small></div>';
   } return o; };
  const first = !Wn.__rl_no661asgfirst;   // Charlie: mascots on a team first, then the rest (kill = the old per-kind order)
  if (first) for (const k of DATA.order) h += asg(k);
  for (const k of DATA.order) {
   if (!first) h += asg(k);
   const n = M.stackN(k);
   if (n > 0) h += '<div class="mas661t">' + M.cardHtml(k, null, { badge: 'x' + n, cls: 'mas661s', lazy: 1 }) + '<small>TAP TO ASSIGN</small></div>';
   else if (!M.owned(k)) h += '<div class="mas661t">' + M.cardHtml(k, null, { cls: 'mas661l lk', lazy: 1 }) + '<small>' + (k === 'yeti' ? 'YARD SALE' : 'MASCOT PACK') + '</small></div>';
  }
  return '<div class="sec17 mas661sec"><div class="sh17">MASCOTS <span>' + own + ' / ' + DATA.order.length + '</span></div><div class="det17" style="margin:0 0 4px">TAP A MASCOT TO ASSIGN HIM TO A TEAM. TAP AN ASSIGNED MASCOT TO NAME HIM OR WITHDRAW HIM.</div><div class="grid17">' + h + '</div></div>';
 }
 let lastSig = '';
 function lockerTick() {
  try {
   const L = D.getElementById('lockList'), ex = L && L.querySelector('.mas661sec');
   const on = !off() && L && /^(legacy|all)$/.test(lockTab());
   if (!on) { if (ex) ex.remove(); return; }
   const sig = JSON.stringify(M.store()) + '|' + lockTab();
   if (ex && ex.__sig === sig) return;
   const w = D.createElement('div'); w.innerHTML = secHtml(); const n = w.firstElementChild; n.__sig = sig;
   if (ex) ex.replaceWith(n); else if (lockTab() === 'legacy') L.appendChild(n); else L.insertBefore(n, L.firstChild ? L.firstChild.nextSibling : null);
   lastSig = sig;
  } catch (e) { fail('locker', e); }
  try { masLast(); } catch (e) { fail('last', e); }
 }
 // DEC 13 FIX (bug 3): MASCOTS are the LAST cards. Was: in ALL they sat right under the CARDS header (above every player /
 // coach / crew card). Now: after the last card section (CARDS tab: the very end; ALL: before the first item section).
 // Kill: window.__rl_no713mlast
 const isCardSec = s => !!(s && s.classList && (s.classList.contains('bc601') || s.classList.contains('cr59sec') || (s.classList.contains('sec17') && s.querySelector('.k604, .cc232'))));
 function masLast() {
  if (Wn.__rl_no713mlast || off()) return;
  const L = D.getElementById('lockList'), m = L && L.querySelector(':scope > .mas661sec'); if (!m) return;
  const kids = [...L.children]; let last = null;
  for (const k of kids) if (k !== m && isCardSec(k)) last = k;
  const want = lockTab() === 'legacy' || !last ? null : last.nextElementSibling === m ? m : last.nextSibling;
  if (want === null) { if (L.lastElementChild !== m && lockTab() === 'legacy') L.appendChild(m); else if (!last && L.lastElementChild !== m && lockTab() === 'legacy') L.appendChild(m); return; }
  if (want !== m) L.insertBefore(m, want);
 }
 setInterval(lockerTick, 250);
 // Charlie: CARDS has too many categories - tabs at the top of the cards page: CAREER, FIELD, BOX, COACH, CREW, MASCOT.
 // A tab jumps the list to its section (search still filters the tiles; a tab with nothing showing is dimmed).
 // Same look as the locker's own tab row. Kill __rl_no661ctabs.
 const CT = [['CAREER', s => s.classList.contains('cr59sec')], ['FIELD', s => big(s) === 'FIELD'], ['BOX', s => big(s) === 'BOX'], ['COACH', s => /COACH/.test(big(s))], ['CREW', s => big(s) === 'CREW'], ['MASCOT', s => s.classList.contains('mas661sec')]];
 const head = s => { const h = s && s.querySelector('.sh17'); return h ? h.textContent.trim().toUpperCase() : ''; };
 const big = s => s.classList.contains('bc601') ? head(s) : '';
 const scrollerOf = el => { let e = el && el.parentNode; while (e && e !== D.body) { try { if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2) return e; } catch (x) {} e = e.parentNode; } return null; };
 function secOf(L, i) { return [...L.children].find(s => s.classList && s.classList.contains('sec17') && CT[i][1](s)) || null; }
 let CTK = null;
 function tabsTick() {
  try {
   const L = D.getElementById('lockList'), ex = D.getElementById('ct661');
   const on = !off() && !Wn.__rl_no661ctabs && L && lockTab() === 'legacy';
   if (!on) { if (ex) ex.remove(); return; }
   const sc = scrollerOf(L) || L, anchor = L.closest('.lr35s') || L;
   let bar = ex;
   if (!bar || bar.nextElementSibling !== anchor) {
    if (bar) bar.remove();
    bar = D.createElement('div'); bar.id = 'ct661'; bar.className = 'row tabs u578tabs ct661'; bar.setAttribute('role', 'tablist');
    bar.style.cssText = 'flex-wrap:nowrap;overflow-x:auto;margin:2px 0 4px';
    bar.innerHTML = CT.map((c, i) => '<button type="button" data-ct661="' + i + '" role="tab" aria-label="' + c[0] + '">' + c[0] + '</button>').join('');
    anchor.parentNode.insertBefore(bar, anchor);
   }
   // DEC 13 FIX (bug 9): the tabs are FILTERS now. Was: a tap only scrolled to that section and the lit tab followed the
   // scroll position, so after a couple of seconds of scrolling the chosen tab 'reset'. Now a tapped tab shows only its
   // group until you tap it again or leave the CARDS tab (the scroll position is kept, nothing jumps). Kill __rl_no713filt
   // (= the old jump tabs).
   if (!Wn.__rl_no713filt) {
    if (FLT.i != null && (FLT.tab !== lockTab() || FLT.L !== L)) { FLT.i = null; FLT.L = L; }
    FLT.tab = lockTab(); FLT.L = L;
    filtApply(L);
    CT.forEach((c, i) => { const b = bar.querySelector('[data-ct661="' + i + '"]'); if (!b) return; const vis = groupHas(L, i); b.style.opacity = vis ? '' : '.45'; b.dataset.ok = vis ? '1' : ''; });
    [...bar.children].forEach((b, i) => { const want = i === FLT.i; if (b.classList.contains('on') !== want) b.classList.toggle('on', want); b.setAttribute('aria-selected', want ? 'true' : 'false'); });
    return;
   }
   // which tab: the last section whose header is at or above the list's top edge
   // which tab: the last section whose header is at or above the list's top edge
   const top = sc.getBoundingClientRect().top + 8; let cur = -1;
   CT.forEach((c, i) => { const s = secOf(L, i), b = bar.querySelector('[data-ct661="' + i + '"]'); if (!b) return; const ok = !!(s && (s.classList.contains('bc601') ? true : s.offsetParent)); const vis = ok && (s.classList.contains('bc601') ? sectionHasTiles(L, s) : [...s.querySelectorAll('.c17, .mas660c')].some(t => t.offsetParent)); b.style.opacity = vis ? '' : '.45'; b.dataset.ok = vis ? '1' : ''; if (s && s.offsetParent && s.getBoundingClientRect().top <= top) cur = i; });
   if (CTK && Math.abs(sc.scrollTop - CTK.top) < 3 && Date.now() - CTK.t < 60000) cur = CTK.i;   // the tapped tab stays lit (a short last section can't scroll to the top)
   if (cur < 0) cur = [...bar.children].findIndex(b => b.dataset.ok);
   [...bar.children].forEach((b, i) => { const want = i === cur; if (b.classList.contains('on') !== want) b.classList.toggle('on', want); b.setAttribute('aria-selected', want ? 'true' : 'false'); });
  } catch (e) { fail('ctabs', e); }
 }

 const FLT = { i: null, tab: '', L: null };
 const isStart = s => !!(s && s.classList && (s.classList.contains('bc601') || s.classList.contains('mas661sec') || s.classList.contains('cr59sec')));
 function groupOf(L) {   // Map(section -> CT index of the group it belongs to, or -1)
  const m = new Map(); let g = -1;
  for (const s of L.children) { if (isStart(s)) { g = CT.findIndex(c => { try { return c[1](s); } catch (e) { return false; } }); } m.set(s, g); }
  return m;
 }
 const shown706 = t => { for (let e = t; e && e.id !== 'lockList'; e = e.parentElement) { if (e.dataset && e.dataset.f706) continue; if (e.style && e.style.display === 'none') return false; if (e.hidden || (e.classList && e.classList.contains('u578hide'))) return false; } return true; };
 function groupHas(L, i) { const m = groupOf(L); for (const [s, g] of m) if (g === i && [...s.querySelectorAll('.c17, .mas660c')].some(shown706)) return true; return false; }
 function filtApply(L) {
  const m = groupOf(L);
  for (const [s, g] of m) {
   const hide = FLT.i != null && g !== FLT.i;
   if (hide && !s.dataset.f706) { s.dataset.f706 = '1'; s.dataset.f706d = s.style.display || ''; s.style.display = 'none'; }
   else if (!hide && s.dataset.f706) { s.style.display = s.dataset.f706d || ''; delete s.dataset.f706; delete s.dataset.f706d; }
  }
 }
 function sectionHasTiles(L, sec) {   // a big header (FIELD / BOX / COACHES / CREW): its rows up to the next big header
  const kids = [...L.children], i = kids.indexOf(sec);
  for (let j = i + 1; j < kids.length; j++) { const s = kids[j]; if (s.classList.contains('bc601') || s.classList.contains('mas661sec') || s.classList.contains('cr59sec')) break; if ([...s.querySelectorAll('.c17, [data-v]')].some(t => t.offsetParent)) return true; }
  return false;
 }
 setInterval(tabsTick, 250);
 D.addEventListener('click', ev => {
  try {
   const b = ev.target && ev.target.closest && ev.target.closest('[data-ct661]'); if (!b || off()) return;
   ev.preventDefault(); ev.stopPropagation(); sfx('tap');
   const L = D.getElementById('lockList'), s = L && secOf(L, +b.dataset.ct661);
   if (!Wn.__rl_no713filt && L) {
    const i = +b.dataset.ct661;
    if (FLT.i === i) FLT.i = null; else if (b.dataset.ok) FLT.i = i; else return;
    FLT.tab = lockTab(); FLT.L = L; filtApply(L);
    const sc = scrollerOf(L) || L.closest('.scroll'); if (sc) sc.scrollTop = 0;
    tabsTick(); return;
   }
   if (!s || !b.dataset.ok) return;
   const sc = scrollerOf(L); if (sc) sc.scrollTop += s.getBoundingClientRect().top - sc.getBoundingClientRect().top - 2; else s.scrollIntoView();
   CTK = { i: +b.dataset.ct661, top: sc ? sc.scrollTop : 0, t: Date.now() };
   tabsTick();
  } catch (e) { fail('ctclick', e); }
 }, true);
 // taps on mascot cards (capture: the panel's own data-a handler never sees them)
 D.addEventListener('click', ev => {
  try {
   if (off()) return;
   const el = ev.target && ev.target.closest && ev.target.closest('.mas661sec .mas660c, #mas661pick [data-m661], #mas661wd [data-m661]');
   if (!el) return;
   ev.preventDefault(); ev.stopPropagation(); sfx('tap');
   if (el.classList.contains('mas660c')) {
    const k = el.getAttribute('data-mk'), u = el.getAttribute('data-mu');
    if (u) return openCard(u);
    if (el.classList.contains('lk')) return toast(k === 'yeti' ? 'KRAGOR IS IN THE YARD SALE' : 'GET HIM IN A MASCOT PACK (YARD SALE)', '#ff9a8a');
    if (M.stackN(k) > 0) return openPick(k);
    return;
   }
   const a = el.getAttribute('data-m661'), v = el.getAttribute('data-v');
   if (a === 'x') return closeAll();
   if (a === 'tab') { PICK.tab = v; return drawPick(); }
   if (a === 'team') return doAssign(v);
   if (a === 'rep') return doAssign(v, true);
   if (a === 'repx') { const w = D.getElementById('mas661rep'); if (w) w.remove(); return; }
   if (a === 'wd') return doWithdraw(v);
   if (a === 'save') return doSave(v, el);
  } catch (e) { fail('click', e); }
 }, true);

 /* ================= SELECT A TEAM TO ASSIGN MASCOT ================= */
 const TABS = [['pro', 'PRO', '#ffe14d'], ['college', 'COLLEGE', '#ff9a3d'], ['world', 'WORLD', '#7dff7a'], ['box', 'BOX', '#5ab8ff'], ['na', 'N/A', '#b48aff'], ['collab', 'COLLAB', '#e8eef2'], ['cards', 'CARD TEAMS', '#ff7ac0']];
 const PICK = { k: null, tab: 'pro', el: null };
 const Tt = id => { try { const t = T(id); return t && t.id === id ? t : null; } catch (e) { return null; } };
 const isCollab = t => !!t && (t.lg === 'COLLAB' || t.era === 'COLLAB');
 function teamsOf(tab) {
  const ids = [], add = id => { if (id && ids.indexOf(id) < 0 && Tt(id)) ids.push(id); };
  try {
   if (tab === 'pro') (typeof TEAMS !== 'undefined' ? TEAMS : []).forEach(t => add(t.id));
   else if (tab === 'college') ((Wn.COL25 && COL25.TEAMS) || []).forEach(t => add(t && t.id || t));
   else if (tab === 'world') (typeof WTEAMS !== 'undefined' ? WTEAMS : []).forEach(t => add(t && t.id || t));
   else if (tab === 'box') {
    ((Wn.BOX601 && BOX601.TEAMS) || []).forEach(t => add(t && t.id || t));
    // DEC 13 FIX (bug 2): N/A box teams (GH_REG box601: Gingerbreads, Elves ...) and your BOX CARD TEAMS (v612 bct612)
    // were in no tab, so a box team could never get a mascot / logo. Kill: window.__rl_no713boxtab
    if (!Wn.__rl_no713boxtab) {
     for (const id in (typeof GH_REG !== 'undefined' ? GH_REG : {})) { const t = Tt(id); if (t && t.box601 && !isCollab(t)) add(id); }
     try { if (Wn.BCT612 && BCT612.list) BCT612.list().forEach(t => add(t.id)); } catch (e) {}
    }
   }
   else if (tab === 'na') { const V = Wn.V572NA; if (V && V.naTeams) V.naTeams().forEach(t => { if (!/^__/.test(t.id) && !isCollab(Tt(t.id))) add(t.id); }); else for (const id in (typeof GH_REG !== 'undefined' ? GH_REG : {})) { const t = Tt(id); if (t && !t.box601 && !isCollab(t)) add(id); } }
   else if (tab === 'collab') for (const id in (typeof GH_REG !== 'undefined' ? GH_REG : {})) { if (isCollab(Tt(id))) add(id); }
   else if (tab === 'cards') { const V = Wn.V572NA; if (V && V.cardTeams) V.cardTeams('pro').concat(V.cardTeams('col')).forEach(t => add(t.id)); if (!Wn.__rl_no713boxtab) try { if (Wn.BCT612 && BCT612.list) BCT612.list().forEach(t => add(t.id)); } catch (e) {} }
  } catch (e) { fail('teams', e); }
  return ids;
 }
 const badge = t => { try { return badgeUrl(t); } catch (e) { return ''; } };
 function pickEl() {
  if (PICK.el) return PICK.el;
  const e = D.createElement('div'); e.id = 'mas661pick'; e.setAttribute('role', 'dialog'); e.style.cssText = 'font:bold 12px/1.25 ui-monospace,Menlo,monospace;' + pfont();
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => e.addEventListener(t, ev => ev.stopPropagation(), { passive: true }));
  D.body.appendChild(e); PICK.el = e; return e;
 }
 function drawPick() {
  const e = pickEl(), k = PICK.k, ids = teamsOf(PICK.tab), s = M.store();
  const tab = TABS.find(t => t[0] === PICK.tab) || TABS[0];
  e.innerHTML = '<div class="hd"><div class="tt">' + px('SELECT A TEAM TO ASSIGN MASCOT', 3, '#ffffff', '#000000') + '<small>' + esc(M.label(k)) + ' - ' + M.rarOf(k) + ' MASCOT. HE SHOWS ON THAT TEAM EVERYWHERE. ONE MASCOT PER TEAM.</small></div>' +
   '<button type="button" class="x" data-m661="x" aria-label="CLOSE">CLOSE</button></div>' +
   '<div class="tabs">' + TABS.map(t => '<button type="button" data-m661="tab" data-v="' + t[0] + '" class="' + (t[0] === PICK.tab ? 'on' : '') + '" style="' + (t[0] === PICK.tab ? 'background:' + t[2] : '') + '" aria-label="' + t[1] + '">' + t[1] + '</button>').join('') + '</div>' +
   '<div class="grid">' + (ids.length ? ids.map(id => { const t = Tt(id), c = s.cards.find(q => q.tid === id); return '<button type="button" class="tm" data-m661="team" data-v="' + esc(id) + '" aria-label="TEAM ' + esc(t.name || id) + '"><img alt="" src="' + badge(t) + '"><span>' + esc(String(t.name || id).toUpperCase()) + (c ? '<i>NOW: ' + esc(M.label(c.k)) + '</i>' : '') + '</span></button>'; }).join('') : '<div class="none">NO ' + tab[1] + ' TEAMS YET</div>') + '</div>';
 }
 function openPick(k) { PICK.k = k; PICK.tab = PICK.tab || 'pro'; drawPick(); pickEl().style.display = 'flex'; }
 function closeAll() { if (PICK.el) { PICK.el.style.display = 'none'; const r = D.getElementById('mas661rep'); if (r) r.remove(); } if (WD.el) WD.el.style.display = 'none'; }
 function doAssign(tid, sure) {
  const k = PICK.k; if (!k) return;
  const t = Tt(tid), was = M.cardOfTeam(tid);
  if (was && !sure) {   // Charlie: replacing takes 2 taps - a warning first, CONFIRM replaces, CANCEL does nothing
   const o = D.getElementById('mas661rep'); if (o) o.remove();
   const w = D.createElement('div'); w.id = 'mas661rep';
   w.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,8,11,.8);z-index:2';
   w.innerHTML = '<div style="background:#1b2430;border:3px solid #05080b;box-shadow:0 4px 0 #000,inset 0 0 0 2px #2c4452;padding:12px;max-width:min(90vw,30em);display:flex;flex-direction:column;gap:8px">' +
    '<b style="color:#ffd23a">REPLACE ' + esc(M.cardName(was)) + ' ON ' + esc(String(t ? t.name : tid).toUpperCase()) + '? HE GOES BACK TO YOUR STACK.</b>' +
    '<div style="display:flex;gap:8px"><button type="button" data-m661="rep" data-v="' + esc(tid) + '" style="flex:1;font:inherit;padding:8px;border:2px solid #05080b;background:#ffd23a;color:#0b1a20;box-shadow:0 2px 0 #000" aria-label="CONFIRM">CONFIRM</button>' +
    '<button type="button" class="x" data-m661="repx" style="flex:1" aria-label="CANCEL">CANCEL</button></div></div>';
   pickEl().appendChild(w); return;
  }
  if (!M.assign(k, tid)) return toast('NO ' + M.nameOf(k) + ' LEFT TO ASSIGN', '#ff9a8a');
  LOG.assigns++; closeAll(); M.clear();
  toast(M.nameOf(k) + ' ASSIGNED TO ' + String(t ? t.name : tid).toUpperCase() + (was ? ' (' + M.cardName(was) + ' BACK ON YOUR STACK)' : ''), '#ffd24a');
  try { panelDirty(); } catch (e) {}
 }
 /* ---------- WITHDRAW FROM TEAM ---------- */
 const WD = { el: null };
 // tap an ASSIGNED card (or the lobby pencil, or EDIT NAMES): name it like a custom player - NAME + TEAM (the bracket type)
 function cardBody(c) {
  const t = Tt(c.tid);
  return M.cardHtml(c.k, c.tid, { name: c.nm, ty: c.ty }) + '<div class="col"><b>' + esc(M.label(c.k, M.cardName(c), M.cardType(c))) + '</b><small>ON ' + esc(String(t ? t.name : c.tid).toUpperCase()) + '</small>' +
   '<label style="font-size:10px;color:#8fe3f0">NAME<input class="nm" data-m661in="nm" maxlength="' + M.NM_MAX + '" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="MASCOT NAME" value="' + esc(M.cardName(c)) + '" style="display:block;width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:5px;margin-top:2px"></label>' +
   '<label style="font-size:10px;color:#8fe3f0">TEAM<input class="nm" data-m661in="ty" maxlength="' + M.TY_MAX + '" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="MASCOT TEAM TYPE" value="' + esc(M.cardType(c)) + '" style="display:block;width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:5px;margin-top:2px"></label>' +
   '<span class="m" style="font-size:10px;color:#ff9a8a;min-height:12px"></span>' +
   '<button type="button" class="x" data-m661="save" data-v="' + esc(c.u) + '" style="background:#7dff7a" aria-label="SAVE NAME">SAVE</button>' +
   '<button type="button" class="wd" data-m661="wd" data-v="' + esc(c.u) + '" aria-label="WITHDRAW FROM TEAM">WITHDRAW FROM TEAM</button><button type="button" class="x" data-m661="x" aria-label="CLOSE">CLOSE</button></div>';
 }
 function openCard(u) {
  const c = M.store().cards.find(q => q.u === u); if (!c) return;
  if (!WD.el) { const e = D.createElement('div'); e.id = 'mas661wd'; e.style.cssText = 'font:bold 12px/1.25 ui-monospace,Menlo,monospace;' + pfont(); ['pointerdown', 'touchstart', 'mousedown'].forEach(t => e.addEventListener(t, ev => ev.stopPropagation(), { passive: true })); D.body.appendChild(e); WD.el = e; }
  WD.el.innerHTML = '<div class="bx" role="dialog" aria-label="' + esc(M.label(c.k, M.cardName(c), M.cardType(c))) + '">' + cardBody(c) + '</div>';
  WD.el.style.display = 'flex';
 }
 const openWithdraw = openCard;
 function doSave(u, btn) {
  const box = btn.closest('.col') || btn.closest('.ef'), nm = box.querySelector('[data-m661in="nm"]'), ty = box.querySelector('[data-m661in="ty"]'), m = box.querySelector('.m');
  const why = M.setCard(u, nm ? nm.value : '', ty ? ty.value : '');
  if (why) { if (m) { m.style.color = '#ff9a8a'; m.textContent = why; } return; }
  LOG.renames++; M.clear();
  const c = M.store().cards.find(q => q.u === u);
  if (WD.el && WD.el.contains(btn) && c) { WD.el.querySelector('.bx').innerHTML = cardBody(c); const m2 = WD.el.querySelector('.m'); if (m2) { m2.style.color = '#7dff9a'; m2.textContent = 'SAVED'; } }
  else { if (m) { m.style.color = '#7dff9a'; m.textContent = 'SAVED'; } const img = box.querySelector('img'); if (img && c) img.src = M.cardUrl(c.k, c.tid, c.nm, c.ty); if (nm && c) nm.value = M.cardName(c); if (ty && c) ty.value = M.cardType(c); }
  try { panelDirty(); } catch (e) {}
 }
 // the lobby mascot stop's pencil (v650 passes pid 'mas660:<card>') opens the same rename
 function hookPen() {
  if (!Wn.ED31 || typeof ED31.openPlayer !== 'function') return false; if (ED31.openPlayer.__m661) return true;
  const O0 = ED31.openPlayer; const O1 = function (pid) { if (typeof pid === 'string' && pid.indexOf('mas660:') === 0) { if (!off()) openCard(pid.slice(7)); return; } return O0.apply(this, arguments); };
  O1.__m661 = 1; ED31.openPlayer = O1; return true;
 }
 if (!hookPen()) { let n = 0; const iv = setInterval(() => { if (hookPen() || ++n > 40) clearInterval(iv); }, 250); }
 function doWithdraw(u) {
  const c = M.store().cards.find(q => q.u === u); if (!c) return closeAll();
  const was = M.cardName(c); M.withdraw(u); LOG.withdraws++; closeAll(); M.clear();
  toast(was + ' IS BACK ON YOUR STACK AS ' + M.nameOf(c.k), '#ffd24a');
  try { panelDirty(); } catch (e) {}
 }
 setInterval(() => { try { const sc = typeof screen !== 'undefined' ? screen : ''; if (sc !== 'menu' && sc !== 'gear17' && !/17$/.test(sc) && (PICK.el && PICK.el.style.display !== 'none' || WD.el && WD.el.style.display !== 'none')) closeAll(); } catch (e) {} }, 500);   // a game / other screen took over

 /* ================= EDIT NAMES: LEGACY CARDS -> CARDS (LEGACY / SHOP CARDS / MASCOT CARDS) ================= */
 const ED = { view: null };
 const P = id => { try { return PP(id); } catch (e) { return null; } };
 function shopCards() {   // owned player cards no other tab edits that are not box cards (custom / shop cards: Mr Bagga ...)
  const out = [];
  try {
   const V = Wn.V572NA, N = Wn.N31, inT = new Set(), C = Wn.V22 && V22.st ? (V22.st().cards || {}) : {};
   if (V && V.naTeams) V.naTeams().forEach(t => (t.roster || []).forEach(pid => inT.add(pid)));
   for (const pid of Object.keys(C)) { const p = P(pid); if (!p || p.box601 || inT.has(pid) || /^LEG-/.test(pid)) continue; if (N && N.DEF && (N.DEF.players[pid] || pid in (N.DEF.legacy || {}))) continue; if (V && V.isCollabP && V.isCollabP(p)) continue; out.push(pid); }
  } catch (e) { fail('shopCards', e); }
  return out;
 }
 function edTick() {
  try {
   const root = D.getElementById('ed31'); if (!root || !root.classList.contains('open') || off()) { ED.view = null; return; }
   const tile = root.querySelector('#na572Grid [data-na572="__LEG"]');
   if (tile && !tile.__m661) { tile.__m661 = 1; const sp = tile.querySelector('span'); if (sp) sp.textContent = 'CARDS'; tile.setAttribute('aria-label', 'CARDS'); tile.setAttribute('data-m661ed', 'cards'); tile.removeAttribute('data-na572'); }
   if (!tile && !root.querySelector('#na572Grid [data-m661ed="cards"]')) { const g = root.querySelector('#na572Grid'); if (g && !g.__m661add && (shopCards().length || DATA.order.some(k => M.owned(k)))) { g.__m661add = 1; const b = D.createElement('button'); b.type = 'button'; b.className = 'tm'; b.setAttribute('data-m661ed', 'cards'); b.setAttribute('aria-label', 'CARDS'); b.innerHTML = '<span>CARDS</span>'; g.appendChild(b); } }
  } catch (e) { fail('ed', e); }
 }
 setInterval(edTick, 200);
 function edTabs() { const r = D.getElementById('ed31'); return r && [...r.querySelectorAll('.row')].find(x => /^LEAGUES/.test((x.querySelector('button') || {}).textContent || '')); }
 function edShow(sub) {
  const root = D.getElementById('ed31'), tabs = edTabs(); if (!root || !tabs) return;
  root.querySelectorAll('#na572Grid,#na572Team,#ed31Grid,.mas661cards').forEach(e => e.remove());
  ED.view = sub;
  const box = D.createElement('div'); box.className = 'scroll mas661cards'; box.id = 'mas661Cards';
  const SUBS = [['legacy', 'LEGACY'], ['shop', 'SHOP CARDS'], ['mascot', 'MASCOT CARDS']];
  let h = '<div class="row">' + SUBS.map(s => '<button type="button" class="' + (s[0] === sub ? 'on' : 'd') + '" data-m661ed="' + s[0] + '" aria-label="' + s[1] + '">' + s[1] + '</button>').join('') + '<span style="flex:1"></span><button type="button" class="g" data-m661ed="back" aria-label="BACK">BACK</button></div>';
  if (sub === 'shop') {
   const L = shopCards();
   h += '<div style="font-size:10px;opacity:.8;margin:2px 4px">TYPE A NAME AND TAP SAVE.</div>' + (L.length ? L.map(pid => { const p = P(pid); return '<div class="ef"><span style="width:30px;color:#9fb">' + esc(p.pos || '') + '</span><input class="nm" maxlength="18" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="NAME ' + esc(p.n) + '" value="' + esc(p.n) + '"><button type="button" data-m661ed="savep" data-v="' + esc(pid) + '" aria-label="SAVE NAME">SAVE</button><span class="m" style="font-size:10px;color:#ff9a8a"></span></div>'; }).join('') : '<div style="padding:8px;color:#9fb8c4">NO SHOP CARDS YET</div>');
  } else if (sub === 'mascot') {   // only ASSIGNED mascots; each copy has its own NAME + TEAM (stacks keep the default names)
   const cs = M.store().cards;
   h += '<div style="font-size:10px;opacity:.8;margin:2px 4px">NAME AN ASSIGNED MASCOT AND HIS TEAM TYPE. SHOWS ON HIS CARD AND IN THE LOBBY. WITHDRAWING HIM RESETS BOTH. EMPTY = DEFAULT.</div>' + (cs.length ? cs.map(c => { const t = Tt(c.tid); return '<div class="ef"><img alt="" src="' + M.cardUrl(c.k, c.tid, c.nm, c.ty) + '"><span style="min-width:96px;color:#ffd24a;font-size:10px">' + esc(String(t ? t.name : c.tid).toUpperCase()) + '</span><input class="nm" data-m661in="nm" maxlength="' + M.NM_MAX + '" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="NAME ' + esc(M.cardName(c)) + '" value="' + esc(M.cardName(c)) + '"><input class="nm" data-m661in="ty" maxlength="' + M.TY_MAX + '" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="TEAM TYPE ' + esc(M.cardType(c)) + '" value="' + esc(M.cardType(c)) + '" style="max-width:9em"><button type="button" data-m661ed="savem" data-v="' + esc(c.u) + '" aria-label="SAVE NAME">SAVE</button><span class="m" style="font-size:10px;color:#ff9a8a"></span></div>'; }).join('') : '<div style="padding:8px;color:#9fb8c4">NO ASSIGNED MASCOTS - ASSIGN ONE IN THE LOCKER ROOM (CARDS), THEN NAME HIM HERE</div>');
  }
  if (sub !== 'legacy') h += '<div id="na572Grid" hidden></div>';   // v572 redraws its N/A grid whenever none is there: this keeps our sub view
  box.innerHTML = h; tabs.after(box);
  if (sub === 'legacy') {   // v572's own LEGACY CARDS editor, under the sub tabs
   try { const t = D.createElement('button'); t.setAttribute('data-na572', '__LEG'); t.style.display = 'none'; box.appendChild(t); t.click(); t.remove(); const lt = root.querySelector('#na572Team'); if (lt) box.after(lt); } catch (e) { fail('legacy', e); }
  }
 }
 D.addEventListener('click', ev => {
  try {
   if (off()) return;
   const b = ev.target && ev.target.closest && ev.target.closest('#ed31 [data-m661ed]'); if (!b) return;
   ev.preventDefault(); ev.stopPropagation();
   const a = b.getAttribute('data-m661ed');
   if (a === 'cards') return edShow('legacy');
   if (a === 'legacy' || a === 'shop' || a === 'mascot') return edShow(a);
   if (a === 'back') { const root = D.getElementById('ed31'); root.querySelectorAll('.mas661cards,#na572Team').forEach(e => e.remove()); ED.view = null; const tabs = edTabs(); const on = tabs && [...tabs.querySelectorAll('button')].find(x => x.classList.contains('on')); if (on) on.click(); return; }
   const row = b.closest('.ef'), inp = row && row.querySelector('input'), m = row && row.querySelector('.m');
   if (a === 'savem') { doSave(b.getAttribute('data-v'), b); return; }
   if (a === 'savep') { const V = Wn.V572NA; const why = V && V.saveName ? V.saveName(b.getAttribute('data-v'), inp.value) : 'NO EDITOR'; if (m) { m.style.color = why ? '#ff9a8a' : '#7dff9a'; m.textContent = why || 'SAVED'; } return; }
  } catch (e) { fail('edclick', e); }
 }, true);

 /* ================= YARD SALE: MASCOT PACK (ALL PACKS > CARD PACKS) ================= */
 const RAR = ['COMMON', 'RARE', 'LEGENDARY'];
 const POOL = r => DATA.order.filter(k => k !== 'yeti' && DATA.rar[k] === RAR[r]);
 function rollOne() {   // BASIC pack odds per card: 88.5% common, 10.5% rare, 1% legendary
  const x = Math.random() * 100, r = x < 1 ? 2 : x < 11.5 ? 1 : 0, P0 = POOL(r);
  return P0[Math.floor(Math.random() * P0.length)];
 }
 function packTile() {
  const p = price(IDS.pack), s = ST(), ok = !!(s && (s.chinos | 0) >= p);
  return '<div class="s6pk r-mascot" id="mas661pk"><span class="s6rb s6rb-gold">' + px('NEW', 5, '#24093f') + '</span><div class="s6pa"><img alt="" src="' + PACK_ART + '" style="image-rendering:pixelated"></div><div class="s6pb">' + px('MASCOT', 5, '#ffffff') +
   '<div class="s6pv"><span>5 MASCOTS</span><span>MOSTLY COMMON</span></div><div class="s6buyw"><button type="button" data-m661pk="buy" class="s6buy ' + (ok ? 'ok' : '') + '" aria-label="BUY MASCOT PACK ' + p + ' DIMES"><span class="coin17"></span><b>' + p + '</b></button>' + (ok ? '' : '<div class="s6need">NEED ' + (p - ((s && s.chinos) | 0)) + ' MORE</div>') + '</div>' +
   '<button type="button" class="s644see" data-m661pk="see" aria-label="SEE INSIDE">' + px('SEE INSIDE', 3, '#ffffff') + '</button></div></div>';
 }
 function packTick() {
  try {
   if (off() || !shown(IDS.pack)) { const t = D.getElementById('mas661pk'); if (t) t.remove(); return; }
   const leg = D.querySelector('.s6pk.r-legendary'); if (!leg) return;
   const t = D.getElementById('mas661pk'), s = ST(), sig = price(IDS.pack) + '|' + (s ? s.chinos : 0);
   if (t && t.__sig === sig) return;
   const w = D.createElement('div'); w.innerHTML = packTile(); const n = w.firstElementChild; n.__sig = sig;
   if (t) t.replaceWith(n); else leg.parentNode.insertBefore(n, leg.nextSibling);
  } catch (e) { fail('packTile', e); }
 }
 setInterval(packTick, 300);
 function payOrRefuse(id, label) {
  const s = ST(); if (!s) return false;
  if (!shown(id)) { toast(label + ' IS NOT ON SALE RIGHT NOW', '#ff9a8a'); return false; }
  const p = price(id);
  if ((s.chinos | 0) < p) { toast('NOT ENOUGH DIMES', '#ff9a8a'); return false; }
  s.chinos -= p; try { s.stats.spent = (s.stats.spent | 0) + p; } catch (e) {}
  try { V17.save(); } catch (e) {}
  return true;
 }
 const REV = { cards: [], flipped: [], news: [], at: 0 };
 function buyPack() {
  if (off()) return;
  if (!payOrRefuse(IDS.pack, 'THE MASCOT PACK')) return;
  const cards = [0, 1, 2, 3, 4].map(rollOne), had = {};
  for (const k of DATA.order) had[k] = M.owned(k) ? 1 : 0;
  REV.news = cards.map(k => { const n = !had[k]; had[k] = 1; return n; });
  REV.qty = cards.map(() => 0);
  for (const k of cards) M.grant(k, 1);
  const cnt = {}; REV.qty = cards.map(k => (cnt[k] = (cnt[k] | 0) + 1, M.stackN(k)));
  try { const st = ST(); st.stats.packs = (st.stats.packs | 0) + 1; if (cards.some(k => DATA.rar[k] === 'LEGENDARY')) st.stats.legPulls = (st.stats.legPulls | 0) + 1; V17.save(); } catch (e) {}
  REV.cards = cards; REV.flipped = cards.map(() => false); REV.at = Date.now(); LOG.packs++;
  try { const x = D.querySelector('#pop643 [data-p643="x"]'); if (x && !D.getElementById('pop643').hidden) x.click(); } catch (e) {}
  showReveal(); packAnim(cards); BEST = bestOf(cards);
 }
 // the game's own flip reveal: same panel, same .pack17 / .fl17 cards, FLIP ALL / YARD SALE / LOCKER ROOM
 const SCR = 'mas661pk';
 function backUrl() {   // card back: purple + gold, Bodie's head (the pack wrapper art) in the middle
  if (window.PK743 && PK743('back')) return PK743('back');
  if (REV.back) return REV.back;
  const c = D.createElement('canvas'); c.width = 40; c.height = 56; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.fillStyle = '#14052a'; x.fillRect(0, 0, 40, 56); x.fillStyle = '#4b1d86'; x.fillRect(1, 1, 38, 54);
  x.fillStyle = '#5a2a9a'; for (let i = -56; i < 40; i += 6) for (let t = 0; t < 54; t++) { const X = i + t, Y = 55 - t; if (X > 1 && X < 39 && Y > 1 && Y < 55) x.fillRect(X, Y, 1, 1); }
  x.fillStyle = '#ffd24a'; x.fillRect(2, 2, 36, 1); x.fillRect(2, 53, 36, 1); x.fillRect(2, 2, 1, 52); x.fillRect(37, 2, 1, 52);
  const im = new Image(); im.onload = () => { try { x.drawImage(im, 6, 8, 28, 38); REV.back = c.toDataURL(); } catch (e) {} }; im.src = PACK_ART;
  return (REV.back = c.toDataURL());
 }
 function revealHtml() {
  const all = REV.flipped.every(Boolean), s = ST();
  const cards = REV.cards.map((k, i) => { const r = RAR.indexOf(DATA.rar[k]); return '<div class="fl17 mas661' + (REV.flipped[i] ? ' on' : '') + ' fr' + r + '" data-a="m661flip" data-v="' + i + '" aria-label="CARD ' + (i + 1) + (REV.flipped[i] ? ': ' + esc(M.label(k)) : ' (FACE DOWN)') + '"><div class="in"><div class="bk"><img alt="" src="' + backUrl() + '" style="image-rendering:pixelated"></div><div class="fr">' +
   M.cardHtml(k, null, { badge: REV.qty[i] > 1 ? 'x' + REV.qty[i] : null }).replace('</div>', (REV.news[i] ? '<i class="new17">NEW!</i>' : '<i class="new17">X' + REV.qty[i] + '</i>') + '</div>') + '</div></div></div>'; }).join('');
  return '<div class="hd"><div><div class="tt">MASCOT PACK</div><div class="st">' + (all ? 'NICE PULL! EVERY MASCOT IS IN YOUR LOCKER ROOM' : 'TAP A CARD TO FLIP IT') + '</div></div><div class="sp"></div><div class="bal17"><span class="coin17"></span><b>' + ((s && s.chinos) | 0) + '</b> DIMES</div><button type="button" data-a="m661shop" class="g" aria-label="BACK">BACK</button></div>' +
   '<div class="pack17">' + cards + '</div><div class="row" style="justify-content:center">' + (all ? '' : '<button type="button" data-a="m661flipall" class="y" aria-label="FLIP ALL">FLIP ALL</button>') + '<button type="button" data-a="m661shop" class="c" aria-label="YARD SALE">YARD SALE</button><button type="button" data-a="v17locker" class="g" aria-label="LOCKER ROOM">LOCKER ROOM</button></div>';
 }
 function installPanel() {
  if (typeof PANEL_RENDER === 'undefined' || typeof PANEL_ACT === 'undefined' || typeof PANEL_SCREENS === 'undefined') return false;
  if (PANEL_RENDER[SCR]) return true;
  PANEL_RENDER[SCR] = revealHtml;
  if (PANEL_SCREENS.indexOf(SCR) < 0) PANEL_SCREENS.push(SCR);
  PANEL_ACT.m661flip = function (v, el) {
   const i = +v; if (REV.flipped[i]) return PANEL_KEEP;
   REV.flipped[i] = true; if (el) el.classList.add('on');
   try { const r = DATA.rar[REV.cards[i]]; if (r === 'LEGENDARY') sfx12('crowd_cheer_big', .6); else if (r === 'RARE') sfx12('crowd_cheer', .45); } catch (e) {}
   if (!REV.flipped.every(Boolean)) return PANEL_KEEP;
   setTimeout(() => { try { panelDirty(); } catch (e) {} }, 650); return PANEL_KEEP;
  };
  PANEL_ACT.m661flipall = function () { REV.flipped = REV.flipped.map(() => true); };
  PANEL_ACT.m661shop = function () { try { V17.openShop(); } catch (e) { screen = 'shop17'; } };
  return true;
 }
 if (!installPanel()) { let n = 0; const iv = setInterval(() => { if (installPanel() || ++n > 40) clearInterval(iv); }, 250); }
 function showReveal() { installPanel(); try { screen = SCR; panelDirty(); } catch (e) { fail('reveal', e); } }
 // Charlie: the MASCOT PACK opens with the same pack-open animation as every other pack (v579animpk: drop, shake, rarity
 // glow, flash, burst, then the cards). v579 starts it for the pack on screen 'pack17' (V17.lastPack); while the mascot reveal
 // is up it is shown this pack (its rarity read from stand-in items of the same rarity, its art = the mascot pack wrapper).
 // Kill __rl_no661pkanim = the plain flip only.
 function packAnim(cards) {
  try {
   const A = Wn.AN579; if (Wn.__rl_no661pkanim || !A || typeof A.scr !== 'function' || !A.on || !A.on() || Wn.__rl_no579pack || !Wn.V17 || typeof V17.lastPack !== 'function') return;
   const byR = {}; for (const id in V17.BY) { const it = V17.BY[id], r = it && (it.rar | 0); if (it && r >= 0 && r <= 2 && !(r in byR)) byR[r] = id; }
   const P = { kind: 'mas661', cards: cards.map(k => byR[RAR.indexOf(DATA.rar[k])] || byR[0]), flipped: cards.map(() => false), t0: typeof menuT === 'number' ? menuT : null };
   if (typeof V17.packUrl === 'function' && !V17.packUrl.__m661) { const pu0 = V17.packUrl; const pu1 = function (k) { return k === 'mas661' ? PACK_ART : pu0.apply(this, arguments); }; for (const q in pu0) try { pu1[q] = pu0[q]; } catch (e) {} pu1.__m661 = 1; V17.packUrl = pu1; }
   const scr0 = A.scr, lp0 = V17.lastPack, on = () => { try { return screen === SCR; } catch (e) { return false; } };
   A.scr = function () { return on() ? 'pack17' : scr0.apply(this, arguments); };
   V17.lastPack = function () { return on() ? P : lp0.apply(this, arguments); };
   const t0 = Date.now(), iv = setInterval(() => { if ((A.active && A.active()) || Date.now() - t0 > 2500) { clearInterval(iv); if (A.scr !== scr0) A.scr = scr0; if (V17.lastPack !== lp0) V17.lastPack = lp0; } }, 50);
   LOG.anim = (LOG.anim | 0) + 1;
  } catch (e) { fail('pkanim', e); }
 }
 // the BEST card of a rare+ mascot pack gets the same extra shake + rarity glow + flash as the other packs (v579animpk's
 // best-card step, same timing / look / SKIP button) the first time you tap it, then flips. Kill __rl_no661best.
 const RCOL = ['#9aa3ab', '#3d8bff', '#ffcc33'];
 let BEST = null, shaking = false, passB = false;
 function bestOf(cards) { let bi = -1, br = -1; cards.forEach((k, i) => { const r = RAR.indexOf(DATA.rar[k]); if (r >= br) { br = r; bi = i; } }); return br >= 1 ? { i: bi, col: RCOL[Math.max(0, Math.min(2, br))], done: false, at: REV.at } : null; }
 D.addEventListener('click', ev => {
  try {
   if (passB || off() || Wn.__rl_no661best || Wn.__rl_no579pack || !BEST || BEST.done || BEST.at !== REV.at) return;
   const el = ev.target && ev.target.closest && ev.target.closest('.fl17[data-a="m661flip"]'); if (!el) return;
   if (+el.dataset.v !== BEST.i || REV.flipped[BEST.i]) return;
   ev.preventDefault(); ev.stopPropagation(); if (shaking) return;
   shaking = true; BEST.done = true;
   const t0 = performance.now(), DUR = 1100, col = BEST.col, q = (v, n) => Math.round(v / n) * n;
   const fl = D.createElement('div'); fl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;opacity:0;background:' + col; D.body.appendChild(fl);
   let skip = false;
   const sk = D.createElement('button'); sk.type = 'button'; sk.textContent = 'SKIP'; sk.id = 'an579skip';
   sk.style.cssText = 'position:fixed;right:calc(env(safe-area-inset-right) + 10px);bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:2147483001;font:bold 13px "Courier New",ui-monospace,monospace;color:#0b1a20;background:#e8eef5;border:0;border-radius:0;box-shadow:0 3px 0 #000,0 0 0 2px #000;padding:7px 16px';
   sk.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); skip = true; }); D.body.appendChild(sk);
   const fin = () => { try { el.style.transform = ''; el.style.filter = 'drop-shadow(0 0 8px ' + col + ')'; } catch (e) {} try { fl.remove(); sk.remove(); } catch (e) {} shaking = false; passB = true; try { el.click(); } catch (e) {} finally { passB = false; } LOG.best = (LOG.best | 0) + 1; };
   const step = () => {
    try {
     const t = (performance.now() - t0) / 1000; if (skip || !el.isConnected) return fin();
     const u = Math.max(0, Math.min(1, t / (DUR / 1000))), amp = 2 + 8 * u * u;
     if (t < DUR / 1000) { el.style.transform = 'translate(' + q(Math.sin(t * (22 + 30 * u) * 2) * amp, 2) + 'px,' + q(Math.cos(t * 31) * amp * .4, 2) + 'px)'; el.style.filter = 'drop-shadow(0 0 ' + Math.round(3 + 14 * u) + 'px ' + col + ')'; return requestAnimationFrame(step); }
     const ft = t - DUR / 1000; fl.style.opacity = String(ft < .15 ? .55 * (1 - ft / .15) : 0);
     if (ft < .15) return requestAnimationFrame(step); fin();
    } catch (e) { fail('best', e); fin(); }
   };
   requestAnimationFrame(step);
  } catch (e) { fail('bestclick', e); shaking = false; }
 }, true);
 // SEE INSIDE (Charlie: it must work for the mascot pack, Kragor and anything in the shop without it): the shop's own
 // SEE INSIDE popup (v644's #pop644 look), above the ALL PACKS popup. Was: an own box BEHIND the packs popup (z 47 < 2000).
 const pxs = (t, cs, col, sh) => { try { if (Wn.S643 && S643.px) return S643.px(t, cs, col, sh); } catch (e) {} return '<b>' + esc(t) + '</b>'; };
 const WHAT = 'BECOMES YOUR TEAM\'S LOGO. SHOWS ON THE SIDELINE AND IN THE LOBBY.';
 const ln = (k, v, cls) => '<div class="ln' + (cls ? ' ' + cls : '') + '">' + (k ? '<i>' + esc(k) + '</i>' : '') + '<span>' + esc(v) + '</span></div>';
 function seePop(title, art, body) {
  try { const o = D.getElementById('pop644'); if (o) o.remove(); } catch (e) {}
  const m = D.createElement('div'); m.id = 'pop644';
  try { const P = D.getElementById('panel'); if (P) m.style.fontFamily = getComputedStyle(P).fontFamily; } catch (e) {}
  m.innerHTML = '<div class="b" role="dialog" aria-label="' + esc(title) + '"><div class="h"><div class="t">' + pxs(title, 2.5, '#ffcc33', '#000') + '</div><button type="button" class="x" data-x644="1">' + pxs('CLOSE', 1.5, '#0b1a20') + '</button></div>' +
   '<div class="c">' + (art ? '<div class="art">' + art + '</div>' : '') + '<div class="tx">' + body + '</div></div></div>';
  m.addEventListener('click', ev => { if (ev.target === m || ev.target.closest('[data-x644]')) { ev.stopPropagation(); m.remove(); } });
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => m.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  D.body.appendChild(m); LOG.see = (LOG.see | 0) + 1;
 }
 function seeWhat(kind) {
  if (kind === 'kragor') return seePop('KRAGOR', M.cardHtml('yeti', null), ln('', 'LEGENDARY MASCOT') + ln('MASCOT:', WHAT) + ln('', 'BOUGHT ONCE. ' + price(IDS.kragor) + ' DIMES.'));
  if (kind === 'yule') { let art = ''; try { art = V17.cardHtml('crew_dc_x662yule'); } catch (e) {} return seePop('THE YULE SNATCHER', art, ln('', 'LEGENDARY CREW') + ln('ROLE:', "CREW THIEF - COPIES OPPONENT'S CREW") + ln('', "COPIES YOUR OPPONENT'S CREW ABILITY. AT GAME START YOUR TEAM GETS THE SAME CREW BOOSTS THEY HAVE (THEY KEEP THEIRS). NO BOOST OF HIS OWN.") + ln('', 'BOUGHT ONCE.')); }
  const by = r => POOL(r).map(k => M.nameOf(k)).join(', ');
  seePop('MASCOT PACK', '<img class="big" alt="" src="' + PACK_ART + '">', ln('', '5 MASCOT CARDS. DUPLICATES STACK.') + ln('MASCOT:', WHAT) + ln('COMMON 88.5%:', by(0)) + ln('RARE 10.5%:', by(1), '') + ln('LEGENDARY 1%:', by(2)) + ln('', 'NO KRAGOR (YARD SALE ONLY).'));
 }
 // SEE INSIDE buttons on the KRAGOR and YULE SNATCHER banners (the shop's hero layout, same button as v644's)
 function seeBtns() {
  try {
   if (off()) return;
   const P = D.getElementById('panel'); if (!P) return;
   for (const [a, kind] of [['kr661buy', 'kragor'], ['ys662buy', 'yule']]) {
    P.querySelectorAll('.s6hero').forEach(h => {
     if (!h.querySelector('[data-a="' + a + '"]') || h.querySelector('[data-s661], [data-i644], [data-a="x631see"]')) return;
     const hr = h.querySelector('.s6hr'); if (!hr) return;
     const b = D.createElement('button'); b.type = 'button'; b.className = 's6ghost s644see'; b.dataset.s661 = kind; b.setAttribute('aria-label', 'SEE INSIDE'); b.innerHTML = pxs('SEE INSIDE', 2, '#ffffff');
     hr.appendChild(b);
    });
   }
  } catch (e) { fail('seebtn', e); }
 }
 setInterval(seeBtns, 400);
 D.addEventListener('click', ev => {
  try {
   const b = ev.target && ev.target.closest && ev.target.closest('[data-s661]'); if (!b || off()) return;
   ev.preventDefault(); ev.stopPropagation(); sfx('tap'); seeWhat(b.getAttribute('data-s661'));
  } catch (e) { fail('seeclick', e); }
 }, true);
 function packInfo() {
  const by = r => POOL(r).map(k => esc(M.nameOf(k))).join(', ');
  toastBox('MASCOT PACK', '<div style="display:flex;gap:10px;align-items:center"><img alt="" src="' + PACK_ART + '" style="width:44px;height:60px;image-rendering:pixelated"><div>5 MASCOTS - DUPLICATES STACK IN YOUR LOCKER<br>' + price(IDS.pack) + ' DIMES. NOT KRAGOR (YARD SALE BANNER ONLY).</div></div>' +
   '<div style="margin-top:6px;font-size:10px;line-height:1.4"><span style="color:#e6d8ff">COMMON 88.5%:</span> ' + by(0) + '<br><span style="color:#5ab4ff">RARE 10.5%:</span> ' + by(1) + '<br><span style="color:#ffcc33">LEGENDARY 1%:</span> ' + by(2) + '</div>');
 }
 let BOX = null;
 function toastBox(title, body) {
  if (!BOX) { BOX = D.createElement('div'); BOX.id = 'mas661info'; BOX.style.cssText = 'position:fixed;inset:0;z-index:47;display:none;align-items:center;justify-content:center;background:rgba(5,8,11,.84);font:bold 11px/1.3 ui-monospace,Menlo,monospace;' + pfont(); D.body.appendChild(BOX); BOX.addEventListener('click', e => { e.stopPropagation(); BOX.style.display = 'none'; }); }
  BOX.innerHTML = '<div style="background:#1b2430;border:3px solid #05080b;box-shadow:0 4px 0 #000,inset 0 0 0 2px #2c4452;padding:12px;max-width:min(90vw,34em);color:#e8f4f6"><div style="font-size:14px;color:#ffd23a;margin-bottom:6px">' + title + '</div>' + body + '<div style="margin-top:8px;color:#8fe3f0">TAP TO CLOSE</div></div>';
  BOX.style.display = 'flex';
 }
 D.addEventListener('click', ev => {
  try {
   const b = ev.target && ev.target.closest && ev.target.closest('[data-m661pk]'); if (!b || off()) return;
   ev.preventDefault(); ev.stopPropagation(); sfx('tap');
   if (b.getAttribute('data-m661pk') === 'buy') buyPack(); else seeWhat('pack');
  } catch (e) { fail('pkclick', e); }
 }, true);

 /* ================= KRAGOR: big banner, 20 dimes, bought once ================= */
 const kOwned = () => M.owned('yeti');
 function kragorTile() {
  const own = kOwned(), p = price(IDS.kragor), s = ST(), ok = !!(s && (s.chinos | 0) >= p);
  return '<div class="pk17 ct479 kr661" id="kr661tile" data-lt600="#ffd24a"><img alt="" src="' + M.cardUrl('yeti', null) + '" style="image-rendering:pixelated"><b>KRAGOR</b><small>LEGENDARY MASCOT - LEGENDARY YETI MASCOT. ASSIGN HIM TO ANY TEAM.</small>' +
   (own ? '<button type="button" class="s6buy own" data-a="v17noop" aria-label="KRAGOR OWNED"><b>OWNED</b></button>'
        : '<button type="button" class="' + (ok ? 'y' : 'd') + '" data-a="kr661buy" data-v="kr661" aria-label="BUY KRAGOR ' + p + ' DIMES">BUY ' + p + '</button>') + '</div>';
 }
 function hookShop() {
  if (typeof PANEL_RENDER === 'undefined' || typeof PANEL_RENDER.shop17 !== 'function') return false;
  if (PANEL_RENDER.shop17.__m661) return true;
  const R0 = PANEL_RENDER.shop17;
  const R1 = function () { let h = R0.apply(this, arguments); try { if (!off() && shown(IDS.kragor) && h.indexOf('id="kr661tile"') < 0) { const m = '<div class="scroll" id="shopList">'; if (h.indexOf(m) >= 0) h = h.replace(m, m + kragorTile()); } } catch (e) { fail('ktile', e); } return h; };
  for (const q in R0) try { R1[q] = R0[q]; } catch (e) {}
  R1.__m661 = 1; PANEL_RENDER.shop17 = R1;
  PANEL_ACT.kr661buy = function () {
   if (off()) return;
   if (kOwned()) { toast('YOU ALREADY HAVE KRAGOR', '#7dff9a'); return; }
   if (!payOrRefuse(IDS.kragor, 'KRAGOR')) return;
   M.grant('yeti', 1); LOG.buys++;
   // Charlie: the same COLLECT pop-up as other purchases (v27's collect screen, queued so it can't be lost)
   try {
    if (Wn.__rl_no661col || !Wn.V27 || typeof V27.showClaim !== 'function') throw 0;
    const c = { id: 'kr661_' + Date.now(), head: 'NEW MASCOT!', sub: 'KRAGOR - LEGENDARY MASCOT. LOCKER ROOM > CARDS > MASCOT.', col: '#ffd24a', groups: [{ tiles: [{ img: M.cardUrl('yeti', null), n: 'KRAGOR', sub: 'LEGENDARY MASCOT', col: '#ffd24a' }] }] };
    if (typeof V27.queue === 'function') V27.queue(c);
    if (!D.getElementById('c27')) V27.showClaim(c);
   } catch (e) { toast('KRAGOR JOINED YOUR MASCOTS (LOCKER ROOM > CARDS)', '#ffd24a'); }
  };
  return true;
 }
 if (!hookShop()) { let n = 0; const iv = setInterval(() => { if (hookShop() || ++n > 60) clearInterval(iv); }, 250); }

 /* ================= LOCKER LEAGUE: publish the team's mascot (additive 'mas' field) ================= */
 const llTid = () => { try { return (Wn.RK15LL && RK15LL.store && RK15LL.store.tid) || (typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.tid) || null; } catch (e) { return null; } };
 const pubOf = tid => { const c = tid && M.cardOfTeam(tid); return c ? { k: c.k, n: M.cardName(c), ty: M.cardType(c), tid: tid } : null; };
 function hookPub() {
  let ok = true;
  try {
   if (Wn.RK15 && typeof RK15.call === 'function') { if (!RK15.call.__m661) { const C0 = RK15.call; const C1 = function (k, a) { try { if (!off() && k === 'team' && a && a.team && typeof a.team === 'object' && !a.team.mas) { const m = pubOf(a.team.tid || llTid()); if (m) a.team.mas = m; } } catch (e) { fail('pubcall', e); } return C0.apply(this, arguments); }; for (const q in C0) try { C1[q] = C0[q]; } catch (e) {} C1.__m661 = 1; RK15.call = C1; } } else ok = false;
   if (Wn.RK15LL && typeof RK15LL.myPublic === 'function') { if (!RK15LL.myPublic.__m661) { const M0 = RK15LL.myPublic; const M1 = function (tid) { const r = M0.apply(this, arguments); try { if (r && !r.mas && !off()) { const m = pubOf(tid || r.tid || llTid()); if (m) r.mas = m; } } catch (e) { fail('pub', e); } return r; }; for (const q in M0) try { M1[q] = M0[q]; } catch (e) {} M1.__m661 = 1; RK15LL.myPublic = M1; } } else ok = false;
  } catch (e) { fail('pubwrap', e); }
  return ok;
 }
 if (!hookPub()) { let n = 0; const iv = setInterval(() => { if (hookPub() || ++n > 60) clearInterval(iv); }, 500); }

 /* ================= ONLINE ROOMS: send the team's mascot kind in the lobby payload (additive 'mas') ================= */
 function hookNetPay() {
  if (!Wn.V17 || typeof V17.lobPay !== 'function') return false; if (V17.lobPay.__m661) return true;
  const P0 = V17.lobPay;
  const P1 = function (tid) {
   let r = P0.apply(this, arguments);
   try {
    if (!off() && !Wn.__rl_no660net && tid && !(M.isCollab && M.isCollab(tid))) {
     const c = M.cardOfTeam(tid);
     if (c && c.k && DATA.M[c.k]) { r = r ? Object.assign({}, r) : { gear: {}, crew: {}, cel: {}, f: .25 }; r.mas = { k: c.k }; LOG.net = (LOG.net | 0) + 1; }
    }
   } catch (e) { fail('netpay', e); }
   return r;
  };
  for (const q in P0) try { P1[q] = P0[q]; } catch (e) {} P1.__m661 = 1; V17.lobPay = P1; return true;
 }
 if (!hookNetPay()) { let n = 0; const iv = setInterval(() => { if (hookNetPay() || ++n > 60) clearInterval(iv); }, 500); }

 Wn.MAS661F = FLT;
 Wn.MAS661 = { LOG, openPick, openWithdraw, openCard, doSave, doAssign, doWithdraw, buyPack, REV, teamsOf, edShow, shopCards, price, rollOne, kragorTile, packTile };
})();
