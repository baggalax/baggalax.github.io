/* v620shop.js - BAGGA LAX 1.6 B18 (Friday): YARD SALE - WINTER PASS TILE + TRANSFER PORTAL FEATURED PANEL
 * 1) WINTER PASS TILE (kill __rl_no620wp)
 *  Bug (Charlie, B17 list): the Winter Pass tile should look like the Game Pass tile. In the YARD SALE (v580 layout) its art box
 *   was empty (an empty dark circle): v580 only draws the yellow GAME / PASS block for pack_pass, and the winter tile (v602shop /
 *   v612xpk) has no <img> art for it to copy.
 *  Fix: the same block (same size, pixel letters WINTER / PASS) in icy colours (white to ice blue, snow dots), in every place
 *   the tile shows (PACKS grid, and the old list's .bp17 keeps v616fix's icy look).
 * 2) TRANSFER PORTAL FEATURED PANEL (kill __rl_no620pt)
 *  Ask: the Transfer Portal gets a featured panel in the shop, purple, like the CAREER MODE card. Was: a small tile at the
 *   bottom of ITEMS. Fix: the portal's own tile is marked as a featured card before v580 lays the shop out (same tile, same
 *   BUY button: pt612buy, same price), with a purple background + border. The ITEMS tile goes (it is the same item).
 * No ids, keys, prices or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.SHOP620) return;
 const L = Wn.SHOP620 = { wp: 0, pt: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const pxC = {};
 function px(s, cs, col) {   // = v580 px (pixel letters from the game FONT)
  s = String(s).toUpperCase(); cs = Math.round(cs * 2); const k = s + '|' + cs + col;
  if (!pxC[k]) {
   const c = D.createElement('canvas'); c.width = Math.max(1, (s.length * 4 - 1) * cs); c.height = 5 * cs;
   const x = c.getContext('2d'); x.fillStyle = col;
   for (let i = 0; i < s.length; i++) { const gl = FONT[s[i]] || FONT['?']; if (!gl) continue; for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (gl[r] && gl[r][q] === '#') x.fillRect((i * 4 + q) * cs, r * cs, cs, cs); }
   pxC[k] = '<img class="s6px" alt="' + s + '" src="' + c.toDataURL() + '" style="width:' + c.width / 2 + 'px;height:' + c.height / 2 + 'px">';
  }
  return pxC[k];
 }
 try { const st = D.createElement('style'); st.textContent =
  '#panel .s6pass.w620ice{background:radial-gradient(circle at 20% 22%,#fff 0 1px,transparent 2px),radial-gradient(circle at 72% 14%,#fff 0 1px,transparent 2px),radial-gradient(circle at 82% 70%,#fff 0 1px,transparent 2px),radial-gradient(circle at 30% 84%,#fff 0 1px,transparent 2px),linear-gradient(#f4fbff,#8fd3f0)}' +
  '#panel .s6hero.w620pt{--bd:#b06cff!important}'; D.head.appendChild(st); } catch (e) {}
 function wp() {
  if (Wn.__rl_no620wp) return;
  try {
   for (const t of D.querySelectorAll('#panel .u580root .s6pk')) {
    const ttl = t.querySelector('.s6pb > img.s6px'); if (!ttl || ttl.alt !== 'WINTER PASS') continue;
    const a = t.querySelector('.s6pa'); if (!a || a.querySelector('.w620ice')) continue;
    a.innerHTML = '<div class="s6pass w620ice">' + px('WINTER', 1.5, '#0b3a52') + px('PASS', 2, '#0b3a52') + '</div>'; L.wp++;
   }
  } catch (e) { fail('wp', e); }
 }
 function pt() {
  if (Wn.__rl_no620pt) return;
  try {
   const t = D.querySelector('#panel #pt612tile');
   if (t && !t.classList.contains('hw16') && !t.closest('.u580src')) { t.classList.add('hw16', 'w620pt'); t.style.background = 'linear-gradient(90deg,#2a0f4a,#5b1f9a 60%,#3a1468)'; t.dataset.lt600 = '#ffffff'; L.pt++; }
   for (const h of D.querySelectorAll('#panel .u580root .s6hero:not(.w620pt)')) { const i = h.querySelector('.s6ht img.s6px'); if (i && /TRANSFER PORTAL/.test(i.alt)) h.classList.add('w620pt'); }
   for (const th of D.querySelectorAll('#panel .u580root .s6th')) { const i = th.querySelector('.s6tht img.s6px'); if (i && /TRANSFER PORTAL/.test(i.alt)) th.style.setProperty('--bd', '#b06cff'); }
  } catch (e) { fail('pt', e); }
 }
 /* 3) ADVENT CALENDAR (kill __rl_no620adv)
  *  a) Door rewards come through the COLLECT screen (lobby) like the other rewards: the door's reward is granted at once as
  *     before (v610advent), the instant DOOR n toast is dropped and a COLLECT card (DOOR n + what it gave) is queued once per
  *     door (V17 chalClaim c22 card, same as title rewards; COLLECT only closes it, nothing is paid twice).
  *  b) Popup: the door number no longer touches the dimes amount (1 px more room), and the snow dots stay off the subtitle. */
 const offA = () => !!(Wn.__rl_no620adv || Wn.__rl_v124gb);
 try { const st = D.createElement('style'); st.textContent = '.adv610 .dr.op{gap:2px!important}.adv610 .dr.op b{line-height:8px;margin-bottom:1px}.adv610 .dr.op i{line-height:10px}.adv610 .st{background:#1b3a2a;padding:1px 5px;position:relative;z-index:1}'; D.head.appendChild(st); } catch (e) {}
 let seenA = -1;
 setInterval(() => {
  try {
   const A = Wn.ADV610; if (!A || !A.LOG || offA()) return;
   const O = A.LOG.opened || []; if (seenA < 0) { seenA = O.length; return; }
   if (O.length <= seenA) return;
   const ST = V17.ST(); if (!ST || !Array.isArray(ST.chalClaim)) { seenA = O.length; return; }
   let y = ''; try { y = A.cal().y; } catch (e) {}
   for (const [n, what] of O.slice(seenA)) {
    const id = 'c22|adv620|' + y + '|' + n;
    if (!ST.chalClaim.some(q => q.id === id)) ST.chalClaim.push({ id: id, k: 'c22', c22: 1, head: 'ADVENT DOOR ' + n + '!', txt: String(what || ''), pay: 0, item: null, pack: null, n: 0, r: [0, 0, 0], top: null, lines620: ['DOOR ' + n, String(what || '').slice(0, 34)] });
   }
   seenA = O.length; try { V17.save && V17.save(); } catch (e) {}
  } catch (e) { fail('adv', e); }
 }, 400);
 try { const T0 = V17.toast; if (typeof T0 === 'function') V17.toast = function (s) { if (!offA() && typeof s === 'string' && /^DOOR \d+: /.test(s)) return; return T0.apply(this, arguments); }; } catch (e) {}
 function hook() { const p = D.getElementById('panel'); if (!p) return false; try { new MutationObserver(() => { pt(); wp(); }).observe(p, { childList: true, subtree: true }); } catch (e) { return false; } return true; }
 if (!hook()) { let k = 0; const iv = setInterval(() => { if (hook() || ++k > 40) clearInterval(iv); }, 250); }
})();
