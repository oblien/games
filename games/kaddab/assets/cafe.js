// The street café at night: the table, the chairs, the front of the café, the street around
// it, tea, lamps, and Mishmish the cat. Almost everything stands still and is melted into a
// few big meshes.
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3, ShaderMaterial } from './three.js';
import { at, ball, box, clay, dome, drawn, melt, pill, ring, tube, turned } from './clay.js';
import { TOP } from './cards.js';

export const WIDE = 0.88; // half the table

const seeded = (s) => () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0), (s >>> 8) / 16777216);

function wood(c, w, h, a, b) {
  const r = seeded(7);
  c.fillStyle = a;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 0.2;
  for (let i = 0; i < 130; i++) {
    c.strokeStyle = r() > 0.5 ? b : '#fff1d0';
    c.lineWidth = 0.6 + r() * 2;
    const y = r() * h;
    (c.beginPath(), c.moveTo(0, y), c.bezierCurveTo(w * 0.3, y + r() * 18 - 9, w * 0.6, y + r() * 18 - 9, w, y + r() * 12 - 6), c.stroke());
  }
  c.globalAlpha = 1;
}

const tableTop = () => drawn(1024, 1024, (c, w) => {
  wood(c, w, w, '#7c4423', '#3a1a0a');
  c.translate(w / 2, w / 2);
  const star = (n, a, b, turn = 0) => {
    c.beginPath();
    for (let i = 0; i <= n * 2; i++) {
      const t = (i * Math.PI) / n + turn, r = i % 2 ? b : a;
      c.lineTo(Math.cos(t) * r, Math.sin(t) * r);
    }
    c.closePath();
  };
  // A dark green cloth in the middle, with a brass star around it.
  c.fillStyle = '#4d2611';
  (c.beginPath(), c.arc(0, 0, 398, 0, 7), c.fill());
  c.fillStyle = '#d9a441';
  (star(16, 392, 350), c.fill());
  c.fillStyle = '#4d2611';
  (star(16, 376, 338), c.fill());
  const g = c.createRadialGradient(0, 0, 20, 0, 0, 330);
  (g.addColorStop(0, '#1f8a63'), g.addColorStop(1, '#0d5640'));
  c.fillStyle = g;
  (c.beginPath(), c.arc(0, 0, 326, 0, 7), c.fill());
  ((c.strokeStyle = '#e0ae4c'), (c.lineWidth = 6), c.stroke());
  c.lineWidth = 3;
  c.globalAlpha = 0.5;
  for (let i = 0; i < 2; i++) (star(8, 300, 215, i * 0.2), c.stroke());
  (star(8, 180, 130), c.stroke());
  c.globalAlpha = 1;
  // Rings that tea glasses left.
  ((c.strokeStyle = '#2f140744'), (c.lineWidth = 7));
  for (const [x, y] of [[430, 90], [-300, 330], [120, -440]]) (c.beginPath(), c.arc(x, y, 34, 0.4, 6), c.stroke());
});

const ground = () => drawn(1024, 1024, (c, w) => {
  const r = seeded(21);
  c.fillStyle = '#453a40';
  c.fillRect(0, 0, w, w);
  for (let y = 0; y < 42; y++)
    for (let x = -1; x < 42; x++) {
      const s = w / 41, v = 0.75 + r() * 0.5;
      c.fillStyle = new Color('#8a7568').multiplyScalar(v).getStyle();
      (c.beginPath(), c.roundRect(x * s + ((y % 2) * s) / 2 + 2, y * s + 2, s - 3, s - 3, 7), c.fill());
      c.fillStyle = '#ffffff10';
      (c.beginPath(), c.roundRect(x * s + ((y % 2) * s) / 2 + 5, y * s + 4, s - 9, 5, 3), c.fill());
    }
  // The light of the lamps lies on the stones, and the night takes over outside.
  const g = c.createRadialGradient(w / 2, w / 2, w * 0.06, w / 2, w / 2, w * 0.5);
  (g.addColorStop(0, 'rgba(255,196,120,.34)'), g.addColorStop(0.32, 'rgba(120,70,60,.18)'), g.addColorStop(0.62, 'rgba(24,20,48,.72)'), g.addColorStop(1, 'rgba(14,14,36,1)'));
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
  // Soft shadows under everything that never moves.
  for (const [x, z, a, b, turn] of [[-3.55, 0.1, 0.75, 1.15, -0.72], [3.6, -0.1, 0.95, 0.65, 0.75], [-3, -2.75, 0.5, 0.5, 0], [3, -2.75, 0.5, 0.5, 0], [-1.75, -3.7, 0.4, 0.4, 0], [1.75, -3.7, 0.4, 0.4, 0], [-4.6, -2.4, 0.4, 0.4, 0], [4.6, -2.4, 0.4, 0.4, 0], [0, -4.2, 5.2, 0.5, 0], [0, 0, 1.25, 1.25, 0]]) {
    c.save();
    (c.translate((x / 18 + 0.5) * w, (z / 18 + 0.5) * w), c.rotate(turn), c.scale((a / 18) * w, (b / 18) * w));
    const s = c.createRadialGradient(0, 0, 0.3, 0, 0, 1.15);
    (s.addColorStop(0, 'rgba(12,8,24,.62)'), s.addColorStop(1, 'rgba(12,8,24,0)'));
    ((c.fillStyle = s), c.fillRect(-1.2, -1.2, 2.4, 2.4));
    c.restore();
  }
});

// The street all around, painted on the inside of a big drum: Cairo at night, with the
// pyramids, the Cairo Tower and minarets far away, and shops on the ground floor.
const SHOPS = ['كشري التحرير', 'فول وطعمية', 'عصير قصب', 'موبايلات زيزو', 'مخبز بلدي', 'حلواني العبد لله', 'بقالة البركة', 'كبدة وسجق', 'مكتبة النيل', 'فطير مشلتت', 'صيدلية', 'كافيه وبلايستيشن'];
const ARABIC = '"Segoe UI", Tahoma, "Noto Sans Arabic", "Geeza Pro", sans-serif';
const street = () => drawn(4096, 512, (c, w, h) => {
  const r = seeded(5),
    sky = c.createLinearGradient(0, 0, 0, h);
  (sky.addColorStop(0, '#10143a'), sky.addColorStop(0.5, '#33265c'), sky.addColorStop(0.85, '#a0584f'));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) ((c.fillStyle = `rgba(255,250,225,${0.3 + r() * 0.7})`), c.fillRect(r() * w, r() * h * 0.45, 1 + r() * 2, 1 + r() * 2));
  (c.fillStyle = '#ffefc4', c.beginPath(), c.arc(3060, 78, 34, 0, 7), c.fill());
  (c.fillStyle = '#191b45', c.beginPath(), c.arc(3074, 68, 30, 0, 7), c.fill());
  // The pyramids of Giza.
  for (const [x, s] of [[560, 215], [820, 180], [1010, 105], [2600, 215], [2860, 170]]) {
    const y = 420;
    ((c.fillStyle = '#7d4b52'), c.beginPath(), c.moveTo(x - s, y), c.lineTo(x, y - s * 1.12), c.lineTo(x + s * 0.25, y), c.fill());
    ((c.fillStyle = '#4e3150'), c.beginPath(), c.moveTo(x + s, y), c.lineTo(x, y - s * 1.12), c.lineTo(x + s * 0.25, y), c.fill());
  }
  // Mosques, and the Cairo Tower with its lights.
  c.fillStyle = '#2a2050';
  for (const x of [1500, 3500]) {
    c.fillRect(x - 64, 230, 128, 200);
    (c.beginPath(), c.arc(x, 230, 60, Math.PI, 0), c.fill(), c.fillRect(x - 2, 146, 4, 26));
    for (const s of [-104, 104]) (c.fillRect(x + s - 9, 118, 18, 320), c.fillRect(x + s - 16, 176, 32, 9), c.fillRect(x + s - 14, 246, 28, 8), c.beginPath(), c.moveTo(x + s - 12, 118), c.lineTo(x + s, 74), c.lineTo(x + s + 12, 118), c.fill());
    c.fillStyle = '#7dffb0';
    for (const s of [-104, 104]) c.fillRect(x + s - 14, 172, 28, 4);
    c.fillStyle = '#2a2050';
  }
  for (const x of [2130]) {
    (c.beginPath(), c.moveTo(x - 26, 440), c.quadraticCurveTo(x - 11, 250, x - 12, 110), c.lineTo(x + 12, 110), c.quadraticCurveTo(x + 11, 250, x + 26, 440), c.fill());
    (c.beginPath(), c.moveTo(x - 12, 114), c.lineTo(x - 25, 84), c.lineTo(x + 25, 84), c.lineTo(x + 12, 114), c.fill(), c.fillRect(x - 2, 36, 4, 50));
    for (let i = 0; i < 18; i++) ((c.fillStyle = ['#ff6fae', '#6fd6ff', '#ffd96f'][i % 3]), c.fillRect(x - 9 + (i % 3) * 7, 116 + i * 17, 4, 7));
  }
  let x = -20, n = 0;
  while (x < w) {
    // Now and then a gap, so that one sees far.
    if (n % 4 === 3) x += 170 + r() * 90;
    const wide = 150 + r() * 120, high = 185 + r() * 135, y = h - high,
      wall = ['#a9764f', '#b98a5c', '#96644a', '#c29a6c', '#8a5a44', '#a88462'][Math.floor(r() * 6)];
    c.fillStyle = wall;
    c.fillRect(x, y, wide, high);
    // Bricks where the plaster is gone, as on every second house in Cairo.
    if (r() < 0.55) for (let i = 0; i < 26; i++) ((c.fillStyle = i % 2 ? '#8b4a34' : '#9c563c'), c.fillRect(x + 6 + (i % 6) * 17 + ((Math.floor(i / 6) % 2) * 8), y + 12 + Math.floor(i / 6) * 8, 15, 6));
    ((c.fillStyle = '#1a123c66'), c.fillRect(x, y, wide, high), (c.fillStyle = '#00000038'), c.fillRect(x + wide - 14, y, 14, high));
    ((c.fillStyle = '#e8c79a55'), c.fillRect(x - 3, y - 4, wide + 6, 8));
    // Dishes and water tanks on the roof.
    for (let k = 0; k < 3; k++) {
      const a = x + 18 + k * (wide / 3.2);
      if (r() < 0.65) ((c.fillStyle = '#d9d3e2'), c.beginPath(), c.ellipse(a, y - 14, 12, 9, -0.6, 0, 7), c.fill(), (c.fillStyle = '#5b5270'), c.fillRect(a - 1, y - 12, 3, 12));
      else if (r() < 0.6) ((c.fillStyle = '#6c7fa8'), c.fillRect(a - 9, y - 26, 20, 24));
    }
    const cols = Math.floor(wide / 52);
    for (let j = 0; j < Math.floor((high - 105) / 56); j++)
      for (let i = 0; i < cols; i++) {
        const a = x + 16 + i * ((wide - 24) / cols), b = y + 26 + j * 56, lit = r() < 0.5;
        ((c.fillStyle = '#5b3a2c'), c.fillRect(a - 3, b - 3, 30, 36));
        ((c.fillStyle = lit ? ['#ffcf6b', '#ffb84d', '#ffe3a1', '#bfe6ff'][Math.floor(r() * 4)] : '#2a1d38'), c.fillRect(a, b, 24, 30));
        // Green wooden shutters.
        if (r() < 0.7) ((c.fillStyle = ['#2f6f5a', '#3b6f8a', '#7a4a2c'][n % 3]), c.fillRect(a - 11, b - 1, 10, 32), c.fillRect(a + 25, b - 1, 10, 32), (c.fillStyle = '#00000033'), [0, 1, 2, 3, 4].forEach((q) => (c.fillRect(a - 10, b + 3 + q * 6, 8, 2), c.fillRect(a + 26, b + 3 + q * 6, 8, 2))));
        if (lit && r() < 0.3) ((c.fillStyle = '#5a2b26'), c.beginPath(), c.arc(a + 12, b + 14, 5, 0, 7), c.fill(), c.fillRect(a + 5, b + 19, 14, 11));
        if (r() < 0.3) {
          // A balcony with washing.
          ((c.fillStyle = '#241a36'), c.fillRect(a - 9, b + 31, 42, 4));
          for (let q = 0; q < 6; q++) c.fillRect(a - 8 + q * 8, b + 16, 2, 16);
          for (let q = 0; q < 4; q++) ((c.fillStyle = ['#e85f8a', '#f4efe4', '#2fa08a', '#f0a62b'][(q + n) % 4]), c.fillRect(a - 7 + q * 10, b + 35, 8, 11));
        } else if (r() < 0.25) ((c.fillStyle = '#cfd3dd'), c.fillRect(a + 1, b + 33, 22, 13), (c.fillStyle = '#7f8696'), c.beginPath(), c.arc(a + 9, b + 39, 5, 0, 7), c.fill());
      }
    // The shop, with its name in lights.
    const shop = ['#c9372f', '#1f8a70', '#d98a1e', '#3a62c8'][n % 4], name = SHOPS[n % SHOPS.length];
    ((c.fillStyle = '#ffdf9a'), c.fillRect(x + 12, h - 66, wide - 26, 66));
    for (let k = 0; k < 8; k++) ((c.fillStyle = ['#b5532f', '#3f8f4f', '#d9a441', '#7a3f8f'][k % 4]), c.fillRect(x + 18 + k * ((wide - 40) / 8), h - 36 - r() * 12, 9, 40));
    ((c.fillStyle = shop), c.beginPath(), c.roundRect(x + 6, h - 104, wide - 14, 40, 6), c.fill());
    ((c.strokeStyle = '#ffe9a8'), (c.lineWidth = 3), c.stroke());
    c.font = `800 27px ${ARABIC}`;
    ((c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.direction = 'rtl'), (c.fillStyle = '#fffbe8'), c.fillText(name, x + wide / 2 - 1, h - 83, wide - 30));
    x += wide + 5;
    n++;
  }
  // Flags and paper lanterns over the street.
  for (let i = 0; i < 9; i++) {
    const a = i * 460, b = a + 460;
    ((c.strokeStyle = '#f4e3c0aa'), (c.lineWidth = 1.5), c.beginPath(), c.moveTo(a, 232), c.quadraticCurveTo((a + b) / 2, 300, b, 232), c.stroke());
    for (let k = 1; k < 16; k++) {
      const t = k / 16, px = a + 460 * t, py = 232 + 68 * 2 * t * (1 - t);
      ((c.fillStyle = ['#e5383b', '#ffffff', '#23232b', '#f2b632'][k % 4]), c.beginPath(), c.moveTo(px - 8, py), c.lineTo(px + 8, py), c.lineTo(px, py + 17), c.fill());
    }
  }
});

// Small painted signs. All of them are on one picture.
const LABELS = [['كشري', '#c9372f', '#ffe27a'], ['فول وطعمية', '#1f7a58', '#fff3cf'], ['ما تبصليش كده', '#17151c', '#ffd23a'], ['الكداب هيشيل الورق', '#3a2418', '#ffe9b8'], ['شاي • قهوة • سحلب', '#23486b', '#fff3cf'], ['ممنوع الغش 😉', '#7a1f2b', '#ffffff']];
const labels = () => drawn(512, 512, (c) => LABELS.forEach(([text, back, ink], i) => {
  const y = i * 84;
  ((c.fillStyle = back), c.fillRect(0, y, 512, 84), (c.strokeStyle = ink), (c.lineWidth = 5), c.strokeRect(8, y + 8, 496, 68));
  c.font = `800 48px ${ARABIC}`;
  ((c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.direction = 'rtl'), (c.fillStyle = ink), c.fillText(text, 256, y + 44, 470));
}));
function plates(list) {
  const p = [], uv = [], index = [], v = new Vector3();
  list.forEach(([i, wide, high, matrix], k) => {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v.set((a * wide) / 2, (b * high) / 2, 0).applyMatrix4(matrix);
      (p.push(v.x, v.y, v.z), uv.push(a < 0 ? 0.004 : 0.996, 1 - ((b > 0 ? i * 84 + 2 : i * 84 + 82) / 512)));
    }
    index.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  });
  const g = new BufferGeometry();
  (g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)), g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)), g.setIndex(index));
  return g;
}

const sign = (text) => drawn(1024, 256, (c, w, h) => {
  c.fillStyle = '#1c1236';
  (c.beginPath(), c.roundRect(6, 6, w - 12, h - 12, 40), c.fill());
  ((c.strokeStyle = '#ffb52e'), (c.lineWidth = 8), c.beginPath(), c.roundRect(22, 22, w - 44, h - 44, 28), c.stroke());
  c.font = '800 128px "Segoe UI", Tahoma, "Noto Sans Arabic", sans-serif';
  (c.textAlign = 'center', c.textBaseline = 'middle', c.direction = 'rtl');
  for (const [blur, colour] of [[40, '#ff3f6e'], [18, '#ff7a9a'], [0, '#fff1f4']]) ((c.shadowBlur = blur), (c.shadowColor = '#ff3f6e'), (c.fillStyle = colour), c.fillText(text, w / 2, h / 2 + 6));
});

export function chair(z = -0.16) {
  const c = '#9a5a2c', d = '#7a431f', parts = [[tube(0.27, 0.25, 0.05, 20), '#c98a4a', at(0, 0.42, 0)]];
  for (const [x, y] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) parts.push([tube(0.022, 0.018, 0.42, 7), d, at(x, 0.21, y, y * 0.5, 0, -x * 0.5)]);
  parts.push([ring(0.25, 0.024, 22, 7, Math.PI), c, at(0, 0.72, -0.25, 0.14)]);
  for (const s of [-1, 0, 1]) parts.push([tube(0.02, 0.022, s ? 0.34 : 0.54, 7), s ? c : d, at(s * 0.24, s ? 0.57 : 0.68, -0.24)]);
  const g = melt(parts);
  g.translate(0, 0, z);
  return g;
}

// The ground and the table are flat, so their light is the same everywhere: it is worked out
// once for each picture (see shineOn), and only the shadow is looked up for every point.
const TINT = new Color();
const flat = {
  shade: { value: null }, shadeAt: { value: new Matrix4() }, sun: { value: new Color() }, sky: { value: new Color() }, dark: { value: 1 },
  fogColor: { value: new Color('#1a1638') }, fogNear: { value: 9 }, fogFar: { value: 19 },
};
const lying = (map) =>
  new ShaderMaterial({
    uniforms: { ...flat, map: { value: map } },
    vertexShader: `uniform mat4 shadeAt; varying vec2 u; varying vec3 s; varying float d;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vec4 q = shadeAt * (w + vec4(0.0, 0.02, 0.0, 0.0)); s = q.xyz / q.w; u = uv; vec4 v = viewMatrix * w; d = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `#include <packing>
      uniform sampler2D map, shade; uniform vec3 sun, sky, fogColor; uniform float dark, fogNear, fogFar; varying vec2 u; varying vec3 s; varying float d;
      float lit(vec2 o) { return step(s.z - 0.0012, unpackRGBAToDepth(texture2D(shade, s.xy + o * 0.00098))); }
      void main() {
        float k = 1.0;
        if (dark > 0.5 && s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 && s.z < 1.0)
          k = (lit(vec2(-0.6, -1.7)) + lit(vec2(1.7, -0.6)) + lit(vec2(0.6, 1.7)) + lit(vec2(-1.7, 0.6)) + lit(vec2(-0.5, -0.4)) + lit(vec2(0.5, -0.3)) + lit(vec2(0.4, 0.6)) + lit(vec2(-0.6, 0.4))) * 0.125;
        gl_FragColor = vec4(texture2D(map, u).rgb * (sky + sun * k), 1.0);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(fogNear, fogFar, d));
        #include <colorspace_fragment>
      }`,
  });

export class Cafe {
  // sky, lamps: the lights of the stage. The first lamp makes the shadow.
  shineOn(sky, lamps) {
    const up = (l) => Math.max(0, l.position.y - l.target.position.y) / l.position.distanceTo(l.target.position), [main, ...more] = lamps;
    flat.sky.value.copy(sky.color).multiplyScalar(sky.intensity / Math.PI);
    for (const l of more) flat.sky.value.add(TINT.copy(l.color).multiplyScalar((l.intensity * up(l)) / Math.PI));
    flat.sun.value.copy(main.color).multiplyScalar((main.intensity * up(main)) / Math.PI);
    flat.shade.value = main.shadow.map?.texture ?? null;
    flat.shadeAt.value = main.shadow.matrix;
    flat.dark.value = main.castShadow && flat.shade.value ? 1 : 0;
  }
  constructor({ signText }) {
    const group = (this.group = new Group()),
      paint = clay({ rim: 0.2 }),
      add = (geometry, material, shadow = 0) => {
        const m = new Mesh(geometry, material);
        ((m.castShadow = !!(shadow & 1)), (m.receiveShadow = !!(shadow & 2)));
        group.add(m);
        return m;
      };

    const floor = add(new CircleGeometry(9, 40).rotateX(-Math.PI / 2), lying(ground()));
    floor.matrixAutoUpdate = false;
    const drum = add(new CylinderGeometry(9, 9, 6.6, 40, 1, true).translate(0, 2.7, 0), new MeshBasicMaterial({ map: street(), side: BackSide }));
    drum.material.map.repeat.x = -1;
    drum.material.map.wrapS = 1000;
    drum.rotation.y = 0.5;

    // The table.
    add(new CircleGeometry(WIDE, 56).rotateX(-Math.PI / 2).translate(0, TOP, 0), lying(tableTop()));
    add(melt([
      [ring(WIDE - 0.003, 0.028, 64, 10), '#c88f35', at(0, TOP - 0.02, 0, Math.PI / 2)],
      [tube(WIDE - 0.02, WIDE - 0.07, 0.05, 40), '#4d2611', at(0, TOP - 0.05, 0)],
      [turned([[0.1, 0], [0.12, 0.2], [0.07, 0.34], [0.15, 0.48], [0.1, 0.62], [0.3, 0.74]], 18), '#5f3216'],
      ...[0, 1, 2, 3].map((i) => [pill(0.05, 0.42, 8, 3), '#4d2611', at(Math.cos(i * 1.571 + 0.78) * 0.26, 0.09, Math.sin(i * 1.571 + 0.78) * 0.26, 0, -(i * 1.571 + 0.78), 1.25)]),
    ]), paint, 3);

    // The front of the café, behind the table.
    const parts = [], z = -4.5,
      put = (g, c, m, p) => parts.push([g, c, m, p]);
    put(box(9.5, 3.4, 0.3), '#c79a68', at(0, 1.7, z), (x, y, _, c) => c.multiplyScalar(0.75 + Math.max(0, 0.5 - Math.abs(y + 0.4) * 0.22)));
    put(box(9.6, 0.5, 0.36), '#2f6f73', at(0, 0.25, z + 0.02));
    put(box(9.7, 0.14, 0.5), '#d9a441', at(0, 3.36, z + 0.05));
    for (const x of [-2.9, 0, 2.9]) {
      const w = x ? 1.5 : 1.25, h = x ? 1.35 : 2.05, y = x ? 1.35 : 1.02;
      put(box(w + 0.24, h + 0.12, 0.2), '#5a2f1c', at(x, y, z + 0.12));
      put(tube((w + 0.24) / 2, (w + 0.24) / 2, 0.2, 22), '#5a2f1c', at(x, y + h / 2, z + 0.12, Math.PI / 2));
    }
    // Striped awnings.
    for (const x of [-2.9, 2.9]) for (let i = 0; i < 10; i++) put(box(0.2, 0.05, 0.95), i % 2 ? '#f6ead0' : '#c9372f', at(x - 0.9 + i * 0.2, 2.42, z + 0.62, 0.42));
    // Lanterns beside the door.
    for (const x of [-1.15, 1.15]) (put(tube(0.02, 0.13, 0.12, 6), '#d9a441', at(x, 2.24, z + 0.42)), put(tube(0.13, 0.09, 0.05, 6), '#d9a441', at(x, 1.9, z + 0.42)), put(box(0.03, 0.03, 0.4), '#d9a441', at(x, 2.33, z + 0.28)));
    // Plants, a water pipe, a radio on a small table, a second table far left.
    for (const [x, d] of [[-1.75, -3.7], [1.75, -3.7], [-4.6, -2.4], [4.6, -2.4]]) {
      put(turned([[0.02, 0], [0.17, 0], [0.24, 0.34], [0.2, 0.36], [0.02, 0.34]], 14), '#c0673a', at(x, 0, d));
      for (let i = 0; i < 9; i++) put(ball(0.17, 8, 6), i % 2 ? '#3f8f4f' : '#2f7243', at(x + Math.cos(i * 2.4) * 0.19, 0.52 + (i % 4) * 0.14, d + Math.sin(i * 2.4) * 0.19, 0, i, 0, 1, 1.25, 0.8));
    }
    // A tuk-tuk, black and yellow, parked where nobody can pass.
    const near = (list, m) => list.forEach(([g, c, p, paintIt]) => put(g, c, m.clone().multiply(p), paintIt)),
      wheel = (x, d) => [[tube(0.16, 0.16, 0.1, 18), '#1c1a20', at(x, 0.16, d, 0, 0, Math.PI / 2)], [tube(0.08, 0.08, 0.11, 12), '#cfd3dd', at(x, 0.16, d, 0, 0, Math.PI / 2)]];
    const tuk = at(-3.55, 0, 0.1, 0, 0.72);
    near([
      ...wheel(-0.4, -0.45), ...wheel(0.4, -0.45), ...wheel(0, 0.62),
      [box(0.86, 0.34, 0.8), '#f2b81f', at(0, 0.36, -0.36)],
      [box(0.88, 0.07, 0.82), '#17151c', at(0, 0.22, -0.36)],
      [box(0.7, 0.12, 0.34), '#7a1f2b', at(0, 0.56, -0.5)],
      [box(0.7, 0.36, 0.09), '#7a1f2b', at(0, 0.75, -0.69, -0.12)],
      [box(0.52, 0.42, 0.34), '#f2b81f', at(0, 0.44, 0.44, -0.22)],
      [box(0.58, 0.05, 0.62), '#17151c', at(0, 0.2, 0.16)],
      [box(0.96, 0.07, 1.3), '#17151c', at(0, 1.26, -0.12)],
      [box(0.98, 0.09, 0.06), '#f2b81f', at(0, 1.24, 0.54)],
      ...[[-0.42, -0.72], [0.42, -0.72], [-0.36, 0.48], [0.36, 0.48]].map(([x, d]) => [tube(0.02, 0.02, 0.78, 7), '#17151c', at(x, 0.87, d)]),
      [box(0.66, 0.36, 0.015), '#7fb4cc', at(0, 0.92, 0.51, -0.05)],
      [ball(0.075, 12, 9), '#fff3b0', at(0, 0.52, 0.64)],
      [tube(0.016, 0.016, 0.5, 6), '#cfd3dd', at(0, 0.74, 0.36, 0, 0, Math.PI / 2)],
      ...[-1, 1].map((k) => [ball(0.05, 9, 7), '#e5383b', at(k * 0.32, 0.42, -0.77)]),
      ...[0, 1, 2, 3, 4, 5].map((k) => [ball(0.035, 8, 6), ['#ff5d7a', '#8fe3ff', '#b8ff9a'][k % 3], at(-0.4 + k * 0.16, 1.17, 0.56)]),
    ], tuk);
    // The koshary cart, with its glass box and its copper pots.
    const cart = at(3.6, 0, -0.1, 0, -0.75);
    near([
      ...wheel(-0.48, -0.1), ...wheel(0.48, -0.1),
      [box(1.15, 0.42, 0.62), '#d8432f', at(0, 0.52, 0)],
      [box(1.2, 0.06, 0.68), '#f4efe4', at(0, 0.75, 0)],
      ...[0, 1, 2, 3, 4].map((k) => [box(0.11, 0.3, 0.02), '#f2b81f', at(-0.44 + k * 0.22, 0.51, 0.315)]),
      [turned([[0.02, 0], [0.17, 0.01], [0.2, 0.16], [0.17, 0.2], [0.02, 0.2]], 18), '#c8783a', at(-0.34, 0.78, 0.02)],
      [turned([[0.02, 0], [0.17, 0.01], [0.2, 0.16], [0.17, 0.2], [0.02, 0.2]], 18), '#c8783a', at(0.08, 0.78, 0.02)],
      [dome(0.16, 0.5, 14, 6), '#e0a13a', at(-0.34, 0.95, 0.02, 0, 0, 0, 1, 0.55, 1)],
      [dome(0.16, 0.5, 14, 6), '#7a3a1c', at(0.08, 0.95, 0.02, 0, 0, 0, 1, 0.55, 1)],
      ...[0, 1, 2].map((k) => [turned([[0.01, 0], [0.07, 0.0], [0.1, 0.05], [0.09, 0.05]], 12), '#f4efe4', at(0.42, 0.78 + k * 0.035, 0.06)]),
      ...[[-0.54, -0.27], [0.54, -0.27], [-0.54, 0.27], [0.54, 0.27]].map(([x, d]) => [tube(0.017, 0.017, 0.78, 6), '#8a5a30', at(x, 1.15, d)]),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [box(0.16, 0.035, 0.84), k % 2 ? '#f4efe4' : '#d8432f', at(-0.56 + k * 0.16, 1.55, 0.02, 0.12)]),
    ], cart);
    // Hand painted signs. The paint of the tuk-tuk talks to you, as it should.
    add(plates([
      [0, 1.0, 0.24, cart.clone().multiply(at(0, 1.36, 0.36))],
      [2, 0.8, 0.15, tuk.clone().multiply(at(0, 1.265, 0.575))],
      [2, 0.76, 0.15, tuk.clone().multiply(at(0, 0.4, -0.775, 0, Math.PI))],
      [4, 1.5, 0.25, at(-2.9, 2.28, z + 0.27)],
      [1, 1.5, 0.25, at(2.9, 2.28, z + 0.27)],
      [3, 1.0, 0.17, at(-1.62, 1.25, z + 0.17)],
      [5, 0.8, 0.14, at(1.6, 1.25, z + 0.17)],
    ]), new MeshBasicMaterial({ map: labels() }));
    for (const [x, d] of [[3.0, -2.75], [-3.0, -2.75]]) {
      put(tube(0.42, 0.42, 0.05, 20), '#b98042', at(x, 0.62, d));
      put(tube(0.035, 0.05, 0.6, 8), '#5a2f1c', at(x, 0.31, d));
      put(tube(0.2, 0.24, 0.03, 14), '#5a2f1c', at(x, 0.02, d));
    }
    put(box(0.4, 0.26, 0.2), '#8a3b1d', at(-3.0, 0.79, -2.75, 0, 0.3)); // an old radio, for Umm Kulthum
    put(tube(0.09, 0.09, 0.02, 16), '#f3dba6', at(-2.97, 0.79, -2.65, Math.PI / 2, 0, -0.3));
    // Tea and mint on the other one.
    put(turned([[0.01, 0], [0.09, 0.01], [0.11, 0.09], [0.06, 0.16], [0.02, 0.2]], 14), '#cfd3dd', at(3.0, 0.645, -2.75));
    group.add((this.front = new Mesh(melt(parts), paint)));
    this.front.receiveShadow = false;

    // Everything that shines by itself.
    const shine = [];
    for (const x of [-2.9, 0, 2.9]) {
      const w = x ? 1.5 : 1.25, h = x ? 1.35 : 2.05, y = x ? 1.35 : 1.02;
      shine.push([box(w, h, 0.02), '#ffb545', at(x, y, z + 0.235), (a, b, _, c) => c.multiplyScalar(0.72 + (b / h) * 0.5)]);
      shine.push([new CircleGeometry(w / 2, 20, 0, Math.PI), '#ffca66', at(x, y + h / 2, z + 0.245)]);
    }
    for (const x of [-1.15, 1.15]) shine.push([tube(0.1, 0.08, 0.26, 6), '#ffd36b', at(x, 2.06, z + 0.42)]);
    const wires = [], bulbs = [];
    for (const [a, b, sag] of [[[-4.6, 3.2, -3.9], [4.6, 3.25, 1.2], 0.55], [[4.6, 3.2, -3.9], [-4.6, 3.25, 1.4], 0.55]])
      for (let i = 1; i < 15; i++) {
        const t = i / 15, p = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t - (k === 1 ? Math.sin(t * Math.PI) * sag : 0));
        if (Math.hypot(p[0], p[2]) < 0.9) continue;
        bulbs.push([ball(0.058, 12, 9), ['#ffe08a', '#ff8f6b', '#8fe3ff', '#b8ff9a', '#ff9ed2'][i % 5], at(p[0], p[1] - 0.09, p[2])]);
        wires.push([tube(0.012, 0.02, 0.06, 5), '#241a2c', at(p[0], p[1] - 0.02, p[2])]);
      }
    const glow = new MeshBasicMaterial({ vertexColors: true });
    this.bulbs = add(melt([...bulbs, ...wires]), glow);
    add(melt(shine), glow);
    // People and bottles inside, as shadows on the bright windows.
    const dark = [];
    for (const [x, s] of [[-3.2, 1], [-2.5, 0.9], [2.6, 1.05], [3.2, 0.85]]) (dark.push([ball(0.15, 12, 9), '#7a3512', at(x, 1.35 * s, z + 0.26, 0, 0, 0, 1, 1.1, 0.05)]), dark.push([ball(0.26, 12, 9), '#7a3512', at(x, 0.98 * s, z + 0.26, 0, 0, 0, 1, 1.1, 0.03)]));
    for (let i = 0; i < 7; i++) dark.push([box(0.06, 0.2 + (i % 3) * 0.05, 0.02), i % 2 ? '#8a3f16' : '#a5551d', at(-0.42 + i * 0.14, 1.5, z + 0.26)]);
    dark.push([box(1.05, 0.03, 0.03), '#7a3512', at(0, 1.38, z + 0.26)]);
    add(melt(dark), glow);
    this.sign = add(new PlaneGeometry(2.9, 0.72), new MeshBasicMaterial({ map: sign(signText), transparent: true }));
    this.sign.position.set(0, 2.86, z + 0.34);
    this.sign.rotation.x = -0.12;

    // Tea for everybody. The glasses can jump, so they are separate.
    this.tea = new InstancedMesh(melt([
      [turned([[0.012, 0.004], [0.036, 0.006], [0.031, 0.05], [0.041, 0.1], [0.037, 0.1], [0.028, 0.05], [0.012, 0.012]], 14), '#ffffff'],
      [turned([[0.0, 0.01], [0.032, 0.012], [0.028, 0.05], [0.035, 0.082], [0.0, 0.083]], 14), '#b4451a'],
      [tube(0.075, 0.055, 0.012, 18), '#e6e9f2', at(0, 0.0, 0)],
      [box(0.022, 0.022, 0.022), '#ffffff', at(0.05, 0.016, 0.01, 0, 0.5)],
      [pill(0.004, 0.09, 5, 2), '#d5d9e6', at(0.014, 0.1, 0, 0, 0, -0.4)],
    ]), clay({ rim: 0.5 }), 4);
    this.tea.castShadow = true;
    this.tea.frustumCulled = false;
    group.add(this.tea);
    this.cups = Array.from({ length: 4 }, () => ({ x: 0, z: 0, y: 0, v: 0, tilt: 0, away: null }));

    // The light over the player whose turn it is.
    this.beam = new Mesh(new CylinderGeometry(0.16, 0.72, 3.4, 28, 1, true).translate(0, 1.7, 0), new MeshBasicMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, side: BackSide, color: '#ffd98a',
      alphaMap: drawn(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); (g.addColorStop(0, '#000'), g.addColorStop(0.35, '#2c2c2c'), g.addColorStop(1, '#8a8a8a')); ((c.fillStyle = g), c.fillRect(0, 0, w, h)); }),
    }));
    this.pool = new Mesh(new PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2), new MeshBasicMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, color: '#ffcf70',
      map: drawn(256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 10, w / 2, w / 2, w / 2); (g.addColorStop(0, '#ffffff'), g.addColorStop(0.62, '#8a8a8a'), g.addColorStop(0.7, '#e8e8e8'), g.addColorStop(0.76, '#3a3a3a'), g.addColorStop(1, '#000')); ((c.fillStyle = g), c.fillRect(0, 0, w, w)); }),
    }));
    this.pool.position.y = 0.015;
    (this.beam.renderOrder = 3), (this.pool.renderOrder = 1);
    group.add(this.beam, this.pool);
    this.light = { x: 0, z: 0, wantX: 0, wantZ: 0, on: 0, want: 0 };

    this.chairs = [];
    this.chairShape = chair();
    this.paint = paint;
    this.cat = new Cat(paint);
    group.add(this.cat.root);
  }
  // spots: [{ x, z, angle }] for everybody at the table.
  seats(spots) {
    for (const c of this.chairs) this.group.remove(c);
    this.chairs = spots.map(({ x, z, angle }) => {
      const m = new Mesh(this.chairShape, this.paint);
      m.position.set(x, 0, z);
      m.rotation.y = angle;
      m.castShadow = true;
      this.group.add(m);
      return m;
    });
    this.cups.forEach((c, i) => {
      const s = spots[i];
      c.on = !!s;
      if (!s) return;
      const far = WIDE - 0.17, a = Math.atan2(s.x, s.z) + 0.46;
      ((c.x = Math.sin(a) * far), (c.z = Math.cos(a) * far));
    });
  }
  jump(power = 1) {
    for (const c of this.cups) ((c.v = (1.1 + Math.random() * 0.8) * power), (c.spin = (Math.random() - 0.5) * 3));
  }
  shine(spot) {
    const l = this.light;
    l.want = spot ? 1 : 0;
    if (spot) {
      ((l.wantX = spot.x), (l.wantZ = spot.z));
      if (l.on < 0.05) ((l.x = spot.x), (l.z = spot.z));
    }
  }
  update(dt, time) {
    const l = this.light, k = Math.min(1, dt * 8);
    ((l.x += (l.wantX - l.x) * k), (l.z += (l.wantZ - l.z) * k), (l.on += (l.want - l.on) * k));
    this.beam.position.set(l.x, 0, l.z);
    this.pool.position.set(l.x, 0.015, l.z);
    this.beam.visible = this.pool.visible = l.on > 0.02;
    this.beam.material.opacity = l.on * (0.34 + Math.sin(time * 3) * 0.04);
    this.pool.material.opacity = l.on * (0.6 + Math.sin(time * 3) * 0.12);
    this.cups.forEach((c, i) => {
      if (c.y > 0 || c.v > 0) {
        c.v -= 9 * dt;
        c.y += c.v * dt;
        c.tilt = Math.sin(c.y * 24) * 0.3 * (c.spin ?? 0);
        if (c.y <= 0) ((c.y = 0), (c.v = c.v < -0.7 ? -c.v * 0.35 : 0), (c.tilt = 0));
      }
      const p = c.away;
      Q.setFromAxisAngle(ZED, c.tilt);
      this.tea.setMatrixAt(i, M.compose(p ? V.copy(p) : V.set(c.x, TOP + 0.008 + c.y, c.z), Q, ONE.setScalar(c.on ? 1.35 : 0)));
    });
    this.tea.instanceMatrix.needsUpdate = true;
    this.sign.material.opacity = Math.sin(time * 1.7) > 0.985 || Math.sin(time * 23) * Math.sin(time * 0.9) > 0.93 ? 0.45 : 1;
    this.cat.update(dt, time);
  }
}
const M = new Matrix4(), Q = new Quaternion(), V = new Vector3(), ONE = new Vector3(), ZED = new Vector3(0, 0, 1);

/* ---- Mishmish ---- */

class Cat {
  constructor(paint) {
    const fur = '#f0913a', pale = '#ffe3c2',
      stripes = (x, y, z, c) => Math.sin(z * 42) > 0.55 && y > -0.02 && c.multiplyScalar(0.72);
    this.root = new Group();
    this.torso = new Mesh(melt([
      [pill(0.095, 0.2, 14, 8), fur, at(0, 0.2, 0, Math.PI / 2), (x, y, z, c) => Math.sin(y * 42) > 0.5 && c.multiplyScalar(0.72)],
      [ball(0.07, 12, 9), pale, at(0, 0.17, 0.11)],
    ]), paint);
    this.face = new Mesh(melt([
      [ball(0.1, 16, 12), fur, at(0, 0, 0, 0, 0, 0, 1.1, 0.95, 0.95), stripes],
      ...[-1, 1].flatMap((s) => [
        [tube(0, 0.042, 0.08, 4), fur, at(s * 0.062, 0.1, 0, 0, 0.78, -s * 0.22)],
        [ball(0.03, 12, 9), '#eaffb0', at(s * 0.042, 0.018, 0.078, 0, 0, 0, 1, 1.1, 0.6)],
        [ball(0.013, 8, 6), '#141014', at(s * 0.042, 0.018, 0.096, 0, 0, 0, 0.6, 1.5, 0.5)],
        [ball(0.03, 10, 8), pale, at(s * 0.022, -0.035, 0.083, 0, 0, 0, 1, 0.75, 0.8)],
      ]),
      [ball(0.012, 8, 6), '#e0606e', at(0, -0.015, 0.105)],
    ]), paint);
    this.legs = [0, 1, 2, 3].map((i) => {
      const m = new Mesh((this.leg ??= melt([[pill(0.028, 0.11, 8, 4), fur, at(0, -0.07, 0)], [ball(0.034, 9, 7), pale, at(0, -0.145, 0.012)]])), paint);
      m.position.set(i % 2 ? 0.055 : -0.055, 0.165, i < 2 ? 0.115 : -0.115);
      return m;
    });
    this.tail = new Mesh(melt(Array.from({ length: 7 }, (_, i) => [ball(0.032 - i * 0.0016, 8, 6), i === 6 ? pale : fur, at(0, i * 0.045, -Math.sin(i * 0.35) * 0.05)])), paint);
    this.tail.position.set(0, 0.24, -0.19);
    for (const m of [this.torso, this.face, this.tail, ...this.legs]) ((m.castShadow = true), this.root.add(m));
    this.root.scale.setScalar(1.25);
    this.t = 0;
    this.path = null;
    this.wait = 5;
    this.root.visible = false;
    this.busy = false; // a scene plays with the cat
    this.walk = 0;
    this.sit = 0;
  }
  update(dt, time) {
    this.t += dt;
    if (!this.busy) {
      if (this.path) {
        // Walks along a circle around the table.
        this.path.a += (dt * 0.62 * this.path.way) / this.path.r;
        const { a, r, way } = this.path;
        this.root.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
        this.root.rotation.y = a + (way > 0 ? Math.PI / 2 : -Math.PI / 2);
        this.walk = 1;
        if (Math.abs(a - this.path.end) < 0.05) ((this.path = null), (this.wait = 9 + Math.random() * 16), (this.root.visible = false));
      } else if ((this.wait -= dt) < 0) {
        const way = Math.random() < 0.5 ? 1 : -1, a = way > 0 ? Math.PI * 0.55 : Math.PI * 1.45;
        this.path = { a, end: a + way * Math.PI * 0.9, r: 2.95, way };
        this.root.visible = true;
      }
    }
    const s = this.t * 9;
    this.legs.forEach((l, i) => (l.rotation.x = Math.sin(s + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.6 * this.walk + (this.paw && i === 1 ? this.paw : 0)));
    this.torso.position.y = Math.abs(Math.sin(s)) * 0.008 * this.walk;
    this.face.position.set(0, 0.31 + Math.sin(this.t * 2.2) * 0.004, 0.17);
    this.face.rotation.set(0, this.look ?? Math.sin(time * 0.7) * 0.4, this.tilt ?? 0);
    this.tail.rotation.set(-0.45, 0, Math.sin(time * 2.6) * 0.45);
  }
}
