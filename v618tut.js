/* v618tut.js - BAGGA LAX 1.6 B16 (Friday): NEW TUTORIALS (UI, MAIN, BOX, WHAT'S NEW) + HELP PAGE LIST.
 * Ask (Charlie, B16 spec): rebuild every tutorial around the FINAL B15 controls / UI, animated HAND on every step, every step
 *  and every tutorial skippable, old tutorials gone, HELP (?) lists the new ones to replay.
 * Was: 8+ stacked tutorial layers (game.js base track + tut26 shooting, v28 new moves, v20 air dive, v4012tut, v507 fake
 *  drill, v518 ?faketut, v521 fake step, v530 shorter track, v598 welcome tour, tour2317 lobby tour) teaching old controls
 *  (old FAKE spot, hold-right bull, no BULL / CHECK / SWITCH / PASS / pause / X / layout editor). Base track hides the B15
 *  button column (v614 allowed(): no buttons while game.tutorial), so it could not teach them at all.
 * Now (one engine, real screens):
 *  - UI TUTORIAL: show-only spotlight on the REAL lobby / PICK A MODE / SETTINGS > CONTROLS / EDIT BUTTON LAYOUT (it opens
 *    them itself, closes them after; never buys, equips or saves). BACK / NEXT / SKIP on every step.
 *  - MAIN TUTORIAL: a real PRACTICE (offence, then defence) with the real B15 column. Each step: card + pulsing ring on the
 *    real button + animated pixel hand (tap / hold / pull / drag, real directions: shots pull AWAY from the cage, "?" runs
 *    away from the cage). Done when the game sees the move (v614 / v617 counters), or SKIP STEP / SKIP TUTORIAL / NEXT.
 *  - BOX TUTORIAL: over the first live moment of the first box game (game time frozen while a card shows; the real rink,
 *    2 x 2 column, boards, teammates). Brand-new players get it before their first box game; others from HELP.
 *  - WHAT'S NEW: existing players, offered once on the lobby (PLAY IT / NOT NOW): new lobby bits + the new buttons only.
 *  - Brand-new players: UI tutorial, then MAIN (both skippable). rl_tutDone is written when MAIN ends (skip or finish), so
 *    every old "after the tutorial" thing (starter gift ...) keeps its order.
 *  - HELP (?): MAIN / UI / BOX / WHAT'S NEW replay buttons + the new controls list (old TUTORIAL entry + old TUT list gone).
 *  - Resume: the current tutorial + step are saved (rl_tut618.cur); an app switch keeps going, an app kill restarts that
 *    tutorial at that step from the lobby. visibilitychange hides / restores the hand; card taps answer 'click'
 *    (touch-action manipulation, pointer/touch events stopped so the joystick never sees them).
 *  - Old tutorials off: startTutorial() = the new MAIN; old auto tracks (air / cp / m28) are marked done instead of starting;
 *    v507 drill / ?faketut start = nothing; tut26 / v28 / v598 / tour2317 flags in v361p.js; v521tutfake + v530tutfix no longer
 *    loaded. Mr. Bagga's coach demos (FULL HOW TO PLAY, track mrb4014) still work.
 * Save: new key rl_tut618 = { v:1, fresh, ui, main, box, nw, cur }. Writes rl_tutDone / rl_tut26 / rl_fake507 done flags
 *  (same values the old tutorials wrote). No ids, other keys, net messages or game rules changed. Offline only.
 * Kill switch: window.__rl_no618tut = true (old tutorials as in B15, minus v521 / v530 steps). Test hook: window.TUT618.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.TUT618) return;
 const T = Wn.TUT618 = { err: [], log: [], on: null, i: 0 };
 const off = () => !!(Wn.__rl_no618tut || Wn.__rl_v124gb);
 if (off()) return;
 const fail = (w, e) => { try { if (T.err.length < 20) T.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); console.warn('t618', w, e); } catch (x) {} };
 const rt = () => performance.now() / 1e3;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const isPaused = () => { try { return !!paused; } catch (e) { return false; } };
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const S = Object.assign({ v: 1, fresh: 0, ui: 0, main: 0, box: 0, nw: 0, cur: null }, lsG('tut618', {}) || {});
 const save = () => lsS('tut618', S);
 const online = () => { try { const G = G0(); return !!(G && (G.online || G.meta && G.meta.online)) || !!(Wn.RLNET && RLNET.inGame); } catch (e) { return false; } };

 /* ---------- first run: who is new ---------- */
 let fresh0 = false;
 try { fresh0 = !!tutGate; } catch (e) {}
 if (fresh0) { try { tutGate = false; } catch (e) {} if (!S.fresh && !S.main) { S.fresh = 1; S.nw = 1; save(); } }
 else if (lsG('tutDone', false)) { if (!lsG('tut26', false)) lsS('tut26', true); }   // same as v38t: a finished player never gets the old shot tutorial
 function markMainDone() { S.main = 1; save(); lsS('tutDone', true); lsS('tut26', true); lsS('fake507', true); try { tutGate = false; } catch (e) {} }

 /* ---------- old tutorials: route / silence ---------- */
 const ST0 = Wn.startTutorial;
 Wn.startTutorial = function (track) {
  if (off() && typeof ST0 === 'function') return ST0.apply(this, arguments);
  if (track === 'mrb4014' && typeof ST0 === 'function') return ST0.apply(this, arguments);   // Mr. Bagga's coach demos (help Q&A)
  if (track === 'air' || track === 'cp') { try { V20.tutComplete(track); } catch (e) {} try { menuMsg = null; } catch (e) {} return; }
  if (track && track !== 'main') { try { menuMsg = null; } catch (e) {} return; }   // m28 and other old tracks: gone
  try { tutAsk = false; } catch (e) {}
  start('main', 0);
 };
 try { if (Wn.V507FAKE && typeof V507FAKE.start === 'function') { const s0 = V507FAKE.start; V507FAKE.start = function () { if (off()) return s0.apply(this, arguments); }; } } catch (e) { fail('507', e); }

 /* ---------- geometry ---------- */
 const uiEl = () => D.getElementById('ui') || D.getElementById('game');
 function css(x, y) { const e = uiEl(); if (!e) return { x: 0, y: 0, k: 1 }; const r = e.getBoundingClientRect(); const kx = r.width / W, ky = r.height / H; return { x: r.left + x * kx, y: r.top + y * ky, k: kx, ky: ky }; }
 function cssR(r) { const a = css(r.x, r.y), b = css(r.x + r.w, r.y + r.h); return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }; }
 const spec = re => { try { return uiSpecs.find(u => re.test(String(u.label))) || null; } catch (e) { return null; } };
 const specs = re => { try { return uiSpecs.filter(u => re.test(String(u.label))); } catch (e) { return []; } };
 const union = L => { L = L.filter(Boolean); if (!L.length) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const r of L) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); } return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
 const ctr = r => r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null;
 function press(re) { const s = spec(re); if (!s) return false; try { s.fn(); try { SFX.tap && SFX.tap(); } catch (e) {} return true; } catch (e) { fail('press ' + re, e); return false; } }
 function btnR(k) {   // the real column button (game units)
  const lab = { bull: /^BULL$/, btb: /^BTB$/, fake: /^FAKE$/, pass: /^PASS$/, jump: /^JUMP$/, check: /^(CHECK|HIT)$/, switch: /^SWITCH$/ }[k];
  const s = lab && spec(lab); if (s) return s;
  try { const b = HUD614.btns && HUD614.btns[k]; if (b) return b; } catch (e) {}
  try { const L = HUD614.layout(), m = { bull: 's5', btb: 's1', fake: 's2', pass: 's3', jump: 's4', check: 's1', switch: 's2' }[k]; if (L && L[m]) return L[m]; } catch (e) {}
  return null;
 }
 const cam = () => { try { return Math.round(camX); } catch (e) { return 0; } };
 const goal = () => { try { return { x: GX - cam(), y: CY }; } catch (e) { return { x: W * .8, y: H / 2 }; } };
 function car() { const G = G0(); return G && G.carrier && G.ball && G.ball.state === 'held' && G.carrier.team === 'O' ? G.carrier : null; }
 function colX() { const r = btnR('btb') || btnR('check'); return r ? r.x : W - 40; }
 function mate() {
  const G = G0(), c = G && G.carrier; if (!G) return null;
  let best = null, bd = 1e9; const cx = colX() - 8;
  for (const p of G.players || []) {
   if (p.team !== 'O' || p === c || p.gk || p.role === 'G' || p.far || p.pos === 'G') continue;
   const sx = p.x - cam(); if (sx < 10 || sx > cx || p.y < 22 || p.y > H - 14) continue;
   const d = c ? Math.hypot(p.x - c.x, p.y - c.y) : 0; if (d < bd) { bd = d; best = p; }
  }
  return best ? { x: best.x - cam(), y: best.y - 4 } : null;
 }
 const carPt = () => { const c = car() || (G0() && G0().carrier); return c ? { x: c.x - cam(), y: c.y - 4 } : null; };

 /* ---------- counters (what the game saw) ---------- */
 const C = { shots: 0, passes: 0 };
 try { const RS = Wn.releaseShot; if (typeof RS === 'function') Wn.releaseShot = function () { try { if (T.on) C.shots++; } catch (e) {} return RS.apply(this, arguments); }; } catch (e) { fail('rs', e); }
 try { const TP = Wn.throwPass; if (typeof TP === 'function') Wn.throwPass = function () { try { const c = G0() && G0().carrier; if (T.on && c && c.team === 'O') C.passes++; } catch (e) {} return TP.apply(this, arguments); }; } catch (e) { fail('tp', e); }
 function snap() {
  const H6 = Wn.HUD614 && HUD614.ST || {}, tp = H6.taps || {};
  let bu = 0; try { bu = BTN617.bull.st.n | 0; } catch (e) {}
  return { shots: C.shots, passes: C.passes, btbShot: H6.btbShot | 0, fakeShot: H6.fakeShot | 0, fakePass: H6.fakePass | 0, btbPass: H6.btbPass | 0, qm: H6.qm | 0, pass: H6.pass | 0, check: H6.check | 0, hit: H6.hit | 0,
   tjump: tp.jump | 0, tcheck: tp.check | 0, tswitch: tp.switch | 0, tbtb: tp.btb | 0, tfake: tp.fake | 0, bull: bu };
 }
 const grew = (k, n) => (snap()[k] | 0) - (T.base && T.base[k] | 0) >= (n || 1);
 const armed = () => { try { return HUD614.ARM.k || (V507FAKE.F && V507FAKE.F.armed ? 'fake' : null); } catch (e) { return null; } };

 /* ---------- step lists ---------- */
 const isLobby = () => { try { return SCR() === 'menu' && (!Wn.M37 || M37.page === 'quick' || M37.page === 'home'); } catch (e) { return SCR() === 'menu'; } };
 function home() { try { if (Wn.HUD617 && HUD617.ED && HUD617.ED.open) HUD617.edClose(); } catch (e) {} try { if (SCR() !== 'menu') screen = 'menu'; } catch (e) {} press(/^CLOSE MODES$/); press(/^CLOSE$/); }
 const later = (f, ms) => setTimeout(() => { try { if (T.on) f(); } catch (e) { fail('later', e); } }, ms || 140);
 const L_ = {   // lobby (show-only) steps
  welcome: { t: 'WELCOME TO BAGGA LAX', s: 'QUICK TOUR OF THE LOBBY. TAP NEXT, OR SKIP ANY TIME. YOU CAN REPLAY EVERY TUTORIAL FROM HELP (?).', enter: home },
  tabs: { t: 'TOP TABS', s: 'YARD SALE (PACKS), LOCKER ROOM (ALL YOUR STUFF), PASS + WINTER PASS, WEEKLY, CHIRPS AND CLIPS. TAP ONE TO OPEN IT.', enter: home, tgt: () => union(specs(/./).filter(u => u.y <= 2 && u.h <= 17 && !/^(HELP|CHINOS|DIMES)/.test(u.label) && u.x > 40)), g: () => [{ k: 'tap', a: () => ctr(spec(/^LOCKER ROOM$/)) }] },
  help: { t: 'HELP (?)', s: 'CONTROLS, GAME MODES, SUPPORT - AND EVERY TUTORIAL TO PLAY AGAIN.', enter: home, tgt: () => spec(/^HELP$/), g: () => [{ k: 'tap', a: () => ctr(spec(/^HELP$/)) }] },
  play: { t: 'PLAY', s: 'TAP PLAY TO PICK A MODE.', enter: home, tgt: () => spec(/^PLAY$/), g: () => [{ k: 'tap', a: () => ctr(spec(/^PLAY$/)) }] },
  modes: { t: 'PICK A MODE', s: 'ONLINE (LOBBIES VS REAL PEOPLE), QUICK GAME, PRO, WORLD, BOX AND MORE - SCROLL THE LIST. EACH MODE OPENS ITS OWN LOBBY.', enter: () => { home(); later(() => press(/^PLAY$/), 120); }, tgt: () => union(specs(/^(ONLINE|QUICK GAME|PRO|WORLD|BOX)$/)), g: () => [{ k: 'drag', a: () => { const r = union(specs(/^(ONLINE|QUICK GAME|PRO|WORLD|BOX)$/)); return r ? { x: r.x + r.w * .6, y: r.y + r.h * .8 } : null; }, v: [0, -40] }] },
  slots: { t: 'ITEM SLOTS', s: 'HELMET, COLLAR, PADS, SHORTS, CLEATS, STICK, TAPE, CELLY. TAP A SLOT TO PICK WHAT HE WEARS (OR DRAG AN ITEM ONTO THE BOX).', enter: home, tgt: () => specs(/^GEAR /), g: () => [{ k: 'tap', a: () => ctr(spec(/^GEAR STICK$/)) }] },
  search: { t: 'SEARCH BARS', s: 'LONG LISTS GET A SEARCH BAR ON TOP: TYPE A NAME, A SLOT, "LEGENDARY" OR "GOALIE". X CLEARS IT.', enter: () => { home(); later(() => press(/^GEAR STICK$/), 120); }, leave: home,
   tgt: () => { const i = D.querySelector('.sr617'); if (i && i.offsetParent) return { dom: i }; return spec(/^GEAR STICK$/); }, g: () => [{ k: 'tap', a: () => { const i = D.querySelector('.sr617 input'); return i && i.offsetParent ? { dom: i } : ctr(spec(/^GEAR STICK$/)); } }] },
  auto: { t: 'AUTO BEST', s: 'PUTS YOUR BEST ITEM IN EVERY SLOT. ALL OFF TAKES THEM ALL OFF.', enter: home, tgt: () => spec(/^AUTO BEST$/), g: () => [{ k: 'tap', a: () => ctr(spec(/^AUTO BEST$/)) }] },
  uni: { t: 'UNIFORM', s: 'PICK YOUR TEAM\'S UNIFORM. THE ARROWS SWITCH PLAYER AND KIT.', enter: home, tgt: () => spec(/^UNIFORM$/), g: () => [{ k: 'tap', a: () => ctr(spec(/^UNIFORM$/)) }] },
  crew: { t: 'CREW', s: 'YOUR CREW CARD SITS HERE. TAP + TO PICK ONE (CREW CARDS COME IN PACKS AND THE PASS).', enter: home, tgt: () => spec(/^CREW$/), g: () => [{ k: 'tap', a: () => ctr(spec(/^CREW$/)) }] },
  shelf: { t: 'TROPHY SHELF', s: 'EVERY TROPHY YOU WIN GOES ON THIS SHELF. DRAG IT SIDEWAYS WHEN IT FILLS UP.', enter: home,
   tgt: () => { const r = spec(/^TEAMS \+ RATINGS$/); if (!r) return null; const y = r.y + r.h + 10; return { x: r.x, y: y, w: r.w, h: Math.max(16, H - y - 2) }; }, g: () => [{ k: 'drag', a: () => { const r = spec(/^TEAMS \+ RATINGS$/); return r ? { x: r.x + r.w * .7, y: Math.min(H - 8, r.y + r.h + 26) } : null; }, v: [-40, 0] }] },
  settings: { t: 'SETTINGS', s: 'SETTINGS ARE IN PICK A MODE (BOTTOM ROW): LEVEL, CLOCK, MUSIC, CHIRPS AND CONTROLS.', enter: () => { home(); later(() => press(/^PLAY$/), 120); }, tgt: () => spec(/^SETTINGS$/), g: () => [{ k: 'tap', a: () => ctr(spec(/^SETTINGS$/)) }] },
  controls: { t: 'CONTROLS', s: 'SETTINGS > CONTROLS: AUTO SWITCH, PASS MODE (SHOOTER PRO / PASSER PRO), EDIT BUTTON LAYOUT AND ADD PASS BUTTON.', enter: () => { home(); later(() => { try { screen = 'settings'; } catch (e) {} later(() => press(/^CONTROLS$/), 160); }, 80); }, leave: home,
   tgt: () => spec(/^EDIT BUTTON LAYOUT$/) || spec(/^CONTROLS$/), g: () => [{ k: 'tap', a: () => ctr(spec(/^EDIT BUTTON LAYOUT$/) || spec(/^CONTROLS$/)) }] },
  editor: { t: 'EDIT BUTTON LAYOUT', s: 'DRAG THE BUTTONS WHERE YOUR THUMB LIKES THEM, TAP X TO HIDE ONE. OLD TAP / HOLD ANYWHERE GESTURES: SETTINGS > CONTROLS.', leave: home,
   enter: () => { home(); later(() => { try { screen = 'settings'; } catch (e) {} later(() => { press(/^CONTROLS$/); later(() => { try { HUD617.edOpen(); } catch (e) { fail('ed', e); } }, 160); }, 160); }, 80); },
   tgt: () => { if (!edOn()) return null; const bw = Math.max(40, Math.floor((W - 16 - 12) / 5)); return { x: 8, y: 2, w: bw * 2 + 3, h: 12 }; },   // v617 editor (canvas): OFFENCE + DEFENCE tabs
   // B17 (QA): the 70 u drag ended on the cage circle and the bottom card covered PASS / JUMP at 667. Now a short drag (stays
   // on the buttons' side of the field) and the card stops left of the button column. Kill: __rl_no619tut
   cardL: () => { if (Wn.__rl_no619tut || !edOn()) return null; let m = 1e9; try { const P = HUD617.ED.pos[HUD617.ED.tab || 'O']; for (const k in P) if (P[k].cx > W * .5) m = Math.min(m, P[k].cx - 17); } catch (e) {} return m < 1e9 ? m : null; },
   g: () => [{ k: 'drag', a: () => { try { const p = edOn() && HUD617.ED.pos.O.btb; return p ? { x: p.cx, y: p.cy } : null; } catch (e) { return null; } }, v: [Wn.__rl_no619tut ? -70 : -26, 0] }] }
 };
 const edOn = () => { try { return !!(HUD617.ED && HUD617.ED.open && HUD617.ED.pos); } catch (e) { return false; } };
 const GM = {   // in-game steps (practice). side: 'O' / 'D'. done(): the game saw it.
  move: { side: 'O', t: 'MOVE', s: 'LEFT THUMB = JOYSTICK: PUT IT DOWN ANYWHERE ON THE LEFT AND DRAG. HE RUNS THAT WAY.', spot: [-150, 0], g: () => [{ k: 'drag', a: () => ({ x: W * .17, y: H * .62 }), v: [34, -14] }], done: () => { const c = car(); return !!(c && T.p0 && Math.hypot(c.x - T.p0.x, c.y - T.p0.y) > 40); } },
  shoot: { side: 'O', t: 'SHOOT', s: 'TOUCH THE CAGE, PULL YOUR THUMB BACK (AWAY FROM THE CAGE - FARTHER = HARDER), LET GO.', spot: [-80, 0], g: () => [{ k: 'pull', a: goal, v: [-38, 6] }], done: () => grew('shots') },
  tpass: { side: 'O', t: 'PASS', s: 'TAP A TEAMMATE = PASS TO HIM.', spot: [-120, 0], g: () => [{ k: 'tap', a: mate }], done: () => grew('passes') },
  bull: { side: 'O', t: 'BULL DODGE', s: 'HOLD BULL. HE LOWERS HIS SHOULDER AND RUNS THROUGH HIS MAN (THE WAY YOUR LEFT THUMB POINTS). LET GO EARLY = NOTHING.', spot: [-120, 0], g: () => [{ k: 'hold', a: () => ctr(btnR('bull')) }], tgt: () => btnR('bull'), done: () => grew('bull') },
  jump: { side: 'O', t: 'JUMP', s: 'TAP JUMP = HE JUMPS. TAP JUMP AGAIN WHILE HE IS UP = DIVE THE WAY YOUR STICK POINTS. PULL BACK ON THE CAGE IN THE AIR = JUMP / DIVE SHOT.', spot: [-90, 0], g: () => [{ k: 'tap', a: () => ctr(btnR('jump')) }], tgt: () => btnR('jump'), done: () => grew('tjump') },
  btb: { side: 'O', t: 'BTB SHOT', s: 'TAP BTB (IT FLASHES READY), THEN TOUCH THE CAGE + PULL BACK TO AIM. BEHIND THE BACK FROM ANYWHERE.', spot: [-95, 0], g: () => [{ k: 'tap', a: () => ctr(btnR('btb')), seq: 0 }, { k: 'pull', a: goal, v: [-36, 6], seq: 1 }], tgt: () => btnR('btb'), done: () => grew('btbShot') },
  fake: { side: 'O', t: 'FAKE', s: 'TAP FAKE, THEN TAP A CIRCLE ON THE CAGE = HE FAKES THERE (THE GOALIE BITES). THEN SHOOT THE OTHER SIDE. FAR OUT, A CIRCLE TAP FAKES; CLOSE IN TOO.', spot: [-95, 0],
   g: () => [{ k: 'tap', a: () => ctr(btnR('fake')), seq: 0 }, { k: 'tap', a: () => { const q = goal(); return { x: q.x - 2, y: q.y - 9 }; }, seq: 1 }], tgt: () => btnR('fake'), done: () => grew('fakeShot') || (T.sawArm === 'fake' && !armed() && rt() - T.t0 > 1) },
  qm: { side: 'O', t: '"?" SHOT', s: 'RUN AWAY FROM THE CAGE (LEFT THUMB) AND PULL BACK ON THE CAGE WHILE RUNNING: HE JUMPS, SWITCHES HANDS AND SHOOTS.', spot: [-55, 0],
   g: () => [{ k: 'drag', a: () => ({ x: W * .2, y: H * .6 }), v: [-30, 0] }, { k: 'pull', a: goal, v: [-34, 6] }], done: () => grew('qm') },
  fpass: { side: 'O', t: 'FAKE PASS', s: 'TAP FAKE, THEN TAP A TEAMMATE: YOU KEEP THE BALL AND THE DEFENDERS BITE.', spot: [-120, 0], g: () => [{ k: 'tap', a: () => ctr(btnR('fake')), seq: 0 }, { k: 'tap', a: mate, seq: 1 }], tgt: () => btnR('fake'), done: () => grew('fakePass') },
  bpass: { side: 'O', t: 'BTB PASS', s: 'TAP BTB, THEN TAP A TEAMMATE = BEHIND-THE-BACK PASS.', spot: [-120, 0], g: () => [{ k: 'tap', a: () => ctr(btnR('btb')), seq: 0 }, { k: 'tap', a: mate, seq: 1 }], tgt: () => btnR('btb'), done: () => grew('btbPass') },
  pbtn: { side: 'O', t: 'PASS BUTTON', s: 'PASSER PRO (SETTINGS > CONTROLS > PASS MODE): PASS THROWS TO THE TEAMMATE YOUR LEFT THUMB POINTS AT (YELLOW RING). GREY = SHOOTER PRO.', info: 1, spot: [-120, 0], g: () => [{ k: 'tap', a: () => ctr(btnR('pass')) }], tgt: () => btnR('pass'), done: () => grew('pass') },
  cam: { side: 'O', t: 'FIELD CAMERA', s: 'THE FIELD SLIDES OVER SO THE BUTTONS HAVE THEIR OWN STRIP. THE VIEW FOLLOWS THE BALL - NOTHING TO DO.', info: 1, tgt: () => { const r = btnR('btb'); return r ? { x: r.x - 2, y: 18, w: W - r.x + 2, h: H - 20 } : null; } },
  hide: { side: 'O', t: 'HIDE UI', s: 'TAP THE X (BOTTOM RIGHT) TO HIDE PLAYBOOK / CHIRP / SUB. TAP THE EYE TO BRING THEM BACK.', g: () => [{ k: 'tap', a: () => ctr(xR()) }], tgt: () => xR(), done: () => T.hidSeen && !hidden() },
  pause: { side: 'O', t: 'PAUSE', s: 'PAUSE IS IN THE TOP BAR (II). TAP IT, THEN RESUME.', g: () => [{ k: 'tap', a: () => ctr(pzR()) }], tgt: () => pzR(), done: () => T.pzSeen && !isPaused() },
  check: { side: 'D', t: 'CHECK', s: 'ON DEFENCE: GET CLOSE TO THEIR BALL CARRIER AND TAP CHECK = STICK CHECK.', g: () => [{ k: 'tap', a: () => ctr(btnR('check')) }], tgt: () => btnR('check'), done: () => grew('check') || grew('tcheck') },
  hit: { side: 'D', t: 'HIT', s: 'HOLD CHECK = BODY HIT (THE BAR FILLS, THEN HE HITS). HIT HIM FROM THE FRONT - FROM BEHIND IS A FOUL.', g: () => [{ k: 'hold', a: () => ctr(btnR('check')) }], tgt: () => btnR('check'), done: () => grew('hit') },
  sw: { side: 'D', t: 'SWITCH', s: 'TAP SWITCH = TAKE OVER THE DEFENDER GUARDING THEIR BALL CARRIER.', g: () => [{ k: 'tap', a: () => ctr(btnR('switch')) }], tgt: () => btnR('switch'), done: () => grew('tswitch') },
  lay: { side: 'D', t: 'YOUR BUTTONS, YOUR WAY', s: 'SETTINGS > CONTROLS > EDIT BUTTON LAYOUT: DRAG ANY BUTTON (OFFENCE + DEFENCE TABS) WHERE YOUR THUMB LIKES IT.', info: 1, g: () => [{ k: 'drag', a: () => ctr(btnR('check')), v: [-40, 10] }], tgt: () => btnR('check') }
 };
 const xR = () => { try { return spec(/^HIDE UI$/) || HUD617.xBox(); } catch (e) { return null; } };
 const pzR = () => { try { return spec(/^PAUSE$/) || V463PZ.box(); } catch (e) { return null; } };
 const hidden = () => { try { return !!HUD617.hidden(); } catch (e) { return false; } };
 const BOXS = {   // box steps (real box game, time frozen while the card is up)
  bi: { t: 'BOX LAX', s: '5 ON 5 + GOALIES ON A RINK. THE BOARDS ARE IN PLAY - THE BALL NEVER GOES OUT. SHOT CLOCK, 2-MINUTE PENALTIES.' },
  bb: { t: 'YOUR BUTTONS', s: 'IN BOX THE BUTTONS USE THE SAME RIGHT-SIDE STACK AS FIELD (BULL, BTB, FAKE, JUMP / CHECK, SWITCH).', tgt: () => union(['bull', 'btb', 'fake', 'pass', 'jump', 'check', 'switch'].map(k => { const s = spec({ bull: /^BULL$/, btb: /^BTB$/, fake: /^FAKE$/, pass: /^PASS$/, jump: /^JUMP$/, check: /^(CHECK|HIT)$/, switch: /^SWITCH$/ }[k]); return s; })) },
  bf: { t: 'FAKE FIRST', s: 'A GOAL NEEDS A FAKE FIRST: TAP FAKE, THEN A CIRCLE, THEN SHOOT THE OTHER SIDE. (OR CATCH AND SHOOT FAST WHILE THE GOALIE IS STILL MOVING.)', g: () => [{ k: 'tap', a: () => ctr(btnR('fake')), seq: 0 }, { k: 'tap', a: () => { const q = goal(); return { x: q.x - 2, y: q.y - 9 }; }, seq: 1 }] },
  bw: { t: 'WALL PASS', s: 'DOUBLE TAP THE BOARDS: HE FIRES IT OFF THE WALL TO THAT SPOT - RUN ONTO IT.', g: () => [{ k: 'dtap', a: () => { const c = carPt(); let ft = 24; try { ft = FT + 2; } catch (e) {} return { x: c ? Math.min(colX() - 20, c.x + 30) : W * .5, y: ft }; } }] },
  bp: { t: 'MOVING PICK', s: 'SWIPE A TEAMMATE TOWARD YOUR BALL CARRIER: HE RUNS A PICK AND LEVELS YOUR DEFENDER.', g: () => [{ k: 'drag', a: mate, to: carPt }] },
  bl: { t: 'LINE CHANGES', s: 'WHEN THE BALL CHANGES HANDS ONE MAN CHANGES THROUGH THE BENCH DOOR. EVERYONE ELSE RUNS BACK. GOOD LUCK!' }
 };
 const TRACKS = {
  ui: ['L:welcome', 'L:tabs', 'L:help', 'L:play', 'L:modes', 'L:slots', 'L:search', 'L:auto', 'L:uni', 'L:crew', 'L:shelf', 'L:settings', 'L:controls', 'L:editor'],
  main: ['G:move', 'G:shoot', 'G:tpass', 'G:bull', 'G:jump', 'G:btb', 'G:fake', 'G:qm', 'G:fpass', 'G:bpass', 'G:pbtn', 'G:cam', 'G:hide', 'G:pause', 'G:check', 'G:hit', 'G:sw', 'G:lay'],
  nw: ['L:crew', 'L:shelf', 'L:search', 'L:editor', 'G:bull', 'G:jump', 'G:btb', 'G:fake', 'G:qm', 'G:fpass', 'G:bpass', 'G:pbtn', 'G:cam', 'G:hide', 'G:pause', 'G:check', 'G:hit', 'G:sw'],
  box: ['B:bi', 'B:bb', 'B:bf', 'B:bw', 'B:bp', 'B:bl']
 };
 const NAME = { ui: 'UI TUTORIAL', main: 'MAIN TUTORIAL', nw: 'WHAT\'S NEW', box: 'BOX TUTORIAL' };
 function stepOf(id) { const [k, n] = id.split(':'); const o = k === 'L' ? L_[n] : k === 'G' ? GM[n] : BOXS[n]; return o ? Object.assign({ kind: k, id: n }, o) : null; }

 /* ---------- overlay DOM ---------- */
 let root = null, card = null, ring = [], hands = [], trail = null, blockEl = null;
 const HAND = ['....XX......', '...XWWX.....', '...XWWX.....', '...XWWX.....', '...XWWXXX...', '...XWWXWWXX.', '.XXXWWXWWXWX', 'XWWXWWWWWWWX', 'XWWWWWWWWWWX', '.XWWWWWWWWWX', '..XWWWWWWWX.', '..XWWWWWWWX.', '...XCCCCCX..', '...XCCCCCX..'];
 let handURL = '';
 function handImg() {
  if (handURL) return handURL;
  try { const c = D.createElement('canvas'); c.width = 12; c.height = 14; const x = c.getContext('2d'); HAND.forEach((row, y) => { for (let i = 0; i < 12; i++) { const ch = row[i]; if (ch === '.') continue; x.fillStyle = ch === 'X' ? '#0b1a20' : ch === 'C' ? '#2cc4dc' : '#ffffff'; x.fillRect(i, y, 1, 1); } }); handURL = c.toDataURL(); } catch (e) { fail('hand', e); }
  return handURL;
 }
 function build() {
  if (root) return;
  const st = D.createElement('style');
  st.textContent = '#t618{position:fixed;inset:0;z-index:9000;pointer-events:none;font:bold 11px/1.3 "Courier New",ui-monospace,monospace;text-transform:uppercase;color:#e8f4f8}' +
   '#t618 .blk{position:absolute;inset:0;pointer-events:auto;background:transparent}' +
   '#t618 .cd{position:absolute;pointer-events:auto;background:rgba(15,28,36,.93);border-top:2px solid #ffe14d;box-shadow:0 3px 0 #000;padding:6px 9px 7px;box-sizing:border-box;touch-action:manipulation;max-height:46vh;overflow:auto}' +
   '#t618 .cd .h{color:#ffe14d;font-size:13px;text-shadow:2px 2px 0 #000;display:flex;gap:8px;align-items:baseline}#t618 .cd .h small{color:#9fb8c4;font-size:9px;margin-left:auto;white-space:nowrap}' +
   '#t618 .cd .s{margin:3px 0 5px;font-size:11px}#t618 .cd .r{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}' +
   '#t618 .cd button{font:inherit;font-size:11px;text-transform:uppercase;color:#0b1a20;border:2px solid #0b1a20;border-radius:0;box-shadow:0 2px 0 #000,inset 0 1px 0 rgba(255,255,255,.5);padding:5px 9px;min-height:30px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
   '#t618 .cd .ok{color:#7dff7a;font-size:11px;margin-right:auto;align-self:center}' +
   '#t618 .rg{position:absolute;border:2px solid #ffe14d;box-shadow:0 0 0 2px #000,0 0 10px rgba(255,225,77,.6);box-sizing:border-box;animation:t618p 1s steps(4) infinite}' +
   '#t618 .rg.dim{box-shadow:0 0 0 2px #000,0 0 0 9999px rgba(0,0,0,.42)}' +
   '@keyframes t618p{50%{border-color:#fff}}' +
   '#t618 .hd{position:absolute;image-rendering:pixelated;transform-origin:35% 0;will-change:transform}' +
   '#t618 .rp{position:absolute;border:2px solid #fff;border-radius:50%;box-sizing:border-box;opacity:0}' +
   '#t618 .tr{position:absolute;height:0;border-top:2px dashed rgba(255,225,77,.9);transform-origin:0 0}';
  D.head.appendChild(st);
  root = D.createElement('div'); root.id = 't618'; D.body.appendChild(root);
  blockEl = D.createElement('div'); blockEl.className = 'blk'; root.appendChild(blockEl);
  card = D.createElement('div'); card.className = 'cd'; root.appendChild(card);
  trail = D.createElement('div'); trail.className = 'tr'; root.appendChild(trail);
  ['pointerdown', 'touchstart', 'mousedown', 'pointerup', 'touchend'].forEach(t => { card.addEventListener(t, e => e.stopPropagation(), { passive: true }); blockEl.addEventListener(t, e => { e.stopPropagation(); }, { passive: true }); });
  card.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; e.preventDefault(); e.stopPropagation(); try { SFX.tap && SFX.tap(); } catch (x) {} act(b.getAttribute('data-a')); });
  blockEl.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); });
 }
 function handEl(i) {
  while (hands.length <= i) { const h = D.createElement('img'); h.className = 'hd'; h.src = handImg(); h.alt = ''; root.appendChild(h); const r = D.createElement('div'); r.className = 'rp'; root.appendChild(r); hands.push({ h: h, r: r }); }
  return hands[i];
 }
 function ringEl(i) { while (ring.length <= i) { const r = D.createElement('div'); r.className = 'rg'; root.appendChild(r); ring.push(r); } return ring[i]; }
 function hideAll() { hands.forEach(o => { o.h.style.display = 'none'; o.r.style.opacity = 0; }); ring.forEach(r => r.style.display = 'none'); if (trail) trail.style.display = 'none'; }
 const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

 /* ---------- engine ---------- */
 function list() { return TRACKS[T.on] || []; }
 function cur() { return stepOf(list()[T.i] || ''); }
 function start(track, i) {
  if (!TRACKS[track]) return;
  if (online()) return;
  if (T.on) finish(false, true);
  build();
  T.on = track; T.i = Math.max(0, Math.min(i | 0, TRACKS[track].length - 1)); T.prac = null; T.side = null;
  S.cur = { t: track, i: T.i }; save();
  T.log.push(track + '@' + T.i);
  root.style.display = 'block';
  show();
  if (!T.raf) loop();
 }
 function needSide(st) {   // the practice side this step needs (starts / restarts practice)
  const G = G0();
  if (G && G.practice && G.practice.t618 && G.practice.side === st.side && SCR() !== 'menu') return true;
  return startPrac(st.side);
 }
 function startPrac(side) {
  try {
   const SET = PRAC18.SET, saved = JSON.parse(JSON.stringify(SET)), key = typeof wgame !== 'undefined' && wgame && PRAC18.world && PRAC18.world() ? 'wteam' : 'team';
   const l = PRAC18.teams(), tm = l.find(x => x !== 'SEASON' && TEAMS.some(t => t.id === x && !t.sz)) || l.find(x => x !== 'SEASON') || l[0];
   SET.side = side; SET.n = 6; SET.ghosts = side === 'D' ? 5 : 4; SET.drill = 'free'; SET[key] = tm;
   try { game = null; screen = 'menu'; paused = false; } catch (e) {}
   const ok = PRAC18.start();
   for (const k of Object.keys(SET)) if (!(k in saved)) delete SET[k];
   Object.assign(SET, saved);
   try { PRAC18.saveSet(); } catch (e) {}
   if (!ok || !G0() || !G0().practice) throw new Error('practice did not start');
   const P = G0().practice; P.season = false; P.t618 = 1; P.counted = 't618';
   return true;
  } catch (e) { fail('prac', e); return false; }
 }
 function place(dx, dy) {   // put the ball carrier at the step's spot (v507's 2-frame anti-teleport pass)
  const G = G0(), c = car(); if (!G || !c) return;
  const x = GX + dx, y = CY + dy;
  c.x = x; c.y = y; c.tx = x; c.ty = y;
  try { G.ball.x = c.x + BX; G.ball.y = c.y + BY; } catch (e) {}
  if (T.tp == null) T.tp = { prev: Wn.__rl_no418tx };
  T.tpN = 3; Wn.__rl_no418tx = true;
 }
 function show() {
  const st = cur(); if (!st) { finish(true); return; }
  T.t0 = rt(); T.base = snap(); T.sawArm = null; T.hidSeen = false; T.pzSeen = false; T.doneAt = 0; T.p0 = null; T.placed = false;
  S.cur = { t: T.on, i: T.i }; save();
  if (st.kind === 'L') {
   if (G0() && G0().practice && G0().practice.t618) { try { game = null; screen = 'menu'; } catch (e) {} }
   try { st.enter && st.enter(); } catch (e) { fail('enter ' + st.id, e); }
  } else if (st.kind === 'G') {
   if (!needSide(st)) { act('next'); return; }
  }
  T.freeze = st.kind === 'B';
  paint();
 }
 function paint() {
  const st = cur(); if (!st || !card) return;
  const n = list().length, show1 = st.kind === 'L' || st.kind === 'B' || st.info;
  const last = T.i >= n - 1;
  let b = '';
  if (st.kind === 'G' && !st.info) b += '<span class="ok" data-ok>' + (T.doneAt ? 'NICE!' : '') + '</span>';
  if ((st.kind === 'L' || st.kind === 'B') && T.i > 0) b += '<button type="button" data-a="back" style="background:#c9d6d9">BACK</button>';
  b += '<button type="button" data-a="next" style="background:' + (show1 ? '#7dff7a' : '#ffe14d') + '">' + (last ? 'FINISH' : show1 ? 'NEXT' : 'SKIP STEP') + '</button>';
  if (!last) b += '<button type="button" data-a="skip" style="background:#ff8a7a">SKIP TUTORIAL</button>';
  card.innerHTML = '<div class="h">' + esc(st.t) + '<small>' + esc(NAME[T.on]) + ' ' + (T.i + 1) + '/' + n + '</small></div><div class="s">' + esc(st.s) + '</div><div class="r">' + b + '</div>';
  T.painted = T.i;
 }
 function act(a) {
  if (!T.on) return;
  if (a === 'skip') { finish(false); return; }
  if (a === 'back') { const st = cur(); try { st && st.leave && st.leave(); } catch (e) {} if (T.i > 0) { T.i--; show(); } return; }
  if (a === 'next') { const st = cur(); try { st && st.leave && st.leave(); } catch (e) {} if (T.i >= list().length - 1) { finish(true); return; } T.i++; show(); }
 }
 function finish(done, quiet) {
  const tr = T.on; if (!tr) return;
  T.on = null; T.freeze = false; S.cur = null;
  if (tr === 'ui') S.ui = 1;
  if (tr === 'main') markMainDone();
  if (tr === 'nw') S.nw = 1;
  if (tr === 'box') S.box = 1;
  save();
  T.log.push(tr + (done ? ' done' : ' skip'));
  hideAll(); if (root) root.style.display = 'none';
  if (T.tp) { Wn.__rl_no418tx = T.tp.prev; T.tp = null; }
  if (quiet) return;
  try { if (Wn.HUD617 && HUD617.ED && HUD617.ED.open) HUD617.edClose(); } catch (e) {}
  const G = G0();
  if (G && G.practice && G.practice.t618) { try { game = null; paused = false; screen = 'menu'; shootP = null; stick = null; } catch (e) {} }
  else if (G && G.box601 && T.boxExit) { try { game = null; paused = false; screen = 'menu'; } catch (e) {} }
  else if (tr === 'ui' || tr === 'nw') { try { home(); } catch (e) {} }
  T.boxExit = false;
  try { menuMsg = { s: NAME[tr] + (done ? ' DONE' : ' SKIPPED') + ' - REPLAY IT IN HELP (?)', t: 2.2 }; } catch (e) {}
  // brand-new player: UI tutorial leads into the main tutorial
  if (tr === 'ui' && S.fresh && !S.main) T.nextAt = rt() + .6;
 }

 /* ---------- per-frame: placement, detection, hand ---------- */
 function tick() {
  const st = cur(); if (!st) return;
  const G = G0();
  if (st.kind === 'G') {
   if (!G || !G.practice || !G.practice.t618) { if (rt() - T.t0 > 1.2) finish(false); return; }   // left the practice (EXIT) = tutorial skipped
   if (T.tp && --T.tpN <= 0) { Wn.__rl_no418tx = T.tp.prev; T.tp = null; }
   if (st.side === 'O') {
    for (const d of G.players || []) if (d.team === 'D' && !d.gk && d.role !== 'G' && !d.far) d.stun = Math.max(d.stun || 0, st.id === 'bull' ? 0 : 1);
    const c = car();
    if (c && !T.placed && st.spot && rt() - T.t0 > .15) { place(st.spot[0], st.spot[1]); T.placed = true; }
    if (c && !T.p0 && T.placed && rt() - T.t0 > .5) T.p0 = { x: c.x, y: c.y };
   }
   const a = armed(); if (a) T.sawArm = a;
   if (hidden()) T.hidSeen = true;
   if (isPaused()) T.pzSeen = true;
   if (!T.doneAt && st.done) { let ok = false; try { ok = !!st.done(); } catch (e) {} if (ok) { T.doneAt = rt(); try { SFX.coin ? SFX.coin() : SFX.tap && SFX.tap(); } catch (e) {} const o = card.querySelector('[data-ok]'); if (o) o.textContent = 'NICE!'; } }
   if (T.doneAt && rt() - T.doneAt > 1.1) act('next');
  } else if (st.kind === 'B') {
   if (!G || !G.box601) { finish(false, true); return; }
  }
 }
 function place1(el, p, k) { el.style.display = 'block'; el.style.left = Math.round(p.x) + 'px'; el.style.top = Math.round(p.y) + 'px'; }
 function toCss(p) { if (!p) return null; if (p.dom) { const e = Array.isArray(p.dom) ? p.dom[0] : p.dom; if (!e || !e.getBoundingClientRect) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: css(0, 0).k }; } return css(p.x, p.y); }
 function draw() {
  const st = cur(); if (!st || !root) return;
  const hideNow = isPaused() && st.kind === 'G' || D.hidden;
  root.style.visibility = hideNow ? 'hidden' : 'visible';
  if (hideNow) return;
  // card placement: lobby + box = top or bottom away from the target; game = under the score bar, left of the button column
  const ur = uiEl() ? uiEl().getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
  const k = ur.width / W;
  let tg = null; try { tg = st.tgt ? st.tgt() : null; } catch (e) {}
  const tgs = !tg ? [] : tg.dom ? (Array.isArray(tg.dom) ? tg.dom : [tg.dom]).map(e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }) : (Array.isArray(tg) ? tg : [tg]).filter(Boolean).map(cssR);
  const sl = 'max(16px, env(safe-area-inset-left))';
  blockEl.style.display = st.kind === 'L' || st.kind === 'B' ? 'block' : 'none';
  if (st.kind === 'B') {   // box: low on the rink, left of the 2 x 2 block (top boards stay clear for the wall-pass hand)
   const cx = css(colX(), 0).x;
   card.style.left = 'calc(' + sl + ')'; card.style.right = Math.max(16, innerWidth - cx + 8) + 'px'; card.style.top = 'auto'; card.style.bottom = Math.max(10, Math.round(innerHeight - (ur.top + (H - 22) * ur.height / H))) + 'px'; card.style.width = 'auto'; card.style.maxWidth = 'none'; card.style.transform = 'none';
  } else if (st.kind === 'G') {
   const cx = css(colX(), 0).x;
   card.style.left = 'calc(' + sl + ')'; card.style.right = Math.max(16, innerWidth - cx + 8) + 'px'; card.style.top = Math.round(ur.top + 19 * k) + 'px'; card.style.bottom = 'auto'; card.style.width = 'auto'; card.style.maxWidth = '640px';
  } else {
   let low = true; if (tgs.length) { const cy = tgs[0].y + tgs[0].h / 2; low = cy < innerHeight * .5; }
   card.style.left = '50%'; card.style.right = 'auto'; card.style.width = 'min(560px, calc(100vw - 32px - env(safe-area-inset-left) - env(safe-area-inset-right)))'; card.style.transform = 'translateX(-50%)';
   if (low) { card.style.top = 'auto'; card.style.bottom = 'max(10px, env(safe-area-inset-bottom))'; } else { card.style.bottom = 'auto'; card.style.top = '10px'; }
   if (!tgs.length) { card.style.top = '50%'; card.style.bottom = 'auto'; card.style.transform = 'translate(-50%,-50%)'; }
   let cl = null; try { cl = st.cardL ? st.cardL() : null; } catch (e) {}
   if (cl != null) { card.style.left = 'calc(' + sl + ')'; card.style.right = Math.max(16, Math.round(innerWidth - css(cl, 0).x + 8)) + 'px'; card.style.width = 'auto'; card.style.transform = 'none'; }
  }
  if (st.kind === 'G') card.style.transform = 'none';
  ring.forEach(r => r.style.display = 'none');
  tgs.forEach((r, i) => { const e = ringEl(i); e.style.display = 'block'; e.className = 'rg' + (st.kind === 'L' && i === 0 ? ' dim' : ''); e.style.left = Math.round(r.x - 3) + 'px'; e.style.top = Math.round(r.y - 3) + 'px'; e.style.width = Math.round(r.w + 6) + 'px'; e.style.height = Math.round(r.h + 6) + 'px'; });
  // hands
  hands.forEach(o => { o.h.style.display = 'none'; o.r.style.opacity = 0; }); trail.style.display = 'none';
  if (st.kind === 'G' && T.doneAt) return;
  let gs = []; try { gs = st.g ? st.g() : []; } catch (e) {}
  const t = rt() - T.t0, hk = Math.max(18, Math.min(44, 15 * k));
  const seqN = gs.some(g => g.seq != null) ? 2 : 0;
  const per = 1.6;
  let hi = 0;
  gs.forEach(g => {
   let tt = t;
   if (seqN) { const ph = Math.floor(t / per) % 2; if (g.seq !== ph) return; tt = t % per; if (g.seq === 0 && T.sawArm && g.k === 'tap') return; }
   let a = null; try { a = toCss(g.a && g.a()); } catch (e) {}
   if (!a) return;
   let to = null; if (g.to) { try { to = toCss(g.to()); } catch (e) {} }
   const v = to ? [to.x - a.x, to.y - a.y] : g.v ? [g.v[0] * k, g.v[1] * k] : [0, 0];
   const m = motion(g.k, tt, v);
   const o = handEl(hi++);
   const px = a.x + m.dx, py = a.y + m.dy - (m.up || 0) * k;
   o.h.style.display = 'block'; o.h.style.width = Math.round(hk) + 'px'; o.h.style.height = Math.round(hk * 14 / 12) + 'px';
   o.h.style.left = Math.round(px - hk * .4) + 'px'; o.h.style.top = Math.round(py) + 'px';
   o.h.style.transform = m.down ? 'scale(.88)' : 'none'; o.h.style.opacity = m.a == null ? 1 : m.a;
   if (m.rip != null) { const rs = 8 + m.rip * 26; o.r.style.opacity = String(1 - m.rip); o.r.style.width = o.r.style.height = Math.round(rs) + 'px'; o.r.style.left = Math.round((m.rx != null ? a.x + m.rx : px) - rs / 2) + 'px'; o.r.style.top = Math.round((m.ry != null ? a.y + m.ry : py) - rs / 2) + 'px'; o.r.style.borderColor = m.hold ? '#ffe14d' : '#fff'; }
   if ((g.k === 'pull' || g.k === 'drag') && m.down) { const L = Math.hypot(m.dx, m.dy); if (L > 4) { trail.style.display = 'block'; trail.style.left = Math.round(a.x) + 'px'; trail.style.top = Math.round(a.y) + 'px'; trail.style.width = Math.round(L) + 'px'; trail.style.transform = 'rotate(' + Math.atan2(m.dy, m.dx) + 'rad)'; } }
  });
 }
 // gesture motion (offsets in css px from the start point): tap / dtap / hold / pull / drag
 function motion(kind, t, v) {
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  if (kind === 'tap') { const p = t % 1.4; if (p < .45) return { dx: 0, dy: 0, up: 8 * (1 - ease(p / .45)), a: Math.min(1, p / .2) }; if (p < .7) return { dx: 0, dy: 0, down: 1, rip: (p - .45) / .5 }; return { dx: 0, dy: 0, up: 8 * ease((p - .7) / .5), rip: Math.min(1, (p - .45) / .5) }; }
  if (kind === 'dtap') { const p = t % 1.8; if (p < .4) return { dx: 0, dy: 0, up: 8 * (1 - ease(p / .4)) }; if (p < .55) return { dx: 0, dy: 0, down: 1, rip: (p - .4) / .4 }; if (p < .7) return { dx: 0, dy: 0, up: 4, rip: (p - .4) / .4 }; if (p < .85) return { dx: 0, dy: 0, down: 1, rip: (p - .7) / .4 }; return { dx: 0, dy: 0, up: 8 * ease((p - .85) / .5), rip: Math.min(1, (p - .7) / .4) }; }
  if (kind === 'hold') { const p = t % 2.6; if (p < .4) return { dx: 0, dy: 0, up: 8 * (1 - ease(p / .4)) }; if (p < 1.9) return { dx: 0, dy: 0, down: 1, hold: 1, rip: Math.min(.85, (p - .4) / 1.5) }; return { dx: 0, dy: 0, up: 8 * ease((p - 1.9) / .5), a: 1 - (p - 1.9) / .7 }; }
  // pull (shot: release + flick) / drag (finger stays)
  const p = t % 2.2;
  if (p < .35) return { dx: 0, dy: 0, up: 8 * (1 - ease(p / .35)) };
  if (p < .5) return { dx: 0, dy: 0, down: 1 };
  if (p < 1.3) { const e = ease((p - .5) / .8); return { dx: v[0] * e, dy: v[1] * e, down: 1 }; }
  if (kind === 'pull') { const r = (p - 1.3) / .5; return { dx: v[0], dy: v[1], up: 6 * ease(r), rip: Math.min(1, r), rx: v[0], ry: v[1], a: 1 - Math.max(0, (p - 1.6) / .6) }; }
  return { dx: v[0], dy: v[1], up: 6 * ease((p - 1.3) / .5), a: 1 - Math.max(0, (p - 1.6) / .6) };
 }
 function loop() {
  T.raf = 0;
  if (!T.on) return;
  try { tick(); } catch (e) { fail('tick', e); }
  try { if (T.on) draw(); } catch (e) { fail('draw', e); }
  if (T.on) T.raf = requestAnimationFrame(loop);
 }
 // box: game time stands still while a box card shows
 try { const STP = Wn.step; if (typeof STP === 'function') Wn.step = function () { if (T.on && T.freeze && !off()) return; return STP.apply(this, arguments); }; } catch (e) { fail('step', e); }
 // app switch: hide the hand (no stale anim), keep the step; a kill resumes from the lobby
 D.addEventListener('visibilitychange', () => { try { if (D.hidden) { if (T.on) { S.cur = { t: T.on, i: T.i }; save(); } if (root) root.style.visibility = 'hidden'; } else if (T.on) { T.t0 = rt() - .01; if (!T.raf) loop(); } } catch (e) { fail('vis', e); } });
 Wn.addEventListener('pagehide', () => { try { if (T.on) { S.cur = { t: T.on, i: T.i }; save(); } } catch (e) {} });

 /* ---------- lobby: auto starts, offers, resume ---------- */
 let offerEl = null, freeAt = 0;
 function overlayFree() {
  try {
   if (!isLobby() || G0() && !G0().over) return false;
   if (typeof tutAsk !== 'undefined' && tutAsk) return false;
   if (typeof ASK22 !== 'undefined' && ASK22) return false;
   if (typeof lobby !== 'undefined' && lobby && lobby.card) return false;
   if (Wn.V17 && V17.modal && V17.modal()) return false;
   if (Wn.A37 && (A37.open || !A37.shown && rt() < 12)) return false;   // the first-run account step (v37a) goes first
   try { if (Wn.V23 && V23.isOpen && V23.isOpen()) return false; } catch (e) {}
   const u = uiEl(); if (!u) return false; const r = u.getBoundingClientRect();
   for (const [fx, fy] of [[.5, .5], [.25, .3], [.75, .7]]) { const e = D.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); if (!e || !(e === u || u.contains(e) || e.id === 'game' || e.id === 'stage')) return false; }
   return true;
  } catch (e) { return false; }
 }
 function offer(title, text, yes, no, onYes, onNo) {
  build();
  if (!offerEl) { offerEl = D.createElement('div'); offerEl.className = 'cd'; offerEl.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100vw - 32px))'; root.appendChild(offerEl);
   ['pointerdown', 'touchstart', 'mousedown'].forEach(t => offerEl.addEventListener(t, e => e.stopPropagation(), { passive: true })); }
  root.style.display = 'block'; root.style.visibility = 'visible'; card.style.display = 'none'; blockEl.style.display = 'block'; hideAll();
  offerEl.style.display = 'block';
  offerEl.innerHTML = '<div class="h">' + esc(title) + '</div><div class="s">' + esc(text) + '</div><div class="r"><button type="button" data-o="n" style="background:#c9d6d9">' + esc(no) + '</button><button type="button" data-o="y" style="background:#7dff7a">' + esc(yes) + '</button></div>';
  offerEl.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; e.preventDefault(); e.stopPropagation(); try { SFX.tap && SFX.tap(); } catch (x) {} offerEl.style.display = 'none'; card.style.display = ''; blockEl.style.display = 'none'; if (!T.on) root.style.display = 'none'; (b.getAttribute('data-o') === 'y' ? onYes : onNo)(); };
 }
 const offerUp = () => !!(offerEl && offerEl.style.display === 'block');
 setInterval(() => {
  try {
   if (off() || T.on || offerUp() || online()) return;
   if (!overlayFree()) { freeAt = 0; return; }
   if (!freeAt) freeAt = rt();
   if (rt() - freeAt < 1.2 || T.nextAt && rt() < T.nextAt) return;
   if (S.cur && TRACKS[S.cur.t] && S.cur.t !== 'box') { start(S.cur.t, S.cur.i); return; }   // app was closed mid-tutorial
   if (S.fresh && !S.ui) { start('ui', 0); return; }
   if (S.fresh && !S.main) { offer('MAIN TUTORIAL', 'LEARN THE CONTROLS IN A PRACTICE: MOVE, SHOOT, PASS, BULL, JUMP, BTB, FAKE, "?", CHECK, HIT, SWITCH. ABOUT 3 MINUTES.', 'START', 'SKIP', () => start('main', 0), () => { markMainDone(); }); return; }
   if (!S.fresh && !S.nw) { offer('WHAT\'S NEW', 'NEW BUTTONS (BULL, BTB, FAKE, JUMP, CHECK, SWITCH), "?" SHOTS, FAKE + BTB PASSES, PAUSE, HIDE UI, YOUR OWN BUTTON LAYOUT, SEARCH BARS, TROPHY SHELF. ABOUT 2 MINUTES.', 'PLAY IT', 'NOT NOW', () => start('nw', 0), () => { S.nw = 1; save(); try { menuMsg = { s: 'WHAT\'S NEW IS IN HELP (?) ANY TIME', t: 2 }; } catch (e) {} }); return; }
  } catch (e) { fail('lobbyTick', e); }
 }, 300);
 // box: the tutorial runs over the first live moment of the first box game (brand-new players) or when asked from HELP
 setInterval(() => {
  try {
   if (off() || T.on || online()) return;
   const G = G0(); if (!G || !G.box601 || G.practice || G.over) return;
   if (!(T.boxWant || S.fresh && !S.box)) return;
   if (SCR() !== 'live' && SCR() !== 'defense') return;
   if (isPaused() || G.t618b) return;
   let m = null; try { m = HUD614.mode(); } catch (e) {}
   if (!T.boxSeen || T.boxSeen.g !== G) T.boxSeen = { g: G, t: rt() };
   if (m !== 'O' && rt() - T.boxSeen.t < 15) return;   // wait for your ball (the buttons + carrier to point at), 15 s at most
   // B17 (QA): after 15 s it fired during a stoppage with no buttons, so 'YOUR BUTTONS' ringed nothing. Now it keeps waiting
   // until the column is up: your ball, or (after 15 s) defence with CHECK / SWITCH showing. Kill: __rl_no619tut
   if (!Wn.__rl_no619tut && m !== 'O' && m !== 'D') return;
   G.t618b = 1; T.boxExit = !!T.boxWant && T.boxWant === 'help'; T.boxWant = null;
   start('box', 0);
  } catch (e) { fail('boxTick', e); }
 }, 250);
 function startBox() {
  try {
   const L = BOX601.TEAMS || [], mine = (BOX601.myTeam && BOX601.myTeam()) || (L[0] && L[0].id);
   const opp = (L.find(t => t.id !== mine) || L[1] || {}).id;
   if (!mine || !opp) throw new Error('no box teams');
   T.boxWant = 'help';
   BOX601.start(typeof mine === 'object' ? mine.id : mine, opp);
  } catch (e) { fail('box', e); T.boxWant = null; }
 }
 T.start = start; T.finish = finish; T.act = act; T.S = S; T.TRACKS = TRACKS; T.startBox = startBox; T.snap = snap; T.C = C;
 T.GM = GM; T.BOXS = BOXS; T.offer = offer; T.offerUp = offerUp; T.ofree = overlayFree; T.save = save;   // B27 (v627tut.js): text + once-only hooks

 /* ---------- HELP (?) page: the new tutorials + the new controls ---------- */
 const CTL = [['MOVE', 'LEFT THUMB = JOYSTICK (DRAG).'], ['SHOOT', 'TOUCH THE CAGE, PULL BACK, LET GO.'], ['PASS', 'TAP A TEAMMATE. PASSER PRO: TAP ANYWHERE (OR ADD A PASS BUTTON IN CONTROLS).'], ['BULL', 'HOLD = BULL DODGE.'], ['BTB', 'TAP, THEN PULL BACK (SHOT) OR TAP A TEAMMATE (PASS).'],
  ['FAKE', 'TAP, THEN TAP A CIRCLE (FAKE) OR A TEAMMATE (FAKE PASS).'], ['JUMP', 'TAP = JUMP. DOUBLE-TAP = DIVE (WHERE YOUR STICK POINTS). PULL BACK IN THE AIR = JUMP / DIVE SHOT.'], ['"?" SHOT', 'RUN AWAY FROM THE CAGE + PULL BACK.'], ['CHECK', 'TAP = STICK CHECK. HOLD = BODY HIT.'], ['SWITCH', 'TAKE THE MAN ON THEIR BALL.'],
  ['PAUSE', 'II IN THE TOP BAR.'], ['HIDE UI', 'X BOTTOM RIGHT (EYE = BACK).'], ['LAYOUT', 'SETTINGS > CONTROLS > EDIT BUTTON LAYOUT.'], ['BOX', 'DOUBLE TAP THE BOARDS = WALL PASS. SWIPE A TEAMMATE AT THE CARRIER = MOVING PICK.']];
 T.CTL = CTL;   // B27 (v627tut.js)
 function patchHelp(h) {
  try {
   if (off() || !h || h.querySelector('.t618')) return;
   const tu = h.querySelector('.tut'); if (!tu) return;
   const B = (k, c, l) => '<button type="button" class="b" data-t618="' + k + '" style="background:' + c + ';font-size:13px;padding:8px 12px">&#9654; ' + l + '</button>';
   tu.classList.add('t618'); tu.style.flexWrap = 'wrap'; tu.style.gap = '6px';
   tu.innerHTML = B('main', '#7dff7a', 'MAIN') + B('ui', '#8fe3f0', 'UI') + B('box', '#ff8a7a', 'BOX') + B('nw', '#ffd23a', 'WHAT\'S NEW') + '<small>REPLAY ANY TUTORIAL. TEAMS, ITEMS AND PROGRESS STAY THE SAME.</small>';
   const ul = h.querySelector('.box ul'); if (ul) ul.innerHTML = CTL.map(r => '<li><b>' + esc(r[0]) + '</b> - ' + esc(r[1]) + '</li>').join('');
   h.dataset.t618 = '1';
   if (!h.__t618) { h.__t618 = 1; h.addEventListener('click', e => { const b = e.target.closest('[data-t618]'); if (!b) return; e.preventDefault(); e.stopPropagation(); try { SFX.tap && SFX.tap(); } catch (x) {} h.style.display = 'none'; const k = b.getAttribute('data-t618'); if (k === 'box') startBox(); else start(k, 0); }); }
  } catch (e) { fail('help', e); }
 }
 // watch only the help panel itself (v604 builds it on first open, then rewrites its innerHTML on every open)
 let helpMo = null;
 const helpTick = setInterval(() => {
  try {
   const h = D.getElementById('lob604help'); if (!h) return;
   if (!helpMo) { helpMo = new MutationObserver(() => { if (!h.querySelector('.t618')) patchHelp(h); }); helpMo.observe(h, { childList: true }); }
   if (!h.querySelector('.t618')) patchHelp(h);
   clearInterval(helpTick);
  } catch (e) { fail('mo', e); }
 }, 300);
 // B17 (tap audit): the full-screen transparent blocker (.blk, pointer-events auto, z 9000) must never outlive its tutorial /
 // offer card (it would eat every tap on iOS, e.g. BACK buttons). Watchdog hides it when nothing of ours is showing. Kill: __rl_no619blk
 setInterval(() => { try { if (Wn.__rl_no619blk || !blockEl || blockEl.style.display === 'none') return; const offerUp = typeof offerEl !== 'undefined' && offerEl && offerEl.style.display !== 'none'; if (!T.on && !offerUp) { blockEl.style.display = 'none'; T.blkFix = (T.blkFix | 0) + 1; } } catch (e) {} }, 500);
})();
