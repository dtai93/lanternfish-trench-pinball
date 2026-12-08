/** Timed shoot-again. Multiball arms a longer save from its own start. */

export function armBallSave(game, seconds) {
  game.ballSave = Math.max(game.ballSave, seconds);
}

export function tickBallSave(game, dt) {
  if (game.ballSave > 0) game.ballSave = Math.max(0, game.ballSave - dt);
}

export function saveIsHot(game) {
  return game.ballSave > 0 && !game.tilted;
}
