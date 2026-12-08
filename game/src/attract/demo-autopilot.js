/** Flips when a ball is falling onto a flipper, and plunges a waiting demo ball. */

export function driveDemo(world, controls, time) {
  const demo = controls.demo;
  demo.left = false;
  demo.right = false;
  demo.plunge = false;
  const balls = world.balls;
  for (let i = 0; i < balls.length; i++) {
    const ball = balls[i];
    if (!ball.alive || ball.ramp) continue;
    if (ball.captured === 'plunger') {
      demo.plunge = (time % 2.6) > 1.25;
      continue;
    }
    if (ball.y > 610 && ball.vy > 20 && !ball.captured) {
      if (ball.x < 255 && ball.x > 115 && ball.y > 645) demo.left = true;
      if (ball.x >= 255 && ball.x < 430 && ball.y > 645) demo.right = true;
    }
  }
}
