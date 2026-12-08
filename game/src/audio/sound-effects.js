/** Synthesized table sounds. Nothing is loaded from the network. */
import { createAudio, envGain } from './synth.js';

export function createSoundscape(bus) {
  const audio = createAudio();
  const api = {
    muted: false,
    unlocked: false,
    unlock() {
      audio.context();
      api.unlocked = true;
    },
    play(name) {
      if (api.muted || !api.unlocked) return;
      const c = audio.context();
      const t = c.currentTime;
      if (name === 'flip' || name === 'plunge') {
        tone(c, 150, 48, 0.07, 'sine', 0.16);
        noiseBurst(c, audio.noise(), 0.05, 220, 0.12);
      } else if (name === 'bumper') {
        tone(c, 420, 180, 0.16, 'sine', 0.18);
        tone(c, 640, 900, 0.09, 'triangle', 0.06);
      } else if (name === 'sling') {
        noiseBurst(c, audio.noise(), 0.04, 700, 0.1);
        tone(c, 220, 90, 0.06, 'square', 0.05);
      } else if (name === 'ramp') {
        noiseSweep(c, audio.noise(), 0.28);
      } else if (name === 'jackpot' || name === 'extra' || name === 'mission') {
        [523, 659, 784, 1046].forEach((f, i) => {
          const o = c.createOscillator();
          const g = envGain(c, 0.1, 0.01, 0.18);
          o.type = 'triangle';
          o.frequency.value = f;
          o.connect(g);
          g.connect(c.destination);
          o.start(t + i * 0.07);
          o.stop(t + i * 0.07 + 0.2);
        });
      } else if (name === 'drain') {
        tone(c, 280, 60, 0.45, 'sine', 0.16);
      } else if (name === 'tilt') {
        tone(c, 90, 70, 0.4, 'sawtooth', 0.08);
      } else if (name === 'danger' || name === 'fail') {
        tone(c, 180, 120, 0.12, 'square', 0.05);
      } else if (name === 'rollover' || name === 'tick' || name === 'nudge') {
        tone(c, name === 'tick' ? 880 : 740, name === 'tick' ? 700 : 500, 0.04, 'square', 0.04);
      } else if (name === 'saucer' || name === 'kick' || name === 'lock') {
        tone(c, 200, 520, 0.14, 'sine', 0.12);
      } else if (name === 'target' || name === 'skill' || name === 'zone') {
        tone(c, 660, 440, 0.1, 'triangle', 0.1);
      }
    },
  };
  bus.on('sfx', (name) => api.play(name));
  bus.on('mute', (muted) => { api.muted = muted; });
  return api;
}

function tone(ctx, f0, f1, dur, type, peak) {
  const o = ctx.createOscillator();
  const g = envGain(ctx, peak, 0.008, dur);
  o.type = type;
  o.frequency.setValueAtTime(f0, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), ctx.currentTime + dur);
  o.connect(g);
  g.connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + dur + 0.02);
}

function noiseBurst(ctx, buffer, dur, freq, peak) {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.7;
  const g = envGain(ctx, peak, 0.005, dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start();
  src.stop(ctx.currentTime + dur);
}

function noiseSweep(ctx, buffer, dur) {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 4;
  filter.frequency.setValueAtTime(240, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + dur);
  const g = envGain(ctx, 0.08, 0.02, dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start();
  src.stop(ctx.currentTime + dur);
}
