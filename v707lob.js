/* v707lob.js - BAGGA LAX 1.6.2 / 1.7 (Friday, Dec 16): QUICK GAME LOBBY TEAM. Kill switch (all): window.__rl_no707lob.
 * Bug (Charlie, 1.6): items equipped on the quick lobby team did not show in pregame / in game. Cause: the lobby team
 *  (qteam16, where its gear saves) was picked AGAIN on PICK YOUR TEAM, which opened on PRO: college PENNSYLVANIA (CPSU)
 *  in the lobby, pro PENNSYLVANIA (ATL) tapped -> a different team with an empty gear store.
 * Feature (Charlie): the quick lobby team is picked in the lobby and is the team you play.
 *  1) LOBBY TEAM PICKER: tap the team name at the top of the QUICK GAME lobby (small TEAM chip). It opens the game's own
 *     PICK YOUR TEAM screen (PRO / WORLD / COLLEGE / N/A / COLLAB / MY TEAMS = card teams) on the lobby team's section,
 *     plus a BOX tab (every box team) and SEASON TEAM. The pick goes back to the lobby; it saves by team id (field:
 *     qteam16 as before, '@season' for the season team; box: new key rl_lob707 { fmt: 'box', id }).
 *  2) PLAY in the quick lobby opens one pop-up at once: FIELD row + BOX row. The lobby team's format row has USE LOBBY TEAM
 *     (team name; straight to PICK OPPONENT with that team id) + PICK NEW TEAM; the other format only PICK <FORMAT> TEAM.
 *     Kill __rl_no707lobpop (the old FIELD / BOX step). Tab row: PRO / WORLD / COLLEGE / N/A / COLLAB / BOX, one size.
 *     BOX lists every box team: your box card teams (gold edge), the 14 city teams, box N/A (purple) + box collab (pink).
 *  3) The SEASON <TEAM> / WORLD <TEAM> / <COLLEGE> SEASON entries are gone from quick PICK YOUR TEAM (pick the season team
 *     as lobby team instead). Old saves keep their lobby team ('@season' and season-team ids still load).
 *  4) PRACTICE / PLAYMAKER use the lobby team (a box lobby team = box practice / box playmaker, v609flow's own path).
 *  5) Gear: a box team's quick-lobby gear (its quick store) is what its quick box game wears; practice games wear the
 *     practice team's gear like a quick game (gameStart skipped practice). Kill __rl_no707lobgear.
 * No game.js / items17 edits; ids, existing storage keys and the net protocol unchanged. Read-back: window.LOB707.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.LOB707) return;
 const LOG = Wn.LOB707 = { err: 0, last: null, picks: [], prompts: [], starts: [] };
 const fail = (w, e) => { LOG.err++; LOG.last = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const off = () => !!(Wn.__rl_no707lob || Wn.__rl_v124gb);
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const LK = 'lob707';
 const F9 = () => (Wn.FLOW609 && FLOW609.S) || null;
 const boxOn = () => { try { return !!(Wn.BOX601 && BOX601.on()); } catch (e) { return false; } };
 // every box team type: your box card teams, the box city teams, box N/A teams, box collab teams (X631.TM)
 const X6 = () => Wn.X631 || null;
 function boxPool() {
  const card = [], city = [], na = [], col = [];
  try { if (Wn.BCT612 && BCT612.list) for (const t of BCT612.list()) { const z = typeof SZ_REG !== 'undefined' && SZ_REG[t.id]; if (z) card.push(z); } } catch (e) {}
  try { for (const t of (BOX601.TEAMS || [])) city.push(t); } catch (e) {}
  try { const x = X6(); if (x && x.TM) for (const id in x.TM) (x.TM[id].collab ? col : na).push(x.TM[id]); } catch (e) {}
  return { card, city, na, col, all: card.concat(city, na, col) };
 }
 const xOwned = id => { try { const x = X6(); return !(x && x.TM && x.TM[id]) || !!x.owned(id); } catch (e) { return true; } };
 const built = new Set();
 function regX(id) {   // a box N/A / collab team needs T(id): kept in GH_REG while it is the lobby team (X631's own sync may drop it)
  try { const x = X6(); if (!(x && x.TM && x.TM[id]) || !xOwned(id)) return; if (typeof GH_REG !== 'undefined' && GH_REG[id] !== x.TM[id]) GH_REG[id] = x.TM[id]; if (!built.has(id)) { built.add(id); try { x.buildPlayers && x.buildPlayers(); } catch (e) {} } } catch (e) {}
 }
 let regAt = 0;
 function boxReg(force) {
  try { const t = performance.now(); if (!force && t - regAt < 800) return true; regAt = t; BOX601.build(); BOX601.reg(true); const v = LS.get(LK, null); if (v && v.id) regX(v.id); return true; } catch (e) { fail('reg', e); return false; }
 }
 function lobBox() {   // the box team in the quick lobby, or null
  if (off()) return null;
  try { const v = LS.get(LK, null); if (!v || v.fmt !== 'box' || !boxOn()) return null; if (!boxPool().all.some(t => t.id === v.id) || !xOwned(v.id)) return null; return v.id; } catch (e) { return null; }
 }
 const setBox = (id, sea) => { try { LS.set(LK, sea ? { fmt: 'box', id: id, sea: 1 } : { fmt: 'box', id: id }); } catch (e) {} };
 const boxSea = () => { try { const v = LS.get(LK, null); return !!(v && v.sea && lobBox()); } catch (e) { return false; } };
 const clearBox = () => { try { if (LS.get(LK, null)) LS.set(LK, null); } catch (e) {} };
 // only the QUICK GAME lobby (career and other modes reuse the 'quick' page: their mode is not 'quick')
 const quickLobby = () => { try { return scr() === 'menu' && Wn.M37 && M37.page === 'quick' && !!Wn.LOBBY609 && LOBBY609.S.mode === 'quick' && !LOBBY609.S.list; } catch (e) { return false; } };
 const ptOn = () => { const s = F9(); return !!(s && (s.pt || s.pmBox)); };
 const tname = id => { try { const t = T(id); return String((t && t.name) || id).toUpperCase(); } catch (e) { return String(id); } };

 /* ---------- the box lobby team is the quick lobby team (qTeam16 -> lobbyTeam / lobbyIds / gear store) ---------- */
 { const Q0 = Wn.qTeam16;
  if (typeof Q0 === 'function') Wn.qTeam16 = function () {
   try { if (!ptOn()) { const b = lobBox(); if (b) { boxReg(false); regX(b); const t = T(b); if (t && t.id === b) return b; } } } catch (e) { fail('q16', e); }
   return Q0.apply(this, arguments);
  };
 }

 // a box lobby team is never the season team: the '@season' flag (qteam16) must not pick the season gear store for it
 { const S0 = Wn.qsz286;
  if (typeof S0 === 'function') Wn.qsz286 = function () { try { if (!ptOn() && lobBox()) return boxSea(); } catch (e) {} return S0.apply(this, arguments); };
 }

 /* ---------- lobby team picker (PICK YOUR TEAM, lobby mode) ---------- */
 let LP = null;   // { box: bool }
 function sectionOf(id) {
  try { const g = Wn.COL25 && COL25.groups ? COL25.groups() : null; if (g && Array.isArray(g.COLLEGE) && g.COLLEGE.indexOf(id) >= 0) return 'COLLEGE'; } catch (e) {}
  try { if (typeof WTEAMS !== 'undefined' && WTEAMS.some(t => t && t.id === id)) return 'WORLD'; } catch (e) {}
  try { if (typeof GH_REG !== 'undefined' && GH_REG[id]) return 'N/A'; } catch (e) {}
  return 'PRO';
 }
 function openPicker() {
  if (off()) return;
  const b = lobBox(); let cur = null; try { cur = b || qTeam16(); } catch (e) {}
  LP = { box: !!b, cur: cur, hl: 0, sea: null };
  try { menuSel.mode = 'quick'; } catch (e) {}
  LOG.picks.push('open');
  if (b) { sideBox(); return; }
  if (cur && typeof gscTab501 === 'function') { try { gscTab501(sectionOf(cur)); } catch (e) {} }
  screen = 'pickTeam';
  try { panelDirty(); } catch (e) {}
 }
 function sideBox() {   // the lobby picker's BOX side: the box team pick itself (BOX / N/A / COLLAB, box teams only)
  if (!LP || !boxReg(true) || !F9()) return;
  LP.box = true; MYV = false; F9().bq = { mine: null, lp707: 1 }; screen = 'flow609q';
  try { panelDirty(); } catch (e) {}
 }
 function sideField() {
  if (!LP) return;
  LP.box = false; MYV = false; try { if (F9()) F9().bq = null; } catch (e) {}
  try { menuSel.mode = 'quick'; } catch (e) {}
  screen = 'pickTeam';
  try { panelDirty(); } catch (e) {}
 }
 // FIELD | BOX switch of the lobby picker: bottom right, in line with BACK + MY TEAMS
 function sideSwitch() {
  if (!LP || !boxOn()) return;
  const bw = 40, by = H - 27, x2 = W - 8 - bw, x1 = x2 - bw - 4;
  button('FIELD', x1, by, bw, 19, sideField, LP.box ? { bg: '#3a4a55', fg: '#cfe' } : { bg: '#7dff7a', fg: '#0b1a20' });
  button('BOX', x2, by, bw, 19, sideBox, LP.box ? { bg: '#ff4f5e', fg: '#0b1a20' } : { bg: '#3a4a55', fg: '#cfe' });
 }
 function done(id, box, sea) {
  LP = null; LOG.picks.push((box ? 'box:' : '') + id + (sea ? ':season' : ''));
  if (box) setBox(id, sea); else clearBox();
  try { menuSel.mode = 'quick'; } catch (e) {}
  screen = 'menu';
  try { panelDirty(); } catch (e) {}
 }
 // 3) quick PICK YOUR TEAM: no SEASON <TEAM> / WORLD <TEAM> / college season entries; MY TEAMS (card teams) stays
 let mytX = 66;
 { const SB0 = Wn.szButton15;
  if (typeof SB0 === 'function') Wn.szButton15 = function () {
   if (off() || Wn.__rl_no707lobsz || scr() !== 'pickTeam' || !menuSel || menuSel.mode !== 'quick') return SB0.apply(this, arguments);
   const sw = [['szAvail15', () => false], ['szArchList2314', () => []], ['wgTeam172', () => null], ['qpcs26Avail', () => false]], keep = [];
   for (const [k, f] of sw) if (typeof Wn[k] === 'function') { keep.push([k, Wn[k]]); Wn[k] = f; }
   const n0 = uiSpecs.length;
   try { return SB0.apply(this, arguments); }
   finally {
    for (const [k, f] of keep) Wn[k] = f;
    mytX = 66; try { for (let i = n0; i < uiSpecs.length; i++) { const u = uiSpecs[i]; if (u.label === 'MY TEAMS') mytX = u.x + u.w; } } catch (e) {}
   }
  };
 }
 // MY TEAMS at the bottom (next to BACK): the game's own (v590fix) when it draws one, else ours; both open the Locker Room
 // teams list (season teams + card teams, field)
 const MYW = () => textW('SEASON TEAMS') + 22;
 function mytOpen() { FROMQ = !LP; try { V17.openLocker(); } catch (e) { screen = 'locker17'; } setTimeout(() => { try { PANEL_ACT.v29myt(); panelDirty(); } catch (e) {} }, 0); }
 { const DP0 = Wn.drawPickTeam;
  if (typeof DP0 === 'function') Wn.drawPickTeam = function () {
   const quick = (() => { try { return !off() && menuSel && menuSel.mode === 'quick'; } catch (e) { return false; } })();
   const r = DP0.apply(this, arguments);
   if (!quick) return r;
   try {
    const by = H - 27;
    const gm = uiSpecs.filter(u => u.label === 'MY TEAMS');
    for (const u of gm) if (u.fn && !u.fn.__fq) { const f0 = u.fn; u.fn = () => { FROMQ = !LP; f0(); }; u.fn.__fq = 1; }
    if (!gm.length && !qpcs26Tab.cl && !gridNA16) button('MY TEAMS', 70, by, MYW(), 19, mytOpen, { bg: '#ffd23a' });
    sideSwitch();
   } catch (e) { fail('pt', e); }
   return r;
  };
 }
 // the box team pick (flow609q): BOX / N/A / COLLAB hold box teams only; your box card teams + box season team move to
 // MY TEAMS (bottom, next to BACK). In the lobby picker a pick there is the lobby team.
 let MYV = false;
 function boxMine() {
  const out = [];
  try { const S = Wn.BOXMENU602 && BOXMENU602.season && BOXMENU602.season(); if (S && S.team && boxPool().all.some(t => t.id === S.team)) out.push({ id: S.team, sea: 1 }); } catch (e) {}
  try { if (Wn.BCT612 && BCT612.list) for (const t of BCT612.list()) { const z = SZ_REG[t.id]; if (z) out.push({ id: t.id, sea: 0 }); } } catch (e) {}
  return out;
 }
 { const TG0 = Wn.teamGrid;
  if (typeof TG0 === 'function') Wn.teamGrid = function (title, sub, onPick, opts) {
   let mine = false; try { mine = !off() && scr() === 'flow609q' && title === 'PICK YOUR TEAM' && opts && Array.isArray(opts.pool) && !!F9(); } catch (e) {}
   if (!mine) return TG0.apply(this, arguments);
   const a = Array.prototype.slice.call(arguments), B0 = Wn.button, n612 = Wn.__rl_no612bct;
   let L = null;
   if (MYV) {
    L = boxMine();
    a[1] = 'BOX LAX - MY TEAMS';
    a[3] = Object.assign({}, opts, { pool: L.map(e => T(e.id)).filter(t => t && t.id) });
    a[2] = id => { const e = L.find(x => x.id === id); if (LP) LP.sea = e && e.sea ? id : null; MYV = false; return onPick(id); };
   }
   Wn.button = function (label, x, y, w, h, fn, opt) {   // the tab row: N/A BOX reads N/A; a tab leaves MY TEAMS
    if (y < 16 && h <= 12 && /^(BOX|N\/A|N\/A BOX|COLLAB)$/.test(label)) {
     const f = typeof fn === 'function' ? () => { MYV = false; fn(); } : fn;
     return B0.call(this, label === 'N/A BOX' ? 'N/A' : label, x, y, w, h, f, MYV ? Object.assign({}, opt, { bg: '#3a4a55', fg: '#cfe' }) : opt);
    }
    return B0.apply(this, arguments);
   };
   Wn.__rl_no612bct = true;   // its box card teams are under MY TEAMS now, not in the BOX grid
   let r;
   try { r = TG0.apply(this, a); } finally { Wn.button = B0; Wn.__rl_no612bct = n612; }
   try {
    const by = H - 27;
    if (MYV && L && !L.length) text('NO BOX SEASON OR BOX CARD TEAM YET', W / 2, 60, 1, '#cfe', 'center');
    button('MY TEAMS', 70, by, MYW(), 19, () => { MYV = !MYV; }, MYV ? { bg: '#ffd23a', fg: '#0b1a20' } : { bg: '#ffd23a' });
    sideSwitch();
   } catch (e) { fail('bxbtm', e); }
   return r;
  };
 }

 /* ---------- PLAY QUICK GAME > FIELD / BOX: USE LOBBY TEAM / PICK NEW TEAM ---------- */
 let PR = null;   // { fmt, id, orig }: the pop-up after FIELD / BOX
 function fieldLobby() { if (lobBox()) return null; try { return qTeam16() || null; } catch (e) { return null; } }
 function useLobby(fmt, id) {
  PR = null; LOG.starts.push(fmt + ':' + id);
  if (fmt === 'box') {
   if (!boxReg(true)) return;
   regX(id);
   const s = F9(); if (!s) return;
   s.bq = { mine: id }; screen = 'flow609q';
  } else {
   let sz = false; try { sz = typeof qsz286 === 'function' && qsz286(); } catch (e) {}
   Wn.__w172pick = null;
   menuSel.mode = 'quick'; menuSel.team = id;
   try { LS.set('team', id); } catch (e) {}
   if (!sz) { try { qt26(id); } catch (e) {} }
   screen = 'pickOpp';
  }
  try { panelDirty(); } catch (e) {}
 }
 function newField() { PR = null; LOG.prompts.push('new field'); try { LOB604.runMode('quick'); } catch (e) { fail('newField', e); } }
 function newBox() {
  PR = null; LOG.prompts.push('new box');
  if (!boxReg(true)) { try { V17.toast('BOX LAX IS NOT OPEN YET', '#ff9a8a'); } catch (e) {} return; }
  const s = F9(); if (!s) return;
  s.bq = { mine: null }; screen = 'flow609q';
  try { panelDirty(); } catch (e) {}
 }
 // one pop-up straight from PLAY: FIELD row + BOX row; USE <team> only on the row of the lobby team's format
 // the pop-up after FIELD / BOX when the lobby team is that format: USE LOBBY TEAM (team name) or PICK NEW TEAM, X closes
 function drawPrompt() {
  const N = Wn.LOB604 && LOB604.NAV617;
  if (!N || !PR || !PR.id) { PR = null; return; }
  const fmt = PR.fmt === 'box' ? 'BOX' : 'FIELD', col = PR.fmt === 'box' ? '#ff4f5e' : '#7dff7a';
  const bw = Math.min(W - 16, 236), bx = Math.round((W - bw) / 2), bh = 54, by = Math.max(18, Math.round((H - bh) / 2) - 6);
  hit('LOB707 BLOCK', 0, 0, W, H, () => { PR = null; }, 'CLOSE QUICK GAME');
  rect(0, 0, W, H, 'rgba(3,6,9,.6)');
  rect(bx - 1, by - 1, bw + 2, bh + 2, '#000'); rect(bx, by, bw, bh, '#14222c'); rect(bx, by, bw, 2, '#ffe14d');
  text('QUICK GAME - ', bx + 8, by + 6, 1, '#ffe14d'); text(fmt, bx + 8 + textW('QUICK GAME - ', 1), by + 6, 1, col);
  { const cw = 22, ch = 16, cx = bx + bw - cw - 3, cy = by + 2; N.chunk(cx, cy, cw, ch, '#c9d6d9', { flat: 1 }); for (let i = 0; i < 6; i++) { px(cx + 8 + i, cy + 5 + i, '#0b1a20'); px(cx + 13 - i, cy + 5 + i, '#0b1a20'); px(cx + 9 + i, cy + 5 + i, '#0b1a20'); px(cx + 14 - i, cy + 5 + i, '#0b1a20'); }
   hit('LOB707 X', cx - 3, cy - 2, cw + 6, ch + 6, () => { PR = null; }, 'CLOSE'); }
  const id = PR.id, w2 = Math.floor((bw - 16) / 2), xa = bx + 6, xb = bx + bw - 6 - w2, yb = by + 22, bh2 = 26;
  const nm = (() => { const n = tname(id); if (textW(n, 1) <= w2 - 8) return n; try { const t = T(id); return String(t.abbr || t.short || id).toUpperCase(); } catch (e) { return n; } })();
  N.chunk(xa, yb, w2, bh2, '#7dff7a');
  N.fitText('USE LOBBY TEAM', xa + w2 / 2, yb + 5, w2 - 6, '#0b1a20');
  N.fitText(nm, xa + w2 / 2, yb + 15, w2 - 6, '#0b1a20');
  hit('LOB707 USE', xa, yb, w2, bh2 + 2, () => useLobby(PR.fmt, id), 'USE ' + tname(id));
  N.chunk(xb, yb, w2, bh2, '#8fe3f0');
  N.fitText('PICK NEW TEAM', xb + w2 / 2, yb + 10, w2 - 6, '#0b1a20');
  hit('LOB707 NEW', xb, yb, w2, bh2 + 2, () => { const o = PR && PR.orig; PR = null; LOG.prompts.push('new'); if (o) o(); }, 'PICK NEW TEAM');
 }
 function patchFrame() {   // after the lobby drew this frame: its FIELD / BOX, PRACTICE, PLAYMAKER and title hit boxes
  if (off()) { PR = null; return; }
  const s = scr();
  if (s !== 'menu') { PR = null; return; }
  if (!quickLobby()) { PR = null; return; }
  const ends = re => uiSpecs.filter(u => re.test(u.key));
  // Dec 24 (Charlie): no USE LOBBY TEAM / PICK NEW TEAM pop-up any more - FIELD / BOX go straight to picking both teams (TEAM chip stays)
  if (Wn.__rl_lobbyask707) for (const u of ends(/\|FLOW609 LEAGUE FIELD$/)) { if (u.fn && u.fn.__l7) continue; const o = u.fn; u.fn = () => { const id = fieldLobby(); try { F9().league = false; } catch (e) {} if (id) { PR = { fmt: 'field', id: id, orig: o }; LOG.prompts.push('field'); } else o(); }; u.fn.__l7 = 1; }
  if (Wn.__rl_lobbyask707) for (const u of ends(/\|FLOW609 LEAGUE BOX$/)) { if (u.fn && u.fn.__l7) continue; const o = u.fn; u.fn = () => { const id = lobBox(); try { F9().league = false; } catch (e) {} if (id) { PR = { fmt: 'box', id: id, orig: o }; LOG.prompts.push('box'); } else o(); }; u.fn.__l7 = 1; }
  const b = lobBox();
  if (b && F9()) {
   for (const u of ends(/\|LOB604 PRACTICE$/)) u.fn = () => { try { const S = F9(); S.pt = { k: 'box', tid: b, box: true }; boxReg(true); PRAC18.open(); if (M37.pracFirst) M37.pracFirst(); } catch (e) { fail('prac', e); } };
   for (const u of ends(/\|LOB604 PLAYMAKER$/)) u.fn = () => { try { const S = F9(); S.pmBox = true; S.pmTid = b; boxReg(true); const t = { tid: b, src: 'real' }; M37.pmTeam = t; openPlaymaker('menu'); if (typeof PM !== 'undefined' && PM && PM.origin === 'menu') PM.t37 = t; } catch (e) { fail('pm', e); } };
  }
  // the lobby team name: tap it (and its TEAM chip) to pick the lobby team
  let G = null; try { G = LOB604.geo(); } catch (e) {}
  const busy = (() => { try { return !!(F9().league || PR || lobby.card || (Wn.LOBBY609 && LOBBY609.S.ask)); } catch (e) { return false; } })();
  if (G && !busy) {
   const lab = 'TEAM', cw = textW(lab, 1) + 10, cx = G.RX + G.rw - cw + 2, cy = 27;
   rect(cx - 1, cy - 1, cw + 2, 10, '#05080b'); rect(cx, cy, cw, 8, '#8fe3f0');
   for (let i = 0; i < 3; i++) rect(cx + 3 + i, cy + 3 + i, 5 - 2 * i, 1, '#0b1a20');
   text(lab, cx + 9, cy + 1, 1, '#0b1a20');
   hit('LOB707 TEAM', G.RX - 2, 17, G.rw + 4, 19, openPicker, 'LOBBY TEAM');
  }
  if (PR) {
   drawPrompt();
   // the pop-up's tap areas sit above every other lobby button (DOM order = tap order; a lobby button made later would win)
   try { const ui = document.getElementById('ui'); if (ui) { const mine = [...ui.querySelectorAll('button.hb')].filter(b => /\|LOB707 (BLOCK|X|USE|NEW)$/.test(b.dataset.k || '')); mine.sort((a, b) => (/BLOCK$/.test(a.dataset.k) ? 0 : 1) - (/BLOCK$/.test(b.dataset.k) ? 0 : 1)); for (const b of mine) if (b !== ui.lastElementChild || mine.length > 1) ui.appendChild(b); } } catch (e) {}
  }
 }

 /* ---------- MY TEAMS picks (Locker Room teams list) ---------- */
 const actHook = () => {
  try {
   if (typeof PANEL_ACT === 'undefined') return;
   for (const k of ['v29mytp', 'f590ct']) {
    const f0 = PANEL_ACT[k];
    if (typeof f0 === 'function' && !f0.__l707) {
     const f1 = function () {
      const lp = !!LP, from = FROMQ; FROMQ = false;
      const r = f0.apply(this, arguments);
      try {
       let id = null; try { id = qTeam16(); } catch (e) {}
       if (lp && LP) { clearBox(); try { id = qTeam16(); } catch (e) {} if (id) done(id, false); }
       else if (from && id && !off()) { Wn.__w172pick = null; menuSel.mode = 'quick'; menuSel.team = id; try { LS.set('team', id); } catch (e) {} screen = 'pickOpp'; try { panelDirty(); } catch (e) {} }
      } catch (e) { fail('act2', e); }
      return r;
     };
     f1.__l707 = 1; PANEL_ACT[k] = f1;
    }
   }
  } catch (e) { fail('act', e); }
 };
 setInterval(actHook, 1000); actHook();
 let FROMQ = false;   // MY TEAMS opened from the quick PICK YOUR TEAM (not the lobby picker): the pick plays that team

 /* ---------- render: picker result, prompt, frame patches ---------- */
 let prev = '';
 const tick = () => {
  try {
   const R0 = Wn.render;
   if (typeof R0 === 'function' && !R0.__lob707) {
    const R1 = function () {
     try {
      const s = scr();
      if (LP && s !== prev) {
       if (s === 'pickOpp') { const id = menuSel.team; done(id, false); }   // a field team picked: it is the lobby team now
       else if (s === 'menu' || s === 'matchup') LP = null;
      }
      try { const Q = F9() && F9().bq; if (LP && scr() === 'flow609q' && Q && Q.lp707 && Q.mine) { const id = Q.mine; F9().bq = null; done(id, true, LP.sea === id); } } catch (e) { fail('lpbox', e); }
      prev = scr();
     } catch (e) { fail('pre', e); }
     // the lobby title leaves room for the TEAM chip on the right (squeezed like v604 does, centred)
     let T0 = null;
     try {
      if (!off() && quickLobby() && typeof Wn.text === 'function') {
       const G = LOB604.geo(), cw = textW('TEAM', 1) + 13, mw = G.rw - 2 * cw, cx = G.RX + G.rw / 2;
       T0 = Wn.text;
       Wn.text = function (s, x, y, sc, col, al) {
        try {
         if (typeof s === 'string' && Math.abs(x - cx) < 1 && al === 'center' && ((y === 22 && sc === 2) || (y === 24 && sc === 1))) {
          if (sc === 2 && textW(s, 2) <= mw) return T0.apply(this, arguments);
          if (textW(s, 1) <= mw) return T0.call(this, s, x, 24, 1, col, 'center');
          if (Wn.RK15 && RK15.miniFit) return RK15.miniFit(s, x, 24.5, mw, col, .75);
         }
        } catch (e) {}
        return T0.apply(this, arguments);
       };
       if (Wn.RK15 && RK15.miniFit && !RK15.miniFit.__l7) {
        const M0 = RK15.miniFit, M1 = function (s, x, y, w, col, k) { try { if (Math.abs(x - cx) < 1 && y === 24.5 && w === G.rw) return M0.call(this, s, x, y, mw, col, k); } catch (e) {} return M0.apply(this, arguments); };
        M1.__l7 = 1; M1.__o = M0; RK15.miniFit = M1;
       }
      }
     } catch (e) { fail('title', e); }
     let r;
     try { r = R0.apply(this, arguments); }
     finally { if (T0) { Wn.text = T0; try { if (RK15.miniFit.__l7) RK15.miniFit = RK15.miniFit.__o; } catch (e) {} } }
     try { patchFrame(); } catch (e) { fail('patch', e); }
     try {   // the lobby team is marked in the college list (its own .sel style) and scrolled to
      if (LP && !LP.box && LP.cur && scr() === 'pickTeam') { const bx = document.getElementById('qpc26'); const t = bx && bx.style.display !== 'none' && bx.querySelector('[data-tid="' + LP.cur + '"]'); if (t) { if (!t.classList.contains('sel')) t.classList.add('sel'); if (!LP.hl) { LP.hl = 1; try { t.scrollIntoView({ block: 'center' }); } catch (e) {} } } }
     } catch (e) { fail('hl', e); }
     return r;
    };
    for (const q in R0) try { R1[q] = R0[q]; } catch (e) {}
    R1.__lob707 = 1; Wn.render = R1;
   }
   // 5) gear: box quick store + practice (outermost gameStart wrap, after v707fix's season-team swap)
   if (Wn.V17 && typeof V17.gameStart === 'function' && V17.gameStart.__sg707 && !V17.gameStart.__lg707) {
    const GS0 = V17.gameStart;
    const GS1 = function (G) {
     if (off() || Wn.__rl_no707lobgear || !G) return GS0.apply(this, arguments);
     let m0 = null, sw = null, n603 = Wn.__rl_no603gst;
     try {
      const online = !!(G.meta && G.meta.online);
      if (!online && !G.tutorial && G.mode === 'practice') { m0 = G.mode; G.mode = 'quick'; }
      if (!online && !G.tutorial && (G.box601 || (G.meta && G.meta.box601)) && G.mode !== 'season' && typeof SZ_REG !== 'undefined' && SZ_REG[G.user] && V17.tequip && V17.myLoadout && V17.setMTeam) {
       const tq = V17.tequip()[G.user];
       if (!boxSea() && tq && Object.keys(tq).some(k => tq[k] && Object.keys(tq[k]).length)) {
        const sz = SZ_REG[G.user];
        sw = { sz: sz, g17: sz.g17, mine: sz.mine, hg: Object.prototype.hasOwnProperty.call(sz, 'g17'), hm: Object.prototype.hasOwnProperty.call(sz, 'mine') };
        V17.setMTeam(G.user);
        const m = V17.myLoadout((sz.roster || []).slice(), 'match');
        sz.g17 = { gear: m.gear || {}, crew: {}, cel: m.cel || {}, f: m.f }; sz.mine = true;
        Wn.__rl_no603gst = true;
       }
      }
     } catch (e) { fail('gs', e); }
     try { return GS0.apply(this, arguments); }
     finally {
      if (m0) G.mode = m0;
      if (sw) { Wn.__rl_no603gst = n603; try { const z = sw.sz; if (sw.hg) z.g17 = sw.g17; else delete z.g17; if (sw.hm) z.mine = sw.mine; else delete z.mine; } catch (e) { fail('gsback', e); } }
     }
    };
    for (const q in GS0) try { GS1[q] = GS0[q]; } catch (e) {}
    GS1.__lg707 = 1; V17.gameStart = GS1;
   }
  } catch (e) { fail('tick', e); }
 };
 tick(); setInterval(tick, 1000);
 LOG.lobBox = lobBox; LOG.openPicker = openPicker; LOG.state = () => ({ LP: LP, PR: PR && { fmt: PR.fmt, id: PR.id } });
})();
