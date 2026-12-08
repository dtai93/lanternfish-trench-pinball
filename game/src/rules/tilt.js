/** Nudge budget. Two warnings, then the flippers die and the bonus is lost. */

export function nudgeTable(game, world, ix, iy) {
  if (game.mode !== 'play' && game.mode !== 'plunge') return;
  if (game.tilted) return;
  for (let i = 0; i < world.balls.length; i++) {
    const b = world.balls[i];
    if (!b.alive || b.ramp || b.captured) continue;
    b.vx += ix;
    b.vy += iy;
  }
  game.shake = Math.min(16, game.shake + 7);
  game.tiltMeter = Math.min(1.4, game.tiltMeter + 0.38);
  game.bus.emit('sfx', 'nudge');
  if (game.tiltMeter >= 1 && !game.tilted) {
    game.tilted = true;
    game.tiltWarn = 2;
    game.message = 'TILT';
    game.messageT = 3;
    game.tiltDrain = 1.6;
    game.bus.emit('sfx', 'tilt');
    return;
  }
  if (game.tiltMeter >= 0.62) {
    game.tiltWarn = 1;
    game.message = 'DANGER';
    game.messageT = 1.2;
    game.bus.emit('sfx', 'danger');
  }
}

export function tickTilt(game, dt) {
  if (!game.tilted) game.tiltMeter = Math.max(0, game.tiltMeter - dt * 0.09);
  if (game.tiltMeter < 0.55 && !game.tilted) game.tiltWarn = 0;
  if (game.tilted && game.tiltDrain > 0) {
    game.tiltDrain -= dt;
    if (game.tiltDrain <= 0) game.forceDrain();
  }
}
