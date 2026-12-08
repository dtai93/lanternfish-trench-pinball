/** Left outlane kicker. Armed by the angler targets, spent on a save. */

export function kickbackSaves(ball, game) {
  if (!game.kickback || game.tilted) return false;
  ball.captured = null;
  ball.ramp = null;
  ball.x = 70;
  ball.y = 640;
  ball.vx = 160;
  ball.vy = -1040;
  ball.cd.drain = 0.35;
  game.kickback = false;
  game.kickFlash = 1;
  game.onContact({ type: 'kickback', x: ball.x, y: ball.y });
  return true;
}

export function tickKickback(game, dt) {
  game.kickFlash = Math.max(0, (game.kickFlash || 0) - dt * 3);
}
