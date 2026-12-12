/* v638lob.js - BAGGA LAX 1.7: the players sitting in the lobby lockers wear the same uniform as the player in front.
 * Bug (Charlie, Dec 6): with a full-body uniform on (FOA region kit, THE WHALE / THE CROWN ... any kit with a fit45 look),
 *  the front player was drawn in it but the 4 sitters behind him were drawn in the plain team colours (white / red).
 * Fix: a sitter frame (bench_idle0) baked for such a kit goes through the same fit painter as the front player (V445.bakeFit),
 *  then is cut back to the plain frame's size so the sitter's row layout is unchanged.
 * Kill: window.__rl_no638lob (live).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.LOB638 || typeof Wn.lobbyBake !== 'function' || typeof RL12 === 'undefined') return;
 const L = Wn.LOB638 = { made: 0, err: [] };
 const off = () => !!(Wn.__rl_no638lob || Wn.__rl_v124gb);
 const C = new Map();
 const LB0 = Wn.lobbyBake;
 Wn.lobbyBake = function (name, kit, skin, gray, flip) {
  try {
   // the sitters are handed the plain team kit: the front player's own kit (with its fit) is the one to match
   if (!off() && !gray && name === 'bench_idle0' && !Wn.__v17hp && kit && !kit.fit45 && typeof screen !== 'undefined' && screen === 'menu') {
    try { const tid = typeof lobbyState === 'function' ? lobbyState().tid : (typeof lobbyTeam === 'function' ? lobbyTeam() : null); const hk = Wn.UNI21 && UNI21.on() ? UNI21.heroKit(0, tid) : null; if (hk && hk.fit45) kit = hk; } catch (e) {}
   }
   if (!off() && !gray && name === 'bench_idle0' && !Wn.__v17hp && kit && kit.fit45 && Wn.V445 && V445.bakeFit && RL12.FR[name]) {
    const f = RL12.FR[name], w = f[3][0].length, h = f[3].length;
    const key = kit.fit45 + '|' + kit.jersey + kit.trim + kit.helm + (kit.shorts || '') + '|' + (skin | 0) + (flip ? 'f' : '') + (RL12.uniKey ? RL12.uniKey(kit) : '');
    let c = C.get(key);
    if (!c) {
      const b = V445.bakeFit(name, kit, !!flip, skin | 0, {}, false, true);
      if (b) {
       const pad = b.pad17 || 0;
       c = D.createElement('canvas'); c.width = w; c.height = h;
       c.getContext('2d').drawImage(b, 2 + pad, 4 + pad, w, h, 0, 0, w, h);
       C.set(key, c); L.made++;
       if (C.size > 60) C.delete(C.keys().next().value);
      }
    }
    if (c) return c;
   }
  } catch (e) { if (L.err.length < 10) L.err.push(String(e && e.message || e).slice(0, 140)); }
  return LB0.apply(this, arguments);
 };
})();
