/** Headless Chrome and a static server for game/. Shared by capture and playtest. */
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
export const gameRoot = join(root, 'game');
export const chromePath = process.env.CHROME
  || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
};

/** Open Chrome against the game directory. Caller must close(). */
export async function openSession() {
  if (!existsSync(chromePath)) throw new Error(`Chrome not found at ${chromePath}`);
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
      res.writeHead(200, {
        'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      });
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
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--no-sandbox',
    '--window-size=1280,800',
    '--force-device-scale-factor=1',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ], { stdio: 'ignore' });

  const browser = await connectBrowser(debugPort);
  const page = await openPage(browser, debugPort);

  return {
    origin,
    page,
    evaluate(expression) { return evaluate(page, expression); },
    navigate(url, readyExpr, ms = 20000) { return navigate(page, url, readyExpr, ms); },
    async close() {
      try { page.ws.close(); } catch { /* already gone */ }
      try { browser.ws.close(); } catch { /* already gone */ }
      server.close();
      await killTree(chrome.pid);
    },
  };
}

export async function evaluate(page, expression) {
  const result = await page.send('Runtime.evaluate', { expression, returnByValue: true });
  if (result.exceptionDetails) {
    const text = result.exceptionDetails.text || 'error';
    if (!/destroyed|context/i.test(text)) page.errors.push('eval ' + text);
    return null;
  }
  return result.result ? result.result.value : null;
}

export async function navigate(page, url, readyExpr, ms = 20000) {
  page.errors.length = 0;
  await evaluate(page, 'window.__shotReady = false; window.__ready = false');
  await page.send('Page.navigate', { url });
  const start = Date.now();
  while (Date.now() - start < ms) {
    const value = await evaluate(page, readyExpr);
    if (value === true) return { errors: page.errors.slice() };
    await sleep(80);
  }
  page.errors.push(`timeout waiting for ${readyExpr} at ${url}`);
  return { errors: page.errors.slice() };
}

export function jpegSize(buf) {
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

async function connectBrowser(devPort) {
  let version = null;
  const start = Date.now();
  while (!version) {
    if (Date.now() - start > 15000) throw new Error('Chrome DevTools did not open');
    try {
      version = await fetch(`http://127.0.0.1:${devPort}/json/version`).then((res) => res.json());
    } catch {
      await sleep(150);
    }
  }
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await waitOpen(ws);
  return { ws, send: sender(ws) };
}

async function openPage(browser, debugPort) {
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((res) => res.json());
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
