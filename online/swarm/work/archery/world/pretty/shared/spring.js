import T from './three.js';
import {
  makeRng
} from './textures.js';
import {
  comfort
} from '../fx/comfort.js';
import {
  YARD
} from '../town/layout.js';

const tau = Math.PI * 2;
// The same plant shapes are instanced across both worlds. Fronds grow along a
// curved spine. Their two sides are staggered and lighten towards the tips.
function borderPlant(flowering) {
  const random = makeRng(flowering ? 306 : 704);
  const vertices = [],
    colors = [],
    normals = [],
    indices = [];

  function point(p, color, brightness, dx = 0, dz = 0) {
    vertices.push(...p);
    normals.push(dx, 1, dz);
    colors.push(color.r * brightness, color.g * brightness, color.b * brightness);
    return vertices.length / 3 - 1;
  }

  function strip(a, b, c, d) {
    indices.push(a, b, c, a, c, d);
  }
  const shade = new T.Color('#395f49'),
    leaf = new T.Color(),
    violet = new T.Color('#9c7cdd');
  const count = comfort.coarse ? 5 : 8;
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + .35 * random(),
      x = Math.cos(a),
      z = Math.sin(a);
    const height = (.22 + .23 * random()) * (flowering ? .7 : 1);
    const reach = .38 + random() * .31;
    leaf.set(['#7ba657', '#478568', '#81a846', '#429161'][i % 4]);
    const node = (t, side = 0, offset = 0, brightness = 1, paint = leaf) => {
      const d = reach * t;
      return point([x * d - z * side, height * (2.7 * t - 2.13 * t * t) + offset, z * d + x * side],
        paint, brightness, x * .19 - z * side * 2, z * .19 + x * side * 2);
    };
    let l = node(0, -.009, 0, .6, shade),
      r = node(0, .009, 0, .6, shade);
    const segments = flowering ? 3 : comfort.coarse ? 4 : 6;
    for (let j = 1; j <= segments; j++) {
      const t = j / segments,
        light = .51 + .68 * t;
      const w = flowering ? .102 * Math.sin(Math.PI * t) : .011 * (1.12 - t);
      const u = node(t, -w, -w * .45, light),
        v = node(t, w, -w * .32, light * .88);
      strip(l, r, v, u);
      if (!flowering)
        for (const side of [-1, 1]) {
          const width = side * (.043 + .078 * Math.sin(t * Math.PI));
          const base = side < 0 ? l : r,
            end = side < 0 ? u : v;
          const p = node(t - .05, width * .73, .002, light * .84);
          const tip = node(t + .04 + side * .023, width, .035, light * 1.16);
          strip(base, p, tip, end);
        }
      l = u;
      r = v;
    }
    if (!flowering || i >= 4) continue;
    // Salvia spikes with a gradient from deep violet to lilac buds.
    const h = .48 + .32 * random(),
      lean = .075 + random() * .11;
    const stem = (t, side, rad = 0, dy = 0, c = shade, b = 1) =>
      point([x * (lean * t + rad) - z * side, t * h + dy, z * (lean * t + rad) + x * side], c, b);
    strip(stem(0, -.008), stem(0, .008), stem(1, .004), stem(1, -.004));
    for (let j = 0; j < 10; j++) {
      const t = j / 10,
        y = .55 + .45 * t,
        side = (j % 2 ? 1 : -1) * (.066 - .036 * t),
        value = .59 + t;
      strip(stem(y, 0, 0, 0, violet, value * .63), stem(y, side * .47, -.028, .027, violet, value),
        stem(y, side, 0, .059, violet, value * 1.47), stem(y, side * .56, .028, .025, violet, value));
    }
  }
  const geo = new T.BufferGeometry();
  for (const [key, data] of [
      ['position', vertices],
      ['color', colors],
      ['normal', normals]
    ]) {
    geo.setAttribute(key, new T.Float32BufferAttribute(data, 3));
  }
  geo.setIndex(indices);
  return geo;
}

let shapes;
export function plantBorders(root, beds, arena) {
  const random = makeRng(arena ? 909 : 321);
  const groups = [
    [],
    []
  ];

  function plant(x, z, s, bloom) {
    groups[bloom ? 1 : 0].push([x, z, s, random() * tau]);
  }
  if (arena) {
    // A broken understory in the shade of the trees outside the rail.
    for (const [x, z, r] of beds) {
      const start = random() * tau;
      for (let j = 0; j < (comfort.coarse ? 6 : 10); j++) {
        const a = start + j * 2.4,
          d = (.47 + random() * 1.17) * r;
        plant(x + Math.cos(a) * d, z + Math.sin(a) * d, (.72 + random() * .93) * r, j === 1 && random() < .72);
      }
    }
  } else {
    // Plant in drifts along the actual rails. Keep the inner lanes clear,
    // including the full span of the sliding target.
    for (const side of [-1, 1]) {
      const edge = side < 0 ? YARD.range.x0 : YARD.range.x1;
      for (let z = YARD.line + 1; z < YARD.backstop.z - 1; z += 2.2 + random() * 3.3) {
        const n = 4 + Math.floor(random() * 6);
        for (let k = 0; k < n; k++) {
          const t = k / n,
            offset = .34 + random() * 1.05;
          plant(edge - side * offset, z + (t - .5) * 3.55, .65 + .71 * Math.sin(Math.PI * t) * random(), k % 3 === 1);
        }
      }
    }
  }
  shapes ??= [borderPlant(false), borderPlant(true)];
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide
  });
  mat.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
  };
  const obj = new T.Object3D(),
    color = new T.Color();
  groups.forEach((list, type) => {
    if (!list.length) return;
    const m = new T.InstancedMesh(shapes[type], mat, list.length);
    list.forEach(([x, z, s, a], i) => {
      obj.position.set(x, 0, z);
      obj.scale.set(s, s * (.82 + random() * .41), s);
      obj.rotation.y = a;
      obj.updateMatrix();
      m.setMatrixAt(i, obj.matrix);
      m.setColorAt(i, color.setRGB(.79 + random() * .31, .83 + random() * .19, .76 + random() * .27));
    });
    m.receiveShadow = true;
    m.name = type ? 'border-salvia' : 'border-ferns';
    root.add(m);
  });
}