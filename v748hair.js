/* v748hair.js - BAGGA LAX PRO: CUSTOMIZE YOUR PLAYERS (hair, beard, colour, skin). Charlie's approved art, Dec 24.
 * HAIR748.get(pid) -> what v740chibi draws on that player everywhere (lobby, games, dodges, cutscenes, fights, bench).
 *  - Tap your player in the lobby, or CUSTOMIZE on any of his cards in the locker room -> a pop-up over the player area.
 *  - Short hair and no beard are free to start; every other style is found in packs once, then any player can wear it.
 *  - Wearing a style, colour or changing it needs PRO (v749pro). Pro ends = the looks come off but stay saved; Pro back = they are
 *    all back exactly. BRAID on a custom card you made with a braid is part of that card: always there, Pro or not.
 * Storage: rl_hair748 {pid: {h, b, c}}; styles you own are normal items (inv ha748_* / be748_*). Kill: window.__rl_no748hair */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.HAIR748) return;
 const off = () => !!(Wn.__rl_no748hair || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, open: 0, drops: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v748hair', w, e); } catch (x) {} };
 const HAIR = [['normal', 'SHORT', 0, 0], ['flow', 'MIDDLE PART', 1, 14], ['skullet', 'SKULLET', 1, 14], ['mullet', 'MULLET', 1, 14], ['dreads', 'DREADS', 1, 14], ['braid', 'BRAID', 1, 14], ['lettuce', 'LETTUCE', 2, 0]];
 const BEARD = [['none', 'CLEAN', 0, 0], ['stubble', 'STUBBLE', 0, 12], ['mid', 'MEDIUM', 1, 9], ['full', 'FULL', 1, 9]];
 const COL = [['black', 'BLACK', [48, 42, 44]], ['brown', 'BROWN', [100, 49, 19]], ['blonde', 'BLONDE', [230, 184, 92]], ['red', 'RED', [176, 72, 30]], ['white', 'WHITE', [232, 232, 236]]], GREEN = [92, 176, 28];
 const KEY = 'hair748'; let S = null; const st = () => { if (!S) { try { S = LS.get(KEY, null); } catch (e) {} if (!S || typeof S !== 'object') S = {}; } return S; }, save = () => { try { LS.set(KEY, S); } catch (e) {} };
 const pro = () => { try { return !!(Wn.PRO749 && PRO749.on()); } catch (e) { return false; } };
 const inv = () => { try { return V17.ST().inv || {}; } catch (e) { return {}; } };
 // Dec 24 (Charlie): looks still need Pro; with Pro every hair style and beard is yours, except LETTUCE + SKULLET = found in packs. Kill: __rl_no1224hair
 const PROH = { lettuce: 1, skullet: 1 }, newRule = () => !Wn.__rl_no1224hair;
 const own = (t, k) => { if (newRule() && !(t === 'h' && PROH[k])) return true; return k === 'normal' || k === 'none' || (inv()[(t === 'h' ? 'ha748_' : 'be748_') + k] || 0) > 0; };
 const bornBraid = pid => { if (pid === 'c30prevb') return true; try { const p = PP(pid); return !!(p && (p.c30br || typeof braidOf21 === 'function' && braidOf21(p))); } catch (e) { return false; } };
 const cache = new Map; let gen = 0; const drop = () => { cache.clear(); gen++; };
 function raw(pid) { const r = st()[pid] || {}; return { h: r.h || (bornBraid(pid) ? 'braid' : 'normal'), b: r.b || 'none', c: r.c || 'black' }; }
 function build(r) { const h = r.h, b = r.b === 'none' ? null : r.b, C = COL.find(x => x[0] === r.c) || COL[0], c = h === 'lettuce' && !b ? GREEN : C[2]; if (h === 'normal' && !b && r.c === 'black') return null; return { h: h, b: b, c: h === 'lettuce' ? GREEN : c, bc: C[2], key: h + (b || '') + r.c }; }
 function get(pid, opp) {
  if (off() || !pid) return null;
  if (Wn.NAME750) { const o = NAME750.hair(pid, opp); if (o !== undefined) { const q = 'o' + pid + (o ? o.h + o.b + o.c : ''); if (!cache.has(q)) cache.set(q, o ? build(o) : bornBraid(pid) ? build({ h: 'braid', b: 'none', c: 'black' }) : null); return cache.get(q); } }   // an online opponent's man: the look HE gave him
  const k = pid + (pro() ? '+' : '-'); if (cache.has(k)) return cache.get(k);
  let r = null; try { const w = st()[pid]; if (w && pro()) r = build(raw(pid)); else if (bornBraid(pid)) r = build({ h: 'braid', b: 'none', c: 'black' }); } catch (e) { fail('get', e); }
  if (cache.size > 900) cache.clear(); cache.set(k, r); return r;
 }
 function set(pid, o) { const s = st(), r = Object.assign(raw(pid), o); s[pid] = { h: r.h, b: r.b, c: r.c }; if (r.h === (bornBraid(pid) ? 'braid' : 'normal') && r.b === 'none' && r.c === 'black') delete s[pid]; save(); drop(); }
 Wn.HAIR748 = { LOG: LOG, get: get, raw: raw, set: set, own: own, HAIR: HAIR, BEARD: BEARD, COL: COL, open: pid => open(pid), can: pid => !off() && !X && !!PP(pid), heroPid: () => hero && hero.pid || null, nameOf: pid => { const r = get(pid) ? raw(pid) : { h: 'normal', b: 'none' }; return HAIR.find(x => x[0] === r.h)[1] + ' HAIR' + (r.b !== 'none' ? ' + ' + BEARD.find(x => x[0] === r.b)[1] + ' BEARD' : ''); }, clear: drop, S: () => st() };

 /* ---------- the styles as items: cards in packs ---------- */
 const ITEMS = [...HAIR.slice(1).map(x => ['h', x]), ...BEARD.slice(1).map(x => ['b', x])];
 const iid = (t, k) => (t === 'h' ? 'ha748_' : 'be748_') + k;
 const face = new Map;
 function headPic(o, px) {   // o: {h, b, c, skin, kit, fig} -> canvas of the head
  const key = JSON.stringify(o) + px; const w = face.get(key); if (w) return w; const Z = Wn.CHIBI; if (!Z || !Z.ok()) return null; const fig = o.fig || 'field_nohelmet';
  const tmp = '__p' + key, L0 = Wn.HAIR748.get; let L; Wn.HAIR748.get = () => build(o); try { L = Z.look(o.kit || { jersey: '#6a2bd9', trim: '#ffffff', helm: '#6a2bd9', shorts: '#6a2bd9' }, o.skin | 0, null, { pid: tmp, num: '' }); } finally { Wn.HAIR748.get = L0; }
  const F = Z.figure(fig, L); if (!F) return null; const c = D.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), side = /side/.test(fig), sz = side ? 216 : 200, cx = side ? F.w / 2 + 6 : F.w / 2, ty = Math.max(0, F.top - 6); x.imageSmoothingQuality = 'high'; x.drawImage(F.c, cx - sz / 2, ty, sz, sz, 0, 0, px, px); if (!L.wait) { face.set(key, c); if (face.size > 160) face.delete(face.keys().next().value); } else c.wait = true; return c;
 }
 const urls = {}; function itemUrl(id) { if (urls[id]) return urls[id]; const h = id.startsWith('ha'), k = id.slice(6), c = headPic({ h: h ? k : 'normal', b: h ? 'none' : k, c: 'brown', fig: k === 'braid' || k === 'mullet' || k === 'skullet' ? 'field_nohelmet_side' : 'field_nohelmet' }, 120); if (!c) return null; const u = c.toDataURL(); if (!c.wait) urls[id] = u; return u; }
 try {
  for (const [t, [k, n, rar]] of ITEMS) { const id = iid(t, k); if (V17.BY[id]) continue; const it = { id: id, n: n + (t === 'h' ? ' HAIR' : ' BEARD'), sec: 'style748', slot: null, rar: rar, art: 'x748', b2504: 1, x748: 1, d: (t === 'h' ? 'HAIRSTYLE' : 'BEARD') + '. ANY PLAYER CAN WEAR IT. NEEDS PRO.' }; V17.BY[id] = it; V17.I.push(it); }
  const u0 = V17.iconUrl; V17.iconUrl = function (id) { if (/^(ha|be)748_/.test(id)) { const u = itemUrl(id); if (u) return u; } return u0.apply(this, arguments); }; for (const q in u0) try { V17.iconUrl[q] = u0[q]; } catch (e) {}
 } catch (e) { fail('items', e); }
 // drops: 1 pack in 10 swaps one card for a style you don't have. LETTUCE = 1 in 100 of those (Charlie)
 const DROP = { daily: 1, basic: 1, rare: 1, legendary: 1, gear: 1 };
 try {
  const p0 = V27.packCards; if (p0) V27.packCards = function (kind, cards, rnd) {
   const r = p0.apply(this, arguments);
   try {
    if (!off() && DROP[kind] && Array.isArray(cards) && Math.random() < .1) {
     let id = null; if (Math.random() < .01) id = own('h', 'lettuce') ? null : iid('h', 'lettuce'); else { const L = ITEMS.filter(([t, x]) => x[3] && !own(t, x[0]) && !(newRule() && x[0] === 'lettuce')), W = L.reduce((a, [, x]) => a + x[3], 0); let q = Math.random() * W; for (const [t, x] of L) { q -= x[3]; if (q <= 0) { id = iid(t, x[0]); break; } } }
     if (id) { const rr = V17.BY[id].rar, i = cards.findIndex(c => { const it = V17.BY[c]; return it && !it.pc27 && !it.crew && (it.rar | 0) <= Math.min(1, rr); }); if (i >= 0) { cards[i] = id; LOG.drops++; } }
    }
   } catch (e) { fail('drop', e); }
   return r;
  };
 } catch (e) { fail('dropwrap', e); }

 /* ---------- the pop-up ---------- */
 const css = D.createElement('style');
 css.textContent = `
 #cz748{position:fixed;z-index:57;display:flex;flex-direction:column;gap:6px;padding:8px;box-sizing:border-box;background:linear-gradient(#3a2c86,#1c1549);border:2px solid #b48cff;border-radius:7px;box-shadow:0 0 0 2px #000,0 6px 0 #000,0 0 34px rgba(165,107,255,.55);font:bold 11px/1.2 ui-monospace,Menlo,Consolas,monospace;color:#fff;user-select:none;-webkit-user-select:none;touch-action:manipulation}
 #cz748 *{box-sizing:border-box}#cz748bg{position:fixed;inset:0;z-index:56;background:rgba(6,5,18,.45)}
 #cz748 button{font:inherit;border:0;border-radius:4px;color:#0b1a20;cursor:pointer;touch-action:manipulation;transition:transform .13s cubic-bezier(.3,1.7,.5,1)}#cz748 button:active{transform:scale(1.05,.88) translateY(2px)}
 #cz748 .h{display:flex;align-items:center;gap:8px}#cz748 .h b{flex:1;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 0 #000}#cz748 .dn{min-height:34px;padding:0 18px;font-size:14px;background:linear-gradient(#a8ff9c,#4fe05a);box-shadow:0 3px 0 #0b3a14,inset 0 2px 0 rgba(255,255,255,.6)}
 #cz748 .m{flex:1;min-height:0;display:flex;gap:8px}#cz748 .pv{flex:0 0 38%;position:relative;border-radius:5px;overflow:hidden;background:radial-gradient(ellipse at 50% 60%,#6a43c9,#241759 70%);box-shadow:inset 0 0 0 2px #0c0826}#cz748 .pv canvas{position:absolute;inset:0;width:100%;height:100%}
 #cz748 .vw{position:absolute;left:4px;right:4px;bottom:4px;display:flex;gap:4px}#cz748 .vw button{flex:1;min-height:26px;padding:0;font-size:9px;background:#1a1342;color:#cfc4ff;box-shadow:0 2px 0 #000}#cz748 .vw button.on{background:#ffcc33;color:#160f36}
 #cz748 .r{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}#cz748 .tb{display:flex;gap:4px}#cz748 .tb button{flex:1;min-height:32px;padding:0;background:#241b5c;color:#cfc4ff;box-shadow:0 2px 0 #0c0826}#cz748 .tb button.on{background:linear-gradient(#ffe27a,#ffc21f);color:#2a1552}
 #cz748 .g{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:6px;align-content:start;padding:2px}
 #cz748 .t{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 2px 5px!important;background:linear-gradient(#443596,#2b2069)!important;color:#fff!important;box-shadow:0 3px 0 #0c0826,inset 0 0 0 2px #6b56c4;font-size:9px!important;min-height:86px}#cz748 .t canvas,#cz748 .t i{width:50px;height:50px}#cz748 .t i{border-radius:50%;border:3px solid #0c0826;margin:2px 0}
 #cz748 .t.on{box-shadow:0 3px 0 #0c0826,inset 0 0 0 3px #7dff7a,0 0 14px rgba(125,255,122,.55)}#cz748 .t.on::after{content:"";position:absolute;right:5px;top:5px;width:9px;height:5px;border-left:3px solid #7dff7a;border-bottom:3px solid #7dff7a;transform:rotate(-45deg)}
 #cz748 .t.lk canvas{filter:brightness(.28) saturate(.3)}#cz748 .t.lk{color:#a99be6!important}#cz748 .t em{font-style:normal;font-size:8px;color:#ffcc33}#cz748 .t.lt{box-shadow:0 3px 0 #0c0826,inset 0 0 0 2px #ffcc33}
 #cz748 .t .pd{position:absolute;left:50%;top:18px;width:20px;height:16px;margin-left:-10px;background:#ffcc33;border:2px solid #0c0826}#cz748 .t .pd::before{content:"";position:absolute;left:2px;top:-10px;width:12px;height:9px;border:3px solid #ffcc33;border-bottom:0;box-sizing:border-box}
 #cz748 .pr{display:flex;align-items:center;gap:8px;padding:5px 8px;background:linear-gradient(90deg,#7a4a12,#5b2a8c);border-radius:4px;box-shadow:inset 0 0 0 2px #ffcc33;font-size:10px}#cz748 .pr span{flex:1}#cz748 .pr button{min-height:30px;padding:0 12px;background:linear-gradient(#ffe27a,#ffc21f);box-shadow:0 2px 0 #000}
 .cz748b{display:block;width:100%;min-height:34px;margin:0 0 6px;border:0;border-radius:4px;font:bold 13px/1 ui-monospace,Menlo,Consolas,monospace;box-shadow:0 3px 0 #1c0f40,inset 0 2px 0 rgba(255,255,255,.5);cursor:pointer;background:linear-gradient(#d2a8ff,#a566ff)!important;color:#1a0a33!important}`;
 D.head.appendChild(css);
 const an = (el, k, o) => { try { return el && el.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? el.animate(k, o) : null; } catch (e) { return null; } };
 const t = (...a) => { try { if (typeof tone === 'function') tone(...a); } catch (e) {} };
 const SKN = ['LIGHT', 'FAIR', 'TAN', 'MEDIUM', 'BROWN', 'DARK', 'DEEP'];
 let X = null, hero = null;   // hero = the lobby's player as last drawn: {pid, kit, gear}
 const box = () => { try { return typeof lobbyBox === 'function' && !!lobbyBox(); } catch (e) { return false; } };
 const teamKit = () => { try { if (Wn.__rl_no1226cz) return null; const t = SCR() === 'gear17' && typeof GEAR17 !== 'undefined' && GEAR17 && GEAR17.tid || typeof lobbyTeam === 'function' && lobbyTeam(); return t && Wn.UNI21 && UNI21.heroKit(0, t) || null; } catch (e) { return null; } };   // opened from a card: his team's uniform, not a purple one
 const kitFor = pid => hero && hero.pid === pid && hero.kit || teamKit() || { jersey: '#6a2bd9', trim: '#ffffff', helm: '#6a2bd9', shorts: '#6a2bd9', acc: '#ffffff' };
 const skinV = p => { try { return skinOf(p) | 0; } catch (e) { return 0; } };
 const lockSkin = pid => { try { return !!(Wn.C30 && C30.parse && C30.parse(pid)); } catch (e) { return false; } };   // a custom card's skin is locked in for good when he is made
 function open(pid) {
  if (off() || X || !pid) return; const p = PP(pid); if (!p) return; LOG.open++; if (Wn.PRO749 && PRO749.tipDone) PRO749.tipDone();
  const bg = D.createElement('div'); bg.id = 'cz748bg'; const m = D.createElement('div'); m.id = 'cz748'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'CUSTOMIZE ' + p.n);
  X = { pid: pid, p: p, el: m, bg: bg, tab: 'h', view: 'front', tr: raw(pid) };
  m.innerHTML = '<div class="h"><b></b><button type="button" class="dn">DONE</button></div><div class="m"><div class="pv"><canvas></canvas><div class="vw">' + [['front', 'FRONT'], ['side', 'SIDE'], ['back', 'BACK'], ['off', 'HEAD']].map(v => '<button type="button" data-v="' + v[0] + '">' + v[1] + '</button>').join('') + '</div></div><div class="r"><div class="tb">' + [['h', 'HAIR'], ['b', 'BEARD'], ['c', 'COLOR'], ['s', 'SKIN']].map(v => '<button type="button" data-t="' + v[0] + '">' + v[1] + '</button>').join('') + '</div><div class="g"></div></div></div>';
  m.querySelector('.h b').textContent = String(p.n).toUpperCase(); D.body.append(bg, m); place(); draw(true);
  an(bg, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 }); an(m, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1.05)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'ease-out' }); t(180, .15, 'sine', .06, 0, 500);
  bg.addEventListener('click', e => { e.stopPropagation(); close(); }); m.addEventListener('click', click); for (const q of [m, bg]) for (const k of ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'touchend']) q.addEventListener(k, e => e.stopPropagation(), { passive: true });
 }
 function place() {   // over the player area on phones and iPads, never the whole screen
  const W = innerWidth, H = innerHeight, c = D.getElementById('game').getBoundingClientRect(), lob = (() => { try { return screen === 'menu'; } catch (e) { return false; } })(), w = Math.min(560, Math.max(400, c.width * .585), W - 16), h = Math.min(430, c.height * .84, H - 12); const z = H >= 700 ? 1.35 : 1; X.el.style.zoom = z; X.el.style.width = w * (z > 1 ? 1.12 : 1) / z + 'px'; X.el.style.height = h * (z > 1 ? 1.25 : 1) / z + 'px'; X.el.style.left = (lob ? Math.max(8, c.left + 6) : (W - w) / 2) / z + 'px'; X.el.style.top = Math.max(6, c.top + (c.height - h * (z > 1 ? 1.25 : 1)) / 2 + (lob ? 8 : 0)) / z + 'px';
 }
 function close() { if (!X) return; const x = X; X = null; t(520, .07, 'triangle', .05, 0, -240); an(x.el, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.86)', opacity: 0 }], { duration: 120, fill: 'forwards' }); setTimeout(() => { x.el.remove(); x.bg.remove(); }, 120); try { if (typeof panelDirty === 'function') panelDirty(); } catch (e) {} }
 // any player picture: o = {h, b, c, skin, kit, box, view, gear, fig, sh} on a canvas (his size on the page x the screen's pixels)
 function figPic(cv, o, again) {
  const Z = Wn.CHIBI; if (!Z || !Z.ok()) { if (Z && Z.load) Z.load(); if (again) setTimeout(again, 400); return null; } const f = o.fig || (o.gk && !o.box && /^(front|side)$/.test(o.view || 'front') ? 'fieldg_' : o.box ? 'box_' : 'field_') + (o.view === 'off' ? 'nohelmet_side' : o.view || 'front'), g0 = Wn.HAIR748.get; let L; Wn.HAIR748.get = () => build(o); try { L = Z.look(o.kit, o.skin | 0, o.gear || null, { pid: 'pv748', box: !!o.box, gk: !!o.gk, num: '', mas: o.mas || null, clause: !!o.clause }); } finally { Wn.HAIR748.get = g0; }
  const F = Z.figure(f, L); if (!F) return null; const d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return null; cv.width = w * d; cv.height = h * d; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; const sh = o.sh || 330, sc = Math.min(cv.height / sh, cv.width / 250), top = F.top - 10, R = [cv.width / 2 - F.w * sc / 2, o.sh ? 0 : Math.max(0, (cv.height - 34 * d - sh * sc) / 2), F.w * sc, (F.h - top) * sc];
  x.drawImage(F.c, 0, top, F.w, F.h - top, ...R); cv.__m = F.sm ? { sm: F.sm, top: top, F: F, R: R } : null; if (L.wait && again) setTimeout(again, 220); return F;
 }
 Wn.HAIR748.figPic = figPic;
 Wn.HAIR748.build = build; Wn.HAIR748.headPic = headPic;   // the PRO clip (v754)
 function sprite(cv, r, view, skin) { let gr = null; try { gr = V17.heroGear(X.pid, kitFor(X.pid)); } catch (e) {} const k0 = kitFor(X.pid), pr = Wn.PRO730, ok = !Wn.__rl_no1226cz && pr; /* Dec 26 (Charlie): the team's mascot logo + helmet decal stay on while you customize him; a goalie keeps his guard, the CLAUSE card his hat + beard */ figPic(cv, { h: r.h, b: r.b, c: r.c, skin: skin, kit: k0, box: box(), view: view, gear: gr, mas: ok && pr.masOf ? pr.masOf(k0) : null, clause: !!(ok && pr.clausePl && pr.clausePl(X.pid)), gk: !!(ok && X.p && X.p.pos === 'G') }, () => { if (X) draw(); }); }
 function draw(first) {
  if (!X) return; const m = X.el, P = pro(), r = X.tr, sk = skinV(X.p); m.querySelectorAll('.vw button').forEach(b => b.classList.toggle('on', b.dataset.v === X.view)); m.querySelectorAll('.tb button').forEach(b => b.classList.toggle('on', b.dataset.t === X.tab)); sprite(m.querySelector('.pv canvas'), r, X.view, sk);
  const old = m.querySelector('.pr'); if (!P && !old) { const d = D.createElement('div'); d.className = 'pr'; d.innerHTML = '<span>LOOKS NEED <u style="color:#ffcc33;text-decoration:none">PRO</u>. TRY THEM ON HERE.</span><button type="button" data-pro="1">GET PRO</button>'; m.appendChild(d); } else if (P && old) old.remove();
  const G = m.querySelector('.g'), y = G.scrollTop; G.innerHTML = '';
  const tile = (k, n, on, lk, cv, sw, lt, sub) => { const b = D.createElement('button'); b.type = 'button'; b.className = 't' + (on ? ' on' : '') + (lk ? ' lk' : '') + (lt ? ' lt' : ''); b.dataset.k = k; if (cv) b.appendChild(cv); if (sw) { const i = D.createElement('i'); i.style.background = sw; b.appendChild(i); } if (lk) { const q = D.createElement('span'); q.className = 'pd'; b.appendChild(q); } b.appendChild(D.createTextNode(n)); if (lk || sub) { const e = D.createElement('em'); e.textContent = sub || 'IN PACKS'; b.appendChild(e); } b.setAttribute('aria-label', n + (lk ? ' (LOCKED: FIND IT IN PACKS)' : on ? ' (ON)' : '')); G.appendChild(b); return b; };
  const pic = o => { const c = headPic(Object.assign({ skin: sk, kit: { jersey: '#6a2bd9', trim: '#fff', helm: '#6a2bd9' } }, o), 108); if (!c) return null; if (c.wait) setTimeout(() => { if (X) draw(); }, 260); const q = D.createElement('canvas'); q.width = q.height = 108; q.getContext('2d').drawImage(c, 0, 0); return q; };
  if (X.tab === 'h') for (const [k, n] of HAIR) { const lk = !own('h', k) && !(k === 'braid' && bornBraid(X.pid)); tile(k, n, r.h === k, lk, pic({ h: k, b: 'none', c: r.c, fig: /braid|mullet|skullet/.test(k) ? 'field_nohelmet_side' : 'field_nohelmet' }), null, k === 'lettuce', k === 'lettuce' && lk ? 'RAREST' : null); }
  else if (X.tab === 'b') for (const [k, n] of BEARD) tile(k, n, r.b === k, !own('b', k), pic({ h: 'normal', b: k, c: r.c }));
  else if (X.tab === 'c') for (const [k, n, c] of COL) tile(k, n, r.c === k, false, null, 'rgb(' + c + ')');
  else if (lockSkin(X.pid)) { const d = D.createElement('div'); d.style.cssText = 'grid-column:1/-1;color:#c9bcff;padding:8px'; d.textContent = 'YOU PICKED THIS SKIN WHEN YOU MADE HIM. IT IS LOCKED IN.'; G.appendChild(d); }
  else for (let i = 0; i < Math.min(7, RL12.SKIN.length); i++) tile(String(i), SKN[i] || String(i + 1), sk === i, false, null, RL12.SKIN[i].base);
  G.scrollTop = y; if (first) [...G.children].forEach((e, i) => an(e, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], { duration: 230, delay: 60 + i * 30, fill: 'backwards' }));
 }
 function click(e) {
  try {
   e.stopPropagation(); const b = e.target.closest('button'); if (!b || !X) return; if (b.classList.contains('dn')) return close();
   if (b.dataset.pro) { close(); if (Wn.PRO749) PRO749.open(); return; }
   if (b.dataset.v) { X.view = b.dataset.v; t(420, .05, 'triangle', .06, 0, 260); return draw(); } if (b.dataset.t) { X.tab = b.dataset.t; if (b.dataset.t === 'b' && X.view === 'back') X.view = 'front'; if (b.dataset.t === 'h' && X.view === 'front') X.view = 'off'; t(380, .07, 'triangle', .08, 0, 420); return draw(true); }
   const k = b.dataset.k; if (k == null) return;
   if (X.tab === 's') { setSkin(X.pid, +k); drop(); t(523, .06, 'square', .04); return draw(); }
   const lk = X.tab === 'h' ? !own('h', k) && !(k === 'braid' && bornBraid(X.pid)) : X.tab === 'b' ? !own('b', k) : false; X.tr = Object.assign({}, X.tr, { [X.tab]: k }); if (X.tab === 'h' && k === 'braid' && X.view === 'front') X.view = 'side';
   if (lk) { t(200, .12, 'square', .05, 0, -60); draw(); try { V17.toast('FIND IT IN PACKS', '#ffcc33'); } catch (x) {} const T = X; clearTimeout(X.back); X.back = setTimeout(() => { if (X === T) { X.tr = raw(X.pid); draw(); } }, 1600); return; }   // a look at it, then back to what he wears
   clearTimeout(X.back); t(523, .06, 'square', .04); t(784, .1, 'triangle', .07, .05); if (pro()) set(X.pid, { [X.tab]: k }); draw(); const c = X.el.querySelector('.pv canvas'); an(c, [{ transform: 'scale(.92,1.06)' }, { transform: 'scale(1.05,.97)' }, { transform: 'none' }], { duration: 240 });
  } catch (x) { fail('click', x); }
 }
 Wn.addEventListener('resize', () => { if (X) { place(); draw(); } });

 /* ---------- ways in: tap your player in the lobby, CUSTOMIZE on his card ---------- */
 function hook() {
  const h0 = Wn.lobbyHero; if (typeof h0 === 'function' && !h0.__h748) {
   const h1 = function (cx, feetY, pos, kit, skin, gray, k) { const pid = Wn.__v17hp; const r = h0.apply(this, arguments); try { if (!off() && !gray && !arguments[11] && pid && PP(pid) && (SCR() === 'menu' || !Wn.__rl_no1226cz && SCR() === 'gear17' && !(Wn.RK15LL && RK15LL.view && !RK15LL.view.me)) && !X) { hero = { pid: pid, kit: kit }; } } catch (e) { fail('hero', e); } return r; };
   for (const q in h0) try { h1[q] = h0[q]; } catch (e) {} h1.__h748 = 1; Wn.lobbyHero = h1;
  }
 }
 const SCR = () => { try { return screen; } catch (e) { return ''; } };
 function cardBtn() {
  const P = D.getElementById('panel'); if (!P || off()) return; const pop = P.querySelector('.pop17 .pbox17'); if (!pop || pop.querySelector('.cz748b')) return; const c = pop.querySelector('.pcard17 [data-pid]'); let pid = c && c.dataset.pid; try { pid = V22.pop || pid; } catch (e) {} if (!pid || !PP(pid)) return; if (pop.querySelector('#c30name') || Wn.C30 && C30.parse && C30.parse(pid) && !C30.parse(pid).made) return;   // a card you have not made yet: make him first
  if (!/PLAYER CARD/.test(pop.textContent)) return; const b = D.createElement('button'); b.type = 'button'; b.className = 'cz748b'; b.textContent = 'CUSTOMIZE'; b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); open(pid); }); const x = pop.querySelector('.v40btns') || pop.querySelector('.pi17'); if (x) x.insertBefore(b, x.firstChild); else pop.appendChild(b);
 }
 new MutationObserver(() => { try { cardBtn(); } catch (e) { fail('card', e); } }).observe(D.getElementById('panel'), { childList: true, subtree: true });
 hook(); setInterval(() => { try { hook(); if (X && !D.body.contains(X.el)) X = null; } catch (e) { fail('hook', e); } }, 500);
})();
