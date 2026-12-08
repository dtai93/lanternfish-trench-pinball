// Hands in Lanternfish Trench: copies game/ and screenshots/ to MAKEFUN_OUTPUT_DIR (or /output)
// and writes dossier.json. Two runs on the same tree write identical bytes.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(report(out, err));
  process.exitCode = 1;
}

/** What main.ts prints when buildDossier refuses the entry. */
function report(dir: string, err: DossierError): string {
  const lines = [`main.ts: no dossier.json written (${err.limit ?? 'input'}): ${err.message}`];
  const game = join(dir, 'game');
  try {
    if (!lstatSync(game).isDirectory()) lines.push('dossier: game/ is missing');
    else if (!existsSync(join(game, 'index.html'))) lines.push('dossier: game/index.html is missing');
  } catch {
    lines.push('dossier: game/ is missing');
  }
  try {
    const names = readdirSync(join(dir, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
    if (names.length === 0) lines.push('dossier: screenshots/ holds no image');
    if (names.length > 4) lines.push(`dossier: screenshots/ has ${names.length} files (max 4): ${names.join(', ')}`);
    for (const name of names) {
      const bytes = lstatSync(join(dir, 'screenshots', name)).size;
      if (bytes > 262144) lines.push(`dossier: screenshots/${name} is ${bytes} bytes (max 262144)`);
    }
  } catch {
    lines.push('dossier: screenshots/ is missing');
  }
  return lines.join('\n');
}
