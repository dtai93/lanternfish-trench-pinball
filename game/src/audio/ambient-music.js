/** Deep-sea drone. A slow pulse joins it during Leviathan multiball. */
import { createAudio } from './synth.js';

export function createAmbient(bus) {
  const audio = createAudio();
  let pad = null;
  const api = {
    muted: false,
    started: false,
    start() {
      if (api.started) return;
      const c = audio.context();
      const master = c.createGain();
      master.gain.value = 0.045;
      const a = c.createOscillator();
      const b = c.createOscillator();
      a.type = 'sine';
      b.type = 'sine';
      a.frequency.value = 55;
      b.frequency.value = 82.4;
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 280;
      a.connect(filter);
      b.connect(filter);
      filter.connect(master);
      master.connect(c.destination);
      a.start();
      b.start();
      pad = { ctx: c, master, a, b, filter };
      api.started = true;
    },
    update(dt, game) {
      if (!pad || api.muted) {
        if (pad) pad.master.gain.value = 0;
        return;
      }
      const base = game.mode === 'attract' ? 0.03 : 0.05;
      const wobble = 0.008 * Math.sin(game.time * 0.35);
      pad.master.gain.value = base + wobble;
      if (game.multiball && Math.floor(game.time * 1.6) !== Math.floor((game.time - dt) * 1.6)) {
        const c = pad.ctx;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        o.frequency.value = 48;
        g.gain.setValueAtTime(0.12, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.28);
        o.connect(g);
        g.connect(c.destination);
        o.start();
        o.stop(c.currentTime + 0.3);
      }
    },
  };
  bus.on('mute', (muted) => { api.muted = muted; });
  return api;
}
