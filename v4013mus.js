(function() {
 'use strict';
 const off = () => !!window.__rl_no4013mus || !!window.__rl_v124gb;
 if (off()) {
  window.V4013MUS = {
   on: () => false
  };
  return;
 }
 // Dec 24 (Charlie): his new song (150 BPM), the old lobby song is gone. Plays from the loading screen until a game starts. The file
 // holds the start + one 25.6 s round + a bit of the next round, so the loop has no gap wherever the phone's decoder begins.
 const SRC = 'audio/music/menu150.m4a?v=17630', SR0 = 44100, N = 1129032, LOOP0 = .59;
 const FADE_IN = .5, FADE_OUT = .6, VOL0 = .25;
 const KEY = 'mus4013';
 const S = (() => {
  let s = null;
  try {
   s = LS.get(KEY, null);
  } catch (e) {}
  s = s && typeof s === 'object' ? s : {};
  return {
   on: s.on !== false,
   vol: typeof s.vol === 'number' && s.vol >= 0 && s.vol <= 1 ? s.vol : VOL0
  };
 })();
 const save = () => {
  try {
   LS.set(KEY, {
    on: S.on,
    vol: S.vol
   });
  } catch (e) {}
 };
 const M = {
  buf: null,
  loading: false,
  failed: 0,
  tapped: false,
  ctx: null,
  src: null,
  gain: null,
  ls: 0,
  le: 0,
  t0: 0,
  p0: 0,
  level: 0,
  rampFrom: 0,
  rampTo: 0,
  rampT0: 0,
  rampT1: 0,
  target: 0,
  playing: false,
  pos: null,
  starts: 0,
  stops: 0,
  why: ''
 };
 const ac = () => {
  try {
   return typeof AC !== 'undefined' ? AC : null;
  } catch (e) {
   return null;
  }
 };
 const isMuted = () => {
  try {
   return !!muted;
  } catch (e) {
   return false;
  }
 };
 const masterVol = () => {
  try {
   return MASTER_VOL;
  } catch (e) {
   return .58;
  }
 };
 const vis = () => !document.hidden && document.visibilityState !== 'hidden';
 function lobby() {
  try {
   const I = window.__rl30intro; if (I && I.shown && !I.done) return true;   // the loading screen
   if (typeof screen === 'string' && screen === 'pregame' && !(window.RLNET && RLNET.inGame)) return true;   // GET READY: not in the game yet
   if (typeof game !== 'undefined' && game) return false;
   if (typeof screen !== 'string') return false;
   if (screen === 'netview' || typeof GAME_SCREENS !== 'undefined' && GAME_SCREENS.includes(screen)) return false;
   if (window.RLNET && RLNET.inGame) return false;
   if (window.TUT26 && TUT26.active && TUT26.active()) return false;
   return true;
  } catch (e) {
   return false;
  }
 }
 function want() {
  const a = ac();
  return S.on && !isMuted() && vis() && lobby() && !!a && a.state === 'running';
 }
 function load() {
  const a = ac();
  if (M.buf || M.loading || !a || M.failed > 2) return;
  M.loading = true;
  fetch(SRC).then(r => {
   if (!r.ok && r.status !== 0) throw new Error('HTTP ' + r.status);
   return r.arrayBuffer();
  }).then(ab => new Promise((res, rej) => {
   let done = false;
   const ok = b => {
    if (!done) {
     done = true;
     res(b);
    }
   }, no = e => {
    if (!done) {
     done = true;
     rej(e || new Error('decode'));
    }
   };
   try {
    const p = a.decodeAudioData(ab, ok, no);
    if (p && p.then) p.then(ok, no);
   } catch (e) {
    no(e);
   }
  })).then(b => {
   M.ls = LOOP0;
   M.le = M.ls + N / SR0;
   if (M.le > b.duration) {
    M.le = b.duration;
   }
   M.buf = b;
   M.loading = false;
  }).catch(e => {
   M.loading = false;
   M.failed++;
   M.why = String(e && e.message || e);
  });
 }
 function now() {
  const a = M.ctx;
  return a ? a.currentTime : 0;
 }
 function levelAt(t) {
  if (t >= M.rampT1) return M.rampTo;
  if (t <= M.rampT0) return M.rampFrom;
  return M.rampFrom + (M.rampTo - M.rampFrom) * (t - M.rampT0) / (M.rampT1 - M.rampT0);
 }
 function ramp(to, dur) {
  const t = now(), from = levelAt(t);
  M.rampFrom = from;
  M.rampTo = to;
  M.rampT0 = t;
  M.rampT1 = t + dur;
  M.target = to;
  try {
   const g = M.gain.gain;
   if (g.cancelScheduledValues) g.cancelScheduledValues(t);
   g.setValueAtTime(Math.max(0, from), t);
   g.linearRampToValueAtTime(Math.max(0, to), t + dur);
  } catch (e) {}
 }
 function posNow() {
  if (!M.src) return M.pos;
  const L = M.le - M.ls, p = M.p0 + (now() - M.t0);
  if (p < M.le) return p;
  return M.ls + (p - M.ls) % L;
 }
 function start() {
  const a = ac();
  if (!a || !M.buf) return;
  if (M.ctx !== a) {
   kill();
   M.ctx = a;
  }
  try {
   if (!M.gain) {
    M.gain = a.createGain();
    M.gain.gain.value = 0;
    M.gain.connect(a.destination);
    M.level = 0;
    M.rampFrom = M.rampTo = 0;
    M.rampT0 = M.rampT1 = 0;
   }
   const s = a.createBufferSource();
   s.buffer = M.buf;
   s.loop = true;
   s.loopStart = M.ls;
   s.loopEnd = M.le;
   s.connect(M.gain);
   let p = M.pos == null ? 0 : M.pos;   // the first time from the very start of the song
   if (!(p >= 0 && p < M.le)) p = M.ls;
   M.t0 = a.currentTime;
   M.p0 = p;
   s.start(M.t0, p);
   M.src = s;
   M.playing = true;
   M.starts++;
   ramp(S.vol * masterVol(), FADE_IN);
  } catch (e) {
   M.why = String(e && e.message || e);
   kill();
  }
 }
 function stop() {
  if (!M.src) return;
  M.pos = posNow();
  try {
   M.src.stop();
  } catch (e) {}
  try {
   M.src.disconnect();
  } catch (e) {}
  M.src = null;
  M.playing = false;
  M.stops++;
 }
 function kill() {
  if (M.src) {
   try {
    M.pos = posNow();
   } catch (e) {}
   try {
    M.src.stop();
   } catch (e) {}
   try {
    M.src.disconnect();
   } catch (e) {}
  }
  try {
   if (M.gain) M.gain.disconnect();
  } catch (e) {}
  M.src = null;
  M.gain = null;
  M.ctx = null;
  M.playing = false;
  M.target = 0;
  M.rampFrom = M.rampTo = 0;
 }
 function frame() {
  try {
   const a = ac();
   if (M.ctx && M.ctx !== a) kill();
   if (M.tapped && a && !M.buf && S.on) load();
   const w = want() && !!M.buf;
   if (w) {
    const goal = S.vol * masterVol();
    if (!M.src) start(); else if (Math.abs(M.target - goal) > 1e-4) ramp(goal, M.target < 1e-4 ? FADE_IN : .25);
   } else if (M.src) {
    if (M.ctx && M.ctx.state !== 'running') {
     stop();
    } else if (M.target > 1e-4) ramp(0, FADE_OUT); else if (now() >= M.rampT1 + .05) stop();
   }
   M.level = M.src ? levelAt(now()) : 0;
  } catch (e) {}
 }
 const loop = () => {
  frame();
  requestAnimationFrame(loop);
 };
 requestAnimationFrame(loop);
 setInterval(frame, 250);
 if (S.on && !isMuted()) {
  M.tapped = true;
  try { audioInit(); } catch (e) {}
  frame();
 }
 [ 'touchend', 'click', 'pointerup', 'keydown' ].forEach(ev => window.addEventListener(ev, e => {
  if (e && e.isTrusted === false) return;
  M.tapped = true;
  setTimeout(frame, 0);
 }, true));
 document.addEventListener('visibilitychange', () => setTimeout(frame, 0));
 window.addEventListener('pagehide', () => {
  if (M.src && M.target > 1e-4) ramp(0, FADE_OUT);
 });
 function setOn(v) {
  S.on = !!v;
  save();
  if (S.on) {
   M.tapped = true;
   try {
    audioInit();
   } catch (e) {}
  }
  frame();
  return S.on;
 }
 const DS0 = window.drawSettings;
 if (typeof DS0 === 'function') window.drawSettings = function(inGame) {
  const r = DS0.apply(this, arguments);
  try {
   if (!off() && !window.__rl_no32cp) {
    const w = Math.max(110, Math.min(148, Math.floor(W / 2 - 42))), h = 17, x = W - 6 - w, y = 1, on = S.on, mu = isMuted();
    const bg = on ? '#7dff7a' : '#3a4a55', fg = on ? '#0b1a20' : '#cfe';
    hit(on ? 'MUSIC: ON' : 'MUSIC: OFF', x, y, w, h, () => {
     setOn(!S.on);
    });
    rect(x, y + 2, w, h, '#000');
    rect(x, y, w, h, bg);
    rect(x, y, w, 1, 'rgba(255,255,255,.35)');
    text(on ? 'MUSIC: ON' : 'MUSIC: OFF', x + w / 2, y + 2, 1, on ? '#0b1a20' : '#ffe14d', 'center');
    const subs = !on ? [ 'TAP TO TURN ON' ] : mu ? [ 'SOUND IS OFF', 'SOUND OFF' ] : [ 'HOME + MENUS ONLY', 'MENUS ONLY' ];
    const sub = subs.find(s => textW(s) <= w - 4) || subs[subs.length - 1];
    text(sub, x + w / 2, y + 10, 1, on ? mu ? '#7a3a00' : '#1d4a2a' : '#cfe', 'center');
   }
  } catch (e) {
   console.error(e);
  }
  return r;
 };
 const DP0 = window.drawPause;
 if (typeof DP0 === 'function') window.drawPause = function() {
  let sp = false;
  try {
   sp = !!pauseSet;
  } catch (e) {}
  if (off() || sp) return DP0.apply(this, arguments);
  const B0 = window.button;
  let sb = null, r;
  window.button = function(label, x, y, w, h, fn, opt) {
   if (!sb && typeof label === 'string' && /^SOUND: /.test(label)) {
    const hw = Math.floor((w - 3) / 2);
    if (textW(label) + 4 <= hw && textW('MUSIC: OFF') + 4 <= w - hw - 3) {
     sb = {
      x: x,
      y: y,
      w: w,
      h: h,
      hw: hw
     };
     return B0.call(this, label, x, y, hw, h, fn, opt);
    }
   }
   return B0.apply(this, arguments);
  };
  try {
   r = DP0.apply(this, arguments);
  } finally {
   window.button = B0;
  }
  if (sb) {
   const on = S.on;
   B0(on ? 'MUSIC: ON' : 'MUSIC: OFF', sb.x + sb.hw + 3, sb.y, sb.w - sb.hw - 3, sb.h, () => {
    setOn(!S.on);
   }, {
    bg: on ? '#7dff7a' : '#5a6670'
   });
  }
  return r;
 };
 window.V4013MUS = {
  on: () => !off(),
  S: S,
  M: M,
  setOn: setOn,
  lobby: lobby,
  want: want,
  frame: frame,
  state() {
   const a = ac();
   return {
    on: S.on,
    vol: S.vol,
    tapped: M.tapped,
    loaded: !!M.buf,
    loading: M.loading,
    failed: M.failed,
    why: M.why,
    playing: !!M.src,
    level: M.src ? levelAt(now()) : 0,
    target: M.target,
    gainValue: M.gain ? M.gain.gain.value : null,
    connected: !!(M.gain && M.src),
    ctxState: a ? a.state : null,
    sameCtx: !!(M.ctx && M.ctx === a),
    lobby: lobby(),
    want: want(),
    ls: M.ls,
    le: M.le,
    pos: M.src ? posNow() : M.pos,
    bufLen: M.buf ? M.buf.length : 0,
    bufRate: M.buf ? M.buf.sampleRate : 0,
    starts: M.starts,
    stops: M.stops
   };
  }
 };
})();
