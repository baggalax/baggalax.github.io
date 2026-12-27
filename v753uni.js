/* v753uni.js - BAGGA LAX (Dec 24): UNIFORM PICTURES IN THE NEW DESIGN. Every uniform tile (team uniforms, special sets, WHALE, CROWN,
 * UGLY SWEATER) shows the uniform on the new player model instead of the old block jersey. A quick jersey in the right colours stands in
 * while the real picture is drawn (a few per frame), then the tile swaps. Art only. Kill switch: window.__rl_no753 = true. */
(function () {
 'use strict';
 const Wn = window, D = document; if (Wn.UNI753) return; const LOG = Wn.UNI753 = { err: 0, lastErr: null, n: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const on = () => !Wn.__rl_no753 && !!(Wn.PRO730 && PRO730.on() && Wn.CHIBI && CHIBI.ok());
 // Dec 26 (Charlie: uniform tiles still showed the old jersey, e.g. the YARD SALE pop-up at start): a tile asked for before the new
 // models had loaded got the old picture for good. Now it gets the stand-in and its real picture as soon as they load. Kill: __rl_no1226u
 const later = () => !Wn.__rl_no753 && !!Wn.CHIBI && !Wn.__rl_nochibi && (Wn.__rl_no1226u ? on() : true);
 const mk = (w, h) => { const c = D.createElement('canvas'); c.width = w; c.height = h; return c; };
 const done = new Map, stand = new Map, back = new Map, jobs = []; let seq = 0, tm = 0;
 const boxT = tid => { try { return !!(Wn.BOX601 && (BOX601.TEAMS || []).some(t => t.id === tid)) || /^BX/.test(tid || ''); } catch (e) { return /^BX/.test(tid || ''); } };
 function quick(kit) {   // 20 x 20 stand-in; one pixel carries its number, so each tile finds its own picture
  const c = mk(20, 20), x = c.getContext('2d'), R = (a, b, w, h, q) => { x.fillStyle = q; x.fillRect(a, b, w, h); }; R(6, 1, 8, 4, kit.helm || '#444'); R(2, 6, 16, 4, kit.jersey || '#666'); R(5, 6, 10, 8, kit.jersey || '#666'); R(8, 6, 4, 1, kit.trim || '#fff'); R(5, 14, 10, 3, kit.shorts || kit.jersey || '#666'); seq++; x.fillStyle = 'rgba(' + (seq & 255) + ',' + (seq >> 8 & 255) + ',9,.02)'; x.fillRect(0, 19, 1, 1); x.fillStyle = 'rgb(' + (seq & 255) + ',' + (seq >> 8 & 255) + ',9)'; x.fillRect(9, 16, 1, 1); return c.toDataURL();
 }
 function paint(j) {
  const L = CHIBI.look(j.kit, 0, null, { box: j.box, num: '' }), F = CHIBI.figure(j.box ? 'box_front' : 'field_front', L); if (!F) return null; if (L.wait && (j.n = (j.n | 0) + 1) < 40) return null;
  const N = 120, h = F.g0 - F.top, w = F.x1 - F.x0, k = (N - 4) / Math.max(h, w), c = mk(N, N), x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(F.c, F.x0, F.top, w, h, (N - w * k) / 2, N - 2 - h * k, w * k, h * k); LOG.n++; return c.toDataURL();
 }
 function swap() { for (const im of D.querySelectorAll('img')) { const s = im.getAttribute('src'); if (s && s.length < 1200 && stand.has(s)) { const u = done.get(stand.get(s)); if (u) { im.src = u; im.style.imageRendering = 'auto'; } } } }
 function work() {
  tm = 0; if (!on()) { if (jobs.length) tm = setTimeout(work, 500); return; } const t0 = performance.now(), again = []; let any = false;
  try { while (jobs.length && performance.now() - t0 < 10) { const j = jobs.shift(), u = paint(j); if (u) { done.set(j.key, u); any = true; } else again.push(j); } } catch (e) { fail('work', e); }
  jobs.push(...again); if (any) swap(); if (jobs.length) tm = setTimeout(work, again.length ? 160 : 24); else { setTimeout(swap, 250); setTimeout(swap, 1200); }
 }
 // -> picture url for a kit; null = the caller draws the old one
 function url(kit, box) {
  try {
   if (!later() || !kit || !kit.jersey) return null; const key = [kit.jersey, kit.trim, kit.helm, kit.shorts, kit.acc, kit.g27, kit.fit45, kit.rk15, box ? 'b' : ''].join('|'); let u = done.get(key); if (u) return u;
   u = back.get(key); if (u) return u; u = quick(kit); stand.set(u, key); back.set(key, u); jobs.push({ key: key, kit: Object.assign({}, kit), box: !!box }); if (!tm) tm = setTimeout(work, 30); return u;
  } catch (e) { fail('url', e); return null; }
 }
 const team = () => { try { const t = typeof lobbyTeam === 'function' && lobbyTeam(); if (t) return t; } catch (e) {} try { return season && season.team || null; } catch (e) { return null; } };
 const kitOf = (tid, k) => { try { return UNI21.kitOf(tid, k); } catch (e) { return null; } };
 LOG.url = url;
 LOG.tkUrl = (tid, k) => { try { return later() ? url(kitOf(tid, k), boxT(tid)) : null; } catch (e) { fail('tk', e); return null; } };
 LOG.itemUrl = id => { try { if (!later()) return null; const it = V17.BY[id]; if (it && it.art === 'uni21' && it.uni21) return url(kitOf(it.uni21.tid, it.uni21.k), boxT(it.uni21.tid)); if (id === 'fit_w610sweater') return LOG.fit('sweater'); } catch (e) { fail('item', e); } return null; };
 LOG.fit = (w, helm) => { const t = team(); let k = null; try { k = t && kitOf(t, UNI21.savedK(t)); } catch (e) {} k = Object.assign({ jersey: '#1d2a5e', trim: '#ffffff', helm: '#1d2a5e' }, k || {}, { fit45: w, g27: null }); if (helm) k.helm = helm; return url(k, boxT(t)); };
 function hook() {
  if (!Wn.V17 || !Wn.UNI21) return;
  if (typeof V17.uniIcon17 === 'function' && !V17.uniIcon17.__x753) { const u0 = V17.uniIcon17, u1 = function (tid, k) { const u = later() ? url(kitOf(tid, k), boxT(tid)) : null; return u || u0.apply(this, arguments); }; for (const q in u0) try { u1[q] = u0[q]; } catch (e) {} u1.__x753 = 1; V17.uniIcon17 = u1; }
  if (typeof V17.iconUrl === 'function' && !V17.iconUrl.__x753) { const i0 = V17.iconUrl, i1 = function (id, sil) { try { if (!sil && later()) { const it = V17.BY[id]; if (it && it.art === 'uni21' && it.uni21) { const u = url(kitOf(it.uni21.tid, it.uni21.k), boxT(it.uni21.tid)); if (u) return u; } if (id === 'fit_w610sweater') { const u = LOG.fit('sweater'); if (u) return u; } } } catch (e) { fail('icon', e); } return i0.apply(this, arguments); }; for (const q in i0) try { i1[q] = i0[q]; } catch (e) {} i1.__x753 = 1; V17.iconUrl = i1; }
 }
 try { if (!D.getElementById('uni1226css')) { const st = D.createElement('style'); st.id = 'uni1226css'; st.textContent = '#panel .c17 .role17.uni1226{background:#5b2bb5;color:#fff;border-radius:3px;padding:1px 4px;margin:2px auto 0;display:inline-block;letter-spacing:1px;box-shadow:0 0 6px rgba(160,110,255,.7)}'; D.head.appendChild(st); } } catch (e) {}
 hook(); let n = 0; const iv = setInterval(() => { try { hook(); } catch (e) {} if (++n > 60) clearInterval(iv); }, 1000);
})();
