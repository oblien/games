import * as T from 'three';
import { shrines } from '../rules/dragon-lands.js';
import { reach } from '../rules/dragon-flight.js';
import { nearbyTrees, clamp } from '../rules/island.js';
import { burnAge, burnTime } from '../rules/groves.js';
const { atan2, hypot } = Math;

export function sight(p, x, y, z) {
  return {
    angle: atan2(x - p.x, p.z - z),
    tilt: clamp(atan2(p.y + 4 - y, hypot(x - p.x, z - p.z)), -1.47, 1.47),
  };
}
export function targetsFor(data, p, rivals, now) {
  const list = [];
  function add(key, label, x, y, z, priority) {
    const distance = hypot(x - p.x, y - p.y - 4, z - p.z);
    if (distance < 2 || distance > reach[p.dragon]) return;
    list.push({ key, label, x, y, z, priority, distance });
  }
  for (const { id, q } of rivals) add(id, 'Dragon', q.x, q.y + 2.55, q.z, 0);
  for (const t of nearbyTrees(p.x, p.z, reach[p.dragon])) {
    if (data.parked?.some((row) => row[6] === t.id)) continue;
    const age = burnAge(data, t.id, now);
    const damaged = age >= 0;
    if ((p.dragon === 1) !== damaged) continue;
    const crate = t.kind === 'crate';
    if (p.dragon === 2 && !crate) continue;
    add(
      'tree' + t.id,
      crate ? 'Crates' : age >= burnTime ? 'Stump' : age >= 0 ? 'Fire' : 'Tree',
      t.x,
      t.y + (age >= burnTime ? 0.84 : t.h * 0.58),
      t.z,
      crate && p.dragon !== 2 ? 2 : 1,
    );
  }
  for (const [i, s] of shrines.entries())
    if (s.dragon === p.dragon && !data.sigils?.includes(i))
      add('stone' + i, s.name, s.x, s.y + 1.6, s.z, 3);
  return list;
}
export function chooseTarget(list, current, clear = () => true) {
  list.sort((a, b) => a.priority - b.priority || a.distance - b.distance);
  // One final press breaks lock. Limit cycling in the middle of a forest.
  const choices = list.filter((v, i) => i < 5 || v.priority === 0 || v.priority === 3);
  const i = choices.findIndex((t) => t.key === current);
  return choices.slice(i + 1).find(clear);
}
export function touchAim(camera, p, x, y, list) {
  const point = new T.Vector3();
  const ray = new T.Raycaster();
  ray.setFromCamera({ x, y }, camera);
  let nearest = 0.155;
  let found;
  for (const t of list) {
    point.set(t.x, t.y, t.z).project(camera);
    if (point.z < 0 || point.z >= 1) continue;
    const error = hypot((point.x - x) * camera.aspect, point.y - y);
    if (error < nearest) {
      nearest = error;
      found = t;
    }
  }
  if (found) return sight(p, found.x, found.y, found.z);
  // Intersect the actual screen ray with the dragon's range sphere.
  const sphere = new T.Sphere(new T.Vector3(p.x, p.y + 4, p.z), reach[p.dragon]);
  if (!ray.ray.intersectSphere(sphere, point)) ray.ray.at(44, point);
  return sight(p, point.x, point.y, point.z);
}
