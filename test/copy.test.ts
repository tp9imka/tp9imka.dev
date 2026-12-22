import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(astro|md|ts)$/.test(f));

describe('page copy', () => {
  it.each(files)('%s has no long dashes', (f) => {
    expect(readFileSync(`src/${f}`, 'utf8')).not.toMatch(/[\u2013\u2014]/);
  });
});
