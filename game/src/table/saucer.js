/** Wreck saucer. A soft bowl captures a slow ball and kicks it out after 1.2s. */
import { sensorReady } from '../physics/ball-body.js';
import { SAUCER } from './table-layout.js';

export function saucerPull(ball, dt) {
  if (ball.ramp || ball.captured) return;
  const dx = SAUCER.x - ball.x;
  const dy = SAUCER.y - ball.y;
  const d = Math.hypot(dx, dy);
  if (d > 46 || d < 0.001) return;
  const pull = (46 - d) * 7 * dt;
  ball.vx += (dx / d) * pull;
  ball.vy += (dy / d) * pull;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (d < 18 && (speed < 520 || d < 12) && sensorReady(ball, 'saucer', 0.4)) {
    ball.captured = 'saucer';
    ball.capT = 1.2;
    ball.vx = 0;
    ball.vy = 0;
    ball.x = SAUCER.x;
    ball.y = SAUCER.y;
  }
}

export function holdSaucer(ball, dt, game) {
  ball.x += (SAUCER.x - ball.x) * 0.25;
  ball.y += (SAUCER.y - ball.y) * 0.25;
  ball.vx = 0;
  ball.vy = 0;
  ball.capT -= dt;
  if (ball.capT > 0) return;
  game.onContact({ type: 'saucer', x: SAUCER.x, y: SAUCER.y, ball });
}

export const SAUCER_POS = SAUCER;
