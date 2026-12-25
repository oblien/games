// Two rows of spectators behind the fence, photographed from our own fighters. One draw call with everything they wave.
// They hop with the heat of the fight, jump when something happens, and the jump runs around the stands as a wave.
import * as THREE from 'three';
import { TEAMS } from '../data/palette.js';
import { CROWD, dice, seats } from './layout.js';
import { quad } from './build.js';
import { COMMON } from './shaders.js';

export function createCrowd(shared, map, { count = 220, seed = 11 } = {}) {
  const roll = dice(seed), list = seats(shared.arena, count, seed), pos = [], look = [], tint = [], figures = CROWD.cells.length, snow = shared.arena === 'lion';
  const people = list.map(([x, y, z, yaw, row, block]) => {
    // Orcs love the Tusk Ring, knights the Lion Court. Everybody comes for a fight.
    const group = roll() < 0.42 ? (snow ? 4 : 0) : (roll() * 5) | 0, side = x * 0.35 + z > 0 ? 0 : 1;
    return { x, y, z, yaw, row, block, cell: group * 4 + ((roll() * 4) | 0), size: 0.92 + roll() * 0.16, phase: roll(), team: roll() < 0.8 ? side : 1 - side };
  });
  const add = (p, cell, size, color, lift = 0, wild = 1) => {
    pos.push(p.x, p.y + lift, p.z, p.yaw);
    look.push(cell, size, p.phase, wild);
    tint.push(color.r, color.g, color.b, 1);
  };
  const plain = new THREE.Color(1, 1, 1), teams = TEAMS.map((t) => new THREE.Color(t.color));
  // Random order: a smaller crowd on a slow phone is still spread evenly.
  const order = people.map((p) => [roll(), p]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
  order.forEach((p, i) => {
    add(p, p.cell, p.size, plain.clone().multiplyScalar(0.86 + roll() * 0.26));
    if (i % 6 === 0) {
      const a = p.yaw + Math.PI / 2, k = (roll() - 0.5) * 0.9, what = figures + (roll() < 0.42 ? 0 : roll() < 0.55 ? 1 : roll() < 0.7 ? 2 : 3);
      add({ ...p, x: p.x + Math.sin(a) * k - Math.sin(p.yaw) * 0.12, z: p.z + Math.cos(a) * k - Math.cos(p.yaw) * 0.12 }, what, 0.8 + roll() * 0.25, what === figures + 3 ? plain : teams[p.team], 0.95 + roll() * 0.3, 1.5);
    }
  });
  const g = new THREE.InstancedBufferGeometry(), base = quad();
  for (const name of ['position', 'uv']) g.setAttribute(name, base.attributes[name]);
  g.setIndex(base.index);
  for (const [name, data] of [['aPos', pos], ['aLook', look], ['aTint', tint]]) g.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(data), 4));
  const full = pos.length / 4;
  g.instanceCount = full;
  const uniforms = { ...shared.uniforms, tMap: { value: map }, uHeat: { value: 0 }, uWave: { value: new THREE.Vector2(0, 9) } };
  const mesh = Object.assign(new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec4 aPos, aLook, aTint; varying vec2 vUv; varying vec3 vC; varying float vSun; uniform float uTime, uHeat; uniform vec2 uWave; uniform vec3 uSunDir;
      void main(){
        float ph = aLook.z * 6.2831853, a = atan(aPos.x, aPos.z), away = abs(atan(sin(a - uWave.x), cos(a - uWave.x)));
        float hit = smoothstep(0.55, 0.0, abs(uWave.y * 2.4 - away)) * step(uWave.y, 1.6), keen = clamp(uHeat * (0.6 + 0.8 * aLook.z) + hit * 0.9, 0.0, 1.0);
        float beat = uTime * (3.4 + 1.6 * aLook.z) + ph, hop = pow(abs(sin(beat)), 1.6) * keen * 0.62, sway = sin(uTime * (1.1 + aLook.z * 0.7) + ph) * (0.035 + 0.08 * keen);
        // A second pose of the same person while they are excited.
        float cell = aLook.x; if (cell < 19.5 && keen > 0.35) { float k = floor(cell / 4.0) * 4.0, m = cell - k; cell = k + mod(m + floor(uTime * (0.9 + aLook.z * 0.8) + ph) * 1.0, 4.0); }
        vec2 q = position.xy * vec2(${(CROWD.width / 2).toFixed(2)}, ${CROWD.height.toFixed(2)}) * aLook.y;
        q.y *= 1.0 + hop * 0.08 - keen * 0.03 * (1.0 - hop);
        float lean = sway * aLook.w; q.x += q.y * lean; if (aLook.w > 1.2) { float w = sin(uTime * 4.2 + ph) * (0.1 + 0.3 * keen); q = vec2(q.x * cos(w) + q.y * sin(w), q.y * cos(w) - q.x * sin(w)); }
        // They look at the middle, but never so far away from the camera that they become thin.
        vec2 face = normalize(vec2(sin(aPos.w), cos(aPos.w)) + normalize(cameraPosition.xz - aPos.xz) * 1.1), side = vec2(face.y, -face.x);
        vec3 p = vec3(aPos.x + side.x * q.x, aPos.y + q.y + hop, aPos.z + side.y * q.x);
        vUv = vec2((mod(cell, ${CROWD.columns}.0) + position.x * 0.494 + 0.5) / ${CROWD.columns}.0, (floor(cell / ${CROWD.columns}.0 + 0.001) + 1.0 - (position.y * 0.985 + 0.008)) / ${CROWD.rows}.0);
        vC = aTint.rgb; vSun = smoothstep(0.35, -0.35, dot(normalize(aPos.xz), uSunDir.xz));
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: COMMON + /* glsl */ `
      uniform sampler2D tMap; uniform vec4 uFire; uniform float uDim, uGain; varying vec2 vUv; varying vec3 vC; varying float vSun;
      void main(){
        vec4 t = texture2D(tMap, vUv); if (t.a < 0.5) discard;
        vec3 c = t.rgb * vC * mix(${snow ? 'vec3(0.8, 0.95, 1.3), vec3(1.7, 1.4, 1.1)' : 'vec3(0.95, 1.0, 1.15), vec3(1.75, 1.5, 1.15)'}, vSun);
        c = mix(c, c * vec3(1.15, 0.72, 0.5), ss(26.0, 9.0, uFire.x) * uFire.y * 0.5);
        c = mix(c, lum(c) * vec3(0.17, 0.2, 0.32) + c * 0.12, uDim);
        gl_FragColor = vec4(c * uGain, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })), { name: 'crowd', frustumCulled: false });
  return {
    mesh, full,
    share(s) {
      g.instanceCount = Math.max(24, Math.round(full * s));
    },
    update(cheer) {
      uniforms.uHeat.value = cheer.heat;
      uniforms.uWave.value.set(cheer.wave.angle, cheer.wave.age);
    },
  };
}
