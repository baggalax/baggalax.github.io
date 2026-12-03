/* v631gfix9.js - BAGGA LAX 1.6 B30 (Friday): BOX UNIFORMS - CARD TEAM UNIFORM SET + LOCKER BOX SECTION.
 * Load after v631gfix8.js (late loader list in v361p.js).
 * 1) EDIT BOX CARD TEAM > UNIFORM SET (kill __rl_no631bxu)
 *    Ask (Charlie): the list only had the 14 box city teams. Now it also lists every box uniform you own: the box COLOR WAYS
 *    (BUFFALO, HALIFAX, ROCHESTER, VANCOUVER, SAN DIEGO, LAS VEGAS) and both GINGERBREADS + both ELVES uniforms (when the
 *    team is yours), under MY BOX UNIFORMS. The pick is kept on the card team (rl_bct612 entry, extra field x631k:
 *    'BXBUF~8' = Buffalo color way, 'BXGCG~1' = Gingerbreads ICING ...; its city base stays in uni, so an older build reads
 *    the team as before). The card team then wears it everywhere its kit is asked (UNI21 kit chain: lobby hero + bench,
 *    pregame, game, card team badge colours).
 * 2) LOCKER ROOM > UNIFORMS: a BOX chip next to COLLEGE / PRO / WORLD / N/A / COLLAB (kill __rl_no631lbx)
 *    Every box uniform in the same tile format as the field sets (uniform icons, never a player sprite): the 14 box teams'
 *    uniforms (BASIC = home, WHITE = away, + the COLOR WAY where there is one), GARDEN CITY GINGERBREADS + SANTA FE ELVES (both
 *    uniforms each). Not owned = LOCKED with where it comes from, like the field ones. Tap an owned one = that team wears it.
 *    New box teams / uniforms show up by themselves (BOX601.TEAMS, X631.TM, UNI21.ALT8).
 * No item ids or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.X631G9 || Wn.__rl_no631 || Wn.__rl_v124gb || !Wn.BOX601 || !Wn.UNI21 || !Wn.X631) return;
 const LOG = { err: 0, errs: [], kit: 0, saved: [], tiles: 0, pick: [] };
 const fail = (w, e) => { LOG.err++; if (LOG.errs.length < 20) LOG.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 const inv = id => { try { return (V17.ST().inv[id] | 0) > 0; } catch (e) { return false; } };
 const boxT = () => { try { BOX601.build(); } catch (e) {} return BOX601.TEAMS || []; };
 const tName = tid => { try { const t = boxT().find(x => x.id === tid) || X631.TM[tid]; return String(t ? t.name : tid).toUpperCase(); } catch (e) { return tid; } };

 /* ================= 1) box card team uniform set ================= */
 const offU = () => !!(Wn.__rl_no631bxu || Wn.__rl_no631);
 const NAK = tid => (X631.KITS && X631.KITS[tid]) || [];
 function myUnis() {   // [{ v: 'BXBUF~8', n: 'BUFFALO COLOR WAY' } ...] owned only
  const out = [];
  try { for (const tid in (UNI21.ALT8 || {})) { if (!boxT().some(t => t.id === tid)) continue; if (inv('uni21|' + tid + '|8')) out.push({ v: tid + '~8', n: tName(tid) + ' - ' + String(UNI21.ALT8[tid].name || 'COLOR WAY').toUpperCase() }); } } catch (e) { fail('cw', e); }
  try { for (const tid in X631.TM) if (X631.owned(tid)) NAK(tid).forEach((k, i) => out.push({ v: tid + '~' + i, n: tName(tid) + ' - ' + String(k.n || (i ? 'AWAY' : 'HOME')).toUpperCase() })); } catch (e) { fail('na', e); }
  return out;
 }
 const parse = v => { const m = /^([A-Z0-9]+)~(\d+)$/.exec(String(v || '')); return m ? { tid: m[1], k: +m[2] } : null; };
 function kitFor(v) {
  const p = parse(v); if (!p) return null;
  try {
   if (X631.TM[p.tid]) return X631.kitOf(p.tid, p.k);
   if (p.k === 8 && UNI21.ALT8[p.tid]) { const K = UNI21.ALT8[p.tid].kit; return Object.assign({ shorts: K.jersey }, K); }
   return UNI21.kitOf(p.tid, p.k);
  } catch (e) { return null; }
 }
 const B = Wn.BCT612;
 const teamOf = id => { try { return B && B.list().find(t => t.id === id) || null; } catch (e) { return null; } };
 const xk = id => { const t = teamOf(id); return t && t.x631k && parse(t.x631k) ? t.x631k : null; };
 function persist() { try { LS.set('bct612', { v: 1, t: B.list() }); } catch (e) { fail('persist', e); } }
 // the kit: UNI21's extension chain (one uniform = that set)
 try {
  const prevX = Wn.UNI21X;
  Wn.UNI21X = Object.assign({}, prevX || {}, {
   own: tid => (!offU() && !!xk(tid)) || !!(prevX && prevX.own && prevX.own(tid)),
   nK: tid => !offU() && xk(tid) ? 1 : prevX && prevX.nK ? prevX.nK(tid) : 2,
   styN: (tid, k) => { const v = !offU() && xk(tid); if (v) { const o = myUnis().find(u => u.v === v); return o ? o.n.split(' - ').pop() : 'BOX'; } return prevX && prevX.styN ? prevX.styN(tid, k) : 'BASIC'; },
   kitOf: (tid, k) => { const v = !offU() && xk(tid); if (v) { const K = kitFor(v); if (K) { LOG.kit++; return Object.assign({}, K); } } return prevX && prevX.kitOf ? prevX.kitOf(tid, k) : null; },
   icon: (it, s) => prevX && prevX.icon ? prevX.icon(it, s) : null
  });
 } catch (e) { fail('uni', e); }
 // the registered card team's colours (badge, tiles) follow the set
 function regCols() {
  if (offU() || !B) return;
  try { for (const t of B.list()) { const z = typeof SZ_REG !== 'undefined' ? SZ_REG[t.id] : null; const K = t.x631k ? kitFor(t.x631k) : null; if (z && K && (z.c1 !== K.jersey || z.c2 !== K.trim)) { z.c1 = K.jersey; z.c2 = K.trim; z.x631k = t.x631k; } } } catch (e) { fail('reg', e); }
 }
 setInterval(regCols, 1500); setTimeout(regCols, 300);
 // the editor (v620bct: the field card team page in box mode)
 const bxEd = () => { try { return !!(Wn.BCT620 && BCT620.on && BCT620.on()); } catch (e) { return false; } };
 try {
  const R0 = PANEL_RENDER.ct33;
  if (typeof R0 === 'function') PANEL_RENDER.ct33 = function () {
   let h = R0.apply(this, arguments);
   try {
    if (offU() || !bxEd()) return h;
    const E = Wn.V33 && V33.E; if (!E) return h;
    if (E.id && !E.x631seen) { E.x631seen = 1; const k = xk(E.id); if (k) E.uni = 'x631:' + k; }
    const mine = myUnis(); if (!mine.length) return h;
    const cur = String(E.uni || '').indexOf('x631:') === 0 ? E.uni.slice(5) : null;
    const grp = '<optgroup label="MY BOX UNIFORMS">' + mine.map(u => '<option value="x631:' + esc(u.v) + '"' + (u.v === cur ? ' selected' : '') + '>' + esc(u.n) + '</option>').join('') + '</optgroup>';
    h = h.replace(/(<select data-ct33="uni"[^>]*>)([\s\S]*?)(<\/select>)/, (m, a, b, c) => a + (cur ? b.replace(/ selected/g, '') : b) + grp + c);
   } catch (e) { fail('render', e); }
   return h;
  };
 } catch (e) { fail('ct33', e); }
 const baseOf = v => { const p = parse(v); return p && boxT().some(t => t.id === p.tid) ? p.tid : (boxT()[0] || {}).id; };
 try {
  if (B && typeof B.validate === 'function') { const V0 = B.validate; B.validate = function (E) { try { if (!offU() && E && String(E.uni || '').indexOf('x631:') === 0) return V0.call(this, Object.assign({}, E, { uni: baseOf(E.uni.slice(5)) })); } catch (e) {} return V0.apply(this, arguments); }; }
  if (B && typeof B.saveTeam === 'function') {
   const S0 = B.saveTeam;
   B.saveTeam = function (E) {
    const u = E && String(E.uni || '');
    const pick = !offU() && u.indexOf('x631:') === 0 ? u.slice(5) : null;
    const r = S0.call(this, pick ? Object.assign({}, E, { uni: baseOf(pick) }) : E);
    try { if (r && r.id) { const t = teamOf(r.id); if (t) { if (pick) t.x631k = pick; else delete t.x631k; persist(); LOG.saved.push(r.id + ' ' + (pick || '-')); try { B.reg && B.reg(); } catch (e) {} regCols(); } } } catch (e) { fail('save', e); }
    return r;
   };
  }
 } catch (e) { fail('bct', e); }

 /* ================= 2) locker: BOX uniforms ================= */
 const offL = () => !!(Wn.__rl_no631lbx || Wn.__rl_no631);
 let boxOn = false;
 const ICONS = new Map();
 function icon(tid, k, kit) {
  const key = tid + '|' + k; if (ICONS.has(key)) return ICONS.get(key);
  let u = '';
  const id = 'x631uni|' + key, it = { id: id, n: '', art: 'uni21', uni21: { tid: tid, k: k }, col: (kit && kit.jersey) || '#888', lk286: 1 };
  const had = V17.BY[id];
  try { V17.BY[id] = it; u = V17.iconUrl(id) || ''; } catch (e) { fail('icon', e); } finally { if (had) V17.BY[id] = had; else delete V17.BY[id]; }
  ICONS.set(key, u); return u;
 }
 function tile(tid, k, nm, own, cur, where, kit) {
  LOG.tiles++;
  return '<button type="button" class="c17 uni17' + (own ? '' : ' lk') + (own && k === cur ? ' wr17' : '') + '" data-a="x631uni" data-v="' + esc(tid) + '|' + k + '" aria-label="' + esc(tName(tid) + ' ' + nm + (own ? k === cur ? ' (WEARING)' : '' : ' (LOCKED)')) + '">' +
   '<div class="art"><img src="' + icon(tid, k, kit) + '" alt=""></div><div class="nm">' + esc(nm) + '</div><div class="rr">' + (own ? k === cur ? 'WEARING' : 'TAP TO WEAR' : 'LOCKED') + '</div>' + (own ? '' : '<small class="wh17">' + esc(where) + '</small>') + '</button>';
 }
 function boxHtml() {
  const U = UNI21, secs = [];
  try { BOX601.reg(true); X631.buildPlayers(); X631.browseNA(true); } catch (e) {}
  try {
   for (const t of boxT()) {
    // box teams wear BASIC (home), WHITE (away) and their COLOR WAY where there is one (no other box uniform items exist)
    const tid = t.id, ks = [0, 1].concat(U.alt8 && U.alt8(tid) ? [8] : []), cur = U.savedK(tid); let un = 0, tiles = '';
    for (const k of ks) { const own = U.has(tid, k); if (own) un++; tiles += tile(tid, k, k === 8 ? 'COLOR WAY' : k === 1 ? 'WHITE (AWAY)' : 'BASIC (HOME)', own, cur, k === 8 ? 'BOX COLOR WAY PACK' : 'FROM CARD PACKS', U.kitOf(tid, k)); }
    secs.push('<div class="sec17 uni2319" data-t="' + esc(tid) + '" data-x631="1"><div class="sh17">' + esc(tName(tid)) + ' <span>' + un + ' / ' + ks.length + '</span></div><div class="grid17">' + tiles + '</div></div>');
   }
   for (const tid in X631.TM) {
    const K = NAK(tid), own = X631.owned(tid), cur = own ? U.savedK(tid) : -1; let tiles = '';
    K.forEach((kk, k) => { tiles += tile(tid, k, String(kk.n || (k ? 'AWAY' : 'HOME')).toUpperCase(), own, cur, 'THE ' + (tid === 'BXGCG' ? 'GINGERBREAD' : tid === 'BXSFE' ? 'SANTA FE ELVES' : tName(tid)) + ' PACK', X631.kitOf(tid, k)); });
    secs.push('<div class="sec17 uni2319" data-t="' + esc(tid) + '" data-x631="1"><div class="sh17">' + esc(tName(tid)) + ' <span>' + (own ? K.length : 0) + ' / ' + K.length + '</span></div><div class="grid17">' + tiles + '</div></div>');
   }
  } catch (e) { fail('box', e); } finally { try { X631.browseNA(false); } catch (e) {} }
  return secs.join('');
 }
 try {
  const L0 = PANEL_RENDER.locker17;
  if (typeof L0 === 'function') PANEL_RENDER.locker17 = function () {
   let h = L0.apply(this, arguments);
   try {
    if (offL() || h.indexOf('row tabs uni286') < 0) return h;
    const chip = '<button type="button" data-a="x631unig" data-v="box" class="' + (boxOn ? 'on' : 'd') + '" aria-label="BOX">BOX</button>';
    h = h.replace(/(<div class="row tabs uni286">)([\s\S]*?)(<\/div>)/, (m, a, b, c) => a + (boxOn ? b.replace(/ class="on"/g, ' class="d"') : b) + chip + c);
    if (!boxOn) return h;
    const tpl = D.createElement('template'); tpl.innerHTML = h;
    const secs = [...tpl.content.querySelectorAll('.sec17.uni2319')], note = [...tpl.content.querySelectorAll('.note')].find(n => /NO UNIFORMS IN THIS SET/.test(n.textContent));
    const first = secs[0] || note; if (!first) return h;
    const wrap = D.createElement('div'); wrap.innerHTML = boxHtml();
    first.replaceWith(...wrap.childNodes);
    for (const s of secs.slice(1)) s.remove();
    return tpl.innerHTML;
   } catch (e) { fail('locker', e); return h; }
  };
  PANEL_ACT.x631unig = () => { boxOn = true; try { const l = D.getElementById('lockList'); if (l) l.scrollTop = 0; } catch (e) {} };
  const G0 = PANEL_ACT.v17unig;
  if (typeof G0 === 'function') PANEL_ACT.v17unig = function () { boxOn = false; return G0.apply(this, arguments); };
  PANEL_ACT.x631uni = v => {
   const a = String(v).split('|'), tid = a[0], k = +a[1] || 0;
   const own = X631.TM[tid] ? X631.owned(tid) : UNI21.has(tid, k);
   if (!own) { try { V17.toast('LOCKED - ' + (X631.TM[tid] ? 'IN ITS SHOP PACK' : k === 8 ? 'BOX COLOR WAY PACK' : 'FROM CARD PACKS'), '#ff9a8a'); } catch (e) {} return; }
   try { X631.buildPlayers(); X631.sync(); BOX601.reg(true); UNI21.save(tid, k); LOG.pick.push(tid + '|' + k); V17.toast('WEARING: ' + tName(tid) + ' ' + (UNI21.styN(tid, k) || ''), '#7dff7a'); } catch (e) { fail('pick', e); }
  };
 } catch (e) { fail('lwrap', e); }

 Wn.X631G9 = { LOG, myUnis, kitFor, boxHtml };
})();
