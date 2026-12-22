// Steps through the saved versions, plays the recording, and hides the odd word until the visitor picks a line.
export function initSpeech(): void {
  initVersions();
  initHear();
  initOdd();
}

function initVersions(): void {
  const panel = document.getElementById('panel');
  const next = document.getElementById('next');
  const live = document.getElementById('speech-live');
  if (!panel || !next || !live) return;
  const answers = [...panel.querySelectorAll<HTMLElement>('#answers > li')];
  const blocks = [...panel.querySelectorAll<HTMLElement>('#strip > li')];
  let at = answers.findIndex((a) => a.classList.contains('on'));
  let timers: number[] = [];
  const show = (i: number) => {
    at = i;
    answers.forEach((a, k) => a.classList.toggle('on', k === i));
    blocks.forEach((b, k) => b.classList.toggle('on', k <= i));
    panel.dataset.tone = answers[i].dataset.tone;
    next.textContent = i === answers.length - 1 ? 'Start again' : 'Next version';
  };
  next.addEventListener('click', () => {
    timers.forEach(clearTimeout);
    timers = [];
    show((at + 1) % answers.length);
    live.textContent = `${answers[at].querySelector('.word')?.textContent}. ${answers[at].querySelector('.note')?.textContent}`;
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  if (panel.getBoundingClientRect().top < innerHeight * 0.8) return;
  // once, when it comes into view: wrong, right, wrong again
  const rest = at;
  show(rest - 2);
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    if (at === rest - 2) timers = [window.setTimeout(() => show(rest - 1), 1100), window.setTimeout(() => show(rest), 2900)];
  }, { threshold: 0.45 });
  seen.observe(panel);
}

function initHear(): void {
  const btn = document.getElementById('hear') as HTMLButtonElement | null;
  const box = document.getElementById('speech');
  if (!btn || !box) return;
  const label = btn.textContent;
  let audio: HTMLAudioElement | null = null;
  const stop = () => { box.classList.remove('playing'); btn.textContent = label; };
  btn.addEventListener('click', () => {
    if (!audio) {
      audio = new Audio(btn.dataset.src);
      audio.addEventListener('playing', () => {
        box.style.setProperty('--long', `${audio!.duration || 9}s`);
        box.classList.add('playing');
        btn.textContent = 'Stop';
      });
      audio.addEventListener('ended', stop);
      audio.addEventListener('error', () => { stop(); btn.textContent = 'The recording did not load'; });
    }
    if (audio.paused) { audio.currentTime = 0; audio.play().catch(stop); } else { audio.pause(); stop(); }
  });
}

function initOdd(): void {
  const list = document.getElementById('odd');
  const tell = document.getElementById('odd-tell');
  const box = list?.closest('section');
  if (!list || !tell || !box) return;
  const answer = tell.textContent ?? '';
  tell.textContent = 'Which one? Press it.';
  list.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    box.classList.add('told');
    tell.textContent = `${b.dataset.ok === 'false' ? 'Yes.' : 'Not that one.'} ${answer}`;
  }));
}
