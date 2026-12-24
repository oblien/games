import { dragons, dragonLand } from './dragon-lands.js';

// Stable tree indices are shared by rendering, collision, ropes and elemental effects.
export function northernProps(random) {
  const rng = random(463);
  // Preserve the original placement after the 6 x 6 terrain tiles.
  for (let i = 0; i < 36 * 27 * 27 * 2; i++) rng();
  const result = [];
  for (const d of dragons) {
    result.push({ x: d.x + 7, z: -260, y: 11, h: 10, kind: 'pine', post: true });
    result.push({ x: d.x + 10, z: -263, y: dragonLand(d.x + 10, -263), h: 2.9, kind: 'crate' });
    result.push({ x: d.x + 14, z: -260, y: dragonLand(d.x + 14, -260), h: 2.9, kind: 'crate' });
  }
  for (let i = 0; i < 980; i++) {
    const x = rng() * 152 - 76,
      z = rng() * 146 - 353,
      y = dragonLand(x, z);
    if (y < 1.6 || dragons.some((d) => Math.hypot(d.x - x, d.z - z) < 12 || Math.abs(d.x - x) < 8))
      continue;
    const h = 3.9 + rng() * 11;
    const kind = i % 5 === 1 || Math.abs(x) > 55 ? 'rock' : i % 3 ? 'pine' : 'crystal';
    const width = kind === 'rock' ? 2 + rng() * 3 : 0;
    if (dragons.some((d) => Math.hypot(x - d.x - 11, z + 259) < 7)) continue;
    // Keep an open sightline from the frost terrace to Cinder's hitching pine.
    if (x > -30 && x < -8 && Math.abs(z + 249 - 0.344 * x) < 4.4) continue;
    result.push({ x, y, z, h, kind, width, i });
  }
  return result;
}
export const burnTime = 10;
export const regrowTime = 120;
export const burnLimit = 16;
export function groveIndex(items) {
  const index = new Map();
  items.forEach((v, id) => {
    v.id = id;
    const k = cell(v.x, v.z);
    if (!index.has(k)) index.set(k, []);
    index.get(k).push(v);
  });
  return function near(x, z, radius) {
    const out = [];
    const d = Math.ceil(radius / 16);
    for (let i = -d; i <= d; i++)
      for (let j = -d; j <= d; j++) {
        const group = index.get(cell(x, z) + i * 128 + j);
        if (group)
          for (const item of group)
            if ((item.x - x) ** 2 + (item.z - z) ** 2 <= radius ** 2) out.push(item);
      }
    return out;
  };
}
function cell(x, z) {
  return Math.floor(x / 16) * 128 + Math.floor(z / 16);
}
export function burnAge(data, id, now) {
  const fire = data?.burns?.find((row) => row[0] === id);
  if (!fire) return -1;
  const age = Math.max(0, (now - fire[1]) / 1000);
  return age >= regrowTime ? -1 : age;
}
export function validGroves(data, items) {
  const fires = data.burns ?? [];
  const parked = data.parked ?? [];
  if (!Array.isArray(fires) || fires.length > burnLimit || !Array.isArray(parked) || parked.length > 8)
    return false;
  const seen = new Set(),
    posts = new Set();
  for (const row of fires) {
    if (!Array.isArray(row) || row.length !== 2) return false;
    const [id, at] = row;
    if (
      !Number.isInteger(id) ||
      !items[id] ||
      seen.has(id) ||
      !Number.isSafeInteger(at) ||
      at < 0 ||
      at >= 1e13
    )
      return false;
    seen.add(id);
  }
  seen.clear();
  for (const row of parked) {
    if (!Array.isArray(row) || row.length !== 7) return false;
    const [owner, type, x, y, z, yaw, post] = row;
    if (
      typeof owner !== 'string' ||
      !/^(solo|[a-f0-9]{20})$/.test(owner) ||
      seen.has(owner) ||
      !row.slice(1).every(Number.isInteger) ||
      !dragons[type] ||
      Math.abs(x) > 2100 ||
      Math.abs(z) > 4000 ||
      y < 0 ||
      y > 770 ||
      Math.abs(yaw) > 315
    )
      return false;
    seen.add(owner);
    if (post === -1) continue;
    const t = items[post];
    if (!t || t.kind === 'crate' || posts.has(post) || Math.hypot(t.x - x / 10, t.z - z / 10) > 15)
      return false;
    posts.add(post);
  }
  return true;
}

// Small contact fires are transient, like the breath itself. An unbroken
// stream refreshes one patch instead of stacking particle systems.
export const patchLimit = 10;
export function contactFires(current, event, time) {
  if (event.type === 2) return current;
  const [x, y, z] = event.end;
  const keep = current.filter(
    (v) => v.until > time && Math.hypot(v.x - x, v.y - y, v.z - z) > (event.type === 1 ? 9 : 3.4),
  );
  if (event.type === 0 && event.impact === true && y > 0.11) keep.push({ x, y, z, until: time + 6 });
  return keep.slice(-patchLimit);
}
