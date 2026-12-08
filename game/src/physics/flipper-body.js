/** Flipper as a swept capsule. Surface speed at the contact is ω × r. */
import { REST } from '../config.js';
import { hitSegment } from './collision.js';

export function createFlipper(spec) {
  const span = Math.abs(spec.up - spec.rest);
  return {
    side: spec.side,
    x: spec.x,
    y: spec.y,
    len: spec.len,
    thick: spec.thick,
    rest: spec.rest,
    up: spec.up,
    angle: spec.rest,
    omega: 0,
    rise: span / (spec.snap || 0.055),
    fall: span / (spec.drop || 0.13),
    flash: 0,
  };
}

/** Snap up in ~0.06s, fall back slower, and stop cleanly at either end. */
export function stepFlipper(f, dt, held) {
  const target = held ? f.up : f.rest;
  const delta = target - f.angle;
  const speed = (held ? f.rise : f.fall);
  const max = speed * dt;
  if (Math.abs(delta) <= max) {
    f.omega = Math.abs(delta) < 1e-5 ? 0 : delta / dt;
    f.angle = target;
    if (Math.abs(target - f.angle) < 1e-8) f.omega = 0;
  } else {
    f.omega = Math.sign(delta) * speed;
    f.angle += f.omega * dt;
  }
  f.flash = Math.max(0, f.flash - dt * 3);
}

export function flipperEnds(f) {
  return [f.x + Math.cos(f.angle) * f.len, f.y + Math.sin(f.angle) * f.len];
}

/** Moving bats impart ω × r. A resting bat uses high friction so the ball can cradle. */
export function hitFlipper(ball, f) {
  const ex = f.x + Math.cos(f.angle) * f.len;
  const ey = f.y + Math.sin(f.angle) * f.len;
  const abx = ex - f.x;
  const aby = ey - f.y;
  const ab2 = f.len * f.len || 1;
  let t = ((ball.x - f.x) * abx + (ball.y - f.y) * aby) / ab2;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = f.x + abx * t;
  const cy = f.y + aby * t;
  const svx = -f.omega * (cy - f.y);
  const svy = f.omega * (cx - f.x);
  const mu = Math.abs(f.omega) < 0.4 ? 0.78 : 0.22;
  const hit = hitSegment(ball, f.x, f.y, ex, ey, f.thick, REST.flipper, mu, svx, svy);
  if (hit && hit.speed > 40) f.flash = 1;
  return hit;
}
