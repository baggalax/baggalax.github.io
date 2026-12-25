/* v643shop.js - YARD SALE layout 2 + TEAMS (Bagga Lax 1.6.2 / 1.7, Charlie Dec 9 2026). Kill: window.__rl_no643shop (read live)
 * Charlie: keep the big banners (same spot) and DAILY FREE (right, same spot); every other pack goes behind ONE banner
 *  ("ALL PACKS") that opens a popup with all of them; under that a TEAMS section where every past N/A team is bought
 *  (same prices); Turkey Trotters for sale at 200 dimes; the Christmas teams stay out while they are still in the shop.
 *  In the Teams tab (N/A) a team you don't have no longer asks to buy there - the tap opens this TEAMS section.
 * How: v580shop builds the shop; after each build this file moves the PACKS + ITEMS grids (the original tiles and
 *  buttons, so every buy runs exactly as before) into the popup and adds the banner + TEAMS. Team buys use the same
 *  functions as before (V493.buyGho / buyVet); Turkey Trotters sets the same rl_tk565own key a Turkey pack buy sets.
 * SHOP SLOTS (Charlie texts "take X out / put Y in"): edit SLOT643 below. hide = ids taken out of the shop
 *  (ids as V580.last lists them, e.g. 'tile:jf641tile' = Jack Frost, 'pack_fit45' = Whale / Crown). v580 keeps every
 *  item in its own kind of slot (big banner / pack / item), see v580 place().
 * No ids, prices, saves or net messages change. */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.S643) return;
 const off = () => !!(Wn.__rl_no643shop || Wn.__rl_v124gb);
 const S = Wn.S643 = { n: 0, err: [], pend: null, pop: false };
 const fail = (w, e) => { if (S.err.length < 20) S.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const panel = D.getElementById('panel');
 if (!panel) return;

 /* ---------- SHOP SLOTS: what is out of the shop right now ---------- */
 const SLOT643 = Wn.SLOT643 = Wn.SLOT643 || { hide: [] };

 /* ---------- teams for sale ---------- */
 const TK_COST = 200;
 const lsGet = (k, d) => { try { return LS.get(k, d); } catch (e) { return d; } };
 const lsSet = (k, v) => { try { LS.set(k, v); } catch (e) {} };
 const st = () => { try { return V17.ST(); } catch (e) { return null; } };
 const toast = (s, c) => { try { V17.toast(s, c || '#ffd23a'); } catch (e) {} };
 const tkOwn = () => !!lsGet('tk565own', null);
 const V493 = () => Wn.V493 || null;
 const vets = () => { try { return !Wn.__rl_no489vets && Wn.VETS489 && VETS489.ids ? VETS489.ids.slice() : []; } catch (e) { return []; } };
 function teams() {
  const out = [], v = V493();
  if (!v) return out;
  try { if (Wn.GHO16 && GH_REG.GHO) out.push({ id: 'GHO', sub: 'LEGENDS', cost: v.GHO_COST, own: () => !!(GHO16.owned && GHO16.owned()), buy: () => v.buyGho() }); } catch (e) {}
  try { const e = (Wn.NAX_REG || []).find(x => x.id === 'TKT'), tm = e && e.tm && e.tm(); if (tm && !Wn.__rl_no565) out.push({ id: 'TKT', tm: tm, sub: 'THANKSGIVING', cost: TK_COST, own: tkOwn, buy: buyTk }); } catch (e) {}
  if (!Wn.__rl_no564vetbuy) for (const id of vets()) { try { if (GH_REG[id]) out.push({ id: id, sub: 'VETERANS DAY', cost: v.VB_COST, own: () => !!v.naOwned(id), buy: () => v.buyVet(id) }); } catch (e) {} }
  return out;
 }
 function buyTk() {
  if (tkOwn()) { toast('YOU ALREADY HAVE THE TURKEY TROTTERS', '#7dff9a'); return false; }
  const s = st(); if (!s) return false;
  if ((+s.chinos || 0) < TK_COST) { toast('NOT ENOUGH DIMES - ' + TK_COST + ' DIMES', '#ff9a8a'); return false; }
  s.chinos -= TK_COST;
  if (s.stats) s.stats.spent = (+s.stats.spent || 0) + TK_COST;
  lsSet('tk565own', Date.now());
  try { V17.save(); } catch (e) { fail('save', e); }
  try { SFX && SFX.cheer && SFX.cheer(); } catch (e) {}
  toast('THE TURKEY TROTTERS ARE YOURS - PICK THEM IN N/A', '#7dff9a');
  return true;
 }
 S.teams = () => teams().map(t => [t.id, t.cost, t.own()]);
 S.teamList = () => teams();

 /* ---------- pixel text + team logos (game font / game badge) ---------- */
 const pxC = {};
 function px(s, cs, col, sh) {
  s = String(s).toUpperCase(); cs = Math.round(cs * 2);
  const k = s + '|' + cs + col + sh;
  if (!pxC[k]) {
   const c = D.createElement('canvas'), o = sh ? cs : 0;
   c.width = Math.max(1, (s.length * 4 - 1) * cs + o); c.height = 5 * cs + o;
   const x = c.getContext('2d');
   const dr = (ox, oy, cl) => { x.fillStyle = cl; for (let i = 0; i < s.length; i++) { const gl = FONT[s[i]] || FONT['?']; if (!gl) continue; for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (gl[r] && gl[r][q] === '#') x.fillRect(ox + (i * 4 + q) * cs, oy + r * cs, cs, cs); } };
   if (sh) dr(o, o, sh); dr(0, 0, col);
   pxC[k] = '<img class="s6px" alt="' + s.replace(/"/g, '') + '" src="' + c.toDataURL() + '" style="width:' + c.width / 2 + 'px;height:' + c.height / 2 + 'px">';
  }
  return pxC[k];
 }
 S.px = px;
 const logoC = {};
 function logo(id, tm0) {
  if (logoC[id]) return logoC[id];
  let u = '';
  try {
   const c = D.createElement('canvas'); c.width = 15; c.height = 17;
   const g0 = g; g = c.getContext('2d');
   try { badge(tm0 || T(id), 1, 1, 1); } finally { g = g0; }
   u = c.toDataURL();
  } catch (e) { fail('logo', e); }
  return (logoC[id] = u);
 }
 const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

 /* ---------- CSS ---------- */
 const css = D.createElement('style'); css.id = 's643css';
 css.textContent = [
  '#panel .s643pk{position:relative;display:flex;align-items:center;gap:14px;margin:8px 0 0;padding:12px 16px;min-height:120px;cursor:pointer;border:3px solid #ffcc33;box-shadow:0 4px 0 #000,0 0 14px rgba(155,90,255,.55);background:linear-gradient(90deg,rgba(108,32,196,.95),rgba(42,14,82,.96) 55%,rgba(16,8,32,.98)),#1a0d33;overflow:hidden;image-rendering:pixelated}',
  '#panel .s643pk:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.05) 0 6px,transparent 6px 12px);pointer-events:none}',
  '#panel .s643pk:after{content:"";position:absolute;top:0;bottom:0;width:60px;left:-80px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);animation:s643sh 3.2s steps(16) infinite;pointer-events:none}',
  '@keyframes s643sh{0%{left:-80px}60%,100%{left:110%}}',
  '#panel .s643fan{position:relative;width:150px;height:96px;flex:none}',
  '#panel .s643fan img{position:absolute;bottom:0;width:44px;height:66px;image-rendering:pixelated;border:2px solid #000;box-shadow:0 3px 0 #000}',
  '#panel .s643tx{display:flex;flex-direction:column;gap:7px;flex:1;min-width:0;position:relative}',
  '#panel .s643ch{display:flex;flex-wrap:wrap;gap:5px}#panel .s643ch span{background:#f6e7b0;color:#1a0d33;font-size:10px;padding:2px 6px;border:2px solid #000;line-height:1.1}',
  '#panel .s643go{position:relative;flex:none;background:#ffcc33;color:#0b1a20;border:2px solid #0b1a20;padding:9px 14px;box-shadow:0 3px 0 #7a5a00,0 4px 0 #000,inset 0 2px 0 rgba(255,255,255,.55);animation:s643b 1.2s steps(2) infinite}',
  '@keyframes s643b{50%{transform:translateY(-2px)}}',
  '#panel .s643tm{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px}',
  '#panel .s643t{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 6px 9px;background:#1a2430;border:2px solid #000;box-shadow:0 3px 0 #000;border-top:4px solid var(--a,#7f9aa6)}',
  '#panel .s643t.own{background:#13241c}',
  '#panel .s643t.hl{animation:s643hl .5s steps(2) 6}@keyframes s643hl{50%{box-shadow:0 0 0 3px #ffcc33,0 3px 0 #000}}',
  '#panel .s643t .s643lg{width:60px;height:68px;image-rendering:pixelated}',
  '#panel .s643t .s643own{background:#3dffc8;color:#0b1a20;border:2px solid #0b1a20;padding:4px 10px;box-shadow:0 3px 0 #0e6b52}',
  '#pop643{position:fixed;inset:0;z-index:2000;background:rgba(4,6,12,.82);display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}',
  '#pop643[hidden]{display:none}',
  '#pop643 .s643bx{position:relative;width:min(1100px,100%);max-height:100%;display:flex;flex-direction:column;background:#0d1520;border:3px solid #ffcc33;box-shadow:0 0 0 3px #000,0 0 24px rgba(155,90,255,.6)}',
  '#pop643 .s643hd{display:flex;align-items:center;gap:10px;padding:8px 10px;background:linear-gradient(90deg,#6c20c4,#2a0e52);border-bottom:3px solid #000}',
  '#pop643 .s643x{margin-left:auto;background:#c9d6d9;color:#0b1a20;border:2px solid #0b1a20;padding:6px 12px;box-shadow:0 3px 0 #000}',
  '#pop643 .s643bd{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 10px 12px}'
 ].join('\n');
 D.head.appendChild(css);


 /* ---------- new pack art + card back (Charlie approved Dec 9: lobby head + crossed sticks / item sprites; purple card back). Kill: __rl_no643art ---------- */
 const ART643 = {"basic": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAEAElEQVR4Xu1aT0gUURx+mxURJdKtukVpogfJjKX2VAl2DLoJnSIIoQ5d9BAEEkbUoYMF0UnwFnQssD8QW1hqeFBM62rdQiykNNv4Xn7jb968mTc7u+vOwn6wzJuZ3/u9733vm9/MsKNUEAWl9I9I1X5GErv7YFTlTnbpQ/l3E1VpZzuaM+PTC1owcsh2NGNXc/URHp9esAi+tSA5kgYk4W2SDmZEVKuNVZYKm0idwjakWuGwlSV8Cm+tW4uG5rrd7LZv91G1a2eT+rW6pLc/1md9ITvWD/rOMy7p1pX/69K4b/wAYRvZ5eVl3amxsVGtNSwqtarKQppko/KbCBA2lUWy0SdPVWtbu26Xi7Qk+3Hus5qbnbHmVyt+yr6yBkgbgCCSAfub9mjiVEOuRBI7ABQDuQGMxfxYSeSNLGs4CQ8jmMmA06ey6tvSTy9xS0tLyV6GwvPz8zo/c796+9+vvRfO65Xc29AmPWy/6KDc2vqi7ggbYPaSLNpAKV6mHZiXY1AYwqZwwBIMwgyPtR7Rs+aSoY1jpdqCdmB+Wo75MTbtacLqYZQuAB2xPFw2tOFjqUASLxPIhZxcNVoBgB1ie5gk9LILUFlOphRE5SJZ8BB1ONzDvOplvQV5LlU5YOaSJGXVcVoirETBJkiK7Z2rZ0ri/OLhRZ2D+cLIQmETgWeJA03ZUNLyNnpj6H5i0oMD17y+UWQh3veVT4zVXK1VIuxCqgRcNx2nJaKu+krAVWWcloh6WivWBl0d7d54E9Mz1vm67GFWiYAlANY/Wx2sJMxxY93p0o5AleDDD1GsDUqBtAfvts4qkXZYPZxmOC1RLdQtUS0EXkJN9PVd9w7192w+jNx+vvm+NXTphBcz8PiDMz4sz/DwPacONXfR1RxhpyXCIJevv2fQuZTFxoeh5hSuOcLWG4eEfBGNUzHCKkCcysCbhUT9WaKcePbI/XIbaQkkOHtlxMppbGwsMdfu7m5r35u9h1Qul1PnLr/0zse2BMjm8/nEpJLg1shvPWaU0tYqQbJIsNVwka65/zgCChcKBf2TsO3LY2afQPxkZ2Ch5DG2bXEmrJbIZDLeoBjcto9jAM+b+yZpnwCTnSpzfCoWwViESYKwDR61ClFkvZxCdZLH1gWnwgDVi4s48ZJcMYpbCZsKS0h7cDJxFY3jURdqrkr4noenZr64JqjR2X5Yb2U8jpn7jGG87GPLEQbZP/HjJcgxEcma+5yAuWV8XIEkEhMOU9SmajmRmLBU2LRHJUknJmwqLIFz8ry0ipyM9GZc+Ai/fvNerf35q39RbXwbhB9j2MYWfTc+g/HyMB7Hmd+MiRpXov4JDVCJD5yIusKVVtiGVH26uPFZpfeA/g/vdnGDM1XeEAAAAABJRU5ErkJggg==", "bxl601": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAEEklEQVR4Xu1aPWgUQRidMxpENATRQtMpJoZYBP849Co1P2Il2AWtRJCAjU3sBBFFtIyCWEXSCVaiSdTqlKBRUhhiIpanhSIhStCEcPJG3+bb2dmdvd27yx3kQdiZnW+/efPm7excmIwKoihuZZTy6igDbK90nWA/Gr4KyYxPzqr867cqd+SQDqpmOdvZmhmfnNWiZDtbA6QlYR0EsquJ/yRDSa+T5G7fHfaqUJWoZhkcqDD6NQX0Kbza6oaBqqPdp3A1lSy1L9sbKFeHWoRWeL3JbOumvWpjY7P6vTinrz+Xp3whG5ZbfO2MS3p15f8yN+7rP0DYRnZ+fl4/1NTUpJYaCkotqrKQJtmo/CYChE1lkWz40WPV3rFPl8tFWpJ9P/1JTU99sOZXC37KvpcOkDYAQSQDdjRv1sSphpyJJHYAKAZyA+iL+TGTyGsi8OGAhxHMZMCxo1n1de6Xl7itrS21l6HwzMyMzs/cL1/982vfmdN6Jrc0dEgP2186KLe0XNAPwgYYvSSLMpDGy7QD87IPCkPYFA5YgkEY4f72PXrUnDKUcS+tLWgH5qflmB99054mrB7G0gXgQUwPpw1l+FgqkMTLBHIhJ2eNVgBgh9geJgk97QJUloNJg6hcJAseYh0O9zDfernegjynqhwwc0mSctVxWiJsiYJNkBTXW5eOp+L8/N45nYP5wshCYROBZW1nczaUtPyMFp7sTky65dRn79koshDvx8JHxgZ3a0DUR6AScH10nJaIeusrAdcq47RE1G6tVBs0tpz1+lssPLSO12UPc5UIrMO0hbxWC1x3zauElXAtI3TzQ5RqgzSQ9uDX1rlK1DrqzhKBXxwm5DTVAupO4boj7LREf/9lzwkDvSubkZvPVn5v3Th/2Iu58uCNMz4sz+DgHafr6k7huiPstEQY5PQN9F5zTmWp8WGoO4XrjrB1LyEhf4jGWTHCVoA4KwP3DxJre4ly4ul994/bSEsgwYmLQ1ZOY2Njibl2dXVZn73at0vlcjl18sILrz22JUA2n88nJpUE14f+6D6jlLauEiSLBNWGi3TAEjUM+/8lisWi/pOw1eU985lA/MSBgA7yHsu2OBNWS2QyGa9TdG6r4x7AdrNukvYJMHFAZQ6+i0UwFmGSIGydR81CFFkvp1Cd5HF1wakwQPXiIk68JFeK4lbCpsIS0h4cTFxF43jUhbpbJXz74W/d3ZED3DYyor739HgxqBO8z3uom+2yDTDrYdg+Ouo1Jd7Am0RJQA4IsNXlwDkwMy4MqffDUkVC3rO1p0Fqwi5lXO2lomTCUMxUMMy3tEmUyuZ74YJvlcDxldU4mOQ6BCVPpKwdoQFKPR4TJ56ouWNgJsyza/Kl0+QZEGfUlY5xHbQjavoo418Iag9NfYi/NAAAAABJRU5ErkJggg==", "bxp601": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD/klEQVR4Xu1aTUgVURi9LysiSsRqUdEmSBNbSGY86q0qf1oG7YRoIUEIbdrYLogoopYWhIsQ3AUtS61WFpIWLhLTlmEtKhELKUVenFtn/ObOnbnz5s17vgcdkLkz8813zz33zDf3yc2oIPLiUkYp7xxtgPdLfU6wHw3fCcmMT82psdcTKneiTQeVs51taciMT81pUbItDQHSkrAOAtmNxD+SoaQ3SXJ37w95p1CVKGcbHKgw+jUF9Cm80eqGgarjvk/hcipZaF+2N1BWh0qEVnizyax++2G1bWud+rWyqI8/1qZ9IVvW9vvuMy7p0ZX/8+K4r/8AYRvZpaUl/VBtba1arZlXakWlQppko/KbCBA2lUWyocdPVFPzEd1Oi7Qk+27mo5qZfm/Nr5b9lH0vHSBtAIJIBuyt26GJUw05E0nsAFAM5AbQF/NjJpHXRODDAQ8jmMmAUyez6sviTy9xY2Nj0V6GwrOzszo/c7989dev3efP6ZncWdMsPWx/6aDc6tq8fhA2wOglWbSBYrxMOzAv+6AwhE3hgCUYhBEebTqkR80pQxvXirUF7cD8tBzzo2/a04TVwyhdAB7E9HDa0IaPpQJJvEwgF3Jy1mgFAHaI7WGS0NMuQGU5mGIQlYtkwUPU4XAP862X9RbkOVVpwMwlScqq47REWImCTZAUxztXThfF+fmDCzoH84WRhcImAmVtX102lLT8jE7sOpCYdNv3T96zUWQh3sLyB8YGV2tA1EegFHB9dJyWiHrrSwFXlXFaImq1VqgN6nsuev0tDDyyjtdlD7NKBOowbSGP5QLrrnmUsBKuZIQufohCbVAMpD34tXVWiUpH1Vki8IvDhJymSkDVKVx1hJ2W6O296jmhr2t9MXL72frvrVs9x72YawNvnPFhefr77zldV3UKVx1hpyXCIKevr+uGcyoLjQ9D1SlcdYStawkJ+UM0TsUIqwBxKgPXDxL/1xJp4ulD94/bSEsgwZnLg1ZOo6Ojibm2t7dbn73efVDlcjl19tIL735sS4Ds2NhYYlJJcHPwt+4zSmlrlSBZJCg3XKQDlqhg2P8vkc/n9Z+E7VxeM58JxE+2BnSQ19i2xZmwWiKTyXidonPbOa4BvG+em6R9Aky2qsyxt7EIxiJMEoSt86hZiCLr5RSqkzyOLjgVBqheXMSJl+QKUdxK2FRYQtqDg4mraByPulB1VcK3Hv7a0eEaoBW7h4f19W+dnd59XOM52/JaIdgzMuKFp7a8BDkSlwTTRmqEo9TjYOQMJEVqhKXCJtJUPDXCUuE0FTXhqxLYvrIRG5Ncm6DkjpT/W2iAQrfHxIknKm4bmAlz75p86TR5BsQZdaljXBvtiIreyvgHUO4Cezs3ywMAAAAASUVORK5CYII=", "chirp": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAACUklEQVR4Xu2asUsDMRTGcyIiFkGci2NxLFShiJOzs+jW3W79L0Q36+DkIoqLi4OTk0jBCh2lYwfdpCAVcam80He8S3JN7mh6CeQHxyW5d82X717THA1jMmPG+IE4VY+osNOLa7a7s82bnl9eCynXq5Wo0+tzw1BDvVqBKteaENzp9RWGzxcUh6IBKniByoERIUWV4SlTh0Wcc1iF0w6nPVkk4fB8szUzXOuieNv6yiZbXlpjv39DJ84fw05CYuJLB7gkFkwTkQS74izqEJFSAh0+ah5mTrJZcn/5mM3hojF2GJ29ap8VqrnRbPH+2yeaL53rSPNwqbTqlObR6DvxmyHNEq4TBNsmOGyb4LBtgsO2kRxuHLf4UTRpOrxLCWktAa9IgG49LK7mZv1Ubs5vuY6vn3e/1xLSGweCIxQRnUdn0+JnjXc5nOqwjnk7i3jncOos4QrezxLepUQQbJvgsG2Cw7bxzmHv/uOQHB6Px/ygqOq0TbxHiu/WpEyhbVhWxYkoUyKKorhT6FxVhzYAr4t1UXTCgG6NRVtvRgKNBKMIRNX5tKcwTWz8mcR1FA9nHVqHAXTPFJN4Ki6L40rBosMUmh44GFNHTXJUh3ezROIV6e7hSTfAmIP9PV6Ge6AsnhFsx1iA3msCxgO5fjhQYNoAsZ1ep8LpQLOSS7AK6kLadToAHHRWZiZYl04qh/OQSzB2nuYqtutcz0NC8GDwyTbKZX7oyrA/CLa7QCyUIR7OUJ9sg1G203jTvihhCw1gY4MTEhy27bAKp7YuTrZVxgv0f9yRj++pB83IAAAAAElFTkSuQmCC", "crew": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAC70lEQVR4Xu2az2sTQRTHZ0VEUoTgQUoF0R6K5mKgFYL4F3iyiAfxH/AsCKKH6kHxIOJJ/AdEwUMv4tlDkaApjZcoPVTwUIoHCYiL6CEys3nLmzezu292tskkzQeW7M+Z7372dWebrBAmAyHUBAS1HOFgT56/FJcuXlCrNj58Gst8q7kUtbvbShhkaDWX5KLKqgVud7ctwkcLhIPQEhz4EI4jzwgY17y8ytgwJTjDNoI2nHVlAc3waKvVGZX1MD3seO2sOHqkLv787Tt9rjZ2cxO86tac2oP+d/ttrV3D8EK95RT2ejN2UrXeW3Bq/2f8VasG7S4hcTXrim/7Rkm4lgPw8NGt3Oz37j5V28u2Dxwcw0ntxqnZM6sPlIRv62uaaWO9Mh2za5lS2rAv3FqmlK5hCjULwHqoYde7xNgNc83CfpUbblx5rRrfeXczt0rALNQ+13TlhrNMUOh+XNOU0iPdsTf3c40W8e/GM1boykY6X0Zm2Ncspci0t+GqKTJdeJeQyEayPntze2rb+d/zXtk/D9vZ2vmitXN18ZzRP8YY6UKHHfj7j46axg07cCgYzxJcfl1L7sOudw04TgxHRlmzLkyv4VMnVnJFnLyd/x9HyulkbvHyCxexKdNrOIu5tcRUv6a+sMukHlfzvd3BM8wFrsBeLxkpyzIzTA3ON/yeOSgTZ3gWeL+ZGd5vSj+tZT0b02eOj+/fWs+h6Nkki4kriYn7jcMwPBgM1ISxLeN19Bhj/86ycYXxOpi37ccaOKIoSjuVnduW5ToJbKfLNLQmoLMsopVNVkBWYAgB2DrPuwp5YdM2kXUILz+LsP7RYaMSsMeFsz8O52LcGpgaxthOhmuUU6NFTNxdQhs42nfcf71tPU7OWR6L5yWwjLfDfi594XZKj3QQiHZMA7kE41D5SCdt4JDYDrVehsoD49KAUqgSr8AQjlrEyG20ln0I7iUl28tRQb+kZGN6XqEJ4TWwqTNsI6hXF4evVaZD8H+cSfhT3Eq8rAAAAABJRU5ErkJggg==", "cu38": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD5klEQVR4Xu1aTUgVURi9LysiSsRdtYkoTYyQrHjUW1WCLYNaSa0qCKFNG9sFEUXU0oJqZbgqaFlgtXqFlIVEYlqLNtZOxEJKkRfn1hm/uXNn7sy893RGOvCYv3u/e+75znxzhzdKBVFRSv+ITB0XJLFbdwZV6dABfar8+u2K7Bc7WgrDo5NaMHIodrTgUHP1ER4enbQIvrwgOZIGJOE1kg5mRKzUPrIsFTaROYVtyLTCYZklfAovr1sTQ3Nda3Zr3rhbbVjfpH7Nz+jtj8UxX5N1i9t819ku7dYV/9vMsG/8AGEb2dnZWd2psbFRLTRMKTWvakKaZKPimwgQNpVFsMHHT1Rb+x69XyvSkuz78c9qfOyjNb6a81P2lTVA2gAEEQzY0rRJE6caMhNp7ABQDMQGMBbjI5OIG1nWcBEeRmMGA44cLqrvMz+9wK2trVV7GQpPTEzo+Iz98tVfv/acPKEzubmhXXrYftNBuYXFKd0RNsDsJVnsA9V4mXZgXI5BYQibwgFLsBFmuK9tl541U4Z9nKvWFrQD49NyjI+xaU8TVg+jdAHoiPQwbdiHj6UCabxMIBZiMmu0AgA7xPYwSei0C1BZTqYaRMUiWfAQdTjcw7zrZb0FeaaqFjBjSZKy6jgtEVaiYBMExfbmxaNVcX5+94yOwXhhZKGwicBaYmtTMZS0fIw2P3qYmvT0qdNe3yiyEG967hPbaq7WKhF2I9UDroeO0xJRd3094KoyTktErdaS2uDc9p3eePe/frHO12UPs0oELAGw/tnqYD1hjhvrSZd1BKoEFz9EUhtUA2kPPm2dVSLrsHo4ywi8cZiQacoCcqdw7gg7LdHbe8lzQl/30mLkxrOl963rZw96bS4/eONsHxanv/+203W5Uzh3hJ2WCINMX1/3VWcqk7YPQ+4Uzh1h61pCQr6IxqkYYRUgTmXg+kHi/1qilnh6z/1yG2kJBDh2YcDKaWhoKDXXrq4ua98rPTtUqVRSx8+/8K7HtgTIlsvl1KTS4NrAbz1mlNLWKkGyCLDccJHO3X8cAYUrlYr+SdiO5TmzT6D9SGcgUfIc923tTFgtUSgUvEExuO0Y5wBeN49N0j4BRjpVYf+7WARjESYJwjZ4VBaiyHoxheokj60LToUBqhcXcdpLckkUtxI2FZaQ9uBk4ioax6Mu5K5K+NbDpQ/+fx1tKO8t6tNoi325BczrBGOzD9ua/aPGBBItLzlY2MTM62xnkuWk5ATjIhFhF6hWPVFTwtIqcRHHhhKJ3umkgjLNhPSvDXH86kLmPlKyfRyV6Y+UbFg9n9Bk4TOwVaewDZn6dPHfZ5XeAv0PEm8y7sFdToYAAAAASUVORK5CYII=", "daily": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD4klEQVR4Xu1aQUgVQRielxURJdKtuoSQJkZIVjzqdakEuxXUSfAUQQheutgtiCiiLoEF0UnwVFC3AqtLFlIWEolpEF2sW4iFlCIvvrFv/Xd2dmd333u6K30gO7s788833//tv/NwlQqirJT+IzJ1XpDEbt4ZVKXDB/Wl4ddvV6VdbGsqjIxNacHIodjWhFPN1Ud4ZGzKIvjKguRIGpCE10k6WBGxWm1kWSpsInMK25BphcMyS/gUXlm3Jobmut4ctm3zHrVpY4P6PT+jjz8Xx31dNizu9N1nv7RHV/xvMyO++QOEbWRnZ2f1oPr6erVQN63UvKoKaZKNim8iQNhUFsEGHz5SLa17dbtapCXZ9xOf1cT4R2t8Neen7CtrgLQBCCIYsL1hiyZONWQm0tgBoBiIDWAuxkcmETeyrOEmPIzODAYcO1JU32d+eYGbm5sr9jIUnpyc1PEZ+8WrJb92nTmtM7m1rlV62P7QQbmFxWk9EDbA6iVZtIFKvEw7MC7noDCETeGAJdgJK9zfsluvmilDG9cqtQXtwPi0HONjbtrThNXDKF0ABiI9TBva8LFUII2XCcRCTGaNVgBgh9geJgmddgEqy8VUgqhYJAseog6He5hPvay3IM9UVQNmLElSVh2nJcJKFGyCoDje6D1eEednd7t1DMYLIwuFTQT2EjsaiqGk5Wu08cHR1KS/nH3pjY0iC/F+zH1iX83VWiXCHqRawPXScVoi6qmvBVxVxmmJqN1aUht071oqicDA1+VyKOGyh1klApYAWP9sdbCWMOeN9abLOgJVgpsfIqkNKoG0B9+2ziqRdVg9nGUEfnGYkGnKAnKncO4IOy3R03PRc0Jf5/Jm5PrT5d9b184d8vpcuv/G2T8sTn//Lafrcqdw7gg7LREGmb6+zivOVCbtH4bcKZw7wta9hIT8IRqnYoRVgDiVgfsHif97iWriyT33j9tISyDAiQsDVk5DQ0OpuXZ0dFjHXu5qVKVSSZ08/9y7H9sSIDs8PJyaVBpcHfij54xS2lolSBYBVhou0rn7H0dA4XK5rP8kbOfymjkm0H+0PZAoeY1tWz8TVksUCgVvUkxuO8c1gPfNc5O0T4DRdlU48C4WwViESYKwTR6VhSiyXkyhOsnj6IJTYYDqxUWc/pJcEsWthE2FJaQ9uJi4isbxqAu5qxK+/fCpD72uBWo83ndbH2V/XOM577OPvMfx6GteD4OMl3p7yQlNAnIhcQVIgtSETUgVXEiiromqEa6FmjakJhzlP6otVUc7SRbCkLmPlGwfR2X6IyUb1s4nNFn4DGzNKWxDpj5d/PdZpbdB/wsXJx/KSLEBIgAAAABJRU5ErkJggg==", "gear": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD40lEQVR4Xu2aQUgUURzG32ZFRIl0q25BmmggmbDUnqqFgjoE3YSOQQp16FKHIoooog4dNOgoeAsSOhRsddpC0ERIMY2O1i3EQkqRje/ZN/7nzdt5szO77qz0g2Xem3nzf9/7v2/ezOgoFaSklP6RVNUzUtijwWGVO9ajdxU/jNWlnO1qzYxOzumEUUO2qxVVrdUneHRyzpLwjYXiKBpIwVukHIyI1KuMWZYZNkldhm2kOsPlZpb4Mryxbq0YrXWredqenYfUju0t6vfygt7+XJ32Ndm2ut93nO3ibl3xvy2M+voPCLaJXVxc1Cc1NzerlaZ5pZZVVURTbFh8k4BgM7MINvz8hWrv6NTlaomWYidmvqiZ6SlrfLXkl+xb1oC0AQQiGNjbsksLZzbkTMSxA2AyEBugL8bHTCJu6LKGg/AwGjMYOHE8q74v/PICt7W1JfYyMjw7O6vjM/a792t+7b1wXs/k7qYO6WH7RYfMrazO6xNhA4xeikUZJPEy7cC47IOJIbYMByzBRhjhkfaDetScMpSxL6ktaAfGp+UYH33TniZWD2PpAjgR08NpQxk+lhmI42WCWIjJWaMVAOwQ2cMUoaddwMxyMEkIi0Wx0CHW4fIe5lUv11uI51RVAzOWFClXHaclyi1RsAmCYvvwyslEmt88vahjMF45sciwSeBZYl9LtqxoeRu9ef9JbNF3b1z1zg0Ti+T9WPrMtlqrdZUodyHVAtdNx2mJsKu+FrhWGaclwp7WKrVBT1en19/Y5JR1vC57mKtEwBKA659tHawlZr+R7nRpJ7BK8OGHVGqDJEh78G7rXCXSjtXDacZpiXrx3xL1IvASanKusPbGDO4ctsu89cm+v1Je5tce3MNouIuu4QQ7LTEx8tWbobMjrgmrPQ2X4YYTbL1xSOSLaH//Ne/Q9dPrry8PXq//habS/QMDj72YvFlI/j9LVJNXz9wvt6GWQIBTl4esmgqFQmyt+Xzeeu7t3gMql8upM5feescjWwJii8VibFFxuDf0R/cZlmnrKkGxCLDRuEQ33P84AhkulUr6J7HV5T7znED78e7ARMl9LNvamVgtkclkvE7Rua2OfYDHzbop2peA8W6VOfoxksBIgimC2DoPm4UwsV5MkXWKx9aFM8OA2YtKlPZSXCUZtwo2MyyR9uBgomY0ikddNNwq4XseLg3mXAMMkOlbu7ngXJZZ1zPQV/TiyraVIOMmerykGDlQlFnncXMgsl4piQQTKcAUY6vHmUlSFcESU4ytXrcMm76lZ5MIcpG6j5RsH0el+iMlG5vnE5o0fAa26TJsI1WfLv77rNJ7QP8LYYUZg3qlT4UAAAAASUVORK5CYII=", "legendary": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD6klEQVR4Xu1aTUgVURi9L0siSqRduSvSzBaSFY96q0qwWgXtpFYRhNCmje2CiEJqaUG0MtwFrfoBq9UrpCxcZKbR8tUuxEJKkRfn5hm/uXNn7ryZp85IB+TNnbn3u+ee78w3d3CUCqKqlP4jMtUuSGK37w6r0pFD+lT5zbs1OS52thZGx6e1YORQ7GxFU3P1ER4dn7YIvrogOZIGJOENkg5WRKzVMbIsFTaROYVtyLTCYZklfAqvrltrhua60Ry2fctetbmxWf2en9G/PxcnfF02Lbb4rrNf0l9X/G8zo775A4RtZGdnZ/WgpqYmtdBQUWpe1YU0yUbFNxEgbCqLYMOPHqv2jv36uF6kJdkPk1/U5MRHa3w156fsK2uAtAEIIhiwo3mrJk41ZCaS2AGgGIgNYC7GRyYRN7Ks4SI8jM4MBhw7WlTfZ355gdva2lJ7GQpPTU3p+Iz96vU/v/aePaMzua2hQ3rYftNBuYXFih4IG2D1kiyOgTReph0Yl3NQGMKmcMAS7IQVHmjfo1fNlOEY59LagnZgfFqO8TE37WnC6mGULgADkR6mDcfwsVQgiZcJxEJMZo1WAGCH2B4mCZ12ASrLxaRBVCySBQ9Rh8M9zLte1luQZ6rqATOWJCmrjtMSYSUKNkFQ/A5cPp6K84t753UMxgsjC4VNBPYSO5uLoaTlY7TyZHdi0i2nv3pjo8hCvB9zn9lXc7VWibAbaSXgeug4LRF1168EXFXGaYmo3VqtNmhsOefNN195aF2vyx5mlQhYAmD9s9XBlYQ5b6wnXdYRqBLc/BC12iANpD34tHVWiazD6uEsI/DGYUKmKQvIncK5I+y0RF/fFc8J/T3Lm5Fbz5fft25eOOz1ufrgrbN/WJzBwTtO1+VO4dwRdloiDDJ9/T3XnamstX8Ycqdw7ghb9xIS8kU0TsUIqwBxKgP3DxL/9xL1xLP77pfbSEsgwIlLQ1ZOIyMjibl2d3dbx17r3aVKpZI6efGldz22JUC2XC4nJpUEN4b+6DmjlLZWCZJFgNWGi3Tu/scRULhareo/CVtbnjPHBPqPdQUSJc/x2NbPhNUShULBmxST29o4B/C62TZJ+wQY61KFg+9jEYxFmCQI2+RRWYgi68UUqpM8fl1wKgxQvbiI01+Sq0VxK2FTYQlpDy4mrqJxPOpC7qqEbz9c/XQqcoGFfU99fdD2PLk0lufQNq/Lazo7S+PjzEsk3sCbREnAnNzWlgvnwlykidT7YakiIc/ZrqdBasIuZVzXa0XNhKGYqWCYb2mTKJXN+8KFzH2kZPs4KtMfKdmwfj6hycJnYOtOYRsy9eni0meV3gb9LwAKJ9w5l4QiAAAAAElFTkSuQmCC", "pc38c": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAEF0lEQVR4Xu1aT0hUQRyezYqIEulW3aI00YNkxVJ7qgQ7Bt2EThGEUIcueggCCSPq0MGC6CR4CzoW2B+ILSw1PCimdbVuIRZSmm18U9/z9+bNezP7dnV3YT+QN2/+/Oabb773e29xlIqioJT+I6rqPiOJ3bk/onInjumq/NvxipSzHc2Zsal5LRg5ZDuacau5hgiPTc1bBN9ckBxJA5LwFkkHKyIqVcYuS4VNVJ3CNlS1wnE7S4QU3ly3Fg3Ndas5bM/Ow2rH9ib1c2VRX7+vzYS6bFvbH2pnv7RXV/wvi2Oh+SOEbWSXlpb0oMbGRrXasKDUiioLaZJNim8iQthUFsFGHj9RrW3tulwu0pLsh9lPanZm2hpfLYcph9IaIG0AgggG7G3apYlTDbkTaewAUAzEBjAX42MnETcxraERHkZnBgNOncyqr4s/gsAtLS0lexkKz83N6fiM/fLNP7/2nD+nd3J3Q5v0sP2hg3Krawt6IGyA1UuyKAOleJl2YFzOQWEIm8IRS7ATVnik9ZBeNbcMZdSVagvagfFpOcbH3LSnCauHkboADMT2cNtQho+lAmm8TCAWYnLXaAUAdvD2MEnobRegslxMKUiKRbLgIfJwvIf51Mt8C/LcqnLAjCVJyqzjtERcioJNEBTX21dOl8T5+YMLOgbjxZGFwiYi3xL7mrKxpOVr9PrgvdSkB/qvBmOTyEK8b8sf2VdztWaJuAdpI+B66TgtkfTUbwRcWcZpiaSvtWJtcKyjPZhvfGraul6XPcwsEbEEwPxny4MbCXNerzddtSOSJfjxQxRrg1Ig7cG3rTNLVDusHq5mOC1RKdQtUSlEfoSa6O29FlT1da9/jNx6tv57a/Di8aBP/6P3zv5xcYaG7jp1qLmHruYIOy0RB7l9fd0Dzq0stn8cak7hmiNsfXFIyB+iPhkjLgP4ZAa+LCTq3xLlxNOH7h+3iZZAgDOXh62cRkdHU3Pt6uqyjr3Rc0Dlcjl19tKLoN3bEiCbz+dTk0qDm8O/9JxJSluzBMkiwGbDRbrm/scRUbhQKOg/Cdu9rDPHRPpPdEY2StaxbOtnwmqJTCYTTIrJbfeoA9hu3pukQwJMdKrM0Ukvgl6ESYKwTZ60C0lkg5hCdZLH1QWnwgDV84VPf0muGMWthE2FJaQ9uBhfRX086kLNZYnQ9/Dk9GfrAjvbD+p6tuPe7CvrWJZXAuPMeICtjmAb4P15KScyYSNmAuPlImU8jo8TTMKbsE1VCakCyUgCsp2Ksj1JDBPehF2rL7bdJOlLOvVvuiTP2eDjUdeigRDhV6/fWQ8m4VjL6u8/egAOYPBsEMqoxz3G4op79pFljrX15+Eo9rcdlCLqR2ioJFGuw051hculpOuQkg1VdXTx/7HK4AP9L/52aCbp9frSAAAAAElFTkSuQmCC", "pc38l": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD/klEQVR4Xu1aPWgUQRSeNRpENAQ7TaeYGGMRjMqhV6mBGCvBLmglggRsbGIniCiiZRTEKpJOsPIHTq1OCRolhUlMxPK0kxAl6IVw8k3yNm9n3+7M7V0uu8EPws7uzrz55nvfvpslq1QYFaX0HyFV5x4ndvf+qMofO6IvFd99WJd2rrvdG5uY1YIRh1x3O0411wDhsYlZQfDGgsgRaYAT3sTpYEWE9Wojy1xhE6lTWEKqFY7KLCGgcGPdWjU0183msJ3b9qutza3qT3lOH38tTQa6bFlqC9ynfkmPtvjf58YC84cIS2Tn5+f1oJaWFrXYVFKqrOpCmsjGxTcRImwqi2CjT56qzq6Dul0v0pzsp+mvanrysxhfLQQpB8oawG0AgggG7GrdromTGjwTSewAkBiIDWAuio9MIm5sWcNNeBidKRhw4nhO/Zj77Qfu6Oio2ctQeGZmRsen2G/eLvt14NxZnckdTV3cw/JDB+UWl0p6IGyA1XOyaAO1eJnsQHFpDhKGICkcsgR1wgoPde7Tq6aUoY1rtdqC7EDxyXIUH3OTPU2IHkbpAjAQ6aG0oQ0fcwWSeJmAWIhJWSMrALCDs4eJhE47AylLi6kFcbGILHiwOhztYXrqeb0FeUpVPWDG4iR51bFaIqpEwSYIiuOdKydr4vzqwQUdg+JFkYXCJkJ7id2tuUjS/Ge09GxvYtJtZ775Y+PIQryfC1+or+YqVomoB2ktYPvRsVoi7qlfC9iqjNUScbu1am3Q3Hben69ceiyu12YPs0qELAFQ/ZPq4FrCnNfply7tCFUJ2vwQqrVBLeD2oF9ba5VIO0QPpxmhNw4TPE1pQOYUzhxhqyUGB6/6ThjqW92M3H65+r516+JRv8+1R++t/aPiDA/fs7oucwpnjrDVElHg6Rvqu2FNZbX9o5A5hTNHWNxLcPAXUZeKEVUBXCoD7R84/u8l6okXD+0vt7GWQIBTl0dEToVCITHX3t5ecez1gT0qn8+r05de+/edLQGyxWIxMakkuDnyV88Zp7RYJYgsAjQaNtKZ+x9HSOFKpaL/OKRzfs0cE+o/3hNKFL9GbamfCdESnuf5k2Jy6RzXALpvnpukAwKM9yjv8Ecngk6EiQRBmjwuC3Fk/ZhMdSKPow1WhQFSzxUu/Tm5ahQXCZsKc3B70GJcFXXxqA2ZqxKB/XBlql9coHfg+fIDtnIf52Zffo3a/Oh7d6o/FE9nypgjkNWVe4Dz9pJPZEIiZgLj+SJ5PBofJRiHM2FJ1SgViAwnwFUiRel+nBgmnAnbVl/tfZOkK+nE73RxnpPg4lHbonVmWPBUfKQkfRyV6o+UJGycT2jS8BnYhlNYQqo+XVz5rNLfoP8DUA5CtQ93Dp4AAAAASUVORK5CYII=", "pc38r": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD+UlEQVR4Xu1aPWgUQRidMyoiGkI6tRNMDFEIRuXQa/wJxFIQCwMWooIEbGxiJ4goomUUVCwCsRDBUiH+NKcEjRLQEBPraBdClKAJ4eTN+S7fzs7uzO1d4m7wwbGzOzPfvHnz9ttZbpUKo6SU/hGpOs9JYrfuDKrCgX36UvHt+39Szne05IZHJ7Vg5JDvaMGp5hogPDw6aRF8ZUFyJA1IwmskHcyI+FdlrLJU2ETqFLYh1QpHrSwRUHhl3Vo1NNe1ZrfmjTvVhvVN6tf8jD7+WBwLNFm3uC1Qz3ZJj67432aGA+OHCNvIzs7O6k6NjY1qoWFKqXlVF9IkGxffRIiwqSyCDT55qtrad+lyvUhLsh/Hv6rxsc/W+GouSDmQ1gBpAxBEMGBL0yZNnGrIlUhiB4BiIDaAsRgfK4m4sWkNlfAwGjMYcPhgXn2f+VkJ3NraWrOXofDExISOz9iv3pT92nPiuF7JzQ3t0sP2mw7KLSxO6Y6wAWYvyaIM1OJl2oFxOQaFIWwKhyzBRpjhnrYdetZcMpRxrVZb0A6MT8sxPsamPU1YPYzUBaAjlofLhjJ8LBVI4mUCsRCTq0YrALCDt4dJQi+7AJXlZGpBXCySBQ+Rh6M9zLte5luQ51LVA2YsSVJmHaclolIUbIKgON68eKQmzi/untYxGC+KLBQ2EdpLbG3KR5KWj9HmM58Sk55+uLvSN44sxJue+8K2mqs1S0TdSMsB10PHaYm4u3454MoyTkvE7daqtcG5Q+V8Ctx/Xd5AmXDZw8wSIUsAzH+2PLicMMf1etKlHaEswc0PUa0NaoG0B5+2ziyRdlg9nGaE3jji7uI0IHMKZ46w0xK9vZcqTujrXtqM3Hi+9L51/ez+SpvLD94520fF6e+/7XRd5hTOHGGnJaIgl6+v+6pzKattH4XMKZw5wta9hIR8EfXJGFEZwCczcP8g8X8vUU88u+d+uY21BAIcvTBg5TQ0NJSYa1dXl7XvlZ7tqlAoqGPnX1bqvS0BssViMTGpJLg28FuPGae0NUuQLAKsNFykM/cfR0jhUqmkfxK2c3nN7BNqP9IZWih5jWVbOxNWS+RyucqgGNx2jmsA681zk3RAgJFOldv7wYugF2GSIGyDx61CHNlKTKE6yePoglNhgOr5wqe9JFeN4lbCpsIS0h6cjK+iPh51IXNZIrAfPvXY/u/to5PlebEe52ZbeY1leSTQz4wH2K4RrAO8t5dyIBM2YibQX05SxmP/KMEkvAnbVJWQKpCMJCDrqSjr48Qw4U3YNftq602SvqQTv9PFec4GH4+6Jq2zkgieio+UbB9HpfojJRtWzyc0afgMbNUpbEOqPl38+1ll5RH8B85YQrvsuv08AAAAAElFTkSuQmCC", "pr610": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAC9ElEQVR4Xu2az2sTQRTHZ40NRagUvRl6LVEvhVoI4qUH9Wr/Av2DPHvWg2e9qodeRAKtUASx5CrxVikVpLSEyJvtW968mcm8maTZ2dgPhN3ZfbPzne++vM2PUcpmrJR+IVm1Cyrs5au36tHDLX3o85e9WvZ7G+tF/2CgDUMNvY11aGqthuD+wcBh+HxBcSgaoIKvUTkwI6SufbjL1GFOdg67yNph351FDIfnm63RaK3XebdbN7pqub2qTs+OJ27/jL4bXZdGnZnG4/i/jvvGOJbDd1Z7E8Wet4b6Aie7utRU3NwuK8xK677RPzaem/X776GRDUaVAELOhuD9Q8SOZ6VEKB1Uy5Tw4WPpwMluV2/B6fPRUMfBFu8Exj19UsYhwfEYM3c4lliHo3MYHfHlZghfrvucnjqH0ZFpCTnrG8frMDoYi696SOFVRuxwXYSqjLdKYDX4dHstSjvmKHdaep3HRz91dVlpl/VcXCXqxpfDQYfvfTMfjSHK56BSarCtN8NhdURGp6PjsGosvsOdixlL4bkb259Xiewdjq4SAHRaUmUuYT2WvstTqwRUBwSrg6hK5I714UfK3tmpfs2bZMF1YdVhKVvtZWmoAd6V1P7/j8OppDqLNM7hK8GXjbhKTPvu9hFbyxuXEmKHkVk5HetsY6uE9a0ZfgykpH57TgV+VKQEvzXnTjCH+YzrpnFV4krwZdO4/zislBiPx/pFcbXpMd7Hit/ftIynx3DfFcdx5nBRFNWgMLirDccAPM/bXLRhwP6mKh58FQkUCUYRiGvwSXdhktjqmsR1FA/bEEGHAXRPiiSeiotx3CmYO0yh6YGTkToqydEQjasSxqO5+/qZc4I/nr/Tx+++2dFbX9sXg/F4XtKfcvjifdUUP+lArG9gFEInBPvY5ud9wmm8D7FgEEsv6GojfHL0rkyLWDCfvctxSuh8KsGPl1JoXvIcdeV9KtktUnItjsp6kZKLxVlCk8MysIVz2EVWSxcvllVWH9D/AQnJPZmvCk8tAAAAAElFTkSuQmCC", "rare": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAD4ElEQVR4Xu1aTWjUQBidtSoiWkpv6k2wtVShWJVF9+JPoR4F8WDBg6ggBS9e6k0QUUSPVVDxUKgHETwq1J/LKkWrFLTU1nP1VkqVoi1l5c360i+TSSbZbGtSfLAkk8x88/K+ly8TNkoFUVFK/4hMtQuS2K07g6p0YJ8+VH77/p/sFztaCsOjk1owcih2tKCpufoID49OWgRfWZAcSQOS8BpJB1dE/Kt9ZFkqbCJzCtuQaYXDMkv4FF5ZtyaG5rrWHNa8cafasL5J/Zqf0dsfi2O+LusWt/nOs1+tW1f8bzPDvvkDhG1kZ2dn9aDGxka10DCl1LyqC2mSjYpvIkDYVBbBBp88VW3tu/R+vUhLsh/Hv6rxsc/W+GrOT9lX1gBpAxBEMGBL0yZNnGrITNRiB4BiIDaAuRgfmUTcyLKGk/AwOjMYcPhgUX2f+ekFbm1tTe1lKDwxMaHjM/arN1W/9pw4rjO5uaFdeth+00G5hcUpPRA2wNVLstgH0niZdmBczkFhCJvCAUuwE65wT9sOfdVMGfZxLK0taAfGp+UYH3PTniasHkbpAjAQ6WHasA8fSwVq8TKBWIjJrNEKAOwQ28MkodMuQGV5MWkQFYtkwUPU4XAP866X9Rbkmap6wIwlScqq47REWImCTRAU25sXj6Ti/OLuaR2D8cLIQmETgbXE1qZiKGn5GG0+86lm0tMPd3tjo8hCvOm5L+yruVqrRNiNtBxwPXScloi665cDrirjtETUai2pDc4dqtZT4P7r6gLKhMseZpUIWAJg/bPVweWEOW+sJ13WEagSXPwQSW2QBtIefNo6q0TWYfVwlhF444i6i7OA3CmcO8JOS/T2XvKc0Ne9tBi58Xzpfev62f1en8sP3jn7h8Xp77/tdF3uFM4dYaclwiDT19d91ZnKpP3DkDuFc0fYupaQkC+icSpGWAWIUxm4fpD4v5aoJ57dc7/cRloCAY5eGLByGhoaqplrV1eXdeyVnu2qVCqpY+dfeudjWwJky+VyzaRqwbWB33rOKKWtVYJkEWCl4SKdu/84AgpXKhX9k7C15TFzTKD/SGcgUfIY9239TFgtUSgUvEkxua2NYwDPm22TtE+AkU5V2PshFsFYhEmCsE0elYUosl5MoTrJY+uCU2GA6sVFnP6SXBLFrYRNhSWkPXgxcRWN41EXclclfOvhU4+T/Xv76GT1euU4HGPbPM+2OcYFOS718hLkGJBkTWJmO6kwEqkJS0UBSY5tMwNpkJqwVNiWatf5pEhNOCmQATMLSZC5j5RsH0dl+iMlG1bPJzRZ+Axs1SlsQ6Y+Xfz7WaX3CP4DCiAgqoWUWVUAAAAASUVORK5CYII=", "sk610": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAADHElEQVR4XuWaQWsUMRiGM64WESq14sVFL0JZFKRQC4vUgxf9Af4CrwXPHgQPggfBm9CrXjz6A9SDB4sstMIiWErRi7gea3FBxLKsJOO7fPnmm00ym22z2weWmUwyyZs3XzMJjVJF+kqZH0gqnVFhT9deqpXry+bR+oeNQ7lvLi5krfaOMQwamosLOmm0WoJb7R3B8IMF4iBaQwUfo3J0j8Bh3etRpg5zknNYImmHy0YWWA4fbLQGY7Qe56/Nn2qokzNz6s/fvUrXbu+zqbLT6ZhrvV431xO9ulUfygGej/Z/7LUsiQXBVcXu1zpqv9dRb89eEK1DvSiHDgHdMf3+7MwVyyyONUtoqjrrAvW64O1zojmsannVlz/lQ7h1tWm1BYdRDmx9+S6WG5RnTJzDhVni/FyzcljQ4dSxSpmt2bHpyofDu7+3UY3RGs1hV+yF5pfF/MgOc6eqwkdgbA7Homx2ijZLYD69d+OcVefjR2e8+vDg4U+r3LP3+Tw+tnl4XLhiPVoM/3pnFtnq9Zv8r/r2rYbYJ55/+ma+Bp/aGK7sMGaHJ3cuRYmO+6++ik5Hm4fHRXAM6+XlMHyd3f62a6ppXJwP6huc1stNjdPh1CnEcJnDvs7GAk53u11UKa8lUsfpcGxnQ2N79UV7sh0u7Dh8CXUKhM4anMJ6OHUqOzyqUxzfETs6DsfGd8Sm12HfGAOh5ctieuJnCeeXDuCLd3c537P5xlwoGJnnG/meb/rXEhzuNMfXeTjJgbNHbz1c5nRs4CyYvh1Hwsg7jn6/b34UKU2f8XcK5TeXCj7QZ7iXynl9OLIsGzSqG5fS+pkG+TzNRVsGbC6p7NpHL4FegiECSI0PG4VhYgd1EtchXl9diIsf6qgG7vniU56KC3FcFMwdpkid8XXUJ0ZdTPZ/QltrK64OFmiurptneFenaT00H3m8jAvUoam8p9NI4rTYqsJ8GGnHAXEU6oZEqLuckQQjFKhIV1hJnQxh5JCg8cuh4lwd8SW5Q0rS4aikDymJcU9OVSV3SCnoCE0Kx8CmzmGJpI4u/j9WOVig/wOLJvZ9p3l/pwAAAABJRU5ErkJggg==", "st610": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAC50lEQVR4Xu2aT2vUQBjGJ65diliQ6m3xpJT6BymuhUU8ePHiVfBT+CV69yh+Ay9+Ba8iC61SBWsp9aTxZi0IUlrWlXe2T5i8885kskna7NgfhGSSmcyTZ968SXZHKZuxUnoBrSonprDnL1+pB/dX9a6379ZPZXuwspQMN3e0YdAwWFmiotaaEzzc3BEMP1kgDqIJU/A5Uw5dETitbRpl02FO6xyWaLXDrpEFOYdPNlpLo7We580WLyyr+e4ldXC4L65/jz6X7snH3Kjn7e/H/jDX3BLsEnvUSdXRKFVpmtYquNfr6fMudG+JJnFyWYJwOds0of1agl0Oc7Z2v+ul6n4Q2u/MORwcw6oz8YJirgnOHMZdTNmCeHP5aiWjH/38ptsvdOTsAMenzhK4i+vGlR1c/QVnCdcVu1g/PNBLEb6HFImeeYeDs0Tm8HG2KGK1O19URRO9w7XF8M1PQ72UJXqHrRgmcHeKa0cMb90ZlDU3w9sfwwqJttO44Glj20XjgutGjOE6qRLbEmcOh4K3Pby1Afoo9fH/OPz44V9txMXbV/T69Ys9rzMu+Hs1HHc5Ha/D+NKYezKJMThbN67YBvE6DJpy9umzxfxgrU2++TjxO8yZNjsAy9kCZs5h6/dh+rnVB7IFp+zvFC5nf6191KdGHt77s42utNb4HXbhcj4U15MtPodbjBzD4/FYLyZS2dzH21j1N/qWD+Y+bEv1gh4cSZJknVLnUpn2ETjOy1x0zoCNvkruvQ8SGCQYIoDUuW8UfGKzcxquQzytixDTmukoAfdCCalviivjuCiYO2wiXUyooyExWsRs/xO6u3zXusBrXyZx9fVGP9tGmaDjdAzw+mgntTfrSu3B9e0P2bb30QwxEMTXOI6OeX0Ob8+NKGpPeAVzV6aBj0AIMECi8OWnquiq7TmFIeFzyIxPc3hdDpmhIxFyca2bpCRNjmr1JCWJeKbQtGEaWHQOS7Rq6uLxtMrsBf0fFgZ/Zit+mSQAAAAASUVORK5CYII=", "stick": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAAC2UlEQVR4XuWaQWsTQRiGZ40WERuC6CF6L4KXQhWCerJ/oAFvgn/EvyB4U/Dem9DevIgnlYC19GCJqefqoUVCIiKWEJnZvsvMNzPZmXZ2M7t5IOzOZnfn3WcnXyfNMqYzZUy8QFTtRA72/OUme3j/ntj04dPnuax3VleS3t6BEIYMndUV3hRZlcC9vQOD8HJBOITmyIEvyHH4FYF5rfO7LBumRGfYRNSGbXcWKIbLHa3eiKwX6WHXrtxml5da7O+/YdDleLI/M+GlyS1jfz+GPeU4LXDosCeNQ3YyOcw6HY1GSoBmsyna2G956Y4ii6JUCU5os77Q/imFGbaZ3e1/Fxn6+1/FEsZtpkszfF5gujTDrJF2BYObb7ZE+9GDTmr4NAmM20xXxrANrQ7fbHWCfPD4GOYMBgOl75/D36Ldbl0Vy/cf1bL15HFXbMeYHo/HOF5kLaxKFEXwKkGrAzUKs9iOMY12HsENF01ww7Q6AFol6BimY9dG5QwHrxKoDrT+wiDqLgy3222lKoDlRjqn+PXnW7FVIhS2v3SaYT69PA/UMAX11QafZsrkGo4drUqEwtekK1qViJ3ght+9eiquebefziWevcg+5UFYXMNvX68XahYsnuGyzC6e4bLNLo7heZmtv+F5m62v4VjM1s9wbGYra7hyv3Fos7XpdCpeMqa2vI0eo+2/s6ZN3uVtWDftRzFOL5MkyTrlnZvafBsH79M2Da0I2Fljyd0vTgGdAiMEMHU+6y7MCpudU7KO8HyZR65hDuy54rK/HM7HuDEwNSwjDw9cjKtRlzGaR+WqhPI1/2hjI+8C2fWt9MeV4243W7e1OXR/HMeX9H0bN7a3s7e8/i/BO0dHckhsM4WR96fQ87ng9a2ZWj0LcsiznM8rsOnW+5I3lPLwHhIIbQLjFRblcKahIY9vV6J7SMn0cFTUDymZqM8jNDE8BlY7wyaienTx9LHKbIL+H1T3EE+5bwOWAAAAAElFTkSuQmCC", "tape": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAACX0lEQVR4Xu2a30rDMBTGUxERbxxe+gDDy8EUhvgk/kEfyGuvFTefRGTghF3KHsBLmTdDvKmcsFNOT5ImadotLf3BaJO2y5cvpyeBRgiVVAj5Q6IqJ1TY/cNEXJyfyarXt/etnI8G/WQ6X0jDUMNo0Iei1JoTPJ0vNIZvFhSHogEqeIfKgR4h2zqHUaYOc6JzWEfUDptGFsk5vNlo9UZq3eWPHR2ciP29nvj9W0Zx/FpOcxJzLx0Qk1gwjaMIjsVZ1GEV3Dkc+C50Doc6aHueo6Q11xj+Xn0KsVr/XYnjcW9kFVtplgjF5qwpSzg7zB19vg6bGG/GSW6ETI5bXzpTz+vGtV1lLcF7Kp0VIthRG9JxIYzt49rdOtNtGu40x+iwr7PoEMc31rnTqMPq8LZxzhKALv+ZQEdgWaoDr/s6bdKhxHDsdILrRpnpfMHYrCpL2GhcSCh5mL/tvvm4asjISa3tcxghM46kTF6l8Jg3jSyh5Q5zuOO+mGbGgnaa6XDpPOzqUNU0Lkt0guumc7huOofrpnHfOJSQSNNU/ii6Mq3jzyj3z4aK8bQOz3X3cbQxnCRJ1ig0ritDHYDXeZmLzhkwG4rk9MNJoJNgFIHoGi8ahSKx2X8S11E8HG1YHQbQPVdc7qfifBzXCuYOU2h4YGdcHXWJURuNyxK55eXjpfohr4jbyWF2+enqR55DHT0HeJnWuXD30stuC5rpUAgXyzvCy3h/GYIE66DiuONYDqFywdw9W9mXygXbgBHgo+BDdJuUdJujot6kpKM9W2hi2AbWOod1RLV1cb2tMlug/wNvdO0jugclfwAAAABJRU5ErkJggg==", "unic": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAACxElEQVR4Xu2azUocQRDHe0IQyUly9AEkxwUTWMRX8QVyE2EhTxCQhNx8AcmbSFiIwh7FB8hRPC2Sy4RqpyY11dVT1TPjbM/qD5ad/q7+d013rbZzIaVz/oNklS6oYd8ufrrjo08+6+rX7408z2cHxXJ15wVDG+azA0h6WxsGL1d3guDjgsah0QA1+A01B2aEbOoZVpkqzMlOYYmsFY6tLNJQeFxvTcbb+pY3e//ug9vd2XOPfx9av/88LJ+azr6mjbz60qivjVePUxEYbDEWJtMZNsF7mMDauf29uSgSp7FLAJqyWD40sXFbdwkojM00pvz9+raX7dp4pH/vw50VHkppbUU5nX0YFdcUsr4TsXqD+bCmzFDlvRX2PrWuuiHf599/tPry4uxUbKetUG+Fh0ZbieRdItgFYgdFdSBwpb2ygNIO4Yon7xJjwxU3K1zPrOfR27U9Km1WeNPE9vl4tJaq7NCwIAl/HQUnXe6ECmvK4sy1ehrWfv4rLccSuRPEElGqmULADfg4tm1/jdGzn8n5cKhw+HZ6UNmhCVZMYfoKP5eSGrFxeSwzfYVTOT/ZTWqyWCVVD3h5Ci8uH/tJlsjkFH41+LmxxxJW+EnZN6pjTM4lgnjYetL1/Ztah3G2PR5mWBUamun7cMbIPlyWpf9QpDTN422C+teHgQ40D5+leqZtrSiKelAYXEpDHoDlPM2NbghwfeiKjzcmA00GoxGINHjbKrQZW/dJVEfj4VtDfOmoogCqZ8VSnxqXorhoMFeYIk3GqqjFRzWm/Z/Q8uI4OsHi89XTS1bVgbT07F2IlGG69l3SHvvDvmn/jVWtxgZM0ZpkAAzM89ugYkjt2sSijHbSUZUQmieVS4xmsKagVo6YDMblp34suQlXLJbG/rifWlTO7pKSdDkq60tKEttzhSaHa2Bbp7BEVlcXq2uVdYD+D5//VsXYBLStAAAAAElFTkSuQmCC", "unip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAACs0lEQVR4Xu2aT0rEMBSHUxFRV4NLFy7F5cAoDDIu9AKeQ8GbuBPGE3gAL6ALBxlwBJfi0oVLcSXipvLSvk76kvQlbZxJRz+QNv0z/fVLmqRSIXRSIeQfElU5UYOdD6/EYH9PbhrdP8xlvd/dTsZPL1IYZuh3t6Eos5YCj59eDMJnC4bD0IAaeEmNA3eEzGsdalk1TInOsImoDdtqFikZnm1r9UZmXaanbazviNWVjvj6/qhcvn2Ms1OvPe/zWHUk2OsV18nRAruEhZupDbnBd7iBTyE2O32jJEqplwA4s7g/NLbrUmobRiPSUANsZrGmgxkOZZqr0WCG0QBnyPWZsB0X3DBnqOn+xobfP5/lUy1RlsnWYb5xzbhMX8fG87gaamw4NFwNeBvWjFoGijTvLaamM9LX22zFch72w1hj1Li34VlDjVO0uUTRv0JbrTBjhfbLNYduLUc+d7eOdPPG1s/bZ2u+ZkKjj6Ayq2Y4dnTDnFm8c+44DtffmZpup2FttsY9/TDBB4pZmq/p3Fjd32ldG9YNW+a3aCQ0mmmG9hv+LZMctusWI25O+w37kpwdeZ3i+U8Bjb9nOL248TJs64VcaZ3h/8C/jftcwpWmbxwLP9J5Y5l7FHD7PWndQ1e7Dc9rztE6w/a35vgwv9OlaSr/VExldRs9Rzt+0tNuX92G66bjKMYmkSRJcVG4uKkM2wDcT8s0dEnApCeS3UengE6BMQRiunhVLVSFLX5TsY7hYcnBGgbQnisux6vhfIwbA1PDKmrzwJtxNerSRjla10uUBo7BsN4LzN1J5uXgMlvSMm7D/b6MTqdegw0cEAaDYngsw5Lur0uwwBgKoeVQBAtMqzuUUUqwwFVg+LptuNRLKYUoPlIyfRwV9UdKJhbnE5oYPgNbOMMmovp0Mf+sshiCfwAEsR7LPKgLKAAAAABJRU5ErkJggg==", "uniw": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAA8CAYAAAAdUliaAAACtUlEQVR4Xu2av2ocMRCHtcEcwU0OFynSpDOpjMExLCZVyAPkSfIkqVLkDdLnAYIrEw5ig3Fl3Llx4cJcmiOkuSDZv8vsSHMjaeU7re0Pjv0nrUaftJKwZYzP3Bj3A1VdNzSwz1+/mXcH++7W0c9fazlvd7ebyemFE4YY2t1te+li7QQ8Ob0ICF8tCA5BW2jAz2g4tkZgXee2lalhTnWGQ1RtWGpZ0DG82t6ajIt1g2fb2nxjno/G5s/f6dLj1XTism6+/pBU8uzyRye9Vh7KAV7AMcHayuTCK3hjKzAz5tW4DUridEYJi2YWz0sjlcvJNgwjzlAPJLNo6WKGS5nWWrSYYRjQDMV+E1K64oY1Q32f9zZ8Mzt3X7WDHCfjndsbo1Hw2Ar5tBbqbbg0WgskG+ZGpYmivRstbk3/p52euQspH8ZhtBg3nmx41XDjHG8tsRhfbZ8rMPXmTt08DqzdxZlu3UjjvLhaSzVTGr5IEg3XjmdYM4uaa+k0Yt9DTLtYvT5cO95qTQI1tQtuC1Zpqab7vmf4hgNfpwNmS8NbTGP4hu/LpIZULmZcMHzDqRz+vk7K0ial9nl8ht+/eJnmLP9PGo7BGX4K+L6JXkvEwmfK1LWGxuC6RG/D0toDaM9TeTyG17XmGJzhwf2PwzM8n8/djxK6pvd4Hi/98Z73bdF7OA+l4wS7RNM0i0Jt4aFre8+C5/yaB90RcLxnmrcnUQFGBYwgQKjwZa2wLNjFO4l1BG+PGqphC+zFEpOeBpdiPBgwN0yh3QOViTUa00c1BjdKdKbmj2eftAo6vu98cWlxpPdwbsH7aLrQcw2bHxSZOGgFACokoT2XyA6Y1joEt1qK7IA1cg1qZAdM+zvvz5Jx2iq5LVDdJqXQ5qiqNymFeDhbaGrYBvbgDIeoauvi3bbKxQL9Hw0XUOgfxkj5AAAAAElFTkSuQmCC", "__back": "data:image/png;base64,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"};
 if (Wn.PK743) for (const k of Object.keys(ART643)) { const n = PK743(k === '__back' ? 'back' : k); if (n) ART643[k] = n; }   // new pictures (Dec 24)
 const artOff = () => off() || !!Wn.__rl_no643art;
 const OLD2NEW = new Map();
 let backOld = null;
 try {
  if (Wn.V17 && typeof V17.packUrl === 'function') {
   const PU0 = V17.packUrl;
   for (const k in ART643) if (k !== '__back') { try { const o = PU0(k); if (o && o !== ART643[k]) OLD2NEW.set(o, ART643[k]); } catch (e) {} }
   V17.packUrl = function (k) { if (!artOff() && ART643[k] && k !== '__back') return ART643[k]; return PU0.apply(this, arguments); };
  }
 } catch (e) { fail('art', e); }
 function sweepArt(rootEl) {
  if (artOff()) return;
  try {
   rootEl.querySelectorAll('img').forEach(im => {
    const s = im.getAttribute('src'); if (!s || s.length < 60) return;
    const n = OLD2NEW.get(s); if (n) { im.setAttribute('src', n); im.style.imageRendering = 'pixelated'; return; }
    if (im.closest('.fl17 .bk')) { if (!backOld) backOld = s; if (s === backOld) { im.setAttribute('src', ART643.__back); im.style.imageRendering = 'pixelated'; } }
   });
  } catch (e) { fail('sweep', e); }
 }
 S.sweep = sweepArt;

 /* ---------- after every shop build ---------- */
 function coin(root) { const c = root.querySelector('.coin17'); return c ? c.outerHTML : '<span class="coin17"></span>'; }
 function teamsHtml(root) {
  const s = st(), have = s ? +s.chinos || 0 : 0, cn = coin(root);
  return teams().map(t => {
   const tm = t.tm || T(t.id), own = t.own(), ok = have >= t.cost;
   const btn = own ? '<span class="s643own">' + px('OWNED', 1.5, '#0b1a20') + '</span>'
    : '<button type="button" class="s6buy ' + (ok ? 'ok' : 'no') + '" data-a="s643buy" data-v="' + esc(t.id) + '"><small>BUY</small>' + cn + '<b>' + t.cost + '</b></button>' + (ok ? '' : '<small style="font-size:9px;color:#ff9a8a">NEED ' + (t.cost - have) + ' MORE</small>');
   return '<div class="s643t' + (own ? ' own' : '') + '" data-t643="' + esc(t.id) + '" style="--a:' + esc(tm.c1 || '#7f9aa6') + '"><img class="s643lg" alt="" src="' + logo(t.id, t.tm) + '">' + px(tm.name, 2, '#ffffff', '#000') + px(t.sub, 1.5, '#9fb4c0') + btn + '</div>';
  }).join('');
 }
 function build(root) {
  if (root.__s643) return;
  root.__s643 = 1;
  sweepArt(root);
  // 1) slots taken out of the shop
  try {
   const hide = new Set(SLOT643.hide || []), last = Wn.V580 && V580.last;
   if (hide.size && last) root.querySelectorAll('.s6hero[data-i]').forEach(h => { if (hide.has(last.big[+h.dataset.i])) h.hidden = true; });
   if (hide.size) root.querySelectorAll('[data-x631]').forEach(h => { if (hide.has('x631:' + h.dataset.x631)) h.hidden = true; });
  } catch (e) { fail('hide', e); }
  // 2) PACKS + ITEMS -> popup
  const ph = root.querySelector('[data-u580sec="packs"]'), ih = root.querySelector('[data-u580sec="items"]');
  const parts = [];
  for (const h of [ ph, ih ]) if (h) { parts.push(h); if (h.nextElementSibling && !h.nextElementSibling.matches('.s6sh')) parts.push(h.nextElementSibling); }
  if (!parts.length) return;
  const anchor = D.createElement('div'); anchor.className = 's643wrap';
  parts[0].parentNode.insertBefore(anchor, parts[0]);
  const pop = D.createElement('div'); pop.id = 'pop643'; pop.hidden = true;
  pop.innerHTML = '<div class="s643bx" role="dialog" aria-label="ALL PACKS"><div class="s643hd">' + px('ALL PACKS', 3, '#ffcc33', '#000') + '<button type="button" class="s643x" data-p643="x">' + px('CLOSE', 1.5, '#0b1a20') + '</button></div><div class="s643bd"></div></div>';
  const bd = pop.querySelector('.s643bd');
  parts.forEach(p => { if (p.dataset && p.dataset.u580sec) { p.dataset.s643sec = p.dataset.u580sec; delete p.dataset.u580sec; } bd.appendChild(p); });
  let singles = [];
  try { singles = Wn.__rl_no644single ? [] : takeSingles(bd); } catch (e) { fail('single', e); }
  try { sortPop(bd); } catch (e) { fail('sort', e); }
  if (bd.firstChild) bd.firstChild.style.marginTop = '8px';
  // banner art: up to 5 pack pictures from the popup
  let arts = artOff() ? [] : [ 'basic', 'rare', 'legendary', 'bxp601', 'st610' ].map(k => ART643[k]).filter(Boolean);
  if (arts.length < 3) arts = [...bd.querySelectorAll('.s6pk .s6pa img')].map(i => i.getAttribute('src')).filter(Boolean).slice(0, 5);
  const nPk = bd.querySelectorAll('.s6pk').length, nIt = bd.querySelectorAll('.s6i').length;
  const fan = arts.map((u, i) => { const n = arts.length, a = (i - (n - 1) / 2) * 9; return '<img alt="" src="' + u + '" style="left:' + (8 + i * 22) + 'px;transform:rotate(' + a + 'deg);z-index:' + (10 - Math.abs(i - 2)) + '">'; }).join('');
  anchor.innerHTML = '<div class="s643pk" data-p643="open" role="button" aria-label="ALL PACKS"><div class="s643fan">' + fan + '</div><div class="s643tx">' + px('ALL PACKS', 3.5, '#ffcc33', '#000') +
   '<div class="s643ch">' + (nPk ? '<span>' + nPk + ' PACKS</span>' : '') + (nIt ? '<span>' + nIt + ' ITEM PACKS</span>' : '') + '</div></div><span class="s643go">' + px('TAP FOR PACKS', 2, '#0b1a20') + '</span></div>' +
   (singles.length ? '<div class="s6sh">' + px('ITEMS', 3, '#3dffc8', '#000') + '<span class="s6line"></span></div><div class="s6it s644sg"></div>' : '') + '<div class="s6sh" data-u580sec="teams" id="teams643">' + px('TEAMS', 3, '#7dff7a', '#000') + '<span class="s6line"></span></div><div class="s643tm">' + teamsHtml(root) + '</div>';
  root.appendChild(pop);
  try { const sg = anchor.querySelector('.s644sg'); if (sg) singles.forEach(el => sg.appendChild(el)); } catch (e) { fail('single2', e); }
  // nav: PACKS / ITEMS open the popup, + TEAMS
  try {
   const nav = root.querySelector('.s6nav');
   if (nav && !nav.querySelector('[data-p643="teams"]')) {
    const tb = D.createElement('button'); tb.type = 'button'; tb.dataset.p643 = 'teams'; tb.innerHTML = px('TEAMS', 1.5, '#cfe');
    const fr = nav.querySelector('[data-u580go="free"]'); nav.insertBefore(tb, fr || null);
    nav.querySelectorAll('[data-u580go="packs"],[data-u580go="items"]').forEach(b => { b.dataset.p643 = 'open'; b.dataset.p643k = b.dataset.u580go; b.removeAttribute('data-u580go'); });
   }
  } catch (e) { fail('nav', e); }
  root.addEventListener('click', ev => {
   const b = ev.target.closest('[data-p643]'); if (!b) return;
   ev.preventDefault(); ev.stopPropagation();
   try { SFX && SFX.tap && SFX.tap(); } catch (e) {}
   const k = b.dataset.p643;
   if (k === 'open') openPop(root, b.dataset.p643k === 'items');
   else if (k === 'x') closePop(root);
   else if (k === 'teams') toTeams(root, null);
  }, true);
  pop.addEventListener('click', ev => { if (ev.target === pop) closePop(root); });
  if (S.pop) openPop(root, false, true);
  if (S.pend) { const id = S.pend; S.pend = null; setTimeout(() => toTeams(root, id), 60); }
  S.n++;
 }

 /* ---------- popup order (Charlie: passes first, then clear groups so players know what is inside) ---------- */
 const GROUPS643 = [
  { t: 'PASSES', sub: 'LEVELS + REWARDS', col: '#7dff7a', m: a => a === 'v17pass' || a === 'w602open' },
  { t: 'CARD PACKS', sub: 'ITEMS - EVERY KIND', col: '#ffcc33', ks: [ 'basic', 'rare', 'legendary' ] },
  { t: 'PLAYER PACKS', sub: 'NEW PLAYERS', col: '#6fc3ff', ks: [ 'pc38c', 'pc38r', 'pc38l', 'cu38' ] },
  { t: 'BOX PLAYER PACKS', sub: 'BOX PLAYERS', col: '#ff6e6e', ks: [ 'bxp601', 'bxl601' ] },
  { t: 'WINTER PACKS', sub: 'ITEMS - MOSTLY WINTER', col: '#ff6e6e', ks: [ 'st610', 'pr610', 'sk610' ] },
  { t: 'ITEM PACKS', sub: 'ONLY THAT KIND', col: '#3dffc8', items: 1 },
  { t: 'MORE PACKS', sub: '', col: '#cfe', rest: 1 }
 ];
 /* 1.6.2 (Charlie, Dec 10: WALK THE PLANK was in ALL PACKS under ITEM PACKS): only packs go in ALL PACKS. Single items
  * (a Live-Ops item like the WALK THE PLANK celly) stay in the shop under ITEMS, with one PREVIEW button. Kill __rl_no644single */
 function takeSingles(bd) {
  const out = [];
  bd.querySelectorAll('.s6i, .s6pk').forEach(el => {
   const b = el.querySelector('button[data-a]'); if (!b) return;
   const a = b.dataset.a, v = b.dataset.v;
   const pack = a === 'v17buy' ? !!(V17.PACKS && V17.PACKS[v]) : !/^lo502buy$/.test(a) || !!(V17.PACKS && V17.PACKS[v]);
   if (pack) return;
   const pv = [...el.querySelectorAll('[data-a="v600cprv"]')]; if (pv.length > 1) pv.filter(x => x.closest('.s6buyw')).slice(0, pv.length - 1).forEach(x => x.remove());
   out.push(el);
  });
  out.forEach(el => el.remove());
  return out;
 }
 function sortPop(bd) {
  if (Wn.__rl_no643sort) return;
  const tiles = [...bd.querySelectorAll('.s6pk, .s6i')];
  if (!tiles.length) return;
  const keyOf = el => { const b = el.querySelector('button[data-a]'); return b ? [ b.dataset.a, b.dataset.v ] : [ '', '' ]; };
  const used = new Set(), frag = D.createDocumentFragment();
  for (const g of GROUPS643) {
   let list;
   if (g.items) list = tiles.filter(el => !used.has(el) && el.classList.contains('s6i'));
   else if (g.rest) list = tiles.filter(el => !used.has(el));
   else if (g.m) list = tiles.filter(el => !used.has(el) && g.m(keyOf(el)[0])).sort((a, b) => (keyOf(a)[0] === 'v17pass' ? 0 : 1) - (keyOf(b)[0] === 'v17pass' ? 0 : 1));
   else list = g.ks.map(k => tiles.find(el => !used.has(el) && keyOf(el)[0] === 'v17buy' && keyOf(el)[1] === k)).filter(Boolean);
   list.forEach(el => used.add(el));
   if (!list.length || list.every(el => el.hidden || el.classList.contains('x631hide'))) { list.forEach(el => frag.appendChild(el)); continue; }
   const h = D.createElement('div'); h.className = 's6sh'; if (g.items) h.dataset.s643sec = 'items';
   h.innerHTML = px(g.t, 2.5, g.col, '#000') + (g.sub ? '<span class="s6shs">' + g.sub + '</span>' : '') + '<span class="s6line"></span>';
   const gr = D.createElement('div'); gr.className = g.items ? 's6it' : 's6grid';
   list.forEach(el => gr.appendChild(el));
   frag.appendChild(h); frag.appendChild(gr);
  }
  bd.innerHTML = ''; bd.appendChild(frag);
  if (bd.firstChild) bd.firstChild.style.marginTop = '8px';
 }
 function openPop(root, items, keep) {
  const pop = root.querySelector('#pop643'); if (!pop) return;
  pop.hidden = false; S.pop = true;
  const bd = pop.querySelector('.s643bd');
  if (keep && S.popTop) bd.scrollTop = S.popTop;
  else if (items) { const t = bd.querySelector('[data-s643sec="items"]'); bd.scrollTop = t ? t.offsetTop - 6 : 0; } else bd.scrollTop = 0;
  if (!bd.__s643) { bd.__s643 = 1; bd.addEventListener('scroll', () => { S.popTop = bd.scrollTop; }, { passive: true }); }
 }
 function closePop(root) { const pop = root.querySelector('#pop643'); if (pop) pop.hidden = true; S.pop = false; S.popTop = 0; }
 function scroller(el) {
  for (let e = el.parentElement; e && e !== D.body; e = e.parentElement) { const cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 2) return e; }
  return panel;
 }
 function toTeams(root, id) {
  const h = root.querySelector('#teams643'); if (!h) return;
  const sc = scroller(h), nav = root.querySelector('.s6nav');
  const y = h.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - (nav ? nav.offsetHeight + 4 : 0);
  try { sc.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); } catch (e) { sc.scrollTop = Math.max(0, y); }
  if (id) { const t = root.querySelector('.s643t[data-t643="' + id + '"]'); if (t) { t.classList.remove('hl'); void t.offsetWidth; t.classList.add('hl'); } }
 }
 const mo = new MutationObserver(() => {
  if (off()) return;
  try { const r = panel.querySelector('.u580root'); if (r && !r.__s643) build(r); else if (!r && !(Wn.__rl_no644pop ? false : (typeof screen !== 'undefined' && screen === 'shop17'))) S.pop = false; /* 1.6.2 (Dec 10): a re-render of the shop no longer closes ALL PACKS (kill __rl_no644pop) */ } catch (e) { fail('build', e); }
  sweepArt(panel);
 });
 mo.observe(panel, { childList: true, subtree: true });

 /* ---------- buy (normal panel action: SFX + re-render handled by the panel) ---------- */
 try {
  PANEL_ACT.s643buy = v => {
   if (off()) return;
   const t = teams().find(x => x.id === v); if (!t) return;
   const b = panel.querySelector('.s643t[data-t643="' + v + '"] button');
   if (b && !b.dataset.sure) { b.dataset.sure = '1'; b.innerHTML = px('TAP AGAIN TO BUY', 1.5, '#0b1a20'); setTimeout(() => { try { if (b.isConnected) { delete b.dataset.sure; const r = panel.querySelector('.u580root'); if (r) { const w = r.querySelector('.s643tm'); if (w) w.innerHTML = teamsHtml(r); } } } catch (e) {} }, 3000); return PANEL_KEEP; }
   try { t.buy(); } catch (e) { fail('buy', e); }
  };
 } catch (e) { fail('act', e); }

 /* ---------- Teams tab (N/A): show every team; a locked tap opens the shop's TEAMS ---------- */
 function goShop(id) {
  try {
   S.pend = id; S.pop = false;
   if (typeof PANEL_ACT !== 'undefined' && PANEL_ACT.v17shop) PANEL_ACT.v17shop();
  } catch (e) { fail('go', e); }
 }
 try {
  const tk = (Wn.NAX_REG || []).find(e => e.id === 'TKT');
  if (tk) {
   const sh0 = tk.show, lk0 = tk.lock, ol0 = tk.onLocked;
   tk.show = function () { if (off()) return sh0.apply(this, arguments); return !Wn.__rl_no565; };
   tk.lock = function () { if (off()) return lk0.apply(this, arguments); return tkOwn() ? null : [ TK_COST + ' DIMES' ]; };
   tk.onLocked = function () { if (off()) return ol0.apply(this, arguments); goShop('TKT'); };
  }
 } catch (e) { fail('tk', e); }
 try {
  const G = Wn.GHO16;
  if (G && typeof G.grid === 'function') {
   const GG0 = G.grid;
   G.grid = function () {
    if (off()) return GG0.apply(this, arguments);
    const h0 = Wn.hit, X = Wn.VETS489, lv0 = X && X.live;
    Wn.hit = function (key, x, y, w, h, fn, label) {
     if (/^TEAM-/.test(key) && /\(LOCKED\)$/.test(label || '')) { const id = key.slice(5); fn = () => goShop(id); }
     return h0.call(this, key, x, y, w, h, fn, label);
    };
    if (X && lv0 && !Wn.__rl_no564vetbuy) X.live = () => true;   // every Veterans team shows (locked ones too)
    try { return GG0.apply(this, arguments); } finally { Wn.hit = h0; if (X && lv0) X.live = lv0; }
   };
  }
 } catch (e) { fail('grid', e); }
})();
