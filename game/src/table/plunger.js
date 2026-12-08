/** Spring plunger. Hold time sets launch speed. A strong shot enters the skill rail. */
import { PLUNGER } from './table-layout.js';

export function createPlunger() {
  return { pull: 0, held: false, flash: 0 };
}

export function updatePlunger(world, dt, controls) {
  const plunger = world.plunger;
  let ball = null;
  for (let i = 0; i < world.balls.length; i++) {
    const b = world.balls[i];
    if (b.alive && b.captured === 'plunger') ball = b;
  }
  const want = controls ? controls.plunge() : false;
  if (ball && want) {
    plunger.pull = Math.min(1, plunger.pull + dt / 0.82);
    plunger.held = true;
    ball.x = PLUNGER.x;
    ball.y = PLUNGER.restY + plunger.pull * 40;
    ball.vx = 0;
    ball.vy = 0;
    return;
  }
  if (plunger.held && ball) {
    const power = plunger.pull;
    plunger.held = false;
    plunger.pull = 0;
    plunger.flash = 1;
    ball.captured = null;
    ball.fromShot = true;
    ball.x = PLUNGER.x;
    ball.y = PLUNGER.restY - 8;
    ball.vx = 0;
    ball.vy = -(780 + power * 760);
    ball.cd.skill = 0;
    world.game.onContact({ type: 'plunge', power, x: ball.x, y: ball.y });
    return;
  }
  plunger.held = false;
  plunger.pull = Math.max(0, plunger.pull - dt * 1.6);
  plunger.flash = Math.max(0, plunger.flash - dt * 2);
}

/** Seat a ball that has fallen back down the lane. */
export function catchPlungerLane(ball) {
  if (ball.ramp || ball.captured) return;
  if (ball.x < PLUNGER.laneL + 6 || ball.x > PLUNGER.laneR - 4) return;
  if (ball.y > 690 && ball.vy >= -20) {
    ball.fromShot = true;
    ball.captured = 'plunger';
    ball.vx = 0;
    ball.vy = 0;
    ball.x = PLUNGER.x;
    ball.y = PLUNGER.restY;
  }
}
