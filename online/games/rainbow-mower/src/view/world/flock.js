// Instanced pieces of one model that stand still, burst apart, swing open or fall flat. Only pieces in motion cost anything.
import * as THREE from 'three';

const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler(), color = new THREE.Color();
const clamp = (v) => Math.min(1, Math.max(0, v));
/** Falls and bounces twice, 0..1 in t = 0..1. */
export const thud = (t) => (t < 0.45 ? (t / 0.45) ** 2 : t < 0.75 ? 1 - 0.16 * (1 - ((t - 0.6) / 0.15) ** 2) : t < 0.93 ? 1 - 0.045 * (1 - ((t - 0.84) / 0.09) ** 2) : 1);
const pop = (t) => { const k = t - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };

export class Flock {
  /** @param {import('./kit.js').Batch} batch model, @param {object[]} pieces { x, y, z, turn, size:[x,y,z], tint, move:'burst'|'swing'|'fall', delay, open } */
  constructor(stage, batch, pieces) {
    this.pieces = pieces;
    this.build = batch.mesh(stage, { count: pieces.length });
    this.mesh = this.build.meshes[0];
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    pieces.forEach((a, i) => {
      a.index = i;
      a.on = a.on ?? true; // standing
      a.t = 9; // time since the last change
      a.size ??= [1, 1, 1];
      a.seed = (i * 0.618034) % 1;
      this.write(a);
      if (a.tint) this.mesh.setColorAt(i, color.set(a.tint));
    });
    stage.scene.add(this.build.group);
  }
  /** Change of a piece. now: without a show, for players who join late. */
  set(a, on, now = false, push = null) {
    if (a.on === on) return;
    a.on = on;
    a.t = now ? 9 : -(a.delay ?? 0);
    a.push = push;
    a.live = true;
    if (now) this.write(a);
  }
  write(a) {
    const t = Math.max(0, a.t);
    p.set(a.x, a.y ?? 0, a.z);
    q.setFromEuler(e.set(a.tilt ?? 0, a.turn ?? 0, 0, 'YXZ'));
    s.fromArray(a.size);
    if (a.move === 'swing') {
      const k = clamp(t / 0.9), wide = a.on ? 1 - thud(k) : 1 - (1 - k) ** 3 + Math.sin(k * 9) * 0.08 * (1 - k);
      q.multiply(q2.setFromEuler(e.set(0, wide * (a.open ?? 1.9), 0)));
    } else if (a.move === 'fall') {
      if (a.on) s.multiplyScalar(Math.max(0.001, pop(clamp(t / 0.4))));
      else {
        q.premultiply(q2.setFromAxisAngle(a.axis ?? new THREE.Vector3(0, 0, 1), -thud(clamp(t / 0.75)) * (Math.PI / 2 - 0.03)));
        p.y += 0.05 - 0.4 * clamp((t - 2.2) / 0.8);
        if (t > 3.05) s.setScalar(0.0001);
      }
    } else if (!a.on) {
      // Burst: up and away, one bounce, then it shrinks.
      const way = a.push ? Math.atan2(a.x - a.push.x, a.z - a.push.z) + (a.seed - 0.5) * 1.6 : a.seed * 6.28, v = 3.4 + a.seed * 4.2, up = 4.4 + ((a.seed * 7.7) % 1) * 3.6;
      let y = (a.y ?? 0) + up * t - 8.5 * t * t;
      const land = (up + Math.sqrt(up * up + 34 * (a.y ?? 0))) / 17;
      if (t > land) { const u = t - land; y = Math.max(0, up * 0.35 * u - 8.5 * u * u); }
      p.set(a.x + Math.sin(way) * v * Math.min(t, land * 1.4), Math.max(0, y), a.z + Math.cos(way) * v * Math.min(t, land * 1.4));
      q.multiply(q2.setFromEuler(e.set(Math.min(t, land * 1.3) * (6 + a.seed * 6), t * 3, 0)));
      s.multiplyScalar(Math.max(0.0001, 1 - clamp((t - 1.1) / 0.45)));
    } else s.multiplyScalar(Math.max(0.001, pop(clamp(t / 0.4))));
    this.mesh.setMatrixAt(a.index, m.compose(p, q, s));
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  frame(dt) {
    for (const a of this.pieces) {
      if (!a.live) continue;
      a.t += dt;
      this.write(a);
      if (a.t > 3.6) a.live = false;
    }
  }
  dispose() {
    this.build.dispose();
  }
}
