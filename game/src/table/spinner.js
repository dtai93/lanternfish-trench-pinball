/** Left-orbit spinner. Blades are visual; scoring follows how fast the ball crosses. */
import { sensorReady } from '../physics/ball-body.js';
import { SPINNER } from './table-layout.js';

export function createSpinner() {
  return { x: SPINNER.x, y: SPINNER.y, angle: 0, vel: 0 };
}

export function senseSpinner(ball, spinner, game) {
  if (ball.ramp || ball.captured) return;
  const crossed = (ball.py - spinner.y) * (ball.y - spinner.y) <= 0;
  const near = Math.abs(ball.x - spinner.x) < 28 && Math.abs(ball.y - spinner.y) < 34;
  if (!crossed || !near) return;
  if (!sensorReady(ball, 'spinner', 0.18)) return;
  const speed = Math.hypot(ball.vx, ball.vy);
  const spins = Math.max(1, Math.min(8, Math.round(speed / 220)));
  spinner.vel = Math.max(-28, Math.min(28, ball.vy * 0.02));
  game.onContact({ type: 'spinner', x: spinner.x, y: spinner.y, spins });
}

export function tickSpinner(spinner, dt) {
  spinner.angle += spinner.vel * dt;
  spinner.vel *= Math.exp(-0.9 * dt);
}
