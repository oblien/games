import * as T from 'three';
export function modelRoot(name) {
  const g = new T.Group();
  g.name = name;
  return g;
}
// Roof textures adapted from Inch Away by EKKOLearnAI, MIT.
export function canvasMap(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function paintedMap(draw) {
  let seed = 803;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const t = canvasMap(512, 512, (c) => draw(c, random));
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}

export function shingles(blue) {
  const map = paintedMap((c, rand) => {
    const colors = blue
      ? ['#29586b', '#347583', '#41668b', '#264868', '#328892']
      : ['#b1312a', '#d34c2d', '#ab3727', '#e05b38', '#a72924'];
    c.fillStyle = colors[0];
    c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 6; i++) {
        const color = colors[Math.floor(rand() * colors.length)];
        const w = 512 / 6,
          x = w * (i + (j % 2) * 0.5),
          y = j * 64;
        for (const left of [x, x - 512]) {
          c.save();
          c.translate(left, y);
          c.fillStyle = color;
          c.fillRect(0, 0, w, 64);
          const wash = c.createLinearGradient(0, 0, 0, 64);
          wash.addColorStop(0, '#250c29a6');
          wash.addColorStop(0.44, '#37143714');
          wash.addColorStop(0.9, '#ffd89228');
          wash.addColorStop(1, '#ffe6aa82');
          c.fillStyle = wash;
          c.fillRect(0, 0, w, 64);
          c.fillStyle = '#361a2b8c';
          c.fillRect(0, 0, 3, 64);
          c.beginPath();
          c.moveTo(0, 52);
          c.lineTo(10, 64);
          c.lineTo(-7, 64);
          c.closePath();
          c.fill();
          c.restore();
        }
      }
    }
    for (let i = 0; i < 4600; i++) {
      c.fillStyle = i % 2 ? '#ffdfb112' : '#29122a10';
      c.fillRect(rand() * 512, rand() * 512, rand() * 6, rand() * 19);
    }
  });
  return new T.MeshLambertMaterial({ map });
}
