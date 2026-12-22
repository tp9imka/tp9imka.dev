// Pictures wait on their first frame, play once when seen, then rest on the last one. Hover or tap plays them again.
const timers = new WeakMap<HTMLElement, number>();
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function rest(el: HTMLElement) {
  clearTimeout(timers.get(el));
  el.classList.remove('armed', 'play', 'replay');
}
function play(el: HTMLElement) {
  rest(el);
  el.querySelectorAll('.again').forEach((x) => x.classList.remove('again'));
  void el.offsetWidth;
  el.classList.add('play');
  timers.set(el, window.setTimeout(() => rest(el), Number(el.dataset.scene)));
}

export function initScenes(): void {
  initInbox();
  if (still() || !('IntersectionObserver' in window)) return;
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      if (!e.isIntersecting) { if (el.classList.contains('play')) rest(el); }
      else if (e.intersectionRatio >= Math.min(0.4, (0.6 * innerHeight) / el.offsetHeight) && el.classList.contains('armed')) play(el);
    }
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4] });
  addEventListener('beforeprint', () => document.querySelectorAll<HTMLElement>('[data-scene]').forEach(rest));
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight * 0.6) { el.classList.add('armed'); seen.observe(el); }
    let inside = false;
    const again = (ev: Event) => {
      if (/play|armed/.test(el.className) || (ev.target as Element).closest('a,button')) return;
      play(el);
      el.classList.add('replay');
    };
    if (!mouse) { el.addEventListener('click', again); return; }
    // only a real move of the mouse counts, not the page scrolling under it
    el.addEventListener('mousemove', (ev) => { if (!inside && (ev.movementX || ev.movementY)) { inside = true; again(ev); } });
    el.addEventListener('mouseleave', () => { inside = false; });
  });
}

function initInbox(): void {
  const box = document.querySelector<HTMLElement>('.inbox');
  const live = document.getElementById('inbox-live');
  box?.querySelectorAll<HTMLButtonElement>('[data-try]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.try;
    const bits = box.querySelectorAll(`.h${k}, .a${k} span`);
    rest(box);
    bits.forEach((x) => x.classList.remove('again'));
    void box.offsetWidth;
    if (!still()) bits.forEach((x) => x.classList.add('again'));
    if (live) live.textContent = `${b.querySelector('b')?.textContent}: ${b.querySelector('span')?.textContent}.`;
  }));
}
