/* v623leg.js - BAGGA LAX 1.6 B23 (Friday): A LEGACY CARD SHOWS ONCE (LOCKER > CARDS / ALL)
 * Bug (Charlie, iPhone): JOHNNY TALLY (legacy, HOF NO.10) showed twice: in LEGACY (X1) and again under LEGENDARY, labelled
 *  LEGENDARY, and counted in LEGENDARY's OWNED.
 * Cause: he is a BOX player (box601) and his id sits in the save's card list (a box card grant). The box CARDS section
 *  (v601boxcard ownedBox) lists every box id in the card list with no legacy check (cards22's own ownedIds skips legacy),
 *  so he was drawn a 2nd time as a normal card and v605 sorted that tile into LEGENDARY.
 * Fix (kill window.__rl_no623leg, read live): the CARDS listing (V22.playersHtml, outermost) drops tiles of legacy players
 *  from every row that is not a LEGACY row and lowers that row's OWNED number. Listing only: the save, the card, the
 *  LEGACY row and every other card are unchanged.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.LEG623 || !Wn.V22 || typeof V22.playersHtml !== 'function') return;
 const L = Wn.LEG623 = { dropped: 0, err: [] };
 const off = () => !!Wn.__rl_no623leg;
 const isLeg = pid => { try { const p = typeof PP === 'function' ? PP(pid) : null; return !!(p && p.leg); } catch (e) { return false; } };
 function clean(h) {
  if (typeof h !== 'string' || h.indexOf('data-pid="LEG') < 0 && !/data-pid="[^"]+"/.test(h)) return h;
  const T = document.createElement('template'); T.innerHTML = h;
  let n = 0;
  for (const sec of T.content.querySelectorAll('.sec17')) {
   const hd = sec.querySelector('.sh17'); const name = hd ? hd.textContent.trim().toUpperCase() : '';
   if (/^LEGACY/.test(name)) continue;
   let k = 0;
   for (const el of sec.querySelectorAll('[data-pid]')) if (isLeg(el.getAttribute('data-pid'))) { el.remove(); k++; }
   if (k) { n += k; const sp = hd && hd.querySelector('span'); if (sp) sp.textContent = sp.textContent.replace(/^(\d+)/, m => String(Math.max(0, +m - k))); }
  }
  if (!n) return h;
  L.dropped += n;
  return T.innerHTML;
 }
 // outermost: other add-ons (v601boxcard via v612portal, v538) re-wrap playersHtml after load, so re-check for a while
 function ensure() {
  const f0 = V22.playersHtml; if (typeof f0 !== 'function' || f0.__l623) return;
  const f = function () { const h = f0.apply(this, arguments); try { return off() ? h : clean(h); } catch (e) { if (L.err.length < 8) L.err.push(String(e && e.message || e)); return h; } };
  Object.keys(f0).forEach(k => { try { f[k] = f0[k]; } catch (e) {} }); f.__l623 = true;
  V22.playersHtml = f;
 }
 ensure(); let n = 0; const iv = setInterval(() => { ensure(); if (++n > 40) clearInterval(iv); }, 500);
 L.ensure = ensure;
})();
