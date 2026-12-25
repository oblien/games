import { burnAge, burnLimit, burnTime } from './groves.js';
import { health, damage, opponents } from './dragon-battle.js';
import { onDragon } from './dragon-lands.js';
import { breath, awaken } from './dragon-flight.js';
import { forest, nearbyTrees, footing, validPose, blocked } from './island.js';
const { hypot, abs, round, atan2, cos, sin } = Math;

export function parked(data, id) {
  const row = data.parked?.find((r) => r[0] === id);
  if (!row) return;
  const [owner, dragon, x, y, z, yaw, post] = row;
  return {
    owner,
    dragon,
    x: x / 10,
    y: y / 10,
    z: z / 10,
    yaw: yaw / 100,
    post,
    bank: 0,
    walk: 0,
    grounded: true,
  };
}
export function canRide(p, horse) {
  return (
    !!horse &&
    p.vehicle === -1 &&
    !onDragon(p) &&
    !p.flying &&
    p.grounded &&
    hypot(p.x - horse.x, p.z - horse.z) < 7.5 &&
    abs(p.y - horse.y) < 4
  );
}
export function hitch(data, p, id, now) {
  let nearest,
    dist = 14;
  for (const tree of nearbyTrees(p.x, p.z, 14)) {
    if (
      tree.kind === 'crate' ||
      burnAge(data, tree.id, now) >= 0 ||
      data.parked?.some((row) => row[0] !== id && row[6] === tree.id)
    )
      continue;
    const d = hypot(tree.x - p.x, tree.z - p.z);
    if (d < dist && abs(tree.y - footing(data, p.x, p.z, p.y)) < 3.85) {
      nearest = tree;
      dist = d;
    }
  }
  return nearest;
}
export function stableAction(data, kind, p, id, seats, now) {
  if (!seats.includes(id) || !validPose(p)) return;
  const rows = (data.parked ?? []).filter((row) => row[0] !== id && seats.includes(row[0]));
  if (kind === 'mount') {
    const q = parked(data, id);
    if (!canRide(p, q) || !health(data, id, q.dragon, now)) return;
    return { ...data, parked: rows };
  }
  if (kind !== 'hitch' && kind !== 'settle') return;
  if (!onDragon(p) || p.flying || !p.grounded || !health(data, id, p.dragon, now)) return;
  const y = Math.max(0.04, footing(data, p.x, p.z, p.y));
  if (abs(p.y - y) > 0.4) return;
  const tree = kind === 'hitch' ? hitch(data, p, id, now) : null;
  if (kind === 'hitch' && !tree) return;
  const yaw = tree ? atan2(tree.x - p.x, p.z - tree.z) : atan2(sin(p.yaw), cos(p.yaw));
  rows.push([
    id,
    p.dragon,
    round(p.x * 10),
    round(y * 10),
    round(p.z * 10),
    round(yaw * 100),
    tree?.id ?? -1,
  ]);
  return { ...data, parked: rows };
}
function splashTrees(data, hit, now) {
  const [x, y, z] = hit.end;
  const cold = hit.type === 1;
  const changed = [];
  const burns = (data.burns ?? []).filter(([id]) => burnAge(data, id, now) >= 0);
  if (hit.type === 0 && !hit.impact && hit.prop === null) return;
  const items = nearbyTrees(x, z, cold ? 8 : 5.7);
  for (const t of items) {
    if (y < t.y - 1 || y > t.y + t.h + 4.8) continue;
    if (data.parked?.some((row) => row[6] === t.id)) continue;
    const age = burnAge(data, t.id, now);
    if (cold ? age < 0 : age >= 0) continue;
    if (hit.type === 2 && t.kind !== 'crate') continue;
    changed.push(t.id);
  }
  if (!changed.length) return;
  hit.changed = changed.slice(0, 8);
  const next = cold
    ? burns.filter(([id]) => !hit.changed.includes(id))
    : [...burns, ...hit.changed.map((id) => [id, now - (hit.type === 2 ? burnTime * 1000 : 0)])].slice(
        -burnLimit,
      );
  return { ...data, burns: next };
}
// All damage, world changes, and secondary bolts are resolved from the
// host's last accepted poses. The request only contains the aim direction.
export function castAt(data, p, angle, tilt, id, players, seats, lookup, now) {
  if (
    !players.includes(id) ||
    !onDragon(p) ||
    !health(data, id, p.dragon, now) ||
    parked(data, id)?.dragon === p.dragon
  )
    return;
  const targets = opponents(data, id, players, lookup, now);
  const hit = breath(data, p, angle, tilt, targets, now);
  if (!hit) return;
  hit.from = id;
  hit.at = now;
  let next = awaken(data, hit);
  const victim = targets.find((v) => v.id === hit.victim);
  if (victim) next = damage(data, victim.id, victim.q.dragon, seats, now);
  else if (hit.mark < 0) next = splashTrees(data, hit, now);
  if (hit.type === 2) {
    let origin = hit.end;
    const struck = new Set([id, hit.victim]);
    for (let i = 0; i < 2; i++) {
      let nearest,
        range = 16;
      for (const { id: other, q } of targets) {
        if (struck.has(other)) continue;
        const x = q.x - origin[0],
          y = q.y + 2.55 - origin[1],
          z = q.z - origin[2];
        const d = hypot(x, y, z);
        if (d > range) continue;
        let clear = true;
        for (let k = 0.7; k < d; k += 0.7) {
          const a = origin[0] + (x * k) / d,
            b = origin[1] + (y * k) / d,
            c = origin[2] + (z * k) / d;
          if (b <= footing(data, a, c, b) || blocked(a, c, b, 0, null, data, now)) {
            clear = false;
            break;
          }
        }
        if (clear) {
          nearest = { id: other, q };
          range = d;
        }
      }
      if (!nearest) break;
      const { id: other, q } = nearest;
      struck.add(other);
      origin = [q.x, q.y + 2.55, q.z];
      (hit.arcs ??= []).push(origin);
      next = damage(next ?? data, other, q.dragon, seats, now);
    }
  }
  return { hit, next };
}
