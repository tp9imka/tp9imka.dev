// Fails the build if private names leak into source or output.
// The list itself would leak them, so it lives in .banned-names (gitignored) or, on a
// build server, in the BANNED_NAMES secret (one name per line).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const COPY_BANNED = ['stealth', '10x', 'swarm', 'ai-native', 'ai security expert', 'led ai teams'];
const TEXT_EXT = new Set(['.astro', '.ts', '.md', '.mjs', '.js', '.html', '.css', '.json', '.txt', '.xml', '.svg']);
const SKIP = new Set(['cv.pdf']);

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function scanForBanned(text, banned) {
  return banned.filter((w) => new RegExp(`(^|[^a-z0-9])${escape(w.toLowerCase())}($|[^a-z0-9])`, 'i').test(text));
}

const parseNames = (text) => text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

export function loadBanned(path, env = {}) {
  if (existsSync(path)) return parseNames(readFileSync(path, 'utf8'));
  return env.BANNED_NAMES ? parseNames(env.BANNED_NAMES) : null;
}

// Without the list a local build stops. A build server only warns, so a missing secret can't block a deploy.
export function missingListIsFatal(env) {
  return !env.CI && !env.WORKERS_CI;
}

function* walk(dir) {
  if (!existsSync(dir)) return;
  if (statSync(dir).isFile()) { yield dir; return; }
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (!SKIP.has(name) && TEXT_EXT.has(extname(name))) yield p;
  }
}

function main() {
  const names = loadBanned('.banned-names', process.env);
  if (!names?.length) {
    const msg = 'leak-check: no private name list (.banned-names or BANNED_NAMES)';
    if (missingListIsFatal(process.env)) { console.error(msg); process.exit(1); }
    console.warn(`${msg}, checking copy words only`);
  }
  const banned = [...(names ?? []), ...COPY_BANNED];
  const hits = [];
  for (const dir of ['src', 'public', 'README.md', 'dist']) {
    for (const file of walk(dir)) {
      const found = scanForBanned(readFileSync(file, 'utf8'), banned);
      if (found.length) hits.push(`${file}: ${found.join(', ')}`);
    }
  }
  if (hits.length) {
    console.error('leak-check: banned names found\n' + hits.join('\n'));
    process.exit(1);
  }
  console.log(`leak-check: clean (${banned.length} terms)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
