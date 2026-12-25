// Water, feathers, stars and light. Jets, waves and splash crowns have their own shapes, everything small is a particle.
import * as T from 'three';
import { layer, rgb } from './pools.js';
import { Sculpt } from './geo.js';
import { SPLASHERS, RULES } from '../core/content.js';
import { clamp, ease } from './pose.js';

const { sin, cos, max, min, PI, hypot, random, sqrt } = Math;

/** Recipes of our own, same words as PARTICLES in shared/gfx.js. */
export const RECIPES = {
  drip: { sprite: 'drop', count: 1, life: [0.35, 0.5], speed: [0, 0.2], gravity: 11, size: [0.07, 0.11], grow: 0.8, colors: ['#bfeeff'], stretch: 0.04 },
  tear: { sprite: 'drop', count: 2, life: [0.4, 0.6], speed: [1.6, 2.6], cone: 22, gravity: 10, size: [0.09, 0.14], colors: ['#8fdcff', '#dff6ff'], stretch: 0.04 },
  dizzy: { sprite: 'star', count: 1, life: [0.5, 0.7], speed: [0, 0.2], size: [0.2, 0.28], grow: 0.4, colors: ['#ffd84a', '#fff0a0'], glow: 1.2, spin: [-6, 6] },
  fluff: [
    { sprite: 'leaf', count: 12, life: [0.7, 1.3], speed: [2, 4.5], cone: 120, gravity: 2.4, drag: 2.6, size: [0.13, 0.22], colors: ['#fff6c9', '#ffffff', '#ffe884'], flutter: 1.4, spin: [-4, 4], radius: 0.25 },
    { sprite: 'glint', count: 8, life: [0.35, 0.8], speed: [1, 3], cone: 180, drag: 2, size: [0.2, 0.4], grow: 0.2, colors: ['#fff3b0'], additive: 0.7, glow: 2, radius: 0.4 },
    { sprite: 'puff', count: 6, life: [0.3, 0.55], speed: [1, 2], cone: 90, drag: 3, size: [0.35, 0.6], grow: 1.8, colors: ['#ffffff'], alpha: 0.6 },
  ],
  feathers: { sprite: 'leaf', count: 24, life: [1.5, 3], speed: [3, 7.5], cone: 75, gravity: 2.1, drag: 2.7, size: [0.17, 0.3], colors: ['#ffd23f', '#ffe884', '#ffffff', '#ffc21f'], flutter: 1.9, spin: [-5, 5], radius: 0.25, land: true },
  feather: { sprite: 'leaf', count: 1, life: [0.9, 1.6], speed: [0.2, 1.2], cone: 180, gravity: 1.6, drag: 2.2, size: [0.15, 0.24], colors: ['#ffd23f', '#ffe884', '#ffffff'], flutter: 1.7, spin: [-4, 4], land: true },
  poof: [
    { sprite: 'puff', count: 11, life: [0.3, 0.6], speed: [1.8, 4], cone: 180, drag: 4, size: [0.4, 0.75], grow: 2, colors: ['#ffffff', '#fff3d0'], alpha: 0.85, radius: 0.2 },
    { sprite: 'star', count: 5, life: [0.4, 0.7], speed: [3, 6], cone: 120, gravity: 8, drag: 1.5, size: [0.25, 0.4], grow: 0.5, colors: ['#ffd84a', '#ffb52e'], glow: 1.2, spin: [-9, 9] },
  ],
  splat: [
    { sprite: 'drop', count: 16, life: [0.35, 0.65], speed: [3, 6.5], cone: 75, gravity: 14, drag: 0.6, size: [0.1, 0.2], grow: 0.5, colors: ['#eafcff', '#a8e8ff', '#6fd3f7'], stretch: 0.05, radius: 0.12 },
    { sprite: 'puff', count: 4, life: [0.2, 0.4], speed: [0.8, 2], cone: 90, drag: 3, size: [0.3, 0.45], grow: 2, colors: ['#ffffff', '#dff7ff'], alpha: 0.65 },
  ],
  spray: { sprite: 'drop', count: 3, life: [0.3, 0.55], speed: [1.2, 3], cone: 28, gravity: 13, drag: 0.4, size: [0.07, 0.13], grow: 0.6, colors: ['#eafcff', '#a8e8ff'], stretch: 0.05 },
  wet: { sprite: 'ring', count: 1, life: 0.7, speed: 0, size: 0.5, grow: 3.4, colors: ['#ffffff'], alpha: 0.75, flat: true },
  slosh: [
    { sprite: 'drop', count: 34, life: [0.4, 0.8], speed: [7, 13], cone: 30, gravity: 15, drag: 1.1, size: [0.14, 0.3], grow: 0.6, colors: ['#eafcff', '#a8e8ff', '#6fd3f7'], stretch: 0.045, radius: 0.2 },
    { sprite: 'puff', count: 8, life: [0.25, 0.5], speed: [5, 9], cone: 28, drag: 3, size: [0.4, 0.7], grow: 1.8, colors: ['#ffffff', '#cff3ff'], alpha: 0.55 },
  ],
  plop: [
    { sprite: 'drop', count: 40, life: [0.6, 1.2], speed: [5, 10], cone: 24, gravity: 13, drag: 0.4, size: [0.16, 0.34], grow: 0.6, colors: ['#ffffff', '#cdf3ff', '#8fdff8'], stretch: 0.05, radius: 0.5 },
    { sprite: 'puff', count: 9, life: [0.4, 0.8], speed: [1.5, 3.5], cone: 60, gravity: 2, drag: 2, size: [0.5, 0.9], grow: 2.2, colors: ['#ffffff'], alpha: 0.6, radius: 0.5 },
    { sprite: 'ring', count: 1, life: 1.1, speed: 0, size: 1.2, grow: 5, colors: ['#ffffff'], alpha: 0.8, flat: true },
  ],
  foam: { sprite: 'puff', count: 3, life: [0.4, 0.8], speed: [0.4, 1.4], cone: 60, gravity: 1, drag: 2, size: [0.3, 0.6], grow: 1.8, colors: ['#ffffff', '#e4fbff'], alpha: 0.8, radius: 0.3 },
  suds: { sprite: 'bubble', count: 3, life: [0.8, 1.7], speed: [0.4, 1.2], cone: 60, gravity: -1.1, drag: 1, size: [0.12, 0.34], colors: ['#ffffff', '#ffe0f0', '#dff7ff'], upright: true, radius: 0.5, fadeIn: 0.1 },
  sneeze: [
    { sprite: 'leaf', count: 60, life: [0.9, 2.2], speed: [16, 34], cone: 32, gravity: 2.5, drag: 1.4, size: [0.18, 0.34], colors: ['#ffc2dc', '#ff9cc8', '#ffe3ef', '#b2e03e'], flutter: 1.2, spin: [-9, 9], radius: 1 },
    { sprite: 'puff', count: 26, life: [0.5, 1.2], speed: [12, 26], cone: 28, drag: 2.4, size: [1, 2], grow: 2.4, colors: ['#ffffff', '#dff7ff'], alpha: 0.6, radius: 0.8 },
    { sprite: 'drop', count: 40, life: [0.6, 1.3], speed: [16, 30], cone: 30, gravity: 9, drag: 1, size: [0.2, 0.45], colors: ['#eafcff', '#a8e8ff'], stretch: 0.05, radius: 0.8 },
  ],
  inhale: { sprite: 'leaf', count: 2, life: [0.8, 1.1], speed: [13, 18], cone: 8, gravity: 0, drag: 0.2, size: [0.16, 0.28], colors: ['#ffc2dc', '#ff9cc8', '#ffe3ef'], flutter: 1, spin: [-6, 6], radius: 3 },
  honk: [
    { sprite: 'ring', count: 1, life: 0.4, speed: 0, size: 1, grow: 6, colors: ['#ffffff'], alpha: 0.7 },
    { sprite: 'puff', count: 16, life: [0.3, 0.6], speed: [13, 19], cone: 34, drag: 3.4, size: [0.4, 0.8], grow: 2.4, colors: ['#ffffff', '#e4f7ff'], alpha: 0.6, radius: 0.2 },
    { sprite: 'streak', count: 14, life: [0.25, 0.45], speed: [16, 24], cone: 32, drag: 2.4, size: [0.1, 0.18], colors: ['#ffffff'], alpha: 0.8, stretch: 0.09 },
  ],
  sticky: { sprite: 'dot', count: 14, life: [0.4, 0.8], speed: [2, 5], cone: 70, gravity: 12, drag: 0.6, size: [0.14, 0.32], grow: 0.3, colors: ['#ffb21f', '#ffd36a', '#e8890c'], stretch: 0.03 },
  trailPetal: { sprite: 'leaf', count: 1, life: [1, 1.8], speed: [0.2, 0.8], cone: 120, gravity: 0.9, drag: 1.5, size: [0.14, 0.22], colors: ['#ffc2dc', '#ff9cc8', '#ffe3ef'], flutter: 1.6, spin: [-3, 3], radius: 0.2, land: true },
  trailBubble: { sprite: 'bubble', count: 1, life: [0.9, 1.5], speed: [0.2, 0.7], cone: 60, gravity: -0.9, size: [0.14, 0.3], colors: ['#e4fbff'], upright: true, radius: 0.25 },
  trailRainbow: { sprite: 'soft', count: 2, life: [0.6, 0.9], speed: [0, 0.2], size: [0.3, 0.42], grow: 0.4, colors: ['#ff5a6a', '#ffb52e', '#ffe14a', '#5fd67a', '#4fb4ff', '#b86bff'], alpha: 0.8, radius: 0.3 },
  trailSun: { sprite: 'glint', count: 2, life: [0.4, 0.8], speed: [0.2, 0.8], cone: 180, size: [0.2, 0.4], grow: 0.2, colors: ['#ffe27a', '#fff3c0'], additive: 0.7, glow: 2, radius: 0.3 },
  firework: { sprite: 'streak', count: 46, life: [0.7, 1.3], speed: [7, 11], cone: 180, gravity: 3.4, drag: 1.7, size: [0.16, 0.26], grow: 0.3, colors: ['#ffffff'], additive: 0.6, glow: 2.6, stretch: 0.06 },
};

/* ------------------------------------------------------------- the jets */

/** Streams of water that leave the muzzle, bend, wobble and break up. All of them in one draw call. */
export function createJets(scene, most = 72) {
  const RING = 7, STEPS = 18, pos = [], ix = [];
  for (let j = 0; j <= STEPS; j++) for (let i = 0; i <= RING; i++) pos.push(cos((i / RING) * PI * 2), j / STEPS, sin((i / RING) * PI * 2));
  for (let j = 0; j < STEPS; j++) for (let i = 0; i < RING; i++) {
    const a = j * (RING + 1) + i, b = a + RING + 1;
    ix.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const tube = new T.BufferGeometry();
  tube.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  tube.setIndex(ix);
  const l = layer(scene, {
    name: 'jets', max: most, order: 6, side: T.DoubleSide, geometry: tube, attributes: { aFrom: 4, aTo: 4, aHow: 4, aTint: 4 }, uniforms: { uTime: { value: 0 } },
    vertex: /* glsl */ `
      attribute vec4 aFrom, aTo, aHow, aTint; uniform float uTime; varying vec3 vN, vV; varying float vS, vEnd; varying vec4 vTint;
      #include <common>
      #include <fog_pars_vertex>
      void main(){
        // aFrom.w age 0..1, aTo.w thickness, aHow: x length, y bow of the arc, z seed, w how much of the time it takes to arrive
        float age = aFrom.w, head = clamp(age / aHow.w, 0.0, 1.0), tail = clamp((age - (1.0 - aHow.w * 1.1)) / (aHow.w * 1.1), 0.0, 1.0);
        float s = mix(tail, head, position.y), far = aHow.x;
        vec3 d = aTo.xyz - aFrom.xyz, n = normalize(d), side = normalize(cross(n, vec3(0.0, 1.0, 0.001))), up = cross(side, n);
        float w = s * far;
        vec3 p = aFrom.xyz + d * s + vec3(0.0, aHow.y * 4.0 * s * (1.0 - s), 0.0);
        p += (side * sin(w * 1.9 - uTime * 23.0 + aHow.z) + up * cos(w * 1.6 - uTime * 19.0 + aHow.z * 2.0)) * 0.035 * min(1.0, w * 0.3);
        float lump = 0.72 + 0.28 * sin(w * 4.3 - uTime * 46.0 + aHow.z) + 0.22 * sin(w * 9.1 - uTime * 61.0);
        float ends = smoothstep(0.0, 0.05, position.y) * (1.0 - smoothstep(0.93, 1.0, position.y) * 0.7);
        float r = aTo.w * (0.45 + 0.75 * s) * lump * ends * (1.0 - tail * 0.45);
        vec3 o = side * position.x + up * position.z;
        vec4 mvPosition = viewMatrix * vec4(p + o * r, 1.0);
        vN = normalize((viewMatrix * vec4(o, 0.0)).xyz); vV = normalize(-mvPosition.xyz); vS = w; vEnd = s; vTint = aTint;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragment: /* glsl */ `
      uniform float uTime; varying vec3 vN, vV; varying float vS, vEnd; varying vec4 vTint;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV))), streak = 0.5 + 0.5 * sin(vS * 7.0 - uTime * 50.0);
        vec3 c = mix(vTint.rgb, vec3(1.0), clamp(f * 0.75 + streak * 0.3 + vEnd * 0.15, 0.0, 1.0));
        gl_FragColor = vec4(c, vTint.a * (0.72 + 0.28 * f));
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const live = [];
  return {
    layer: l,
    get size() { return live.length; },
    add(x, y, z, x1, y1, z1, { life = 0.36, thick = 0.075, bow = 0, color = '#58cdf5', alpha = 0.95, arrive = 0.42 } = {}) {
      if (live.length >= most) live.shift();
      live.push({ x, y, z, x1, y1, z1, far: hypot(x1 - x, y1 - y, z1 - z), age: 0, life, thick, bow, c: rgb(color), alpha, arrive, seed: random() * 9, follow: null });
      return live.at(-1);
    },
    update(dt, t) {
      l.uniforms.uTime.value = t % 600;
      l.begin();
      const { aFrom, aTo, aHow, aTint } = l.arrays;
      for (let i = live.length - 1; i >= 0; i--) if ((live[i].age += dt) >= live[i].life) live.splice(i, 1);
      for (const j of live) {
        const k = l.next() * 4;
        if (k < 0) break;
        if (j.follow) (j.x = j.follow.x), (j.y = j.follow.y), (j.z = j.follow.z);
        aFrom[k] = j.x; aFrom[k + 1] = j.y; aFrom[k + 2] = j.z; aFrom[k + 3] = j.age / j.life;
        aTo[k] = j.x1; aTo[k + 1] = j.y1; aTo[k + 2] = j.z1; aTo[k + 3] = j.thick;
        aHow[k] = j.far; aHow[k + 1] = j.bow; aHow[k + 2] = j.seed; aHow[k + 3] = j.arrive;
        aTint[k] = j.c[0]; aTint[k + 1] = j.c[1]; aTint[k + 2] = j.c[2]; aTint[k + 3] = j.alpha;
      }
      l.end();
    },
    dispose: () => (l.dispose(), tube.dispose()),
  };
}

/* ------------------------------------------------------- the big ring wave */

/** A wall of foam and water that runs over beach and sea as a growing ring. */
export function createWaves(scene, most = 6) {
  const SEG = 96, PRO = [[-1.5, 0, 0], [-0.8, 0.16, 0.1], [-0.3, 0.5, 0.35], [0, 0.86, 0.75], [0.17, 1, 1], [0.34, 0.92, 1], [0.38, 0.66, 0.6], [0.3, 0.3, 0.2], [0.5, 0, 0.5]], pos = [], uv = [], ix = [];
  for (let i = 0; i <= SEG; i++) for (const [r, h, f] of PRO) (pos.push((i / SEG) * PI * 2, h, r), uv.push(i / SEG, f));
  for (let i = 0; i < SEG; i++) for (let j = 0; j < PRO.length - 1; j++) {
    const a = i * PRO.length + j, b = a + PRO.length;
    ix.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  const l = layer(scene, {
    name: 'ring waves', max: most, order: 6, side: T.DoubleSide, geometry: g, attributes: { aAt: 4, aHow: 4 }, uniforms: { uTime: { value: 0 } },
    vertex: /* glsl */ `
      attribute vec4 aAt, aHow; uniform float uTime; varying float vF, vA, vH;
      #include <common>
      #include <fog_pars_vertex>
      void main(){
        float a = position.x, r = max(0.05, aAt.w + position.z * aHow.y), n = 0.86 + 0.14 * sin(a * 11.0 + uTime * 3.0) + 0.09 * sin(a * 23.0 - uTime * 5.0);
        vec3 p = vec3(aAt.x + sin(a) * r, aAt.y + position.y * aHow.x * n, aAt.z - cos(a) * r);
        vF = uv.y; vA = a; vH = position.y;
        vec4 mvPosition = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragment: /* glsl */ `
      uniform float uTime; varying float vF, vA, vH;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        float n = 0.5 + 0.25 * sin(vA * 37.0 + uTime * 6.0 + vH * 9.0) + 0.25 * sin(vA * 61.0 - uTime * 8.0 - vH * 5.0);
        float foam = smoothstep(0.55, 0.75, vF + n * 0.35);
        vec3 c = mix(mix(vec3(0.03, 0.32, 0.45), vec3(0.16, 0.68, 0.76), vH), vec3(0.95, 1.0, 1.0), foam);
        gl_FragColor = vec4(c, mix(0.72, 0.97, foam) * smoothstep(-0.02, 0.12, vH + foam * 0.1));
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  return {
    layer: l,
    begin(t) {
      l.uniforms.uTime.value = t % 600;
      l.begin();
    },
    put(x, y, z, r, high = 0.95) {
      const k = l.next() * 4;
      if (k < 0) return;
      const { aAt, aHow } = l.arrays;
      aAt[k] = x; aAt[k + 1] = y; aAt[k + 2] = z; aAt[k + 3] = r;
      aHow[k] = high; aHow[k + 1] = 0.9 + min(1, r * 0.06);
    },
    end: () => l.end(),
    dispose: () => (l.dispose(), g.dispose()),
  };
}

/* ----------------------------------------------------------- the toolbox */

export function defineEffects(pools) {
  // A crown of water that jumps up where a jet lands.
  pools.define('splashCrown', () => {
    const s = new Sculpt(), pro = [[0.55, 0], [0.62, 0.3], [0.78, 0.62], [0.95, 0.82]];
    s.turn(0, 0, 0, pro, '#8fdff8', { seg: 20, top: '#ffffff', gloss: 1, glow: 0.35 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * PI * 2, r = 0.95 + (i % 2) * 0.12;
      s.ball(cos(a) * r, 0.98 + (i % 3) * 0.12, sin(a) * r, 0.1, 0.13, 0.1, '#ffffff', { seg: 7, gloss: 1, glow: 0.35 }).rope([[cos(a) * 0.9, 0.72, sin(a) * 0.9], [cos(a) * r, 0.96, sin(a) * r]], [0.1, 0.05], '#dff7ff', { seg: 6, glow: 0.35, gloss: 1 });
    }
    return s.build({ ao: 0 });
  }, { max: 24, shadow: false });
  pools.define('dot', () => new Sculpt().ball(0, 0, 0, 0.09, 0.09, 0.09, '#ffffff', { seg: 8, glow: 0.6 }).build({ ao: 0 }), { max: 64, shadow: false });
  // The spring flower under everybody: coil, leaves and a platform of petals.
  pools.define('springPad', () => {
    const s = new Sculpt();
    for (let i = 0; i < 7; i++) s.leaf(0.12 * cos((i * PI * 2) / 7), 0.06, 0.12 * sin((i * PI * 2) / 7), 0.62, 0.44, i % 2 ? '#ff8fb8' : '#ff658c', { rot: [0, (-i * PI * 2) / 7, 0.12], bend: 0.3, thick: 0.06 });
    return s.ball(0, 0.06, 0, 0.26, 0.1, 0.26, '#ffd23f', { seg: 14, top: '#ffe884' }).build({ reach: 0.15 });
  }, { max: 8 });
  pools.define('springCoil', () => {
    const pts = [];
    for (let i = 0; i <= 44; i++) pts.push([cos(i * 0.72) * 0.2, i / 44, sin(i * 0.72) * 0.2]);
    return new Sculpt().rope(pts, 0.042, '#7fce54', { seg: 6, gloss: 0.6 }).build({ ao: 0.3, reach: 0.1 });
  }, { max: 8 });
}

/** @param {any} ctx { scene, pools, pen, ground, glow, beam, film, particles, island } */
export function createEffects(ctx) {
  const { scene, pen, ground, glow, film, particles, island } = ctx, jets = createJets(scene), waves = createWaves(scene), bursts = [], at = new T.Vector3(), dir = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  for (const [k, r] of Object.entries(RECIPES)) particles.define?.(k, r);
  const emit = (name, x, y, z, o) => particles.emit(name, at.set(x, y, z), o);
  const flies = [];
  let debt = 0;
  const fx = {
    jets, waves, emit,
    get size() { return bursts.length + jets.size + flies.length; },
    burst: (type, x, y, z, o = {}) => (bursts.length > 40 && bursts.shift(), bursts.push({ type, x, y, z, t: 0, life: 0.4, size: 1, ...o })),

    /** One shot of the frame. from: where the hand really is. @param {import('../core/types.js').Shot} s */
    shot(s, hand, a, f) {
      if (s.breath >= 0) return; // dragons belong to world/
      const gun = SPLASHERS[s.gun], [dx, dy, dz] = s.dir, [ax, ay, az] = s.from, far = s.far, x1 = ax + dx * far, y1 = ay + dy * far, z1 = az + dz * far;
      const x = hand?.x ?? ax, y = hand?.y ?? ay, z = hand?.z ?? az, quack = f.fest?.twist === 'quack';
      if (gun.cone) {
        // A bucket: a whole sheet of water in a fan.
        const yaw = Math.atan2(dx, -dz);
        for (let i = 0; i < 9; i++) {
          const w = ((i - 4) / 4) * ((gun.cone * PI) / 360), r = gun.reach * (0.78 + 0.2 * cos(w * 2) - 0.1 * (i % 2)), ux = sin(yaw + w), uz = -cos(yaw + w), ground0 = a ? a.ground : y - 1.2;
          jets.add(x, y, z, ax + ux * r, max(ground0 + 0.05, y - 1.1 + dy * r), az + uz * r, { life: 0.52, thick: 0.17 - Math.abs(i - 4) * 0.014, bow: 0.75, arrive: 0.55 });
        }
        emit('slosh', x + dx * 0.6, y + 0.1, z + dz * 0.6, { dir: dir.set(dx, dy + 0.32, dz) });
        for (let i = 0; i < 3; i++) fx.burst('wet', ax + sin(yaw + (i - 1) * 0.35) * gun.reach * 0.72, a?.ground ?? y - 1.2, az - cos(yaw + (i - 1) * 0.35) * gun.reach * 0.72, { wait: 0.22 + i * 0.04, size: 1.3 });
        return;
      }
      if (gun.id === 'sling') {
        fx.burst('balloon', x, y, z, { x1, y1: a ? min(y1, a.ground + 2) : y1, z1, life: max(0.2, far / gun.arc), bow: far * 0.12, size: 0.16, end: 'splat' });
        return;
      }
      const thick = gun.id === 'reed' ? 0.1 : 0.075;
      const j = jets.add(x, y, z, x1, y1, z1, { thick, bow: far * 0.012, life: 0.24 + far * 0.0058, arrive: 0.3 + far * 0.008, color: quack ? '#ffd23f' : '#58cdf5' });
      if (hand) j.follow = hand;
      emit('spray', x + dx * 0.15, y + dy * 0.15, z + dz * 0.15, { dir: dir.set(dx, dy + 0.25, dz) });
      fx.burst('land', x1, y1, z1, { wait: j.life * j.arrive, dx, dy, dz, on: s.on, floor: far >= gun.reach - 0.3 && s.on < 0 });
    },

    /** Cannon flights need no message: everything follows from fest.fly and the clock. */
    fly(f) {
      const fly = f.fest?.fly;
      if (!fly) return;
      const s = f.now - fly.t0;
      if (s < -700 || s > fly.ms + 900) return;
      for (const [, x, y, z] of fly.rows) {
        const before = clamp((s + 260) / 260), jump = clamp(s / 110), after = clamp((s - 420) / 480);
        if (before <= 0 || after >= 1) continue;
        const high = (0.12 + 0.12 * before) * (1 - jump) + jump * (1.5 + 0.35 * sin(s * 0.03) * (1 - clamp(s / 600))) * (1 - ease(after)), k = 1 - ease(after);
        pen.at(x, y, z, x + z, max(0.02, k));
        pen.push().scale(1, high, 1).put('springCoil').pop();
        pen.push().move(0, high, 0).put('springPad').pop();
        ground.put(x, y + 0.05, z, 0.7 * k, '#1d2a33', 0.4, 0);
      }
    },

    /** Dots along the way a carried duck would fly, for the person who holds it. */
    aim(a, top, f) {
      const vx = sin(a.aim) * RULES.tossForward, vz = -cos(a.aim) * RULES.tossForward, g = 21;
      let x = a.x, y = top, z = a.z, vy = RULES.tossUp;
      for (let i = 0; i < 26; i++) {
        const h = 0.045;
        x += vx * h;
        z += vz * h;
        vy -= g * h;
        y += vy * h;
        if (y < a.ground) {
          ground.put(x, a.ground + 0.06, z, 0.95 + 0.08 * sin(f.clock * 8), a.color, 0.95, 3, 8, 0.24, 0.35);
          break;
        }
        const w = (i + ((f.clock * 9) % 2)) % 2;
        if (w < 1) pen.at(x, y, z, 0, 0.7 + 0.3 * sin(w * PI)).put('dot', a.color, 0.3);
      }
    },
    /** Fireflies into a lantern. to: a live vector. */
    glow(n, x, y, z, to, done, color = '#ffe27a') {
      for (let i = 0; i < n; i++) flies.push({ x: x + (random() - 0.5) * 3, y: y + random() * 2.2, z: z + (random() - 0.5) * 3, to, t: -i * 0.09 - random() * 0.05, long: 0.95 + random() * 0.3, s: random() * 9, done, color });
      if (flies.length > 220) flies.splice(0, flies.length - 220);
    },

    update(f) {
      const { dt, clock: t } = f;
      jets.update(dt, t);
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        if (b.wait > 0) {
          b.wait -= dt;
          continue;
        }
        if (!b.t) born(b, f);
        b.t += dt;
        const u = b.t / b.life;
        if (u >= 1) {
          if (b.end) emit(b.end, b.x1, b.y1, b.z1);
          bursts.splice(i, 1);
          continue;
        }
        draw(b, u, t);
      }
      for (let i = flies.length - 1; i >= 0; i--) {
        const q = flies[i];
        if ((q.t += dt) < 0) {
          glow.put(q.x + 0.1 * sin(t * 3 + q.s), q.y + 0.1 * cos(t * 2.3 + q.s), q.z, 0.16, q.color, 1);
          continue;
        }
        const u = q.t / q.long;
        if (u >= 1) {
          flies.splice(i, 1);
          q.done?.();
          emit('magic', q.to.x, q.to.y, q.to.z, { amount: 0.12, scale: 0.5 });
          continue;
        }
        const k = u * u * (3 - 2 * u), w = (1 - k) * 0.8;
        glow.put(q.x + (q.to.x - q.x) * k + sin(u * 9 + q.s) * w, q.y + (q.to.y - q.y) * k + sin(u * PI) * 1.4, q.z + (q.to.z - q.z) * k + cos(u * 8 + q.s) * w, 0.2 - 0.05 * k, q.color, 1);
      }
      debt += dt;
      if (debt > 0.05) debt = 0;
    },
    dispose() {
      jets.dispose();
      waves.dispose();
    },
  };
  function born(b, f) {
    if (b.type === 'land') {
      const wet = b.y < 0.4;
      emit('splat', b.x - b.dx * 0.2, b.y - b.dy * 0.2 + 0.05, b.z - b.dz * 0.2, { dir: dir.set(-b.dx * 0.7, 1, -b.dz * 0.7), amount: b.on >= 0 ? 1.4 : 0.7 });
      if (b.on < 0) emit('wet', b.x, b.y + 0.05, b.z);
      b.life = 0.3;
      b.size = b.on >= 0 ? 0.62 : 0.4;
      if (wet) island.ripple?.(b.x, b.z, 0.5);
    } else if (b.type === 'wet') (emit('wet', b.x, b.y + 0.06, b.z, { scale: b.size }), emit('splat', b.x, b.y + 0.1, b.z, { amount: 0.5 }));
    else if (b.type === 'bang') {
      emit('feathers', b.x, b.y, b.z, { count: 46, power: 1.7 });
      emit('explosion', b.x, b.y, b.z, { amount: 0.7 });
      emit('shockwave', b.x, b.ground + 0.1, b.z, { scale: 1.6 });
      emit('stars', b.x, b.y, b.z, { count: 14, power: 1.8 });
    }
  }
  function draw(b, u, t) {
    const k = 1 - (1 - u) ** 3;
    if (b.type === 'land') pen.at(b.x, b.y - 0.05, b.z, b.x, b.size * (0.5 + 0.9 * k), b.size * sin(min(1, u * 1.15) * PI) * 1.15 + 0.01, b.size * (0.5 + 0.9 * k)).put('splashCrown');
    else if (b.type === 'plop') pen.at(b.x, b.y, b.z, 0, b.size * (0.6 + 1.0 * k), b.size * sin(min(1, u * 1.1) * PI) * 1.9 + 0.01, b.size * (0.6 + 1.0 * k)).put('splashCrown');
    else if (b.type === 'bang') {
      const r = 0.6 + 7.5 * k;
      ground.put(b.x, b.ground + 0.08, b.z, r, '#ffffff', 0.95 * (1 - u), 1, 1, 0.16);
      ground.put(b.x, b.ground + 0.07, b.z, r * 0.82, '#ffb52e', 0.8 * (1 - u), 1, 1, 0.1);
      film.put(b.x, b.y, b.z, 0.5 + 3.4 * k, '#fff0a0', (1 - u) * 1.4, 0.4, 1);
      glow.put(b.x, b.y, b.z, 5 * (1 - u) + 0.5, '#ffd36a', 1.2 * (1 - u));
    } else if (b.type === 'balloon') {
      const x = b.x + (b.x1 - b.x) * u, z = b.z + (b.z1 - b.z) * u, y = b.y + (b.y1 - b.y) * u + b.bow * 4 * u * (1 - u);
      film.put(x, y, z, b.size, '#ff8fb8', 2.4, 1, b.x);
    } else if (b.type === 'ring') ground.put(b.x, b.y + 0.07, b.z, b.size * (0.2 + 0.8 * k), b.color ?? '#ffffff', 0.9 * (1 - u), 1, 1, 0.14);
    else if (b.type === 'shine') glow.put(b.x, b.y, b.z, b.size * (0.6 + k), b.color ?? '#ffe27a', 1 - u);
  }
  return fx;
}
export { up, sqrt };
