import { describe, expect, it } from 'vitest';
import { scanForBanned, loadBanned, missingListIsFatal } from '../scripts/leak-check.mjs';

describe('scanForBanned', () => {
  it('finds a banned word case-insensitively', () => {
    expect(scanForBanned('Hello Acme team', ['acme'])).toEqual(['acme']);
  });
  it('matches whole words only', () => {
    expect(scanForBanned('acmeville', ['acme'])).toEqual([]);
  });
  it('matches multi-word phrases', () => {
    expect(scanForBanned('He led AI teams', ['led ai teams'])).toEqual(['led ai teams']);
  });
  it('returns nothing for clean text', () => {
    expect(scanForBanned('gates that refuse', ['acme'])).toEqual([]);
  });
});

describe('loadBanned', () => {
  it('returns null when the list file is missing', () => {
    expect(loadBanned('/nonexistent/.banned-names')).toBeNull();
  });
  it('falls back to the BANNED_NAMES secret', () => {
    expect(loadBanned('/nonexistent/.banned-names', { BANNED_NAMES: 'acme\n# note\n\nglobex' })).toEqual(['acme', 'globex']);
  });
});

describe('missingListIsFatal', () => {
  it('stops a local build', () => {
    expect(missingListIsFatal({})).toBe(true);
  });
  it.each(['CI', 'WORKERS_CI'])('only warns when %s is set', (key) => {
    expect(missingListIsFatal({ [key]: '1' })).toBe(false);
  });
});
