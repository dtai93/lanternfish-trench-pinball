/** Boot Lanternfish Trench: input, the fixed step, and one draw per frame. */
import { tickAttract } from './attract/attract-mode.js';
import { createAmbient } from './audio/ambient-music.js';
import { createSoundscape } from './audio/sound-effects.js';
import { createBus } from './core/events.js';
import { startLoop } from './core/timestep.js';
import { createControls } from './input/controls.js';
import { PhysicsWorld } from './physics/physics-world.js';
import { createRenderer } from './render/renderer.js';
import { GameFlow } from './rules/game-flow.js';
import { applyShot, finalizeShot, runProbe, shotPlan } from './shots/shot-scenes.js';
import { loadHighScores } from './storage/high-scores.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const probe = params.get('probe');
const seed = Number(params.get('seed') || 1);
const bus = createBus();
const game = new GameFlow(bus, loadHighScores(), Number.isFinite(seed) ? seed : 1);
const world = new PhysicsWorld(game);
game.attach(world);
const controls = createControls(canvas);
const sound = createSoundscape(bus);
const music = createAmbient(bus);
const renderer = createRenderer(canvas, game, world);

function unlock() {
  if (shot || probe) return;
  sound.unlock();
  music.start();
}
window.addEventListener('keydown', unlock, { once: true });
canvas.addEventListener('pointerdown', unlock, { once: true });

window.__pinball = { world, game, controls };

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
} else {
  world.spawnPlungerBall();
  controls.beginFrame();
  startLoop((dt) => {
    game.handleKeys(controls);
    if (game.paused) return;
    if (game.mode === 'attract') tickAttract(game, world, controls, dt);
    if (game.simulating()) world.step(dt, controls);
    game.tick(dt, controls);
    music.update(dt, game);
  }, () => {
    renderer.draw();
    controls.endFrame();
    controls.beginFrame();
  });
}
