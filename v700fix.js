/* v700fix.js - BAGGA LAX 1.6.2 / 1.7 (Friday): NEW-PLAYER TEST FIXES (Dec 12 2026). Same file in both trees.
 * Kill all: window.__rl_no700. Each part has its own switch (read live).
 * 1) MASCOT (+ COACH / CREW, v700b) NAME PLATE (__rl_no700mas)
 *    Bug: the lobby mascot stop's "BODIE (BULLS)" ran into the rename pencil; white 1x text unreadable on the white floor.
 *    Cause: v650 fits the long mascot label down to 1x (y+3) but the game puts the pencil at the 2x spot (+3 px) and the
 *    plate has no backing. Fix: dark backing behind the mascot label (like the UNI / role plates), pencil placed 4 px
 *    right of the drawn plate.
 * 2) WHAT'S NEW OFFER (__rl_no700nw)
 *    Bug: on small phones (667x375) the one-time WHAT'S NEW box (v618 offer card) sat over the coach / mascot stop.
 *    Fix: while the lobby is on a crew / coach / mascot stop the offer card docks bottom-right over the PLAY column
 *    (40vw wide), the stop and its buttons stay in view. The tutorial files are not touched.
 * 3) FACEOFF RESULT + BEST (__rl_no700fo, 1.7 only: v636 faceoff, FOA + normal games)
 *    Bug: RAKE vs his CLAMP still said "LOST CLAMP"; BEST sat on RAKE while he showed RAKE.
 *    Cause: the rules are right (BEATS rake>clamp>plunge>rake) - the matchup only speeds the tap bar (x1.25 / x0.82), the
 *    mash bar decides, and the result said WON / LOST "CLAMP" (the tap battle), which reads as the CLAMP move. BEST comes
 *    from his earlier faceoffs (WINGMAN book) and did not follow the move he is showing now.
 *    Fix: YOU WON IT / HE WON IT + a reason line ("RAKE BEAT CLAMP, BUT HE WON THE MASH"); once his move is on screen
 *    and a BEST is lit, BEST = the move that beats it. First faceoff still lights nothing.
 * 4) CAREER LOCK (__rl_no700car)
 *    Bug: with Career locked (no CAREER TICKET) picking CAREER switched the lobby into the Career lobby with START HERE.
 *    Fix: the CAREER tile shows the lock + price (CAREER TICKET 20 DIMES IN YARD SALE); tapping it opens v479's
 *    CAREER MODE LOCKED page (GO TO THE YARD SALE) and the lobby stays where it was. Unlocked: unchanged.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.FIX700) return;
 const LOG = Wn.FIX700 = { err: [], plate: 0, dock: 0, fo: 0, car: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = k => !!(Wn.__rl_no700 || Wn['__rl_no700' + k] || Wn.__rl_v124gb);
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 let FOT = false;   // inside the faceoff UI draw (part 3)

 /* ---------- shared: which lobby stop is showing (5 Hz) ---------- */
 let STOP = null, MASL = '', stT = 0;
 function stopNow() {
  const t = performance.now(); if (t - stT < 200) return STOP; stT = t;
  STOP = null; MASL = '';
  try {
   if (scr() !== 'menu' || !Wn.X650 || typeof X650.state !== 'function') return null;
   const s = X650.state(); STOP = s && s.stop || null;
   if (STOP === 'mascot' && s.id && Wn.MAS660 && typeof MAS660.label === 'function') {
    const p = String(s.id).replace(/^mas:/, '').split('|');
    MASL = MAS660.label(p[0], p[2] || undefined, p[3] || undefined);
   }
   // v700b: the coach / crew stop plates get the same backing (white 1x text on the white floor at 667)
   else if (STOP === 'coach' && s.ctx && s.ctx.coach) MASL = String(s.ctx.coach);
   else if (STOP === 'crew' && s.id && Wn.V17 && V17.BY) MASL = String((V17.BY[s.id] || {}).n || 'CREW').toUpperCase();
  } catch (e) { fail('stop', e); }
  return STOP;
 }

 /* ---------- 1) mascot name plate ---------- */
 let PL = null;   // the plate drawn this frame: { x1, t }
 const plate = (x0, y, w, h) => { rect(Math.round(x0) - 3, y - 2, Math.round(w) + 6, h + 4, 'rgba(5,10,14,.78)'); PL = { x1: Math.round(x0 + w) + 3, t: performance.now() }; LOG.plate++; };
 const isName = (s, y) => !off('mas') && s && typeof s === 'string' && y >= 140 && y <= 156 && /^(mascot|coach|crew)$/.test(stopNow() || '') && MASL && s === MASL;
 try {
  const T0 = Wn.text;
  if (typeof T0 === 'function') {
   const T1 = function (s, x, y, sc, col, al) {
    try {
     if (isName(s, y)) { const k = sc || 1, tw = textW(s, k); plate(al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x, y, tw, 5 * k); }
     else if (FOT && (s === 'LOST CLAMP' || s === 'WON CLAMP')) { const a = [].slice.call(arguments); a[0] = s === 'WON CLAMP' ? 'YOU WON IT' : 'HE WON IT'; return T0.apply(this, a); }
    } catch (e) { fail('text', e); }
    return T0.apply(this, arguments);
   };
   T1.__x700 = 1; Wn.text = T1;
  }
  // v650 squeezes a long label with RK15.miniFit: same plate, the squeeze width
  const hookMini = () => { try { if (!Wn.RK15 || typeof RK15.miniFit !== 'function' || RK15.miniFit.__x700) return !!Wn.RK15; const M0 = RK15.miniFit; const M1 = function (s, cx, y, mw) { try { if (isName(s, Math.round(y))) { const w = Math.min(mw, textW(s, 1)); plate(cx - w / 2, Math.round(y), w, 5); } } catch (e) {} return M0.apply(this, arguments); }; for (const q in M0) try { M1[q] = M0[q]; } catch (e) {} M1.__x700 = 1; RK15.miniFit = M1; return true; } catch (e) { fail('mini', e); return true; } };
  if (!hookMini()) { let n = 0; const iv = setInterval(() => { if (hookMini() || ++n > 40) clearInterval(iv); }, 250); }
  const P0 = Wn.pen32;
  if (typeof P0 === 'function') {
   const P1 = function (x, y, nsc, pid) {
    try { if (!off('mas') && typeof pid === 'string' && pid.indexOf('mas660:') === 0 && PL && performance.now() - PL.t < 60) { const a = [].slice.call(arguments); a[0] = PL.x1 + 4; return P0.apply(this, a); } } catch (e) { fail('pen', e); }
    return P0.apply(this, arguments);
   };
   P1.__x700 = 1; Wn.pen32 = P1;
  }
 } catch (e) { fail('mas', e); }

 /* ---------- 2) WHAT'S NEW offer: off the crew / coach / mascot stop ---------- */
 try {
  const st = D.createElement('style');
  st.textContent = '#t618 .cd.x700dock{left:auto!important;top:auto!important;right:max(6px,env(safe-area-inset-right))!important;bottom:6px!important;transform:none!important;width:min(380px,40vw)!important;max-height:80vh!important}' +
   '#t618 .cd.x700dock .s{font-size:10px!important}';
  (D.head || D.documentElement).appendChild(st);
 } catch (e) { fail('css', e); }
 setInterval(() => {
  try {
   const r = D.getElementById('t618'); if (!r) return;
   for (const el of r.querySelectorAll('.cd')) {
    if (!el.querySelector('[data-o]')) { el.classList.remove('x700dock'); continue; }
    const want = !off('nw') && el.style.display === 'block' && !!stopNow();
    if (want !== el.classList.contains('x700dock')) { el.classList.toggle('x700dock', want); if (want) LOG.dock++; }
   }
  } catch (e) { fail('dock', e); }
 }, 150);

 /* ---------- 3) faceoff: result reason + BEST follows his shown move (1.7) ---------- */
 const BEATS = { rake: 'clamp', clamp: 'plunge', plunge: 'rake' }, BEATEN = { clamp: 'rake', plunge: 'clamp', rake: 'plunge' };

 function reason(B, won) {
  const u = B.lu, c = B.lc, U = String(u || '').toUpperCase(), C = String(c || '').toUpperCase(), who = won ? 'YOU' : 'HE';
  if (!u || !c) return won ? 'YOU WON THE MASH' : u ? 'HE WON THE MASH' : 'NO TAP - HE WON THE MASH';
  if (u === c) return 'BOTH ' + U + ' - ' + who + ' WON THE MASH';
  if (BEATS[u] === c) return won ? U + ' BEAT ' + C : U + ' BEAT ' + C + ', BUT HE WON THE MASH';
  return won ? C + ' BEAT ' + U + ', BUT YOU WON THE MASH' : C + ' BEAT ' + U;
 }
 function hookFo() {
  const DF = Wn.drawFaceoffUI;
  if (typeof DF !== 'function' || DF.__x700) return true;
  const DF1 = function () {
   let G = null, B = null; try { G = game; B = G && G.fo && G.fo.b636; } catch (e) {}
   if (off('fo') || !B || Wn.__rl_no636lock) return DF.apply(this, arguments);
   const F = G.fo; let rs = false, rec0;
   try { if (!B.done && !B.lu && B.lc && B.rec && F.t - B.tc < .6 && B.rec !== BEATEN[B.lc]) { rec0 = B.rec; B.rec = BEATEN[B.lc]; rs = true; LOG.fo++; } } catch (e) { fail('best', e); }
   FOT = true;
   try { return DF.apply(this, arguments); }
   finally {
    FOT = false; if (rs) B.rec = rec0;
    try {
     if (F.phase === 'set' && B.done && B.ex && B.ex.st === 'draw' && !Wn.__rl_no636whis) {
      const won = !!F.x636res, s = reason(B, won), mid = W / 2, tw = textW(s, 1) + 10;
      rect(mid - tw / 2, 73, tw, 10, 'rgba(0,0,0,.72)'); text(s, mid, 75, 1, won ? '#7dff7a' : '#ff9a8a', 'center');
     }
    } catch (e) { fail('why', e); }
   }
  };
  DF1.__x700 = 1; Wn.drawFaceoffUI = DF1; return true;
 }
 // v636 swaps drawFaceoffUI at its own load (before us); a late one: try again for a few seconds
 { let n = 0; const iv = setInterval(() => { try { const d = Wn.drawFaceoffUI; if (d && !d.__x700) hookFo(); } catch (e) {} if (++n > 20) clearInterval(iv); }, 500); hookFo(); }

 /* ---------- 4) Career: locked tile + no Career lobby while locked ---------- */
 const carLocked = () => { try { return !off('car') && !!Wn.V479 && typeof V479.unlocked === 'function' && !V479.unlocked(); } catch (e) { return false; } };
 function lockTile(x, y, w, h) {
  const P = (Wn.V479 && V479.PRICE) || 20, ch = Wn.LOB604 && LOB604.NAV617 && LOB604.NAV617.chunk;
  if (typeof ch === 'function') ch(x, y, w, h, '#8d989d', { flat: 1 }); else { rect(x, y + 2, w, h, '#000'); rect(x, y, w, h, '#0b1a20'); rect(x + 1, y + 1, w - 2, h - 2, '#8d989d'); }
  const lx = x + 5, ly = y + Math.round((h - 9) / 2);   // pixel padlock
  rect(lx + 1, ly, 5, 1, '#0b1a20'); rect(lx + 1, ly, 1, 4, '#0b1a20'); rect(lx + 5, ly, 1, 4, '#0b1a20');
  rect(lx, ly + 4, 7, 5, '#0b1a20'); rect(lx + 3, ly + 5, 1, 2, '#ffd23a');
  const tx = x + 16, mw = w - 22;
  text('CAREER - LOCKED', tx, y + 4, 1, '#0b1a20');
  const s2 = 'CAREER TICKET ' + P + ' DIMES IN YARD SALE';
  if (textW(s2, 1) <= mw) text(s2, tx, y + 13, 1, '#3a1a00');
  else if (Wn.RK15 && typeof RK15.miniFit === 'function') RK15.miniFit(s2, tx + mw / 2, y + 13.5, mw, '#3a1a00', .75);
  else text('TICKET ' + P + ' DIMES - YARD SALE', tx, y + 13, 1, '#3a1a00');
 }
 try {
  const H0 = Wn.hit;
  if (typeof H0 === 'function') {
   const H1 = function (key, x, y, w, h, fn) {
    try {
     if (typeof key === 'string' && key.slice(-15) === 'LOB609 MODE car' && carLocked()) {
      lockTile(x, y, w, h);
      const a = [].slice.call(arguments);
      a[5] = function () {
       const S = Wn.LOBBY609 && LOBBY609.S, m0 = S ? S.mode : null;
       const r = fn.apply(this, arguments);
       try { if (S && S.mode === 'car' && m0 !== 'car' && carLocked()) { S.mode = m0; LOG.car++; if (!(V479.openLock && V479.openLock())) { try { V17.toast('CAREER LOCKED - CAREER TICKET ' + (V479.PRICE || 20) + ' DIMES IN YARD SALE', '#ffd23a'); } catch (e) {} } } } catch (e) { fail('carpick', e); }
       return r;
      };
      return H0.apply(this, a);
     }
    } catch (e) { fail('hit', e); }
    return H0.apply(this, arguments);
   };
   H1.__x700 = 1; Wn.hit = H1;
  }
 } catch (e) { fail('car', e); }
 // a saved / leftover CAREER pick while locked: back to the normal lobby
 setInterval(() => { try { const S = Wn.LOBBY609 && LOBBY609.S; if (S && S.mode === 'car' && carLocked()) { S.mode = null; LOG.car++; } } catch (e) {} }, 300);
})();
