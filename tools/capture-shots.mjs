/** Capture shots.json through headless Chrome. Node 22, standard library only. */
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const gameRoot = join(root, 'game');
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const filter = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const skipProbe = process.argv.includes('--no-probe');
const chromePath = process.env.CHROME
  || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MAX_BYTES = 250 * 1024;

if (!existsSync(chromePath)) {
  console.error(`capture: Chrome not found at ${chromePath}`);
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
};

const server = createServer((req, res) => {
  let pathname = '/';
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname);
  } catch {
    res.writeHead(400).end('bad');
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = resolve(join(gameRoot, normalize(pathname)));
  if (file !== gameRoot && !file.startsWith(gameRoot + sep)) {
    res.writeHead(403).end('no');
    return;
  }
  try {
    const st = statSync(file);
    if (!st.isFile()) throw new Error('dir');
    res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end('missing');
  }
});

await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const port = server.address().port;
const origin = `http://127.0.0.1:${port}`;
const debugPort = 9300 + (process.pid % 500);
const profile = join('E:/makefun/tmp/tmpdir', `chrome-lantern-${process.pid}`);
mkdirSync(profile, { recursive: true });
mkdirSync(join(root, 'screenshots'), { recursive: true });

const chrome = spawn(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--mute-audio',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-extensions',
  '--no-sandbox',
  `--window-size=1280,800`,
  '--force-device-scale-factor=1',
  `--remote-debugging-port=${debugPort}`,
  `--user-data-dir=${profile}`,
  'about:blank',
], { stdio: 'ignore' });

let failed = 0;
try {
  const browser = await connectBrowser(debugPort);
  const page = await openPage(browser);
  if (!skipProbe) {
    const probe = await runPage(page, `${origin}/?probe=1&seed=1`);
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
    const loaded = await runPage(page, `${origin}/${job.query}`);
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
  page.ws.close();
  browser.ws.close();
} catch (err) {
  console.error('capture:', err && err.stack ? err.stack : err);
  failed = 1;
} finally {
  server.close();
  await killTree(chrome.pid);
}
process.exit(failed);

async function connectBrowser(devPort) {
  let version = null;
  const start = Date.now();
  while (!version) {
    if (Date.now() - start > 15000) throw new Error('Chrome DevTools did not open');
    try {
      version = await getJson(`http://127.0.0.1:${devPort}/json/version`);
    } catch {
      await sleep(150);
    }
  }
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await waitOpen(ws);
  return { ws, send: sender(ws) };
}

async function openPage(browser) {
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const list = await getJson(`http://127.0.0.1:${debugPort}/json/list`);
  const tab = list.find((t) => t.id === targetId);
  if (!tab) throw new Error('no page target');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await waitOpen(ws);
  const send = sender(ws);
  const errors = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id) return;
    note(errors, msg);
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 800, deviceScaleFactor: 1, mobile: false,
  });
  return { ws, send, errors };
}

async function runPage(page, url) {
  page.errors.length = 0;
  await evaluate(page, 'window.__shotReady = false');
  await page.send('Page.navigate', { url });
  const start = Date.now();
  while (Date.now() - start < 20000) {
    const value = await evaluate(page, 'window.__shotReady === true');
    if (value === true) return { errors: page.errors.slice() };
    await sleep(80);
  }
  page.errors.push(`timeout waiting for __shotReady at ${url}`);
  return { errors: page.errors.slice() };
}

async function evaluate(page, expression) {
  const result = await page.send('Runtime.evaluate', { expression, returnByValue: true });
  if (result.exceptionDetails) {
    const text = result.exceptionDetails.text || 'error';
    if (!/destroyed|context/i.test(text)) page.errors.push('eval ' + text);
    return null;
  }
  return result.result ? result.result.value : null;
}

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

function note(errors, msg) {
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails || {};
    const text = (d.exception && d.exception.description) || d.text || 'exception';
    if (!String(text).includes('favicon')) errors.push('exception: ' + text);
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    const text = (msg.params.args || []).map((a) => a.value || a.description || '').join(' ');
    if (!text.includes('favicon')) errors.push('console.error: ' + text);
  } else if (msg.method === 'Log.entryAdded') {
    const e = msg.params.entry || {};
    const url = String(e.url || '');
    if (e.level === 'error' && !url.includes('favicon') && !String(e.text).includes('favicon')) {
      errors.push('log: ' + e.text + (url ? ' @ ' + url : ''));
    }
  }
}

function sender(ws) {
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (!msg.id || !pending.has(msg.id)) return;
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
    else resolve(msg.result || {});
  });
  return (method, params) => new Promise((resolve, reject) => {
    const msgId = ++id;
    pending.set(msgId, { resolve, reject });
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    const req = globalThis.fetch
      ? null
      : null;
    void req;
    fetch(url).then((res) => res.json()).then(resolve, reject);
  });
}

function jpegSize(buf) {
  let i = 2;
  while (i + 8 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  return null;
}

function waitOpen(ws) {
  return new Promise((resolve, reject) => {
    ws.addEventListener('open', () => resolve());
    ws.addEventListener('error', () => reject(new Error('websocket failed')));
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function killTree(pid) {
  return new Promise((resolve) => {
    const killer = spawn('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
    killer.on('exit', () => resolve());
    killer.on('error', () => resolve());
  });
}
