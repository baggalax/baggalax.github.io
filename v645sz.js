/* v645sz.js - PRO SEASON SAFETY NET (Bagga Lax 1.6.2 / 1.7, Charlie Dec 10: "It didn't save my pro season again after I
 *  updated the app - make sure progress stays after updates").
 * Tested: a 1.6.1 season loads in 1.6.2 (reload / update in a browser keeps it), so the loss happens on the phone in a way
 *  that can't be reproduced here. This file makes sure a lost season can always come back, and records how it was lost:
 *  1) Every time the pro season is saved, a copy goes to 'szsafe645' (a LOCAL key: no rl_ prefix, so a cloud-save restore or a
 *     boot clean-up never touches it). The copy of the season before it (a different season) is kept as 'prev'.
 *  2) When the saved season is wiped (written as null) and it was NOT the END SEASON button, the moment is written to
 *     'szlost645' (screen + where it came from) and shown in COPY DEBUG LOG.
 *  3) On start, if there's no pro season but a saved copy with games played exists (from 'szsafe645', the game's own
 *     rl_season_bak, or the cloud-restore backup rl_bak23) and it wasn't ended with END SEASON, a box asks:
 *     "YOUR PRO SEASON WAS FOUND - RESTORE IT?" RESTORE / NO. The furthest-along copy is offered. NO = not asked again for it.
 * Box seasons, online seasons, franchise and World Games are not touched. Kill: window.__rl_no645sz (read live). */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SZ645) return;
 const off = () => !!(Wn.__rl_no645sz || Wn.__rl_v124gb);
 const L = Wn.SZ645 = { snaps: 0, lost: 0, offered: 0, restored: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const KEY = 'szsafe645', LOST = 'szlost645';
 const rd = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
 const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
 const scr = () => { try { return screen; } catch (e) { return '?'; } };
 const glob = () => { try { return typeof season !== 'undefined' ? season : null; } catch (e) { return null; } };
 const pro = S => !!(S && typeof S === 'object' && S.v8 && Array.isArray(S.teams) && S.table && Array.isArray(S.rounds) && !S.online && !S.box602 && !S.fr458);
 const played = S => { try { return (Array.isArray(S.results) ? S.results.length : 0) * 100 + (S.week | 0); } catch (e) { return 0; } };
 const ident = S => { try { return [S.team, S.year, S.teams.join(','), JSON.stringify(S.rounds[0] || [])].join('|'); } catch (e) { return '?'; } };

 /* ---------- 1 + 2: watch every write of the pro season ---------- */
 let endN = 0;
 try {
  const set0 = LS.set;
  LS.set = function (k, v) {
   const r = set0.apply(this, arguments);
   if (k !== 'season' || off()) return r;
   try {
    if (v && pro(v)) {
     const o = rd(KEY) || {}, id = ident(v);
     if (o.cur && o.cur.id !== id) o.prev = o.cur;
     o.cur = { id: id, t: Date.now(), team: v.team, week: v.week | 0, n: played(v), s: v };
     if (!wr(KEY, o)) { delete o.prev; wr(KEY, o); }
     L.snaps++;
    } else if (v == null) {
     const E = Wn.END605, n = E && E.LOG && E.LOG.ended ? E.LOG.ended.length : 0;
     const byEnd = n > endN && E.LOG.ended[n - 1] === 'pro'; endN = n;
     const o = rd(KEY);
     if (byEnd) { if (o && o.cur) { o.cur.ended = Date.now(); wr(KEY, o); } }
     else if (o && o.cur && !o.cur.ended) {
      L.lost++;
      const a = rd(LOST) || [];
      a.push({ t: new Date().toISOString(), scr: scr(), wk: o.cur.week, from: String(new Error().stack || '').split('\n').slice(2, 6).map(s => s.trim().slice(0, 90)).join(' < ') });
      wr(LOST, a.slice(-5));
     }
    }
   } catch (e) { fail('set', e); }
   return r;
  };
 } catch (e) { fail('wrap', e); }
 // a season ended on purpose (END SEASON, or a finished season replaced by NEW SEASON) is never offered back
 try { const E = Wn.END605; endN = E && E.LOG && E.LOG.ended ? E.LOG.ended.length : 0; } catch (e) {}

 /* ---------- 3: offer a lost season back ---------- */
 function candidates() {
  const out = [], o = rd(KEY);
  if (o && o.cur && !o.cur.ended && !o.cur.no && pro(o.cur.s)) out.push({ src: 'safe', s: o.cur.s });
  try { const b = JSON.parse(localStorage.getItem('rl_season_bak') || 'null'); if (pro(b)) out.push({ src: 'bak', s: b }); } catch (e) {}
  try { const b = JSON.parse(localStorage.getItem('rl_bak23') || 'null'), s = b && b.data && b.data.rl_season ? JSON.parse(b.data.rl_season) : null; if (pro(s) && b.t > Date.now() - 14 * 864e5) out.push({ src: 'cloudbak', s: s }); } catch (e) {}
  const noIds = new Set(((o && o.no) || []));
  return out.filter(c => played(c.s) > 0 && !noIds.has(ident(c.s)) && !(c.s.phase === 'done' && c.s.champ)).sort((a, b) => played(b.s) - played(a.s));
 }
 L.candidates = candidates;
 function teamName(id) { try { return T(id).name; } catch (e) { return String(id || ''); } }
 function offer() {
  if (off() || glob() || D.getElementById('sz645')) return;
  const c = candidates()[0]; if (!c) return;
  L.offered++;
  const S = c.s, wk = (S.week | 0);
  const m = D.createElement('div'); m.id = 'sz645';
  m.style.cssText = 'position:fixed;inset:0;z-index:2147481500;background:rgba(3,6,10,.8);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box';
  let ff = ''; try { ff = getComputedStyle(D.getElementById('panel') || D.body).fontFamily; } catch (e) {}
  const b = 'font:inherit;font-size:13px;padding:9px 16px;border:2px solid #000;box-shadow:0 3px 0 #000;cursor:pointer;';
  m.innerHTML = '<div style="font-family:' + ff.replace(/"/g, "'") + ';background:#0f1822;border:3px solid #ffcc33;box-shadow:0 0 0 3px #000;max-width:420px;width:100%;padding:14px 16px;color:#e8f4f8;text-align:center;display:flex;flex-direction:column;gap:10px;letter-spacing:.5px">' +
   '<div style="color:#ffcc33;font-size:15px">YOUR PRO SEASON WAS FOUND</div>' +
   '<div style="font-size:12px">' + teamName(S.team).toUpperCase().replace(/</g, '') + ' - ' + wk + (wk === 1 ? ' WEEK' : ' WEEKS') + ' PLAYED' + '</div>' +
   '<div style="font-size:11px;color:#9fb4c0">RESTORE IT AND KEEP PLAYING?</div>' +
   '<div style="display:flex;gap:10px;justify-content:center"><button type="button" data-z="y" style="' + b + 'background:#7dff7a;color:#0b1a20">RESTORE</button><button type="button" data-z="n" style="' + b + 'background:#cfd8dc;color:#0b1a20">NO</button></div></div>';
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => m.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  m.addEventListener('click', ev => {
   const k = ev.target.closest && ev.target.closest('[data-z]'); if (!k) return;
   ev.stopPropagation();
   if (k.dataset.z === 'y') restore(S); else { const o = rd(KEY) || {}; o.no = (o.no || []).concat(ident(S)).slice(-6); if (o.cur && o.cur.id === ident(S)) o.cur.no = 1; wr(KEY, o); }
   m.remove();
  });
  D.body.appendChild(m);
 }
 function restore(S) {
  try {
   LS.set('season', S);
   let ok = null;
   try { if (Wn.__rl && typeof __rl.reloadSeason === 'function') ok = __rl.reloadSeason(); } catch (e) { fail('reload', e); }
   if (!ok) { try { season = S; } catch (e) {} }
   L.restored++;
   try { V17.toast('PRO SEASON RESTORED', '#7dff9a'); } catch (e) {}
   try { panelDirty(); } catch (e) {}
  } catch (e) { fail('restore', e); }
 }
 L.offer = offer;
 // after every add-on has loaded and the game's own season checks ran (they can take a moment)
 const go = () => setTimeout(() => {
  let n = 0;
  const iv = setInterval(() => {
   try {
    if (++n > 40 || glob()) { clearInterval(iv); return; }
    if (scr() !== 'menu' || D.querySelector('#t618, #x638news, #intro30, .x631pop, #pop644')) return;   // wait for the lobby, no tutorial / news on top
    clearInterval(iv); offer();
   } catch (e) { fail('offer', e); clearInterval(iv); }
  }, 1500);
 }, 5000);
 if (D.readyState === 'complete') go(); else Wn.addEventListener('load', go);
})();
