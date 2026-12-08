/** Triangular rubbers above the flippers. A hard hit adds a kick along the normal. */
import { sensorReady } from '../physics/ball-body.js';
import { hitSegment } from '../physics/collision.js';
import { SEGMENTS } from './table-layout.js';

export function createSlingState() {
  return { l: 0, r: 0 };
}

export function collideSlingshots(ball, state, game) {
  if (ball.ramp || ball.captured) return;
  for (let i = 0; i < SEGMENTS.length; i++) {
    const s = SEGMENTS[i];
    if (s.tag !== 'sling-l' && s.tag !== 'sling-r' && s.tag !== 'sling-side') continue;
    const hit = hitSegment(ball, s.x1, s.y1, s.x2, s.y2, s.r, s.e, s.mu);
    if (!hit) continue;
    if (s.tag === 'sling-side') continue;
    if (hit.speed < 70) continue;
    if (!sensorReady(ball, s.tag, 0.12)) continue;
    ball.vx += hit.nx * 460;
    ball.vy += hit.ny * 460;
    if (s.tag === 'sling-l') state.l = 1;
    else state.r = 1;
    game.onContact({ type: 'sling', x: (s.x1 + s.x2) / 2, y: (s.y1 + s.y2) / 2, side: s.tag });
  }
}

export function tickSlingshots(state, dt) {
  state.l = Math.max(0, state.l - dt * 4);
  state.r = Math.max(0, state.r - dt * 4);
}
