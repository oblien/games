// The giants of the Colosseum: Kira and Nova behind both goals, Zane above the tunnel, on gold and navy plinths. Baked by art/blender/arena/bake-statues.mjs.
// One mesh per place, so a group behind the camera can step aside. Owner: arena.
import { createBuilder } from './builder.js';
import { PLINTH, STATUES } from './shape.js';

export const STATUE_FILES = [{ path: 'arena/statues.bin', as: 'bytes' }, { path: 'arena/statues.webp', as: 'texture' }];
const WHO = ['kira', 'nova', 'zane'];

/** @returns {{height:number,position:Int16Array,uv:Uint16Array,light:Uint8Array,index:Uint16Array}[]} positions in 1/8000 m of a 1.8 m person */
export function parseStatues(buffer) {
  const count = new Uint32Array(buffer, 0, 1)[0], head = new Uint32Array(buffer, 4, count * 3), out = [];
  let at = 4 + count * 12;
  const take = (T, n) => { const a = new T(buffer, at, n); at += Math.ceil((n * T.BYTES_PER_ELEMENT) / 4) * 4; return a; };
  for (let i = 0; i < count; i++) { const [h, n, k] = head.subarray(i * 3); out.push({ height: h / 1000, position: take(Int16Array, n * 3), uv: take(Uint16Array, n * 2), light: take(Uint8Array, n * 4), index: take(Uint16Array, k) }); }
  return out;
}
/** Statues that stand on one end or above the tunnel, merged into one set of arrays. */
export function placeStatues(models, places, size) {
  let n = 0, k = 0;
  for (const s of places) { const m = models[WHO.indexOf(s.who)]; n += m.position.length / 3; k += m.index.length; }
  const position = new Float32Array(n * 3), uv = new Uint16Array(n * 2), light = new Uint8Array(n * 4), index = n > 65535 ? new Uint32Array(k) : new Uint16Array(k);
  let v = 0, i = 0;
  for (const s of places) {
    const m = models[WHO.indexOf(s.who)], c = Math.cos(s.yaw), q = Math.sin(s.yaw), f = size / 8000, y0 = s.y ?? PLINTH.top;
    for (let j = 0; j < m.position.length; j += 3) { const x = m.position[j] * f, z = m.position[j + 2] * f, o = v * 3 + j; position[o] = s.x + x * c + z * q; position[o + 1] = y0 + m.position[j + 1] * f; position[o + 2] = s.z - x * q + z * c; }
    uv.set(m.uv, v * 2); light.set(m.light, v * 4);
    for (let j = 0; j < m.index.length; j++) index[i + j] = m.index[j] + v;
    v += m.position.length / 3; i += m.index.length;
  }
  return { position, uv, light, index };
}
/** Plinths of one end as arrays for the material of the stands. */
export function buildPlinths(places, light) {
  const g = createBuilder(light), a = PLINTH.half;
  for (const s of places) {
    g.box(s.x, 0, s.z, a * 2 + 0.7, 0.4, a * 2 + 0.7, 'gold', { top: 'stone' });
    g.box(s.x, 0.4, s.z, a * 2, PLINTH.top - 0.7, a * 2, 'barrier', { top: 'stone', taper: 0.94 });
    g.box(s.x, PLINTH.top - 0.3, s.z, a * 2 + 0.2, 0.3, a * 2 + 0.2, 'gold', { top: 'stone' });
  }
  return g.arrays();
}

/** @param {{standMaterial:any, light:any, air:any, size?:number}} o size: metres of model scale (1 = 1.8 m person) */
export function createStatues(ctx, { standMaterial, light, air, size = 4.75 }) {
  const { THREE, assets } = ctx, models = parseStatues(assets.get('arena/statues.bin', 'bytes')), map = assets.get('arena/statues.webp', 'texture'), group = new THREE.Group(), ends = [];
  map.anisotropy = 4;
  const uniforms = { uMap: { value: map }, uBright: { value: 1 }, uGem: { value: new THREE.Color('#4ae8ff') }, uBeat: { value: 1 }, ...air };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'attribute vec4 aLight; varying vec2 vUv; varying vec4 vLight; varying float vFog; void main(){ vUv = uv; vLight = aLight; vec4 mv = viewMatrix * vec4(position, 1.0); vFog = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform vec3 fogColor, uGem; uniform float fogNear, fogFar, uBright, uBeat; varying vec2 vUv; varying vec4 vLight; varying float vFog;
      void main(){
        vec3 l = vLight.rgb * 1.992, c = texture2D(uMap, vUv).rgb * l * 1.35;
        if (vLight.a > 0.75) c = vec3(0.92, 0.56, 0.17) * l * 1.3; else if (vLight.a > 0.25) c = uGem * l * (1.0 + 0.9 * uBeat);
        c = mix(c * uBright, fogColor, smoothstep(fogNear, fogFar, vFog) * (vLight.a > 0.25 && vLight.a < 0.75 ? 0.3 : 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const geometry = (a, more) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a.position, 3)); more(g); g.setIndex(new THREE.BufferAttribute(a.index, 1)); return g; };
  for (const end of [-1, 1, 0]) {
    const places = STATUES.filter((s) => (s.tunnel ? 0 : Math.sign(s.z)) === end), a = placeStatues(models, places, size), g = geometry(a, (x) => { x.setAttribute('uv', new THREE.BufferAttribute(a.uv, 2, true)); x.setAttribute('aLight', new THREE.BufferAttribute(a.light, 4, true)); });
    const mesh = new THREE.Mesh(g, material), row = { end, list: [mesh] };
    g.computeBoundingSphere(); mesh.name = 'statues'; group.add(mesh);
    if (end) {
      const p = buildPlinths(places, light), h = geometry(p, (x) => { x.setAttribute('normal', new THREE.BufferAttribute(p.normal, 3)); x.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2)); x.setAttribute('color', new THREE.BufferAttribute(p.color, 3)); }), foot = new THREE.Mesh(h, standMaterial);
      h.computeBoundingSphere(); foot.name = 'plinths'; row.list.push(foot); group.add(foot);
    }
    ends.push(row);
  }
  group.traverse((o) => { o.userData.noMerge = true; o.matrixAutoUpdate = false; });
  return {
    group, uniforms,
    /** A camera that flies through this end never sees stone from the inside. color: light of the crystals */
    update(cam, color, beat) {
      for (const e of ends) { const on = e.end === 0 ? cam.x > -21 : cam.z * e.end < 27.5; for (const m of e.list) m.visible = on; }
      uniforms.uGem.value.copy(color); uniforms.uBeat.value = beat;
    },
    dispose() { for (const e of ends) for (const m of e.list) m.geometry.dispose(); material.dispose(); },
  };
}
