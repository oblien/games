import * as T from 'three';
import { BayBatch } from './motor.js';
import { skidMarks } from '../vehicle.js';
import { ramps, dist, deliveries } from './routes.js';
import { height, roadDistance } from './map.js';
const { sin, cos, PI, min, max, abs, atan2 } = Math;
const gold = 0xffbd3d,
  cream = 0xfff8d7,
  leaf = 0x218879,
  red = 0xf0502b,
  tau = 2 * PI;
function springboards() {
  const b = new BayBatch();
  for (const ramp of ramps) {
    const c = cos(ramp.yaw),
      s = sin(ramp.yaw);
    function surface(x, z, y, color) {
      const u = ramp.x + x * c + z * s,
        v = ramp.z + x * s - z * c;
      b.vertex(color, u, height(u, v) + 0.09 + (2.6 - abs(z)) * 0.091 + y, v);
    }
    b.grid(4, 8, (u, v) => surface(4.5 * (u - 0.5), 5.2 * (v - 0.5), 0, red));
    for (const side of [-1, 1]) {
      b.grid(1, 8, (u, v) => surface(side * (2.08 + 0.185 * u), 5.2 * (v - 0.5), 0.025, cream));
      for (let j = 0; j < 2; j++)
        for (const turn of [-1, 1]) {
          b.grid(4, 1, (u, v) =>
            surface(side * 1.72 * u, turn * (0.183 + 0.84 * u + 0.961 * j + v * 0.328), 0.031, cream),
          );
        }
    }
  }
  return b.build('Jump pads').mesh;
}
function duckling() {
  const b = new BayBatch();
  b.ball(0xffc937, 0, 0.298, 0.05, 0.284, 0.274, 0.399);
  b.ball(0xffe251, 0, 0.547, -0.21, 0.264, 0.251, 0.237, 10);
  b.ball(0xff863b, 0, 0.489, -0.451, 0.145, 0.05, 0.125);
  b.ball(0xffd546, 0, 0.459, 0.37, 0.09, 0.078, 0.115);
  for (const side of [-1, 1]) {
    b.ball(0x282938, 0.116 * side, 0.59, -0.41, 0.039, 0.045, 0.033, 6);
    b.ball(0xffdf74, side * 0.243, 0.326, 0.124, 0.088, 0.14, 0.223, 6);
    b.ball(0xf47934, side * 0.116, 0.05, -0.055, 0.084, 0.047, 0.142, 6);
  }
  return b.build('Duckling').mesh;
}
function pie() {
  const b = new BayBatch();
  b.ball(0x5ca7ac, 0, 0.056, 0, 0.776, 0.112, 0.776, 18);
  b.rod(0xd37a31, [0, 0.09, 0], [0, 0.3, 0], 0.63, 18);
  b.ball(0xb92f47, 0, 0.308, 0, 0.592, 0.059, 0.592, 18);
  for (let i = 0; i < 18; i++) {
    const a = (tau * i) / 18;
    b.ball(0xffbf55, 0.586 * sin(a), 0.31, 0.586 * cos(a), 0.098, 0.089, 0.139, 6);
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.215,
      z = Math.sqrt(0.35 - x * x);
    b.rod(0xfda33f, [x, 0.36, -z], [x, 0.36, z], 0.05);
    b.rod(0xffce70, [-z, 0.39, x], [z, 0.39, x], 0.05);
  }
  return b.build('Warm berry pie').mesh;
}

// Place a short line of chevrons on the road. They are anchored to the
// route, so they stay still as the car moves and cost a single draw.
function arrows(scene, sim) {
  const geom = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(7 * 24 * 3), 3).setUsage(T.DynamicDrawUsage);
  const tint = new T.Color(),
    cols = [];
  for (let i = 0; i < 7; i++)
    for (const c of [0x197267, 0xffedb5]) {
      tint.setHex(c);
      for (let n = 0; n < 12; n++) cols.push(tint.r, tint.g, tint.b);
    }
  geom.setAttribute('position', pos);
  geom.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const mesh = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      transparent: true,
      opacity: 0.83,
      depthWrite: false,
      forceSinglePass: true,
    }),
  );
  mesh.frustumCulled = false;
  mesh.name = 'Route markings';
  scene.add(mesh);
  let prev = null,
    step = -1,
    count = 0;
  function mark(x, z, s, c) {
    for (const scale of [1, 0.75])
      for (const dir of [-1, 1]) {
        for (const [u, v] of [
          [0, 0],
          [1, 1],
          [1, 0],
          [0, 0],
          [0, 1],
          [1, 1],
        ]) {
          const dx = u * 0.99 * dir * scale,
            dz = ((u - 0.5) * 0.81 + (v - 0.5) * 0.53) * scale;
          const X = x + dx * c - dz * s,
            Z = z + dx * s + dz * c;
          pos.setXYZ(count++, X, height(X, Z) + 0.088, Z);
        }
      }
  }
  return () => {
    const path = sim.driving && sim.target && !sim.race && !sim.job?.flight ? sim.directions() : null;
    mesh.visible = sim.phase === 'racing' || sim.phase === 'countdown' || !!path;
    if (!mesh.visible) return;
    const id = path || sim.line;
    const first = path ? 0 : Math.ceil((sim.trackMetres + 1.5) / 7);
    if (prev === id && step === first) return;
    prev = id;
    step = first;
    count = 0;
    if (path) {
      let remain = path.distance;
      for (let j = 1; j < path.points.length && count < 7 * 24; j++) {
        const a = path.points[j - 1],
          b = path.points[j],
          length = dist(a, b);
        const dx = b.x - a.x,
          dz = b.z - a.z;
        const d = remain;
        remain -= length;
        if (length < 0.001) continue;
        for (let k = Math.floor(d / 7) * 7; k > remain && count < 7 * 24; k -= 7) {
          const f = (d - k) / length;
          if (path.distance - k > 1.5) mark(a.x + dx * f, a.z + dz * f, dx / length, -dz / length);
        }
      }
    } else {
      for (let i = first; i < first + 7; i++) {
        if (sim.lap === sim.laps && i * 7 > id.total) break;
        const q = id.at(i * 7);
        mark(q.x, q.z, sin(q.yaw), cos(q.yaw));
      }
    }
    geom.setDrawRange(0, count);
    pos.needsUpdate = true;
  };
}
function hoops() {
  const b = new BayBatch();
  const n = 48;
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      beta = (tau * (i + 1)) / n;
    const v = (t, r) => [sin(t) * r, cos(t) * r, 0];
    b.rod(i % 6 < 3 ? gold : cream, v(a, 4.76), v(beta, 4.76), 0.149, 6);
    if (i % 6 === 0) b.ball(leaf, ...v(a, 4.76), 0.225, 0.225, 0.225, 6);
  }
  return b.build('Airmail ring').mesh;
}
function waypoint() {
  const b = new BayBatch();
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32,
      end = (tau * (i + 1)) / 32;
    b.grid(1, 1, (u, v) =>
      b.vertex(
        i % 4 < 2 ? cream : gold,
        (2.5 + 0.29 * v) * sin(u ? a : end),
        0,
        (2.5 + 0.29 * v) * cos(u ? a : end),
      ),
    );
  }
  return b.build('Destination').mesh;
}
function pin() {
  const b = new BayBatch();
  for (const s of [-1, 1]) {
    b.grid(1, 1, (u, v) => b.vertex(leaf, s * 1.11 * u, v * 0.67 + u * 0.88, 0));
    b.grid(1, 1, (u, v) => b.vertex(gold, s * 1.11 * u, v * 0.395 + u * 0.88 + 0.156, 0.031));
  }
  return b.build('Approach marker').mesh;
}
function gulls() {
  const b = new BayBatch();
  for (let s of [-1, 1]) {
    b.grid(8, 1, (u, v) =>
      b.vertex(
        u > 0.825 ? 0x365564 : cream,
        s * 1.93 * u,
        0.44 * sin(u * PI),
        0.64 * (v - 0.5) * (1 - u) + 0.36 * u,
      ),
    );
  }
  b.ball(cream, 0, 0, 0, 0.176, 0.153, 0.483);
  b.ball(gold, 0, 0.014, -0.491, 0.097, 0.077, 0.14);
  return b.build('Gull').mesh;
}
function dust(scene, sim, quality) {
  // One dynamic point buffer for orchard petals, snow, dust, boost and confetti.
  const n = quality === 0 ? 94 : quality === 1 ? 202 : 318;
  const g = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage);
  const col = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage);
  const sizes = new T.BufferAttribute(new Float32Array(n), 1).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', pos);
  g.setAttribute('color', col);
  g.setAttribute('size', sizes);
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    uniforms: { scale: { value: 1 } },
    vertexShader: `
    varying vec3 tint; varying float opacity; attribute float size;uniform float scale;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      tint=color;
      opacity=smoothstep(.71,2.,-p.z);
      gl_PointSize=clamp(size*scale/max(1.,-p.z),1.,20.);
    }`,
    fragmentShader: `
    varying vec3 tint;varying float opacity;
    void main(){vec2 v=abs(gl_PointCoord-.5);float a=1.-smoothstep(.3,.52,v.x+v.y);
      gl_FragColor=vec4(tint,opacity*.88*a);
      #include <colorspace_fragment>
    }`,
  });
  const points = new T.Points(g, mat);
  points.frustumCulled = false;
  scene.add(points);
  let seed = 829123;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const bits = Array.from({ length: n }, () => ({ end: 0 }));
  const tint = new T.Color();
  let j = 0,
    collected = sim.unlocked.size,
    finish = false;
  const colors = [red, cream, leaf, gold, 0xf26699, 0x52badf];
  return (dt, t, dusk) => {
    const p = sim.p;
    const add = (x, y, z, dx, dy, dz, gravity, size, life, c) => {
      const i = j++ % n;
      Object.assign(bits[i], { x, y, z, dx, dy, dz, gravity, size, start: t, end: t + life });
      tint.setHex(c);
      col.setXYZ(i, tint.r, tint.g, tint.b);
      col.needsUpdate = true;
    };
    if (collected !== sim.unlocked.size || (!finish && sim.phase === 'result')) {
      collected = sim.unlocked.size;
      for (let i = 0; i < (sim.race ? n / 2 : 24); i++)
        add(
          p.x + (rnd() - 0.5) * 5,
          p.y + 1 + rnd() * 2,
          p.z + (rnd() - 0.5) * 5,
          (rnd() - 0.5) * 6,
          2 + rnd() * 4,
          (rnd() - 0.5) * 6,
          4,
          0.256,
          2,
          colors[i % 6],
        );
    }
    finish = sim.phase === 'result';
    const speed = abs(p.speed);
    if (!finish && p.vehicle >= 0 && speed > 3) {
      const skid = p.brake && speed > 5;
      const count = (skid || sim.boosting || roadDistance(p.x, p.z) > 4.8 ? 158 : 55) * min(0.06, dt);
      const c = cos(p.yaw),
        s = sin(p.yaw);
      for (let i = 0; i < Math.floor(count + rnd()); i++) {
        const side = rnd() < 0.5 ? 1 : -1;
        const x = p.x - s * 1.29 + side * c * 0.61,
          z = p.z + c * 1.29 + side * s * 0.61;
        if (!p.grounded && !sim.boosting) break;
        add(
          x,
          p.y + 0.155,
          z,
          c * side * rnd() * 0.94,
          rnd() * 1.36,
          s * side * rnd(),
          0.5,
          rnd() * 0.19 + 0.092,
          sim.boosting ? 0.24 : 0.53,
          sim.boosting ? (i % 2 ? 0x76fff8 : gold) : skid ? 0xf9eed1 : 0xf9d9a8,
        );
      }
    }
    const snow = p.y > 7 && !p.flying;
    for (let i = 0; i < Math.floor(dt * n * 0.18 + rnd()); i++) {
      const x = p.x + (rnd() - 0.5) * 44,
        z = p.z + (rnd() - 0.5) * 44;
      add(
        x,
        height(x, z) + 3 + rnd() * 6,
        z,
        0.6 + rnd(),
        snow ? -1.63 : -0.83,
        0.41,
        0.035,
        snow ? 0.142 : 0.128,
        4.1,
        snow ? 0xfffeee : dusk ? 0xffed80 : rnd() < 0.6 ? 0xffd7b4 : 0xf7a2ac,
      );
    }
    let count = 0;
    for (let i = 0; i < n; i++) {
      const b = bits[i],
        u = t - b.start;
      if (t >= b.end) {
        pos.setXYZ(i, 0, -323, 0);
        sizes.setX(i, 0);
        continue;
      }
      pos.setXYZ(i, b.x + b.dx * u, b.y + b.dy * u - b.gravity * u * u, b.z + b.dz * u);
      sizes.setX(i, b.size * min(1, (b.end - t) * 3));
      count++;
    }
    points.visible = count > 0;
    pos.needsUpdate = sizes.needsUpdate = true;
    mat.uniforms.scale.value = min(1480, innerHeight * devicePixelRatio) * 1.12;
  };
}
export function scenery(scene, sim, quality) {
  const pads = springboards(),
    ring = hoops(),
    flag = pin(),
    disk = waypoint();
  const bird = gulls(),
    birds = Array.from({ length: quality ? 7 : 3 }, (_, i) => (i ? bird.clone() : bird));
  const duck = duckling(),
    family = [duck, duck.clone(), duck.clone()];
  const pastry = pie(),
    marks = arrows(scene, sim);
  scene.add(pads, ring, flag, disk, ...family, ...birds, pastry);
  const flakes = dust(scene, sim, quality);
  const tracks = skidMarks(scene, height, 0.625);
  const history = Array.from({ length: 70 }, () => new T.Vector3());
  let index = 0,
    then = 0,
    lastTask = -1;
  return {
    update(dt, t, dusk) {
      const p = sim.p,
        goal = sim.target,
        show = !sim.race && !!goal;
      const sky = sim.job?.flight;
      tracks(dt, p, sim.driving && p.brake && p.grounded && abs(p.speed) > 5 && sim.phase !== 'result');
      marks();
      pastry.visible = show && sim.task === 0 && sim.stop === 0;
      if (pastry.visible) {
        pastry.position.set(goal.x, height(goal.x, goal.z) + 0.49 + 0.12 * sin(3 * t), goal.z);
        pastry.rotation.set(0.13, t * 0.75, -0.13);
      }
      pads.visible = !sim.race;
      ring.visible = show && !!sky;
      flag.visible = disk.visible = show && !sky;
      if (ring.visible) ring.position.set(goal.x, goal.y, goal.z);
      if (flag.visible) {
        const y = height(goal.x, goal.z);
        disk.position.set(goal.x, y + 0.169, goal.z);
        disk.rotation.y = t * 0.66;
        const a = atan2(p.x - goal.x, p.z - goal.z);
        flag.position.set(goal.x, y + 2.35 + 0.24 * sin(t * 4.85), goal.z);
        flag.rotation.y = a;
      }
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i],
          a = t * 0.154 + 1.6 * i;
        const x = (i % 2 ? 85 : -61) + sin(a) * 21,
          z = (i % 2 ? 9 : 54) + cos(a) * 15;
        b.visible = hypot2(x - p.x, z - p.z) < 91 ** 2;
        b.position.set(x, 15 + 2 * sin(2 * a) + i * 0.55, z);
        b.rotation.set(0.18 * sin(a), a - 1.57, 0.23 + 0.11 * sin(t * 2 + i), 'YXZ');
      }
      const running = sim.task === 1 && !sim.race;
      const reunited =
        !sim.race && !running && sim.options.done.includes(1) && dist(p, deliveries[1].stops[3]) < 45;
      if (running) {
        const here = history[index];
        if (lastTask !== 1 || hypot2(p.x - here.x, p.z - here.z) > 14 ** 2)
          for (const v of history) v.set(p.x, p.y, p.z);
        if (hypot2(p.x - here.x, p.z - here.z) > 0.274 ** 2) {
          index = (index + 1) % history.length;
          history[index].set(p.x, p.y, p.z);
          then = t;
        }
      }
      for (let i = 0; i < 3; i++) {
        const d = family[i];
        d.visible = running || reunited;
        if (!d.visible) continue;
        const picked = running && sim.stop > i;
        const q = reunited
          ? { x: 60 + 2.25 * sin(t * 0.71 - i * 0.72), z: 70 + 2.25 * cos(t * 0.71 - i * 0.72) }
          : picked
            ? history[(index + history.length - 9 - i * 5) % history.length]
            : sim.job.stops[i];
        const offset = picked ? 0.58 * i : 0;
        const z = q.z + offset;
        const y =
          height(q.x, z) + 0.086 + (picked && then > t - 0.15 ? 0.18 : 0.062) * abs(sin(t * 8.15 + i));
        const since = sim.time - sim.lastHorn - i * 0.08;
        const hop = since > 0 && since < 0.51 && dist(q, p) < 20 ? sin((since * PI) / 0.51) : 0;
        d.position.set(q.x, y + hop * 0.65, z);
        d.rotation.set(0, atan2(q.x - p.x, z - p.z), 0.14 * sin(t * 8.15 + i), 'YXZ');
        if (reunited) d.rotation.y = t * 0.71 - i * 0.72 - PI / 2;
        d.rotation.z += hop * 0.41;
      }
      lastTask = running ? 1 : -1;
      flakes(dt, t, dusk);
    },
  };
}
const hypot2 = (x, z) => x * x + z * z;
