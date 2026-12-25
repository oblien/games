// Chickens, eggs and egg shells. The bird is the one of the captured original (vfx-BXEJCHVP.js: hkropp hhode hvinge hbein hegg and the
// pose function cl), rebuilt as one skinned mesh with seven stiff bones, so a bird is one draw call. New: a beak that opens, a scarf and
// tail in the colour of the team, tumbling through the air, and a head that keeps looking the wrong way.
import * as THREE from 'three';
import { box, cone, cutout, feather, ring, sculpt, sphere, trinketMaterial, tube } from './shapes.js';

const { abs, cos, exp, floor, max, min, PI, random, sin, sqrt } = Math;
const TAU = PI * 2;
const BODY = 0, HEAD = 1, JAW = 2, WING_L = 3, LEG_L = 5; // wings 3 4, legs 5 6
const CREAM = '#f6ead2', FEATHER = '#d99a58', BROWN = '#7d4a28', BLUE = '#2f6f6c', COMB = '#e02a1c', BEAK = '#f5a11f';

function birdGeometry() {
  return sculpt((add) => {
    const body = new THREE.IcosahedronGeometry(0.31, 3), at = body.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const x = at.getX(i) * 0.92, y = at.getY(i) * 0.92, z = at.getZ(i) * 1.22;
      at.setXYZ(i, x * (1 - max(0, -z) * 0.45), y + 0.15 + max(0, z) * 0.22 + max(0, -z) * 0.34, z);
    }
    body.computeVertexNormals();
    add(body, CREAM, { top: 1.1, bottom: 0.72, round: true, bone: BODY });
    for (const s of [-1, 1]) add(sphere(0.13, 10, 8).scale(0.9, 1.25, 1).translate(s * 0.13, 0.02, 0.02), CREAM, { top: 1, bottom: 0.8, round: true, bone: BODY });
    // Breast feathers in three rows.
    for (let row = 0; row < 3; row++) {
      const n = 4 - (row % 2);
      for (let i = 0; i < n; i++) add(cutout(feather(0.05, 0.12), 0.012, 0.006).rotateX(PI - 0.35).translate(0, 0.35 - row * 0.085, 0.385 + (row === 1 ? 0.022 : 0)).rotateY((i - (n - 1) / 2) * 0.52), row === 1 ? '#fff6e2' : '#ecd6ae', { top: 1, bottom: 0.86, bone: BODY });
    }
    // The tail carries the team.
    for (let i = 0; i < 7; i++) {
      const n = (i - 3) / 3;
      add(cutout(feather(0.08, 0.52 * (1 - abs(n) * 0.22)), 0.02, 0.01).rotateX(-0.62 - abs(n) * 0.12).rotateZ(-n * 0.62).translate(n * 0.05, 0.3, -0.27), i % 2 ? '#e8e0d0' : BROWN, { top: 1.3, bottom: 0.75, team: i % 2 ? 1 : 0, bone: BODY });
    }
    // Scarf: a loop around the neck and a knot with two ends that lie on the back.
    add(ring(0.165, 0.062, 7, 18).rotateX(PI / 2 - 0.22).translate(0, 0.33, 0.25), '#ece4d4', { top: 1.25, bottom: 0.8, team: 1, bone: BODY });
    for (const s of [-1, 1]) add(cutout([[-0.05, 0], [-0.075, -0.3], [0, -0.26], [0.075, -0.3], [0.05, 0]], 0.02, 0.006).rotateX(-1.05).rotateY(s * 0.3).translate(s * 0.05, 0.37, 0.06), '#ece4d4', { top: 1.2, bottom: 0.85, team: 1, bone: BODY });

    add(tube(0.1, 0.18, 0.34, 10).rotateX(0.12).translate(0, 0.11, 0), CREAM, { top: 1.05, bottom: 0.9, bone: HEAD });
    for (let i = 0; i < 9; i++) add(cutout(feather(0.06, 0.2), 0.012, 0.006).rotateX(PI - 0.42).translate(0, 0.17, 0.11).rotateY((i / 9) * TAU), i % 2 ? FEATHER : '#e9b878', { top: 1.1, bottom: 0.8, bone: HEAD });
    add(sphere(0.145, 12, 9).translate(0, 0.33, 0.05), CREAM, { top: 1.1, bottom: 0.85, round: true, bone: HEAD });
    for (const [z, y, r] of [[0.13, 0.465, 0.05], [0.06, 0.5, 0.062], [-0.02, 0.485, 0.052], [-0.08, 0.44, 0.04]]) add(sphere(r, 8, 6).scale(0.55, 1.15, 0.9).translate(0, y, z), COMB, { top: 1.2, bottom: 0.8, round: true, bone: HEAD });
    add(cone(0.062, 0.17, 6).scale(1, 1, 0.8).rotateX(PI / 2).translate(0, 0.325, 0.25), BEAK, { top: 1.15, bottom: 0.9, bone: HEAD });
    for (const s of [-1, 1]) {
      add(sphere(0.04, 8, 6).scale(0.7, 1.5, 0.7).translate(s * 0.032, 0.2, 0.18), COMB, { round: true, bone: HEAD });
      add(sphere(0.068, 10, 8).translate(s * 0.084, 0.378, 0.135), '#ffffff', { top: 1, bottom: 0.95, glow: 0.1, round: true, bone: HEAD });
      add(sphere(0.031, 8, 6).translate(s * 0.078, 0.372, 0.19), '#120a08', { top: 1, bottom: 1, round: true, bone: HEAD });
      add(box(0.085, 0.024, 0.04).rotateZ(-s * 0.38).translate(s * 0.085, 0.456, 0.145), BROWN, { bone: HEAD });
    }
    add(cone(0.042, 0.12, 5).rotateX(PI / 2 + 0.1).translate(0, -0.012, 0.06), '#c9701a', { bone: JAW }); // hinge at (0, 0.29, 0.15) of the head
    add(sphere(0.03, 6, 5).scale(0.8, 0.5, 1.4).translate(0, 0.006, 0.03), '#d8465a', { bone: JAW });

    const side = (g) => g.rotateY(-PI / 2);
    for (const s of [0, 1]) {
      add(side(cutout([[0.14, 0.02], [0.17, -0.1], [0.08, -0.24], [-0.08, -0.32], [-0.2, -0.3], [-0.13, -0.24], [-0.3, -0.26], [-0.2, -0.17], [-0.38, -0.17], [-0.22, -0.02], [-0.03, 0.07]], 0.045, 0.014)), FEATHER, { top: 1.12, bottom: 0.8, bone: WING_L + s });
      add(side(cutout([[0.1, 0], [0.12, -0.09], [0.03, -0.17], [-0.1, -0.17], [-0.17, -0.08], [-0.03, 0.03]], 0.085, 0.014)), '#f0c48a', { top: 1.1, bottom: 0.85, bone: WING_L + s });
      add(tube(0.028, 0.026, 0.3, 6).translate(0, -0.16, 0), BEAK, { top: 1, bottom: 0.85, bone: LEG_L + s });
      for (const a of [-0.55, 0, 0.55]) add(box(0.045, 0.03, 0.18).translate(0, -0.32, 0.075).rotateY(a), BEAK, { top: 1, bottom: 0.8, bone: LEG_L + s });
      add(box(0.035, 0.03, 0.09).translate(0, -0.32, -0.05), BEAK, { top: 1, bottom: 0.8, bone: LEG_L + s });
    }
  });
}
let geometry = null;
/** Bone matrices are written directly, there are no bone objects to walk through. */
class StiffSkeleton extends THREE.Skeleton {
  constructor(n) {
    super(Array.from({ length: n }, () => new THREE.Bone()));
    this.computeBoneTexture();
  }
  update() {}
}
const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qBody = new THREE.Quaternion(), qHead = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), pBody = new THREE.Vector3(), m = new THREE.Matrix4();
const turn = (out, x, y, z, order = 'YXZ') => out.setFromEuler(e.set(x, y, z, order));
const back = (t) => ((t = min(1, max(0, t)) - 1), 1 + 2.6 * t * t * t + 1.6 * t * t);
const soft = (t) => ((t = min(1, max(0, t))), t * t * (3 - 2 * t));

export class Bird {
  constructor(shadows = true) {
    this.material = trinketMaterial();
    this.live = this.material.userData.live;
    this.mesh = new THREE.SkinnedMesh((geometry ??= birdGeometry()), this.material);
    this.skeleton = new StiffSkeleton(7);
    this.mesh.bindMode = 'detached';
    this.mesh.bind(this.skeleton, new THREE.Matrix4());
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = shadows;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.matrixAutoUpdate = false;
    this.headWorld = new THREE.Matrix4();
    this.scale = 1.12;
    this.legs = random() * 6;
    this.stride = 0;
    this.time = random() * 20;
    this.gaze = { yaw: 0, nod: 0, tilt: 0, to: 0, toNod: 0, toTilt: 0, next: 0 };
    this.tumble = 0;
    this.squash = 0;
    this.squashV = 0;
    this.flap = 0.1;
    this.born = 9;
    this.air = 0;
    this.bob = random() * 9;
    this.jaw = 0;
    this.lean = 0;
    this.nibble = 0;
  }
  team(color) {
    this.live.uTeam.value.set(color).multiplyScalar(1.35);
  }
  /**
   * @param {number} dt @param {{ x: number, y: number, z: number, yaw: number, speed: number, act: string, t: number, panic?: boolean, sad?: boolean, dance?: boolean, size?: number }} v t: seconds since the act began
   */
  update(dt, v) {
    this.time += dt;
    this.born += dt;
    const { time, gaze } = this, run = min(1, v.speed / 2.2), fast = soft((v.speed - 3) / 4);
    this.stride += (run - this.stride) * (1 - exp(-14 * dt));
    this.legs += dt * (v.speed * 3.1 + (v.panic ? 6 : 0));
    this.squashV += (-this.squash * 420 - this.squashV * 17) * dt;
    this.squash += this.squashV * dt;
    const flying = v.y > 0.12;
    if (this.air > 0 && !flying) this.squashV -= 4.5;
    this.air = flying ? this.air + dt : 0;

    // A chicken never looks where it goes for long: short, sudden turns of the head.
    if (time > gaze.next) {
      const calm = v.speed < 1;
      gaze.to = (random() - 0.5) * (calm ? 2 : 0.9);
      gaze.toTilt = random() < 0.35 ? (random() - 0.5) * 1.1 : 0;
      gaze.toNod = (random() - 0.4) * 0.3;
      gaze.next = time + 0.25 + random() * (calm ? 1.5 : 0.7);
      if (calm && random() < 0.16) this.nibble = 0.9;
    }
    const snap = 1 - exp(-26 * dt);
    gaze.yaw += (gaze.to - gaze.yaw) * snap;
    gaze.nod += (gaze.toNod - gaze.nod) * snap;
    gaze.tilt += (gaze.toTilt - gaze.tilt) * snap;

    let pitch = 0.05 + 0.2 * fast, roll = sin(this.legs) * 0.09 * this.stride, lift = abs(sin(this.legs)) * 0.05 * this.stride, nod = gaze.nod, look = gaze.yaw, tilt = gaze.tilt, flap = 0.05 + 0.16 * fast * (0.6 + 0.4 * sin(time * 24)), stretch = 1, dangle = 0, jaw = 0, spread = 0, spin = 0, thrust = sin(this.legs * 2) * 0.05 * this.stride, stride = this.stride, squash = this.squash, hip = 0;
    const breathe = sin(time * 2.6 + this.bob) * 0.015 * (1 - this.stride);
    squash += breathe;
    if (this.nibble > 0 && v.speed < 1 && v.act === 'none') {
      this.nibble -= dt;
      const n = 0.9 - this.nibble, c = n < 0.18 ? soft(n / 0.18) : n < 0.6 ? 1 - 0.35 * abs(sin((n - 0.18) * 26)) : 1 - soft((n - 0.6) / 0.3);
      pitch += 0.62 * c;
      nod = c * 0.9 - 0.1;
      look *= 1 - c;
      tilt *= 1 - c;
    } else this.nibble = 0;
    if (v.panic) {
      pitch = 0.16;
      nod = -0.1 + 0.12 * sin(time * 24);
      flap = 0.55 + 0.4 * sin(time * 30);
      roll += 0.09 * sin(time * 24);
      jaw = 0.5 + 0.4 * sin(time * 17);
      look = sin(time * 9) * 0.5;
    }
    if (v.sad) (nod = 0.35 + 0.08 * sin(time * 1.7)), (look *= 0.4), (pitch = 0.1);
    if (v.dance) {
      const beat = time * 7.2 + this.bob;
      lift += abs(sin(beat)) * 0.16;
      squash += 0.1 * sin(beat * 2);
      roll = 0.2 * sin(beat);
      flap = 0.55 + 0.5 * sin(beat * 2);
      nod = -0.15 + 0.25 * sin(beat * 2);
      look = 0.5 * sin(beat * 0.5);
      jaw = 0.3 + 0.3 * sin(beat * 2);
    }
    if (v.act === 'peck') {
      const n = v.t / 0.3, c = n < 0.35 ? -0.35 * soft(n / 0.2) + 1.35 * soft((n - 0.12) / 0.23) : 1 - soft((n - 0.45) / 0.55);
      pitch += 0.55 * c;
      nod = 0.75 * c - 0.1;
      look = tilt = 0;
      thrust += 0.13 * max(0, c);
      flap = 0.35 * max(0, c);
      stretch = 1 + 0.12 * c;
      jaw = c > 0.4 ? 0 : 0.5;
    } else if (v.act === 'lay' && v.t < 0.6) {
      const n = min(1, v.t / 0.5);
      lift += 0.42 * sin(PI * n);
      flap = 0.4 + 1.1 * abs(sin(v.t * 27));
      stretch = 1.22;
      dangle = 0.5 * sin(PI * n);
      nod = -0.35;
      look = 0;
      jaw = 0.9 * sin(PI * n);
      squash += v.t < 0.12 ? -0.22 * (v.t / 0.12) : 0.16 * sin(PI * n);
    } else if (v.act === 'bawk' && v.t < 0.5) {
      const n = v.t / 0.5, k = sin(PI * min(1, n * 1.15));
      nod = -0.55 * k;
      look = 0;
      tilt = 0;
      stretch = 1 + 0.35 * k;
      flap = 0.2 + 0.9 * k + 0.2 * sin(v.t * 60) * k;
      jaw = 1.1 * max(0, k) * (0.7 + 0.3 * sin(v.t * 50));
      pitch = -0.22 * k;
      squash += 0.1 * k;
    } else if (v.act === 'flutter' || (flying && v.act !== 'dizzy')) {
      flap = 0.75 + 0.85 * sin(time * 38);
      dangle = 0.55;
      stride = 0.35;
      pitch = 0.1;
      nod = -0.2;
      jaw = 0.55;
      stretch = 1.1;
    }
    if (v.act === 'dizzy') {
      if (flying) {
        this.tumble += dt * 17;
        spin = this.tumble;
        flap = 1.1 + 0.5 * sin(time * 41);
        dangle = 0.7 + 0.4 * sin(time * 33);
        stretch = 1.25;
        jaw = 1;
        hip = 0.32;
      } else {
        this.tumble = 0;
        const k = max(0.25, 1 - v.t / 2.6);
        roll = 0.34 * k * sin(time * 6.5);
        pitch = 0.2 * k * cos(time * 6.5);
        look = 1.0 * k * sin(time * 6.5 + 1);
        nod = 0.35 * k * cos(time * 6.5 + 1);
        tilt = 0.5 * k * sin(time * 6.5);
        flap = 0.35;
        jaw = 0.25;
        spread = 0.25;
      }
    }
    let size = this.scale * (v.size ?? 1);
    if (this.born < 0.45) {
      size *= max(0.05, back(this.born / 0.32));
      flap = 1.1 * (1 - this.born / 0.45) + 0.4;
      jaw = 0.8;
      lift += 0.3 * sin(PI * min(1, this.born / 0.4));
    }
    this.flap += (flap - this.flap) * (1 - exp(-40 * dt));
    this.jaw += (jaw - this.jaw) * (1 - exp(-45 * dt));
    this.lean += (pitch - this.lean) * (1 - exp(-22 * dt));

    // Root: place, heading, tumble around the middle of the body, size.
    const { matrix, matrixWorld } = this.mesh;
    turn(q, spin, v.yaw, 0);
    matrix.compose(p.set(v.x, v.y, v.z), q, s.set(size, size, size));
    if (hip) matrix.multiply(m.makeTranslation(0, -hip, 0)).premultiply(m.makeTranslation(0, hip * size, 0));
    matrixWorld.copy(matrix);
    // Bones in the space of the bird. Leg length 0.34.
    const a = max(0.4, 1 + squash), o = 1 / sqrt(a), out = this.skeleton.boneMatrices;
    turn(q, 0, 0, roll);
    turn(q2, this.lean, 0, 0);
    qBody.multiplyQuaternions(q, q2);
    pBody.set(0, 0.34 * a + lift, 0);
    m.compose(pBody, qBody, s.set(o, a, o)).toArray(out, BODY * 16);
    p.set(0, 0.27 * a, 0.24 + thrust).applyQuaternion(qBody).add(pBody);
    turn(q2, nod - this.lean * 0.7, look, tilt);
    qHead.multiplyQuaternions(qBody, q2);
    m.compose(p, qHead, s.set(o, a * stretch, o)).toArray(out, HEAD * 16);
    this.headWorld.multiplyMatrices(matrix, m);
    turn(q2, this.jaw * 0.75, 0, 0);
    qHead.multiply(q2);
    m.multiply(m2.compose(p.set(0, 0.292, 0.15), q2, s.set(1, 1, 1))).toArray(out, JAW * 16);
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      p.set(side * 0.27, 0.27 * a, 0.06).applyQuaternion(qBody).add(pBody);
      turn(q2, 0, 0, side * (0.12 + this.flap));
      q2.premultiply(qBody);
      m.compose(p, q2, s.set(o * side, a, o)).toArray(out, (WING_L + i) * 16);
      const step = this.legs + (i ? 0 : PI), swing = sin(step) * 0.95 * stride + dangle;
      p.set(side * (0.115 + spread * 0.3), 0.34 + lift * (dangle > 0 ? 1 : 0.4) + max(0, cos(step)) * 0.09 * stride, 0).applyQuaternion(q);
      turn(q2, swing, 0, side * spread * 0.6);
      q2.premultiply(q);
      m.compose(p, q2, s.set(1, a < 1 ? a : 1, 1)).toArray(out, (LEG_L + i) * 16);
    }
    this.skeleton.boneTexture.needsUpdate = true;
  }
  /** Something bumped it. */
  poke(amount) {
    this.squashV -= amount * 14;
  }
  hatch() {
    this.born = 0;
    this.squashV = 3;
  }
  dispose() {
    this.mesh.removeFromParent();
    this.skeleton.dispose();
    this.material.dispose();
  }
}
const m2 = new THREE.Matrix4();

// ---------------------------------------------------------------- eggs

function eggGeometry() {
  return sculpt((add) => {
    const g = sphere(0.15, 18, 13), at = g.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const y = at.getY(i), k = y > 0 ? 1 - y * 1.1 : 1;
      at.setXYZ(i, at.getX(i) * k, y * (y > 0 ? 1.4 : 1.02), at.getZ(i) * k);
    }
    g.computeVertexNormals();
    add(g, '#fff3e0', { top: 1.05, bottom: 0.85, round: true });
  });
}
function shellGeometry() {
  // A third of an egg, seen from both sides.
  const g = new THREE.SphereGeometry(0.15, 6, 5, 0, 2.1, 0.35, 1.3);
  return sculpt((add) => {
    add(g.clone(), '#fff3e0', { top: 1.05, bottom: 0.9 });
    const inner = g.clone().scale(0.93, 0.93, 0.93).toNonIndexed(), a = inner.attributes.position;
    for (let i = 0; i < a.count; i += 3) {
      const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
      a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1));
      a.setXYZ(i + 1, x, y, z);
    }
    add(inner, '#f3d9a8', { top: 1, bottom: 0.9 });
  });
}
const MOST = 48, SHELLS = 60;
/** All eggs of the arena in two draw calls (white and golden), shells in a third while something breaks. */
export class Eggs {
  constructor(parent, shadows = true) {
    const g = eggGeometry();
    this.white = new THREE.InstancedMesh(g, trinketMaterial(), MOST);
    this.gold = new THREE.InstancedMesh(g, trinketMaterial({ gold: true }), MOST);
    this.shells = new THREE.InstancedMesh(shellGeometry(), trinketMaterial(), SHELLS);
    this.list = [this.white, this.gold, this.shells];
    const paint = new THREE.Color(1, 1, 1);
    for (const mesh of this.list) {
      mesh.setColorAt(0, paint); // creates the colour buffer before the shader is compiled
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.castShadow = shadows && mesh !== this.shells;
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
    this.bits = Array.from({ length: SHELLS }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, b: 0, va: 0, size: 1, gold: false }));
    this.next = 0;
    this.color = new THREE.Color();
  }
  begin() {
    this.white.count = this.gold.count = 0;
  }
  /** tilt and turn in radians, size 1 = 0.36 m high */
  put(x, y, z, size, { golden = false, tilt = 0, turn: yaw = 0, roll = 0, squash = 0, color = null } = {}) {
    const mesh = golden ? this.gold : this.white;
    if (mesh.count >= MOST) return;
    const a = 1 + squash, o = 1 / sqrt(a);
    turn(q, tilt, yaw, roll);
    p.set(0, 0.153 * size * a, 0).applyQuaternion(q);
    m.compose(p.set(x + p.x, y + p.y, z + p.z), q, s.set(size * o, size * a, size * o));
    mesh.setMatrixAt(mesh.count, m);
    this.color.set(golden ? '#ffc23a' : (color ?? '#ffffff'));
    if (!golden && color) this.color.lerp(WHITE, 0.55);
    mesh.setColorAt(mesh.count++, this.color);
  }
  crack(x, y, z, size, golden = false, n = 7) {
    for (let i = 0; i < n; i++) {
      const bit = this.bits[(this.next = (this.next + 1) % SHELLS)], a = (i / n) * TAU + random();
      Object.assign(bit, { t: 0, x, y: y + 0.15 * size, z, vx: sin(a) * (1.4 + random() * 1.8), vy: 2.6 + random() * 2.6, vz: cos(a) * (1.4 + random() * 1.8), a: random() * 6, b: a, va: (random() - 0.5) * 22, size: size * (0.6 + random() * 0.5), gold: golden });
    }
  }
  end(dt) {
    let n = 0;
    for (const b of this.bits) {
      if (b.t > 2.2) continue;
      b.t += dt;
      b.vy -= 15 * dt;
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.y += b.vy * dt;
      if (b.y < 0.05) {
        b.y = 0.05;
        if (b.vy < -1) (b.vy *= -0.35), (b.va *= 0.5), (b.vx *= 0.5), (b.vz *= 0.5);
        else (b.vy = 0), (b.vx *= 0.85), (b.vz *= 0.85), (b.va *= 0.8);
      }
      b.a += b.va * dt;
      turn(q, b.a, b.b, b.a * 0.4);
      const k = b.size * min(1, (2.2 - b.t) / 0.4);
      m.compose(p.set(b.x, b.y, b.z), q, s.set(k, k, k));
      this.shells.setMatrixAt(n, m);
      this.shells.setColorAt(n++, this.color.set(b.gold ? '#ffc23a' : '#ffffff'));
    }
    this.shells.count = n;
    for (const mesh of this.list) {
      mesh.visible = mesh.count > 0;
      if (!mesh.count) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }
  }
  dispose() {
    for (const mesh of this.list) mesh.removeFromParent(), mesh.geometry.dispose(), mesh.material.dispose(), mesh.dispose();
  }
}
const WHITE = new THREE.Color(1, 1, 1);
/** An egg shakes more and more until it breaks. t: 0..1 of the time until it hatches. */
export const wobble = (time, t, seed) => {
  const beat = max(0, sin(time * (5 + 13 * t) + seed)) ** 3 * (0.08 + 0.42 * t);
  return { tilt: beat * sin(time * 37 + seed), roll: beat * cos(time * 31 + seed * 2), squash: 0.06 * t * sin(time * 26), turn: floor(seed * 7) };
};
