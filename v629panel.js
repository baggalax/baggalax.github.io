/* v629panel.js - BAGGA LAX 1.6 B29 (Friday): STALE MENU PAGE GUARD (kill window.__rl_no629panel, read live)
 * Bug (Charlie, iPhone tap log): EDIT BOX CARD TEAM stayed on screen after the game had moved on (log: screen 'pickTeam'
 *  while the page's PICK PLAYER buttons were still there), and on 'ct33' PICK PLAYER clicks fired but the page never
 *  redrew = the menu page stopped syncing, so every tap landed on a dead page = "buttons stop working".
 * Fix: the game's syncPanel (and syncUI) errors go to the console only, and a throw there leaves the page frozen. Now:
 *  - syncPanel / syncUI run inside try: their errors are kept (PANEL629.err / .uiErr, shown on the 3-finger RESCUE line);
 *  - after syncPanel each frame AND on a 400 ms timer (in case the frame loop itself stops), the DOM page (#panel) must
 *    match the screen: shown on a screen that has no page -> hidden; shown with another screen's page -> rebuilt;
 *  - a page that keeps failing to draw on its own screen (3 throws within 10 s) is closed back to the game (screen ->
 *    pickTeam for the card team page, else the menu) instead of staying frozen.
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.PANEL629) return;
 const L = Wn.PANEL629 = { hid: 0, rebuilt: 0, fails: 0, bail: 0, err: [], uiErr: [] };
 const keep = (a, e, w) => { try { const s = w + ': ' + String(e && e.message || e).slice(0, 90) + ' ' + String(e && e.stack || '').split('\n')[1] || ''; if (a[a.length - 1] !== s) { a.push(s.slice(0, 180)); if (a.length > 6) a.shift(); } } catch (x) {} };
 const S0 = Wn.syncPanel;
 if (typeof S0 !== 'function') return;
 function check(self, args) {
  if (Wn.__rl_no629panel) return;
  try {
   const p = D.getElementById('panel'); if (!p || p.style.display === 'none') return;
   const want = PANEL_SCREENS.includes(screen) && !paused, ds = p.dataset.scr || '';
   if (!want && ds) { p.style.display = 'none'; p.innerHTML = ''; p.dataset.scr = ''; panelKey = ''; L.hid++; L.last = ds + '>' + screen; }
   else if (want && ds && ds !== screen && self !== null) { panelKey = ''; L.rebuilt++; L.last = ds + '>' + screen; try { S0.apply(self, args); } catch (e) { keep(L.err, e, 'rebuild'); } }
  } catch (e) { keep(L.err, e, 'check'); }
 }
 Wn.syncPanel = function () {
  let r;
  try { r = S0.apply(this, arguments); }
  catch (e) {
   keep(L.err, e, 'sync@' + (typeof screen === 'string' ? screen : '?'));
   const t = performance.now(); L.th = (L.th || []).filter(x => t - x < 10000); L.th.push(t);   // a failing draw throws once per redraw (each tap)
   if (!Wn.__rl_no629panel && L.th.length >= 3) { L.th = [];   // frozen page on its own screen: close it instead of leaving a dead page
    L.bail++;
    if (Wn.SAFE630 && typeof SAFE630.home === 'function') { try { L.last = 'bail ' + screen; SAFE630.home('page ' + screen); } catch (x) {} } else   // 1.6 B29c: a closed page goes to the lobby (never a screen with no buttons)
    try { const s = screen; screen = s === 'ct33' ? 'pickTeam' : 'menu'; panelKey = '__bail'; const p = D.getElementById('panel'); if (p) { p.style.display = 'none'; p.innerHTML = ''; p.dataset.scr = ''; } L.last = 'bail ' + s; } catch (x) {}
   }
  }
  check(this, arguments);
  return r;
 };
 try {
  const U0 = Wn.syncUI;
  if (typeof U0 === 'function') Wn.syncUI = function () { try { return U0.apply(this, arguments); } catch (e) { keep(L.uiErr, e, 'ui@' + (typeof screen === 'string' ? screen : '?')); } };
 } catch (e) {}
 setInterval(() => check(null, null), 400);
 L.line = () => 'pg hid ' + L.hid + ' fix ' + L.rebuilt + ' bail ' + L.bail + (L.err.length ? ' ERR ' + L.err[L.err.length - 1] : '') + (L.uiErr.length ? ' UIERR ' + L.uiErr[L.uiErr.length - 1] : '');
})();
