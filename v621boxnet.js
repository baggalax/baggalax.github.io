/* v621boxnet.js - BAGGA LAX 1.6 B19 (Friday): BOX GOALS HAVE RED FRAMES (kill __rl_no621boxnet)
 * Ask (Charlie): box lacrosse nets/goal frames red (pipes + frame, like real box goals); mesh unchanged; field unchanged.
 * Cause: game.js drawGoal paints every goal frame '#ff7a1a' (orange) - field and the box rink (v601rink calls the same
 *  drawGoal with CREASE set to 0 for its smaller net).
 * Fix: around drawGoal only, when it draws a BOX goal (a box game, or v601rink's rink draw = CREASE 0 at the call), the
 *  frame colour '#ff7a1a' is swapped for box red '#d8262b' in line / rect for that one call. Mesh, crease, ripple, field
 *  goals, sizes: unchanged. Same draw everywhere the rink is drawn (games, replays / clips, box tutorial, previews).
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXNET621 || typeof Wn.drawGoal !== 'function') return;
 const OR = '#ff7a1a', RED = '#d8262b';
 const L = Wn.BOXNET621 = { n: 0 };
 const DG0 = Wn.drawGoal;
 Wn.drawGoal = function () {
  let box = false;
  try { box = !(Wn.__rl_no621boxnet || Wn.__rl_v124gb) && ((typeof CREASE !== 'undefined' && CREASE === 0) || (typeof game !== 'undefined' && !!game && !!game.box601)); } catch (e) {}
  if (!box) return DG0.apply(this, arguments);
  const LN = Wn.line, RC = Wn.rect;
  Wn.line = function () { if (arguments[arguments.length - 1] === OR) { const a = Array.prototype.slice.call(arguments); a[a.length - 1] = RED; return LN.apply(this, a); } return LN.apply(this, arguments); };
  Wn.rect = function (x, y, w, h, c) { if (c === OR) return RC.call(this, x, y, w, h, RED); return RC.apply(this, arguments); };
  L.n++;
  try { return DG0.apply(this, arguments); } finally { Wn.line = LN; Wn.rect = RC; }
 };
})();
