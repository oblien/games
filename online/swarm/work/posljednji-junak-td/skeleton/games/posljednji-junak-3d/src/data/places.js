// Camp and Megdan floors as data: the rules collide with it, the picture builds it. The 24 mission maps are in maps.js.
const rock = (x, y, r, kind, angle = 0) => ({ x, y, r, kind, place: null, angle, bridge: null });

/** Walkable: |x| <= 420, |y| <= 300. The road enters at the bottom. */
export const CAMP = {
  half: { x: 420, y: 300 },
  arrive: { x: 0, y: 330 }, // newcomers run in from here
  spots: [{ x: -78, y: 44, a: -0.5 }, { x: -28, y: 72, a: -1.3 }, { x: 28, y: 72, a: -1.9 }, { x: 78, y: 44, a: -2.6 }],
  fire: { x: 0, y: -18 },
  dummy: { x: 178, y: -52 }, // scarecrow, foe kind 'dummy'
  chalk: { x: -218, y: 78, r: 96 }, // heroes inside this ring may hit each other, no damage, only push
  hay: { x: 262, y: 128, r: 40 }, // whoever lands here sticks in the hay for BOOST.wet
  rocks: [
    rock(0, -18, 24, 'fire'), rock(-128, -196, 42, 'tent', 0.3), rock(20, -238, 42, 'tent', 0), rock(158, -212, 42, 'tent', -0.3), rock(-318, -168, 46, 'hut', 0.2), rock(66, -132, 16, 'rack'), rock(-42, -128, 10, 'banner'),
    rock(262, 128, 36, 'haycart', -0.4), rock(356, -128, 26, 'pine'), rock(-392, 214, 26, 'pine'), rock(392, 252, 24, 'pine'), rock(-392, -20, 22, 'logs'),
  ],
};
/** Solid things around a Megdan floor. The floor itself is ARENAS in content.js plus world.ring. Spots: heroes start on 55% of the radius, evenly spread, looking to the middle. */
export const RINGS = {
  guvno: { rocks: [], crowd: 'hay' }, // stone floor, knee-high lip, hay ring, villagers and stacks outside the fall zone
  bridge: { rocks: [], crowd: 'banks' }, // long stone bridge, river below on both long sides
  lake: { rocks: [], crowd: 'shore' }, // ice plate on a black lake, pines and snow around
  roof: { rocks: [], crowd: 'walls' }, // tower roof, battlements knocked down, hay carts far below
};
export const startSpot = (ring, i, n) => {
  const a = -Math.PI / 2 + (i * Math.PI * 2) / Math.max(2, n);
  const rx = ring.shape === 'box' ? ring.w * 0.3 : ring.r * 0.55, ry = ring.shape === 'box' ? Math.min(ring.h * 0.3, rx) : ring.r * 0.55;
  return { x: ring.x + Math.cos(a) * rx, y: ring.y + Math.sin(a) * ry, a: a + Math.PI };
};
