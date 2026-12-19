/* v659na.js - BAGGA LAX 1.6.2 / 1.7 HOTFIX (Friday): N/A BOX TEAMS SHOW THEIR OWN LOGO AND THEIR FULL NAME.
 * Bug (Charlie, live 1.6.2, PICK YOUR TEAM - BOX SEASON): the Gingerbreads and the Santa Fe Elves showed the generic Utah
 *  "U / UTA" shield, and their names were cut off at both edges.
 * Cause: v631gfix8 adds the N/A tiles with badgeUrl(T(id)). On that screen the N/A teams are not registered in GH_REG yet
 *  (v631xmas registers them only in a box game / box season / locker), so T(id) falls back to TEAMS[0] = UTAH and its shield
 *  is drawn. The tile's name <span> has no .n35 class, so a long name overflows the 86 px tile and is clipped both sides.
 * Fix (kill window.__rl_no659na, read live): the box-season tiles of N/A teams get the real team object's badge
 *  (X631.TM[id] -> v631art gingerbread / elf shield, cached per team id) and every box-season tile name fits: it wraps to
 *  two lines and shrinks for long names instead of being clipped. Other lists already draw them once registered.
 * No ids, storage keys or net messages change. Telemetry: NA659 { fixed, err }.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.NA659) return;
 const L = Wn.NA659 = { fixed: 0, err: [] };
 const off = () => !!(Wn.__rl_no659na || Wn.__rl_v124gb);
 const fail = (w, e) => { if (L.err.length < 8) L.err.push(w + ': ' + String(e && e.message || e)); };
 const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
 function realTeam(id) {
  try { if (Wn.X631 && X631.TM && X631.TM[id]) return X631.TM[id]; } catch (e) {}
  try { if (typeof GH_REG !== 'undefined' && GH_REG[id]) return GH_REG[id]; } catch (e) {}
  return null;
 }
 function logo(id) { const t = realTeam(id); if (!t || typeof badgeUrl !== 'function') return ''; try { return badgeUrl(t); } catch (e) { fail('logo', e); return ''; } }
 L.logo = logo;
 function css() {
  if (document.getElementById('na659css')) return;
  const st = document.createElement('style'); st.id = 'na659css';
  st.textContent = 'html:not(.na659off) .bx630 button.pt35 .n35,html:not(.na659off) .bx630 button.pt35 .n659{display:block;width:100%;white-space:normal;overflow:hidden;text-overflow:clip;overflow-wrap:anywhere;line-height:1.1;text-align:center;pointer-events:none;max-height:2.3em}' +
   'html:not(.na659off) .bx630 button.pt35 .n659l{font-size:8px}html:not(.na659off) .bx630 button.pt35 .n659xl{font-size:7px}';
  document.head.appendChild(st);
 }
 const sizeCls = n => n.length > 22 ? ' n659l n659xl' : n.length > 13 ? ' n659l' : '';
 function fix(h) {
  // N/A tiles: real logo + fitted name
  h = h.replace(/<button type="button" data-a="bxss622" data-v="me631:([A-Za-z0-9_~-]+)"([^>]*)>(<img alt="" src="[^"]*">)?<span>([^<]*)<\/span><\/button>/g, (m, id, attrs, img, name) => {
   const src = logo(id); L.fixed++;
   return '<button type="button" data-a="bxss622" data-v="me631:' + id + '"' + attrs + '>' + (src ? '<img alt="" src="' + esc(src) + '">' : (img || '')) + '<span class="n659' + sizeCls(name) + '">' + name + '</span></button>';
  });
  // every other box tile: long names shrink / wrap instead of an ellipsis cut
  h = h.replace(/<span class="n35">([^<]*)<\/span>/g, (m, name) => '<span class="n35' + sizeCls(name) + '">' + name + '</span>');
  return h;
 }
 function hook() {
  if (typeof PANEL_RENDER === 'undefined' || typeof PANEL_RENDER.bxss622 !== 'function') return false;
  if (PANEL_RENDER.bxss622.__n659) return true;
  const R0 = PANEL_RENDER.bxss622;
  const R = function () {
   const h = R0.apply(this, arguments);
   try { document.documentElement.classList.toggle('na659off', off()); if (off() || typeof h !== 'string') return h; css(); return fix(h); } catch (e) { fail('render', e); return h; }
  };
  R.__n659 = 1; PANEL_RENDER.bxss622 = R;
  return true;
 }
 if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 40) clearInterval(iv); }, 250); }
})();
