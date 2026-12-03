/* v605uiend.js - Bagga Lax 1.6 B8b: END SEASON lives on the SEASON HUB (Charlie, on device).
 * Bug: END SEASON was a tiny white chip on the BOX LAX tile of the PICK A MODE screen (v604lobby B7), easy to hit by mistake
 *   and missing for the other seasons.
 * Cause: the old box lobby menu had END SEASON (v602boxmenu); when that menu went away B7 squeezed it onto the mode tile.
 * Fix: the chip is gone from the tile (v604lobby checks END605). Every season hub gets an END SEASON button under its
 *   left card, in the hub's own button style (game button(), MENU grey), with a confirm dialog in the game's RESTART style:
 *   - PRO SEASON hub (screen 'season'):  the season is archived exactly like NEW SEASON does (szArchPush2314), then cleared.
 *   - BOX SEASON hub (screen 'season', box season swapped in): v602boxmenu's own endSeason (box standings deleted).
 *   - WORLD GAMES hub (screen 'wgHub'): END WORLD GAMES, same as RESTART WORLD GAMES (archived, cleared) but back to the lobby.
 *   Franchise and online seasons are left alone (they have their own flow). College runs in its own panel (COL25) and keeps
 *   its RESTART chip on the COLLEGE tile.
 *   After YES: back to that mode's lobby. Same storage keys as before ('season', 'wg', the box season key); nothing new saved.
 * Wraps drawSeason / drawWgHub only. Kill switch: window.__rl_no605end = true (read every frame; the tile chip comes back).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.END605 || typeof Wn.drawSeason !== 'function' || typeof Wn.drawWgHub !== 'function') return;
 const LOG = { err: [], ended: [], drawn: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 200)); };
 const off = () => !!(Wn.__rl_no605end || Wn.__rl_v124gb);
 let ask = null;   // 'box' | 'pro' | 'world' while the confirm is up
 const isBox = S => !!(S && S.box602);
 const isFr = S => !!(S && S.fr458);
 function lobbyTo(p) { screen = 'menu'; try { if (Wn.LOB604) LOB604.goLobby(p); } catch (e) { fail('lobby', e); } try { panelDirty(); } catch (e) {} }
 function doEnd(k) {
  LOG.ended.push(k);
  try {
   if (k === 'box') {
    const c = Wn.confirm; Wn.confirm = () => true;   // our dialog already asked
    try { BOXMENU602.end(); } finally { Wn.confirm = c; }
    lobbyTo('box601');
   } else if (k === 'pro') {
    try { if (season && !no2314()) szArchPush2314(season); } catch (e) { fail('arch', e); }
    season = null; LS.set('season', null);
    lobbyTo('season');
   } else if (k === 'world') {
    try { if (wgame && !no2314()) wgArchPush2314(wgame); } catch (e) { fail('warch', e); }
    wgame = null; LS.set('wg', null);
    try { setHome172('season'); } catch (e) {}
    lobbyTo('world');
   }
   try { V17.toast(k === 'world' ? 'WORLD GAMES ENDED' : k === 'box' ? 'BOX SEASON ENDED' : 'SEASON ENDED', '#ffe14d'); } catch (e) {}
  } catch (e) { fail('end ' + k, e); }
 }
 function drawAsk() {
  if (!ask) return;
  hit('END605 BLOCK', 0, 0, W, H, () => {}, 'END605 BLOCK');
  const bw = 210, bh = 66, bx = Math.round(W / 2 - bw / 2), by = Math.round(H / 2 - bh / 2);
  rect(0, 0, W, H, 'rgba(0,0,0,.55)');
  rect(bx, by + 2, bw, bh, '#000'); rect(bx, by, bw, bh, '#14222b'); rect(bx, by, bw, 1, '#ffe14d');
  text(ask === 'world' ? 'END YOUR WORLD GAMES?' : ask === 'box' ? 'END YOUR BOX SEASON?' : 'END YOUR SEASON?', W / 2, by + 7, 1, '#ffe14d', 'center', '#000');
  text(ask === 'world' ? 'THIS RUN IS DELETED.' : 'THE STANDINGS ARE DELETED.', W / 2, by + 19, 1, '#cfe', 'center');
  text('CARDS, GEAR AND TROPHIES STAY.', W / 2, by + 28, 1, '#8fb3c0', 'center');
  const yb = by + 42, w2 = 74, k = ask;
  hit('END605 YES', bx + 18, yb, w2, 16, () => { ask = null; doEnd(k); }, 'END SEASON YES');
  rect(bx + 18, yb + 2, w2, 16, '#000'); rect(bx + 18, yb, w2, 16, '#ff8a7a'); text('YES, END IT', bx + 18 + w2 / 2, yb + 6, 1, '#0b1a20', 'center');
  hit('END605 NO', bx + bw - 18 - w2, yb, w2, 16, () => { ask = null; }, 'END SEASON NO');
  rect(bx + bw - 18 - w2, yb + 2, w2, 16, '#000'); rect(bx + bw - 18 - w2, yb, w2, 16, '#c9d6d9'); text('NO', bx + bw - 18 - w2 / 2, yb + 6, 1, '#0b1a20', 'center');
 }
 // under the hub's left card (card(6, 24, W*.42, 132) -> bottom 156), centred like ROSTER & STATS
 function endBtn(label, k) {
  const lw = Math.round(W * .42), cx = 6 + lw / 2, bw = Math.min(lw - 8, textW(label, 1) + 24);
  button(label, Math.round(cx - bw / 2), 160, bw, 13, () => { ask = k; }, { bg: '#c9d6d9' });
  LOG.drawn++;
 }
 const DS0 = Wn.drawSeason;
 Wn.drawSeason = function () {
  const r = DS0.apply(this, arguments);
  if (off()) { ask = null; return r; }
  try {
   if (screen !== 'season' || !season) { ask = null; return r; }
   const S = season;
   if (isBox(S)) endBtn('END SEASON', 'box');
   else if (!isFr(S) && !S.online && nextSeasonGame(S)) endBtn('END SEASON', 'pro');
   drawAsk();
  } catch (e) { fail('season', e); }
  return r;
 };
 const DW0 = Wn.drawWgHub;
 Wn.drawWgHub = function () {
  const r = DW0.apply(this, arguments);
  if (off()) { ask = null; return r; }
  try {
   if (screen !== 'wgHub' || !wgame) { ask = null; return r; }
   if (wgame.phase !== 'done' && wgNext16(wgame)) endBtn('END WORLD GAMES', 'world');
   drawAsk();
  } catch (e) { fail('wg', e); }
  return r;
 };
 Wn.END605 = { LOG: LOG, ask: k => { ask = k; }, open: () => ask };
})();
