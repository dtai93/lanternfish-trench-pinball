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
  const loop = world.ramps.loop;
  putOnRamp(world, loop, loop.path.length * 0.22, 640, 'loop');
  const fly = world.addBall(338, 230, -380, -20);
  fly.role = 'fly';
  fly.trail = [{ x: 302, y: 214 }, { x: 316, y: 220 }, { x: 328, y: 226 }];
  const right = world.flippers[1];
  right.angle = right.up;
  right.omega = 0;
  controls.demo.right = true;
  const near = world.addBall(316, 656, 0, 40);
  near.role = 'cradle';
  for (let i = 0; i < world.bumpers.length; i++) {
    world.bumpers[i].flash = 1;
    world.bumpers[i].pulse = 1;
  }
  game.particles.burst(302, 214, '#ff3fd8', 16, 240, game.rng);
  game.particles.burst(302, 214, '#ffffff', 8, 120, game.rng);
  game.particles.bubbles(302, 214, 5, game.rng);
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
  let loopBall = world.balls.find((b) => b.role === 'loop');
  putOnRamp(world, world.ramps.loop, world.ramps.loop.path.length * 0.22, 580, 'loop', loopBall);
  for (let i = 0; i < world.bumpers.length; i++) {
    world.bumpers[i].flash = 0.95;
    world.bumpers[i].pulse = 0.72;
  }
  const right = world.flippers[1];
  right.angle = right.up;
  right.omega = 0;
  const cradle = world.balls.find((b) => b.role === 'cradle');
  if (cradle) {
    cradle.x = 316;
    cradle.y = 656;
    cradle.vx = 0;
    cradle.vy = 0;
    cradle.captured = null;
    cradle.ramp = null;
    cradle.alive = true;
  }
  const fly = world.balls.find((b) => b.role === 'fly');
  if (fly) {
    fly.x = 334;
    fly.y = 232;
    fly.vx = 160;
    fly.vy = -30;
    fly.captured = null;
    fly.ramp = null;
    fly.alive = true;
    fly.trail = [{ x: 302, y: 214 }, { x: 314, y: 220 }, { x: 324, y: 226 }];
  }
  game.particles.list.length = 0;
  game.particles.burst(302, 214, '#ff3fd8', 14, 200, game.rng);
  game.particles.burst(302, 214, '#fff4c8', 8, 90, game.rng);
  game.popups.length = 0;
  game.popups.push({ x: 430, y: 300, text: 'COMBO x3', life: 9, age: 0, size: 26, color: '#ff3fd8' });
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
  putOnRamp(world, world.ramps.kelp, 18, 480, 'kelp');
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
  putOnRamp(world, world.ramps.kelp, 18, 480, 'kelp', ball);
  game.popups.length = 0;
  game.popups.push({
    x: 300, y: 520, text: 'KELP RAMP +60,000', life: 9, age: 0, size: 26, color: '#ffb547',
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
  const ramp = world.addBall(156, 400, -180, -640);
  let entered = false;
  for (let i = 0; i < 200; i++) {
    world.step(1 / 240, controls);
    if (ramp.ramp === 'kelp') entered = true;
  }
  if (!entered) notes.push(`FAIL kelp ${ramp.x.toFixed(0)},${ramp.y.toFixed(0)} ramp=${ramp.ramp || '-'}`);
  else notes.push('ok kelp');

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
  const shot = world.addBall(pearl.x - 40, pearl.y, 720, 0);
  let dropped = false;
  for (let i = 0; i < 160; i++) {
    world.step(1 / 240, controls);
    if (!pearl.up) dropped = true;
  }
  if (!dropped) notes.push(`FAIL pearl ball ${shot.x.toFixed(0)},${shot.y.toFixed(0)}`);
  else notes.push('ok pearl');

  return { ok: notes.every((n) => n.startsWith('ok')), notes };
}
