/** Flips when a ball is falling onto a flipper, and plunges a waiting ball. */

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

/**
 * Test pilot. Holds a fresh plunger ball for 0.9s, then flips only when a
 * ball is low, in front of a bat, and still moving down.
 */
export function driveAuto(world, controls, game, dt) {
  const demo = controls.demo;
  demo.left = false;
  demo.right = false;
  demo.plunge = false;
  const pulse = game.flipPulse || (game.flipPulse = { l: 0, r: 0, lockL: 0, lockR: 0 });
  pulse.l = Math.max(0, pulse.l - dt);
  pulse.r = Math.max(0, pulse.r - dt);
  pulse.lockL = Math.max(0, pulse.lockL - dt);
  pulse.lockR = Math.max(0, pulse.lockR - dt);
  let onPlunger = false;
  const balls = world.balls;
  for (let i = 0; i < balls.length; i++) {
    const ball = balls[i];
    if (!ball.alive || ball.ramp) continue;
    if (ball.captured === 'plunger') onPlunger = true;
    if (ball.captured || ball.y < 668 || ball.vy < 35) continue;
    if (ball.x > 108 && ball.x < 268 && pulse.lockL <= 0 && pulse.l <= 0) {
      pulse.l = 0.07;
      pulse.lockL = 0.22;
    }
    if (ball.x > 252 && ball.x < 450 && pulse.lockR <= 0 && pulse.r <= 0) {
      pulse.r = 0.07;
      pulse.lockR = 0.22;
    }
  }
  demo.left = pulse.l > 0;
  demo.right = pulse.r > 0;
  if (onPlunger && (game.mode === 'plunge' || game.mode === 'play')) {
    if (!game.autoHeld) {
      game.autoHeld = true;
      game.autoPull = 0;
    }
    game.autoPull += dt;
    demo.plunge = game.autoPull < 0.9 && !controls.held.has('plunge');
  } else {
    game.autoHeld = false;
  }
}
