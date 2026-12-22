import { describe, expect, it } from 'vitest';
import { ROWS, TARGET, WIDTH, WORD_WIDTH, letterPath, squares, type LetterId } from '../src/lib/letters';
import { drop, grab, knock, makeCrew, misplaced, publish, resting, step, swap, verdict, word, type Crew } from '../src/scripts/name/crew';

const crew = (order?: LetterId[]) => makeCrew({ order, homes: [54, 59, 64, 69], robotHeight: 2.6, bounds: [-3, 60] });
const lcg = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
function run(c: Crew, seconds: number, each?: () => void) { for (let t = 0; t < seconds; t += 1 / 60) { step(c, 1 / 60); each?.(); } }
function untilRest(c: Crew, max = 20, each?: () => void) { let t = 0; while (!resting(c) && t < max) { step(c, 1 / 60); each?.(); t += 1 / 60; } return t; }

describe('the letters', () => {
  it('are 483 squares: 79 in the I, 404 in V, A and N', () => {
    expect(squares('I').length).toBe(79);
    expect(squares('V').length + squares('A').length + squares('N').length).toBe(404);
  });
  it('fit their boxes', () => {
    TARGET.forEach((id) => squares(id).forEach(([x, y]) => { expect(x).toBeLessThan(WIDTH[id]); expect(y).toBeLessThan(ROWS); }));
    expect(WORD_WIDTH).toBe(46);
    expect(letterPath('I').match(/M/g)?.length).toBe(79);
  });
});

describe('the opening', () => {
  it('refuses Vain, moves one letter and then waits for a person', () => {
    const c = crew(['V', 'A', 'I', 'N']);
    const seen = new Set<string>();
    expect(misplaced(c.order)).toEqual(['I']);
    untilRest(c, 20, () => seen.add(verdict(c).why));
    expect(seen).toContain('That says Vain, not Ivan.');
    expect(verdict(c).tone).toBe('wait');
    expect(word(c)).toBe('IVAN');
  });
});

describe('breaking the name', () => {
  it('always ends with Ivan, waiting for a person, in under 9 seconds', () => {
    const rnd = lcg(7);
    let wrongFirst = 0;
    const words = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const c = crew();
      untilRest(c);
      const ids = TARGET.filter(() => rnd() < 0.7);
      if (!ids.length) continue;
      knock(c, ids, () => rnd());
      let refused = false;
      const t = untilRest(c, 20, () => { if (c.order.length === 4) words.add(word(c)); if (c.wrong === c.version) refused = true; });
      expect(t).toBeLessThan(9);
      expect(word(c)).toBe('IVAN');
      expect(verdict(c).tone).toBe('wait');
      if (refused) wrongFirst++;
    }
    expect(wrongFirst / 1500).toBeGreaterThan(0.75);
    expect(words).not.toContain('INVA');
  });
  it.each(['I', 'V', 'A', 'N'] as LetterId[])('knocking only %s comes back wrong first', (id) => {
    const c = crew();
    untilRest(c);
    knock(c, [id], () => 0.6);
    let refused = false;
    untilRest(c, 20, () => { if (c.wrong === c.version) refused = true; });
    expect(refused).toBe(true);
  });
  it('never lets two robots take the same letter', () => {
    const c = crew();
    knock(c, TARGET, (i) => (i * 0.37) % 1);
    run(c, 6, () => { const jobs = c.robots.map((r) => r.job).filter(Boolean); expect(new Set(jobs).size).toBe(jobs.length); });
  });
});

describe('the gate', () => {
  const ready = () => { const c = crew(); untilRest(c); return c; };
  it('publishes only a tested and read version', () => {
    const c = ready();
    expect(publish(c)).toBe(true);
    expect(verdict(c).head).toBe('Published.');
  });
  it('refuses a name in pieces', () => {
    const c = ready();
    knock(c, TARGET, () => 0.3);
    expect(publish(c)).toBe(false);
    expect(verdict(c)).toMatchObject({ tone: 'no', why: 'It is still in pieces.' });
  });
  it('refuses before the test, and after the test but before the reading', () => {
    const c = crew();
    expect(publish(c)).toBe(false);
    expect(verdict(c).why).toBe('Nobody has tested this version.');
    while (c.tested !== c.version) step(c, 1 / 60);
    expect(publish(c)).toBe(false);
    expect(verdict(c).why).toBe('The tests passed, but nobody has read it.');
  });
  it('voids every check when a letter moves, even after publishing', () => {
    const c = ready();
    publish(c);
    swap(c, 'N', -1);
    expect([c.tested, c.read, c.yes].every((v) => v < c.version)).toBe(true);
    expect(verdict(c).why).toBe('You moved a letter after the test.');
    expect(publish(c)).toBe(false);
    untilRest(c);
    expect(word(c)).toBe('IVAN');
  });
  it('keeps the checks when a letter is put back where it was', () => {
    const c = ready();
    const v = c.version;
    grab(c, 'V');
    c.letters.V.x += 2;
    drop(c, 'V');
    expect(c.version).toBe(v);
    expect(verdict(c).tone).toBe('wait');
  });
  it('gives back a letter that was pulled out of a robot\'s hands', () => {
    const c = ready();
    knock(c, ['V'], () => 0.9);
    while (c.letters.V.mode !== 'lifted') step(c, 1 / 60);
    grab(c, 'V');
    expect(c.robots.every((r) => r.job !== 'V')).toBe(true);
    c.letters.V.x = 60;
    drop(c, 'V');
    untilRest(c);
    expect(word(c)).toBe('IVAN');
  });
});

describe('a naughty visitor', () => {
  it('can do anything at any moment without breaking the crew', () => {
    const rnd = lcg(99);
    for (let i = 0; i < 400; i++) {
      const c = crew();
      let held: LetterId | null = null;
      for (let a = 0; a < 12; a++) {
        run(c, rnd() * 1.6);
        const id = TARGET[Math.floor(rnd() * 4)];
        const what = rnd();
        if (held) { c.letters[held].x = rnd() * 50; drop(c, held); held = null; }
        else if (what < 0.35) knock(c, TARGET.filter(() => rnd() < 0.5), () => rnd());
        else if (what < 0.6) { grab(c, id); held = id; }
        else if (what < 0.8) swap(c, id, rnd() < 0.5 ? 1 : -1);
        else publish(c);
        expect(new Set(c.order).size).toBe(c.order.length);
      }
      if (held) drop(c, held);
      expect(untilRest(c)).toBeLessThan(12);
      expect(word(c)).toBe('IVAN');
    }
  });
});
