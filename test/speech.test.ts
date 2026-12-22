import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { spoken, versions, type Lang } from '../src/data/speech';
import { markWords } from '../src/scripts/speech/align';

const wrong = (lang: Lang, i: number) => markWords(spoken[lang].text, versions[i].text[lang]).filter((w) => !w.ok).map((w) => w.text);

describe('markWords', () => {
  it('ignores case and punctuation', () => {
    expect(markWords('The train, the car.', 'the train the car').every((w) => w.ok)).toBe(true);
  });
  it('marks only the wrong word', () => {
    expect(markWords('a naval blockade', 'a new blockade').map((w) => w.ok)).toEqual([true, false, true]);
  });
  it('keeps later words right when one was missed or added', () => {
    expect(markWords('one two three four', 'one three four').every((w) => w.ok)).toBe(true);
    expect(markWords('one two three', 'one extra two three').map((w) => w.ok)).toEqual([true, false, true, true]);
  });
});

describe('speech versions', () => {
  it('starts with mistakes and ends with none', () => {
    (['en', 'ar'] as const).forEach((lang) => {
      expect(wrong(lang, 0).length).toBeGreaterThan(3);
      expect(wrong(lang, versions.length - 1)).toEqual([]);
    });
  });
  it('goes forward in training time', () => {
    versions.slice(1).forEach((s, i) => expect(s.hours).toBeGreaterThan(versions[i].hours));
  });
  it('had the word at 8,000 h and lost it at 9,000 h', () => {
    const at = (h: number) => versions.find((v) => v.hours === h)!.heard;
    expect([at(8000), at(9000)]).toEqual(['aristotles', 'irish stattles']);
  });
  it('has both audio clips', () => {
    (['en', 'ar'] as const).forEach((lang) => expect(existsSync(`public${spoken[lang].audio}`)).toBe(true));
  });
});
