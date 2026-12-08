/** Rules orchestrator: modes, scoring, locks, tilt, bonus, and the lamp truth. */
import { SCORE } from '../config.js';
import { createParticles } from '../render/particles.js';
import { createRng } from '../core/rng.js';
import { tickBonus, computeBonus } from './bonus.js';
import { armBallSave, saveIsHot, tickBallSave } from './ball-save.js';
import { noteCombo, tickCombo } from './combos.js';
import { addDepth, depthFromShot, zoneIndex as zoneAt, zoneName } from './depth-ladder.js';
import { completedMissions, missionRows, syncMissions } from './missions.js';
import { awardJackpot, lockOne, startMultiball } from './multiball.js';
import { basePoints, brief, formatScore, superValue } from './scoring.js';
import { nudgeTable, tickTilt } from './tilt.js';
import { insertScore, qualifies } from '../storage/high-scores.js';
import { kickbackSaves, tickKickback } from '../table/kickback.js';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export class GameFlow {
  constructor(bus, highScores, seed) {
    this.bus = bus;
    this.highScores = highScores;
    this.rng = createRng(seed || 1);
    this.particles = createParticles();
    this.popups = [];
    this.missionDone = { jellies: false, pearls: false, kelp: false, loops: false, wreck: false };
    this.mode = 'attract';
    this.resetMatch(false);
  }

  attach(world) {
    this.world = world;
  }

  /** @param {boolean} toAttract keep the machine in attract instead of plunging. */
  resetMatch(toAttract = true) {
    this.paused = false;
    this.muted = this.muted || false;
    this.scripted = false;
    this.score = 0;
    this.displayScore = 0;
    this.ball = 1;
    this.bonusMult = 1;
    this.depthM = 200;
    this.combo = 1;
    this.comboTime = 0;
    this.jackpot = SCORE.jackpot;
    this.jackpotsHit = 0;
    this.locks = 0;
    this.totalLocks = 0;
    this.lockLit = false;
    this.multiball = false;
    this.ballSave = 0;
    this.pendingSave = true;
    this.kickback = false;
    this.kickFlash = 0;
    this.tiltMeter = 0;
    this.tiltWarn = 0;
    this.tilted = false;
    this.tiltDrain = 0;
    this.bumperHits = 0;
    this.jellyLevel = 1;
    this.pearlClears = 0;
    this.kelpShots = 0;
    this.loopShots = 0;
    this.divLit = 0;
    this.divGot = [false, false, false];
    this.extraBallLit = false;
    this.extraEarned = false;
    this.extraBalls = 0;
    this.hadal = false;
    this.wizard = false;
    this.player = 1;
    this.message = '';
    this.messageT = 0;
    this.banner = '';
    this.bannerT = 0;
    this.callout = null;
    this.flash = 0;
    this.shake = 0;
    this.time = 0;
    this.bonus = null;
    this.endBonus = null;
    this.letters = ['A', 'A', 'A'];
    this.letterAt = 0;
    this.overT = 0;
    this.anglerHits = 0;
    this.missionDone = { jellies: false, pearls: false, kelp: false, loops: false, wreck: false };
    this.follow = false;
    this.laneHot = {};
    this.stats = emptyStats();
    if (toAttract) this.mode = 'attract';
  }

  start() {
    this.resetMatch(false);
    this.mode = 'plunge';
    this.message = 'PLUNGE TO DIVE';
    this.messageT = 2.2;
    this.world.clearBalls();
    this.world.resetDevices();
    this.world.spawnPlungerBall();
    this.particles.list.length = 0;
    this.popups.length = 0;
    this.bus.emit('sfx', 'plunge');
  }

  zoneIndex() {
    return zoneAt(this.depthM);
  }

  zoneLabel() {
    return zoneName(this.depthM);
  }

  completedCount() {
    return completedMissions(this);
  }

  rows() {
    return missionRows(this);
  }

  /** Lamp truth for the playfield. Attract adds a chase index. */
  lamps() {
    const blink = this.scripted || Math.sin(this.time * 9) > -0.2;
    return {
      skill: this.mode === 'plunge',
      div: [0, 1, 2].map((i) => this.divGot[i] || this.divLit === i),
      kelp: true,
      loop: !!(this.multiball || this.hadal || this.combo > 1),
      lock: !!this.lockLit,
      extra: !!this.extraBallLit,
      again: this.ballSave > 0 && blink,
      kick: !!this.kickback,
      jack: !!(this.multiball || this.hadal),
      super: !!((this.multiball && this.jackpotsHit >= 3) || this.hadal),
      pearl: true,
      zone: this.zoneIndex(),
      bonus: this.bonusMult,
      missions: this.rows().map((row) => row.done),
      hot: this.laneHot,
      values: this.arrowValues(),
      chase: this.mode === 'attract' ? Math.floor(this.time * 5) % 8 : -1,
    };
  }

  /** Current award printed on each shot arrow. */
  arrowValues() {
    const jack = this.multiball || this.hadal;
    return {
      kelp: brief(jack ? this.jackpot : basePoints('ramp', this)),
      loop: brief(jack ? this.jackpot : basePoints('loop', this)),
      wreck: this.lockLit ? 'LOCK' : brief(basePoints('saucer', this)),
      angler: this.kickback ? 'SAVE' : brief(basePoints('target', this)),
      pearl: brief(basePoints('target', this)),
    };
  }

  litShots() {
    const jack = this.multiball || this.hadal;
    return [
      { name: 'KELP RAMP', value: formatScore(jack ? this.jackpot : basePoints('ramp', this)), lit: true },
      { name: 'LEVIATHAN', value: formatScore(jack ? this.jackpot : basePoints('loop', this)), lit: jack || this.combo > 1 },
      { name: 'WRECK LOCK', value: this.lockLit ? 'LOCK' : formatScore(basePoints('saucer', this)), lit: !!this.lockLit },
      { name: 'SUPER', value: formatScore(superValue(this)), lit: !!((this.multiball && this.jackpotsHit >= 3) || this.hadal) },
      { name: 'KICKBACK', value: 'SAVE', lit: !!this.kickback },
      { name: 'EXTRA BALL', value: this.extraBallLit ? 'LIT' : 'DARK', lit: !!this.extraBallLit },
    ];
  }

  simulating() {
    return this.mode === 'attract' || this.mode === 'play' || this.mode === 'plunge';
  }

  award(points, x, y, label, quiet = false) {
    if (!points) return;
    this.score += points;
    if (quiet) return;
    this.popups.push({
      x: x ?? 260, y: y ?? 360,
      text: label ? `${label}  +${formatScore(points)}` : `+${formatScore(points)}`,
      life: 1.45, age: 0,
    });
    if (this.popups.length > 6) this.popups.shift();
    if (label && String(label).indexOf('JACKPOT') >= 0) {
      this.callout = {
        word: String(label).indexOf('SUPER') >= 0 ? 'SUPER JACKPOT!' : 'JACKPOT!',
        value: points,
        age: 0,
        life: 2.6,
      };
    }
  }

  say(text, seconds = 1.8) {
    this.message = text;
    this.messageT = seconds;
  }

  handleKeys(controls) {
    if (controls.consume('mute')) {
      this.muted = !this.muted;
      this.bus.emit('mute', this.muted);
    }
    if (controls.consume('pause') && this.mode !== 'attract') this.paused = !this.paused;
    if (this.paused) return;
    if (controls.consume('cam')) this.follow = !this.follow;
    if (this.mode === 'initials') return;
    if (controls.consume('start') || controls.consume('click')) {
      if (this.mode === 'attract' || this.mode === 'over') this.start();
    }
  }

  tick(dt, controls) {
    this.time += dt;
    this.displayScore += (this.score - this.displayScore) * Math.min(1, dt * 7);
    if (Math.abs(this.score - this.displayScore) < 1) this.displayScore = this.score;
    this.messageT = Math.max(0, this.messageT - dt);
    this.bannerT = Math.max(0, this.bannerT - dt);
    if (this.bannerT <= 0 && !(this.multiball || this.hadal)) this.banner = '';
    if (this.callout) {
      this.callout.age += dt;
      if (this.callout.age >= this.callout.life) this.callout = null;
    }
    const hot = this.laneHot;
    for (const key in hot) hot[key] = Math.max(0, hot[key] - dt);
    this.flash = Math.max(0, this.flash - dt * 0.8);
    this.shake = Math.max(0, this.shake - dt * 8);
    this.particles.tick(dt);
    tickKickback(this, dt);
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].age += dt;
      this.popups[i].y -= 28 * dt;
      if (this.popups[i].age > this.popups[i].life) this.popups.splice(i, 1);
    }
    if (this.mode === 'attract') {
      if (this.rng.next() < dt * 5) this.particles.bubbles(40 + this.rng.next() * 440, 760, 1, this.rng);
      return;
    }
    if (this.mode === 'bonus') {
      if (tickBonus(this, dt)) this.advance();
      return;
    }
    if (this.mode === 'over') {
      this.overT -= dt;
      if (this.overT <= 0) this.mode = 'attract';
      return;
    }
    if (this.mode === 'initials') {
      this.tickInitials(controls);
      return;
    }
    tickCombo(this, dt);
    tickBallSave(this, dt);
    tickTilt(this, dt);
    if (this.mode === 'play' || this.mode === 'plunge') {
      if (controls.leftEdge) {
        this.divLit = (this.divLit + 2) % 3;
        controls.leftEdge = false;
      }
      if (controls.rightEdge) {
        this.divLit = (this.divLit + 1) % 3;
        controls.rightEdge = false;
      }
      if (controls.consume('nudgeLeft')) nudgeTable(this, this.world, -220, -30);
      if (controls.consume('nudgeRight')) nudgeTable(this, this.world, 220, -30);
      if (controls.consume('nudgeUp')) nudgeTable(this, this.world, 0, -280);
      if (this.rng.next() < dt * 4) this.particles.bubbles(50 + this.rng.next() * 420, 740, 1, this.rng);
    }
  }

  tickInitials(controls) {
    let dir = 0;
    if (controls.leftEdge || controls.consume('leftArrow')) dir -= 1;
    if (controls.rightEdge || controls.consume('rightArrow')) dir += 1;
    if (dir !== 0) {
      const cur = this.letters[this.letterAt];
      const at = Math.max(0, ALPHA.indexOf(cur));
      this.letters[this.letterAt] = ALPHA[(at + dir + 26) % 26];
      this.letters = this.letters.slice();
    }
    if (controls.consume('start')) {
      if (this.letterAt < 2) this.letterAt += 1;
      else this.commitInitials();
    }
  }

  commitInitials() {
    const name = this.letters.join('');
    this.highScores = insertScore(this.highScores, name, this.score);
    this.mode = 'over';
    this.overT = 5;
    this.say('DIVE LOGGED');
  }

  onContact(evt) {
    tally(this, evt);
    if (evt.id && (evt.type === 'inlane' || evt.type === 'outlane')) this.laneHot[evt.id] = 1.4;
    this.feedback(evt);
    if (this.scripted) return;
    if (this.mode !== 'play' && this.mode !== 'plunge') return;
    if (this.tilted && evt.type !== 'plunge') return;
    if (this.mode === 'plunge' && evt.type !== 'plunge' && evt.type !== 'skill' && evt.type !== 'rollover') {
      this.mode = 'play';
    }
    switch (evt.type) {
      case 'bumper':
        this.bumperHits += 1;
        this.jellyLevel = 1 + Math.min(5, Math.floor(this.bumperHits / 12));
        this.award(basePoints('bumper', this), evt.x, evt.y, '', true);
        syncMissions(this);
        break;
      case 'sling':
        this.award(basePoints('sling', this), evt.x, evt.y, '', true);
        break;
      case 'spinner':
        this.award(basePoints('spinner', this) * (evt.spins || 1), evt.x, evt.y, evt.spins > 2 ? 'SPINNER' : '', evt.spins < 3);
        break;
      case 'pearl':
        this.award(SCORE.target, evt.x, evt.y, 'PEARL');
        if (evt.cleared) {
          this.pearlClears += 1;
          this.jackpot += SCORE.jackpotStep;
          if (!this.multiball) this.lockLit = true;
          if (this.world) this.world.pearlClock.t = 0.8;
          this.say(this.multiball ? 'JACKPOT RAISED' : 'LOCK IS LIT');
          syncMissions(this);
        }
        break;
      case 'angler':
        this.anglerHits += 1;
        this.award(SCORE.target, evt.x, evt.y, 'ANGLER');
        if (evt.both) {
          this.kickback = true;
          this.say('KICKBACK LIT');
        }
        break;
      case 'rollover':
        this.collectLane(evt.lane);
        this.award(basePoints('rollover', this), evt.x, evt.y, 'D-I-V');
        break;
      case 'inlane':
        this.award(basePoints('inlane', this), evt.x, evt.y, '', true);
        break;
      case 'skill':
        this.collectLane(evt.lane);
        if (evt.lane === this.divLit) {
          this.award(basePoints('skill', this), evt.x, evt.y, 'SKILL SHOT');
          this.flash = Math.max(this.flash, 0.55);
          addDepth(this, 200);
        }
        this.mode = 'play';
        break;
      case 'ramp':
      case 'loop':
        this.scoreShot(evt);
        break;
      case 'saucer':
        this.resolveSaucer(evt);
        break;
      case 'plunge':
        if (this.pendingSave) {
          armBallSave(this, 8);
          this.pendingSave = false;
        }
        this.mode = 'play';
        break;
      case 'kickback':
        this.say('KICKBACK');
        break;
      default:
        break;
    }
  }

  scoreShot(evt) {
    const loop = evt.type === 'loop';
    if (loop) this.loopShots += 1;
    else this.kelpShots += 1;
    addDepth(this, depthFromShot(evt.type, evt.speed || 520));
    const mult = noteCombo(this);
    if (this.multiball || this.hadal) {
      const points = (this.hadal ? this.jackpot * 2 : this.jackpot) * mult;
      if (this.multiball) this.jackpotsHit += 1;
      this.award(points, evt.x, evt.y, mult > 1 ? `JACKPOT x${mult}` : 'JACKPOT');
      this.flash = Math.max(this.flash, 0.6);
      this.bus.emit('sfx', 'jackpot');
      if (this.multiball && this.jackpotsHit >= 3) this.say('SUPER IS LIT');
    } else {
      const points = basePoints(evt.type, this) * mult;
      const name = loop ? 'LEVIATHAN' : 'KELP RAMP';
      this.award(points, evt.x, evt.y, mult > 1 ? `${name} x${mult}` : name);
    }
    syncMissions(this);
  }

  resolveSaucer(evt) {
    const ball = evt.ball;
    if (!ball) return;
    if (this.extraBallLit) {
      this.extraBallLit = false;
      this.extraBalls += 1;
      this.say('EXTRA BALL');
      this.bus.emit('sfx', 'extra');
    }
    if (this.multiball && this.jackpotsHit >= 3) {
      this.award(superValue(this), evt.x, evt.y, 'SUPER JACKPOT');
      this.jackpotsHit = 0;
      this.flash = 1;
      this.bus.emit('sfx', 'jackpot');
      this.kickOut(ball);
      return;
    }
    if (this.hadal) {
      this.award(superValue(this), evt.x, evt.y, 'SUPER JACKPOT');
      this.flash = 1;
      this.bus.emit('sfx', 'jackpot');
      this.kickOut(ball);
      return;
    }
    if (this.lockLit && !this.multiball) {
      this.lockLit = false;
      lockOne(this, ball);
      syncMissions(this);
      return;
    }
    this.award(basePoints('saucer', this), evt.x, evt.y, 'WRECK');
    this.kickOut(ball);
  }

  kickOut(ball) {
    ball.captured = null;
    ball.vx = (this.rng.next() - 0.5) * 80;
    ball.vy = 540;
    ball.cd.saucer = 0.45;
  }

  collectLane(i) {
    if (i < 0 || i > 2 || this.divGot[i]) return;
    this.divGot[i] = true;
    this.divGot = this.divGot.slice();
    if (this.divGot.every(Boolean)) {
      this.divGot = [false, false, false];
      this.bonusMult = Math.min(6, this.bonusMult + 1);
      this.say(`BONUS x${this.bonusMult}`);
      this.bus.emit('sfx', 'mission');
    }
  }

  onDrain(ball, where) {
    if (this.scripted) {
      ball.captured = 'drain';
      ball.vx = 0;
      ball.vy = 0;
      if (ball.y > 784) ball.y = 784;
      if (ball.y < 764) ball.y = 768;
      return;
    }
    if (this.mode !== 'play' && this.mode !== 'plunge') {
      ball.alive = false;
      return;
    }
    if (!this.tilted && where === 'left' && kickbackSaves(ball, this)) return;
    if (!this.tilted && saveIsHot(this)) {
      ball.alive = false;
      this.say('SHOOT AGAIN');
      if (this.multiball) this.world.ejectBall(488, 220, 0, -980);
      else this.world.spawnPlungerBall();
      this.bus.emit('sfx', 'saucer');
      return;
    }
    ball.alive = false;
    const side = where === 'left' || where === 'right' || where === 'center' ? where : 'bottom';
    if (this.stats) this.stats.drain[side] = (this.stats.drain[side] || 0) + 1;
    this.bus.emit('sfx', 'drain');
    this.flash = Math.max(this.flash, 0.25);
    if (this.world.liveCount() <= 0) this.endBall();
  }

  forceDrain() {
    const balls = this.world.balls.slice();
    for (let i = 0; i < balls.length; i++) if (balls[i].alive) this.onDrain(balls[i], 'center');
  }

  endBall() {
    this.multiball = false;
    this.banner = '';
    this.bannerT = 0;
    if (this.tilted) {
      this.bonus = null;
      this.endBonus = { depth: 0, missions: 0, targets: 0, mult: this.bonusMult, sub: 0, total: 0, shown: 0 };
      this.say('TILT — BONUS LOST', 2);
      this.advance();
      return;
    }
    this.bonus = computeBonus(this);
    this.endBonus = this.bonus;
    this.mode = 'bonus';
  }

  advance() {
    if (this.extraBalls > 0) {
      this.extraBalls -= 1;
      this.say('SHOOT AGAIN');
    } else {
      this.ball += 1;
      if (this.ball > 3) {
        this.finish();
        return;
      }
    }
    this.tilted = false;
    this.tiltMeter = 0;
    this.tiltWarn = 0;
    this.multiball = false;
    this.pendingSave = true;
    this.ballSave = 0;
    this.mode = 'plunge';
    this.world.spawnPlungerBall();
  }

  finish() {
    this.mode = qualifies(this.highScores, this.score) ? 'initials' : 'over';
    this.overT = 8;
    this.letters = ['A', 'A', 'A'];
    this.letterAt = 0;
    if (this.mode === 'over') this.say('GAME OVER', 3);
  }

  feedback(evt) {
    const x = evt.x ?? 260;
    const y = evt.y ?? 400;
    const p = this.particles;
    const rng = this.rng;
    if (evt.type === 'bumper') {
      p.burst(x, y, '#ff3fd8', 12, 230, rng);
      p.burst(x, y, '#ffffff', 6, 110, rng);
      p.bubbles(x, y, 3, rng);
      this.shake = Math.min(11, this.shake + 2.4);
    } else if (evt.type === 'sling') {
      p.burst(x, y, '#3ff7ff', 7, 170, rng);
    } else if (evt.type === 'ramp' || evt.type === 'loop' || evt.type === 'skill') {
      p.burst(x, y, '#19e3b1', 10, 150, rng);
      p.bubbles(x, y, 4, rng);
    } else if (evt.type === 'pearl' || evt.type === 'angler') {
      p.burst(x, y, '#ffb547', 9, 140, rng);
    }
    const sfx = {
      bumper: 'bumper', sling: 'sling', spinner: 'spinner', pearl: 'target', angler: 'target',
      ramp: 'ramp', loop: 'ramp', skill: 'skill', rollover: 'rollover', inlane: 'rollover',
      saucer: 'saucer', plunge: 'plunge', kickback: 'kick', 'ramp-back': 'fail',
    };
    if (sfx[evt.type]) this.bus.emit('sfx', sfx[evt.type]);
  }
}

function emptyStats() {
  return {
    drain: { left: 0, center: 0, right: 0, bottom: 0 },
    leaks: 0,
    stuck: 0,
    maxSpeed: 0,
    bumper: 0,
    sling: 0,
    spinner: 0,
    ramp: 0,
    rampFail: 0,
    loop: 0,
    saucer: 0,
    pearl: 0,
    angler: 0,
    lane: 0,
  };
}

function tally(game, evt) {
  const stats = game.stats;
  if (!stats) return;
  const key = {
    bumper: 'bumper', sling: 'sling', spinner: 'spinner', ramp: 'ramp', 'ramp-back': 'rampFail',
    loop: 'loop', saucer: 'saucer', pearl: 'pearl', angler: 'angler', rollover: 'lane', inlane: 'lane', outlane: 'lane',
  }[evt.type];
  if (key) stats[key] += 1;
}

export { formatScore, startMultiball, awardJackpot };
