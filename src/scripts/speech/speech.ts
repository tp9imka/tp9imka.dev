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
  // once, when it comes into view: wrong, right, wrong again, then the last one
  const story = [1, 2, 3, at];
  show(story[0]);
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    if (at === story[0]) timers = [900, 2200, 4400].map((ms, i) => window.setTimeout(() => show(story[i + 1]), ms));
  }, { threshold: 0.45 });
  seen.observe(panel);
}

// The whole clip is loaded and decoded first: Safari's <audio> needs partial downloads, and the host doesn't offer them.
function initHear(): void {
  const btn = document.getElementById('hear') as HTMLButtonElement | null;
  const box = document.getElementById('speech');
  if (!btn || !box || !('AudioContext' in window)) return;
  const label = btn.textContent;
  let ctx: AudioContext | null = null;
  let clip: Promise<AudioBuffer> | null = null;
  let node: AudioBufferSourceNode | null = null;
  let on = false;
  let turn = 0;
  const stop = (text = label) => {
    on = false;
    turn++;
    node?.stop();
    node = null;
    box.classList.remove('playing');
    btn.textContent = text;
  };
  addEventListener('pagehide', () => { if (on) stop(); });
  btn.addEventListener('click', async () => {
    if (on) { stop(); return; }
    on = true;
    const mine = ++turn;
    btn.style.minWidth = `${btn.offsetWidth}px`; // the button stays under the thumb
    btn.textContent = 'Stop';
    try {
      const session = (navigator as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'playback'; // iPhone: play even when the silent switch is on
      const audio = (ctx ??= new AudioContext());
      void audio.resume();
      clip ??= fetch(btn.dataset.src!).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((data) => audio.decodeAudioData(data));
      const buffer = await clip;
      if (mine !== turn) return;
      node = audio.createBufferSource();
      node.buffer = buffer;
      node.connect(audio.destination);
      node.onended = () => { if (mine === turn) stop(); };
      box.style.setProperty('--long', `${buffer.duration}s`);
      box.classList.add('playing');
      node.start();
    } catch {
      clip = null;
      if (mine === turn) stop('The recording did not load');
    }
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
