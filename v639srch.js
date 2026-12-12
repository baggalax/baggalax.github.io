/* v639srch.js - BAGGA LAX 1.7 (Friday): LOCKER CARD SEARCH THAT FINDS EVERYTHING (Charlie, Dec 6-7).
 * Bugs (Charlie's screenshots): 'N/A' showed a few cards then EMPTY card slots; 'COLLAB' showed normal legendaries and missed
 *  the collab cards; results came back / went away by themselves ('never works').
 * Causes: (1) cards past the first 18 of a row are empty SHELLS (v607 virtual locker) until scrolled near - a search showed
 *  them empty and they were never filled because the hidden cards broke the 'near the screen' maths; (2) words matched
 *  any word that STARTS with them ('N/A' = 'N' + 'A' = almost everything; COLLAB also matched pack names); (3) a shell
 *  that filled in later came back as a new card without the 'hidden' mark, so non-matching cards popped back.
 * Fix (v34 asks this file):
 *  - every card gets labels: COLLAB, CREW, COACH, BOX / FIELD, N/A (novelty sets: ghosts, customs, Turkey Trotters,
 *    veterans, Good Stick, Christmas + WMB box teams, FOA), CHRISTMAS, HOLIDAY (Christmas + Turkey Trotters), VETERANS,
 *    GHOST, CUSTOM, LEGACY, ULTIMATE, ALL-AMERICAN / AA, FOA, its colours (from the team colours: RED, GREEN ...),
 *    its OVR and jersey number, and the gear on it right now.
 *  - '90' = OVR 90, '90+' = OVR 90 and up, '#90' / 'NO 90' = jersey 90. Group words only match cards in that group.
 *    Several words = cards that match all of them. A small typo (1 letter, words of 5+) still matches.
 *  - matching shells are filled right away (no empty slots); the search is re-applied whenever cards fill in, and stays
 *    until the X / the text is deleted (or the locker is left, as before).
 *  - tapping the search box shows suggested searches under it (only ones with at least one card), one tap = that search.
 * Kill: window.__rl_no639srch (v34's old matching), __rl_no639chips (no suggestions). No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SRCH639) return;
 const off = () => !!(Wn.__rl_no639srch || Wn.__rl_v124gb);
 const LOG = { err: [], fills: 0, runs: 0 };
 const fail = (w, e) => { if (LOG.err.length < 30) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const up = s => String(s == null ? '' : s).toUpperCase();
 const PPs = id => { try { return typeof PP === 'function' ? PP(id) : (typeof PLAYERS !== 'undefined' ? PLAYERS[id] : null); } catch (e) { return null; } };
 const Tm = id => { try { return id && typeof T === 'function' ? T(id) : null; } catch (e) { return null; } };

 /* ---------- groups ---------- */
 // word typed -> label token (only cards with that label match)
 const GROUP = { COLLAB: 'COLLAB', COLLABS: 'COLLAB', CREW: 'CREW', CREWS: 'CREW', COACH: 'COACH', COACHES: 'COACH', BOX: 'BOX', FIELD: 'FIELD',
  NOTEAM: 'NA', CHRISTMAS: 'XMAS', XMAS: 'XMAS', HOLIDAY: 'HOLIDAY', HOLIDAYS: 'HOLIDAY', VETERANS: 'VETS', VETERAN: 'VETS', VETS: 'VETS', VET: 'VETS',
  GHOST: 'GHOST', GHOSTS: 'GHOST', CUSTOM: 'CUSTOM', CUSTOMS: 'CUSTOM', LEGACY: 'LEGACY', ULTIMATE: 'ULT', AA: 'AA', FOA: 'FOA',
  THANKSGIVING: 'TURKEY', TURKEY: 'TURKEY', TURKEYS: 'TURKEY', COLLEGE: 'COLLEGE', WORLD: 'WORLD', PRO: 'PRO' };
 const COLW = ['RED', 'ORANGE', 'YELLOW', 'GOLD', 'GREEN', 'TEAL', 'BLUE', 'NAVY', 'PURPLE', 'PINK', 'BLACK', 'WHITE', 'GRAY', 'GREY', 'BROWN', 'MAROON', 'SILVER'];
 const NASET = /^(GHO|TKT|GSC|CU30|FOA|FA)$|^VT[A-Z]+$/;
 function rgb(h) { const s = String(h || '').replace('#', ''); const n = parseInt(s.length === 3 ? s.split('').map(c => c + c).join('') : s.slice(0, 6), 16); return isNaN(n) ? null : [n >> 16 & 255, n >> 8 & 255, n & 255]; }
 function colName(h) {   // a team colour -> the word a player would use
  const c = rgb(h); if (!c) return [];
  const [r, g, b] = c.map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (l < .13) return ['BLACK'];
  if (s < .16) return l > .82 ? ['WHITE'] : l > .55 ? ['GRAY', 'GREY', 'SILVER'] : l > .25 ? ['GRAY', 'GREY'] : ['BLACK'];
  let hh = 0; if (d) { if (mx === r) hh = ((g - b) / d) % 6; else if (mx === g) hh = (b - r) / d + 2; else hh = (r - g) / d + 4; } hh = (hh * 60 + 360) % 360;
  if (hh < 15 || hh >= 340) return l < .32 ? ['MAROON', 'RED'] : ['RED'];
  if (hh < 40) return l < .35 ? ['BROWN'] : ['ORANGE'];
  if (hh < 52) return l < .4 ? ['BROWN', 'GOLD'] : ['GOLD', 'YELLOW', 'ORANGE'];
  if (hh < 70) return ['YELLOW', 'GOLD'];
  if (hh < 160) return ['GREEN'];
  if (hh < 195) return ['TEAL', 'GREEN', 'BLUE'];
  if (hh < 250) return l < .3 ? ['NAVY', 'BLUE'] : ['BLUE'];
  if (hh < 290) return ['PURPLE'];
  return ['PINK', 'PURPLE'];
 }
 function isCollab(pid, p) {
  try {
   if (pid === 'FOA-32' || p.collab638 || p.wmb638 || p.gsc501 || p.x636 || p.team === 'GSC' || p.team === 'BXWMB') return true;
   const T0 = Wn.X631 && X631.TM && X631.TM[p.team]; if (T0 && T0.collab) return true;
  } catch (e) {}
  return false;
 }
 function isXmas(p) {
  try {
   if (p.elf631) return true;
   const T0 = Wn.X631 && X631.TM && X631.TM[p.team];
   if (T0 && !T0.collab && p.team !== 'BXWMB') return true;
   if (/^BX(GCG|SFE|SHP)$/.test(p.team)) return true;
  } catch (e) {}
  return false;
 }
 function teamOf(pid, p) { try { return (Wn.V22 && V22.teamOfCard && V22.teamOfCard(pid)) || p.team; } catch (e) { return p.team; } }
 function numOf(el, pid, p) {
  let n = p && (p.wnum != null ? p.wnum : p.num);
  try { const c = Wn.V22 && V22.st && V22.st().cards[pid]; if (c && c.wn332 != null && /^\d+$/.test(String(c.wn332))) n = c.wn332; } catch (e) {}
  if (n == null) { const m = /NO\.?\s*(\d{1,2})\b/.exec(up(el && el.textContent)); if (m) n = m[1]; }
  return n == null ? null : String(n);
 }
 // the labels of one card tile (cached by v34 with the rest of its words)
 function tags(el) {
  const out = [];
  try {
   const cls = String(el.className || ''), v = el.dataset.v, it = v && Wn.V17 && V17.BY ? V17.BY[v] : null;
   if (/cc232|dc30/.test(cls)) { out.push('G_COACH', 'G_NA'); return out.join(' '); }
   if (it && it.crew) { out.push('G_CREW'); if (it.collab || /x636|x638/.test(it.id)) out.push('G_COLLAB'); if (it.leg20) out.push('G_LEGACY'); return out.join(' '); }
   const pid = it && it.leg20 ? it.leg20 : (el.dataset.pid || v), p = pid ? PPs(pid) : null;
   if (!p) return '';
   if (it && it.leg20) out.push('G_LEGACY');
   const tid = teamOf(pid, p);
   out.push(p.box601 || /^BX/.test(String(tid)) ? 'G_BOX' : 'G_FIELD');
   if (isCollab(pid, p)) out.push('G_COLLAB');
   if (isXmas(p)) out.push('G_XMAS', 'G_HOLIDAY');
   if (p.tk565 || p.team === 'TKT') out.push('G_TURKEY', 'G_HOLIDAY');
   if (p.vets489 || /^VT/.test(p.team)) out.push('G_VETS');
   if (p.gho16 || p.team === 'GHO') out.push('G_GHOST');
   if (p.c30 || p.team === 'CU30' || /^CU30/.test(String(pid))) out.push('G_CUSTOM');
   if (p.leg) out.push('G_LEGACY');
   if (/^U_/.test(pid)) out.push('G_ULT');
   if (/^AA25-/.test(pid)) out.push('G_AA');
   if (p.team === 'FOA' || p.x636 || /^FOA/.test(String(tid))) out.push('G_FOA');
   if (p.col25 || /^C[A-Z]/.test(String(p.team)) && Tm(p.team) && /COL/i.test(String(Tm(p.team).lg || ''))) out.push('G_COLLEGE');
   if (p.world) out.push('G_WORLD');
   if (!p.leg && !(it && it.leg20) && (p.__na595 || p.gho16 || p.c30 || p.tk565 || p.vets489 || isCollab(pid, p) || isXmas(p) || NASET.test(String(p.team || '')) || p.team === 'FA')) out.push('G_NA');
   else if (!p.box601 && !p.col25 && !p.world) out.push('G_PRO');
   const ovr = typeof ovrOf === 'function' ? ovrOf(p) : p.ovr; if (ovr != null) out.push('OVR' + Math.round(ovr));
   const n = numOf(el, pid, p); if (n != null) out.push('NUM' + n);
   const t = Tm(tid) || Tm(p.team);
   const cols = new Set(); if (t) for (const h of [t.c1, t.c2, t.jersey, t.primary]) for (const w of colName(h)) cols.add(w);
   if (isXmas(p)) { cols.add('RED'); cols.add('GREEN'); }
   if (/^AA25-/.test(pid)) { cols.add('RED'); cols.add('WHITE'); cols.add('BLUE'); }
   for (const w of cols) out.push('C_' + w);
  } catch (e) { fail('tags', e); }
  return out.join(' ');
 }
 // live words (not cached): the gear on the card right now
 function live(el) {
  try {
   const pid = el.dataset.pid || el.dataset.v, g = pid && Wn.V28 && V28.cardGear ? V28.cardGear(pid) : null;
   if (!g) return '';
   return ' ' + Object.values(g).map(id => { const it = Wn.V17 && V17.BY[id]; return it ? up(it.n).replace(/[^A-Z0-9]+/g, ' ') : ''; }).join(' ');
  } catch (e) { return ''; }
 }

 /* ---------- matching ---------- */
 function parse(q) {
  let s = up(q).replace(/\bN\s*\/\s*A\b/g, ' NOTEAM ').replace(/\bALL[\s-]*AMERICANS?\b/g, ' AA ').replace(/\bCHRISTMAS\b/g, ' CHRISTMAS ');
  const need = [];
  s = s.replace(/(?:#|\bNO\.?\s*|\bNUMBER\s+|\bNUM\s*)(\d{1,2})\b/g, (m, n) => { need.push({ k: 'num', v: String(+n) }); return ' '; });
  s = s.replace(/\b(\d{2})\s*\+/g, (m, n) => { need.push({ k: 'ge', v: +n }); return ' '; });
  s = s.replace(/\b(\d{2})\s*-\s*(\d{2})\b/g, (m, a, b) => { need.push({ k: 'rng', a: +a, b: +b }); return ' '; });
  for (const w of s.replace(/[^A-Z0-9]+/g, ' ').trim().split(' ').filter(Boolean)) {
   if (/^\d{2}$/.test(w)) need.push({ k: 'ovr', v: +w });
   else if (/^\d$/.test(w)) need.push({ k: 'num', v: w });
   else if (GROUP[w]) need.push({ k: 'g', v: GROUP[w] });
   else if (COLW.includes(w)) need.push({ k: 'c', v: w === 'GREY' ? 'GRAY' : w });
   else need.push({ k: 'w', v: w });
  }
  return need;
 }
 function near1(a, b) {   // one letter added / removed / changed
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return e + (a.length - i) + (b.length - j) <= 1;
 }
 const PQ = new Map();
 function match(hay, q) {
  let need = PQ.get(q); if (!need) { need = parse(q); PQ.set(q, need); if (PQ.size > 200) PQ.clear(); }
  if (!need.length) return true;
  const hw = hay.split(' ');
  const ovr = (() => { for (const h of hw) if (/^OVR\d+$/.test(h)) return +h.slice(3); return null; })();
  return need.every(n => {
   if (n.k === 'g') return hw.includes('G_' + n.v);
   if (n.k === 'c') return hw.includes('C_' + n.v);
   if (n.k === 'num') return hw.includes('NUM' + n.v);
   if (n.k === 'ovr') return ovr === n.v;
   if (n.k === 'ge') return ovr != null && ovr >= n.v;
   if (n.k === 'rng') return ovr != null && ovr >= Math.min(n.a, n.b) && ovr <= Math.max(n.a, n.b);
   const w = n.v;
   if (hw.some(h => h.startsWith(w) && !/^(G_|C_|OVR\d|NUM\d)/.test(h))) return true;
   return w.length >= 5 && hw.some(h => h.length >= 4 && !/^(G_|C_|OVR\d|NUM\d)/.test(h) && near1(w, h.slice(0, Math.max(w.length, Math.min(h.length, w.length + 1)))));
  });
 }

 /* ---------- empty shells: fill the matching ones now ---------- */
 const tpl = D.createElement('template');
 function fillShell(sh) {
  try {
   const pid = sh.getAttribute('data-v'); const h = Wn.V22 && V22.cardHtml22 ? V22.cardHtml22(pid) : '';
   if (!h) return sh;
   tpl.innerHTML = h; const el = tpl.content.firstElementChild; tpl.innerHTML = '';
   if (!el) return sh;
   sh.replaceWith(el); LOG.fills++; return el;
  } catch (e) { fail('fill', e); return sh; }
 }

 /* ---------- suggested searches ---------- */
 const CHIPS = [['COLLAB', 'COLLAB'], ['CREW', 'CREW'], ['COACHES', 'COACHES'], ['BOX', 'BOX'], ['N/A', 'N/A'], ['CHRISTMAS', 'CHRISTMAS'], ['HOLIDAY', 'HOLIDAY'], ['VETERANS', 'VETERANS'],
  ['GHOSTS', 'GHOSTS'], ['CUSTOM', 'CUSTOM'], ['FOA', 'FOA'], ['LEGACY', 'LEGACY'], ['ULTIMATE', 'ULTIMATE'], ['ALL-AMERICAN', 'AA'], ['COLLEGE', 'COLLEGE'], ['WORLD', 'WORLD'], ['90+', '90+'], ['LEGENDARY', 'LEGENDARY'], ['FACEOFF', 'FACEOFF'], ['GOALIES', 'GOALIE']];
 const css = D.createElement('style');
 css.textContent = '#s639chips{box-sizing:border-box;max-width:calc(100vw - 8px);position:fixed;z-index:2147481000;display:flex;flex-wrap:nowrap;gap:5px;overflow-x:auto;overflow-y:hidden;padding:5px;background:rgba(5,8,11,.97);border:2px solid #2c4452;box-shadow:0 4px 12px rgba(0,0,0,.6);-webkit-overflow-scrolling:touch;scrollbar-width:none}' +
  '#s639chips::-webkit-scrollbar{display:none}#s639chips button{flex:0 0 auto;font:bold 12px ui-monospace,Menlo,Consolas,monospace;color:#0b1a20;background:#ffe14d;border:2px solid #000;box-shadow:0 2px 0 #000;padding:4px 8px;white-space:nowrap;letter-spacing:.5px}' +
  '#s639chips button i{font-style:normal;color:#5a4a00;font-size:10px;margin-left:4px}#s639chips .t{flex:0 0 auto;align-self:center;font:bold 10px ui-monospace,Menlo,monospace;color:#9fb8c4;padding:0 2px}';
 D.head.appendChild(css);
 let chipsEl = null, hideT = 0;
 function hideChips() { if (chipsEl) chipsEl.style.display = 'none'; }
 function showChips(inp) {
  try {
   if (off() || Wn.__rl_no639chips || !inp || !inp.isConnected) return;
   const pl = inp.dataset.s34, P = Wn.V34 && V34.placeNow ? V34.placeNow() : null;
   if (!pl || (pl !== 'cards' && pl !== 'cp') || P !== pl) return;
   const L = D.getElementById(pl === 'cp' ? 'cp232List' : 'lockList'); if (!L) return;
   const tiles = [...L.querySelectorAll('.c17')];
   const hays = tiles.map(el => { try { return hayOf(el) + live(el); } catch (e) { return ''; } });
   const have = CHIPS.map(([lab, q]) => [lab, q, hays.reduce((n, h) => n + (h && match(h, q) ? 1 : 0), 0)]).filter(c => c[2] > 0);
   if (!have.length) { hideChips(); return; }
   if (!chipsEl) {
    chipsEl = D.createElement('div'); chipsEl.id = 's639chips';
    const stop = e => { e.preventDefault(); e.stopPropagation(); };
    chipsEl.addEventListener('pointerdown', stop); chipsEl.addEventListener('mousedown', stop);
    chipsEl.addEventListener('click', e => {
     const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation();
     const i = D.getElementById('s34q'); if (!i) return;
     i.value = b.dataset.q; i.dispatchEvent(new Event('input', { bubbles: true }));
     try { const px = D.activeElement; if (px && px !== D.body && px.id !== 's34q' && 'value' in px) { px.value = b.dataset.q; } } catch (er) {}
     hideChips();
     try { i.blur(); } catch (er) {}
    });
    D.body.appendChild(chipsEl);
   }
   chipsEl.innerHTML = '<span class="t">TRY:</span>' + have.map(c => '<button type="button" data-q="' + c[1] + '">' + c[0] + '<i>' + c[2] + '</i></button>').join('');
   const r = (D.getElementById('s34box') || inp).getBoundingClientRect(), pr = (D.getElementById('panel') || D.body).getBoundingClientRect();
   const w = Math.min(Math.max(260, pr.width * .62), pr.width - 8);
   chipsEl.style.display = 'flex'; chipsEl.style.width = Math.round(w) + 'px';
   chipsEl.style.left = Math.round(Math.max(pr.left + 4, Math.min(r.right - w, pr.right - w - 4))) + 'px';
   chipsEl.style.top = Math.round(r.bottom + 4) + 'px';
  } catch (e) { fail('chips', e); }
 }
 D.addEventListener('focusin', e => { const t = e.target; if (t && t.id === 's34q') { clearTimeout(hideT); setTimeout(() => showChips(t), 30); } }, true);
 D.addEventListener('click', e => { const t = e.target; if (t && t.id === 's34q') showChips(t); }, true);
 D.addEventListener('focusout', e => { const t = e.target; if (t && t.id === 's34q') { clearTimeout(hideT); hideT = setTimeout(hideChips, 250); } }, true);
 D.addEventListener('pointerdown', e => { if (chipsEl && chipsEl.style.display !== 'none' && !e.target.closest('#s639chips') && e.target.id !== 's34q') hideChips(); }, true);
 setInterval(() => { try { if (chipsEl && chipsEl.style.display !== 'none' && !D.getElementById('s34q')) hideChips(); } catch (e) {} }, 500);

 /* ---------- the filter (runs right after v34's own, same marks: .s34h) ---------- */
 const LIST = { cards: 'lockList', myt: 'lockList', cp: 'cp232List' };
 const PCH = new Map();   // cached hay per tile key (v34's words + labels)
 function hayOf(el) {
  const k = (el.dataset.pid || '') + '|' + (el.dataset.v || '') + '|' + (el.dataset.tid || '') + '|' + String(el.className).replace(/\s*\bs34h\b/g, '') + (el.hasAttribute('data-sh607') ? '|sh' : '');
  let h = PCH.get(k);
  if (h == null) {
   let b = ''; try { b = V34.cardHay(el); } catch (e) {}
   b = b.replace(/ COLLAB\S*/g, ' ');   // v34 adds the pack name a card came from: that never makes a card COLLAB
   h = b + ' ' + tags(el) + ' ';
   PCH.set(k, h); if (PCH.size > 6000) PCH.clear();
  }
  return h;
 }
 let busy = false;
 function run(pl) {
  if (busy || off() || !Wn.V34 || pl === 'myt') return null;
  const L = D.getElementById(LIST[pl]); if (!L) return null;
  const q = V34.Q[pl] || '', on = !!V34.words(q).length && !!parse(q).length;
  busy = true; LOG.runs++;
  let shown = 0, tot = 0;
  try {
   for (let el of L.querySelectorAll('.c17')) {
    tot++;
    const ok = !on || match(hayOf(el) + live(el), q);
    if (ok && on && el.hasAttribute('data-sh607')) el = fillShell(el);
    el.classList.toggle('s34h', !ok);
    if (ok) shown++;
   }
   for (const sec of L.querySelectorAll('.sec17')) {
    const ts = sec.querySelectorAll('.c17');
    if (!ts.length) { sec.classList.toggle('s34h', on && !!sec.querySelector('.grid17')); continue; }
    sec.classList.toggle('s34h', on && ![...ts].some(t => !t.classList.contains('s34h')));
   }
   for (const n of L.querySelectorAll('.note')) n.classList.toggle('s34h', on);
   // header-only rows (FIELD / BOX / CREW): hidden when nothing under them matches
   for (const n of L.querySelectorAll('.sec17')) {
    if (n.querySelector('.c17, .grid17')) continue;
    let any = false;
    for (let m = n.nextElementSibling; m; m = m.nextElementSibling) {
     if (m.classList && m.classList.contains('sec17') && !m.querySelector('.c17, .grid17')) break;
     if (m.querySelector && m.querySelector('.c17:not(.s34h)')) { any = true; break; }
    }
    n.classList.toggle('s34h', on && !any);
   }
   let nm = D.getElementById('s34none');
   if (on && !shown) { if (!nm) { nm = D.createElement('div'); nm.id = 's34none'; nm.className = 's34none'; nm.textContent = 'NO MATCHES'; L.appendChild(nm); } }
   else if (nm) nm.remove();
   let ct = D.getElementById('s639n');
   const bx = D.getElementById('s34box');
   if (bx) { if (!ct) { ct = D.createElement('span'); ct.id = 's639n'; ct.className = 's639n'; bx.appendChild(ct); } ct.textContent = on ? 'SHOWING ' + shown : ''; }
  } catch (e) { fail('run', e); }
  finally { setTimeout(() => { busy = false; }, 0); }
  return { shown, tot };
 }
 css.textContent += '#s34box{position:relative}#s34box .s639n{position:absolute;right:4px;bottom:-13px;font:bold 9px ui-monospace,Menlo,monospace;color:#ffe14d;white-space:nowrap;pointer-events:none}';
 // after v34's own input handler (it is on #panel; this one is on the document = later)
 D.addEventListener('input', e => { const t = e.target; if (t && t.id === 's34q' && !off()) { const pl = t.dataset.s34; setTimeout(() => run(pl), 0); } });
 /* ---------- keep the search on while cards fill in / the list is rebuilt ---------- */
 let rt = 0;
 function again() { if (rt) return; rt = setTimeout(() => { rt = 0; try { if (off() || !Wn.V34) return; const pl = V34.placeNow(); if (pl && pl !== 'myt' && V34.Q[pl] && V34.words(V34.Q[pl]).length) run(pl); } catch (e) { fail('again', e); } }, 50); }
 function watch() {
  const P = D.getElementById('panel'); if (!P || P.__m639) return !!P;
  P.__m639 = 1;
  new MutationObserver(ms => { if (busy) return; for (const m of ms) { if (m.type === 'childList' && m.addedNodes.length) { again(); return; } } }).observe(P, { childList: true, subtree: true });
  return true;
 }
 if (!watch()) { const iv = setInterval(() => { if (watch()) clearInterval(iv); }, 500); }

 Wn.SRCH639 = { LOG, tags, live, match, parse, fillShell, run, on: () => !off(), showChips, hideChips, colName };
})();
