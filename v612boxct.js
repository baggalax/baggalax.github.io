/* v612boxct.js - BAGGA LAX 1.6 B12 (Friday): MAKE BOX CARD TEAM (Charlie's B12 list, line 35). New feature, no bug.
 * Ask: "Add a button to make a box card team" - card teams could only be built from field cards (V33: box cards are lifted
 *   out of every field pool by v601boxcard, and there was no box kind), so box cards could never form a team.
 * What: TEAMS + ROSTERS (the team browser, where ADD CARD TEAM lives): a MAKE BOX CARD TEAM button on the PRO tab next to
 *   ADD CARD TEAM and on the BOX tab next to BACK. The BOX tab also lists your box card teams (tap = edit / delete).
 *   The editor is the card-team editor's own look (name, uniform = one of the 14 box team colours, AUTO FILL, one row per
 *   player, SAVE / DELETE / BACK). Pool = your BOX player cards + field cards sent to box with a TRANSFER PORTAL
 *   (v612portal.js); a card is on one box card team at a time. 15-20 players incl. a goalie (box rosters dress 20; the
 *   game makes its 5 skaters + goalie + bench lines from them with the same lineup rules as every box team).
 * Play: BOX quick game (PLAY > QUICK GAME > BOX > PICK YOUR TEAM) lists your box card teams first; the game is a normal box
 *   quick game (box rink, sprites, rules) with your cards (same path as BOX601.start, own team id). Offline, like all box.
 * B30h: owned LEGACY box cards (legacy items) join the pool: card team builder, AUTO FILL (kill __rl_no631lgct).
 * Save: new key rl_bct612 = { v:1, t:[{ id:'SZ0X<slot><gen>', name, uni:<box team id>, ids:[card ids], at }] } (max 4).
 *   Teams are registered in SZ_REG like card teams (sz:true, box601:true). No old ids / keys / net messages change.
 * Kill switch: window.__rl_no612bct = true (buttons, tiles and editor gone; saved teams stay in the save).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.BCT612) return;
 const off = () => !!(Wn.__rl_no612bct || Wn.__rl_v124gb || !Wn.BOX601 || !BOX601.on() || !(Wn.V22 && V22.on && V22.on()));
 const KEY = 'bct612', MAXT = 4, MINP = 15, MAXP = 20, NAMEMAX = 16, SCR = 'bct612';
 const QB = { A: 4, M: 5, SSDM: 2, D: 5, LSM: 1, FO: 1, G: 2 };                  // a box roster (20): the NLL dress pattern
 const PORD = ['A', 'M', 'SSDM', 'FO', 'LSM', 'D', 'G'], POSN = { A: 'FORWARD', M: 'TRANSITION', SSDM: 'DEFENSE', FO: 'FACEOFF', LSM: 'DEFENSE', D: 'DEFENSE', G: 'GOALIE' };   // 1.6 B29c: box position names (this page is box only)
 const RED = '#ff4f5e';
 const LOG = { err: 0, lastErr: null, saved: 0, starts: [], opens: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 6) try { console.warn('v612boxct', w, e); } catch (x) {} };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const PPx = id => { try { return PP(id) || null; } catch (e) { return null; } };
 const say = (s, c) => { try { if (Wn.V17 && V17.toast) V17.toast(s, c || '#ffd23a'); } catch (e) {} };
 const BOXT = () => (Wn.BOX601 && BOX601.TEAMS) || [];
 const cleanName = s => String(s == null ? '' : s).toUpperCase().replace(/[^A-Z0-9 .'&-]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAMEMAX).trim();

 /* ---------------- save + registry ---------------- */
 let DB = load();
 function load() {
  let o = null; try { o = LS.get(KEY, null); } catch (e) {}
  if (!o || typeof o !== 'object' || Array.isArray(o)) o = {};
  o.v = 1; o.t = Array.isArray(o.t) ? o.t.filter(t => t && /^SZ0X[1-9][0-9A-Z]$/.test(String(t.id || ''))) : [];
  return o;
 }
 const save = () => { try { LS.set(KEY, DB); } catch (e) { fail('save', e); } };
 const list = () => DB.t.slice();
 const isMine = id => !!id && DB.t.some(t => t.id === id);
 const getT = id => DB.t.find(t => t.id === id) || null;
 const teamOfCard = pid => DB.t.find(t => (t.ids || []).includes(pid)) || null;
 function build(t) {
  try { BOX601.build(); } catch (e) {}
  const u = BOXT().find(b => b.id === t.uni) || BOXT()[0]; if (!u) return null;
  const ids = (t.ids || []).filter(id => !!PPx(id)); if (ids.length < 12) return null;
  const nm = cleanName(t.name) || 'BOX CARD TEAM', w = nm.split(/\s+/).filter(Boolean);
  return { id: t.id, abbr: ((w.length > 1 ? w.map(x => x[0]).join('') : nm).slice(0, 3) || 'BCT').toUpperCase(), name: nm, full: nm, city: '', lg: 'BOX CARD TEAM', era: 'BOX LAX',
   c1: u.c1, c2: u.c2, icon: u.icon, coach: 'YOU', coachNote: 'BOX CARD TEAM', off: 4, def: 4, roster: ids, sz: true, szBase: u.id, boost: {}, nums: {}, szLu: null, mine: false, box601: true, bct612: 1 };
 }
 function reg() {
  try {
   for (const t of DB.t) { if (off()) { if (SZ_REG[t.id] && SZ_REG[t.id].bct612) delete SZ_REG[t.id]; continue; } const tm = build(t); if (tm) SZ_REG[t.id] = tm; else delete SZ_REG[t.id]; }
  } catch (e) { fail('reg', e); }
 }
 function newId() {
  const used = new Set(DB.t.map(t => t.id.slice(4, 5))); let slot = null;
  for (let i = 1; i <= MAXT; i++) if (!used.has(String(i))) { slot = i; break; }
  if (slot == null) return null;
  const gen = ((LS.get('bct612g', 0) | 0) + 1); LS.set('bct612g', gen);
  return 'SZ0X' + slot + '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'[gen % 36];
 }

 /* ---------------- pool ---------------- */
 const effBox = id => { try { return Wn.PT612 ? PT612.effBox(id) : /^BX[A-Z]{3}-\d+$/.test(String(id)) || !!(PPx(id) && PPx(id).box601); } catch (e) { return false; } };
 function onField(id) { try { if (Wn.V33 && V33.D) for (const k of ['pro', 'col']) for (const t of V33.D[k] || []) if ((t.ids || []).includes(id)) return true; } catch (e) {} return false; }
 function eligible(exceptId) {
  let c = {}; try { c = V22.st().cards || {}; } catch (e) {}
  const used = new Set(); for (const t of DB.t) if (t.id !== exceptId) for (const id of t.ids || []) used.add(id);
  const keys = Object.keys(c);
  if (!Wn.__rl_no631lgct) try {   // B30h: an owned LEGACY box card (legacy item, e.g. leg_w601tally -> LEG-4) is a box card too
   const inv = Wn.V17 && V17.ST && V17.ST().inv || {};
   for (const it of (V17.I || [])) if (it && it.leg20 && (inv[it.id] | 0) > 0 && keys.indexOf(it.leg20) < 0) keys.push(it.leg20);
  } catch (e) {}
  return keys.filter(id => { const p = PPx(id); return p && QB[p.pos] != null && effBox(id) && !used.has(id) && !onField(id); })
   .sort((a, b) => PPx(b).ovr - PPx(a).ovr);
 }
 function canMake() { const e = eligible(null); return { n: e.length, g: e.filter(id => PPx(id).pos === 'G').length, ok: e.length >= MINP && e.some(id => PPx(id).pos === 'G') }; }
 const posSort = ids => ids.slice().sort((a, b) => PORD.indexOf(PPx(a).pos) - PORD.indexOf(PPx(b).pos) || PPx(b).ovr - PPx(a).ovr);
 function autoFill(exceptId) {
  const pool = eligible(exceptId), out = [], need = Object.assign({}, QB);
  for (const id of pool) { if (out.length >= MAXP) break; const ps = PPx(id).pos; if (need[ps] > 0) { out.push(id); need[ps]--; } }
  for (const id of pool) { if (out.length >= MAXP) break; if (!out.includes(id) && PPx(id).pos !== 'G') out.push(id); }
  return posSort(out);
 }
 function validate(E) {
  const nm = cleanName(E.name);
  if (!nm || nm.length < 2) return 'TYPE A TEAM NAME (2+ LETTERS)';
  if (BOXT().some(t => t.name === nm) || (typeof TEAMS !== 'undefined' && TEAMS.some(t => String(t.name).toUpperCase() === nm))) return 'THAT NAME IS A REAL TEAM - PICK ANOTHER';
  if (!BOXT().some(t => t.id === E.uni)) return 'PICK A UNIFORM';
  const ids = (E.ids || []).filter(Boolean), pool = new Set(eligible(E.id));
  if (ids.length < MINP || ids.length > MAXP || new Set(ids).size !== ids.length) return 'PICK ' + MINP + '-' + MAXP + ' DIFFERENT PLAYERS (' + new Set(ids).size + '/' + MAXP + ')';
  if (ids.some(id => !pool.has(id))) return 'ONE OF THOSE CARDS IS NOT A BOX PLAYER / IS ON ANOTHER TEAM';
  if (!ids.some(id => PPx(id).pos === 'G')) return 'YOU NEED A GOALIE';
  let lu = null; try { lu = autoLineup(ids); } catch (e) { lu = null; }
  if (!lu || !lineupValid(lu, ids)) return 'THOSE CARDS CANNOT MAKE A LINEUP';
  return null;
 }
 function saveTeam(E) {
  const why = validate(E); if (why) return { err: why };
  let t = E.id ? getT(E.id) : null;
  if (!t) {
   if (DB.t.length >= MAXT) return { err: 'MAX ' + MAXT + ' BOX CARD TEAMS' };
   const id = newId(); if (!id) return { err: 'NO FREE SLOT' };
   t = { id: id, at: Date.now() }; DB.t.push(t);
  }
  t.name = cleanName(E.name); t.uni = E.uni; t.ids = E.ids.filter(Boolean);
  save(); reg(); LOG.saved++;
  return { id: t.id };
 }
 function delTeam(id) { const n = DB.t.length; DB.t = DB.t.filter(t => t.id !== id); try { delete SZ_REG[id]; } catch (e) {} save(); return DB.t.length < n; }

 /* ---------------- editor (panel screen, the card-team editor's look) ---------------- */
 const E = { id: null, name: '', uni: null, ids: [], msg: '', back: 'pickTeam', refuse: null };
 function open(id) {
  if (off()) return;
  try { BOX601.build(); BOX601.reg(true); } catch (e) {}
  E.id = id || null; E.msg = ''; E.refuse = null; E.back = scr() === SCR ? E.back : scr();
  if (id) { const t = getT(id); if (!t) return; E.name = t.name; E.uni = t.uni; E.ids = (t.ids || []).slice(); }
  else {
   const c = canMake();
   if (DB.t.length >= MAXT) E.refuse = 'YOU ALREADY HAVE ' + MAXT + ' BOX CARD TEAMS (THE MAX). TAP ONE ON THE BOX TAB TO EDIT OR DELETE IT.';
   else if (!c.ok) E.refuse = 'NOT ENOUGH BOX CARDS: A BOX CARD TEAM NEEDS ' + MINP + ' BOX PLAYER CARDS INCLUDING A GOALIE - YOU HAVE ' + c.n + (c.n && !c.g ? ' (NO GOALIE)' : '') + '. BOX PLAYER PACKS (YARD SALE / WINTER PASS) GIVE BOX CARDS; A TRANSFER PORTAL SENDS A FIELD CARD TO BOX.';
   else { E.name = ''; E.uni = (BOX601.myTeam && BOX601.myTeam()) || (BOXT()[0] || {}).id; E.ids = autoFill(null); }
  }
  LOG.opens++;
  screen = SCR; try { panelDirty(); } catch (e) {}
 }
 const opt = (v, l, s) => '<option value="' + esc(v) + '"' + (s ? ' selected' : '') + '>' + esc(l) + '</option>';
 function render() {
  const title = (E.id ? 'EDIT ' : 'MAKE ') + 'BOX CARD TEAM', sub = 'BOX PLAYER CARDS (+ PORTALED FIELD CARDS) - MAX ' + MAXT;
  if (E.refuse) return '<div class="hd"><div><div class="tt">' + title + '</div><div class="st">' + sub + '</div></div><div class="sp"></div>' + btn('BACK', 'bct612back') + '</div><div class="ct33msg" id="bct612refuse">' + esc(E.refuse) + '</div>';
  const u = BOXT().find(t => t.id === E.uni), why = validate(E), pool = eligible(E.id);
  const uni = '<select data-bct612="uni" id="bct612uni" aria-label="UNIFORM">' + BOXT().map(t => opt(t.id, t.name, t.id === E.uni)).join('') + '</select>';
  const rows = E.ids.concat(Array(Math.max(0, MAXP - E.ids.length)).fill('')).slice(0, MAXP).map((id, i) => {
   const p = id ? PPx(id) : null, taken = new Set(E.ids.filter((x, j) => x && j !== i)), cand = pool.filter(x => !taken.has(x) || x === id);
   const opts = (id ? opt('', '- EMPTY SLOT -', false) : opt('', '- PICK A PLAYER -', true)) + PORD.map(ps => { const a = cand.filter(x => PPx(x).pos === ps); return a.length ? '<optgroup label="' + POSN[ps] + '">' + a.map(x => opt(x, ((Wn.BXPOS629 && BXPOS629.SH && !Wn.__rl_no629bxpos) ? (BXPOS629.SH[PPx(x).pos] || PPx(x).pos) : PPx(x).pos) + '  ' + PPx(x).n + '  ' + PPx(x).ovr + (Wn.PT612 && PT612.isPt(x) ? '  (PORTAL)' : ''), x === id)).join('') + '</optgroup>' : ''; }).join('');
   return '<tr><td>' + (p ? posTag(p) : '') + '</td><td class="n"><select data-bct612="slot" data-i="' + i + '" aria-label="PLAYER ' + (i + 1) + '">' + opts + '</select></td><td class="' + (p ? rc(p.ovr) : '') + '">' + (p ? p.ovr : '') + '</td></tr>';
  }).join('');
  return '<div class="hd ct33hd bct612hd">' + (u ? '<img alt="" src="' + badgeUrl(u) + '">' : '') + '<div><div class="tt">' + title + '</div><div class="st">' + sub + ' - ' + MINP + '-' + MAXP + ' PLAYERS (1+ GOALIE)</div></div><div class="sp"></div>' +
   btn('AUTO FILL', 'bct612auto') + (E.id ? btn('DELETE', 'bct612del', null, 'warn') : '') + btn('SAVE TEAM', 'bct612save', null, why ? '' : 'go', !!why) + btn('BACK', 'bct612back') + '</div>' +
   '<div class="row ct33row"><span>NAME</span><input id="bct612name" data-bct612="name" maxlength="' + NAMEMAX + '" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + esc(E.name || '') + '" aria-label="TEAM NAME"><span>UNIFORM</span>' + uni + '</div>' +
   '<div class="ct33why" id="bct612why">' + esc(E.msg || why || 'READY - TAP SAVE TEAM') + '</div><div class="scroll" id="bct612list"><table class="ct33t">' + rows + '</table></div>';
 }
 function back() {
  screen = E.back && E.back !== SCR ? E.back : 'pickTeam'; try { panelDirty(); } catch (e) {}
 }
 try {
  if (typeof PANEL_SCREENS !== 'undefined' && !PANEL_SCREENS.includes(SCR)) PANEL_SCREENS.push(SCR);
  PANEL_RENDER[SCR] = () => { try { return render(); } catch (e) { fail('render', e); return '<div class="hd"><div class="tt">BOX CARD TEAM</div><div class="sp"></div>' + btn('BACK', 'bct612back') + '</div>'; } };
  PANEL_ACT.bct612back = back;
  PANEL_ACT.bct612auto = () => { E.msg = ''; E.ids = autoFill(E.id); };
  PANEL_ACT.bct612save = () => {
   const i = D.getElementById('bct612name'); if (i) E.name = i.value;
   const r = saveTeam(E); if (r.err) { E.msg = r.err; return; }
   say('BOX CARD TEAM SAVED: ' + cleanName(E.name), '#7dff7a'); E.id = null; back();
  };
  PANEL_ACT.bct612del = () => {
   const t = getT(E.id); if (!t) return back();
   if (!Wn.confirm('DELETE THE BOX CARD TEAM ' + t.name + '? YOUR CARDS STAY IN YOUR LOCKER ROOM.')) return;
   delTeam(E.id); say('BOX CARD TEAM DELETED'); E.id = null; back();
  };
  const P = D.getElementById('panel');
  if (P) {
   P.addEventListener('change', ev => {
    const t = ev.target; if (!t || !t.dataset || !t.dataset.bct612 || scr() !== SCR) return;
    if (t.dataset.bct612 === 'slot') { const i = +t.dataset.i; while (E.ids.length <= i) E.ids.push(''); E.ids[i] = t.value; E.ids = E.ids.filter((x, j) => x || j < E.ids.length - 1); E.msg = ''; panelDirty(); }
    else if (t.dataset.bct612 === 'uni') { E.uni = t.value; E.msg = ''; panelDirty(); }
    else if (t.dataset.bct612 === 'name') E.name = t.value;
   });
   P.addEventListener('input', ev => {
    const t = ev.target; if (!t || t.id !== 'bct612name' || scr() !== SCR) return;
    E.name = t.value; const why = validate(E), w = D.getElementById('bct612why'); if (w) w.textContent = why || 'READY - TAP SAVE TEAM';
    const sv = P.querySelector('[data-a="bct612save"]'); if (sv) { sv.disabled = !!why; sv.className = why ? '' : 'go'; }
   });
  }
  const s = D.createElement('style'); s.textContent = '#panel .bct612hd .tt{color:' + RED + '}#panel #bct612refuse{color:#ffd23a}'; D.head.appendChild(s);
 } catch (e) { fail('panel', e); }

 /* ---------------- TEAMS + ROSTERS: buttons + tiles ---------------- */
 const browse = () => { try { return scr() === 'pickTeam' && menuSel.mode === 'browse'; } catch (e) { return false; } };
 const boxTab = () => { try { return !!(Wn.FLOW609 && FLOW609.S && FLOW609.S.box); } catch (e) { return false; } };
 const LAB = 'MAKE BOX CARD TEAM';
 function drawTiles() {
  const L = list().map(t => SZ_REG[t.id] || build(t)).filter(Boolean); if (!L.length) return;
  const cols = 5, gap = 3, cw = Math.floor((W - 16 - gap * (cols - 1)) / cols), chh = 27, x0 = 8, y0 = 25, n0 = BOXT().length;
  L.forEach((tm, j) => {
   const i = n0 + j, cx = x0 + i % cols * (cw + gap), cy = y0 + Math.floor(i / cols) * (chh + gap);
   if (cy + chh > H - 28) return;
   hit('TEAM-' + tm.id, cx, cy, cw, chh, () => open(tm.id), tm.name + ' BOX CARD TEAM');
   rect(cx, cy + 2, cw, chh, '#000'); rect(cx, cy, cw, chh, '#1a2430'); rect(cx, cy, cw, 2, tm.c1 || RED);
   rect(cx, cy, 1, chh, '#ffd23a'); rect(cx + cw - 1, cy, 1, chh, '#ffd23a'); rect(cx, cy + chh - 1, cw, 1, '#ffd23a');   // card team mark (V33 tileMark)
   try { badge(tm, cx + cw / 2 - 6, cy + 3, 1); } catch (e) {}
   const nm = textW(tm.name) <= cw - 2 ? tm.name : tm.abbr; text(nm, cx + cw / 2, cy + 20, 1, '#fff', 'center');
  });
 }
 try {
  const DPT0 = Wn.drawPickTeam;
  if (typeof DPT0 === 'function') Wn.drawPickTeam = function () {
   const r = DPT0.apply(this, arguments);
   try {
    if (off() || !browse()) return r;
    if (boxTab()) {
     drawTiles();
     const bk = uiSpecs.find(u => u.label === 'BACK'), y = bk ? bk.y : H - 27, x = bk ? bk.x + bk.w + 6 : 70, w = Math.min(textW(LAB) + 14, W - x - 8);
     button(LAB, x, y, w, 19, () => open(null), { bg: RED, fg: '#0b1a20', fit: 1 });
    } else if (Wn.__rl_no616bct) {   // 1.6 B14 (Charlie): MAKE BOX CARD TEAM shows ONLY on the BOX tab (was also on PRO). Kill: __rl_no616bct = old
     const a = uiSpecs.find(u => u.label === 'ADD CARD TEAM' || /^CARD TEAMS \d+\/\d+$/.test(String(u.label || '')));
     if (a) {
      const x = a.x + a.w + 6, w = Math.min(textW(LAB) + 14, W - x - 8);
      if (w >= 40 && !uiSpecs.some(u => u !== a && u.label && u.y < a.y + a.h && u.y + u.h > a.y && u.x < x + w && u.x + u.w > x)) button(LAB, x, a.y, w, a.h, () => open(null), { bg: RED, fg: '#0b1a20', fit: 1 });
     }
    }
   } catch (e) { fail('browse', e); }
   return r;
  };
 } catch (e) { fail('wrapDPT', e); }

 /* ---------------- BOX quick game: pick your box card team ---------------- */
 try {
  const TG0 = Wn.teamGrid;
  if (typeof TG0 === 'function') Wn.teamGrid = function (title, sub, onPick, opts) {
   try {
    if (!off() && scr() === 'flow609q' && opts && Array.isArray(opts.pool)) {
     const mine = list().map(t => SZ_REG[t.id]).filter(Boolean);
     if (title === 'PICK YOUR TEAM' && mine.length) {
      const a = Array.prototype.slice.call(arguments); a[3] = Object.assign({}, opts, { pool: mine.concat(opts.pool) });
      const r = TG0.apply(this, a);
      try {   // the card-team gold edge (V33 tileMark look) on each box card team tile
       for (const tm of mine) for (const u of uiSpecs) if (u.label === tm.name && /TEAM/.test(String(u.key || ''))) { rect(u.x, u.y, 1, u.h, '#ffd23a'); rect(u.x + u.w - 1, u.y, 1, u.h, '#ffd23a'); rect(u.x, u.y + u.h - 1, u.w, 1, '#ffd23a'); }
      } catch (e) {}
      return r;
     }
     const q = FLOW609.S.bq; if (title === 'PICK OPPONENT' && q && isMine(q.mine)) { const a = Array.prototype.slice.call(arguments); a[1] = 'YOU: ' + (SZ_REG[q.mine] ? SZ_REG[q.mine].name : ''); return TG0.apply(this, a); }
    }
   } catch (e) { fail('tg', e); }
   return TG0.apply(this, arguments);
  };
 } catch (e) { fail('wrapTG', e); }
 function start(a, b) {
  const keep = {}; try { for (const k of ['qteam16', 'qplay26', 'team']) keep[k] = LS.get(k, null); } catch (e) {}
  try {
   BOX601.build(); BOX601.reg(true); reg();
   const o = BOXT().find(t => t.id === b) || BOXT().find(t => t.id !== a);
   LOG.starts.push(a + ' v ' + (o && o.id));
   newGame(a, o.id, 'quick', true, { box601: 1, label: 'BOX LAX' });
  } catch (e) { fail('start', e); }
  try { for (const k in keep) { if (keep[k] == null) (LS.del ? LS.del(k) : LS.set(k, null)); else LS.set(k, keep[k]); } } catch (e) {}
 }
 function wrapStart() {
  if (!Wn.BOX601 || typeof BOX601.start !== 'function' || BOX601.start.__bct612) return;
  const s0 = BOX601.start;
  BOX601.start = function (a, b) { if (!off() && isMine(a) && SZ_REG[a]) return start(a, b); return s0.apply(this, arguments); };
  BOX601.start.__bct612 = 1;
 }
 // a box card team id never goes into the field quick team / roster screens
 try {
  const OR0 = Wn.openRoster;
  if (typeof OR0 === 'function') Wn.openRoster = function (teamId) { if (!off() && isMine(teamId)) return open(teamId); return OR0.apply(this, arguments); };
 } catch (e) { fail('wrapOR', e); }

 reg(); wrapStart();
 let n = 0; const iv = setInterval(() => { n++; try { wrapStart(); if (n % 5 === 0) reg(); } catch (e) {} if (n > 40) clearInterval(iv); }, 500);
 Wn.BCT612 = { LOG: LOG, list: list, isMine: isMine, teamOfCard: teamOfCard, eligible: eligible, autoFill: autoFill, validate: validate, saveTeam: saveTeam, delTeam: delTeam, open: open, E: E, MINP: MINP, MAXP: MAXP, reg: reg, start: start };
})();
