/* v756claim.js - BAGGA LAX (Friday + Chucks, Dec 24): EVERY COLLECT POP-UP IN THE NEW LOOK.
 * Charlie (TestFlight, Dec 24): "This is the old pop up I need the new pop up for everything" (the ADVENT DOOR 24 collect
 * screen: plain box, text cut off, lobby buttons drawn through it).
 * The two collect screens the game uses - v419c #c419 (advent doors, weekly challenges, title cards / uniforms) and v27 #c27
 * (new cards, stadiums, gifts, starter packs) - get the same look as NEW IN THE YARD SALE: green frame + glow, slow light
 * rays, a YOU GOT IT! chip over a big title, each reward as a framed tile in its rarity colour, the text wrapping instead of
 * being cut, a bouncy COLLECT button. Only the look changes: the same elements, ids, buttons and taps (COLLECT still calls
 * the same claim code once). v419c now also shows #c419 on the main menu, so the canvas version is never seen.
 * Kill switch: window.__rl_no756 (old look; v419c goes back to the canvas pop-up on the menu). */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.CLAIM756) return;
 const off = () => !!(Wn.__rl_no756 || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, n: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v756claim', w, e); } catch (x) {} };
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const RARC = ['#9aa3ab', '#3d8bff', '#ffcc33'];
 const css = D.createElement('style');
 css.textContent =
  '#c419.p756,#c27.p756{z-index:9000!important;background:rgba(0,0,0,.8)!important;padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))!important;box-sizing:border-box}' +
  '.p756>.bx756{position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 30%,#1d4a2a 0,#0f1a22 62%)!important;border:3px solid #7dff7a!important;border-top:3px solid #7dff7a!important;box-shadow:0 0 0 2px #000,0 0 26px #7dff7a88,0 5px 0 #000!important;padding:10px 14px 12px!important;min-width:min(300px,92vw)!important;max-width:min(560px,94vw)!important;max-height:94vh!important;animation:p756in .38s cubic-bezier(.2,1.6,.4,1) both}' +
  '.p756 .rw756{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}.p756 .ry756{position:absolute;left:50%;top:42%;width:900px;height:900px;margin:-450px 0 0 -450px;background:repeating-conic-gradient(from 0deg,#7dff7a2a 0 9deg,transparent 9deg 22deg);animation:p756spin 14s linear infinite;-webkit-mask:radial-gradient(circle,#000 0,transparent 62%);mask:radial-gradient(circle,#000 0,transparent 62%)}' +
  '.p756 .bx756>*:not(.rw756){position:relative;z-index:1}' +
  '.p756 .h756{display:flex;flex-direction:column;align-items:center;gap:5px;margin:0 0 6px!important;line-height:1.1!important}.p756 .h756 .k756{background:#7dff7a;color:#0b1a20;font-size:11px;letter-spacing:1.5px;padding:3px 10px;box-shadow:0 2px 0 #000;text-shadow:none}' +
  '.p756 .h756 .t756{color:#fff;font-size:clamp(15px,4.2vh,22px);text-shadow:2px 2px 0 #000;letter-spacing:1px;max-width:100%;overflow-wrap:anywhere}.p756 .h756 img{image-rendering:pixelated;max-width:100%;height:auto}' +
  '.p756 .s756{color:#dfe9f0!important;font-size:10px!important;max-width:460px;margin:0 auto 6px!important;white-space:normal!important;overflow-wrap:anywhere}' +
  '.p756 .w756{display:flex;flex-wrap:wrap;justify-content:center;gap:7px 9px;margin:4px 0}' +
  '.p756 .t756c,.p756 .c27t{width:132px!important;padding:6px 5px 7px!important;background:linear-gradient(160deg,var(--rm,#1b2a36) 0,#0b1a20 75%)!important;border:2px solid var(--rc,#7dff7a)!important;box-shadow:0 0 0 2px #000,0 3px 0 #000!important;display:flex!important;flex-direction:column;align-items:center;gap:3px;box-sizing:border-box;animation:p756t .45s cubic-bezier(.2,1.5,.4,1) both}' +
  '.p756 .f756{width:108px;height:66px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,var(--rg,#7dff7a99) 0,#0b1a20 72%);border:2px solid var(--rc,#7dff7a);box-shadow:0 0 0 1px #000;margin:2px 0 3px;overflow:hidden}' +
  '.p756 .f756 img{width:60px!important;height:60px!important;object-fit:contain!important;image-rendering:pixelated;margin:0!important;filter:drop-shadow(0 2px 0 #000)}.p756 .f756 .g756{font-size:22px;color:var(--rc);text-shadow:2px 2px 0 #000}' +
  '.p756 .t756c>div:not(.f756),.p756 .c27t>div:not(.f756){color:#fff!important;font-size:10px!important;line-height:1.2!important;text-align:center;text-shadow:1px 1px 0 #000;overflow-wrap:anywhere;white-space:normal}.p756 .t756c .r756,.p756 .c27t>div:nth-child(3){color:var(--rc,#cfe)!important;font-size:8px!important}' +
  '.p756 .m756{color:#b9a8ff!important;font-size:10px!important;margin-top:4px}' +
  '.p756 #c419_ok,.p756 #c27_ok{background:#7dff7a!important;color:#0b1a20!important;border:2px solid #000!important;box-shadow:0 3px 0 #1f7a1d,0 4px 0 #000,inset 0 2px 0 rgba(255,255,255,.6)!important;font-size:14px!important;padding:8px 34px!important;margin:10px auto 0!important;animation:p756b 1.6s ease-in-out .6s infinite;transition:transform .08s}' +
  '.p756 #c419_ok:active,.p756 #c27_ok:active{transform:scale(.92,.88)!important;animation:none}' +
  '.p756 .c27s{max-height:52vh}' +
  '@keyframes p756in{0%{transform:scale(.55);opacity:0}100%{transform:scale(1);opacity:1}}@keyframes p756spin{to{transform:rotate(360deg)}}' +
  '@keyframes p756t{0%{transform:translateY(16px) scale(.7);opacity:0}100%{transform:none;opacity:1}}@keyframes p756b{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}' +
  '@media (max-height:420px){.p756 .t756c,.p756 .c27t{width:116px!important}.p756 .f756{width:96px;height:52px}.p756 .f756 img{width:46px!important;height:46px!important}.p756>.bx756{padding:8px 12px 10px!important}}' +
  '@media (prefers-reduced-motion:reduce){.p756 *,.p756>.bx756{animation:none!important}}';
 (D.head || D.documentElement).appendChild(css);
 const mixH = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
 const vars = rc => { rc = /^#[0-9a-f]{6}$/i.test(rc || '') ? rc : '#7dff7a'; return '--rc:' + rc + ';--rm:' + mixH(rc, '#0f1a22', .66) + ';--rg:' + rc + '99'; };
 const hex = c => { const m = /^rgb\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m ? '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('') : c; };
 function title(head) {
  const t = String(head || 'YOU GOT IT!').trim();
  let px = ''; try { if (Wn.CPREV600 && CPREV600.px) px = CPREV600.px(t.replace(/!$/, ''), 2.5, '#ffffff', '#000000'); } catch (e) {}
  return '<span class="k756">YOU GOT IT!</span>' + (px || '<span class="t756">' + esc(t) + '</span>');
 }
 function packOf(s) {   // "PRESENT PACK - OPEN IT FREE IN THE SHOP" -> its pack picture
  try { const P = Wn.V17 && V17.PACKS; if (!P || !V17.packUrl) return ''; const u = String(s || '').toUpperCase(); let best = '', bl = 0; for (const k in P) { const n = String(P[k] && P[k].n || '').toUpperCase(); if (n && u.indexOf(n) === 0 && n.length > bl) { best = k; bl = n.length; } } return best ? V17.packUrl(best) : ''; } catch (e) { return ''; }
 }
 function frame(img, glyph) { const f = D.createElement('div'); f.className = 'f756'; if (img) f.appendChild(img); else f.innerHTML = '<span class="g756">' + (glyph || '+') + '</span>'; return f; }
 function shell(d) {
  const box = d.firstElementChild; if (!box) return null; box.classList.add('bx756');
  box.insertAdjacentHTML('afterbegin', '<div class="rw756"><div class="ry756"></div></div>');
  const h = box.children[1]; if (h && !h.children.length) { const t = h.textContent; h.className = 'h756'; h.setAttribute('aria-label', t); h.removeAttribute('style'); h.innerHTML = title(t); }
  d.classList.add('p756'); return box;
 }
 // v419c #c419: head, txt, row (img + YOUR REWARD / l1 / l2 / ALREADY ADDED), MORE WAITING, button
 function do419(d) {
  const box = shell(d); if (!box) return;
  const kids = [...box.children].filter(e => !e.classList.contains('rw756') && !e.classList.contains('h756'));
  const btn = d.querySelector('#c419_ok'); let row = null;
  for (const e of kids) { if (e === btn) continue; if (e.querySelector && e.querySelector('div') && !row && /YOUR REWARD/.test(e.textContent)) row = e; else if (/MORE WAITING/.test(e.textContent)) e.classList.add('m756'); else if (!e.children.length) e.classList.add('s756'); }
  if (!row) return;
  const img = row.querySelector('img'), tx = [...row.querySelectorAll('div')].filter(e => !e.children.length), lines = tx.filter(e => !/^YOUR REWARD/.test(e.textContent));
  const l1 = lines[0] ? lines[0].textContent : '', rest = lines.slice(1);
  let col = lines[0] ? hex(lines[0].style.color) : '#7dff7a'; if (col === '#cfe' || col === '#ccffee') col = '#7dff7a';
  const t = D.createElement('div'); t.className = 't756c'; t.setAttribute('style', vars(col));
  let pic = img; if (!pic) { const u = packOf(rest.length ? rest[0].textContent : l1) || packOf(l1); if (u) { pic = D.createElement('img'); pic.src = u; pic.alt = ''; } }
  if (pic) pic.removeAttribute('style');
  t.appendChild(frame(pic, /DIME|CHINO/.test(l1) ? '+' : '★'));
  const n = D.createElement('div'); n.textContent = l1; t.appendChild(n);
  for (const r of rest) { const s = D.createElement('div'); s.className = 'r756'; s.textContent = r.textContent; t.appendChild(s); }
  const w = D.createElement('div'); w.className = 'w756'; w.appendChild(t); row.replaceWith(w);
 }
 // v27 #c27: head, sub, .c27s (group labels + rows of .c27t tiles), button
 function do27(d) {
  const box = shell(d); if (!box) return;
  [...box.children].forEach(e => { if (!e.classList.contains('h756') && !e.classList.contains('rw756') && !e.classList.contains('c27s') && e.id !== 'c27_ok' && !e.children.length) e.classList.add('s756'); });
  [...d.querySelectorAll('.c27t')].forEach((c, i) => {
   const col = hex(c.style.borderColor || '') || '#7dff7a'; c.setAttribute('style', vars(/^#[0-9a-f]{6}$/i.test(col) && col !== '#2c4452' ? col : '#7dff7a') + ';animation-delay:' + (.12 + i * .06).toFixed(2) + 's');
   const im = c.querySelector(':scope > img'); if (im) { im.removeAttribute('style'); c.insertBefore(frame(im), c.firstChild); } else c.insertBefore(frame(null, '★'), c.firstChild);
  });
  [...d.querySelectorAll('.c27s > div')].forEach(r => { if (r.querySelector('.c27t')) r.classList.add('w756'); });
 }
 function look() {
  if (off()) return;
  for (const [id, fn] of [['c419', do419], ['c27', do27]]) { const d = D.getElementById(id); if (d && !d.dataset.p756) { d.dataset.p756 = 1; try { fn(d); LOG.n++; } catch (e) { fail(id, e); } } }
 }
 const mo = new MutationObserver(look);
 const go = () => { try { mo.observe(D.body, { childList: true }); } catch (e) {} look(); };
 if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
 Wn.CLAIM756 = { LOG: LOG, look: look, on: () => !off() };
})();
