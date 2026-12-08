/** Top D-I-V lanes, inlanes, and the two outlane switches. */
import { sensorReady } from '../physics/ball-body.js';
import { INLANES, LANES, OUTLANES } from './table-layout.js';

export function senseLanes(ball, game) {
  if (ball.ramp || ball.captured) return;
  for (let i = 0; i < LANES.length; i++) {
    const lane = LANES[i];
    if (Math.abs(ball.x - lane.x) > 26) continue;
    if (ball.py > lane.y + 6 && ball.y <= lane.y + 6) {
      if (sensorReady(ball, 'div' + i, 0.3)) {
        game.onContact({ type: 'rollover', x: lane.x, y: lane.y, lane: i });
      }
    }
  }
  for (let i = 0; i < INLANES.length; i++) {
    const lane = INLANES[i];
    if (Math.abs(ball.x - lane.x) < 24 && Math.abs(ball.y - lane.y) < 22) {
      if (sensorReady(ball, lane.id, 0.45)) {
        game.onContact({ type: 'inlane', x: lane.x, y: lane.y, id: lane.id });
      }
    }
  }
  for (let i = 0; i < OUTLANES.length; i++) {
    const lane = OUTLANES[i];
    if (Math.abs(ball.x - lane.x) < 28 && Math.abs(ball.y - lane.y) < 26) {
      if (sensorReady(ball, lane.id, 0.45)) {
        game.onContact({ type: 'outlane', x: lane.x, y: lane.y, id: lane.id });
      }
    }
  }
}

/** Outlanes, the center trench, or a ball that has fallen off the bottom. */
export function drainWhere(ball) {
  if (ball.ramp || ball.captured || ball.y < 752) return null;
  if (ball.x > 468) return ball.y > 830 ? 'bottom' : null;
  if (ball.x < 128) return 'left';
  if (ball.x > 396) return 'right';
  if (ball.x >= 200 && ball.x <= 320) return 'center';
  if (ball.y > 800) return 'bottom';
  return null;
}
