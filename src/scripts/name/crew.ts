// The crew that rebuilds the name. Pure state, no DOM: time goes in, positions and a verdict come out.
// The rules are the ones I use for code: a check counts only for the version it saw, agents can't approve.
import { ROWS, TARGET, WIDTH, slots, type LetterId } from '../../lib/letters';

export type Tone = 'work' | 'no' | 'wait' | 'yes';
export type Verdict = { tone: Tone; head: string; why: string };
type Tween = { x: number; y: number; r: number; tx: number; ty: number; tr: number; t: number; dur: number; arc: number };
type Mode = 'stand' | 'down' | 'lifted' | 'held';
export type Letter = { id: LetterId; x: number; y: number; r: number; mode: Mode; robot: number; tween: Tween | null };
export type Robot = { x: number; home: number; job: LetterId | null; stage: 'go' | 'carry'; dir: 1 | -1; walking: boolean };
export type Crew = {
  letters: Record<LetterId, Letter>;
  order: LetterId[];
  robots: Robot[];
  robotHeight: number;
  bounds: [number, number];
  version: number;
  tested: number;
  read: number;
  yes: number;
  wrong: number;
  fixing: boolean;
  clock: number;
  shout: { why: string; left: number } | null;
};

const MID = ROWS / 2;
const SPEED = 62;
const TEST_S = 0.55;
const READ_S = 0.75;
const WRONG_S = 2;
const SHOUT_S = 1.5;
const FALL_S = 0.62;
const AVOID = 'INVA'; // a bad word in Russian

export const word = (c: Crew) => c.order.join('');
const nice = (w: string) => w[0] + w.slice(1).toLowerCase();
const standingX = (order: readonly LetterId[], id: LetterId) => slots(order)[id]! + WIDTH[id] / 2;

export function makeCrew(opts: { order?: LetterId[]; homes: number[]; robotHeight: number; bounds: [number, number] }): Crew {
  const order = opts.order ?? [...TARGET];
  const letters = Object.fromEntries(TARGET.map((id): [LetterId, Letter] =>
    [id, { id, x: standingX(order, id), y: MID, r: 0, mode: 'stand', robot: -1, tween: null }])) as Record<LetterId, Letter>;
  return {
    letters, order, bounds: opts.bounds, robotHeight: opts.robotHeight,
    robots: opts.homes.map((home) => ({ x: home, home, job: null, stage: 'go', dir: -1, walking: false })),
    version: 1, tested: 0, read: 0, yes: 0, wrong: 0, fixing: false, clock: 0, shout: null,
  };
}

function glide(l: Letter, tx: number, ty: number, tr: number, dur: number, arc = 0) {
  l.tween = { x: l.x, y: l.y, r: l.r, tx, ty, tr, t: 0, dur, arc };
}
function closeGaps(c: Crew) {
  for (const id of c.order) {
    const l = c.letters[id];
    const x = standingX(c.order, id);
    if (l.mode === 'stand' && Math.abs((l.tween?.tx ?? l.x) - x) > 0.01) glide(l, x, MID, 0, 0.26);
  }
}
function release(c: Crew, id: LetterId) {
  const l = c.letters[id];
  if (l.robot >= 0) { c.robots[l.robot].job = null; l.robot = -1; }
}
function changed(c: Crew) { c.version++; c.clock = 0; }
/** A visitor steps in while letters are on their way: only letters that really stand stay in the word. */
function interrupt(c: Crew) {
  if (!c.fixing) return;
  c.fixing = false;
  c.order = c.order.filter((id) => c.letters[id].mode === 'stand' || c.letters[id].mode === 'held');
}
const settled = (c: Crew) => TARGET.every((id) => c.letters[id].mode === 'stand' && !c.letters[id].tween);

/** Knock letters over. `spread` (0-1 per letter) decides where each one lands. */
export function knock(c: Crew, ids: readonly LetterId[], spread: (i: number) => number) {
  const falling = ids.filter((id) => c.letters[id].mode !== 'down');
  if (!falling.length) return;
  interrupt(c);
  falling.forEach((id, i) => {
    const l = c.letters[id];
    release(c, id);
    const s = spread(i) * 2 - 1;
    const half = ROWS / 2 + 1;
    const x = Math.min(c.bounds[1] - half, Math.max(c.bounds[0] + half, l.x + s * 16));
    l.mode = 'down';
    glide(l, x, WIDTH[id] / 2, (s < 0 ? -90 : 90) + s * 7, FALL_S + i * 0.05, 5 + 3 * spread(i + 7));
  });
  c.order = c.order.filter((id) => !falling.includes(id));
  c.shout = null;
  changed(c);
  closeGaps(c);
}

/** The visitor picks a letter up, moves it and puts it down somewhere else. */
export function grab(c: Crew, id: LetterId) {
  const l = c.letters[id];
  release(c, id);
  interrupt(c);
  l.mode = 'held';
  l.tween = null;
  l.r = 0;
  l.y = MID + 1.5;
}
export function drop(c: Crew, id: LetterId) {
  const l = c.letters[id];
  const before = word(c);
  const wasTested = c.tested === c.version;
  const rest = c.order.filter((o) => o !== id);
  const at = rest.filter((o) => c.letters[o].x < l.x).length;
  c.order = [...rest.slice(0, at), id, ...rest.slice(at)];
  l.mode = 'stand';
  glide(l, standingX(c.order, id), MID, 0, 0.18);
  if (word(c) !== before) {
    changed(c);
    if (wasTested) shout(c, 'You moved a letter after the test.');
  }
  closeGaps(c);
}
/** Keyboard version of the same: swap a letter with its neighbour. */
export function swap(c: Crew, id: LetterId, dir: 1 | -1) {
  interrupt(c);
  const i = c.order.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= c.order.length) return;
  const wasTested = c.tested === c.version;
  [c.order[i], c.order[j]] = [c.order[j], c.order[i]];
  changed(c);
  if (wasTested) shout(c, 'You moved a letter after the test.');
  closeGaps(c);
}

function shout(c: Crew, why: string) { c.shout = { why, left: SHOUT_S }; }

/** Only a person can call this. It refuses unless every check has seen this exact version. */
export function publish(c: Crew): boolean {
  if (c.yes === c.version) return true;
  if (c.order.length < TARGET.length || c.fixing) shout(c, 'It is still in pieces.');
  else if (c.tested !== c.version) shout(c, 'Nobody has tested this version.');
  else if (c.wrong === c.version) shout(c, `That says ${nice(word(c))}, not Ivan.`);
  else if (c.read !== c.version) shout(c, 'The tests passed, but nobody has read it.');
  else { c.yes = c.version; c.shout = null; return true; }
  return false;
}

export function verdict(c: Crew): Verdict {
  if (c.shout) return { tone: 'no', head: 'Refused.', why: c.shout.why };
  if (c.yes === c.version) return { tone: 'yes', head: 'Published.', why: 'Every check matches this version.' };
  if (c.read === c.version) return { tone: 'wait', head: 'Your move.', why: 'It says Ivan. No agent may approve it. You can.' };
  if (c.fixing) return { tone: 'work', head: 'Fixing.', why: 'The agents try again.' };
  if (c.wrong === c.version) return { tone: 'no', head: 'Refused.', why: `That says ${nice(word(c))}, not Ivan.` };
  if (c.order.length < TARGET.length) return { tone: 'work', head: 'In pieces.', why: 'The agents put it back together.' };
  if (c.tested === c.version) return { tone: 'work', head: 'Tests pass.', why: 'Four letters, standing straight. Now somebody has to read it.' };
  return { tone: 'work', head: 'Testing.', why: 'Four letters? Standing straight?' };
}

/** The letters that have to move so the rest already stands in the right order. */
export function misplaced(order: readonly LetterId[]): LetterId[] {
  let keep: LetterId[] = [];
  for (let mask = 1; mask < 1 << order.length; mask++) {
    const pick = order.filter((_, i) => mask & (1 << i));
    const rank = pick.map((id) => TARGET.indexOf(id));
    if (pick.length > keep.length && rank.every((r, i) => !i || r > rank[i - 1])) keep = pick;
  }
  return order.filter((id) => !keep.includes(id));
}

function startFix(c: Crew) {
  const move = misplaced(c.order);
  c.order = [...TARGET];
  changed(c);
  c.fixing = true;
  for (const id of move) {
    const l = c.letters[id];
    l.mode = 'down'; // waits for a robot, still upright
    l.tween = null;
  }
}

function place(c: Crew, robot: Robot, id: LetterId) {
  const l = c.letters[id];
  if (!c.fixing) c.order = arrival(c, id);
  l.mode = 'stand';
  l.robot = -1;
  robot.job = null;
  glide(l, standingX(c.order, id), MID, 0, 0.16);
  closeGaps(c);
  c.clock = 0;
  if (c.fixing && TARGET.every((o) => c.letters[o].mode === 'stand')) c.fixing = false;
}
/** Agents can't spell: a letter joins at the end. One exception, so a single letter doesn't fix itself by luck. */
function arrival(c: Crew, id: LetterId): LetterId[] {
  const end = [...c.order, id];
  const w = end.join('');
  const lucky = w === TARGET.join('') && TARGET.filter((o) => c.letters[o].mode !== 'stand').length === 1 && c.order.length === 3;
  return lucky || w === AVOID ? [id, ...c.order] : end;
}
function targetX(c: Crew, id: LetterId) {
  return standingX(c.fixing ? c.order : arrival(c, id), id);
}

function assign(c: Crew) {
  for (const id of TARGET) {
    const l = c.letters[id];
    if (l.mode !== 'down' || l.robot >= 0 || (l.tween && !c.fixing)) continue;
    let best = -1;
    c.robots.forEach((r, i) => { if (!r.job && (best < 0 || Math.abs(r.x - l.x) < Math.abs(c.robots[best].x - l.x))) best = i; });
    if (best < 0) return;
    c.robots[best].job = id;
    c.robots[best].stage = 'go';
    l.robot = best;
  }
}

function walk(r: Robot, to: number, dt: number): boolean {
  const left = to - r.x;
  const stepSize = SPEED * dt;
  r.walking = Math.abs(left) > 0.05;
  if (r.walking) r.dir = left > 0 ? 1 : -1;
  r.x = Math.abs(left) <= stepSize ? to : r.x + Math.sign(left) * stepSize;
  return r.x === to;
}

export function step(c: Crew, dt: number) {
  if (c.shout && (c.shout.left -= dt) <= 0) c.shout = null;

  for (const id of TARGET) {
    const l = c.letters[id];
    const w = l.tween;
    if (!w) continue;
    w.t = Math.min(1, w.t + dt / w.dur);
    const e = w.arc ? w.t : 1 - (1 - w.t) ** 3;
    l.x = w.x + (w.tx - w.x) * e;
    l.y = w.y + (w.ty - w.y) * (w.arc ? w.t * w.t : e) + w.arc * 4 * w.t * (1 - w.t);
    l.r = w.r + (w.tr - w.r) * e;
    if (w.t === 1) l.tween = null;
  }

  assign(c);
  for (const r of c.robots) {
    if (!r.job) { walk(r, r.home, dt); continue; }
    const l = c.letters[r.job];
    if (r.stage === 'go') {
      if (walk(r, l.x, dt)) { r.stage = 'carry'; l.mode = 'lifted'; glide(l, l.x, MID + c.robotHeight, 0, 0.2); }
    } else if (!l.tween) {
      const there = walk(r, targetX(c, l.id), dt);
      l.x = r.x;
      if (there) place(c, r, l.id);
    }
  }

  if (!settled(c) || c.yes === c.version || c.read === c.version) return;
  c.clock += dt;
  if (c.tested !== c.version) { if (c.clock >= TEST_S) { c.tested = c.version; c.clock = 0; } }
  else if (c.wrong !== c.version) {
    if (c.clock >= READ_S) { c.clock = 0; if (word(c) === TARGET.join('')) c.read = c.version; else c.wrong = c.version; }
  } else if (c.clock >= WRONG_S && !c.shout) startFix(c);
}

/** True when nothing will change until the visitor does something. */
export function resting(c: Crew): boolean {
  return !c.shout && settled(c) && (c.read === c.version || c.yes === c.version)
    && c.robots.every((r) => !r.job && r.x === r.home);
}
