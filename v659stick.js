/* v659stick.js - BAGGA LAX 1.6.2 / 1.7 HOTFIX (Friday): A PLAYER IS ALWAYS DRAWN WITH HIS OWN STICK.
 * Bug (Charlie, repeat): his FOGO with the CYCLONE equipped was drawn in game with the RED GLOW stick his teammates carry.
 * Cause: the in-play stick colours travel in one global, window.__v17sc (set to V17.handStickCols(p) for the player being
 *  drawn, read by game.js drawHandStick, v442anim's stick rig, v590 stick heads, v609lit, v565, v631). It is not tied to the
 *  player: any draw that reads it while it still holds another player's colours (a draw path that sets it and never clears
 *  it, or one that draws a second player inside the first one's draw) paints that player's stick on him. The gear itself is
 *  right (game.g17.gear[pid] = his own loadout; bake caches are keyed by the item ids).
 * Fix (kill window.__rl_no659stick, read live): window.__v17sc is now bound to the player it was made for (window.__v17p at
 *  the moment it is set). Read while a DIFFERENT player is being drawn, it is re-resolved for that player from his own
 *  loadout (V17.handStickCols(p)) - never another player's. Telemetry: STICK659 { fixed, reads }.
 * No ids, storage keys or net messages change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.STICK659) return;
 const L = Wn.STICK659 = { fixed: 0, reads: 0, err: [] };
 const off = () => !!(Wn.__rl_no659stick || Wn.__rl_v124gb);
 let val = Wn.__v17sc, owner = Wn.__v17p || null;
 const own = p => { try { return Wn.V17 && typeof game !== 'undefined' && game && game.g17 && p ? V17.handStickCols(p) : null; } catch (e) { return null; } };
 try {
  Object.defineProperty(Wn, '__v17sc', {
   configurable: true, enumerable: true,
   get() {
    L.reads++;
    if (off()) return val;
    const p = Wn.__v17p || null;
    if (val && p && owner && p !== owner) { L.fixed++; val = own(p); owner = p; }   // stale: another player's colours
    return val;
   },
   set(v) { val = v; owner = v ? (Wn.__v17p || null) : null; }
  });
 } catch (e) { if (L.err.length < 5) L.err.push(String(e && e.message || e)); }
})();
