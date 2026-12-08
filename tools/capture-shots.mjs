/** Capture shots.json through headless Chrome. Node 22, standard library only. */
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { evaluate, jpegSize, navigate, openSession, root } from './chrome-session.mjs';

const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const filter = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const skipProbe = process.argv.includes('--no-probe');
const MAX_BYTES = 250 * 1024;

const session = await openSession();
const page = session.page;
let failed = 0;
try {
  if (!skipProbe) {
    const probe = await navigate(page, `${session.origin}/?probe=1&seed=1`, 'window.__shotReady === true');
    const result = await evaluate(page, 'window.__probe');
    console.log('probe', JSON.stringify(result));
    if (!result || result.ok !== true) {
      console.error('capture: physics probe failed');
      failed = 1;
    }
    if (probe.errors.length) {
      console.error(probe.errors.join('\n'));
      failed = 1;
    }
  }
  const jobs = shots.filter((s) => filter.length === 0 || filter.some((f) => s.name.includes(f) || s.query.includes(f)));
  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const loaded = await navigate(page, `${session.origin}/${job.query}`, 'window.__shotReady === true');
    if (loaded.errors.length) {
      console.error(loaded.errors.join('\n'));
      failed = 1;
    }
    const info = await evaluate(page, 'window.__shotBalls || null');
    console.log(job.name, JSON.stringify(info));
    const out = join(root, 'screenshots', job.name);
    const quality = await saveJpeg(page, out);
    const size = statSync(out).size;
    const dim = jpegSize(readFileSync(out));
    console.log(`${job.name} ${dim ? dim.w + 'x' + dim.h : '?'} q=${quality} ${size} bytes`);
    if (!dim || dim.w !== 1280 || dim.h !== 800) {
      console.error(`capture: ${job.name} is not 1280x800`);
      failed = 1;
    }
    if (size > MAX_BYTES) {
      console.error(`capture: ${job.name} is ${size} bytes`);
      failed = 1;
    }
  }
} catch (err) {
  console.error('capture:', err && err.stack ? err.stack : err);
  failed = 1;
} finally {
  await session.close();
}
process.exit(failed);

async function saveJpeg(page, file) {
  let quality = 90;
  let last = null;
  while (quality >= 42) {
    const shot = await page.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality,
      fromSurface: true,
      clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 },
    });
    last = Buffer.from(shot.data, 'base64');
    if (last.length <= MAX_BYTES) break;
    quality -= 8;
  }
  writeFileSync(file, last);
  return quality;
}
