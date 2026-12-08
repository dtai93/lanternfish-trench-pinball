/** One geometry for collision and art. Table is 520×800, origin top-left, y down. */

const cx = 236;
const cy = 256;
const ar = 206;
const wallX = 422;
const adx = wallX - cx;
const ady = -Math.sqrt(Math.max(1, ar * ar - adx * adx));

export const TABLE_W = 520;
export const TABLE_H = 800;

export const ARCH = {
  cx, cy, r: ar,
  a0: Math.PI,
  a1: Math.atan2(ady, adx),
  endX: wallX,
  endY: cy + ady,
};

export const FLIPPER_SPEC = [
  { side: 'left', x: 156, y: 698, len: 94, thick: 11, rest: 0.52, up: -0.40 },
  { side: 'right', x: 364, y: 698, len: 94, thick: 11, rest: Math.PI - 0.52, up: Math.PI + 0.40 },
];

export const BUMPER_SPEC = [
  { x: 196, y: 220, r: 28 },
  { x: 296, y: 210, r: 28 },
  { x: 246, y: 286, r: 26 },
];

export const SAUCER = { x: 258, y: 382, r: 20 };
export const SPINNER = { x: 68, y: 392 };
export const PLUNGER = { x: 486, restY: 714, laneL: 468, laneR: 508, gateY: 176 };

export const LANES = [
  { id: 'D', x: 166, y: 128, lane: 0 },
  { id: 'I', x: 238, y: 122, lane: 1 },
  { id: 'V', x: 310, y: 128, lane: 2 },
];

export const PEARL_SPEC = [0, 1, 2, 3, 4].map((i) => ({
  x: 346 + i * 17,
  y: 486 - i * 17,
}));

export const ANGLER_SPEC = [
  { x: 114, y: 456, r: 14 },
  { x: 130, y: 510, r: 14 },
];

export const KELP_PTS = [
  [134, 368], [108, 316], [88, 252], [100, 188], [150, 140], [198, 114],
  [154, 150], [84, 206], [62, 310], [56, 440], [74, 570], [122, 672],
];

export const LOOP_PTS = [
  [404, 412], [426, 338], [434, 258], [406, 184], [336, 116], [248, 72],
  [158, 106], [100, 172], [72, 258], [64, 360], [88, 470], [132, 572],
];

export const SKILL_PTS = [
  [486, 170], [442, 128], [378, 98], [306, 80], [236, 94], [172, 128], [146, 170],
];

function seg(x1, y1, x2, y2, mat, r, tag) {
  const table = { metal: [0.55, 0.07], rubber: [0.85, 0.18], wood: [0.3, 0.14] };
  const pair = table[mat] || table.metal;
  return { x1, y1, x2, y2, e: pair[0], mu: pair[1], r, tag };
}

export const SEGMENTS = [
  seg(30, ARCH.cy, 30, 768, 'metal', 5, 'wall'),
  seg(ARCH.endX, ARCH.endY, 422, 528, 'metal', 5, 'wall'),
  seg(508, 146, 508, 782, 'metal', 4, 'wall'),
  seg(468, 206, 468, 774, 'metal', 4, 'wall'),
  seg(468, 176, 508, 176, 'metal', 3, 'gate'),
  seg(468, 206, 428, 164, 'metal', 4, 'wall'),
  seg(148, 102, 148, 158, 'wood', 3, 'guide'),
  seg(202, 100, 202, 156, 'wood', 3, 'guide'),
  seg(274, 100, 274, 156, 'wood', 3, 'guide'),
  seg(348, 102, 348, 158, 'wood', 3, 'guide'),
  seg(102, 292, 102, 548, 'metal', 4, 'guide'),
  seg(178, 418, 140, 366, 'metal', 4, 'scoop'),
  seg(140, 366, 116, 308, 'metal', 4, 'scoop'),
  seg(98, 416, 84, 324, 'metal', 4, 'scoop'),
  seg(368, 468, 390, 332, 'metal', 4, 'guide'),
  seg(390, 332, 416, 196, 'metal', 4, 'guide'),
  seg(98, 590, 114, 752, 'wood', 4, 'guide'),
  seg(160, 574, 148, 692, 'wood', 4, 'guide'),
  seg(114, 752, 146, 704, 'wood', 4, 'guide'),
  seg(422, 590, 406, 752, 'wood', 4, 'guide'),
  seg(360, 574, 372, 692, 'wood', 4, 'guide'),
  seg(406, 752, 374, 704, 'wood', 4, 'guide'),
  seg(116, 588, 178, 654, 'rubber', 7, 'sling-l'),
  seg(116, 588, 90, 656, 'rubber', 5, 'sling-side'),
  seg(90, 656, 178, 654, 'rubber', 5, 'sling-side'),
  seg(404, 588, 342, 654, 'rubber', 7, 'sling-r'),
  seg(404, 588, 430, 656, 'rubber', 5, 'sling-side'),
  seg(430, 656, 342, 654, 'rubber', 5, 'sling-side'),
];

export const POSTS = [
  { x: 98, y: 584, r: 8 },
  { x: 114, y: 756, r: 7 },
  { x: 162, y: 568, r: 7 },
  { x: 422, y: 584, r: 8 },
  { x: 406, y: 756, r: 7 },
  { x: 358, y: 568, r: 7 },
  { x: 180, y: 424, r: 6 },
  { x: 366, y: 474, r: 6 },
];

export const INSERTS = [
  { id: 'skill', x: 250, y: 68, label: 'SKILL', r: 11 },
  { id: 'd', x: 166, y: 136, label: 'D', r: 16 },
  { id: 'i', x: 238, y: 130, label: 'I', r: 16 },
  { id: 'v', x: 310, y: 136, label: 'V', r: 16 },
  { id: 'kelp', x: 172, y: 338, label: 'KELP RAMP', r: 12, arrow: -2.15 },
  { id: 'loop', x: 386, y: 368, label: 'LEVIATHAN LOOP', r: 12, arrow: -1.2 },
  { id: 'pearl', x: 408, y: 438, label: 'PEARL', r: 11 },
  { id: 'lock', x: 258, y: 348, label: 'WRECK LOCK', r: 11 },
  { id: 'extra', x: 170, y: 536, label: 'EXTRA BALL', r: 11 },
  { id: 'kick', x: 62, y: 700, label: 'KICKBACK', r: 10 },
  { id: 'again', x: 260, y: 676, label: 'SHOOT AGAIN', r: 11 },
  { id: 'jack', x: 214, y: 164, label: 'JACKPOT', r: 11 },
  { id: 'super', x: 300, y: 158, label: 'SUPER', r: 10 },
];

export const INLANES = [
  { id: 'in-l', x: 132, y: 648 },
  { id: 'in-r', x: 388, y: 648 },
];
