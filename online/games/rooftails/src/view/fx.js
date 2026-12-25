// Events to pictures, DESIGN 7.4 line by line. Knows nothing but the event and the Frame: the reaction of furniture is the same for
// everybody except where the server says "hider". Everything that happens at the end of a shot waits until the water arrives.
import * as THREE from 'three';
import { createParticles } from '../../../../shared/gfx.js';
import { BLASTERS, KINDS, PATROL } from '../core/tables.js';
import { HITS } from '../core/wire.js';
import { MOVER } from '../core/space.js';
import { shatter, toGeometry } from './geometry.js';
import { surfaceMaterial } from './surface.js';
import { createDrops } from './drops.js';

const RECIPES = {
  puff: [{ sprite: 'puff', count: 9, life: 0.7, speed: 1.3, cone: 95, gravity: -0.4, drag: 3.2, size: 0.16, grow: 2.3, colors: ['#f2e3cc', '#dcc9ae', '#fff6e6'], alpha: 0.75, spin: 1 }],
  feathers: [{ sprite: 'leaf', count: 12, life: 1.6, speed: 2.4, cone: 110, gravity: 1.2, drag: 2.2, size: 0.09, grow: 1, colors: ['#ffffff', '#ffe6c4', '#f7c6a0'], alpha: 1, spin: 4, flutter: 1.3, land: true }, { sprite: 'puff', count: 5, life: 0.6, speed: 1, cone: 95, drag: 3, size: 0.15, grow: 2.2, colors: ['#fff4e4'], alpha: 0.6 }],
  confetti: [{ sprite: 'square', count: 22, life: 1.5, speed: 3.2, cone: 80, gravity: 3.4, drag: 1.6, size: 0.05, grow: 1, colors: ['#ff5d8f', '#ffd23f', '#4fe3c1', '#6fa8ff', '#ffffff'], alpha: 1, spin: 6, flutter: 1, land: true }],
  breath: [{ sprite: 'soft', count: 9, life: 1.1, speed: 0.8, cone: 60, gravity: -0.7, drag: 1.8, size: 0.13, grow: 2.4, colors: ['#8fd4ff', '#cfefff'], alpha: 0.5, additive: 0.7, flutter: 1 }],
  trail: [{ sprite: 'soft', count: 1, life: 0.75, speed: 0.12, cone: 180, drag: 1, size: 0.11, grow: 0.35, colors: ['#8fd4ff', '#d9f6ff'], alpha: 0.42, additive: 0.8, flutter: 0.6 }],
  steam: [{ sprite: 'puff', count: 1, life: 1.2, speed: 0.4, cone: 25, gravity: -0.5, drag: 1, size: 0.09, grow: 2.6, colors: ['#ffffff'], alpha: 0.28, spin: 0.6 }],
  goo: [{ sprite: 'puff', count: 16, life: 0.75, speed: 5.4, cone: 26, gravity: 1.5, drag: 4.4, size: 0.13, grow: 2.4, colors: ['#a9c46a', '#d8d29a', '#8d9a52'], alpha: 0.85, spin: 2 }, { sprite: 'leaf', count: 10, life: 0.8, speed: 6, cone: 24, gravity: 5, drag: 2.4, size: 0.06, colors: ['#e8d7a6', '#c9a86a'], alpha: 1, spin: 7, land: true }],
  spark: [{ sprite: 'star', count: 5, life: 0.6, speed: 1.1, cone: 80, gravity: -0.3, drag: 2.5, size: 0.075, grow: 0.3, colors: ['#fff2b0', '#ffffff'], alpha: 1, additive: 1, glow: 1.6, spin: 2 }],
  notes: [{ sprite: 'star', count: 3, life: 0.9, speed: 0.8, cone: 45, gravity: -0.6, drag: 1.4, size: 0.07, colors: ['#ffd23f', '#8fe3ff'], alpha: 0.9, additive: 0.5, flutter: 1 }],
  mist: [{ sprite: 'soft', count: 6, life: 0.42, speed: 1.5, cone: 120, drag: 3.6, size: 0.14, grow: 2.2, colors: ['#dff5ff', '#b9e6ff'], alpha: 0.42 }],
};
const SPRITE_FALLBACK = { leaf: 'soft', square: 'soft', puff: 'soft', star: 'soft' };

const BEAM = {
  vertexShader: /* glsl */ `varying vec2 vUv2; varying vec3 vN, vW; void main(){ vUv2 = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `
    varying vec2 vUv2; varying vec3 vN, vW; uniform float uNow, uPower; uniform vec3 uTint;
    void main(){
      vec3 v = normalize(cameraPosition - vW); float e = abs(dot(normalize(vN * vec3(1.0, 0.0, 1.0)), normalize(v * vec3(1.0, 0.0, 1.0))));
      float a = pow(e, 1.7) * pow(1.0 - vUv2.y, 1.25) * smoothstep(0.0, 0.03, vUv2.y) * (0.82 + 0.18 * sin(vUv2.y * 50.0 - uNow * 5.0)) * uPower;
      gl_FragColor = vec4(uTint * a, a * 0.35);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
/** Drops on the glass after a backfire, hair after a hairball. Drawn over everything, only while it lasts. */
const LENS = {
  vertexShader: /* glsl */ `varying vec2 vAt; void main(){ vAt = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */ `
    #include <common>
    varying vec2 vAt; uniform float uAge, uAspect, uSeed, uHair; 
    void main(){
      vec2 p = vAt * vec2(uAspect, 1.0); float a = 0.0; vec3 c = vec3(0.0);
      if (uHair < 0.5) {
        for (int i = 0; i < 15; i++) {
          float f = float(i) + uSeed; vec2 at = (vec2(rand(vec2(f, 1.3)), rand(vec2(f, 4.7))) * 2.0 - 1.0) * vec2(uAspect, 1.0); at *= 0.55 + 0.45 * smoothstep(0.0, 1.0, length(at));
          float s = 0.035 + 0.085 * rand(vec2(f, 7.7)), run = max(0.0, uAge - 0.25 - rand(vec2(f, 2.2)) * 0.5); at.y -= run * run * (0.25 + s * 5.0);
          vec2 d = (p - at) / s; d.y *= d.y > 0.0 ? 0.62 : 1.0; float r = length(d), in1 = smoothstep(1.0, 0.86, r);
          float light = smoothstep(0.35, 0.95, r) * smoothstep(-0.2, -0.9, d.y / max(r, 0.01)) + smoothstep(0.3, 0.12, length(d - vec2(-0.32, 0.36))) * 1.3, dark = smoothstep(0.4, 1.0, r) * smoothstep(0.0, 0.9, d.y / max(r, 0.01));
          float k = in1 * (1.0 - smoothstep(0.75, 1.5, uAge + rand(vec2(f, 9.1)) * 0.3)); c = mix(c, vec3(0.75, 0.93, 1.0) * light * 1.2 + vec3(0.02, 0.06, 0.1) * dark, k); a = max(a, k * clamp(0.1 + light * 0.8 + dark * 0.55, 0.0, 1.0));
        }
      } else {
        for (int i = 0; i < 9; i++) {
          float f = float(i) + uSeed; vec2 at = (vec2(rand(vec2(f, 1.3)), rand(vec2(f, 4.7))) * 2.0 - 1.0) * vec2(uAspect, 0.9); at.y -= uAge * uAge * 0.08;
          vec2 d = (p - at) / (0.11 + 0.16 * rand(vec2(f, 7.7))); float g = atan(d.y, d.x), r = length(d) * (1.0 + 0.24 * sin(g * 5.0 + f) + 0.13 * sin(g * 11.0 + f * 2.0));
          float k = smoothstep(1.0, 0.8, r) * (1.0 - smoothstep(0.9, 1.5, uAge)); c = mix(c, mix(vec3(0.5, 0.52, 0.22), vec3(0.78, 0.74, 0.46), smoothstep(0.2, 0.9, r + sin(g * 23.0 + r * 9.0) * 0.12)), k); a = max(a, k * 0.93);
        }
      }
      if (a < 0.01) discard;
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }`,
};

export function createEffects({ scene, light, camera, props, cats, post, director }) {
  const particles = createParticles(scene, { max: 1200 }), drops = createDrops(scene, light), V = new THREE.Vector3(), queue = [], shards = [], pieces = new Map(), alarms = [], flung = [], bells = new Map();
  for (const [name, layers] of Object.entries(RECIPES)) {
    try {
      particles.define(name, layers);
    } catch {
      particles.define(name, layers.map((l) => ({ ...l, sprite: SPRITE_FALLBACK[l.sprite] ?? 'soft' })));
    }
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.62, 26, 20, 1, true).translate(0, 13, 0), new THREE.ShaderMaterial({ ...BEAM, uniforms: { uNow: { value: 0 }, uPower: { value: 0 }, uTint: { value: new THREE.Color('#ffd98a') } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  beam.name = 'bell beam';
  beam.visible = false;
  beam.renderOrder = 7;
  beam.userData.noMirror = true;
  const lens = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...LENS, uniforms: { uAge: { value: 0 }, uAspect: { value: 1 }, uSeed: { value: 0 }, uHair: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  lens.name = 'lens';
  lens.frustumCulled = false;
  lens.renderOrder = 999;
  lens.visible = false;
  lens.userData.noMirror = true;
  scene.add(beam, lens);
  const shardMaterial = () => surfaceMaterial(light, { defines: { BURST: 1 }, uniforms: { uAge: { value: 0 }, uBlast: { value: new THREE.Vector3(1, 1, 1) }, uFloor: { value: 0 }, uSeed: { value: 0 } } });
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), shardMaterial());
    m.name = 'pieces ' + i;
    m.visible = false;
    m.frustumCulled = false;
    m.userData.end = -1;
    scene.add(m);
    shards.push(m);
  }
  let round = null, world = null, now = 0, offset = 0, taste = { shake: 1, flashes: true }, lensUntil = -1, lensFrom = 0, tick = 0, mine = null, nextShard = 0, warm = false;

  const later = (t, run) => void queue.push({ t, run });
  /** Host ms to the view's clock */
  const toClock = (ms) => ms / 1000 - offset;
  const me = (frame) => frame.me.seat;
  const distance = (at) => Math.hypot(at[0] - camera.position.x, at[1] - camera.position.y, at[2] - camera.position.z);
  const puff = (name, at, more) => particles.emit(name, V.set(at[0], at[1], at[2]), more);
  const flash = (tint, strength, seconds) => taste.flashes && post.flash(tint, strength, seconds);
  const onLens = (hair) => {
    lensFrom = now;
    lensUntil = now + 1.8;
    lens.material.uniforms.uSeed.value = Math.floor(drops.rnd() * 90);
    lens.material.uniforms.uHair.value = hair ? 1 : 0;
  };

  /** A piece of furniture flies apart into 14 pieces */
  function explode(kind, color, at, yaw = 0) {
    if (!world || !KINDS[kind]) return;
    const key = kind + ':' + color;
    if (!pieces.has(key)) {
      const s = shatter(world.kit.prop(KINDS[kind].id, color, 0), 14), g = toGeometry(s.mesh);
      g.setAttribute('piece', new THREE.BufferAttribute(s.piece, 4));
      pieces.set(key, g);
    }
    const m = shards[nextShard++ % shards.length], u = m.material.uniforms;
    m.geometry = pieces.get(key);
    m.position.set(at[0], at[1], at[2]);
    m.rotation.y = yaw;
    m.visible = true;
    Object.assign(m.userData, { from: now, end: now + 1.55 });
    u.uBlast.value.set(KINDS[kind].w, KINDS[kind].h, KINDS[kind].d);
    u.uFloor.value = (round?.space.floor(at[0], at[2], at[1] + 0.3)?.y ?? at[1]) - at[1];
    u.uSeed.value = drops.rnd() * 6;
  }

  /** What the end of one blob looks like. hit = name from HITS */
  function splash(hit, to, from, target, frame, own) {
    const dx = to[0] - from[0], dz = to[2] - from[2], l = Math.hypot(dx, dz) || 1, push = [(-dx / l) * 0.9, 0.3, (-dz / l) * 0.9];
    if (hit === 'none') return;
    puff('mist', to);
    const id = target >= 0 ? target : -1, q = id >= 0 && (hit === 'prop' || hit === 'hider' || hit === 'decoy' || hit === 'wanderer') ? props.at(id) : null;
    if (hit === 'hider') {
      drops.crown([to[0], to[1] - 0.05, to[2]], 0.62, now, 0.52);
      drops.crown([to[0], to[1] - 0.1, to[2]], 0.36, now + 0.05, 0.42);
      drops.spray(to, 16, now, { up: 3.1, out: 2.4, dir: push });
      if (q) {
        q.flash = 1;
        props.move(id, 'squash', now);
      }
      if (own) {
        fx.stall(0.06);
        post.punch(0.5);
        director.shake(0.16);
      }
      return;
    }
    if (hit === 'cat' || hit === 'patrol') {
      drops.crown([to[0], to[1] - 0.1, to[2]], 0.5, now, 0.48);
      drops.spray(to, 12, now, { dir: push });
      if (target >= 0) cats.react(target, 'hurt', now);
      return;
    }
    drops.spray(to, hit === 'wall' ? 6 : 9, now, { up: 1.9, out: 1.5, dir: push });
    if (q?.on) {
      // Tips away from the water. Back and sideways in the prop's own directions.
      const c = Math.cos(q.yaw), s = Math.sin(q.yaw), fx1 = dx / l, fz = dz / l;
      drops.crown([to[0], to[1] - 0.06, to[2]], 0.34, now, 0.4);
      props.move(id, 'wobble', now, { back: fx1 * s + fz * c, aside: -(fx1 * c - fz * s) });
    } else {
      const floor = round?.space.floor(to[0], to[2], to[1] + 0.2)?.y;
      if (floor !== undefined && Math.abs(floor - to[1]) < 0.16) {
        drops.crown([to[0], floor, to[2]], 0.3, now, 0.4);
        drops.puddle([to[0], floor, to[2]], 0.22 + drops.rnd() * 0.14, now, 9);
      }
    }
  }
  function backfire(seat, frame) {
    const own = seat === me(frame), at = cats.muzzle(seat), head = cats.head(seat);
    cats.react(seat, 'blow', now);
    later(now + 0.11, () => {
      if (at) {
        const to = head ?? at;
        drops.crown([at[0], at[1] - 0.05, at[2]], 0.4, now, 0.45);
        drops.spray(at, 18, now, { up: 2.6, out: 1.9, dir: [(to[0] - at[0]) * 7, 1, (to[2] - at[2]) * 7] });
        puff('mist', to, { scale: 1.6 });
      }
      if (own) {
        director.shake(0.5);
        onLens(false);
        flash('#bfe8ff', 0.3, 0.3);
      }
    });
    const a = frame.actors.find((q) => q.seat === seat);
    if (a) later(now + 0.35, () => drops.puddle([a.x, a.y, a.z], 0.42, now, 10));
  }

  const fx = {
    particles, drops, shards, stall: () => {},
    /** Bells that swing: id of a moving part and since when */
    bells,
    load(r, w) {
      const same = world === w;
      [round, world] = [r, w];
      queue.length = alarms.length = flung.length = 0;
      drops.clear();
      bells.clear();
      for (const m of shards) m.visible = false;
      if (!same) {
        for (const g of pieces.values()) g.dispose();
        pieces.clear();
      }
      warm = true;
    },

    event(e, frame, clock) {
      now = clock;
      offset = frame.time / 1000 - clock;
      mine = frame.me;
      const own = e.s === me(frame);
      if (e.type === 'shot') {
        const b = BLASTERS[e.b] ?? BLASTERS[0], from = cats.muzzle(e.s) ?? e.from, size = e.b === 1 ? 0.062 : e.b === 2 ? 0.075 + 0.075 * (e.c ?? 1) : 0.082;
        cats.react(e.s, 'shot', now);
        if (own) director.kick(0.007, (drops.rnd() - 0.5) * 0.006);
        drops.spray(from, 4, now, { up: 0.7, out: 0.9, size: 0.022, life: 0.35 });
        e.to.forEach((to, i) => {
          const time = drops.shot(from, to, b.speed, now + i * 0.004, size, e.b === 1 ? 2 : 4), hit = HITS[e.hits?.[i] ?? 0] ?? 'none';
          // Your own shot is only a guess until the verdict: a hider looks like a prop.
          later(now + time, () => splash(e.sure === 0 && hit === 'hider' ? 'prop' : hit, to, from, i === 0 || hit !== 'wall' ? e.target ?? -1 : -1, frame, own && e.sure !== 0));
        });
        if (e.back && e.sure !== 0) backfire(e.s, frame);
      } else if (e.type === 'verdict') {
        const names = (e.hits ?? []).map((h) => HITS[h]), from = cats.muzzle(me(frame)) ?? [frame.me.x, frame.me.y + 0.5, frame.me.z], i = names.findIndex((n) => n === 'hider' || n === 'cat' || n === 'decoy'), to = e.to?.[Math.max(0, i)];
        if (i >= 0 && to) splash(names[i], to, from, e.target ?? -1, frame, true);
        if (e.back) backfire(me(frame), frame);
      } else if (e.type === 'poof') {
        const id = MOVER + e.m, h = KINDS[e.to]?.h ?? 0.4, seat = frame.me.mover === e.m ? me(frame) : frame.crew?.get?.(e.m), style = frame.seats.find((s) => s.seat === seat)?.looks?.[4] ?? 0;
        props.move(id, 'pop', now);
        drops.dust(e.at, 0.5 + (KINDS[e.to]?.w ?? 0.4) * 0.7, now);
        puff(['puff', 'feathers', 'confetti'][style] ?? 'puff', [e.at[0], e.at[1] + h * 0.35, e.at[2]], { floor: e.at[1] });
        if (frame.me.mover === e.m && frame.me.role !== 'patrol') post.punch(0.25);
      } else if (e.type === 'settle') {
        props.move(MOVER + e.m, 'settle', now);
        if (frame.me.mover === e.m && frame.me.fit?.paws === 3) puff('spark', [e.at[0], e.at[1] + (KINDS[frame.me.kind]?.h ?? 0.3) + 0.08, e.at[2]]);
      } else if (e.type === 'burst' || e.type === 'caught' || e.type === 'decoyhit') {
        const q = e.m === undefined ? null : props.at(MOVER + e.m), kind = e.kind ?? q?.kind ?? -1, at = e.at, k = KINDS[kind], mid = [at[0], at[1] + (k?.h ?? 0.4) * 0.5, at[2]];
        if (kind >= 0) explode(kind, q?.color ?? 0, at, q?.yaw ?? 0);
        drops.dust(at, 0.9, now, [0.95, 0.88, 0.76], 0.8);
        puff(e.type === 'decoyhit' ? 'puff' : 'feathers', mid, { amount: 1.2, floor: at[1] });
        if (e.type === 'caught') {
          drops.crown([mid[0], at[1] + 0.05, mid[2]], 1.05, now, 0.62);
          drops.spray(mid, 34, now, { up: 4.2, out: 3.2, size: 0.045, life: 1 });
          drops.puddle(at, 0.75, now, 16);
          const seat = frame.seats.find((s) => s.seat === e.s);
          cats.fling?.(e.s, at, seat?.looks?.[0] ?? e.s, now);
          const near = distance(at);
          if (e.by === me(frame)) {
            fx.stall(0.12);
            post.punch(1);
            director.shake(0.42);
          } else if (near < 9) director.shake(0.3 * (1 - near / 9));
        }
      } else if (e.type === 'bolt') {
        drops.dust(e.at, 0.7, now);
        puff('puff', e.at, { amount: 0.7, floor: e.at[1] });
        props.move(MOVER + e.m, 'hop', now, { side: 1 });
      } else if (e.type === 'stomp') {
        const slam = toClock(e.when + PATROL.stomp.delay * 1000), start = Math.max(now, slam);
        cats.react(e.s, 'stomp', start);
        props.stomp(e.at, e.when, e.reach, PATROL.stomp.height ?? 1.2, toClock);
        later(start, () => {
          drops.ring(e.at, e.reach, now, 0.26, [1.5, 1.15, 0.55], 0.95);
          drops.ring(e.at, e.reach, now + 0.05, 0.42, [1, 0.9, 0.7], 0.4);
          drops.dust(e.at, 1.5, now, [0.95, 0.86, 0.72], 0.9, 0.7);
          for (let i = 0; i < 6; i++) puff('puff', [e.at[0] + Math.sin(i * 1.05) * 0.5, e.at[1] + 0.05, e.at[2] + Math.cos(i * 1.05) * 0.5], { amount: 0.5, floor: e.at[1] });
          const d = distance(e.at);
          director.shake(own ? 0.72 : Math.max(0, 0.55 * (1 - d / 10)));
        });
      } else if (e.type === 'late') {
        const q = props.at(MOVER + e.m);
        props.move(MOVER + e.m, 'late', now, { side: e.m % 2 ? 1 : -1 });
        alarms.push({ id: MOVER + e.m, t: now });
        if (q) drops.dust([q.x, q.y, q.z], 0.55, now + 0.36);
      } else if (e.type === 'haunt') {
        const id = e.p !== undefined && e.p >= 0 ? e.p : MOVER + e.m, q = props.at(id);
        if (!q?.on) return;
        const top = [q.x, q.y + KINDS[q.kind].h * 0.6, q.z], from = [q.x, q.y, q.z];
        if (e.how === 'hop' && e.to) {
          const far = Math.hypot(e.to[0] - q.x, e.to[2] - q.z) < 1.6;
          props.move(id, far ? 'slide' : 'hop', now, { from, to: e.to });
        } else props.move(id, 'twitch', now);
        if (distance(top) < 5 + 2.5) puff('breath', top);
        if (e.how === 'whistle') puff('notes', [top[0], top[1] + 0.2, top[2]]);
      } else if (e.type === 'swat') {
        if (e.target >= 0 && e.to && e.from) props.move(e.target, 'fly', now, { from: e.from, to: e.to, side: 1 });
        if (e.from) puff('puff', [e.from[0], e.from[1] + 0.1, e.from[2]], { amount: 0.5 });
        if (own) director.shake(0.18);
      } else if (e.type === 'hairball') {
        const c = -Math.sin(e.yaw), s = -Math.cos(e.yaw);
        puff('goo', e.at, { dir: V.clone().set(c, 0.18, s) });
        if (e.who?.includes(me(frame))) {
          onLens(true);
          director.shake(0.4);
        }
      } else if (e.type === 'soaked') {
        drops.crown(e.at, 0.7, now, 0.6);
        drops.spray([e.at[0], e.at[1] + 0.3, e.at[2]], 20, now, { up: 3, out: 2 });
        drops.puddle(e.at, 0.8, now, 12);
        if (own) {
          director.shake(0.5);
          onLens(false);
          flash('#9fd8ff', 0.45, 0.6);
        }
      } else if (e.type === 'trip') {
        const at = e.at ?? (e.m >= 0 ? [props.at(MOVER + e.m)?.x ?? 0, props.at(MOVER + e.m)?.y ?? 0, props.at(MOVER + e.m)?.z ?? 0] : null);
        if (e.m >= 0) props.move(MOVER + e.m, 'late', now);
        if (at) puff('puff', at);
      } else if (e.type === 'ring' || e.type === 'escape') {
        const bell = frame.match.tail?.bell ?? 0;
        if (now - (bells.get(bell) ?? -9) > 0.9) bells.set(bell, now);
        const spot = world?.layout.bells?.[bell];
        if (e.type === 'escape') {
          const at = e.at ?? (spot ? [spot.x, spot.y, spot.z] : null);
          flash('#fff0c0', 0.55, 0.8);
          if (at) for (let i = 0; i < 5; i++) later(now + i * 0.14, () => puff(i % 2 ? 'confetti' : 'feathers', [at[0], at[1] + 0.8 + i * 0.35, at[2]], { amount: 2, floor: at[1] }));
        } else if (spot) puff('spark', [spot.x, spot.y + 1.6, spot.z]);
      } else if (e.type === 'tail') {
        flash('#ffb060', 0.35, 0.7);
        fx.stall(0.3);
        director.shake(0.3);
      } else if (e.type === 'you.hit') {
        flash('#a9dcff', 0.42, 0.32);
        director.shake(0.34);
        if (frame.me.kind < 0) onLens(false);
      } else if (e.type === 'you.near') {
        flash('#ffffff', 0.2, 0.22);
        director.shake(0.26);
      }
    },

    /** Paws, drips, trails, everything that goes on while no event happens */
    update(frame, clock, dt, settings) {
      [now, taste, mine] = [clock, settings, frame.me];
      offset = frame.time / 1000 - clock;
      if (queue.length) {
        const due = queue.filter((q) => q.t <= now);
        if (due.length) {
          for (let i = queue.length - 1; i >= 0; i--) if (queue[i].t <= now) queue.splice(i, 1);
          for (const q of due.sort((a, b) => a.t - b.t)) q.run();
        }
      }
      if (dt > 0) {
        tick += dt;
        while (tick > 0.05) {
          tick -= 0.05;
          for (const [id, until] of frame.drips) {
            const q = props.at(id);
            if (!q?.on || until < frame.time || drops.rnd() > 0.42) continue;
            const k = KINDS[q.kind], a = drops.rnd() * 6.283, r = k.round ? k.w / 2 : Math.min(k.w, k.d) / 2, at = [q.x + Math.sin(a) * r, q.y + k.h * (0.25 + 0.6 * drops.rnd()), q.z + Math.cos(a) * r];
            if (distance(at) < 14) drops.spray(at, 1, now, { up: 0.15, out: 0.12, size: 0.026, life: 0.45 });
          }
          for (const a of frame.actors) {
            const d = distance([a.x, a.y, a.z]);
            if (d > 18) continue;
            if (a.form === 'ghost') {
              const c = Math.cos(a.yaw), s = Math.sin(a.yaw), w = 0.5;
              for (const e of [-1, 1]) if (d > 0.7 && drops.rnd() < 0.8) puff('trail', [a.x + c * e * w, a.y + 0.36 + Math.sin(clock * 7.5) * 0.15, a.z - s * e * w]);
            } else if (a.pose === 'soaked' || a.wet) {
              if (drops.rnd() < 0.3) puff('steam', [a.x, a.y + 0.75, a.z]);
              if (drops.rnd() < 0.6) drops.spray([a.x + (drops.rnd() - 0.5) * 0.24, a.y + 0.4, a.z + (drops.rnd() - 0.5) * 0.24], 1, now, { up: 0.2, out: 0.3, size: 0.026, life: 0.4 });
            } else if (a.form === 'patrol' && a.speed > 2 && light.uRain.value > 0 && drops.rnd() < 0.35 && d < 9) drops.spray([a.x, a.y + 0.04, a.z], 2, now, { up: 1, out: 0.8, size: 0.018, life: 0.35 });
          }
          for (const i of frame.items ?? []) if (i.type === 'sprinkler') {
            const a = clock * 7 + (i.id ?? 0);
            for (let n = 0; n < 3; n++) drops.spray([i.x, i.y + 0.3, i.z], 1, now, { up: 3.2, out: 0.3, size: 0.04, life: 0.8, dir: [Math.sin(a + n * 2.094) * 2.6, 0, Math.cos(a + n * 2.094) * 2.6] });
          }
        }
      }
      const tail = frame.match.phase === 'tail' ? frame.match.tail : null, spot = tail ? world?.layout.bells?.[tail.bell] : null, power = beam.material.uniforms.uPower;
      power.value += ((spot ? 1 : 0) - power.value) * Math.min(1, dt * 1.6);
      if (spot) beam.position.set(spot.x, spot.y, spot.z);
      beam.visible = power.value > 0.01;
      beam.material.uniforms.uNow.value = clock;
      for (const m of shards) {
        if (!m.visible) continue;
        const age = now - m.userData.from;
        m.material.uniforms.uAge.value = Math.max(0, age);
        if (now > m.userData.end) m.visible = false;
      }
      lens.visible = now < lensUntil;
      if (lens.visible) {
        lens.material.uniforms.uAge.value = now - lensFrom;
        lens.material.uniforms.uAspect.value = camera.aspect;
      }
      for (let i = alarms.length - 1; i >= 0; i--) if (now - alarms[i].t > 1.1) alarms.splice(i, 1);
      drops.update(now);
      particles.update(dt);
      void mine;
      void warm;
    },
    alarms,
    quality(q) {
      particles.quality?.(q);
      drops.quality(q);
    },
    dispose() {
      particles.dispose();
      drops.dispose();
      for (const m of shards) m.material.dispose();
      for (const g of pieces.values()) g.dispose();
      for (const m of [beam, lens]) {
        m.geometry.dispose();
        m.material.dispose();
        m.removeFromParent();
      }
      for (const m of shards) m.removeFromParent();
    },
  };
  return fx;
}
