// Puts the crew on the page: letters are buttons, robots are pictures, the band shows the verdict.
import { ROWS, WIDTH, WORD_WIDTH, type LetterId } from '../../lib/letters';
import { drop, grab, knock, makeCrew, publish, resting, step, swap, verdict, type Crew } from './crew';

const WIDE = '(min-width: 1000px)';
const cast = (wide: boolean) => wide
  ? { homes: [49.9, 53.9, 57.9], robotHeight: 3 }
  : { homes: [-7, -12, -17, -22], robotHeight: 4.6 };

export function initName(): void {
  const band = document.getElementById('band');
  const stage = document.getElementById('stage');
  const head = document.getElementById('head');
  const why = document.getElementById('why');
  const live = document.getElementById('live');
  const pub = document.getElementById('publish') as HTMLButtonElement | null;
  const brk = document.getElementById('break') as HTMLButtonElement | null;
  if (!band || !stage || !head || !why || !live || !pub || !brk) return;
  const root = document.documentElement;
  const count = document.getElementById('count');
  const letters = new Map([...stage.querySelectorAll<HTMLButtonElement>('.letter')].map((el) => [el.dataset.letter as LetterId, el]));
  const bots = [...stage.querySelectorAll<HTMLElement>('.bot')];
  const stamps = [...band.querySelectorAll<HTMLElement>('[data-check]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia(WIDE);

  const crew: Crew = makeCrew({ order: still ? undefined : ['V', 'A', 'I', 'N'], ...cast(wide.matches), bounds: [-1, WORD_WIDTH - 1] });
  crew.tested = 1;
  if (still) crew.read = 1; else crew.wrong = 1;

  let cell = 0, touched = false, broken = 0, shown = '', flip = false, seen = true, last = 0, frame = 0, wait = 0;
  const measure = () => { cell = stage.clientWidth / WORD_WIDTH; };

  function draw() {
    for (const [id, el] of letters) {
      const l = crew.letters[id];
      el.style.transform = `translate(${((l.x - WIDTH[id] / 2) * cell).toFixed(1)}px,${(-(l.y - ROWS / 2) * cell).toFixed(1)}px) rotate(${l.r.toFixed(1)}deg)`;
      el.classList.toggle('held', l.mode === 'held' || l.mode === 'lifted');
    }
    bots.forEach((el, i) => {
      const r = crew.robots[i];
      el.classList.toggle('in', !!r);
      if (!r) return;
      const hop = r.walking ? Math.abs(Math.sin(r.x * 0.9)) * 0.35 : 0;
      el.style.transform = `translate(calc(${(r.x * cell).toFixed(1)}px - 50%),${(-hop * cell).toFixed(1)}px)`;
    });
    const v = verdict(crew);
    const key = `${v.head}${v.why}${crew.version}${crew.tested}${crew.read}${crew.yes}${crew.wrong}`;
    if (key === shown) return;
    shown = key;
    if (band!.dataset.tone !== v.tone) {
      band!.dataset.was = band!.dataset.tone;
      band!.dataset.tone = v.tone;
      flip = !flip;
      band!.classList.toggle('w0', flip);
      band!.classList.toggle('w1', !flip);
    }
    head!.textContent = v.head;
    why!.textContent = !touched && !still && v.tone === 'wait' ? 'An agent wrote Vain. A check caught it. Now only you can approve it.' : v.why;
    for (const el of stamps) {
      const name = el.dataset.check as 'tested' | 'read' | 'yes';
      const seenVersion = crew[name];
      const bad = name === 'read' && crew.wrong === crew.version;
      el.className = bad ? 'bad' : !seenVersion ? '' : seenVersion === crew.version ? 'ok' : 'void';
      const stale = !bad && !!seenVersion && seenVersion !== crew.version;
      el.querySelector('i')!.textContent = bad ? 'refused' : seenVersion ? `version ${seenVersion}` : '';
      el.querySelector('.sr')!.textContent = stale ? ' cancelled' : '';
    }
    const done = v.tone === 'yes';
    root.classList.toggle('merged', done);
    if (done && document.activeElement === pub) brk!.focus({ preventScroll: true });
    pub!.hidden = done;
    if (touched && (v.tone !== 'work' || v.head === 'In pieces.')) live!.textContent = `${v.head} ${v.why}`;
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(crew, dt);
    draw();
    run();
  }
  /** Reduced motion: the same story as a few still pictures. */
  function stills() {
    clearTimeout(wait);
    const now = verdict(crew).head;
    // let falling letters land before the picture is taken
    for (let i = 0; i < 60 && verdict(crew).head === now && Object.values(crew.letters).some((l) => l.tween); i++) step(crew, 0.02);
    draw();
    wait = window.setTimeout(() => {
      const before = verdict(crew).head;
      for (let i = 0; i < 4000 && !resting(crew) && verdict(crew).head === before; i++) step(crew, 0.02);
      draw();
      if (!resting(crew)) stills();
    }, 1300);
  }
  function run() {
    if (still || frame || !seen || document.hidden || resting(crew)) return;
    frame = requestAnimationFrame(tick);
  }
  function go() {
    if (still) { stills(); return; }
    if (!frame) last = performance.now();
    run();
  }
  function act(change: () => void) {
    touched = true;
    change();
    draw();
    go();
  }
  function hit(ids: LetterId[]) {
    const before = crew.version;
    act(() => knock(crew, ids, Math.random));
    if (crew.version === before) return;
    broken++;
    if (count) count.textContent = `You broke my name ${broken === 1 ? 'once' : broken === 2 ? 'twice' : `${broken} times`}. The checks held.`;
  }

  for (const [id, el] of letters) {
    el.disabled = false;
    let from: { x: number; y: number; at: number } | null = null;
    let moved = false; // dragged, or let go somewhere else: not a tap
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      moved = false;
      from = { x: e.clientX, y: e.clientY, at: crew.letters[id].x };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!from) return;
      if (!e.buttons) { up(); return; }
      const dx = e.clientX - from.x;
      if (crew.letters[id].mode !== 'held') {
        if (Math.hypot(dx, e.clientY - from.y) > 12) moved = true;
        if (Math.abs(dx) < 7 || crew.letters[id].mode === 'down') return;
        moved = true;
        act(() => grab(crew, id));
        from.at = crew.letters[id].x;
      }
      crew.letters[id].x = Math.max(-1, Math.min(WORD_WIDTH + 1, from.at + dx / cell));
      draw();
    });
    const up = () => {
      if (from && crew.letters[id].mode === 'held') act(() => drop(crew, id));
      from = null;
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', () => { if (!moved) hit([id]); moved = false; });
    el.addEventListener('keydown', (e) => {
      const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (!dir) return;
      e.preventDefault();
      moved = false;
      act(() => swap(crew, id, dir));
    });
  }
  let published = 0;
  pub.addEventListener('click', () => act(() => { if (publish(crew)) published = performance.now(); }));
  // the second click of a double click lands here, because the button moves into its place
  brk.addEventListener('click', () => { if (performance.now() - published > 700) hit(['I', 'V', 'A', 'N']); });

  brk.addEventListener('keydown', (e) => { if (e.repeat) e.preventDefault(); }); // a held Enter key publishes, no more

  measure();
  new ResizeObserver(() => { measure(); draw(); }).observe(stage);
  wide.addEventListener('change', () => {
    const c = cast(wide.matches);
    crew.robotHeight = c.robotHeight;
    crew.robots = c.homes.map((home) => ({ x: home, home, job: null, stage: 'go', dir: -1, walking: false }));
    for (const l of Object.values(crew.letters)) if (l.robot >= 0) { l.robot = -1; l.mode = 'down'; }
    go();
  });
  document.addEventListener('visibilitychange', go);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); }).observe(band);

  band.dataset.tone = 'work';
  band.classList.add('live');
  draw();
  go();
}
