// Light, colours and moving air of Stonebell Village. Keys: docs/PLAN.md 6. Low golden sun, teal sky, brown bounce, warm windows.
import { CHIMNEYS, LEFT, RIGHT, WATER } from './layout.js';

/** The stream as short pieces that follow its bends. It runs south, over the edge into the valley */
const water = [];
for (let z = -21.6; z < 14; z += 1.8) {
  const b = Math.min(14.15, z + 1.8), mid = (z + b) / 2;
  water.push({ rect: [LEFT(mid) + 0.16, z, RIGHT(mid) - 0.16, b], y: WATER, flow: [0, 1.05], color: '#5cc0c2', deep: '#1c6a8a', foam: '#f4fbf6' });
}

export default {
  sun: { azimuth: -52, elevation: 28, color: '#ffc98a', intensity: 3.5, shadow: 0.78 },
  sky: { light: '#9ccfe0', ground: '#8d6d49', intensity: 1.12, inside: 0.4 },
  dome: { top: '#2f86a6', horizon: '#ffe2b0', bottom: '#d8cfa4', clouds: 0.5, stars: 0, sunSize: 3.4, cloud: '#fff0d4', cloudShade: '#c9a2a0' },
  fog: { color: '#e8d2a8', near: 34, far: 215 },
  post: { exposure: 1.02, bloom: 0.42, saturation: 1.12, contrast: 1.06, vignette: 0.24, lift: '#0a0d14', gain: '#fffaf0' },
  surface: { brush: 0.62, wet: 0, mirror: false, rim: '#ffe0a8', rimStrength: 0.42 },
  lampPower: 1.1,
  weather: { type: 'pollen', amount: 0.7, color: '#ffe6a8' },
  water,
  // Blue dusk: the sun is gone, the windows stay warm
  tail: {
    sun: { color: '#8fa6ff', intensity: 1.05 }, sky: { light: '#5f86d2', ground: '#3f4668', intensity: 0.86, inside: 0.34 },
    dome: { top: '#142a60', horizon: '#d98f86', bottom: '#5a5f86', stars: 0.75, clouds: 0.45, cloud: '#c98f9a', cloudShade: '#3a4678' }, fog: { color: '#6a74a4', near: 24, far: 170 },
    post: { saturation: 1.02, vignette: 0.44, contrast: 1.08, bloom: 0.62 }, surface: { rim: '#a9c0ff', rimStrength: 0.5 }, lampPower: 1.7,
  },
  // Valley fog creeps over the walls
  dark: { sun: { intensity: 0.5 }, sky: { light: '#b7c6cc', ground: '#8a9290', intensity: 0.62 }, fog: { color: '#a9b7ba', near: 1.2, far: 9 }, dome: { top: '#93a4aa', horizon: '#b4c0c2', bottom: '#9aa8aa', clouds: 0, stars: 0 }, post: { saturation: 0.72, vignette: 0.42 }, lampPower: 0.55 },
  effects,
};

/** Chimney smoke, spray at the waterfall and the mill wheel, glitter on the water, swallows over the valley. One draw call and one for the birds. */
function effects({ THREE, scene, material, quality }) {
  const from = [], move = [], look = [], tint = [], random = ((s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296)(77);
  /** kind 0 smoke, 1 spray, 2 glitter, 3 falling leaf */
  const put = (kind, x, y, z, [vx, vy, vz], life, a, b, alpha, color) => { from.push(x, y, z, random()); move.push(vx, vy, vz, life); look.push(a, b, alpha, kind); tint.push(...new THREE.Color(color).toArray()); };
  const chimneys = CHIMNEYS.flatMap((c) => [[-0.15, 0], [0.15, 0]].map(([dx]) => ({ ...c, x: c.x + dx }))), falls = [[(LEFT(-21) + RIGHT(-21)) / 2, -21.0, 1.3], [-9.02, -11.0, 0.5]];
  // Mixed order, so that fewer particles on a weak device still feed every place
  for (let k = 0; k < 11; k++) {
    for (const c of chimneys) put(0, c.x, c.y + 0.32, c.z, [0.045 + random() * 0.03, 0.5 + random() * 0.18, 0.03 + random() * 0.02], 7.5 + random() * 2.5, 0.16, 1.05 + random() * 0.45, 0.34, k % 3 ? '#e6ded0' : '#cfc6bc');
    for (const [x, z, w] of falls) for (let i = 0; i < 4; i++) put(1, x + (random() - 0.5) * w, WATER + 0.03, z + random() * 0.5, [(random() - 0.5) * 0.9, 0.9 + random() * 1.1, 0.25 + random() * 0.7], 0.75 + random() * 0.5, 0.07, 0.26, 0.55, '#f2fbff');
    for (let i = 0; i < 7; i++) { const z = -20 + random() * 33.5; put(2, LEFT(z) + 0.35 + random() * (RIGHT(z) - LEFT(z) - 0.7), WATER + 0.035, z, [0, 0, 0.25], 1.1 + random() * 1.6, 0.05, 0.11, 1, '#fff2c8'); }
    put(3, -4.3 + (random() - 0.5) * 4.4, 4.6 + random() * 1.2, 7.2 + (random() - 0.5) * 4.4, [0.12, -0.52, 0.08], 8.5 + random() * 2, 0.075, 0.075, 1, k % 2 ? '#d8b43c' : '#b8c24a');
  }
  const count = from.length / 4, g = new THREE.InstancedBufferGeometry(), light = material?.uniforms ?? {}, share = (name, value) => light[name] ?? { value };
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aFrom', new THREE.InstancedBufferAttribute(new Float32Array(from), 4));
  g.setAttribute('aMove', new THREE.InstancedBufferAttribute(new Float32Array(move), 4));
  g.setAttribute('aLook', new THREE.InstancedBufferAttribute(new Float32Array(look), 4));
  g.setAttribute('aTint', new THREE.InstancedBufferAttribute(new Float32Array(tint), 3));
  const clock = { value: 0 }, uniforms = { uClock: clock, uSun: share('uSun', new THREE.Color(1, 0.8, 0.6)), uSky: share('uSky', new THREE.Color(0.6, 0.7, 0.8)), uFog: share('uFog', new THREE.Color(0.8, 0.8, 0.7)), uFogRange: share('uFogRange', new THREE.Vector2(30, 200)), uSunDir: share('uSunDir', new THREE.Vector3(0.4, 0.8, 0.4)) };
  const FOG = 'vec3 hazy(vec3 c, float d){ float t = clamp((d - uFogRange.x) / max(0.01, uFogRange.y - uFogRange.x), 0.0, 1.0); return mix(c, uFog, clamp((1.0 - exp(-2.6 * t * (0.35 + t))) / 0.97, 0.0, 1.0)); }';
  const air = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 aFrom, aMove, aLook; attribute vec3 aTint;
      uniform float uClock; uniform vec3 uSunDir;
      varying vec2 vUv, vLit; varying vec3 vTint; varying float vAlpha, vKind, vDist, vSeed;
      void main(){
        float u = fract(uClock / aMove.w + aFrom.w), age = u * aMove.w, kind = aLook.w, seed = aFrom.w * 6.2831;
        vec3 p = aFrom.xyz; float turn = seed, fade = smoothstep(0.0, 0.14, u) * (1.0 - smoothstep(0.42, 1.0, u));
        if (kind < 0.5) { p.y += aMove.y * age * (1.0 - 0.28 * u); p.xz += aMove.xz * age * age * 0.55 + 0.2 * u * vec2(sin(age * 0.8 + seed), cos(age * 0.6 + seed * 2.0)); turn += age * 0.12; }
        else if (kind < 1.5) { p += aMove.xyz * age; p.y -= 2.3 * age * age; }
        else if (kind < 2.5) { p.z += aMove.z * age; fade = pow(max(0.0, sin(u * 3.1416)), 3.0) * step(0.35, fract(aFrom.w * 7.0 + floor(uClock / aMove.w + aFrom.w) * 0.37)); turn = 0.0; }
        else { p += aMove.xyz * age; p.xz += 0.35 * vec2(sin(age * 1.7 + seed), cos(age * 1.3 + seed)); turn += sin(age * 2.6 + seed) * 1.3; fade = smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.93, 1.0, u)); }
        float size = mix(aLook.x, aLook.y, sqrt(u)), c = cos(turn), s = sin(turn);
        vec4 mv = viewMatrix * vec4(p, 1.0); vec2 q = vec2(position.x * c - position.y * s, position.x * s + position.y * c);
        if (kind > 2.5) q.y *= abs(sin(age * 3.0 + seed)) * 0.8 + 0.2;
        mv.xy += q * size;
        vUv = position.xy; vLit = q * 0.5 + 0.5; vTint = aTint; vAlpha = aLook.z * fade; vKind = kind; vDist = -mv.z; vSeed = aFrom.w;
        vLit.x = dot(q, normalize((viewMatrix * vec4(uSunDir, 0.0)).xy + 1e-4)) * 0.5 + 0.5;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uSky, uFog; uniform vec2 uFogRange;
      varying vec2 vUv, vLit; varying vec3 vTint; varying float vAlpha, vKind, vDist, vSeed;
      ${FOG}
      void main(){
        float r = length(vUv), a; vec3 c;
        if (vKind < 0.5) { float w = 0.13 * sin(atan(vUv.y, vUv.x) * 3.0 + vSeed * 40.0) + 0.07 * sin(atan(vUv.y, vUv.x) * 7.0 - vSeed * 90.0); a = 1.0 - smoothstep(0.25, 0.98, r + w); c = vTint * (uSky * 0.85 + uSun * mix(0.12, 0.62, smoothstep(0.2, 0.85, vLit.x))); }
        else if (vKind < 1.5) { a = 1.0 - smoothstep(0.3, 1.0, r); c = vTint * (uSky + uSun * 0.7); }
        else if (vKind < 2.5) { float star = max(0.0, 1.0 - abs(vUv.x) * 5.0) * (1.0 - abs(vUv.y)) + max(0.0, 1.0 - abs(vUv.y) * 5.0) * (1.0 - abs(vUv.x)); a = clamp(star, 0.0, 1.0); c = vTint * uSun * 2.6; }
        else { a = 1.0 - step(1.0, abs(vUv.x) + vUv.y * vUv.y * 1.6); c = vTint * (uSky * 0.7 + uSun * 0.6); }
        a *= vAlpha; if (a < 0.01) discard;
        gl_FragColor = vec4(hazy(c, vDist), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, air);
  mesh.name = 'village air';
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  mesh.userData.noMirror = true;
  // Swallows: two wings each, they circle over the valley and the tower
  const N = 14, wing = new THREE.InstancedBufferGeometry(), way = new Float32Array(N * 4), pace = new Float32Array(N * 2);
  wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.16, 0, 0, -0.14, -0.42, 0, -0.1, 0, 0, 0.16, 0.42, 0, -0.1, 0, 0, -0.14, -0.03, 0, -0.1, 0.03, 0, -0.1, 0, 0, -0.34], 3));
  for (let k = 0; k < N; k++) { way.set(k < 8 ? [2 + random() * 6, 10 + random() * 5, 30 + random() * 12, 9 + random() * 9] : [3.1, 11 + random() * 3, -18.4, 5 + random() * 4], k * 4); pace.set([(0.24 + random() * 0.2) * (k % 2 ? 1 : -1), random() * 6.28], k * 2); }
  wing.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 4));
  wing.setAttribute('aPace', new THREE.InstancedBufferAttribute(pace, 2));
  wing.instanceCount = N;
  const feather = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 aWay; attribute vec2 aPace; uniform float uClock; varying float vDist, vUp;
      void main(){
        float t = uClock * aPace.x + aPace.y, dir = sign(aPace.x), beat = sin(uClock * 11.0 + aPace.y * 9.0) * smoothstep(-0.2, 0.5, sin(uClock * 0.9 + aPace.y * 5.0));
        vec3 q = position; q.y += abs(q.x) * (0.25 + 0.75 * beat); vec3 f = vec3(cos(t), 0.0, -sin(t)) * dir, s = vec3(-f.z, 0.0, f.x);
        vec3 p = vec3(aWay.x + sin(t) * aWay.w, aWay.y + sin(t * 1.7) * 1.1, aWay.z + cos(t) * aWay.w) + s * q.x + f * q.z + vec3(0.0, q.y + q.x * 0.3 * dir, 0.0);
        vec4 mv = viewMatrix * vec4(p, 1.0); vDist = -mv.z; vUp = q.y; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uSky, uFog; uniform vec2 uFogRange; varying float vDist, vUp;
      ${FOG}
      void main(){ gl_FragColor = vec4(hazy(vec3(0.05, 0.055, 0.09) * (uSky + uSun * 0.5), vDist), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const birds = new THREE.Mesh(wing, feather);
  birds.name = 'swallows';
  birds.frustumCulled = false;
  scene.add(mesh, birds);
  const api = {
    update(dt) { clock.value = (clock.value + dt) % 7200; },
    quality(level) { g.instanceCount = Math.max(1, Math.round(count * Math.min(1, level?.particles ?? 1))); },
    dispose() { for (const o of [mesh, birds]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); } },
  };
  api.quality(quality);
  return api;
}
