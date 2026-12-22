// The name drawn from exactly 483 squares, one per logged decision (1 Oct - 22 Dec 2026):
// the I has 79 (mine), V, A and N have 404 (my proxy agent's). 16 rows each, hex, left bit first.
export type LetterId = 'I' | 'V' | 'A' | 'N';
export const ROWS = 16;
export const GAP = 1;
export const TARGET: readonly LetterId[] = ['I', 'V', 'A', 'N'];
export const WIDTH: Record<LetterId, number> = { I: 5, V: 13, A: 13, N: 12 };

const HEX: Record<LetterId, string> = {
  I: '1e 1f 1f 1f 1f 1f 1f 1f 1f 1f 1f 1f 1f 1f 1f 1f',
  V: '1e0f 1e0f 1e0f 1f1f f1e f1e fbe 7bc 7bc 7fc 3f8 3f8 3f8 1f0 1f0 1f0',
  A: '1f0 1f0 1f0 3f8 3f8 3f8 7bc 7bc 7bc fbe ffe ffe ffe 1f1f 1e0f 1e0f',
  N: 'f8f f8f f8f f8f fcf fcf fcf fef f7f f3f f3f f3f f1f f1f f1f f1f',
};

export function squares(id: LetterId): [number, number][] {
  const w = WIDTH[id];
  return HEX[id].split(' ').flatMap((row, y) => {
    const bits = parseInt(row, 16);
    return Array.from({ length: w }, (_, x) => x).filter((x) => bits & (1 << (w - 1 - x))).map((x): [number, number] => [x, y]);
  });
}

/** One SVG path per letter, in cells, with a thin gap so every square can be seen. */
export function letterPath(id: LetterId, size = 0.9): string {
  const o = (1 - size) / 2;
  return squares(id).map(([x, y]) => `M${+(x + o).toFixed(2)} ${+(y + o).toFixed(2)}h${size}v${size}h-${size}z`).join('');
}

/** Left edge of every letter, in cells, when the word is written in this order. */
export function slots(order: readonly LetterId[]): Partial<Record<LetterId, number>> {
  let x = 0;
  const out: Partial<Record<LetterId, number>> = {};
  for (const id of order) { out[id] = x; x += WIDTH[id] + GAP; }
  return out;
}
export const WORD_WIDTH = TARGET.reduce((sum, id) => sum + WIDTH[id] + GAP, -GAP);
