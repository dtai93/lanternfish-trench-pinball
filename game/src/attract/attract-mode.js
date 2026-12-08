/** Attract keeps a demo ball on the glass and replunges after a drain. */
import { driveDemo } from './demo-autopilot.js';

export function tickAttract(game, world, controls, dt) {
  if (world.liveCount() === 0) {
    game.respawn = (game.respawn || 0) - dt;
    if (game.respawn <= 0) {
      world.spawnPlungerBall();
      game.respawn = 0.4;
    }
  }
  driveDemo(world, controls, game.time);
}
