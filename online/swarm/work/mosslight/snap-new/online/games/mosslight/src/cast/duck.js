// Ducks: what you become when three splashes hit you, the hecklers of Hot Duck and the hot duck itself.
// One skinned mesh each. The waddle is the joke: too much of everything, twice as fast as it should be.
import * as T from 'three';
import { clay } from './geo.js';
import { rgb } from './pools.js';
import { sculptDuck, DUCK_TABLE, D } from './wardrobe.js';
import { clamp, damp } from './pose.js';
import { skeletonOf } from './rig.js';

const { sin, cos, abs, max, min, sqrt, PI } = Math;
const geometries = new Map();
const shape = (id) => geometries.get(id) ?? geometries.set(id, sculptDuck(id).build({ skin: true, reach: 0.16, ao: 0.5 })).get(id);
export const duckShape = shape;

/** @param {any} scene @param {string} id cosmetic of the slot `duck` */
export function createDuck(scene, id = 'yellow') {
  const sk = skeletonOf(DUCK_TABLE), b = sk.bones, material = clay({ skinned: true, roughness: 0.62 }), mesh = new T.SkinnedMesh(shape(id), material), u = material.userData.u, home = b.map((x) => x.position.clone());
  mesh.add(b[0]);
  mesh.bind(sk, new T.Matrix4());
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.6, 0), 1.6);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.rotation.order = 'YXZ';
  mesh.visible = false;
  mesh.name = 'duck';
  scene.add(mesh);
  let look = id, beat = 0, sq = 0, sqv = 0, was = true, quack = 0, pop = 9, roll = 0, spin = 0;
  const duck = {
    mesh,
    get top() { return (look === 'swan' || look === 'goose' ? 1.36 : 1.02) * mesh.scale.y; },
    /** 0.35 s from nothing to a duck. */
    pop() { pop = 0; },
    quack() { quack = 0.42; },
    squash(p) { sqv += p * 13; },
    /**
     * @param {{x:number, y:number, z:number, yaw:number, speed?:number, vy?:number, grounded?:boolean, swim?:boolean, held?:boolean, fly?:boolean, scale?:number, color?:string, panic?:number, heat?:number, id?:string, turn?:number}} o
     */
    update(o, t, dt) {
      if (o.id && o.id !== look) mesh.geometry = shape((look = o.id));
      const v = o.speed ?? 0, k = clamp(v / 5), g = o.grounded !== false, size = o.scale ?? 1;
      mesh.visible = true;
      beat += dt * (g || o.swim ? 5 + min(v, 7) * 3.1 : 30);
      const s = sin(beat), wild = o.held || o.fly || (!g && !o.swim) ? 1 : 0;
      if (g && !was) sqv -= 6;
      was = g;
      for (let rest = min(dt, 0.1); rest > 0; rest -= 1 / 90) {
        const h = min(rest, 1 / 90);
        sqv += (-sq * 380 - sqv * 14) * h;
        sq = clamp(sq + sqv * h, -0.55, 0.6);
      }
      pop += dt;
      quack = max(0, quack - dt);
      // Pop: squash to 0.4, jump to 1.2, settle.
      const p = pop / 0.35, appear = p >= 1 ? 1 : p < 0.3 ? 0.4 + p * 0.6 : 0.58 + (1 + 1.9 * (p - 1) ** 3 + 0.9 * (p - 1) ** 2) * 0.42 + sin(p * PI) * 0.25;
      const y = 1 + sq, w = 1 / sqrt(max(0.4, y));
      mesh.position.set(o.x, o.y + (o.swim ? -0.16 + 0.03 * sin(t * 2.6 + o.x) : 0), o.z);
      spin = o.fly ? spin + dt * 11 : spin * (1 - damp(12, dt));
      mesh.rotation.set(o.fly ? -spin : 0, -o.yaw + (o.turn ?? 0), 0);
      mesh.scale.set(size * w * appear, size * y * (p < 1 ? appear * (1 + 0.35 * sin(p * PI)) : 1), size * w * appear);
      roll += ((g ? 0.34 * k + 0.02 : 0.05) - roll) * damp(12, dt);
      const bob = g ? abs(s) * 0.09 * (0.25 + k) : 0, open = quack > 0 ? abs(sin(quack * 22)) : wild ? 0.5 + 0.5 * sin(t * 13) : 0;
      b[D.root].position.y = home[D.root].y;
      b[D.body].position.y = home[D.body].y + bob;
      b[D.body].rotation.set(o.held ? 0.15 : -0.06 * k - (quack > 0 ? 0.12 : 0), s * 0.16 * k, -s * roll);
      b[D.head].rotation.set((quack > 0 ? 0.35 : 0.05 * sin(beat * 2) * k) - (o.panic ?? 0) * 0.2, -s * 0.2 * k + (v < 0.3 && !wild ? 0.5 * sin(t * 0.9 + o.x) * (sin(t * 0.37) > 0 ? 1 : 0.2) : 0), s * roll * 0.8);
      b[D.head].position.z = home[D.head].z - (quack > 0 ? 0.08 : 0) - 0.05 * abs(cos(beat)) * k;
      b[D.jaw].rotation.x = -0.62 * open;
      for (const [f, wing, foot] of [[-1, D.wingL, D.footL], [1, D.wingR, D.footR]]) {
        const flap = wild ? 1.1 + 0.8 * sin(t * 38 + f * 0.4) : quack > 0 ? 0.5 + 0.3 * sin(t * 40) : 0.09 * abs(s) * k;
        b[wing].rotation.z = f * flap;
        b[foot].rotation.x = g && !o.swim ? f * s * 0.95 * min(1, k * 1.4) : o.swim ? 0.7 * sin(t * 9 + (f > 0 ? 0 : PI)) : -0.6 + 0.5 * sin(t * 20 + f);
        b[foot].position.y = home[foot].y + (g ? max(0, f * cos(beat)) * 0.09 * k : 0);
      }
      b[D.tail].rotation.y = 0.45 * sin(t * (v > 0.3 ? 16 : 7));
      b[D.tuft].rotation.x = clamp(-sqv * 0.03 - v * 0.04, -0.6, 0.6) + 0.1 * sin(t * 5);
      const c = rgb(o.color ?? '#ffffff');
      u.uTint.value.set(c[0], c[1], c[2], 0);
      const h = o.heat ?? 0;
      u.uFlash.value.set(1, 0.16, 0.05, h);
      return duck;
    },
    flash(r, g, bl, k) { u.uFlash.value.set(r, g, bl, k); },
    hide() { mesh.visible = false; },
    dispose() {
      mesh.removeFromParent();
      material.dispose();
      sk.dispose();
    },
  };
  return duck;
}
