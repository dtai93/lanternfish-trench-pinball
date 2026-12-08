/** Mulberry32 RNG. Same seed, same sequence, on every machine. */
export function createRng(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return {
    next() {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(a, b) {
      return a + (b - a) * this.next();
    },
    int(n) {
      return Math.floor(this.next() * n);
    },
    sign() {
      return this.next() < 0.5 ? -1 : 1;
    },
  };
}
