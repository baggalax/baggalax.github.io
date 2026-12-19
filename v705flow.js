/* v705flow.js - BAGGA LAX 1.6.2 / 1.7 (Friday): FEWER SCREENS BEFORE A QUICK GAME + CARD-TEAM HELP ON ONLINE.
 * Bug (playtest): quick game = 6 screens before the faceoff: matchup, 3 YES/NO questions (card players, item effects,
 *  2-pointers) EVERY time, a 2nd GET READY matchup screen (pregame), a DIME TOSS. Online with no card team: a 6-card tour.
 * Cause: v35 (qb35) asks on every visit to the matchup (V332.needAsk / V333Q.need = once per visit); game.js always runs the
 *  pregame screen and the coin toss (coinOn15) before the opening faceoff.
 * Fix (offline FIELD quick games only; online, box, FOA, seasons and every other mode exactly as before):
 *  - the 3 questions are asked once ever (brand-new players: never, saved defaults); after that the saved answers are used.
 *    They live in PLAY > SETTINGS > QUICK GAME RULES (same 3 toggles, same saved values: CP2319.quick, V333Q fx / tp).
 *  - PLAY on the matchup goes straight to the faceoff: no 2nd GET READY, no dime toss (ends stay the default, the opening
 *    faceoff decides possession).
 *  - ONLINE / LOCKER LEAGUE with an account and no card team: v598's MAKING A CARD TEAM tour cut to 3 cards on the real
 *    buttons (ADD CARD TEAM, pick 12+ cards with a goalie + a head coach - box card teams need a BOX coach, SAVE), then the
 *    card team builder opens (v600ct: SAVE returns to Locker League).
 * NEW key rl_qask705 (questions asked once). Kill: __rl_no705flow (this file), master __rl_no705new.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.FLOW705) return;
 const off = () => !!(Wn.__rl_no705flow || Wn.__rl_no705new || Wn.__rl_v124gb);
 const F = Wn.FLOW705 = { err: [], log: [], skipPre: 0, skipCoin: 0, skipAsk: 0 };
 if (off()) return;
 const fail = (w, e) => { try { if (F.err.length < 20) F.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); } catch (x) {} };
 const lsG = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsS = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 const G0 = () => { try { return game; } catch (e) { return null; } };
 const isNew = () => !!(Wn.OB705 && OB705.isNew && OB705.isNew());
 const quickField = G => { try { if (!G || G.tutorial || G.practice || G.online || G.box601 || G.wgame) return false; const m = G.meta || {}; if (m.online || m.box601 || m.foa636 || m.locked || m.ranked) return false; return (G.mode || (typeof menuSel !== 'undefined' && menuSel.mode)) === 'quick' && !(Wn.RLNET && RLNET.inGame); } catch (e) { return false; } };
 F.quickField = quickField;

 /* ---- 1) the 3 questions: once ever ---- */
 const asked = () => !!lsG('qask705', 0) || isNew();
 const mark = () => { try { V332.markAsked35(); } catch (e) {} try { V333Q.markAsked35(); } catch (e) {} };
 try { if (Wn.V332 && typeof V332.needAsk === 'function') { const N0 = V332.needAsk; V332.needAsk = function () { if (!off() && asked()) return false; return N0.apply(this, arguments); }; } } catch (e) { fail('v332', e); }
 try { if (Wn.V333Q && typeof V333Q.need === 'function') { const N1 = V333Q.need; V333Q.need = function () { if (!off() && asked()) return false; return N1.apply(this, arguments); }; } } catch (e) { fail('v333', e); }
 function wrapNG() {
  try {
   const NG = Wn.newGame; if (typeof NG !== 'function' || NG.__f705) return;
   const w = function (user, opp, mode, home, meta) { try { if (!off() && mode === 'quick' && !(meta && meta.online) && asked()) { mark(); F.skipAsk++; } } catch (e) {} return NG.apply(this, arguments); };
   w.__f705 = 1; w.__a35 = NG.__a35; w.__a333 = NG.__a333; Wn.newGame = w;
   const OL = Wn.openLineup; if (typeof OL === 'function' && !OL.__f705) { const w2 = function (t, s, back) { try { if (!off() && back === 'matchup' && asked()) mark(); } catch (e) {} return OL.apply(this, arguments); }; w2.__f705 = 1; w2.__a35 = OL.__a35; Wn.openLineup = w2; }
  } catch (e) { fail('ng', e); }
 }
 wrapNG(); setInterval(wrapNG, 1500);
 // the one time it is asked (an existing player's first quick game after this update): remember it
 setInterval(() => { try { if (!off() && !lsG('qask705', 0) && (D.getElementById('qb35') || D.getElementById('ask332'))) { lsS('qask705', 1); F.log.push('asked once'); } } catch (e) {} }, 400);

 /* ---- 2) no 2nd GET READY, no dime toss ---- */
 try { const CO = Wn.coinOn15; if (typeof CO === 'function') Wn.coinOn15 = function (G) { if (!off() && quickField(G) && !(G.coin && G.coin.online)) { F.skipCoin++; return false; } return CO.apply(this, arguments); }; } catch (e) { fail('coin', e); }
 setInterval(() => { try { const G = G0(); if (!off() && G && SCR() === 'pregame' && quickField(G) && (G.preT || 0) < 99) { G.preT = 99; F.skipPre++; } } catch (e) { fail('pre', e); } }, 30);

 /* ---- 3) SETTINGS > QUICK GAME RULES ---- */
 let pop = null;
 function rulesPop() {
  if (pop) pop.remove();
  pop = D.createElement('div'); pop.id = 'qr705';
  pop.style.cssText = 'position:fixed;inset:0;z-index:9002;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.66);font:bold 11px/1.25 "Courier New",ui-monospace,monospace;text-transform:uppercase;color:#cfe';
  const rows = [['cp', 'CARD PLAYERS', 'YOUR PLAYER + LEGACY CARDS CAN BE SUBBED IN', () => { try { return !!CP2319.quick(); } catch (e) { return false; } }, v => { try { CP2319.quick(!!v); } catch (e) {} }],
   ['fx', 'ITEM EFFECTS', 'GEAR, STICKS + TEAM CREW WORK (NO = LOOKS ONLY)', () => { try { return !!V333Q.fxGet(); } catch (e) { return true; } }, v => { try { V333Q.fxSet(!!v); } catch (e) {} }],
   ['tp', '2-POINTERS', 'GOALS FROM OUTSIDE THE DOTTED ARC COUNT 2', () => { try { return !!V333Q.tpGet(); } catch (e) { return false; } }, v => { try { V333Q.tpSet(!!v); } catch (e) {} }]];
  const box = D.createElement('div'); box.style.cssText = 'background:#14222b;border-top:2px solid #ffcc33;box-shadow:0 3px 0 #000;padding:6px 12px 8px;max-width:96%';
  box.innerHTML = '<div style="color:#ffcc33;font-size:15px;text-align:center;margin-bottom:4px">QUICK GAME RULES</div>';
  for (const r of rows) {
   const line = D.createElement('div'); line.style.cssText = 'display:flex;align-items:center;gap:8px;margin:3px 0';
   line.innerHTML = '<div style="flex:1"><div style="color:#fff;font-size:13px">' + r[1] + '</div><div style="font-size:9px;color:#8fe3f0">' + r[2] + '</div></div>';
   const paint = () => { const v = r[3](); y.style.background = v ? '#ffd23a' : '#3a4a55'; y.style.color = v ? '#0b1a20' : '#cfe'; n.style.background = !v ? '#ffd23a' : '#3a4a55'; n.style.color = !v ? '#0b1a20' : '#cfe'; };
   const mk = (lab, v) => { const b = D.createElement('button'); b.type = 'button'; b.textContent = lab; b.style.cssText = 'font:inherit;font-size:13px;min-width:60px;min-height:40px;border:0;box-shadow:0 2px 0 #000'; b.onclick = e => { e.preventDefault(); e.stopPropagation(); r[4](v); paint(); try { SFX.tap && SFX.tap(); } catch (x) {} }; line.appendChild(b); return b; };
   const y = mk('YES', true), n = mk('NO', false); paint(); box.appendChild(line);
  }
  const done = D.createElement('button'); done.type = 'button'; done.textContent = 'DONE'; done.style.cssText = 'font:inherit;font-size:14px;width:100%;min-height:40px;margin-top:6px;border:0;box-shadow:0 2px 0 #000;background:#7dff7a;color:#0b1a20';
  done.onclick = e => { e.preventDefault(); e.stopPropagation(); lsS('qask705', 1); pop.remove(); pop = null; }; box.appendChild(done);
  pop.appendChild(box); ['pointerdown', 'touchstart'].forEach(t => pop.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  D.body.appendChild(pop);
 }
 F.rulesPop = rulesPop;
 try {
  const DS0 = Wn.drawSettings;
  if (typeof DS0 === 'function') Wn.drawSettings = function (inGame) {
   const r = DS0.apply(this, arguments);
   try {
    if (!off() && !inGame && typeof hit === 'function') {
     const all = (typeof uiSpecs !== 'undefined' ? uiSpecs : []);
     const dn = all.find(u => String(u.label || '') === 'DONE' && u.h > 20);
     if (dn) {
      const w = Math.round(dn.w), h = 9, x2 = Math.round(dn.x), yy = Math.round(dn.y - h - 2);
      rect(x2, yy + 1, w, h, '#000'); rect(x2, yy, w, h, '#ffd23a'); rect(x2, yy, w, 1, 'rgba(255,255,255,.35)');
      text('QUICK GAME RULES', x2 + w / 2, yy + 2, 1, '#0b1a20', 'center');
      hit('QR705', x2, yy, w, h, () => rulesPop(), 'QUICK GAME RULES');
     }
    }
   } catch (e) { fail('settings', e); }
   return r;
  };
 } catch (e) { fail('ds', e); }

 /* ---- 4) online, no card team: 3-card version of v598's MAKING A CARD TEAM, then the builder ---- */
 try {
  const WT = Wn.WT598;
  if (WT && WT.PARTS && WT.PARTS.C) {
   const H = re => ({ hit: re });
   const C0 = WT.PARTS.C.steps.slice();
   const C3 = [
    { go: 'teams', t: H(/ADD CARD TEAM$/), tip: 'ONLINE NEEDS A CARD TEAM. STEP 1: IN TEAMS + RATINGS, TAP ADD CARD TEAM.' },
    { go: 'teams', t: H(/ADD CARD TEAM$/), tip: 'STEP 2: PICK 12+ PLAYER CARDS WITH A GOALIE (YOUR 13 ROOKIE CARDS COUNT) + A HEAD COACH CARD. BOX CARD TEAMS NEED A BOX COACH.' },
    { go: 'teams', t: H(/ADD CARD TEAM$/), tip: 'STEP 3: TAP SAVE. YOU GO STRAIGHT BACK TO ONLINE. NEXT = OPEN THE BUILDER NOW.' }
   ];
   const apply = () => { WT.PARTS.C.steps = off() ? C0 : C3; };
   apply(); setInterval(apply, 2000);
   // the tour ends (done or skipped) with no card team = open the builder (v600ct.make: SAVE / BACK -> Locker League)
   let seenC = (lsG('rl_wt598', {}) || {}).c || null;
   try { seenC = (JSON.parse(localStorage.getItem('rl_wt598') || '{}') || {}).c || null; } catch (e) {}
   setInterval(() => {
    try {
     if (off()) return;
     let c = null; try { c = (JSON.parse(localStorage.getItem('rl_wt598') || '{}') || {}).c || null; } catch (e) {}
     if (c && c !== seenC) {
      seenC = c;
      const teams = (V33.D.pro || []).concat(V33.D.col || []).filter(t => SZ_REG[t.id]);
      if (c === 'done' && !teams.length && Wn.CT600) setTimeout(() => { try { CT600.make('ll'); F.log.push('builder opened'); } catch (e) { fail('make', e); } }, 300);
     }
    } catch (e) { fail('ct', e); }
   }, 400);
  }
 } catch (e) { fail('wt', e); }
 /* ---- 5) Live-Ops cache race (Jonny QA round 8, 1.6): a cached Live-Ops config with v664 rows is accepted (v502live,
  *  loaded from index.html) before v664 registers those ids, so they are dropped ("ignored N") until the next refresh.
  *  When the cache was the source and some of its rows are now known, it is accepted once more through v502's own
  *  path (__rlLiveForce + LIVEOPS.refresh = accept(raw)), then the source label goes back to 'cache'. ---- */
 let lo5 = 0;
 const lo5iv = setInterval(() => {
  try {
   if (++lo5 > 60) { clearInterval(lo5iv); return; }
   const L = Wn.LIVEOPS; if (!L || !L.ready || !L.catalog || !L.refresh || !L.cfg) return;
   if (L.src !== 'cache') { if (L.src === 'net') clearInterval(lo5iv); return; }
   let raw = null; try { raw = JSON.parse(localStorage.getItem('rl_liveops502') || 'null'); } catch (e) {}
   if (!raw) { clearInterval(lo5iv); return; }
   const known = new Set(L.catalog().map(c => c.id)), have = new Set((L.cfg.shop || []).concat(L.cfg.specials || []).map(r => r.id));
   const miss = (raw.shop || []).concat(raw.specials || []).filter(r => r && typeof r.id === 'string' && known.has(r.id) && !have.has(r.id));
   if (!miss.length) return;
   Wn.__rlLiveForce = raw; try { L.refresh(); } finally { delete Wn.__rlLiveForce; }
   L.src = 'cache'; F.log.push('liveops cache re-accepted +' + miss.length); clearInterval(lo5iv);
  } catch (e) { fail('lo5', e); }
 }, 500);
})();
