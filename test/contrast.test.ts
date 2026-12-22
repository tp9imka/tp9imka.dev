import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8');
const block = (theme: string) => { const at = css.indexOf(`:root[data-theme="${theme}"]`); return css.slice(at, css.indexOf('}', at)); };
const token = (theme: string, name: string) => (block(theme).match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`)) ?? [])[1];
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (theme: string, a: string, b: string) => {
  const [x, y] = [lum(token(theme, a)), lum(token(theme, b))].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe.each(['dark', 'light'])('%s theme', (theme) => {
  it.each([['ink', 'bg'], ['soft', 'bg'], ['ink', 'trk'], ['on-colour', 'yellow'], ['on-colour', 'red'], ['on-colour', 'green'], ['on-colour', 'work']])(
    'text %s on %s is easy to read', (a, b) => expect(ratio(theme, a, b)).toBeGreaterThanOrEqual(4.5));
  it.each(['good-line', 'bad-line', 'lo'])('line colour %s is visible on the page', (a) => expect(ratio(theme, a, 'bg')).toBeGreaterThanOrEqual(3));
});
