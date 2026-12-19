/* v681ghost.js - BAGGA LAX 1.6 / 1.7 (Friday): GHOST TEAMS in Locker League (Charlie, Dec 12 2026). Kill: window.__rl_no681ghost
 * Ask: when nobody is found, play a GHOST - a real player's published card team (cards, gear, crew, coach, mascot, uniform)
 *  played by the game's AI - instead of the themed CPU bot teams (GOBBLERS, GRAVEYARD, INVADERS ...). The old CPU teams stay
 *  only as the fallback when no ghost is available. Small ghost icon + GHOST tag beside their team name on the versus
 *  screen and the scoreboard; everything else looks like a real match. The ghost owner's rank never changes.
 * Cause / where: v590ll botAsk() asks the server 'bot' after the 0:30 search; v590bot RK15BOT.make() builds the CPU team as
 *  SZ_REG 'RK15BOT' and the match runs as a normal Locker League bot game (same locked PRO / NASTY rules as every online game).
 * Fix (no change to v590ll / v590bot / game.js):
 *  - RK15.call('bot') adds ghost:1. A patched server answers bot.ghost = { u, rank, name, pts, tier, div, team } (picked near my
 *    rank, never me, never the same ghost twice in a row) and records the match as a ghost match: only MY rank moves.
 *    An older server ignores ghost:1 -> today's CPU bot, unchanged.
 *  - the ghost's published team is built with v590ll's own regRemote (the same code that builds a real opponent's team), plus
 *    its gear per card and crew card (g17, the same shape v600botcrew gives a bot). Fewer than 12 usable cards -> the CPU bot
 *    as before, and the result tells the server (gfb:1) so it scores it as a CPU game.
 *  - versus / offer / scoreboard: the opponent shows their username, rank, world rank, card team, crew + coach (their
 *    published team) like a real player; a small ghost + GHOST tag sits next to their team name.
 */
(function () {
 'use strict';
 const Wn = window;
 const off = () => !!(Wn.__rl_no681ghost || Wn.__rl_no680 || !Wn.RK15 || !Wn.RK15LL || !Wn.RK15BOT);
 const LOG = { asked: 0, got: 0, built: 0, fb: 0, err: [] };
 const fail = (w, e) => { try { LOG.err.push(w + ': ' + String(e && e.message || e)); if (LOG.err.length > 20) LOG.err.shift(); } catch (x) {} };
 const LL = () => Wn.RK15LL;
 const cn = s => { try { return RK15.cname(s); } catch (e) { return String(s || '').toUpperCase(); } };
 // ---------- build the ghost team ----------
 function g17Of(tm, sid) {
  const t = SZ_REG[sid]; if (!t) return null;
  const gear = {}, mk = id => !!PP(id);
  for (const p of tm.pl || []) {
   let id = p.id; try { if (Wn.OPP600) id = OPP600.inId(p, mk) || p.id; } catch (e) {}
   if (!t.roster.includes(id) || !p.gear) continue;
   const o = {}; for (const k in p.gear) if (typeof p.gear[k] === 'string' && Wn.V17 && V17.BY && V17.BY[p.gear[k]]) o[k] = p.gear[k];
   if (Object.keys(o).length) gear[id] = o;
  }
  const crew = {};
  try { const it = tm.crew && V17.BY[tm.crew]; if (it && it.crew) { const lvl = (+String(tm.crew).split('_').pop()) || (it.rar | 0), K = (LL().CREW_K) || .6; crew[it.crew] = (lvl + 1) * K - 1; } } catch (e) {}
  return { gear: gear, crew: crew, cel: {}, f: .25 };
 }
 function build(sid, gh) {
  try {
   const t = LL().regRemote(sid, gh.team);
   if (!t || !t.roster || t.roster.length < 12) { delete SZ_REG[sid]; return null; }
   t.gh681 = { u: gh.u, mas: gh.team && gh.team.mas && typeof gh.team.mas.k === 'string' ? { k: gh.team.mas.k } : null }; t.lg = 'CARD TEAM'; // mas: v660mascot shows it as their team logo
   const co = gh.team && gh.team.coach; t.coach = co && co.n ? cn(co.n) : 'COACH'; t.coachNote = 'CARD TEAM';
   t.g17 = g17Of(gh.team, sid);
   return sid;
  } catch (e) { fail('build', e); delete SZ_REG[sid]; return null; }
 }
 const usable = gh => { const ok = !!build('RK15GHT', gh); delete SZ_REG.RK15GHT; return ok; };
 // ---------- server: ask for a ghost; turn the answer into the bot info v590ll already uses ----------
 function wrapCall() {
  const C0 = RK15.call; if (!C0 || C0.__g681) return;
  const C1 = async function (k, a) {
   if (off() || (k !== 'bot' && k !== 'result')) return C0.apply(this, arguments);
   if (k === 'result') {
    try { const b = LL().bot; if (a && b && b.gfb681 && b.mid && b.mid === a.mid) a.gfb = 1; } catch (e) {}
    return C0.apply(this, arguments);
   }
   a = Object.assign({}, a || {}, { ghost: 1 }); LOG.asked++;
   const j = await C0.call(this, k, a);
   try {
    const gh = j && j.ok && j.bot && j.bot.ghost;
    if (gh && gh.team && typeof gh.u === 'string') {
     LOG.got++;
     if (usable(gh)) {
      const b = j.bot; b.cpu681 = { name: b.name, pts: b.pts, tier: b.tier, div: b.div };
      b.name = cn(gh.team.name || 'CARD TEAM'); if (gh.pts != null) { b.pts = gh.pts | 0; } if (gh.tier) { b.tier = gh.tier; b.div = gh.div || 1; }
     } else { LOG.fb++; j.bot.gfb681 = 1; delete j.bot.ghost; }
    }
   } catch (e) { fail('bot', e); try { if (j && j.bot) delete j.bot.ghost; } catch (x) {} }
   return j;
  };
  for (const q in C0) try { C1[q] = C0[q]; } catch (e) {}
  C1.__g681 = 1; RK15.call = C1;
 }
 // ---------- RK15BOT.make / previewTid: a ghost team instead of a themed CPU team ----------
 function wrapBot() {
  const B = Wn.RK15BOT; if (!B || B.make.__g681) return;
  const mk0 = B.make, pv0 = B.previewTid;
  B.make = function (info, myTid) {
   if (!off() && info && info.ghost) {
    const id = build('RK15BOT', info.ghost);
    if (id) { LOG.built++; B.last = { info: info, id: id }; return id; }
    LOG.fb++; info.gfb681 = 1; const c = info.cpu681; delete info.ghost; if (c) Object.assign(info, c); // fallback: the CPU team
   }
   return mk0.apply(this, arguments);
  };
  let pk = '';
  B.previewTid = function (info) {
   if (!off() && info && info.ghost) { const k = info.ghost.u + '|' + info.mid; if (k !== pk || !SZ_REG.RK15BOTP) { pk = k; build('RK15BOTP', info.ghost); } if (SZ_REG.RK15BOTP) return 'RK15BOTP'; }
   return pv0.apply(this, arguments);
  };
  B.make.__g681 = 1;
 }
 // ---------- the opponent looks like a player ----------
 const ghInfo = () => { try { const L = LL(), i = L.bot || L.botInfo; return i && i.ghost ? i : null; } catch (e) { return null; } };
 function enforce() {
  const L = LL(), m = L.match, info = L.bot;
  if (!m || !m.bot || !info || !info.ghost) return;
  const gh = info.ghost;
  if (m.opp && m.opp.u !== gh.u) { m.opp.u = gh.u; m.opp.cpu = false; }
  const mid = m.mid || m.code || (m.opp && m.opp.u);
  if (!L.oppV || !L.oppV.gh681 || L.oppV.mid !== mid) {
   L.oppV = { u: gh.u, tid: 'RK15BOT', gh681: 1, mid: mid, prof: { u: gh.u, tier: info.tier, div: info.div, ranked: true, rank: gh.rank == null ? null : gh.rank, tied: false, pts: info.pts | 0, w: gh.w | 0, l: gh.l | 0, lkRank: gh.lkRank || null, team: gh.team } };
  }
 }
 // ---------- pixel ghost + tag ----------
 const GH = ['.#####.', '#######', '#.###.#', '#######', '#######', '#######', '#.#.#.#'];
 function ghostIcon(x, y, col) { for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (GH[r][c] === '#') rect(x + c, y + r, 1, 1, col); rect(x + 1, y + 2, 1, 2, '#0b1a20'); rect(x + 5, y + 2, 1, 2, '#0b1a20'); }
 const tagW = () => 9 + textW('GHOST') + 3;
 function tag(x, y) { // 9 px tall; x,y = top-left
  const w = tagW();
  rect(x, y, w, 9, 'rgba(5,8,11,.88)'); rect(x, y, w, 1, '#8fb2c8');
  ghostIcon(x + 2, y + 1, '#dcecff'); text('GHOST', x + 10, y + 2, 1, '#bcd6ea');
  return w;
 }
 const tierCol = t => { try { return RK15.tierOf(t); } catch (e) { return { L: '#ffffff' }; } };
 const ovrOf = tid => { try { const ids = teamRosterIds(tid, 'real').filter(id => PP(id)); const top = ids.map(id => curOvr14(id)).sort((a, b) => b - a).slice(0, 10); return Math.round(top.reduce((a, b) => a + b, 0) / Math.max(1, top.length)); } catch (e) { return 0; } };
 function line(s, x, y, w, col) { s = String(s || ''); if (textW(s) <= w) text(s, x + w / 2, y, 1, col, 'center'); else RK15.miniFit(s, x + w / 2, y + .5, w, col, .8); }
 function drawVsGhost() { // over v590ll's 598 versus screen (right half)
  const info = LL().bot, gh = info.ghost, rx = Math.round(W / 2) + 4, rw = W - rx, cx = rx + Math.round(rw / 2);
  // info panel (same box as a real opponent's: rank, world rank, team + OVR)
  const x = rx + 3, y = 147, w = rw - 6, h = 23, o = { tier: info.tier, div: info.div, ranked: true }, col = tierCol(info.tier || 'SQUID').L;
  try { RK15.norm && RK15.norm(o); } catch (e) {}
  rect(x, y, w, h, '#05080b'); rect(x, y, w, 1, col); rect(x, y + h - 1, w, 1, col); rect(x, y, 1, h, col); rect(x + w - 1, y, 1, h, col);
  try { RK15.drawBadge(x + 3, y + 3 - (o.tier === 'JADE KING' ? 3 : 0), o.tier || 'SQUID', o.div || 1, .8); } catch (e) {}
  const tx = x + 22, tw = w - 25;
  line(RK15.fmt ? RK15.fmt(o) : RK15.lbl(o.tier, o.div), tx, y + 2, tw, col);
  line('WORLD ' + (gh.rank == null ? '-' : '#' + Number(gh.rank).toLocaleString()), tx, y + 8, tw, '#ffffff');
  line(cn(gh.team.name) + ' - OVR ' + ovrOf('RK15BOT'), tx, y + 14, tw, '#ffd23a');
  // the GHOST tag: right under their team-name plate (plate598 at y 14, uniform plate at y 25)
  const tw2 = tagW(); tag(Math.round(cx - tw2 / 2), 35);
 }
 function drawOfferGhost() { // over v590ll's 'NO PLAYERS FOUND' offer box
  const info = LL().botInfo, gh = info.ghost, w = 236, h = 120, x = Math.round(W / 2 - w / 2), y = Math.round(H / 2 - h / 2);
  void h;
  rect(x + 2, y + 4, w - 4, 10, '#1b2430'); text('NO PLAYERS FOUND. PLAY A GHOST?', x + w / 2, y + 6, 1, '#ffd23a', 'center', '#000');
  const nx = x + 88 + textW(info.name); rect(nx, y + 29, Math.max(textW('CPU') + 6, tagW() + 2), 9, '#0b1a20'); tag(nx, y + 29);
  rect(x + 104, y + 55, w - 111, 9, '#0b1a20'); line(gh.u, x + 104, y + 57, Math.min(w - 112, textW(gh.u) + 2), '#ffffff');
  rect(x + 3, y + 69, w - 6, 8, '#1b2430'); RK15.miniFit('A REAL PLAYER\'S TEAM - PLAYS LIKE A RANKED MATCH', x + w / 2, y + 71, w - 14, '#7dff7a', .75);
 }
 function drawHudGhost() {
  const G = typeof game !== 'undefined' ? game : null;
  if (!G || !G.meta || !G.meta.ll15 || !SZ_REG[G.opp] || !SZ_REG[G.opp].gh681 || G.online) return;
  const lbl = G.userHome ? 'AWAY' : 'HOME', w = tagW(), x = Math.round(W - 17 - textW(lbl) - 4 - w);
  tag(x, 8);
 }
 // ---------- hooks ----------
 const r0 = Wn.render;
 if (typeof r0 === 'function') Wn.render = function () {
  let on = false;
  try { on = !off(); if (on) { wrapCall(); wrapBot(); enforce(); } } catch (e) { fail('pre', e); }
  const r = r0.apply(this, arguments);
  try {
   if (on && typeof screen !== 'undefined' && screen === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.ll15 && !Wn.__rl_no598vs) {
    const L = LL();
    if (L.mode === 'found' && L.match && L.match.bot && L.bot && L.bot.ghost && !L.anim) drawVsGhost();
    else if (L.mode === 'offer' && L.botInfo && L.botInfo.ghost) drawOfferGhost();
   }
  } catch (e) { fail('post', e); }
  return r;
 };
 const h0 = Wn.drawHUD;
 if (typeof h0 === 'function') Wn.drawHUD = function () { const r = h0.apply(this, arguments); try { if (!off()) drawHudGhost(); } catch (e) { fail('hud', e); } return r; };
 try { wrapCall(); wrapBot(); } catch (e) {}
 Wn.GH681 = { LOG, build, usable, ghInfo, tag, ghostIcon };
})();
