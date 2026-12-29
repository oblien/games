import * as T from 'three';
import { Batch, node } from './geometry.js';
import { clamp, delta } from './map.js';
import { HUNT } from './island-field.js';
import { marks, lingering } from './encounter.js';
import { stormWall } from './coast.js';
import { wyrm } from '../dragon-model.js';
import { breathEffect } from '../dragon-fire.js';
import { dragons } from '../dragon-lands.js';
import { rgb } from '../mesh.js';

const { cos, sin, PI, max, exp, hypot } = Math;
const tau = PI * 2;
const jade = 0x187769,
  leaf = 0x75b336,
  bark = 0x592f24,
  honey = 0xffbb39,
  cream = 0xffe6a2;
const clamp1 = (x) => clamp(x, 0, 1);

function cache() {
  const b = new Batch();
  b.round(0, 0.37, 0, 1.77, 1.21, 1.46, 0x195352)
    .round(0, 0.968, 0, 1.87, 0.48, 1.53, 0x238477)
    .box(0, 0.766, 0, 1.86, 0.075, 1.56, 0x193e39);
  for (const sign of [-1, 1]) {
    b.box(0.59 * sign, 0.56, 0, 0.104, 1.275, 1.529, bark)
      .box(0.59 * sign, 0.63, 0, 0.075, 1.228, 1.573, honey)
      .box(0, 0.75, 0.784 * sign, 0.414, 0.414, 0.102, honey, 0, 0, PI / 4)
      .box(0, 0.75, 0.852 * sign, 0.228, 0.228, 0.059, 0x133139, 0, 0, PI / 4)
      .box(0, 0.755, 0.884 * sign, 0.121, 0.121, 0.036, 0xffdb52, 0, 0, PI / 4);
    for (const k of [-1, 1])
      b.box(k * 0.75, 0.04, 0.68 * sign, 0.33, 0.23, 0.248, 0xf1952f).box(
        k * 0.75,
        1.09,
        0.68 * sign,
        0.33,
        0.187,
        0.241,
        honey,
      );
  }
  return b;
}

function bramble() {
  const b = new Batch();
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.42,
      h = 2.14 + 0.11 * cos(i * 2.37);
    b.box(
      x,
      0.5 * (h - 0.55),
      0,
      0.41,
      h + 0.55,
      0.39,
      [0x93552d, 0xc68041, 0x81432e][(i + 6) % 3],
      0,
      0,
      sin(i * 3) * 0.06,
    );
    b.cone(x, h + 0.092, 0, 0.24, 0.033, 0.31, 0xffce81, 5, 0, 0, 0.22 * sin(i));
    for (const side of [-1, 1]) {
      const angle = Math.sin(i * 1.691) * 0.67;
      b.rock(x + 0.09, 0.81 + 0.67 * cos(i), 0.173 * side, 0.11, 0.44, 0.12, bark, 0.05, angle, 0.21);
      b.rock(
        x - 0.064,
        h - 0.26,
        0.19 * side,
        0.34,
        0.57,
        0.31,
        i % 2 ? jade : leaf,
        0.67 * side,
        angle,
        0.78 * sin(i * 2.4),
      );
      b.rock(
        x + 0.11,
        h - 0.22,
        0.2 * side,
        0.18,
        0.39,
        0.2,
        i % 2 ? leaf : 0xb4dc59,
        0.85 * side,
        angle,
        -0.63,
      );
    }
  }
  for (const sign of [-1, 1]) {
    const z = 0.224 * sign;
    for (let i = -5; i < 5; i++) {
      const d = (j) => [j * 0.362, 1.08 + sin(j * 0.8) * 0.46, z + 0.06 * sign * cos(j * 0.36)];
      b.beam(d(i), d(i + 1), 0.138, jade);
      b.cone(
        i * 0.355,
        d(i)[1] + 0.066,
        z * 1.2,
        0.085,
        0.003,
        0.34,
        cream,
        5,
        sign * 0.84,
        0,
        sin(i) * 0.73,
      );
    }
    b.box(0, 1.04, z * 1.34, 0.653, 0.653, 0.13, 0x224737, 0, 0, PI / 4)
      .box(0, 1.04, z * 1.67, 0.42, 0.42, 0.092, honey, 0, 0, PI / 4)
      .rock(0, 1.04, z * 1.98, 0.355, 0.49, 0.21, 0x8cfff3);
  }
  return b;
}

function spring() {
  const b = new Batch();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * tau,
      x = sin(a),
      z = cos(a);
    b.rock(x * 0.83, 0.139, z * 0.83, 0.54, 0.25, 1.19, i % 2 ? jade : leaf, -0.18, a);
    b.rock(x * 0.61, 0.25, z * 0.61, 0.485, 0.32, 0.82, i % 2 ? 0x50cfc5 : 0xb8fffd, -0.23, a);
  }
  b.cone(0, 0.169, 0, 0.59, 0.56, 0.27, jade, 10).cone(0, 0.34, 0, 0.585, 0.42, 0.18, honey, 10);
  return b;
}
// Reuse one instance buffer per type, even in a full room.
function instances(root, batch, limit) {
  const temp = batch.mount(new T.Group());
  const mesh = new T.InstancedMesh(temp.geometry, temp.material, limit);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(mesh);
  const pivot = new T.Object3D();
  const color = new T.Color();
  return (list, p, time) => {
    mesh.count = 0;
    for (const a of list) {
      if (a.hp === 0 || (a.x - p.x) ** 2 + (a.z - p.z) ** 2 > 66 * 66) continue;
      const wall = a.axis !== undefined;
      const age = time - a.born;
      const growth =
        a.born === undefined
          ? 1
          : clamp((age + 0.036) * 4, 0.16, 1) * clamp((wall ? 22 : 16) - age, 0.05, 1);
      const hp = a.hp === undefined ? 1 : a.hp / (wall ? 175 : 64);
      pivot.position.set(a.x, a.y, a.z);
      pivot.rotation.y = wall ? (-a.axis * tau) / 16 : 0;
      pivot.scale.set(1, growth, 1);
      pivot.updateMatrix();
      mesh.setMatrixAt(mesh.count, pivot.matrix);
      mesh.setColorAt(mesh.count++, color.setRGB(1, 0.38 + 0.62 * hp, 0.36 + 0.64 * hp));
    }
    mesh.visible = mesh.count > 0;
    if (mesh.visible) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }
  };
}

// A mesh of concentric rings follows the contours of the actual meadow.
// The damage query in encounter.js and this overlay share the same centres.
function warning(root) {
  const n = 48,
    rings = 6;
  const geometry = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array((rings + 1) * n * 3), 3);
  const uv = [],
    idx = [];
  for (let k = 0; k <= rings; k++)
    for (let j = 0; j < n; j++) {
      const p = k * n + j,
        q = k * n + ((j + 1) % n);
      uv.push((cos((j * tau) / n) * k) / rings, (sin((j * tau) / n) * k) / rings);
      if (k > 0) idx.push(p - n, p, q, q, p - n, q - n);
    }
  geometry.setAttribute('position', pos);
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(idx);
  const material = new T.ShaderMaterial({
    uniforms: { remaining: { value: 0 }, tint: { value: new T.Vector3() } },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 point;
      void main(){point=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 point;
      uniform float remaining; uniform vec3 tint;
      void main(){
        float r=length(point);
        float a=atan(point.y,point.x);
        float v=clamp(remaining*.58,0.,1.);
        float arc=1.-smoothstep(.012,.036,abs(r-v));
        float marks=smoothstep(.71,.74,r)*(1.-smoothstep(.88,.9,r))*smoothstep(.45,.5,cos(a*16.));
        float flash=(1.-v)*(.4+.37*cos(remaining*14.));
        float line=clamp(arc+smoothstep(.938,.96,r)+marks,0.,1.);
        vec3 col=mix(vec3(.94,.068,.07),tint,.39+line*.61);
        col+=vec3(.46,.29,.12)*line;
        gl_FragColor=vec4(col,(.17+.24*flash+.62*line)*smoothstep(-.49,-.13,remaining));
      }`,
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  root.add(mesh);
  let key = '';
  return (a, b, f, t) => {
    mesh.visible = !!a;
    if (!a) return;
    const at = b.attack.at;
    material.uniforms.remaining.value = b.attack.hit ? (-(t - at) * 0.49) / lingering(b) : at - t;
    material.uniforms.tint.value.fromArray(rgb(dragons[b.id].glow));
    const k = at + '|' + a.x + '|' + a.z;
    if (key === k) return;
    key = k;
    const mid = f.ground(a.x, a.z);
    const hover = a.y > mid + 3;
    for (let i = 0; i < uv.length / 2; i++) {
      const x = a.x + uv[i * 2] * a.r,
        z = a.z + uv[i * 2 + 1] * a.r;
      const y = hover ? a.y : max(0, f.ground(x, z));
      pos.setXYZ(i, x, y + 0.127, z);
    }
    pos.needsUpdate = true;
  };
}

function motes(parent) {
  const geo = new T.OctahedronGeometry(0.5);
  const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial(), 480);
  mesh.frustumCulled = false;
  mesh.count = 0;
  parent.add(mesh);
  const motes = [],
    pivot = new T.Object3D(),
    color = new T.Color();
  return {
    add(x, y, z, c, r, vel, life = 0.52, gravity = 6) {
      if (motes.length >= 480) return;
      motes.push({ x, y, z, c, r, vel, life, gravity, age: 0 });
    },
    restart() {
      motes.length = mesh.count = 0;
    },
    draw(dt) {
      let count = 0;
      for (let j = motes.length - 1; j >= 0; j--) {
        const m = motes[j];
        m.age += dt;
        if (m.age >= m.life) {
          motes.splice(j, 1);
          continue;
        }
        const t = m.age,
          v = m.vel;
        pivot.position.set(m.x + v[0] * t, m.y + v[1] * t - 0.5 * t * t * m.gravity, m.z + v[2] * t);
        pivot.rotation.set(t * 9 + j, t * 7 + j, t * 2);
        const r = m.r * (1 - t / m.life);
        pivot.scale.set(r, r * 2, r * 0.62);
        pivot.updateMatrix();
        mesh.setMatrixAt(count, pivot.matrix);
        mesh.setColorAt(count++, color.set(m.c));
      }
      mesh.count = count;
      mesh.visible = !!count;
      if (count) {
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}

export function islandEffects(parent, paint, glow) {
  const root = node(parent);
  const dust = motes(root);
  const storm = stormWall(root);
  const showCaches = instances(root, cache(), 16),
    showWalls = instances(root, bramble(), 14),
    showSprings = instances(root, spring(), 8);
  const warnings = Array.from({ length: 5 }, () => warning(root));
  const flare = new T.Sprite(
    new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, transparent: true, depthWrite: false }),
  );
  root.add(flare);
  flare.renderOrder = 9;
  const models = dragons.map(() => []),
    used = [0, 0, 0];
  const streams = [];
  const bossFX = breathEffect(root);
  let step = 0;
  function model(id, scale) {
    const j = used[id]++;
    const w = (models[id][j] ??= wyrm(root, paint, id));
    w.root.scale.setScalar(scale);
    w.shadow.scale.setScalar(scale);
    return w;
  }
  function cast(from, to, id, now) {
    let fx = streams.find((a) => !a.alive);
    if (!fx) {
      fx = { muzzle: new T.Vector3(), fx: breathEffect(root) };
      streams.push(fx);
    }
    fx.alive = true;
    fx.start = now;
    fx.muzzle.copy(from);
    fx.v = { end: [to.x, to.y, to.z], type: id };
    erupt(to.x, to.y, to.z, dragons[id].glow, 18, 1);
  }
  function erupt(x, y, z, c, n = 26, r = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        d = (2 + Math.random() * 5) * r;
      dust.add(
        x,
        y,
        z,
        i % 3 ? c : cream,
        (0.17 + Math.random() * 0.38) * r,
        [cos(a) * d, (1 + Math.random() * 6) * r, sin(a) * d],
        0.47 + Math.random() * 0.45,
        13,
      );
    }
  }
  function begin(s, p, t, dt, ring) {
    step = dt;
    used.fill(0);
    flare.visible = false;
    paint.uniforms.breathGlow.value.w = 0;
    bossFX.hide();
    const f = s.field,
      b = s.boss;
    const hunt = s.mode === HUNT;
    storm(hunt ? null : ring, t);
    showCaches(f.crates, p, s.time);
    showWalls(f.walls, p, s.time);
    showSprings(f.blooms, p, s.time);
    for (const a of f.blooms) {
      const theta = t * 6 + a.x;
      dust.add(
        a.x + cos(theta) * 0.83,
        a.y + 0.29,
        a.z + sin(theta) * 0.83,
        0x95fff6,
        0.112,
        [0, 3.8, 0],
        0.72,
        1.8,
      );
    }
    const spots = marks(b);
    for (let i = 0; i < warnings.length; i++) warnings[i](spots[i], b, f, s.time);
    const night = hunt ? [0.05, 0.26, 0.45][b?.id || 0] : clamp((58 - ring.r) / 62, 0, 1) * 0.39;
    if (!b) return night;
    const dead = b.hp <= 0,
      age = dead ? s.time - b.died : 0;
    if (age >= 1.55) return night;
    const color = dragons[b.id].glow;
    const end = dead ? 1 - clamp1((age - 0.96) / 0.57) : 1;
    const dragon = model(b.id, b.scale * end);
    const low = f.ground(b.x, b.z);
    const smooth = (b.visual ??= { x: b.x, y: b.y, z: b.z, yaw: b.yaw });
    const rate = 1 - exp(-dt * 21);
    for (const k of ['x', 'y', 'z']) smooth[k] += (b[k] - smooth[k]) * rate;
    smooth.yaw += delta(b.yaw, smooth.yaw) * rate;
    const attack = b.attack,
      remain = attack ? attack.at - s.time : 10;
    const focus = remain < -0.51 ? 0 : clamp1(1.34 - remain);
    const flinch = clamp1(1 - (s.time - b.flinch) * 6);
    const focusPoint = attack && !attack.hit ? attack : s.players[b.target];
    const lookDown = focusPoint
      ? clamp(
          Math.atan2(focusPoint.y + 1 - b.y - 1.6, hypot(focusPoint.x - b.x, focusPoint.z - b.z) - 3.4),
          -0.69,
          0.16,
        )
      : -0.111;
    const mouth = dragon.draw(
      {
        ...b,
        ...smooth,
        lookDown,
        y: max(low + 1.4, smooth.y - age * age * 6.8) - 2 + 0.32 * flinch,
        bank: b.bank - 0.185 * flinch,
        downed: dead,
      },
      low,
      t,
      dt,
      false,
      focus,
    );
    if (dead) {
      for (let j = 0; j < 4; j++)
        dust.add(
          b.x + sin(t * 12 + j) * 3,
          max(low + 2, b.y - age * age * 6.8),
          b.z + cos(t * 14 + j) * 3,
          color,
          0.59,
          [sin(t * 7 + j) * 5, 3.6, cos(t * 4 + j) * 5],
          0.83,
          2,
        );
    } else if (attack && remain < -0.53) {
      for (const a of spots) {
        for (let i = 0; i < 3; i++) {
          const angle = t * 39 + i * 2.39,
            d = a.r * (0.6 + 0.26 * sin(t * 34 + i));
          const x = a.x + cos(angle) * d,
            z = a.z + sin(angle) * d;
          const mid = f.ground(a.x, a.z);
          const y = a.y > mid + 3 ? a.y : max(0, f.ground(x, z));
          dust.add(
            x,
            y + 0.11,
            z,
            color,
            b.id === 1 ? 0.44 : 0.235,
            [cos(angle) * 0.49, 2.1 + sin(t * 12), sin(angle) * 0.49],
            0.56,
            2,
          );
        }
      }
      if (b.id === 2 && remain > -1.12 && remain < -0.83)
        bossFX.show(
          mouth,
          { type: b.id, end: [attack.x, attack.y + 0.3, attack.z] },
          0.41 - remain,
          1,
          paint,
        );
    } else if (attack) {
      flare.material.color.set(color);
      flare.position.copy(mouth);
      flare.scale.setScalar(1.22 + focus * (3.25 + sin(t * 19) * 0.36));
      flare.visible = true;
      if (remain > 0) {
        const a = t * 24;
        dust.add(
          mouth.x + cos(a) * 2,
          mouth.y + sin(a) * 2,
          mouth.z,
          color,
          0.28,
          [-cos(a) * 7, -sin(a) * 7, 0],
          0.29,
          0,
        );
      }
      if (remain < 0.35) {
        const fade = clamp1((remain + 0.54) * 3.6);
        bossFX.show(
          mouth,
          { type: b.id, end: [attack.x, attack.y + 0.3, attack.z] },
          0.35 - remain,
          fade,
          paint,
        );
      }
    }
    return night;
  }

  function ride(a, actor, h, t, dt) {
    const dragon = model(a.mount, 1);
    const cast = clamp1((a.cool || 0) * 2.5);
    const muzzle = dragon.draw(
      {
        ...a,
        lookDown: clamp(a.pitch - 0.06, -0.53, 0.39),
        y: a.y - 2.622,
        flying: true,
        wingSpeed: hypot(a.vx, a.vz),
        boost: a.dash > 0,
      },
      h,
      t,
      dt,
      false,
      max(cast, a.visualKick || 0),
      actor,
    );
    if (a.dash) {
      for (const sign of [-1, 1])
        dust.add(
          a.x + cos(a.yaw) * sign * 1.3,
          a.y,
          a.z + sin(a.yaw) * sign * 1.3,
          dragons[a.mount].glow,
          0.5,
          [0, 0, 0],
          0.36,
          0,
        );
    }
    return muzzle;
  }
  function motion(p, dt, t) {
    if (p.grounded && p.move && (p.fast || p.slide || p.swim) && Math.random() < dt * (p.slide ? 57 : 19)) {
      const sign = sin(t * 14) > 0.0 ? 1 : -1;
      dust.add(
        p.x + cos(p.yaw) * 0.28 * sign,
        p.y + 0.13,
        p.z + sin(p.yaw) * 0.28 * sign,
        p.swim ? 0x82e0ff : p.slide ? cream : leaf,
        p.slide ? 0.26 : 0.18,
        [-p.vx * 0.12, 1.51, -p.vz * 0.12],
        0.42,
      );
    }
    if (p.chill > 0) {
      const a = t * 17;
      dust.add(p.x + 0.53 * cos(a), p.y + 0.53, p.z + 0.53 * sin(a), 0x6feaff, 0.171, [0, 3, 0], 0.55, 2.1);
    }
  }
  function end(t) {
    models.forEach((list, k) => {
      for (let j = used[k]; j < list.length; j++) list[j].hide();
    });
    for (const stream of streams) {
      if (!stream.alive) continue;
      const age = t - stream.start;
      if (age > 0.51) {
        stream.fx.hide();
        stream.alive = false;
      } else stream.fx.show(stream.muzzle, stream.v, 0.107 + age * 1.36, clamp1((0.51 - age) * 4.2), paint);
    }
    dust.draw(step);
  }
  function reset() {
    for (const stream of streams) {
      stream.fx.hide();
      stream.alive = false;
    }
    dust.restart();
  }
  return { root, begin, ride, cast, end, motion, erupt, reset };
}
