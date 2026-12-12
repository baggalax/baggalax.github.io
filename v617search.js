/* v617search.js - BAGGA LAX 1.6 B15 (Friday): SEARCH BARS ON EVERY LONG ITEM LIST AND CARD PICKER (kill __rl_no617search)
 * Ask (Charlie): a small search field on top of every item list (locker tabs incl. ALL, lobby slot pickers, pregame GEAR,
 *  long shop lists) and every card picker (card team builder field + box, card quick-match subs, crew picker, lineup
 *  pickers, locker CARDS ...): live filter by name, plus position / rarity words ("goalie", "legendary"), clear (x).
 * How (DOM only, one add-on for all lists): whenever a list of 8+ tiles (.c17 item / card / uniform tiles) shows inside a
 *  scrolling list or a picker overlay, a search bar is put at its top (sticky). Typing hides the tiles that don't match
 *  every word; a section title whose tiles are all hidden hides too. Words match the tile's own text + label, the item's
 *  name / slot / rarity (V17.BY) and a card's player name / position (GOALIE, ATTACK, MIDFIELD, DEFENSE, LSM, FACEOFF,
 *  SHORTIE, POLE) / team / rarity. The text stays when the list is rebuilt (taps, tabs), until cleared or the list closes.
 *  Lists that already have a search (v34 CARDS / MY TEAMS: input#s34q) are left alone. Nothing is re-rendered: tiles are
 *  only shown / hidden, so the locker's preload + fast scroll are unchanged. Typing: v605uikb (canvas size locked, 16 px
 *  field = no iOS zoom, the frame loop kept alive) handles this field like every other text field.
 * B30h (Charlie: search BOX hid his legacy box card): a legacy card tile carries its item id only; its player (item.leg20)
 *  now adds the player words too, so BOX / position / team searches find it (kill __rl_no631lgs).
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SRCH617) return;
 const L = Wn.SRCH617 = { bars: 0, runs: 0, err: [] };
 const off = () => !!(Wn.__rl_no617search || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const css = D.createElement('style');
 css.textContent = '.sr617{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;padding:4px 2px;margin:0 0 4px;background:rgba(5,8,11,.94);border-bottom:1px solid #22323c;flex:0 0 auto;width:100%;box-sizing:border-box}' +
  '.sr617 input{flex:1 1 auto;min-width:0;font:bold 16px ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:.5px;color:#ffe14d;background:#0b1a20;border:2px solid #2c4452;padding:3px 8px;height:30px;box-sizing:border-box;border-radius:0;-webkit-appearance:none;appearance:none;outline:none}' +
  '.sr617 input:focus{border-color:#ffe14d}.sr617 input::placeholder{color:#5f7a88}' +
  '.sr617 .x{flex:0 0 auto;min-width:34px;height:30px;font:bold 14px ui-monospace,Menlo,monospace;color:#0b1a20;background:#c9d6d9;border:2px solid #0b1a20;box-shadow:0 2px 0 #000;padding:0 8px}' +
  '.sr617 .n{flex:0 0 auto;font:bold 10px ui-monospace,Menlo,monospace;color:#9fb8c4;white-space:nowrap}.sr617h,.sr638h{display:none!important}';
 D.head.appendChild(css);
 const TILE = '.c17';
 const POS = { G: 'GOALIE GOALIES GK', A: 'ATTACK ATTACKMAN', M: 'MIDFIELD MIDDIE MID', D: 'DEFENSE DEFENDER POLE D', LSM: 'LSM POLE LONG STICK', FO: 'FACEOFF FOGO FACE OFF', SSDM: 'SHORTIE SSDM DEFENSIVE MIDDIE', F: 'FORWARD', T: 'TRANSITION' };
 const RAR = ['COMMON', 'RARE', 'LEGENDARY', 'LEGENDARY'];
 const Q = new Map();   // list key -> query
 function keyOf(root) {
  try { if (!Wn.__rl_no638srch && typeof screen !== 'undefined' && screen === 'locker17' && root.closest && root.closest('#panel')) return 'locker17|locker17'; } catch (e) {}
  let k = root.id || ''; if (!k) { const p = root.closest('[id]'); k = (p ? p.id : 'x') + '>' + (root.className || '').toString().split(' ')[0]; }
  try { k += '|' + (typeof screen !== 'undefined' ? screen : ''); } catch (e) {}
  return k;
 }
 function words(t) {
  if (t.__s617 != null) return t.__s617;
  let s = (t.textContent || '') + ' ' + (t.getAttribute('aria-label') || '') + ' ' + (t.title || '');
  try {
   const ids = [t.dataset.v, t.dataset.pid, t.dataset.id, t.dataset.u].filter(Boolean);
   try { if (!Wn.__rl_no631lgs) for (const id of ids.slice()) { const it = Wn.V17 && V17.BY && V17.BY[id]; if (it && it.leg20 && ids.indexOf(it.leg20) < 0) ids.push(it.leg20); } } catch (e) {}   /* B30h: a LEGACY card tile (item leg_*) also matches its player's words (name, position, team, BOX / FIELD) */
   for (const id of ids) {
    const it = Wn.V17 && V17.BY && V17.BY[id];
    if (it) s += ' ' + (it.n || '') + ' ' + (it.slot || it.sec || '') + ' ' + (RAR[it.rar | 0] || '') + (it.gscGk ? ' GOALIE' : '') + (it.fo ? ' FACEOFF' : '');
    let p = null; try { p = typeof PP === 'function' ? PP(id) : null; } catch (e) {}
    if (p) s += ' ' + (p.n || '') + ' ' + (POS[p.pos] || p.pos || '') + ' ' + (p.team || p.t || '') + (p.box601 ? ' BOX' : ' FIELD');
   }
  } catch (e) {}
  try { if (!Wn.__rl_no638srch) s += ' ' + secWords(t); } catch (e) {}
  return (t.__s617 = s.toUpperCase());
 }
 // 1.7 (Charlie: search COLLAB missed Greg Beast): a tile also matches the rows it sits under (CAREER, LEGACY, FIELD / BOX,
 //  LEGENDARY ...) and a collab player's card matches COLLAB. Kill __rl_no638srch
 const COLT = new Set(['GSC', 'BXWMB']);
 function isCollab(id) {
  try {
   const p = typeof PP === 'function' ? PP(id) : null; if (!p) return false;
   if (id === 'FOA-32' || p.collab638 || p.gsc || COLT.has(p.team)) return true;
   const T0 = Wn.X631 && X631.TM && X631.TM[p.team]; if (T0 && T0.collab) return true;
  } catch (e) {}
  return false;
 }
 function secWords(t) {
  let w = '';
  const sec = t.closest && t.closest('.sec17'); if (sec) { const h = sec.querySelector('.sh17'); if (h) w += ' ' + h.textContent.replace(/\d+\s*(OWNED|\/\s*\d+)/g, ''); }
  for (let n = sec && sec.previousElementSibling; n; n = n.previousElementSibling) if (n.classList && n.classList.contains('bc601')) { w += ' ' + n.textContent; break; }
  for (const id of [t.dataset.v, t.dataset.pid, t.dataset.id].filter(Boolean)) if (isCollab(id)) { w += ' COLLAB'; break; }
  return w;
 }
 // with text in the bar only matching cards show: rows, headers and notes with nothing matching under them go too
 function tidy(root, on) {
  for (const n of root.querySelectorAll('.sec17, .note')) {
   if (n.closest('.sr617')) continue;
   if (!on) { n.classList.remove('sr638h'); continue; }
   if (n.classList.contains('note')) { n.classList.add('sr638h'); continue; }
   if (n.querySelector(TILE) || n.querySelector('.grid17, .grid, .sh17 span, .note')) { n.classList.toggle('sr638h', !n.querySelector(TILE + ':not(.sr617h)')); continue; }
   let any = false;   // a header-only row (FIELD / BOX / CARDS): shown when a matching tile comes before the next header of its kind
   for (let m = n.nextElementSibling; m; m = m.nextElementSibling) {
    if (!Wn.__rl_no638srch2 && m.classList && m.classList.contains('sec17') && !m.classList.contains('row22') && m.querySelector('.grid17, .grid')) break;   // 1.7: an item section (sticks, helmets...) isn't under a card header
    if (m.classList && m.classList.contains('sec17') && !m.querySelector('.grid17, .grid, .sh17 span, .note') && !m.querySelector(TILE) && (Wn.__rl_no638srch2 ? m.className.replace(' sr638h', '') === n.className.replace(' sr638h', '') : (m.classList.contains('bc601') ? 2 : 1) <= (n.classList.contains('bc601') ? 2 : 1))) break;   // 1.7: stop at the next header of the same or a higher level (BOX no longer shows for a CREW match)
    if (m.querySelector && m.querySelector(TILE + ':not(.sr617h)')) { any = true; break; }
   }
   n.classList.toggle('sr638h', !any);
  }
 }
 function apply(root, bar) {
  const q = (bar.querySelector('input').value || '').toUpperCase().trim(), ws = q.split(/\s+/).filter(Boolean);
  const tiles = [...root.querySelectorAll(TILE)];
  let shown = 0;
  for (const t of tiles) { const ok = !ws.length || ws.every(w => words(t).indexOf(w) >= 0); t.classList.toggle('sr617h', !ok); if (ok) shown++; }
  // section titles / grids with nothing left
  for (const g of root.querySelectorAll('.grid17, .grid')) {
   const any = !!g.querySelector(TILE + ':not(.sr617h)'), has = !!g.querySelector(TILE);
   if (!has) continue;
   g.classList.toggle('sr617h', !any);
   const h = g.previousElementSibling; if (h && /(^|\s)(sh17|sec|sh)(\s|$)/.test(h.className || '')) h.classList.toggle('sr617h', !any);
  }
  try { if (!Wn.__rl_no638srch) tidy(root, !!ws.length); } catch (e) { fail('tidy', e); }
  const n = bar.querySelector('.n'); if (n) n.textContent = ws.length ? shown + '/' + tiles.length : '';
  L.runs++;
 }
 function scroller(el) { for (let p = el.parentElement; p && p !== D.body; p = p.parentElement) { if (p.id === 'lob604pick' || p.id === 'rk15pick') return p; const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > 0) return p; } return null; }
 function mkBar(root) {
  const bar = D.createElement('div'); bar.className = 'sr617';
  bar.innerHTML = '<input type="search" placeholder="SEARCH: NAME, GOALIE, LEGENDARY..." aria-label="SEARCH THIS LIST" enterkeyhint="search" inputmode="search" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false"><span class="n"></span><button type="button" class="x" aria-label="CLEAR SEARCH">X</button>';
  const inp = bar.querySelector('input'), k = keyOf(root);
  inp.value = Q.get(k) || '';
  inp.addEventListener('input', () => { Q.set(k, inp.value); apply(root, bar); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } e.stopPropagation(); });
  for (const t of ['touchstart', 'pointerdown', 'mousedown']) bar.addEventListener(t, e => e.stopPropagation(), { passive: true });
  bar.querySelector('.x').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); inp.value = ''; Q.set(k, ''); apply(root, bar); });
  return bar;
 }
 let busy = false, pend = false;
 function scan() {
  if (busy) { pend = true; return; } busy = true;
  try {
   if (off()) { D.querySelectorAll('.sr617').forEach(b => b.remove()); D.querySelectorAll('.sr617h').forEach(e => e.classList.remove('sr617h')); return; }
   const groups = new Map();
   for (const t of D.querySelectorAll(TILE)) { if (!t.offsetParent && !t.classList.contains('sr617h')) continue; const r = scroller(t); if (!r) continue; groups.set(r, (groups.get(r) || 0) + 1); }
   for (const [root, n] of groups) {
    let bar = root.querySelector(':scope > .sr617');
    if (n < 8 || root.querySelector('#s34q')) { if (bar && !bar.querySelector('input').value) bar.remove(); continue; }
    if (!bar) { bar = mkBar(root); root.insertBefore(bar, root.firstChild); L.bars++; }
    for (const t of root.querySelectorAll(TILE)) t.__s617 = t.__s617 && t.isConnected ? t.__s617 : null;
    apply(root, bar);
   }
  } catch (e) { fail('scan', e); }
  finally { busy = false; if (pend) { pend = false; setTimeout(scan, 60); } }
 }
 let tmr = 0;
 const kick = () => { if (tmr) return; tmr = setTimeout(() => { tmr = 0; scan(); }, 120); };
 const live = () => { for (const v of Q.values()) if (v && String(v).trim()) return true; return false; };
 try { new MutationObserver(ms => { for (const m of ms) { if (m.target && m.target.closest && m.target.closest('.sr617')) continue; if (!Wn.__rl_no638srch && live()) { scan(); return; } kick(); return; } }).observe(D.body, { childList: true, subtree: true }); } catch (e) { fail('mo', e); }
 setInterval(kick, 1500);
 // a list that closed forgets its text
 // 1.7 (Charlie: the search 'stops' after a second): it was forgotten whenever the list was being rebuilt at that moment.
 //  Now a search goes only when its screen is left (the key ends with the screen it was typed on). Kill __rl_no638srch
 setInterval(() => { try { const sc = typeof screen !== 'undefined' ? screen : ''; for (const k of [...Q.keys()]) { if (Wn.__rl_no638srch ? !D.querySelector('.sr617') : k.split('|').pop() !== sc) Q.delete(k); } } catch (e) {} }, 3000);
})();
