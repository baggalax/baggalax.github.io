/* v740chibi.js - BAGGA LAX (Friday + Chucks): THE NEW PLAYER MODELS (Charlie's own reference art, Dec 22-24 2026).
 * Replaces the scrapped humanoid Pro art. v730pro.js still does the hooking (which frame, where, whose stick); this file
 * paints the player.
 * How: every animation frame stores, per pixel, WHERE on his reference figure that pixel comes from (figure, u, v) plus a
 *  "drawn over the stick" bit. The figure itself is painted once per look (kit colours, skin tone, special uniform, gear,
 *  number) into a texture, and each frame looks its colours up there. So every uniform and every item shows on every frame.
 *  Texel rule (chibi/t_*.webp, left half C, right half K,B): colour = C + B * X[K]
 *   K 1 fixed, 2 jersey, 3 helmet, 4 shorts, 5 accent, 6 skin tone, 7 the pixel under it, 8 skin pixel, 9 erased.
 * Files: chibi/chibi.json, f*.webp (frames), t__base.webp (figures), t_<item>.webp / t_s_<uniform>.webp (loaded when first
 *  worn). Nothing is saved. No gameplay, hitbox, timing or net change. Kill switch: window.__rl_nochibi = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.CHIBI) return;
 const DIR = 'chibi/', VER = '?v=17650';
 const ST = { err: 0, lastErr: null, tex: 0, frames: 0, miss: {} };
 const fail = (w, e) => { ST.err++; ST.lastErr = w + ': ' + String(e && e.message || e).slice(0, 200); if (ST.err < 8) try { console.warn('v740chibi', w, e); } catch (x) {} };
 let M = null, ready = false, loading = null;
 const PG = [], TI = {};           // frame pages, item images {name: [ImageData..] | 'wait' | null}
 const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
 function img(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src)); i.src = DIR + src + VER; }); }
 function data(i) { const c = mk(i.width, i.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, i.width, i.height); c.width = c.height = 1; return d; }
 // Dec 26 (crash back to the loading screen): every item picture ever seen stayed unpacked (all of them = ~570 MB). Now at most
 // ~150 MB of them stay; the least used go and come back when needed (the base body never goes). Kill: __rl_no1226ti
 const TIU = new Map; let tiB = 0; const TIMAX = 150e6;
 function tiUse(n) { const v = TIU.get(n); if (v == null) return; TIU.delete(n); TIU.set(n, v); }
 function tiAdd(n, a) { if (Wn.__rl_no1226ti || n === '_base') return; const v = a.reduce((s, d) => s + d.data.length, 0); TIU.set(n, v); tiB += v; for (const [q, w] of TIU) { if (tiB <= TIMAX) break; if (q === n) continue; TIU.delete(q); tiB -= w; delete TI[q]; ST.tiDrop = (ST.tiDrop | 0) + 1; } }
 function item(n, cb) {
  if (n in TI) { if (TIU.size) tiUse(n); return TI[n]; }
  const E = M.t[n]; if (!E) return (TI[n] = null);
  TI[n] = 'wait'; let pages = 0; for (const k in E) pages = Math.max(pages, E[k][0] + 1);
  Promise.all(Array.from({ length: pages }, (_, i) => img('t_' + n + (i || '') + '.webp'))).then(a => { TI[n] = a.map(data); try { tiAdd(n, TI[n]); } catch (e) {} gen++; if (cb) cb(); }, e => { fail('item ' + n, e); delete TI[n]; TI[n] = null; });
  return TI[n];
 }
 let gen = 1;                      // bumped when an item image arrives (looks that were waiting are painted again)
 function load() {
  if (loading) return loading;
  return (loading = fetch(DIR + 'chibi.json' + VER).then(r => r.json()).then(m => {
   M = m; m.fi = {}; for (let i = 0; i < 8; i++) if (m.f.bxg_back) m.f['bxg_rb_' + i] = m.f.bxg_back; m.figs.forEach((f, i) => { m.fi[f] = i; });
   let n = 0; for (const k in m.f) n = Math.max(n, m.f[k][0] + 1);
   for (const k in m.f) if (/faceoff/.test(k)) m.f[k][8][4] = 50;   // faceoff grip: hand right under the head
   for (const k in m.f) { const q = /^(?:bx_|gk_)?(scoop|dive)_(left|right)_/.exec(k); if (q) m.f[k][5] += (q[2] === 'left' ? 1 : -1) * (q[1] === 'dive' ? 60 : 28); }   // feet on the player's spot
   return Promise.all(Array.from({ length: n }, (_, i) => img('f' + i + '.webp').then(data)));
  }).then(p => { p.forEach((d, i) => { PG[i] = d; }); return new Promise((res, rej) => { const r = item('_base', res); if (Array.isArray(r)) res(); setTimeout(() => rej(new Error('base')), 30000); }); }).then(() => { ready = true; icLoad(); }).catch(e => { loading = null; fail('load', e); throw e; }));
 }

 // ---------- colours ----------
 const hx = h => { let s = String(h || '#808080').replace('#', ''); if (s.length === 3) s = s.replace(/./g, '$&$&'); const n = parseInt(s.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
 const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
 const light = c => (Math.max(c[0], c[1], c[2]) + Math.min(c[0], c[1], c[2])) / 510;
 const lumW = c => { const a = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
 const con = (a, b) => { const x = lumW(a), y = lumW(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
 const SKREF = [240, 180, 130];
 // the kit's colours, by the game's own rules (sprites12 palette / uniColor)
 function kitCols(kit) {
  const k = kit || {}, up = c => Math.max(c[0], c[1], c[2]) < 20 ? [27, 27, 30] : c;
  const J0 = hx(k.jersey || '#1f3a6b'); let H = k.helm || k.jersey || '#1f3a6b'; if (/^#(111111|1b1b1b)$/i.test(H)) H = '#262626';
  const S0 = hx(k.shorts || k.jersey || '#1f3a6b'); let A = hx(k.acc || k.trim || k.jersey || '#ffffff');
  if (dist(A, J0) < 60) for (const q of [k.trim, H, k.shorts || k.jersey, light(J0) > .5 ? '#141418' : '#f4f4f4']) if (q && dist(hx(q), J0) >= 60) { A = hx(q); break; }
  return { J: up(J0), H: up(hx(H)), S: up(S0), A: A };
 }
 // ---------- which special uniform is this kit ----------
 const ck = k => [k.jersey, k.trim, k.helm].map(v => String(v || '').toLowerCase()).join('|');
 const SPK = {
  '#141418|#f4f4f4|#141418': 'GHO_0', '#f4f4f4|#141418|#141418': 'GHO_1', '#f7f7f8|#dfe4ea|#fbfbfc': 'GHO_2', '#0b0b0d|#f2efe6|#1b1b1f': 'GHO_3',
  '#4b5320|#2e3318|#4f5a2a': 'VTARM_2', '#7b8660|#4a5436|#e4e6e8': 'VTAF_2', '#f4f4f4|#e8641c|#1c3f8c': 'VTCG_0', '#e6e8ec|#9aa3ad|#f2f3f5': 'VTSF_0', '#1b1040|#8a6cff|#0b0820': 'VTSF_1',
  '#a0561f|#ffffff|#8a4a1a': 'BXGCG_0', '#f3e6c8|#7a4216|#f3e6c8': 'BXGCG_1', '#1fa046|#d61f2c|#1fa046': 'ELF_G', '#d61f2c|#1fa046|#d61f2c': 'ELF_R',
  '#a3a7ac|#18181b|#ecedef': 'GSC_gscH', '#f2f3f4|#18181b|#ecedef': 'GSC_gscA', '#8a5a2b|#d9a066|#8a5a2b': 'TKT_0', '#c9a06a|#f0d9b0|#c9a06a': 'TKT_1' };
 const NEED = { GHO_0: k => /^#7dff9a$/i.test(k.acc || ''), GHO_1: k => /^#5ad87a$/i.test(k.acc || ''), VTCG_0: k => !!k.g27, VTARM_2: k => !!k.g27, ELF_G: k => /^el631/.test(k.g27 || ''), ELF_R: k => /^el631/.test(k.g27 || '') };
 function special(kit) {
  if (!kit) return null;
  const f = kit.fit45; if (f) return f === 'whale' ? 'fit_whale' : f === 'crown' ? 'fit_crown' : f === 'sweater' ? 'sweater' : null;
  if (kit.rk15 || /^rk15/.test(kit.g27 || '')) { const c = ck(kit); for (const n in RK) if (RK[n] === c) return n; const q = 'rk2_' + kit.rk15; if (M.t['s_' + q]) return q; }
  const s = SPK[ck(kit)]; return s && (!NEED[s] || NEED[s](kit)) ? s : null;
 }
 const RK = {}; (() => { const T = { squid: ['#6a3fc4', '#a77bff', '#4b2a92'], fish: ['#1b3f9e', '#5a9cff', '#1a4a99'], dirty: ['#2f9e3a', '#55c95d', '#1e6e27'], gross: ['#7a7f2a', '#c4ca52', '#55591a'], nasty: ['#b3121e', '#ff5a4a', '#6e0a12'], baggatwaan: ['#d9a01e', '#ffd23a', '#9a6a0a'], jadecrown: ['#1fbf5e', '#ffd23a', '#0c6a33'], jade: ['#1fbf5d', '#7dffb0', '#0c6a33'], davy: ['#2f6f5d', '#c9a227', '#14231e'] };
  for (const k in T) RK['rk2_' + k + (/^(jade|davy)/.test(k) ? '' : '_h')] = T[k].join('|');
  [['squid', '#e8eef0', '#6a3fc4'], ['fish', '#e8eef1', '#2a6fd6'], ['dirty', '#e8eef2', '#2f9e3a'], ['gross', '#e8eef3', '#7a7f2a'], ['nasty', '#e8eef4', '#b3121e'], ['baggatwaan', '#e8eef5', '#d9a01e']].forEach(a => { RK['rk2_' + a[0] + '_a'] = [a[1], a[2], a[2]].join('|'); }); })();
 // Dec 26 (Charlie: 'the flip flops need to be drawn in the cleats color for crown and whale, you drew it over'): with cleats on, the
 // sandals take the cleats' own main colour and the cleats are not painted over them; no cleats = his brown sandals. Kill: __rl_no1226flop
 const FLOP = { babyblue: '#78a8d0', green: '#20b840', gremlin: '#78f878', hermes: '#f8c830', orange: '#f87818', pink: '#f868b0', w601buzz: '#889090', w601carpet: '#38e088', w601glass: '#f8c830', w601hard: '#e82028', w601kick_black: '#2c2c34', w601kick_blue: '#2850d8', w601kick_green: '#28b848', w601kick_orange: '#f87818', w601kick_pink: '#f878c0', w601kick_purple: '#7838d8', w601kick_red: '#e82028', w601kick_sky: '#88c8f8', w601kick_white: '#f0f0f0', w601kick_yellow: '#f8c820', w601low: '#f8c820', w601old: '#2850d8', w601rink: '#8a9096', w601yeti: '#784820', w610elf: '#18a040', w610ice: '#98d8f8', w610plow: '#c82028', w610snow: '#684828', w612bounce: '#38d058' };
 // ghost uniforms: any skin that shows (short shorts, a kick in a game) is ghost skin, never his own
 const GHSK = { GHO_0: [226, 250, 230], GHO_1: [226, 250, 230], GHO_2: [246, 247, 250], GHO_3: [240, 236, 224] };
 // ---------- a look: kit + skin + gear + number ----------
 const SLOT = ['legs', 'cleats', 'collar', 'throat', 'shell', 'visor', 'gloves', 'helmet', 'chest'];   // shell = PRO chrome helmet: under hats and visors
 const looks = new Map;
 function look(kit, tone, gear, o) {
  o = o || {}; const gr = gear || {}, sp = special(kit), it = [];
  if (kit && kit.acc && !sp) it.push('acc');
  if (sp) it.push('s_' + sp);
  if (o.clause) it.push('s_CLAUSE');
  const lid = gr.leather20 && !o.box ? (kit && (kit.g27 === 'white' ? 'leather_white' : kit.g27 === 'skel' ? 'leather_black' : 'leather_brown')) : null;
  for (const s of SLOT) { let id = gr[s]; if (!id || s === 'pads') continue; if (s === 'helmet' && id === 'helm_leather') { if (o.box) continue; if (lid) id = lid; } if (s === 'throat' && (!o.gk || (gr.collar === 'collar_x631beard' && !Wn.__rl_no1224bdg))) continue; if (s === 'shell') { if (!lid && !/leather/.test(gr.helmet || '')) it.push('shell_chrome'); continue; } if (id === 'collar_x631beard') { if (o.gk) it.push('s_BEARDG'); continue; } if (M.t[id]) it.push(id); }
  if (lid && !gr.helmet) it.push(lid);
  const cv = o.cv || null; if (cv) { it.length = 0; it.push(...cv.items); }   // coaches, crew and referees: only their own clothes
  if (o.bare) { for (let q = it.length - 1; q >= 0; q--) if (/^gloves/.test(it[q])) it.splice(q, 1); it.push('s_BARE'); }   // a fight: the gloves are off
  const num = o.num != null ? String(o.num) : '';
  let hb = null; try { hb = !Wn.__rl_no748hair && Wn.HAIR748 && o.pid ? HAIR748.get(o.pid, o.opp) : null; } catch (e) {}   // his own hair, beard and colour (Dec 24)
  const key = (kit ? [kit.jersey, kit.trim, kit.helm, kit.shorts, kit.acc, sp || ''].join() : '') + '|' + (tone | 0) + '|' + it.join() + '|' + num + (o.mas ? '|' + o.mas.key : '') + (hb ? '|' + hb.key : '') + (cv ? '|cv' + JSON.stringify(cv) : '') + (o.rgb ? '|f' + o.rgb.join() : '');
  let L = looks.get(key); if (L) { if (L.wait && L.gen !== gen) { L.gen = gen; L.tex = {}; L.wait = false; L.key = key + '#' + gen; } return L; }
  const c = kitCols(kit), t = typeof RL12 !== 'undefined' && RL12.SKIN && RL12.SKIN[Math.max(0, Math.min(RL12.SKIN.length - 1, tone | 0))], T = o.rgb ? o.rgb : cv && cv.skin ? cv.skin : GHSK[sp] && !Wn.__rl_no1226gho ? GHSK[sp] : t ? hx(t.base) : SKREF;
  L = { key: key, k0: key, kit: kit, X: [null, null, c.J, c.H, c.S, c.A, T], skin: T, it: it, num: num, mas: o.mas || null, hb: hb, cv: cv, tex: {}, wait: false, gen: gen, sp: sp };
  if (/^fit_/.test(sp || '') && !Wn.__rl_no1226flop) { L.flop = true; const q = it.find(n => /^cleats_/.test(n)); if (q) L.cc = hx(FLOP[q.slice(7)] || '#c08a4e'); }
  looks.set(key, L); if (looks.size > 80) { let n = 0; for (const q of looks.keys()) { looks.delete(q); if (++n > 40) break; } }
  return L;
 }
 // a mirrored back view: same look, the number written mirrored so it reads right on screen
 function flip(L) { if (!L.num) return L; if (L.fl && L.flg === gen && !L.wait) return L.fl; const F = Object.assign({}, L, { key: L.key + '~m', tex: {}, mir: true, fl: null }); L.fl = F; L.flg = gen; return F; }
 function flipW(L) { if (!L.mas || !L.mas.word) return L; if (L.fw && L.fwg === gen && !L.wait) return L.fw; const F = Object.assign({}, L, { key: L.key + '~w', tex: {}, mirW: true, fw: null, fl: null }); L.fw = F; L.fwg = gen; return F; }   // a word on the helmet reads right when he faces the other way
 // ---------- paint a figure ----------
 const F5 = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
 function chromeCol(c) { const m = (c[0] + c[1] + c[2]) / 3; return c.map(v => { v = Math.max(0, Math.min(255, v + (v - m) * .35)); return v + (255 - v) * .1; }); }
 const geoC = {};
 function put(t, L, n, fig, base) {
  const E = M.t[n] && M.t[n][fig]; if (!E) return;
  const I = item(n); if (I === 'wait') { L.wait = true; return; } if (!I) return;
  const [pg, sx, sy, w, h, x0, y0] = E, D = I[pg], d = D.data, pw = D.width, P = t.px, FL = t.fl, W = t.w, X = L.X, sk = L.skin, badge = /^(chest|bdg)/.test(n) ? 8 : 0, vis = !base && /^visor_/.test(n) && !Wn.__rl_no1225cage, neck = !base && !Wn.__rl_no1224lgu && /^(collar_|throat_|s_BEARDG)/.test(n) ? (t.cov || (t.cov = new Uint8Array(W * t.h))) : null;   // Dec 24: what collars, scarves and guards cover, the chest logo stays under
  for (let y = 0; y < h; y++) {
   let i = ((sy + y) * pw + sx) * 4, j = i + w * 4, o = ((y0 + y) * W + x0) * 4, q = (y0 + y) * W + x0;
   for (let x = 0; x < w; x++, i += 4, j += 4, o += 4, q++) {
    const k = d[j]; if (!k) continue;
    let r = d[i], g = d[i + 1], b = d[i + 2], B = d[j + 1] / 180;
    if (k === 9) { P[o + 3] = 0; FL[q] |= 4; continue; }
    if (k === 14) { if (L.cc) { const c = L.cc, z = d[j + 1] / 100, u = Math.max(0, z - 1) * .5; r = Math.min(255, c[0] * Math.min(1, z) + 255 * u); g = Math.min(255, c[1] * Math.min(1, z) + 255 * u); b = Math.min(255, c[2] * Math.min(1, z) + 255 * u); } }   // sandals: the cleats' colour
    else if (vis && t.sh && t.sh[q]) continue;   // Dec 25 (Charlie: 'chrome helmet missing blue cage'): a visor sits BEHIND the chrome cage, its own silver bars never cover it. Kill: __rl_no1225cage
    if (t.sh && k !== 13) t.sh[q] = 0;
    if (vis && t.sh && k === 1) { const hi = Math.max(r, g, b), lo = Math.min(r, g, b); if (hi - lo < 28 && hi > 90 && hi < 226) { const c = L.ch || (L.ch = chromeCol(X[3])), z = Math.min(1.1, hi / 190); r = c[0] * z; g = c[1] * z; b = c[2] * z; } }   // the visor picture's own silver bars take the chrome colour
    if (k === 13) { if (!t.sh) t.sh = new Uint8Array(W * t.h); const c = L.ch || (L.ch = chromeCol(X[3])), z = d[j + 1] / 100, u = r / 255 * (L.chDk == null ? (L.chDk = !Wn.__rl_no1224chk && X[3][0] + X[3][1] + X[3][2] < 160 ? .5 : 1) : L.chDk);   /* Dec 24 (Charlie): black chrome = a dark chrome cage, not a white one */ r = c[0] * z; g = c[1] * z; b = c[2] * z; r += (255 - r) * u; g += (255 - g) * u; b += (255 - b) * u; t.sh[q] = 1; }   // mirror finish in his helmet colour
    else if ((k === 10 || k === 11) && L.cv) { const c = k === 10 ? L.cv.hc : L.cv.bc, z = d[j + 1] / 100; r = c[0] * z; g = c[1] * z; b = c[2] * z; }   // coaches: hair and beard colour
    else if (k === 8) { r = r * sk[0] / SKREF[0]; g = g * sk[1] / SKREF[1]; b = b * sk[2] / SKREF[2]; }
    else if (k === 7) { r += B * P[o]; g += B * P[o + 1]; b += B * P[o + 2]; }
    else if (k > 1 && k !== 14) { const c = X[k]; if (base && B < .995 && k !== 6 && light(c) > .8) B = 1 - (1 - B) * .62; r += B * c[0]; g += B * c[1]; b += B * c[2]; }
    if (neck) neck[q] = 1;
    if (!base) { FL[q] |= (P[o + 3] ? 1 : 3) | badge; if (badge) t.bd = true; } else if (d[j + 2]) { t.cls[q] = d[j + 2] & 63; if (d[j + 2] & 64) t.oc[q] = 1; }
    P[o] = r; P[o + 1] = g; P[o + 2] = b; P[o + 3] = 255;
   }
  }
 }
 // ---------- hair + beard: their own layer, drawn last (over logo, collar, guard, jersey) ----------
 // K: 1 fixed, 8 skin, 9 erase, 10 hair / 11 beard (B / 100 = shading of the colour), 12 stubble (blend B / 200)
 const tones = new Map;
 function toneOf(c, kind) {   // light colours (blonde, white) get soft shading, dark ones the full contrast
  const id = c.join() + kind; let T = tones.get(id); if (T) return T; T = new Uint8ClampedArray(256 * 3);
  const t = Math.max(0, Math.min(1, (.3 * c[0] + .59 * c[1] + .11 * c[2] - 85) / 110)), ct = kind === 'b' ? 1 - .7 * t : 1 - .45 * t, ba = kind === 'b' ? .71 + .25 * t : 1;
  for (let i = 0; i < 256; i++) { let k = 1 + (Math.max(.2, Math.min(2, i / 100)) - 1) * ct; k = Math.max(.34 + .38 * t, Math.min(1.75, k)) * ba; for (let a = 0; a < 3; a++) T[i * 3 + a] = k <= 1 ? c[a] * k : c[a] + (255 - c[a]) * (k - 1) * (.1 + .38 * t) + c[a] * (k - 1) * .42 * (1 - t); }
  tones.set(id, T); return T;
 }
 function putHair(t, L, n, fig, h) {
  const E = M.t[n] && M.t[n][fig]; if (!E) return; const I = item(n); if (I === 'wait') { L.wait = true; return; } if (!I) return;
  const [pg, sx, sy, w, hh, x0, y0] = E, D = I[pg], d = D.data, pw = D.width, P = h.px, W = t.w, sk = L.skin, c = L.hb.bc || L.hb.c, TH = toneOf(L.hb.c, 'h'), TB = toneOf(c, 'b');
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
   const i = ((sy + y) * pw + sx + x) * 4, j = i + w * 4, k = d[j]; if (!k) continue; const q = (y0 + y) * W + x0 + x, o = q * 4; if (t.sh && t.sh[q] && n.charCodeAt(0) === 98) continue;   /* chrome cage bars stay in front of the beard */ if (k === 9) { P[o + 3] = 0; h.m[q] = 2; continue; }
   let r = d[i], g = d[i + 1], b = d[i + 2]; const B = d[j + 1];
   if (k === 8) { r = r * sk[0] / SKREF[0]; g = g * sk[1] / SKREF[1]; b = b * sk[2] / SKREF[2]; } else if (k === 10 || k === 11) { const T = k === 10 ? TH : TB; r = T[B * 3]; g = T[B * 3 + 1]; b = T[B * 3 + 2]; }
   else if (k === 12) { const a = B / 200, u = r + g + b > 0 ? [r * sk[0] / SKREF[0], g * sk[1] / SKREF[1], b * sk[2] / SKREF[2]] : [P[o], P[o + 1], P[o + 2]]; r = u[0] * (1 - a) + c[0] * .78 * a; g = u[1] * (1 - a) + c[1] * .78 * a; b = u[2] * (1 - a) + c[2] * .78 * a; }
   P[o] = r; P[o + 1] = g; P[o + 2] = b; P[o + 3] = 255; h.m[q] = 1;
  }
 }
 function hairOf(t, L, f) {
  if (!L.hb) return; const h = { px: t.px.slice(), m: new Uint8Array(t.w * t.h) }; if (L.hb.b) putHair(t, L, 'be_' + L.hb.b, f, h); if (L.hb.h) putHair(t, L, 'ha_' + L.hb.h, f, h); let n = 0; for (let i = 0; i < h.m.length; i++) if (h.m[i]) n++; if (n) t.h2 = h;
 }
 function mode(t, c) { const m = new Map; let best = [128, 128, 128], n = 0; for (let q = 0; q < t.cls.length; q++) { if (t.cls[q] !== c || !t.px[q * 4 + 3]) continue; const k = t.px[q * 4] << 16 | t.px[q * 4 + 1] << 8 | t.px[q * 4 + 2], v = (m.get(k) || 0) + 1; m.set(k, v); if (v > n) { n = v; best = [k >> 16, k >> 8 & 255, k & 255]; } } return best; }
 function geoOf(fig, t) {   // rows of the figure: neck, hem of the shorts; the jersey box on his back
  let G = geoC[fig]; if (G) return G;
  const W = t.w, H = t.h, rj = new Int32Array(H), rs = new Int32Array(H); let mj = 0, ms = 0;
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) { const c = t.cls[y * W + x]; if (c === 2) rj[y]++; else if (c === 4) rs[y]++; } mj = Math.max(mj, rj[y]); ms = Math.max(ms, rs[y]); }
  let neck = 0; while (neck < H && !(rj[neck] > mj * .25)) neck++;
  let hem = 0, waist = H; for (let y = 0; y < H; y++) if (ms && rs[y] > ms * .3) { hem = y + 1; if (waist === H) waist = y; }
  let jb = neck; for (let y = neck; y < H; y++) if (rj[y] > mj * .5) jb = y;
  let x0 = W, x1 = 0; const ym = (neck + jb) >> 1; for (let x = 0; x < W; x++) if (t.cls[ym * W + x] === 2) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  return (geoC[fig] = { neck: neck, hem: hem || H, jt: neck, jb: Math.min(jb, waist), x0: x0, x1: x1 });
 }
 function stamp(t, L, f) {   // his number on the back
  if (!L.num || !/back/.test(M.figs[f]) || /34back/.test(M.figs[f])) return;
  const G = t.g, ds = L.num.slice(-2).split(''), cell = /boxg/.test(M.figs[f]) ? 11 : 9, tw = (ds.length * 4 - 1) * cell, J = t.jf; let c = null;
  if (!L.sp) { try { c = Wn.__rl4xx && __rl4xx.numColor ? hx(__rl4xx.numColor(L.kit)) : null; } catch (e) {} }
  if (L.sp === 'GHO_3') c = hx('#39ff14'); else if (!c || con(c, J) < 1.8) c = lumW(J) < .18 ? [255, 255, 255] : con([20, 20, 24], J) >= 3.2 ? [20, 20, 24] : [255, 255, 255];
  const x0 = Math.round((G.x0 + G.x1 + 1) / 2 - tw / 2), y0 = Math.round(G.jt + (G.jb - G.jt) * .50 - 2.5 * cell);
  ds.forEach((ch, i) => (F5[ch] || []).forEach((row, r) => { for (let q = 0; q < 3; q++) if (row[q] === '1') for (let b = 0; b < cell; b++) for (let a = 0; a < cell; a++) { const X0 = x0 + (i * 4 + q) * cell + a, X = L.mir ? 2 * x0 + tw - 1 - X0 : X0, Y = y0 + r * cell + b, k = Y * t.w + X; if (t.cls[k] !== 2 || !t.px[k * 4 + 3]) continue; t.px[k * 4] = c[0]; t.px[k * 4 + 1] = c[1]; t.px[k * 4 + 2] = c[2]; } }));
 }
 function logo(t, L, f) {   // team mascot head on the chest
  const m = L.mas; if (!m || !m.c || !/front/.test(M.figs[f]) || /34/.test(M.figs[f])) return;
  const G = t.g, w = Math.round((G.x1 - G.x0) * .5), h = Math.round(w * m.c.height / m.c.width), c = mk(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = w < m.c.width; x.drawImage(m.c, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, X0 = Math.round((G.x0 + G.x1) / 2 - w / 2), Y0 = Math.round(G.jt + (G.jb - G.jt) * .5 - h / 2);
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const i = (b * w + a) * 4, k = (Y0 + b) * t.w + X0 + a; if (d[i + 3] < 128 || t.cls[k] !== 2 || t.cov && t.cov[k]) continue; t.px[k * 4] = d[i]; t.px[k * 4 + 1] = d[i + 1]; t.px[k * 4 + 2] = d[i + 2]; }
 }
 // the mascot's helmet decal, sized for these helmets: on the clear side of the shell (or the whole shell for scales / stripes), under the
 // vents, lines and cage, with the shell's own light and shade
 const DPOS = { field_side: [180, 238], fieldg_side: [180, 238], box_side: [184, 236] };
 function patBox(D, w, h) { let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4 + 3] > 127) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)]; }
 function decal(t, L, f) {
  const m = L.mas; if (!m || !(m.dec || m.pat || m.word)) return; const n = M.figs[f], side = DPOS[n], all = m.pat && /^(field|box|fieldg)_(side|front|back|34back)$/.test(n); if (!all && (!side || m.pat)) return;
  const I = m.pat || m.dec || m.word, S = m.pat ? 3 : m.word ? Math.min(3, 118 / I.width) : 3, w = I.width, h = I.height, D = m.dpx || (m.dpx = I.getContext('2d').getImageData(0, 0, w, h).data), H = L.X[3], hs = Math.max(30, H[0] + H[1] + H[2]);
  const x0 = all ? 0 : Math.round(side[0] - w * S / 2), y0 = all ? 0 : Math.round(side[1] - h * S / 2), x1 = all ? t.w : x0 + w * S, y1 = all ? t.g.neck + 40 : y0 + h * S;
  for (let y = Math.max(0, y0); y < Math.min(t.h, y1); y++) for (let x = Math.max(0, x0); x < Math.min(t.w, x1); x++) {
   const q = y * t.w + x, o = q * 4; if (t.cls[q] !== 3 || t.fl[q] & 3 || !t.px[o + 3] || t.sh && t.sh[q]) continue;
   let a = Math.floor((x - x0) / S), b = Math.floor((y - y0) / S); if (all) { const B = m.pbb || (m.pbb = patBox(D, w, h)); a = B[0] + a % B[2]; b = b % (2 * B[3]); b = B[1] + (b < B[3] ? b : 2 * B[3] - 1 - b); } else if (m.dec || L.mirW) a = w - 1 - a; const i = (b * w + a) * 4; if (D[i + 3] < 128) continue;
   const z = m.word ? 1 : Math.max(.55, Math.min(1.25, (t.px[o] + t.px[o + 1] + t.px[o + 2]) / hs)); if (hs > 150 && z < .56) continue; for (let c = 0; c < 3; c++) t.px[o + c] = D[i + c] * (hs < 120 ? 1 : z);
  }
 }
 const TU = new Map, TCAP = 28;   // Dec 24 (memory, Charlie's game restarted itself): at most 40 painted figures kept, oldest dropped (painted again when needed)
 function tex(L, f) {
  const tk = L.key + '#' + f; let t = L.tex[f]; if (t) { TU.delete(tk); TU.set(tk, [L, f]); return t; }
  TU.set(tk, [L, f]); if (TU.size > TCAP) for (const [k, v] of TU) { if (v[0] === L && v[1] === f) continue; TU.delete(k); delete v[0].tex[v[1]]; if (TU.size <= TCAP) break; }
  const W = M.tw[f] + 2 * M.ml, H = 432 + M.mt + 24;
  t = L.tex[f] = { w: W, h: H, px: new Uint8ClampedArray(W * H * 4), fl: new Uint8Array(W * H), cls: new Uint8Array(W * H), oc: new Uint8Array(W * H) }; ST.tex++;
  put(t, L, '_base', f, true); t.g = geoOf(f, t); t.b0 = H; for (let y = H - 1; y > 0 && t.b0 === H; y--) for (let q = 0; q < W; q++) if (t.px[(y * W + q) * 4 + 3]) { t.b0 = y + 1; break; }
  const G = /^fieldg_/.test(M.figs[f]) ? M.fi[M.figs[f].replace('fieldg', 'field')] : f;
  for (const n of L.it) { if (L.flop && /^cleats_/.test(n) && !/^boxg/.test(M.figs[f])) continue; if (G !== f && !(M.t[n] && M.t[n][f])) { const keep = guard(f, G); const px = t.px.slice(); put(t, L, n, G, false); if (keep) for (const q of keep) for (let a = 0; a < 4; a++) t.px[q * 4 + a] = px[q * 4 + a]; } else put(t, L, n, f, false); }
  t.jf = mode(t, 2); t.sf = mode(t, 4); stamp(t, L, f); decal(t, L, f); logo(t, L, f);
  let out = 0; for (let i = 0; i < t.fl.length; i++) if ((t.fl[i] & 2)) out++; t.out = out; hairOf(t, L, f);
  return t;
 }
 const guards = {};   // the field goalie's throat guard: where his figure differs from the field player's (gear goes under it)
 function guard(f, G) {
  if (guards[f]) return guards[f];
  const a = M.t._base[f], b = M.t._base[G], D = TI._base; if (!a || !b || !Array.isArray(D)) return null;
  const at = (E, x, y) => { const [pg, sx, sy, w, h, x0, y0] = E; x -= x0; y -= y0; if (x < 0 || y < 0 || x >= w || y >= h) return 0; const I = D[pg], i = ((sy + y) * I.width + sx + x) * 4; return (I.data[i] << 16 | I.data[i + 1] << 8 | I.data[i + 2]) * 16 + I.data[i + w * 4]; };
  const W = M.tw[f] + 2 * M.ml, r = []; for (let y = 0; y < 432 + M.mt; y++) for (let x = 0; x < W; x++) if (at(a, x, y) !== at(b, x, y)) r.push(y * W + x);
  return (guards[f] = r);
 }
 // ---------- frames ----------
 const PX = 26, PT = 46, PB = 8;   // room round a frame for hats, tails, boots
 const fgeo = new Map;             // per frame: uv decode, nearest-pixel table for the outline, head / torso maps
 function fdec(n) {
  let r = fgeo.get(n); if (r) return r;
  const [pg, X, Y, w, h, ax, ay, vs, S] = M.f[n], D = PG[pg], d = D.data, W = w + 2 * PX, H = h + PT + PB, vi = new Int8Array(W * H).fill(-1), U = new Int16Array(W * H), V = new Int16Array(W * H), fl = new Uint8Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((Y + y) * D.width + X + x) * 4, b = d[i + 2], k = b >> 4 & 7; if (k === 7) continue; const o = (y + PT) * W + x + PX; vi[o] = k; U[o] = d[i] | (b & 1) << 8; V[o] = d[i + 1] | (b >> 1 & 1) << 8; fl[o] = (b >> 2 & 1) | (b >> 3 & 1) << 1; }
  r = { w: W, h: H, vi: vi, U: U, V: V, fl: fl, vs: vs, near: null, maps: null };
  fgeo.set(n, r); if (fgeo.size > 220) fgeo.delete(fgeo.keys().next().value);
  return r;
 }
 function nearOf(F) {   // outline and just-outside pixels -> the texel they would be (step of 3 texels per pixel)
  if (F.near) return F.near;
  const W = F.w, H = F.h, R = 7, src = new Int32Array(W * H).fill(-1), q = [];
  for (let i = 0; i < W * H; i++) if (F.vi[i] > 0) { src[i] = i; q.push(i); }
  for (let a = 0; a < q.length; a++) { const i = q[a], x = i % W, y = i / W | 0, s = src[i], sx = s % W, sy = s / W | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || src[j] >= 0 || Math.max(Math.abs(X - sx), Math.abs(Y - sy)) > R) continue; src[j] = s; q.push(j); } }
  return (F.near = src);
 }
 function fit(F, k, f, part, G) {   // least squares: texel = A * pixel, for his head or torso in this frame
  F.maps = F.maps || {}; const id = k + part; if (id in F.maps) return F.maps[id];
  let n = 0, sx = 0, sy = 0, su = 0, sv = 0, xx = 0, xy = 0, yy = 0, xu = 0, yu = 0, xv = 0, yv = 0; const W = F.w, nk = G.neck - M.mt, hm = G.hem - M.mt;
  for (let i = 0; i < F.vi.length; i++) { if (F.vi[i] !== k) continue; const v = F.V[i]; if (part === 'h' ? v >= nk : v < nk || v >= hm) continue; const x = i % W, y = i / W | 0, u = F.U[i]; n++; sx += x; sy += y; su += u; sv += v; xx += x * x; xy += x * y; yy += y * y; xu += x * u; yu += y * u; xv += x * v; yv += y * v; }
  if (n < 120) return (F.maps[id] = null);
  const mx = sx / n, my = sy / n, mu = su / n, mv = sv / n, a = xx / n - mx * mx, b = xy / n - mx * my, c = yy / n - my * my, e = xu / n - mx * mu, g = yu / n - my * mu, h = xv / n - mx * mv, l = yv / n - my * mv, D = a * c - b * b;
  if (Math.abs(D) < 1) return (F.maps[id] = null);
  const A = [(e * c - g * b) / D, (g * a - e * b) / D, 0, (h * c - l * b) / D, (l * a - h * b) / D, 0]; A[2] = mu - A[0] * mx - A[1] * my; A[5] = mv - A[3] * mx - A[4] * my;
  return (F.maps[id] = A);
 }
 const frames = new Map;
 // box goalie running away: his own back drawing, one leg lifting after the other (rows taken out below the hip, nothing stretched)
 const RBL = [0, 0, 1, 3, 5, 6, 4, 1], RBB = [1, 1, 0, 0, 1, 1, 0, 0];
 function runBack(i, L) {
  const b = paint('bxg_back', L), W = b.c.width, H = b.c.height, D = b.c.getContext('2d').getImageData(0, 0, W, H), P = D.data, A = (x, y) => P[(y * W + x) * 4 + 3]; let bot = 0, x0 = W, x1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (A(x, y)) bot = y; for (let x = 0; x < W; x++) if (A(x, bot - 3)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  const cx = Math.round((x0 + x1) / 2); let cr = bot; while (cr > 0 && !A(cx, cr)) cr--; const cut = cr + 3, bob = RBB[i], up = [RBL[i], RBL[(i + 4) % 8]];
  const go = src => { if (!src) return null; const S = src.getContext('2d').getImageData(0, 0, W, H).data, c = mk(W, H), x = c.getContext('2d'), I = x.createImageData(W, H), Q = I.data; for (let X = 0; X < W; X++) { const lift = up[X < cx ? 0 : 1]; for (let Y = 0; Y < H; Y++) { let sy; if (Y < cut + bob) sy = Y - bob; else sy = Y + lift; if (sy < 0 || sy >= H) continue; const o = (Y * W + X) * 4, p = (sy * W + X) * 4; Q[o] = S[p]; Q[o + 1] = S[p + 1]; Q[o + 2] = S[p + 2]; Q[o + 3] = S[p + 3]; } } x.putImageData(I, 0, 0); return c; };
  return { c: go(b.c), ov: go(b.ov), key: null };
 }
 // Dec 24: short / baggy shorts on a pose. The body picture hides most of his side behind the hand, so the item could not line up
 // there (a bare block of leg, torn hems). Now: his own shorts in this pose, cut shorter, or grown down over the knee.
 function legsOn(F, T, P, id, L) {
  const W = F.w, H = F.h, ML = M.ml, MT = M.mt, sk = L.skin, short = /short$/.test(id);
  for (let k = 1; k <= T.length; k++) {
   const t = T[k - 1], G = t.g, B = fit(F, k, 0, 't', G); if (!B) continue; const tl = Math.abs(Math.atan2(B[3], B[4])) > 1, V = (X, Y) => tl ? B[3] * X + B[4] * Y + B[5] + MT : 3 * Y, sf = t.sf, set = (i, c, z) => { const o = i * 4; P[o] = c[0] * z; P[o + 1] = c[1] * z; P[o + 2] = c[2] * z; P[o + 3] = 255; };
   const SH = new Uint8Array(W * H), vs = []; let any = 0;
   for (let i = 0; i < W * H; i++) { const q = F.vi[i]; if (q === k && t.cls[(F.V[i] + MT) * t.w + F.U[i] + ML] === 4 || q === 0 && F.U[i] === 3 && (T.length === 1 || k === 1)) { SH[i] = 1; vs.push(V(i % W, i / W | 0)); any++; } }
   if (any < 20) continue; vs.sort((a, b) => a - b); const vt = vs[Math.floor(any * .04)], vb = vs[Math.floor(any * .97)];
   if (short) {
    const cut = vt + Math.max(9, (vb - vt) * .5);
    for (let i = 0; i < W * H; i++) { if (!SH[i]) continue; const v = V(i % W, i / W | 0); if (v < cut - 1.5) continue; const o = i * 4, dk = P[o] + P[o + 1] + P[o + 2] < (sf[0] + sf[1] + sf[2]) * .9; if (v < cut + 1.6) set(i, [7, 8, 11], 1); else set(i, sk, dk ? .84 : 1); }
   } else {
    const end = vb + 16, sn = Math.hypot(sk[0], sk[1], sk[2]) || 1, isS = i => { const o = i * 4; if (!P[o + 3]) return false; const r = P[o], g = P[o + 1], b = P[o + 2], m = Math.hypot(r, g, b); return m > sn * .45 && (r * sk[0] + g * sk[1] + b * sk[2]) / (m * sn) > .955 && r > b * 1.12 && F.vi[i] === k; }, S = new Uint8Array(W * H), A = [1, -1, W, -W];
    for (let i = 0; i < W * H; i++) { const v = V(i % W, i / W | 0); if (v > vb - 8 && v < end && isS(i)) S[i] = 1; }
    for (let z = 0; z < 2; z++) for (let i = W; i < W * H - W; i++) { if (S[i] || SH[i] || !P[i * 4 + 3]) continue; const o = i * 4; if (P[o] + P[o + 1] + P[o + 2] > 90) continue; const v = V(i % W, i / W | 0); if (v < vb - 6 || v > end - 6) continue; let a = 0, b = 0; for (let q = 1; q < 4; q++) { if (SH[i - q * W]) a = 1; if (S[i + q * W] === 1) b = 1; } if (a && b) S[i] = 2; }   // the old hem line, now inside the leg
    for (let i = 0; i < W * H; i++) if (S[i]) { const v = V(i % W, i / W | 0), o = i * 4, dk = S[i] === 1 && P[o] + P[o + 1] + P[o + 2] < (sk[0] + sk[1] + sk[2]) * .86; set(i, v > end - 3.2 ? [7, 8, 11] : sf, v > end - 3.2 ? 1 : v > end - 7 ? .8 : dk ? .84 : 1); }
   }
  }
 }
 let wq = 0;
 function paint(n, L) {   // -> {c: whole player, ov: the parts drawn over the stick}
  const key = n + '|' + L.key; let r = frames.get(key); if (r) return r;
  if (n.startsWith('bxg_rb_')) { r = runBack(+n.slice(7), L); r.key = L.wait ? key + '~w' + (++wq) : key; if (!L.wait) frames.set(key, r); return r; }
  const LG = Wn.__rl_no1224legs ? null : L.it.find(q => /^shorts_(short|baggy)$/.test(q)), L1 = L; if (LG) { if (!L.nl || L.nl.key !== L.key + '~n') L.nl = Object.assign({}, L, { key: L.key + '~n', it: L.it.filter(q => q !== LG), tex: {}, nl: null, wait: false }); L = L.nl; }   // shorts items are painted on each pose (legsOn), not through the body picture
  const F = fdec(n), W = F.w, H = F.h, c = mk(W, H), x = c.getContext('2d'), I = x.createImageData(W, H), P = I.data, T = F.vs.map(f => tex(L, f)), main = T[0], ML = M.ml, MT = M.mt;
  const OV = new Uint8Array(W * H); let any = false;
  const set = (i, r2, g, b, dk) => { const o = i * 4; if (dk) { r2 *= .84; g *= .84; b *= .84; } P[o] = r2; P[o + 1] = g; P[o + 2] = b; P[o + 3] = 255; };
  const items = T.some(t => t && t.fl && L.it.length), near = items ? nearOf(F) : null;
  for (let i = 0; i < W * H; i++) {
   const k = F.vi[i]; if (k < 0) continue; if (F.fl[i] & 2) { OV[i] = 1; any = true; }
   if (k === 0) {
    const u = F.U[i]; if (u === 2 || u === 3) { const q = u === 2 ? main.jf : main.sf; set(i, q[0], q[1], q[2]); continue; }
    if (near && near[i] >= 0) { const s = near[i], t = T[F.vi[s] - 1], tu = F.U[s] + 3 * ((i % W) - (s % W)) + ML, tv = F.V[s] + 3 * ((i / W | 0) - (s / W | 0)) + MT, q = tv * t.w + tu; if (tu >= 0 && tu < t.w && tv >= 0 && tv < t.h && (t.fl[q] & 2 || t.fl[q] & 1 && tv < t.g.neck) && t.px[q * 4 + 3]) { set(i, t.px[q * 4], t.px[q * 4 + 1], t.px[q * 4 + 2]); continue; } }
    set(i, 3, 3, 6); continue;
   }
   const t = T[k - 1], q = ((F.V[i] + MT) * t.w + F.U[i] + ML), o = q * 4;
   if (t.h2 && t.h2.m[q] && F.V[i] + MT < t.g.neck) { if (t.h2.m[q] === 2) { OV[i] = 0; continue; } const z = t.h2.px; set(i, z[o], z[o + 1], z[o + 2], F.fl[i] & 1); continue; }
   if (!t.px[o + 3]) { if (t.fl[q] & 4) { OV[i] = 0; continue; } set(i, 3, 3, 6); continue; }
   set(i, t.px[o], t.px[o + 1], t.px[o + 2], F.fl[i] & 1);
  }
  if (/^GHO_[01]$/.test(L.sp || '')) {   // the green piping on ghost shorts: broken bits of it (reused pixels) go, whole lines stay
   const gr = i => P[i * 4 + 3] && P[i * 4 + 1] > 190 && P[i * 4] < 150 && P[i * 4 + 2] < 185, at = new Uint8Array(W * H);
   for (let i = 0; i < W * H; i++) { if (at[i] || !gr(i)) continue; const st = [i], all = []; let x0 = W, x1 = 0, y0 = H, y1 = 0; at[i] = 1; while (st.length) { const j = st.pop(), X = j % W, Y = j / W | 0; all.push(j); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); for (const d of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const q = j + d; if (q >= 0 && q < W * H && !at[q] && gr(q)) { at[q] = 1; st.push(q); } } }
    if (x1 - x0 < 9 && y1 - y0 < 9) for (const j of all) set(j, main.sf[0], main.sf[1], main.sf[2]); }
  }
  if (T.some(t => t.bd)) {   // the badge shows once: bits of it on reused jersey pixels go back to plain jersey
   const at = new Int32Array(W * H), sz = [0], st = []; let nl = 0; const isB = i => { const k = F.vi[i]; return k > 0 && T[k - 1].fl[(F.V[i] + MT) * T[k - 1].w + F.U[i] + ML] & 8; };
   for (let i = 0; i < W * H; i++) { if (at[i] || !isB(i)) continue; nl++; let a = 0; st.push(i); at[i] = nl; while (st.length) { const j = st.pop(); a++; for (const d of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const q = j + d; if (q >= 0 && q < W * H && !at[q] && isB(q)) { at[q] = nl; st.push(q); } } } sz.push(a); }
   if (nl > 1) { let b = 1; for (let i = 2; i <= nl; i++) if (sz[i] > sz[b]) b = i; for (let i = 0; i < W * H; i++) if (at[i] && at[i] !== b) set(i, main.jf[0], main.jf[1], main.jf[2]); }
  }
  // things that stick out of the figure: hats, antlers, ears, tails, boots
  if (items) for (let k = 1; k <= T.length; k++) {
   const t = T[k - 1]; if (!t.out) continue;
   const G = t.g, nk = G.neck, hm = G.hem, W2 = t.w, A = fit(F, k, 0, 'h', G), B = fit(F, k, 0, 't', G);
   const legs = near; for (let i = 0; i < W * H; i++) {
    const X = i % W, Y = i / W | 0; let done = false;
    if (A) { const u = Math.round(A[0] * X + A[1] * Y + A[2]) + ML, v = Math.round(A[3] * X + A[4] * Y + A[5]) + MT; if (v >= 0 && v < nk && u >= 0 && u < W2) { const q = v * W2 + u; if ((t.fl[q] & 2) && t.px[q * 4 + 3]) { set(i, t.px[q * 4], t.px[q * 4 + 1], t.px[q * 4 + 2]); if (OV[i] || Y > PT) { OV[i] = 1; any = true; } done = true; } } }
    if (done || F.vi[i] >= 0 || P[i * 4 + 3]) continue;
    if (B) { const u = Math.round(B[0] * X + B[1] * Y + B[2]) + ML, v = Math.round(B[3] * X + B[4] * Y + B[5]) + MT; if (v >= nk && v < hm && u >= 0 && u < W2) { const q = v * W2 + u; if ((t.fl[q] & 2) && t.px[q * 4 + 3]) { set(i, t.px[q * 4], t.px[q * 4 + 1], t.px[q * 4 + 2]); continue; } } }
    const s = legs[i]; if (s >= 0 && F.vi[s] === k) { const sx = s % W, sy = s / W | 0, u = F.U[s] + 3 * (X - sx) + ML, v = F.V[s] + 3 * (Y - sy) + MT; if (Math.max(Math.abs(X - sx), Math.abs(Y - sy)) <= 5 && v >= hm && v < t.h && u >= 0 && u < W2) { const q = v * W2 + u; if ((t.fl[q] & 2) && t.px[q * 4 + 3]) set(i, t.px[q * 4], t.px[q * 4 + 1], t.px[q * 4 + 2], F.fl[s] & 1); } }
   }
  }
  // hair and beard past the edge of the head or over the jersey: placed with the head, wherever it is in this frame
  if (L.hb) for (let k = 1; k <= T.length; k++) {
   const t = T[k - 1], z = t.h2; if (!z) continue; const A = fit(F, k, 0, 'h', t.g); if (!A) continue; const nk = t.g.neck, W2 = t.w;
   for (let i = 0; i < W * H; i++) { if (F.fl[i] & 2) { const c = F.vi[i]; if (c > 0) { const w = T[c - 1], y = w.cls[(F.V[i] + MT) * w.w + F.U[i] + ML]; if (y !== 2 && y !== 4 && y !== 3) { const o = ((F.V[i] + MT) * w.w + F.U[i] + ML) * 4; if (w.px[o] + w.px[o + 1] + w.px[o + 2] > 200) continue; } } }   /* from behind his hair lies on his back; hands and gloves stay in front */ const X = i % W, Y = i / W | 0, u = Math.round(A[0] * X + A[1] * Y + A[2]) + ML, v = Math.round(A[3] * X + A[4] * Y + A[5]) + MT; if (u < 0 || v < 0 || u >= W2 || v >= t.h) continue; const q = v * W2 + u; if (z.m[q] !== 1 || F.vi[i] > 0 && v < nk && t.px[q * 4 + 3]) continue; set(i, z.px[q * 4], z.px[q * 4 + 1], z.px[q * 4 + 2]); }
  }
  if (items || L.hb) {   // nothing may float: pixels not joined to him go away
   const lab = new Int32Array(W * H), sizes = [0], st = []; let nl = 0;
   for (let i = 0; i < W * H; i++) { if (lab[i] || !P[i * 4 + 3]) continue; nl++; let a = 0; st.push(i); lab[i] = nl; while (st.length) { const j = st.pop(); a++; const X = j % W, Y = j / W | 0; for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) { const X2 = X + d, Y2 = Y + b, q = Y2 * W + X2; if (X2 < 0 || Y2 < 0 || X2 >= W || Y2 >= H || lab[q] || !P[q * 4 + 3]) continue; lab[q] = nl; st.push(q); } } sizes.push(a); }
   for (let i = 0; i < W * H; i++) if (lab[i] && sizes[lab[i]] < 60) { P[i * 4 + 3] = 0; OV[i] = 0; }
  }
  if (LG) { try { legsOn(F, T, P, LG, L); } catch (e) { fail('legs', e); } if (L.wait) L1.wait = true; L = L1; }
  x.putImageData(I, 0, 0); r = { c: c, ov: null, key: L.wait ? key + '~w' + (++wq) : key };   // Dec 24: an item was still loading - this picture gets its own name, so the small copies of it are never used again
  if (T.some(t => t.sh)) { const o = mk(W, H), y = o.getContext('2d'), J = y.createImageData(W, H), Q = J.data; for (let i = 0; i < W * H; i++) { const k = F.vi[i]; if (k < 1) continue; const t = T[k - 1], q = (F.V[i] + MT) * t.w + F.U[i] + ML, a = i * 4, b = q * 4, f2 = F.fl[i] & 1 ? .84 : 1; if (t.sh && t.sh[q] && Math.abs(P[a] - t.px[b] * f2) < 3 && Math.abs(P[a + 1] - t.px[b + 1] * f2) < 3) { Q[a] = Q[a + 1] = Q[a + 2] = Q[a + 3] = 255; } } y.putImageData(J, 0, 0); r.sm = o; }   // where the chrome shows (the shine runs over it)
  if (any) { const o = mk(W, H), y = o.getContext('2d'), J = y.createImageData(W, H), Q = J.data; for (let i = 0; i < W * H; i++) if (OV[i]) { const a = i * 4; Q[a] = P[a]; Q[a + 1] = P[a + 1]; Q[a + 2] = P[a + 2]; Q[a + 3] = P[a + 3]; } y.putImageData(J, 0, 0); r.ov = o; }
  if (!L.wait) { frames.set(key, r); if (frames.size > 320) { let a = 0; for (const q of frames.keys()) { frames.delete(q); if (++a > 80) break; } } }
  ST.frames++; return r;
 }
 // ---------- a whole figure (lobby, bench, VS, cards) ----------
 const figs = new Map;
 function figure(n, L, extra) {
  const f = M.fi[n]; if (f == null) return null; const key = n + '|' + L.key + '|' + (extra || ''); let r = figs.get(key); if (r) return r;
  let t = tex(L, f), px = t.h2 ? t.h2.px : t.px; const hm = t.h2 && t.h2.m;
  if (extra) {
   const t2 = { w: t.w, h: t.h, px: px.slice(), fl: t.fl.slice(), cls: t.cls, oc: t.oc };
   for (const e of extra.split('+')) {
    const lb = /^lb_/.test(e), b = lb ? t2.px.slice() : null; put(t2, L, e, f, false);
    if (lb) for (let q = 0; q < t.fl.length; q++) if (t.fl[q] & 3 || hm && hm[q]) for (let a = 0; a < 4; a++) t2.px[q * 4 + a] = b[q * 4 + a];   // worn items (visor, mask, collar) stay on top
   }
   px = t2.px;
  }
  const c = mk(t.w, t.h), x = c.getContext('2d'), I = x.createImageData(t.w, t.h); I.data.set(px); x.putImageData(I, 0, 0);
  let bot = 0, x0 = t.w, x1 = 0, top = t.h; for (let y = 0; y < t.h; y++) for (let q = 0; q < t.w; q++) if ((hm ? px : t.px)[(y * t.w + q) * 4 + 3]) { bot = y; top = Math.min(top, y); x0 = Math.min(x0, q); x1 = Math.max(x1, q); }
  r = { c: c, w: t.w, h: t.h, top: top, bot: bot + 1, x0: x0, x1: x1 + 1, g: t.g, g0: t.b0, t: t, ml: M.ml, mt: M.mt };
  if (t.sh) { const o = mk(t.w, t.h), y = o.getContext('2d'), J = y.createImageData(t.w, t.h), Q = J.data; for (let q = 0; q < t.w * t.h; q++) if (t.sh[q] && Math.abs(px[q * 4] - t.px[q * 4]) < 3 && Math.abs(px[q * 4 + 1] - t.px[q * 4 + 1]) < 3) Q[q * 4] = Q[q * 4 + 1] = Q[q * 4 + 2] = Q[q * 4 + 3] = 255; y.putImageData(J, 0, 0); r.sm = o; } if (!L.wait) { figs.set(key, r); if (figs.size > 30) figs.delete(figs.keys().next().value); }
  return r;
 }

 // ---------- classic frame -> new frame ----------
 // -> {n, m: mirrored, i.. , rot: degrees (about his feet), dx, lift, long: D-pole, gk: goalie stick, ns: no stick}
 const cnt = {};
 function count(b) { if (cnt[b] != null) return cnt[b]; let n = 0; for (let j = 0; j < 24; j++) if (M.f[b + '_' + j]) n = j + 1; return (cnt[b] = n); }   // Dec 24: sets that start past 0 (btb_* = 4..6) were never found -> no BTB pose
 const pick1 = (b, i) => { const n = count(b); let j = Math.max(0, Math.min(n - 1, i)); if (!M.f[b + '_' + j]) { for (let d = 1; d < n; d++) { if (M.f[b + '_' + (j + d)]) { j += d; break; } if (j - d >= 0 && M.f[b + '_' + (j - d)]) { j -= d; break; } } } return b + '_' + j; };
 function side(pre, base, left, hand, i, k) {   // k 0..1 = progress (used when i == null)
  const op = hand === 'R' ? 'L' : 'R', at = (b, rev) => { const n = count(b); let j = i == null ? Math.floor(Math.max(0, Math.min(.999, k)) * n) : i; if (rev) j = n - 1 - j; return pick1(b, j); };
  for (const p of pre ? [pre, ''] : ['']) {
   const a = p + base + (left ? '_left_' : '_right_') + hand, b = p + base + (left ? '_right_' : '_left_') + op;
   if (count(a)) return { n: at(a), m: false };
   if (count(b)) return { n: at(b), m: true };
   const c = p + base + (left ? '_left_' : '_right_') + op, d = p + base + (left ? '_right_' : '_left_') + hand;
   if (count(c)) return { n: at(c, true), m: false };
   if (count(d)) return { n: at(d, true), m: true };
  }
  return null;
 }
 function face(pre, base, hand, i, k) {   // front / back views: right-handed art, mirrored for lefties
  for (const p of pre ? [pre, ''] : ['']) { const b = p + base + '_R', n = count(b); if (n) return { n: pick1(b, i == null ? Math.floor(Math.max(0, Math.min(.999, k)) * n) : i), m: hand !== 'R' }; }
  return null;
 }
 const BTB = [['s', 4], ['s', 5], ['s', 6], ['s', 6], ['b', 4], ['b', 5], ['b', 6], ['b', 6]];   // Dec 24 (Charlie): stick in front of him, whipped behind his back, it ends pointing at the cage / the man he passes to (away from where he faces)
 const now8 = (x, sp) => Math.floor((typeof menuT === 'number' ? menuT : performance.now() / 1000) * sp + (x || 0) * .37);
 /* e: {left, hand:'R'|'L', box, keeper, p, dodge:{kind,k,from}, spec:[kind,k], shot: e or -1, wind: k or -1, moving, sideSave:-1|1, fast} */
 function pick(n0, e) {
  let n = String(n0).split('~')[0].replace(/__w45$/, ''); const L = e.left, h = e.hand, p = e.p || {}, bx = e.box || /^bx/.test(n);
  let m, r;
  if (/^bxgoalie_/.test(n)) return bxg(n.slice(9), e);
  n = n.replace(/^bx_?(?=[a-z])/, '');
  const gN = /^g_/.test(n), pre = gN || e.keeper ? 'gk_' : bx ? 'bx_' : '', long = /^pole_|_p(idle|run)/.test(n), fin = (q, o) => q && Object.assign(q, { long: long && !bx && !e.keeper, gk: !!(gN || e.keeper) }, o || {});
  const ph = p.anim != null ? Math.floor(p.anim / 2) & 7 : null, S = L ? 1 : -1;   // rot > 0 = clockwise; facing left leans forward counter-clockwise
  const lean = (deg, b, i, o) => fin(side(pre, b || 'idle', L, h, i || 0), Object.assign({ rot: -S * deg }, o || {}));
  if (!gN && !(p.down > 0)) {
   if (e.spec) { const [kd, k] = e.spec;
    if (kd === 'btb') { const [t, j] = BTB[Math.min(7, Math.floor(k * 8))], Lb = L; r = t === 'b' ? side(pre, 'btb', Lb, h, j) : side(pre, 'shoot', Lb, h, j); return fin(r, { why: 'btb' }); }   // which way he faces: v730 envOf (a shot = back to the cage)
    if (kd === 'jump') { const act = e.shot >= 0 || e.wind >= 0 || !!(p.shot20 && p.shot20.type);   /* Dec 24 (Charlie): a plain jump is only a jump; the shot pose only when he shoots / aims / fakes in the air */ r = k < .3 ? side(pre, 'jump', L, h, null, k / .3 * .6) : k < .8 ? (act ? side(pre, 'jumpshot', L, h, null, (k - .3) / .5) : side(pre, 'jump', L, h, null, .6)) : side(pre, 'jump', L, h, 4 + (k > .92 ? 1 : 0)); return fin(r, { why: 'jump' }); }
    if (kd === 'dive') return fin(side(pre, 'dive', L, h, null, k), { why: 'dive' });
    if (/^q/.test(kd)) { r = k < .55 ? side(pre, 'shoot', L, h, 1) : side(pre, 'shoot', L, h, 4 + Math.min(3, Math.floor((k - .55) / .45 * 4))); return fin(r, { why: 'qm', lift: kd === 'qm' ? 4 * Math.sin(Math.PI * k) : 0 }); }
   }
   const D = e.dodge;
   if (D && D.kind) {
    const k = D.k;
    if (D.kind === 'swim') return fin(e.v === 'N' ? face(pre, 'swim_back', h, null, k) : e.v === 'S' ? face(pre, 'swim_front', h, null, k) : side(pre, 'swim', L, h, null, k), { why: 'swim' });
    if (D.kind === 'toe') return fin(e.v === 'N' ? face(pre, 'toedrag_back', h, null, k) : e.v === 'S' ? face(pre, 'toedrag_front', h, null, k) : side(pre, 'toedrag', L, h, null, k), { why: 'toe' });
    if (D.kind === 'split') { const hh = k < .5 ? h : h === 'R' ? 'L' : 'R'; return fin(side(pre, 'run', L, hh, ph == null ? Math.floor(k * 8) : ph), { why: 'split' }); }
    if (D.kind === 'roll') { const q = Math.floor(k * 4) & 3, i = ph == null ? Math.floor(k * 8) : ph; return fin(q === 0 ? side(pre, 'run', L, h, i) : q === 1 ? face(pre, 'run_back', h, i) : q === 2 ? side(pre, 'run', !L, h, i) : face(pre, 'run_front', h, i), { why: 'roll' }); }
    if (D.kind === 'bull') return fin(side(pre, 'run', L, h, ph == null ? Math.floor(k * 8) : ph), { rot: -S * 13, why: 'bull' });
   }
   if (e.shot >= 0) return fin(side(pre, 'shoot', L, h, e.shot < .05 ? 3 : e.shot < .13 ? 4 : e.shot < .22 ? 5 : e.shot < .38 ? 6 : 7), { why: 'shot' });
   if (e.wind >= 0) return fin(side(pre, 'shoot', L, h, e.wind < .4 ? 1 : 2), { why: 'wind' });
  }
  if ((m = /^d8(S|SE|NE|N)_p?(idle|run|cr)(\d?)_[LR]$/.exec(n))) {
   const run = m[2] === 'run' || e.moving, i = run ? (ph != null ? ph : (+m[3] || 0) * 2) : now8(p.x, 6) % 6, b = run ? 'run' : 'idle';
   return fin(m[1] === 'S' ? face(pre, b + '_front', h, i) : m[1] === 'N' ? face(pre, b + '_back', h, i) : side(pre, b, L, h, i));
  }
  if ((m = /^(?:pole_)?(?:run|cradle)(\d)$/.exec(n))) { const run = /run/.test(n) || e.moving; return fin(side(pre, run ? 'run' : 'idle', L, h, run ? (ph != null ? ph : m[1] * 2) : now8(p.x, 6) % 6)); }
  if (/^(pole_)?idle$/.test(n)) return fin(e.moving ? side(pre, 'run', L, h, now8(0, 11) % 8) : side(pre, 'idle', L, h, now8(p.x, 6) % 6));
  if ((m = /^(?:f20_)?shoot?(\d|Body)$/.exec(n) || /^shoot(\d)$/.exec(n))) return fin(side(pre, 'shoot', L, h, m[1] === '0' || m[1] === 'Body' ? 2 : m[1] === '1' ? 4 : 6));
  if (/^(pole_)?check0$/.test(n)) return lean(4, 'shoot', 5);
  if (/^(pole_)?check1$/.test(n)) return lean(10, 'shoot', 4);
  if (/^(pole_)?hit0$/.test(n)) return lean(8, 'run', 4);
  if (/^(pole_)?hit1$/.test(n)) return lean(16, 'run', 0);
  if (/^(g_)?hitreact$/.test(n)) return lean(-14);
  if (/^(g_)?fall0$/.test(n)) return lean(-48, 'run', 2);
  if (/^(g_)?down$/.test(n)) return lean(-88, 'idle', 0, { lift: 3 });
  if (/^(g_)?getup0$/.test(n)) return lean(-38, 'jump', 0);
  if (/^(g_)?getup1$/.test(n)) return fin(side(pre, 'jump', L, h, 0));
  if ((m = /^scoop37_[spg]([lmr])$/.exec(n))) return fin(side(pre, 'scoop', L, h, { l: 1, m: 2, r: 4 }[m[1]]));
  if (/^fo39_/.test(n) || /^fo636/.test(n)) {   // both men take it right-handed: right hand up by the head, so the two sticks run opposite ways along the line
   const FO = L ? { dx: -1.8, dy: .6 } : { dx: 1.8, dy: -4.8 }; if (pre === 'bx_') FO.dx += L ? -1.1 : 1.1;
   return fin(side(pre, 'faceoff', L, 'R', /hover/.test(n) ? 0 : 1), Object.assign({ why: 'fo' }, FO));
  }
  if (gN) {
   if (/^g_move/.test(n)) return e.fast ? fin(side('gk_', 'run', L, h, ph != null ? ph : now8(p.x, 10) & 7)) : fin({ n: 'gk_stance', m: h !== 'R' });
   if (/^g_save_/.test(n)) { const hi = !/low/.test(n), l = e.sideSave < 0; return fin({ n: 'gk_save_' + (hi ? 'high_' : 'low_') + (l ? 'left' : 'right'), m: false }); }
   if (/^g_outlet/.test(n)) return fin(side('gk_', 'shoot', L, h, /0$/.test(n) ? 2 : 4));
   if (/^g_chirp/.test(n)) return fin({ n: 'gk_stance', m: h !== 'R', lift: Math.abs(Math.sin(now8(0, 60) / 6)) });
   return fin({ n: 'gk_stance', m: h !== 'R' });
  }
  if ((m = /^bench_(idle|clap|cheer)(\d?)$/.exec(n))) { if (m[1] === 'cheer') return fin(face(pre, 'swim_front', h, m[2] === '1' ? 1 : 2), { lift: m[2] === '1' ? 1.5 : 0 }); return fin(face(pre, 'idle_front', h, now8(p.x, 5) % 6)); }
  if ((m = /^f14_(HG|HB|NG|NB|QG|QB|down|kneel|run)([HNQ]?)(\d?)$/.exec(n))) {
   const off = /^[NQ]/.test(m[1]) || /[NQ]/.test(m[2]), nh = (bx ? 'bx_' : '') + 'nh_side', ac = e.act;
   if (ac && !ac.down && !ac.kneel && M.f[nh.replace('side', 'run_0')]) {   // a man in a scene: he really runs, slaps hands, throws punches
    const hit = ac.hit && !!Wn.__rl_no1224punch, run = ac.moving && !ac.hit, ph = Math.floor((ac.anim || 0) / 2.6) & 7, bn = nh.replace('nh_side', '');
    if (off && (run || hit)) return { n: bn + (run ? 'nh_run_' + ph : 'nh_punch_1'), m: !L, ns: 1 };
    if (!off && (run || hit)) return Object.assign(side(pre, run ? 'run' : 'shoot', L, 'R', run ? ph : 4), { ns: 1 });
   }
   if (/^[HNQ][GB]$/.test(m[1]) && !Wn.__rl_no1224punch) {   // Dec 24 (Charlie): in a fight they really punch - fists up between punches, arm out on the punch
    const pun = m[3] === '1' || !!(ac && ac.hit), bp = (bx ? 'bx_' : '');
    let st = 0; if (pun && !Wn.__rl_no1224lunge) try { const A = game.scene.actors.filter(q => !q.coach && !q.trainer && (p.y == null || Math.abs(q.y - p.y) < 7) && (L ? p.x - q.x : q.x - p.x) > 2).map(q => Math.abs(q.x - p.x)); if (A.length) st = Math.max(0, Math.min(9, Math.min.apply(null, A) - 4)); } catch (er) {}   // he steps in so the fist lands on the man, however far apart they stand
    const lg = L ? -st : st;
    if (off && M.f[bp + 'nh_punch_0']) return { n: bp + 'nh_punch_' + (pun ? 1 : 0), m: !L, ns: 1, dx: lg, rot: pun ? -S * 4 : 0 };
    if (M.f[bp + 'punch_1']) return { n: pun ? bp + 'punch_1' : bp + 'shoot_left_R_0', m: !L, ns: 1, dx: lg, rot: pun ? -S * 4 : 0 };   // helmet still on: the same guard and the same straight arm
   }
   const o = off ? { n: nh, m: !L, ns: 1 } : Object.assign(side(pre, m[1] === 'run' ? 'run' : 'idle', L, 'R', m[1] === 'run' ? now8(p.x, 10) & 7 : 0), { ns: 1 });
   if (m[1] === 'down') { o.rot = S * 88; o.lift = 3; } else if (m[1] === 'kneel') { o.rot = -S * 18; } else if (/^[HNQ][GB]$/.test(m[1])) { o.rot = -S * (m[3] === '1' ? 7 : 2); }
   return o;
  }
  if (/^(bx_)?lobby/.test(n0)) return fin(face(pre, 'idle_front', h, 0));
  return null;
 }
 function bxg(k, e) {   // the box goalie: he saves with his body
  const p = e.p || {}, L = e.left, ph = p.anim != null ? Math.floor(p.anim / 2) & 7 : now8(p.x, 11) & 7, G = o => Object.assign({ gk: 1, body: 1 }, o);
  if (/back/.test(k)) return G({ n: e.moving ? pick1('bxg_rb', ph) : 'bxg_back', m: false });
  if (/^run/.test(k)) { const o = [0, 5, 4, 3, 2, 1]; return G({ n: 'bxg_side_run_' + o[Math.floor((typeof menuT === 'number' ? menuT : 0) / .085) % 6], m: L }); }
  if (e.pass >= 0) { const b = count('bxg_pass_right') ? 'bxg_pass_right' : 'bxg_pass_front', n = count(b); return G({ n: pick1(b, Math.floor(e.pass * n)), m: b === 'bxg_pass_right' && L }); }
  // he saves with his body: up on his toes, down on the ice, or a slide to the ball's side
  if (/^kneel_side/.test(k)) {
   const l = /_L/.test(k) ? !L : L;
   if (e.save) return G(/high/.test(e.save) ? { n: 'bxg_side', m: l, lift: 1.5, rot: (l ? 1 : -1) * 6 } : /low/.test(e.save) ? { n: 'bxg_side', m: l, sq: .84 } : { n: 'bxg_side', m: l, sq: .95, dx: l ? -2.5 : 2.5, rot: (l ? -1 : 1) * 11 });
   return G({ n: 'bxg_side', m: l, sq: .97 });
  }
  if (/^kd3|^kneel_front/.test(k)) return G(e.save && /high/.test(e.save) ? { n: 'bxg_front', m: false, lift: 1.5 } : e.save && !/low/.test(e.save) ? { n: 'bxg_front', m: false, dx: e.sideSave * 2.5, rot: e.sideSave * 9, sq: .95 } : { n: 'bxg_front', m: false, sq: e.save ? .86 : .93 });
  if (/^kd/.test(k)) return G({ n: 'bxg_front', m: false, sq: /1/.test(k) ? .97 : .95 });
  if (/stand_side/.test(k)) return G({ n: 'bxg_side', m: L });
  return G({ n: e.moving && count('bxg_run_front') ? pick1('bxg_run_front', ph) : 'bxg_front', m: false });
 }
 // ---------- item icons (Locker Room, shop, passes, tray) in the look of the new models ----------
 let IC = null, icL = 0; const icI = {}, icC = new Map;
 const icOn = () => { try { return ready && !Wn.__rl_nochibi && !Wn.__rl_nochibi_icons && Wn.PRO730 && PRO730.pref(); } catch (e) { return false; } };
 function icLoad() { if (icL) return; icL = 1; fetch(DIR + 'icons.json' + VER).then(r => r.json()).then(j => { for (const k in j) for (const s of [0, 1]) { const i = new Image(); i.src = 'data:image/webp;base64,' + j[k][s]; icI[k + s] = i; } IC = j; try { const st = document.createElement('style'); st.textContent = 'img[src^="data:image/webp"]{image-rendering:auto!important}'; document.head.appendChild(st); } catch (e) {} }).catch(e => { icL = 0; fail('icons', e); }); }
 function iconUrl(id, sil) { if (!icOn()) return null; if (!IC) { icLoad(); return null; } const e = IC[id]; return e ? 'data:image/webp;base64,' + e[sil ? 1 : 0] : null; }
 function drawIcon(gx, id, x, y, s, sil) {
  if (!icOn()) return false; if (!IC) { icLoad(); return false; } const i = icI[id + (sil ? 1 : 0)]; if (!IC[id] || !i || !i.complete || !i.naturalWidth) return false;
  const T = gx.getTransform(), n = Math.max(1, Math.round(s * T.a)), k = id + (sil ? 1 : 0) + n; let c = icC.get(k);
  if (!c) { let cur = i, w = i.naturalWidth; while (w / 2 > n * 1.1) { const h = mk(w >> 1, w >> 1), q = h.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cur, 0, 0, w >> 1, w >> 1); cur = h; w >>= 1; } c = mk(n, n); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cur, 0, 0, n, n); icC.set(k, c); if (icC.size > 300) icC.clear(); }
  gx.save(); gx.setTransform(1, 0, 0, 1, 0, 0); gx.imageSmoothingEnabled = false; gx.drawImage(c, Math.round(T.a * Math.round(x) + T.e), Math.round(T.d * Math.round(y) + T.f)); gx.restore(); return true;
 }
 Wn.CHIBI = { flip: flip, flipW: flipW, pick: pick, iconUrl: iconUrl, drawIcon: drawIcon, icons: () => IC, ST: ST, load: load, ok: () => ready && !Wn.__rl_nochibi, meta: () => M, look: look, paint: paint, figure: figure, tex: tex, special: special, has: n => !!(M && M.f[n]), has2: (i, f) => !!(M && M.t[i] && M.t[i][M.fi[f]]), frame: n => M.f[n], painted: (n, L) => frames.has(n + '|' + L.key), PX: PX, PT: PT, kitCols: kitCols, clear: () => { frames.clear(); figs.clear(); looks.clear(); gen++; } };
})();
