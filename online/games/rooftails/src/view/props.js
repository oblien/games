// The propfield: innocents, decoys and disguised hiders in ONE BatchedMesh. Same mesh, same material, same detail switch, same contact
// shade, same movements. Nothing in this file knows which of them is a cat. test/notell.mjs compares the pixels.
import * as THREE from 'three';
import { COLORS, KINDS, MAX_MOVERS } from '../core/tables.js';
import { MOVER } from '../core/space.js';
import { toGeometry } from './geometry.js';
import { applyMove, applyWaddle, hopTime, writePose } from './motion.js';

/** Innocents come first, then the movers, then a few places for the Reveal and the podium. */
export const INNOCENTS = 420, EXTRA = 12, SLOTS = INNOCENTS + MAX_MOVERS + EXTRA;
const NOTHING = [];
export const slotOf = (id) => (id >= MOVER ? INNOCENTS + id - MOVER : id);

const shadeMaterial = (light) =>
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    uniforms: { uFogRange: light.uFogRange },
    vertexShader: /* glsl */ `
      attribute vec4 aFoot; varying vec2 vAt; varying vec4 vFoot; varying float vDist;
      void main(){
        vFoot = aFoot; vec2 size = aFoot.xy + 0.34; vAt = position.xz * size;
        vec4 w = instanceMatrix * vec4(position.x * size.x, 0.0, position.z * size.y, 1.0); vec4 m = viewMatrix * w; vDist = -m.z; gl_Position = projectionMatrix * m;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vAt; varying vec4 vFoot; varying float vDist; uniform vec2 uFogRange;
      void main(){
        vec2 h = vFoot.xy * 0.5; float d;
        if (vFoot.z > 0.5) d = length(vAt) - h.x; else { vec2 q = abs(vAt) - h + 0.05; d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.05; }
        float s = 1.0 - smoothstep(-0.07, 0.17, d); s = s * s * 0.62 * vFoot.w * (1.0 - smoothstep(uFogRange.x * 0.8, uFogRange.y, vDist));
        gl_FragColor = vec4(mix(vec3(1.0), vec3(0.2, 0.17, 0.3), s), 1.0);
      }`,
  });

export function createPropField(scene, light, material) {
  /** @type {THREE.BatchedMesh|null} */
  let batch = null;
  let ids = [], round = null, lod = 12;
  const poses = Array.from({ length: SLOTS }, () => ({ on: false, kind: 0, color: 0, x: 0, y: 0, z: 0, yaw: 0, hook: false, round: true, moves: null, wet: 0, flash: 0, paws: 0, step: 0, walked: false, px: 0, pz: 0, act: 'still', roll: 0 }));
  const order = Int16Array.from({ length: SLOTS }, (_, i) => i), keys = new Float64Array(SLOTS);
  const p = { x: 0, y: 0, z: 0, yaw: 0, roll: 0, pitch: 0, sx: 1, sy: 1 };
  const quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), feet = new THREE.InstancedBufferAttribute(new Float32Array(SLOTS * 4), 4).setUsage(THREE.DynamicDrawUsage);
  quad.setAttribute('aFoot', feet);
  const shade = new THREE.InstancedMesh(quad, shadeMaterial(light), SLOTS);
  shade.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  shade.frustumCulled = false;
  shade.renderOrder = 1;
  shade.name = 'contact shade';
  shade.count = 0;
  scene.add(shade);

  /** Builds every kind in every colour and detail. Generator, one kind per step. */
  function* build(kit) {
    const geometries = [];
    let vertices = 0, indices = 0;
    for (const k of KINDS) {
      for (let color = 0; color < COLORS; color++)
        for (let detail = 0; detail < 2; detail++) {
          const g = toGeometry(kit.prop(k.id, color, detail));
          vertices += g.attributes.position.count;
          indices += g.index.count;
          geometries.push(g);
        }
      yield (k.index + 1) / KINDS.length;
    }
    drop();
    batch = new THREE.BatchedMesh(SLOTS, vertices, indices, material);
    batch.name = 'props';
    batch.castShadow = batch.receiveShadow = true;
    batch.frustumCulled = false;
    batch.sortObjects = false;
    ids = geometries.map((g) => {
      const id = batch.addGeometry(g);
      g.dispose();
      return id;
    });
    for (let i = 0; i < SLOTS; i++) batch.setVisibleAt(batch.addInstance(ids[0]), false);
    batch.setColorAt(0, new THREE.Vector4(0, 0, 0, 0));
    batch._colorsTexture.image.data.fill(0);
    scene.add(batch);
  }
  function drop() {
    if (!batch) return;
    batch.removeFromParent();
    batch.dispose();
    batch = null;
  }

  function load(next) {
    round = next;
    for (const q of poses) {
      q.on = false;
      q.moves = null;
      q.wet = q.flash = q.paws = 0;
    }
    for (const q of next.props) Object.assign(poses[q.id], { on: true, kind: q.kind, color: q.color, x: q.x, y: q.y, z: q.z, yaw: q.yaw, hook: q.hook, act: 'still' });
  }
  const add = (slot, move) => {
    const q = poses[slot];
    if (!q?.on) return;
    // A new movement of the same type replaces the old one, waiting hops stay.
    q.moves = (q.moves ?? []).filter((m) => m.type !== move.type || m.t0 > move.t0 + 0.05);
    q.moves.push(move);
  };

  const field = {
    get mesh() { return batch; },
    get round() { return round; },
    poses, shade, build, load,
    set detail(metres) { lod = metres; },
    /** Start a movement. id = innocent, or MOVER + mover. t0 in seconds on the view's clock */
    move: (id, type, t0, more) => add(slotOf(id), { type, t0, ...more }),
    /** Every loose thing in reach hops when the ring arrives, guilty or not. toClock turns host ms into the view's clock. */
    stomp(at, when, reach, height, toClock) {
      const hit = [];
      poses.forEach((q, slot) => {
        if (!q.on || q.hook) return;
        const d = Math.hypot(q.x - at[0], q.z - at[2]);
        if (d > reach || Math.abs(q.y - at[1]) > height || (q.act !== 'still' && q.act !== 'hop')) return;
        const t0 = toClock(hopTime(when, d));
        add(slot, { type: 'hop', t0, side: slot % 2 ? 1 : -1 });
        hit.push([q, t0]);
      });
      return hit;
    },
    at: (id) => poses[slotOf(id)],

    /**
     * @param {import('../core/types.js').Frame} frame @param {number} clock the view's clock @param {number} dt
     * @param {{x:number,y:number,z:number}} eye camera position
     * @param {{kind:number,color:number,x:number,y:number,z:number,yaw:number,roll?:number}[]} [extra] furniture on the podium and in the Reveal
     */
    update(frame, clock, dt, eye, extra = NOTHING) {
      if (!batch || !round) return;
      const matrices = batch._matricesTexture.image.data, colors = batch._colorsTexture.image.data, info = batch._instanceInfo, m = shade.instanceMatrix.array, f = feet.array;
      for (const [id, q] of frame.moved) {
        const s = poses[id];
        if (!s) continue;
        s.on = !q.gone && id < round.props.length;
        if (s.on) [s.x, s.y, s.z, s.yaw] = [q.x, q.y, q.z, q.yaw];
      }
      for (let i = INNOCENTS; i < SLOTS - EXTRA; i++) poses[i].seen = false;
      for (const q of frame.movers) {
        const s = poses[INNOCENTS + q.id];
        if (!s) continue;
        if (!s.on) Object.assign(s, { on: true, moves: null, paws: 0, step: 0, px: q.x, pz: q.z, wet: 0, flash: 0 });
        s.seen = true;
        [s.kind, s.color, s.x, s.y, s.z, s.yaw, s.act] = [q.kind, q.color, q.x, q.y, q.z, q.yaw, q.act];
        const walks = q.act === 'walk' || q.act === 'run' || q.act === 'air';
        s.paws = Math.max(0, Math.min(1, s.paws + (walks ? dt / 0.12 : -dt / 0.5)));
        s.step += (Math.hypot(s.x - s.px, s.z - s.pz) / Math.max(0.1, KINDS[s.kind].walk)) * KINDS[s.kind].paw;
        [s.px, s.pz] = [s.x, s.z];
      }
      for (let i = INNOCENTS; i < SLOTS - EXTRA; i++) if (!poses[i].seen) poses[i].on = false;
      for (let i = 0; i < EXTRA; i++) {
        const s = poses[SLOTS - EXTRA + i], q = extra[i];
        s.on = !!q;
        if (q) Object.assign(s, { kind: q.kind, color: q.color, x: q.x, y: q.y, z: q.z, yaw: q.yaw, roll: q.roll ?? 0, act: 'still' });
      }

      // Contact shades are blended, so their order must not depend on who is a cat: sorted by place, not by number.
      for (let i = 0; i < SLOTS; i++) {
        const q = poses[order[i]], key = q.on ? q.x * 977 + q.z * 31 + q.y : 1e9 + order[i], slot = order[i];
        let j = i - 1;
        for (; j >= 0 && keys[j] > key; j--) {
          keys[j + 1] = keys[j];
          order[j + 1] = order[j];
        }
        keys[j + 1] = key;
        order[j + 1] = slot;
      }
      let n = 0;
      for (let i = 0; i < SLOTS; i++) {
        const slot = order[i], q = poses[slot], state = info[slot];
        if (state.visible !== q.on) batch.setVisibleAt(slot, q.on);
        if (!q.on) continue;
        const k = KINDS[q.kind];
        p.x = q.x;
        p.y = q.y;
        p.z = q.z;
        p.yaw = q.yaw;
        p.roll = slot >= SLOTS - EXTRA ? q.roll : 0;
        p.pitch = 0;
        p.sx = p.sy = 1;
        applyWaddle(p, q.paws, q.step, q.act);
        if (q.moves) {
          q.moves = q.moves.filter((v) => applyMove(p, v, clock - v.t0, q.kind));
          if (!q.moves.length) q.moves = null;
        }
        writePose(matrices, slot * 16, p);
        const far = Math.hypot(q.x - eye.x, q.y + k.h / 2 - eye.y, q.z - eye.z) > lod + k.h * 2 ? 1 : 0, geometry = ids[(q.kind * COLORS + q.color) * 2 + far];
        if (state.geometryIndex !== geometry) batch.setGeometryIdAt(slot, geometry);
        const until = frame.drips.get(slot >= INNOCENTS ? MOVER + slot - INNOCENTS : slot), wet = until === undefined ? 0 : Math.max(0, Math.min(1, (until - frame.time) / 700));
        q.wet = wet;
        q.flash = Math.max(0, q.flash - dt * 7);
        colors[slot * 4 + 2] = wet;
        colors[slot * 4 + 3] = q.flash;
        if (q.hook) continue;
        // Contact shade on whatever carries it. In the air it stays below and gets weaker.
        let ground = q.y, strength = 1 - Math.min(1, (p.y - q.y) * 2.2);
        if (q.act === 'air') {
          ground = round.space.support(q.x, q.z, q.y, 0.05, { skip: slot >= INNOCENTS ? MOVER + slot - INNOCENTS : slot })?.y ?? -99;
          strength = 1 - Math.min(1, (q.y - ground) * 1.4);
        }
        const o = n * 16, c = Math.cos(q.yaw), s = Math.sin(q.yaw);
        m[o] = c;
        m[o + 2] = -s;
        m[o + 5] = 1;
        m[o + 8] = s;
        m[o + 10] = c;
        m[o + 12] = q.x;
        m[o + 13] = ground + 0.008;
        m[o + 14] = q.z;
        m[o + 15] = 1;
        m[o + 1] = m[o + 3] = m[o + 4] = m[o + 6] = m[o + 7] = m[o + 9] = m[o + 11] = 0;
        f[n * 4] = k.w * 0.92;
        f[n * 4 + 1] = k.d * 0.92;
        f[n * 4 + 2] = k.round ? 1 : 0;
        f[n * 4 + 3] = strength * (k.cls === 'tiny' ? 0.75 : 1);
        n++;
      }
      batch._matricesTexture.needsUpdate = true;
      batch._colorsTexture.needsUpdate = true;
      batch._visibilityChanged = true;
      shade.count = n;
      shade.instanceMatrix.needsUpdate = true;
      feet.needsUpdate = true;
    },
    dispose() {
      drop();
      shade.removeFromParent();
      shade.geometry.dispose();
      shade.material.dispose();
      shade.dispose();
    },
  };
  return field;
}
