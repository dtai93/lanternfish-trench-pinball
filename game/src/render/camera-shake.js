/** Decaying table shake. The offset is a function of magnitude and time, so a still is stable. */
export function shakeOffset(mag, time) {
  if (mag < 0.25) return [0, 0];
  return [Math.sin(time * 73) * mag, Math.cos(time * 59) * mag * 0.65];
}
