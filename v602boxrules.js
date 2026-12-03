/* v602boxrules.js - BAGGA LAX 1.6 B5: BOX LAX BUG SWEEP + NLL RULES (box games only; field games untouched).
 * BUG 1 - players run in from the END LINES. Cause (reproduced headless, 3/3 runs): when a box team is short a man,
 *   v440md adds one back at the top boards; then v505clear (a 1.3 FIELD fix) moves every restored player OFF SCREEN behind
 *   his own end so he can run on unseen. The box rink is fully on screen, so 'behind his end' = past the end boards
 *   (x 393 on a 346 rink); the corner arc then pushed him to the end line (x 341, y 40) and he ran up the floor from there.
 *   Fix: in box a restored player is a LINE CHANGE: he steps on through his own BENCH DOOR (bottom boards) and runs to his spot.
 * BUG 2 - players FREEZE at MIDLINE. Cause: the field offside rules (4 back + 3 up = 7 men) still ran in box. With 5
 *   skaters they can never be met, so aiOnside() snapped a man to MIDX +- 1 every frame (and ruleCheck() kept firing the
 *   'too many over' transition). Fix: no offside counts in box (ruleCounts reads 'legal'), over37 / onside28 off in box.
 * NLL RULES (researched: NLL / box rulebooks):
 *  - FACEOFF: only the two faceoff men inside the centre circle; the wings are not on field wing lines any more, every
 *    other runner sets up outside the circle (2 back, 2 on the flanks), released on the whistle.
 *  - Line changes on the fly through the bench doors (above), no midline offside (above).
 *  - Penalties: minors 2 min / majors 5 min in the penalty box (v601boxplay clock); the banner said '30 SEC MAN-DOWN'
 *    (field text) - box says '2 MIN MAN-DOWN'.
 *  - Out of play: possession goes to the other team (box has no 'closest player' rule): a box OUT OF BOUNDS that the
 *    field logic gave to the team that put it out is flipped.
 *  - PACE (Charlie): box is played slower on purpose. Settled half-floor play (walking it up in the offensive half, cuts,
 *    off-ball movement in a set O or D) moves at BOX_SPEED = 0.85 (one constant below; __rl_box602spd overrides it).
 *    FULL speed (1.0) while: dodging (whole burst), in transition (the ball not yet in the offensive half after a change
 *    of possession / clear), and for defenders getting back in the hole (still on the wrong side of centre). The factor
 *    eases over 0.2 s, so nobody snaps. A pace factor on movement only: ratings, cards and stats are untouched.
 *    Ball + pass speeds unchanged.
 * Kill switch: window.__rl_no602bx = true (__rl_no602spd = speed only). No ids, storage keys or net messages touched (box is offline only).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXRULES602) return;
 const off = () => !!(Wn.__rl_no602bx || Wn.__rl_v124gb);
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const on = G => !off() && !!(G && G.box601) && !G.online;
 const BOX_SPEED = 1;   // B5: box player movement x this (tune here). 1.6 B29 (Charlie: too slow): normal speed, was 0.85
 const LOG = { err: 0, lastErr: null, door: 0, fo: 0, pen: 0, oob: 0, rc: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v602bx', w, e); } catch (x) {} };

 /* ---- BUG 2: no offside in box ---- */
 try {
  const RC0 = Wn.ruleCounts;
  if (typeof RC0 === 'function') Wn.ruleCounts = function () {
   if (on(G0())) { LOG.rc++; return { U: { back: 9, up: 9, n: 5 }, C: { back: 9, up: 9, n: 5 } }; }
   return RC0.apply(this, arguments);
  };
  for (const fn of ['over37', 'onside28']) {
   const f0 = Wn[fn];
   if (typeof f0 === 'function') Wn[fn] = function () { if (on(G0())) return; return f0.apply(this, arguments); };
  }
 } catch (e) { fail('offside', e); }

 /* ---- BUG 1: restored players come on through the bench door ---- */
 const seen = new WeakSet();
 function door(team) { const u = team === 'O' || team === 'U'; let bx; try { bx = benchX(u ? 'u' : 'o'); } catch (e) { bx = u ? MIDX - 100 : MIDX + 16; } return [bx + 38, FB - 3]; }
 function lineChange(G, before) {
  const L = Wn.V440MD && V440MD.LOG;
  if (!L || !L.restored) return;
  const fresh = [];
  for (let i = L.restored.length - 1; i >= 0; i--) { const rc = L.restored[i]; if (seen.has(rc)) break; seen.add(rc); fresh.push(rc); }
  if (!before) return;
  for (const rc of fresh) {
   const p = G.players.find(q => !before.has(q) && q.pl && String(q.pl.id) === String(rc.id));
   if (!p) continue;
   const d = door(p.team);
   p.x = d[0]; p.y = d[1]; p.kb = null; if (p.h7v) p.h7v = 0;
   p.box602door = G.t; LOG.door++;
  }
 }

 /* ---- faceoff: two men in the circle, everybody else outside it ---- */
 function foSet(G) {
  const R = 11 * 1.7 + 4;                                   // centre circle radius (v601rink) + a step
  const wl = typeof FO131 !== 'undefined' ? FO131.wingL : MIDX - 26, wr = typeof FO131 !== 'undefined' ? FO131.wingR : MIDX + 26;
  const spots = {
   O: [[Math.max(wl, MIDX - 26), CY - 28], [Math.max(wl, MIDX - 26), CY + 30], [MIDX - 54, CY + 4], [MIDX + 8, CY + 44]],
   D: [[Math.min(wr, MIDX + 26), CY - 28], [Math.min(wr, MIDX + 26), CY + 30], [MIDX + 54, CY + 4], [MIDX - 8, CY + 56]]
  };
  for (const tm of ['O', 'D']) {
   const sk = G.players.filter(p => p.team === tm && (p.role === 'wing' || p.role === 'box2')).sort((a, b) => (a.role === 'wing' ? 0 : 1) - (b.role === 'wing' ? 0 : 1) || a.y - b.y);
   sk.forEach((p, i) => {
    const s = spots[tm][i]; if (!s) return;
    p.x = s[0]; p.y = s[1];
    if (Math.hypot(p.x - MIDX, p.y - CY) < R) p.y = CY + (p.y < CY ? -R : R);
    if (p.role === 'wing') p.wy = p.y;                       // the field wing clamp now holds the box spot
    if (p.tx != null) { p.tx = p.x; p.ty = p.y; }
    p.home = [p.x, p.y]; p.box602fo = [p.x, p.y];
   });
  }
  LOG.fo++;
 }
 try {
  const SF0 = Wn.startFaceoff;
  if (typeof SF0 === 'function') Wn.startFaceoff = function () {
   const r = SF0.apply(this, arguments);
   try { const G = G0(); if (on(G) && Array.isArray(G.players)) foSet(G); } catch (e) { fail('fo', e); }
   return r;
  };
  // the field faceoff keeps the wings on their wing lines while it waits for the whistle: hold the box spots instead
  const UF0 = Wn.updateFaceoff;
  if (typeof UF0 === 'function') Wn.updateFaceoff = function () {
   const G = G0(), box = on(G);
   const r = UF0.apply(this, arguments);
   try {
    const F = G && G.fo;
    // 1.6 B9b: while the B9 no-teleport guard runs (v609box E), the wings are held by it (they stay where they stood,
    // outside the circle); pinning them to these spots too made the two fight every frame (a 23 px jitter). Kill __rl_no609b9bfo
    const g609 = !!(Wn.BOX609 && !Wn.__rl_no609box && !Wn.__rl_no609boxmove && !Wn.__rl_no609b9bfo && !Wn.__rl_v124gb);
    if (box && !g609 && screen === 'faceoff' && F && (F.phase === 'form' || F.phase === 'ready' || F.phase === 'set'))
     for (const p of G.players) if (p.box602fo && p.team === 'D') { p.x = p.box602fo[0]; p.y = p.box602fo[1]; }   // CPU wings stay outside the circle
   } catch (e) { fail('foHold', e); }
   return r;
  };
 } catch (e) { fail('wrapFO', e); }

 /* ---- banner texts + out of play ---- */
 try {
  const EP0 = Wn.endPossession;
  if (typeof EP0 === 'function') Wn.endPossession = function (kind, txt, sub) {
   const G = G0();
   if (on(G)) {
    if (typeof sub === 'string' && /30 SEC MAN-DOWN/.test(sub)) { sub = sub.replace('30 SEC MAN-DOWN', '2 MIN MAN-DOWN'); LOG.pen++; }
    if (txt === 'OUT OF BOUNDS' && kind === 'ours') { kind = 'turnover'; sub = 'OUT OF PLAY - THEIR BALL'; LOG.oob++; }
    return EP0.call(this, kind, txt, sub);
   }
   return EP0.apply(this, arguments);
  };
 } catch (e) { fail('ep', e); }

 /* ---- penalties scaled to the quarter (NLL quarter 15 min): minor 2 min, major 5 min; label + scaled timer ---- */
 const r5 = x => Math.max(2, Math.round(x * 2) / 2);
 function penLen(G, realMin) { const q = +(G.qlen || 90); return Math.max(4, r5(q * realMin * 60 / 900)); }
 try {
  const SP0 = Wn.startPenalty;
  if (typeof SP0 === 'function') Wn.startPenalty = function () {
   const r = SP0.apply(this, arguments);
   try {
    const G = G0();
    if (r && on(G) && G.pen && !Wn.__rl_no602pen) {
     const major = !!(G.pen.nr || G.pen.type === 'p3' || G.pen.f29 || G.pen.box602major);
     const m = major ? 5 : 2;
     G.pen.left = penLen(G, m); G.pen.len599 = G.pen.left; G.pen.lab602 = m + ' MIN'; G.pen.nr = major; LOG.pen++;
    }
   } catch (e) { fail('pen', e); }
   return r;
  };
  const DPB0 = Wn.drawPenaltyBox;
  if (typeof DPB0 === 'function') Wn.drawPenaltyBox = function () {
   const G = G0();
   if (!on(G) || !G.pen || !G.pen.lab602) return DPB0.apply(this, arguments);
   const tx = Wn.text;
   Wn.text = function (str, x, y, sz, col) { if (str === 'BOX') { return tx.call(this, G.pen.lab602, x - 8, y, sz, '#cfe'); } return tx.apply(this, arguments); };
   try { return DPB0.apply(this, arguments); } finally { Wn.text = tx; }
  };
 } catch (e) { fail('wrapPen', e); }

 /* ---- box wording: POWER PLAY / SHORT HANDED (canvas text + the in-game HTML panels) ---- */
 const WORD = s => s.replace(/MAN[- ]UP/g, 'POWER PLAY').replace(/MAN[- ]DOWN/g, 'SHORT HANDED').replace(/Man[- ]up/g, 'Power play').replace(/Man[- ]down/g, 'Short handed');
 const boxWords = () => { const G = G0(); return on(G) && !Wn.__rl_no602pp; };
 try {
  const TX0 = Wn.text;
  if (typeof TX0 === 'function') Wn.text = function (s) {
   if (typeof s === 'string' && s.indexOf('MAN') >= 0 && boxWords()) { const a = Array.prototype.slice.call(arguments); a[0] = WORD(s); return TX0.apply(this, a); }
   return TX0.apply(this, arguments);
  };
  const fixDom = () => {
   try {
    if (!boxWords()) return;
    const root = document.getElementById('panel'); if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (/MAN[- ]?(UP|DOWN)|Man[- ](up|down)/.test(n.nodeValue)) n.nodeValue = WORD(n.nodeValue);
   } catch (e) {}
  };
  setInterval(fixDom, 250);
  Wn.BOXWORD602 = WORD;
  const PT0 = Wn.drawPenTag;   // the HUD chip sizes itself from the field words: draw it with the box words + the real penalty
  if (typeof PT0 === 'function') Wn.drawPenTag = function () {
   const G = G0();
   if (!boxWords() || !G || !G.pen || screen === 'final' || screen === 'pregame') return PT0.apply(this, arguments);
   const up = G.pen.side === 'C', s = (up ? 'POWER PLAY ' : 'SHORT HANDED ') + (G.pen.lab602 ? G.pen.lab602 + ' ' : '') + fmtClock(G.pen.left);
   const w = textW(s) + 8, x = W - w - 3, y = 19;
   rect(x, y, w, 10, up ? 'rgba(255,225,77,.9)' : 'rgba(255,90,74,.9)');
   Wn.__noWord602 = 1; try { text(s, x + 4, y + 3, 1, '#0b1a20'); } finally { Wn.__noWord602 = 0; }
  };
 } catch (e) { fail('words', e); }

 /* ---- outermost step hook ---- */
 try {
  const S0 = Wn.step;
  Wn.step = function (dt) {
   const G = G0(), box = on(G);
   let before = null, pos = null;
   try {
    if (box && G.players) {
     before = new Set(G.players);
     if (!Wn.__rl_no602spd && (screen === 'live' || screen === 'defense')) { pos = new Map(); for (const p of G.players.concat(G.gk2 ? [G.gk2] : [], G.goalie ? [G.goalie] : [])) pos.set(p, [p.x, p.y]); }
    }
   } catch (e) {}
   const r = S0.apply(this, arguments);
   try {
    if (pos && G0() === G && (screen === 'live' || screen === 'defense')) {
     const kS = +(Wn.__rl_box602spd || BOX_SPEED), b = G.ball, holder = b && b.state === 'held' ? (G.carrier || G.dcar) : null;
     const live = screen === 'live', ax = live ? GX : DGX;                    // the goal the ball team attacks
     const inO = x => ax > MIDX ? x > MIDX + 2 : x < MIDX - 2;
     const settled = !!holder && inO(holder.x) && !G.clearing && !G.cpuClear && !(b && b.state === 'clear');
     const offTeam = p => live ? (p.team === 'O' || p.team === 'G2') : (p.team === 'D' || p.team === 'G');
     const ease = Math.min(1, (dt || 1 / 60) / .2);
     for (const [p, q] of pos) {
      let tgt = kS;
      if (!settled || p.dodgeA || (p === holder && G.dodge)) tgt = 1;
      else if (!offTeam(p) && !(p.gk || p.team === 'G' || p.team === 'G2') && inO(p.x) === false && (ax > MIDX ? p.x < MIDX : p.x > MIDX)) tgt = 1;   // defender still back on the far side: getting back
      p.pace602 = p.pace602 == null ? tgt : p.pace602 + (tgt - p.pace602) * ease;
      const k = p.pace602;
      const dx = p.x - q[0], dy = p.y - q[1], d = Math.hypot(dx, dy);
      if (d <= 0 || d > 8 || k >= .999) continue;     // a set / line change / sub teleport stays exact
      p.x = q[0] + dx * k; p.y = q[1] + dy * k;
      if (p === holder && b) { b.x -= dx * (1 - k); b.y -= dy * (1 - k); }
     }
     LOG.spd = (LOG.spd || 0) + 1;
    }
   } catch (e) { fail('spd', e); }
   try {
    if (box && G0() === G && G.players) {
     lineChange(G, before);
     if (G.banner && typeof G.banner.sub === 'string' && G.banner.sub.indexOf('30 SEC MAN-DOWN') >= 0) G.banner.sub = G.banner.sub.replace('30 SEC MAN-DOWN', '2 MIN MAN-DOWN');
    } else { const L = Wn.V440MD && V440MD.LOG; if (L && L.restored) for (const rc of L.restored) seen.add(rc); }
   } catch (e) { fail('step', e); }
   return r;
  };
 } catch (e) { fail('wrapStep', e); }

 Wn.BOXRULES602 = { LOG: LOG, door: door, on: () => !off() };
})();
