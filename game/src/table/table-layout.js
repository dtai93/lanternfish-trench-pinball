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

/** Rest 0.74 / up −0.4 splits a cradle: base, middle, and tip leave on different lines. */
export const FLIPPER_SPEC = [
  { side: 'left', x: 156, y: 696, len: 96, thick: 12, rest: 0.74, up: -0.4, snap: 0.055 },
  { side: 'right', x: 364, y: 696, len: 96, thick: 12, rest: Math.PI - 0.74, up: Math.PI + 0.4, snap: 0.055 },
];

export const BUMPER_SPEC = [
  { x: 198, y: 224, r: 26 },
  { x: 302, y: 214, r: 26 },
  { x: 250, y: 292, r: 24 },
];

export const SAUCER = { x: 258, y: 424, r: 20 };
export const SPINNER = { x: 198, y: 368 };
export const PLUNGER = { x: 488, restY: 714, laneL: 468, laneR: 508, gateY: 176 };

export const LANES = [
  { id: 'D', x: 168, y: 124, lane: 0 },
  { id: 'I', x: 236, y: 116, lane: 1 },
  { id: 'V', x: 304, y: 124, lane: 2 },
];

/**
 * Five drop targets in one tilted row on the right of mid-table.
 * The row faces the left flipper (about 29°). Index 0 is the leftmost face.
 */
const PEARL_ANG = -0.5;
const pearlAx = Math.cos(PEARL_ANG);
const pearlAy = Math.sin(PEARL_ANG);
export const PEARL_SPEC = [0, 1, 2, 3, 4].map((i) => {
  const t = (i - 2) * 26;
  return {
    x: Math.round(280 + t * pearlAx),
    y: Math.round(492 + t * pearlAy),
    w: 22,
    h: 30,
    ang: PEARL_ANG,
    letter: 'PEARL'[i],
  };
});

/** Standups above the pearl row, clear of both ramp plastics. */
export const ANGLER_SPEC = [
  { x: 336, y: 408, w: 16, h: 26, ang: 0.18 },
  { x: 358, y: 360, w: 16, h: 26, ang: 0.22 },
];

/**
 * Kelp climbs from a left-centre mouth, hugs the left wall and the top-left
 * arch, then a wire habitrail (after the crest) feeds the left inlane.
 * Leviathan climbs the right wall over the top-right arch, then a wire
 * habitrail feeds the right inlane. Both stay off the centre toys.
 * Crest is point index 7. Ramp plastics are about 37 units wide.
 */
export const KELP_PTS = [
  [156, 500], [132, 430], [104, 350], [80, 270], [78, 200], [104, 140], [142, 96], [176, 80],
  [150, 118], [126, 190], [136, 280], [164, 370], [192, 460], [198, 540], [180, 604],
];

export const LOOP_PTS = [
  [372, 525], [404, 460], [430, 380], [438, 300], [422, 220], [392, 165], [356, 128], [332, 104],
  [358, 148], [384, 220], [392, 310], [370, 410], [348, 500], [332, 575], [324, 608],
];

export const RAMP_CREST = 7;

export const SKILL_PTS = [
  [488, 162], [430, 118], [360, 86], [280, 76], [200, 108], [156, 156],
];

/** Sling triangles, shared by the rubber segments and the art. */
export const SLING_L = [[130, 596], [108, 662], [162, 656]];
export const SLING_R = [[370, 596], [392, 662], [338, 656]];

function seg(x1, y1, x2, y2, mat, r, tag) {
  const table = { metal: [0.55, 0.08], rubber: [0.82, 0.16], wood: [0.32, 0.18] };
  const pair = table[mat] || table.metal;
  return { x1, y1, x2, y2, e: pair[0], mu: pair[1], r, tag };
}

const L = SLING_L;
const R = SLING_R;

export const SEGMENTS = [
  seg(30, ARCH.cy, 30, 800, 'metal', 6, 'wall'),
  seg(ARCH.endX, ARCH.endY, 468, 146, 'metal', 6, 'wall'),
  seg(468, 146, 468, 824, 'metal', 5, 'wall'),
  seg(508, 132, 508, 824, 'metal', 5, 'wall'),
  seg(468, 176, 508, 176, 'metal', 4, 'gate'),
  seg(468, 804, 508, 804, 'metal', 5, 'wall'),
  seg(146, 100, 146, 156, 'wood', 4, 'guide'),
  seg(202, 96, 202, 152, 'wood', 4, 'guide'),
  seg(272, 96, 272, 152, 'wood', 4, 'guide'),
  seg(338, 100, 338, 156, 'wood', 4, 'guide'),
  seg(204, 548, 178, 478, 'metal', 4, 'scoop'),
  seg(330, 568, 358, 508, 'metal', 4, 'scoop'),
  seg(70, 608, 82, 786, 'wood', 5, 'guide'),
  seg(430, 608, 418, 786, 'wood', 5, 'guide'),
  seg(L[0][0], L[0][1], L[2][0], L[2][1], 'rubber', 7, 'sling-l'),
  seg(L[0][0], L[0][1], L[1][0], L[1][1], 'rubber', 5, 'sling-side'),
  seg(L[1][0], L[1][1], L[2][0], L[2][1], 'rubber', 5, 'sling-side'),
  seg(R[0][0], R[0][1], R[2][0], R[2][1], 'rubber', 7, 'sling-r'),
  seg(R[0][0], R[0][1], R[1][0], R[1][1], 'rubber', 5, 'sling-side'),
  seg(R[1][0], R[1][1], R[2][0], R[2][1], 'rubber', 5, 'sling-side'),
];

export const POSTS = [
  { x: 30, y: ARCH.cy, r: 8 },
  { x: ARCH.endX, y: Math.round(ARCH.endY), r: 9 },
  { x: 468, y: 146, r: 8 },
  { x: 508, y: 132, r: 7 },
  { x: L[0][0], y: L[0][1], r: 8 },
  { x: L[1][0], y: L[1][1], r: 7 },
  { x: L[2][0], y: L[2][1], r: 7 },
  { x: R[0][0], y: R[0][1], r: 8 },
  { x: R[1][0], y: R[1][1], r: 7 },
  { x: R[2][0], y: R[2][1], r: 7 },
  { x: 70, y: 608, r: 7 },
  { x: 82, y: 786, r: 7 },
  { x: 430, y: 608, r: 7 },
  { x: 418, y: 786, r: 7 },
];

export const INSERTS = [
  { id: 'kelp', x: 230, y: 392, label: 'KELP', kind: 'arrow', r: 11, rot: -2.35 },
  { id: 'loop', x: 318, y: 548, label: 'LOOP', kind: 'arrow', r: 11, rot: -0.7 },
  { id: 'wreck', x: 188, y: 430, label: 'WRECK', kind: 'arrow', r: 11, rot: 0.05 },
  { id: 'angler', x: 308, y: 348, label: 'ANGLER', kind: 'arrow', r: 11, rot: 0.35 },
  { id: 'pearl', x: 214, y: 548, label: 'PEARL', kind: 'arrow', r: 11, rot: -0.4 },
  { id: 'd', x: 168, y: 142, label: 'D', kind: 'round', r: 14 },
  { id: 'i', x: 236, y: 134, label: 'I', kind: 'round', r: 14 },
  { id: 'v', x: 304, y: 142, label: 'V', kind: 'round', r: 14 },
  { id: 'z0', x: 252, y: 164, label: 'SUN', kind: 'zone', r: 7 },
  { id: 'z1', x: 252, y: 184, label: 'TWI', kind: 'zone', r: 7 },
  { id: 'z2', x: 252, y: 204, label: 'MID', kind: 'zone', r: 7 },
  { id: 'z3', x: 252, y: 224, label: 'ABY', kind: 'zone', r: 7 },
  { id: 'z4', x: 252, y: 244, label: 'HAD', kind: 'zone', r: 7 },
  { id: 'm0', x: 258, y: 380, label: '1', kind: 'mission', r: 8 },
  { id: 'm1', x: 296, y: 406, label: '2', kind: 'mission', r: 8 },
  { id: 'm2', x: 282, y: 458, label: '3', kind: 'mission', r: 8 },
  { id: 'm3', x: 234, y: 458, label: '4', kind: 'mission', r: 8 },
  { id: 'm4', x: 218, y: 406, label: '5', kind: 'mission', r: 8 },
  { id: 'b2', x: 176, y: 636, label: 'x2', kind: 'bonus', r: 10 },
  { id: 'b3', x: 214, y: 636, label: 'x3', kind: 'bonus', r: 10 },
  { id: 'b4', x: 252, y: 636, label: 'x4', kind: 'bonus', r: 10 },
  { id: 'b5', x: 290, y: 636, label: 'x5', kind: 'bonus', r: 10 },
  { id: 'b6', x: 328, y: 636, label: 'x6', kind: 'bonus', r: 10 },
  { id: 'extra', x: 176, y: 588, label: 'EXTRA BALL', kind: 'round', r: 11 },
  { id: 'again', x: 286, y: 598, label: 'SHOOT AGAIN', kind: 'round', r: 11 },
  { id: 'kick', x: 56, y: 688, label: 'KICKBACK', kind: 'round', r: 11 },
  { id: 'jack', x: 100, y: 548, label: 'JACKPOT', kind: 'round', r: 10, cap: 'above' },
  { id: 'super', x: 436, y: 578, label: 'SUPER', kind: 'round', r: 10, cap: 'above' },
  { id: 'in-l', x: 176, y: 620, label: '', kind: 'lane', r: 7 },
  { id: 'in-r', x: 324, y: 620, label: '', kind: 'lane', r: 7 },
  { id: 'out-l', x: 52, y: 710, label: 'OUT', kind: 'lane', r: 10 },
  { id: 'out-r', x: 448, y: 710, label: 'OUT', kind: 'lane', r: 10 },
];

export const INLANES = [
  { id: 'in-l', x: 176, y: 620 },
  { id: 'in-r', x: 324, y: 620 },
];

export const OUTLANES = [
  { id: 'out-l', x: 52, y: 710 },
  { id: 'out-r', x: 448, y: 710 },
];
