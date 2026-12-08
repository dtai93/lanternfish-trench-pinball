/** Deterministic frames. Each one boots the real rules, then lets the real physics run. */
import { samplePath } from '../physics/ramp-path.js';
import { DEFAULT_SCORES } from '../storage/high-scores.js';

export function shotPlan(name) {
  if (name === 'cover') return { steps: 36 };
  if (name === 'ramps') return { steps: 28 };
  if (name === 'title') return { steps: 2 };
  if (name === 'gameover') return { steps: 8 };
  return { steps: 1 };
}

/** Honest rule state plus ball placement, before the fixed step count. */
export function applyShot(name, game, world, controls) {
  game.resetMatch(false);
  game.scripted = true;
  game.highScores = DEFAULT_SCORES.map((row) => ({ ...row }));
  world.clearBalls();
  world.resetDevices();
  game.particles.list.length = 0;
  game.popups.length = 0;
  controls.demo.left = false;
  controls.demo.right = false;
  controls.demo.plunge = false;
  if (name === 'cover') applyCover(game, world, controls);
  else if (name === 'ramps') applyRamps(game, world);
  else if (name === 'title') applyTitle(game, world);
  else if (name === 'gameover') applyOver(game, world);
  else game.mode = 'attract';
}

/** Put authored score, lamps, and popups back after the simulation. */
export function finalizeShot(name, game, world) {
  game.scripted = true;
  game.shake = 0;
  game.flash = 0;
  if (name === 'cover') finalizeCover(game, world);
  else if (name === 'ramps') finalizeRamps(game, world);
  else if (name === 'title') finalizeTitle(game);
  else if (name === 'gameover') finalizeOver(game, world);
}

function applyCover(game, world, controls) {
  game.mode = 'play';
  stamp(game, {
    score: 8472650, ball: 2, bonusMult: 3, depthM: 6240, combo: 3, comboTime: 3.4,
    jackpot: 2750000, jackpotsHit: 1, totalLocks: 3, multiball: true, ballSave: 9,
    bumperHits: 34, jellyLevel: 3, pearlClears: 1, kelpShots: 5, loopShots: 2,
    divLit: 1, divGot: [true, false, false], extraBallLit: true, kickback: false,
    banner: '', bannerT: 0, time: 1.7,
    callout: { word: 'JACKPOT!', value: 2750000, age: 0.2, life: 30 },
  });
  game.follow = false;
  const kelp = world.ramps.kelp;
  putOnRamp(world, kelp, kelp.wireAt * 0.55, 560, 'rider');
  const fly = world.addBall(308, 258, 10, 70);
  fly.role = 'fly';
  fly.trail = [{ x: 300, y: 228 }, { x: 302, y: 240 }, { x: 306, y: 250 }];
  const right = world.flippers[1];
  right.angle = right.up;
  right.omega = 0;
  controls.demo.right = true;
  const seat = cradlePoint(right);
  const near = world.addBall(seat.x, seat.y, 0, 0);
  near.role = 'cradle';
  for (let i = 0; i < world.bumpers.length; i++) {
    world.bumpers[i].flash = i === 2 ? 1 : 0.45;
    world.bumpers[i].pulse = i === 2 ? 1 : 0.3;
  }
  sprayBumper(game);
}

function finalizeCover(game, world) {
  stamp(game, {
    score: 8472650, ball: 2, bonusMult: 3, depthM: 6240, combo: 3, comboTime: 3.4,
    jackpot: 2750000, jackpotsHit: 1, totalLocks: 3, multiball: true, ballSave: 9,
    bumperHits: 34, jellyLevel: 3, pearlClears: 1, kelpShots: 5, loopShots: 2,
    divLit: 1, divGot: [true, false, false], extraBallLit: true, kickback: false,
    banner: '', bannerT: 0, time: 1.7, mode: 'play', follow: false,
    callout: { word: 'JACKPOT!', value: 2750000, age: 0.2, life: 30 },
  });
  const kelp = world.ramps.kelp;
  let rider = world.balls.find((b) => b.role === 'rider');
  putOnRamp(world, kelp, kelp.wireAt * 0.55, 520, 'rider', rider);
  for (let i = 0; i < world.bumpers.length; i++) {
    world.bumpers[i].flash = i === 2 ? 0.95 : 0.35;
    world.bumpers[i].pulse = i === 2 ? 0.8 : 0.2;
  }
  const right = world.flippers[1];
  right.angle = right.up;
  right.omega = 0;
  const seat = cradlePoint(right);
  let cradle = world.balls.find((b) => b.role === 'cradle');
  if (!cradle) cradle = world.addBall(seat.x, seat.y, 0, 0);
  cradle.x = seat.x;
  cradle.y = seat.y;
  cradle.vx = 0;
  cradle.vy = 0;
  cradle.captured = null;
  cradle.ramp = null;
  cradle.alive = true;
  cradle.role = 'cradle';
  cradle.trail = [];
  let fly = world.balls.find((b) => b.role === 'fly');
  if (!fly) fly = world.addBall(308, 258, 10, 70);
  fly.x = 308;
  fly.y = 258;
  fly.vx = 16;
  fly.vy = 80;
  fly.captured = null;
  fly.ramp = null;
  fly.alive = true;
  fly.role = 'fly';
  fly.trail = [{ x: 300, y: 228 }, { x: 302, y: 240 }, { x: 306, y: 250 }];
  game.particles.list.length = 0;
  sprayBumper(game);
  game.popups.length = 0;
  game.popups.push({ x: 448, y: 616, text: 'COMBO x3', life: 9, age: 0, size: 18, color: '#ff3fd8' });
  world.slings.r = 0.92;
}

function applyRamps(game, world) {
  game.mode = 'play';
  stamp(game, {
    score: 2186400, ball: 1, bonusMult: 2, depthM: 2400, combo: 2, comboTime: 2.6,
    jackpot: 1250000, pearlClears: 1, kelpShots: 3, loopShots: 1, bumperHits: 18,
    lockLit: true, kickback: true, divLit: 0, divGot: [false, true, false],
    time: 0.8, follow: true,
  });
  for (let i = 0; i < 3; i++) world.pearls[i].up = false;
  world.spinner.vel = 18;
  world.spinner.angle = 0.7;
  putOnRamp(world, world.ramps.kelp, 100, 480, 'kelp');
  world.anglers[0].lit = true;
}

function finalizeRamps(game, world) {
  stamp(game, {
    score: 2186400, ball: 1, bonusMult: 2, depthM: 2400, combo: 2, comboTime: 2.6,
    jackpot: 1250000, pearlClears: 1, kelpShots: 3, loopShots: 1, bumperHits: 18,
    lockLit: true, kickback: true, divLit: 0, divGot: [false, true, false],
    time: 0.8, mode: 'play', follow: true,
  });
  for (let i = 0; i < world.pearls.length; i++) world.pearls[i].up = i >= 3;
  world.spinner.vel = 16;
  let ball = world.balls.find((b) => b.role === 'kelp');
  putOnRamp(world, world.ramps.kelp, 100, 480, 'kelp', ball);
  game.popups.length = 0;
  game.popups.push({
    x: 248, y: 698, text: 'KELP RAMP\n+60,000', life: 9, age: 0, size: 20, color: '#ffb547',
  });
}

function applyTitle(game, world) {
  game.mode = 'attract';
  game.follow = false;
  game.time = 2.4;
  game.depthM = 4200;
  const ball = world.addBall(260, 728, 0, 220);
  ball.role = 'demo';
  for (let i = 0; i < 6; i++) ball.trail.push({ x: 260, y: 660 + i * 10 });
}

function finalizeTitle(game) {
  game.mode = 'attract';
  game.follow = false;
  game.time = 2.4;
  game.depthM = 4200;
  game.score = 0;
  game.displayScore = 0;
  game.banner = '';
  game.bannerT = 0;
  game.divGot = [true, false, true];
  game.divLit = 0;
}

function applyOver(game, world) {
  game.mode = 'initials';
  stamp(game, {
    score: 15842150, ball: 3, bonusMult: 3, depthM: 11000, bumperHits: 50, pearlClears: 2,
    kelpShots: 5, loopShots: 3, totalLocks: 2, anglerHits: 6, time: 1.2, follow: false,
  });
  game.letters = ['D', 'I', 'V'];
  game.letterAt = 2;
  game.endBonus = { depth: 672000, missions: 400000, targets: 80000, mult: 3, sub: 1152000, total: 3456000, shown: 3456000 };
  const ball = world.addBall(260, 732, 0, 360);
  ball.role = 'drain';
  ball.trail = [{ x: 260, y: 700 }, { x: 260, y: 718 }, { x: 260, y: 736 }];
}

function finalizeOver(game, world) {
  stamp(game, {
    score: 15842150, ball: 3, bonusMult: 3, depthM: 11000, bumperHits: 50, pearlClears: 2,
    kelpShots: 5, loopShots: 3, totalLocks: 2, anglerHits: 6, time: 1.2, mode: 'initials', follow: false,
  });
  game.letters = ['D', 'I', 'V'];
  game.letterAt = 2;
  game.endBonus = { depth: 672000, missions: 400000, targets: 80000, mult: 3, sub: 1152000, total: 3456000, shown: 3456000 };
  let ball = world.balls.find((b) => b.role === 'drain');
  if (!ball) ball = world.addBall(260, 768, 0, 0);
  ball.x = 260;
  ball.y = 732;
  ball.vx = 0;
  ball.vy = 360;
  ball.trail = [{ x: 260, y: 660 }, { x: 260, y: 688 }, { x: 260, y: 712 }];
  ball.captured = null;
  ball.alive = true;
  ball.role = 'drain';
}

function stamp(game, values) {
  const keys = Object.keys(values);
  for (let i = 0; i < keys.length; i++) game[keys[i]] = values[keys[i]];
  game.displayScore = game.score;
  if (values.divGot) game.divGot = values.divGot.slice();
}

function cradlePoint(flipper) {
  const a = flipper.angle;
  let nx = -Math.sin(a);
  let ny = Math.cos(a);
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const t = 0.42;
  const px = flipper.x + Math.cos(a) * flipper.len * t;
  const py = flipper.y + Math.sin(a) * flipper.len * t;
  const gap = flipper.thick * 0.5 + 12;
  return { x: px + nx * gap, y: py + ny * gap };
}

/** Sparks already spread, so a still frame reads as a bumper hit. */
function sprayBumper(game) {
  const spots = [
    [292, 242, '#ff3fd8', 3.2], [314, 244, '#ffffff', 2.2], [302, 252, '#ffd2f6', 2.6],
    [284, 236, '#ff3fd8', 2.4], [320, 236, '#fff4c8', 2.4], [308, 248, '#ff9ae4', 2.1],
    [296, 232, '#ffffff', 1.8], [318, 252, '#ff3fd8', 2.6],
  ];
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    game.particles.list.push({
      kind: 'spark', x: s[0], y: s[1], vx: 0, vy: 0, life: 1, age: 0.04, color: s[2], size: s[3],
    });
  }
}

function putOnRamp(world, ramp, s, sd, role, existing) {
  const p = samplePath(ramp.path, s);
  const ball = existing || world.addBall(p.x, p.y, p.tx * sd, p.ty * sd);
  ball.x = p.x;
  ball.y = p.y;
  ball.vx = p.tx * sd;
  ball.vy = p.ty * sd;
  ball.ramp = ramp.id;
  ball.s = s;
  ball.sd = sd;
  ball.captured = null;
  ball.alive = true;
  ball.role = role;
  ball.trail = [];
  for (let i = 8; i >= 1; i--) {
    const q = samplePath(ramp.path, Math.max(0, s - i * 18));
    ball.trail.push({ x: q.x, y: q.y });
  }
  return ball;
}

/** Headless check: walls, flippers, the kelp entrance, the saucer, and a pearl. */
export function runProbe(game, world) {
  const notes = [];
  const controls = {
    left() { return false; },
    right() { return false; },
    plunge() { return false; },
    consume() { return false; },
    demo: { left: false, right: false, plunge: false },
  };
  const held = {
    left() { return true; },
    right() { return false; },
    plunge() { return false; },
    consume() { return false; },
    demo: controls.demo,
  };
  game.scripted = true;
  game.mode = 'play';
  game.world = world;

  world.clearBalls();
  world.resetDevices();
  const wall = world.addBall(90, 420, -1100, 0);
  for (let i = 0; i < 180; i++) world.step(1 / 240, controls);
  if (wall.x < 22) notes.push(`FAIL wall tunnel x=${wall.x.toFixed(1)}`);
  else notes.push(`ok wall x=${wall.x.toFixed(1)}`);

  world.clearBalls();
  for (let i = 0; i < 40; i++) world.step(1 / 240, held);
  const flip = world.addBall(200, 630, 0, 80);
  let drained = false;
  for (let i = 0; i < 360; i++) {
    world.step(1 / 240, held);
    if (flip.captured === 'drain' || flip.y > 790) drained = true;
  }
  if (drained) notes.push(`FAIL flipper drain y=${flip.y.toFixed(1)} x=${flip.x.toFixed(1)}`);
  else notes.push(`ok flipper y=${flip.y.toFixed(1)} x=${flip.x.toFixed(1)}`);

  world.clearBalls();
  const kelpGate = world.ramps.entries[0];
  const kelpIn = world.addBall(kelpGate.x - 8, kelpGate.y + 78, kelpGate.nx * 260, -880);
  let entered = false;
  for (let i = 0; i < 200; i++) {
    world.step(1 / 240, controls);
    if (kelpIn.ramp === 'kelp') entered = true;
  }
  if (!entered) notes.push(`FAIL kelp ${kelpIn.x.toFixed(0)},${kelpIn.y.toFixed(0)} ramp=${kelpIn.ramp || '-'}`);
  else notes.push('ok kelp');

  world.clearBalls();
  const loopIn = feed(world, world.ramps.entries[1]);
  let looped = false;
  for (let i = 0; i < 220; i++) {
    world.step(1 / 240, controls);
    if (loopIn.ramp === 'loop') looped = true;
  }
  if (!looped) notes.push(`FAIL loop ${loopIn.x.toFixed(0)},${loopIn.y.toFixed(0)} ramp=${loopIn.ramp || '-'}`);
  else notes.push('ok loop');

  world.clearBalls();
  const cup = world.addBall(258, 348, 0, 70);
  let caught = false;
  for (let i = 0; i < 360; i++) {
    world.step(1 / 240, controls);
    if (cup.captured === 'saucer') caught = true;
  }
  if (!caught) notes.push(`FAIL saucer ${cup.x.toFixed(0)},${cup.y.toFixed(0)} ${cup.captured || ''}`);
  else notes.push('ok saucer');

  world.clearBalls();
  world.pearls.forEach((p) => { p.up = true; });
  const pearl = world.pearls[0];
  const shot = world.addBall(pearl.x - 48, pearl.y + 16, 640, -180);
  let dropped = false;
  for (let i = 0; i < 160; i++) {
    world.step(1 / 240, controls);
    if (!pearl.up) dropped = true;
  }
  if (!dropped) notes.push(`FAIL pearl ball ${shot.x.toFixed(0)},${shot.y.toFixed(0)}`);
  else notes.push('ok pearl');

  return { ok: notes.every((n) => n.startsWith('ok')), notes };
}

function feed(world, entry) {
  const x = entry.x - entry.nx * 70;
  const y = entry.y - entry.ny * 70;
  return world.addBall(x, y, entry.nx * 820, entry.ny * 820);
}
