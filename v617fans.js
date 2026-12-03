/* v617fans.js - BAGGA LAX 1.6 B15 (Friday): FANS IN THE STRIP BEHIND THE FIELD'S BUTTON COLUMN (kill __rl_no617fans)
 * Ask (Charlie): on the field the strip behind the right-side buttons was black. Cause: game.js drawStadium paints the world
 *  past the end line (x FL .. FL + 120) plain '#0f141c'; v612fieldcam now shows that strip at the attack end.
 * Fix: field games only (not Box Lax: its rink has v601's side stands; not the tutorial), right after drawStadium (world
 *  coordinates, so it scrolls with the camera like the stands): the same crowd art as the box stands (2 x 2 fans on dark tiers,
 *  rails every 8 px), home team colours mixed with the away team's, a light idle bob (a few fans at a time) and the whole
 *  crowd jumps when the game's crowd is up (game.crowd, same as the stands). Only the visible part is drawn.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FANS617 || typeof Wn.drawStadium !== 'function') return;
 const L = Wn.FANS617 = { n: 0, err: 0 };
 const off = () => !!(Wn.__rl_no617fans || Wn.__rl_v124gb);
 const D0 = Wn.drawStadium;
 Wn.drawStadium = function () {
  const r = D0.apply(this, arguments);
  try {
   const G = typeof game !== 'undefined' ? game : null;
   if (off() || !G || G.box601 || G.tutorial || !G.players) return r;
   let ru = 0; try { ru = Wn.RL473 && RL473.on ? +RL473.ru || 0 : 0; } catch (e) {}
   const x0 = FL + 2, x1 = Math.min(FL + 120, Math.ceil(camX + W + ru + 4));
   if (x1 <= x0) return r;
   let ht = null, at = null; try { ht = homeTeam(); } catch (e) {} try { at = T(G.userHome ? G.opp : G.user); } catch (e) {}
   const c1 = ht ? accent(ht) : '#ff4f5e', c2 = ht && ht.c2 ? ht.c2 : '#ffffff', a1 = at ? accent(at) : '#2c6bd8';
   const pal = [c1, c2, '#ffffff', '#f0c090', c1, '#c48a5a', a1, '#d9d9d9', c1, '#8a5a3a', c2];
   const t = G.t || 0, jump = G.crowd > 0;
   rect(x0 - 2, 17, x1 - x0 + 2, H - 17, '#141922');
   rect(x0 - 2, 17, 1, H - 17, 'rgba(70,82,96,.9)');   // the rail between the field and the stands
   for (let y = 19; y < H - 2; y += 4) for (let x = x0 + 1; x < x1 - 1; x += 3) {
    const h = ((x * 7 + y * 13) >>> 0), k = h % pal.length;
    const bob = jump ? (Math.floor(t * 10 + x + y) % 2) : (Math.floor(t * 1.7 + (h % 97) / 9) % 9 === 0 ? 1 : 0);
    rect(x, y - bob, 2, 2, pal[k]); px(x, y + 2 - bob, '#0c0f14');
   }
   for (let y = 22; y < H; y += 8) rect(x0 - 1, y, x1 - x0 + 1, 1, 'rgba(70,82,96,.9)');
   rect(x0 - 1, 17, x1 - x0 + 1, H - 17, 'rgba(4,10,34,.28)');
   L.n++;
  } catch (e) { L.err++; }
  return r;
 };
})();

/* v617fans.js part 2 - B15 #10: BOX GOALIE SNAPS (kill __rl_no617gk)
 * Bug (Charlie): the goalie "teleports" after passes / clears over the midline. Measured (q15/gk.js, per-object jump log,
 *  90k frames field + 57k box): field 0 goalie jumps; box 26 jumps of 5-7 px in ONE frame (user + CPU goalie) while a pass,
 *  a shot or a clear is in the air. Cause: v602boxatk holdShot walks the goalie up to 6 px per call, twice a frame (before
 *  and after the game step), and v601 / v608's pipe band pulls him back; v609box's own guard only catches jumps over 6 px.
 * Fix: box only, live / defense / cpu frames with no screen change: after the frame each goalie moves at most 3.5 px from
 *  where he was (the rest comes over the next frames), also on the frame a save / goal BANNER starts (the save walk landed
 *  there: 6 px pops). Faceoffs, restarts and the field: untouched. */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.GK617 || typeof Wn.step !== 'function') return;
 const L = Wn.GK617 = { capped: 0 };
 const MAX = 3.5, PLAY = { live: 1, defense: 1, cpu: 1 };
 const S0 = Wn.step;
 Wn.step = function () {
  let G = null, s0 = '', pre = null;
  try { G = game; s0 = screen; if (!Wn.__rl_no617gk && G && G.box601 && PLAY[s0] && G.players) { pre = []; for (const p of G.players) if (p.gk || p.pos === 'G' || p.team === 'G' || p.team === 'G2') pre.push([p, p.x, p.y]); } } catch (e) { pre = null; }
  const r = S0.apply(this, arguments);
  try {
   if (pre && game === G && (screen === s0 || screen === 'banner')) for (const [p, x, y] of pre) {
    const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy);
    if (d > MAX && d < 40) { const k = MAX / d; p.x = x + dx * k; p.y = y + dy * k; L.capped++; }
   }
  } catch (e) {}
  return r;
 };
})();

/* v617fans.js part 3 - B15: FIELD GOALIE LOBBY STICK READ AS TWO PIECES (kill __rl_no617gkstk, set before load)
 * Bug (Charlie, lobby hero: CHE goalie, UGLY SWEATER, GOOD STICK goalie stick): "a huge goalie head floats beside his head,
 *  not in his glove, and a separate short taped shaft stub sits by his right foot".
 * Cause (frame dump, q15/fr.js): the stick IS one piece: head beside the helmet, shaft (letter X = the stick's dark 2nd colour,
 *  #2a2e33 on the GOOD STICK) down past the glove to the floor, tape at the butt. On the big lobby hero the 1-cell dark shaft
 *  sits on the dark locker room / navy kit, so only the white head and the bright tape showed. Same for every kit (none,
 *  sweater, whale, crown) and every stick with a dark shaft.
 * Fix (frame data, once, lobby_goalie only = lobby / locker / GET READY heroes; in-game and box frames untouched): the shaft
 *  gets a 1-cell rim in the stick head's colour (letter M) on its outer side, from under the head to the floor, so it reads
 *  as one stick from the head, past the glove, to the tape. Colours still come from the equipped stick. */
(function () {
 'use strict';
 const Wn = window;
 // B17 REVERTED (Charlie: "stop changing things that are already perfect, the sticks are all wrong now"): the rim drew a
 // separate bright shaft (head colour) from the glove to the floor on every lobby_goalie-frame hero (box glow stick etc.).
 // Lobby sticks are back to B14. Off by default; window.__rl_on617gkstk = true brings the B15 rim back for testing only.
 if (Wn.GKS617 || Wn.__rl_no617gkstk || !Wn.__rl_on617gkstk || typeof Wn.lobbyMakeFrames !== 'function') return;
 const L = Wn.GKS617 = { done: 0 };
 const seen = new WeakSet();
 function patch() {
  try {
   const f = RL12.FR.lobby_goalie; if (!f || seen.has(f)) return; seen.add(f);
   const rows = f[3].map(r => r.split(''));
   let hb = -1; rows.forEach((r, y) => { if (r.some(c => c === 'M' || c === 'm' || c === 'n')) hb = y; });
   if (hb < 0) return;
   for (let y = hb + 1; y < rows.length; y++) { const r = rows[y]; for (let x = r.length - 2; x >= 0; x--) if (r[x] === 'X' && r[x + 1] === '.') { r[x + 1] = 'M'; L.done++; break; } }
   f[3] = rows.map(r => r.join(''));
   try { if (typeof lobbyBakes !== 'undefined' && lobbyBakes.clear) lobbyBakes.clear(); } catch (e) {}
  } catch (e) {}
 }
 const M0 = Wn.lobbyMakeFrames;
 Wn.lobbyMakeFrames = function () { const r = M0.apply(this, arguments); patch(); return r; };
})();
