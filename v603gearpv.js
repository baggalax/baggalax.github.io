/* v603gearpv.js - BAGGA LAX 1.6 B6: PASS PREVIEWS (Winter Pass + regular pass)
 * BUGS (Charlie): box items previewed on a FIELD player; SANTA HAT and SANTA'S SLEIGH had no preview.
 * CAUSE: v602pass's preview bakes every gear item on the field frame 'bench_idle0' with a bare gear set. The Santa hat
 *   (and the box shoes, throat guards, goalie stick tint, cleat colour on box shoes) live in FRAME VARIANTS
 *   (v601winter / v601var / v603gearfx), which that bake never asked for -> the hat preview was a plain player. The sleigh
 *   is a RUN OUT (no gear slot): no bake, and the card fallback has no art for it -> an empty box.
 * FIX: right after v602pass opens its preview, its picture is replaced (same box, same CLOSE):
 *   - gear: baked through the same variant chain the game uses (hat -> v601var -> cleat colour), on a BOX player for
 *     Winter Pass / box items (box skater; box goalie for goalie-only items), on the field player for the regular pass
 *     (field goalie for goalie-only items). Team kit = the lobby team, as before.
 *   - SANTA'S SLEIGH: a small looping scene: the sleigh slides in with three players in harness, stops, then takes off.
 * Kill switch: window.__rl_no603pv = true. No ids, keys or net messages.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.GEARPV603 || !Wn.V17) return;
 const off = () => !!(Wn.__rl_no603pv || Wn.__rl_v124gb);
 const LOG = { err: 0, last: null, gear: 0, sleigh: 0 };
 const fail = (w, e) => { LOG.err++; LOG.last = w + ': ' + String(e && e.message || e).slice(0, 160); };
 const BY = id => (V17.BY && V17.BY[id]) || null;
 const scr = () => { try { return screen; } catch (e) { return ''; } };
 const boxLobby = () => { try { return !!(Wn.BOX601 && BOX601.lobby && BOX601.lobby()); } catch (e) { return false; } };
 function kitNow(box) { try { if (box && Wn.BOX601 && BOX601.myTeam && BOX601.myTeam() && typeof lobbyKit === 'function') return lobbyKit(BOX601.myTeam()); } catch (e) {} try { const tid = typeof lobbyTeam === 'function' && lobbyTeam(); if (tid && typeof lobbyKit === 'function') return lobbyKit(tid); } catch (e) {} return { jersey: '#2c6bd8', trim: '#ffffff', helm: '#2c6bd8', shorts: '#2c6bd8' }; }
 const goalieOnly = it => !!(it.gscGk || it.throat601);
 function frameFor(id, box) {
  const it = BY(id); if (!it || !it.slot) return null;
  const gr = {}; gr[it.slot] = id;
  try { if (!box && typeof lobbyMakeFrames === 'function') lobbyMakeFrames(); } catch (e) {}
  let n = goalieOnly(it) ? (box ? 'bxgoalie_stand_front' : 'lobby_goalie') : (box ? 'bx_lobby0' : 'bench_idle0');
  if (!RL12.FR[n]) n = 'bench_idle0';
  try { if (Wn.WINTER601 && WINTER601.variant && (it.hat601 || it.rib601)) n = WINTER601.variant(n, !!it.hat601, it.rib601 || '') || n; } catch (e) { fail('hat', e); }
  try { if (Wn.VAR601 && VAR601.variant) n = VAR601.variant(n, gr) || n; } catch (e) { fail('var', e); }
  try { if (Wn.GEARFX603 && GEARFX603.cleatVar) n = GEARFX603.cleatVar(n, gr) || n; } catch (e) { fail('k', e); }
  return { n, gr };
 }
 function gearCanvas(id, box) {
  if (Wn.PRO730 && PRO730.on() && PRO730.gearPic) { const h = PRO730.gearPic(id, kitNow(box), !!box, box ? '#dfe9f0' : '#2c7639'); if (h) { h.dataset.pv603 = 'chibi'; LOG.gear++; return h; } }
  const f = frameFor(id, box); if (!f) return null;
  const c = V17.bakeGear(f.n, kitNow(box), false, 0, f.gr, false, { nopad: true });
  if (!c) return null;
  const k = 5, out = D.createElement('canvas'); out.width = (c.width + 8) * k; out.height = (c.height + 6) * k;
  const x = out.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = box ? '#dfe9f0' : '#2c7639'; x.fillRect(0, 0, out.width, out.height);
  x.drawImage(c, 4 * k, 3 * k, c.width * k, c.height * k);
  out.dataset.pv603 = f.n; LOG.gear++;
  return out;
 }
 /* ---------- Santa's sleigh: looping scene (same art as v601xmas's run out) ---------- */
 function sleighCanvas(box) {
  const SW = 150, SH = 64, k = 3, out = D.createElement('canvas'); out.width = SW * k; out.height = SH * k; out.dataset.pv603 = 'sleigh';
  const x = out.getContext('2d'); x.imageSmoothingEnabled = false;
  const kit = kitNow(box), R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
  const run = box ? ['bx_run0', 'bx_run1', 'bx_run2', 'bx_run3'] : ['run0', 'run1', 'run2', 'run3'];
  const t0 = performance.now();
  const gy = 54, stop = 46;
  function sled(t) {
   if (t < 1.5) { const u = 1 - Math.pow(1 - t / 1.5, 3); return { x: stop - 110 * (1 - u), alt: 30 * (1 - u) }; }
   if (t < 3.4) return { x: stop, alt: 0 };
   const u = Math.min(1, (t - 3.4) / 1.2); return { x: stop + 140 * u * u, alt: 40 * u * u };
  }
  function frame() {
   if (!out.isConnected) return;
   const t = ((performance.now() - t0) / 1000) % 5.2;
   x.setTransform(k, 0, 0, k, 0, 0);
   R(0, 0, SW, SH, box ? '#dfe9f0' : '#2c7639'); R(0, gy + 1, SW, SH - gy, box ? '#c9d6e0' : '#25642f');
   const v = sled(t), X = Math.round(v.x), y = Math.round(gy - v.alt);
   R(X - 16, gy, 32, 2, 'rgba(0,0,0,.2)');
   R(X - 16, y - 1, 30, 1, '#ffcc33'); R(X - 17, y - 3, 1, 2, '#ffcc33'); R(X + 14, y - 4, 1, 3, '#ffcc33'); R(X + 15, y - 5, 1, 1, '#ffcc33');
   R(X - 10, y - 3, 1, 2, '#a07a1a'); R(X + 6, y - 3, 1, 2, '#a07a1a');
   R(X - 15, y - 11, 24, 8, '#000'); R(X - 14, y - 10, 22, 6, '#c8202a'); R(X - 14, y - 10, 22, 1, '#ff5a5a'); R(X - 14, y - 5, 22, 1, '#ffcc33');
   R(X - 17, y - 14, 4, 6, '#000'); R(X - 16, y - 13, 2, 4, '#c8202a'); R(X + 8, y - 9, 4, 5, '#000'); R(X + 8, y - 8, 3, 3, '#c8202a');
   R(X - 12, y - 13, 7, 3, '#2a8a3a'); R(X - 11, y - 14, 2, 1, '#ffcc33');
   R(X - 2, y - 19, 6, 8, '#000'); R(X - 1, y - 18, 4, 3, '#f0c090'); R(X - 1, y - 15, 4, 4, '#2a3a4a');
   R(X - 2, y - 21, 6, 2, '#ffffff'); R(X - 1, y - 24, 4, 3, '#e8262b'); R(X + 3, y - 25, 2, 2, '#ffffff');
   R(X + 3, y - 15, 30, 1, '#7a4a22');                                                    // reins to the team
   for (let i = 0; i < 3; i++) {                                                         // the team in harness (antlers on)
    const px = X + 24 + i * 12, py = y - (v.alt > 2 ? Math.sin(t * 9 + i) * 1.5 : 0) + (i % 2) * 2;
    const nm = run[Math.floor(t * 8 + i) % run.length];
    try { if (RL12.FR[nm]) RL12.draw(x, nm, px, py, kit, true, { skin: i % 4 }); } catch (e) {}
    const ay = Math.round(py - 24);
    R(px - 3, ay, 1, 3, '#7a4a22'); R(px - 4, ay - 1, 1, 1, '#7a4a22'); R(px + 3, ay, 1, 3, '#7a4a22'); R(px + 4, ay - 1, 1, 1, '#7a4a22');
   }
   if (v.alt > 3) for (let i = 0; i < 4; i++) R(X - 18 - i * 5, y - 6 + (i % 2) * 3, 1, 1, '#ffe14d');
   x.setTransform(1, 0, 0, 1, 0, 0);
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  LOG.sleigh++;
  return out;
 }
 function fix(t) {
  const m = D.querySelector('.pv602'); if (!m || !t || !t.id) return;
  const it = BY(t.id); if (!it) return;
  const box = scr() === 'win601' || !!it.w601 || boxLobby();
  let cv = null;
  if (/^run_w601sleigh$/.test(t.id)) cv = sleighCanvas(box);
  else if (it.slot && it.slot !== 'celly') cv = gearCanvas(t.id, box);
  if (!cv) return;
  const holder = m.querySelector('.cv'); if (!holder) return;
  holder.innerHTML = ''; holder.appendChild(cv);
  // the card fallback (no picture before) is no longer needed when we have one
  try { for (const el of m.querySelectorAll('.bx > .c17, .bx > .card17, .bx > div:not(.tt):not(.cv)')) if (el.querySelector && el.querySelector('img,canvas') && !el.contains(cv)) el.remove(); } catch (e) {}
 }
 D.addEventListener('click', e => {
  try {
   if (off() || !Wn.PASS602) return;
   const el = e.target && e.target.closest && e.target.closest('#w601List .bt17, #passList .bt17');
   if (!el || e.target.closest('button,[data-a]')) return;
   const T = PASS602.tiersNow(); const i = +el.dataset.i602; if (!T || !(i >= 0)) return;
   fix(T[i]);
  } catch (x) { fail('tap', x); }
 }, true);
 Wn.GEARPV603 = { LOG: LOG, fix: fix, frameFor: frameFor };
})();
