/** Circle, segment, and inside-arc collisions with bounce and friction. */

export function normAngle(a) {
  const t = a % (Math.PI * 2);
  return t < 0 ? t + Math.PI * 2 : t;
}

/** True when `a` lies on the sweep from a0 to a1, wrapping through 0. */
export function angleIn(a, a0, a1) {
  const n = normAngle(a);
  const s = normAngle(a0);
  const e = normAngle(a1);
  if (s <= e) return n >= s - 0.02 && n <= e + 0.02;
  return n >= s - 0.02 || n <= e + 0.02;
}

/**
 * Separate the ball along the normal (pointing out of the surface) and bounce.
 * Surface velocity is subtracted so a moving flipper transfers real power.
 * Returns the approach speed, or 0 when the ball was not closing.
 */
export function bounce(ball, nx, ny, pen, e, mu, svx = 0, svy = 0) {
  if (pen > 0) {
    ball.x += nx * pen;
    ball.y += ny * pen;
  }
  const rvx = ball.vx - svx;
  const rvy = ball.vy - svy;
  const vn = rvx * nx + rvy * ny;
  if (vn >= 0) return 0;
  const speed = -vn;
  const ee = speed < 55 ? e * (speed / 55) * 0.22 : speed < 150 ? e * 0.62 : e;
  const jn = -(1 + ee) * vn;
  ball.vx += jn * nx;
  ball.vy += jn * ny;
  const tx = -ny;
  const ty = nx;
  const vt = (ball.vx - svx) * tx + (ball.vy - svy) * ty;
  const damp = Math.min(Math.abs(vt), Math.abs(jn) * mu + Math.abs(vt) * mu * 0.35);
  const sign = vt > 0 ? 1 : -1;
  ball.vx -= sign * damp * tx;
  ball.vy -= sign * damp * ty;
  return speed;
}

/** Capsule-style segment. `rad` is the rail thickness around the center line. */
export function hitSegment(ball, x1, y1, x2, y2, rad, e, mu, svx = 0, svy = 0) {
  const abx = x2 - x1;
  const aby = y2 - y1;
  const ab2 = abx * abx + aby * aby || 1;
  let t = ((ball.x - x1) * abx + (ball.y - y1) * aby) / ab2;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = x1 + abx * t;
  const cy = y1 + aby * t;
  let dx = ball.x - cx;
  let dy = ball.y - cy;
  let d = Math.hypot(dx, dy);
  const reach = ball.r + rad;
  if (d >= reach) return null;
  if (d < 1e-6) {
    dx = -aby;
    dy = abx;
    d = Math.hypot(dx, dy) || 1;
  }
  const nx = dx / d;
  const ny = dy / d;
  const speed = bounce(ball, nx, ny, reach - d, e, mu, svx, svy);
  return { nx, ny, speed, cx, cy };
}

/**
 * Oriented box. `ang` rotates the box's local x axis in world space.
 * A ball already inside is pushed out through the nearest face.
 */
export function hitBox(ball, cx, cy, hw, hh, ang, e, mu) {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const lx = dx * ca + dy * sa;
  const ly = -dx * sa + dy * ca;
  const qx = Math.max(-hw, Math.min(hw, lx));
  const qy = Math.max(-hh, Math.min(hh, ly));
  let nx = lx - qx;
  let ny = ly - qy;
  let d = Math.hypot(nx, ny);
  let pen;
  if (d >= ball.r) return null;
  if (d < 1e-6) {
    const px = hw - Math.abs(lx);
    const py = hh - Math.abs(ly);
    if (px < py) {
      nx = lx < 0 ? -1 : 1;
      ny = 0;
      pen = ball.r + px;
    } else {
      nx = 0;
      ny = ly < 0 ? -1 : 1;
      pen = ball.r + py;
    }
  } else {
    nx /= d;
    ny /= d;
    pen = ball.r - d;
  }
  const wx = nx * ca - ny * sa;
  const wy = nx * sa + ny * ca;
  const speed = bounce(ball, wx, wy, pen, e, mu, 0, 0);
  return { nx: wx, ny: wy, speed };
}

/** Solid circle (post, bumper shell, standup). */
export function hitCircle(ball, cx, cy, r, e, mu) {
  let dx = ball.x - cx;
  let dy = ball.y - cy;
  let d = Math.hypot(dx, dy);
  const reach = ball.r + r;
  if (d >= reach) return null;
  if (d < 1e-6) {
    ball.x += 0.4;
    dx = 0.4;
    dy = 0;
    d = 0.4;
  }
  const nx = dx / d;
  const ny = dy / d;
  const speed = bounce(ball, nx, ny, reach - d, e, mu, 0, 0);
  return { nx, ny, speed };
}

/**
 * Keep the ball inside a circular arch. Ignores bodies far outside the rim
 * so the plunger lane, which sits outside the circle, is not sucked in.
 */
export function hitArcInside(ball, cx, cy, r, a0, a1, e, mu) {
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return null;
  const pen = d + ball.r - r;
  if (pen <= 0 || pen > ball.r + 14) return null;
  if (!angleIn(Math.atan2(dy, dx), a0, a1)) return null;
  const nx = -dx / d;
  const ny = -dy / d;
  const speed = bounce(ball, nx, ny, pen, e, mu, 0, 0);
  return { nx, ny, speed };
}

/** Equal-mass ball collision. */
export function separateBalls(a, b) {
  if (!a.alive || !b.alive || a.ramp || b.ramp || a.captured || b.captured) return;
  let dx = b.x - a.x;
  let dy = b.y - a.y;
  let d = Math.hypot(dx, dy);
  const min = a.r + b.r;
  if (d >= min) return;
  if (d < 1e-6) {
    dx = 1;
    dy = 0;
    d = 1;
  }
  const nx = dx / d;
  const ny = dy / d;
  const pen = (min - d) / 2;
  a.x -= nx * pen;
  a.y -= ny * pen;
  b.x += nx * pen;
  b.y += ny * pen;
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rv >= 0) return;
  const imp = -(1.05) * rv / 2;
  a.vx -= imp * nx;
  a.vy -= imp * ny;
  b.vx += imp * nx;
  b.vy += imp * ny;
}
