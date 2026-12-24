import { comfort } from '../fx/comfort.js';
import { clamp } from '../shared/constants.js';

// Cut corners, high waist and open counters keep the figures legible at speed.
// Paths are 40 units tall. The narrow 1 leaves space for three-digit ultimates.
const digits = [
  'M10 0H19Q28 0 28 9V30L19 40H9Q0 40 0 31V10ZM14 8L10 12V30Q10 32 12 32H14L18 28V10Q18 8 16 8Z',
  'M0 8L10 0H18V36L20 40H4L7 36V13L0 17Z',
  'M0 7L8 0H20Q28 0 28 8V15L23 21L10 30V32H24L28 29V40H0V28L6 22L18 14V9H10V12L0 16Z',
  'M0 0H28V9L19 17Q28 17 28 25V32L20 40H8L0 34V27L10 29V32H17V24H7V19L17 9H4L0 12Z',
  'M10 0H21L9 23H17V14L26 7V23H31L29 31H26V40H16V31H0V23Z',
  'M1 0H28L25 9H10V15H21L28 21V32L20 40H7L0 34V27L10 29V32H17V23H1Z',
  'M10 0H27L23 9H14L10 13V17L15 14H21L28 20V32L20 40H8L0 33V10ZM10 24V32H18V22H13Z',
  'M0 0H28V9L17 31L16 40H4L7 29L18 9H7L0 14Z',
  'M8 0H21L28 6V15L23 19L28 23V33L20 40H7L0 34V24L5 20L0 16V7ZM10 8V15L14 17L18 14V8ZM10 26V32H18V25L14 23Z',
  'M9 0H20L28 7V30L18 40H1L5 31H14L18 27V23L13 26H7L0 20V8ZM10 8V18H15L18 16V8Z'
];

const steel = { ink:'#101528', edge:'#506284', top:'#ffffff', mid:'#fffef4', base:'#bedaff', spark:'#bbfaff' };
const gold  = { ink:'#301526', edge:'#a13909', top:'#fffde0', mid:'#ffe033', base:'#ff890b', spark:'#ffe344' };
const ice   = { ink:'#0e1537', edge:'#1551b1', top:'#efffff', mid:'#62ffff', base:'#21adff', spark:'#69ffff' };
const fire  = { ink:'#300d22', edge:'#a70b2b', top:'#fff0a4', mid:'#ff7940', base:'#ff203d', spark:'#ffb627' };
const out = t => 1 - (1 - Math.min(1, t)) ** 3;

// Crossfade back to the archer's ordinary world-space name and HP sprite.
export const hitTagAlpha = age => clamp((2.15 - age) * 4, 0, 1);

// Build the compound silhouette once per hit, including the tapered minus.
function figures(text) {
  const path = new Path2D('M0 18L21 16L19 24H3L6 21Z');
  let x = 24;
  for (const n of text) {
    path.addPath(new Path2D(digits[n]), new DOMMatrix().translate(x, 0));
    x += n === '1' ? 21 : n === '4' ? 34 : 31;
  }
  return { path, width:x - 3 };
}

function face(g, { path, width }, c, shine) {
  g.save();
  g.translate(-width / 2, -20);
  g.lineJoin = 'round';
  // Dark silhouette, coloured side wall, then the bevel on the front face.
  g.strokeStyle = c.ink; g.lineWidth = 8;
  g.translate(0, 4); g.stroke(path); g.fillStyle = c.ink; g.fill(path, 'evenodd');
  g.translate(0, -4); g.stroke(path);
  g.translate(0, 3); g.strokeStyle = c.edge; g.lineWidth = 3; g.stroke(path);
  g.translate(0, -3);
  const fill = g.createLinearGradient(0, 0, 3, 40);
  fill.addColorStop(0, c.top); fill.addColorStop(.46, c.mid); fill.addColorStop(1, c.base);
  g.fillStyle = fill; g.fill(path, 'evenodd');
  g.clip(path, 'evenodd');
  g.translate(0, 1.1); g.strokeStyle = '#ffffffbb'; g.lineWidth = 1.6; g.stroke(path);
  if (shine > 0 && shine < 1) {
    const x = -20 + (width + 55) * shine;
    g.fillStyle = '#ffffff99';
    g.beginPath(); g.moveTo(x, -2); g.lineTo(x + 15, -2); g.lineTo(x - 11, 42); g.lineTo(x - 26, 42); g.fill();
  }
  g.restore();
}

// Short, tapered splinters. They clear the screen before the number settles.
function sparks(g, half, c, t, big) {
  if (t >= 1) return;
  const travel = out(t), tail = (1 - t) ** 2;
  g.save();
  g.globalAlpha *= 1 - t * t;
  for (let i = 0; i < (big ? 10 : 5); i++) {
    const a = .27 + i * 2.4, x = Math.cos(a), y = Math.sin(a);
    const r = (i % 3 === 0 ? 30 : 17) * travel;
    const len = (i % 2 ? 24 : 43) * tail + 2;
    g.save(); g.translate(x * (half + r), y * (24 + r)); g.rotate(a);
    g.beginPath(); g.moveTo(-6, 0); g.lineTo(0, -2.8); g.lineTo(len, 0); g.lineTo(0, 1.5); g.closePath();
    g.strokeStyle = c.edge; g.lineWidth = 1.7; g.stroke();
    g.fillStyle = i % 2 ? c.spark : '#fffef2'; g.fill(); g.restore();
  }
  g.restore();
}

function caption(g, p, c) {
  // Keep the multiplier above the whole value. The damage already includes it.
  const label = 'HEADSHOT';
  g.font = '800 17px ImpactFigures, sans-serif';
  g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = c.ink;
  if (p.head) {
    const x = p.critical ? -13 : 0;
    g.strokeText(label, x, -26); g.fillStyle = '#fff0a2'; g.fillText(label, x, -26);
  }
  if (p.critical) {
    const x = p.head ? g.measureText(label).width / 2 + 3 : 0;
    g.font = '800 20px ImpactFigures, sans-serif';
    g.strokeText('2×', x, -26); g.fillStyle = '#89ffff'; g.fillText('2×', x, -26);
  }
}

export function paintDamage(g, p, x, y, view, previous) {
  const still = comfort.reduced, t = p.t, big = p.head || p.critical || p.kill;
  const c = p.kill ? fire : p.head ? gold : p.critical ? ice : steel;
  const unit = clamp(Math.min(view.h / 810, view.w / 500), .76, 1.4);
  const size = unit * (p.kill ? 1.17 : big ? 1.04 : .83);
  p.figures ??= figures(p.text);
  const half = p.figures.width / 2;
  // Choose a flank once. Quick follow-ups fan out on opposite sides.
  if (!p.side) {
    const room = (82 + half * 2) * unit;
    const close = previous && Math.abs(previous.screenX - x) < 100 * unit;
    p.side = x + room > view.w ? -1 : x < room ? 1 : close ? -previous.side : 1;
  }
  p.screenX = x;
  const kick = still ? 1 : out(t / .115);
  const drift = still ? .4 : t / p.life;
  const fade = clamp((1 - t / p.life) / .29, 0, 1);
  const pop = still ? 1 : t < .065 ? .63 + .57 * out(t / .065)
    : 1 + .20 * (1 - out((t - .065) / .16)) - .23 * (1 - fade) ** 2;
  const scale = size * pop;
  const dx = (29 + 29 * kick + 11 * drift) * unit + half * size * (.68 + .32 * kick);
  const dy = (8 + (big ? 32 : 25) * kick + 40 * drift - 14 * drift * drift) * unit;
  const margin = (half + 10) * scale;
  const sx = clamp(x + p.side * dx, margin, view.w - margin);
  const sy = clamp(y - dy, 54 + (p.head || p.critical ? 49 : 30) * scale, view.h - 34 * scale);
  g.save();
  g.globalAlpha = fade * fade * (3 - 2 * fade);
  g.translate(sx, sy);
  g.rotate(-.085 - (1 - kick) * .13);
  g.scale(scale, scale);
  if (!still) sparks(g, half, c, t / (big ? .32 : .23), big);
  g.transform(1, 0, -.19, 1, 0, 0);
  face(g, p.figures, c, still ? 0 : (t - .055) / .25);
  if (p.head || p.critical) caption(g, p, c);
  g.restore();
}
