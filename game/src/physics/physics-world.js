/** Fixed-step table: flippers, walls, devices, ramps, and ball-to-ball hits. */
import { MAX_SPEED } from '../config.js';
import { clampSpeed } from '../core/vector.js';
import { createBall, coolBall, integrateBall, pushTrail } from './ball-body.js';
import { separateBalls } from './collision.js';
import { createFlipper, flipperEnds, hitFlipper, stepFlipper } from './flipper-body.js';
import { collideBumpers, createBumpers, tickBumpers } from '../table/bumpers.js';
import { collidePearls, createPearls, tickPearls } from '../table/drop-targets.js';
import { catchPlungerLane, createPlunger, updatePlunger } from '../table/plunger.js';
import { createRamps, rideRamps, tryEnterRamps, trySkillEntry } from '../table/ramps.js';
import { drainWhere, senseLanes } from '../table/rollover-lanes.js';
import { holdSaucer, saucerPull } from '../table/saucer.js';
import { collideSlingshots, createSlingState, tickSlingshots } from '../table/slingshots.js';
import { createSpinner, senseSpinner, tickSpinner } from '../table/spinner.js';
import { collideAnglers, createAnglers, tickAnglers } from '../table/standup-targets.js';
import { collideWalls } from '../table/walls.js';
import {
  ANGLER_SPEC, BUMPER_SPEC, FLIPPER_SPEC, PEARL_SPEC, PLUNGER,
} from '../table/table-layout.js';

export class PhysicsWorld {
  constructor(game) {
    this.game = game;
    this.balls = [];
    this.flippers = FLIPPER_SPEC.map(createFlipper);
    this.bumpers = createBumpers(BUMPER_SPEC);
    this.pearls = createPearls(PEARL_SPEC);
    this.pearlClock = { t: 0 };
    this.anglers = createAnglers(ANGLER_SPEC);
    this.slings = createSlingState();
    this.spinner = createSpinner();
    this.plunger = createPlunger();
    this.ramps = createRamps();
  }

  /** Fresh device state at the start of a game. Balls are cleared separately. */
  resetDevices() {
    this.bumpers = createBumpers(BUMPER_SPEC);
    this.pearls = createPearls(PEARL_SPEC);
    this.pearlClock.t = 0;
    this.anglers = createAnglers(ANGLER_SPEC);
    this.slings = createSlingState();
    this.spinner = createSpinner();
    this.plunger = createPlunger();
    for (let i = 0; i < this.flippers.length; i++) {
      this.flippers[i].angle = this.flippers[i].rest;
      this.flippers[i].omega = 0;
    }
  }

  addBall(x, y, vx = 0, vy = 0) {
    const ball = createBall(x, y, vx, vy);
    this.balls.push(ball);
    return ball;
  }

  clearBalls() {
    this.balls.length = 0;
  }

  spawnPlungerBall() {
    const ball = this.addBall(PLUNGER.x, PLUNGER.restY, 0, 0);
    ball.captured = 'plunger';
    ball.fromShot = true;
    return ball;
  }

  ejectBall(x, y, vx, vy) {
    return this.addBall(x, y, vx, vy);
  }

  liveCount() {
    let n = 0;
    for (let i = 0; i < this.balls.length; i++) if (this.balls[i].alive) n++;
    return n;
  }

  step(dt, controls) {
    const game = this.game;
    const left = !!(controls && controls.left() && !game.tilted);
    const right = !!(controls && controls.right() && !game.tilted);
    for (let i = 0; i < this.flippers.length; i++) {
      const f = this.flippers[i];
      const resting = Math.abs(f.angle - f.rest) < 0.04;
      stepFlipper(f, dt, f.side === 'left' ? left : right);
      if (resting && Math.abs(f.angle - f.rest) >= 0.04) game.bus.emit('sfx', 'flip');
    }
    updatePlunger(this, dt, controls);
    tickBumpers(this.bumpers, dt);
    tickSlingshots(this.slings, dt);
    tickPearls(this.pearls, dt, this.pearlClock);
    tickAnglers(this.anglers, dt);
    tickSpinner(this.spinner, dt);

    const count = this.balls.length;
    for (let i = 0; i < count; i++) {
      const ball = this.balls[i];
      if (!ball.alive) continue;
      if (!Number.isFinite(ball.x) || !Number.isFinite(ball.y)) {
        ball.alive = false;
        continue;
      }
      coolBall(ball, dt);
      ball.px = ball.x;
      ball.py = ball.y;
      if (ball.ramp) {
        rideRamps(ball, this.ramps, dt, game);
        pushTrail(ball);
        continue;
      }
      if (ball.captured === 'saucer') {
        holdSaucer(ball, dt, game);
        pushTrail(ball);
        continue;
      }
      if (ball.captured === 'plunger' || ball.captured === 'drain') {
        pushTrail(ball);
        continue;
      }
      const speed = Math.hypot(ball.vx, ball.vy);
      if (game.stats && speed > game.stats.maxSpeed) game.stats.maxSpeed = speed;
      let slices = Math.ceil((speed * dt) / (ball.r * 0.45));
      if (!Number.isFinite(slices) || slices < 1) slices = 1;
      if (slices > 8) slices = 8;
      const h = dt / slices;
      for (let s = 0; s < slices; s++) {
        ball.sx = ball.x;
        ball.sy = ball.y;
        integrateBall(ball, h);
        collideWalls(ball);
        for (let f = 0; f < this.flippers.length; f++) hitFlipper(ball, this.flippers[f]);
        collideBumpers(ball, this.bumpers, game);
        collideSlingshots(ball, this.slings, game);
        collidePearls(ball, this.pearls, game);
        collideAnglers(ball, this.anglers, game);
        const capped = clampSpeed(ball.vx, ball.vy, MAX_SPEED);
        ball.vx = capped[0];
        ball.vy = capped[1];
        saucerPull(ball, h);
        if (ball.captured) break;
      }
      if (ball.captured === 'saucer') {
        pushTrail(ball);
        continue;
      }
      trySkillEntry(ball, this.ramps);
      tryEnterRamps(ball, this.ramps);
      catchPlungerLane(ball);
      if (!ball.ramp && !ball.captured) {
        senseLanes(ball, game);
        senseSpinner(ball, this.spinner, game);
        const where = drainWhere(ball);
        if (where && (ball.cd.drain || 0) <= 0) {
          ball.cd.drain = 0.15;
          game.onDrain(ball, where);
        }
      }
      noteBall(ball, this, game, dt);
      if (ball.y > 830 || ball.x < -30 || ball.x > 548) {
        if (!ball.ramp) game.onDrain(ball, 'bottom');
      }
      pushTrail(ball);
    }
    for (let a = 0; a < this.balls.length; a++) {
      for (let b = a + 1; b < this.balls.length; b++) separateBalls(this.balls[a], this.balls[b]);
    }
    this.balls = this.balls.filter((b) => b.alive);
  }
}

/** Lane launches are legal. Anything else inside the lane, or off the table, is a leak. */
function noteBall(ball, world, game, dt) {
  const stats = game.stats;
  if (ball.captured === 'plunger') ball.fromShot = true;
  if (ball.fromShot && (ball.x < PLUNGER.laneL - 14 || ball.ramp)) ball.fromShot = false;
  if (!stats || ball.ramp) return;
  const live = game.mode === 'play' || game.mode === 'plunge';
  if (!live) return;
  const inLane = ball.x > PLUNGER.laneL + 2 && ball.x < PLUNGER.laneR + 2 && ball.y > PLUNGER.gateY && ball.y < 800;
  if (inLane && !ball.fromShot && ball.captured !== 'plunger' && !ball.leakLane) {
    ball.leakLane = true;
    stats.leaks += 1;
  }
  if ((ball.x < -4 || ball.x > 524 || ball.y < -24 || ball.y > 836) && !ball.leakOut) {
    ball.leakOut = true;
    stats.leaks += 1;
  }
  const speed = Math.hypot(ball.vx, ball.vy);
  const parked = ball.captured === 'saucer' || ball.captured === 'plunger' || ball.captured === 'drain';
  if (parked || speed >= 5 || cradled(ball, world)) {
    ball.idle = 0;
    ball.didStick = false;
    ball.nudged = false;
    return;
  }
  ball.idle = (ball.idle || 0) + dt;
  if (ball.idle > 0.55 && !ball.nudged) {
    ball.nudged = true;
    ball.vx += ball.x < 260 ? 80 : -80;
    ball.vy += 50;
  }
  if (ball.idle > 3 && !ball.didStick) {
    ball.didStick = true;
    stats.stuck += 1;
  }
}

function cradled(ball, world) {
  if (!world || ball.y < 640) return false;
  const flippers = world.flippers;
  for (let i = 0; i < flippers.length; i++) {
    const f = flippers[i];
    const tip = flipperEnds(f);
    const abx = tip[0] - f.x;
    const aby = tip[1] - f.y;
    const ab2 = abx * abx + aby * aby || 1;
    let t = ((ball.x - f.x) * abx + (ball.y - f.y) * aby) / ab2;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const dx = ball.x - (f.x + abx * t);
    const dy = ball.y - (f.y + aby * t);
    if (dx * dx + dy * dy < 34 * 34) return true;
  }
  return false;
}
