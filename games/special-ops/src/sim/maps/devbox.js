// devbox.js: a small test map with one of everything the body, the rays and the navigation
// must get right. It is not offered to players (maps/index.js leaves it out of MAP_ORDER);
// tools/test_core.mjs walks it and the dev pages draw it.
//
// Exports: MAP_DEVBOX (a map definition, see mapkit.js).
//
// A 30 by 20 m floor (x -15..15, z -10..10) inside four walls:
//   west    team A's starts, a free-standing wall, a box turned 30 degrees (2 m: nobody gets on top),
//           a 0.3 m kerb (walked over) and a 0.6 m ledge (too high to step)
//   north   a 2.6 m platform against the wall, a ramp up to it from the west, stairs from the east;
//           south of it a closed container whose roof is level with the platform (the step) and beside
//           that a taller closed container (2.9 m) that is reached only over the step
//   south   a hollow container open at both ends
//   east    team B's starts, a low beam (1.75 m: crouch under it), a round pillar

import { mkMap, mkBox, mkRamp, mkStairs, mkCyl, mkContainer, mkSpawn, mkCam, mkSearch, mkYawFromFwd, mkFinish } from '../mapkit.js';

export const MAP_DEVBOX = devbox_build();

function devbox_build() {
  const d = mkMap('devbox', 'Test Box');
  d.blurb = 'One of everything, for tests.';
  d.ground = { m: 'concrete', size: 60, tint: null };
  d.bounds = { min: [-15, 0, -10], max: [15, 8, 10] };

  // The four walls stand just outside the floor.
  const wall = { m: 'concrete_dark' };
  mkBox(d, [-15.4, 0, -10.4], [15.4, 3.2, -10], wall);
  mkBox(d, [-15.4, 0, 10], [15.4, 3.2, 10.4], wall);
  mkBox(d, [-15.4, 0, -10], [-15, 3.2, 10], wall);
  mkBox(d, [15, 0, -10], [15.4, 3.2, 10], wall);

  // West.
  mkBox(d, [-10.15, 0, -5], [-9.85, 3, -1], { m: 'brick', tag: 'wall' });
  mkBox(d, [-6.5, 0, -4], [-4.5, 2, -2], { m: 'wood', yaw: Math.PI / 6, tag: 'turned' });
  mkBox(d, [-12, 0, 3.5], [-7, 0.3, 5], { m: 'concrete', tag: 'kerb' });
  mkBox(d, [-12, 0, 6.5], [-7, 0.6, 8.5], { m: 'concrete', tag: 'ledge' });

  // North: the platform with its two ways up.
  mkBox(d, [-2, 0, -10], [2, 2.6, -6.5], { m: 'concrete', tag: 'platform' });
  mkRamp(d, [-8, 0, -9.5], [-2, 2.6, -7], 0, { m: 'metal_painted', tag: 'ramp' });
  mkStairs(d, [2, 0, -9.3], [6.5, 2.6, -7.3], 2, { m: 'grate' });
  mkContainer(d, [-1.22, 0, -6.5], [1.22, 2.6, -0.44], { color: '#2f5d8a', tag: 'step' });
  mkContainer(d, [1.22, 0, -5.2], [3.66, 2.9, 0.86], { color: '#8a3b2f', tag: 'top' });

  // South: walk through it.
  mkContainer(d, [-3.03, 0, 3], [3.03, 2.6, 5.44], { color: '#3d6b45', hollow: true, open: 'both', tag: 'hollow' });

  // East.
  mkBox(d, [6, 1.75, 2.2], [11, 2.05, 3.8], { m: 'metal_bare', tag: 'beam' });
  mkBox(d, [5.7, 0, 2.2], [6, 2.05, 3.8], { m: 'metal_bare' });
  mkBox(d, [11, 0, 2.2], [11.3, 2.05, 3.8], { m: 'metal_bare' });
  mkCyl(d, 8.5, 0, -2.5, 0.6, 3, { m: 'concrete', tag: 'pillar' });

  const east = -Math.PI / 2;   // looking along +x
  const west = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    mkSpawn(d, 'a', -13.5, 0, -3 + i * 2, east);
    mkSpawn(d, 'b', 13.5, 0, -3 + i * 2, west);
  }
  mkSpawn(d, 'any', -12.5, 0, -8, east);
  mkSpawn(d, 'any', -6, 0, 1.5, east);
  mkSpawn(d, 'any', 6, 0, 7.5, west);
  mkSpawn(d, 'any', 12, 0, -7, west);

  mkCam(d, 14.5, 5.5, 9.5, mkYawFromFwd(-14.5, -9.5), -0.4, { name: 'CAM 01 BOX' });

  mkSearch(d, -6, 0, 1.5);
  mkSearch(d, 0, 0.14, 4.22);
  mkSearch(d, 8.5, 0, 6.5);
  mkSearch(d, 0, 2.6, -8);
  return mkFinish(d);
}
