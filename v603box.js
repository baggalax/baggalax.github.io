// ===== BAGGA LAX v603box.js - 1.6 B6: BOX LOBBY HERO STICK SHAFT =====
// Bug (Charlie, device, box lobby, Buffalo, BASIC helmet, default stick): the stick head floats at the right of the helmet
//   with only a short black line under it; no shaft runs down to the glove.
// Cause: the box front frames (bx_lobby0/1 + the cage flip frames, built from bx_d8S_idle_R) carry the small in-game stick:
//   4 shaft cells between the head and the glove. v590stick puts the big new head on that shaft end, which covers most of it,
//   so what is left is 1-2 dark cells plus their outline - a black stub, no shaft. Our earlier harness shots used the
//   field hero layout and never zoomed the box hero at device scale (874x402 x3), so it looked fine.
// Fix: the box FRONT frames get a full shaft like the field hero: the shaft column continues past the glove down to the
//   knees (behind the glove, in front of nothing else). Patched once at load, before the lobby bakes them.
// Kill switch: window.__rl_no603shaft (set before load).
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__box603 || Wn.__rl_no603shaft || typeof RL12 === 'undefined' || !RL12.FR) return;
 const LOG = Wn.__box603 = { frames: [], err: null };
 function longShaft(name) {
  const f = RL12.FR[name]; if (!f || !f[3] || f.__s603) return;
  const R = f[3].map(r => r.split(''));
  let col = -1, last = -1;
  R.forEach((r, y) => r.forEach((ch, x) => { if (ch === 'X') { if (col < 0 || x === col) { col = x; last = y; } } }));
  if (col < 0) return;
  const stop = R.length - 4;                                       // down to the knees (the shoe rows stay clear)
  let n = 0;
  // 1 cell further out (when that column is free): one clear column between the shoulder / helmet outline and the shaft,
  // so the outline round the shaft no longer merges with them into a black block; the glove reaches over to hold it
  const nc = col + 1, free = nc < R[0].length && R.every((r, y) => y > stop || /[.XMmn]/.test(r[nc]));
  if (free) {
   for (let y = 0; y <= last; y++) if (R[y][col] === 'X') { R[y][col] = '.'; R[y][nc] = 'X'; }
   for (let y = last + 1; y <= stop; y++) { const ch = R[y][col]; if (ch === 'G' || ch === 'g') { R[y][nc] = ch; } else if (/[GgT]/.test(R[y][col - 1] || '') && ch === '.' && y <= last + 2) { R[y][col] = R[y][col - 1]; R[y][nc] = R[y][col - 1]; } }
   col = nc;
  }
  for (let y = last + 1; y <= stop; y++) { if (R[y][col] === '.') { R[y][col] = 'X'; n++; } }
  if (!n) return;
  R.forEach((r, y) => { f[3][y] = r.join(''); }); f.__s603 = 1; LOG.frames.push(name + ':' + n);   // in place: v590stick indexes this same rows array
 }
 try { for (const n of [ 'bx_lobby0', 'bx_lobby1', 'bx_lobby_cg1', 'bx_lobby_cg2', 'bx_lobby_cg3' ]) longShaft(n); } catch (e) { LOG.err = String(e && e.message || e); }
})();

// ===== 1.6 B6: BOX GEAR - NOTHING A BOX PLAYER CAN'T WEAR CAN BE PICKED, AND OLD SAVES ARE CLEANED =====
// Bug (Charlie): a LEATHER helmet could be put on a box player; then it said it wasn't on and the slot was stuck.
// Cause: B5 (v602boxgear) only hid banned items from the DOM pickers and dropped them when gear is READ. The lobby gear tray
//   is drawn on the canvas, so the tiles still showed and equip() stored the helmet. Reading then hid it (no TAKE OFF), while
//   the stored copy still counted as "in use" - stuck.
// Fix: items17 canEquip() refuses banned items for box ids (the tray only lists items canEquip allows, auto-best asks it
//   too, so they never show and are never picked). Here: once at load (and again when the box lobby opens) every stored
//   equip set (season, quick, world, team, card stores) of a box player drops banned items -> the default look comes back
//   and the item is free in the inventory again.
// Kill switch: window.__rl_no603bxg.
(function () {
 'use strict';
 const Wn = window;
 const LOG = Wn.__bxg603 = { cleaned: [], runs: 0, err: null };
 const isBox = pid => /^BX[A-Z]{3}-\d+$/.test(String(pid || ''));
 function sweep() {
  if (Wn.__rl_no603bxg || !Wn.V17 || !V17.ST || !Wn.BOXGEAR602) return false;
  const S = V17.ST(); if (!S) return false;
  LOG.runs++;
  let n = 0;
  const stores = [ S.equip, S.mequip, S.wequip ].concat(Object.values(S.tequip || {}));
  try { if (Wn.V28 && V28.st && V28.st().c28) stores.push(V28.st().c28); } catch (e) {}
  for (const st of stores) {
   if (!st || typeof st !== 'object') continue;
   for (const pid in st) {
    if (!isBox(pid) || !st[pid] || typeof st[pid] !== 'object') continue;
    for (const k of Object.keys(st[pid])) {
     if (BOXGEAR602.banned(pid, k, st[pid][k])) { LOG.cleaned.push(pid + ':' + k + ':' + st[pid][k]); delete st[pid][k]; n++; }
    }
   }
  }
  if (n) try { V17.save(); } catch (e) {}
  return true;
 }
 let tries = 0;
 const iv = setInterval(() => { try { if (sweep() || ++tries > 40) clearInterval(iv); } catch (e) { LOG.err = String(e && e.message || e); clearInterval(iv); } }, 250);
 try { if (Wn.BOX601 && BOX601.openLobby) { const O = BOX601.openLobby; BOX601.openLobby = function () { try { sweep(); } catch (e) {} return O.apply(this, arguments); }; } } catch (e) {}
 Wn.__bxg603.sweep = sweep;
})();
