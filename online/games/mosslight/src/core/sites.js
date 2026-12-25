// Every place the festival uses. x, z in metres, y up. Yaw 0 looks to -z (north), like all rules in src/rules.
// No imports: the ground rules read `stages` from here.

/**
 * The shell of Old Mossback as terraces, highest first. Steps of 0.46 m can be walked, also out of the water. Everybody takes him for a mossy islet until the finale.
 * The model in cast/ follows these steps, the finale stands on them. Head towards the beach (yaw 2.27), 22 m from nose to tail, flippers in the water.
 */
export const SHELL = [
  { r: 2.2, y: 2.88 },
  { r: 3.2, y: 2.42 },
  { r: 4.1, y: 1.96 },
  { r: 5, y: 1.5 },
  { r: 5.8, y: 1.04 },
  { r: 6.6, y: 0.58 },
  { r: 7.4, y: 0.12 },
].map((d) => ({ id: 'shell', x: -57, z: -19, ...d }));
/** Permanent round decks people can stand on. The Lily Stage is a giant water lily in the west channel. */
export const stages = [{ id: 'lily', x: -53, z: 31, r: 10.5, y: 1.2 }, ...SHELL];

/** @type {Record<string, {name:string, x:number, z:number, y:number, r:number}>} r: how far the action spreads */
export const SITES = {
  green: { name: 'Festival Green', x: -2, z: 14.5, y: 1.9, r: 16 },
  lily: { name: 'Lily Stage', x: -53, z: 31, y: 1.2, r: 10.5 },
  bridge: { name: 'Cedar Bridge', x: 7.9, z: 5, y: 2.9, r: 30 },
  meadow: { name: 'Blossom Meadow', x: 2, z: 5, y: 2, r: 32 },
  sunspire: { name: 'Sunspire', x: 51, z: -7, y: 19, r: 8.4 },
  paddock: { name: 'The Paddock', x: 101, z: 38, y: 4.8, r: 17 },
  coast: { name: 'Coast Road', x: -2, z: 137, y: 7.3, r: 145 },
  rings: { name: 'Wind Rings', x: 0, z: 0, y: 17, r: 60 },
  dragons: { name: 'Dragon Lands', x: 0, z: -290, y: 14, r: 70 },
  cove: { name: "Mossback's Cove", x: -57, z: -19, y: 0, r: 28 },
  lawn: { name: 'Lighthouse Lawn', x: 17, z: -10, y: 4.4, r: 11 },
};

export const BELL = [-2, 13];
export const LIGHTHOUSE = { x: 28, z: -18, y: 4.4, top: 15.5 };

export const FOUNTAINS = [
  { x: -10, z: 6, y: 1.0, name: 'West' },
  { x: 7.9, z: 5, y: 2.9, name: 'Bridge' },
  { x: 25, z: 5, y: 1.4, name: 'East' },
];
export const CARTS = [
  { x: -10, z: 6 },
  { x: 17.5, z: 5.5 },
  { x: -2, z: 22 },
  { x: 0.5, z: -19.5 },
];
export const PADDOCK = { x: 101, z: 38, y: 4.8, flat: 14, fence: 17 };
/** Four 7 x 7 building plots inside the flat paddock, corner of each plot. */
export const PLOTS = [
  { x: 92, z: 29 },
  { x: 103, z: 29 },
  { x: 92, z: 40 },
  { x: 103, z: 40 },
];
export const COVE = { x: -57, z: -19, water: 11.5, beach: { x: -43.5, z: -8 }, ledge: { x: -31.5, z: -25, y: 9.7 } };

/** Where the group lands at each site: n places on a circle around the centre, all looking inwards. */
export function ring(site, n, radius = 5, turn = 0) {
  const s = typeof site === 'string' ? SITES[site] : site;
  return Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * Math.PI * 2;
    return { x: s.x + Math.sin(a) * radius, z: s.z - Math.cos(a) * radius, yaw: a + Math.PI };
  });
}
