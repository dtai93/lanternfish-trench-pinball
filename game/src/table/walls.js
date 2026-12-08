/** Outer arch, guides, posts, and the one-way plunger gate. */
import { REST } from '../config.js';
import { hitArcInside, hitCircle, hitSegment } from '../physics/collision.js';
import { ARCH, PLUNGER, POSTS, SEGMENTS } from './table-layout.js';

export function collideWalls(ball) {
  if (ball.ramp || ball.captured) return;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < SEGMENTS.length; i++) {
      const s = SEGMENTS[i];
      if (s.tag === 'gate' && ball.y > s.y1) continue;
      if (s.tag === 'sling-l' || s.tag === 'sling-r' || s.tag === 'sling-side') continue;
      hitSegment(ball, s.x1, s.y1, s.x2, s.y2, s.r, s.e, s.mu);
    }
    hitArcInside(ball, ARCH.cx, ARCH.cy, ARCH.r, ARCH.a0, ARCH.a1, REST.metal, 0.06);
    sealShooter(ball);
    for (let i = 0; i < POSTS.length; i++) {
      const p = POSTS[i];
      hitCircle(ball, p.x, p.y, p.r, REST.metal, 0.12);
    }
  }
}

/** The lane wall is solid. A step that crosses it from the playfield is bounced back. */
function sealShooter(ball) {
  if (ball.fromShot || ball.captured) return;
  const wall = PLUNGER.laneL;
  const prev = ball.sx;
  if (prev == null) return;
  if (prev < wall - 4 && ball.x > wall - ball.r - 4 && ball.y > 120 && ball.y < 830) {
    ball.x = wall - ball.r - 6;
    if (ball.vx > 0) ball.vx = -Math.abs(ball.vx) * 0.45;
    ball.sealed = (ball.sealed || 0) + 1;
  }
}
