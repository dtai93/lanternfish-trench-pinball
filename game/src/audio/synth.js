/** Small WebAudio helpers: tones, noise, and a one-shot envelope. */
export function createAudio() {
  let ctx = null;
  let noiseBuf = null;
  return {
    context() {
      if (!ctx) ctx = new AudioContext();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    },
    noise() {
      const c = this.context();
      if (noiseBuf) return noiseBuf;
      const n = c.sampleRate;
      noiseBuf = c.createBuffer(1, n, n);
      const data = noiseBuf.getChannelData(0);
      let s = 123456789;
      for (let i = 0; i < n; i++) {
        s = (s * 1103515245 + 12345) >>> 0;
        data[i] = (s / 4294967296) * 2 - 1;
      }
      return noiseBuf;
    },
  };
}

export function envGain(ctx, peak, attack, dur) {
  const g = ctx.createGain();
  const t = ctx.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}
