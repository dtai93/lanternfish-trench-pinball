/** Kelp ramp, Leviathan orbit, and the plunge skill rail. */
import { sensorReady } from '../physics/ball-body.js';
import { buildPath, samplePath, stepRampBall } from '../physics/ramp-path.js';
import { KELP_PTS, LOOP_PTS, PLUNGER, RAMP_CREST, SKILL_PTS } from './table-layout.js';

export function createRamps() {
  const kelp = makeShot('kelp', KELP_PTS, 0.64, 'KELP RAMP', 78, 464);
  const loop = makeShot('loop', LOOP_PTS, 0.5, 'LEVIATHAN LOOP', 404, 558);
  const skill = { id: 'skill', path: buildPath(SKILL_PTS), slope: 0.35, drops: [], wireAt: 0 };
  const marks = [0.34, 0.62, 0.96];
  const lanes = [2, 1, 0];
  const caps = [560, 980, 4000];
  for (let i = 0; i < marks.length; i++) {
    const s = marks[i] * skill.path.length;
    const p = samplePath(skill.path, s);
    skill.drops.push({ s, x: p.x, y: p.y + 18, max: caps[i], lane: lanes[i] });
  }
  return {
    list: [kelp, loop, skill],
    kelp, loop, skill,
    entries: [
      mouth(kelp, 22, 46),
      mouth(loop, 16, 44),
    ],
  };
}

function makeShot(id, points, slope, text, labelX, labelY) {
  const path = buildPath(points);
  const crest = path.seg[RAMP_CREST - 1];
  return {
    id,
    path,
    slope,
    drops: null,
    wireAt: crest.start + crest.len,
    label: { text, x: labelX, y: labelY },
  };
}

/** Capture a ball already travelling along the mouth tangent. */
function mouth(ramp, s, r) {
  const p = samplePath(ramp.path, s);
  return { ramp, x: p.x, y: p.y, r, nx: p.tx, ny: p.ty, s, dir: 1 };
}

export function tryEnterRamps(ball, ramps) {
  if (ball.ramp || ball.captured) return;
  if ((ball.cd.ramp || 0) > 0) return;
  const speed = Math.hypot(ball.vx, ball.vy) || 1;
  for (let i = 0; i < ramps.entries.length; i++) {
    const e = ramps.entries[i];
    const dx = ball.x - e.x;
    const dy = ball.y - e.y;
    if (dx * dx + dy * dy > e.r * e.r) continue;
    const align = (ball.vx * e.nx + ball.vy * e.ny) / speed;
    if (align < 0.35 || speed < 300) continue;
    if (!sensorReady(ball, 'enter' + i, 0.2)) continue;
    ball.ramp = e.ramp.id;
    ball.s = e.s;
    ball.sd = e.dir * Math.min(speed, 980);
    const p = samplePath(e.ramp.path, ball.s);
    ball.x = p.x;
    ball.y = p.y;
    return;
  }
}

/** Top of the plunger lane hands a fast ball to the skill rail. */
export function trySkillEntry(ball, ramps) {
  if (ball.ramp || ball.captured) return;
  if (ball.x < PLUNGER.laneL || ball.x > PLUNGER.laneR) return;
  if (ball.y > 196 || ball.vy > -520) return;
  ball.ramp = 'skill';
  ball.s = 4;
  ball.sd = Math.min(1100, -ball.vy);
  const p = samplePath(ramps.skill.path, ball.s);
  ball.x = p.x;
  ball.y = p.y;
}

export function rideRamps(ball, ramps, dt, game) {
  const ramp = ramps.list.find((r) => r.id === ball.ramp);
  if (!ramp) {
    ball.ramp = null;
    return;
  }
  const step = stepRampBall(ball, ramp, dt);
  if (step.kind === 'on') return;
  const p = step.kind === 'drop'
    ? { x: step.drop.x, y: step.drop.y, tx: 0, ty: 1 }
    : step.p;
  ball.ramp = null;
  ball.cd.ramp = 0.28;
  ball.x = p.x;
  ball.y = p.y;
  if (step.kind === 'back') {
    ball.vx = -p.tx * Math.abs(ball.sd) - 20;
    ball.vy = -p.ty * Math.abs(ball.sd) + 80;
    game.onContact({ type: 'ramp-back', id: ramp.id, x: ball.x, y: ball.y });
    return;
  }
  if (step.kind === 'drop') {
    ball.vx = (game.rng.next() - 0.5) * 40;
    ball.vy = 260;
    game.onContact({ type: 'skill', lane: step.drop.lane, x: ball.x, y: ball.y });
    return;
  }
  ball.vx = p.tx * Math.max(420, Math.abs(ball.sd));
  ball.vy = p.ty * Math.max(420, Math.abs(ball.sd));
  game.onContact({ type: ramp.id === 'loop' ? 'loop' : 'ramp', id: ramp.id, x: ball.x, y: ball.y, speed: Math.abs(ball.sd) });
}

export function rampById(ramps, id) {
  return ramps.list.find((r) => r.id === id);
}
