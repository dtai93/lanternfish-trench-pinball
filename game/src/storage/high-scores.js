/** Top five dives, kept in localStorage. Defaults are the trench's first crew. */
const KEY = 'lanternfish-trench-scores-v1';

export const DEFAULT_SCORES = [
  { name: 'NEMO', score: 12480000 },
  { name: 'LUMI', score: 8760000 },
  { name: 'ABYS', score: 6420000 },
  { name: 'KELP', score: 4180000 },
  { name: 'MARA', score: 2250000 },
];

export function loadHighScores() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SCORES.map((row) => ({ ...row }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length < 1) return DEFAULT_SCORES.map((row) => ({ ...row }));
    return parsed.slice(0, 5).map((row) => ({
      name: String(row.name || 'A').replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 4) || 'A',
      score: Math.max(0, Math.floor(Number(row.score) || 0)),
    }));
  } catch {
    return DEFAULT_SCORES.map((row) => ({ ...row }));
  }
}

export function saveHighScores(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 5)));
  } catch {
    /* private mode */
  }
}

export function qualifies(list, score) {
  if (list.length < 5) return true;
  return score > list[list.length - 1].score;
}

export function insertScore(list, name, score) {
  const next = [...list, { name: name.slice(0, 4), score }].sort((a, b) => b.score - a.score).slice(0, 5);
  saveHighScores(next);
  return next;
}
