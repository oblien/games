import { clamp, distance, random } from './map.js';

// The county is centred on the windmill island. The Dragon Lands extend a
// further 165 m north, so a map centred at (0,0) would crop the citadel.
export const mapCenter = -82;
export const mapSize = 608;
export const openingRadius = 296;
export const dropTime = 7;
export const dropHeight = 62;
export const choosing = (s) => !!s?.field.wide && s.time < dropTime && s.winner === null;
// Ease the camera arm, lens and pitch against height, so steering and
// diving can change the length of the descent without a cut on contact.
export function lift(p, field) {
  if (!p?.chute || !field?.wide) return 0;
  const h = clamp((p.y - field.ground(p.x, p.z)) / dropHeight, 0, 1);
  return h * h * (3 - 2 * h);
}
export const inWorld = (x, z, r = 0) =>
  x * x + z * z <= (212 - r) ** 2 || x * x + (z + 280) ** 2 <= (98 - r) ** 2;

export const districts = [
  ['Citadel', 0, -332],
  ['Forge', -44, -247],
  ['Spire', 44, -247],
  ['North Star', 0, -163],
  ['High Pines', -96, -134],
  ['Red Cliffs', 91, -130],
  ['Fox Hollow', 151, -46],
  ['Honey Fields', 151, 57],
  ['East Pier', 82, 142],
  ['Blossom Bay', 0, 166],
  ['Sunset Pier', -84, 141],
  ['Lagoon', -150, 54],
  ['West Ridge', -155, -49],
  ['Mill Meadow', -4, 9],
  ['West Pass', -80, 0],
  ['Range', 87, 2],
  ['North Loop', 0, -83],
  ['Overpass', -2, 86],
].map(([name, x, z]) => ({ name, x, z }));

export function nearestSite(field, p) {
  let best,
    nearest = Infinity;
  for (const a of field.sites) {
    const d = distance(p, a);
    if (d < nearest) {
      best = a;
      nearest = d;
    }
  }
  return best;
}

// Pick the site farthest from its closest rival, with seeded tie breaking.
// Build the whole roster first so the same seed produces the same loot and
// landing sites on the host, a new guest and a returning guest.
export function distribute(field, teams, seed) {
  const rand = random((seed * 2654435761) >>> 0);
  const chosen = [];
  while (chosen.length < teams) {
    let pick,
      score = -1;
    for (const a of field.sites) {
      let separation = 700;
      for (const b of chosen) separation = Math.min(separation, distance(a, b));
      const rank = separation * (0.94 + rand() * 0.06);
      if (rank > score) {
        pick = a;
        score = rank;
      }
    }
    chosen.push(pick);
  }
  return chosen;
}

export function approach(site, partner) {
  const { x, z } = partner ? site.mate : site;
  const yaw = Math.atan2(-x, z + 21);
  return { x, z, yaw };
}

export function occupied(s, team, site) {
  return s.players.some((p) => p.team !== team && !p.bot && distance(p, site) < 26);
}

// A party shares one district. A human reservation always beats a bot, but
// never displaces a different human party. No coordinate from a client is
// used directly for a spawn.
export function selectSite(s, p, index) {
  if (!choosing(s) || !p.chute || !Number.isInteger(index)) return;
  const f = s.field,
    site = f.sites[index];
  if (!site || occupied(s, p.team, site)) return;
  const old = nearestSite(f, p);
  if (old === site) return;
  const other = s.players.find((q) => q.team !== p.team && distance(q, site) < 26);
  for (const q of s.players) {
    const destination = q.team === p.team ? site : q.team === other?.team ? old : null;
    if (!destination) continue;
    const a = approach(destination, s.duos && q.index % 2);
    Object.assign(q, a, { y: f.ground(a.x, a.z) + dropHeight, vx: 0, vy: 0, vz: 0 });
    q.control.yaw = q.yaw;
  }
}

// The first circle encloses every coast, even while choosing a drop. The
// longest move happens while the ring is still wide and damage is light.
// Later circles contract onto dry ground, with no jumps at phase changes.
export function islandCircles(seed, field) {
  const rng = random((seed * 2654435761 + 341) >>> 0);
  const plan = [{ x: 0, z: mapCenter, r: openingRadius, end: 0 }];
  const finish = field.sites[Math.floor(rng() * field.sites.length)];
  let target = field.clearPoint(finish.x + 36 * (rng() - 0.5), finish.z + 36 * (rng() - 0.5), 1.2);
  // Leave enough slack for the 70 -> 33 contraction to reach the final
  // dry patch even when the district lies on the outermost shore.
  if (distance(target, plan[0]) > 259) target = { x: finish.x, z: finish.z };
  // A convex path to the final area keeps every successive ring nested.
  // Intermediate centres can cross the channel. The last three must be dry.
  for (const [wait, end, r] of [
    [56, 89, 203],
    [101, 133, 126],
    [146, 174, 70],
    [184, 204, 33],
    [211, 224, 13],
    [230, 239, 0],
  ]) {
    const prev = plan.at(-1),
      room = prev.r - r;
    const d = distance(target, prev),
      toward = clamp((d - r * 0.52) / (d || 1), 0, 1);
    const step = Math.min(d * toward, room * 0.995);
    const a = Math.atan2(target.x - prev.x, target.z - prev.z);
    let p = { x: prev.x + Math.sin(a) * step, z: prev.z + Math.cos(a) * step };
    if (r <= 33) {
      const q = r ? field.clearPoint(p.x, p.z, 1) : target;
      p = distance(q, prev) <= room && distance(q, target) <= Math.min(r, 19.9) ? q : target;
    }
    plan.push({ ...p, r, wait, end });
  }
  return plan;
}
