// Light of the lab. One small picture of the floor from above is drawn first: RGB = lamps as soft discs, alpha = what I can see right now.
// Every material reads it in world space, so darkness, lamp light and caustics lie on floors, machines and axolotls alike without a single real light. Owner: world.
import * as THREE from 'three';
import { patchMaterial } from '../../../../shared/gfx.js';
import { AREAS } from './kit.js';

const col = (hex, power = 1) => new THREE.Color(hex).multiplyScalar(power);
const mood = (o) => ({ ...o, key: col(o.key, o.keyPower), fill: col(o.fill, o.fillPower), sea: col(o.sea), deep: col(o.deep), reef: col(o.reef, o.reefPower ?? 1) });
/** The three tides of both maps. caustic, lamps = strength. wet = ankle-deep water. shadow = strength of cast shadows. */
export const MOODS = {
  reef: {
    noon: mood({ key: '#e6fbff', keyPower: 1.02, fill: '#2f93bd', fillPower: 0.8, sea: '#0f86b5', deep: '#063a63', reef: '#ffffff', reefPower: 1.25, caustic: 1, lamps: 0.75, wet: 0, shadow: 0.5, dark: 0.2 }),
    dusk: mood({ key: '#b39aff', keyPower: 0.6, fill: '#4a3fa6', fillPower: 0.95, sea: '#3f33a0', deep: '#130f42', reef: '#b48dff', reefPower: 0.8, caustic: 0.55, lamps: 1.25, wet: 0, shadow: 0.45, dark: 0.2 }),
    red: mood({ key: '#ff6a5c', keyPower: 0.42, fill: '#1c3f74', fillPower: 0.95, sea: '#0c2447', deep: '#030a18', reef: '#3f6fae', reefPower: 0.35, caustic: 0.2, lamps: 1.05, wet: 1, shadow: 0.35, dark: 0.22 }),
  },
  trench: {
    noon: mood({ key: '#ffc890', keyPower: 0.42, fill: '#1c4464', fillPower: 0.85, sea: '#0a2a44', deep: '#020812', reef: '#5fa8d8', reefPower: 0.3, caustic: 0.18, lamps: 1.4, wet: 0, shadow: 0.4, dark: 0.22 }),
    dusk: mood({ key: '#a98cff', keyPower: 0.4, fill: '#2f2c74', fillPower: 0.95, sea: '#1f1a58', deep: '#060418', reef: '#8a78e8', reefPower: 0.3, caustic: 0.14, lamps: 1.15, wet: 0, shadow: 0.35, dark: 0.22 }),
    red: mood({ key: '#ff5548', keyPower: 0.4, fill: '#14305a', fillPower: 0.95, sea: '#0a1a36', deep: '#02050d', reef: '#35609c', reefPower: 0.22, caustic: 0.1, lamps: 0.95, wet: 1, shadow: 0.3, dark: 0.24 }),
  },
};
const KEY_DIR = new THREE.Vector3(-0.42, 0.82, 0.38).normalize();

/** Declarations for every shader that stands in the lab. */
export const LAB = /* glsl */ `
uniform sampler2D uLamp, uRipple;
uniform vec4 uLampBox, uMood, uDark;
uniform vec3 uKey, uFill, uSea, uDeep, uKeyDir;
uniform float uTime;
vec4 labLamp(vec2 p){ return texture2D(uLamp, (p - uLampBox.xy) * uLampBox.zw); }
float labCaustic(vec2 p){
  vec2 w = vec2(sin(p.y * 0.9 + uTime * 0.7), cos(p.x * 0.8 - uTime * 0.6)) * 0.05;
  float a = texture2D(uRipple, p * 0.115 + w + vec2(uTime * 0.013, uTime * 0.009)).r;
  float b = texture2D(uRipple, p * 0.151 - w + vec2(-uTime * 0.011, uTime * 0.014) + 0.37).r;
  return smoothstep(0.1, 0.75, min(a, b) * 1.5);
}
/** Outside my sight: little light, little colour. Then the white-out of a flash. */
vec3 labSeen(vec3 c, float seen){
  float g = dot(c, vec3(0.25, 0.6, 0.15));
  vec3 far = (mix(vec3(g), c, uDark.y) + uFill * 0.035) * uDark.x * vec3(0.72, 0.95, 1.28);
  return mix(mix(far, c, seen), vec3(1.05, 1.08, 1.1), uDark.z);
}`;
/** For materials of other parts: c = finished colour, albedo = its paint. */
const BODY = /* glsl */ `
vec3 labBody(vec3 c, vec3 albedo, vec3 p, float body){
  vec4 l = labLamp(p.xz), k = labLamp(p.xz + vec2(0.0, 0.45));
  float seen = mix(l.a, max(max(l.a, k.a), 0.72), body);
  c += albedo * max(l.rgb, k.rgb) * uMood.y * 0.62;
  c += albedo * uKey * labCaustic(p.xz + p.y * vec2(0.35, 0.5)) * uMood.x * 0.34 * smoothstep(0.1, 1.2, p.y);
  return labSeen(c, seen);
}`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function createLight(gfx, { phone = false } = {}) {
  const { renderer } = gfx, half = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const size = phone ? 256 : 384, small = phone ? 160 : 256;
  const target = (n, type) => new THREE.WebGLRenderTarget(n, n, { type, depthBuffer: false, stencilBuffer: false, generateMipmaps: false });
  const main = target(size, half ? THREE.HalfFloatType : THREE.UnsignedByteType), one = target(small, THREE.UnsignedByteType), two = target(small, THREE.UnsignedByteType);
  main.texture.name = 'lab light';
  const areas = new Float32Array(AREAS * 4), status = new Float32Array(32);
  for (let i = 0; i < AREAS; i++) (areas[i * 4] = -3), (areas[i * 4 + 1] = 1);
  const now = Object.fromEntries(Object.entries(MOODS.reef.noon).map(([k, v]) => [k, v.isColor ? v.clone() : v]));
  /** Shared by every material: change .value, never replace the holder. */
  const U = {
    uTime: { value: 0 }, uLamp: { value: main.texture }, uRipple: { value: null }, uLampBox: { value: new THREE.Vector4(0, 0, 0.02, 0.02) },
    uMood: { value: new THREE.Vector4(1, 1, 0, 0) }, // caustics, lamps, ankle water, blackout
    uDark: { value: new THREE.Vector4(0.2, 0.35, 0, 0) }, // brightness and colour outside sight, white-out, tunnel
    uKey: { value: now.key }, uFill: { value: now.fill }, uSea: { value: now.sea }, uDeep: { value: now.deep }, uKeyDir: { value: KEY_DIR },
    uReefTint: { value: now.reef }, uReef: { value: null }, uPaint: { value: null }, uArea: { value: areas }, uStatus: { value: status },
    uView: { value: new THREE.Vector2(1600, 900) }, uInkPx: { value: 2 }, uLook: { value: new THREE.Vector3(0, 1, 0) }, uEye: { value: new THREE.Vector4(-99, 0, 0, 0) }, // giant eye: x, open, look
    uAlarm: { value: 0 },
  };

  // ---- the small picture ----
  const cam = new THREE.Camera(), was = new THREE.Color();
  const pass = (vertexShader, fragmentShader, uniforms, extra) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const FULL = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const fanAt = new Float32Array(802 * 3), fan = new THREE.BufferGeometry(), index = new Uint16Array(801 * 3);
  for (let i = 0; i < 801; i++) index.set([0, i + 1, i + 2], i * 3);
  fan.setAttribute('position', new THREE.BufferAttribute(fanAt, 3).setUsage(THREE.DynamicDrawUsage));
  fan.setIndex(new THREE.BufferAttribute(index, 1));
  const TO_CLIP = 'gl_Position = vec4((p - uLampBox.xy) * uLampBox.zw * 2.0 - 1.0, 0.0, 1.0);';
  const fanMesh = new THREE.Mesh(fan, pass('uniform vec4 uLampBox; void main(){ vec2 p = position.xz; ' + TO_CLIP + ' }', 'void main(){ gl_FragColor = vec4(1.0); }', { uLampBox: U.uLampBox }, { side: THREE.DoubleSide }));
  const blur = (last) => pass(FULL, `uniform sampler2D tMap; uniform vec2 uStep; uniform float uAll; varying vec2 vUv;
    void main(){
      float s = texture2D(tMap, vUv).r * 0.29;
      s += (texture2D(tMap, vUv + uStep).r + texture2D(tMap, vUv - uStep).r) * 0.235;
      s += (texture2D(tMap, vUv + uStep * 2.1).r + texture2D(tMap, vUv - uStep * 2.1).r) * 0.12;
      ${last ? 'gl_FragColor = vec4(0.0, 0.0, 0.0, max(smoothstep(0.02, 0.98, s), uAll));' : 'gl_FragColor = vec4(s);'}
    }`, { tMap: { value: null }, uStep: { value: new THREE.Vector2() }, uAll: { value: 0 } });
  const blurX = blur(false), blurY = blur(true), quad = new THREE.Mesh(tri, blurX);
  // Lamps: one quad each. flick 0 steady, 1 broken tube, 2 red alarm, 3 slow pulse, 4 rotating beacon, 5 fast flicker (fire), 6 only in the red tide
  const lampShader = /* glsl */ `
    attribute vec4 aLamp, aTint, aClip, aCone; uniform vec4 uLampBox, uArea[${AREAS}], uMood; uniform float uTime, uAlarm;
    varying vec2 vAt; varying vec4 vClip, vCone; varying vec3 vTint, vMid;
    void main(){
      vec2 p = clamp(aLamp.xy + position.xy * aLamp.z, aClip.xy - 0.35, aClip.zw + 0.35);
      float power = aLamp.w < 0.0 ? 1.0 : uArea[int(aLamp.w + 0.5)].y, k = aTint.w, s = aLamp.x * 1.7 + aLamp.y;
      if (k > 0.5 && k < 1.5) power *= 0.55 + 0.45 * step(0.25, fract(sin(floor(uTime * 9.0) + s) * 43.7)) * step(0.1, fract(sin(floor(uTime * 1.3) + s) * 91.3));
      else if (k > 1.5 && k < 2.5) power = uAlarm * (0.55 + 0.45 * sin(uTime * 7.0));
      else if (k > 2.5 && k < 3.5) power *= 0.72 + 0.28 * sin(uTime * 2.4 + s);
      else if (k > 4.5 && k < 5.5) power *= 0.8 + 0.2 * sin(uTime * 11.0 + s) * sin(uTime * 7.3);
      vCone = aCone;
      if (k > 3.5 && k < 4.5) { float a = uTime * 3.4 + s; vCone = vec4(cos(a), sin(a), 0.1, 0.7); }
      vAt = p; vClip = aClip; vTint = aTint.rgb * max(power, 0.0); vMid = aLamp.xyz; ${TO_CLIP}
      if (power < 0.004 || aLamp.z < 0.01) gl_Position = vec4(3.0, 3.0, 0.0, 1.0);
    }`;
  const lampPixel = /* glsl */ `
    varying vec2 vAt; varying vec4 vClip, vCone; varying vec3 vTint, vMid;
    void main(){
      vec2 d = vAt - vMid.xy; float l = length(d), a = max(0.0, 1.0 - l / vMid.z); a = a * a * (3.0 - 2.0 * a);
      vec4 e = vec4(vAt - vClip.xy, vClip.zw - vAt);
      a *= smoothstep(-0.32, 0.12, min(min(e.x, e.y), min(e.z, e.w)));
      if (vCone.w > 0.0) a *= smoothstep(vCone.z, vCone.z + vCone.w, dot(d / max(l, 0.001), vCone.xy)) * smoothstep(0.0, 0.5, l);
      gl_FragColor = vec4(vTint * a, 0.0);
    }`;
  const adds = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const lampMaterial = pass(lampShader, lampPixel, { uLampBox: U.uLampBox, uArea: U.uArea, uMood: U.uMood, uTime: U.uTime, uAlarm: U.uAlarm }, adds);
  function lampMesh(max) {
    const g = new THREE.InstancedBufferGeometry(), data = {};
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const name of ['aLamp', 'aTint', 'aClip', 'aCone']) g.setAttribute(name, (data[name] = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4)));
    g.instanceCount = 0;
    const mesh = new THREE.Mesh(g, lampMaterial);
    mesh.frustumCulled = false;
    return { mesh, data, g, max };
  }
  const linear = new THREE.Color();
  function put(set, n, x, z, r, color, power, { area = -1, clip = null, flick = 0, cone = null } = {}) {
    if (n >= set.max) return;
    const c = color.isColor ? color : linear.set(color), d = set.data;
    d.aLamp.setXYZW(n, x, z, r, area);
    d.aTint.setXYZW(n, c.r * power, c.g * power, c.b * power, flick);
    clip ? d.aClip.setXYZW(n, clip[0], clip[1], clip[2], clip[3]) : d.aClip.setXYZW(n, -99, -99, 199, 199);
    cone ? d.aCone.setXYZW(n, cone[0], cone[1], cone[2], cone[3]) : d.aCone.setXYZW(n, 0, 0, 0, 0);
  }
  const moving = lampMesh(48);
  let count = 0, still = null;
  // Shadows of the mantas: they take light and sight away.
  const mantaGeometry = new THREE.BufferGeometry(), mantaAt = new Float32Array(2 * 4 * 3);
  mantaGeometry.setAttribute('position', new THREE.BufferAttribute(mantaAt, 3).setUsage(THREE.DynamicDrawUsage));
  mantaGeometry.setAttribute('uv', new THREE.Float32BufferAttribute([-1, -1, 1, -1, 1, 1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1], 2));
  mantaGeometry.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const mantaMesh = new THREE.Mesh(mantaGeometry, pass('uniform vec4 uLampBox; varying vec2 vUv; void main(){ vUv = uv; vec2 p = position.xz; ' + TO_CLIP + ' }', `uniform float uStrength; varying vec2 vUv;
    void main(){
      vec2 q = vec2(abs(vUv.x), vUv.y);
      float wing = q.y - 0.42 + q.x * 0.75, back = -q.y - 0.28 + q.x * 0.55 - q.x * q.x * 0.9;
      float d = max(max(wing, back), q.x - 0.94), tail = max(abs(vUv.x) - 0.035, abs(vUv.y + 0.62) - 0.36);
      gl_FragColor = vec4(vec3(1.0 - uStrength * (1.0 - smoothstep(-0.1, 0.1, min(d, tail)))), 1.0 - uStrength * (1.0 - smoothstep(-0.1, 0.1, min(d, tail))));
    }`, { uLampBox: U.uLampBox, uStrength: { value: 0.4 } }, { side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.SrcAlphaFactor }));
  mantaMesh.frustumCulled = fanMesh.frustumCulled = quad.frustumCulled = false;
  const mantas = [{ x: 0, z: 0, turn: 0, size: 0 }, { x: 0, z: 0, turn: 0, size: 0 }];

  const box = { x: 0, z: 0, w: 30, h: 30 };
  let points = 0, all = 1;
  const light = {
    uniforms: U, glsl: LAB, areas, status, mantas, box, now,
    /** Lamps of a level: [{ x, z, r, color, power, clip, area, flick }]. The set belongs to the level, show it with light.use(set). */
    set(lamps) {
      const s = lampMesh(Math.max(1, lamps.length));
      lamps.forEach((l, n) => put(s, n, l.x, l.z, l.r, l.color, l.power, l));
      s.g.instanceCount = lamps.length;
      return s;
    },
    use: (set) => (still = set),
    /** A light for this picture only. @param {any} color @param {{flick?:number, cone?:number[], clip?:number[]}} [o] */
    add(x, z, r, color, power, o) {
      if (count < moving.max && power > 0.004) put(moving, count++, x, z, r, color, power, o);
    },
    /** Blend towards a mood. k 0..1, 1 = at once. dim = share of lamps and daylight left (blackout). */
    mix(map, name, k, dim = 1) {
      const to = (MOODS[map] ?? MOODS.reef)[name];
      for (const key in to) to[key].isColor ? now[key].lerp(to[key], k) : (now[key] += (to[key] - now[key]) * k);
      const m = U.uMood.value;
      m.set(now.caustic, now.lamps, now.wet, 1 - dim);
      U.uDark.value.x = now.dark;
    },
    /** @param {import('../client/model.js').Sight|null} sight */
    see(sight, dt) {
      const open = !sight || sight.all || !sight.poly.n;
      all = open ? Math.min(1, all + dt * 2.5) : Math.max(0, all - dt * 4);
      points = open ? 0 : Math.min(800, sight.poly.n);
      if (!points) return;
      const xy = sight.poly.xy, r = sight.r;
      fanAt[0] = sight.x;
      fanAt[2] = sight.y;
      for (let i = 0; i <= points; i++) {
        const k = i === points ? 0 : i, dx = xy[k * 2] - sight.x, dy = xy[k * 2 + 1] - sight.y, d = Math.hypot(dx, dy) || 1;
        // Where a wall ends the view the light climbs a little into the wall, so the wall itself is lit.
        const more = d < r - 0.02 && (!sight.cone || d > sight.cone.circle + 0.02) ? 1 + 0.24 / d : 1;
        fanAt[i * 3 + 3] = sight.x + dx * more;
        fanAt[i * 3 + 5] = sight.y + dy * more;
      }
      const at = fan.attributes.position;
      at.clearUpdateRanges();
      at.addUpdateRange(0, (points + 2) * 3);
      at.needsUpdate = true;
      fan.setDrawRange(0, points * 3);
    },
    /** Metres of floor in the picture. */
    frame(x0, z0, x1, z1) {
      const w = Math.min(80, Math.max(6, x1 - x0)), h = Math.min(80, Math.max(6, z1 - z0)), sx = w / size, sz = h / size;
      box.x = Math.floor(x0 / sx) * sx;
      box.z = Math.floor(z0 / sz) * sz;
      box.w = w;
      box.h = h;
      U.uLampBox.value.set(box.x, box.z, 1 / w, 1 / h);
    },
    /** Call before the picture. */
    draw() {
      const auto = renderer.autoClear, before = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
      renderer.getClearColor(was);
      renderer.autoClear = false;
      if (points && all < 1) {
        renderer.setRenderTarget(one);
        renderer.setClearColor(0, 0);
        renderer.clear(true, false, false);
        renderer.render(fanMesh, cam);
        blurX.uniforms.tMap.value = one.texture;
        blurX.uniforms.uStep.value.set(0.14 / box.w, 0);
        quad.material = blurX;
        renderer.setRenderTarget(two);
        renderer.render(quad, cam);
        blurY.uniforms.tMap.value = two.texture;
        blurY.uniforms.uStep.value.set(0, 0.14 / box.h);
      }
      blurY.uniforms.uAll.value = points ? all : 1;
      quad.material = blurY;
      renderer.setRenderTarget(main);
      renderer.render(quad, cam);
      if (still?.g.instanceCount) renderer.render(still.mesh, cam);
      moving.g.instanceCount = count;
      if (count) {
        for (const name in moving.data) moving.data[name].needsUpdate = true;
        renderer.render(moving.mesh, cam);
      }
      count = 0;
      let any = false;
      for (let n = 0; n < 2; n++) {
        const m = mantas[n], c = Math.cos(m.turn) * m.size, s = Math.sin(m.turn) * m.size;
        for (let k = 0; k < 4; k++) {
          const u = k === 1 || k === 2 ? 1 : -1, v = k > 1 ? 1 : -1;
          mantaAt[(n * 4 + k) * 3] = m.x + u * c + v * s;
          mantaAt[(n * 4 + k) * 3 + 2] = m.z - u * s + v * c;
        }
        if (m.size) any = true;
      }
      if (any) {
        mantaGeometry.attributes.position.needsUpdate = true;
        mantaMesh.material.uniforms.uStrength.value = now.shadow * 0.85;
        renderer.render(mantaMesh, cam);
      }
      renderer.setClearColor(was, alpha);
      renderer.setRenderTarget(before);
      renderer.autoClear = auto;
    },
    /** Contract of client/parts.js: lamp light, caustics and darkness for any material that stands in the lab. */
    patch(material, { mode = 'full' } = {}) {
      if (mode === 'none') return material;
      const body = mode === 'body' ? '1.0' : '0.0';
      if (!material.isShaderMaterial)
        return patchMaterial(material, 'lab-' + mode, {
          uniforms: U, vertexHead: 'varying vec3 vLab;', world: 'vLab = gfxWorld.xyz;', fragmentHead: LAB + BODY + '\nvarying vec3 vLab;',
          final: 'gl_FragColor.rgb = labBody(gl_FragColor.rgb, diffuseColor.rgb, vLab, ' + body + ');',
        });
      const v = material.vertexShader, f = material.fragmentShader, end = ['#include <tonemapping_fragment>', '#include <colorspace_fragment>'].find((s) => f.includes(s));
      if (!v.includes('#include <project_vertex>') || !end || v.includes('vLab')) return material;
      Object.assign(material.uniforms, U);
      material.vertexShader = 'varying vec3 vLab;\n' + v.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvLab = (modelMatrix * q).xyz; }');
      material.fragmentShader = LAB + BODY + '\nvarying vec3 vLab;\n' + f.replace(end, 'gl_FragColor.rgb = labBody(gl_FragColor.rgb, gl_FragColor.rgb, vLab, ' + body + ');\n' + end);
      material.needsUpdate = true;
      return material;
    },
    dispose() {
      for (const t of [main, one, two]) t.dispose();
      for (const g of [tri, fan, moving.g, mantaGeometry]) g.dispose();
      for (const m of [fanMesh.material, blurX, blurY, lampMaterial, mantaMesh.material]) m.dispose();
    },
  };
  return light;
}
export { OUT };
