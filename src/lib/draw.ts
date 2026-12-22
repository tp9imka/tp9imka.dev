// Build-time drawing helpers. Every picture is plain SVG made here, so the page is complete without any script.
// Desktop drawings use a 1440-wide sheet, phone drawings a 390-wide one; 1rem is 10 units of either.

export const n = (v: number) => +v.toFixed(1);
export const svg = (cls: string, box: string, body: string) => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
/** The one thick line. With "dr" it is drawn from its start to its end, over a pale track that shows the way. */
export const line = (d: string, cls = '') => (cls ? `<path class="rail" d="${d}"/>` : '') + `<path class="l ${cls}" pathLength="1" d="${d}"/>`;
/** A thinner strand of it. */
export const strand = (d: string, w: number, cls = '') => (cls ? `<path class="rail" stroke-width="${w}" d="${d}"/>` : '') + `<path class="t ${cls}" pathLength="1" stroke-width="${w}" d="${d}"/>`;
const sq = (x: number, y: number, s: number) => `M${n(x)} ${n(y)}h${s}v${s}h-${s}z`;
const range = (k: number) => [...Array(k).keys()];

/* ---------- pixel people: a = ink, b = softer ink, k = cut out, . = empty ---------- */
const ROBOT = ['..aaaaaaa..', '..akaaaka..', '..aaaaaaa..', '...aaaaa...', '.abbbbbbba.', 'a.bbbbbbb.a', '..bbbbbbb..', '..aa...aa..', '..aa...aa..'];
const LEAD = ['..a.a.a.a..', '..aaaaaaa..', '...........', ...ROBOT];
const PERSON = ['....aaa....', '...aaaaa...', '...bkbkb...', '...bbbbb...', '....bbb....', '..aaaaaaa..', '.aaaaaaaaa.', '.b.aaaaa.b.', '...aaaaa...', '...aa.aa...', '...aa.aa...'];
const SPRITES = { robot: ROBOT, lead: LEAD, person: PERSON };
export type Sprite = keyof typeof SPRITES;

function symbol(id: Sprite) {
  const d = { a: '', b: '' };
  SPRITES[id].forEach((r, y) => {
    for (let x = 0, k = 1; x < r.length; x += k, k = 1) {
      const c = r[x];
      while (r[x + k] === c) k++;
      if (c === 'a' || c === 'b') d[c] += `M${x} ${y}h${k}v1h-${k}z`;
    }
  });
  return `<symbol id="${id}" viewBox="0 0 11 ${SPRITES[id].length}"><path d="${d.a}" class="pa"/><path d="${d.b}" class="pb"/></symbol>`;
}
export const sprites = `<svg width="0" height="0" class="sr" aria-hidden="true">${(Object.keys(SPRITES) as Sprite[]).map(symbol).join('')}</svg>`;
export const use = (id: Sprite, cls: string, x: number, y: number, px: number) =>
  `<use class="${cls}" href="#${id}" x="${x}" y="${y}" width="${n(11 * px)}" height="${n(SPRITES[id].length * px)}"/>`;

/* ---------- sixty tries, in groups of four: 1 failed, 11 refused later, 3 got through ---------- */
function grid(cell: (i: number, k: number) => [number, number], s: number) {
  const g = (i: number, cls: string, size: number) => {
    const o = (s - size) / 2;
    return `<path class="${cls}" d="${range(4).map((k) => { const [x, y] = cell(i, k); return sq(x + o, y + o, size); }).join('')}"/>`;
  };
  return `<g class="q q0">${range(15).map((i) => g(i, 'a', s)).join('')}</g>`
    + `<g class="qx">${g(0, 'x', s - 4)}</g>`
    + `<g class="q q1">${range(14).map((i) => g(i + 1, i + 1 > 11 ? 'g keep' : 'g', s)).join('')}</g>`
    + `<g class="q q2">${range(11).map((i) => g(i + 1, 'r', n(s * 0.62))).join('')}</g>`;
}
export function triesDesktop() {
  const gx = 150, gy = 164, p = 42, s = 34, mid = 244;
  const rows = range(4).map((k) => gy + k * p + s / 2);
  return svg('d ln', '0 0 830 460',
    line('M831 44H120a44 44 0 0 0-44 44V100')
    + rows.map((y, k) => strand(`M${85 - 6 * k} 98V${y - 26}a26 26 0 0 0 26 26H${gx - 8}`, 6)).join('')
    + rows.map((y, k) => strand(`M${gx + 14 * p + s + 4} ${y}C${gx + 14 * p + s + 34} ${y} 806 ${mid - 9 + 6 * k} 831 ${mid - 9 + 6 * k}`, 6)).join('')
    + grid((i, k) => [gx + i * p, gy + k * p], s)
    + `<path class="br b1" d="M${gx + p} 156v-8H${gx + 14 * p + s}v8"/><path class="br b2" d="M${gx + 12 * p} 332v8H${gx + 14 * p + s}v-8"/>`);
}
export function triesPhone() {
  const gx = 272, gy = 50, p = 24, s = 19;
  return svg('p ln', '0 0 390 450',
    range(4).map((k) => {
      const a = n(358.6 + 3.25 * k), b = gx + k * p + s / 2, c = n(312.1 + 3.25 * k);
      return strand(`M${a} -2C${a} 26 ${b} 18 ${b} 46`, 3.4) + strand(`M${b} 408C${b} 434 ${c} 426 ${c} 451`, 3.4);
    }).join('')
    + grid((i, k) => [gx + k * p, gy + i * p], s)
    + '<path class="br b1" d="M252 74h-6V405h6"/><path class="br b2" d="M265 338h-6V405h6"/>');
}

/* ---------- the voice: the line swings with the real loudness of the recording ---------- */
export function voice(levels: number[], x0: number, x1: number, y: number, amp: number) {
  const dx = (x1 - x0) / levels.length;
  return levels.map((v, i) => { const h = Math.max(1.2, (v / 100) * amp); const x = n(x0 + dx * (i + 0.5)); return `M${x} ${n(y - h)}V${n(y + h)}`; }).join('');
}

/* ---------- inbox wall with one opening ---------- */
export const inboxDesktop = () => svg('d ln', '0 0 700 420',
  line('M76-1V138a44 44 0 0 0 44 44H701', 'dr')
  + [240, 298, 356].map((y) => strand(`M76 ${y - 82}V${y - 24}a24 24 0 0 0 24 24H586`, 8, 'dr f')).join('')
  + '<path class="wall" d="M608 104h24v46h-24zM608 214h24v172h-24z"/>'
  + use('robot', 'bot', 340, 114, 5) + '<rect class="hit h1" x="650" y="170" width="24" height="24"/>'
  + [240, 298, 356].map((y, i) => `<rect class="hit h${i + 2}" x="584" y="${y - 12}" width="24" height="24"/>`).join(''));
export const inboxPhone = () => svg('p ln', '0 0 390 412',
  line('M363.5-1V92a28 28 0 0 1-28 28H54.5a28 28 0 0 0-28 28v4a28 28 0 0 0 28 28H335.5a28 28 0 0 1 28 28V413', 'dr')
  + [240, 300, 360].map((y) => strand(`M26.5 ${y - 80}V${y - 16}a16 16 0 0 0 16 16H306`, 5, 'dr f')).join('')
  + '<path class="wall" d="M318 133h13v25h-13zM318 202h13v186h-13z"/>'
  + use('robot', 'bot', 160, 77.5, 4) + '<rect class="hit h1" x="339" y="172" width="16" height="16"/>'
  + [240, 300, 360].map((y, i) => `<rect class="hit h${i + 2}" x="302" y="${y - 8}" width="16" height="16"/>`).join(''));

/* ---------- Blokks: the line meets the phone, goes round it both ways and leaves at the bottom ---------- */
export const adDesktop = () => svg('d ln', '830 0 610 460', line('M829 244H1142', 'dr') + line('M1364 436V461', 'dr late')
  + line('M1142 246V114a26 26 0 0 1 26-26H1338a26 26 0 0 1 26 26V438', 'dr fr') + line('M1142 242V438a26 26 0 0 0 26 26H1338a26 26 0 0 0 26-26', 'dr fr'));
export const adPhone = () => svg('p ln', '0 0 390 440', line('M317-1V20a28 28 0 0 1-28 28H54.5a28 28 0 0 0-28 28V441', 'dr')
  + line('M26.5 130V115a15 15 0 0 1 15-15H194.5a15 15 0 0 1 15 15V400a15 15 0 0 1-15 15H41.5a15 15 0 0 1-15-15V385', 'dr fr'));

/* ---------- farmout: one lead, three workers, one reviewed change ---------- */
export function farmDesktop() {
  const lanes = [182, 244, 306], at = (k: number) => 174 + 8 * k;
  return svg('d ln', '700 0 740 440',
    line('M699 182H848', 'dr') + line('M1236 182H1320a44 44 0 0 1 44 44V441', 'dr late')
    + lanes.map((y, k) => strand(`M846 ${at(k)}C880 ${at(k)} 878 ${y} 912 ${y}H1170C1204 ${y} 1202 ${at(k)} 1238 ${at(k)}`, 8, 'dr f')).join('')
    + use('lead', 'boss', 772, 98, 6)
    + lanes.map((y, k) => use('robot', `w w${k + 1}`, 924 + 74 * k, y - 49, 5) + `<rect class="job" x="${986 + 74 * k}" y="${y - 24}" width="20" height="20"/>`).join('')
    + '<path class="ok" d="M1212 158h128v48h-128z"/><text class="okt" x="1276" y="189">Reviewed</text>');
}
export function farmPhone() {
  const lanes = [106, 166, 226], at = (k: number) => n(161.7 + 4.3 * k);
  return svg('p ln', '0 0 390 550',
    line('M363.5-1V16a28 28 0 0 1-28 28H54.5a28 28 0 0 0-28 28V138a28 28 0 0 0 28 28H106', 'dr') + line('M328 166h7.5a28 28 0 0 1 28 28V551', 'dr late')
    + lanes.map((y, k) => strand(`M104 ${at(k)}C124 ${at(k)} 122 ${y} 142 ${y}H290C310 ${y} 308 ${at(k)} 330 ${at(k)}`, 4.4, 'dr f')).join('')
    + use('lead', 'boss', 50, 111.5, 4)
    + lanes.map((y, k) => use('robot', `w w${k + 1}`, 146 + 38 * k, y - 38, 4) + `<rect class="job" x="${193 + 38 * k}" y="${y - 14}" width="12" height="12"/>`).join('')
    + '<path class="ok" d="M268 248h102v36h-102z"/><text class="okt" x="319" y="272">Reviewed</text>');
}

/* ---------- the chat: three people on the line, the assistant on a side track that can be switched off ---------- */
/** Members are drawn from the sender (right) to the left, the way the message travels. */
function chat(main: string, run: number, side: number, px: number, people: number[], ai: number, bub: [number, number], x: [number, number, number, number], bend: number) {
  const [w, h] = bub, track = `M${x[0]} ${run}C${x[0] - bend} ${run} ${x[1] + bend} ${side} ${x[1]} ${side}H${x[2]}C${x[2] - bend} ${side} ${x[3] + bend} ${run} ${x[3]} ${run}`;
  const says = (k: number, cx: number, top: number, tail: string, off: string) => `<g class="bub m${k}"><path class="box" d="M${n(cx - w / 2)} ${n(top)}h${w}v${h}h-${w}z${tail}"/>`
    + ['Lunch?', off].map((t, i) => `<text class="say${i + 1}" x="${n(cx)}" y="${n(top + h * 0.68)}">${t}</text>`).join('') + '</g>';
  const half = px === 6 ? 12 : 6.5, feet = run - half, s = px * 2;
  return `<path class="rail keep" stroke-width="${half * 0.66}" d="${track}"/><path class="t side" pathLength="1" stroke-width="${half * 0.66}" d="${track}"/>` + line(main, 'dr')
    + people.map((cx, k) => use('person', 'who', cx - 5.5 * px, feet - 11 * px, px) + says(k + 1, cx, feet - 11 * px - h - s * 1.6, sq(cx - s / 2, feet - 11 * px - s * 1.6, s), 'Secret.')).join('')
    + use('robot', 'ai', ai - 5.5 * px, side - half * 0.33 - 9 * px, px) + says(4, ai + 7 * px + s + w / 2, side - half * 0.33 - 8.6 * px, sq(ai + 7 * px, side - half * 0.33 - 8.6 * px + h / 2 - s / 2, s), '?')
    + `<text class="lbl" x="${ai}" y="${side + px * 5}">AI assistant</text>`;
}
export const chatDesktop = () => svg('d ln', '0 0 1440 460',
  chat('M1364-1V206a44 44 0 0 1-44 44H120a44 44 0 0 0-44 44V461', 250, 384, 6, [1240, 1070, 900], 950, [124, 46], [1290, 1210, 850, 770], 40));
export const chatPhone = () => svg('p ln', '0 0 390 600',
  chat('M363.5-1V286a28 28 0 0 1-28 28H54.5a28 28 0 0 0-28 28V601', 314, 408, 4, [304, 208, 112], 156, [86, 32], [334, 290, 122, 78], 22));

/* ---------- two phones on the line: one square is 50 MB of memory ---------- */
/** Four days into a test run, before and after the fix; an earlier run went on to almost 3 GB. */
export const memory = { before: 34, later: 59, after: 11 };
function phone(x: number, floor: number, p: number, cls: string, full: number, hollow = full) {
  const s = p * 0.84, pad = p * 0.55, w = 6 * p - (p - s) + 2 * pad, h = 10 * p - (p - s) + 2 * pad, top = floor - h;
  const cells = (from: number, to: number, size: number) => range(to - from).map((k) => {
    const c = from + k, o = (s - size) / 2;
    return sq(x + pad + (c % 6) * p + o, floor - pad - s - Math.floor(c / 6) * p + o, n(size));
  }).join('');
  return `<g class="ph ${cls}"><rect class="case" x="${n(x)}" y="${n(top)}" width="${n(w)}" height="${n(h)}" rx="${n(p * 0.7)}"/>`
    + `<path class="fill" d="${cells(0, full, s)}"/>${hollow > full ? `<path class="more" d="${cells(full, hollow, s - 4)}"/>` : ''}</g>`;
}
const phones = (x1: number, x2: number, floor: number, p: number) => phone(x1, floor, p, 'ph1', memory.before, memory.later) + phone(x2, floor, p, 'ph2', memory.after);
export const memoryDesktop = () => svg('d ln', '0 0 1440 450',
  line('M76-1V358a44 44 0 0 0 44 44H1320a44 44 0 0 1 44 44V451', 'dr') + phones(150, 410, 388, 23));
export const memoryPhone = () => svg('p ln', '0 0 390 580',
  line('M26.5-1V446a28 28 0 0 0 28 28H335.5a28 28 0 0 1 28 28V581', 'dr') + phones(58, 216, 459, 19));

/* ---------- radar: the line loops once, a beam goes round inside and finds three kinds of trouble ---------- */
/** The line comes down on the right (lane) and loops to the left. x, y are parts of the radius; u is the size of one square. The beam starts at nine o'clock and turns clockwise. */
function radar(lane: number, cy: number, r: number, u: number, end: number) {
  const at = (deg: number) => `${n(r * Math.cos((deg * Math.PI) / 180))} ${n(r * Math.sin((deg * Math.PI) / 180))}`;
  const beam = [0.9, 0.62, 0.4, 0.22, 0.1].map((o, k) => `<path opacity="${o}" d="M0 0L${at(180 - 13 * k)}A${r} ${r} 0 0 0 ${at(167 - 13 * k)}z"/>`).join('');
  const blip = (k: number, x: number, y: number, name: string, body: string) =>
    `<g class="blip p${k}" transform="translate(${n(x * r)} ${n(y * r)})"><circle class="ping" r="${n(u * 2.6)}"/>${body}<text class="tag" y="${n(u * 3.7)}">${name}</text></g>`;
  const p = u * 1.2, bar = (x: number, y: number, w: number, h: number, cls: string) => `<rect class="${cls}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/>`;
  const leak = range(4).map((c) => `<path class="bad g${c}" d="${range(c + 1).map((k) => sq(c * p - 2 * p + (p - u) / 2, 1.9 * u - u - k * p, u)).join('')}"/>`).join('');
  const slow = bar(-2.6 * u, -0.9 * u, 1.3 * u, u, 'fine') + bar(-2.6 * u, 0.9 * u, 5.2 * u, u, 'bad long');
  const freeze = bar(-1.3 * u, -1.2 * u, u, 3.1 * u, 'bad') + bar(0.3 * u, -1.2 * u, u, 3.1 * u, 'bad');
  return `<g transform="translate(${n(lane - r)} ${cy})"><circle class="disc" r="${r}"/>`
    + `<path class="ring" d="M${-r} 0H${r}M0 ${-r}V${r}"/><circle class="ring" r="${n(r * 0.68)}"/><circle class="ring" r="${n(r * 0.34)}"/><g class="beam">${beam}</g>`
    + blip(1, -0.41, -0.47, 'Memory leak', leak) + blip(2, 0.44, -0.47, 'Slow code', slow) + blip(3, 0.42, 0.3, 'Freeze', freeze) + '</g>'
    + line(`M${lane}-1V${cy}a${r} ${r} 0 0 1 ${-2 * r} 0a${r} ${r} 0 0 1 ${2 * r} 0V${end + 1}`, 'dr');
}
export const radarDesktop = () => svg('d ln', '0 0 1440 500', radar(1364, 238, 205, 20, 500));
export const radarPhone = () => svg('p ln', '0 0 390 700', radar(363.5, 268, 168.5, 16, 700));
