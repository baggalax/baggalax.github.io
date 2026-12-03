/* v620bct.js - BAGGA LAX 1.6 B18 (Friday): MAKE BOX CARD TEAM = THE FIELD CARD TEAM PAGE (kill __rl_no620bct)
 * Ask (Charlie): MAKE BOX CARD TEAM must work exactly like the field ADD CARD TEAM page: the real card menu (tap a slot = card
 *  tiles by position, search bar, EMPTY SLOT), HEAD COACH slot (coach card tiles), uniform, AUTO FILL, SAVE / DELETE / BACK.
 *  Box: the card menu shows only usable cards (box cards + field cards portaled to box), 15-20 players incl. a goalie, the 14
 *  box team uniforms, and it needs a coach card: ANY coach (also one coaching a field card team).
 * Cause: v612boxct had its own simpler page (one native dropdown of names per row, no coach).
 * Fix: when v612boxct opens its editor (new or edit; its "not enough cards" notice stays), the field page (V33 ct33 + v331 card
 *  menu + v35ct coach / uniform pickers + v617 search) opens instead in BOX MODE: while that page is up in box mode, V33's pool /
 *  roster size / auto fill / validate / save / delete / team lookups answer from v612boxct (same box rules, same save key
 *  rl_bct612), the coach is kept in v331's coach map (bl331_coach, entry per box team id; a box team's coach never blocks a
 *  field team and the reverse), and the titles say BOX. Leaving the page ends box mode (field page unchanged).
 * No ids, keys or net messages change. Box card teams are offline (box is offline): online pickers never list them.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.BCT620 || Wn.__rl_no620bct) return;
 const B = Wn.BCT612, V = Wn.V33, C = Wn.V331;
 if (!B || !V || typeof PANEL_RENDER === 'undefined' || !PANEL_RENDER.ct33 || !PANEL_RENDER.bct612) return;
 const L = Wn.BCT620 = { opens: 0, saves: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 let BX = false;
 const bx = () => BX && scr() === 'ct33' && !Wn.__rl_no620bct;
 L.on = bx;
 const BOXT = () => (Wn.BOX601 && BOX601.TEAMS) || [];
 const getB = id => B.list().find(t => t.id === id) || null;
 const cmap = () => { try { return C ? C.cmap() : {}; } catch (e) { return {}; } };
 function setCo(id, co) { try { const m = cmap(); if (co) m[id] = co; else delete m[id]; LS.set(C.CK, m); } catch (e) { fail('co', e); } }
 function coName(id) { try { const k = cmap()[id], c = k && C.coachCard(k); return c ? c.name : null; } catch (e) { return null; } }
 function regCoach() { try { for (const t of B.list()) { const n = coName(t.id); if (n && SZ_REG[t.id]) SZ_REG[t.id].coach = n; } } catch (e) {} }
 const wrap = (name, f) => { const F0 = V[name]; if (typeof F0 !== 'function') return; V[name] = function () { if (bx()) { try { return f.apply(this, arguments); } catch (e) { fail(name, e); } } return F0.apply(this, arguments); }; };
 const boxE = E => ({ id: E.id, name: E.name, uni: E.uni, ids: (E.ids || []).slice() });
 wrap('eligible', (k, ex) => B.eligible(ex));
 wrap('autoFill', (k, ex) => B.autoFill(ex));
 wrap('list', () => B.list());
 wrap('getT', id => getB(id));
 wrap('inUse', () => '');
 wrap('uniGroups', () => ({ BOX: BOXT().map(t => t.id) }));
 wrap('canMake', () => { const e = B.eligible(null); return { n: e.length, g: e.filter(id => PP(id).pos === 'G').length, ok: e.length >= B.MINP && e.some(id => PP(id).pos === 'G') }; });
 wrap('validate', E => { const w = B.validate(boxE(E)); if (w) return w; return E.co331 && C && C.coachCard(E.co331) ? null : 'PICK A COACH CARD TO SAVE'; });
 wrap('saveTeam', E => {
  const w = V.validate(E); if (w) return { err: w };
  const r = B.saveTeam(boxE(E));
  if (r && r.id) { setCo(r.id, E.co331); regCoach(); L.saves++; }
  return r;
 });
 wrap('delTeam', id => { const r = B.delTeam(id); setCo(id, null); return r; });
 // roster size + max teams
 for (const [k, v] of [['ROSTER', () => B.MAXP], ['MINR', () => B.MINP]]) { try { const o = V[k]; Object.defineProperty(V, k, { get: () => bx() ? v() : o, set: x => { }, configurable: true }); } catch (e) { fail('prop', e); } }
 try { const mp = V.MAX.pro; Object.defineProperty(V.MAX, 'pro', { get: () => bx() ? 4 : mp, configurable: true }); } catch (e) { fail('max', e); }
 // a box team's coach can be any coach card: never "used" while in box mode (and box teams never count for field teams:
 // v331 checks V33.getT, which answers field teams outside box mode)
 if (C && typeof C.coachUsedBy === 'function') { const U0 = C.coachUsedBy; C.coachUsedBy = function () { if (bx()) return null; return U0.apply(this, arguments); }; }
 // the field page, box titles; the uniform tile picker (field uniform sets) is left out in box mode: the select lists the box teams
 const R0 = PANEL_RENDER.ct33;
 PANEL_RENDER.ct33 = function () {
  let h = R0.apply(this, arguments);
  if (!bx()) return h;
  try {
   const E = V.E;
   h = h.replace(/>(ADD|EDIT) CARD TEAM</, (m, a) => '>' + (a === 'ADD' ? 'MAKE' : 'EDIT') + ' BOX CARD TEAM<')
    .replace('ANY OF YOUR PLAYER CARDS', 'BOX CARDS + FIELD CARDS PORTALED TO BOX')
    .replace(/<button type="button" class="ct35tap" data-a="ct35uni"[^>]*><\/button>/, '')
    .replace('ONE CARD TEAM PER COACH CARD', 'ANY COACH CARD');
   if (E && E.refuse) h = h.replace('MAX 8', 'MAX 4');
   // positions the field page's row list has no group for (SSDM): the row shows its card, not "EMPTY SLOT"
   if (E && E.ids) h = h.replace(/(<select data-ct33="slot" data-i="(\d+)"[^>]*>)/g, (m, tag, i) => { const id = E.ids[+i], p = id && PP(id); if (!p || ['A', 'M', 'FO', 'LSM', 'D', 'G'].includes(p.pos)) return m; const t = (p.pos + '  ' + p.n + '  ' + p.ovr).replace(/[&<>"]/g, ''); return tag + '<option value="' + id + '" selected>' + t + '</option>'; });
  } catch (e) { fail('render', e); }
  return h;
 };
 // v612boxct's editor -> the field page in box mode (its refusal notice stays as it is)
 const RB = PANEL_RENDER.bct612;
 PANEL_RENDER.bct612 = function () {
  try {
   const E = B.E;
   if (!Wn.__rl_no620bct && E && !E.refuse) {
    const back = E.back, uni = E.uni;
    BX = false;   // V33.open runs with screen 'bct612': force box answers for it
    BX = true; const s0 = screen; screen = 'ct33';
    try { V.open('pro', E.id || null); } finally { if (screen !== 'ct33') screen = s0; }
    const F = V.E;
    F.back = back && back !== 'bct612' && back !== 'ct33' ? back : 'pickTeam';
    if (!E.id) { F.uni = uni || (BOXT()[0] || {}).id; F.name = ''; }
    if (F.co331 == null) F.co331 = '';
    if (E.id && !F.co331) { const k = cmap()[E.id]; if (k) F.co331 = k; }
    screen = 'ct33'; L.opens++;
    try { panelDirty(); } catch (e) {}
    return '';
   }
  } catch (e) { fail('open', e); BX = false; }
  return RB.apply(this, arguments);
 };
 // leaving box mode: any other open of the field page, or the page closed
 const O0 = V.open;
 V.open = function () { if (scr() !== 'ct33' || !BX) BX = false; return O0.apply(this, arguments); };
 setInterval(() => { if (BX && scr() !== 'ct33') BX = false; }, 300);
 // online team pickers: box card teams are never listed there (box is offline); a short note says so when you have one
 try {
  const TG0 = Wn.teamGrid;
  if (typeof TG0 === 'function') Wn.teamGrid = function (title, sub) {
   try { if (!Wn.__rl_no620bct && typeof sub === 'string' && /^ONLINE/.test(sub) && B.list().length && sub.indexOf('FIELD TEAMS ONLY') < 0) { const a = Array.prototype.slice.call(arguments); a[1] = sub + ' - FIELD TEAMS ONLY ONLINE'; return TG0.apply(this, a); } } catch (e) { fail('tg', e); }
   return TG0.apply(this, arguments);
  };
 } catch (e) { fail('tg0', e); }
 // a box card team needs a coach card to play (any coach): an older team without one opens its page first
 try {
  const S0 = Wn.BOX601 && BOX601.start;
  if (typeof S0 === 'function') BOX601.start = function (a) {
   try { if (!Wn.__rl_no620bct && B.isMine(a) && !coName(a)) { try { V17.toast('PICK A HEAD COACH CARD FOR ' + ((getB(a) || {}).name || 'THIS BOX CARD TEAM'), '#ffd23a'); } catch (e) {} try { screen = 'pickTeam'; } catch (e) {} B.open(a); return; } } catch (e) { fail('start', e); }
   return S0.apply(this, arguments);
  };
 } catch (e) { fail('st0', e); }
 regCoach();
})();
