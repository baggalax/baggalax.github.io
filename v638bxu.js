/* v638bxu.js - BAGGA LAX 1.7: EDIT BOX CARD TEAM > UNIFORM SET = THE TILE PICKER (kill __rl_no638bxu).
 * Ask (Charlie, Dec 6): in Box, tapping UNIFORM SET only listed team names. It now opens the same picker as the field card
 *  team (uniform tiles under tabs), box only: BOX TEAMS (their BASIC / WHITE / COLOR WAY), N/A and COLLAB (box N/A + box
 *  collab teams). No field uniforms. Only uniforms you have show. Tap one = the card team wears that set.
 * Values are the editor's own: a box team id, or 'x631:<tid>~<k>' (v631gfix9) for a color way / N/A / collab kit.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.BXU638 || typeof PANEL_RENDER === 'undefined' || typeof PANEL_ACT === 'undefined' || !PANEL_RENDER.ct33) return;
 const off = () => !!(Wn.__rl_no638bxu || Wn.__rl_v124gb);
 const L = Wn.BXU638 = { err: [], opens: 0, picks: [] };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 const bxEd = () => { try { return !!(Wn.BCT620 && BCT620.on && BCT620.on()); } catch (e) { return false; } };
 const boxT = () => { try { BOX601.build(); } catch (e) {} return (Wn.BOX601 && BOX601.TEAMS) || []; };
 const isCollab = tid => { try { const t = Wn.X631 && X631.TM[tid]; return !!(t && (t.collab || t.col)); } catch (e) { return false; } };
 const tName = tid => { try { const t = boxT().find(x => x.id === tid) || (Wn.X631 && X631.TM[tid]); return String(t ? t.name : tid).toUpperCase(); } catch (e) { return tid; } };
 const ICON = new Map();
 function icon(tid, k, kit) {
  const key = tid + '|' + k; if (ICON.has(key)) return ICON.get(key);
  let u = ''; const id = 'x631uni|' + key, had = V17.BY[id];
  try { V17.BY[id] = { id: id, n: '', art: 'uni21', uni21: { tid: tid, k: k }, col: (kit && kit.jersey) || '#888', lk286: 1 }; u = V17.iconUrl(id) || ''; } catch (e) { fail('icon', e); }
  finally { if (had) V17.BY[id] = had; else delete V17.BY[id]; }
  ICON.set(key, u); return u;
 }
 // every box uniform you have, grouped
 function sets() {
  const U = Wn.UNI21, out = { 'BOX TEAMS': [], 'N/A': [], COLLAB: [] };
  try {
   for (const t of boxT()) {
    const tid = t.id, tl = [];
    for (const k of [0, 1]) { let own = true; try { own = U.has(tid, k); } catch (e) {} if (own) tl.push({ v: tid, k: k, n: k ? 'WHITE' : 'BASIC', kit: U.kitOf(tid, k) }); }
    try { if (U.alt8 && U.alt8(tid) && U.has(tid, 8)) tl.push({ v: 'x631:' + tid + '~8', k: 8, n: 'COLOR WAY', kit: Object.assign({ shorts: U.ALT8[tid].kit.jersey }, U.ALT8[tid].kit) }); } catch (e) {}
    if (tl.length) out['BOX TEAMS'].push({ tid: tid, n: tName(tid), tiles: tl });
   }
  } catch (e) { fail('teams', e); }
  try {
   const X = Wn.X631;
   if (X && X.TM) for (const tid in X.TM) {
    if (!X.owned(tid)) continue;
    const K = (X.KITS && X.KITS[tid]) || [], tl = K.map((kk, k) => ({ v: 'x631:' + tid + '~' + k, k: k, n: String(kk.n || (k ? 'AWAY' : 'HOME')).toUpperCase(), kit: X.kitOf(tid, k) }));
    if (tl.length) out[isCollab(tid) ? 'COLLAB' : 'N/A'].push({ tid: tid, n: tName(tid), tiles: tl });
   }
  } catch (e) { fail('na', e); }
  return out;
 }
 const curName = v => { const s = String(v || ''); if (s.indexOf('x631:') === 0) { const m = /^x631:([A-Z0-9]+)~(\d+)$/.exec(s); return m ? tName(m[1]) + (m[2] === '8' ? ' - COLOR WAY' : '') : 'PICK ONE'; } return s ? tName(s) : 'PICK ONE'; };
 function pop(E) {
  const S = sets(), keys = Object.keys(S).filter(k => S[k].length);
  if (!E.bxu638t || !keys.includes(E.bxu638t)) { const c = String(E.uni || ''); E.bxu638t = keys.find(k => S[k].some(r => r.tiles.some(t => t.v === c))) || keys[0] || 'BOX TEAMS'; }
  const chips = '<div class="row tabs ct35chips">' + keys.map(k => '<button type="button" data-a="bxu638tab" data-v="' + esc(k) + '" class="' + (E.bxu638t === k ? 'on' : 'd') + '">' + esc(k) + '</button>').join('') + '</div>';
  const body = (S[E.bxu638t] || []).map(r => {
   const on = r.tiles.some(t => t.v === E.uni);
   const tiles = r.tiles.map(t => '<div class="c17 uni17' + (t.v === E.uni ? ' sel' : '') + '" data-a="bxu638put" data-v="' + esc(t.v) + '" role="button" aria-label="' + esc(r.n + ' ' + t.n) + '"><div class="art"><img src="' + icon(r.tid, t.k, t.kit) + '" alt=""></div><div class="nm">' + esc(t.n) + '</div></div>').join('');
   return '<div class="sec17 ct35ur' + (on ? ' on' : '') + '"><div class="sh17">' + esc(r.n) + ' <span>' + r.tiles.length + '</span></div><div class="grid17">' + tiles + '</div></div>';
  }).join('') || '<div class="note ct35note">NO BOX UNIFORMS HERE YET</div>';
  return '<div class="pop17 ct331pop ct35pop" id="bxu638pop" data-a="bxu638close" data-v="bg"><div class="pbox17 ct331box" data-a="v17noop"><div class="ct331ph"><div class="pt17">UNIFORM SET: ' + esc(curName(E.uni)) + '</div><div class="sp"></div><button type="button" data-a="bxu638close" data-v="x">CLOSE</button></div>' + chips + '<div class="scroll ct331sc">' + body + '</div></div></div>';
 }
 try {
  const R0 = PANEL_RENDER.ct33;
  PANEL_RENDER.ct33 = function () {
   let h = R0.apply(this, arguments);
   try {
    if (off() || !bxEd()) return h;
    const E = Wn.V33 && V33.E; if (!E || E.refuse) return h;
    // the select stays (it keeps the value + works on old builds); a tap target over it opens the tile picker
    if (h.indexOf('id="bxu638b"') < 0) h = h.replace(/<select data-ct33="uni" id="ct33uni"/, '<span class="ct35sw"><button type="button" class="ct35tap" data-a="bxu638open" id="bxu638b" aria-label="PICK A UNIFORM SET"></button><select data-ct33="uni" id="ct33uni"').replace(/(<select data-ct33="uni" id="ct33uni"[\s\S]*?<\/select>)/, '$1</span>');
    if (E.bxu638) h += pop(E);
   } catch (e) { fail('render', e); }
   return h;
  };
 } catch (e) { fail('wrap', e); }
 const E0 = () => Wn.V33 && V33.E;
 const keep = E => { try { const n = D.getElementById('ct33name'); if (n) E.name = n.value; } catch (e) {} };
 const dirty = () => { try { panelDirty(); } catch (e) {} };
 PANEL_ACT.bxu638open = () => { const E = E0(); if (!E) return; keep(E); E.bxu638 = 1; E.bxu638t = null; L.opens++; dirty(); };
 PANEL_ACT.bxu638close = () => { const E = E0(); if (!E) return; keep(E); E.bxu638 = 0; dirty(); };
 PANEL_ACT.bxu638tab = v => { const E = E0(); if (!E) return; keep(E); E.bxu638t = String(v || ''); dirty(); };
 PANEL_ACT.bxu638put = v => { const E = E0(); if (!E) return; keep(E); E.uni = String(v || ''); E.msg = ''; E.bxu638 = 0; L.picks.push(E.uni); dirty(); };
 // the select's own value list must hold whatever the picker chose (an N/A / collab kit may not be listed in it)
 try {
  const R1 = PANEL_RENDER.ct33;
  PANEL_RENDER.ct33 = function () {
   let h = R1.apply(this, arguments);
   try {
    const E = E0(); if (off() || !bxEd() || !E) return h;
    const v = String(E.uni || '');
    if (v && h.indexOf('value="' + esc(v) + '"') < 0) h = h.replace(/(<select data-ct33="uni" id="ct33uni"[^>]*>)/, '$1<option value="' + esc(v) + '" selected>' + esc(curName(v)) + '</option>');
   } catch (e) { fail('opt', e); }
   return h;
  };
 } catch (e) { fail('wrap2', e); }
})();
