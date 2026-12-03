/* v622boxlay.js - BAGGA LAX 1.6 B22 (Friday): SEPARATE BOX BUTTON LAYOUT
 * Ask (Charlie): in EDIT BUTTON LAYOUT, with the FIELD / BOX switch on BOX, moving or hiding buttons saves a BOX layout of its
 *  own. Field and box each keep their own positions and hidden buttons; box games (and box practice) use the box layout,
 *  field games the field layout; RESET resets only the layout shown.
 * Was: one layout (rl_btnlay617 positions, rl_btnhide619 hidden) for both; the switch only changed the background.
 * Fix (kill window.__rl_no622boxlay, read live = one shared layout again):
 *  - New keys rl_btnlay622b / rl_btnhide622b hold the box layout. First run: whatever is saved now is copied into them
 *    (marker rl_btnlay622m), so nobody's setup changes. The old keys stay the FIELD layout (unchanged format).
 *  - The two old keys are read / written through the box keys whenever the context is box: the editor showing BOX, or (editor
 *    closed) a box game / box practice (game.box601). v617hud / v621edbg code is unchanged.
 *  - Editor: each view keeps its own unsaved edits while you switch FIELD <-> BOX (positions, hidden list, RESET); SAVE writes
 *    both views that were touched, CANCEL drops both.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BOXLAY622 || !Wn.HUD617 || !HUD617.ED) return;
 const L = Wn.BOXLAY622 = { redir: 0, saves: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 10) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 140)); };
 const off = () => !!(Wn.__rl_no622boxlay || Wn.__rl_v124gb);
 const KF = 'rl_btnlay617', HF = 'rl_btnhide619', KB = 'rl_btnlay622b', HB = 'rl_btnhide622b', MIG = 'rl_btnlay622m';
 const ED = HUD617.ED, S0 = Storage.prototype;
 const g0 = S0.getItem, s0 = S0.setItem, r0 = S0.removeItem;
 // first run: copy the current layout into the box keys
 try { if (!g0.call(localStorage, MIG)) { const a = g0.call(localStorage, KF), b = g0.call(localStorage, HF); if (a != null && g0.call(localStorage, KB) == null) s0.call(localStorage, KB, a); if (b != null && g0.call(localStorage, HB) == null) s0.call(localStorage, HB, b); s0.call(localStorage, MIG, '1'); } } catch (e) { fail('mig', e); }
 let force = null;   // 'B' | 'F' while this file writes a view itself
 const boxCtx = () => {
  if (force) return force === 'B';
  try { if (ED.open) return !!(Wn.EDBG621 && EDBG621.box); } catch (e) {}
  try { return !!(typeof game !== 'undefined' && game && game.box601); } catch (e) { return false; }
 };
 const map = k => (k === KF ? KB : k === HF ? HB : null);
 S0.getItem = function (k) { if (this === localStorage && !off() && map(k) && boxCtx()) { L.redir++; return g0.call(this, map(k)); } return g0.apply(this, arguments); };
 S0.setItem = function (k, v) { if (this === localStorage && !off() && map(k)) { const r = boxCtx() ? s0.call(this, map(k), v) : s0.apply(this, arguments); if (k === KF) afterSave(); return r; } return s0.apply(this, arguments); };
 S0.removeItem = function (k) { if (this === localStorage && !off() && map(k)) { const r = boxCtx() ? r0.call(this, map(k)) : r0.apply(this, arguments); if (k === KF) afterSave(); return r; } return r0.apply(this, arguments); };
 // editor: one stash per view
 let stash = {}, mine = false;
 const view = () => (Wn.EDBG621 && EDBG621.box ? 'B' : 'F');
 const snap = () => ({ pos: JSON.parse(JSON.stringify(ED.pos)), hid: ED.hid ? JSON.parse(JSON.stringify(ED.hid)) : null, custom: ED.custom, moved: !!ED.moved, reset: !!ED.reset, hid0: JSON.stringify(ED.hid0 || null) });
 const EO0 = HUD617.edOpen;
 HUD617.edOpen = function () { const f0 = force; if (!off()) force = view(); let r; try { r = EO0.apply(this, arguments); } finally { force = f0; }   /* v617 edOpen reads the keys before ED.open is set: read the shown view's */ try { if (!mine) stash = {}; ED.moved = false; ED.hid0 = ED.hid ? JSON.parse(JSON.stringify(ED.hid)) : null; } catch (e) {} return r; };
 if (Wn.EDBG621 && typeof EDBG621.toggle === 'function') {
  const T0 = EDBG621.toggle;
  EDBG621.toggle = function () {
   if (off() || !ED.open) return T0.apply(this, arguments);
   try { stash[view()] = snap(); } catch (e) { fail('snap', e); }
   const r = T0.apply(this, arguments);
   try {
    const tab = ED.tab, v = view(), st = stash[v];
    if (st) { ED.pos = st.pos; ED.hid = st.hid; ED.custom = st.custom; ED.moved = st.moved; ED.reset = st.reset; ED.hid0 = JSON.parse(st.hid0); }
    else { mine = true; try { HUD617.edOpen(); } finally { mine = false; } }
    ED.tab = tab;
    delete stash[v];
   } catch (e) { fail('toggle', e); }
   return r;
  };
 }
 // SAVE (v617 edSave writes the shown view through the keys above, then closes): write the other view if it was touched
 let pend = false;
 function afterSave() {
  if (pend || force || !ED.open) return; pend = true;
  Promise.resolve().then(() => {
   pend = false;
   try {
    for (const v of Object.keys(stash)) {
     const st = stash[v]; force = v;
     try {
      if (st.moved || (st.custom && !st.reset)) { const o = { v: 1, O: {}, D: {} }; for (const t of ['O', 'D']) for (const k in st.pos[t]) { const p = st.pos[t][k]; o[t][k] = [+(p.cx / W).toFixed(4), +(p.cy / H).toFixed(4)]; } localStorage.setItem(KF, JSON.stringify(o)); }
      else if (st.reset) localStorage.removeItem(KF);
      if (st.hid && JSON.stringify(st.hid) !== st.hid0) { if (!st.hid.O.length && !st.hid.D.length) localStorage.removeItem(HF); else localStorage.setItem(HF, JSON.stringify({ v: 1, O: st.hid.O, D: st.hid.D })); }
      L.saves++;
     } finally { force = null; }
    }
   } catch (e) { fail('save2', e); }
   stash = {};
  });
 }
 // a drop that sticks marks the view as moved (v617 sets ED.moved itself; kept per view in the stash)
})();
