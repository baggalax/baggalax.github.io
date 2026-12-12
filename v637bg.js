/* v637bg.js - BAGGA LAX 1.7: TROPHY CARD BACKGROUNDS. Kill switch: window.__rl_no637bg = true.
 * Ask (Charlie, Dec 4): HONOR MEDAL = the Veterans green card background; TURKEY BOWL = the Turkey Trotters card background;
 *  both faceoff trophies (FOA TOURNAMENT, I95 TOP 10) = platinum white.
 * How: V17.cardHtml (every item card: locker, shop, slot pages, reveals) gets the existing group class for that id
 *  (vc494 = Veterans, v494vcards; tk565 = Turkey Trotters, v565turkey) or the new x637pt (platinum). Only classes - no ids,
 *  storage keys or item data change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.BG637) return;
 const off = () => !!(Wn.__rl_no637bg || Wn.__rl_v124gb);
 const B = Wn.BG637 = { errs: [] };
 const CLS = { trophy_vets489: 'vc494', trophy_tbowl570: 'tk565', trophy_x636foa: 'x637pt', trophy_x637i95: 'x637pt' };
 B.CLS = CLS;
 const css = () => {
  if (D.getElementById('x637ptcss')) return;
  const st = D.createElement('style'); st.id = 'x637ptcss';
  const bg = 'linear-gradient(160deg,#ffffff 0%,#eef1f4 38%,#cfd5db 62%,#f7f9fb 100%)';
  st.textContent = '#panel .c17.x637pt,.c17.x637pt,#slot637 .c17.x637pt,#tr24 .cd.x637pt{border-color:#e7ebef!important;background:' + bg + '!important;box-shadow:0 0 0 2px #000,0 0 12px rgba(255,255,255,.55)!important;animation:none!important}' +
   '#panel .c17.x637pt .nm,#panel .c17.x637pt .n,#panel .c17.x637pt .rr,.c17.x637pt .nm,.c17.x637pt .n,.c17.x637pt .rr,.c17.x637pt .ct,#slot637 .c17.x637pt .nm,#slot637 .c17.x637pt .rr{color:#1d232a!important;text-shadow:0 1px 0 rgba(255,255,255,.7)!important}' +
   '#panel .c17.x637pt::after,.c17.x637pt::after{background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.8) 50%,transparent 60%)!important}' +
   '#panel .c17.x637pt .art,.c17.x637pt .art,#slot637 .c17.x637pt .art{background:radial-gradient(circle at 50% 40%,#2a3038,#0d1116 75%)!important;border-color:#b8c0c8!important;position:relative;z-index:1}' +
   '#panel .c17.x637pt::after,.c17.x637pt::after{z-index:0}#panel .c17.x637pt .nm,#panel .c17.x637pt .rr,.c17.x637pt .nm,.c17.x637pt .rr{position:relative;z-index:2}';
  D.head.appendChild(st);
 };
 function hook() {
  const V = Wn.V17; if (!V || typeof V.cardHtml !== 'function') return false; if (V.cardHtml.__x637) return true;
  const c0 = V.cardHtml;
  const c1 = function (id, o) {
   const h = c0.apply(this, arguments);
   try { if (!off() && h && CLS[id]) { css(); return h.replace('<div class="c17 ', '<div class="c17 ' + CLS[id] + ' '); } } catch (e) { if (B.errs.length < 8) B.errs.push(String(e)); }
   return h;
  };
  for (const k of Object.keys(c0)) { try { c1[k] = c0[k]; } catch (e) {} }
  c1.__x637 = 1; V.cardHtml = c1; return true;
 }
 // the locker room builds its cards inside items17 (not through V17.cardHtml): tag those as they appear (by data-v = item id)
 const tag = root => { if (off() || !root || !root.querySelectorAll) return; for (const el of root.querySelectorAll('.c17[data-v]')) { const c = CLS[el.getAttribute('data-v')]; if (c && !el.classList.contains(c)) { css(); el.classList.add(c); } } };
 try { const mo = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) tag(n.parentNode || n); }); const go = () => { if (D.body) { mo.observe(D.body, { childList: true, subtree: true }); tag(D.body); } else setTimeout(go, 200); }; go(); } catch (e) { B.errs.push(String(e)); }
 if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 80) clearInterval(iv); }, 250); }
})();
