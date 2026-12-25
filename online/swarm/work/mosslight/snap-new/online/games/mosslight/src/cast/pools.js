// Everything small is drawn in immediate mode: each frame the drawers put parts at places, equal parts share one draw call.
// Nothing has to be created or removed when a thing appears, so nothing can leak.
//
//   pools.define('crate', () => new Sculpt()....build(), { max: 12 });
//   pen.at(x, y, z, yaw).put('crate', '#ffffff');          pen.push().move(0, 1, 0).turn(0.2, 0, 0).put('lid').pop();
//
// Other layers with one draw call each: ground (shadows, rings, discs), glow (soft lights), beam (columns of light), film (bubbles).
import * as T from 'three';
import { clay } from './geo.js';

const { max, min, PI } = Math;
const tints = new Map();
/** Linear rgb of any colour, remembered. */
export function rgb(c) {
  let v = tints.get(c);
  if (!v) {
    const k = new T.Color(c);
    tints.set(c, (v = [k.r, k.g, k.b]));
  }
  return v;
}
const WHITE = [1, 1, 1];

export function createPools(scene) {
  const group = new T.Group();
  group.name = 'cast';
  scene.add(group);
  const parts = new Map(), used = new Set(), solid = clay();
  let shadows = true;

  function build(p) {
    const g = p.make(), tint = new T.InstancedBufferAttribute(new Float32Array(p.max * 4), 4);
    tint.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aTint', tint);
    const mesh = new T.InstancedMesh(g, p.material ?? solid, p.max);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = p.shadow !== false && shadows;
    mesh.receiveShadow = p.shadow !== false;
    mesh.count = 0;
    mesh.visible = false;
    mesh.name = 'part ' + p.name;
    mesh.raycast = () => {};
    group.add(mesh);
    return Object.assign(p, { mesh, tint });
  }
  const pools = {
    group, solid,
    /** Shapes are built by load() or at the first use. */
    define(name, make, o = {}) {
      parts.set(name, { name, make, max: o.max ?? 16, material: o.material ?? null, shadow: o.shadow, n: 0, mesh: null });
    },
    has: (name) => parts.has(name),
    names: () => [...parts.keys()],
    /** Build one shape after the other: call next() until it returns false. */
    *building() {
      for (const p of parts.values()) if (!p.mesh) yield build(p).name;
    },
    put(name, matrix, color = null, hot = 0) {
      const p = parts.get(name);
      if (!p || p.n >= p.max) return false;
      if (!p.mesh) build(p);
      if (!p.n) used.add(p);
      const c = color ? (typeof color === 'string' ? rgb(color) : color) : WHITE, i = p.n++ * 4, a = p.tint.array;
      matrix.toArray(p.mesh.instanceMatrix.array, i * 4);
      a[i] = c[0];
      a[i + 1] = c[1];
      a[i + 2] = c[2];
      a[i + 3] = hot;
      return true;
    },
    begin() {
      for (const p of used) p.n = 0;
    },
    end() {
      for (const p of used) {
        const { mesh } = p;
        mesh.visible = p.n > 0;
        mesh.count = p.n;
        if (p.n) {
          mesh.instanceMatrix.clearUpdateRanges();
          mesh.instanceMatrix.addUpdateRange(0, p.n * 16);
          mesh.instanceMatrix.needsUpdate = true;
          p.tint.clearUpdateRanges();
          p.tint.addUpdateRange(0, p.n * 4);
          p.tint.needsUpdate = true;
        } else used.delete(p);
      }
    },
    /** Parts on the screen now, for tests and budgets. */
    count: () => [...used].reduce((s, p) => s + p.n, 0),
    calls: () => used.size,
    shadows(on) {
      shadows = on;
      for (const p of parts.values()) if (p.mesh && p.shadow !== false) p.mesh.castShadow = on;
    },
    dispose() {
      group.removeFromParent();
      for (const p of parts.values()) p.mesh?.geometry.dispose();
      solid.dispose();
    },
  };
  return pools;
}

/** A pen with a stack of transforms. Angles in the order YXZ, yaw as in the rules (0 looks to -z). */
export function createPen(pools) {
  const stack = Array.from({ length: 12 }, () => new T.Matrix4()), local = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
  let d = 0;
  const pen = {
    get m() { return stack[d]; },
    at(x, y, z, yaw = 0, sx = 1, sy = sx, sz = sx) {
      d = 0;
      stack[0].compose(p.set(x, y, z), q.setFromEuler(e.set(0, -yaw, 0, 'YXZ')), s.set(sx, sy, sz));
      return pen;
    },
    from(matrix) {
      d = 0;
      stack[0].copy(matrix);
      return pen;
    },
    push() {
      stack[d + 1].copy(stack[d]);
      d++;
      return pen;
    },
    pop() {
      d--;
      return pen;
    },
    move(x, y, z) {
      stack[d].multiply(local.makeTranslation(x, y, z));
      return pen;
    },
    turn(x = 0, y = 0, z = 0) {
      stack[d].multiply(local.makeRotationFromEuler(e.set(x, y, z, 'YXZ')));
      return pen;
    },
    scale(x, y = x, z = x) {
      stack[d].scale(s.set(max(1e-4, x), max(1e-4, y), max(1e-4, z)));
      return pen;
    },
    put(name, color, hot) {
      pools.put(name, stack[d], color, hot);
      return pen;
    },
    /** World position of a local point. */
    point: (x, y, z, out) => out.set(x, y, z).applyMatrix4(stack[d]),
  };
  return pen;
}

/* ------------------------------------------------- layers of soft light */

const FOG = /* glsl */ `
  #include <common>
  #include <fog_pars_vertex>`;
export function layer(scene, { max: most, geometry, attributes, vertex, fragment, uniforms = {}, order = 5, additive = false, depthTest = true, name, side = T.FrontSide, offset = false }) {
  const g = new T.InstancedBufferGeometry();
  g.index = geometry.index;
  for (const k of ['position', 'normal', 'uv']) if (geometry.attributes[k]) g.setAttribute(k, geometry.attributes[k]);
  const arrays = {};
  for (const [k, size] of Object.entries(attributes)) {
    const a = new T.InstancedBufferAttribute((arrays[k] = new Float32Array(most * size)), size);
    a.setUsage(T.DynamicDrawUsage);
    g.setAttribute(k, a);
  }
  g.instanceCount = 0;
  const material = new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...uniforms }, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest, fog: true, toneMapped: false, side,
    blending: additive ? T.AdditiveBlending : T.NormalBlending, polygonOffset: offset, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
  });
  const mesh = new T.Mesh(g, material);
  Object.assign(mesh, { frustumCulled: false, visible: false, renderOrder: order, name });
  mesh.raycast = () => {};
  mesh.userData.noMerge = true;
  scene.add(mesh);
  const o = {
    mesh, n: 0, arrays, uniforms: material.uniforms,
    begin: () => (o.n = 0),
    next: () => (o.n < most ? o.n++ : -1),
    end() {
      mesh.visible = o.n > 0;
      g.instanceCount = o.n;
      if (o.n)
        for (const [k, size] of Object.entries(attributes)) {
          g.attributes[k].clearUpdateRanges();
          g.attributes[k].addUpdateRange(0, o.n * size);
          g.attributes[k].needsUpdate = true;
        }
    },
    dispose() {
      mesh.removeFromParent();
      g.dispose();
      material.dispose();
    },
  };
  return o;
}

/** Flat things on the ground: soft shadows, rings that fill up, glowing discs, crosshairs. */
export const GROUND = { shadow: 0, ring: 1, disc: 2, dashes: 3, spokes: 4, puddle: 5 };
export function createGroundLayer(scene, most = 96) {
  const o = layer(scene, {
    name: 'ground marks', max: most, order: 3, offset: true, side: T.DoubleSide,
    geometry: new T.PlaneGeometry(2, 2).rotateX(-PI / 2),
    attributes: { aAt: 4, aTint: 4, aHow: 4 },
    uniforms: { uTime: { value: 0 } },
    vertex: /* glsl */ `
      attribute vec4 aAt, aTint, aHow; varying vec4 vTint, vHow; varying vec2 vP; varying float vR;${FOG}
      void main(){
        vTint = aTint; vHow = aHow; vP = position.xz; vR = aAt.w;
        vec4 mvPosition = viewMatrix * vec4(aAt.xyz + vec3(position.x, 0.0, position.z) * aAt.w, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragment: /* glsl */ `
      uniform float uTime; varying vec4 vTint, vHow; varying vec2 vP; varying float vR;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        float r = length(vP), a = 0.0, px = fwidth(r) + 1e-4, ang = atan(vP.x, -vP.y) / 6.2831853 + 0.5; vec3 c = vTint.rgb;
        float mode = vHow.x;
        if (mode < 0.5) { a = 1.0 - smoothstep(0.1, 1.0, r); a *= a; }
        else if (mode < 1.5) {
          // Ring with a border and a part that is filled: how.y progress, how.z width.
          float w = vHow.z, in0 = 1.0 - w, band = smoothstep(in0 - px, in0 + px, r) * (1.0 - smoothstep(1.0 - px * 2.0, 1.0, r));
          float fill = step(ang, vHow.y);
          float edge = max(smoothstep(px * 2.5, 0.0, abs(r - 1.0 + px * 2.0)), smoothstep(px * 2.5, 0.0, abs(r - in0)));
          a = band * mix(0.28, 0.95, fill); c = mix(c, vec3(1.0), edge * 0.7); a = max(a, edge * 0.8 * band);
          a = max(a, (1.0 - smoothstep(0.0, in0, r) * 0.5) * vHow.w * step(r, in0));
        }
        else if (mode < 2.5) { a = (1.0 - smoothstep(1.0 - px * 2.0, 1.0, r)) * (0.35 + 0.65 * smoothstep(0.35, 1.0, r)); }
        else if (mode < 3.5) {
          float w = vHow.z, band = smoothstep(1.0 - w - px, 1.0 - w + px, r) * (1.0 - smoothstep(1.0 - px * 2.0, 1.0, r));
          a = band * smoothstep(0.2, 0.32, abs(fract(ang * vHow.y + uTime * vHow.w) - 0.5) * 2.0);
        }
        else if (mode < 4.5) {
          float band = 1.0 - smoothstep(0.92, 1.0, r), s = 0.5 + 0.5 * cos((ang + uTime * 0.04) * 6.2831853 * vHow.y);
          a = band * s * (1.0 - r) * 1.3 + smoothstep(px * 3.0, 0.0, abs(r - 0.96)) * 0.8;
        }
        else { a = 1.0 - smoothstep(0.7, 1.0, r); }
        a *= vTint.a;
        if (a < 0.004) discard;
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  o.put = (x, y, z, r, color, alpha = 1, mode = 0, p = 0, w = 0.1, extra = 0) => {
    const i = o.next();
    if (i < 0) return;
    const c = typeof color === 'string' ? rgb(color) : color, { aAt, aTint, aHow } = o.arrays, k = i * 4;
    aAt[k] = x; aAt[k + 1] = y; aAt[k + 2] = z; aAt[k + 3] = r;
    aTint[k] = c[0]; aTint[k + 1] = c[1]; aTint[k + 2] = c[2]; aTint[k + 3] = alpha;
    aHow[k] = mode; aHow[k + 1] = p; aHow[k + 2] = w; aHow[k + 3] = extra;
  };
  return o;
}

/** Soft round lights that face the camera. */
export function createGlowLayer(scene, most = 128) {
  const o = layer(scene, {
    name: 'glow', max: most, order: 8, additive: true, geometry: new T.PlaneGeometry(2, 2), attributes: { aAt: 4, aTint: 4 },
    vertex: /* glsl */ `
      attribute vec4 aAt, aTint; varying vec4 vTint; varying vec2 vP;${FOG}
      void main(){
        vTint = aTint; vP = position.xy;
        vec4 mvPosition = viewMatrix * vec4(aAt.xyz, 1.0);
        mvPosition.xy += position.xy * aAt.w; mvPosition.z += min(aAt.w * 0.4, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragment: /* glsl */ `
      varying vec4 vTint; varying vec2 vP;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        float r = length(vP); if (r > 1.0) discard;
        float k = 1.0 - r, a = (k * k * 0.6 + pow(k, 7.0) * 0.8) * vTint.a;
        #ifdef USE_FOG
          a *= 1.0 - 0.7 * smoothstep(fogNear, fogFar, vFogDepth);
        #endif
        gl_FragColor = vec4(vTint.rgb * a, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  o.put = (x, y, z, r, color, alpha = 1) => {
    const i = o.next();
    if (i < 0) return;
    const c = typeof color === 'string' ? rgb(color) : color, { aAt, aTint } = o.arrays, k = i * 4;
    aAt[k] = x; aAt[k + 1] = y; aAt[k + 2] = z; aAt[k + 3] = r;
    aTint[k] = c[0]; aTint[k + 1] = c[1]; aTint[k + 2] = c[2]; aTint[k + 3] = alpha;
  };
  return o;
}

/** Columns and cones of light. a point, a second point, a radius at each end. */
export function createBeamLayer(scene, most = 16) {
  const o = layer(scene, {
    name: 'beams', max: most, order: 7, additive: true, side: T.DoubleSide, geometry: new T.CylinderGeometry(1, 1, 1, 20, 6, true).translate(0, 0.5, 0), attributes: { aFrom: 4, aTo: 4, aTint: 4 },
    uniforms: { uTime: { value: 0 } },
    vertex: /* glsl */ `
      attribute vec4 aFrom, aTo, aTint; varying vec4 vTint; varying float vU, vEdge, vA;${FOG}
      void main(){
        vTint = aTint; vU = position.y; vA = atan(position.x, position.z);
        vec3 axis = aTo.xyz - aFrom.xyz, n = normalize(axis), side = normalize(abs(n.y) > 0.95 ? cross(n, vec3(1.0, 0.0, 0.0)) : cross(n, vec3(0.0, 1.0, 0.0))), up = cross(side, n);
        vec3 out0 = side * position.x + up * position.z;
        vec4 mvPosition = viewMatrix * vec4(mix(aFrom.xyz, aTo.xyz, position.y) + out0 * mix(aFrom.w, aTo.w, position.y), 1.0);
        vEdge = abs(dot(normalize((viewMatrix * vec4(out0, 0.0)).xyz), normalize(-mvPosition.xyz)));
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragment: /* glsl */ `
      uniform float uTime; varying vec4 vTint; varying float vU, vEdge, vA;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        float s = 0.78 + 0.22 * sin(vA * 5.0 + uTime * 0.7) * sin(vA * 3.0 - uTime * 0.4);
        float a = vTint.a * vEdge * vEdge * (1.0 - vU) * (1.0 - vU * 0.4) * s;
        #ifdef USE_FOG
          a *= 1.0 - 0.6 * smoothstep(fogNear, fogFar, vFogDepth);
        #endif
        gl_FragColor = vec4(vTint.rgb * a, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  o.put = (x, y, z, r, x1, y1, z1, r1, color, alpha = 0.5) => {
    const i = o.next();
    if (i < 0) return;
    const c = typeof color === 'string' ? rgb(color) : color, k = i * 4, { aFrom, aTo, aTint } = o.arrays;
    aFrom[k] = x; aFrom[k + 1] = y; aFrom[k + 2] = z; aFrom[k + 3] = r;
    aTo[k] = x1; aTo[k + 1] = y1; aTo[k + 2] = z1; aTo[k + 3] = r1;
    aTint[k] = c[0]; aTint[k + 1] = c[1]; aTint[k + 2] = c[2]; aTint[k + 3] = alpha;
  };
  return o;
}

/** Soap film: bubbles that wobble and shine. */
export function createFilmLayer(scene, most = 24) {
  const o = layer(scene, {
    name: 'bubbles', max: most, order: 9, geometry: new T.SphereGeometry(1, 24, 16), attributes: { aAt: 4, aTint: 4, aHow: 4 }, uniforms: { uTime: { value: 0 } },
    vertex: /* glsl */ `
      uniform float uTime; attribute vec4 aAt, aTint, aHow; varying vec4 vTint; varying vec3 vN, vV, vO;${FOG}
      void main(){
        vTint = aTint; vO = position;
        float w = 1.0 + aHow.x * (0.05 * sin(position.y * 5.0 + uTime * 6.0 + aHow.y) + 0.04 * sin(position.x * 4.0 - uTime * 5.0 + aHow.y));
        vec4 mvPosition = viewMatrix * vec4(aAt.xyz + position * aAt.w * w * vec3(1.0, 1.0 + aHow.z, 1.0), 1.0);
        vN = normalize((viewMatrix * vec4(normal, 0.0)).xyz); vV = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragment: /* glsl */ `
      uniform float uTime; varying vec4 vTint; varying vec3 vN, vV, vO;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        float f = 1.0 - max(0.0, dot(normalize(vN), normalize(vV))), rim = pow(f, 2.2);
        vec3 rainbow = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + f * 1.4 + vO.y * 0.35 + uTime * 0.12));
        vec3 n = normalize(vN); float hi = smoothstep(0.93, 0.98, dot(n, normalize(vec3(-0.45, 0.62, 0.65)))) + 0.6 * smoothstep(0.975, 0.99, dot(n, normalize(vec3(0.5, -0.45, 0.74))));
        vec3 c = mix(vTint.rgb, rainbow, 0.35) * (0.55 + rim * 0.9) + hi;
        gl_FragColor = vec4(c, clamp((0.1 + rim * 0.85) * vTint.a + hi, 0.0, 1.0));
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  o.put = (x, y, z, r, color = '#d8f6ff', alpha = 1, wobble = 1, seed = 0, tall = 0) => {
    const i = o.next();
    if (i < 0) return;
    const c = typeof color === 'string' ? rgb(color) : color, k = i * 4, { aAt, aTint, aHow } = o.arrays;
    aAt[k] = x; aAt[k + 1] = y; aAt[k + 2] = z; aAt[k + 3] = r;
    aTint[k] = c[0]; aTint[k + 1] = c[1]; aTint[k + 2] = c[2]; aTint[k + 3] = alpha;
    aHow[k] = wobble; aHow[k + 1] = seed; aHow[k + 2] = tall;
  };
  return o;
}
export { min };
