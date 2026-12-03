/* v622bglv.js - BAGGA LAX 1.6 B22 (Friday): BAGGA BOX SERIES TROPHY = GOLDEN BOXING GLOVE
 * Ask (Charlie): the BBS trophy reused the PRO trophy model. Give it its own pixel trophy, a golden boxing glove (cuff with
 *  laces, shine pixels, small base), same 20x20 pixel style and size as the other trophies, everywhere it shows.
 * Cause: v620bbs registered trophy_bbs620 with art 'cup' (the PRO cup), and v4023bl stamps "BL" on every 'cup' icon.
 *  The season-win (final) screen badge in items17 is hard-coded to trophy_pro / trophy_online, so a box title showed the
 *  PRO cup there (when the PRO trophy was owned).
 * Fix (kill window.__rl_no622bglv, read at load):
 *  - the item draws through the UNI21X.icon hook (x489, the Turkey Bowl / Honor Medal path) as the glove; art becomes
 *    'glove622' so v4023bl never stamps it; an icon canvas cached before this file loaded is repainted in place.
 *    -> trophy shelf (box + field lobbies), trophy case / locker, COLLECT + unlock popups all use V17.icon / iconUrl.
 *  - final screen of a won box season: the UNLOCKED TROPHY badge shows the glove (same box, same spot as the PRO badge).
 *  Item id, storage keys, award rules: unchanged. Every other trophy: unchanged.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BGLV622 || Wn.__rl_no622bglv || Wn.__rl_v124gb) return;
 const TID = 'trophy_bbs620';
 const L = Wn.BGLV622 = { err: [], repaint: 0, badge: 0 };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const ART = [
  '....................',
  '......OOOOOO........',
  '.....OGHHGGGOO......',
  '....OGHHGGGGGGO.....',
  '...OGHGGGGGGGGGO....',
  '...OGHGGGGGGGGGDO...',
  '..OOOGGGGGGGGGGDO...',
  '.OGGOGGGGGGGGGGDO...',
  '.OHGGOGGGGGGGGDDO...',
  '.OGGGOGGGGGGGGDDO...',
  '..OGGGOOGGGGGDDO....',
  '...OOGGGGGGGDDDO....',
  '....OCCCwCwCCCO.....',
  '....OCCCCwCCCCO.....',
  '....OCCCwCwCCCO.....',
  '.....OOOOOOOOO......',
  '......OODDDDOO......',
  '....OOGGHHGGGGOO....',
  '....ODDDDDDDDDDO....',
  '....OOOOOOOOOOOO....'];
 const P = { O: '#2a1606', G: '#f2c230', H: '#fff2a8', D: '#b07a12', C: '#c99400', w: '#fff8e0' };
 function paint(x, sil) {
  x.clearRect(0, 0, 20, 20);
  const out = (q, r) => { const c = (ART[r] || '')[q]; return c === undefined || c === '.'; };
  ART.forEach((row, r) => { for (let q = 0; q < 20; q++) { const ch = row[q]; if (ch === '.') continue; if (ch === 'O' && !sil && (out(q - 1, r) || out(q + 1, r) || out(q, r - 1) || out(q, r + 1))) continue; /* no outer outline (like the PRO cup); inner lines stay */ x.fillStyle = sil ? '#06080c' : P[ch]; x.fillRect(q, r, 1, 1); } });
 }
 function gloveIcon(sil) { const c = document.createElement('canvas'); c.width = 20; c.height = 20; paint(c.getContext('2d'), sil); c.__bglv622 = 1; return c; }
 L.icon = gloveIcon;
 function setup() {
  try {
   if (!Wn.V17 || !V17.BY || !V17.BY[TID]) return false;
   const it = V17.BY[TID]; it.x489 = it.x489 || 1; it.art = 'glove622';
   const X = Wn.UNI21X;
   if (X && X.icon && !X.icon.__bglv622) { const i0 = X.icon; X.icon = function (it, sil) { return it && it.id === TID ? gloveIcon(sil) : i0.apply(this, arguments); }; X.icon.__bglv622 = 1; }
   // an icon cached before this file loaded (cup + BL stamp): repaint the same canvas
   for (const sil of [false, true]) { try { const c = V17.icon(TID, sil); if (c && !c.__bglv622 && c.width === 20 && c.height === 20) { paint(c.getContext('2d'), sil); c.__bglv622 = 1; L.repaint++; } } catch (e) { fail('rp', e); } }
   return true;
  } catch (e) { fail('setup', e); return false; }
 }
 if (!setup()) setTimeout(setup, 1500);
 // season-win (final) screen of a won box season: the UNLOCKED TROPHY badge shows the glove
 const R0 = Wn.render;
 if (typeof R0 === 'function') {
  Wn.render = function () {
   const r = R0.apply(this, arguments);
   try {
    if (screen === 'final' && game && game.mode === 'season' && season && season.box602 && !season.online && season.phase === 'done' && season.champ === season.team) {
     const ST = V17.ST(); if (ST && ST.trophies && ST.trophies[TID]) {
      const x = W - 72, y = 4, c = V17.icon(TID, false);
      rect(x - 2, y - 2, 64, 40, '#000'); rect(x, y, 60, 36, '#14222c'); rect(x, y, 60, 1, '#ffcc33');
      if (c) { const s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(c, x + 4, y + 4, 20, 20); g.imageSmoothingEnabled = s; }
      text('UNLOCKED', x + 27, y + 8, 1, '#7dff7a'); textMini('TROPHY', x + 40, y + 16, '#ffe14d'); textMini('LOCKER ROOM', x + 30, y + 27, '#8fe3f0');
      L.badge++;
     }
    }
   } catch (e) { fail('badge', e); }
   return r;
  };
 }
})();
