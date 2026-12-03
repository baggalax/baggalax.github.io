/* v605sec.js - BAGGA LAX 1.6 B8 (Friday): LOCKER ROOM card section order + tab-switch ghost card.
 * 1) Order (Charlie): ALL and CARDS now read LEGACY, CREW, FIELD (hint, career, legendary/rare/common), BOX.
 *    Cause: cards22 playersHtml builds LEGACY inside the rarity list and crew cards are mixed into each rarity row;
 *    v601boxcard then wraps everything in FIELD ... BOX. Fix: after the panel renders (MutationObserver microtask,
 *    before paint), LEGACY moves above FIELD, the crew cards move into one CREW section between LEGACY and FIELD, and
 *    each row's "N OWNED" count drops the crew it gave away. The "TAP A PLAYER CARD = EQUIP HIM" hint stays under FIELD.
 *    Same nodes are moved (ids, data-*, taps unchanged).
 * 2) Ghost card (Charlie): a card stayed floating over the header for ~1 s after a locker tab switch.
 *    Cause (most likely): the scroller was still in iOS momentum scroll when the tab rebuilt the panel, and the stale
 *    layer kept painting (with the slow B7 card upgrade it was even the old design). Fix: on a tab tap the scroller's
 *    momentum is stopped (on the tap's click) and it jumps to the top; pressed/hover classes are cleared.
 * Kill switch: window.__rl_no605sec */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl605s) return;
 Wn.__rl605s = 1;
 const off = () => !!Wn.__rl_no605sec || !!Wn.__rl_v124gb;
 const LOG = Wn.SEC605 = { n: 0, errs: [] };
 const txt = e => (e && e.textContent || '').trim();
 const head = (sec, re) => { const h = sec && sec.querySelector(':scope > .sh17'); return !!h && re.test(txt(h)); };
 function order() {
  const p = document.getElementById('panel');
  if (!p) return;
  const field = [...p.querySelectorAll('.sec17.bc601')].find(s => head(s, /^FIELD$/));
  if (!field || field.__s605) return;
  const box = field.parentNode;
  field.__s605 = 1;
  try {
   const kids = [...box.children], fi = kids.indexOf(field);
   const bi = kids.findIndex((s, i) => i > fi && s.classList.contains('bc601') && head(s, /^BOX$/));
   const zone = kids.slice(fi + 1, bi < 0 ? kids.length : bi);
   const leg = zone.find(s => s.classList.contains('row22') && head(s, /^LEGACY\b/));
   // crew cards out of every field row (legacy + rarities) into one CREW section
   const crew = [];
   for (const s of zone) {
    if (!s.classList || !s.classList.contains('row22')) continue;
    const cs = [...s.querySelectorAll(':scope > .grid17 > .c17.crew, :scope > .grid17 > .crew34')];
    if (!cs.length) continue;
    const own = cs.filter(c => c.classList.contains('c17') && !c.classList.contains('lk')).length;
    const sp = s.querySelector(':scope > .sh17 > span');
    if (sp && own) sp.textContent = sp.textContent.replace(/^(\d+)(?= OWNED)/, n => String(Math.max(0, +n - own)));
    crew.push(...cs);
   }
   let cs = null;
   if (crew.length) {
    cs = document.createElement('div');
    cs.className = 'sec17 row22 crew605';
    const own = crew.filter(c => c.classList.contains('c17') && !c.classList.contains('lk')).length;
    cs.innerHTML = '<div class="sh17" style="color:#d9a520">CREW <span>' + own + ' OWNED</span></div><div class="grid17"></div>';
    const g = cs.querySelector('.grid17');
    crew.sort((a, b) => (+((/\br([0-2])\b/.exec(b.className) || [])[1] || 0)) - (+((/\br([0-2])\b/.exec(a.className) || [])[1] || 0)));
    for (const c of crew) g.appendChild(c);
   }
   if (leg) box.insertBefore(leg, field);
   // 1.6 B12 (Charlie: "crew cards ... the last ones to show up"): order LEGACY, FIELD, BOX, CREW - the CREW section goes
   // after the BOX section (or last when there is no BOX section). Same nodes. Kill: __rl_no612crewlast (B8 order)
   if (cs) { if (Wn.__rl_no612crewlast) box.insertBefore(cs, field); else { const bs = bi >= 0 ? kids[bi] : null; let n = bs && bs.parentNode === box ? bs.nextSibling : null; while (n && n.classList && n.classList.contains('row22')) n = n.nextSibling; box.insertBefore(cs, bs ? n : null); } }
   LOG.n++;
   LOG.last = [...box.querySelectorAll(':scope > .sec17 > .sh17')].map(h => txt(h).split(' ')[0]).slice(0, 10).join(',');
  } catch (e) { LOG.errs.push(String(e && e.message || e)); }
 }
 function stopScroll(btn) {
  try {
   const p = document.getElementById('panel'); if (!p) return;
   for (const s of p.querySelectorAll('.scroll, [class*="scroll"]')) {
    // 1.6 B8 v607 (Friday): the overflow toggle relaid the whole old list twice (~270 ms with 2,800 tiles at 4x CPU). With no
    // scroll in the last 700 ms there is no momentum to stop: only the jump to the top is kept. Kill: window.__rl_no607stop
    if (!Wn.__rl_no607stop && !(performance.now() - (LOG.lastScroll || -1e9) < 700)) { if (s.__st607) { s.scrollTop = 0; s.__st607 = 0; } continue; }   // position as of its last scroll event (no layout read)
    if (s.scrollHeight <= s.clientHeight) continue;
    const o = s.style.overflowY; s.style.overflowY = 'hidden'; s.scrollTop = 0; void s.offsetHeight; s.style.overflowY = o;
   }
   for (const e of p.querySelectorAll('.h17')) e.classList.remove('h17');
   LOG.stop = (LOG.stop || 0) + 1;
  } catch (e) { LOG.errs.push('stop ' + e.message); }
 }
 function boot() {
  if (!document.body) { setTimeout(boot, 200); return; }
  try { new MutationObserver(() => { if (!off()) order(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener('scroll', e => { const t = e.target; if (t && t.nodeType === 1 && t.closest && t.closest('#panel')) { LOG.lastScroll = performance.now(); t.__st607 = t.scrollTop; } }, { capture: true, passive: true });
  document.addEventListener('click', e => {
   if (off()) return;
   const b = e.target && e.target.closest && e.target.closest('#panel [data-a="v17sec"], #panel [data-a="v29myt"], #panel [data-a^="v477"]');
   if (b) stopScroll(b);
  }, true);
 }
 boot();
})();
