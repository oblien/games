// Ponds, lava and ice of a world: one mesh, one material. The far bank is painted as a wall, so the water lies below the lawn.
// Two things wait here for the arena's own event (uSleep): the lava river of the Lava Basin and the ice pond that grows in a blizzard.
import * as THREE from 'three';
import { DAYLIGHT } from './shade.js';
import { insideArena, insideOf } from './paint.js';

const KIND = { water: 0, lava: 1, ice: 2 }, RIVER = 3;
const VERT = /* glsl */ `
attribute vec4 aShore; // metres to the shore, outward direction x and z, kind. River: metres to the bank, way along it, metres from its middle, 3 and how deep it is in the pool
uniform vec3 uSleep;
uniform vec3 uPond; // centre of the ice, how much larger it gets
varying vec4 vShore;
varying vec3 vWorld;
void main() {
  vShore = aShore;
  vWorld = position;
  if (aShore.w == 2.0) vWorld.xz = uPond.xy + (vWorld.xz - uPond.xy) * (1.0 + uPond.z * uSleep.x);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}
`;
const FRAG = /* glsl */ `
${DAYLIGHT}
uniform vec3 uDeep, uShallow, uBank, uHorizon, uSleep;
varying vec4 vShore;
varying vec3 vWorld;
vec2 hash22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
/** Distance to the border between rounded cells. */
float net(vec2 p, float speed) {
  vec2 i = floor(p), f = fract(p);
  float a = 8.0, b = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), h = hash22(i + g);
    float d = length(g + 0.5 + 0.38 * sin(uTime * speed + h * 6.2832) - f);
    if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  return b - a;
}
void main() {
  vec2 p = vWorld.xz;
  float kind = vShore.w, wall = kind > 2.5 ? 0.0 : max(0.0, -vShore.z) * (kind > 1.5 ? 0.16 : 0.62), e = vShore.x - wall;
  vec3 col;
  float shade = mowerShade(p);
  if (kind > 2.5) { // The lava river: first a glowing crack, then it breaks open from the middle
    float run = uSleep.x, there = smoothstep(0.0, 0.12, max(run, uSleep.y)), flow = vShore.y;
    float jag = sin(flow * 2.3) * 0.09 + sin(flow * 5.1 + 1.0) * 0.06 + sin(flow * 0.7 + uTime * 0.8) * 0.05;
    float wet = (vShore.w - 3.0) * 1.2; // metres inside of the pool: there its own lava goes on
    e = min(vShore.x + jag * 0.8, (mix(0.13 + 0.07 * sin(uTime * 9.0 + flow * 1.7), 1.3, run * run * (3.0 - 2.0 * run)) - abs(vShore.z + jag * (1.0 - run))) * there);
    if (there < 0.01 || e < 0.0 || wet > 0.8) discard;
    float n = net(vec2(flow * 0.5 - uTime * 1.15, vShore.z * 0.72 + sin(flow * 0.6 - uTime) * 0.25), 0.5), heat = 1.0 - smoothstep(0.02, 0.4, n);
    col = mix(vec3(0.95, 0.16, 0.015), vec3(1.0, 0.7, 0.12), heat * heat);
    col = mix(col, vec3(1.0, 0.95, 0.6), 1.0 - smoothstep(0.0, 0.07, n));
    col = mix(col, vec3(0.28, 0.05, 0.03), smoothstep(0.36, 0.55, n) * 0.6 * run);
    col = mix(vec3(1.0, 0.8, 0.3) * (0.85 + 0.25 * sin(uTime * 11.0 + flow)), col, run);
    col = mix(col, vec3(1.0, 0.86, 0.35), smoothstep(0.15, 0.7, wet));
    col = mix(vec3(0.16, 0.05, 0.04), col, smoothstep(0.0, mix(0.03, 0.2, run), e + max(0.0, wet) * 2.0));
    e = 1.0;
    shade *= 0.4;
  } else if (kind < 0.5) {
    float wave = sin(p.x * 0.9 + uTime * 0.8) * sin(p.y * 1.1 - uTime * 0.6);
    col = mix(uShallow, uDeep, smoothstep(0.15, 2.3, e + wave * 0.18));
    float n = net(p * vec2(0.55, 0.72) + vec2(uTime * 0.05, 0.0), 0.7);
    float patches = smoothstep(-0.35, 0.75, sin(p.x * 0.37 + uTime * 0.13) * sin(p.y * 0.41 - uTime * 0.11) + 0.3 * sin(p.x * 0.9 - p.y * 0.7));
    col = mix(col, mix(uShallow, vec3(1.0), 0.3), (1.0 - smoothstep(0.02, 0.02 + 0.05 * patches, n)) * 0.55 * patches);
    col = mix(col, mix(uShallow, uHorizon, 0.4), 0.05 + 0.07 * wave);
    float lap = e - 0.16 - 0.07 * sin(uTime * 1.4 + p.x * 1.3 + p.y * 0.7);
    col = mix(col, vec3(1.0), (1.0 - smoothstep(0.05, 0.11, abs(lap))) * 0.85);
    col = mix(col, vec3(1.0), (1.0 - smoothstep(0.03, 0.07, abs(e - 0.62 - 0.12 * sin(uTime * 1.1 + p.x)))) * 0.4 * smoothstep(-0.1, 0.5, sin(p.x * 2.1 + p.y * 1.7 + uTime * 0.4)));
    float spark = step(0.992, hash22(floor(p * 3.2)).x) * pow(max(0.0, sin(uTime * 2.4 + hash22(floor(p * 3.2)).y * 40.0)), 12.0);
    vec2 star = abs(fract(p * 3.2) - 0.5);
    col += spark * smoothstep(0.5, 0.0, star.x + star.y);
  } else if (kind < 1.5) {
    vec2 q = p * 0.62 + vec2(sin(p.y * 0.5 + uTime * 0.23), cos(p.x * 0.45 - uTime * 0.2)) * 0.5;
    float n = net(q, 0.35), heat = 1.0 - smoothstep(0.02, 0.34, n);
    col = mix(vec3(0.93, 0.13, 0.015), vec3(1.0, 0.72, 0.12), heat * heat);
    col = mix(col, vec3(1.0, 0.95, 0.6), 1.0 - smoothstep(0.0, 0.07, n));
    float crust = smoothstep(0.34, 0.5, n);
    col = mix(col, vec3(0.25, 0.05, 0.03), crust * 0.72);
    col = mix(vec3(1.0, 0.86, 0.35), col, smoothstep(0.05, 0.4, e));
    col *= 0.94 + 0.1 * sin(uTime * 1.7);
    shade *= 0.4;
  } else {
    col = mix(vec3(0.72, 0.91, 0.98), vec3(0.42, 0.74, 0.92), smoothstep(0.2, 3.4, e));
    float n = net(p * 0.36, 0.0);
    col = mix(col, vec3(1.0), (1.0 - smoothstep(0.012, 0.045, n)) * 0.75);
    float gloss = fract((p.x + p.y * 0.55) * 0.16);
    col = mix(col, vec3(1.0), (smoothstep(0.1, 0.12, gloss) * smoothstep(0.24, 0.22, gloss) + smoothstep(0.28, 0.29, gloss) * smoothstep(0.32, 0.31, gloss)) * 0.38);
    col = mix(vec3(1.0), col, smoothstep(0.06, 0.2, e));
  }
  if (e < 0.0) {
    vec3 bank = kind < 0.5 ? uBank : kind < 1.5 ? vec3(0.09, 0.05, 0.055) : vec3(0.55, 0.76, 0.88);
    col = bank * mix(0.5, 0.95, smoothstep(-wall, 0.0, e) * 0.25 + 0.75 * smoothstep(0.0, -wall, e));
    if (kind > 0.5 && kind < 1.5) col = mix(col, vec3(1.0, 0.35, 0.05), smoothstep(-wall, 0.0, e) * 0.8);
  }
  col = (kind > 0.5 && kind < 1.5) || kind > 2.5 ? col * (1.0 - 0.3 * shade) : daylight(col, p, shade);
  gl_FragColor = vec4(mix(col, uFogColor, fogAt(vWorld)), 1.0);
  #include <colorspace_fragment>
}
`;
const RINGS = [1, 0.93, 0.82, 0.62, 0.32], AROUND = 44;

/** Discs of all liquid props as plain arrays. Works in Node. */
export function liquidGeometry(props) {
  const position = [], shore = [], index = [];
  for (const p of props) {
    if (!(p.kind in KIND)) continue;
    const kind = KIND[p.kind], first = position.length / 3, small = Math.min(p.rx, p.rz);
    for (const r of RINGS)
      for (let k = 0; k < AROUND; k++) {
        const t = (k / AROUND) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), l = Math.hypot(c / p.rx, s / p.rz) || 1;
        position.push(p.x + c * p.rx * r, 0.02, p.z + s * p.rz * r);
        shore.push((1 - r) * small, (c / p.rx / l) * r, (s / p.rz / l) * r, kind);
      }
    const middle = position.length / 3;
    position.push(p.x, 0.02, p.z);
    shore.push(small, 0, 0, kind);
    for (let n = 0; n < RINGS.length; n++)
      for (let k = 0; k < AROUND; k++) {
        const a = first + n * AROUND + k, b = first + n * AROUND + ((k + 1) % AROUND);
        if (n === RINGS.length - 1) index.push(a, middle, b);
        else index.push(a, a + AROUND, b, b, a + AROUND, b + AROUND);
      }
  }
  return { position, shore, index };
}
/** The lava river as a ribbon along the middle of its boxes, clipped at the fence. Works in Node. */
export function riverGeometry(arena) {
  const parts = arena.props.filter((p) => p.kind === 'river'), out = { position: [], shore: [], index: [] };
  if (!parts.length) return out;
  const inside = insideArena(arena), pool = arena.props.filter((p) => p.kind === 'lava').map(insideOf), half = parts[0].rz + 0.12;
  // The boxes overlap by 0.4 m at every bend (see crack() in arenas.js): back to the points between them.
  const line = parts.flatMap((p, k) => { const h = p.rx - 0.4, c = Math.cos(p.turn) * h, s = Math.sin(p.turn) * h; return k ? [[p.x + c, p.z - s]] : [[p.x - c, p.z + s], [p.x + c, p.z - s]]; });
  const rows = [];
  let way = 0;
  for (let k = 1; k < line.length; k++) {
    const [ax, az] = line[k - 1], [bx, bz] = line[k], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 0.7));
    for (let i = k > 1 ? 1 : 0; i <= n; i++) {
      // Around a bend the ribbon turns halfway between both directions.
      const next = i === n && k < line.length - 1 ? [line[k + 1][0] - bx, line[k + 1][1] - bz] : [bx - ax, bz - az], m = Math.hypot(...next) || 1;
      const dx = (bx - ax) / l + next[0] / m, dz = (bz - az) / l + next[1] / m, d = Math.hypot(dx, dz) || 1;
      rows.push({ x: ax + ((bx - ax) * i) / n, z: az + ((bz - az) * i) / n, nx: -dz / d, nz: dx / d, way: way + (l * i) / n });
    }
    way += l;
  }
  const across = [-1, -0.6, 0, 0.6, 1];
  let last = -1;
  for (const r of rows) {
    if (inside(r.x, r.z) < -0.35) { last = -1; continue; }
    const first = out.position.length / 3;
    for (const u of across) {
      const x = r.x + r.nx * u * half, z = r.z + r.nz * u * half, wet = pool.reduce((m, d) => Math.max(m, d(x, z)), -9);
      out.position.push(x, 0.03, z);
      out.shore.push(Math.min(half - Math.abs(u) * half, inside(x, z) + 0.1), r.way, u * half, RIVER + Math.min(0.99, Math.max(0, wet) / 1.2));
    }
    if (last >= 0) for (let c = 0; c < across.length - 1; c++) index4(out.index, last + c, last + c + 1, first + c, first + c + 1);
    last = first;
  }
  return out;
}
const index4 = (index, a, b, c, d) => index.push(a, b, c, b, d, c);

export function createLiquid(stage, theme, arena) {
  const { props } = arena, { position, shore, index } = liquidGeometry(props), river = riverGeometry(arena), corners = position.length / 3;
  position.push(...river.position);
  shore.push(...river.shore);
  for (const i of river.index) index.push(corners + i);
  if (!index.length) return null;
  // The blizzard makes the pond as large as the sleeping prop around it.
  const freeze = props.find((p) => p.kind === 'freeze'), pond = freeze && props.find((p) => p.kind === 'ice');
  const g = new THREE.BufferGeometry(), c = (hex) => ({ value: new THREE.Color(hex) });
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 4));
  g.setIndex(index);
  g.computeBoundingSphere();
  const water = theme.water[0] === '#ff5a10' ? ['#1f7fd6', '#5fd6f2'] : theme.water;
  const material = new THREE.ShaderMaterial({ name: 'Liquid', uniforms: { ...stage.uniforms, uDeep: c(water[0]), uShallow: c(water[1]), uBank: c(theme.soil), uHorizon: c(theme.noon.horizon), uPond: { value: new THREE.Vector3(freeze?.x ?? 0, freeze?.z ?? 0, pond ? freeze.rx / pond.rx - 1 : 0) } }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, material);
  mesh.matrixAutoUpdate = false;
  mesh.renderOrder = -0.5;
  stage.scene.add(mesh);
  return { mesh, dispose: () => (mesh.removeFromParent(), g.dispose(), material.dispose()) };
}
