import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { modelRoot } from './parts.js';
import { BayBatch } from './motor.js';

const ocean = 0x168f87,
  coral = 0xf46d3b,
  egg = 0xffefbf,
  honey = 0xffbf42;
const pine = 0x995630,
  oak = 0x603326,
  slate = 0x25424b;
const { sin, cos, PI } = Math;

function print(w, h, draw) {
  // Geometry-only tooling can instantiate the model without a browser.
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  draw(ctx);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

function bunting(b, x, y, side, color, size) {
  // A forked cloth tail. The lower and upper points come away from the pole
  // at slightly different angles, keeping the silhouettes clear in profile.
  b.grid(7, 4, (u, v) => {
    const t = u * (1 - 0.29 * (1 - abs(v * 2 - 1)));
    const ripple = sin(u * 7.7 + v * 0.54);
    b.vertex(
      color,
      x + side * size * t,
      y + size * (0.45 * (v - 0.5) + 0.086 * t * t - 0.05 * sin(t * 4)),
      size * 0.146 * ripple,
      0.91 + 0.14 * cos(u * 7.7 + v * 0.54),
    );
  });
  b.rod(egg, [x, y - size * 0.236, 0], [x, y + size * 0.245, 0], 0.052);
}
const abs = Math.abs;

function cloth() {
  const map = print(1536, 192, (c) => {
    c.fillStyle = '#153e44';
    c.fillRect(0, 0, 1536, 192);
    for (let i = 0; i < 64; i++)
      for (let j = 0; j < 8; j++) {
        c.fillStyle = (i + j) % 2 ? '#fff0c8' : '#203d40';
        c.fillRect(i * 24, j * 24, 24, 24);
      }
    const panel = (width, height, color) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(768 - width / 2, 96 - height / 2);
      c.lineTo(768 + width / 2, 96 - height / 2);
      c.lineTo(768 + width / 2 - 48, 96);
      c.lineTo(768 + width / 2, 96 + height / 2);
      c.lineTo(768 - width / 2, 96 + height / 2);
      c.lineTo(768 - width / 2 + 48, 96);
      c.closePath();
      c.fill();
    };
    panel(1190, 192, '#fc6842');
    panel(1140, 192, '#ffd56d');
    panel(1110, 184, '#086b69');
    c.strokeStyle = '#ffda91';
    c.lineWidth = 3;
    c.setLineDash([12, 8]);
    c.beginPath();
    c.moveTo(301, 16);
    c.lineTo(1235, 16);
    c.moveTo(301, 176);
    c.lineTo(1235, 176);
    c.stroke();
    c.font = '900 130px "Arial Black", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#183d41';
    c.fillText('CLOVER BAY', 768, 110, 825);
    c.fillStyle = '#fff4d0';
    c.fillText('CLOVER BAY', 768, 102, 825);
    for (const x of [315, 1221]) {
      c.fillStyle = '#ffc347';
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4,
          r = i % 2 ? 10 : 29;
        c.lineTo(x + r * cos(a), 96 + r * 1.35 * sin(a));
      }
      c.fill();
    }
    for (let i = 0; i < 1536; i += 3) {
      c.fillStyle = 'rgba(104,58,27,' + (0.065 + 0.054 * sin(i * 0.038)) + ')';
      c.fillRect(i, 0, 2, 192);
    }
  });
  // In free roam the arch can be approached from either direction. Fold
  // two readable faces into the same draw before shaping the canvas.
  const front = new T.PlaneGeometry(9.72, 1.214, 32, 1);
  const geo = mergeGeometries([front, front.clone().rotateY(PI)]);
  const xyz = geo.getAttribute('position');
  for (let i = 0; i < xyz.count; i++) {
    const x = xyz.getX(i);
    xyz.setY(i, xyz.getY(i) + 4.78 + 0.385 * (x / 4.86) ** 2);
    xyz.setZ(i, 0.085 * sin(x * 3.1) + 0.022 * cos(x * 8.15));
  }
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map }));
  mesh.name = '格纹帆布';
  return mesh;
}

const templates = new Map();
export function bayGate(finish) {
  const root = modelRoot('bay-gate', finish ? '终点拱门' : '路标旗');
  if (!templates.has(finish)) {
    const gate = new T.Group();
    const b = new BayBatch();
    for (const side of [-1, 1]) {
      const x = side * 5;
      const tall = finish ? 6.18 : 2.72;
      const r = finish ? 0.143 : 0.072;
      b.rod(pine, [x, -0.21, 0], [x, tall, 0], r, 8);
      b.box(oak, x, 0.105, 0, 0.49, 0.32, 0.49);
      b.box(pine, x, 0.31, 0, 0.38, 0.16, 0.38);
      b.box(honey, x, 0.389, 0, 0.389, 0.036, 0.389);
      for (const h of [0.48, 0.87, tall - 0.72, tall - 0.081]) {
        b.rod(h === 0.87 ? coral : egg, [x, h, 0], [x, h + 0.079, 0], r * 1.19, 8);
      }
      b.ball(honey, x, tall + 0.081, 0, r * 1.452, r * 1.66, r * 1.452, 8);
      bunting(b, x, tall - 0.31, side, ocean, finish ? 1.72 : 1.04);
      bunting(b, x, tall - (finish ? 1.06 : 0.871), side, coral, finish ? 1.34 : 0.86);
      if (finish) {
        for (const z of [-1, 1]) {
          b.box(oak, x, 0.132, z * 0.47, 0.39, 0.188, 0.66);
          b.rod(pine, [x, 0.242, z * 0.758], [x, 1.24, 0], 0.078);
          b.ball(honey, x, 0.287, z * 0.66, 0.106, 0.095, 0.089);
        }
        for (const y of [1.32, 3.8, 4.55, 5.75]) b.rod(oak, [x, y, 0], [x, y + 0.082, 0], 0.164, 8);
        b.rod(pine, [x, 3.41, 0], [x - side * 1.18, 5.61, 0], 0.086);
      }
    }
    if (finish) {
      const sag = (x) => 5.42 + 0.385 * (x / 4.86) ** 2;
      for (let i = 0; i < 18; i++) {
        const x = -4.95 + 0.55 * i;
        b.rod(oak, [x, sag(x), 0], [x + 0.55, sag(x + 0.55), 0], 0.047);
        const t = x + 0.275;
        b.grid(1, 1, (u, v) => {
          const xx = t + (u - 0.5) * 0.484 * (1 - v);
          b.vertex(
            [coral, honey, ocean, egg][i % 4],
            xx,
            sag(xx) - 1.22 - v * (i % 2 ? 0.42 : 0.335),
            0.074 * sin(t * 3.1) + v * 0.106,
            1 - 0.21 * v,
          );
        });
      }
      gate.add(cloth());
    }
    gate.add(b.build('木柱与燕尾旗').mesh);
    templates.set(finish, gate);
  }
  root.add(templates.get(finish).clone());
  return root;
}

let stamp;
export function bayStamp() {
  const root = modelRoot('bay-gate', '邮票');
  if (!stamp) {
    const map = print(384, 464, (c) => {
      const rect = (color, x, y, w, h) => {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
      };
      const disc = (color, x, y, r) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, r, 0, PI * 2);
        c.fill();
      };
      const polygon = (color, ...points) => {
        c.beginPath();
        for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
        c.closePath();
        c.fillStyle = color;
        c.fill();
      };
      rect('#ffd677', 0, 0, 384, 464);
      rect('#fff4ca', 3, 3, 378, 454);
      c.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 12; i++) {
        disc('#fff', i * 32 + 16, 0, 10);
        disc('#fff', i * 32 + 16, 464, 10);
      }
      for (let i = 0; i < 14; i++) {
        disc('#fff', 0, i * 32 + 24, 10);
        disc('#fff', 384, i * 32 + 24, 10);
      }
      c.globalCompositeOperation = 'source-over';
      rect('#183c4a', 25, 25, 334, 414);
      rect('#f8c46b', 33, 33, 318, 398);
      rect('#fff4ca', 40, 40, 304, 384);
      c.save();
      c.beginPath();
      c.rect(47, 47, 290, 370);
      c.clip();
      const sky = c.createLinearGradient(0, 50, 0, 311);
      sky.addColorStop(0, '#e76542');
      sky.addColorStop(1, '#ffcb78');
      c.fillStyle = sky;
      c.fillRect(47, 47, 290, 370);
      for (let i = 0; i < 19; i++) {
        const a = tau(i / 19);
        polygon(
          '#ffce72',
          192,
          188,
          192 + 256 * cos(a - 0.06),
          188 + 256 * sin(a - 0.06),
          192 + 256 * cos(a + 0.06),
          188 + 256 * sin(a + 0.06),
        );
      }
      disc('#fff5b9', 192, 187, 94);
      polygon('#238d8a', 22, 237, 80, 183, 161, 271, 251, 181, 370, 274, 364, 366, 22, 366);
      polygon('#1e4b54', 12, 330, 160, 119, 330, 328, 408, 438, 21, 438);
      polygon('#23666a', 160, 119, 180, 223, 248, 316, 331, 337);
      polygon('#fff4d4', 106, 196, 160, 119, 220, 192, 180, 173, 153, 196, 137, 176);
      polygon('#123848', 212, 326, 337, 218, 360, 360);
      rect('#169491', 42, 317, 304, 108);
      for (let i = 0; i < 5; i++) {
        const w = 112 - i * 17;
        rect('#ffefac', 190 - w / 2, 321 + i * 19, w, 7);
      }
      c.lineWidth = 6;
      c.strokeStyle = '#fff1cb';
      for (const [x, y] of [
        [248, 105],
        [288, 132],
        [94, 109],
      ]) {
        c.beginPath();
        c.moveTo(x - 15, y - 4);
        c.lineTo(x, y + 3);
        c.lineTo(x + 15, y - 4);
        c.stroke();
      }
      c.restore();
    });
    stamp = new T.Mesh(
      new T.PlaneGeometry(0.91, 1.1),
      new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.47 }),
    );
    stamp.name = '雪峰日照';
  }
  root.add(stamp.clone());
  return root;
}
function tau(t) {
  return t * PI * 2;
}
