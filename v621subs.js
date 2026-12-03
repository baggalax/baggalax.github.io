/* v621subs.js - BAGGA LAX 1.6 B19 (Friday): SEARCH ON THE IN-GAME SUB SCREEN BENCH (kill __rl_no621subs)
 * Ask (Charlie): search bars on the card quick-match subs picker (card teams carry big benches, 15-30 cards).
 * Where: v425sp SUB screen (game frozen) -> tap the guy OFF -> "WHO COMES ON FROM THE BENCH" (10 a page + MORE).
 * Fix (one-line hunk in v425sp drawMenu: the bench list asks SUB621.filt first): with more than 10 bench players a SEARCH
 *  chip sits left of MORE; tap = a search field opens over the HOW / WHEN row and takes focus; typing filters the bench by
 *  name / number / position words (every word must match), MORE pages the filtered list, X clears + closes it. The chip
 *  shows the text while the field is closed. Text resets when the sub screen closes. Sub rules, BOX / MIDLINE / WHEN,
 *  CONFIRM, online (no sub screen online): unchanged. Typing: v605uikb (canvas locked, field lifted over the keyboard).
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SUB621) return;
 const off = () => !!(Wn.__rl_no621subs || Wn.__rl_v124gb);
 const L = Wn.SUB621 = { q: '', open: false, draws: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 12) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const POS = { G: 'GOALIE G', A: 'ATTACK A', M: 'MIDFIELD MIDDIE M', D: 'DEFENSE D POLE', LSM: 'LSM POLE', FO: 'FACEOFF FO FOGO', SSDM: 'SSDM SHORTIE' };
 const words = q => String(q || '').toUpperCase().trim().split(/\s+/).filter(Boolean);
 function txt(id) { let p = null; try { p = PP(id); } catch (e) {} if (!p) return String(id); return (String(p.n || '') + ' ' + (p.num != null ? '#' + p.num + ' ' + p.num : '') + ' ' + (POS[p.pos] || p.pos || '')).toUpperCase(); }
 let bar = null, inp = null, seen = 0, lastOpen = false;
 function mk() {
  if (bar) return;
  bar = D.createElement('div'); bar.className = 'sr621'; bar.id = 'sr621s';
  bar.style.cssText = 'position:fixed;z-index:40;display:none;align-items:center;gap:3px;box-sizing:border-box';
  bar.innerHTML = '<input type="search" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="SEARCH BENCH" aria-label="SEARCH BENCH" style="flex:1 1 auto;min-width:0;height:100%;font:bold 16px ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;color:#ffe14d;background:#0b1a20;border:2px solid #2c4452;padding:0 6px;box-sizing:border-box;border-radius:0;-webkit-appearance:none;appearance:none;outline:none"><button type="button" aria-label="CLEAR SEARCH" style="flex:0 0 auto;height:100%;min-width:28px;font:bold 13px ui-monospace,Menlo,monospace;color:#0b1a20;background:#c9d6d9;border:2px solid #0b1a20;padding:0 6px">X</button>';
  inp = bar.querySelector('input');
  inp.addEventListener('input', () => { L.q = inp.value; try { if (Wn.S425 && S425.SP) S425.SP.page = 0; } catch (e) {} });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
  bar.querySelector('button').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); inp.value = ''; L.q = ''; L.open = false; inp.blur(); bar.style.display = 'none'; });
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) bar.addEventListener(ev, e => e.stopPropagation());
  D.body.appendChild(bar);
 }
 function hide() { if (bar && bar.style.display !== 'none') { if (D.activeElement === inp) inp.blur(); bar.style.display = 'none'; } }
 // called by v425sp drawMenu (draw time, the bench row label at y): returns the bench list to page through
 L.filt = function (list, X, y, PW) {
  if (off() || !Array.isArray(list)) { hide(); return list; }
  try {
   L.draws++; L.n = list.length; seen = performance.now(); lastOpen = true;
   const ws = words(L.q);
   if (list.length <= 10 && !ws.length && !L.open) { hide(); return list; }
   const f = ws.length ? list.filter(id => { const t = txt(id); return ws.every(w => t.indexOf(w) >= 0); }) : list;
   // SEARCH chip left of MORE (canvas, same chip look); tap = the search field opens over the HOW / WHEN row
   const cx = X + PW - 104, lab = ws.length ? L.q.toUpperCase().slice(0, 9) : 'SEARCH';
   hit('SP425 SRCH621', cx - 1, y - 4, 50, 12, () => { L.open = true; L.pg0 = 1; place(X, y, PW); try { inp.focus(); } catch (e) {} }, 'SEARCH BENCH');
   rect(cx, y - 1, 48, 8, '#000'); rect(cx, y - 2, 48, 8, ws.length ? '#ffe14d' : '#8fe3f0'); textMini(lab, cx + 24, y - 0.5, '#0b1a20');
   if (L.open) place(X, y, PW); else if (bar) bar.style.display = 'none';
   if (!f.length) textMini('NO BENCH PLAYER MATCHES', X + PW / 2, y + 12, '#9fb3bd');
   return f;
  } catch (e) { fail('filt', e); return list; }
 };
 function place(X, y, PW) {
  mk(); if (D.activeElement === inp) { bar.style.display = 'flex'; return; }
  const c = (typeof cv !== 'undefined' && cv) || D.getElementById('game'), r = c.getBoundingClientRect(), sx = r.width / W, sy = r.height / H;
  const top = y - 18, h = Math.max(24, 13 * sy);
  bar.style.left = Math.round(r.left + (X + 2) * sx) + 'px'; bar.style.width = Math.round((PW - 4) * sx) + 'px';
  bar.style.top = Math.round(r.top + (top + 1) * sy) + 'px'; bar.style.height = Math.round(h) + 'px'; bar.style.display = 'flex';
  if (inp.value !== L.q) inp.value = L.q;
 }
 // picker closed / game over / other screen: the field goes, text + page reset
 setInterval(() => { try { if (!lastOpen) return; if (performance.now() - seen > 300 && D.activeElement !== inp) { hide(); L.q = ''; L.open = false; if (inp) inp.value = ''; lastOpen = false; } } catch (e) {} }, 150);
})();
