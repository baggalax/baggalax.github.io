/* v620sim.js - BAGGA LAX 1.6 B18 (Friday): NO PASS PROGRESS FROM SIMS (kill __rl_no620sim) + "XP" SAYS "LETTY" (kill __rl_no620letty)
 * Ask (Charlie, B17 list): simming games gives NO pass progress; and the label says "XP" - it must say "LETTY" (the game's
 *  progress name) wherever it says XP.
 * 1) Cause: a game where some periods were simmed with SIM QUARTER (v612qsim) and the rest played ends through the normal
 *  finish, so items17 gameOver added Game Pass progress (+3 win / +1 loss, x3 buff) and v601winter / v602pass the Winter Pass
 *  progress, like a played game (a game simmed from start to end already got no game-over rewards: v612qsim).
 *  Fix: a game with any simmed period (G.qs612.nSim > 0) keeps the Game Pass + Winter Pass progress it
 *  had before the finish (chinos, stats, records, cards unchanged), the XP toasts are not shown and the final screen line reads
 *  "SIMMED - NO LETTY". Full-game sims (SIM GAME / SIM WEEK) never ran gameOver: unchanged (no progress, as before).
 * 2) Every "XP" the player can read (canvas text, toasts, DOM panels and popups) is shown as "LETTY" (whole word only).
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SIM620) return;
 const L = Wn.SIM620 = { kept: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const simmed = G => { try { const S = G && G.qs612; return !!(S && (S.nSim | 0) > 0); } catch (e) { return false; } };
 L.simmed = simmed;
 let NOX = null;   // the simmed game whose final screen is up
 try {
  const GO0 = V17.gameOver;
  if (typeof GO0 === 'function') V17.gameOver = function (G) {
   if (Wn.__rl_no620sim || !simmed(G)) return GO0.apply(this, arguments);
   const ST = V17.ST(), P = ST && ST.pass, ps = P ? { notch: P.notch, stars: P.stars } : null;
   const w = Wn.WINTER601, WS = w && w.state, ws = WS ? { notch: WS.notch, stars: WS.stars } : null;
   const t0 = V17.toast; V17.toast = function (s) { if (/\bXP\b|LETTY/i.test(String(s))) return; return t0.apply(this, arguments); };
   let r;
   try { r = GO0.apply(this, arguments); } finally {
    V17.toast = t0;
    try { if (ps) { P.notch = ps.notch; P.stars = ps.stars; } if (ws) { WS.notch = ws.notch; WS.stars = ws.stars; try { LS.set('winter601', WS); } catch (e) {} } V17.save && V17.save(); L.kept++; NOX = G; } catch (e) { fail('keep', e); }
   }
   return r;
  };
 } catch (e) { fail('go', e); }
 // 2) XP -> LETTY (and the simmed final line)
 const offT = () => !!(Wn.__rl_no620letty || Wn.__rl_v124gb);
 const RX = /\bXP\b/g;
 function sub(s) {
  if (typeof s !== 'string' || s.indexOf('XP') < 0) return s;
  try { if (!Wn.__rl_no620sim && NOX && typeof game !== 'undefined' && game === NOX && /\+\d+ PASS XP/.test(s)) s = s.replace(/\+\d+ PASS XP/, 'SIMMED - NO LETTY'); } catch (e) {}
  return offT() ? s : s.replace(RX, 'LETTY');
 }
 L.sub = sub;
 for (const n of ['text', 'textMini', 'textW']) {
  const F = Wn[n];
  if (typeof F === 'function') Wn[n] = function (s) { if (typeof s === 'string' && s.indexOf('XP') >= 0) { const a = Array.prototype.slice.call(arguments); a[0] = sub(s); return F.apply(this, a); } return F.apply(this, arguments); };
 }
 try { const T0 = V17.toast; if (typeof T0 === 'function') V17.toast = function (s) { if (typeof s === 'string' && s.indexOf('XP') >= 0 && !offT()) { const a = Array.prototype.slice.call(arguments); a[0] = sub(s); return T0.apply(this, a); } return T0.apply(this, arguments); }; } catch (e) {}
 // DOM (panels, popups): text nodes as they are added
 // right after the Letty icon (v40letty img.v40lic) the word is dropped: "+9 [icon] A WIN" (icon + number, as before)
 const afterIcon = n => { const p = n.previousSibling; return !!(p && p.nodeType === 1 && p.classList && p.classList.contains('v40lic')); };
 function tx(n) {
  let v = n.nodeValue;
  if (afterIcon(n)) v = v.replace(/^(\s*)(XP|LETTY)\b\s*/, ' ');
  if (v.indexOf('XP') >= 0) v = v.replace(RX, 'LETTY');
  if (v !== n.nodeValue) n.nodeValue = v;
 }
 function walk(root) {
  if (offT() || !root) return;
  try {
   if (root.nodeType === 3) { tx(root); return; }
   if (root.nodeType !== 1 || /^(SCRIPT|STYLE|INPUT|TEXTAREA)$/.test(root.tagName)) return;
   const t0 = root.textContent || ''; if (t0.indexOf('XP') < 0 && !(t0.indexOf('LETTY') >= 0 && root.querySelector && root.querySelector('img.v40lic'))) return;
   const tw = D.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
   while ((n = tw.nextNode())) tx(n);
  } catch (e) {}
 }
 function hook() {
  if (!D.body) return false;
  try { new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') walk(m.target); else for (const n of m.addedNodes) walk(n); } }).observe(D.body, { childList: true, subtree: true, characterData: true }); } catch (e) { return false; }
  walk(D.body); return true;
 }
 if (!hook()) D.addEventListener('DOMContentLoaded', hook);
})();
