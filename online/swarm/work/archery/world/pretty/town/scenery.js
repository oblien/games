import {
  shopShell,
  furnishShops
} from './shops.js';
import {
  streets,
  gateHouse
} from './joinery.js';
// OWNER: town role. Builds the static town (ground, houses, wall + Arena Gate, stalls, fountain, props, trees, sky)
// and the training yard's static parts (yard.js yardStatic) in the same merged build.
// buildTown(scene, {isTouch}) -> { colliders: [{x, z, r}], labels: [{id, sprite}] }
import {
  landscape,
  masonry
} from '../shared/vista.js';
import {
  STYLIZED
} from '../shared/style.js';
import {
  mountainRange
} from '../shared/range.js';
import {
  comfort
} from '../fx/comfort.js';
import {
  dressWorld
} from '../shared/highlands.js';
import THREE from '../shared/three.js';
import {
  makeRng
} from '../shared/textures.js';
import {
  TOWN,
  GATE,
  YARD,
  townHouses
} from './layout.js';
import {
  yardStatic,
  yardMaterials,
  YARD_COLLIDERS
} from './yard.js';
import {
  createBuilder,
  townMaterials,
  house,
  barrel,
  lantern,
  curtainWall,
  tower,
  leafyTrees,
  skyDome,
  hills,
  afternoonLight,
  PALETTE,
  hex
} from './builder.js';
import {
  atlasUV,
  ATLAS,
  labelTexture,
  timberTex,
  leadedGlass
} from './textures.js';
import {
  addFountain
} from './fountain.js';
import {
  townDetails
} from './details.js?plaza=4';

// The same five limestone shades as the fountain coping (tools/blender/fountain.py).
const limestone = ['#f4e2c5', '#e8d0ae', '#f9eacf', '#f0dbbd', '#f4dfbf'].map(hex);

export function buildTown(scene, {
  isTouch = false
} = {}) {
  const rr = makeRng(101),
    B = createBuilder({
      cutStone: true
    }),
    mats = {
      ...townMaterials(),
      ...yardMaterials()
    };
  mats.cobble.color.set(0xe6cda9);
  mats.roof.color.set(0xffeebc);
  mats.pane = new THREE.MeshStandardMaterial({
    map: leadedGlass(),
    vertexColors: true,
    roughness: .34,
    emissive: 0x120e0a
  });
  // Reuse the loaded limestone image for the upper storeys without changing the arena's timber.
  const stoneMap = mats.stone.map;

  function fillTimber() {
    stoneMap.removeEventListener('load', fillTimber);
    mats.timber.map = timberTex(stoneMap.image);
    if (mats.timber.bumpMap) mats.timber.bumpMap = mats.timber.map;
  }
  if (stoneMap.image) fillTimber();
  else stoneMap.addEventListener('load', fillTimber);
  const colliders = [];
  const pick = arr => arr[Math.floor(rr() * arr.length)];

  /* ground */
  B.frame();
  B.quad('grass', [-260, 0, 260], [260, 0, 260], [260, 0, -260], [-260, 0, -260], [-65, -65, 65, 65]);
  // the plaza is paved (details.js: flagstones, kerb, cobbled band); the dirt road starts under the Arena Gate
  B.quad('dirt', [-3.4, 0.02, -20.6], [3.4, 0.02, -20.6], [3.4, 0.02, -140], [-3.4, 0.02, -140], [-3.4 / 6, 20.6 / 6, 3.4 / 6, 140 / 6]);

  /* houses */
  const houses = [];
  for (const h of townHouses()) {
    B.frame(h.x, 0, h.z, h.rot);
    const door = h.door != null ? h.door : (rr() < 0.5 ? -1 : 1) * h.w / 4;
    const home = {
      ...h,
      roof: pick(PALETTE.roofs),
      plaster: pick(PALETTE.plaster),
      stone: pick(limestone),
      dormerX: (rr() - .5) * 2,
      door,
      windows: [-door],
      signX: door + Math.sign(-door || 1) * 1.6
    };
    houses.push(home);
    // The street-facing houses get their own framed dormers in streets().
    if (h.shop) shopShell(B, home);
    house(B, {
      ...home,
      dormer: false,
      leaded: true
    });
  }

  streets(B, houses);

  /* town wall + the Arena Gate (north) */
  B.frame();
  const g = GATE,
    wallCol = limestone[3];
  tower(B, -g.towerX, g.z, g.towerR, g.towerH, PALETTE.roofs[3], limestone[0]);
  tower(B, g.towerX, g.z, g.towerR, g.towerH, PALETTE.roofs[3], limestone[0]);
  B.box('stone', -g.towerX + 1.2, g.archY, g.z - 1.2, g.towerX - 1.2, g.wallH + 1, g.z + 1.2, {
    courses: true,
    su: 2,
    col: wallCol,
    faces: '-z+x-x'
  });
  for (let x = -g.towerX + 1.4; x < g.towerX - 1.6; x += 1.4) B.box('stone', x, g.wallH + 1, g.z + 0.85, x + 0.8, g.wallH + 1.7, g.z + 1.2, {
    su: 2,
    col: wallCol
  });
  // closed oak gate with iron straps
  B.box('wood', -g.openingHalf, 0, g.z - 0.3, g.openingHalf, g.wallH, g.z + 0.15, {
    su: 1.8,
    col: hex('#f0c8a0')
  });
  for (const y of [0.8, 2.3, 3.8]) B.box('iron', -g.openingHalf, y, g.z + 0.15, g.openingHalf, y + 0.16, g.z + 0.2, {});
  B.box('iron', -0.05, 0, g.z + 0.15, 0.05, g.wallH, g.z + 0.21, {});
  curtainWall(B, -g.towerX - 2, g.z, -g.wallTo, g.z, g.wallH, 1.3, wallCol);
  curtainWall(B, g.towerX + 2, g.z, g.wallTo, g.z, g.wallH, 1.3, wallCol);
  gateHouse(B, g, wallCol);
  // banners on the towers, facing the plaza
  {
    const uv = atlasUV(ATLAS.bannerRed);
    for (const s of [-1, 1]) {
      const x = s * g.towerX,
        z = g.z + g.towerR + 0.205;
      B.quad('sign', [x - 0.75, 4.6, z], [x + 0.75, 4.6, z], [x + 0.75, 7.6, z], [x - 0.75, 7.6, z], uv);
      B.box('iron', x - 0.9, 7.6, z - 0.05, x + 0.9, 7.68, z + 0.05, {});
    }
  }
  lantern(B, -g.openingHalf - 0.6, 2.6, g.z + 1.25, true);
  lantern(B, g.openingHalf + 0.6, 2.6, g.z + 1.25, true);

  /* the war arena, visible far beyond the gate: a walled courtyard */
  {
    const z0 = -110,
      z1 = -160,
      x0 = -36,
      x1 = 36,
      col = hex('#e6ddd0');
    curtainWall(B, x0, z0, x1, z0, 7, 1.4, col);
    curtainWall(B, x1, z0, x1, z1, 7, 1.4, col);
    curtainWall(B, x0, z1, x0, z0, 7, 1.4, col);
    for (const [x, z] of [
        [x0, z0],
        [x1, z0],
        [x0, z1],
        [x1, z1]
      ]) tower(B, x, z, 3, 13, PALETTE.roofs[3], col);
    B.box('stone', -4, 0, z0 - 0.9, 4, 9, z0 + 0.9, {
      courses: true,
      su: 2,
      col
    });
  }

  masonry(scene, [
    [-2.9, 4.64, -19.71, 0, 1.38, 2.1],
    [2.95, 4.64, -19.71, 0, 1.24, 1.68],
    [-9.8, 6.04, -20.29, 0, 3.1, 2.6],
    [10.6, 6.04, -20.29, 0, 4.5, 2.4],
  ]);
  /* fountain */
  const animateFountain = addFountain(scene, TOWN.fountain, mats);
  colliders.push({
    ...TOWN.fountain
  });

  /* notice board */
  for (const s of TOWN.sights) {
    B.frame(s.x, 0, s.z, Math.atan2(-s.x, -s.z));
    B.box('wood', -1.1, 0, -0.08, -0.95, 2.6, 0.08, {
      su: 1
    });
    B.box('wood', 0.95, 0, -0.08, 1.1, 2.6, 0.08, {
      su: 1
    });
    B.box('wood', -1.0, 0.9, -0.05, 1.0, 2.3, 0.04, {
      su: 1.2,
      col: hex('#8a5f3c')
    });
    B.quad('sign', [-0.92, 0.98, 0.05], [0.92, 0.98, 0.05], [0.92, 2.22, 0.05], [-0.92, 2.22, 0.05], atlasUV(ATLAS.notices));
    B.push().sub(0, 0, 0, 0);
    B.gable('roof', 0, 0, 2.6, 0.45, 2.55, 0.6, PALETTE.roofs[1]);
    B.pop();
    colliders.push({
      x: s.x,
      z: s.z,
      r: 1.0
    });
  }

  /* lamp posts; barrels, crates and hay around the plaza edge */
  B.frame();
  for (const [x, z] of TOWN.lampPosts) {
    lantern(B, x, 0, z, false);
    colliders.push({
      x,
      z,
      r: 0.25
    });
  }
  for (const [x, z] of [
      [-13.6, 7.2],
      [-13.2, 8.0],
      [13.5, 7.4]
    ]) barrel(B, x, z, 0, 1.07);
  for (const [x, z, s] of [
      [13.9, 6.2, 0.7],
      [-14.1, 6.2, 0.6]
    ]) B.box('wood', x - s / 2, 0, z - s / 2, x + s / 2, s, z + s / 2, {
    su: 1
  });

  /* training yard (fence, shooting line, butts, mover rail, backstop, flag poles) */
  yardStatic(B, makeRng(303));
  colliders.push(...YARD_COLLIDERS);

  /* detail pass: paving, kerbs, door steps, market corners, bunting, benches, props (details.js) */
  const details = townDetails(B, scene, {
    houses,
    colliders,
    stone: mats.stone
  });
  Object.assign(mats, details.mats);
  landscape(mats, [], colliders, false);

  const meshes = B.build(mats, {
    noCast: ['grass', 'dirt', 'cobble', 'water', 'glow', 'ymark', 'dsign'],
    noReceive: ['glow', 'sign', 'ymark', 'dsign']
  });
  for (const m of meshes) scene.add(m);

  /* trees: plaza + around the town for depth */
  const trees = TOWN.trees.map((t, i) => ({
    ...t,
    hero: true,
    kind: ['oak', 'birch0', 'maple1', 'maple0'][i]
  }));
  for (const t of TOWN.trees) colliders.push({
    x: t.x,
    z: t.z,
    r: 0.55 * t.s
  });
  for (let i = 0; i < 46; i++) {
    const a = rr() * Math.PI * 2,
      d = 34 + rr() * 46,
      x = Math.cos(a) * d,
      z = 10 + Math.sin(a) * d * 1.2;
    if (Math.abs(x) < 6 && z < -20) continue; // keep the north road clear
    if (Math.abs(x) < 14 && z > 10 && z < 82) continue; // and the training range
    trees.push({
      x,
      z,
      s: 0.9 + rr() * 0.7,
      far: true
    });
  }
  for (const [x, z] of [
      [-24, -10],
      [24, -12],
      [-20.5, 41],
      [20.5, 33],
      [-14.5, 68],
      [15, 69]
    ]) trees.push({
    x,
    z,
    s: 1 + rr() * 0.4
  });
  for (let i = 0; i < 18; i++) {
    trees.push({
      x: (i - 8.5) * 3.8,
      z: 77 + rr() * 11,
      s: 1.15 + rr() * .79,
      fringe: i % 3 !== 0,
      kind: ['fir0', 'maple0', 'oak', 'pine1'][i % 4],
      far: true
    });
  }
  // Keep the shooting lane low, with taller drifts against the outer rails.
  const lawn = makeRng(701);
  const {
    line,
    range,
    backstop
  } = YARD;
  for (let i = 0; i < (isTouch ? 2100 : 8200); i++) {
    const x = (lawn() - .5) * (range.x1 - range.x0),
      z = line + .15 + lawn() * (backstop.z - line - .15);
    const edge = Math.abs(x) > 7.7;
    const s = (.64 + lawn() * .49) * (edge ? 1.25 : .83);
    details.cover.push({
      x,
      z,
      kind: 'short',
      s
    });
    if (edge && lawn() < .21) details.cover.push({
      x,
      z,
      kind: lawn() < .18 ? 'flower' : 'tuft',
      s
    });
  }
  leafyTrees(scene, trees, 7, details.cover);

  /* sky */
  skyDome(scene, 330, '#286898', '#d1e2ea', '#9fb58a');
  if (STYLIZED) mountainRange(scene, 0, 10, {
    seed: 11,
    light: comfort.coarse
  });
  else hills(scene, 0, 10, 13, 180, 250);
  scene.fog = new THREE.Fog(0xdfe4da, 55, 260);
  const light = afternoonLight(scene, {
    x: 0,
    z: 14
  }, {
    x: -49,
    y: 47,
    z: 22
  }, 50, isTouch ? 1024 : 2048);

  light.sun.color.set(0xffe3c1);
  light.sun.intensity = 3.05;
  light.hemi.color.set(0xcbdcf2);
  light.hemi.groundColor.set(0xc4a183);
  light.hemi.intensity = 1.76;
  scene.fog = new THREE.Fog(0xbeced8, 26, 166);
  mats.grass.color.set(0xe5ebdb);
  const animatePlaza = dressWorld(scene, 0, 0, false);
  const shops = furnishShops(scene, houses.filter(h => h.shop));

  function animate(t, pos) {
    animatePlaza(t);
    animateFountain(t);
    shops.update(t, pos);
  }

  /* floating NPC labels */
  const labels = TOWN.npcs.map(n => {
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTexture(n.label, n.sub, n.id),
      transparent: true,
      depthWrite: false
    }));
    const k = n.gate ? 5.2 : 3.6;
    spr.scale.set(k, k * 0.3125, 1);
    spr.position.set(n.gate ? n.x : Math.sign(n.x) * 17.24, n.gate ? 10.45 : n.labelY, n.gate ? n.z : 0);
    spr.renderOrder = 5;
    scene.add(spr);
    return {
      id: n.id,
      sprite: spr,
      baseY: spr.position.y
    };
  });
  { // the yard's floating label over its entrance arch
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTexture('Training Yard', 'Targets 10-40 m', 'yard'),
      transparent: true,
      depthWrite: false
    }));
    spr.scale.set(3.6, 3.6 * 0.3125, 1);
    spr.position.set(0, 5.4, YARD.gateZ);
    spr.renderOrder = 5;
    scene.add(spr);
    labels.push({
      id: 'yard',
      sprite: spr,
      baseY: 5.4
    });
  }
  return {
    colliders,
    labels,
    animate,
    shops,
    sun: light.sun
  };
}