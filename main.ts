// Bloomstead — the make.fun hand-in program for the gardening game.
//
// The game itself lives in game/ as plain static files a desktop browser
// loads offline: game/index.html plus its ES modules, every picture drawn in
// code and every sound synthesized with WebAudio, no network request anywhere.
// This file hands it in: it copies game/ and screenshots/ from beside this
// file into the output directory and writes output/dossier.json, the summary
// the judge reads, built by the vendored make.fun library. It prints one
// deterministic line and exits 0; anything it cannot hand in fails loudly
// before writing a partial output.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The entry this file hands in: Bloomstead, a cozy garden year in 12 days.
const GAME_TITLE = 'Bloomstead';
const REPO_ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The scorer's own caps for this bounty, so a local run refuses exactly what
// the gate would refuse instead of handing in an entry that cannot pass:
// at most 4 screenshots of 256 KiB, game/ at most 993 files and 48 MiB with
// no path over 1000 bytes, and the dossier text capped at 160 KiB.
const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Refuse an output directory that would erase something it should not:
// the filesystem root, the repository itself, or the home directory.
function guardOutputDir(dir: string): void {
  const bad = ['/', REPO_ROOT, resolve(REPO_ROOT, '..')];
  if (bad.includes(dir)) {
    throw new Error(`refusing to write the hand-in into ${dir}`);
  }
}

// Every file under dir, relative paths, in code-unit order: readdir order is
// not promised, and this list feeds the one line this program prints.
function listFiles(dir: string, base = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...listFiles(join(dir, entry.name), rel));
    else if (entry.isFile()) found.push(rel);
  }
  return found.sort();
}

function countFiles(dir: string): number {
  if (!existsSync(dir)) return 0;
  return listFiles(dir).length;
}

function fail(message: string): never {
  console.error(`${GAME_TITLE}: ${message}`);
  process.exit(1);
}

function handIn(): void {
  guardOutputDir(OUTPUT_DIR);
  const gameDir = join(REPO_ROOT, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) {
    fail('game/index.html is missing — nothing to hand in');
  }
  const shotsDir = join(REPO_ROOT, 'screenshots');
  if (!existsSync(shotsDir) || countFiles(shotsDir) === 0) {
    fail('screenshots/ is empty — the judge needs pictures of the game');
  }

  rmSync(OUTPUT_DIR, { recursive: true, force: true });
  mkdirSync(OUTPUT_DIR, { recursive: true });
  cpSync(gameDir, join(OUTPUT_DIR, 'game'), { recursive: true });
  cpSync(shotsDir, join(OUTPUT_DIR, 'screenshots'), { recursive: true });

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      fail(`dossier refused: ${err.message}`);
    }
    throw err;
  }
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);

  const gameFiles = countFiles(join(OUTPUT_DIR, 'game'));
  const shotFiles = listFiles(join(OUTPUT_DIR, 'screenshots'));
  const dossierBytes = statSync(join(OUTPUT_DIR, 'dossier.json')).size;
  console.log(
    `${GAME_TITLE}: handed in ${gameFiles} game files, ${shotFiles.length} screenshots (${shotFiles.join(', ')}), dossier ${dossierBytes} bytes`,
  );
}

handIn();
