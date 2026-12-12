/* v627tut.js - BAGGA LAX 1.6 B27 (Friday): WHAT'S NEW + BOX TUTORIAL ONCE FOR EVERYONE, NEW BTB / FAKE RANGE TEXT
 * Bug (Charlie, device): after the update the WHAT'S NEW controls tutorial did not show; the first BOX game showed no box
 *  tutorial.
 * Cause (v618tut.js): WHAT'S NEW is offered only while rl_tut618.nw is 0 and never to a save that started fresh (fresh
 *  sets nw = 1); every player who saw it in B16-B26 (or started fresh) has nw = 1, so an update never shows it again.
 *  The box tutorial auto-starts only for a FRESH save (S.fresh && !S.box): an existing save never gets it (the box entry
 *  route is fine: v618's box tick reads any live box game).
 * Fix (new seen key rl_tut627 = { v:1, nw, box }; old keys untouched):
 *  - WHAT'S NEW (PLAY IT / NOT NOW) is offered once on the lobby to every save that has not seen the B27 one (existing saves
 *    and fresh installs, fresh ones after their UI + MAIN onboarding). Seen = written when the card shows. v618's own
 *    offer stays quiet (nw set in memory) so it is never offered twice.
 *  - BOX TUTORIAL: the first offline, non-practice box game of every save that has not seen it runs it once (v618's own
 *    box tick, same freeze / SKIP); seen = written when it starts. Brand-new saves: the same single run.
 *  - Text: MAIN / WHAT'S NEW BTB + FAKE steps (pull back from the button, hand starts on it), box FAKE FIRST + BUTTONS
 *    cards, HELP controls list: "pull back from BTB / FAKE to shoot from range". Steps stay skippable.
 * Kill: window.__rl_no627tut (read at load: B26 texts and v618 rules). No ids, other keys, rules or net messages changed.
 */
(function () {
 'use strict';
 const Wn = window, T = Wn.TUT618;
 if (Wn.TUT627 || !T || !T.GM || !T.S || Wn.__rl_no627tut || Wn.__rl_no618tut || Wn.__rl_v124gb) return;
 const X = Wn.TUT627 = { err: [], log: [] };
 const fail = (w, e) => { try { if (X.err.length < 12) X.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); } catch (x) {} };
 const rt = () => performance.now() / 1e3;
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const K = Object.assign({ v: 1, nw: 0, box: 0 }, lsG('tut627', {}) || {});
 const save = () => lsS('tut627', K);
 X.K = K;
 const online = () => { try { const G = G0(); return !!(G && (G.online || G.meta && G.meta.online)) || !!(Wn.RLNET && RLNET.inGame); } catch (e) { return false; } };

 /* ---------- texts ---------- */
 const SLOT = { btb: 's1', fake: 's2' };
 const bR = k => { try { const r = HUD614.btns && HUD614.btns[k] || HUD614.layout()[SLOT[k]]; return r || null; } catch (e) { return null; } };
 const ctr = r => r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null;
 const rangeOn = () => !Wn.__rl_no627range && !!Wn.RNG627;
 try {
  if (rangeOn()) {
   const GM = T.GM, BX = T.BOXS;
   if (GM.btb) { GM.btb.s = 'FAR OUT: PRESS ON BTB AND PULL BACK (DRAG AWAY FROM THE BUTTON). AIM LIKE A NORMAL SHOT - THE CIRCLES GO PURPLE. LET GO = BTB SHOT. BACK ONTO BTB = CANCEL.'; GM.btb.g = () => [{ k: 'pull', a: () => ctr(bR('btb')), v: [-36, 6] }]; }
   if (GM.fake) { GM.fake.s = 'FAR OUT: PRESS ON FAKE AND PULL BACK, AIM (SMALL RED CIRCLES), LET GO = FAKE SHOT: HE PUMPS, THE GOALIE BITES, THEN HE SHOOTS. CLOSE IN: TAP FAKE, THEN A CIRCLE.'; GM.fake.g = () => [{ k: 'pull', a: () => ctr(bR('fake')), v: [-36, 6] }]; }
   if (BX && BX.bf) BX.bf.s = 'A GOAL NEEDS A FAKE FIRST. CLOSE IN: TAP FAKE, THEN A CIRCLE, THEN SHOOT THE OTHER SIDE. FAR OUT: PRESS ON FAKE AND PULL BACK = FAKE SHOT.';
   if (BX && BX.bb) BX.bb.s = 'SAME RIGHT-SIDE STACK AS FIELD (BULL, BTB, FAKE, JUMP / CHECK, SWITCH). PULL BACK FROM BTB / FAKE TO SHOOT FROM RANGE. DOUBLE-TAP JUMP = DIVE.';
   const C = T.CTL || [];
   for (const r of C) {
    if (r[0] === 'BTB') r[1] = 'FAR OUT: PRESS ON BTB + PULL BACK = BTB SHOT (BACK ON THE BUTTON = CANCEL). CLOSE IN: TAP, THEN A CIRCLE. TAP + TEAMMATE = BTB PASS.';
    if (r[0] === 'FAKE') r[1] = 'FAR OUT: PRESS ON FAKE + PULL BACK = FAKE SHOT. CLOSE IN: TAP, THEN A CIRCLE. TAP + TEAMMATE = FAKE PASS.';
   }
  }
 } catch (e) { fail('text', e); }
 // SETTINGS > CONTROLS (phone page): one line on the free row under PASS MODE
 try {
  const PM = Wn.V472PASS;
  if (PM && typeof PM.drawCtl === 'function') {
   const DC0 = PM.drawCtl;
   PM.drawCtl = function (o) {
    const r = DC0.apply(this, arguments);
    try { if (rangeOn() && o && o.phone && !o.pad) text('PULL BACK FROM BTB / FAKE TO SHOOT FROM RANGE', W / 2, 158, 1, '#d9b8ff', 'center')   /* B30: moved down off the button row (Charlie) */; } catch (e) { fail('ctl', e); }
    return r;
   };
  }
 } catch (e) { fail('pm', e); }

 /* ---------- once-only: WHAT'S NEW ---------- */
 const S = T.S;
 if (!K.nw) S.nw = 1;   // v618's old offer stays quiet; the B27 one below is offered instead (memory only)
 let freeAt = 0;
 setInterval(() => {
  try {
   if (K.nw || T.on || online() || (T.offerUp && T.offerUp())) { freeAt = 0; return; }
   if (S.cur || S.fresh && (!S.ui || !S.main)) { freeAt = 0; return; }   // onboarding / a resumed tutorial first
   if (S.fresh && !Wn.__rl_no641nwfresh) { K.nw = 1; save(); X.log.push('nw skipped: new player'); return; }   // 1.7 Charlie: a new player only gets MAIN, BOX (on BOX) and the card-team one (on ONLINE) - WHAT'S NEW is for old saves
   if (!T.ofree()) { freeAt = 0; return; }
   if (!freeAt) freeAt = rt();
   if (rt() - freeAt < 1.5) return;
   K.nw = 1; save(); X.log.push('nw offered');
   T.offer('WHAT\'S NEW', 'NEW: DOUBLE-TAP JUMP = DIVE (SHOOT IN THE AIR). PULL BACK FROM BTB / FAKE TO SHOOT FROM RANGE (PURPLE = BTB, RED = FAKE). PLUS BULL, JUMP, CHECK, SWITCH, "?" SHOTS, FAKE + BTB PASSES, YOUR OWN BUTTON LAYOUT. ABOUT 2 MINUTES.', 'PLAY IT', 'NOT NOW',
    () => { X.log.push('nw play'); T.start('nw', 0); },
    () => { X.log.push('nw skip'); S.nw = 1; try { T.save(); } catch (e) {} try { menuMsg = { s: 'WHAT\'S NEW IS IN HELP (?) ANY TIME', t: 2 }; } catch (e) {} });
  } catch (e) { fail('nw', e); }
 }, 300);

 /* ---------- once-only: BOX TUTORIAL (first box game) ---------- */
 let want = null;
 setInterval(() => {
  try {
   if (K.box) return;
   const G = G0();
   if (T.on === 'box' || G && G.box601 && G.t618b) { K.box = 1; save(); want = null; X.log.push('box started'); return; }
   if (!G || !G.box601 || G.practice || G.over || online() || G.t618b) return;
   if (!T.boxWant) { T.boxWant = 'b627'; want = G; }   // v618's box tick starts it on the first live moment (your ball)
  } catch (e) { fail('box', e); }
 }, 200);
})();
