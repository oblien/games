// Twelve faces, the glowing eyes and the ten colour symbols as vector shapes. One source for the texture on the head, for the portraits and for the tests.
// A tile is 256 x 256: middle of the face at 128, 128, y down, 206 units are one metre of skin. Eyes are a layer of their own, so they can look around and blink. Owner: actors.
import { FACES, COLORS } from '../data/looks.js';

/** @typedef {{d:string, fill?:string, line?:string, w?:number, a?:number}} Op one path: fill colour, line colour, line width, opacity */

export const TILE = 256, GRID = 6;
const INK = '#0b1436', WHITE = '#ffffff', MOUTH = '#7d1631', TONGUE = '#ff7d8a', BLUSH = '#ff4f78', WATER = '#8fe6ff';
const EX = 57, EY = 116; // distance of the eyes from the middle, height of the eyes
const n = (v) => Math.round(v * 10) / 10;

const oval = (x, y, rx, ry = rx) => `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 1 ${n(x + rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 1 ${n(x - rx)} ${n(y)}Z`;
const fill = (d, color, a = 1) => ({ d, fill: color, a });
const line = (d, w = 8, color = INK) => ({ d, line: color, w });
const drop = (x, y, s) => `M${n(x)} ${n(y - s * 1.5)}C${n(x + s * 0.4)} ${n(y - s * 0.7)} ${n(x + s)} ${n(y - s * 0.2)} ${n(x + s)} ${n(y + s * 0.35)}A${n(s)} ${n(s)} 0 1 1 ${n(x - s)} ${n(y + s * 0.35)}C${n(x - s)} ${n(y - s * 0.2)} ${n(x - s * 0.4)} ${n(y - s * 0.7)} ${n(x)} ${n(y - s * 1.5)}Z`;
/** For the left and the right eye: f(x of the eye, -1 left or 1 right on the picture). */
const pair = (f) => [...f(128 - EX, -1), ...f(128 + EX, 1)];

/** The big glossy eye of the key art. */
const eye = (x, y = EY, rx = 21, ry = 33) => [
  fill(oval(x, y, rx, ry), INK),
  fill(oval(x + rx * 0.05, y + ry * 0.5, rx * 0.62, ry * 0.36), '#31479a', 0.85),
  fill(oval(x - rx * 0.26, y - ry * 0.4, rx * 0.44, ry * 0.36), WHITE),
  fill(oval(x + rx * 0.36, y + ry * 0.34, rx * 0.2, ry * 0.15), WHITE, 0.95),
];
/** White around a small pupil: fear and surprise. */
const wide = (x, y, r, pupil) => [fill(oval(x, y, r, r * 1.12), INK), fill(oval(x, y, r - 5.5, r * 1.12 - 5.5), WHITE), fill(oval(x, y + 2, pupil, pupil * 1.15), INK), fill(oval(x - pupil * 0.3, y - pupil * 0.4, pupil * 0.36), WHITE)];
/** Eye with a heavy lid: everything above the line y is skin. */
const half = (x, m, cut, tilt = 0, look = 0) => {
  const a = cut + tilt * m, b = cut - tilt * m, l = x - 23, r = x + 23;
  return [
    fill(`M${l + 2} ${n(a)}L${r - 2} ${n(b)}C${r} ${EY + 24} ${x + 13} ${EY + 33} ${x} ${EY + 33}C${x - 13} ${EY + 33} ${l} ${EY + 24} ${l + 2} ${n(a)}Z`, INK),
    fill(oval(x + look, EY + 9, 7, 6.5), WHITE), fill(oval(x + look + 8, EY + 21, 3.4), WHITE, 0.9),
    line(`M${l - 6} ${n(a - 1)}L${r + 6} ${n(b - 1)}`, 9),
  ];
};
const blush = (a = 0.42, y = 152, x = 84) => [fill(oval(128 - x, y, 19, 11.5), BLUSH, a), fill(oval(128 + x, y, 19, 11.5), BLUSH, a)];
/** Brow: inner end and outer end above the eye. */
const brows = (inner, outer, w = 8, from = 15, to = 24) => pair((x, m) => [line(`M${x - m * from} ${inner}Q${x + m * 3} ${Math.min(inner, outer) - 6} ${x + m * to} ${outer}`, w)]);
const sweat = (x, y, s = 10) => [fill(drop(x, y, s + 3), INK), fill(drop(x, y, s), WATER), fill(oval(x - s * 0.3, y + s * 0.2, s * 0.25, s * 0.4), WHITE)];

/** eyes: moves and blinks. face: brows, mouth, cheeks, tears. shut: these eyes never blink. still: they do not look around. */
const ART = {
  neutral: { eyes: pair((x) => eye(x)), face: [...blush(), line('M104 163Q128 183 152 163', 8.5)] },
  happy: {
    eyes: pair((x) => eye(x, EY - 1, 22, 34)),
    face: [...blush(0.55), ...brows(70, 74, 7), fill('M96 156Q128 164 160 156Q160 201 128 202Q96 201 96 156Z', INK), fill('M103 163Q128 169 153 163Q151 194 128 195Q105 194 103 163Z', MOUTH), fill('M111 185Q128 171 145 185Q138 195 128 195Q118 195 111 185Z', TONGUE)],
  },
  laughing: {
    shut: true, eyes: pair((x) => [line(`M${x - 24} ${EY + 14}Q${x} ${EY - 34} ${x + 24} ${EY + 14}`, 12)]),
    face: [...blush(0.6), fill('M78 146Q128 160 178 146Q182 222 128 224Q74 222 78 146Z', INK), fill('M87 155Q128 167 169 155Q170 213 128 215Q86 213 87 155Z', MOUTH), fill('M91 157Q128 168 165 157L163 168Q128 178 93 168Z', WHITE), fill('M101 200Q128 178 155 200Q145 215 128 215Q111 215 101 200Z', TONGUE), ...sweat(222, 104, 9), ...sweat(34, 104, 9)],
  },
  scared: {
    eyes: pair((x) => wide(x, EY - 3, 29, 12.5)),
    face: [...blush(0.3), ...brows(66, 84, 9, 22, 20), line('M88 176Q98 163 108 176T128 176T148 176T168 176', 9), ...sweat(215, 74, 13)],
  },
  screaming: {
    eyes: pair((x) => wide(x, EY - 10, 31, 8)),
    face: [...brows(52, 72, 9, 22, 22), fill('M128 138C166 138 176 172 172 202C169 236 150 244 128 244C106 244 87 236 84 202C80 172 90 138 128 138Z', INK), fill('M128 146C158 146 167 176 164 201C161 228 146 236 128 236C110 236 95 228 92 201C89 176 98 146 128 146Z', MOUTH), fill('M100 158Q128 141 156 158L152 167Q128 156 104 167Z', WHITE), fill('M99 216Q128 190 157 216Q148 236 128 236Q108 236 99 216Z', TONGUE), ...sweat(224, 60, 12)],
  },
  suspicious: {
    eyes: pair((x, m) => half(x, m, EY - 4, 3, 7)),
    face: [...blush(0.25), line(`M${128 - EX - 24} 88L${128 - EX + 24} 96`, 10), line(`M${128 + EX - 24} 82Q${128 + EX} 60 ${128 + EX + 24} 72`, 10), line('M106 176Q128 168 153 172', 9)],
  },
  shocked: {
    eyes: pair((x) => wide(x, EY - 6, 35, 7)),
    face: [...blush(0.3), ...brows(46, 50, 8, 18, 18), fill(oval(128, 182, 19, 24), INK), fill(oval(128, 183, 12, 17), MOUTH)],
  },
  sleepy: {
    shut: true, eyes: pair((x) => [line(`M${x - 23} ${EY + 4}Q${x} ${EY + 28} ${x + 23} ${EY + 4}`, 10), line(`M${x - 13} ${EY + 16}L${x - 17} ${EY + 25}M${x + 13} ${EY + 16}L${x + 17} ${EY + 25}`, 6)]),
    face: [...blush(0.45), fill(oval(128, 176, 15, 13), INK), fill(oval(128, 178, 8.5, 7), MOUTH), fill(drop(150, 194, 8), INK), fill(drop(150, 194, 5.4), WATER)],
  },
  crying: {
    shut: true, eyes: pair((x, m) => [line(`M${x - m * 21} ${EY - 10}L${x + m * 17} ${EY + 6}L${x - m * 21} ${EY + 20}`, 11)]),
    face: [
      ...pair((x, m) => [fill(`M${x - 15} ${EY + 16}Q${x - 18} 196 ${x + m * 6 - 22} 226Q${x + m * 6} 240 ${x + m * 6 + 22} 226Q${x + 18} 196 ${x + 15} ${EY + 16}Z`, INK), fill(`M${x - 9} ${EY + 18}Q${x - 11} 196 ${x + m * 6 - 14} 222Q${x + m * 6} 231 ${x + m * 6 + 14} 222Q${x + 11} 196 ${x + 9} ${EY + 18}Z`, WATER), line(`M${x} ${EY + 32}Q${x} 186 ${x + m * 4} 214`, 5, WHITE)]),
      ...brows(74, 92, 9, 20, 22), fill('M101 206Q97 164 128 163Q159 164 155 206Q142 194 128 200Q114 194 101 206Z', INK), fill('M108 194Q106 171 128 170Q150 171 148 194Q139 187 128 192Q117 187 108 194Z', MOUTH),
    ],
  },
  angry: {
    eyes: pair((x, m) => half(x, m, EY - 8, -13, 0)),
    face: [...blush(0.3), ...pair((x, m) => [line(`M${x - m * 26} ${EY - 7}L${x + m * 25} ${EY - 38}`, 14)]), fill('M94 190Q96 163 128 162Q160 163 162 190Q146 182 128 183Q110 182 94 190Z', INK), fill('M103 181Q106 170 128 169Q150 170 153 181Q140 176 128 177Q116 176 103 181Z', WHITE), line('M116 168L116 179M140 168L140 179M128 168L128 178', 3.5)],
  },
  smug: {
    eyes: pair((x, m) => half(x, m, EY - 2, -3, 9)),
    face: [...blush(0.5), line(`M${128 - EX - 24} 84Q${128 - EX} 72 ${128 - EX + 22} 84`, 9), line(`M${128 + EX - 24} 70Q${128 + EX} 48 ${128 + EX + 24} 66`, 9), line('M98 170Q132 188 162 156', 9), line('M156 148Q168 152 168 163', 7)],
  },
  dizzy: {
    shut: true, eyes: pair((x, m) => [fill(oval(x, EY, 29), WHITE), line(oval(x, EY, 29), 7), line(`M${x} ${EY}C${x + m * 7} ${EY - 7} ${x + m * 13} ${EY + 4} ${x + m * 4} ${EY + 10}C${x - m * 10} ${EY + 16} ${x - m * 18} ${EY + 1} ${x - m * 10} ${EY - 11}C${x} ${EY - 22} ${x + m * 20} ${EY - 15} ${x + m * 20} ${EY + 2}`, 6)]),
    face: [...blush(0.3), ...brows(70, 82, 8, 16, 22), fill('M88 172Q104 158 120 170T152 170Q168 164 170 174Q166 196 146 194Q132 188 120 194Q96 200 88 172Z', INK), fill('M97 174Q106 167 119 177T151 178Q160 173 162 177Q158 188 146 187Q132 181 118 187Q102 190 97 174Z', MOUTH), fill('M126 184Q142 176 154 184L156 206Q148 220 136 214Q126 206 126 184Z', INK), fill('M132 186Q142 181 149 187L150 204Q144 212 138 208Q132 202 132 186Z', TONGUE)],
  },
};
/** Eyes without a mask: two hot slits. Drawn bright, the shader turns them red. */
const GLOW = pair((x, m) => [
  fill(`M${x - m * 34} ${EY + 12}Q${x + m * 2} ${EY - 26} ${x + m * 40} ${EY - 36}Q${x + m * 34} ${EY + 20} ${x + m * 4} ${EY + 28}Q${x - m * 20} ${EY + 30} ${x - m * 34} ${EY + 12}Z`, '#ff1738'),
  fill(`M${x - m * 22} ${EY + 11}Q${x + m * 4} ${EY - 14} ${x + m * 31} ${EY - 23}Q${x + m * 26} ${EY + 13} ${x + m * 3} ${EY + 19}Q${x - m * 13} ${EY + 20} ${x - m * 22} ${EY + 11}Z`, '#ff6a4a'),
  fill(`M${x - m * 8} ${EY + 9}Q${x + m * 6} ${EY - 4} ${x + m * 20} ${EY - 9}Q${x + m * 17} ${EY + 8} ${x + m * 3} ${EY + 12}Z`, '#fff3c4'),
]);

const poly = (points) => 'M' + points.map((p) => p.map(n).join(' ')).join('L') + 'Z';
const star = (k, r, q) => poly([...Array(k * 2)].map((_, i) => [128 + Math.sin((i * Math.PI) / k) * (i % 2 ? q : r), 128 - Math.cos((i * Math.PI) / k) * (i % 2 ? q : r)]));
/** Symbols of COLORS, white on a dark plate. Also the vote pearls of the HUD may use them. */
const SIGNS = {
  heart: 'M128 214C40 150 44 66 92 62C112 60 124 74 128 88C132 74 144 60 164 62C212 66 216 150 128 214Z', drop: drop(128, 140, 62), star: star(5, 92, 42), moon: 'M160 44A88 88 0 1 0 208 172A74 74 0 1 1 160 44Z',
  flame: 'M132 34C150 78 196 100 194 154C192 196 164 220 128 220C92 220 64 196 64 158C64 130 78 114 92 100C94 118 102 126 110 128C104 92 112 58 132 34Z', leaf: 'M52 204C36 92 110 44 210 46C212 150 164 214 80 190L120 138L60 214Z',
  wave: 'M36 150C60 72 140 52 176 96C150 90 134 108 140 128C148 152 186 154 220 132C208 190 176 204 128 204C80 204 44 196 36 150Z', ring: 'M128 40A88 88 0 1 0 128 216A88 88 0 1 0 128 40ZM128 84A44 44 0 1 1 128 172A44 44 0 1 1 128 84Z',
  paw: `${oval(128, 164, 46, 38)}${oval(68, 116, 20, 26)}${oval(188, 116, 20, 26)}${oval(104, 72, 20, 27)}${oval(152, 72, 20, 27)}`, bolt: 'M150 32L62 144L118 144L98 224L194 104L136 104Z',
};

export const EYES = FACES.map((f) => ART[f].eyes), MOUTHS = FACES.map((f) => ART[f].face), SHUT = FACES.map((f) => !!ART[f].shut);
export { GLOW };
/** @returns {Op[]} symbol of a colour */
export const signOf = (color, tint = WHITE) => [{ d: SIGNS[COLORS[color].symbol], fill: tint, rule: 'evenodd' }];

/** Where things are in the atlas of GRID x GRID tiles, top left first: 12 eyes, 12 mouths, glow, 10 symbols. */
export const CELL = { eyes: 0, face: 12, glow: 24, sign: 25 };
/** @returns {Op[][]} one list per tile */
export const tiles = () => [...EYES, ...MOUTHS, GLOW, ...COLORS.map((_, i) => signOf(i))];

/** Draw a list of paths on a canvas. The caller has moved and scaled the pen, so that the tile is 256 wide. */
export function paint(pen, ops) {
  pen.lineCap = pen.lineJoin = 'round';
  for (const o of ops) {
    const path = new Path2D(o.d);
    pen.globalAlpha = o.a ?? 1;
    if (o.fill) (pen.fillStyle = o.fill), pen.fill(path, o.rule ?? 'nonzero');
    if (o.line) (pen.strokeStyle = o.line), (pen.lineWidth = o.w), pen.stroke(path);
  }
  pen.globalAlpha = 1;
}
/** @param {number} size pixels per tile */
export function drawAtlas(size) {
  const c = document.createElement('canvas'), pen = c.getContext('2d');
  c.width = c.height = size * GRID;
  for (const [i, ops] of tiles().entries()) {
    pen.setTransform(size / TILE, 0, 0, size / TILE, (i % GRID) * size, Math.floor(i / GRID) * size);
    paint(pen, ops);
  }
  return c;
}
/** The same as SVG text, for tests and previews in Node. */
export const svg = (ops) => ops.map((o) => `<path d="${o.d}" fill="${o.fill ?? 'none'}"${o.rule ? ` fill-rule="${o.rule}"` : ''} opacity="${o.a ?? 1}"${o.line ? ` stroke="${o.line}" stroke-width="${o.w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`).join('');
