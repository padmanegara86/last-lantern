// The Last Lantern — audio: every sound is synthesized with WebAudio.
// No audio files, no network: clicks, a ratchet, a pour, a chime, and a
// soft storm pad that starts on the player's first click.
export function createAudio() {
  return {
    ctx: null,
    master: null,
    muted: false,
    padStarted: false,
  };
}

function ensureContext(audio) {
  if (audio.ctx) return audio.ctx;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audio.ctx = new Ctor();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = audio.muted ? 0 : 0.5;
  audio.master.connect(audio.ctx.destination);
  return audio.ctx;
}

export function resumeAudio(audio) {
  const ctx = ensureContext(audio);
  if (ctx && ctx.state === 'suspended') ctx.resume();
  startAmbientPad(audio);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
  return audio.muted;
}

function tone(audio, freq, startAt, length, type, volume) {
  const ctx = ensureContext(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + length);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + length + 0.05);
}

function noiseBurst(audio, startAt, length, volume, lowpass) {
  const ctx = ensureContext(audio);
  if (!ctx) return;
  const size = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  source.start(ctx.currentTime + startAt);
}

// A low, slow storm pad: two detuned sines and filtered noise, very quiet.
function startAmbientPad(audio) {
  if (audio.padStarted) return;
  const ctx = ensureContext(audio);
  if (!ctx) return;
  audio.padStarted = true;
  const padGain = ctx.createGain();
  padGain.gain.value = 0.05;
  padGain.connect(audio.master);
  for (const freq of [55, 82.5, 110.3]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.detune.value = Math.random() * 6 - 3;
    osc.connect(padGain);
    osc.start();
  }
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(padGain.gain);
  lfo.start();
}

export function playSound(audio, name) {
  if (!audio.ctx) return;
  switch (name) {
    case 'click':
      tone(audio, 660, 0, 0.09, 'triangle', 0.25);
      break;
    case 'unlock':
      tone(audio, 520, 0, 0.08, 'square', 0.12);
      tone(audio, 780, 0.09, 0.12, 'square', 0.12);
      break;
    case 'wipe':
      noiseBurst(audio, 0, 0.25, 0.2, 1200);
      noiseBurst(audio, 0.2, 0.25, 0.15, 900);
      break;
    case 'pour':
      noiseBurst(audio, 0, 0.5, 0.12, 500);
      tone(audio, 220, 0.1, 0.4, 'sine', 0.08);
      break;
    case 'crank':
      for (let i = 0; i < 6; i += 1) {
        tone(audio, 140 + i * 12, i * 0.09, 0.05, 'square', 0.1);
        noiseBurst(audio, i * 0.09, 0.04, 0.12, 800);
      }
      break;
    case 'ignite':
      tone(audio, 392, 0, 0.5, 'sine', 0.2);
      tone(audio, 523.25, 0.12, 0.5, 'sine', 0.2);
      tone(audio, 659.25, 0.24, 0.7, 'sine', 0.2);
      tone(audio, 783.99, 0.36, 0.9, 'sine', 0.18);
      break;
    case 'step':
      noiseBurst(audio, 0, 0.06, 0.08, 400);
      break;
    default:
      tone(audio, 440, 0, 0.08, 'triangle', 0.15);
      break;
  }
}
