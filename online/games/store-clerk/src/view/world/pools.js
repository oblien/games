// Many copies of one shape in one draw call. Filled again every frame, sent to the graphics card only when a number changed.
import * as THREE from 'three';
import { patchMaterial } from '../../../../../shared/gfx.js';

const NEAR = 1e-4;
/**
 * begin() add(matrix, r, g, b) ... end(). extra: name of one more vec4 per copy, given to add as a, b, c, d after the colour
 * @param {THREE.Object3D} parent
 */
export function createPool(parent, geometry, material, max, { shadow = false, receive = false, color = false, extra = '', order = 0 } = {}) {
  const own = extra ? geometry.clone() : geometry, mesh = new THREE.InstancedMesh(own, material, max), M = mesh.instanceMatrix.array;
  Object.assign(mesh, { count: 0, visible: false, frustumCulled: false, castShadow: shadow, receiveShadow: receive, renderOrder: order });
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const K = color ? new Float32Array(max * 3).fill(1) : null, E = extra ? new Float32Array(max * 4) : null;
  if (K) (mesh.instanceColor = new THREE.InstancedBufferAttribute(K, 3)), mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  const attribute = E && new THREE.InstancedBufferAttribute(E, 4);
  if (E) attribute.setUsage(THREE.DynamicDrawUsage), own.setAttribute(extra, attribute);
  parent.add(mesh);
  let n = 0, moved = false, tinted = false, changed = false;
  function send(a, size) {
    a.clearUpdateRanges();
    a.addUpdateRange(0, Math.max(1, n) * size);
    a.needsUpdate = true;
  }
  return {
    mesh,
    begin() {
      n = 0;
      moved = tinted = changed = false;
    },
    add(m, r = 1, g = 1, b = 1, x = 0, y = 0, z = 0, w = 0) {
      if (n >= max) return;
      const e = m.elements, o = n * 16;
      for (let i = 0; i < 16; i++) if (Math.abs(M[o + i] - e[i]) > NEAR) (M[o + i] = e[i]), (moved = true);
      if (K) { const k = n * 3; if (Math.abs(K[k] - r) + Math.abs(K[k + 1] - g) + Math.abs(K[k + 2] - b) > 0.004) (K[k] = r), (K[k + 1] = g), (K[k + 2] = b), (tinted = true); }
      if (E) { const k = n * 4; if (Math.abs(E[k] - x) + Math.abs(E[k + 1] - y) + Math.abs(E[k + 2] - z) + Math.abs(E[k + 3] - w) > 0.001) (E[k] = x), (E[k + 1] = y), (E[k + 2] = z), (E[k + 3] = w), (changed = true); }
      n++;
    },
    end() {
      if (mesh.count !== n) (mesh.count = n), (mesh.visible = n > 0);
      if (moved) send(mesh.instanceMatrix, 16);
      if (tinted) send(mesh.instanceColor, 3);
      if (changed) send(attribute, 4);
    },
    dispose() {
      mesh.removeFromParent();
      mesh.dispose();
      if (extra) own.dispose();
    },
  };
}

/** Flat square on the ground, -1 to 1 */
export function squareGeometry() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 1, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

/** Soft shade of a box on the ground. aBox: half width, half depth, blur, strength */
export function softMaterial(color = '#2c1a20') {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  patchMaterial(m, 'sc-soft', {
    vertexHead: 'attribute vec4 aBox; varying vec2 vSoft; varying vec4 vBox;',
    world: 'vBox = aBox; vSoft = position.xz * (aBox.xy + aBox.z);',
    fragmentHead: 'varying vec2 vSoft; varying vec4 vBox;',
    color: `vec2 q = abs(vSoft) - vBox.xy + vBox.z * .6; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - vBox.z * .6; float k = 1. - smoothstep(-vBox.z, vBox.z, d); diffuseColor.a *= vBox.w * k * k * (3. - 2. * k);`,
  });
  return m;
}

/** Puddles. aSplat: seed, wet 0 or 1, growing 0 to 1, size. Colours: instance colour inside, edge colour in aEdge (packed as three numbers and roughness of the rim) */
export function splatMaterial(clock) {
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.32, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  patchMaterial(m, 'sc-splat', {
    uniforms: { uClock: clock },
    vertexHead: 'attribute vec4 aSplat; attribute vec3 aEdge; varying vec2 vS; varying vec4 vSplat; varying vec3 vEdge;',
    world: 'vS = position.xz * 1.32; vSplat = aSplat; vEdge = aEdge;',
    fragmentHead: `uniform float uClock; varying vec2 vS; varying vec4 vSplat; varying vec3 vEdge; float scShine = 0.;
      float scSplat(vec2 p, float s, float g) {
        float a = atan(p.y, p.x), l = length(p);
        float R = (.7 + .1 * sin(a * 3. + s) + .075 * sin(a * 5. - s * 2.3) + .05 * sin(a * 8. + s * 3.1)) * g, d = l - R;
        for (int i = 0; i < 4; i++) { float k = float(i), h = s + k * 1.7 + sin(s * (k + 1.)) * .5; vec2 c = vec2(cos(h), sin(h)) * (.93 + .16 * sin(s * 3. + k)) * g; float e = length(p - c) - (.075 + .05 * sin(s * 5. + k * 2.)) * g, q = clamp(.5 + .5 * (d - e) / .09, 0., 1.); d = mix(d, e, q) - .09 * q * (1. - q); }
        return d;
      }`,
    color: `float d = scSplat(vS, vSplat.x, vSplat.z), aa = fwidth(d) + .004, wet = vSplat.y;
      float inside = 1. - smoothstep(-aa, aa, d), rim = smoothstep(-.17, -.05, d);
      diffuseColor.rgb = mix(diffuseColor.rgb, vEdge, rim * mix(.9, .6, wet));
      vec2 lit = vS + vec2(.2, .12);
      float glint = (1. - smoothstep(.0, .05, abs(scSplat(lit * 1.25, vSplat.x, vSplat.z) + .06) - .015)) * smoothstep(.0, .5, -vS.x + .25 * vS.y - .05) * (1. - rim);
      float wave = smoothstep(.55, 1., sin(vS.x * 5. + vS.y * 3.4 + uClock * 1.7 + vSplat.x) * sin(vS.y * 4.3 - vS.x * 2. - uClock * 1.1)) * wet * .8;
      scShine = max(glint, wave);
      diffuseColor.a = inside * mix(.97, .5 + rim * .3, wet);`,
    light: 'outgoingLight += vec3(.75) * scShine;',
  });
  return m;
}
