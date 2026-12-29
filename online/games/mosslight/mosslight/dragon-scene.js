import * as T from 'three';
import { Batch, blend, tint, trackProp } from './mesh.js';
import { random, clamp, smooth, footing, northProps, forest } from './island.js';
import { dragonLand, icePath, dragons, towerSites, shrines, onDragon } from './dragon-lands.js';
import { wyrm } from './dragon-model.js';
import { groveEffects, tether } from './grove-scene.js';
import { parked } from './dragon-world.js';
import { health } from './dragon-battle.js';
import { breathEffect } from './dragon-fire.js';

const { sin, cos, hypot, PI, abs, max, min } = Math;
const gold = 0xffc767,
  stone = 0x8e8291,
  cream = 0xffe6bc,
  slate = 0x374268;
function ring(b, x, y, z, r, w, color, vertical = false, n = 56) {
  const pt = (i, d) =>
    vertical
      ? [x + d * cos((i * 2 * PI) / n), y + d * sin((i * 2 * PI) / n), z]
      : [x + d * cos((i * 2 * PI) / n), y, z + d * sin((i * 2 * PI) / n)];
  for (let i = 0; i < n; i++) b.quad(pt(i, r), pt(i, r + w), pt(i + 1, r + w), pt(i + 1, r), color);
}
function pillar(b, x, z, h, r, stoneColor = stone) {
  b.pole([x, -4.75, z], [x, h, z], r * 1.16, r, stoneColor, 10);
  for (const offset of [0, 0.9, 3.8])
    b.pole(
      [x, h - offset - 0.38, z],
      [x, h - offset, z],
      r * 1.12,
      r * 1.14,
      offset === 0.9 ? gold : slate,
      10,
    );
}
function citadel(b, light) {
  for (const [x, z, r, h] of towerSites) {
    const y = max(4, dragonLand(x, z)) + h - 5;
    pillar(b, x, z, y, r);
    for (let i = 0; i < 10; i++) {
      const a = (i + 0.5) * PI * 0.2,
        dx = sin(a) * 0.985 * r,
        dz = cos(a) * 0.985 * r;
      b.box(x + dx, y + 0.59, z + dz, 1.24, 1.4, 0.74, stone, a);
      b.box(x + dx, y - 2.27, z + dz, 0.69, 1.97, 0.28, slate, a);
      light.box(x + dx, y - 2.27, z + dz, 0.28, 1.49, 0.34, 0xffcf72, a);
      if (i % 2) b.box(x + dx, y - 8.5, z + dz, 1.57, 7, 0.63, 0x514b76, a);
    }
    const peak = y + r * 2.28;
    b.pole([x, y + 0.24, z], [x, peak, z], r * 0.934, 0.24, slate, 10);
    b.pole([x, peak - 0.98, z], [x, peak + 1.85, z], 0.62, 0.02, gold);
    b.tri(
      [x, peak + 1.383, z],
      [x, peak + 0.05, z],
      [x + 5, peak + 0.941, z + 0.63],
      0xc32a31,
      0xec6c37,
      0xf75216,
    );
  }
  // The broken causeway leaves three lanes open for low flights.
  for (const side of [-1, 1]) {
    const x = side * 20;
    for (let i = 0; i <= 6; i++) {
      const k = i / 6;
      b.box(side * (16 + 8 * k), 15 + 2 * k, -300 - k * 12, 5, 1.4, 2.1, stone);
      for (const j of [-1, 1])
        b.box(x + side * (8 * k - 4) + j * 2, 16.3 + 2 * k, -300 - k * 12, 0.65, 1.3, 1.3, cream);
    }
    for (const z of [-261, -269]) {
      const x = side * 20;
      pillar(b, x, z, 19, 1.68);
      b.pole([x, 19, z], [x, 24, z], 1.53, 0.036, slate);
    }
  }
  for (let i = 0; i < 107; i++) {
    const a = i * 0.0587,
      r = 119 + 25 * sin(i * 72.3),
      x = cos(a) * r,
      z = -280 + sin(a) * r;
    if (z > -204) continue;
    const h = 21 + 34 * (0.5 + 0.5 * cos(i * 3.77)),
      w = 7 + 8 * abs(sin(i * 12));
    b.pole([x, -4, z], [x + 4, h, z], w * 1.65, w * 0.25, i % 3 === 0 ? 0x516191 : 0x575070, 6);
    b.pole([x + 3, 0.8 * h, z], [x + 4, h + 1, z], w * 0.614, w * 0.13, 0xcacbe9, 6);
  }
}

function terrain(group, paint, b, light) {
  const rng = random(463);
  for (let i = -3; i < 3; i++)
    for (let j = -3; j < 3; j++) {
      const geo = new T.PlaneGeometry(30, 30, 26, 26);
      geo.rotateX(-PI / 2);
      geo.translate(15 + i * 30, 0, -265 + j * 30);
      const v = geo.attributes.position,
        cols = [];
      for (let k = 0; k < v.count; k++) {
        const x = v.getX(k),
          z = v.getZ(k),
          y = dragonLand(x, z);
        v.setY(k, y);
        const field = 0.43 + 0.19 * sin(0.35 * x + 0.19 * z) + 0.27 * cos(0.52 * z) + rng() * 0.23;
        const fire = blend(0x632d49, 0xeb7a39, field);
        const ice = blend(0x51a1ac, 0xe4f6ff, field);
        const thunder = blend(0x473b82, 0xaf82c0, field);
        let c = blend(blend(fire, ice, smooth(-25, -11, x)), thunder, smooth(11, 26, x));
        c = blend(0x48405c, c, smooth(0.7, 8, y));
        cols.push(...tint(c, 0.87 + 0.11 * sin(x - z * 0.35) + 0.12 * rng()));
      }
      geo.setAttribute('ink', new T.Float32BufferAttribute(cols, 3));
      group.add(new T.Mesh(geo, paint.solid));
    }
  const motes = new Batch();
  for (const t of northProps) {
    const { x, y, z, h: height, i, kind } = t;
    const cold = abs(x) < 21,
      fire = x < 0;
    if (kind === 'crate') {
      trackProp(
        paint,
        t,
        () => {
          for (const [u, v] of [
            [-0.85, 0.8],
            [0.85, 0.8],
            [0, 2.4],
          ]) {
            b.box(x + u, y + v, z, 1.58, 1.55, 1.65, 0xac5836);
            for (const d of [-0.61, 0.61]) {
              b.box(x + u + d, y + v, z, 0.16, 1.57, 1.7, 0xf2bc68);
              b.box(x + u, y + v + d, z, 1.65, 0.16, 1.72, 0xf2bc68);
            }
            b.pole(
              [x + u - 0.66, y + v - 0.6, z + 0.85],
              [x + u + 0.66, y + v + 0.6, z + 0.85],
              0.103,
              0.103,
              0xffdb94,
              5,
            );
          }
        },
        b,
      );
      continue;
    }
    const shade = cold ? 0x34829e : fire ? (i % 2 ? 0xa0262e : 0xdc5120) : 0x673287;
    if (kind === 'rock') {
      const w = t.width;
      b.pole([x, y - 6, z], [x + 0.28, y + height * 0.56, z], w, w * 0.46, cold ? 0x388ca3 : 0x443650, 6);
      b.pole(
        [x + 0.26, y + height * 0.49, z],
        [x + 0.47, y + height * 0.67, z],
        w * 0.52,
        w * 0.401,
        cold ? 0xc2ffff : fire ? 0xac4432 : 0xb794f4,
        6,
      );
    } else if (kind === 'pine') {
      trackProp(
        paint,
        t,
        () => {
          if (t.post)
            for (const level of [1.32, 1.79])
              b.pole([x, y + level, z], [x, y + level + 0.19, z], 0.55, 0.55, gold);
          b.pole([x, y - 2, z], [x, y + height * 0.64, z], 0.37, 0.13, 0x4a2840);
          for (let k = 0; k < 4; k++) {
            const color = blend(shade, cold ? 0xe2fffb : fire ? 0xffab2b : 0xec8dbb, k / 4);
            b.pole(
              [x, y + height * (0.18 + 0.16 * k), z],
              [x, y + height * (0.61 + 0.139 * k), z],
              height * (0.221 - 0.034 * k),
              0.04,
              color,
              7,
            );
          }
        },
        b,
      );
    } else {
      for (let k = -1; k <= 1; k++)
        b.pole(
          [x + 0.53 * k, y - 0.66, z],
          [x + 1.52 * k, y + height * (0.61 - 0.23 * abs(k)), z],
          0.64,
          0.056,
          cold ? 0x86edff : fire ? 0xf75118 : 0xc377f3,
          5,
        );
    }
  }
  for (let i = 0; i < 3600; i++) {
    const x = 160 * rng() - 80,
      z = 130 * rng() - 345,
      y = dragonLand(x, z);
    if (y < 2 || dragons.some((d) => hypot(x - d.x, z - d.z) < 7)) continue;
    const color = x < -20 ? 0xffc03d : x < 20 ? 0xf6ffff : 0xfdaaff;
    motes.dot([x, y + 0.15 + rng() * 0.3, z], color, 0.077 + rng() * 0.195);
  }
  motes.mount(group, paint.leaf);
  for (const d of dragons) {
    const { x, y, z } = d;
    b.pole([x, y - 0.45, z], [x, y + 0.048, z], 7.66, 7.36, 0x524663, 40);
    for (const r of [7.09, 6.35, 5.97, 3.28])
      ring(light, x, y + 0.066, z, r, 0.082, r === 6.35 ? d.tip : d.glow);
    for (let j = 0; j < 20; j++) {
      const a = PI * j * 0.1;
      const at = (d, u) => [x + d * sin(a + u), y + 0.078, z + d * cos(a + u)];
      light.tri(at(6.51, -0.034), at(6.51, 0.034), at(6.96, 0), d.tip);
      if (j % 5 === 0) continue;
      b.quad(at(3.43, 0.004), at(5.8, 0.004), at(5.8, 0.023), at(3.43, 0.023), 0x897486);
    }
    for (const s of [-1, 1]) {
      const u = x + 9.52 * s,
        v = z - 5;
      pillar(b, u, v, 18.016, 1);
      b.pole([u, 18, v], [u, 21, v], 0.92, 0.025, gold, 6);
      b.box(u, 16.84, v + 1.04, 1.7, 5.03, 0.168, d.back);
      b.tri([u - 0.86, 14.33, v + 1.13], [u + 0.86, 14.33, v + 1.13], [u, 12.77, v + 1.13], d.body);
      light.quad(
        [u, 17.83, v + 1.15],
        [u + 0.57, 16.74, v + 1.15],
        [u, 15.23, v + 1.15],
        [u - 0.57, 16.74, v + 1.15],
        d.tip,
      );
    }
  }
}

function altar(group, paint, b, light, s, i) {
  const { x, y, z, dragon } = s;
  const d = dragons[dragon];
  pillar(b, x, z, y - 1.6, 1.56, slate);
  b.pole([x, y - 1.68, z], [x, y - 1, z], 1.27, 2.38, d.back);
  b.pole([x, y - 1, z], [x, y - 0.78, z], 2.42, 2.42, gold);
  for (let j = 0; j < 8; j++) {
    const a = j * PI * 0.25;
    b.pole(
      [x + sin(a) * 2, y - 0.98, z + cos(a) * 2],
      [x + sin(a) * 2.65, y + 1, z + cos(a) * 2.65],
      0.27,
      0.022,
      cream,
    );
  }
  const idle = new Batch(),
    active = new Batch(),
    stone = new Batch();
  ring(idle, x, y + 1.6, z, 3.8, 0.21, d.glow, true);
  for (let j = 0; j < 4; j++) {
    const a = PI * 0.5 * j;
    const at = (r, o) => [x + r * cos(a + o), y + 1.6 + r * sin(a + o), z];
    idle.tri(at(4.01, -0.073), at(4.01, 0.073), at(4.93, 0), d.tip);
  }
  stone.pole([0, -1.7, 0], [0, 0, 0], 0.04, 1.13, d.body, 5);
  stone.pole([0, 0, 0], [0, 1.7, 0], 1.13, 0.01, d.tip, 5);
  const diamond = stone.mount(group, paint.solid);
  const halo = idle.mount(group, paint.flat);
  if (dragon === 0) {
    for (let j = 0; j < 17; j++) {
      const u = sin(j * 3.1) * 1.23,
        v = cos(j * 3.4) * 1.37;
      active.pole(
        [u, -1, v],
        [u * 0.58, 1 + 5 * abs(cos(j * 1.52)), v * 0.57],
        0.66,
        0.018,
        j % 2 ? 0xff9325 : 0xffdd3e,
        5,
      );
    }
  } else if (dragon === 1) {
    for (let j = -2; j < 3; j++)
      active.pole(
        [j * 0.49, -0.8, 0],
        [j * 1.53, 6 - abs(j) * 1.52, j * 0.15],
        0.89,
        0.01,
        j % 2 ? 0x4ac3fa : 0xb8ffff,
        6,
      );
  } else {
    for (let j = 0; j < 22; j++) {
      const a = (PI * j) / 3;
      active.pole(
        [1.98 * sin(a), j * 1.07, 1.98 * cos(a)],
        [1.98 * sin(a + PI / 3), (j + 1) * 1.07, 1.98 * cos(a + PI / 3)],
        0.113,
        0.062,
        j % 2 ? 0xfcf1ff : 0x9a71ff,
        4,
      );
    }
    for (let j = 0; j < 4; j++) ring(active, 0, 4 + 4 * j, 0, 3 + j, 0.18, d.glow);
  }
  const charge = active.mount(group, paint.flat);
  charge.position.set(x, y, z);
  let bridge;
  if (dragon === 1) {
    const paths = new Batch();
    const begin = i === 2 ? -275 : -301;
    const full = { sigils: [2, 3] };
    for (let k = begin; k > (i === 2 ? -301 : -325); k--) {
      const a = icePath(full, x, k),
        u = icePath(full, x, k - 1);
      paths.quad(
        [x - 3.45, a, k],
        [x + 3.45, a, k],
        [x + 3.45, u, k - 1],
        [x - 3.45, u, k - 1],
        k % 2 ? 0xa9fcff : 0x8acfdc,
      );
      for (const side of [-1, 1]) {
        const q = x + side * 3.45;
        paths.pole(
          [q, a - 3.5, k],
          [q + 0.2 * side, a + 0.21 + sin(k * 3.5) ** 2, k],
          0.51,
          0.255,
          0x88c8ff,
          5,
        );
        paths.box(q, a + 0.025, k, 0.14, 0.12, 1.12, cream);
      }
    }
    bridge = paths.mount(group, paint.solid);
  }
  return (t, data) => {
    const powered = data.sigils?.includes(i) ?? false;
    halo.visible = diamond.visible = !powered;
    charge.visible = powered;
    if (bridge) bridge.visible = powered;
    diamond.position.set(x, y + 1.61 + sin(t * 2.15 + i) * 0.37, z);
    diamond.rotation.y = t * 1.42;
    if (dragon === 0) charge.scale.y = 0.94 + 0.2 * sin(t * 9.5 + i);
    if (dragon === 2) charge.rotation.y = t * 2;
  };
}
function ancientIsland(scene, paint) {
  const group = new T.Group();
  scene.add(group);
  const stoneBatch = new Batch(),
    light = new Batch();
  terrain(group, paint, stoneBatch, light);
  citadel(stoneBatch, light);
  const altars = shrines.map((s, i) => altar(group, paint, stoneBatch, light, s, i));
  stoneBatch.mount(group, paint.solid);
  light.mount(group, paint.flat);
  const particles = new Batch(),
    rng = random(91);
  for (let i = 0; i < 1500; i++) {
    const x = rng() * 140 - 70;
    particles.dot(
      [x, 8 + rng() * 32, -352 + rng() * 143],
      x < -18 ? 0xffc530 : x < 18 ? 0xeeffff : 0xf9a8ff,
      0.06 + rng() * 0.16,
    );
  }
  const ash = particles.mount(group, paint.leaf);
  return (p, t, data) => {
    group.visible = p.z < -48;
    if (!group.visible) return;
    for (const animate of altars) animate(t, data);
    ash.position.set(sin(t * 0.4) * 3.1, sin(t * 0.81) * 3.7, cos(t * 0.65) * 2.3);
  };
}

// Keep the large region lazy. In the south no dragon meshes or particle
// buffers are created until a player rides or the coast comes into view.
export function dragonScene(scene, paint, terrainRoot = scene) {
  const active = new Map(),
    resting = new Map(),
    casts = new Map();
  const moored = new Map(),
    landscape = groveEffects(scene, paint);
  let island;
  function cast(id, event, time) {
    if (
      ![event?.start, event?.end].every(
        (a) => Array.isArray(a) && a.length === 3 && a.every((v) => Number.isFinite(v) && abs(v) < 460),
      )
    )
      return;
    if (!Number.isInteger(event.type) || !dragons[event.type]) return;
    if (
      event.arcs !== undefined &&
      (!Array.isArray(event.arcs) ||
        event.arcs.length > 2 ||
        !event.arcs.every(
          (a) => Array.isArray(a) && a.length === 3 && a.every((n) => Number.isFinite(n) && abs(n) < 460),
        ))
    )
      return;
    landscape.impact(event, time);
    const previous = casts.get(id);
    const continuous = previous?.type === event.type && time - previous.refresh < 1.46;
    casts.set(id, { ...event, refresh: time, began: continuous ? previous.began : time });
  }
  function land(p, t, data) {
    if (p.z < -48) island ??= ancientIsland(terrainRoot, paint);
    island?.(p, t, data);
  }
  function update(p, self, others, data, t, dt, now, seats) {
    land(p, t, data);
    landscape.update(data, p, now, t);
    const nearby = new Set(),
      shown = new Set();
    paint.uniforms.breathGlow.value.w = 0;
    paint.uniforms.aurora.value = data.sigils?.length === shrines.length ? 1 : 0;
    function show(q, model) {
      const key = q.playerId;
      if (!onDragon(q) || hypot(q.x - p.x, q.z - p.z) > 126) return;
      shown.add(key);
      const d = dragons[q.dragon];
      if (hypot(q.x - d.x, q.z - d.z) < 26) nearby.add(q.dragon);
      let item = active.get(key);
      if (!item || item.type !== q.dragon) {
        item?.model.destroy();
        item?.arcs?.forEach((f) => f.destroy());
        item = { type: q.dragon, model: wyrm(scene, paint, q.dragon), fx: item?.fx };
        active.set(key, item);
      }
      if (q.downed) casts.delete(key);
      const v = casts.get(key),
        age = v ? t - v.began : 2;
      const glow =
        v?.type === q.dragon ? clamp((1.48 - t + v.refresh) * 6, 0, 1) * clamp(age * 13, 0, 1) : 0;
      const h = footing(data, q.x, q.z, q.y);
      const muzzle = item.model.draw(q, h, t, dt, false, glow, model.root);
      if (glow > 0 && v.victim && t - v.refresh < 0.75) {
        const target = v.victim === p.playerId ? p : others.get(v.victim)?.pose;
        if (target && onDragon(target)) v.end = [target.x, target.y + 2.55, target.z];
      }
      if (glow > 0) {
        item.fx ??= breathEffect(scene);
        item.fx.show(muzzle, v, age, glow, paint);
      } else item.fx?.hide();
      for (let i = 0; i < 2; i++) {
        const point = v?.arcs?.[i];
        if (
          !Array.isArray(point) ||
          point.length !== 3 ||
          !point.every((n) => Number.isFinite(n) && abs(n) < 460) ||
          !glow
        ) {
          item.arcs?.[i]?.hide();
          continue;
        }
        item.arcs ??= [];
        item.arcs[i] ??= breathEffect(scene);
        item.arcs[i].show(
          new T.Vector3().fromArray(i ? v.arcs[0] : v.end),
          { end: point, type: 2 },
          age,
          glow,
          paint,
        );
      }
    }
    for (const [key, item] of others)
      if (item.pending) {
        item.pose.playerId = key;
        show(item.pose, item.model);
      }
    show(p, self);
    for (const [key, item] of active)
      if (!shown.has(key)) {
        item.model.destroy();
        item.fx?.destroy();
        item.arcs?.forEach((f) => f.destroy());
        active.delete(key);
      }
    for (const [key, v] of casts) if (t - v.refresh > 1.54) casts.delete(key);
    for (const [owner, item] of moored) {
      const row = data.parked?.find((r) => r[0] === owner);
      if (
        seats.includes(owner) &&
        row &&
        item.key === row.join(',') &&
        hypot(item.q.x - p.x, item.q.z - p.z) < 95
      )
        continue;
      item.model.destroy();
      if (item.rope) {
        scene.remove(item.rope);
        item.rope.geometry.dispose();
      }
      moored.delete(owner);
    }
    for (const row of data.parked ?? []) {
      const owner = row[0];
      if (!seats.includes(owner)) continue;
      const q = parked(data, owner);
      if (owner === p.playerId || hypot(q.x - dragons[q.dragon].x, q.z - dragons[q.dragon].z) < 18)
        nearby.add(q.dragon);
      if (hypot(q.x - p.x, q.z - p.z) >= 95) continue;
      let item = moored.get(owner);
      if (!item) {
        item = {
          key: row.join(','),
          q,
          model: wyrm(scene, paint, q.dragon),
          rope: tether(scene, paint, q),
        };
        moored.set(owner, item);
      }
      item.model.draw(q, q.y, t, dt, true, 0);
    }
    dragons.forEach((d, id) => {
      if (hypot(p.x - d.x, p.z - d.z) > 69 || nearby.has(id) || !health(data, p.playerId, id, now)) {
        resting.get(id)?.hide();
        return;
      }
      if (!resting.has(id)) resting.set(id, wyrm(scene, paint, id));
      resting.get(id).draw({ ...d, yaw: 2.17, bank: 0, wingSpeed: 0, walk: 0 }, d.y, t, dt, true, 0);
    });
  }
  function aim(id, hit, t) {
    const v = casts.get(id);
    if (!v || !hit || v.type !== hit.type) return;
    if (v.mark < 0 || t - v.refresh > 0.76) v.end = hit.end;
    return v.end;
  }
  return {
    update,
    land,
    cast,
    aim,
    clear() {
      casts.clear();
      landscape.clear();
    },
  };
}
