/** Ramp and loop shots inside a 4 second window climb x2, x3, … up to x8. */

export function noteCombo(game) {
  if (game.comboTime > 0) game.combo = Math.min(8, game.combo + 1);
  else game.combo = 1;
  game.comboTime = 4;
  return Math.max(1, game.combo);
}

export function tickCombo(game, dt) {
  if (game.comboTime <= 0) return;
  game.comboTime -= dt;
  if (game.comboTime <= 0) {
    game.comboTime = 0;
    game.combo = 1;
  }
}
