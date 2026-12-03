/* v631gfix11.js - BAGGA LAX 1.6 B30 (Friday): EDIT NAMES SHOWS BOX POSITIONS FOR BOX PLAYERS. Load after v631gfix10.js.
 * Bug (Charlie): EDIT NAMES listed box players with FIELD positions (A, M, LSM, SSDM ...), e.g. Gingerbreads "LSM Lebkuchen
 *  Hart", "FO Gum Drop"; box has no SSDM / LSM.
 * Cause: the names editor (names31b rows, the v572na N/A team rows) prints the raw position code; v629bxpos only renames
 *  positions on box screens (game, box lobby, box pickers), and EDIT NAMES is not one of them.
 * Fix (kill __rl_no631nmpos, read live): in EDIT NAMES (#ed31), a row of a BOX player (box601 card / roster player) shows
 *  the game's box short labels (v629bxpos SH: A = F, M = T, D / LSM / SSDM = D, FO, G). Display only: position codes,
 *  rosters, ratings, saves unchanged; field players (and field cards) keep their field labels.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.X631G11 || Wn.__rl_no631) return;
 const L = Wn.X631G11 = { n: 0, err: [] };
 const off = () => !!(Wn.__rl_no631nmpos || Wn.__rl_no631 || Wn.__rl_no629bxpos);
 const SH = () => (Wn.BXPOS629 && BXPOS629.SH) || { A: 'F', M: 'T', D: 'D', LSM: 'D', SSDM: 'D', FO: 'FO', G: 'G' };
 const boxP = pid => { try { const p = typeof PP === 'function' ? PP(pid) : null; return p && p.box601 ? p : null; } catch (e) { return null; } };
 function lab(span, p) {
  const s = SH()[p.pos]; if (!s || !span) return;
  const t = span.textContent, m = /^([A-Z]+)(\b.*)$/.exec(t);
  if (!m || m[1] !== p.pos || m[1] === s) return;
  span.textContent = s + m[2]; L.n++;
 }
 function fix(root) {
  if (off()) return;
  try {
   for (const b of root.querySelectorAll('[data-pid]')) { const p = boxP(b.getAttribute('data-pid')); if (p) lab(b.querySelector('.ps'), p); }
   for (const s of root.querySelectorAll('[data-na572save]')) { const p = boxP(s.getAttribute('data-na572save')), r = s.closest('div'); if (p && r) lab(r.querySelector('span'), p); }
   const e = root.querySelector('#ed31Edit'), sv = e && e.querySelector('[data-pid]');
   if (e && sv) { const p = boxP(sv.getAttribute('data-pid')); if (p) lab(e.querySelector('.st'), p); }
  } catch (e) { if (L.err.length < 10) L.err.push(String(e && e.message || e).slice(0, 160)); }
 }
 let q = false;
 const mo = new MutationObserver(() => { if (q) return; q = true; Promise.resolve().then(() => { q = false; const r = D.getElementById('ed31'); if (r) fix(r); }); });
 mo.observe(D.body || D.documentElement, { childList: true, subtree: true });
 L.fix = fix;
})();
