import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const jsonc = (p: string) => JSON.parse(readFileSync(p, 'utf8').replace(/^\s*\/\/.*$/gm, ''));

describe('wrangler config', () => {
  it('serves the custom 404 page for unknown paths', () => {
    expect(jsonc('wrangler.jsonc').assets.not_found_handling).toBe('404-page');
  });
  it('builds before deploying and serves dist', () => {
    const c = jsonc('wrangler.jsonc');
    expect(c.build.command).toBe('npm run build');
    expect(c.assets.directory).toBe('./dist');
  });
});

describe('cache headers', () => {
  it('never lets a browser keep a missing file for long', () => {
    const ages = [...readFileSync('public/_headers', 'utf8').matchAll(/max-age=(\d+)(?=.*$)/gm)].filter((m) => m.input!.slice(0, m.index).split('\n').at(-1)!.includes('Cache-Control'));
    expect(ages.length).toBeGreaterThan(0);
    for (const m of ages) expect(Number(m[1])).toBeLessThanOrEqual(600);
    expect(readFileSync('public/_headers', 'utf8')).not.toMatch(/Cache-Control:.*immutable/);
  });
});
