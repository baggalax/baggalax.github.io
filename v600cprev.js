// ===== BAGGA LAX v600cprev.js - 1.5 B71: CELLY PREVIEWS THAT PLAY RIGHT + SHOP PREVIEW + "YOU GOT IT" + OWNED =====
// 1) LOCKER PREVIEW BUG (Charlie: Walk the Plank "kept flashing black and the ship never came up").
//    Cause: two render loops on the same canvas.cprev17. items17's own cellyPreview() repaints it every frame with grass
//    and the generic celly poses (it doesn't know the add-on cellies), and the add-on's 50 ms loop (v600plank / v491) painted
//    its scene in between -> flashing, the ship only ever on screen for a blink. Same bug on CHOPPER EXTRACT + FIREWORKS.
//    Fix:  add-on celly canvases are renamed cprev600 (as v581 does for the Chicken Dance), so items17 + the old add-on loops
//    leave them alone, and ONE rAF loop here plays the whole celly + a 0.8 s hold, then loops, exactly the in-match drawing.
// 2) SHOP PREVIEW: every celly tile in the Yard Sale (banner, packs row, items row) gets a PREVIEW button -> the same
//    viewer as the locker (canvas.cprev17 / cprev600, 160x64 shown at 2x) in a popup; CLOSE goes back to the shop.
// 3) "YOU GOT IT": a Live-Ops single item buy (lo502buy) only toasted. Now it opens a popup with the item's card (and the
//    celly playing), OK / EQUIP IT (locker). Packs keep their own pack-open screen.
// 4) OWNED: one-time items (cellys, chirps, uniforms, crew) the player owns show OWNED in every slot and can't be bought again.
// Kill switch: window.__rl_no600cprev
(function () {
 'use strict';
 const Wn = window;
 if (!Wn.V17 || !V17.BY) return;
 const off = () => !!Wn.__rl_no600cprev;
 const LOG = Wn.__cprev600log = { frames: 0, swaps: 0, pops: 0, buys: 0, err: [] };
 const er = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e)); };
 const ADDON = { wplank: 1, v491chop: 1, v491fw: 1 };
 const DUR = { v491chop: 3.7, v491fw: 3.4 };
 const itemOf = id => V17.BY[id];
 // ---------- 1: one loop per add-on celly canvas ----------
 function swap(root) {
  for (const cv of (root || document).querySelectorAll('canvas.cprev17')) {
   const it = itemOf(cv.dataset.c);
   if (it && ADDON[it.ck]) { cv.classList.replace('cprev17', 'cprev600'); LOG.swaps++; }
  }
 }
 const T0 = new WeakMap();
 function kitNow() {
  try { const S = typeof season !== 'undefined' ? season : null, tid = typeof lobbyTeam === 'function' && lobbyTeam() || S && S.team || null; if (tid && typeof lobbyKit === 'function') return lobbyKit(tid); } catch (e) {}
  return { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8' };
 }
 function drawOne(cv) {
  const it = itemOf(cv.dataset.c); if (!it) return;
  const ck = it.ck, dur = ck === 'wplank' ? (Wn.WP600 ? WP600.dur : 3.8) : DUR[ck] || 3.5;
  if (!T0.has(cv)) T0.set(cv, performance.now());
  const t = Math.min((performance.now() - T0.get(cv)) / 1e3 % (dur + .8), dur);
  const fx = 400, fy = typeof CY !== 'undefined' ? CY : 90, kit = kitNow();
  const c = { ck: ck, cid: it.id, t: t, dur: dur, sx: fx, sy: fy, face: 1, actors: [] };
  const n = ck === 'wplank' ? 4 : 3;
  for (let i = 0; i < n; i++) c.actors.push({ src: null, pl: null, x0: fx - 10 + i * 8, y0: fy - 6 + i * 4, kit: kit });
  const x = cv.getContext('2d'), kk = g, G0 = typeof game !== 'undefined' ? game : null;
  x.imageSmoothingEnabled = false;
  g = x;
  try {
   x.setTransform(1, 0, 0, 1, 0, 0);
   if (ck === 'wplank') {
    // night sky + grass edge; WP600 paints the ghost-sea pool, the ship, the plank and the players itself
    const sky = x.createLinearGradient(0, 0, 0, cv.height); sky.addColorStop(0, '#081a14'); sky.addColorStop(1, '#13392d');
    x.fillStyle = sky; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#2f7d3a'; x.fillRect(0, cv.height - 9, cv.width, 9);
    c.wp = c.actors; c.actors = [];
    x.setTransform(.5, 0, 0, .5, Math.round(cv.width / 2 - fx * .5), Math.round(cv.height - 10 - (fy + 3) * .5));
    game = { c17: c, g17: null, t: t };
    WP600.draw(c, t, { l: fx - 160, r: fx + 160, top: fy - 110 });
   } else if (Wn.VI491 && VI491.draw) {
    x.fillStyle = ck === 'v491fw' ? '#10183a' : '#7ec4ff'; x.fillRect(0, 0, cv.width, cv.height - 22);
    x.fillStyle = '#2f7d3a'; x.fillRect(0, cv.height - 22, cv.width, 22);
    x.fillStyle = '#358a41'; for (let i = 0; i < cv.width; i += 16) x.fillRect(i, cv.height - 22, 8, 22);
    x.translate(cv.width / 2 - fx, cv.height - 14 - fy);
    game = { c17: c, g17: null, t: t };
    VI491.draw(c, t, { l: fx - 80, r: fx + 80, top: fy - (cv.height - 14) });
   }
   LOG.frames++;
  } catch (e) { er('draw', e); } finally { game = G0; x.setTransform(1, 0, 0, 1, 0, 0); g = kk; }
 }
 function loop() {
  try {
   if (!off()) { swap(document); for (const cv of document.querySelectorAll('canvas.cprev600')) drawOne(cv); }
  } catch (e) { er('loop', e); }
  requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);

 // ---------- popup (shop preview + "you got it") ----------
 // Dec 13 (Chucks, Charlie: "the new-item pop-ups are lame and use black text"): the reveal now matches the pack / COLLECT
 // unveil: rarity-coloured burst behind, the item big (sticks + gear as big pixel art, cellys playing, cards as the real
 // card), name in the game's pixel font, short chips (rarity, kind, what matters), COLLECT-style buttons, a bit of motion.
 // The structure v664's shop preview expects is kept: .bx > .tt (PREVIEW - NAME) > art > .st > .row.
 const RARN = ['COMMON', 'RARE', 'LEGENDARY'], RARC = ['#9aa3ab', '#3d8bff', '#ffcc33'];
 const rarOf = it => it ? (it.leg20 ? 'LEGACY' : RARN[it.rar | 0] || 'COMMON') : 'COMMON';
 const mixH = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
 const rvars = rc => '--rc:' + rc + ';--rm:' + mixH(rc, '#0f1a22', .66) + ';--rg:' + rc + '99;--rt:' + rc + '38';
 const rcOf = it => it && it.leg20 ? '#d9b95c' : RARC[(it && it.rar) | 0] || '#9aa3ab';
 const KIND = { stick: 'STICK', fostick: 'FO STICK', celly: 'CELLY', chirp: 'CHIRP', tape: 'TAPE', cleats: 'CLEATS', collar: 'COLLAR', helmet: 'HELMET', chest: 'PADS', legs: 'LEGS', trophy: 'TROPHY', crew: 'CREW', uni21: 'UNIFORM' };
 const kindOf = it => !it ? '' : it.gfx610 || it.gfx664 ? 'GOAL FX' : it.sec === 'run601' ? 'RUN OUT' : /^saber/.test(it.id) ? 'STICK' : KIND[it.sec] || '';
 // only what matters (Charlie's rule): who can use it, what it does, what it needs / unlocks
 function facts(it) {
  const f = []; if (!it) return f;
  if (it.dpole612) f.push(['D POLES ONLY', '']);
  if ((it.sec === 'stick' || it.sec === 'fostick' || /^saber/.test(it.id)) && (it.rar | 0) === 2) f.push(['UNBREAKABLE', '']);
  if (it.id === 'stick_x664excal') f.push(['UNLOCKS KNIGHTING', 'g']);
  try { const r = Wn.X664 && X664.req && X664.req(it.id); if (r) f.push([r, 'r']); } catch (e) {}
  return f;
 }
 const pxC = {};
 function pxImg(str, cs, col, sh) {   // the game's pixel font (game.js FONT), one image per word so long names wrap
  str = String(str || '').toUpperCase(); const k = str + '|' + cs + col + sh; if (pxC[k]) return pxC[k];
  let F = null; try { F = FONT; } catch (e) {} if (!F) return '<b class="pxt">' + esc(str) + '</b>';
  const u = Math.round(cs * 2);
  const out = str.split(' ').filter(Boolean).map(w => {
   const c = document.createElement('canvas'), o = sh ? u : 0; c.width = Math.max(1, (w.length * 4 - 1) * u + o); c.height = 5 * u + o; const x = c.getContext('2d');
   const dr = (ox, oy, cl) => { x.fillStyle = cl; for (let i = 0; i < w.length; i++) { const gl = F[w[i]] || F['?']; if (!gl) continue; for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (gl[r] && gl[r][q] === '#') x.fillRect(ox + (i * 4 + q) * u, oy + r * u, u, u); } };
   if (sh) dr(o, o, sh); dr(0, 0, col);
   return '<img class="px6" alt="" src="' + c.toDataURL() + '" style="width:' + c.width / 2 + 'px;height:' + c.height / 2 + 'px">';
  }).join('');
  return (pxC[k] = '<span class="pxw" aria-label="' + esc(str) + '">' + out + '</span>');
 }
 function bigIcon(id) {   // the item's own icon, as big pixel art (integer scale, no smoothing)
  try { const it7 = itemOf(id); if (window.CHIBI && CHIBI.icons()[id] || window.UNI753 && it7 && it7.art === 'uni21') { const u = V17.iconUrl(id); if (u) return u; } } catch (e) {}   // new-model icons are already sharp
  let ic = null; try { ic = V17.icon(id, false); } catch (e) {}
  if (!ic || !ic.width) return null;
  const S = Math.max(2, Math.floor(120 / Math.max(ic.width, ic.height))), c = document.createElement('canvas'); c.width = ic.width * S; c.height = ic.height * S;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(ic, 0, 0, c.width, c.height);
  return c.toDataURL();
 }
 // the item cards are styled under #panel only (style.css): the same rules, copied once for the pop-up
 let cardCss = false;
 function copyCardCss() {
  if (cardCss) return; cardCss = true;
  try {
   const out = [];
   for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules || []) { if (r.selectorText && /#panel \.c17/.test(r.selectorText)) out.push(r.cssText.replace(/#panel /g, '.cp600 .art6 ')); } }
   const st = document.createElement('style'); st.textContent = out.join('\n'); document.head.appendChild(st);
  } catch (e) { er('cardcss', e); }
 }
 const css = document.createElement('style');
 css.textContent = '.cp600{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;font-family:inherit;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box}' +
  '.cp600 .bx{--rc:#ffcc33;position:relative;background:radial-gradient(ellipse at 50% 38%,var(--rm) 0%,#0f1a22 62%);border:3px solid var(--rc);box-shadow:0 0 0 2px #000,0 0 26px var(--rg),0 5px 0 #000;padding:10px 14px 12px;display:flex;flex-direction:column;align-items:center;gap:7px;width:min(92vw,470px);max-height:94vh;overflow:auto;box-sizing:border-box;animation:cp6in .38s cubic-bezier(.2,1.6,.4,1) both}' +
  '.cp600 .rw6{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}.cp600 .ry6{position:absolute;left:50%;top:40%;width:900px;height:900px;margin:-450px 0 0 -450px;background:repeating-conic-gradient(from 0deg,var(--rt) 0 9deg,transparent 9deg 22deg);animation:cp6spin 14s linear infinite;pointer-events:none;z-index:0;-webkit-mask:radial-gradient(circle,#000 0,transparent 62%);mask:radial-gradient(circle,#000 0,transparent 62%)}' +
  '.cp600 .bx.pv6{width:auto;max-width:96vw}.cp600 .bx>*{position:relative;z-index:1}' +
  '.cp600 .tt{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}' +
  '.cp600 .tt .k6{background:var(--rc);color:#0b1a20;font-size:11px;letter-spacing:1.5px;padding:3px 10px;box-shadow:0 2px 0 #000;font-weight:bold}' +
  '.cp600 .tt .n6{display:block;line-height:0}.cp600 .pxw{display:inline-flex;flex-wrap:wrap;justify-content:center;gap:6px 10px;max-width:100%}.cp600 .px6{image-rendering:pixelated;display:block}' +
  '.cp600 .tt .h6{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
  '.cp600 .art6{position:relative;display:flex;align-items:center;justify-content:center;min-height:120px;animation:cp6rise .7s cubic-bezier(.2,1.4,.4,1) .12s both}' +
  '.cp600 .art6 img.ic6{width:132px;height:132px;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 0 10px var(--rg)) drop-shadow(0 3px 0 #000);animation:cp6bob 1.6s steps(2) .9s infinite}' +
  '.cp600 .art6 .c17{transform:scale(1.35);margin:20px 0;animation:none}' +
  '.cp600 .art6 i.sp6{position:absolute;width:4px;height:4px;background:#fff;box-shadow:0 0 6px #fff;animation:cp6tw 1.2s steps(2) infinite}' +
  '.cp600 .art6::after{content:"";position:absolute;inset:-10px;background:#fff;opacity:0;animation:cp6flash .55s ease-out .55s both;pointer-events:none}' +
  '.cp600 .nw6{position:absolute;top:-4px;right:-30px;background:#ff5a4a;color:#fff;font-size:10px;padding:2px 6px;box-shadow:0 2px 0 #000;transform:rotate(8deg);animation:cp6tw 1s steps(2) infinite}' +
  '.cp600 canvas{width:336px;height:134px;image-rendering:pixelated;border:2px solid #000;max-width:84vw;height:auto;box-shadow:0 0 0 2px var(--rc)}' +
  '.cp600 .st{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;max-width:420px;color:#e8f4f6;font-size:10px;text-align:center}' +
  '.cp600 .st .ch6{padding:3px 7px;background:#0b1a20;border:2px solid #000;box-shadow:0 2px 0 #000;color:#fff;letter-spacing:.5px}.cp600 .st .ch6.rr{background:var(--rc);color:#0b1a20}.cp600 .st .ch6.r{background:#ff5a4a}.cp600 .st .ch6.g{background:#7dff7a;color:#0b1a20}' +
  '.cp600 .st .lk6{flex-basis:100%;color:#9fd8a0;font-size:9px;margin-top:2px}' +
  '.cp600 .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:2px}.cp600 button{font-family:inherit;font-size:13px;padding:8px 18px;border:2px solid #000;cursor:pointer;letter-spacing:1px}' +
  '.cp600 .ok{background:#7dff7a;color:#0b1a20;box-shadow:0 3px 0 #1f7a1d,0 4px 0 #000,inset 0 2px 0 rgba(255,255,255,.6)}.cp600 .gr{background:#ffcc33;color:#0b1a20;box-shadow:0 3px 0 #7a5a00,0 4px 0 #000,inset 0 2px 0 rgba(255,255,255,.55)}.cp600 .c17{transform:scale(.9)}' +
  '@keyframes cp6in{0%{transform:scale(.55);opacity:0}100%{transform:scale(1);opacity:1}}@keyframes cp6spin{to{transform:rotate(360deg)}}' +
  '@keyframes cp6rise{0%{transform:translateY(40px) scale(.6);opacity:0;filter:brightness(0)}60%{filter:brightness(0)}100%{transform:none;opacity:1;filter:none}}' +
  '@keyframes cp6flash{0%{opacity:.85}100%{opacity:0}}@keyframes cp6bob{50%{transform:translateY(-3px)}}@keyframes cp6tw{50%{opacity:.25}}' +
  '@media (max-height:420px){.cp600 .bx{padding:7px 12px 9px;gap:5px}.cp600 .art6{min-height:96px}.cp600 .art6 img.ic6{width:96px;height:96px}.cp600 .art6 .c17{transform:scale(1.1);margin:8px 0}.cp600 canvas{width:300px;height:120px}}' +
  '@media (prefers-reduced-motion:reduce){.cp600 *{animation:none!important}}';
 document.head.appendChild(css);
 function close() { const m = document.querySelector('.cp600'); if (m) m.remove(); }
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const isCard = it => !!(it.crew || it.pc27 || it.sec === 'uni21' || /^uni21\|/.test(it.id) || /team/.test(it.sec || ''));
 function pop(id, got) {
  close();
  const it = itemOf(id); if (!it) return;
  const cel = it.sec === 'celly', rc = rcOf(it);
  const m = document.createElement('div'); m.className = 'cp600';
  try { const pn = document.getElementById('panel'); if (pn) m.style.fontFamily = getComputedStyle(pn).fontFamily; } catch (e) {} // the panel's pixel font
  let art = '';
  if (cel) art = '<canvas class="' + (ADDON[it.ck] ? 'cprev600' : 'cprev17') + '" width="160" height="64" data-c="' + esc(id) + '"></canvas>';
  else {
   const sk = it.slot === 'stick' && Wn.ART706_OWN && ART706_OWN(id) && Wn.ART706 && ART706.stickCanvas && !Wn.__rl_no706 && !Wn.__rl_no706pv;   // Dec 15: just the stick, big + animated (v706art)
   const ic = !isCard(it) && !sk ? bigIcon(id) : null;
   if (sk) art = '<div class="art6"><canvas class="stk706" width="160" height="160" data-id="' + esc(id) + '"></canvas>' + (got ? '<span class="nw6">NEW!</span>' : '') + '</div>';
   else if (ic) art = '<div class="art6"><img class="ic6" alt="" src="' + ic + '">' + [[8, 18], [84, 6], [12, 78], [90, 70], [50, 0]].map(([l, t], i) => '<i class="sp6" style="left:' + l + '%;top:' + t + '%;animation-delay:' + (i * .23).toFixed(2) + 's"></i>').join('') + (got ? '<span class="nw6">NEW!</span>' : '') + '</div>';
   else { copyCardCss(); let card = ''; try { card = V17.cardHtml(id, { count: null }); } catch (e) {} art = '<div class="art6">' + card + (got ? '<span class="nw6">NEW!</span>' : '') + '</div>'; }
  }
  const ch = ['<span class="ch6 rr">' + rarOf(it) + '</span>'], k = kindOf(it); if (k) ch.push('<span class="ch6">' + k + '</span>');
  for (const [t, c] of facts(it)) ch.push('<span class="ch6 ' + c + '">' + esc(t) + '</span>');
  if (got) ch.push('<span class="lk6">IN YOUR LOCKER ROOM' + (cel ? ' - PUT IT IN A CELLY BOX' : '') + '</span>');
  m.innerHTML = '<div class="bx' + (got ? '' : ' pv6') + '" style="' + rvars(rc) + '"><div class="rw6"><div class="ry6"></div></div><div class="tt"><span class="k6">' + (got ? 'YOU GOT IT!' : 'PREVIEW') + '</span><span class="h6"> - ' + esc(it.n) + '</span><span class="n6">' + pxImg(it.n, 3, '#ffffff', '#000000') + '</span></div>' +
   art + '<div class="st">' + ch.join('') + '</div>' +
   '<div class="row">' + (got ? '<button type="button" class="gr" data-x="lk">LOCKER ROOM</button>' : '') + '<button type="button" class="ok" data-x="ok">' + (got ? 'OK' : 'CLOSE') + '</button></div></div>';
  m.addEventListener('click', ev => {
   const b = ev.target.closest('[data-x]');
   if (b && b.dataset.x === 'lk') { close(); try { V17.openLocker(); } catch (e) {} return; }
   if (b || ev.target === m) close();
  });
  document.body.appendChild(m);
  // v664 cellys + items: the field-sized stage plays the real thing here too (its PREVIEW stage)
  if (got) try { if (Wn.X664 && X664.pvUpgrade && X664.CK && (X664.CK[id] || id === 'fx_x664disco' || id === 'fx_x664bar' || id === 'run_x664swarm')) { const bx = m.querySelector('.bx'); if (bx) bx.classList.add('pv6'); X664.pvUpgrade(id); } } catch (e) { er('pvup', e); }
  LOG.pops++;
 }
 Wn.CPREV600 = { pop: pop, close: close };

 // ---------- 2 + 4: PREVIEW buttons + OWNED on the Yard Sale tiles ----------
 // 1.7 (Charlie): cellys repeat - a celly sold by itself can be bought again (one more). Kill __rl_no638celrep
 const ONE_TIME = it => !!it && ((it.sec === 'celly' && Wn.__rl_no638celrep) || it.sec === 'chirp' || it.sec === 'uni21' || !!it.crew || /^uni21\|/.test(it.id));
 const owned = id => { try { return (V17.ST().inv[id] | 0) > 0; } catch (e) { return false; } };
 Wn.CPREV600.oneTime = id => ONE_TIME(itemOf(id));
 Wn.CPREV600.owned = id => ONE_TIME(itemOf(id)) && owned(id);
 function decorate(root) {
  if (off() || !root) return;
  for (const b of root.querySelectorAll('[data-a="lo502buy"][data-v]')) {
   if (b.closest('.u580src')) continue; // v580's hidden source copy
   const id = b.dataset.v, it = itemOf(id); if (!it) continue;
   const host = b.closest('.s6hero, .s6pk, .s6card, .s6item, .spk17') || b.parentNode;
   if (ONE_TIME(it) && owned(id) && !b.dataset.own600) {
    b.dataset.own600 = 1; b.disabled = true; b.classList.add('own'); b.classList.remove('ok', 'no');
    b.textContent = 'OWNED'; const nd = b.parentNode && b.parentNode.querySelector('.s6need'); if (nd) nd.remove();
   }
   // 1.7 (Charlie: 'it should still say OWNED somewhere, just also BUY AGAIN'): an owned celly keeps its buy button
   // (one more each time) with an OWNED tag next to it. Kill __rl_no638celrep
   if (!Wn.__rl_no638celrep && it.sec === 'celly' && owned(id) && !b.dataset.ag638) {
    b.dataset.ag638 = 1; const n = (V17.ST().inv[id] | 0);
    if (!/AGAIN/.test(b.textContent)) b.insertAdjacentText('beforeend', ' AGAIN');
    const t = document.createElement('span'); t.className = 'own581'; t.textContent = 'OWNED' + (n > 1 ? ' X' + n : ''); b.parentNode.insertBefore(t, b);
    if (host) host.classList.add('ag581');
   }
   if (it.sec === 'celly' && host && !host.querySelector('[data-a="v600cprv"]')) {
    const p = document.createElement('button'); p.type = 'button'; p.className = 's6pv600'; p.dataset.a = 'v600cprv'; p.dataset.v = id; p.textContent = 'PREVIEW';
    b.insertAdjacentElement('afterend', p);
   }
  }
 }
 const css2 = document.createElement('style');
 css2.textContent = '#panel .s6pv600{display:block;margin:4px auto 0;font:inherit;font-size:10px;padding:3px 10px;background:#7dffb0;color:#0b1a20;border:2px solid #000;box-shadow:0 2px 0 #000;cursor:pointer}';
 document.head.appendChild(css2);
 const mo = new MutationObserver(() => { try { decorate(document.getElementById('panel')); swap(document); } catch (e) { er('mo', e); } });
 const go = () => { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {} };
 if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
 // PREVIEW tap (the panel's action router would treat it as a buy; handle it first)
 document.addEventListener('click', ev => {
  const b = ev.target && ev.target.closest && ev.target.closest('[data-a="v600cprv"]');
  if (!b || off()) return;
  ev.preventDefault(); ev.stopPropagation();
  pop(b.dataset.v, false);
 }, true);
 if (typeof PANEL_ACT === 'object') PANEL_ACT.v600cprv = v => { pop(v, false); return typeof PANEL_KEEP !== 'undefined' ? PANEL_KEEP : undefined; };

 // ---------- 3 + 4: Live-Ops item buy -> blocked when owned (one-time), else the "you got it" popup ----------
 const wrapBuy = () => {
  const o = typeof PANEL_ACT === 'object' && PANEL_ACT.lo502buy;
  if (typeof o !== 'function' || o.__cp600) return false;
  const f = function (id) {
   if (off()) return o.apply(this, arguments);
   const it = itemOf(id);
   if (it && ONE_TIME(it) && owned(id)) { try { V17.toast('YOU ALREADY OWN ' + it.n, '#ff9a8a'); } catch (e) {} return; }
   const before = owned(id) ? (V17.ST().inv[id] | 0) : 0;
   const r = o.apply(this, arguments);
   try { const now = V17.ST().inv[id] | 0; if (it && now > before) { LOG.buys++; setTimeout(() => pop(id, true), 60); } } catch (e) { er('buy', e); }
   return r;
  };
  f.__cp600 = 1; PANEL_ACT.lo502buy = f; return true;
 };
 wrapBuy(); setInterval(wrapBuy, 400); // v502live re-assigns PANEL_ACT.lo502buy on every Live-Ops refresh: wrap again each time

 // ---------- 5: Yard Sale ITEM banners (Dec 13, Chucks; Charlie: "plain gray and boring", "it never says it on all the
 // item banners"): every tile in the ITEMS grid becomes a small version of the big shop banners: rarity background + border,
 // rarity ribbon, the item big in a framed, glowing art box (cellys: the celly itself), its NAME in the pixel font (always,
 // from the item itself), short chips, and the SAME buy / PREVIEW buttons (the original nodes are moved, so every tap and
 // price is unchanged). Kill: window.__rl_no600ib
 const offIB = () => off() || !!Wn.__rl_no600ib;
 const cssIB = document.createElement('style');
 cssIB.textContent =
  '#panel .s6it .s6i.ib7{display:grid!important;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto 1fr auto;gap:5px 10px;align-items:start;padding:20px 10px 9px!important;min-height:112px;box-sizing:border-box;' +
  'background:radial-gradient(circle at 18% 50%,var(--rg) 0,transparent 48%),radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.5px) 0 0/9px 9px,linear-gradient(115deg,var(--rm) 0%,#0b1a20 60%,var(--rm) 100%);border:3px solid var(--rc)!important;box-shadow:0 0 0 2px #000,0 4px 0 #000;overflow:hidden;position:relative}' +
  '#panel .s6i.ib7::before{content:"";position:absolute;top:0;bottom:0;width:34px;left:-60px;background:rgba(255,255,255,.10);transform:skewX(-18deg);animation:ib7sh 5s linear infinite;pointer-events:none}' +
  '#panel .s6i.ib7 .ib7a{grid-row:1/4;align-self:center;margin-top:-10px;width:118px;height:82px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,var(--rg) 0,#0b1a20 72%);border:2px solid var(--rc);box-shadow:0 0 0 2px #000,0 3px 0 #000;overflow:hidden;position:relative}' +
  '#panel .s6i.ib7 .ib7a img{width:100%!important;height:100%!important;object-fit:cover;image-rendering:pixelated;margin:0}' +
  '#panel .s6i.ib7 .ib7a.ico img{width:66px!important;height:66px!important;object-fit:contain;filter:drop-shadow(0 2px 0 #000)}' +
  '#panel .s6i.ib7 .ib7a.fit img{object-fit:contain}' +
  '#panel .s6i.ib7 .ib7rb{position:absolute;top:0;right:0;z-index:3;padding:2px 6px 2px 10px;background:var(--rc);clip-path:polygon(7px 0,100% 0,100% 100%,0 100%);line-height:0}' +
  '#panel .s6i.ib7 .s6ix{grid-column:2;min-width:0;display:flex;flex-direction:column;gap:5px}' +
  '#panel .s6i.ib7 .s6ix>small,#panel .s6i.ib7 .s6ix>img.s6px{display:none}' +
  '#panel .s6i.ib7 .ib7n{line-height:0}#panel .s6i.ib7 .pxw{display:inline-flex;flex-wrap:wrap;gap:4px 7px}#panel .s6i.ib7 .px6{image-rendering:pixelated;display:block}' +
  '#panel .s6i.ib7 .ib7c{display:flex;flex-wrap:wrap;gap:4px}#panel .s6i.ib7 .ib7c span{font-size:8px;line-height:1;padding:3px 5px;background:#0b1a20;color:#fff;border:1px solid #000;box-shadow:0 1px 0 #000;letter-spacing:.4px;white-space:nowrap}' +
  '#panel .s6i.ib7 .ib7c span.r{background:#ff5a4a}#panel .s6i.ib7 .ib7c span.g{background:#7dff7a;color:#0b1a20}' +
  '#panel .s6i.ib7 .ib7b{grid-column:2;grid-row:3;display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:6px 8px;align-self:end}' +
  '#panel .s6i.ib7 .ib7b .s6buyw{display:flex!important;flex-direction:column!important;align-items:center;gap:2px;flex:0 0 auto;margin:0}' +
  '#panel .s6i.ib7 .ib7b .s6buyw .s6pv600{display:none}' +
  '#panel .s6i.ib7 .ib7b>.s6ghost,#panel .s6i.ib7 .ib7b>.s6pv600{margin:0!important;font-size:10px!important;padding:5px 9px!important;background:#0b1a20!important;border:2px solid #fff!important;color:#fff!important;box-shadow:0 2px 0 #000!important}' +
  '#panel .s6i.ib7 .ib7b button.s6buy{min-width:62px;padding:6px 10px!important;font-size:15px!important}#panel .s6i.ib7 .ib7b button.s6buy b{font-size:15px}' +
  '#panel .s6i.ib7 .own581{margin:0!important}#panel .s6i.ib7 .s6need{white-space:nowrap;font-size:7px}' +
  '#panel .s6i.ib7>.s6rb{top:0!important;left:0!important}' +
  '@keyframes ib7sh{0%{left:-60px}35%,100%{left:110%}}' +
  '#panel .s6it.ib7g{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))!important;gap:8px!important}' +
  '@media (max-width:640px){#panel .s6it.ib7g{grid-template-columns:1fr!important}}' +
  '@media (prefers-reduced-motion:reduce){#panel .s6i.ib7::before{animation:none;display:none}}';
 document.head.appendChild(cssIB);
 function idOfTile(t) { const b = t.querySelector('[data-a="lo502buy"][data-v],[data-a="v17buy"][data-v],[data-a="v479buy"][data-v],[data-a="v600cprv"][data-v]'); return b ? b.dataset.v : null; }
 function bannerize(t) {
  if (t.dataset.ib7) return; t.dataset.ib7 = 1;
  const id = idOfTile(t), it = id ? itemOf(id) : null, pk = !it && id && V17.PACKS && V17.PACKS[id];
  const nm = it ? it.n : pk && pk.n ? pk.n : ((t.querySelector('.s6ix img.s6px') || {}).alt || '').trim();
  const rar = it ? (it.rar | 0) : 1, rc = it ? rcOf(it) : RARC[1];
  t.classList.add('ib7'); if (t.parentNode && t.parentNode.classList) t.parentNode.classList.add('ib7g'); t.setAttribute('style', (t.getAttribute('style') || '') + ';' + rvars(rc));
  const img = t.querySelector(':scope > img');
  const a = document.createElement('div'); a.className = 'ib7a';
  if (img) {
   a.appendChild(img);
   const small = () => { const w = img.naturalWidth || 0, h = img.naturalHeight || 0; if (w && w <= 40 && h <= 40) { a.classList.add('ico'); if (Wn.V17 && V17.icon && id) { try { const c = V17.icon(id, false); if (c && c.width) { const S = Math.max(2, Math.floor(66 / c.width)), o = document.createElement('canvas'); o.width = c.width * S; o.height = c.height * S; const x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); img.src = o.toDataURL(); } } catch (e) {} } } else if (w && Math.abs(w / h - 118 / 82) > .35) a.classList.add('fit'); };
   if (img.complete) small(); else img.addEventListener('load', small, { once: true });
  }
  t.insertBefore(a, t.firstChild);
  const ix = t.querySelector('.s6ix') || (() => { const d = document.createElement('div'); d.className = 's6ix'; t.appendChild(d); return d; })();
  const chips = []; const k = kindOf(it); if (k) chips.push(['', k]);
  for (const [tx, c] of facts(it)) chips.push([c, tx]);
  ix.insertAdjacentHTML('afterbegin', '<div class="ib7n">' + pxImg(nm || 'ITEM', 2, '#ffffff', '#000000') + '</div>' + (chips.length ? '<div class="ib7c">' + chips.map(([c, tx]) => '<span class="' + c + '">' + esc(tx) + '</span>').join('') + '</div>' : ''));
  if (it) t.insertAdjacentHTML('beforeend', '<span class="ib7rb">' + pxImg(rarOf(it), 1.5, '#0b1a20') + '</span>');
  const row = document.createElement('div'); row.className = 'ib7b';
  for (const n of [...t.children]) if (n.classList && (n.classList.contains('s6buyw') || n.classList.contains('s6ghost') || n.classList.contains('s6pv600'))) row.appendChild(n);
  t.appendChild(row);
 }
 function bannerAll() { if (offIB()) return; const pn = document.getElementById('panel'); if (!pn) return; for (const t of pn.querySelectorAll('.s6it .s6i:not([data-ib7])')) { if (t.closest('.u580src')) continue; try { bannerize(t); } catch (e) { er('ib7', e); } }
  // buttons another add-on puts on the tile later go into the button row too
  for (const n of pn.querySelectorAll('.s6it .s6i.ib7 > .s6ghost, .s6it .s6i.ib7 > .s6pv600, .s6it .s6i.ib7 > .s6buyw')) { const r = n.parentNode.querySelector(':scope > .ib7b'); if (r) r.appendChild(n); } }
 const moIB = new MutationObserver(() => { try { bannerAll(); } catch (e) { er('ibmo', e); } });
 const goIB = () => { try { moIB.observe(document.body, { childList: true, subtree: true }); } catch (e) {} };
 if (document.body) goIB(); else document.addEventListener('DOMContentLoaded', goIB);
 Wn.CPREV600.px = pxImg;

 // ---------- 6: NEW IN THE YARD SALE (tut26 #shop26), Dec 13 (Chucks; Charlie: "the pop-ups for new items are lame"):
 // the same reveal look as YOU GOT IT, done on tut26's finished pop-up (no tut26 edit; its tiles, buttons, ids and taps stay):
 // burst behind, title in the pixel font, every new item big in a rarity frame (cellys: the celly still, sticks: big pixel
 // art), its name, rarity + kind chips, tiles pop in one by one, COLLECT-style buttons. Kill: window.__rl_no600ny
 const offNY = () => off() || !!Wn.__rl_no600ny;
 const cssNY = document.createElement('style');
 cssNY.textContent =
  'html #shop26.ny7{background:rgba(0,0,0,.8)!important}' +
  'html #shop26.ny7>div{position:relative;background:radial-gradient(ellipse at 50% 30%,#1d4a2a 0,#0f1a22 60%)!important;border:3px solid #7dff7a!important;box-shadow:0 0 0 2px #000,0 0 26px #7dff7a88,0 5px 0 #000!important;padding:10px 12px 0!important;animation:cp6in .38s cubic-bezier(.2,1.6,.4,1) both}' +
  'html #shop26.ny7>div>.rw6{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}html #shop26.ny7>div>.rw6 .ry6{--rt:#7dff7a2e}' +
  'html #shop26.ny7>div>*:not(.rw6){position:relative;z-index:1}' +
  'html #shop26.ny7 .ny7h{line-height:0;margin:0 0 8px!important;display:flex;flex-direction:column;align-items:center;gap:5px}html #shop26.ny7 .ny7h .k6{text-shadow:none;background:#7dff7a;color:#0b1a20;font-size:11px;letter-spacing:1.5px;padding:3px 10px;box-shadow:0 2px 0 #000;line-height:1.2}' +
  'html #shop26.ny7 .pxw{display:inline-flex;flex-wrap:wrap;justify-content:center;gap:5px 9px}html #shop26.ny7 .px6{image-rendering:pixelated;display:block}' +
  'html #shop26.ny7 .shop26t{width:136px!important;padding:6px 5px 6px!important;background:linear-gradient(160deg,var(--rm) 0,#0b1a20 75%)!important;border:2px solid var(--rc)!important;box-shadow:0 0 0 2px #000,0 3px 0 #000;position:relative;gap:3px;animation:ny7in .45s cubic-bezier(.2,1.5,.4,1) both}' +
  'html #shop26.ny7 .shop26t .ny7a{width:112px;height:72px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,var(--rg) 0,#0b1a20 72%);border:2px solid var(--rc);box-shadow:0 0 0 1px #000;margin:4px 0 3px;overflow:hidden}' +
  'html #shop26.ny7 .shop26t .ny7a img{height:100%!important;width:100%!important;object-fit:cover;image-rendering:pixelated;margin:0!important}html #shop26.ny7 .shop26t .ny7a.pk img{object-fit:contain}html #shop26.ny7 .shop26t .ny7a.ico img{width:60px!important;height:60px!important;object-fit:contain;filter:drop-shadow(0 2px 0 #000)}' +
  'html #shop26.ny7 .shop26t>div{color:#fff!important;font-size:10px!important;text-shadow:1px 1px 0 #000}' +
  'html #shop26.ny7 .shop26t .ny7c{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin-top:2px}html #shop26.ny7 .shop26t .ny7c span{font-size:8px;line-height:1;padding:2px 4px;background:#0b1a20;color:#fff;border:1px solid #000;text-shadow:none}html #shop26.ny7 .shop26t .ny7c span.rr{background:var(--rc);color:#0b1a20}html #shop26.ny7 .shop26t .ny7c span.r{background:#ff5a4a}' +
  'html #shop26.ny7>div>div:last-child{background:linear-gradient(transparent,#0f1a22 30%)!important}' +
  'html #shop26.ny7 #shop26_shop{background:#7dff7a!important;color:#0b1a20!important;box-shadow:0 3px 0 #1f7a1d,0 4px 0 #000,inset 0 2px 0 rgba(255,255,255,.6)!important;border:2px solid #000!important}' +
  'html #shop26.ny7 #shop26_ok{background:#ffcc33!important;color:#0b1a20!important;box-shadow:0 3px 0 #7a5a00,0 4px 0 #000,inset 0 2px 0 rgba(255,255,255,.55)!important;border:2px solid #000!important}' +
  '@keyframes ny7in{0%{transform:translateY(16px) scale(.7);opacity:0}100%{transform:none;opacity:1}}' +
  '@media (max-height:420px){html #shop26.ny7 .shop26t{width:118px!important}html #shop26.ny7 .shop26t .ny7a{width:100px;height:56px}html #shop26.ny7 .shop26t .ny7a.pk img{object-fit:contain}html #shop26.ny7 .shop26t .ny7a.ico img{width:48px!important;height:48px!important}}' +
  '@media (prefers-reduced-motion:reduce){html #shop26.ny7 *,html #shop26.ny7>div{animation:none!important}}';
 document.head.appendChild(cssNY);
 function newYard(d) {
  if (d.dataset.ny7) return; d.dataset.ny7 = 1; d.classList.add('ny7');
  const box = d.firstElementChild; if (!box) return;
  box.insertAdjacentHTML('afterbegin', '<div class="rw6"><div class="ry6"></div></div>');
  const h = box.children[1];
  if (h && !h.classList.contains('shop26t') && h.children.length === 0) { const t = h.textContent.trim().replace(/!$/, ''); h.classList.add('ny7h'); h.setAttribute('aria-label', h.textContent); h.innerHTML = '<span class="k6">NEW!</span>' + pxImg(t.replace(/^NEW /, ''), 2.5, '#ffffff', '#000000'); }
  [...d.querySelectorAll('.shop26t')].forEach((c, i) => {
   const raw = c.dataset.id || '', id = raw.slice(raw.indexOf(':') + 1), it = /^item:/.test(raw) ? itemOf(id) : null;
   const rc = it ? rcOf(it) : /^pack:/.test(raw) ? '#ffcc33' : '#3d8bff';
   c.setAttribute('style', (c.getAttribute('style') || '') + ';' + rvars(rc) + ';animation-delay:' + (.15 + i * .06).toFixed(2) + 's');
   const im = c.querySelector(':scope > img'), a = document.createElement('div'); a.className = 'ny7a';
   if (im) { let u = null; try { u = it && Wn.X664 && X664.poster && X664.poster(id); } catch (e) {} if (!u && it) { u = bigIcon(id); if (u) a.classList.add('ico'); } if (u) im.src = u; else if (!/^pack:/.test(raw)) a.classList.add('ico'); if (/^pack:/.test(raw)) a.classList.add('pk'); a.appendChild(im); c.insertBefore(a, c.firstChild); }
   if (it) { const ch = ['<span class="rr">' + rarOf(it) + '</span>'], k = kindOf(it); if (k) ch.push('<span>' + k + '</span>'); try { const r = Wn.X664 && X664.req && X664.req(id); if (r) ch.push('<span class="r">' + esc(r) + '</span>'); } catch (e) {} c.insertAdjacentHTML('beforeend', '<div class="ny7c">' + ch.join('') + '</div>'); }
  });
 }
 const moNY = new MutationObserver(() => { try { if (offNY()) return; const d = document.getElementById('shop26'); if (d && !d.dataset.ny7) newYard(d); } catch (e) { er('ny7', e); } });
 const goNY = () => { try { moNY.observe(document.body, { childList: true }); } catch (e) {} };
 if (document.body) goNY(); else document.addEventListener('DOMContentLoaded', goNY);

 // ---------- 7: every Yard Sale entry a designed banner (Dec 16, Charlie: "not a random box"). Kill: window.__rl_no600ib
 //  - ALL PACKS item packs: the item banner fits the popup (wider cells, smaller art)
 //  - plain pack cards (ALL PACKS) + TEAMS tiles: the banner finish (dot pattern, a light sweep, their own colour glow)
 //  - a big banner whose title art is dark on a dark picture gets a light name plate so the name always reads
 const cssB = document.createElement('style');
 cssB.textContent =
  '#panel #pop643 .s6it.ib7g{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))!important}' +
  '#panel #pop643 .s6i.ib7{min-height:96px;padding:18px 8px 8px!important}#panel #pop643 .s6i.ib7 .ib7a{width:76px;height:76px;margin-top:-8px}#panel #pop643 .s6i.ib7 .ib7a img{object-fit:contain}' +
  '#panel #pop643 .s6pk{background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.5px),linear-gradient(115deg,rgba(255,255,255,.08),transparent 55%)!important;background-size:9px 9px,auto!important;overflow:hidden;position:relative}' +
  '#panel #pop643 .s6pk::before,#panel .s643t::before{content:"";position:absolute;top:0;bottom:0;width:30px;left:-50px;background:rgba(255,255,255,.09);transform:skewX(-18deg);animation:ib7sh 6s linear infinite;pointer-events:none}' +
  '#panel .s643t{overflow:hidden;background-image:radial-gradient(circle at 50% 28%,var(--a,#7f9aa6) 0,transparent 62%),radial-gradient(rgba(255,255,255,.06) 1px,transparent 1.5px)!important;background-size:auto,9px 9px!important;background-blend-mode:normal}' +
  '#panel .s643t > *{position:relative}#panel .s643t .s643lg{filter:drop-shadow(0 3px 0 #000)}' +
  '#panel .s6hero .s6ht.pl7{display:inline-block;width:max-content;max-width:100%;align-self:flex-start;background:#f6ecd0;padding:4px 8px;border:2px solid #000;box-shadow:0 3px 0 #000;line-height:0}' +
  '@media (prefers-reduced-motion:reduce){#panel #pop643 .s6pk::before,#panel .s643t::before{animation:none;display:none}}';
 document.head.appendChild(cssB);
 const LUM = new WeakMap();
 function darkTitle(img) {   // the title art's own colour: dark (brown / navy text) = needs the plate
  if (LUM.has(img)) return LUM.get(img);
  let v = null;
  try { if (!img.complete || !img.naturalWidth) return null; const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0, s2 = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; s2 += (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; } v = n ? s2 / n < .32 : false; } catch (e) { v = false; }
  LUM.set(img, v); return v;
 }
 function plates() {
  if (offIB()) return; const pn = document.getElementById('panel'); if (!pn) return;
  for (const t of pn.querySelectorAll('.s6hero .s6ht:not([data-pl7])')) {
   const img = t.querySelector('img.s6px'); if (!img) { t.dataset.pl7 = 0; continue; }
   const d = darkTitle(img); if (d == null) { img.addEventListener('load', () => { try { plates(); } catch (e) {} }, { once: true }); continue; }
   t.dataset.pl7 = d ? 1 : 0; if (d) t.classList.add('pl7');
  }
 }
 const moPL = new MutationObserver(() => { try { plates(); } catch (e) { er('pl7', e); } });
 const goPL = () => { try { moPL.observe(document.body, { childList: true, subtree: true }); } catch (e) {} };
 if (document.body) goPL(); else document.addEventListener('DOMContentLoaded', goPL);
})();
