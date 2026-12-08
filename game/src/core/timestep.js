/** Fixed-step accumulator. `step` runs at `hz`; `draw` receives the leftover fraction. */
export function startLoop(step, draw, hz = 240) {
  const dt = 1 / hz;
  let acc = 0;
  let last = performance.now();
  let raf = 0;
  const frame = (now) => {
    acc += Math.min(0.05, (now - last) / 1000);
    last = now;
    let n = 0;
    while (acc >= dt && n < 24) {
      step(dt);
      acc -= dt;
      n++;
    }
    if (n >= 24) acc = 0;
    draw(acc / dt);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
