// OWNER: look. The mountains round the town and the arena: meadow foothills, wooded ridges, then snow peaks, each paler
// than the one before. One height field per layer, cut into sectors so only the ones in view are drawn. Snow, rock, woods
// and light are painted per pixel by one small unlit shader, so the snow line stays crisp at any distance.
import THREE from './three.js';
import {
  makeRng
} from './textures.js';
import {
  SKY_SUN
} from './style.js';

function noise2(seed) {
  const r = makeRng(seed),
    grid = Float32Array.from({
      length: 4096
    }, () => r());
  const at = (x, y) => grid[(x & 63) + (y & 63) * 64],
    ease = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = ease(x - i),
      v = ease(y - j);
    const a = at(i, j),
      b = at(i, j + 1);
    return (a + (at(i + 1, j) - a) * u) * (1 - v) + (b + (at(i + 1, j + 1) - b) * u) * v;
  };
}
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// near, far: radii; rise: where the crest stands between them; low..high: crest heights; size: width of a peak in metres
const LAYERS = [{
    kind: 2,
    near: 192,
    far: 304,
    rise: .6,
    low: 36,
    high: 90,
    size: 84,
    steps: 720,
    rows: 26,
    sharp: 1
  },
  {
    kind: 1,
    near: 142,
    far: 206,
    rise: .58,
    low: 15,
    high: 41,
    size: 44,
    steps: 560,
    rows: 18,
    sharp: .55
  },
  {
    kind: 0,
    near: 104,
    far: 152,
    rise: .55,
    low: 3,
    high: 15,
    size: 40,
    steps: 400,
    rows: 12,
    sharp: 0
  },
];

let shared;

function rangeMaterial() {
  if (shared) return shared;
  shared = new THREE.ShaderMaterial({
    fog: false,
    uniforms: {
      uSun: {
        value: new THREE.Vector3(SKY_SUN.x, SKY_SUN.y, SKY_SUN.z).normalize()
      }
    },
    vertexShader: `attribute vec3 land; varying vec3 vN, vP, vLand;
void main() { vN = normal; vP = position; vLand = land; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    // land: x = kind (0 meadow, 1 woods, 2 peaks), y = height share of the crest, z = broad variation
    fragmentShader: `varying vec3 vN, vP, vLand; uniform vec3 uSun;
float h2(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
// rounded tree tops: distance to the nearest crown in a jittered grid; x = crown light, y = edge shade
float crowns(vec2 p) { vec2 i = floor(p), f = fract(p); float m = 1.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), d = g + .25 + .5 * vec2(h2(i + g), h2(i + g + 17.)) - f; m = min(m, dot(d, d)); } return 1. - sqrt(m); }
void main() {
  vec3 n = normalize(vN); float kind = vLand.x, h = vLand.y, around = atan(vP.z, vP.x) * 90.;
  float broad = n2(vP.xz * .07), fine = n2(vP.xz * .33 + vP.y * .21);
  float sun = dot(n, uSun), lit = smoothstep(-.12, .62, sun + (fine - .5) * .16);
  vec3 warm = vec3(1.16, 1.02, .80), cool = vec3(.36, .47, .76), light = mix(cool, warm, lit);
  // rock in slanting strokes, warm in the sun and violet in the shade
  float strokes = n2(vec2(around * 1.7 + vP.y * .5, vP.y * .75));
  vec3 rock = mix(vec3(.15, .17, .27), vec3(.36, .33, .37), strokes);
  vec3 meadow = mix(vec3(.17, .36, .075), vec3(.36, .52, .12), smoothstep(.25, .75, broad));
  float c = crowns(vec2(around * (kind > 1.5 ? 1.3 : .9), vP.y * .5 + length(vP.xz) * .15) + 1.6 * vec2(broad, fine));
  vec3 wood = mix(vec3(.045, .15, .085), vec3(.12, .28, .085), smoothstep(.15, 1., c) * (.35 + .4 * lit) + .3 * broad);
  vec3 a;
  if (kind < .5) a = mix(meadow, wood * 1.25, smoothstep(.47, .56, vLand.z + (fine - .5) * .22));
  else if (kind < 1.5) a = mix(mix(wood, meadow * .8, smoothstep(.66, .72, vLand.z + (fine - .5) * .16)), rock, smoothstep(.30, .16, n.y - .28 * h + (fine - .5) * .2) * smoothstep(.35, .6, h));
  else {
    a = mix(wood * .85, rock, smoothstep(.26, .40, h + (fine - .5) * .22 + (.72 - n.y) * .18));
    float snow = smoothstep(.0, .05, h - .60 + (n.y - .60) * 1.05 + (fine - .5) * .22 + (strokes - .5) * .16);
    a = mix(a, vec3(.98, .97, .98), snow);
    light = mix(light, mix(vec3(.44, .60, .93), vec3(1.20, 1.08, .92), lit), snow);
  }
  vec3 col = a * light;
  // air: each layer paler, with mist lying in the valleys between them
  float air = kind < .5 ? .08 : kind < 1.5 ? .22 : .27;
  air = mix(min(.9, air + .42), air, smoothstep(.0, .58, h));
  col = mix(col, vec3(.47, .72, .98), air);
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  return shared;
}

/** calm(angle) -> 0..1: how far to press the land down in a direction (open lanes, a gate, a landmark). */
export function mountainRange(scene, cx, cz, {
  seed = 5,
  calm = () => 0,
  layers = [0, 1, 2],
  light = false
} = {}) {
  const root = new THREE.Group();
  root.name = 'Mountain range';
  root.position.set(cx, 0, cz);
  const SECTORS = 8,
    mat = rangeMaterial();
  for (const li of layers) {
    const L = LAYERS[li],
      n = noise2(seed * 31 + li * 7),
      ext = L.far - L.near;
    const across = Math.round(L.steps * (light ? .5 : 1) / SECTORS) * SECTORS,
      rows = light ? Math.round(L.rows * .6) : L.rows;
    const crest = a => { // broad swell round the horizon: groups of peaks with passes between them
      const x = Math.cos(a) * 2.1 + 9,
        y = Math.sin(a) * 2.1 + 9,
        k = .62 * n(x, y) + .38 * n(x * 2.3 + 5, y * 2.3);
      return (L.low + (L.high - L.low) * smooth(.24, .76, k)) * (1 - .62 * calm(a));
    };
    const height = (x, z, r, top) => {
      const t = (r - L.near) / ext,
        u = x / L.size + 20,
        v = z / L.size + 20;
      const wx = u + .35 * n(u * 1.7 + 3, v * 1.7),
        wz = v + .35 * n(u * 1.7, v * 1.7 + 9);
      let sum = 0,
        amp = 1,
        f = 1,
        all = 0,
        prev = 1;
      for (let o = 0; o < 5; o++) { // ridged: sharp crests with spurs running down from them
        const ridge = 1 - Math.abs(2 * n(wx * f + o * 11, wz * f + o * 5) - 1),
          soft = n(wx * f + o * 11, wz * f + o * 5);
        const q = soft + (ridge * ridge - soft) * L.sharp;
        sum += q * amp * prev;
        all += amp;
        prev = L.sharp ? .35 + .65 * q : 1;
        amp *= .5;
        f *= 2.05;
      }
      const body = smooth(0, L.rise, t) * (1 - .8 * smooth(L.rise, 1.05, t));
      return top * body * (.47 + .78 * sum / all) - 2.5;
    };
    for (let s = 0; s < SECTORS; s++) {
      const w = across / SECTORS + 1,
        pos = new Float32Array(w * (rows + 1) * 3),
        land = new Float32Array(pos.length),
        idx = [];
      const nor = new Float32Array(pos.length),
        e = ext / rows * .5,
        N = new THREE.Vector3();
      for (let j = 0, p = 0; j <= rows; j++)
        for (let i = 0; i < w; i++, p += 3) {
          const a = (s * (w - 1) + i) / across * Math.PI * 2,
            r = L.near + ext * j / rows,
            x = Math.cos(a) * r,
            z = Math.sin(a) * r,
            top = crest(a);
          const y = height(x, z, r, top);
          pos[p] = x;
          pos[p + 1] = y;
          pos[p + 2] = z;
          const at = (dx, dz) => height(x + dx, z + dz, Math.hypot(x + dx, z + dz), top);
          N.set(at(-e, 0) - at(e, 0), 2 * e, at(0, -e) - at(0, e)).normalize();
          nor[p] = N.x;
          nor[p + 1] = N.y;
          nor[p + 2] = N.z;
          land[p] = L.kind;
          land[p + 1] = Math.max(0, y) / (L.kind === 2 ? 62 : L.high);
          land[p + 2] = .6 * n(x * .045 + 7, z * .045) + .4 * n(x * .11, z * .11 + 4);
          if (i && j) {
            const d = p / 3,
              c = d - 1,
              b = d - w;
            idx.push(b - 1, c, b, b, c, d);
          }
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      g.setAttribute('land', new THREE.BufferAttribute(land, 3));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat);
      m.name = 'range-' + L.kind;
      m.renderOrder = 850 + L.kind; // after everything built, nearest layer first, before the sky
      m.matrixAutoUpdate = false;
      root.add(m);
    }
  }
  scene.add(root);
  root.updateMatrixWorld(true);
  return root;
}