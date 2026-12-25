/* v751crew.js - BAGGA LAX (Dec 24): CREW, COACHES AND REFEREES IN THE NEW PLAYER DESIGN.
 * Charlie: "redraw all crew members and coaches in the new design" and "ALL refs (normal + special fields: alien ref etc.)".
 *  CREW    - 25 pictures in crew748/ (same body, head and eyes as the players, own clothes): cards, item icons, lobby, sideline.
 *  COACHES - built from the civ_* figures in chibi/ in his team's colours, with his own hat, hair, face, skin and top (the same
 *            choices as before: v604card's coach picker and v678boxcoach's list): cards, lobby, sideline, scenes.
 *  REFS    - the players' own run frames in stripes; box helmet, beach, alien, underworld and scuba refs on those stadiums.
 * Art only: no ids, saves, prices, boosts or rules. Kill switch (read live): window.__rl_no751 = true. */
(function () {
 'use strict';
 const Wn = window, D = document; if (Wn.CREW751) return;
 const LOG = Wn.CREW751 = { err: 0, lastErr: null, ready: false, n: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v751', w, e); } catch (x) {} };
 const on = () => !Wn.__rl_no751 && !!(Wn.PRO730 && PRO730.on());
 const mk = (w, h) => { const c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
 const hx = c => { const n = parseInt(String(c || '#555555').replace('#', '').slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
 const Z = () => Wn.CHIBI;

 /* ---------- crew pictures ---------- */
 const SPEC = { crew_dc_w610santa: 'santa610', crew_dc_w612rudolph: 'rudolph612', crew_oc_x641frost: 'jackfrost641', crew_dc_x662yule: 'yule662' };
 const keyOf = id => SPEC[id] || String(id || '').replace(/^crew_/, ''), IM = {}; let M = null;
 function load() {
  fetch('crew748/m.json?v=17510').then(r => r.json()).then(m => { M = m; const K = Object.keys(m); let left = K.length; K.forEach(k => { const i = new Image(); i.onload = i.onerror = () => { if (i.width) IM[k] = i; if (!--left) { LOG.ready = true; LOG.n = Object.keys(IM).length; refresh(); } }; i.src = 'crew748/' + k + '.webp?v=17510'; }); }).catch(e => { fail('load', e); if ((load.n = (load.n | 0) + 1) < 5) setTimeout(load, 2500); });
 }
 function refresh() { try { if (Wn.X647 && X647.rescan) X647.rescan(); } catch (e) { fail('refresh', e); } }
 // {c: picture, w, h, mid: middle of his feet} at 432 px tall without a hat, the same scale as the players' figures
 function crewFig(id) { const k = keyOf(id), i = IM[k]; return i ? { c: i, w: i.width, h: i.height, mid: M[k][2] } : null; }

 /* ---------- coaches ---------- */
 const HAIR = { black: [42, 36, 32], brown: [106, 68, 38], blond: [232, 192, 96], gray: [184, 184, 184], red: [184, 84, 42], white: [236, 236, 236] };
 const SK6 = [[240, 192, 144], [220, 172, 120], [196, 138, 86], [162, 106, 62], [126, 79, 47], [102, 64, 41]];
 const SKN = { fair: [246, 200, 168], light: [240, 192, 144], warm: [220, 172, 120], ruddy: [238, 176, 140], olive: [214, 166, 116], ginger: [184, 115, 46], tan: [204, 148, 98], brown: [162, 106, 62], dark: [102, 64, 41], ghost: [168, 236, 196], turkey: [120, 82, 48], cow: [242, 242, 242] };
 const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
 const up = s => String(s || '').toUpperCase().trim();
 function nameOf(tid) { try { const B = Wn.BXC678 || {}, t = (B.ALL && B.ALL[tid]) || null; if (t && t.n) return t.n; } catch (e) {} try { const t = typeof T === 'function' ? T(tid) : null; if (t && t.coach) return t.coach; } catch (e) {} return ''; }
 let ALL = null; const all = () => { if (ALL) return ALL; for (const k of ['V678', 'X678', 'BXC678', 'L678']) if (Wn[k] && Wn[k].ALL) return (ALL = Wn[k].ALL); return {}; };
 // the same choices the old coach art made: his own entry in v678boxcoach, else v604card's pick from his name
 function desc(tid, nm) {
  const d = all()[tid]; if (d) return { head: d.head || 'short', face: d.face || null, skin: SKN[d.skin] || SKN.light, hair: HAIR[d.hair] || HAIR.brown, top: d.top || 'clip', sh: !!d.short };
  const h = hash((tid || '') + '|' + (nm || ''));
  return { head: ['cap', 'cap', 'visor', 'short', 'buzz', 'curly'][h % 6], face: [null, null, 'stubble', 'mustache', 'beard'][(h >>> 4) % 5], skin: SK6[(h >>> 8) % 6], hair: HAIR[['black', 'brown', 'blond', 'gray', 'red', 'brown', 'black'][(h >>> 12) % 7]], top: ['clip', 'whistle', 'hoodie'][(h >>> 16) % 3] };
 }
 // Dec 24 (Charlie: "the coaches need to be wearing the colors of their team"): his team's two colours, whatever uniform the players wear
 const HX = /^#[0-9a-f]{6}$/i, rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, lum = c => { const v = rgb(c); return v[0] * .3 + v[1] * .59 + v[2] * .11; };
 function teamOf(tid) { try { return (Wn.BOX601 && BOX601.TEAMS || []).find(x => x.id === tid) || (Wn.X631 && X631.TM && X631.TM[tid]) || (typeof GH_REG !== 'undefined' && GH_REG[tid]) || (typeof TEAMS !== 'undefined' && TEAMS.find(x => x.id === tid)) || (typeof T === 'function' && T(tid) && T(tid).id === tid ? T(tid) : null) || null; } catch (e) { return null; } }
 function cols(tid, nm, a, b) {
  let t = tid ? teamOf(tid) : null; if (!t && nm) { const n = up(nm), A = all(); try { t = (typeof TEAMS !== 'undefined' ? TEAMS : []).concat(Wn.BOX601 && BOX601.TEAMS || []).find(x => up(x.coach) === n) || null; } catch (e) {} if (!t) for (const k in A) if (up(A[k].n) === n) { t = teamOf(k); break; } }
  return t && HX.test(t.c1 || '') ? [t.c1, HX.test(t.c2 || '') ? t.c2 : '#ffffff'] : [a, b];
 }
 LOG.cols = cols;
 // trousers: the team's dark colour when it has one, else khaki (hoodie: charcoal)
 const legs = (d, a, b) => HX.test(b || '') && lum(b) < 62 ? b : HX.test(a || '') && HX.test(b || '') && lum(a) < 62 && lum(b) > 200 ? a : d.top === 'hoodie' ? '#34343e' : '#c4aa78';
 function coachFig(d, c1, c2, pose) {
  const C = Z(); if (!C || !C.ok() || !C.meta().fi.civ_idle) return null;
  const it = []; if (d.top !== 'clip') it.push('cv_t_' + d.top); if (d.head !== 'bald') it.push('cv_h_' + d.head); if (d.face) it.push('cv_f_' + d.face); if (d.glasses) it.push('cv_f_glasses');
  const L = C.look({ jersey: c1, trim: c2, helm: d.head === 'elf' ? '#1fa046' : c1, shorts: legs(d, c1, c2) }, 0, null, { cv: { items: it, skin: d.skin, hc: d.hair, bc: d.beard || d.hair } }), F = C.figure('civ_' + (pose || 'idle'), L); if (!F) return null;
  return { c: F.c, w: F.w, h: F.bot, top: F.top, mid: F.ml + (F.w - 2 * F.ml) / 2, k: d.sh ? .9 : 1, wait: L.wait };
 }

 /* ---------- card art: 8 px per card pixel, feet on the card floor (the same canvases the player cards use) ---------- */
 const cards = new Map, ids = new WeakMap; let idn = 0;
 function hi(f, key, sil) {
  if (!f) return null; key += sil ? '|s' : ''; let r = cards.get(key); if (r) return r;
  const U = 8, t = f.top || 0, go = (w, h, fl) => { const q = mk(w * U, h * U), z = q.getContext('2d'), a = f.h - t; let x0 = 0, x1 = f.w; if (t || f.w > 420) { const e = ext(f); x0 = e[0]; x1 = e[1]; } const half = Math.max(f.mid - x0, x1 - f.mid), k = Math.min(.66, (fl - 1) * U / a, (w - 2) * U / 2 / half) * (f.k || 1); z.imageSmoothingEnabled = true; z.imageSmoothingQuality = 'high'; z.drawImage(f.c, w * U / 2 - f.mid * k, fl * U - f.h * k, f.c.width * k, f.c.height * k); if (sil) { z.globalCompositeOperation = 'source-in'; z.fillStyle = '#05080b'; z.fillRect(0, 0, q.width, q.height); } return q; };
  r = go(32, 32, 31); r.wide = go(48, 40, 38); r.hi = U; r.wait = !!f.wait; r.__x647 = 1; r.fig751 = f; if (!r.wait) { cards.set(key, r); if (cards.size > 90) cards.delete(cards.keys().next().value); } return r;
 }
 const exts = new WeakMap;
 function ext(f) { let e = exts.get(f.c); if (e) return e; const d = f.c.getContext('2d').getImageData(0, 0, f.c.width, f.c.height).data, w = f.c.width; let a = w, b = 0; for (let i = 3; i < d.length; i += 8) if (d[i]) { const x = (i >> 2) % w; if (x < a) a = x; if (x > b) b = x; } e = [a, b + 1]; exts.set(f.c, e); return e; }
 LOG.crew = (id, sil) => { try { return on() ? hi(crewFig(id), id, sil) : null; } catch (e) { fail('crew', e); return null; } };
 LOG.coach = (tid, nm, c1, c2, sil) => { try { if (on()) [c1, c2] = cols(tid, nm, c1, c2); return on() ? hi(coachFig(desc(tid, nm), c1, c2), 'c|' + [tid, nm, c1, c2].join('|'), sil) : null; } catch (e) { fail('coach', e); return null; } };
 LOG.hiOf = f => { let k = ids.get(f.c); if (!k) ids.set(f.c, k = 'm' + ++idn); return hi(f, k); };   // mascots
 LOG.stand = (gx, f, x, y) => stand(gx, f, x, y, SC());
 // a coach on any canvas (career scenes); k = canvas px per sprite pixel
 LOG.coachOn = (cx, name, x, y, kit, faceRight, k, seed) => { try { if (!on()) return false; const f = coachFig(desc('', seed || 'COACH'), kit.jersey, kit.trim, /cheer/.test(name) ? 'cheer' : /point/.test(name) ? 'point' : 'idle'); if (!f) return false; stand(cx, f, x, y, SC() * k / .92, !faceRight); return true; } catch (e) { fail('coachOn', e); return false; } };
 // your player in a school polo (signing day): his own head, hair and beard
 LOG.polo = (pid, tone, jersey, trim, blink) => { try { const C = Z(); if (!on() || !C.ok()) return null; const H = C.look({ jersey: jersey, trim: trim, helm: jersey }, tone, null, { pid: pid, num: '' }), hf = C.figure('field_nohelmet', H, blink && C.has2('lb_blink', 'field_nohelmet') ? 'lb_blink' : ''), t = typeof RL12 !== 'undefined' && RL12.SKIN[tone | 0], B = C.figure('civ_idle', C.look({ jersey: jersey, trim: trim, helm: jersey, shorts: '#c4aa78' }, 0, null, { cv: { items: ['cv_t_polo'], skin: t ? hx(t.base) : SK6[0], hc: HAIR.brown, bc: HAIR.brown } })); if (!hf || !B) return null; const w = Math.max(hf.w, B.w), c = mk(w, B.h), x = c.getContext('2d'), nk = hf.g.neck; x.drawImage(B.c, 0, nk - 6, B.w, B.h - nk + 6, (w - B.w) / 2, nk - 6, B.w, B.h - nk + 6); x.drawImage(hf.c, 0, 0, hf.w, nk + 4, (w - hf.w) / 2, 0, hf.w, nk + 4); return { c: c, w: w, h: B.bot, top: hf.top, mid: w / 2 }; } catch (e) { fail('polo', e); return null; } };
 LOG.uni = (gx, kit, x, feetY, h, box) => { try { const C = Z(); if (!on() || !C.ok()) return false; const F = C.figure(box ? 'box_front' : 'field_front', C.look(kit, 1, null, { box: !!box, num: '' })); if (!F) return false; stand(gx, { c: F.c, h: F.g0, mid: F.ml + (F.w - 2 * F.ml) / 2 }, x, feetY, h / (F.g0 - F.top)); return true; } catch (e) { fail('uni', e); return false; } };
 // ALL-AMERICAN + BAGGATWAAN cards: the player in his award suit (navy + red tie / black + gold tie), his team's helmet and his stick, with the
 // flag or the trophy and the sparkles the card always had
 const FLAG = ['BBBRRRR', 'BWBWWWW', 'BBBRRRR', 'WWWWWWW', 'RRRRRRR'], CUP = ['oo.oooo.oo', 'oYoYYYYoYo', 'oYoYWYYoYo', '.ooYYYyoo.', '...oYYo...', '....oo....', '...oYYo...', '..oyyyyo..', '..oooooo..'], hon = new Map;
 LOG.honor = (pid, tid, sil) => {
  try {
   const m = /^(AA|TW)25-/.exec(String(pid)), C = Z(); if (!m || !on() || !C.ok()) return null; const p = PP(pid); if (!p) return null; const aa = m[1] === 'AA'; let kit = null; try { kit = V22.kitOf(pid, tid); } catch (e) {}
   const key = [pid, tid, kit && kit.helm, sil ? 1 : 0].join('|'); if (hon.has(key)) return hon.get(key);
   const suit = aa ? '#1c2a4c' : '#17171a', k2 = { jersey: suit, trim: '#f4f4f4', helm: kit && kit.helm || suit, shorts: suit }, tone = skinOf(p), L = C.look(k2, tone, null, { pid: pid, num: '' }), F = C.figure('field_front', L); if (!F) return null; let S = null; try { S = PRO730.cstick('A', false, k2, tone, pid); } catch (e) {}
   const ov = mk(F.w, F.h), x = ov.getContext('2d'), I = x.createImageData(F.w, F.h), G = F.t.g, cx = Math.round((G.x0 + G.x1 + 1) / 2), t0 = G.jt, len = G.jb - G.jt, tie = aa ? [212, 32, 44] : [255, 204, 51], lap = aa ? [44, 62, 108] : [58, 58, 66];
   for (let q = 0; q < F.w * F.h; q++) { if (F.t.cls[q] !== 2) continue; const X = Math.abs((q % F.w >> 1 << 1) + 1 - cx), Y = (q / F.w >> 1 << 1) - t0, w = 46 - Y * 46 / (len * .72); let c = null; if (w > 0 && X < w) c = X < 7 + Y * .03 ? tie : [244, 244, 246]; else if (w > -13 && X < w + 13 && Y < len * .74) c = X > w + 9 ? [8, 8, 12] : lap; else if (X < 5 && (Math.abs(Y - len * .84) < 5)) c = aa ? [220, 190, 90] : [255, 204, 51]; if (c) { I.data[q * 4] = c[0]; I.data[q * 4 + 1] = c[1]; I.data[q * 4 + 2] = c[2]; I.data[q * 4 + 3] = 255; } }
   x.putImageData(I, 0, 0);
   const go = (w, h, fl) => { const U = 8, c = mk(w * U, h * U), z = c.getContext('2d'), A = .6 * h / 40, X = w * U / 2 - 6, Y = fl * U; PRO730.drawHero(z, 'field', L, X, Y, A, S, false, null, null); z.imageSmoothingEnabled = true; z.imageSmoothingQuality = 'high'; z.drawImage(ov, X - F.w / 2 * A, Y - F.g0 * A, F.w * A, F.h * A); const px = (rows, pal, ax, ay, s) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) { z.fillStyle = pal[r[i]]; z.fillRect(ax + i * s, ay + j * s, s, s); } }), s = w > 40 ? 6 : 5;
    if (aa) { z.fillStyle = '#0d0d0d'; z.fillRect(10, h * U * .42 - s, 9 * s, 7 * s); px(FLAG, { B: '#2a4bb8', R: '#e0242f', W: '#ffffff' }, 10 + s, h * U * .42, s); } else px(CUP, { o: '#0d0d0d', Y: '#ffcc33', y: '#c9961a', W: '#fff6c0' }, 10, h * U * .38, s);
    z.fillStyle = aa ? '#ffffff' : '#fff2a0'; for (const [a, b] of [[.9, .5], [.82, .62], [.93, .72]]) { const q = a * w * U, e = b * h * U; z.fillRect(q - 2, e - 7, 4, 14); z.fillRect(q - 7, e - 2, 14, 4); } if (sil) { z.globalCompositeOperation = 'source-in'; z.fillStyle = '#05080b'; z.fillRect(0, 0, c.width, c.height); } return c; };
   const r = go(32, 32, 31); r.wide = go(48, 40, 38); r.hi = 8; r.wait = !!L.wait; if (!r.wait) { hon.set(key, r); if (hon.size > 40) hon.delete(hon.keys().next().value); } return r;
  } catch (e) { fail('honor', e); return null; }
 };
 // helmets and gloves lying on the ground (fights, big hits): the real helmet shape in his colour, his real glove
 const HGF = new Image(); HGF.src = 'pack743/ghelm.webp?v=17450'; const HGB = new Image(); HGB.src = 'pack743/ghelmbx.webp?v=17610'; const gr = new Map;
 LOG.ground = (gx, it, x, y) => {
  try {
   const bx = (() => { try { return !!(game && game.box601) && !Wn.__rl_no1224bxh; } catch (e) { return false; } })(), HG = bx && HGB.naturalWidth ? HGB : HGF;   // Dec 24: box fights drop box helmets
   if (!on() || !HG.complete || !HG.naturalWidth) return false; const helm = it.type === 'helm', key = helm ? (HG === HGB ? 'b' : 'h') + it.col : 'g'; let c = gr.get(key);
   if (!c) {
    if (helm) { c = mk(HG.width, HG.height); const q = c.getContext('2d'); q.drawImage(HG, 0, 0); const I = q.getImageData(0, 0, c.width, c.height), d = I.data, h = hx(it.col); for (let i = 0; i < d.length; i += 4) { const m = Math.max(d[i], d[i + 1]); if (!d[i + 3] || m - d[i + 2] < 50) continue; const k = m / 235, w = Math.max(0, d[i + 2] - 110) / 145; for (let a = 0; a < 3; a++) d[i + a] = Math.min(255, h[a] * k * (1 - w) + 255 * w); } q.putImageData(I, 0, 0); }
    else { const F = Z().figure('field_front', Z().look({ jersey: '#00ff00', trim: '#00ff00', helm: '#00ff00', shorts: '#00ff00' }, 0, null, {})); if (!F) return false; c = mk(56, 64); const q = c.getContext('2d'); q.drawImage(F.c, -298, -475); const I = q.getImageData(0, 0, 56, 64), d = I.data; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > d[i] + 30) d[i + 3] = 0; q.putImageData(I, 0, 0); }
    gr.set(key, c);
   }
   const w = helm ? 6 : 2.7, h = w * c.height / c.width; gx.save(); gx.imageSmoothingEnabled = true; gx.imageSmoothingQuality = 'high'; gx.fillStyle = 'rgba(0,0,0,.25)'; gx.fillRect(x - w / 2, y + 1.6, w, 1); gx.translate(x, y + 2); if (it.x & 1) gx.scale(-1, 1); gx.drawImage(c, -w / 2, -h, w, h); gx.restore(); return true;
  } catch (e) { fail('ground', e); return false; }
 };
 LOG.desc = desc; LOG.fig = crewFig; LOG.coachFig = coachFig;

 /* ---------- draw one standing on his feet ---------- */
 function stand(gx, f, x, feetY, A, mirror, alpha) {   // A = game px per art px
  A *= f.k || 1; gx.save(); gx.imageSmoothingEnabled = true; gx.imageSmoothingQuality = 'high'; if (alpha != null) gx.globalAlpha *= alpha;
  gx.translate(x, feetY - f.h * A); if (mirror) gx.scale(-1, 1); CanvasRenderingContext2D.prototype.drawImage.call(gx, small(gx, f, A), -f.mid * A, 0, f.c.width * A, f.c.height * A); gx.restore();
 }
 // small on the field: shrunk once in halves, so the outline stays clean
 const smalls = new WeakMap;
 function small(gx, f, A) {
  const T = gx.getTransform(), s = Math.hypot(T.a, T.b) * A; if (s > .5) return f.c; let n = 1; while (s * n * 2 <= 1 && n < 4) n *= 2; let m = smalls.get(f.c); if (!m) smalls.set(f.c, m = {}); if (m[n]) return m[n];
  let c = f.c, w = c.width, h = c.height; for (let q = 1; q < n; q *= 2) { const o = mk(w / 2, h / 2), z = o.getContext('2d'); z.imageSmoothingEnabled = true; z.drawImage(c, 0, 0, w / 2, h / 2); c = o; w /= 2; h /= 2; } return (m[n] = c);
 }
 const SC = () => (Wn.PRO730 && PRO730.scl ? PRO730.scl() : .17) / 3;
 // sideline crew (v647crew): x = middle, y = feet, in the canvas it is drawing on; raw = inside the players' small scale
 LOG.side = (gx, id, x, y, raw) => { try { if (!on()) return false; const f = crewFig(id); if (!f) return false; stand(gx, f, x, y, SC() * (raw ? 1 : typeof PSC === 'number' ? PSC : .6)); return true; } catch (e) { fail('side', e); return false; } };
 // lobby stop (v650crewlob)
 LOG.lobby = (gx, s, x, feetY, k, alpha) => {
  try {
   if (!on()) return false; let f = null; if (s.t === 'mascot') f = Wn.MAS752 && MAS752.fig(s.ma.k, s.ma.tid, s.ma.tid ? MAS660.effKit(s.ma.tid) : null, MAS660.animFrame(s.ma.k)); else if (s.t === 'coach') { const a = s.art; f = a && a.fig751; } else f = crewFig(s.id); if (!f) return false;
   const base = 30.5 * k / 432, A0 = PRO730.stopA && PRO730.stopA(s.x0 != null ? Math.round(s.x0) : x, feetY, k), A = Math.min(A0 || (PRO730.ST.lobA && PRO730.ST.lobK === k ? PRO730.ST.lobA : base * 1.3), (feetY + 3 - 32) / (f.h - (f.top || 0))); stand(gx, f, x, feetY + 3, A, false, alpha); return true;
  } catch (e) { fail('lobby', e); return false; }
 };

 /* ---------- coaches on the sideline and in scenes ---------- */
 const LK = { 'Coach Van': { head: 'short', face: null, hair: [244, 244, 244], c1: '#1f4fd1', c2: '#f5d10a' }, 'Dezzy Dallas': { head: 'side', face: 'beard', hair: [163, 163, 163], beard: [242, 242, 242], glasses: 1, c1: '#ff7a1a', c2: '#1fb5ad' } };
 function hookCoach() {
  const c0 = Wn.coachDraw18; if (typeof c0 !== 'function' || c0.__x751) return;
  const c1 = function (gg, name, x, y, kit, faceRight, opts, L) {
   try {
    if (on() && kit) {
     const G = typeof game !== 'undefined' ? game : null, tid = G ? (kit === G.ok ? G.opp : G.user) : '', pose = /cheer/.test(name) ? 'cheer' : /point/.test(name) ? 'point' : 'idle';
     let d, a = kit.jersey || '#3a4148', b = kit.trim || '#ffffff', nm = null; if (L) for (const q in COACH_LOOKS18) if (COACH_LOOKS18[q] === L) nm = q;
     if (nm && LK[nm]) { d = Object.assign({ skin: SK6[0], top: 'clip' }, LK[nm]); a = d.c1; b = d.c2; } else { d = desc(tid, up(nameOf(tid))); [a, b] = cols(tid, '', a, b); }
     const f = coachFig(d, a, b, pose);
     if (f) { x = Math.round(x); y = Math.round(y); if (!opts || opts.shadow !== false) { gg.fillStyle = 'rgba(0,0,0,.25)'; gg.fillRect(x - 5, y, 11, 2); } const lift = pose === 'cheer' ? (/0$/.test(name) ? 0 : 1.2) : 0; stand(gg, f, x + .5, y + 1 - lift, SC(), !faceRight); LOG.co = (LOG.co | 0) + 1; return; }
    }
   } catch (e) { fail('coach18', e); }
   return c0.apply(this, arguments);
  };
  c1.__x751 = 1; Wn.coachDraw18 = c1;
 }

 /* ---------- referees ---------- */
 const RK = { ref: [240, 192, 144], box: [240, 192, 144], beach: [240, 192, 144], moon: [134, 220, 80], hell: [224, 54, 44], under: [240, 192, 144] }, RKIT = { jersey: '#f4f4f4', trim: '#111111', helm: '#111111', shorts: '#222228' };
 const TM = () => performance.now() / 1000;
 LOG.ref = (gx, kind, x, y, fr, anim, thr, r) => {
  const C = Z(); if (!C || !C.has('nh_side')) return false; const move = anim > 0, L = C.look(RKIT, 0, null, { cv: { items: ['rf_' + kind], skin: RK[kind] } }), kb = SC() * 3, swim = kind === 'under' && move && !thr, d = fr ? 1 : -1;
  const pk = { n: move ? 'nh_run_' + (Math.floor(anim / 1.5) & 7) : 'nh_side', m: fr, ns: 1 };
  if (kind === 'under') { pk.lift = (swim ? 5 : 2) + Math.sin(TM() * 2.6 + (r && r.x || 0) * .05) * 1.5; gx.fillStyle = 'rgba(0,0,0,.25)'; gx.fillRect(x - 5, y, 11, 2); }
  if (swim) { pk.rot = d * 90; pk.lift += 14 * kb; pk.dx = -d * 70 * kb; }
  if (thr) {   // the flag arm, behind his body
   const f = C.frame(pk.n), X = q => x + .5 - d * (q - f[5]) * kb, Y = q => y + 1 - (pk.lift || 0) + (q - f[6]) * kb, sk = 'rgb(' + RK[kind] + ')', ln = (a, b, w, c) => { gx.strokeStyle = c; gx.lineWidth = w * kb; gx.beginPath(); gx.moveTo(X(a[0]), Y(a[1])); gx.lineTo(X(b[0]), Y(b[1])); gx.stroke(); }, S = [f[5] - 2, 66], E = [f[5] - 34, 46], H = [f[5] - 38, 12], mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
   gx.save(); gx.lineCap = 'round'; ln(S, E, 17, '#030306'); ln(E, H, 14, '#030306'); ln(S, E, 13, kind === 'beach' ? sk : '#f4f4f6'); if (kind !== 'beach') { gx.lineCap = 'butt'; for (const t of [.25, .6]) ln(mid(S, E, t), mid(S, E, t + .16), 13, '#1e1e22'); gx.lineCap = 'round'; } ln(E, H, 10, sk); ln(H, H, 17, '#030306'); ln(H, H, 13, sk); gx.restore();
  }
  return PRO730.drawFrame(gx, pk, x, y, L, null, gx.getTransform(), null, kind === 'under' ? false : undefined) && (L.wait ? 2 : 1);
 };
 function bubbles(r, X, Y, fr, move) {   // underwater: a small bubble now and then
  const t = TM(), L = r.bub751 || (r.bub751 = []); if (!r.b751 || t - r.b751 > r.bn751) { r.b751 = t; r.bn751 = 1 + Math.random() * .9; L.push({ x: X + (fr ? 1 : -1) * (move ? 12 : 7), y: Y - (move ? 10 : 18), t: t, s: Math.random() < .4 ? 2 : 1 }); }
  for (let i = L.length - 1; i >= 0; i--) { const p = L[i], a = t - p.t; if (a > 1.3 || a < 0) { L.splice(i, 1); continue; } g.fillStyle = 'rgba(210,245,255,' + (.85 - a * .5).toFixed(2) + ')'; g.fillRect(Math.round(p.x + Math.sin(a * 7 + p.x) * 1.2), Math.round(p.y - a * 14), p.s, p.s); }
 }
 function hookRef() {
  const r0 = Wn.drawRef; if (typeof r0 !== 'function' || r0.__x751) return;
  const r1 = function (r, throwing) {
   try {
    if (on() && r && typeof scaled12 === 'function') {
     const G = typeof game !== 'undefined' ? game : null, kind = G && G.box601 ? 'box' : G && RK[G.st28] && G.st28 !== 'ref' && G.st28 !== 'box' ? G.st28 : 'ref', X = Math.round(r.x), Y = Math.round(r.y), fr = (G && G.ball ? G.ball.x : r.x) >= r.x, an = r.anim || 0; let ok = false;
     scaled12(X, Y, () => { ok = LOG.ref(g, kind, X, Y, fr, an, !!throwing, r); if (ok && kind === 'under') bubbles(r, X, Y, fr, an > 0); });
     if (ok) { LOG.rf = (LOG.rf | 0) + 1; return; }
    }
   } catch (e) { fail('ref', e); }
   return r0.apply(this, arguments);
  };
  r1.__x751 = 1; Wn.drawRef = r1;
 }
 // practice coach, the shout after a loss: they draw the coach frames straight from the sprite sheet
 function hookHon() { const V = Wn.V22; if (!V || typeof V.artCanvas !== 'function' || V.artCanvas.__x751) return; const a0 = V.artCanvas, a1 = function (pid, tid, sil) { return /^(AA|TW)25-/.test(String(pid)) && LOG.honor(pid, tid, sil) || a0.apply(this, arguments); }; for (const k in a0) try { a1[k] = a0[k]; } catch (e) {} a1.__x751 = 1; V.artCanvas = a1; }
 let inC = false;
 function hookDraw() {
  if (typeof RL12 === 'undefined' || !RL12.draw || RL12.draw.__x751) return; const d0 = RL12.draw;
  const d1 = function (gx, n, x, y, kit, fr, o) { if (!inC && typeof n === 'string' && n.startsWith('coach_') && kit && on() && gx && gx.getTransform) { inC = true; try { return Wn.coachDraw18(gx, n, x, y, kit, fr, o, null); } finally { inC = false; } } return d0.apply(this, arguments); };
  for (const k in d0) try { d1[k] = d0[k]; } catch (e) {} d1.__x751 = 1; RL12.draw = d1;
 }
 hookHon(); hookDraw(); load(); hookCoach(); hookRef(); let n = 0; const iv = setInterval(() => { try { hookCoach(); hookRef(); hookDraw(); hookHon(); } catch (e) {} if (++n > 30) clearInterval(iv); }, 1000);
})();
