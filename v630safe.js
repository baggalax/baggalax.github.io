/* v630safe.js - BAGGA LAX 1.6 B29c (Friday)
 * 1) PRACTICE FAKE (kill window.__rl_no630pf, read live)
 *  Bug (Charlie): "fakes dont work on practice mode". The FAKE button (v614btns / v628fake) only talks to V507FAKE, and
 *  V507FAKE is off in practice on purpose: practice runs its own copy, V510PF (v510pracfake). So the button never armed.
 *  Fix: during a practice game (not the fake tutorial drill) window.V507FAKE hands out the practice copy, so the button,
 *  the circles, far-out READY and the controller all drive the practice fake. Real games: unchanged (same object as before).
 * 2) BLANK SCREEN NET (kill window.__rl_no630blank, read live)
 *  Bug (Charlie, iPhone): tapped a menu button and got an empty green screen with no buttons. That is a menu screen whose
 *  drawing throws every frame (the background is drawn, then the error stops the rest). Fix: off the field (no live game),
 *  if the screen's drawing fails 20 frames in a row, the game goes back to the lobby instead of staying stuck. The error is
 *  kept (SAFE630.err, shown on the 3-finger RESCUE line). Live games: untouched.
 * 3) BOX BRAIDS: see below.
 * No ids, storage keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.SAFE630) return;
 const L = Wn.SAFE630 = { pf: 0, back: 0, err: [] };
 const keep = (w, e) => { try { const s = w + ': ' + String(e && e.message || e).slice(0, 90) + ' ' + (String(e && e.stack || '').split('\n')[1] || '').trim().slice(0, 80); if (L.err[L.err.length - 1] !== s) { L.err.push(s); if (L.err.length > 6) L.err.shift(); } } catch (x) {} };

 /* ---------- 1) practice fake ---------- */
 try {
  const real = Wn.V507FAKE;
  if (real) {
   const prac = () => { try { const G = game; return !!(G && G.practice && !G.practice.fake507 && !G.tutorial && !G.online && Wn.V510PF && Wn.V510PF_STATUS && V510PF_STATUS.on); } catch (e) { return false; } };
   Object.defineProperty(Wn, 'V507FAKE', { configurable: true, enumerable: true,
    get: () => (!Wn.__rl_no630pf && prac()) ? Wn.V510PF : real,
    set: v => { try { Object.defineProperty(Wn, 'V507FAKE', { configurable: true, enumerable: true, writable: true, value: v }); } catch (e) {} } });
   // the far-out READY must not arm the practice circles either (same rule v628fake put on V507FAKE.arm)
   let n = 0;
   const iv = setInterval(() => {
    try {
     const P = Wn.V510PF;
     if (P && typeof P.arm === 'function' && !P.arm.__630) {
      const A0 = P.arm;
      P.arm = function (src) {
       try {
        if (src === 'b614' && !Wn.__rl_no630pf) {
         const f = Wn.FAKE628 && FAKE628.far, A = Wn.HUD614 && HUD614.ARM, R = Wn.RNG627;
         if (f && A && !(R && R.firing) && A.k === f.k && A.t === f.t && A.c === f.c) return false;
        }
       } catch (e) {}
       return A0.apply(this, arguments);
      };
      P.arm.__630 = 1; L.pf = 1; clearInterval(iv);
     } else if (++n > 60) clearInterval(iv);
    } catch (e) { keep('pf', e); clearInterval(iv); }
   }, 500);
  }
 } catch (e) { keep('pfdef', e); }

 /* ---------- 2) blank screen net ---------- */
 let bad = 0, scr0 = '';
 function home(why) {
  L.back++; L.last = why;
  try { paused = false; } catch (e) {}
  try { screen = 'menu'; } catch (e) {}
  try { const p = document.getElementById('panel'); if (p) { p.style.display = 'none'; p.innerHTML = ''; p.dataset.scr = ''; } panelKey = ''; } catch (e) {}
  try { if (Wn.LOB604 && typeof LOB604.goLobby === 'function') LOB604.goLobby(); } catch (e) { keep('lobby', e); }
  try { if (typeof toast === 'function') toast('THAT SCREEN HIT AN ERROR - BACK TO THE LOBBY', '#ffd23a'); } catch (e) {}
 }
 L.home = home;
 function offField() {
  try { const G = game, s = screen; if (s === 'menu') return true; return !(G && !G.over && GAME_SCREENS.includes(s)); } catch (e) { return false; }
 }
 const R0 = Wn.render;
 if (typeof R0 === 'function') Wn.render = function () {
  try { const r = R0.apply(this, arguments); bad = 0; return r; }
  catch (e) {
   let s = ''; try { s = screen; } catch (x) {}
   if (!Wn.__rl_no630blank && offField()) {
    if (s !== scr0) { bad = 0; scr0 = s; }
    if (++bad === 1) keep('draw@' + s, e);
    if (bad >= 20) { bad = 0; if (s === 'menu') { if (L.menuTry !== 1) { L.menuTry = 1; home('menu'); } } else { L.menuTry = 0; home(s); } }
   }
   throw e;
  }
 };
 /* ---------- 3) box braids (kill window.__rl_no630braid, read live) ----------
  * Bug (Charlie): box players who wear braids in field (e.g. GARRETT WICKLIFFE) had none in box from the front / back.
  * Cause: the braid drawer knows the front / back frames by their field names (d8S_ / d8N_); box frames are bx_d8S_ /
  *  bx_d8N_, so those views drew nothing (side views already worked). Fix: box front / back frames use the same braid spots
  *  as the field ones (same head size and anchor). Who has braids: unchanged. */
 try {
  const B0 = Wn.braids21;
  if (typeof B0 === 'function') Wn.braids21 = function (pl, n) {
   if (!Wn.__rl_no630braid && typeof n === 'string' && /^bx_d8[SN]_/.test(n)) { const a = Array.prototype.slice.call(arguments); a[1] = n.slice(3).split('~')[0]; return B0.apply(this, a); }
   return B0.apply(this, arguments);
  };
 } catch (e) { keep('braid', e); }
 /* ---------- 4) box LINEUP spots (kill window.__rl_no630lu, read live) ----------
  * Ask (Charlie): box players all stay FORWARD, but the box LINEUP has a LEFT FORWARD and a RIGHT FORWARD spot that play
  *  where they do in a real box game. Box offence = the 'house': a point man up top, a shooter + a crease man on each
  *  side. The game already puts each lineup slot on one side of the floor (attacking the net): ATTACK 1 = low left (crease),
  *  ATTACK 2 = low right, MIDDIE 2 = high left (shooter), MIDDIE 3 = high right, MIDDIE 1 = the point; ATTACK 3 is not on the
  *  floor in box (5 skaters). So only the names change, for a box team: same slots, same lineups, same saves. */
 const LU630 = { A0: 'LEFT FORWARD', A1: 'RIGHT FORWARD', A2: 'FORWARD (SUB)', M0: 'TRANSITION (POINT)', M1: 'LEFT SHOOTER', M2: 'RIGHT SHOOTER',
  FO: 'FACEOFF', D0: 'DEFENSE 1', D1: 'DEFENSE 2', D2: 'DEFENSE 3', LSM: 'DEFENSE 4', SSDM: 'DEFENSE 5', SSDM2: 'DEFENSE 6', G: 'GOALIE' };
 function boxLu() {
  try {
   if (Wn.__rl_no630lu) return false;
   const G = game; if (G && G.box601 && typeof PS !== 'undefined' && PS.luBack === 'timeout') return true;
   const id = typeof PS !== 'undefined' && PS.luTeam; if (!id) return !!(Wn.BXPOS629 && BXPOS629.inBox());
   const t = T(id); return !!(t && (t.box601 || /^BX/.test(t.id) || t.box612 || t.bct612));
  } catch (e) { return false; }
 }
 L.boxLu = boxLu;
 try {
  if (typeof SLOTS !== 'undefined' && Array.isArray(SLOTS)) for (const sl of SLOTS) {
   if (!Array.isArray(sl) || !LU630[sl[0]]) continue;
   const k = sl[0], v0 = sl[1];
   Object.defineProperty(sl, 1, { configurable: true, enumerable: true, get: () => (screen === 'lineup' || screen === 'timeout') && boxLu() ? LU630[k] : v0, set: () => {} });
  }
 } catch (e) { keep('lu', e); }
 /* ---------- 5) box players in SCENES (kill window.__rl_no630scene, read live) ----------
  * Bug (Charlie): in box games the cellys (end-of-game party, helmets / gloves thrown), handshake line, bench run-ins and
  *  other scenes drew box skaters as FIELD players. Cause: scene actors use their own frames (f14_*: helmet on / off,
  *  gloves on / off, punch), made at load from the FIELD idle / run frames, and the run-in uses plain 'run1'; the box swap
  *  only lives in the game-play frame picker. Fix: the same f14 frames are made from the BOX frames (bx_idle / bx_run1,
  *  identical rows otherwise: same head swap, same bare hands, same punch), and in a box game a scene skater uses them;
  *  bench run-ins already use box frames (v601boxspr). Goalies, coaches, refs, down / kneel poses: unchanged. */
 try {
  const FRX = RL12.FR, strip = r => r.replace(/[MmnX]/g, '.');
  if (FRX && FRX.bx_idle && FRX.f14_HG0) {
   const A = FRX.bx_idle, idle = A[3].map(strip);
   const head = ['.....oooo.........', '....oooooooo......', '...ooooooooo......', '...oooooSSSSo.....', '...ooooSSSSSSo....', '....ooSSSoSSSo....', '....oSSSSSSSSo....', '.....oSSssSSo.....'];
   const noHelm = rows => rows.map((r, i) => i >= 2 && i <= 9 ? head[i - 2] : r);
   const bare = rows => rows.map(r => r.replace(/G/g, 'S').replace(/g/g, 's'));
   const punch = rows => rows.map((r, i) => i === 12 ? '..ojJJJJJjjjjjjjGG' : i === 13 ? '..ojJJJjJJJJo...gG' : i === 16 ? '..ojJJJJJJJJjjGG..' : r);
   const pbare = rows => rows.map((r, i) => i === 12 ? '..ojJJJJJjjjjjjjSS' : i === 13 ? '..ojJJJjJJJJo...sS' : r);
   if (idle.every(r => r.length === 18)) {
    for (const h of ['H', 'N']) for (const gl of ['G', 'B']) for (const p of [0, 1]) {
     let rows = idle.slice();
     if (h === 'N') rows = noHelm(rows);
     if (p) rows = punch(rows);
     if (gl === 'B') rows = p ? pbare(bare(rows)) : bare(rows);
     FRX['bxf14_' + h + gl + p] = [A[0], A[1], null, rows];
    }
    const r0 = FRX.bx_run1 || A;
    FRX.bxf14_runH = [r0[0], r0[1], null, r0[3].map(strip)];
    L.f14 = 1;
   }
  }
  const hasF = n => !!(RL12.FR && RL12.FR[n]);
  const boxOn = () => { try { return !Wn.__rl_no630scene && !!(game && game.box601); } catch (e) { return false; } };
  const AF0 = Wn.actorFrame14;
  if (typeof AF0 === 'function') Wn.actorFrame14 = function (a) {
   const n = AF0.apply(this, arguments);
   try {
    if (typeof n === 'string' && /^f14_/.test(n) && boxOn() && a && !a.coach && !a.trainer && !a.ref && !a.gk && !(a.pl && a.pl.pos === 'G') && hasF('bx' + n)) { L.scene = (L.scene | 0) + 1; return 'bx' + n; }
   } catch (e) { keep('scene', e); }
   return n;
  };
 } catch (e) { keep('scenedef', e); }
 /* ---------- 6) BOX DRAFT (kill window.__rl_no630bxdraft, read live) ----------
  * Ask (Charlie): box needs the draft option the pro season has. NEW BOX SEASON gets DRAFT? YES / NO (v622bxsetup).
  *  YES: the box teams in the season draft from EVERY box player (all 14 box rosters), with the pro draft's own screen,
  *  snake order, 17 rounds, CPU picks and FINISH (game.js makeDraft / draftRunCpu / finishDraft). Card teams are not in the
  *  draft and keep their cards. If you play as a card team the CPU box teams draft at once. NO: real rosters as before. */
 function boxDraft(Sz, me, order) {
  if (Wn.__rl_no630bxdraft || !Sz || !Sz.box602 || !Wn.BOX601) return false;
  const isBox = id => BOX601.TEAMS.some(t => t.id === id);
  const teams = order.filter(isBox);
  if (teams.length < 2) return false;
  const pool = [];
  for (const t of BOX601.TEAMS) for (const id of t.roster || []) if (PP(id) && pool.indexOf(id) < 0) pool.push(id);
  const rosters = {};
  for (const id of order) rosters[id] = isBox(id) ? [] : (Sz.rosters[id] || []).slice();   // card teams keep theirs
  const D = { order: teams.slice().sort(() => Math.random() - .5), rounds: 17, n: 0, pool: pool, picks: [], rosters: rosters, user: me, box630: 1 };
  Sz.draft = D; Sz.phase = 'draft';
  if (isBox(me)) draftRunCpu(D, me);
  else finishDraft(Sz);   // you play a card team: the CPU box teams draft now
  L.draft = (L.draft | 0) + 1;
  return true;
 }
 L.boxDraft = boxDraft;
 /* ---------- 7) BOX COACH CARDS (kill window.__rl_no630bxcoach, read live) ----------
  * Ask (Charlie): box head coach cards, earned like the field ones, with the box card's ROUND frame.
  *  - every box team gets a head coach (made-up names, like the field coaches); a box coach card is that team's HEAD COACH
  *    card (V232 coach cards, same locker row, same rarity rules), drawn with the rounded box frame (v604card box plate);
  *  - earned: winning a BOX SEASON title with a box team (the game's own title check), each BOX GAME you WIN with a box
  *    team (8 % for that team's coach if you don't have him), and CARD PACKS (same odds as a field coach drop, a box coach
  *    you don't have yet). */
 const BXCOACH = { BXBUF: 'Ronan Kessler', BXTOR: 'Dale McTavish', BXPHI: 'Cal Brennick', BXGEO: 'Wade Holloway', BXHAL: 'Murray Doucette', BXROC: 'Gus Pembrook',
  BXVAN: 'Ike Callander', BXCAL: 'Trent Bergeron', BXSAS: 'Boyd Kinistino', BXSDG: 'Pat Delacroix', BXCOL: 'Hank Ridgeway', BXLVG: 'Vince Calloway', BXOTT: 'Doug Lafreniere', BXOSH: 'Rory Pellett' };
 const bxOn = () => !Wn.__rl_no630bxcoach && !!(Wn.V232 && V232.giveCoach && Wn.BOX601);
 function bxNames() { try { for (const t of BOX601.TEAMS || []) if (!t.coach && BXCOACH[t.id]) t.coach = BXCOACH[t.id]; return true; } catch (e) { return false; } }
 if (!bxNames()) { let n = 0; const iv = setInterval(() => { if (bxNames() || ++n > 40) clearInterval(iv); }, 300); }
 const haveC = tid => { try { return !!V232.coaches()[tid]; } catch (e) { return true; } };
 function giveBx(tid, why) { try { if (!bxOn() || !BXCOACH[tid] || haveC(tid)) return null; bxNames(); const r = V232.giveCoach(tid, why); L.coach = (L.coach | 0) + 1; return r; } catch (e) { keep('coach', e); return null; } }
 L.giveBx = giveBx;
 // packs: same chance as v598new's field coach drop, a box coach you don't own yet
 try {
  const pc0 = Wn.V27 && V27.packCards;
  if (typeof pc0 === 'function') V27.packCards = function (kind, cards, r) {
   const n = pc0.apply(this, arguments);
   try {
    const rnd = typeof r === 'function' ? r : Math.random, DROP = (Wn.WT598 && WT598.COACH_DROP) || { daily: 0.02, basic: 0.03, rare: 0.05, legendary: 0.08 }, p = DROP[kind];
    if (p && bxOn() && rnd() < p) { const L2 = Object.keys(BXCOACH).filter(k => !haveC(k)); if (L2.length) giveBx(L2[Math.floor(rnd() * L2.length) % L2.length], 'CARD PACK'); }
   } catch (e) { keep('bxpack', e); }
   return n;
  };
 } catch (e) { keep('bxpackdef', e); }
 // box game wins: 8 % for your box team's coach
 let lastG = null;
 setInterval(() => {
  try {
   const G = game;
   if (!G || G === lastG || !G.box601 || !G.over || G.online || G.tutorial || G.practice) return;
   lastG = G;
   const me = G.user, sc = G.score || [0, 0];
   if (me && BXCOACH[me] && sc[0] > sc[1] && Math.random() < .08) giveBx(me, 'BOX WIN');
  } catch (e) {}
 }, 700);
 // the RESCUE line shows it
 try {
  const P = Wn.PANEL629;
  if (P && typeof P.line === 'function') { const L0 = P.line; P.line = () => { let s = L0(); if (L.back || L.err.length) s += ' | SAFE back ' + L.back + (L.err.length ? ' ' + L.err[L.err.length - 1] : ''); return s; }; }
 } catch (e) {}
})();
