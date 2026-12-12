/* v644info.js - SHOP: SEE INSIDE ON EVERYTHING (Bagga Lax 1.6.2 / 1.7, Charlie Dec 10).
 * Ask: "I can't tell what some of these things are ... it needs to be the image of Jack Frost's card not a picture of him and
 *  it should say SEE INSIDE so I can see the card and what it does. Everything should have some sort of way of knowing what it
 *  does when you're inside. Also make sure for teams bought in shop it's clear you're not gonna get the exclusive uniforms."
 * What:
 *  - JACK FROST banner: his real crew card is the banner picture; SEE INSIDE = the card + what he does.
 *  - TRANSFER PORTAL, CAREER MODE, ADVENT CALENDAR banners: SEE INSIDE = what it does.
 *  - ALL PACKS: every pack gets SEE INSIDE = how many items, what kind, the odds of each slot (common / rare / legendary),
 *    or the list of what a bundle pack holds. Passes keep their own OPEN screen.
 *  - TEAMS: each team tile says NO EXCLUSIVE UNIS, and SEE INSIDE says what you get (the team) and that the exclusive
 *    uniforms only come in the team's own pack.
 * Only adds buttons + one popup (closes on tap outside / CLOSE). No ids, saves, prices or net messages change.
 * Kill: window.__rl_no644info (read live). */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.INFO644) return;
 const off = () => !!(Wn.__rl_no644info || Wn.__rl_v124gb);
 const L = Wn.INFO644 = { n: 0, err: [] };
 const fail = (w, e) => { if (L.err.length < 20) L.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const panel = D.getElementById('panel');
 if (!panel || !Wn.V17) return;
 const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 const px = (s, cs, col, sh) => { try { if (Wn.S643 && S643.px) return S643.px(s, cs, col, sh); } catch (e) {} return '<b>' + esc(s) + '</b>'; };
 const ST = () => { try { return V17.ST(); } catch (e) { return null; } };
 const inv = id => { const s = ST(); return s && s.inv ? (s.inv[id] | 0) : 0; };
 const JF = 'crew_oc_x641frost';

 /* ---------- style ---------- */
 const css = D.createElement('style'); css.id = 'v644info';
 css.textContent = [
  '#pop644{position:fixed;inset:0;z-index:2147481000;background:rgba(3,6,10,.78);display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));box-sizing:border-box}',
  '#pop644 .b{background:#0f1822;border:3px solid #ffcc33;box-shadow:0 0 0 3px #000,0 8px 0 #000;max-width:560px;width:100%;max-height:100%;display:flex;flex-direction:column;box-sizing:border-box;font-family:inherit;color:#e8f4f8}',
  '#pop644 .h{display:flex;align-items:center;gap:10px;padding:8px 10px;background:#4a1fa0;border-bottom:3px solid #000}',
  '#pop644 .h .t{flex:1 1 auto;min-width:0}',
  '#pop644 .x{font:inherit;background:#cfd8dc;border:2px solid #000;box-shadow:0 3px 0 #000;padding:5px 9px;cursor:pointer}',
  '#pop644 .c{display:flex;gap:12px;padding:10px 12px 12px;overflow:auto;-webkit-overflow-scrolling:touch;align-items:flex-start}',
  '#pop644 .art{flex:0 0 auto;width:96px;display:flex;justify-content:center}',
  '#pop644 .art img.big{width:84px;height:84px;image-rendering:pixelated;object-fit:contain;background:#0a1016;border:2px solid #000}',
  '#pop644 .art .c17{width:96px;margin:0}',
  '#pop644 .tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:6px;font-size:11px;line-height:1.35;letter-spacing:.5px}',
  '#pop644 .ln{display:flex;gap:6px;align-items:baseline}#pop644 .ln i{font-style:normal;color:#ffcc33;flex:0 0 auto}',
  '#pop644 .no{color:#ff8a7a}#pop644 .ok{color:#7dff9a}',
  '#pop644 .od{display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:2px 8px;font-size:10px;background:#0a1016;padding:6px 8px;border:2px solid #000}',
  '#pop644 .od b{color:#9fb4c0;font-weight:normal}#pop644 .od .r0{color:#c9d6d9}#pop644 .od .r1{color:#6fc3ff}#pop644 .od .r2{color:#ffcc33}',
  '#pop644 .its{display:flex;flex-wrap:wrap;gap:6px}#pop644 .its div{width:70px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:8px;text-align:center}',
  '#pop644 .its img{width:40px;height:40px;image-rendering:pixelated;background:#0a1016;border:2px solid #000}',
  '#panel .s644see{margin-top:4px}',
  '#panel .s6pk .s644see,#panel .s6i .s644see{font:inherit;display:block;margin:5px auto 0;padding:3px 7px;background:#16222b;border:2px solid #000;box-shadow:0 2px 0 #000;cursor:pointer}',
  '#panel .s643t .s644see{font:inherit;padding:3px 7px;background:#16222b;border:2px solid #000;box-shadow:0 2px 0 #000;cursor:pointer}',
  '#panel .s643t .s644nu{display:block;line-height:0}',
  '#panel .s6i:has(> .s6pv600.s6ghost) .s6buyw .s6pv600{display:none}',
  '#panel .s644sg{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))!important}',
  '#panel .s644sg .s6i{display:flex!important;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px 10px}',
  '#panel .s644sg .s6i>img{width:52px!important;height:52px!important;flex:0 0 auto;image-rendering:pixelated}',
  '#panel .s644sg .s6ix{flex:1 1 110px;min-width:0;display:flex;flex-direction:column;gap:3px}',
  '#panel .s644sg .s6buyw{flex:1 1 100%;display:flex!important;flex-direction:row!important;gap:8px;justify-content:flex-end;align-items:center}',
  '#panel .s644sg .s6i>.s6ghost{margin:0 0 0 auto}',
  '#panel .s6frame:has(.jf644){position:relative}',
  '#panel .s6frame .jf644{position:absolute;inset:12%;display:flex;align-items:center;justify-content:center}',
  '#panel .s6frame .jf644 .c17{margin:0;pointer-events:none;flex:0 0 auto}'
 ].join('');
 (D.head || D.documentElement).appendChild(css);

 /* ---------- the popup ---------- */
 function show(title, art, body) {
  close();
  const m = D.createElement('div'); m.id = 'pop644';
  try { m.style.fontFamily = getComputedStyle(panel).fontFamily; } catch (e) {}
  m.innerHTML = '<div class="b" role="dialog" aria-label="' + esc(title) + '"><div class="h"><div class="t">' + px(title, 2.5, '#ffcc33', '#000') + '</div><button type="button" class="x" data-x644="1">' + px('CLOSE', 1.5, '#0b1a20') + '</button></div>' +
   '<div class="c">' + (art ? '<div class="art">' + art + '</div>' : '') + '<div class="tx">' + body + '</div></div></div>';
  m.addEventListener('click', ev => { if (ev.target === m || ev.target.closest('[data-x644]')) { ev.stopPropagation(); close(); } });
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => m.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  D.body.appendChild(m); L.n++;
 }
 function close() { const o = D.getElementById('pop644'); if (o) o.remove(); }
 L.close = close;
 const ln = (k, v, cls) => '<div class="ln' + (cls ? ' ' + cls : '') + '">' + (k ? '<i>' + esc(k) + '</i>' : '') + '<span>' + esc(v) + '</span></div>';
 const icon = id => { try { return V17.iconUrl(id); } catch (e) { return ''; } };
 const rarTxt = it => { const r = it && (it.leg20 ? 2 : it.rar | 0); return r >= 2 ? 'LEGENDARY' : r === 1 ? 'RARE' : 'COMMON'; };

 /* ---------- what each thing is ---------- */
 const KIND = { tape: 'TAPE', chirp: 'CHIRPS (TRASH TALK)', gear: 'HELMETS + VISORS', crew: 'CREW CARDS (TEAM BOOSTS)', stick: 'STICKS + FACEOFF HEADS',
  unip: 'PRO TEAM UNIFORMS', unic: 'COLLEGE UNIFORMS', uniw: 'WORLD TEAM UNIFORMS' };
 function packKind(k, P) {
  if (P.cat && KIND[P.cat]) return KIND[P.cat];
  if (/^pc38|^cu38/.test(k)) return k === 'cu38' ? 'CUSTOM PLAYER CARDS' : 'PLAYER CARDS (NEW PLAYERS)';
  if (/^bx[pl]601/.test(k)) return 'BOX PLAYER CARDS';
  return 'ITEMS - EVERY KIND (STICKS, GEAR, UNIFORMS, CELLYS ...)';
 }
 function odds(P) {
  const sl = (P.slots || []).filter(s => Array.isArray(s));
  if (!sl.length) return '';
  const rows = []; let i = 0;
  while (i < sl.length) { let j = i; while (j + 1 < sl.length && sl[j + 1].join() === sl[i].join()) j++; rows.push([i, j, sl[i]]); i = j + 1; }
  const pc = v => (Math.round(v * 10) / 10) + '%';
  return '<div class="od"><b>SLOT</b><b>COMMON</b><b>RARE</b><b>LEGEND</b>' + rows.map(([a, b, s]) => '<span>' + (a === b ? (a + 1) : (a + 1) + '-' + (b + 1)) + '</span><span class="r0">' + pc(s[0]) + '</span><span class="r1">' + pc(s[1]) + '</span><span class="r2">' + pc(s[2]) + '</span>').join('') + '</div>';
 }
 function itemsRow(ids) {
  ids = ids.filter(id => V17.BY[id]);
  if (!ids.length) return '';
  return '<div class="its">' + ids.map(id => { const it = V17.BY[id]; return '<div><img alt="" src="' + icon(id) + '"><span>' + esc(it.n) + '</span><span class="r' + (rarTxt(it) === 'LEGENDARY' ? 2 : rarTxt(it) === 'RARE' ? 1 : 0) + '">' + rarTxt(it) + '</span></div>'; }).join('') + '</div>';
 }
 function seePack(k, artSrc) {
  const P = V17.PACKS && V17.PACKS[k]; if (!P) return;
  let body = '';
  if (P.bundle) {
   body += ln('YOU GET', P.bundle.length + ' THINGS') + itemsRow(P.bundle);
  } else {
   const n = (P.slots || []).length;
   body += ln('YOU GET', n + ' ' + (P.v38 && !P.x610 ? 'CARDS' : 'ITEMS'));
   body += ln('KIND', P.d && P.x610 ? P.d : packKind(k, P));
   body += ln('ODDS', 'EACH SLOT:') + odds(P);
  }
  body += ln('PRICE', (P.cost | 0) + ' DIMES');
  show(P.n, artSrc ? '<img class="big" alt="" src="' + artSrc + '">' : '', body);
 }
 function seeFrost() {
  const it = V17.BY[JF]; if (!it) return;
  show('JACK FROST', V17.cardHtml(JF, {}),
   ln('CARD', 'RARE CREW - OFFENSIVE COORDINATOR') + ln('BOOST', 'SHOOTING + PASSING') + ln('SPECIAL', 'SLOW-MO RUNS SLOWER (MORE TIME TO AIM)') +
   ln('USE', 'LOCKER ROOM > CREW: PUT HIM IN THE OC SLOT') + (inv(JF) ? ln('', 'YOU OWN HIM', 'ok') : ''));
 }
 function seePortal(src) {
  let n = 0; try { n = Wn.PT612 && PT612.count ? PT612.count() : (LS.get('pt612', null) || {}).n | 0; } catch (e) {}
  show('TRANSFER PORTAL', src ? '<img class="big" alt="" src="' + src + '">' : '',
   ln('WHAT', 'SWITCHES ONE PLAYER CARD BETWEEN FIELD AND BOX') + ln('USE', 'TAP A PLAYER CARD > USE TRANSFER PORTAL') +
   ln('FIELD > BOX', 'HE PLAYS BOX + CAN WEAR BOX GEAR') + ln('BOX > FIELD', 'HE PLAYS FIELD, +6 STICK, +6 FINISH') +
   ln('BACK', 'SWITCHING HIM BACK USES ANOTHER PORTAL') + (n ? ln('YOU HAVE', String(n), 'ok') : ''));
 }
 function seeCareer(src) {
  show('CAREER MODE', src ? '<img class="big" alt="" src="' + src + '">' : '',
   ln('WHAT', '1 TICKET = 1 CAREER') + ln('PLAY', 'CREATE ONE PLAYER: HIGH SCHOOL > COLLEGE > DRAFT > PRO > WORLD GAMES') +
   ln('END', 'HIS CAREER CARD GOES IN YOUR LOCKER'));
 }
 function seeAdvent(src) {
  show('ADVENT CALENDAR', src ? '<img class="big" alt="" src="' + src + '">' : '',
   ln('WHAT', '25 DOORS - 1 PICK A DAY, DEC 1-25 (MISSED DAYS STACK)') + ln('DOORS 1-24', 'DIMES, STOCKING + PRESENT PACKS, HOLIDAY ITEMS, ELF SHOES') +
   ln('DOOR 25', 'SANTA - LEGENDARY CREW (FEWER PENALTIES)'));
 }
 const TEAM_PACK = { TKT: 'TURKEY TROTTERS PACK' };
 function seeTeam(id, src) {
  let t = null; try { t = (S643.teamList() || []).find(x => x.id === id); } catch (e) {}
  const tm = (t && t.tm) || (typeof T === 'function' ? T(id) : null) || { name: id };
  const vet = t && /VETERANS/.test(t.sub || '');
  const where = TEAM_PACK[id] || (vet ? 'VETERANS DAY HONOR PACK' : 'TEAM\'S OWN EVENT PACK');
  show(tm.name, src ? '<img class="big" alt="" src="' + src + '">' : '',
   ln('YOU GET', 'THE TEAM - PLAY WITH IT IN YOUR GAME MODES') + (t ? ln('PRICE', t.cost + ' DIMES') : '') +
   ln('NOT INCLUDED', 'THE EXCLUSIVE UNIFORMS', 'no') + ln('', 'THEY ONLY COME IN THE ' + where, 'no') +
   (t && t.own && t.own() ? ln('', 'YOU OWN THIS TEAM', 'ok') : ''));
 }

 /* ---------- buttons ---------- */
 const SEE = () => px('SEE INSIDE', 2, '#ffffff');
 function heroBtn(h, key) {
  if (h.querySelector('[data-i644]') || h.querySelector('[data-a="x631see"]')) return;
  const hr = h.querySelector('.s6hr'); if (!hr) return;
  const b = D.createElement('button'); b.type = 'button'; b.className = 's6ghost s644see'; b.dataset.i644 = key; b.setAttribute('aria-label', 'SEE INSIDE'); b.innerHTML = SEE();
  hr.appendChild(b);
 }
 // the card fits inside the banner's picture frame (its own 60:84 shape, as big as the frame allows)
 function fitJf(h) {
  try {
   const w = h.querySelector('.jf644'), c = w && w.querySelector('.c17'); if (!c) return;
   const r = w.getBoundingClientRect(); if (!r.width || !r.height) return;
   const cw = Math.floor(Math.min(r.width, r.height * 60 / 84));
   if (c.style.width !== cw + 'px') c.style.width = cw + 'px';
  } catch (e) { fail('fit', e); }
 }
 Wn.addEventListener('resize', () => { try { panel.querySelectorAll('.jf644').forEach(w => fitJf(w.closest('.s6hero') || w.parentNode)); } catch (e) {} });
 function pass() {
  if (off()) return;
  const root = panel.querySelector('.u580root'); if (!root) return;
  // banners
  root.querySelectorAll('.s6hero').forEach(h => {
   try {
    if (h.closest('#pop643')) return;
    const a = [...h.querySelectorAll('button[data-a]')].map(b => b.dataset.a + ':' + (b.dataset.v || ''));
    const has = re => a.some(x => re.test(x));
    if (has(/^jf641buy:/) || h.querySelector('[aria-label*="JACK FROST"]')) {
     const fr = h.querySelector('.s6frame');
     if (fr && !fr.querySelector('.jf644') && V17.BY[JF] && !Wn.__rl_no644jfcard) { const im = fr.querySelector('img.s6ha'); if (im) im.style.display = 'none'; const w = D.createElement('div'); w.className = 'jf644'; w.innerHTML = V17.cardHtml(JF, {}); fr.appendChild(w); }
     fitJf(h);
     heroBtn(h, 'jf');
    } else if (has(/^pt612buy:/)) heroBtn(h, 'portal');
    else if (has(/^v479buy:/)) heroBtn(h, 'career');
    else if (has(/^x631adv:|^adv612:/)) heroBtn(h, 'advent');
   } catch (e) { fail('hero', e); }
  });
  // ALL PACKS
  root.querySelectorAll('#pop643 .s6pk, #pop643 .s6i').forEach(el => {
   try {
    if (el.querySelector('[data-i644]')) return;
    const b = el.querySelector('button[data-a="v17buy"]'); if (!b) return;
    const k = b.dataset.v; if (!V17.PACKS || !V17.PACKS[k]) return;
    if (el.querySelector('[data-a="x631see"],[data-a*="prev"],[data-a*="prv"]')) return;
    const s = D.createElement('button'); s.type = 'button'; s.className = 's644see'; s.dataset.i644 = 'pk:' + k; s.setAttribute('aria-label', 'SEE INSIDE'); s.innerHTML = px('SEE INSIDE', 1.5, '#ffffff');
    const w = b.closest('.s6buyw') || b.parentNode; w.parentNode.insertBefore(s, w.nextSibling);
   } catch (e) { fail('pk', e); }
  });
  // TEAMS
  root.querySelectorAll('.s643t[data-t643]').forEach(el => {
   try {
    if (el.querySelector('[data-i644]')) return;
    const id = el.dataset.t643;
    const nu = D.createElement('span'); nu.className = 's644nu'; nu.innerHTML = px('NO EXCLUSIVE UNIS', 1.5, '#ff8a7a');
    const s = D.createElement('button'); s.type = 'button'; s.className = 's644see'; s.dataset.i644 = 'tm:' + id; s.setAttribute('aria-label', 'SEE INSIDE'); s.innerHTML = px('SEE INSIDE', 1.5, '#ffffff');
    const last = el.querySelector('button, .s643own'); if (last) { el.insertBefore(nu, last); } else el.appendChild(nu);
    el.appendChild(s);
   } catch (e) { fail('tm', e); }
  });
 }
 L.pass = pass;
 panel.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-i644]'); if (!b || off()) return;
  ev.preventDefault(); ev.stopPropagation();
  try { SFX && SFX.tap && SFX.tap(); } catch (e) {}
  const k = b.dataset.i644, host = b.closest('.s6hero, .s6pk, .s6i, .s643t');
  const src = (() => { const im = host && host.querySelector('img.s6ha, .s6pa img, img.s643lg, :scope > img'); return im ? im.getAttribute('src') : ''; })();
  try {
   if (k === 'jf') seeFrost();
   else if (k === 'portal') seePortal(src);
   else if (k === 'career') seeCareer(src);
   else if (k === 'advent') seeAdvent(src);
   else if (/^pk:/.test(k)) seePack(k.slice(3), src);
   else if (/^tm:/.test(k)) seeTeam(k.slice(3), src);
  } catch (e) { fail('see ' + k, e); }
 }, true);
 let q = 0;
 new MutationObserver(() => { if (q) return; q = 1; Promise.resolve().then(() => { q = 0; try { pass(); } catch (e) { fail('pass', e); } }); }).observe(panel, { childList: true, subtree: true });
 // leaving the shop closes the popup
 setInterval(() => { try { if (D.getElementById('pop644') && typeof screen !== 'undefined' && screen !== 'shop17') close(); } catch (e) {} }, 500);
})();
