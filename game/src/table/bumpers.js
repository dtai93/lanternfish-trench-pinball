/** Jellyfish pop bumpers. A hit is a fixed outward kick, not a plain bounce. */
import { sensorReady } from '../physics/ball-body.js';

export function createBumpers(spec) {
  return spec.map((b) => ({ x: b.x, y: b.y, r: b.r, flash: 0, pulse: 0 }));
}

export function collideBumpers(ball, bumpers, game) {
  if (ball.ramp || ball.captured) return;
  for (let i = 0; i < bumpers.length; i++) {
    const b = bumpers[i];
    let dx = ball.x - b.x;
    let dy = ball.y - b.y;
    let d = Math.hypot(dx, dy);
    const reach = ball.r + b.r;
    if (d >= reach) continue;
    if (d < 1e-4) {
      dx = 1;
      dy = 0;
      d = 1;
    }
    const nx = dx / d;
    const ny = dy / d;
    ball.x = b.x + nx * (reach + 0.6);
    ball.y = b.y + ny * (reach + 0.6);
    if (!sensorReady(ball, 'bum' + i, 0.11)) continue;
    const kick = 840;
    ball.vx = nx * kick + ball.vx * 0.08;
    ball.vy = ny * kick + ball.vy * 0.08;
    b.flash = 1;
    b.pulse = 1;
    game.onContact({ type: 'bumper', x: b.x, y: b.y, id: i });
  }
}

export function tickBumpers(bumpers, dt) {
  for (let i = 0; i < bumpers.length; i++) {
    const b = bumpers[i];
    b.flash = Math.max(0, b.flash - dt * 2.4);
    b.pulse = Math.max(0, b.pulse - dt * 1.3);
  }
}
