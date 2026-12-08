/** Depth from 200 m to the Hadal Zone, with a bonus each time the diver crosses a mark. */
import { SCORE, ZONES } from '../config.js';

export function zoneIndex(depth) {
  let z = 0;
  for (let i = 1; i < ZONES.length; i++) if (depth >= ZONES[i].depth) z = i;
  return z;
}

export function zoneName(depth) {
  return ZONES[zoneIndex(depth)].name;
}

/** Meters added by a shot. Clamped to the 200–600 m band. */
export function depthFromShot(kind, speed) {
  const base = kind === 'loop' ? 420 : 280;
  const extra = Math.max(0, Math.min(220, (speed - 380) * 0.25));
  return Math.max(200, Math.min(600, Math.round(base + extra)));
}

export function addDepth(game, meters) {
  const before = zoneIndex(game.depthM);
  game.depthM = Math.min(14000, game.depthM + meters);
  const after = zoneIndex(game.depthM);
  if (after <= before) return;
  const bonus = SCORE.zone[after] || 0;
  game.score += bonus;
  game.flash = Math.max(game.flash, 0.4);
  game.shake = Math.max(game.shake, 6);
  if (after === 4) {
    game.hadal = true;
    game.wizard = true;
    game.message = 'HADAL DESCENT';
    game.banner = 'HADAL DESCENT — ALL SHOTS LIT';
    game.bannerT = 6;
  } else {
    game.message = `${ZONES[after].name.toUpperCase()} ZONE`;
  }
  game.messageT = 2.6;
  game.bus.emit('sfx', 'zone');
}
