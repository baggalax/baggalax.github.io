/* v631sweep.js - BAGGA LAX 1.6 B30 (Jonny QA sweep): tiny text fixes. Kill: window.__rl_no631sweep (read live).
 * 1) The Veterans Day popup (v489vets.js) hard-codes "LEAVING IN 2 DAYS" in its headline while its own body says
 *    "LEAVES IN 3D 23H". The headline now uses the real time from the body line. No storage, no net, no ids touched. */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__v631sweepOn) return; Wn.__v631sweepOn = 1;
 const LOG = Wn.SWEEP631 = { fixed: 0, err: 0 };
 function fix(root) {
  try {
   if (Wn.__rl_no631sweep) return;
   const bs = (root.querySelectorAll ? root.querySelectorAll('b') : []);
   for (const b of bs) {
    if (!/LEAVING IN 2 DAYS/.test(b.textContent)) continue;
    const box = b.parentNode, m = /LEAVES IN (\d+)D\s*(\d+)H/i.exec(box ? box.textContent : '');
    if (!m) continue;
    const d = +m[1], h = +m[2];
    b.textContent = b.textContent.replace(/LEAVING IN 2 DAYS/, d > 1 ? 'LEAVING IN ' + d + ' DAYS' : d === 1 ? 'LEAVING IN 1 DAY' : 'LEAVING IN ' + h + ' HOURS');
    LOG.fixed++;
   }
  } catch (e) { LOG.err++; }
 }
 try {
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) fix(n); }).observe(document.documentElement, { childList: true, subtree: true });
 } catch (e) { LOG.err++; }
})();
