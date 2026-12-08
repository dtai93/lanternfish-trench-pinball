/** Fixed-step accumulator. `speed` multiplies game time for test runs only. */
export function startLoop(step, draw, hz = 240, speed = 1) {
  const dt = 1 / hz;
  const rate = speed > 1 ? speed : 1;
  const cap = Math.ceil(24 * rate);
  let acc = 0;
  let last = performance.now();
  let raf = 0;
  const frame = (now) => {
    acc += Math.min(0.05 * rate, ((now - last) / 1000) * rate);
    last = now;
    let n = 0;
    while (acc >= dt && n < cap) {
      step(dt);
      acc -= dt;
      n++;
    }
    if (n >= cap) acc = 0;
    draw(acc / dt);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
