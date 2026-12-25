// Pitch wall: painted barrier, gold frames and glass, exactly where the ball bounces. The glass rings where it is hit. Seen from outside it steps aside,
// so a camera behind the goal always sees the match. Owner: arena.
import { patchMaterial } from '../../../../../shared/gfx.js';
import { createBuilder } from './builder.js';
import { wallCorners } from './shape.js';

export const WALL = { barrier: 0.95, glass: 3.3, field: 8.5, hits: 4 };
/** Barrier, posts and rails as arrays: only faces that look at the pitch, plus the sides of the posts. */
export function buildWall(id, { barrier = WALL.barrier, glass = WALL.glass, every = 3.1 } = {}) {
  const corners = wallCorners(id), g = createBuilder((x, y, z, nx, ny) => { const k = 1.05 + 0.25 * ny; return [k, k * 0.98, k * 1.02]; }), panes = [], wall = [];
  let run = 0;
  corners.forEach(([x0, z0], c) => {
    const [x1, z1] = corners[(c + 1) % 8], len = Math.hypot(x1 - x0, z1 - z0), tx = (x1 - x0) / len, tz = (z1 - z0) / len, ix = -tz, iz = tx, n = Math.max(1, Math.round(len / every)); // (ix, iz) points at the pitch
    const at = (s, y, k = 0) => [x0 + tx * s + ix * k, y, z0 + tz * s + iz * k];
    const mark = (count) => { while (wall.length < count * 2) wall.push(c, 0); };
    for (let i = 0; i < n; i++) {
      const a = (len * i) / n, b = (len * (i + 1)) / n, u = Math.round((run + a) / 2.3) * 2.3;
      g.strip(at(a, 0), at(b, 0), at(b, barrier), at(a, barrier), 'barrier', u, u + 2.3 * Math.max(1, Math.round((b - a) / 2.3)));
      g.strip(at(a, barrier, 0.05), at(b, barrier, 0.05), at(b, barrier, -0.16), at(a, barrier, -0.16), 'gold', 0, b - a);
      g.strip(at(a, glass - 0.09, 0.03), at(b, glass - 0.09, 0.03), at(b, glass + 0.05, 0.03), at(a, glass + 0.05, 0.03), 'gold', 0, b - a);
      panes.push([at(a, barrier), at(b, barrier), a, b, c]);
    }
    for (let i = 0; i <= n; i++) {
      const s = (len * i) / n, w = i === 0 || i === n ? 0.13 : 0.075, h = i === 0 || i === n ? glass + 0.75 : glass + 0.28, f = 0.07;
      g.strip(at(s - w, 0, f), at(s + w, 0, f), at(s + w * 0.7, h, f), at(s - w * 0.7, h, f), 'gold', 0, 0.3);
      g.strip(at(s + w, 0, f), at(s + w, 0, -0.1), at(s + w * 0.7, h, -0.1), at(s + w * 0.7, h, f), 'gold', 0, 0.2, [0.6, 0.55, 0.55]);
      g.strip(at(s - w, 0, -0.1), at(s - w, 0, f), at(s - w * 0.7, h, f), at(s - w * 0.7, h, -0.1), 'gold', 0, 0.2, [0.6, 0.55, 0.55]);
      if (i === 0 || i === n) g.face([at(s - 0.07, glass + 0.2, f + 0.02), at(s, glass + 0.02, f + 0.02), at(s + 0.07, glass + 0.2, f + 0.02), at(s, glass + 0.55, f + 0.02)], [[400, 18], [400, 18], [400, 18], [400, 18]], [1.4, 1.4, 1.4]);
    }
    run += len;
    mark(g.pos.length / 3);
  });
  return { arrays: g.arrays(), side: new Float32Array(wall.filter((_, i) => i % 2 === 0)), panes, corners };
}
/** Hides what is behind the camera: the wall steps aside when the camera leaves the pitch on that side. Vertex code, needs aSide. */
const CUT = /* glsl */ `
  vec2 cutN = aSide < 0.5 ? vec2(-1.0, 0.0) : aSide < 1.5 ? vec2(-0.70711, -0.70711) : aSide < 2.5 ? vec2(0.0, -1.0) : aSide < 3.5 ? vec2(0.70711, -0.70711) : aSide < 4.5 ? vec2(1.0, 0.0) : aSide < 5.5 ? vec2(0.70711, 0.70711) : aSide < 6.5 ? vec2(0.0, 1.0) : vec2(-0.70711, 0.70711);
  vCut = smoothstep(0.2, 2.2, dot(cameraPosition.xz - WORLD.xz, cutN));`;

export function createWalls(ctx, a, standMaterial, { color = '#8fe9ff', opening } = {}) {
  const { THREE } = ctx, w = buildWall(a.id), group = new THREE.Group();
  const geometry = new THREE.BufferGeometry(), arr = w.arrays;
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) geometry.setAttribute(k, new THREE.BufferAttribute(arr[k], n));
  geometry.setAttribute('aSide', new THREE.BufferAttribute(w.side, 1)); geometry.setIndex(new THREE.BufferAttribute(arr.index, 1));
  const frame = standMaterial.clone(), end = a.halfL - 0.6;
  patchMaterial(frame, 'wall', {
    uniforms: { uOpen: opening }, vertexHead: 'attribute float aSide; varying float vCut; varying vec3 vWall;', world: CUT.replace('WORLD', 'gfxWorld') + ' vWall = gfxWorld.xyz; if (vCut < 0.01) gfxWorld.xyz = vec3(0.0, -50.0, 0.0);',
    fragmentHead: 'varying float vCut; varying vec3 vWall; uniform vec4 uOpen;',
    color: `if (abs(vWall.z) > ${end.toFixed(2)} && abs(vWall.x - uOpen.x) < uOpen.y + 0.07 && vWall.y < uOpen.z + 0.05) discard; if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > vCut * 1.02) discard;`,
  });
  const solid = new THREE.Mesh(geometry, frame); solid.name = 'barrier'; solid.frustumCulled = false; group.add(solid);

  // Glass and the field above it, one mesh
  const pos = [], uv = [], side = [], idx = [];
  for (const [p, q, s0, s1, c] of w.panes) {
    const b = pos.length / 3, H = WALL.field;
    pos.push(p[0], p[1], p[2], q[0], q[1], q[2], q[0], H, q[2], p[0], H, p[2]); uv.push(s0, p[1], s1, p[1], s1, H, s0, H); side.push(c, c, c, c); idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sheet.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sheet.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1)); sheet.setIndex(idx);
  const hits = Array.from({ length: WALL.hits }, () => new THREE.Vector4(0, -99, 0, 9)), power = new Float32Array(WALL.hits);
  const glass = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uHit: { value: hits }, uPower: { value: power }, uColor: { value: new THREE.Color(color) }, uTop: { value: WALL.glass }, uOpen: opening, uEnd: { value: end } },
    vertexShader: `attribute float aSide; varying vec2 vUv; varying vec3 vAt; varying float vCut; varying float vView;
      void main(){ vUv = uv; vAt = position; ${CUT.replace('WORLD', 'position')} vec3 toEye = normalize(cameraPosition - position); vView = abs(dot(toEye.xz, cutN)); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vAt; varying float vCut, vView; uniform vec4 uHit[${WALL.hits}]; uniform float uPower[${WALL.hits}]; uniform vec3 uColor; uniform float uTop, uEnd; uniform vec4 uOpen;
      float hex(vec2 p){ p *= 1.7; vec2 r = vec2(1.0, 1.732), h = r * 0.5, a = mod(p, r) - h, b = mod(p - h, r) - h, g = dot(a, a) < dot(b, b) ? a : b; g = abs(g); return max(dot(g, normalize(vec2(1.0, 1.732))), g.x); }
      void main(){
        if (abs(vAt.z) > uEnd && abs(vAt.x - uOpen.x) < uOpen.y && vAt.y < uOpen.z) discard;
        float pane = step(vAt.y, uTop), streak = smoothstep(0.35, 0.5, sin((vUv.x + vUv.y * 0.7) * 1.35)) * smoothstep(0.75, 0.55, sin((vUv.x + vUv.y * 0.7) * 1.35 + 0.4));
        float fres = pow(1.0 - vView, 2.0);
        vec3 c = uColor * 0.55; float alpha = pane * (0.045 + 0.10 * fres + 0.055 * streak + 0.05 * smoothstep(uTop - 0.5, uTop, vAt.y));
        float net = smoothstep(0.42, 0.5, hex(vUv)), ring = 0.0;
        for (int i = 0; i < ${WALL.hits}; i++) {
          float age = uHit[i].w, d = distance(vAt, uHit[i].xyz);
          if (age > 1.4) continue;
          float fade = exp(-age * 3.2) * uPower[i];
          ring += fade * (exp(-pow((d - age * 7.5) * 1.6, 2.0)) * 0.9 + exp(-pow((d - age * 7.5 + 1.1) * 2.2, 2.0)) * 0.45 + net * exp(-d * d * 0.35) * 1.2 + exp(-d * d * 3.0) * 0.8);
        }
        c += uColor * ring * 1.5; alpha += ring * 0.75;
        gl_FragColor = vec4(c, clamp(alpha, 0.0, 0.9) * vCut);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const pane = new THREE.Mesh(sheet, glass); pane.name = 'glass'; pane.renderOrder = 3; pane.frustumCulled = false; group.add(pane);
  let next = 0;
  return {
    group,
    /** Ring at a point, speed of the ball decides how loud. */
    hit(x, y, z, speed = 15) { hits[next].set(x, y, z, 0); power[next] = Math.min(1.4, 0.35 + speed / 22); next = (next + 1) % WALL.hits; },
    update(dt) { for (const h of hits) if (h.w < 9) h.w += dt; },
    dispose() { geometry.dispose(); sheet.dispose(); frame.dispose(); glass.dispose(); },
  };
}
