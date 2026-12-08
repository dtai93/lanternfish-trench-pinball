/** Polyline shot paths. Speed changes with the path slope so weak shots roll back. */
import { GRAVITY } from '../config.js';

export function buildPath(points) {
  const pts = points.map((p) => ({ x: p[0], y: p[1] }));
  const seg = [];
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    const l = Math.hypot(dx, dy) || 1;
    seg.push({ i: i - 1, len: l, tx: dx / l, ty: dy / l, start: len });
    len += l;
  }
  return { pts, seg, length: len };
}

export function samplePath(path, s) {
  const c = Math.max(0, Math.min(path.length - 0.001, s));
  let seg = path.seg[0];
  for (let i = 0; i < path.seg.length; i++) {
    if (path.seg[i].start <= c) seg = path.seg[i];
    else break;
  }
  const u = (c - seg.start) / seg.len;
  const a = path.pts[seg.i];
  const b = path.pts[seg.i + 1];
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, tx: seg.tx, ty: seg.ty };
}

export function nearestS(path, x, y) {
  let best = 0;
  let bd = 1e12;
  const step = Math.max(6, path.length / 80);
  for (let s = 0; s <= path.length; s += step) {
    const p = samplePath(path, s);
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bd) {
      bd = d;
      best = s;
    }
  }
  return best;
}

/**
 * Advance a captured ball. Gravity along the tangent slows a climb.
 * Returns 'back', 'end', 'drop', or 'on'.
 */
export function stepRampBall(ball, ramp, dt) {
  const p0 = samplePath(ramp.path, ball.s);
  ball.sd += GRAVITY * p0.ty * dt * (ramp.slope ?? 0.72);
  ball.sd *= Math.exp(-0.12 * dt);
  if (ball.sd > 1100) ball.sd = 1100;
  if (ball.sd < -900) ball.sd = -900;
  ball.s += ball.sd * dt;
  if (ramp.drops) {
    for (let i = 0; i < ramp.drops.length; i++) {
      const drop = ramp.drops[i];
      if (ball.s >= drop.s && Math.abs(ball.sd) < drop.max) {
        return { kind: 'drop', drop };
      }
    }
  }
  if (ball.s <= 0 && ball.sd < 0) return { kind: 'back', p: samplePath(ramp.path, 0) };
  if (ball.s >= ramp.path.length && ball.sd > 0) return { kind: 'end', p: samplePath(ramp.path, ramp.path.length) };
  if (ball.s < 0) ball.s = 0;
  if (ball.s > ramp.path.length) ball.s = ramp.path.length;
  const p = samplePath(ramp.path, ball.s);
  ball.x = p.x;
  ball.y = p.y;
  ball.vx = p.tx * ball.sd;
  ball.vy = p.ty * ball.sd;
  return { kind: 'on', p };
}
