// Build-time drawing helpers. Every picture is plain SVG made here, so the page is complete without any script.
// Desktop drawings use a 1440-wide sheet, phone drawings a 390-wide one; 1rem is 10 units of either.
import race from '../data/race.json';

export const n = (v: number) => +v.toFixed(1);
export const svg = (cls: string, box: string, body: string) => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
/** The one thick line. */
export const line = (d: string, cls = '') => `<path class="l ${cls}" d="${d}"/>`;
/** A thinner strand of it. */
export const strand = (d: string, w: number, cls = '') => `<path class="t ${cls}" stroke-width="${w}" d="${d}"/>`;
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
  line('M76-1V138a44 44 0 0 0 44 44H701', 'dn')
  + strand([240, 298, 356].map((y) => `M76 ${y - 82}V${y - 24}a24 24 0 0 0 24 24H586`).join(''), 8)
  + '<path class="wall" d="M608 104h24v46h-24zM608 214h24v172h-24z"/>'
  + use('robot', 'bot', 340, 114, 5) + '<rect class="hit h1" x="650" y="170" width="24" height="24"/>'
  + [240, 298, 356].map((y, i) => `<rect class="hit h${i + 2}" x="584" y="${y - 12}" width="24" height="24"/>`).join(''));
export const inboxPhone = () => svg('p ln', '0 0 390 412',
  line('M363.5-1V92a28 28 0 0 1-28 28H54.5', 'lt') + line('M55 120h-.5a28 28 0 0 0-28 28v4a28 28 0 0 0 28 28H335.5a28 28 0 0 1 28 28V413', 'dn')
  + strand([240, 300, 360].map((y) => `M26.5 ${y - 80}V${y - 16}a16 16 0 0 0 16 16H306`).join(''), 5)
  + '<path class="wall" d="M318 133h13v25h-13zM318 202h13v186h-13z"/>'
  + use('robot', 'bot', 160, 77.5, 4) + '<rect class="hit h1" x="339" y="172" width="16" height="16"/>'
  + [240, 300, 360].map((y, i) => `<rect class="hit h${i + 2}" x="302" y="${y - 8}" width="16" height="16"/>`).join(''));

/* ---------- farmout: one lead, three workers, one reviewed change ---------- */
export function farmDesktop() {
  const lanes = [182, 244, 306], at = (k: number) => 174 + 8 * k;
  return svg('d ln', '700 0 740 440',
    line('M699 182H848', 'rt') + line('M1236 182H1320a44 44 0 0 1 44 44V441', 'dn late')
    + lanes.map((y, k) => strand(`M846 ${at(k)}C880 ${at(k)} 878 ${y} 912 ${y}H1170C1204 ${y} 1202 ${at(k)} 1238 ${at(k)}`, 8, 'f')).join('')
    + use('lead', 'boss', 772, 98, 6)
    + lanes.map((y, k) => use('robot', `w w${k + 1}`, 924 + 74 * k, y - 49, 5) + `<rect class="job" x="${986 + 74 * k}" y="${y - 24}" width="20" height="20"/>`).join('')
    + '<path class="ok" d="M1212 158h128v48h-128z"/><text class="okt" x="1276" y="189">Reviewed</text>');
}
export function farmPhone() {
  const lanes = [106, 166, 226], at = (k: number) => n(161.7 + 4.3 * k);
  return svg('p ln', '0 0 390 550',
    line('M363.5-1V16a28 28 0 0 1-28 28H54.5a28 28 0 0 0-28 28V138a28 28 0 0 0 28 28H106', 'dn') + line('M328 166h7.5a28 28 0 0 1 28 28V551', 'dn late')
    + lanes.map((y, k) => strand(`M104 ${at(k)}C124 ${at(k)} 122 ${y} 142 ${y}H290C310 ${y} 308 ${at(k)} 330 ${at(k)}`, 4.4, 'f')).join('')
    + use('lead', 'boss', 50, 111.5, 4)
    + lanes.map((y, k) => use('robot', `w w${k + 1}`, 146 + 38 * k, y - 38, 4) + `<rect class="job" x="${193 + 38 * k}" y="${y - 14}" width="12" height="12"/>`).join('')
    + '<path class="ok" d="M268 248h102v36h-102z"/><text class="okt" x="319" y="272">Reviewed</text>');
}

/* ---------- the planner room: one recorded run, turned so it goes the way the line goes ---------- */
type Point = number[];
const S = 40;
const pt = ([x, y]: Point): [number, number] => [n(-y * S), n(-x * S)];
const poly = (pts: Point[]) => 'M' + pts.map((q) => pt(q).join(' ')).join('L');
const reached = race.paths.filter((r) => r.outcome === 'reached');
const lost = race.paths.filter((r) => r.outcome !== 'reached');
export const planners = { all: race.paths.length, reached: reached.length };
type Obstacle = { type: string; x0?: number; y0?: number; x1?: number; y1?: number; cx?: number; cy?: number; hx?: number; hy?: number };
const things = race.world.obstacles as Obstacle[];
const walls = things.filter((o) => o.type === 'wall').map((o) => `M${pt([o.x0!, o.y0!]).join(' ')}L${pt([o.x1!, o.y1!]).join(' ')}`).join('');
const boxes = things.filter((o) => o.type === 'box').map((o) => {
  const [x, y] = pt([o.cx! + o.hx!, o.cy! + o.hy!]), w = n(2 * o.hy! * S);
  return `M${x} ${y}h${w}v${n(2 * o.hx! * S)}h-${w}z`;
}).join('');
export const roomDefs = `<svg width="0" height="0" class="sr" aria-hidden="true"><defs><path id="walls" d="${walls}"/><path id="boxes" d="${boxes}"/>`
  + `<path id="rok" d="${reached.map((r) => poly(r.pts)).join('')}"/><path id="rno" d="${lost.map((r) => poly(r.pts)).join('')}"/>`
  + `<path id="xno" d="${lost.map((r) => { const [x, y] = pt(r.pts.at(-1)!); return `M${n(x - 7)} ${n(y - 7)}l14 14m0-14l-14 14`; }).join('')}"/></defs></svg>`;
const [bx, by] = pt(race.world.b);
const room = (tf: string) => `<g transform="${tf}"><use href="#boxes" class="desk"/><use href="#walls" class="walls"/>`
  + '<g class="runs"><use href="#rno" class="ghost"/><use href="#rok" class="ghost"/></g><g class="res"><use href="#rno" class="rno"/><use href="#rok" class="rok"/><use href="#xno" class="xno"/></g>'
  + `<circle class="goal" r="17"/><circle class="goal" cx="${bx}" cy="${by}" r="17"/></g>`;
const dot = (x: number, y: number, t: string) => `<text class="ab" x="${n(x)}" y="${n(y)}">${t}</text>`;
export const arenaDesktop = () => svg('d ln', '0 0 1440 408',
  line('M1364-1V84a44 44 0 0 1-44 44H1236', 'dn') + line(`M${n(1236 + bx)} ${n(128 + by)}H120a44 44 0 0 0-44 44V409`, 'lt late')
  + room('translate(1236 128)') + dot(1236, 135, 'A') + dot(1236 + bx, 135 + by, 'B'));
export function arenaPhone() {
  const k = 26 / S, ax = 106, ay = 168, x = ax + by * k, y = ay - bx * k;
  return svg('p ln', '0 0 390 552',
    line(`M363.5-1V68a28 28 0 0 1-28 28H${ax + 28}`, 'lt') + line(`M${ax + 29} 96h-1a28 28 0 0 0-28 28V${ay}`, 'dn')
    + line(`M${n(x)} ${n(y)}V446a28 28 0 0 1-28 28H54.5a28 28 0 0 0-28 28V553`, 'dn late')
    + room(`translate(${ax} ${ay}) scale(${k.toFixed(4)}) rotate(-90)`) + dot(ax, ay + 5, 'A') + dot(x, y + 5, 'B'));
}
