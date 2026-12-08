/** Five dive missions. Three completions light the extra-ball insert. */
import { MISSIONS } from '../config.js';

export function missionRows(game) {
  const have = {
    jellies: game.bumperHits,
    pearls: game.pearlClears,
    kelp: game.kelpShots,
    loops: game.loopShots,
    wreck: game.totalLocks,
  };
  return MISSIONS.map((m) => ({
    id: m.id,
    name: m.name,
    goal: m.goal,
    have: Math.min(m.goal, have[m.id] || 0),
    done: (have[m.id] || 0) >= m.goal,
  }));
}

export function completedMissions(game) {
  return missionRows(game).filter((m) => m.done).length;
}

/** Call after a counter changes. Announces a new completion once. */
export function syncMissions(game) {
  const rows = missionRows(game);
  let fresh = false;
  for (let i = 0; i < rows.length; i++) {
    const id = rows[i].id;
    if (rows[i].done && !game.missionDone[id]) {
      game.missionDone[id] = true;
      fresh = true;
      game.message = rows[i].name.toUpperCase();
      game.messageT = 2.2;
    }
  }
  if (completedMissions(game) >= 3) game.extraBallLit = game.extraBallLit || true;
  if (fresh) game.bus.emit('sfx', 'mission');
  return fresh;
}
