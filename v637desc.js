/* v637desc.js - BAGGA LAX 1.7: SHORT ITEM TEXT. Kill switch: window.__rl_no637desc = true (every original text comes back).
 * Ask (Charlie, Dec 4): "the only description on items and cards should be overall, team, stats, rarity, group (veterans,
 *  collab) and any special abilities. For items: rarity, group, stats, special abilities - anything of actual importance
 *  that's not just describing the look. Same for shop items and packs. No 'claws and black shirt'. Applies to anything in the
 *  game with descriptions."
 * How: every item's text (V17 items: gear, sticks, tape, cellys, crew, trophies, stadiums, uniforms, badges, packs) is cut
 *  down sentence by sentence when the game starts (and for items added later): a sentence stays only if it says what the
 *  item DOES or IS FOR (a stat, +N, %, a chance, breaking, injuries, who can wear it, how to get it, where it's from (its
 *  pack / pass / event = the group), how long it lasts, STYLE / LOOKS / COSMETIC ONLY). Sentences that only describe the
 *  look (colours, shapes, 'a blue stick', 'red suit, white beard') go, and so do the asides in brackets ('(door 25)').
 *  The original text is kept on the item (d0637) for the kill switch. No ids, prices, stats or storage keys change.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.DESC637) return;
 const off = () => !!(Wn.__rl_no637desc || Wn.__rl_v124gb);
 const DS = Wn.DESC637 = { errs: [], n: 0, changed: 0 };
 // a sentence that says what the item does / who can use it / where it's from / how long it lasts
 const KEEP = /(\+\s?\d|\d+\s?%|\bX\d|\bGRIP\b|BOOST|BREAK|INJUR|CHANCE|CONCUSS|FEWER|FASTER|QUICKER|BETTER|STRONGER|WEAKER|SLOWER|LOWERS|\bCUTS?\b|\bSAVES?\b|PENALT|\bONLY\b|\bPACKS?\b|\bPASS\b|ADVENT|THANKSGIVING|HALLOWEEN|VETERANS|CHRISTMAS|HOLIDAY|WINTER|\bWIN\b|\bWINS\b|\bWON\b|\bHOW\b|\bNEVER\b|FOREVER|\bLASTS?\b|OFFLINE|ONLINE|DURABILITY|UNBREAKABLE|\bSLOT\b|COORDINATOR|\bCOACH\b|TRAINER|\bSTATS?\b|\bOVR\b|OVERALL|RATING|LEGENDARY|\bRARE\b|\bCOMMON\b|COLLAB|\bSTYLE\b|\bLOOKS ONLY\b|COSMETIC|\bTROPHY\b|TOURNAMENT|CHAMPION|\bTITLE\b|\bRANKS?\b|\bTOP \d|\bEARN|\bUNLOCK|\bPLAY AS\b|\bQUICK MATCH\b|\bMODE\b|\bWEAR\b|\bEQUIP|\bROLL\b|\bSEASON\b|\bSPEED\b|\bACCURA|\bPOWER\b|\bSHOOT|\bPASSING\b|\bDEFENSE\b|\bCHECKS?\b|\bSLIDES?\b|\bFACEOFF|\bHEALTH\b|\bSTAMINA\b|\bENERGY\b|\bRECOVER|\bUNIFORM\b|\bCARD\b|\bLEGACY\b|\bTIER\b|#\d|\bCO\.$)/;
 // sentences that only describe the look, even with a keep word inside ('a gold glow around his whole body', 'blue head, red shaft')
 const LOOK = /^(A |AN |THE )?((BIG|SMALL|TINY|LITTLE|SHINY|BRIGHT|DARK|LIGHT|BABY|ICE|HOT|ARMY|SKY|NEON|SOFT|FUZZY|CURLY|POINTY|POINTED|CHROME|METALLIC|STRIPED|SPARKLY|GLOWING)\s)*((RED|BLUE|GREEN|BLACK|WHITE|GOLD|SILVER|PINK|PURPLE|ORANGE|YELLOW|NAVY|TEAL|LIME|BROWN|GRAY|GREY|CAMO|MAROON|CRIMSON|BRONZE|COPPER|TAN|ROYAL|SCARLET)[\s,+&/-]*)+\b/;
 function cleanOne(d) {
  if (!d || typeof d !== 'string') return d;
  if (d.indexOf('.') < 0 && d.length < 40) return d;   // a short label ('SAVE CHIRP') is already just the group / type
  let s = d.replace(/\s*\((DOOR|DAY|DOORS)[^)]*\)/gi, '');   // asides about where in a calendar / which day
  // uniforms: 'A BOX ALTERNATE UNIFORM: BLACK JERSEY, ORANGE GLOVES + TRIM, PURPLE HELMET.' -> 'A BOX ALTERNATE UNIFORM.'
  s = s.replace(/\b((?:A |AN |THE )?[A-Z0-9 \-]*?UNIFORM)\s*:\s*[^.]*\./g, '$1.');
  s = s.replace(/^STADIUM\s*:\s*[^.]*\.\s*/, 'STADIUM. ');
  const parts = s.split(/(?<=\.)\s+/).map(x => x.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
   const u = p.toUpperCase();
   const look = LOOK.test(u) && !/(\+\s?\d|\d+\s?%|BREAK|INJUR|CHANCE|GRIP|BOOST|\bONLY\b|\bWIN\b|\bWON\b|PACK|PASS)/.test(u);
   if (look) continue;
   if (KEEP.test(u)) { out.push(p); continue; }
  }
  let r = out.join(' ').replace(/\s+/g, ' ').trim();
  if (!r) r = '';
  return r;
 }
 DS.cleanOne = cleanOne;
 function run() {
  if (off()) return;
  const V = Wn.V17; if (!V || !V.BY) return;
  for (const k in V.BY) {
   const it = V.BY[k]; if (!it || typeof it !== 'object' || it.d637) continue;
   it.d637 = 1; DS.n++;
   if (typeof it.d === 'string' && it.d) { const c = cleanOne(it.d); if (c !== it.d) { it.d0637 = it.d; it.d = c; DS.changed++; } }
  }
  try { if (V.PACKS) for (const k in V.PACKS) { const p = V.PACKS[k]; if (!p || p.d637) continue; p.d637 = 1; for (const f of ['d', 'desc', 'sub']) if (typeof p[f] === 'string' && p[f]) { const c = cleanOne(p[f]); if (c !== p[f]) { p[f + '0637'] = p[f]; p[f] = c; } } } } catch (e) { DS.errs.push(String(e)); }
 }
 DS.run = run;
 DS.restore = () => { const V = Wn.V17; if (!V) return; for (const k in V.BY) { const it = V.BY[k]; if (it && it.d0637) it.d = it.d0637; } };
 setTimeout(run, 400); setInterval(() => { try { run(); } catch (e) { if (DS.errs.length < 8) DS.errs.push(String(e)); } }, 2000);
 setInterval(() => { try { if (Wn.__rl_no637desc) DS.restore(); } catch (e) {} }, 3000);
})();
