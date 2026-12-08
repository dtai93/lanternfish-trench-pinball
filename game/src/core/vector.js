/** Length, dot product, and a speed clamp for table vectors. */
export function vlen(x, y) {
  return Math.hypot(x, y);
}

export function vdot(ax, ay, bx, by) {
  return ax * bx + ay * by;
}

export function clampSpeed(vx, vy, max) {
  const s = Math.hypot(vx, vy);
  if (s <= max || s === 0) return [vx, vy];
  const k = max / s;
  return [vx * k, vy * k];
}

/** Rounded-rect path, ready to fill or stroke. */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
