/* v605uicard.js - Bagga Lax 1.6 B8b: card shine back to the round one + field cards never drawn as box players.
 * 1. SHINE (Charlie: "don't like the new diagonal sweep"). Was: v604card's band sweeping across each card at 115 degrees.
 *    Now: the shine from before v604 (style.css .c17.r2::after, keyframes spin17): a round conic glint turning around the
 *    card. Same overlay for every rarity and special type on the new v604 frames, tinted per type (common soft white,
 *    rare ice, legendary gold, Ultimate white / ice over its diamond frame, All-American red, Ghost violet, Veterans green,
 *    Career mint, Good Stick silver, Thanksgiving amber, Legacy warm gold). Pure CSS on the ::after layer v604 already
 *    gives to on-screen cards only (.k604v from its IntersectionObserver): a compositor transform, nothing repainted.
 *    Locked (silhouette) cards stay plain. Reduced-motion: off.
 * 2. BOX ART. Bug: GOOD STICK cards (field FO "PIMPI") showed a BOX player (box helmet with ears, box gear).
 *    Cause: v601boxspr swaps every sprite frame to its box version whenever its context is on, and that context is on
 *    while the BOX LAX lobby is the current lobby (BOX601.lobby()). Card art opened from the box lobby (locker, packs,
 *    close-up) was drawn with box frames, and cards22 caches each card's art for the session - so any field card (GSC,
 *    ghosts, legacy, AA...) first seen from the box lobby stayed a box player everywhere.
 *    Fix: the card art hook cards22 asks first (HON25.art) decides box ONLY from the card itself: a box card id
 *    (BX<team>-<n>) or the player's own box flag (box601, e.g. Johnny Tally). Field cards are drawn with the box sprites
 *    switched off, box cards with them switched on, wherever the card is opened.
 * No ids, storage keys or net messages. Kill switches: __rl_no605shine (shine), __rl_no605art (art), both read live.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.CARD605) return;
 const LOG = { err: [], field: 0, box: 0 };
 const fail = (w, e) => { if (LOG.err.length < 20) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 200)); };

 /* ---------- 1. round shine ---------- */
 const C = (sel, col, a) => sel.map(k => 'html body :is(.c17,.cd).k604.k604' + k + '.k604v:not(.lk)::after').join(',') +
  '{background:conic-gradient(from 0deg,transparent,' + col + ',transparent 30%,rgba(255,255,255,' + a + '),transparent 60%)!important}';
 const CSS =
  'html body :is(.c17,.cd).k604.k604v:not(.lk)::after{content:""!important;display:block!important;position:absolute!important;inset:-40%!important;width:auto!important;height:auto!important;' +
  'background:conic-gradient(from 0deg,transparent,rgba(232,251,255,.32),transparent 30%,rgba(255,255,255,.22),transparent 60%)!important;transform:none;' +
  'animation:k605spin 3s linear infinite!important;pointer-events:none!important;z-index:1;opacity:1!important;filter:none!important;mix-blend-mode:normal}' +
  'html body :is(.c17,.cd).k604.k604c.k604v:not(.lk)::after{animation-duration:4.2s!important;opacity:.6!important}' +
  C(['l', 'leg'], 'rgba(255,230,120,.38)', '.26') + C(['ult'], 'rgba(214,240,255,.45)', '.34') + C(['aa'], 'rgba(255,120,130,.34)', '.24') +
  C(['gh'], 'rgba(200,170,255,.36)', '.22') + C(['vet'], 'rgba(150,230,120,.34)', '.2') + C(['car'], 'rgba(61,255,200,.32)', '.22') +
  C(['gsc'], 'rgba(235,242,255,.42)', '.3') + C(['tk'], 'rgba(255,200,110,.36)', '.22') +
  ['l', 'leg', 'ult', 'aa'].map(k => 'html body :is(.c17,.cd).k604.k604' + k + '.k604v:not(.lk)::after').join(',') + '{animation-duration:2.6s!important}' +
  '@keyframes k605spin{to{transform:rotate(360deg)}}' +
  '@media (prefers-reduced-motion:reduce){html body :is(.c17,.cd).k604::after{animation:none!important;display:none!important}}';
 let st = null;
 function css() {
  const on = !Wn.__rl_no605shine && !Wn.__rl_no604card;
  if (on && !st) { st = D.createElement('style'); st.id = 'card605css'; st.textContent = CSS; (D.head || D.documentElement).appendChild(st); }
  if (st && st.disabled === on) st.disabled = !on;
 }
 css(); setInterval(css, 1000);

 /* ---------- 2. field cards get field sprites, box cards box sprites ---------- */
 const PPx = id => { try { return typeof PP === 'function' ? PP(id) : (Wn.PLAYERS || {})[id]; } catch (e) { return null; } };
 const isBoxCard = pid => { const s = String(pid || ''); if (/^BX[A-Z]{3}-\d+$/.test(s)) return true; const p = PPx(pid); return !!(p && p.box601); };
 let inner = false;
 function hook() {
  const H = Wn.HON25;
  if (!H || H.__art605 || typeof H.art !== 'function' || !Wn.V22 || typeof V22.artCanvas !== 'function') return false;
  const A0 = H.art;
  H.art = function (pid, tid, sil) {
   if (inner || Wn.__rl_no605art) return A0.apply(this, arguments);
   const box = isBoxCard(pid), k1 = Wn.__rl_no601spr, k2 = Wn.__box601spr;
   if (box) Wn.__box601spr = true; else Wn.__rl_no601spr = true;
   inner = true;
   try {
    const h = A0.apply(this, arguments);
    if (h) return h;
    box ? LOG.box++ : LOG.field++;
    return V22.artCanvas(pid, tid, sil);   // cards22 draws it now (cache miss: this is the first ask) with the right sprites
   } catch (e) { fail('art', e); return null; }
   finally { inner = false; Wn.__rl_no601spr = k1; Wn.__box601spr = k2; }
  };
  H.__art605 = 1;
  return true;
 }
 if (!hook()) { const t = setInterval(() => { try { if (hook()) clearInterval(t); } catch (e) {} }, 300); setTimeout(() => clearInterval(t), 15000); }
 Wn.CARD605 = { LOG: LOG, isBoxCard: isBoxCard };
})();
