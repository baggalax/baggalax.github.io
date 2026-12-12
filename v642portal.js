/* v642portal.js - BAGGA LAX 1.6.2 / 1.7 (Friday + Chucks): TRANSFER PORTAL - USE ANIMATION, FLOWING PORTAL OUTLINE, SAVE CHECK.
 * Ask (Charlie, Dec 9): "add an animation for when you use a transfer portal on a player, right now it's hard to tell you used
 *  it. Make the purple line around the card more like a flowing portal outline, a little thicker, so it's more obvious that
 *  it's a transfer portal card." + "I used the transfer portal and it didn't really save".
 * 1) USE ANIMATION (kill __rl_no642anim): the moment a portal is really used (PT612 state: one portal fewer + that card flipped,
 *    from any path - card close-up YES, tests), a full-screen pop: the swirling portal opens, the player's card spins into it,
 *    a purple flash, the card spins back out with its new portal outline, "TRANSFER PORTAL" + "<NAME> NOW PLAYS FIELD / BOX",
 *    "PORTALS LEFT n". ~2 s, pixel style (the portal art is the game's own 16 px swirl, nearest-neighbour). Tap to close
 *    (after 0.6 s so the YES tap can't close it).
 * 2) SAVE CHECK (kill __rl_no642save): right after a use the saved portal state (rl_pt612) is read back; if the phone's
 *    storage didn't take it, it is written again (and once more 1 s later). A YES that did not go through (card on a card
 *    team, no portals, card not owned) now says why instead of closing silently.
 * 3) FLOWING PORTAL OUTLINE (kill __rl_no642ring): portaled cards (.c17.pt612, every card list) get a 3 px animated ring of
 *    purple bands that flows around the card (stepped = pixel look) with a soft purple glow, instead of the thin 2 px line.
 * No item ids, storage keys or net messages change. Load after v612portal.js / v617portal.js.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.PT642) return;
 const L = Wn.PT642 = { anims: 0, resaves: 0, refused: 0, rings: 0, errs: [] };
 const fail = (w, e) => { if (L.errs.length < 12) L.errs.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const P = () => Wn.PT612 || null;
 const gb = () => !!(Wn.__rl_v124gb || Wn.__rl_no612pt);
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const st = () => { try { const s = P() && P().st ? P().st() : null; return s ? { n: s.n | 0, c: Object.assign({}, s.c || {}) } : null; } catch (e) { return null; } };
 const PPx = id => { try { return typeof PP === 'function' ? PP(id) : null; } catch (e) { return null; } };

 /* ---------- css ---------- */
 const css = D.createElement('style');
 css.textContent =
  // 3) the ring: an absolutely placed child; the band image slides (stepped) = a portal flowing round the card
  '.c17.pt612{outline:none!important;box-shadow:0 0 0 1px #16032a,0 0 9px 2px rgba(180,92,255,.85)!important}' +
  '.c17 > i.pt642r{position:absolute;inset:0;pointer-events:none;z-index:6;border-radius:3px;padding:3px;' +
  'background:repeating-linear-gradient(135deg,#2a0848 0 4px,#7a2fd0 4px 8px,#d6a8ff 8px 10px,#b45cff 10px 14px,#4c1585 14px 18px);' +
  'background-size:36px 36px;image-rendering:pixelated;' +
  '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;' +
  'animation:pt642f 1.1s steps(9) infinite}' +
  '@keyframes pt642f{from{background-position:0 0}to{background-position:36px 36px}}' +
  // 1) the use animation
  '#pt642{position:fixed;inset:0;z-index:72;background:rgba(8,2,20,.86);display:flex;align-items:center;justify-content:center;flex-direction:column;font:bold 12px ui-monospace,Menlo,Consolas,monospace;color:#fff;text-transform:uppercase;letter-spacing:1px;touch-action:manipulation;-webkit-user-select:none;user-select:none;overflow:hidden;animation:pt642bg .25s both}' +
  '#pt642 .st{position:relative;width:min(46vh,210px);height:min(46vh,210px);display:flex;align-items:center;justify-content:center}' +
  '#pt642 .pt{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;filter:drop-shadow(0 0 16px #b45cff);animation:pt642open .45s cubic-bezier(.2,1.5,.4,1) both,pt642spin 1.6s linear infinite}' +
  '#pt642 .cd{position:absolute;width:44%;transform-origin:50% 50%;animation:pt642in .75s .35s cubic-bezier(.6,0,.9,.4) both,pt642out .7s 1.25s cubic-bezier(.1,.7,.3,1.3) both;image-rendering:pixelated}' +
  '#pt642 .cd > *{max-width:100%}#pt642 .cd .c17{margin:0 auto}' +
  '#pt642 .fl{position:absolute;inset:-60%;background:radial-gradient(circle,#fbefff 0,#d6a8ff 18%,rgba(180,92,255,0) 55%);opacity:0;animation:pt642fl .5s 1.05s both;pointer-events:none}' +
  '#pt642 .t{color:#e2b8ff;font-size:18px;margin-top:12px;text-shadow:2px 2px 0 #2a0848;animation:pt642t .35s 1.5s both}' +
  '#pt642 .s{color:#fff;margin-top:4px;animation:pt642t .35s 1.65s both}#pt642 .s b{color:#7dff7a}' +
  '#pt642 .n{color:#ffe14d;margin-top:4px;animation:pt642t .35s 1.8s both}' +
  '#pt642 .k{color:#9a86b8;margin-top:10px;font-size:10px;animation:pt642t .35s 2.1s both}' +
  '#pt642 i.sp{position:absolute;left:50%;top:50%;width:4px;height:4px;background:#e2b8ff;box-shadow:0 0 6px #b45cff;animation:pt642sp 1s 1.1s ease-out both}' +
  '@keyframes pt642bg{from{opacity:0}to{opacity:1}}' +
  '@keyframes pt642open{0%{transform:scale(0) rotate(-180deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}' +
  '@keyframes pt642spin{to{rotate:360deg}}' +
  '@keyframes pt642in{0%{transform:translateY(-120%) scale(1) rotate(0);opacity:1}100%{transform:translateY(0) scale(.05) rotate(540deg);opacity:.2}}' +
  '@keyframes pt642out{0%{transform:scale(.05) rotate(-540deg);opacity:.2}70%{transform:scale(1.12) rotate(0);opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}' +
  '@keyframes pt642fl{0%{opacity:0;transform:scale(.3)}40%{opacity:1}100%{opacity:0;transform:scale(1.2)}}' +
  '@keyframes pt642t{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
  '@keyframes pt642sp{0%{transform:translate(-2px,-2px) scale(1);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}' +
  '@media (prefers-reduced-motion:reduce){#pt642 .pt,#pt642 .cd,.c17 > i.pt642r{animation-duration:.01s!important;animation-iteration-count:1!important}}';
 (D.head || D.documentElement).appendChild(css);

 /* ---------- 3) ring on portaled cards ---------- */
 function rings(root) {
  if (Wn.__rl_no642ring || gb()) { D.querySelectorAll('.c17 > i.pt642r').forEach(e => e.remove()); return; }
  try {
   (root || D).querySelectorAll('.c17.pt612').forEach(c => {
    if (c.querySelector(':scope > i.pt642r')) return;
    if (getComputedStyle(c).position === 'static') c.style.position = 'relative';
    const r = D.createElement('i'); r.className = 'pt642r'; r.setAttribute('aria-hidden', 'true'); c.appendChild(r); L.rings++;
   });
   D.querySelectorAll('.c17:not(.pt612) > i.pt642r').forEach(e => e.remove());
  } catch (e) { fail('ring', e); }
 }
 setInterval(() => rings(), 600);
 try {
  const mo = new MutationObserver(ms => { for (const m of ms) if (m.type === 'attributes' || m.addedNodes.length) { rings(); return; } });
  const go = () => { if (D.body) mo.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); };
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
 } catch (e) { fail('mo', e); }

 /* ---------- 1) the animation ---------- */
 function cardClone(pid) {
  let src = null;
  try { src = D.querySelector('#panel .c17[data-pid="' + (Wn.CSS && CSS.escape ? CSS.escape(pid) : pid) + '"]') || D.querySelector('.c17[data-pid="' + (Wn.CSS && CSS.escape ? CSS.escape(pid) : pid) + '"]'); } catch (e) {}
  if (!src) return null;
  try {
   const c = src.cloneNode(true);
   const a = src.querySelectorAll('canvas'), b = c.querySelectorAll('canvas');
   a.forEach((cv, i) => { try { const t = b[i]; if (!t) return; t.width = cv.width; t.height = cv.height; t.getContext('2d').drawImage(cv, 0, 0); } catch (e) {} });
   c.classList.add('pt612'); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
   const w = src.getBoundingClientRect().width; if (w > 0) c.style.width = Math.round(w) + 'px';
   return c;
  } catch (e) { fail('clone', e); return null; }
 }
 function iconSrc() { try { const I = D.querySelector('img.pt612ic'); return I ? I.src : ''; } catch (e) { return ''; } }
 function play(pid, toBox, left) {
  if (Wn.__rl_no642anim || gb()) return;
  try {
   const old = D.getElementById('pt642'); if (old) old.remove();
   const p = PPx(pid), nm = String(p && p.n || 'HE').toUpperCase();
   const el = D.createElement('div'); el.id = 'pt642'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'TRANSFER PORTAL USED');
   const ic = iconSrc();
   el.innerHTML = '<div class="st">' + (ic ? '<img class="pt pt612ic" alt="" src="' + esc(ic) + '">' : '') + '<div class="fl"></div><div class="cd"></div></div>' +
    '<div class="t">TRANSFER PORTAL</div><div class="s">' + esc(nm) + ' NOW PLAYS <b>' + (toBox ? 'BOX' : 'FIELD') + '</b></div>' +
    '<div class="n">PORTALS LEFT ' + (left | 0) + '</div><div class="k">TAP TO CLOSE</div>';
   const c = cardClone(pid); if (c) el.querySelector('.cd').appendChild(c); else el.querySelector('.cd').remove();
   const st = el.querySelector('.st');
   for (let i = 0; i < 22; i++) { const s = D.createElement('i'); s.className = 'sp'; const a = i / 22 * Math.PI * 2, d = 70 + (i * 37) % 60; s.style.setProperty('--x', Math.round(Math.cos(a) * d) + 'px'); s.style.setProperty('--y', Math.round(Math.sin(a) * d) + 'px'); s.style.animationDelay = (1.05 + (i % 5) * .04) + 's'; st.appendChild(s); }
   const t0 = Date.now();
   el.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); if (Date.now() - t0 > 600) el.remove(); });
   D.body.appendChild(el); L.anims++;
   try { if (typeof SFX !== 'undefined') { SFX.tap && SFX.tap(); setTimeout(() => { try { (SFX.whoosh || SFX.pass || SFX.tap) && (SFX.whoosh || SFX.pass || SFX.tap)(); } catch (e) {} }, 1050); } } catch (e) {}
   setTimeout(() => { try { if (el.isConnected) el.remove(); } catch (e) {} }, 9000);
  } catch (e) { fail('play', e); }
 }
 L.play = play;

 /* ---------- watch the portal state: animate + save check ---------- */
 let last = null;
 function lsState() { try { const o = JSON.parse(localStorage.getItem('rl_pt612') || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
 function resave(now) {
  if (Wn.__rl_no642save) return;
  try {
   const o = lsState();
   const ok = o && (o.n | 0) === now.n && JSON.stringify(Object.keys(o.c || {}).filter(k => o.c[k] === 1).sort()) === JSON.stringify(Object.keys(now.c).filter(k => now.c[k] === 1).sort());
   if (!ok) { localStorage.setItem('rl_pt612', JSON.stringify({ n: now.n, c: now.c })); L.resaves++; }
  } catch (e) { fail('resave', e); }
 }
 setInterval(() => {
  try {
   if (gb()) return;
   const s = st(); if (!s) return;
   if (last && s.n === last.n - 1) {
    const ch = Object.keys(Object.assign({}, s.c, last.c)).filter(k => (s.c[k] === 1) !== (last.c[k] === 1));
    if (ch.length === 1) {
     const pid = ch[0]; let toBox = false; try { toBox = !!P().effBox(pid); } catch (e) {}
     resave(s); setTimeout(() => resave(st() || s), 1000);
     play(pid, toBox, s.n);
    }
   }
   last = s;
  } catch (e) { fail('watch', e); }
 }, 150);
 // a YES that didn't go through says why
 D.addEventListener('click', ev => {
  try {
   const b = ev.target && ev.target.closest && ev.target.closest('#pt612dlg [data-pt="yes"]'); if (!b || gb()) return;
   const before = st(); if (!before) return;
   setTimeout(() => {
    try {
     const now = st(); if (!now || now.n !== before.n) return;
     L.refused++;
     const t = (() => { try { return D.querySelector('#pt612dlg') ? null : 'THE TRANSFER PORTAL DID NOT GO THROUGH - TRY AGAIN FROM HIS CARD'; } catch (e) { return null; } })();
     if (t && Wn.V17 && V17.toast) V17.toast(t, '#ff9a8a');
    } catch (e) {}
   }, 400);
  } catch (e) {}
 }, true);
})();
