/** End-of-ball bonus: depth, missions, and targets, times the D-I-V multiplier. */

export function computeBonus(game) {
  const depth = Math.round(game.depthM * 80);
  const missions = game.completedCount() * 100000;
  const targets = game.pearlClears * 25000 + game.anglerHits * 5000;
  const mult = Math.max(1, game.bonusMult);
  const sub = depth + missions + targets;
  return { depth, missions, targets, mult, sub, total: sub * mult, shown: 0 };
}

export function tickBonus(game, dt) {
  const bonus = game.bonus;
  if (!bonus) return false;
  const step = Math.max(1000, bonus.total * dt * 0.85);
  bonus.shown = Math.min(bonus.total, bonus.shown + step);
  if (Math.floor(bonus.shown) % 50000 < step) game.bus.emit('sfx', 'tick');
  if (bonus.shown >= bonus.total) {
    game.score += bonus.total;
    game.bonus = null;
    return true;
  }
  return false;
}
