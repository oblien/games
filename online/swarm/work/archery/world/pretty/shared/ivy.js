import T from './three.js';
import {
  canvasTex,
  makeRng
} from './textures.js';

// The same lobed blade appears on the near, folded shoots and the distant
// wall textures. The petiole meets the blade at (64,16) in a 128px tile.
const blades = [];

function blade(tone) {
  if (blades[tone]) return blades[tone];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const [root, face, tip] = [
    ['#4f754e', '#285244', '#183d38'],
    ['#759647', '#437148', '#235646'],
    ['#92ab51', '#618742', '#396440'],
    ['#aabd5d', '#789a43', '#496f3e'],
    ['#cdd37d', '#99b354', '#628240'],
  ][tone];
  const fill = g.createLinearGradient(32, 4, 80, 114);
  fill.addColorStop(0, root);
  fill.addColorStop(.48, face);
  fill.addColorStop(1, tip);
  const shape = new Path2D(`M64 16 Q49 3 23 12 Q32 24 27 35 Q21 49 5 53
    Q28 71 43 65 Q42 88 62 119 Q87 92 84 62 Q105 68 123 46
    Q88 39 104 8 Q79 6 64 16Z`);
  g.save();
  g.shadowColor = 'rgba(13,33,28,.4)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 5;
  g.fillStyle = fill;
  g.fill(shape);
  g.restore();
  g.clip(shape);
  // Lit fold, warm rim and the five veins radiating from the stem.
  g.fillStyle = 'rgba(245,244,174,.17)';
  g.fill(new Path2D('M64 16 Q58 63 62 119 L0 121 L0 0 L64 0Z'));
  g.strokeStyle = 'rgba(238,241,153,.33)';
  g.lineWidth = 3;
  g.stroke(shape);
  g.strokeStyle = 'rgba(248,245,182,.49)';
  g.lineWidth = 1.7;
  g.stroke(new Path2D(`M30 15 Q50 16 64 16 Q82 14 99 12
    M13 54 Q49 49 64 16 Q80 48 116 48 M64 16 Q59 60 62 106`));
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(211,231,146,.34)';
  g.stroke(new Path2D('M43 57 L62 39 L85 56 M47 79 L61 61 L78 77'));
  blades[tone] = c;
  return c;
}

let leafMap;
export function ivyLeafMap() {
  if (!leafMap) {
    leafMap = new T.CanvasTexture(blade(3));
    leafMap.colorSpace = T.SRGBColorSpace;
  }
  return leafMap;
}

// Paint a whole, tapered plant per wall panel. Draw the back shoots in
// cooler greens first so a light spray stands out against its neighbours.
export function ivyPatch(hanging) {
  const rng = makeRng(hanging ? 97 : 83);
  const width = hanging ? 360 : 256;
  const t = canvasTex(512, (g, n) => {
    g.scale(n / width, 1);
    g.lineCap = 'round';
    const lengths = hanging ?
      [.22, .56, .4, .85, .58, .94, .27, .63, .42, .22, .34, .45, .28, .19] :
      [.32, .57, .76, .43, .39, .93, .64, .47, .25, .54, .39, .41];
    lengths.forEach((length, i) => {
      const lane = i < 10 ? i : 1.6 + (i - 10) * 1.75;
      const origin = width * (.16 + .68 * lane / 9);
      const bend = (rng() - .5) * 37,
        phase = rng() * 6.28;
      const end = length * n,
        count = Math.ceil(end / (hanging ? 10 : 13));
      const points = [];
      for (let j = 0; j <= count; j++) {
        const f = j / count,
          y = f * end;
        const x = origin + bend * f + 14 * Math.sin(phase + y * .032) + 5 * Math.sin(y * .065);
        points.push([Math.min(width - 39, Math.max(39, x)), hanging ? y : n - y]);
      }
      g.strokeStyle = i % 2 ? '#686132' : '#474d30';
      g.lineWidth = 2.7;
      g.beginPath();
      g.moveTo(...points[0]);
      for (const p of points) g.lineTo(...p);
      g.stroke();
      // Tuck each blade under the next. Leave some stem visible at the tips.
      for (let j = hanging ? count : 0; j >= 0 && j <= count; j += hanging ? -1 : 1) {
        const [x, y] = points[j], f = j / count;
        const size = (31 + 14 * rng()) * (1 - .46 * f * f);
        const side = j % 2 ? 1 : -1;
        const angle = side * (.28 + .91 * rng()) * (hanging ? 1 : 1.65);
        const value = rng() * 2.4 + (i < 5 ? 0 : 1) + (hanging ? 1 - f : f);
        g.save();
        g.translate(x, y);
        g.rotate(angle);
        g.scale(.74 + .32 * rng(), 1);
        g.drawImage(blade(Math.floor(value)), -.5 * size, -.125 * size, size, size);
        g.restore();
      }
    });
  });
  t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  return t;
}