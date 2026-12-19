/* v706tut.js - BAGGA LAX 1.6.2 / 1.7 (Friday): MAIN TUTORIAL = EVERY MOVE AT THE RIGHT DISTANCE + ONE SKIP BAR FOR EVERY TUTORIAL.
 * Ask (Charlie, Dec 12): fake pass, fake shot far out, fake shot up close, BTB pass, BTB shot far out, BTB shot up close,
 *  normal shot up close and over-the-shoulder each their own step, each done only at the right distance; every move the
 *  controls support taught; every tutorial gets SKIP (this step) + SKIP ALL (whole tutorial), same small style, same spot;
 *  action steps move on by themselves (short flash), info steps one tap; the previous move done twice never clears a step.
 * Cause (v618tut / v705tut):
 *  - FAKE / BTB were one step each and done by any fake / BTB anywhere; no up-close normal shot, no over-the-shoulder, no
 *    split / roll / swim / toe drag steps (practice18 lists them); v618 PASS counted a FAKE PASS too (throwPass wrapper).
 *  - Each tutorial had its own skip buttons (SKIP STEP / SKIP TUTORIAL / END / SKIP / SKIP IN 10S), in its own spot.
 *  - v618 waits 1.1 s after a step is done.
 * Fix (add-on; v618's engine + v705's compact card reused; step list edited IN PLACE so v705's MAIN refs stay right):
 *  - MAIN = RUN, SHOOT (far), SHOT UP CLOSE, PASS, CUT, PICK, BULL, SPLIT, ROLL, SWIM, TOE DRAG, JUMP, DIVE, JUMP / DIVE SHOT,
 *    "?" SHOT, OVER THE SHOULDER, FAKE PASS, FAKE SHOT FAR, FAKE SHOT CLOSE, BTB PASS, BTB SHOT FAR, BTB SHOT CLOSE, CHECK,
 *    HIT, SWITCH, FACEOFF (info). Up close = the game's own rule: SHOT26 crease circles up (inside tapR, in front of the
 *    cage). Each move is an EVENT (time + up close or not) read from the game's own counters / calls (HUD614.ST, V507FAKE,
 *    V609 BT.fire / jumps / dives, G.ots28, doDodge, ball 'shot' / 'pass'); a step only takes events from after it started,
 *    of its own kind and distance. Wrong distance = a short GET CLOSER / BACK UP line. New rep (ball back) = carrier back on
 *    the step's spot; no ball for 3 s = the practice rep restarts (nobody gets stuck).
 *  - Done = 0.5 s green NICE! flash on the card, then the next step (no tap). Info steps: one tap (NEXT).
 *  - SKIP BAR (#sk706): SKIP + SKIP ALL, top edge, right end just left of the pause button (lobby / other screens: the same
 *    spot). For: MAIN, UI, WHAT'S NEW, BOX (v618 engine), LOBBY TOUR + SETTINGS (v705), PLAYMAKER (v705), live FACEOFF coach
 *    (v705), FOA tutorial (1.7 v638, its 10 s skip wait dropped), Mr. Bagga's drill (game.js track mrb4014). The old skip
 *    buttons are hidden (NEXT / BACK / DONE of info cards stay). SKIP ALL marks that tutorial done (each tutorial's own done
 *    flag, so it never starts by itself again; HELP replays it). Hidden while paused.
 * No item ids, storage keys, net messages or game rules changed. Offline only (tutorials never run online).
 * Kill: window.__rl_no706tut (read at load: v705 steps + buttons back). Test hook: TUT706.
 */
(function () {
 'use strict';
 const Wn = window, D = document, T = Wn.TUT618;
 if (Wn.TUT706 || !T || !T.GM || !T.TRACKS || !T.TRACKS.main) return;
 const off = () => !!(Wn.__rl_no706tut || Wn.__rl_no705new || Wn.__rl_v124gb || Wn.__rl_no618tut);
 const X = Wn.TUT706 = { err: [], log: [], ev: [] };
 if (off()) return;
 const fail = (w, e) => { try { if (X.err.length < 30) X.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); } catch (x) {} };
 const rt = () => performance.now() / 1e3;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const isPaused = () => { try { return !!paused; } catch (e) { return false; } };
 const spec = re => { try { return uiSpecs.find(u => re.test(String(u.label))) || null; } catch (e) { return null; } };
 const ctr = r => r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null;
 const GM = T.GM, SH = () => Wn.SHOT26, V9 = () => Wn.V609 || {}, H14 = () => Wn.HUD614 && HUD614.ST || {};
 const cam = () => { try { return Math.round(camX); } catch (e) { return 0; } };
 const goal = () => { try { return { x: GX - cam(), y: CY }; } catch (e) { return { x: W * .8, y: H / 2 }; } };
 const btn = k => { const lab = { jump: /^JUMP$/, btb: /^BTB$/, fake: /^FAKE$/ }[k]; const s = lab && spec(lab); if (s) return s; try { return HUD614.btns && HUD614.btns[k] || null; } catch (e) { return null; } };
 function mate() { const G = G0(), c = G && G.carrier; if (!G || !c) return null; let b = null, bd = 1e9; for (const p of G.players || []) { if (p.team !== 'O' || p === c || p.gk || p.far) continue; const sx = p.x - cam(); if (sx < 10 || sx > W - 60 || p.y < 34 || p.y > H - 14) continue; const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < bd) { bd = d; b = p; } } return b ? { x: b.x - cam(), y: b.y - 4 } : null; }
 // a teammate in the RIGHT half (cut / pick / pass gestures start there; the left half is the run thumb), off the button column
 function mateR() { const G = G0(), c = G && G.carrier; if (!G || !c) return null; let colX = W - 60; try { const b = btn('btb') || btn('fake'); if (b) colX = b.x - 8; } catch (e) {} let b = null, bd = 1e9, a = null, ad = 1e9; for (const p of G.players || []) { if (p.team !== 'O' || p === c || p.gk || p.far) continue; const sx = p.x - cam(); if (sx < 10 || sx > colX || p.y < 40 || p.y > H - 30) continue; const d = Math.hypot(p.x - c.x, p.y - c.y); if (sx >= W / 2 + 6) { if (d < bd) { bd = d; b = p; } } else if (d < ad) { ad = d; a = p; } } const m = b || a; return m ? { x: m.x - cam(), y: m.y - 4 } : mate(); }
 const carO = () => { const G = G0(), c = G && G.carrier; return c && c.team === 'O' && G.ball && G.ball.state === 'held' ? c : null; };
 // up close = the game's own rule (SHOT26: crease circles up = inside tapR, in front of the cage)
 const nearOf = c => { try { if (!c) return false; const s = SH(); if (s && s.CFG) return Math.hypot(GX - c.x, CY - c.y) <= s.CFG.tapR && c.x < GX; } catch (e) {} return false; };

 /* ---------------- move events (game's own counters / calls) ---------------- */
 const EV = X.ev;
 const rec = (k, near) => { EV.push({ k: k, t: rt(), near: near == null ? null : !!near }); if (EV.length > 80) EV.shift(); };
 const recent = (k, s) => EV.some(e => e.k === k && rt() - e.t <= s);
 const wrapG = (n, f) => { try { const o = Wn[n]; if (typeof o !== 'function' || o.__t706) return; const w = function () { const r = o.apply(this, arguments); try { f(r, arguments); } catch (e) {} return r; }; w.__t706 = 1; Wn[n] = w; } catch (e) { fail('wrap ' + n, e); } };
 wrapG('doDodge', (r, a) => { if (r && T.on) rec('dodge:' + a[0]); });
 wrapG('startCut181', () => { if (T.on) rec('cut'); });
 wrapG('callPick', () => { if (T.on) rec('pick'); });
 const RS6 = Wn.releaseShot; if (typeof RS6 === 'function' && !RS6.__t706) { Wn.releaseShot = function () { try { const c = carO(), J = V9().J; if (T.on && c && J && J.on) X.air = rt(); } catch (e) {} return RS6.apply(this, arguments); }; Wn.releaseShot.__t706 = 1; }   // released in the air = jump / dive shot
 let P = null, lastC = null, lastNear = false, lastState = '', lastFire = null, noBallT = 0, heldGapT = 0, lastStateNotHeld = '';
 function nums() {
  const h = H14(), v = V9(), st = v.ST || {}; let bull = 0, vf = 0; try { bull = BTN617.bull.st.n | 0; } catch (e) {} try { vf = V507FAKE.ST.fakes | 0; } catch (e) {}
  const G = G0(); return { fakeShot: h.fakeShot | 0, btbShot: h.btbShot | 0, fakePass: h.fakePass | 0, btbPass: h.btbPass | 0, qm: h.qm | 0, vf: vf, jumps: st.jumps | 0, dives: st.dives | 0, bull: bull, ots: G && G.ots28 | 0 };
 }
 function watch() {
  const G = G0();
  if (!T.on || !G) { P = null; return; }
  const n = nums(), c = carO();
  if (P) {
   const nr = lastNear;
   if (n.fakeShot > P.fakeShot) rec('fake', nr);
   if (n.vf > P.vf) rec('fake', true);
   if (n.fakePass > P.fakePass) rec('fpass');
   if (n.btbPass > P.btbPass) rec('bpass');
   if (n.qm > P.qm) rec('qm');
   if (n.jumps > P.jumps) rec('jump');
   if (n.dives > P.dives) rec('dive');
   if (n.bull > P.bull) rec('bull');
   if (n.ots > P.ots) rec('ots', true);
  }
  P = n;
  let F = null; try { F = V9().BT && V9().BT.fire; } catch (e) {}
  if (F && F !== lastFire) rec('btb', F.c ? nearOf(F.c) : lastNear);
  lastFire = F;
  const b = G.ball, s = b ? b.state : '';
  if (s !== lastState) {
   if (s === 'shot' && lastC && lastC.team === 'O') {
    const sh = b.shooter || lastC;
    if (!(sh && sh.team === 'D')) {
     const ots = recent('ots', .4) || sh && sh.shot20 && sh.shot20.type === 'ots';
     if (recent('btb', 1) || recent('qm', 1.2) || ots) { /* its own event */ }
     else if (V9().J && V9().J.on || rt() - (X.air || 0) < 1.5 || recent('jump', 1.6) && !recent('fake', 3)) rec('jshot');
     else if (recent('fake', 3)) rec('fshot', lastNear);
     else rec('shot', lastNear);
    }
   }
   if (s === 'pass' && lastC && lastC.team === 'O' && !recent('bpass', 1.2)) rec('pass');
   lastState = s;
  }
  if (c) { lastC = c; lastNear = nearOf(c); }
  else if (s !== 'shot' && s !== 'pass') lastC = null;
 }

 /* ---------------- MAIN step list ---------------- */
 const since = (k, near) => { const t0 = Math.max(T.t0 || 0, X.t0 || 0); return EV.some(e => e.k === k && e.t >= t0 && (near == null || e.near === near)); };
 const wrong = (k, near) => { const t0 = Math.max(T.t0 || 0, X.t0 || 0); return EV.some(e => e.k === k && e.t >= t0 && e.near === !near); };
 const tapJ = () => ctr(btn('jump')), FAR = [-95, 0], CLOSE = [-22, 7];
 const aS = (k, o) => { GM[k] = Object.assign({ side: 'O' }, o); };
 aS('shoot', { t: 'SHOOT', s: 'TOUCH THE CAGE, PULL YOUR THUMB BACK (FARTHER = HARDER), LET GO.', goal: 'SHOOT FROM OUT HERE', spot: FAR, far: 'shot', g: () => [{ k: 'pull', a: goal, v: [-38, 6] }], done: () => since('shot', false) });
 aS('shotc', { t: 'SHOT UP CLOSE', s: 'RIGHT AT THE CREASE: TAP A CIRCLE ON THE CAGE = SHOT.', goal: 'SHOOT FROM IN CLOSE', spot: CLOSE, close: 'shot', g: () => [{ k: 'tap', a: () => { const q = goal(); return { x: q.x - 4, y: q.y - 9 }; } }], done: () => since('shot', true) });
 aS('tpass', Object.assign({}, GM.tpass, { side: 'O', g: () => [{ k: 'tap', a: mateR }], done: () => since('pass') }));
 aS('cut', Object.assign({}, GM.cut, { side: 'O', g: () => [{ k: 'drag', a: mateR, v: [24, -16] }], done: () => since('cut') }));
 aS('pick', Object.assign({}, GM.pick, { side: 'O', g: () => [{ k: 'hold', a: mateR }], done: () => since('pick') }));
 aS('bull', Object.assign({}, GM.bull, { side: 'O', done: () => since('bull') }));
 const swipe = (v) => () => [{ k: 'drag', a: () => { const g = goal(); return { x: Math.min(g.x - 40, W * .62), y: H * .55 }; }, v: v }];
 aS('split', { t: 'SPLIT DODGE', s: 'WITH THE BALL: SWIPE STRAIGHT ON THE RIGHT SIDE = SPLIT THAT WAY.', goal: 'ONE SPLIT', spot: [-110, 0], g: swipe([0, -30]), done: () => since('dodge:split') });
 aS('roll', { t: 'ROLL DODGE', s: 'RUN, THEN DRAW A C WITH THE LEFT STICK = ROLL.', goal: 'ONE ROLL', spot: [-120, 0], g: () => [{ k: 'drag', a: () => ({ x: W * .2, y: H * .6 }), v: [26, -22] }], done: () => since('dodge:roll') });
 aS('swim', { t: 'SWIM MOVE', s: 'WITH THE BALL: DRAW A BACKWARDS C ON THE RIGHT SIDE = SWIM PAST HIM.', goal: 'ONE SWIM', spot: [-110, 0], g: swipe([-22, 26]), done: () => since('dodge:swim') });
 aS('toe', { t: 'TOE DRAG', s: 'WITH THE BALL: DRAW A C ON THE RIGHT SIDE = TOE DRAG PAST HIM.', goal: 'ONE TOE DRAG', spot: [-110, 0], g: swipe([22, 26]), done: () => since('dodge:toe') });
 aS('jump', Object.assign({}, GM.jump, { side: 'O', done: () => since('jump') }));
 aS('dive', Object.assign({}, GM.dive, { side: 'O', done: () => since('dive') && since('jump') }));   // a fresh jump in this step: a 2nd JUMP tap left over from the JUMP step is not a dive
 aS('jshot', Object.assign({}, GM.jshot, { side: 'O', done: () => since('jshot') && since('jump') }));
 aS('qm', Object.assign({}, GM.qm, { side: 'O', done: () => since('qm') }));
 aS('ots', { t: 'OVER THE SHOULDER', s: 'CARRY IT UP FROM X TO GLE (BESIDE THE CAGE), TOUCH THE GOAL + PULL BACK = SHOOT.', goal: 'ONE OVER-THE-SHOULDER', spot: [14, 46], g: () => [{ k: 'drag', a: () => ({ x: W * .2, y: H * .6 }), v: [-30, 0], seq: 0 }, { k: 'pull', a: goal, v: [-30, 14], seq: 1 }], done: () => since('ots') });
 aS('fpass', Object.assign({}, GM.fpass, { side: 'O', g: () => [{ k: 'tap', a: () => ctr(btn('fake')), seq: 0 }, { k: 'tap', a: mateR, seq: 1 }], done: () => since('fpass') }));
 aS('fakef', { t: 'FAKE SHOT FAR', s: 'FAR OUT: PRESS ON FAKE + PULL BACK = FAKE SHOT. THE GOALIE BITES, THEN HE SHOOTS.', goal: 'FAKE SHOT FROM OUT HERE', spot: FAR, far: 'fake', g: () => [{ k: 'pull', a: () => ctr(btn('fake')), v: [-36, 6] }], tgt: () => btn('fake'), done: () => since('fake', false) });
 aS('fakec', { t: 'FAKE SHOT CLOSE', s: 'CLOSE IN: TAP FAKE, THEN A CIRCLE. THE GOALIE BITES - SHOOT THE OTHER SIDE.', goal: 'ONE FAKE IN CLOSE', spot: CLOSE, close: 'fake', g: () => [{ k: 'tap', a: () => ctr(btn('fake')), seq: 0 }, { k: 'tap', a: () => { const q = goal(); return { x: q.x - 2, y: q.y - 9 }; }, seq: 1 }], tgt: () => btn('fake'), done: () => since('fake', true) });
 aS('bpass', Object.assign({}, GM.bpass, { side: 'O', g: () => [{ k: 'tap', a: () => ctr(btn('btb')), seq: 0 }, { k: 'tap', a: mateR, seq: 1 }], done: () => since('bpass') }));
 aS('btbf', { t: 'BTB SHOT FAR', s: 'FAR OUT: PRESS ON BTB + PULL BACK = BTB SHOT.', goal: 'BTB SHOT FROM OUT HERE', spot: FAR, far: 'btb', g: () => [{ k: 'pull', a: () => ctr(btn('btb')), v: [-36, 6] }], tgt: () => btn('btb'), done: () => since('btb', false) });
 aS('btbc', { t: 'BTB SHOT CLOSE', s: 'CLOSE IN: TAP BTB, THEN A CIRCLE.', goal: 'ONE BTB IN CLOSE', spot: CLOSE, close: 'btb', g: () => [{ k: 'tap', a: () => ctr(btn('btb')), seq: 0 }, { k: 'tap', a: () => { const q = goal(); return { x: q.x - 2, y: q.y - 9 }; }, seq: 1 }], tgt: () => btn('btb'), done: () => since('btb', true) });
 GM.dive.g = GM.dive.g || (() => [{ k: 'dtap', a: tapJ }]);
 // wrong distance: one short line instead of the goal
 for (const k of ['shoot', 'shotc', 'fakef', 'fakec', 'btbf', 'btbc']) {
  const o = GM[k], g0 = o.goal, kind = o.far || o.close, near = !!o.close;
  Object.defineProperty(o, 'goal', { enumerable: true, configurable: true, get: () => { const c = carO(), bad = c ? nearOf(c) !== near : wrong(kind, near) && !since(kind, near); return bad ? (near ? 'GET CLOSER - INSIDE THE CIRCLES' : 'BACK UP - PAST THE CIRCLES') : g0; } });
 }
 // 1.7 SCOOP (v707scoop.js, loads after this file): one step after PICK, added once it is there
 aS('scoop', { t: 'SCOOP', s: 'BALL ON THE GROUND: RUN TO IT + TAP SCOOP (HOLD = STAY DOWN). ONLY DOWN PICKS IT UP.', goal: 'SCOOP IT UP', spot: [-100, 0],
  g: () => { const r = Wn.SCOOP707 && SCOOP707.btn; return r ? [{ k: 'tap', a: () => ctr(SCOOP707.btn) }] : []; }, tgt: () => Wn.SCOOP707 && SCOOP707.btn || null,
  done: () => { const S = Wn.SCOOP707; return !!(S && S.gotMe && S.got > (X.got0 || 0)); } });
 const NEW = ['G:move', 'G:shoot', 'G:shotc', 'G:tpass', 'G:cut', 'G:pick', 'G:bull', 'G:split', 'G:roll', 'G:swim', 'G:toe', 'G:jump', 'G:dive', 'G:jshot', 'G:qm', 'G:ots',
  'G:fpass', 'G:fakef', 'G:fakec', 'G:bpass', 'G:btbf', 'G:btbc', 'G:check', 'G:hit', 'G:sw', 'G:fo'];
 const M = T.TRACKS.main; M.splice(0, M.length, ...NEW);   // in place: v705's MAIN (same array) stays right
 X.MAIN = M;

 /* ---------------- per frame: step start, 0.5 s flash, new rep, stuck guard ---------------- */
 let key = '', flashI = -1;
 const cd = () => D.querySelector('#t618 .cd');
 const st6 = D.createElement('style'); st6.id = 'sk706css';
 st6.textContent = '#sk706{position:fixed;z-index:9105;display:none;gap:3px;pointer-events:auto;touch-action:manipulation;font:bold 9px/1 "Courier New",ui-monospace,monospace;text-transform:uppercase}' +
  '#sk706 button{font:inherit;color:#0b1a20;border:1px solid #0b1a20;border-radius:0;box-shadow:0 1px 0 #000;padding:0 6px;min-height:20px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;white-space:nowrap}' +
  '#sk706 [data-k="s"]{background:#ffe14d}#sk706 [data-k="a"]{background:#ff8a7a}' +
  // old skip buttons off (info NEXT / BACK / DONE stay)
  'html.sk706 #t618 .cd [data-a="skip"],html.sk706 #t618 .cd.act706 [data-a="next"],html.sk706 #lt705 [data-l="skip"],html.sk706 #pm705 [data-p="skip"],html.sk706 #x638tut .sa,html.sk706 #x638tut .sk,html.sk706 #x638tut .w{display:none!important}' +
  '#t618 .cd,#fo705{background:#0f1c24!important}' +   // solid: the HUD text (FREE PLAY ...) no longer shows through (Jonny, Dec 15)
  '#t618 .cd.ok706{box-shadow:0 0 0 2px #7dff7a,0 3px 0 #000!important;border-top-color:#7dff7a!important}#t618 .cd.ok706 .h{color:#7dff7a!important}';
 D.head.appendChild(st6);
 function frame() {
  const G = G0(), k = T.on ? T.on + ':' + T.i : '';
  if (k !== key) { key = k; X.t0 = rt(); flashI = -1; noBallT = 0; heldGapT = 0; X.pop = 0; try { X.gt0 = G ? G.t : 0; X.got0 = Wn.SCOOP707 ? SCOOP707.got : 0; } catch (e) {} }
  if (Wn.SCOOP707 && !T.on && !M.includes('G:scoop')) { const i = M.indexOf('G:pick'); if (i >= 0) M.splice(i + 1, 0, 'G:scoop'); }
  const id = T.on && (T.TRACKS[T.on] || [])[T.i] || '', st = id[0] === 'G' ? GM[id.slice(2)] : null, el = cd();
  if (el) el.classList.toggle('act706', !!(st && !st.info));
  if (T.on === 'main' || T.on === 'nw') {
   // done -> flash 0.5 s -> next (v618 waits 1.1 s)
   if (T.doneAt && el) { if (flashI !== T.i) { flashI = T.i; el.classList.add('ok706'); } if (rt() - T.doneAt >= .5) { el.classList.remove('ok706'); T.act('next'); } }
   else if (el && flashI < 0) el.classList.remove('ok706');
   // O steps: a new rep (ball back after a shot / loss) = carrier back on the step's spot; no ball for 3 s = rep restarts
   if (st && st.side === 'O' && G && G.practice && G.practice.t618 && !T.doneAt) {
    const c = carO(), s = G.ball ? G.ball.state : '';
    if (c) { if (heldGapT && rt() - heldGapT > .5 && lastStateNotHeld !== 'pass') T.placed = false; heldGapT = 0; noBallT = 0; lastStateNotHeld = ''; }
    else { if (!heldGapT) heldGapT = rt(); lastStateNotHeld = s === 'held' ? lastStateNotHeld : s; if (s !== 'shot' && s !== 'pass') { if (!noBallT) noBallT = rt(); if (rt() - noBallT > (id === 'G:scoop' ? 7 : 3)) { noBallT = 0; try { PRAC18.setup(); X.log.push('rep reset ' + id); } catch (e) { fail('reset', e); } } } else noBallT = 0; }
   }
   // SCOOP step: the ball goes to the ground in front of him (again after each pick-up / reset)
   if (id === 'G:scoop' && G && G.practice && G.practice.t618 && !T.doneAt) { const c = carO(); if (c && T.placed && rt() - X.t0 > .8 && (!X.pop || rt() - X.pop > 1.2)) { X.pop = rt(); try { popLoose(c.x + BX + 6, c.y + 1, 10, 0, 'drop'); G.ball.z = 0; G.ball.vz = 0; } catch (e) { fail('pop', e); } } }
   // the goal line follows the wrong-distance hint
   if (st && (st.far || st.close) && el) { const g = st.goal; if (X.lastGoal !== g) { X.lastGoal = g; el.dataset.ob705 = ''; } }
  }
 }

 /* ---------------- SKIP BAR: one spot, every tutorial ---------------- */
 const bar = D.createElement('div'); bar.id = 'sk706';
 bar.innerHTML = '<button type="button" data-k="s">SKIP</button><button type="button" data-k="a">SKIP ALL</button>';
 D.body.appendChild(bar);
 ['pointerdown', 'touchstart', 'mousedown', 'pointerup', 'touchend'].forEach(t => bar.addEventListener(t, e => e.stopPropagation(), { passive: true }));
 bar.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const b = e.target.closest('[data-k]'); if (!b) return; try { SFX.tap && SFX.tap(); } catch (x) {} const c = active(); if (!c) return; X.log.push((b.dataset.k === 's' ? 'skip ' : 'skip all ') + c.id); try { (b.dataset.k === 's' ? c.skip : c.all)(); } catch (x) { fail('bar ' + c.id, x); } });
 const T5 = () => Wn.TUT705 || {};
 const fake = (root, attr, v) => { if (!root) return false; const b = D.createElement('button'); b.type = 'button'; b.setAttribute(attr, v); b.style.display = 'none'; root.appendChild(b); try { b.click(); } finally { b.remove(); } return true; };
 const foEl = () => { const e = D.getElementById('fo705'); return e && e.style.display !== 'none' && e.getClientRects().length && /YOUR FIRST ONE/.test(e.textContent) ? e : null; };
 function foDone() { try { const o = OB705.S; o.fo = 1; o.foWant = 0; OB705.save(); } catch (e) {} const e = D.getElementById('fo705'); if (e) e.style.display = 'none'; }
 function active() {
  if (T.on) return { id: 't618:' + T.on, skip: () => T.act('next'), all: () => { if (T.on === 'main' && T.i >= T.TRACKS.main.length - 1) { try { OB705.S.fo = 1; OB705.save(); } catch (e) {} } T.act('skip'); try { paused = false; } catch (e) {} } };
  const LT = T5().LT; if (LT && LT.on) return { id: 'lobby', skip: () => { const b = LT.el && LT.el.querySelector('[data-l="next"]'); if (b) b.click(); }, all: () => T5().ltEnd(false) };
  const PM = T5().PM; if (PM && PM.on) return { id: 'playmaker', skip: () => fake(PM.el, 'data-p', 'next'), all: () => fake(PM.el, 'data-p', 'skip') };
  const F = Wn.FOATUT638 && FOATUT638.T; if (F && F.on && F.el) return { id: 'foa', skip: () => { F.t0 = Math.min(F.t0, performance.now() - 11000); const last = F.el.querySelector('[data-a="fin"]'); fake(F.el, 'data-a', last ? 'fin' : 'step'); }, all: () => { F.t0 = Math.min(F.t0, performance.now() - 11000); fake(F.el, 'data-a', 'all'); } };
  if (foEl()) return { id: 'faceoff', skip: foDone, all: foDone };
  const G = G0(), Tt = G && G.tutorial; if (Tt && !Tt.complete && SCR() !== 'menu') return { id: 'drill', skip: drillEnd, all: drillEnd };
  return null;
 }
 function drillEnd() { try { const G = G0(); if (G && G.tutorial) G.tutorial.complete = true; game = null; paused = false; screen = 'menu'; shootP = null; stick = null; } catch (e) { fail('drill', e); } }
 let pzX = null;
 const dyn = D.createElement('style'); dyn.id = 'sk706w'; D.head.appendChild(dyn);
 function place() {
  const c = !off() && !D.hidden && active();
  D.documentElement.classList.toggle('sk706', !off());
  if (!c || isPaused() || SCR() === 'pause') { bar.style.display = 'none'; X.barOn = null; if (dyn.textContent) dyn.textContent = ''; return; }
  const u = D.getElementById('ui') || D.getElementById('game'); if (!u) return;
  const R = u.getBoundingClientRect(), k = R.width / W, ky = R.height / H;
  const pz = spec(/^PAUSE$/); if (pz && G0()) pzX = pz.x;
  const px = pzX != null ? pzX : W * .62;
  bar.style.display = 'flex';
  const bw = bar.offsetWidth || 110, bh = bar.offsetHeight || 20;
  let left = Math.round(R.left + px * k - 3 - bw), top = Math.max(Math.round(R.top + 2 * ky), 2);
  // a highlighted target of a lobby step under the bar: the bar sits just under it (only then)
  try { const rs = [...D.querySelectorAll('#lt705 .rg, #t618 .rg')].filter(r => r.style.display !== 'none' && r.offsetParent !== null).map(r => r.getBoundingClientRect()); for (const r of rs) if (r.left < left + bw && r.right > left && r.top < top + bh && r.bottom > top) top = Math.max(top, Math.round(r.bottom + 3)); } catch (e) {}
  bar.style.left = left + 'px'; bar.style.top = top + 'px';
  X.barOn = c.id; X.bar = { left: left, top: top, w: bw, h: bh };
  // the game card (top strip) ends before the bar
  const el = cd(); let wc = '';
  // a card under the bar keeps its width; its title row leaves room for the bar (the text runs full width below it)
  if (el && T.on && el.offsetParent !== null) { const r = el.getBoundingClientRect(); if (r.top < top + bh && r.left < left + bw && r.right > left) wc = 'html.sk706 #t618 .cd .h{padding-right:' + Math.max(0, Math.round(r.right - left) + 3) + 'px!important;min-height:' + Math.max(0, Math.round(top + bh - r.top) - 2) + 'px!important;box-sizing:border-box}'; }
  if (dyn.textContent !== wc) dyn.textContent = wc;
  const fo = foEl(); if (fo) { const r = fo.getBoundingClientRect(), h = fo.firstElementChild; if (h && r.right > left && r.left < left) { h.style.paddingRight = Math.round(r.right - left + 3) + 'px'; h.style.minHeight = Math.max(0, Math.round(top + bh - r.top) - 2) + 'px'; } }
 }
 function loop() { try { watch(); } catch (e) { fail('watch', e); } try { frame(); } catch (e) { fail('frame', e); } try { place(); } catch (e) { fail('place', e); } requestAnimationFrame(loop); }
 requestAnimationFrame(loop);
 // new player skipped the MAIN tutorial (SKIP ALL, or SKIP on its offer): one more menu line once the 'SKIPPED' line is gone
 let mainWas = !!(T.S && T.S.main), packT = 0;
 setInterval(() => {
  try {
   if (off()) return;
   const m = !!(T.S && T.S.main), S5 = Wn.OB705 && OB705.S || {};
   if (m && !mainWas && !T.on && Wn.OB705 && OB705.isNew && OB705.isNew() && (S5.g | 0) < 1 && !(Wn.TUT705 && TUT705.LT && TUT705.LT.on)) packT = rt() + 2.4;
   mainWas = m;
   if (packT && rt() > packT) { packT = 0; if (SCR() === 'menu' && !G0() && (S5.g | 0) < 1) { try { menuMsg = { s: 'FREE PACKS AFTER YOUR FIRST GAME', t: 2.6 }; X.log.push('packs line'); } catch (e) {} } }
  } catch (e) { fail('packs', e); }
 }, 200);
 X.active = () => { const c = active(); return c && c.id; };
 X.mateR = mateR;
})();
