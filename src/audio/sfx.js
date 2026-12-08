// Synthesized sound effects with the Web Audio API: no audio files, nothing extra to download.
let ctx = null;
let master = null;
let noiseBuf = null;
let muted = false;
try {
  muted = localStorage.getItem('rr_muted') === '1';
} catch {
  /* storage blocked (private mode) - ignore */
}

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

// Browsers only allow audio after a click/keypress, so call this from one.
export function unlock() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

function tone({ type = 'sine', from, to = from, dur = 0.15, vol = 0.2, delay = 0 }) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise({ dur = 0.15, vol = 0.2, filter = 'lowpass', from = 2000, to = from, delay = 0 }) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(master);
  s.start(t);
  s.stop(t + dur + 0.02);
}

const notes = (list, type, vol, step = 0.12, dur = 0.2) =>
  list.forEach((f, i) => tone({ type, from: f, dur, vol, delay: i * step }));

const SOUNDS = {
  shot: () => { tone({ type: 'square', from: 680, to: 140, dur: 0.09, vol: 0.1 }); noise({ dur: 0.06, vol: 0.07, filter: 'highpass', from: 3000 }); },
  shotFoe: () => tone({ type: 'square', from: 480, to: 120, dur: 0.08, vol: 0.05 }),
  hit: () => { noise({ dur: 0.09, vol: 0.15, filter: 'bandpass', from: 1200 }); tone({ type: 'sawtooth', from: 300, to: 80, dur: 0.1, vol: 0.12 }); },
  hurt: () => { tone({ type: 'sawtooth', from: 220, to: 60, dur: 0.2, vol: 0.22 }); noise({ dur: 0.12, vol: 0.15, from: 900 }); },
  ping: () => tone({ type: 'triangle', from: 1400, to: 900, dur: 0.05, vol: 0.05 }),
  dash: () => noise({ dur: 0.22, vol: 0.18, filter: 'bandpass', from: 400, to: 2600 }),
  flash: () => { tone({ type: 'sine', from: 2200, to: 3800, dur: 0.35, vol: 0.12 }); noise({ dur: 0.3, vol: 0.1, filter: 'highpass', from: 4000 }); },
  slow: () => { tone({ type: 'sine', from: 600, to: 120, dur: 0.55, vol: 0.18 }); tone({ type: 'sine', from: 300, to: 60, dur: 0.55, vol: 0.12 }); },
  wall: () => { tone({ type: 'square', from: 180, to: 300, dur: 0.15, vol: 0.09 }); tone({ type: 'square', from: 360, to: 540, dur: 0.2, vol: 0.09, delay: 0.08 }); },
  down: () => { noise({ dur: 0.5, vol: 0.28, from: 900, to: 120 }); tone({ type: 'sawtooth', from: 220, to: 40, dur: 0.5, vol: 0.22 }); },
  tick: () => tone({ type: 'square', from: 880, dur: 0.08, vol: 0.1 }),
  go: () => { tone({ type: 'square', from: 1320, dur: 0.28, vol: 0.14 }); tone({ type: 'square', from: 880, dur: 0.28, vol: 0.08 }); },
  roundWin: () => notes([523, 659, 784], 'triangle', 0.16),
  roundLose: () => notes([392, 294, 220], 'sawtooth', 0.09, 0.15, 0.25),
  victory: () => notes([523, 659, 784, 1046, 784, 1046], 'triangle', 0.17, 0.13, 0.3),
  defeat: () => notes([330, 277, 233, 165], 'sawtooth', 0.1, 0.22, 0.4),
  buy: () => { tone({ type: 'square', from: 988, dur: 0.06, vol: 0.09 }); tone({ type: 'square', from: 1319, dur: 0.16, vol: 0.09, delay: 0.06 }); },
  deny: () => tone({ type: 'sawtooth', from: 160, to: 110, dur: 0.14, vol: 0.12 }),
  click: () => tone({ type: 'square', from: 520, to: 700, dur: 0.04, vol: 0.06 }),
};

export function play(name) {
  if (!ctx || muted) return;
  SOUNDS[name]?.();
}

// Maps sim events to sounds (the player is side 0).
export function playEvent(e) {
  switch (e.type) {
    case 'shot': play(e.by === 0 ? 'shot' : 'shotFoe'); break;
    case 'hit': play(e.target === 0 ? 'hurt' : 'hit'); break;
    case 'blocked': play('ping'); break;
    case 'ability': play(e.ability); break;
    case 'down': play('down'); break;
  }
}

export const isMuted = () => muted;

export function setMuted(m) {
  muted = m;
  try {
    localStorage.setItem('rr_muted', m ? '1' : '0');
  } catch {
    /* ignore */
  }
  if (master) master.gain.value = m ? 0 : 0.5;
}
