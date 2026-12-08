/** Ball state, gravity, rolling drag, and the motion trail. */
import { BALL_R, GRAVITY, MAX_SPEED, ROLL_DRAG } from '../config.js';
import { clampSpeed } from '../core/vector.js';

export function createBall(x, y, vx = 0, vy = 0) {
  return {
    x, y, vx, vy,
    r: BALL_R,
    alive: true,
    ramp: null,
    s: 0,
    sd: 0,
    captured: null,
    capT: 0,
    trail: [],
    cd: {},
    spin: 0,
    px: x,
    py: y,
  };
}

export function coolBall(ball, dt) {
  const cd = ball.cd;
  for (const k in cd) cd[k] = cd[k] > dt ? cd[k] - dt : 0;
}

/** True once per `time` seconds for this ball and sensor id. */
export function sensorReady(ball, id, time) {
  if ((ball.cd[id] || 0) > 0) return false;
  ball.cd[id] = time;
  return true;
}

export function integrateBall(ball, dt) {
  ball.vy += GRAVITY * dt;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > 0) {
    const drop = Math.min(sp, ROLL_DRAG * dt);
    const k = (sp - drop) / sp;
    ball.vx *= k;
    ball.vy *= k;
  }
  const capped = clampSpeed(ball.vx, ball.vy, MAX_SPEED);
  ball.vx = capped[0];
  ball.vy = capped[1];
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.spin += ball.vx * dt * 0.015;
}

export function pushTrail(ball) {
  const last = ball.trail[ball.trail.length - 1];
  const dx = last ? ball.x - last.x : 99;
  const dy = last ? ball.y - last.y : 99;
  if (dx * dx + dy * dy < 20) return;
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 16) ball.trail.shift();
}
