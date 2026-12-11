// Tiny Web Audio synth. No audio files, just short stylised bird-like calls.
let ctx = null;
let master = null;
let muted = true; // ambient sounds (hover, clicks) are opt-in; explicit buttons always play

export function setMuted(value) {
  muted = value;
}
export const isMuted = () => muted;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function note(c, { t, f0, f1 = f0, dur = 0.15, type = 'sine', vol = 0.2, vib = 0, vibRate = 30, filter }) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.025, dur / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  if (vib) {
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = vibRate;
    lfoGain.gain.value = vib;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + dur + 0.05);
  }
  if (filter) {
    const f = c.createBiquadFilter();
    f.type = filter.type;
    f.frequency.value = filter.f;
    f.Q.value = filter.q ?? 1;
    osc.connect(f);
    f.connect(gain);
  } else {
    osc.connect(gain);
  }
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const PATTERNS = {
  screech: (c, t) => {
    note(c, { t, f0: 3600, f1: 2100, dur: 0.85, type: 'sawtooth', vol: 0.09, vib: 140, vibRate: 40, filter: { type: 'bandpass', f: 3000, q: 2 } });
    note(c, { t: t + 1.0, f0: 3300, f1: 1900, dur: 0.6, type: 'sawtooth', vol: 0.07, vib: 120, vibRate: 36, filter: { type: 'bandpass', f: 2800, q: 2 } });
  },
  squawk: (c, t) => {
    [0, 0.34, 0.62].forEach((d, i) =>
      note(c, { t: t + d, f0: 900 + i * 120, f1: 1500 - i * 200, dur: 0.22, type: 'square', vol: 0.08, vib: 60, vibRate: 25, filter: { type: 'lowpass', f: 2400 } })
    );
  },
  trill: (c, t) => {
    for (let i = 0; i < 9; i++) {
      const base = 3000 + (i % 3) * 500 + Math.random() * 300;
      note(c, { t: t + i * 0.085, f0: base, f1: base + 900, dur: 0.07, vol: 0.13 });
    }
    note(c, { t: t + 0.95, f0: 4600, f1: 3000, dur: 0.18, vol: 0.12 });
  },
  hoot: (c, t) => {
    [0, 0.5, 1.15].forEach((d, i) =>
      note(c, { t: t + d, f0: 420, f1: i === 2 ? 300 : 380, dur: i === 2 ? 0.7 : 0.32, vol: 0.28, vib: 6, vibRate: 5 })
    );
  },
  honk: (c, t) => {
    [0, 0.42].forEach((d) =>
      note(c, { t: t + d, f0: 340, f1: 230, dur: 0.34, type: 'sawtooth', vol: 0.11, filter: { type: 'lowpass', f: 900 } })
    );
  },
};

export function chirp(kind = 'trill', force = false) {
  if (muted && !force) return;
  const c = ensure();
  if (!c) return;
  (PATTERNS[kind] || PATTERNS.trill)(c, c.currentTime + 0.02);
}
