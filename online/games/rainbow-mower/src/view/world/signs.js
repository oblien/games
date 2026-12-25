// All lettering of the 3D world on one picture: stall signs, the dial of the scale, names of the beds, numbers.
import * as THREE from 'three';
import { BEDS, GRASS } from '../../content-garden.js';
import { INK, LAWN } from '../../content.js';

const W = 512, H = 170, COLS = 2, ROWS = 6;
const NAMES = ['sell', 'market', 'workshop', 'team0', 'team1', 'dial', ...BEDS.slice(1).map((b) => 'bed' + b.id)];

function plate(c, x, y, fill, rim = INK) {
  c.beginPath();
  c.roundRect(x + 10, y + 12, W - 20, H - 24, 44);
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 11;
  c.strokeStyle = rim;
  c.stroke();
  c.save();
  c.clip();
  c.fillStyle = 'rgba(30,20,70,.13)';
  c.fillRect(x, y + H - 40, W, 40);
  c.restore();
}
function words(c, text, x, y, size, fill, room = W - 80, edge = INK) {
  c.font = `${size}px "Lilita One", "Arial Rounded MT Bold", sans-serif`;
  const wide = c.measureText(text).width;
  if (wide > room) c.font = `${Math.floor((size * room) / wide)}px "Lilita One", "Arial Rounded MT Bold", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = size * 0.2;
  c.strokeStyle = edge;
  c.strokeText(text, x, y);
  c.fillStyle = fill;
  c.fillText(text, x, y);
}
function coin(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = '#ffc81e';
  c.fill();
  c.lineWidth = r * 0.24;
  c.strokeStyle = INK;
  c.stroke();
  c.beginPath();
  c.arc(x, y, r * 0.62, 0, 7);
  c.lineWidth = r * 0.16;
  c.strokeStyle = '#e29a12';
  c.stroke();
}
function draw(c) {
  c.clearRect(0, 0, W * COLS, H * ROWS);
  const at = (name) => { const i = NAMES.indexOf(name); return [(i % COLS) * W, Math.floor(i / COLS) * H]; };
  const sign = (name, fill, text, tint, size = 84) => { const [x, y] = at(name); plate(c, x, y, fill); words(c, text, x + W / 2, y + H / 2 + 4, size, tint); return [x, y]; };
  sign('sell', '#fff8ea', 'SELL HERE', '#ff3f6a', 88);
  const [mx, my] = at('market');
  plate(c, mx, my, '#ffd93a');
  words(c, 'MARKET', mx + 196, my + H / 2 + 4, 72, '#ffffff', 290);
  coin(c, mx + 412, my + H / 2, 52);
  words(c, 'x1.5', mx + 412, my + H / 2 + 3, 46, '#ffffff', 96);
  sign('workshop', '#5b3fd0', 'WORKSHOP', '#ffffff', 76);
  sign('team0', LAWN[2].tip, 'YELLOW', '#ffffff', 84);
  sign('team1', LAWN[5].tip, 'BLUE', '#ffffff', 84);
  const [dx, dy] = at('dial'), cx = dx + W / 2, cy = dy + H / 2;
  c.beginPath();
  c.arc(cx, cy, 74, 0, 7);
  c.fillStyle = '#fffaf0';
  c.fill();
  c.lineWidth = 12;
  c.strokeStyle = INK;
  c.stroke();
  for (let k = 0; k < 9; k++) {
    const t = Math.PI * (0.8 + (k / 8) * 1.4);
    c.beginPath();
    c.moveTo(cx + Math.cos(t) * 60, cy + Math.sin(t) * 60);
    c.lineTo(cx + Math.cos(t) * 46, cy + Math.sin(t) * 46);
    c.lineWidth = 7;
    c.strokeStyle = k > 5 ? '#ff3f6a' : INK;
    c.stroke();
  }
  c.beginPath();
  c.moveTo(cx - 14, cy + 14);
  c.lineTo(cx + 34, cy - 34);
  c.lineWidth = 12;
  c.lineCap = 'round';
  c.strokeStyle = '#ff3f6a';
  c.stroke();
  for (const bed of BEDS.slice(1)) {
    const g = GRASS[bed.grass];
    sign('bed' + bed.id, g.id === 'prism' ? '#ff8fd2' : g.tip, bed.name.toUpperCase(), '#ffffff', 72);
  }
}

/** One mesh with all signs of a world. put(name, x, y, z, width, { turn, tilt }) then mesh(). */
export function createSigns(stage) {
  const canvas = document.createElement('canvas');
  canvas.width = W * COLS;
  canvas.height = H * ROWS;
  const context = canvas.getContext('2d'), map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  draw(context);
  let gone = false;
  document.fonts?.load('40px "Lilita One"').then(() => !gone && (draw(context), (map.needsUpdate = true)), () => {});
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, fog: true });
  material.color = stage.uniforms.uTint.value; // the light of the day
  let list = [], mesh = null;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  return {
    clear() {
      list = [];
      if (mesh) (mesh.removeFromParent(), mesh.geometry.dispose(), (mesh = null));
    },
    put(name, x, y, z, width, { turn = 0, tilt = 0, square = false } = {}) {
      const i = NAMES.indexOf(name), u = (i % COLS) / COLS, t = 1 - Math.floor(i / COLS) / ROWS, w = width / 2, h = square ? w : (w * H) / W, cut = square ? (0.5 - H / W / 2) / COLS : 0;
      m.compose(v.set(x, y, z), q.setFromEuler(e.set(tilt, turn, 0, 'YXZ')), one);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        v.set(a * w, b * h, 0).applyMatrix4(m);
        list.push(v.x, v.y, v.z, a < 0 ? u + cut : u + 1 / COLS - cut, b < 0 ? t - 1 / ROWS : t);
      }
    },
    mesh() {
      if (!list.length) return;
      const n = list.length / 5, g = new THREE.BufferGeometry(), data = new THREE.InterleavedBuffer(new Float32Array(list), 5), index = [];
      for (let k = 0; k < n; k += 4) index.push(k, k + 1, k + 2, k, k + 2, k + 3);
      g.setAttribute('position', new THREE.InterleavedBufferAttribute(data, 3, 0));
      g.setAttribute('uv', new THREE.InterleavedBufferAttribute(data, 2, 3));
      g.setIndex(index);
      mesh = new THREE.Mesh(g, material);
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = 6;
      stage.scene.add(mesh);
    },
    dispose() {
      gone = true;
      this.clear();
      map.dispose();
      material.dispose();
    },
  };
}
