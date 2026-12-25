// OWNER: town role. Town layout data. three.js coords: x/z on the ground in metres, y up; north = -z.
// Scale: characters are 1.78 m, eye 1.6 m, run 6.6 m/s (same as war). Spawn (plaza south-east) -> Bowyer/Tailor doors ~27/16 m,
// plaza -> gate ~19 m, plaza -> yard stand ~6 m.
// Room graph: plaza (spawn, Bowyer W, Tailor E, notice board, fountain) -> south training yard (stand + 40 m range)
//             and -> north gate road (Arena Gate). The old long main street is now the yard's shooting range.
// NPC ids are part of the contract ('town:interact' {npc}); positions/labels are the town role's to change.
const deg = a => a * Math.PI / 180;

export const TOWN = {
  speed: 6.6, // same as war CFG.SPEED
  playerR: 0.35,
  spawn: {
    x: 6.2,
    z: 10.6,
    yaw: -2.05
  }, // plaza south-east, facing the fountain (yaw: war convention, 0 = +x, -PI/2 = north)
  yardAt: {
    x: 0,
    z: 18.6,
    yaw: Math.PI / 2
  }, // town.enter({at:'yard'}): on the shooting line, facing down range (+z)
  arenaAt: {
    x: 0,
    z: -11.5,
    yaw: Math.PI / 2
  }, // back from a match: in front of the gate (outside its prompt radius), facing the plaza
  interactRadius: 2.9,
  // Walkable area = union of these shapes (minus obstacles). Shop paths overlap so the padded player can cross the seams.
  walk: {
    circles: [{
      x: 0,
      z: 0,
      r: 15
    }],
    rects: [{
        x0: -7.4,
        x1: 7.4,
        z0: 10,
        z1: 20.4
      }, // training-yard stand (the shooting line rail is at YARD.line)
      {
        x0: -3.1,
        x1: 3.1,
        z0: -20.0,
        z1: 0
      }, // gate road
      // Plaza aprons, doorways and the two shop floors, stopping at displays and counters.
      {
        x0: -17.75,
        x1: -12.5,
        z0: -3.7,
        z1: 3.7
      },
      {
        x0: -20,
        x1: -16.5,
        z0: -1.47,
        z1: 1.47
      },
      {
        x0: -24.25,
        x1: -19,
        z0: -3.02,
        z1: 3.02
      },
      {
        x0: 12.5,
        x1: 17.75,
        z0: -3.7,
        z1: 3.7
      },
      {
        x0: 16.5,
        x1: 20,
        z0: -1.47,
        z1: 1.47
      },
      {
        x0: 19,
        x1: 24.25,
        z0: -3.02,
        z1: 3.02
      },
    ],
  },
  rooms: [{
      id: 'plaza',
      exits: ['yard', 'gate'],
      grants: 'spawn, bowyer, tailor, notice board, fountain'
    },
    {
      id: 'yard',
      exits: ['plaza'],
      grants: 'shooting practice (targets 10-40 m, moving target, wind), best score'
    },
    {
      id: 'gate',
      exits: ['plaza'],
      grants: 'arena (war match)'
    },
  ],
  // The vendors face the plaza across their counters. Gate NPC stands beside the gate.
  npcs: [{
      id: 'bowyer',
      outfit: 'thornveil',
      label: 'Bowyer',
      sub: 'Bows',
      x: -24.83,
      z: 0,
      char: 'Ranger',
      labelY: 4.2
    },
    {
      id: 'tailor',
      outfit: 'voidweave',
      label: 'Tailor',
      sub: 'Armor',
      x: 24.83,
      z: -1.55,
      char: 'Cleric',
      labelY: 4.2
    },
    {
      id: 'arena',
      outfit: 'suncrest',
      label: 'Arena Gate',
      sub: 'Fight other players',
      x: 0,
      z: -18.4,
      char: 'Warrior',
      labelY: 8.6,
      gate: true
    },
  ],
  // Non-shop points of interest: prompt only, no event.
  sights: [{
    id: 'notice',
    x: -8.6,
    z: 9.4,
    r: 2.6,
    text: 'Notice: win coins in the Arena, spend them at the Bowyer and the Tailor. Practise in the yard.'
  }, ],
  fountain: {
    x: 0,
    z: 0,
    r: 3.3
  },
  trees: [{
    x: -11.4,
    z: 10.2,
    s: 1.15
  }, {
    x: 11.4,
    z: 10.4,
    s: 1.2
  }, {
    x: -8.4,
    z: -10.8,
    s: 1.0
  }, {
    x: 8.6,
    z: -10.6,
    s: 1.05
  }],
  lampPosts: [
    [-13.4, 5],
    [13.4, 5],
    [-12.6, -7.6],
    [12.6, -7.6],
    [-8.2, 13.6],
    [8.2, 13.6]
  ],
  // ambient walkers' waypoint graph (ids -> [x, z]); edges are straight walkable lines (checked by tools-free selfcheck)
  waypoints: {
    p0: [0, 11.6],
    n: [-6.6, 8.2],
    y1: [-5.2, 16.4],
    y2: [5.4, 16.6],
    r0: [6.5, 0],
    r60: [3.25, 5.6],
    r120: [-3.25, 5.6],
    r180: [-6.5, 0],
    r240: [-3.25, -5.6],
    r300: [3.25, -5.6],
    b: [-15.6, -1.95],
    t: [15.6, -1.95],
    g: [0, -14.5],
  },
  edges: [
    ['p0', 'y1'],
    ['p0', 'y2'],
    ['p0', 'n'],
    ['p0', 'r60'],
    ['p0', 'r120'],
    ['r0', 'r60'],
    ['r60', 'r120'],
    ['r120', 'r180'],
    ['r180', 'r240'],
    ['r240', 'r300'],
    ['r300', 'r0'],
    ['r180', 'b'],
    ['r0', 't'],
    ['r240', 'g'],
    ['r300', 'g']
  ],
  linger: {
    b: 7,
    t: 7,
    n: 5,
    g: 4,
    y1: 6,
    y2: 6
  }, // seconds walkers idle at a node (others 0.5-3 s)
  walkers: [{
      name: 'Rook',
      char: 'Rogue',
      outfit: 'emberfang'
    }, {
      name: 'Wren',
      char: 'Ranger',
      outfit: 'duskwing'
    },
    {
      name: 'Hawk',
      char: 'Monk',
      outfit: 'frostguard'
    }, {
      name: 'Fox',
      char: 'Wizard',
      outfit: 'thornveil'
    },
    {
      name: 'Moss',
      char: 'Warrior',
      outfit: 'suncrest'
    }, {
      name: 'Ivy',
      char: 'Cleric',
      outfit: 'voidweave'
    },
  ],
};

/** Houses (front = local +z). Plaza ring + both sides of the main street + a back row for depth. */
export function townHouses() {
  const H = [],
    ringR = 22.3;
  const ring = (angDeg, w, d, ex) => {
    const a = deg(angDeg),
      x = Math.cos(a) * ringR,
      z = Math.sin(a) * ringR;
    H.push({
      x,
      z,
      rot: Math.atan2(-x, -z),
      w,
      d,
      ...ex
    });
  };
  // west of the plaza (Bowyer's workshop)
  ring(126, 8.4, 8, {
    floors: 2,
    dormer: true
  });
  ring(153, 8.0, 7.6, {
    floors: 1
  });
  ring(180, 8.6, 8, {
    floors: 2,
    shop: 'bowyer',
    ground: 3.7,
    dormer: true
  });
  ring(207, 8.0, 7.6, {
    floors: 1,
    sign: 'mug'
  });
  ring(233, 8.2, 8, {
    floors: 2
  });
  // east (the Tailor's house)
  ring(54, 8.4, 8, {
    floors: 1,
    dormer: true
  });
  ring(27, 8.0, 7.6, {
    floors: 2
  });
  ring(0, 8.6, 8, {
    floors: 2,
    shop: 'tailor',
    ground: 3.7,
    dormer: true
  });
  ring(-27, 8.0, 7.6, {
    floors: 1
  });
  ring(-53, 8.2, 8, {
    floors: 2
  });
  // the training yard, framed by houses on both sides (fronts face the range at |x| = 11.5)
  [27.5, 36.5, 45.5, 54.5].forEach((z, i) => {
    H.push({
      x: -15.5,
      z,
      rot: Math.PI / 2,
      w: 8.3,
      d: 8,
      floors: i % 2 ? 1 : 2,
      dormer: i % 2 === 0,
      sign: i === 1 ? 'mug' : null
    });
    H.push({
      x: 15.5,
      z: z + 0.6,
      rot: -Math.PI / 2,
      w: 8.3,
      d: 8,
      floors: i % 2 ? 2 : 1,
      dormer: i % 2 === 1,
      sign: i === 2 ? 'swords' : null
    });
  });
  // closes the range behind the backstop (faces north, toward the shooters)
  H.push({
    x: -6,
    z: 75,
    rot: Math.PI,
    w: 10.4,
    d: 8,
    floors: 2,
    dormer: true,
    chimneyX: 3.2
  });
  H.push({
    x: 7,
    z: 76,
    rot: Math.PI,
    w: 9,
    d: 7.6,
    floors: 1
  });
  // a second row behind the first, seen over the gaps (cheap depth)
  for (const [x, z, r, f] of [
      [-27, 32, Math.PI / 2, 2],
      [27, 40, -Math.PI / 2, 1],
      [-27, 50, Math.PI / 2, 1],
      [27, 56, -Math.PI / 2, 2],
      [-31, 4, Math.PI / 2, 2],
      [31, -6, -Math.PI / 2, 2],
      [-28, 20, 2.3, 1],
      [28, 20, -2.3, 1],
      [-27, -20, 0.9, 1],
      [27, -20, -0.9, 2]
    ])
    H.push({
      x,
      z,
      rot: r,
      w: 8,
      d: 7.5,
      floors: f,
      lantern: false
    });
  return H;
}

/** Town wall + north gate (the Arena Gate). Towers at x = +-towerX, curtain wall along z. */
export const GATE = {
  z: -21,
  towerX: 5.7,
  towerR: 2.3,
  towerH: 9.5,
  openingHalf: 3.3,
  archY: 4.6,
  wallH: 6,
  wallTo: 24
};

/** Training yard (south of the plaza, on the old main street). three.js coords; the range runs toward +z.
 *  The player stands on the stand (walkable) behind the rail at z = line; distances are measured from the line. */
export const YARD = {
  zone: {
    x0: -7.4,
    x1: 7.4,
    z0: 14.2,
    z1: 20.6
  }, // inside = shooting enabled (yard:enter / yard:leave)
  line: 20.6, // the shooting-line rail
  gateZ: 14.2, // the yard's entrance arch, seen from the plaza
  range: {
    x0: -10.2,
    x1: 10.2,
    z1: 66
  }, // fence lines and the backstop wall
  backstop: {
    z: 66,
    h: 3.4
  },
  round: 10, // arrows per round
  // fixed targets: straw butt with painted rings, face radius R (m), centre height y; d = distance from the line
  targets: [{
      id: 't10',
      d: 10,
      x: -4.4,
      R: 0.62,
      y: 1.25
    },
    {
      id: 't20',
      d: 20,
      x: 3.9,
      R: 0.62,
      y: 1.3
    },
    {
      id: 't30',
      d: 30,
      x: -1.6,
      R: 0.7,
      y: 1.35
    },
    {
      id: 't40',
      d: 40,
      x: 4.4,
      R: 0.78,
      y: 1.4
    },
  ],
  mover: {
    id: 'mover',
    d: 25,
    R: 0.62,
    y: 1.45,
    x0: -7.6,
    x1: 7.6,
    speed: 0.21
  }, // slides on a rail across the range
  flags: [{
    x: 8.6,
    z: 21.4,
    h: 5.2
  }, {
    x: -9.1,
    z: 48,
    h: 6
  }], // wind flags (near the stand + down range)
  ringPts: [0, 2, 4, 6, 8, 10], // ring 1 (outer) .. 5 (bull); 0 = straw outside the rings
};