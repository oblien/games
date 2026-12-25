// Pictures that always face the camera: comic words, bubbles, stamps, exclamation marks. One sheet, one draw call.
//   const s = createStickers(scene, [{ id: 'word', w: 256, h: 96, draw: (g, w, h) => ... }]);   s.begin(); s.put('word', x, y, z, 0.6); s.end();
// The sheet is drawn at once and again when the fonts of the game have arrived.
import * as THREE from 'three';
import { rgb } from './decals.js';

export const DISPLAY = '"Bagel Fat One", "Fredoka", system-ui, sans-serif';
export const INK = '#17161c';

/** Text like a sticker: colour inside, white rim, ink around it. Fits itself into the cell */
export function stickerText(g, text, w, h, { color = '#ffffff', rim = '#ffffff', turn = 0, size = h * 0.62, lines = 1 } = {}) {
  const rows = lines > 1 ? text.split('\n') : [text];
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate(turn);
  g.textAlign = 'center', g.textBaseline = 'middle', g.lineJoin = 'round';
  g.font = `400 ${size}px ${DISPLAY}`;
  const wide = Math.max(...rows.map((t) => g.measureText(t).width)), fit = Math.min(1, (w * 0.9 - size * 0.42) / wide);
  g.scale(fit, fit);
  rows.forEach((t, i) => {
    const y = (i - (rows.length - 1) / 2) * size * 0.92 + size * 0.04;
    g.strokeStyle = INK, g.lineWidth = size * 0.42, g.strokeText(t, 0, y + size * 0.05), g.strokeText(t, 0, y);
  });
  rows.forEach((t, i) => {
    const y = (i - (rows.length - 1) / 2) * size * 0.92 + size * 0.04;
    if (rim !== color) g.strokeStyle = rim, g.lineWidth = size * 0.17, g.strokeText(t, 0, y);
    g.fillStyle = color, g.fillText(t, 0, y);
  });
  g.restore();
}

const VERTEX = /* glsl */ `
attribute vec4 aAt, aBox, aUv, aTint;
varying vec2 vUv; varying vec4 vTint;
void main() {
  vUv = aUv.xy + (position.xy + 0.5) * aUv.zw; vTint = aTint;
  vec4 p = viewMatrix * vec4(aAt.xyz, 1.0);
  float c = cos(aAt.w), s = sin(aAt.w); vec2 q = position.xy * aBox.zw;
  p.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c) + aBox.xy;
  gl_Position = projectionMatrix * p;
}`;
const FRAGMENT = /* glsl */ `
uniform sampler2D uSheet;
varying vec2 vUv; varying vec4 vTint;
void main() {
  vec4 t = texture2D(uSheet, vUv);
  float a = t.a * vTint.a;
  if (a < 0.01) discard;
  gl_FragColor = vec4(t.rgb * vTint.rgb, a);
  #include <colorspace_fragment>
}`;

/**
 * @param {THREE.Object3D} scene
 * @param {{id:string, w:number, h:number, draw:(g:CanvasRenderingContext2D, w:number, h:number) => void}[]} cells
 * @param {{size?:number, max?:number, order?:number, over?:boolean}} [o] over: never hidden by shelves
 */
export function createStickers(scene, cells, { size = 1024, max = 64, order = 40, over = true } = {}) {
  const canvas = document.createElement('canvas'), where = new Map();
  // rows of similar height, tallest first
  let x = 0, y = 0, row = 0;
  for (const c of [...cells].sort((a, b) => b.h - a.h)) {
    if (x + c.w > size) (x = 0), (y += row), (row = 0);
    where.set(c.id, { x, y, w: c.w, h: c.h, draw: c.draw, wide: c.w / c.h });
    x += c.w, row = Math.max(row, c.h);
  }
  const high = 2 ** Math.ceil(Math.log2(y + row));
  canvas.width = size, canvas.height = high;
  const g = canvas.getContext('2d');
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace, map.anisotropy = 4;
  function paint() {
    g.clearRect(0, 0, size, high);
    for (const c of where.values()) {
      g.save(), g.beginPath(), g.rect(c.x, c.y, c.w, c.h), g.clip(), g.translate(c.x, c.y);
      c.draw(g, c.w, c.h);
      g.restore();
    }
    map.needsUpdate = true;
  }
  paint();
  let alive = true;
  if (document.fonts?.load) Promise.race([Promise.all([document.fonts.load('40px "Bagel Fat One"'), document.fonts.load('600 40px "Fredoka"')]), new Promise((ok) => setTimeout(ok, 2500))]).then(() => alive && paint(), () => {});

  const geometry = new THREE.InstancedBufferGeometry(), data = new Float32Array(max * 16), buffer = new THREE.InstancedInterleavedBuffer(data, 16, 1);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  ['aAt', 'aBox', 'aUv', 'aTint'].forEach((name, i) => geometry.setAttribute(name, new THREE.InterleavedBufferAttribute(buffer, 4, i * 4)));
  buffer.setUsage(THREE.DynamicDrawUsage);
  geometry.instanceCount = 0;
  const material = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uSheet: { value: map } }, transparent: true, depthWrite: false, depthTest: !over, toneMapped: false });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false, mesh.renderOrder = order, mesh.visible = false, mesh.name = 'stickers', mesh.userData.noMerge = true;
  scene.add(mesh);
  let n = 0;
  return {
    mesh, paint, canvas,
    has: (id) => where.has(id),
    begin: () => void (n = 0),
    /**
     * @param {string} id @param {number} x @param {number} y @param {number} z middle in the world @param {number} h height in metres
     * @param {number} [alpha] @param {number} [turn] radians @param {number} [sx] @param {number} [sy] squash @param {number} [ox] @param {number} [oy] shift on the screen in metres
     * @param {string} [tint] css colour, multiplies the picture
     */
    put(id, x, y, z, h, alpha = 1, turn = 0, sx = 1, sy = 1, ox = 0, oy = 0, tint = '#ffffff') {
      const c = where.get(id);
      if (!c || n >= max || alpha <= 0.01) return;
      const o = n++ * 16;
      data[o] = x, data[o + 1] = y, data[o + 2] = z, data[o + 3] = turn;
      data[o + 4] = ox, data[o + 5] = oy, data[o + 6] = h * c.wide * sx, data[o + 7] = h * sy;
      data[o + 8] = c.x / size, data[o + 9] = 1 - (c.y + c.h) / high, data[o + 10] = c.w / size, data[o + 11] = c.h / high;
      const k = rgb(tint);
      data[o + 12] = k[0], data[o + 13] = k[1], data[o + 14] = k[2], data[o + 15] = alpha > 1 ? 1 : alpha;
    },
    end() {
      geometry.instanceCount = n;
      mesh.visible = n > 0;
      if (n) buffer.clearUpdateRanges(), buffer.addUpdateRange(0, n * 16), (buffer.needsUpdate = true);
    },
    get count() {
      return n;
    },
    dispose() {
      alive = false;
      mesh.removeFromParent(), geometry.dispose(), material.dispose(), map.dispose();
    },
  };
}
