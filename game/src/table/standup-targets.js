/** Angler standup targets. Both light the left-outlane kickback. */
import { REST } from '../config.js';
import { sensorReady } from '../physics/ball-body.js';
import { hitBox } from '../physics/collision.js';

export function createAnglers(spec) {
  return spec.map((a) => ({
    x: a.x, y: a.y, w: a.w || 20, h: a.h || 30, ang: a.ang || 0, lit: false, flash: 0,
  }));
}

export function collideAnglers(ball, anglers, game) {
  if (ball.ramp || ball.captured) return;
  for (let i = 0; i < anglers.length; i++) {
    const a = anglers[i];
    const hit = hitBox(ball, a.x, a.y, a.w / 2, a.h / 2, a.ang, REST.rubber, 0.22);
    if (!hit || hit.speed < 35) continue;
    if (!sensorReady(ball, 'angler' + i, 0.22)) continue;
    a.lit = true;
    a.flash = 1;
    const both = anglers.every((t) => t.lit);
    game.onContact({ type: 'angler', x: a.x, y: a.y, id: i, both });
    if (both) {
      for (let k = 0; k < anglers.length; k++) anglers[k].lit = false;
    }
  }
}

export function tickAnglers(anglers, dt) {
  for (let i = 0; i < anglers.length; i++) anglers[i].flash = Math.max(0, anglers[i].flash - dt * 3);
}
