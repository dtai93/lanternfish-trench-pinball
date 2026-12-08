/** Base awards before the combo multiplier. */
import { SCORE } from '../config.js';

export function formatScore(n) {
  const v = Math.max(0, Math.floor(Number.isFinite(n) ? n : 0));
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Short award for an insert: 2750000 → "2.75M", 60000 → "60K". */
export function brief(n) {
  const v = Math.max(0, Math.floor(Number.isFinite(n) ? n : 0));
  if (v >= 1000000) {
    const s = (v / 1000000).toFixed(v >= 10000000 ? 0 : 2).replace(/\.?0+$/, '');
    return `${s}M`;
  }
  if (v >= 1000) return `${Math.round(v / 1000)}K`;
  return String(v);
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
