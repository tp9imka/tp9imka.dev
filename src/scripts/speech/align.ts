// Marks which written words match the spoken sentence, using a word-level edit distance.
export type Word = { text: string; ok: boolean };

const bare = (w: string) =>
  w.toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '') // Arabic vowel marks and stretching
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}']/gu, '');

export function markWords(spoken: string, written: string): Word[] {
  const a = spoken.split(/\s+/).map(bare).filter(Boolean);
  const words = written.split(/\s+/).filter(Boolean);
  const b = words.map(bare);
  const cost = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) cost[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      cost[i][j] = Math.min(cost[i - 1][j] + 1, cost[i][j - 1] + 1, cost[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  const ok = b.map(() => false);
  for (let i = a.length, j = b.length; i > 0 && j > 0; ) {
    const same = a[i - 1] === b[j - 1];
    if (cost[i][j] === cost[i - 1][j - 1] + (same ? 0 : 1)) { ok[j - 1] = same; i--; j--; }
    else if (cost[i][j] === cost[i][j - 1] + 1) j--;
    else i--;
  }
  return words.map((text, j) => ({ text, ok: ok[j] }));
}
