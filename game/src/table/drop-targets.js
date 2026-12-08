/** Five pearl drop targets. The bank resets shortly after the last one falls. */
import { REST } from '../config.js';
import { sensorReady } from '../physics/ball-body.js';
import { hitBox } from '../physics/collision.js';

export function createPearls(spec) {
  return spec.map((p) => ({
    x: p.x, y: p.y, w: p.w || 16, h: p.h || 28, ang: p.ang || 0, letter: p.letter || '', up: true, flash: 0,
  }));
}

export function collidePearls(ball, pearls, game) {
  if (ball.ramp || ball.captured) return;
  let up = 0;
  for (let i = 0; i < pearls.length; i++) if (pearls[i].up) up++;
  for (let i = 0; i < pearls.length; i++) {
    const p = pearls[i];
    if (!p.up) continue;
    const hit = hitBox(ball, p.x, p.y, p.w / 2, p.h / 2, p.ang, REST.rubber, 0.2);
    if (!hit || hit.speed < 40) continue;
    if (!sensorReady(ball, 'pearl' + i, 0.2)) continue;
    p.up = false;
    p.flash = 1;
    up--;
    game.onContact({ type: 'pearl', x: p.x, y: p.y, id: i, cleared: up <= 0 });
  }
}

export function tickPearls(pearls, dt, clock) {
  for (let i = 0; i < pearls.length; i++) pearls[i].flash = Math.max(0, pearls[i].flash - dt * 2.5);
  if (clock.t > 0) {
    clock.t -= dt;
    if (clock.t <= 0) {
      for (let i = 0; i < pearls.length; i++) pearls[i].up = true;
    }
  }
}

export function pearlsUp(pearls) {
  let n = 0;
  for (let i = 0; i < pearls.length; i++) if (pearls[i].up) n++;
  return n;
}
