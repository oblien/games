// The emblems on flags, drawn once into a small texture: ram (Upper Village), goat (Lower Village), crow (straw army).
// Red channel = thread colour, green channel = dark lines inside. One cell is 256 px, the fourth cell is empty.
import { CanvasTexture } from 'three';

const RAM = (p) => {
  // curled horns, broad forehead, long nose
  for (const s of [-1, 1]) {
    p('t', `M${s * 14} -62C${s * 50} -104 ${s * 112} -74 ${s * 108} -14C${s * 105} 36 ${s * 52} 48 ${s * 46} 10C${s * 42} -16 ${s * 74} -22 ${s * 76} -4C${s * 62} -12 ${s * 58} 8 ${s * 68} 12C${s * 90} 12 ${s * 92} -34 ${s * 62} -44C${s * 42} -50 ${s * 34} -36 ${s * 30} -22Z`);
    p('t', `M${s * 34} -14L${s * 62} 30L${s * 30} 16Z`);
  }
  p('t', 'M-38 -56C-22 -74 22 -74 38 -56C46 -20 34 8 26 44C22 84 14 100 0 104C-14 100 -22 84 -26 44C-34 8 -46 -20 -38 -56Z');
  for (const s of [-1, 1]) {
    p('d', `M${s * 28} -18L${s * 10} -8L${s * 24} -2Z`);
    p('d', `M${s * 12} 76L${s * 3} 82L${s * 11} 88Z`);
    p('d', `M${s * 104} -10L${s * 90} -6L${s * 100} -26Z`);
  }
  p('d', 'M-3 -52L3 -52L2 -14L-2 -14Z');
};
const GOAT = (p) => {
  // tall horns, drooping ears, beard
  for (const s of [-1, 1]) {
    p('t', `M${s * 8} -48C${s * 14} -92 ${s * 40} -116 ${s * 78} -120C${s * 54} -98 ${s * 42} -78 ${s * 36} -42Z`);
    p('t', `M${s * 32} -30C${s * 62} -34 ${s * 86} -14 ${s * 96} 12C${s * 70} 10 ${s * 46} 4 ${s * 30} -8Z`);
  }
  p('t', 'M-34 -50C-18 -62 18 -62 34 -50C40 -16 26 14 20 46C18 60 12 66 0 68C-12 66 -18 60 -20 46C-26 14 -40 -16 -34 -50Z');
  p('t', 'M-15 60C-8 72 8 72 15 60C16 88 6 104 -2 122C-8 104 -16 84 -15 60Z');
  for (const s of [-1, 1]) {
    p('d', `M${s * 26} -20L${s * 8} -10L${s * 22} -4Z`);
    p('d', `M${s * 9} 46L${s * 2} 51L${s * 8} 56Z`);
    p('d', `M${s * 46} -100L${s * 40} -88L${s * 50} -94Z`);
    p('d', `M${s * 32} -84L${s * 24} -70L${s * 36} -76Z`);
  }
};
const CROW = (p) => {
  p('t', 'M-104 -28L-64 -50C-52 -76 -14 -78 2 -52C40 -40 74 0 112 58L74 50L82 78L40 56C16 70 -22 62 -40 34C-54 12 -56 -10 -66 -24Z');
  p('t', 'M-6 58L-14 104L-32 110L-6 110L2 62Z');
  p('t', 'M22 56L20 102L4 110L32 108L32 58Z');
  p('d', 'M-104 -28L-64 -46L-66 -26Z');
  p('d', 'M-40 -56L-28 -54L-32 -44L-42 -46Z');
  p('d', 'M-6 -14C24 -8 50 14 72 42C40 34 10 22 -6 -14Z');
};
export function drawCrests() {
  const paper = document.createElement('canvas');
  paper.width = 1024;
  paper.height = 256;
  const c = paper.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, 1024, 256);
  [RAM, GOAT, CROW].forEach((draw, i) => {
    c.save();
    c.translate(128 + i * 256, 128);
    c.beginPath();
    c.rect(-127, -127, 254, 254);
    c.clip();
    draw((kind, path) => {
      c.fillStyle = kind === 't' ? '#f00' : '#0f0';
      c.fill(new Path2D(path));
    });
    c.restore();
  });
  const t = new CanvasTexture(paper);
  t.flipY = false;
  t.anisotropy = 2;
  return t;
}
/** The same emblems for flat pictures: draw(ctx, x, y, size, which) which: 0 ram, 1 goat, 2 crow */
export function stamp(c, x, y, size, which, thread = '#fff0c8', dark = '#5a1712') {
  c.save();
  c.translate(x, y);
  c.scale(size / 256, size / 256);
  [RAM, GOAT, CROW][which]((kind, path) => {
    c.fillStyle = kind === 't' ? thread : dark;
    c.fill(new Path2D(path));
  });
  c.restore();
}
