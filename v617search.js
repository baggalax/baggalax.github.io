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
  '.sr617 .n{flex:0 0 auto;font:bold 10px ui-monospace,Menlo,monospace;color:#9fb8c4;white-space:nowrap}.sr617h{display:none!important}';
 D.head.appendChild(css);
 const TILE = '.c17';
 const POS = { G: 'GOALIE GOALIES GK', A: 'ATTACK ATTACKMAN', M: 'MIDFIELD MIDDIE MID', D: 'DEFENSE DEFENDER POLE D', LSM: 'LSM POLE LONG STICK', FO: 'FACEOFF FOGO FACE OFF', SSDM: 'SHORTIE SSDM DEFENSIVE MIDDIE', F: 'FORWARD', T: 'TRANSITION' };
 const RAR = ['COMMON', 'RARE', 'LEGENDARY', 'LEGENDARY'];
 const Q = new Map();   // list key -> query
 function keyOf(root) {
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
  return (t.__s617 = s.toUpperCase());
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
 try { new MutationObserver(ms => { for (const m of ms) { if (m.target && m.target.closest && m.target.closest('.sr617')) continue; kick(); return; } }).observe(D.body, { childList: true, subtree: true }); } catch (e) { fail('mo', e); }
 setInterval(kick, 1500);
 // a list that closed forgets its text
 setInterval(() => { try { for (const k of [...Q.keys()]) if (!D.querySelector('.sr617')) Q.delete(k); } catch (e) {} }, 3000);
})();
