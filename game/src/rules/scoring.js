/** Base awards before the combo multiplier. */
import { SCORE } from '../config.js';

export function formatScore(n) {
  const v = Math.max(0, Math.floor(Number.isFinite(n) ? n : 0));
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function basePoints(kind, game) {
  switch (kind) {
    case 'bumper': return SCORE.bumper * game.jellyLevel;
    case 'sling': return SCORE.sling;
    case 'spinner': return SCORE.spinner;
    case 'target': return SCORE.target;
    case 'saucer': return SCORE.saucer;
    case 'ramp': return SCORE.ramp + SCORE.rampPerZone * game.zoneIndex();
    case 'loop': return SCORE.loop;
    case 'skill': return SCORE.skill * Math.max(1, game.bonusMult);
    case 'rollover': return SCORE.rollover;
    case 'inlane': return SCORE.inlane;
    default: return 0;
  }
}

/** Jackpot value, including the Hadal super schedule. */
export function jackpotValue(game) {
  return game.jackpot;
}

export function superValue(game) {
  return game.jackpot * 3;
}
