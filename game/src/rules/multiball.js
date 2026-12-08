/** Wreck locks and Leviathan multiball. Three locks put three balls into play. */
import { superValue } from './scoring.js';

export function lockOne(game, ball) {
  ball.alive = false;
  game.locks += 1;
  game.totalLocks += 1;
  game.bus.emit('sfx', 'lock');
  game.message = `LOCK ${Math.min(3, game.locks)}`;
  game.messageT = 1.6;
  game.shake = Math.max(game.shake, 4);
  if (game.totalLocks >= 3 && !game.multiball) startMultiball(game);
  else if (game.locks >= 3 && !game.multiball) startMultiball(game);
}

export function startMultiball(game) {
  game.multiball = true;
  game.locks = 0;
  game.lockLit = false;
  game.ballSave = 15;
  game.pendingSave = false;
  game.jackpotsHit = 0;
  game.banner = 'LEVIATHAN MULTIBALL';
  game.bannerT = 8;
  game.message = 'LEVIATHAN MULTIBALL';
  game.messageT = 2.4;
  game.flash = 0.85;
  game.shake = 12;
  const world = game.world;
  const need = Math.max(0, 3 - world.liveCount());
  for (let i = 0; i < need; i++) {
    world.ejectBall(250 + (i - 1) * 18, 400, (i - 1) * 90, 380 + i * 40);
  }
  game.bus.emit('sfx', 'jackpot');
}

export function awardJackpot(game, x, y) {
  game.jackpotsHit += 1;
  const points = game.jackpot;
  game.award(points, x, y, 'JACKPOT');
  game.flash = Math.max(game.flash, 0.55);
  game.shake = Math.max(game.shake, 8);
  game.bus.emit('sfx', 'jackpot');
  if (game.jackpotsHit >= 3) {
    game.message = 'SUPER JACKPOT IS LIT';
    game.messageT = 2;
  }
}

export function awardSuper(game, x, y) {
  const points = superValue(game);
  game.award(points, x, y, 'SUPER JACKPOT');
  game.jackpotsHit = 0;
  game.flash = 1;
  game.shake = 14;
  game.bus.emit('sfx', 'jackpot');
}
