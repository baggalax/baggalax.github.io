/* v621srch.js - BAGGA LAX 1.6 B19 (Friday): SEARCH ON THE CANVAS GEAR PICKERS (kill __rl_no621srch)
 * Ask (Charlie): search bars on the canvas pickers too (lobby slot pickers, pregame GEAR, card loadout page), like the DOM
 *  lists got in B15 (v617search).
 * Cause: v617search only sees DOM tiles (.c17). The gear trays (items17 drawTray + v609slots rows: lobby, pregame GEAR,
 *  card loadout) are drawn on the canvas, so they never had one.
 * Fix: while a tray with 8+ owned items (or a typed search) is open, a search field sits in the tray's title row (over the
 *  "DRAG ONTO THE BOX" hint), same look as v617's. Typing filters that tray live by item name, slot and rarity words
 *  (every word must match), pages restart at 1, the x clears it. How: around V17.drawHome only, the tray slot's items
 *  that don't match are taken out of the catalog list V17.I and put back right after the draw (BY, saves, equip rules and
 *  every other slot untouched), so the tray's own paging, rows and tap boxes are the game's own. The text is per tray and
 *  goes when the tray closes. Typing: v605uikb (canvas size locked, 16 px field = no iOS zoom, field lifted over the keyboard).
 * LINEUP picker (DOM table, not .c17 tiles, so v617 skipped it too): with 8+ player rows a search row sits on top of the
 *  player table (sticky); typing hides rows whose name / position / slot don't match every word. The panel rebuilds on every
 *  tap: the text is kept per team and put back on each rebuild; it goes when the lineup page closes.
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SRCH621) return;
 const off = () => !!(Wn.__rl_no621srch || Wn.__rl_v124gb);
 const L = Wn.SRCH621 = { draws: 0, hid: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 12) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const GRP = { helmet: ['helmet', 'visor', 'shell'], collar: ['collar', 'throat'], chest: ['chest', 'pads', 'gloves'] };
 const SL = { helmet: 1, collar: 1, chest: 1 };
 const RAR = ['COMMON', 'RARE', 'LEGENDARY', 'MYTHIC'];
 const grp = s => GRP[s] || [s];
 const words = q => String(q || '').toUpperCase().trim().split(/\s+/).filter(Boolean);
 function txt(it) { return (String(it.n || '') + ' ' + (it.slot || '') + ' ' + (it.sec || '') + ' ' + (RAR[it.rar | 0] || '') + ' ' + (it.id || '')).toUpperCase(); }
 const match = (it, ws) => { const t = txt(it); return ws.every(w => t.indexOf(w) >= 0); };
 let bar = null, inp = null, cur = null, lastY = {}, seen = 0;
 function mk() {
  if (bar) return;
  if (!D.getElementById('sr617css')) {   // v617search's style is in the page already; own minimal copy if it is off
   const css = D.createElement('style'); css.id = 'sr621css';
   css.textContent = '.sr621{position:fixed;z-index:40;display:none;align-items:center;gap:3px;box-sizing:border-box}' +
    '.sr621 input{flex:1 1 auto;min-width:0;height:100%;font:bold 16px ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;color:#ffe14d;background:#0b1a20;border:2px solid #2c4452;padding:0 6px;box-sizing:border-box;border-radius:0;-webkit-appearance:none;appearance:none;outline:none}' +
    '.sr621 input:focus{border-color:#ffe14d}.sr621 input::placeholder{color:#5f7a88}' +
    '.sr621 button{flex:0 0 auto;height:100%;min-width:28px;font:bold 13px ui-monospace,Menlo,monospace;color:#0b1a20;background:#c9d6d9;border:2px solid #0b1a20;padding:0 6px}';
   D.head.appendChild(css);
  }
  bar = D.createElement('div'); bar.className = 'sr621'; bar.id = 'sr621';
  bar.innerHTML = '<input type="search" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="SEARCH" aria-label="SEARCH ITEMS"><button type="button" aria-label="CLEAR SEARCH">X</button>';
  inp = bar.querySelector('input');
  inp.addEventListener('input', () => { try { const T = V17.tray(); if (!T) return; T.__q621 = inp.value; T.page = 0; T.pg = {}; T.rp = 0; T.__w615 = null; } catch (e) { fail('in', e); } });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
  bar.querySelector('button').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); inp.value = ''; try { const T = V17.tray(); if (T) { T.__q621 = ''; T.page = 0; T.pg = {}; T.rp = 0; T.__w615 = null; } } catch (x) {} inp.blur(); });
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) bar.addEventListener(ev, e => e.stopPropagation());
  D.body.appendChild(bar);
 }
 function hide() { if (bar && bar.style.display !== 'none') { if (D.activeElement === inp) inp.blur(); bar.style.display = 'none'; L.hid++; } cur = null; }
 function place(T, Lw) {
  mk();
  const ownedN = (() => { try { const inv = V17.ST().inv || {}, g = grp(T.slot); return V17.I.filter(it => it && g.indexOf(it.slot) >= 0 && (inv[it.id] | 0) > 0).length; } catch (e) { return 0; } })();
  if (ownedN < 8 && !T.__q621) { hide(); return; }
  if (cur !== T) { cur = T; inp.value = T.__q621 || ''; }
  let hy = T.items && T.items.length ? Math.min(...T.items.map(i => i.y)) - (SL[T.slot] ? 12 : 11) : (SL[T.slot] ? lastY[T.slot] : 118);
  if (hy == null) { hide(); return; }
  lastY[T.slot] = hy;
  if (D.activeElement === inp) { bar.style.display = 'flex'; return; }   // v605uikb has lifted it over the keyboard
  const c = (typeof cv !== 'undefined' && cv) || D.getElementById('game'); const r = c.getBoundingClientRect(), sx = r.width / W, sy = r.height / H;
  const x0 = Lw * .46, w = Lw - 3 - x0, h = Math.max(24, 11 * sy);
  bar.style.left = Math.round(r.left + x0 * sx) + 'px'; bar.style.width = Math.round(w * sx) + 'px';
  bar.style.top = Math.round(r.top + (hy + 1) * sy - Math.max(0, h - 11 * sy) / 2) + 'px'; bar.style.height = Math.round(h) + 'px';
  bar.style.display = 'flex';
 }
 function hook() {
  if (!Wn.V17 || typeof V17.drawHome !== 'function' || !V17.I) return false;
  if (V17.drawHome.__s621) return true;
  const DH0 = V17.drawHome;
  const DH1 = function (Lw) {
   if (off()) { hide(); return DH0.apply(this, arguments); }
   let T = null, cut = null;
   try {
    T = V17.tray && V17.tray();
    const ws = T ? words(T.__q621) : [];
    if (T && ws.length) {
     const g = grp(T.slot), I = V17.I, keep = [], gone = [];
     for (let i = 0; i < I.length; i++) { const it = I[i]; if (it && g.indexOf(it.slot) >= 0 && !match(it, ws)) gone.push([i, it]); }
     if (gone.length) { for (let k = gone.length - 1; k >= 0; k--) I.splice(gone[k][0], 1); cut = gone; }
    }
   } catch (e) { fail('cut', e); }
   try { return DH0.apply(this, arguments); }
   finally {
    if (cut) { try { const I = V17.I; for (const [i, it] of cut) I.splice(i, 0, it); } catch (e) { fail('back', e); } }
    try { const T2 = V17.tray && V17.tray(); if (T2 && arguments[0] > 40) { place(T2, +arguments[0]); seen = performance.now(); L.draws++; } } catch (e) { fail('place', e); }
   }
  };
  for (const k in DH0) try { DH1[k] = DH0[k]; } catch (e) {}
  DH1.__s621 = 1; V17.drawHome = DH1;
  return true;
 }
 (function tryHook(n) { if (!hook() && n < 60) setTimeout(() => tryHook(n + 1), 250); })(0);
 // no tray drawn lately (closed, other screen, game started) -> the field goes
 setInterval(() => { try { if (!bar || bar.style.display === 'none') return; const T = Wn.V17 && V17.tray && V17.tray(); if (off() || !T || performance.now() - seen > 250) { if (T && D.activeElement === inp) return; hide(); } } catch (e) {} }, 120);
 L.set = q => { try { const T = V17.tray(); if (T) { T.__q621 = q; T.page = 0; T.pg = {}; T.rp = 0; if (inp) inp.value = q; } } catch (e) {} };
 L.bar = () => bar;

 /* ---------- LINEUP table search (DOM) ---------- */
 const LQ = new Map();
 const LPOS = { G: 'GOALIE GK', A: 'ATTACK ATTACKMAN', M: 'MIDFIELD MIDDIE MID', D: 'DEFENSE DEFENDER POLE', LSM: 'LSM POLE LONG STICK', FO: 'FACEOFF FOGO', SSDM: 'SSDM SHORTIE' };
 const lcss = D.createElement('style');
 lcss.textContent = '.sr621l{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;padding:3px 2px;background:rgba(5,8,11,.96);border-bottom:1px solid #22323c;box-sizing:border-box;width:100%}' +
  '.sr621l input{flex:1 1 auto;min-width:0;font:bold 16px ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;color:#ffe14d;background:#0b1a20;border:2px solid #2c4452;padding:2px 8px;height:28px;box-sizing:border-box;border-radius:0;-webkit-appearance:none;appearance:none;outline:none}' +
  '.sr621l input:focus{border-color:#ffe14d}.sr621l input::placeholder{color:#5f7a88}.sr621l button{flex:0 0 auto;min-width:32px;height:28px;font:bold 13px ui-monospace,Menlo,monospace;color:#0b1a20;background:#c9d6d9;border:2px solid #0b1a20;padding:0 8px}' +
  '.sr621l .n{flex:0 0 auto;font:bold 10px ui-monospace,Menlo,monospace;color:#9fb8c4}.sr621h{display:none!important}';
 D.head.appendChild(lcss);
 function lKey() { try { return 'lu:' + (PS.luTeam || '') + ':' + (PS.luSrc || ''); } catch (e) { return 'lu'; } }
 function lApply(tb, bar) {
  const ws = words(bar.querySelector('input').value); let shown = 0, all = 0;
  for (const tr of tb.querySelectorAll('tr[data-a="assign"]')) { all++; if (tr.__t621 == null) { let ps = ''; try { const p = PP(tr.getAttribute('data-pid')); ps = p ? (LPOS[p.pos] || p.pos || '') : ''; } catch (e) {} tr.__t621 = ((tr.textContent || '') + ' ' + ps).toUpperCase(); }
   const ok = !ws.length || ws.every(w => tr.__t621.indexOf(w) >= 0); if (tr.classList.contains('sr621h') === ok) tr.classList.toggle('sr621h', !ok); if (ok) shown++; }
  const n = bar.querySelector('.n'), nt = ws.length ? shown + '/' + all : ''; if (n && n.textContent !== nt) n.textContent = nt;
 }
 function lScan() {
  try {
   if (off() || typeof screen === 'undefined' || screen !== 'lineup') { if (LQ.size && (typeof screen === 'undefined' || screen !== 'lineup')) LQ.clear(); return; }
   const rows = D.querySelectorAll('#panel tr[data-a="assign"]'); if (rows.length < 8) return;
   const tb = rows[0].closest('table'); if (!tb || !tb.parentElement) return;
   let bar = tb.parentElement.querySelector(':scope > .sr621l');
   if (!bar) {
    bar = D.createElement('div'); bar.className = 'sr621l';
    bar.innerHTML = '<input type="search" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="SEARCH PLAYERS" aria-label="SEARCH PLAYERS"><span class="n"></span><button type="button" aria-label="CLEAR SEARCH">X</button>';
    const inp = bar.querySelector('input'), k = lKey();
    inp.value = LQ.get(k) || '';
    inp.addEventListener('input', () => { LQ.set(lKey(), inp.value); lApply(tb.isConnected ? tb : D.querySelector('#panel tr[data-a="assign"]').closest('table'), bar); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    for (const ev of ['click', 'pointerdown', 'touchstart', 'touchend', 'mousedown']) bar.addEventListener(ev, e => { if (e.target === inp || ev !== 'click') e.stopPropagation(); }, false);
    bar.querySelector('button').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); inp.value = ''; LQ.set(lKey(), ''); lApply(tb, bar); inp.blur(); });
    tb.parentElement.insertBefore(bar, tb);
   }
   lApply(tb, bar);
  } catch (e) { fail('lu', e); }
 }
 try { const pn = D.getElementById('panel'); if (pn && Wn.MutationObserver) new MutationObserver(ms => { if (ms.some(m => !(m.target.closest && m.target.closest('.sr621l')))) lScan(); }).observe(pn, { childList: true, subtree: true }); } catch (e) { fail('mo', e); }
 setInterval(lScan, 400);
})();
