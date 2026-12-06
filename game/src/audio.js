// audio.js — every sound is synthesized live with WebAudio: no audio files,
// no network, just oscillators and filtered noise. The sea sighs, gulls cry,
// and each solved puzzle rings a little arpeggio.
let ctx = null;
let muted = false;
let seaNodes = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, when, dur, type, vol) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

export function soundClick() {
  const ac = ensure();
  if (!ac || muted) return;
  tone(620, ac.currentTime, 0.07, 'triangle', 0.12);
}

export function soundPickup() {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime;
  tone(523.25, t, 0.14, 'sine', 0.16);
  tone(783.99, t + 0.09, 0.2, 'sine', 0.16);
}

export function soundSuccess() {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.09, 0.28, 'sine', 0.15));
}

export function soundError() {
  const ac = ensure();
  if (!ac || muted) return;
  tone(180, ac.currentTime, 0.18, 'sawtooth', 0.08);
}

export function soundWin() {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime;
  [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, t + i * 0.12, 0.5, 'triangle', 0.14));
}

export function soundGull() {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime;
  tone(1400, t, 0.09, 'sine', 0.06);
  tone(1750, t + 0.1, 0.12, 'sine', 0.05);
}

// A slow breathing wash of filtered noise, like waves on the dock.
export function startSea() {
  const ac = ensure();
  if (!ac || seaNodes) return;
  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ac.createGain();
  gain.gain.value = 0.035;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start();
  lfo.start();
  seaNodes = { src, lfo };
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
