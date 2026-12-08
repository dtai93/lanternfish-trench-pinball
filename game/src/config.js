/** Tunable constants for Lanternfish Trench. */

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const TABLE_X = 392;
export const TABLE_W = 520;
export const TABLE_H = 800;

export const BALL_R = 11;
export const GRAVITY = 980;
export const ROLL_DRAG = 26;
export const MAX_SPEED = 1680;
export const STEP_HZ = 240;

/** Restitution by surface. Flipper rubber is softer so a held bat can cradle. */
export const REST = { rubber: 0.85, metal: 0.55, wood: 0.3, flipper: 0.46 };

export const SCORE = {
  bumper: 1000,
  sling: 110,
  spinner: 300,
  target: 5000,
  saucer: 15000,
  ramp: 25000,
  rampPerZone: 10000,
  loop: 30000,
  skill: 100000,
  rollover: 2500,
  inlane: 1000,
  zone: [0, 100000, 250000, 500000, 1000000],
  jackpot: 1000000,
  jackpotStep: 250000,
};

export const COLOR = {
  abyss0: '#050a1f',
  abyss1: '#0b1640',
  cyan: '#3ff7ff',
  teal: '#19e3b1',
  magenta: '#ff3fd8',
  amber: '#ffb547',
  danger: '#ff4d5e',
  white: '#f7fdff',
  ink: '#071226',
};

export const ZONES = [
  { name: 'Sunlit', depth: 0, tint: '#3dffc2' },
  { name: 'Twilight', depth: 1000, tint: '#2a74ff' },
  { name: 'Midnight', depth: 3000, tint: '#5a3ee0' },
  { name: 'Abyssal', depth: 6000, tint: '#e028ea' },
  { name: 'Hadal', depth: 11000, tint: '#ff2436' },
];

export const MISSIONS = [
  { id: 'jellies', name: 'Wake the Jellies', goal: 50 },
  { id: 'pearls', name: 'Pearl Diver', goal: 2 },
  { id: 'kelp', name: 'Kelp Runner', goal: 5 },
  { id: 'loops', name: 'Loop the Leviathan', goal: 3 },
  { id: 'wreck', name: 'Wreck Salvage', goal: 3 },
];

export const FONT = '"Trebuchet MS","Segoe UI",Arial,sans-serif';
export const FONT_BLACK = '"Arial Black","Trebuchet MS","Segoe UI",Impact,sans-serif';
