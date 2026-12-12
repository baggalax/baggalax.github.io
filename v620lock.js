/* v620lock.js - BAGGA LAX 1.6 B18 (Friday): LOCKER ROOM: TAB NAME "RUNOUTS & FX" (kill __rl_no620run) + CARDS SECTION ORDER (below)
 * Ask (Charlie, B17 list): rename the locker tab RUN OUTS (it also holds the GOAL FX tiles) to "RUNOUTS & FX".
 * How: v590fix builds that tab button in the DOM (data-a f590run) after every locker panel build; its label is swapped here
 *  the moment it appears (MutationObserver on #panel). Same tab, same action, same order. No ids, keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.RUN620) return;
 const L = Wn.RUN620 = { n: 0, sec: 0 };
 /* 2) CARDS SECTION ORDER (kill __rl_no620sec)
  * Ask (Charlie, B17 list): CARDS > FIELD > field rarity sections (LEGACY, CAREER, LEGENDARY, RARE, COMMON) > BOX > box rarity
  *  sections (LEGACY, LEGENDARY, RARE, COMMON) > COACHES (rarity sections) > CREW (rarity sections). A box legacy card (Johnny
  *  Tally) only under BOX > LEGACY. Was: LEGACY above FIELD (box legacy in it), one BOX PLAYERS row, CREW / HEAD COACHES rows.
  * How: the locker list (ALL + CARDS tabs) is re-ordered in the DOM right after each build: the same tiles (same buttons,
  *  data, taps, search) are moved, only section rows are added. Counts in each header = its tiles. */
 const RN = [['r2', 'LEGENDARY'], ['r1', 'RARE'], ['r0', 'COMMON']];
 const head = sec => { const h = sec && sec.querySelector('.sh17'); return h ? h.textContent.trim().toUpperCase() : ''; };
 const big = (t, col) => { const d = D.createElement('div'); d.className = 'sec17 bc601 o620'; d.innerHTML = '<div class="sh17" style="color:' + col + ';font-size:1.15em;letter-spacing:.08em">' + t + '</div>'; return d; };
 function row(t, col, tiles) { const d = D.createElement('div'); d.className = 'sec17 row22 o620'; d.innerHTML = '<div class="sh17"' + (col ? ' style="color:' + col + '"' : '') + '>' + t + ' <span>' + tiles.length + ' OWNED</span></div><div class="grid17"></div>'; const gr = d.querySelector('.grid17'); for (const c of tiles) gr.appendChild(c); return d; }
 function split(sec, col) {   // one row -> rarity rows (same tiles); returns the new rows (empty rarities left out)
  const tiles = [...sec.querySelectorAll('.grid17 > .c17, .grid17 > [data-v]')], out = [];
  if (!tiles.length) return [sec];
  for (const [c, n] of RN) { const a = tiles.filter(t => t.classList.contains(c)); if (a.length) out.push(row(n, col, a)); }
  const rest = tiles.filter(t => !RN.some(([c]) => t.classList.contains(c))); if (rest.length) out.push(row('OTHER', col, rest));
  return out;
 }
 function order() {
  if (Wn.__rl_no620sec) return;
  try {
   const P = D.getElementById('panel'); if (!P) return;
   const F = [...P.querySelectorAll('.sec17.bc601')].find(s => head(s) === 'FIELD' && !s.dataset.o620); if (!F) return;
   F.dataset.o620 = '1'; L.sec = (L.sec | 0) + 1;
   const par = F.parentNode, kids = [...par.children];
   const Bx = kids.find(s => s.classList && s.classList.contains('bc601') && head(s) === 'BOX');
   // field legacy (above FIELD) -> under FIELD; its box legacy cards -> BOX > LEGACY
   const LG = kids.slice(0, kids.indexOf(F)).reverse().find(s => /^LEGACY/.test(head(s)));
   let boxLeg = [];
   if (LG) { boxLeg = [...LG.querySelectorAll('.c17.k604box')]; par.insertBefore(LG, F.nextSibling); const sp = LG.querySelector('.sh17 span'); if (sp && boxLeg.length) { const n = LG.querySelectorAll('.c17').length - boxLeg.length; sp.textContent = n + ' OWNED'; } }
   if (!Bx) return;
   let at = Bx.nextSibling;
   const put = n => { par.insertBefore(n, at); };
   if (boxLeg.length) put(row('LEGACY', '#ff4f5e', boxLeg));
   const BP = kids.find(s => /^BOX PLAYERS/.test(head(s)));
   if (BP) { const rs = split(BP, '#ff4f5e'); if (rs[0] !== BP) { for (const r of rs) put(r); BP.remove(); } }
  } catch (e) { L.err = String(e && e.message || e); }
  extra();
 }
 // COACHES, then CREW, after the last box row (these rows can be added by other add-ons after the list is built)
 function extra() {
  try {
   const P = D.getElementById('panel'); if (!P) return;
   const Bx = [...P.querySelectorAll('.sec17.bc601')].find(s => head(s) === 'BOX'); if (!Bx) return;
   const par = Bx.parentNode;
   const lastBox = () => { let n = Bx; while (n.nextElementSibling && n.nextElementSibling.classList.contains('o620') && !n.nextElementSibling.classList.contains('bc601')) n = n.nextElementSibling; return n; };
   for (const [find, t, col] of [[s => s.id === 'cc232row' || /^HEAD COACHES/.test(head(s)), 'COACHES', '#ffcc33'], [s => s.classList.contains('crew605') || /^CREW \d/.test(head(s)), 'CREW', '#d9a520']]) {
    const S0 = [...par.children].find(s => !s.dataset.o620 && !s.classList.contains('o620') && find(s)); if (!S0) continue;
    S0.dataset.o620 = '1';
    let at = t === 'CREW' ? (par.querySelector('.o620c') ? null : null) : null;
    const anchor = t === 'CREW' && par.querySelector('.o620co:last-of-type') ? [...par.querySelectorAll('.o620co')].pop() : lastBox();
    at = anchor.nextSibling;
    const put = n => { n.classList.add(t === 'COACHES' ? 'o620co' : 'o620cr'); par.insertBefore(n, at); };
    put(big(t, col)); const rs = split(S0, col); if (rs[0] !== S0) { for (const r of rs) put(r); S0.remove(); } else put(S0);
   }
  } catch (e) { L.err = String(e && e.message || e); }
 }
 // 3) uniform tiles have no rarity (kill __rl_no620uni2): the UGLY SWEATER KIT tile (v610xmas) was drawn as a legendary (r2,
 //  gold) tile; every uniform tile now has the plain uniform tile look (like THE WHALE / THE CROWN and every team kit)
 function plainUni() { if (Wn.__rl_no620uni2) return; try { for (const t of D.querySelectorAll('#panel .c17.uni17[data-a="x610sw"]')) for (const c of ['r0', 'r1', 'r2']) if (t.classList.contains(c)) t.classList.remove(c); } catch (e) {} }
 // 1.7 (Charlie): CAREER goes first, above FIELD (a career card can be a box player), then FIELD + its rarities. Kill __rl_no638car
 function careerFirst() {
  if (Wn.__rl_no638car) return;
  try {
   const P = D.getElementById('panel'); if (!P) return;
   const F = [...P.querySelectorAll('.sec17.bc601')].find(s => head(s) === 'FIELD'); if (!F) return;
   const C = [...F.parentNode.children].find(s => /^CAREER/.test(head(s)));
   if (C && C.compareDocumentPosition(F) & Node.DOCUMENT_POSITION_FOLLOWING) return;   // already above FIELD
   if (C) F.parentNode.insertBefore(C, F);
  } catch (e) { L.err = String(e && e.message || e); }
 }
 const fix = () => { order(); extra(); careerFirst(); plainUni(); if (Wn.__rl_no620run) return; try { const b = D.querySelector('#panel [data-a="f590run"]'); if (b && b.textContent !== 'RUNOUTS & FX') { b.textContent = 'RUNOUTS & FX'; L.n++; } } catch (e) {} };
 function hook() { const p = D.getElementById('panel'); if (!p) return false; try { new MutationObserver(fix).observe(p, { childList: true, subtree: true }); } catch (e) { return false; } fix(); return true; }
 if (!hook()) { let k = 0; const iv = setInterval(() => { if (hook() || ++k > 40) clearInterval(iv); }, 250); }
})();
