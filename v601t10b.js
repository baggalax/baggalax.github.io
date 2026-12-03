/* v601t10b.js - BAGGA LAX 1.6 B4: TOP 10 LOCKER BADGE quantity (locker CHEST tab showed "X99").
 * Bug: the badge's count was a fixed 99 (v600t10 put 99 in the inventory and its free count was 99).
 * Fix: the count = the size of your CARD TEAM roster (one badge per card-team player; all card teams counted once each
 *   player), and the free count = that minus the players already wearing it, so equipping stops at one per player.
 *   Ownership is unchanged: still owned forever once the server said your locker was top 10 (rl_t10own, set only from
 *   RK15.mine().top10lk - no test or debug path grants it; see the B4 report). If you own none, nothing changes.
 * No ids, storage keys or net messages change. Kill switch: window.__rl_no601t10b = true.
 */
(function () {
 'use strict';
 const Wn = window, ID = 'bdg15_top10';
 if (Wn.T10B601) return;
 const off = () => !!(Wn.__rl_no601t10b || Wn.__rl_no76t10);
 const LOG = { err: 0, lastErr: null, n: null };
 const lsg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
 const owned = () => !!lsg('rl_t10own', null);
 function roster() {
  const s = new Set();
  try { if (Wn.V33 && V33.all) for (const t of V33.all() || []) if (t && Array.isArray(t.ids)) t.ids.forEach(id => s.add(id)); } catch (e) {}
  try { if (typeof SZ_REG !== 'undefined') for (const k in SZ_REG) { const t = SZ_REG[k]; if (t && (t.ct33 || t.ct331) && Array.isArray(t.roster)) t.roster.forEach(id => s.add(id)); } } catch (e) {}
  return [...s];
 }
 const wearing = () => { const E = lsg('rl_t10eq', {}) || {}; const R = new Set(roster()); return Object.keys(E).filter(pid => E[pid] && R.has(pid)).length; };
 const total = () => roster().length;
 function inv() {
  try {
   if (off() || !owned() || !Wn.V17 || !V17.ST) return;
   const ST = V17.ST(); if (!ST || !ST.inv) return;
   const n = Math.max(1, total());
   LOG.n = n;
   if ((ST.inv[ID] | 0) !== n) { ST.inv[ID] = n; try { V17.save(); } catch (e) {} }
  } catch (e) { LOG.err++; LOG.lastErr = String(e && e.message || e); }
 }
 function wrapB() {
  const B = Wn.V35 && V35.b35; if (!B || !B.__t10 || B.__t10b) return !!(B && B.__t10b);
  const F0 = B.free;
  B.free = id => id === ID && !off() ? (owned() ? Math.max(0, total() - wearing()) : 0) : F0(id);
  B.__t10b = 1; return true;
 }
 let k = 0; const iv = setInterval(() => { const ok = wrapB(); if (ok) { inv(); clearInterval(iv); } else if (++k > 40) clearInterval(iv); }, 300);
 // v600t10's own 5 s inventory pass now asks T10B601.total() (one line there), so the two never fight
 Wn.T10B601 = { LOG, roster, total, wearing };
})();
