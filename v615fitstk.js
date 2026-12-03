/* v615fitstk.js - BAGGA LAX 1.6 B13 (Friday): ONE STICK PER BOX PLAYER WITH A SPECIAL KIT (UGLY SWEATER / WHALE / CROWN).
 * Bug (Charlie, iPhone, box practice): box players carried TWO sticks (two heads: one by the face, one up the side).
 * Cause: those players wore the UGLY SWEATER (any v445 "fit" kit does the same: WHALE, CROWN). A fit kit is baked from the
 *  padded frame '<frame>__w45'. For a carrier the bake is made WITHOUT the frame's stick (nostick), because the game draws
 *  his real stick by hand (drawHandStick). But v590stick re-draws a crisp stick head on every baked canvas it can match to a
 *  frame; the padded __w45 bake is tagged with its frame, so it matched the frame's stick rows and painted the frame's
 *  stick head back on: hand stick + ghost head = 2 sticks. Box frames hold their stick in the frame (field cradle frames do
 *  not), so only box players showed it. Plain team kits use a different bake that never matched.
 * Fix: a no-stick __w45 bake is marked "own head" (v590stick's existing __oh73 flag: draw no extra head), so v590 adds no
 *  head to it. Exactly one stick (the hand-drawn one) in every frame / direction, carrier + off-ball, user + CPU, games +
 *  practice. Field and plain kits: unchanged.
 * Kill switch: window.__rl_no615fitstk. No ids, storage keys or net messages changed.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.FITSTK615) return;
 const LOG = Wn.FITSTK615 = { marked: 0, err: 0 };
 let tries = 0;
 (function hook() {
  if (!Wn.V17 || typeof V17.bakeGear !== 'function') { if (++tries < 40) setTimeout(hook, 250); return; }
  if (V17.bakeGear.__fs615) return;
  const B0 = V17.bakeGear;
  const B1 = function (name, kit, flip, skin, gr, gray, o) {
   const c = B0.apply(this, arguments);
   try { if (!Wn.__rl_no615fitstk && c && typeof c === 'object' && o && o.nostick && /__w45$/.test(String(name)) && !c.__oh73) { c.__oh73 = 1; LOG.marked++; } } catch (e) { LOG.err++; }
   return c;
  };
  for (const k in B0) try { B1[k] = B0[k]; } catch (e) {}
  B1.__fs615 = 1;
  V17.bakeGear = B1;
 })();
})();
