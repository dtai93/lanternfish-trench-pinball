/** Play the real game in headless Chrome and report leaks, drains, and shots. */
import { evaluate, navigate, openSession } from './chrome-session.mjs';

const seeds = (process.argv[2] || '1,2,3').split(',').map((n) => Number(n));
const seconds = Number(process.argv[3] || 300);
const session = await openSession();
const page = session.page;
const rows = [];
let failed = 0;
try {
  for (let i = 0; i < seeds.length; i++) {
    const seed = seeds[i];
    const url = `${session.origin}/?auto=1&speed=4&seed=${seed}`;
    const loaded = await navigate(page, url, 'window.__ready === true');
    if (loaded.errors.length) {
      console.error(loaded.errors.join('\n'));
      failed = 1;
    }
    await press(page, 'Enter');
    await evaluate(page, 'window.__run(0.05)');
    await press(page, 'Space', true);
    await evaluate(page, 'window.__run(0.95)');
    await press(page, 'Space', false);
    let report = null;
    let left = seconds;
    while (left > 0) {
      const chunk = Math.min(30, left);
      report = await evaluate(page, `window.__run(${chunk})`);
      left -= chunk;
      if (!report) break;
    }
    const errors = page.errors.slice();
    if (errors.length) failed = 1;
    rows.push({ seed, report, errors });
    console.log(`seed ${seed}`, JSON.stringify(report), errors.length ? errors.join(' | ') : '');
  }
} catch (err) {
  console.error('playtest:', err && err.stack ? err.stack : err);
  failed = 1;
} finally {
  await session.close();
}

const totals = {
  leaks: 0, stuck: 0, ramp: 0, loop: 0, bumper: 0, sling: 0, spinner: 0,
  saucer: 0, pearl: 0, angler: 0, lane: 0, rampFail: 0,
  left: 0, center: 0, right: 0, bottom: 0, maxSpeed: 0,
};
for (let i = 0; i < rows.length; i++) {
  const r = rows[i].report;
  if (!r) continue;
  totals.leaks += r.leaks || 0;
  totals.stuck += r.stuck || 0;
  totals.ramp += r.ramp || 0;
  totals.loop += r.loop || 0;
  totals.bumper += r.bumper || 0;
  totals.sling += r.sling || 0;
  totals.spinner += r.spinner || 0;
  totals.saucer += r.saucer || 0;
  totals.pearl += r.pearl || 0;
  totals.angler += r.angler || 0;
  totals.lane += r.lane || 0;
  totals.rampFail += r.rampFail || 0;
  totals.left += r.drains?.left || 0;
  totals.center += r.drains?.center || 0;
  totals.right += r.drains?.right || 0;
  totals.bottom += r.drains?.bottom || 0;
  if ((r.maxSpeed || 0) > totals.maxSpeed) totals.maxSpeed = r.maxSpeed;
}
const minutes = Math.round(seconds / 60);
const line = `playtest: ${seeds.length} seeds x ${minutes} min, ${totals.leaks} leaks, ${totals.stuck} stuck, ${totals.ramp} ramps`;
console.log(line);
console.log('totals', JSON.stringify(totals));
if (totals.leaks || totals.stuck || failed) process.exit(1);

async function press(page, code, down = null) {
  const type = down === true ? 'keydown' : down === false ? 'keyup' : 'both';
  const expr = `(() => {
    const fire = (kind) => window.dispatchEvent(new KeyboardEvent(kind, { code: ${JSON.stringify(code)}, bubbles: true, cancelable: true }));
    if (${JSON.stringify(type)} !== 'keyup') fire('keydown');
    if (${JSON.stringify(type)} !== 'keydown') fire('keyup');
    return true;
  })()`;
  await evaluate(page, expr);
}
