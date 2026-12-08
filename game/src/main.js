/** Boot Lanternfish Trench: rules, physics, then one draw per frame. */
import { GameFlow } from './rules/game-flow.js';
import { PhysicsWorld } from './physics/physics-world.js';
import { TABLE_H, TABLE_W } from './table/table-layout.js';
import { createRenderer } from './render/renderer.js';
import { createAmbient } from './audio/ambient-music.js';
import { createSoundscape } from './audio/sound-effects.js';
import { createControls } from './input/controls.js';
import { loadHighScores } from './storage/high-scores.js';
import { tickAttract } from './attract/attract-mode.js';
import { driveAuto } from './attract/demo-autopilot.js';
import { applyShot, finalizeShot, runProbe, shotPlan } from './shots/shot-scenes.js';
import { createBus } from './core/events.js';
import { startLoop } from './core/timestep.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const probe = params.get('probe');
const seed = Number(params.get('seed') || 1);
const autoPlay = params.get('auto') === '1';
const speed = Math.max(1, Math.min(8, Number(params.get('speed')) || (params.get('fast') === '1' ? 4 : 1)));
const bus = createBus();
const game = new GameFlow(bus, loadHighScores(), Number.isFinite(seed) ? seed : 1);
const world = new PhysicsWorld(game);
game.attach(world);
const controls = createControls(canvas);
const sound = createSoundscape(bus);
const music = createAmbient(bus);
const renderer = createRenderer(canvas, game, world);

function unlock() {
  if (shot || probe || autoPlay) return;
  sound.unlock();
  music.start();
}
window.addEventListener('keydown', unlock, { once: true });
canvas.addEventListener('pointerdown', unlock, { once: true });

function simulate(dt) {
  if (autoPlay) driveAuto(world, controls, game, dt);
  game.handleKeys(controls);
  if (game.paused) return;
  if (game.mode === 'attract' && !autoPlay) tickAttract(game, world, controls, dt);
  if (game.simulating()) world.step(dt, controls);
  game.tick(dt, controls);
  if (!autoPlay) music.update(dt, game);
}

function report() {
  const s = game.stats;
  return {
    time: Math.round(game.time * 10) / 10,
    mode: game.mode,
    drains: s.drain,
    leaks: s.leaks,
    stuck: s.stuck,
    maxSpeed: Math.round(s.maxSpeed),
    bumper: s.bumper,
    sling: s.sling,
    spinner: s.spinner,
    ramp: s.ramp,
    rampFail: s.rampFail,
    loop: s.loop,
    saucer: s.saucer,
    pearl: s.pearl,
    angler: s.angler,
    lane: s.lane,
    table: [TABLE_W, TABLE_H],
  };
}

window.__pinball = { world, game, controls, report };
window.__run = (seconds) => {
  const steps = Math.max(1, Math.round(Number(seconds) * 240));
  const dt = 1 / 240;
  for (let i = 0; i < steps; i++) {
    simulate(dt);
    controls.endFrame();
    controls.beginFrame();
  }
  return report();
};

if (probe) {
  window.__probe = runProbe(game, world);
  renderer.draw();
  window.__shotReady = true;
} else if (shot) {
  const plan = shotPlan(shot);
  applyShot(shot, game, world, controls);
  const dt = 1 / 240;
  for (let i = 0; i < plan.steps; i++) {
    world.step(dt, controls);
    game.particles.tick(dt);
  }
  finalizeShot(shot, game, world);
  renderer.draw();
  window.__shotBalls = world.balls.map((b) => ({
    role: b.role || '', x: Math.round(b.x), y: Math.round(b.y), ramp: b.ramp || '', captured: b.captured || '',
  }));
  window.__shotReady = true;
} else if (autoPlay) {
  world.spawnPlungerBall();
  controls.beginFrame();
  window.__ready = true;
} else {
  world.spawnPlungerBall();
  controls.beginFrame();
  startLoop(simulate, () => {
    renderer.draw();
    controls.endFrame();
    controls.beginFrame();
  }, 240, speed);
}
