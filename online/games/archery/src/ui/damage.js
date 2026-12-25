// The slanted impact figures of the original (src/war/damage.js there): painted once per number on a small canvas, moved by CSS.
import { h, pool } from './dom.js';

// Cut corners, high waist and open counters keep the figures legible at speed. 40 units tall.
const DIGITS = [
  'M10 0H19Q28 0 28 9V30L19 40H9Q0 40 0 31V10ZM14 8L10 12V30Q10 32 12 32H14L18 28V10Q18 8 16 8Z', 'M0 8L10 0H18V36L20 40H4L7 36V13L0 17Z', 'M0 7L8 0H20Q28 0 28 8V15L23 21L10 30V32H24L28 29V40H0V28L6 22L18 14V9H10V12L0 16Z',
  'M0 0H28V9L19 17Q28 17 28 25V32L20 40H8L0 34V27L10 29V32H17V24H7V19L17 9H4L0 12Z', 'M10 0H21L9 23H17V14L26 7V23H31L29 31H26V40H16V31H0V23Z', 'M1 0H28L25 9H10V15H21L28 21V32L20 40H7L0 34V27L10 29V32H17V23H1Z',
  'M10 0H27L23 9H14L10 13V17L15 14H21L28 20V32L20 40H8L0 33V10ZM10 24V32H18V22H13Z', 'M0 0H28V9L17 31L16 40H4L7 29L18 9H7L0 14Z', 'M8 0H21L28 6V15L23 19L28 23V33L20 40H7L0 34V24L5 20L0 16V7ZM10 8V15L14 17L18 14V8ZM10 26V32H18V25L14 23Z',
  'M9 0H20L28 7V30L18 40H1L5 31H14L18 27V23L13 26H7L0 20V8ZM10 8V18H15L18 16V8Z',
];
const TONES = {
  steel: { ink: '#101528', edge: '#506284', top: '#ffffff', mid: '#fffef4', base: '#bedaff', spark: '#bbfaff' },
  gold: { ink: '#301526', edge: '#a13909', top: '#fffde0', mid: '#ffe033', base: '#ff890b', spark: '#ffe344' },
  ice: { ink: '#0e1537', edge: '#1551b1', top: '#efffff', mid: '#62ffff', base: '#21adff', spark: '#69ffff' },
  fire: { ink: '#300d22', edge: '#a70b2b', top: '#fff0a4', mid: '#ff7940', base: '#ff203d', spark: '#ffb627' },
};
const W = 190, H = 96;

function figures(text) {
  const path = new Path2D('M0 18L21 16L19 24H3L6 21Z');
  let x = 24;
  for (const n of text) {
    path.addPath(new Path2D(DIGITS[n]), new DOMMatrix().translate(x, 0));
    x += n === '1' ? 21 : n === '4' ? 34 : 31;
  }
  return { path, width: x - 3 };
}
function paint(canvas, amount, tone, caption, ratio) {
  const c = TONES[tone], g = canvas.getContext('2d');
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, W, H);
  const { path, width } = figures(String(amount));
  g.translate(W / 2, H / 2 + 14);
  g.transform(1, 0, -0.19, 1, 0, 0);
  g.save();
  g.translate(-width / 2, -20);
  g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = c.ink;
  g.lineWidth = 8;
  g.translate(0, 4), g.stroke(path), g.fill(path, 'evenodd');
  g.translate(0, -4), g.stroke(path);
  g.translate(0, 3), (g.strokeStyle = c.edge), (g.lineWidth = 3), g.stroke(path);
  g.translate(0, -3);
  const fill = g.createLinearGradient(0, 0, 3, 40);
  fill.addColorStop(0, c.top), fill.addColorStop(0.46, c.mid), fill.addColorStop(1, c.base);
  g.fillStyle = fill;
  g.fill(path, 'evenodd');
  g.clip(path, 'evenodd');
  g.translate(0, 1.1), (g.strokeStyle = '#ffffffbb'), (g.lineWidth = 1.6), g.stroke(path);
  g.restore();
  if (!caption) return;
  g.font = '800 17px ImpactFigures, "Arial Narrow", sans-serif';
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = 4.5;
  g.strokeStyle = c.ink;
  g.strokeText(caption, 0, -26);
  g.fillStyle = tone === 'fire' ? '#ffd9a0' : '#fff0a2';
  g.fillText(caption, 0, -26);
}

/** Numbers that jump out of the target. Position in CSS pixels of the layer. */
export function createDamage(layer, { still = false } = {}) {
  const numbers = pool(12, () => {
    const canvas = h('canvas', { width: W, height: H }), node = h('div.ar-dmg', { hidden: true }, h('i'), canvas);
    node.addEventListener('animationend', (e) => { if (e.target === canvas) node.hidden = true; });
    layer.append(node);
    return { node, canvas };
  });
  let side = 1, lastX = 0, lastAt = 0;
  return {
    /** @param {{amount:number, x:number, y:number, head?:boolean, kill?:boolean, ice?:boolean, width:number}} o */
    show({ amount, x, y, head, kill, ice, width }) {
      const n = Math.round(amount), now = performance.now();
      if (!(n > 0)) return;
      const { node, canvas } = numbers.next(), tone = kill ? 'fire' : head ? 'gold' : ice ? 'ice' : 'steel';
      paint(canvas, n, tone, head ? 'HEADSHOT' : '', Math.min(2, devicePixelRatio || 1));
      // Quick follow-ups fan out on opposite sides, and never leave the screen.
      if (now - lastAt < 700 && Math.abs(lastX - x) < 100) side = -side;
      if (x > width - 130) side = -1;
      if (x < 130) side = 1;
      (lastX = x), (lastAt = now);
      node.hidden = false;
      node.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--s:${side};--k:${kill ? 1.12 : head ? 1 : 0.8};--c:${TONES[tone].spark}`;
      node.className = 'ar-dmg' + (still ? ' still' : '');
      void node.offsetWidth;
      node.classList.add('go');
    },
  };
}
