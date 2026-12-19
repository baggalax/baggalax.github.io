/* v705tut.js - BAGGA LAX 1.6.2 / 1.7 (Friday): TUTORIALS REWORK (main, lobby tour + settings, box, faceoff coach).
 * Bug (playtest): 14-card UI tour at launch covering its targets; 17-step main tutorial that never taught the faceoff;
 *  JUMP never completed; on the defence steps CHECK / SWITCH vanished (empty rings) and the field froze; the step card
 *  covered the top third of the field and the hint hand.
 * Cause (v618tut.js):
 *  - JUMP done = HUD614.ST.taps.jump, but the JUMP button is handled by v609shots (startJump) which never counts that tap.
 *  - Defence practice (drill 'free'): the CPU shoots at once (G.dDecide), the ball goes to YOUR clear ('clear' state) and
 *    the free drill never resets, so HUD614.mode() = null (no CHECK / SWITCH, rings on empty boxes) and nothing moves.
 *  - Game cards sit under the score bar across the field, ~35% of its height.
 * Fix (add-on; v618's engine and step objects are reused through TUT618.GM / TRACKS):
 *  - MAIN (everyone, also HELP > MAIN): controls only, one short step each with a GOAL line: run, shoot, pass, cut, pick,
 *    bull, jump, dive, jump/dive shot, BTB shot, fake shot, "?" shot, fake pass, BTB pass, check, hit, switch, FACEOFF.
 *    JUMP = V609 jump / dive / jump-shot counters; DIVE, JUMP SHOT, CUT, PICK have their own counters (startCut181,
 *    callPick, releaseShot in the air). Defence steps hold the CPU carrier (dDecide, like the old tutorial did) and reset
 *    the rep when he has no ball, and put your defender next to him: CHECK / SWITCH are always up.
 *  - Game + box cards: compact, in the top strip between the team plate and the pause button (no field, no player, no
 *    pause), buttons SKIP (step) / END.
 *  - FACEOFF: the last main step; a brand-new player then goes straight to QUICK GAME and gets a live faceoff coach on his
 *    first faceoff. The faceoff text comes from ONE place: FO705.DATA (per bundle) + FO705.pick(). When faceoffs change,
 *    edit / add an entry there (or set FO705.DATA.custom = { form:..., ready:..., set:..., go:..., done:... }) - nothing
 *    else needs to change.
 *  - New players: no UI tour at launch (straight to the MAIN offer). After the FIRST game: a short LOBBY TOUR (one line
 *    per button / tab) + SETTINGS (controls, button layout). HELP > UI replays it for them; old saves keep the old UI tour.
 *  - BOX: first box game (v627 rule): 5 short cards, controls only (wall pass, moving pick, fake first, buttons).
 * Kill switches: __rl_no705tut (this file), master __rl_no705new. Test hook TUT705 / FO705.
 */
(function () {
 'use strict';
 const Wn = window, D = document, T = Wn.TUT618;
 if (Wn.TUT705 || !T || !T.GM || !T.TRACKS || !T.S) return;
 const off = () => !!(Wn.__rl_no705tut || Wn.__rl_no705new || Wn.__rl_v124gb || Wn.__rl_no618tut);
 const X = Wn.TUT705 = { err: [], log: [], busy: () => false };
 if (off()) return;
 const fail = (w, e) => { try { if (X.err.length < 30) X.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); } catch (x) {} };
 const OB = () => Wn.OB705 && OB705.S || {};
 const isNew = () => !!(Wn.OB705 && OB705.isNew && OB705.isNew());
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const rt = () => performance.now() / 1e3;
 const stageIdle = () => { try { const st = D.getElementById('stage'); if (st && st.offsetParent !== null && (st.innerText || '').trim()) return false; if (Wn.V17 && V17.modal && V17.modal()) return false; return SCR() === 'menu'; } catch (e) { return false; } };
 const spec = re => { try { return uiSpecs.find(u => re.test(String(u.label))) || null; } catch (e) { return null; } };
 const specs = re => { try { return uiSpecs.filter(u => re.test(String(u.label))); } catch (e) { return []; } };
 const ctr = r => r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null;
 const union = L => { L = L.filter(Boolean); if (!L.length) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const r of L) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); } return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
 const press = re => { const s = spec(re); if (!s) return false; try { s.fn(); return true; } catch (e) { return false; } };
 const GM = T.GM, S6 = T.S;

 /* ---------------- counters ---------------- */
 const C = X.C = { cut: 0, pick: 0, jshot: 0 };
 const V9 = () => Wn.V609 || {};
 const wrapG = (n, f) => { try { const o = Wn[n]; if (typeof o !== 'function' || o.__t705) return; const w = function () { try { f.apply(this, arguments); } catch (e) {} return o.apply(this, arguments); }; w.__t705 = 1; Wn[n] = w; } catch (e) { fail('wrap ' + n, e); } };
 wrapG('startCut181', () => { if (T.on) C.cut++; });
 wrapG('callPick', () => { if (T.on) C.pick++; });
 wrapG('releaseShot', () => { try { if (T.on && V9().J && V9().J.on) C.jshot++; } catch (e) {} });
 function snap() { const st = V9().ST || {}; return { j: (st.jumps | 0) + (st.dives | 0), d: st.dives | 0, cut: C.cut, pick: C.pick, jshot: C.jshot }; }
 let base = snap(), baseKey = '';
 const grew = k => (snap()[k] | 0) - (base[k] | 0) >= 1;
 const btn = k => { const lab = { jump: /^JUMP$/, check: /^(CHECK|HIT)$/, switch: /^SWITCH$/, btb: /^BTB$/, fake: /^FAKE$/, bull: /^BULL$/ }[k]; const s = lab && spec(lab); if (s) return s; try { return HUD614.btns && HUD614.btns[k] || null; } catch (e) { return null; } };
 const cam = () => { try { return Math.round(camX); } catch (e) { return 0; } };
 const goal = () => { try { return { x: GX - cam(), y: CY }; } catch (e) { return { x: W * .8, y: H / 2 }; } };
 function mate() { const G = G0(), c = G && G.carrier; if (!G || !c) return null; let b = null, bd = 1e9; for (const p of G.players || []) { if (p.team !== 'O' || p === c || p.gk || p.far) continue; const sx = p.x - cam(); if (sx < 10 || sx > W - 60 || p.y < 34 || p.y > H - 14) continue; const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < bd) { bd = d; b = p; } } return b ? { x: b.x - cam(), y: b.y - 4 } : null; }

 /* ---------------- MAIN: texts, fixes, new steps ---------------- */
 const set = (k, o) => { GM[k] = Object.assign({}, GM[k] || {}, o); };
 set('move', { t: 'RUN', s: 'LEFT THUMB DOWN ANYWHERE ON THE LEFT, DRAG = RUN.', goal: 'RUN A FEW STEPS' });
 set('shoot', { t: 'SHOOT', s: 'TOUCH THE CAGE, PULL YOUR THUMB BACK (FARTHER = HARDER), LET GO.', goal: 'TAKE A SHOT' });
 set('tpass', { t: 'PASS', s: 'TAP A TEAMMATE = PASS TO HIM.', goal: 'MAKE A PASS' });
 GM.cut = { side: 'O', t: 'CUT', s: 'PUT YOUR THUMB ON A TEAMMATE AND SWIPE = HE CUTS THAT WAY TO GET OPEN.', goal: 'MAKE A TEAMMATE CUT', spot: [-120, 0], g: () => [{ k: 'drag', a: mate, v: [24, -16] }], done: () => grew('cut') };
 GM.pick = { side: 'O', t: 'PICK', s: 'HOLD YOUR THUMB ON A TEAMMATE = HE COMES OVER AND SETS A PICK. RUN OFF IT.', goal: 'CALL A PICK', spot: [-120, 0], g: () => [{ k: 'hold', a: mate }], done: () => grew('pick') };
 set('bull', { t: 'BULL DODGE', s: 'HOLD BULL: HE LOWERS HIS SHOULDER AND RUNS THROUGH HIS MAN.', goal: 'ONE BULL DODGE' });
 set('jump', { t: 'JUMP', s: 'TAP JUMP = HE JUMPS.', goal: 'JUMP ONCE', done: () => grew('j') || (V9().J && V9().J.on) });
 GM.dive = { side: 'O', t: 'DIVE', s: 'TAP JUMP, THEN TAP JUMP AGAIN WHILE HE IS UP = DIVE (WHERE HIS STICK POINTS).', goal: 'ONE DIVE', spot: [-60, 10], g: () => [{ k: 'dtap', a: () => ctr(btn('jump')) }], tgt: () => btn('jump'), done: () => grew('d') };
 GM.jshot = { side: 'O', t: 'JUMP / DIVE SHOT', s: 'JUMP (OR DIVE), THEN PULL BACK ON THE CAGE WHILE HE IS IN THE AIR.', goal: 'SHOOT IN THE AIR', spot: [-70, 0], g: () => [{ k: 'tap', a: () => ctr(btn('jump')), seq: 0 }, { k: 'pull', a: goal, v: [-34, 6], seq: 1 }], tgt: () => btn('jump'), done: () => grew('jshot') };
 set('btb', { t: 'BTB SHOT', s: 'BEHIND THE BACK. CLOSE IN: TAP BTB, PULL BACK ON THE CAGE. FAR OUT (PAST THE DOTTED ARC): PRESS BTB + PULL BACK.', goal: 'ONE BTB SHOT' });
 set('fake', { t: 'FAKE SHOT', s: 'CLOSE IN: TAP FAKE, TAP A CIRCLE (GOALIE BITES), SHOOT. FAR OUT (PAST THE ARC): PRESS FAKE + PULL BACK.', goal: 'ONE FAKE' });
 set('qm', { t: '"?" SHOT', s: '"?" = SPIN SHOT ON THE RUN: RUN AWAY FROM THE CAGE AND PULL BACK ON THE CAGE WHILE RUNNING.', goal: 'ONE "?" SHOT' });
 set('fpass', { t: 'FAKE PASS', s: 'TAP FAKE, THEN TAP A TEAMMATE. YOU KEEP THE BALL, THE D BITES.', goal: 'ONE FAKE PASS' });
 set('bpass', { t: 'BTB PASS', s: 'TAP BTB, THEN TAP A TEAMMATE = BEHIND-THE-BACK PASS.', goal: 'ONE BTB PASS' });
 set('check', { t: 'CHECK', s: 'DEFENCE NOW. GET ON THE BALL CARRIER AND TAP CHECK = STICK CHECK.', goal: 'ONE CHECK' });
 set('hit', { t: 'HIT', s: 'HOLD CHECK = BODY HIT. HIT HIM FROM THE FRONT (FROM BEHIND = FOUL).', goal: 'ONE HIT' });
 set('sw', { t: 'SWITCH', s: 'TAP SWITCH = YOU TAKE THE DEFENDER ON THEIR BALL CARRIER.', goal: 'SWITCH ONCE' });

 /* ---------------- FACEOFF: one data hook ---------------- */
 // FO705.DATA: what the faceoff step + the live faceoff coach say, per faceoff version. Keys = G.fo.phase
 // ('form' / 'ready' / 'set' / 'go' / 'scrum'), plus 'intro' (main tutorial card) and 'done'. To swap the faceoff tutorial
 // later: change the entry, or put a new one in DATA.custom (wins over the others), or replace FO705.pick.
 const FO = Wn.FO705 = {
  DATA: {
   '1.6.2': { name: 'FACEOFF', intro: 'EVERY GAME + GOAL STARTS WITH ONE: TAP DOWN, THUMB ON THE BUTTON, MASH ON SET, SWIPE.',
    form: 'TAP DOWN (LEFT). YOU CAN DRAG A WING OR ATTACKMAN FIRST.', ready: 'PUT YOUR THUMB ON THE BUTTON (RIGHT) AND WAIT...',
    set: 'SET... MASH THE BUTTON FAST! (MOVE TOO SOON = VIOLATION)', go: 'SWIPE A WAY TO PULL THE BALL OUT!', scrum: 'GET THE GROUND BALL!', done: 'NICE - THAT IS A FACEOFF.' },
   '1.7': { name: 'FACEOFF', intro: 'EVERY GAME + GOAL STARTS WITH ONE: TAP DOWN, PICK A MOVE, TAP FAST, SWIPE OUT.',
    form: 'TAP DOWN (LEFT). YOU CAN DRAG A WING OR ATTACKMAN FIRST.', ready: 'PICK A MOVE (RIGHT): RAKE BEATS CLAMP, CLAMP BEATS PLUNGE, PLUNGE BEATS RAKE.',
    set: 'TAP YOUR MOVE FAST. CIRCLE THE LEFT THUMB (HIPS) TO TURN HIM.', go: 'WON IT? SWIPE A WAY TO PULL IT OUT!', scrum: 'GET THE GROUND BALL!', done: 'NICE - THAT IS A FACEOFF.' }
  },
  pick() { const d = FO.DATA; return d.custom || ((Wn.FOA636 || Wn.FOATUT638) ? d['1.7'] : d['1.6.2']); },
  line(G) { const d = FO.pick(), F = G && G.fo; const ph = F && F.phase; return d[ph] || d.form; }
 };
 GM.fo = { side: 'O', t: 'FACEOFF', info: 1, goal: '', spot: [-120, 0] };
 Object.defineProperty(GM.fo, 's', { enumerable: true, get: () => FO.pick().intro });

 const MAIN = ['G:move', 'G:shoot', 'G:tpass', 'G:cut', 'G:pick', 'G:bull', 'G:jump', 'G:dive', 'G:jshot', 'G:btb', 'G:fake', 'G:qm', 'G:fpass', 'G:bpass', 'G:check', 'G:hit', 'G:sw', 'G:fo'];
 T.TRACKS.main = MAIN;

 /* ---------------- LOBBY TOUR + SETTINGS (own small engine; new players after game 1, HELP > UI for them) ---------------- */
 const home = () => { try { if (Wn.HUD617 && HUD617.ED && HUD617.ED.open) HUD617.edClose(); } catch (e) {} try { if (SCR() !== 'menu') screen = 'menu'; } catch (e) {} press(/^CLOSE MODES$/); press(/^CLOSE$/); };
 const later = (f, ms) => setTimeout(() => { try { if (LT.on) f(); } catch (e) {} }, ms || 140);
 const edOn = () => { try { return !!(HUD617.ED && HUD617.ED.open); } catch (e) { return false; } };
 const TOUR = [
  { t: 'TOP TABS', s: 'YARD SALE = PACKS + ITEMS FOR DIMES\nLOCKER ROOM = EVERYTHING YOU OWN\nPASS / WINTER = LEVEL UP FOR FREE STUFF', tgt: () => specs(/^(STRING SHOP|LOCKER ROOM|PASS|WINTER PASS)$/), enter: home },
  { t: 'TOP TABS', s: 'WEEKLY = CHALLENGES THAT PAY DIMES\nCHIRPS = YOUR TRASH-TALK LINES\nCLIPS = YOUR SAVED HIGHLIGHTS\n? = HELP + EVERY TUTORIAL', tgt: () => specs(/^(WEEKLY|CHIRP LOADOUT|CLIPS|HELP)$/), enter: home },
  { t: 'DIMES', s: 'YOUR DIMES. TAP THEM ANY TIME TO SEE HOW TO EARN MORE.', tgt: () => specs(/^(CHINOS|DIMES) /), enter: home },
  { t: 'PLAY', s: 'PLAY = EVERY MODE (QUICK, ONLINE, PRO, WORLD, BOX...)\nPRACTICE = FREE PRACTICE  PLAYMAKER = DRAW PLAYS\nTEAMS + RATINGS = ALL TEAMS + YOUR CARD TEAMS', tgt: () => specs(/^(PLAY|PRACTICE|PLAYMAKER|TEAMS \+ RATINGS)$/), enter: home },
  { t: 'YOUR PLAYER', s: 'SLOTS = WHAT HE WEARS (TAP ONE)\nAUTO BEST = BEST GEAR ON   UNIFORM = YOUR KIT\nCREW = A CREW CARD THAT BOOSTS YOUR TEAM', tgt: () => specs(/^(GEAR |AUTO BEST$|UNIFORM$|CREW$)/), enter: home },
  { t: 'SETTINGS', s: 'PLAY > SETTINGS: LEVEL, CLOCK, MUSIC, CHIRPS, QUICK GAME RULES AND CONTROLS.', tgt: () => specs(/^SETTINGS$/), enter: () => { home(); later(() => press(/^PLAY$/), 120); } },
  { t: 'CONTROLS', s: 'CONTROLS: AUTO SWITCH, PASS MODE AND EDIT BUTTON LAYOUT (MOVE YOUR BUTTONS).', tgt: () => specs(/^CONTROLS$/), enter: () => { home(); later(() => { try { screen = 'settings'; } catch (e) {} }, 80); } },
  { t: 'BUTTON LAYOUT', s: 'DRAG ANY BUTTON WHERE YOUR THUMB LIKES IT (OFFENCE + DEFENCE TABS). X HIDES ONE. SAVE KEEPS IT.', tgt: () => [], enter: () => { home(); later(() => { try { screen = 'settings'; } catch (e) {} later(() => { press(/^CONTROLS$/); later(() => { try { HUD617.edOpen(); } catch (e) { fail('ed', e); } }, 160); }, 160); }, 80); }, low: 1 }
 ];
 const LT = X.LT = { on: false, i: 0, el: null, rings: [] };
 function ltBuild() {
  if (LT.el) return;
  const st = D.createElement('style');
  st.textContent = '#lt705{position:fixed;inset:0;z-index:9001;pointer-events:none;font:bold 11px/1.35 "Courier New",ui-monospace,monospace;text-transform:uppercase;color:#e8f4f8}#lt705 .blk{position:absolute;inset:0;pointer-events:auto}' +
   '#lt705 .cd{position:absolute;left:50%;transform:translateX(-50%);width:min(520px,calc(100vw - 32px));pointer-events:auto;background:rgba(15,28,36,.95);border-top:2px solid #ffe14d;box-shadow:0 3px 0 #000;padding:6px 9px 7px;box-sizing:border-box}' +
   '#lt705 .h{color:#ffe14d;font-size:13px;display:flex}#lt705 .h small{margin-left:auto;color:#9fb8c4;font-size:9px}#lt705 .s{white-space:pre-line;margin:3px 0 5px}#lt705 .r{display:flex;gap:6px;justify-content:flex-end}' +
   '#lt705 button{font:inherit;color:#0b1a20;border:2px solid #0b1a20;box-shadow:0 2px 0 #000;padding:5px 10px;min-height:30px;cursor:pointer}#lt705 .rg{position:absolute;border:2px solid #ffe14d;box-shadow:0 0 0 2px #000;box-sizing:border-box;animation:t618p 1s steps(4) infinite}';
  D.head.appendChild(st);
  const el = LT.el = D.createElement('div'); el.id = 'lt705'; el.innerHTML = '<div class="blk"></div><div class="cd"><div class="h"><span></span><small></small></div><div class="s"></div><div class="r"><button type="button" data-l="back" style="background:#c9d6d9">BACK</button><button type="button" data-l="next" style="background:#7dff7a">NEXT</button><button type="button" data-l="skip" style="background:#ff8a7a">SKIP</button></div></div>';
  D.body.appendChild(el);
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const b = e.target.closest('[data-l]'); if (!b) return; try { SFX.tap && SFX.tap(); } catch (x) {} const a = b.getAttribute('data-l'); if (a === 'skip') ltEnd(false); else if (a === 'back') { if (LT.i > 0) ltShow(LT.i - 1); } else if (LT.i >= TOUR.length - 1) ltEnd(true); else ltShow(LT.i + 1); });
 }
 function ltShow(i) { LT.i = i; const st = TOUR[i]; try { st.enter && st.enter(); } catch (e) { fail('ltenter', e); } LT.t0 = rt(); ltPaint(); }
 function ltPaint() {
  const st = TOUR[LT.i], el = LT.el; if (!el) return;
  el.querySelector('.h span').textContent = st.t; el.querySelector('.h small').textContent = 'LOBBY TOUR ' + (LT.i + 1) + '/' + TOUR.length;
  el.querySelector('.s').textContent = st.s; el.querySelector('[data-l="back"]').style.display = LT.i ? '' : 'none';
  el.querySelector('[data-l="next"]').textContent = LT.i >= TOUR.length - 1 ? 'DONE' : 'NEXT';
 }
 function ltStart() { if (T.on) return false; ltBuild(); LT.on = true; LT.el.style.display = 'block'; ltShow(0); X.log.push('lobby tour'); return true; }
 function ltEnd(done) { LT.on = false; if (LT.el) LT.el.style.display = 'none'; try { if (edOn()) HUD617.edClose(); } catch (e) {} home(); try { menuMsg = { s: 'LOBBY TOUR ' + (done ? 'DONE' : 'SKIPPED') + ' - REPLAY IT IN HELP (?)', t: 2.2 }; } catch (e) {} }
 X.ltStart = ltStart; X.ltEnd = ltEnd;
 function ltTick() {
  if (!LT.on || !LT.el) return;
  const st = TOUR[LT.i]; let rs = []; try { rs = (st.tgt() || []).filter(Boolean); } catch (e) {}
  const u = D.getElementById('ui') || D.getElementById('game'); const R = u ? u.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
  const k = R.width / W, ky = R.height / H;
  while (LT.rings.length < rs.length) { const r = D.createElement('div'); r.className = 'rg'; LT.el.appendChild(r); LT.rings.push(r); }
  LT.rings.forEach((r, i) => { const s = rs[i]; if (!s) { r.style.display = 'none'; return; } r.style.display = 'block'; r.style.left = Math.round(R.left + s.x * k - 3) + 'px'; r.style.top = Math.round(R.top + s.y * ky - 3) + 'px'; r.style.width = Math.round(s.w * k + 6) + 'px'; r.style.height = Math.round(s.h * ky + 6) + 'px'; });
  // card away from the targets (top or bottom), never on them
  const cd = LT.el.querySelector('.cd'); let cy = 0; rs.forEach(s => cy += R.top + (s.y + s.h / 2) * ky); cy = rs.length ? cy / rs.length : innerHeight * .7;
  if (st.low || cy < innerHeight * .5) { cd.style.top = 'auto'; cd.style.bottom = 'max(8px, env(safe-area-inset-bottom))'; } else { cd.style.bottom = 'auto'; cd.style.top = '8px'; }
  if (st.low && edOn()) { cd.style.width = 'min(300px, 45vw)'; cd.style.left = 'calc(max(16px, env(safe-area-inset-left)) + 150px)'; } else { cd.style.width = ''; cd.style.left = ''; }
 }
 setInterval(() => { try { ltTick(); } catch (e) { fail('lttick', e); } }, 100);
 // HELP > UI: new players get this tour
 D.addEventListener('click', e => {
  try {
   if (off() || !isNew()) return; const b = e.target.closest && e.target.closest('[data-t618="ui"]'); if (!b) return;
   e.preventDefault(); e.stopPropagation(); const h = D.getElementById('lob604help'); if (h) h.style.display = 'none'; ltStart();
  } catch (x) { fail('helpui', x); }
 }, true);

 /* ---------------- BOX tutorial: controls only, short ---------------- */
 const BX = T.BOXS;
 if (BX.bi) BX.bi.s = 'BOX: 5 ON 5 IN A RINK. THE BOARDS ARE IN PLAY. 3 BOX MOVES:';
 if (BX.bw) BX.bw.s = 'WALL PASS: DOUBLE TAP THE BOARDS = HE FIRES IT OFF THE WALL THERE. RUN ONTO IT.';
 if (BX.bp) BX.bp.s = 'MOVING PICK: SWIPE A TEAMMATE TOWARD YOUR BALL CARRIER = HE LEVELS YOUR DEFENDER.';
 if (BX.bf) BX.bf.s = 'FAKE FIRST: A BOX GOALIE NEEDS A FAKE. TAP FAKE, TAP A CIRCLE, SHOOT THE OTHER SIDE.';
 if (BX.bb) BX.bb.s = 'SAME BUTTONS AS FIELD. PULL BACK FROM BTB / FAKE = SHOT FROM RANGE. DOUBLE-TAP JUMP = DIVE.';
 T.TRACKS.box = ['B:bi', 'B:bw', 'B:bp', 'B:bf', 'B:bb'];

 /* ---------------- per-frame: base, defence fix, compact card ---------------- */
 const curId = () => { const L = T.TRACKS[T.on] || []; return L[T.i] || ''; };
 const curStep = () => { const id = curId(), [k, n] = id.split(':'); return { k: k, n: n, o: k === 'G' ? GM[n] : k === 'B' ? T.BOXS[n] : null }; };
 let dNo = 0, dPlaced = null;
 function defFix() {
  const G = G0(), c = curStep(); if (!G || !G.practice || !G.practice.t618 || c.k !== 'G' || !c.o || c.o.side !== 'D') { dNo = 0; return; }
  const s = SCR();
  if (G.dcar && G.ball && G.ball.state === 'held') {
   dNo = 0; G.dDecide = Math.max(G.dDecide || 0, 2.5);
   const u = G.dctl;
   if (u && dPlaced !== G.dcar) { dPlaced = G.dcar; const a = G.dcar; u.x = a.x - 12; u.y = a.y; u.tx = u.x; u.ty = u.y; }
  } else if (s === 'defense' || s === 'live') {
   if (!dNo) dNo = rt();
   if (rt() - dNo > 1.2) { dNo = 0; dPlaced = null; try { PRAC18.setup(); X.log.push('def reset'); } catch (e) { fail('reset', e); } }
  }
 }
 // compact card in the top strip (team plate .. pause), game + box steps
 const sty = D.createElement('style'); sty.id = 'ob705card'; D.head.appendChild(sty);
 let lastCss = '';
 function strip() {
  const u = D.getElementById('ui') || D.getElementById('game'); if (!u) return null;
  const r = u.getBoundingClientRect(), k = r.width / W, ky = r.height / H;
  const pz = spec(/^PAUSE$/);
  let x1 = pz ? pz.x - 2 : W * .62;
  let x0 = 0; for (const s of specs(/./)) { if (s.y < 16 && s.x + s.w <= x1 - 20 && s.x < W * .4 && !/PAUSE|TIMEOUT|CLIP/.test(s.label)) x0 = Math.max(x0, s.x + s.w + 2); }   // a tutorial card may sit over TIMEOUT (time is stopped / practice), never over pause
  if (x0 < W * .12) x0 = W * .24;
  return { left: Math.round(r.left + x0 * k), width: Math.max(150, Math.round((x1 - x0) * k)), top: Math.round(r.top + 1 * ky), maxH: Math.round(31 * ky), fs: Math.max(9, Math.min(13, Math.round(4.2 * k))) };
 }
 function cardCss(c) {
  if (!c || !(c.k === 'G' || c.k === 'B')) return '';
  const s = strip(); if (!s) return '';
  return '#t618 .cd{left:' + s.left + 'px!important;right:auto!important;top:' + s.top + 'px!important;bottom:auto!important;width:' + s.width + 'px!important;max-width:none!important;transform:none!important;max-height:' + Math.max(40, s.maxH + 18 + (s.fs - 9) * 3) + 'px!important;padding:2px 5px 3px!important;border-top-width:1px!important}' +
   '#t618 .cd .h{font-size:' + (s.fs + 1) + 'px!important;gap:4px!important;align-items:center!important;white-space:nowrap!important}#t618 .cd .h small{font-size:8px!important;margin-left:4px!important}' +
   '#t618 .cd .s{font-size:' + s.fs + 'px!important;line-height:1.2!important;margin:1px 0 0!important}#t618 .cd .gl{color:#7dff7a}' +
   '#t618 .cd .r{display:none!important}#t618 .cd .hb{margin-left:auto;display:flex;gap:3px}#t618 .cd .hb button{font:inherit;font-size:8px!important;min-height:16px!important;padding:1px 5px!important;color:#0b1a20;border:1px solid #0b1a20;box-shadow:0 1px 0 #000;cursor:pointer}';
 }
 function compact(c) {
  const cd = D.querySelector('#t618 .cd'); if (!cd || cd.style.display === 'none' || !c.o) return;
  if (cd.dataset.ob705 === T.on + T.i + (cd.querySelector('[data-ok]') ? cd.querySelector('[data-ok]').textContent : '') && cd.querySelector('.hb')) return;
  const h = cd.querySelector('.h'), sEl = cd.querySelector('.s'), r = cd.querySelector('.r'); if (!h || !r) return;
  const ok = r.querySelector('[data-ok]'), done = ok && ok.textContent;
  const bs = [...r.querySelectorAll('button[data-a]')];
  const hb = D.createElement('span'); hb.className = 'hb';
  const last = T.i >= (T.TRACKS[T.on] || []).length - 1;
  for (const b of bs) { const a = b.getAttribute('data-a'); const nb = D.createElement('button'); nb.type = 'button'; nb.setAttribute('data-a', a); nb.style.background = b.style.background;
   nb.textContent = a === 'skip' ? 'END' : a === 'back' ? '<' : last && T.on === 'main' && isNew() && !S6.main ? 'PLAY FIRST GAME' : /FINISH/.test(b.textContent) ? 'FINISH' : /NEXT/.test(b.textContent) ? 'NEXT' : 'SKIP'; hb.appendChild(nb); }
  const old = h.querySelector('.hb'); if (old) old.remove(); h.appendChild(hb);
  if (sEl) { const g = c.o.goal; sEl.innerHTML = ''; sEl.appendChild(D.createTextNode(typeof c.o.s === 'function' ? c.o.s() : c.o.s)); if (g || done) { const gl = D.createElement('span'); gl.className = 'gl'; gl.textContent = '  ' + (done ? done : 'GOAL: ' + g); sEl.appendChild(gl); } }
  cd.dataset.ob705 = T.on + T.i + (done || '');
 }
 let lastKey = '';
 function loop() {
  try {
   if (!off()) {
    const key = T.on ? T.on + ':' + T.i : '';
    if (key !== lastKey) { lastKey = key; base = snap(); dPlaced = null; dNo = 0; }
    if (T.on) {
     const c = curStep();
     const css = cardCss(c); if (css !== lastCss) { sty.textContent = css; lastCss = css; }
     if (c.k === 'G' || c.k === 'B') compact(c);
     defFix();
    } else if (lastCss) { sty.textContent = ''; lastCss = ''; }
    if (!T.on && T.offerUp && T.offerUp()) {   // the MAIN offer card (v618 text) = the new list
     const o = [...D.querySelectorAll('#t618 .cd')].find(e => e.querySelector('[data-o]') && /^MAIN TUTORIAL/.test((e.querySelector('.h') || {}).textContent || ''));
     const sEl = o && o.querySelector('.s'), want = 'LEARN EVERY CONTROL IN A PRACTICE: RUN, PASS, SHOOT, TRICK SHOTS, PICKS, DODGES, DEFENCE AND THE FACEOFF. THEN YOUR FIRST GAME. ABOUT 4 MINUTES.';
     if (sEl && sEl.textContent !== want) sEl.textContent = want;
    }
   }
  } catch (e) { fail('loop', e); }
  requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);

 /* ---------------- new player sequencing ---------------- */
 if (isNew() && !S6.ui) { S6.ui = 1; try { T.save(); } catch (e) {} X.log.push('ui tour held'); }
 if (isNew() && T.on === 'ui') { try { T.finish(false, true); } catch (e) {} S6.ui = 1; try { T.save(); } catch (e) {} }
 // main finished on its FACEOFF step = straight into a quick game + live faceoff coach
 let wasOn = null, wasLast = false;
 setInterval(() => {
  try {
   if (off()) return;
   const on = T.on;
   if (on === 'main') wasLast = T.i >= MAIN.length - 1;
   if (wasOn === 'main' && !on && wasLast && isNew() && !OB().fo) { OB().foWant = 1; Wn.OB705.save(); route(['QUICK GAME', 'PLAY', 'FIELD'], 'quick'); }
   if (!on) wasLast = false;
   wasOn = on;
  } catch (e) { fail('seq', e); }
 }, 120);
 // press a chain of canvas buttons (each when it shows up): menu -> PLAY -> QUICK GAME -> PLAY -> FIELD
 function route(labels, why) {
  let i = 0, t0 = rt();
  const go = () => {
   try {
    if (rt() - t0 > 8 || i >= labels.length) return;
    if (i === 0 && labels[0] === 'QUICK GAME' && Wn.LOB604 && LOB604.runMode && (LOB604.MODES || []).some(m => m.k === 'quick')) { LOB604.runMode('quick'); i++; X.log.push('route QUICK GAME (mode)'); }
    else {
     if (i === 0 && SCR() === 'menu' && !spec(/^QUICK GAME$/)) { press(/^PLAY$/); }
     const re = new RegExp('^' + labels[i].replace(/[+]/g, '\\+') + '$');
     if (press(re)) { i++; X.log.push('route ' + labels[i - 1]); }
    }
   } catch (e) { fail('route', e); }
   if (i < labels.length) setTimeout(go, 220);
  };
  setTimeout(go, 500); void why;
 }
 X.route = route;
 // lobby tour after the first game (before the account prompt)
 X.busy = () => LT.on || isNew() && (OB().g | 0) >= 1 && !OB().lob;
 setInterval(() => {
  try {
   if (off() || !isNew() || OB().lob || LT.on || (OB().g | 0) < 1 || T.on || (T.offerUp && T.offerUp()) || !T.ofree || !T.ofree() || !stageIdle()) return;
   if (LT.on) return;
   OB().lob = 1; Wn.OB705.save(); ltStart();
  } catch (e) { fail('lob', e); }
 }, 700);

 /* ---------------- live faceoff coach (first real faceoff after the main tutorial) ---------------- */
 let foEl = null, foG = null, foDoneT = 0;
 setInterval(() => {
  try {
   const G = G0(), o = OB();
   const want = !off() && o.foWant && !o.fo && G && !G.practice && !G.tutorial && !(G.online || G.meta && G.meta.online);
   if (!want) { if (foEl && rt() > foDoneT) { foEl.remove(); foEl = null; } return; }
   if (SCR() === 'faceoff') {
    foG = G;
    if (!foEl) { foEl = D.createElement('div'); foEl.id = 'fo705'; D.body.appendChild(foEl); }
    const s = strip() || { left: 200, top: 2, width: 300 };
    foEl.style.cssText = 'position:fixed;z-index:8800;pointer-events:none;left:' + s.left + 'px;top:' + s.top + 'px;width:' + s.width + 'px;background:rgba(15,28,36,.93);border-top:1px solid #ffe14d;box-shadow:0 2px 0 #000;color:#e8f4f8;font:bold ' + (s.fs || 9) + 'px/1.25 "Courier New",ui-monospace,monospace;text-transform:uppercase;padding:2px 5px 3px';
    foEl.innerHTML = '<div style="color:#ffe14d;font-size:10px">' + FO.pick().name + ' - YOUR FIRST ONE</div>' + String(FO.line(G)).replace(/[&<>]/g, '');
   } else if (foG === G && foEl && SCR() !== 'faceoff' && !o.fo) {
    o.fo = 1; Wn.OB705.save(); foDoneT = rt() + 2.2; foEl.innerHTML = '<div style="color:#7dff7a;font-size:10px">' + FO.pick().done + '</div>'; X.log.push('fo coached');
   }
  } catch (e) { fail('fo', e); }
 }, 120);
 /* ---------------- PLAYMAKER: own short tutorial on first open + HELP replay (Charlie, Dec 12) ----------------
  * First time screen = 'playmaker' (lobby / timeout): 4 cards (the game's own PM_TUT words), card at the top over the
  * menu bar, never on the field. Flag rl_pmtut705 (once). HELP > PLAYMAKER replays it (button added to the v618 replay
  * row of #lob604help; v695help.js untouched). Not part of MAIN or the lobby tour (one line there). */
 const PMT = [
  ['PLAYMAKER', 'DRAW YOUR OWN PLAYS HERE. TAP A GUY = HE STARTS WITH THE BALL.'],
  ['ROUTES', 'DRAG A GUY = HIS ROUTE (WHERE HE RUNS). ADD A STEP FOR THE NEXT PART OF THE PLAY.'],
  ['PASSES', 'TAP A TEAMMATE = A PASS TO HIM IN THAT STEP.'],
  ['PREVIEW + SAVE', 'PREVIEW = THEY ALL MOVE AT ONCE. SAVE + NAME IT. IN A GAME: PLAYBOOK > YOUR PLAY = RUN IT.']
 ];
 const PM = X.PM = { on: false, i: 0, el: null };
 function pmCard() {
  if (!PM.el) {
   const el = PM.el = D.createElement('div'); el.id = 'pm705';
   el.style.cssText = 'position:fixed;left:50%;top:max(4px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9001;width:min(460px,calc(100vw - 32px));background:rgba(15,28,36,.95);border-top:2px solid #ffe14d;box-shadow:0 3px 0 #000;color:#e8f4f8;font:bold 11px/1.3 "Courier New",ui-monospace,monospace;text-transform:uppercase;padding:5px 8px 6px;box-sizing:border-box';
   ['pointerdown', 'touchstart', 'mousedown'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true }));
   el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const b = e.target.closest('[data-p]'); if (!b) return; try { SFX.tap && SFX.tap(); } catch (x) {} if (b.dataset.p === 'skip' || PM.i >= PMT.length - 1) pmEnd(); else { PM.i++; pmPaint(); } });
   D.body.appendChild(el);
  }
  return PM.el;
 }
 function pmPaint() { const el = pmCard(), c = PMT[PM.i]; el.style.display = 'block'; el.innerHTML = '<div style="display:flex;color:#ffe14d;font-size:12px">' + c[0] + '<small style="margin-left:auto;color:#9fb8c4;font-size:9px">PLAYMAKER TUTORIAL ' + (PM.i + 1) + '/' + PMT.length + '</small></div><div style="margin:2px 0 4px">' + c[1] + '</div><div style="display:flex;gap:6px;justify-content:flex-end"><button type="button" data-p="next" style="font:inherit;background:#7dff7a;color:#0b1a20;border:2px solid #0b1a20;box-shadow:0 2px 0 #000;padding:3px 10px;min-height:26px">' + (PM.i >= PMT.length - 1 ? 'DONE' : 'NEXT') + '</button><button type="button" data-p="skip" style="font:inherit;background:#ff8a7a;color:#0b1a20;border:2px solid #0b1a20;box-shadow:0 2px 0 #000;padding:3px 10px;min-height:26px">SKIP</button></div>'; }
 function pmStart() { PM.on = true; PM.i = 0; try { LS.set('pmtut705', 1); } catch (e) {} pmPaint(); X.log.push('pm tut'); }
 function pmEnd() { PM.on = false; if (PM.el) PM.el.style.display = 'none'; }
 X.pmStart = pmStart;
 setInterval(() => {
  try {
   if (off()) { if (PM.on) pmEnd(); return; }
   const s = SCR();
   if (PM.on && s !== 'playmaker') pmEnd();
   if (!PM.on && s === 'playmaker' && !T.on && !(G0() && G0().tutorial) && !LS.get('pmtut705', 0)) pmStart();
   const row = D.querySelector('#lob604help .tut.t618');
   if (row && !row.querySelector('[data-pm705]')) { const b = D.createElement('button'); b.type = 'button'; b.className = 'b'; b.dataset.pm705 = '1'; b.style.cssText = 'background:#ff9a4a;font-size:13px;padding:8px 12px'; b.innerHTML = '&#9654; PLAYMAKER'; const sm = row.querySelector('small'); row.insertBefore(b, sm || null); }
  } catch (e) { fail('pm', e); }
 }, 300);
 D.addEventListener('click', e => {
  try {
   const b = e.target.closest && e.target.closest('[data-pm705]'); if (!b || off()) return;
   e.preventDefault(); e.stopPropagation(); const h = D.getElementById('lob604help'); if (h) h.style.display = 'none';
   try { game = null; screen = 'menu'; } catch (x) {}
   openPlaymaker('menu'); setTimeout(pmStart, 200);
  } catch (x) { fail('pmhelp', x); }
 }, true);
})();
