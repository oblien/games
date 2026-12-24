// fx.js: what a shot leaves in the air and on the wall. Muzzle flashes, tracers, bullet holes, sparks,
// dust, smoke, spent cases and the puff of a body hit, all pooled: nothing is allocated after
// createFx, and the whole system is at most eleven draw calls (six batches of instanced sprites, one per
// effect texture; three rings of bullet-hole decals, one per kind of hole; one instanced mesh of cases; one
// ring of blood decals, which hold as long as the bodies they came from).
// A batch with nothing alive is not drawn.
//
// Exported API
//   createFx(engine, libs) -> fx          libs: { tex, mats, geo }. Everything is added to engine.scene.
//   fx.muzzle(pos, dir, weaponClass, own, hider) a flash at the muzzle (world position, unit direction) with its
//                                         light; weaponClass: 'pistol' | 'smg' | 'rifle' | 'dmr' | 'shotgun' |
//                                         'sniper'; own: the player's own gun (smaller, and smoke after a burst)
//   fx.tracer(from, to, own)              a streak along the bullet's way: every shot, every
//                                         third one brighter
//   fx.impact(pos, normal, surf)          a bullet meets a surface: surf is a SURF_* id of sim/const.js.
//                                         A hole that suits it (kept in a ring; old ones go), sparks or dust
//   fx.bodyHit(pos, dir, owner?, power?)  a body is hit at pos; dir: the bullet's way. Cloth dust, a red mist mostly
//                                         carried on along the bullet's way, droplets that fly and fall; and blood
//                                         decals (needs fx.setWorld): spatter on what is behind the body (within
//                                         BLOOD_REACH, a few streaks of it), drops and now and then a pool on the
//                                         floor under the hit and further on. owner: the body's life the blood
//                                         belongs to (see releaseBlood; -1 or left out: nobody's, it lies
//                                         BLOOD_LIFE s); power: 1 a body hit, more for a head hit (more of all)
//   fx.drip(pos, owner, size?)            one drop from a bleeding wound at pos: it falls, and lies where it lands
//   fx.pool(pos, owner, size?, seconds?)  a pool spreading on the floor under pos over that long (the fallen)
//   fx.releaseBlood(owner, seconds?)      the blood of that body's life fades out (its corpse goes)
//   fx.setBlood(level)                    'full' | 'less' | 'off' (settings 'blood')
//   fx.through(from, to, pen)             the holes a round left in thin bodywork it went through between from
//                                         and to (sim/world.js rayBullet; pen: its weapon's pen; needs setWorld)
//   fx.setWorld(world)                    the map's sim world, or a function that returns it
//   fx.shell(pos, vel, kind, floorY)      a spent case: flies, bounces once on the floor (floorY; default
//                                         1.3 m under where it started), lies a few seconds
//   fx.dust(pos, amount)                  dust off the ground: a footstep (0.3) to a landing (1+)
//   fx.update(dt)                         once a frame, before engine.render
//   fx.clear()                            everything gone (a new round)
//   fx.stats()                            { sprites, holes, shells, blood, drips, calls }: what is alive and drawn now
//   fx.dispose()

import { THREE } from '../three.js';
import {
  SURF_CONCRETE, SURF_ASPHALT, SURF_DIRT, SURF_GRAVEL, SURF_METAL, SURF_METAL_THIN, SURF_GRATE, SURF_WOOD, SURF_BRICK, SURF_PLASTER,
  SURF_TILE, SURF_RUBBER, SURF_PLASTIC, SURF_FABRIC, SURF_GLASS, SURF_FLESH,
} from '../sim/const.js';
import { rayWorld, rayBullet, RAY_BULLET } from '../sim/world.js';
import { bloodTexture } from '../engine/blood.js';

const PI = Math.PI;
const GRAVITY = 9.81;

// blood: decals in one ring (spatter on walls, drops and pools on floors). Each one belongs to a body's life (owner,
// a whole number main.js hands over; -1 nobody's): it lies as long as that body's corpse does, and fades with it
// (releaseBlood). One without an owner lies BLOOD_LIFE seconds. Fresh blood dries darker over BLOOD_DRY seconds.
const BLOOD_CAP = 4096;
const BLOOD_LIFE = 120;
const BLOOD_FADE = 2.5;
const BLOOD_DRY = 14;
const BLOOD_REACH = 4.5;            // how far behind a body a wall still gets the spatter (m)
const BLOOD_HITS_PER_FRAME = 8;     // hits that leave decals in one frame (a shell's pellets on one body are many)
const DRIP_CAP = 160;               // drops falling at once (bleeding)
const BLOOD_LEVEL = { full: 1, less: 0.4, off: 0 };

// size: metres across the flash; len: its tongue along the barrel; light: power for lights.flash; smoke: share
const CLASSES = {
  pistol: { size: 0.13, len: 0.16, light: 0.6, gain: 5, jets: 0 },
  smg: { size: 0.15, len: 0.2, light: 0.7, gain: 5, jets: 0 },
  rifle: { size: 0.22, len: 0.32, light: 1.0, gain: 6, jets: 2 },
  dmr: { size: 0.26, len: 0.36, light: 1.15, gain: 6, jets: 2 },
  shotgun: { size: 0.34, len: 0.42, light: 1.4, gain: 6, jets: 0 },
  sniper: { size: 0.36, len: 0.5, light: 1.5, gain: 7, jets: 2 },
};

// what a surface does when hit: hole 0 metal, 1 concrete, 2 wood, -1 none; sparks; dust colour (linear) and amount
const SURFACES = [];
SURFACES[SURF_CONCRETE] = { hole: 1, sparks: 1, dust: [0.62, 0.6, 0.57], amount: 1 };
SURFACES[SURF_ASPHALT] = { hole: 1, sparks: 1, dust: [0.3, 0.3, 0.3], amount: 0.9 };
SURFACES[SURF_DIRT] = { hole: 1, sparks: 0, dust: [0.42, 0.33, 0.24], amount: 1.5 };
SURFACES[SURF_GRAVEL] = { hole: 1, sparks: 1, dust: [0.5, 0.47, 0.42], amount: 1.3 };
SURFACES[SURF_METAL] = { hole: 0, sparks: 7, dust: [0.3, 0.3, 0.3], amount: 0.15 };
SURFACES[SURF_METAL_THIN] = { hole: 0, sparks: 6, dust: [0.3, 0.3, 0.3], amount: 0.15 };
SURFACES[SURF_GRATE] = { hole: -1, sparks: 8, dust: [0.3, 0.3, 0.3], amount: 0 };
SURFACES[SURF_WOOD] = { hole: 2, sparks: 0, dust: [0.5, 0.39, 0.26], amount: 0.7, chips: [0.55, 0.42, 0.26] };
SURFACES[SURF_BRICK] = { hole: 1, sparks: 0, dust: [0.55, 0.3, 0.22], amount: 1.1 };
SURFACES[SURF_PLASTER] = { hole: 1, sparks: 0, dust: [0.8, 0.78, 0.72], amount: 1.2 };
SURFACES[SURF_TILE] = { hole: 1, sparks: 1, dust: [0.75, 0.74, 0.7], amount: 0.8 };
SURFACES[SURF_RUBBER] = { hole: 2, sparks: 0, dust: [0.08, 0.08, 0.08], amount: 0.4 };
SURFACES[SURF_PLASTIC] = { hole: 0, sparks: 0, dust: [0.2, 0.2, 0.2], amount: 0.4 };
SURFACES[SURF_FABRIC] = { hole: 2, sparks: 0, dust: [0.4, 0.38, 0.33], amount: 0.5 };
SURFACES[SURF_GLASS] = { hole: -1, sparks: 0, dust: [0.85, 0.9, 0.9], amount: 0.5, glint: 4 };
SURFACES[SURF_FLESH] = { hole: -1, sparks: 0, dust: [0.1, 0.07, 0.06], amount: 0.5 };

// case: radius, length (metres), colour (linear), metal
const SHELLS = {
  pistol: [0.0049, 0.019, [0.78, 0.57, 0.24]],
  smg: [0.0049, 0.019, [0.78, 0.57, 0.24]],
  rifle: [0.0048, 0.045, [0.74, 0.55, 0.25]],
  dmr: [0.0058, 0.051, [0.74, 0.55, 0.25]],
  sniper: [0.006, 0.058, [0.74, 0.55, 0.25]],
  shotgun: [0.0102, 0.062, [0.55, 0.06, 0.05]],
};

const SPRITE_VERT = `
attribute vec3 iPos;
attribute vec4 iAxis;
attribute vec2 iSize;
attribute vec4 iColor;
attribute vec4 iUv;
uniform float uPx;
varying vec2 vUv;
varying vec4 vColor;
void main() {
  vec4 mv = viewMatrix * vec4(iPos, 1.0);
  vec3 p;
  if (dot(iAxis.xyz, iAxis.xyz) > 1.0e-10) {
    // a streak: from iPos along the axis, turned to face the eye, never thinner than a pixel and a half
    vec3 ax = (viewMatrix * vec4(iAxis.xyz, 0.0)).xyz;
    vec3 mid = mv.xyz + ax * 0.5;
    vec3 sd = cross(ax, mid);
    float l = length(sd);
    sd = l > 1.0e-7 ? sd / l : vec3(0.0, 1.0, 0.0);
    float w = max(iSize.y, -mid.z * uPx * 1.5);
    p = mv.xyz + ax * (position.x + 0.5) + sd * position.y * w;
  } else {
    float c = cos(iAxis.w);
    float s = sin(iAxis.w);
    vec2 q = position.xy * iSize;
    p = mv.xyz + vec3(q.x * c - q.y * s, q.x * s + q.y * c, 0.0);
  }
  vUv = mix(iUv.xy, iUv.zw, uv);
  vColor = iColor;
  gl_Position = projectionMatrix * vec4(p, 1.0);
}
`;

const SPRITE_FRAG = `
uniform sampler2D map;
uniform vec3 uLight;
varying vec2 vUv;
varying vec4 vColor;
void main() {
  vec4 t = texture2D(map, vUv);
  #ifdef FX_ADD
    gl_FragColor = vec4(t.rgb * vColor.rgb * (t.a * vColor.a), 1.0);
  #else
    float a = t.a * vColor.a;
    if (a < 0.004) discard;
    gl_FragColor = vec4(t.rgb * vColor.rgb * uLight, a);
  #endif
}
`;

// One particle: place, speed, the axis of a streak, life, sizes, turn, colour, picture.
const PX = 0, PY = 1, PZ = 2, VX = 3, VY = 4, VZ = 5, AX = 6, AY = 7, AZ = 8, LIFE = 9, LIFE0 = 10, S0 = 11, S1 = 12, WID = 13, ROT = 14, ROTV = 15,
  CR = 16, CG = 17, CB = 18, CA = 19, GRAV = 20, DRAG = 21, U0 = 22, V0 = 23, U1 = 24, V1 = 25, MODE = 26, STRIDE = 27;
// MODE: 0 a sprite facing the eye that grows and fades; 1 a streak along its own speed (sparks, chips);
//       2 a streak along a fixed axis (a flash's tongue); 3 a sprite that comes in quickly and fades slowly (smoke)

function createBatch(scene, map, cap, additive, order) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const mk = (n) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n);
    a.setUsage(THREE.DynamicDrawUsage);
    return a;
  };
  const iPos = mk(3);
  const iAxis = mk(4);
  const iSize = mk(2);
  const iColor = mk(4);
  const iUv = mk(4);
  geo.setAttribute('iPos', iPos);
  geo.setAttribute('iAxis', iAxis);
  geo.setAttribute('iSize', iSize);
  geo.setAttribute('iColor', iColor);
  geo.setAttribute('iUv', iUv);
  geo.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, uLight: { value: new THREE.Vector3(1, 1, 1) }, uPx: { value: 0.002 } },
    vertexShader: SPRITE_VERT,
    fragmentShader: SPRITE_FRAG,
    defines: additive ? { FX_ADD: '' } : {},
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = false;
  mesh.castShadow = false;
  scene.add(mesh);
  const data = new Float32Array(cap * STRIDE);
  const b = { mesh, mat, geo, data, cap, n: 0, iPos, iAxis, iSize, iColor, iUv };

  // Returns the offset of a fresh particle in data (when full, the oldest slot is taken over).
  b.spawn = () => {
    if (b.n < cap) return (b.n++) * STRIDE;
    b.cursor = ((b.cursor || 0) + 1) % cap;
    return b.cursor * STRIDE;
  };

  b.update = (dt) => {
    const d = data;
    let n = b.n;
    for (let i = 0; i < n; i++) {
      let o = i * STRIDE;
      d[o + LIFE] -= dt;
      if (d[o + LIFE] <= 0) {
        // the last one takes this one's place
        n--;
        if (i < n) d.copyWithin(o, n * STRIDE, n * STRIDE + STRIDE);
        i--;
        continue;
      }
      const drag = Math.exp(-d[o + DRAG] * dt);
      d[o + VX] *= drag;
      d[o + VY] = d[o + VY] * drag - d[o + GRAV] * dt;
      d[o + VZ] *= drag;
      d[o + PX] += d[o + VX] * dt;
      d[o + PY] += d[o + VY] * dt;
      d[o + PZ] += d[o + VZ] * dt;
      d[o + ROT] += d[o + ROTV] * dt;
    }
    b.n = n;
    const p = iPos.array;
    const ax = iAxis.array;
    const sz = iSize.array;
    const cl = iColor.array;
    const uv = iUv.array;
    for (let i = 0; i < n; i++) {
      const o = i * STRIDE;
      const t = 1 - d[o + LIFE] / d[o + LIFE0];
      const mode = d[o + MODE];
      const size = d[o + S0] + (d[o + S1] - d[o + S0]) * (1 - (1 - t) * (1 - t));
      let alpha = d[o + CA];
      if (mode === 3) alpha *= Math.min(1, t * 8) * (1 - t) * (1 - t * 0.5);
      else if (mode === 1) alpha *= 1 - t * t;
      else alpha *= 1 - t;
      let x = d[o + PX];
      let y = d[o + PY];
      let z = d[o + PZ];
      if (mode === 1) {
        // the streak trails behind where the thing is now, as long as it flew in a twentieth of a second
        const k = 0.045;
        ax[i * 4] = d[o + VX] * k;
        ax[i * 4 + 1] = d[o + VY] * k;
        ax[i * 4 + 2] = d[o + VZ] * k;
        ax[i * 4 + 3] = 0;
        x -= ax[i * 4];
        y -= ax[i * 4 + 1];
        z -= ax[i * 4 + 2];
        sz[i * 2] = 1;
        sz[i * 2 + 1] = d[o + WID];
      } else if (mode === 2) {
        ax[i * 4] = d[o + AX] * size;
        ax[i * 4 + 1] = d[o + AY] * size;
        ax[i * 4 + 2] = d[o + AZ] * size;
        ax[i * 4 + 3] = 0;
        sz[i * 2] = 1;
        sz[i * 2 + 1] = d[o + WID];
      } else {
        ax[i * 4] = 0;
        ax[i * 4 + 1] = 0;
        ax[i * 4 + 2] = 0;
        ax[i * 4 + 3] = d[o + ROT];
        sz[i * 2] = size;
        sz[i * 2 + 1] = size;
      }
      p[i * 3] = x;
      p[i * 3 + 1] = y;
      p[i * 3 + 2] = z;
      cl[i * 4] = d[o + CR];
      cl[i * 4 + 1] = d[o + CG];
      cl[i * 4 + 2] = d[o + CB];
      cl[i * 4 + 3] = alpha;
      uv[i * 4] = d[o + U0];
      uv[i * 4 + 1] = d[o + V0];
      uv[i * 4 + 2] = d[o + U1];
      uv[i * 4 + 3] = d[o + V1];
    }
    geo.instanceCount = n;
    mesh.visible = n > 0;
    if (n > 0) {
      iPos.needsUpdate = iAxis.needsUpdate = iSize.needsUpdate = iColor.needsUpdate = iUv.needsUpdate = true;
    }
  };
  b.clear = () => {
    b.n = 0;
    geo.instanceCount = 0;
    mesh.visible = false;
  };
  b.dispose = () => {
    scene.remove(mesh);
    geo.dispose();
    mat.dispose();
  };
  return b;
}

export function createFx(engine, libs) {
  const scene = engine.scene;
  const tex = libs.tex;
  const mats = libs.mats;
  const G = libs.geo;
  const group = new THREE.Group();
  group.name = 'fx';
  scene.add(group);

  let seed = 0x2f6e2b1;
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) / 4294967296);
  };

  // ---- sprite batches, one per texture
  const tMuzzle = tex.get('fx_muzzle');
  const tSmoke = tex.get('fx_smoke');
  const tDust = tex.get('fx_dust');
  const muzzleB = createBatch(group, tMuzzle.map, 48, true, 8);
  const glowB = createBatch(group, tex.get('fx_glow').map, 48, true, 8);
  const tracerB = createBatch(group, tex.get('fx_tracer').map, 100, true, 8);
  const sparkB = createBatch(group, tex.get('fx_spark').map, 192, true, 8);
  const smokeB = createBatch(group, tSmoke.map, 96, false, 6);
  const dustB = createBatch(group, tDust.map, 192, false, 6);
  const batches = [muzzleB, glowB, tracerB, sparkB, smokeB, dustB];
  const frameOf = (set, name) => set.frames[name];
  const MUZZLE_FACE = ['star', 'burst'].map((n) => frameOf(tMuzzle, n));
  const MUZZLE_SIDE = ['side', 'prong'].map((n) => frameOf(tMuzzle, n));
  const SMOKE_FRAMES = ['a', 'b', 'c', 'd'].map((n) => frameOf(tSmoke, n));
  const DUST_FRAMES = ['a', 'b', 'c', 'd'].map((n) => frameOf(tDust, n));
  const WHOLE = { u0: 0, v0: 0, u1: 1, v1: 1 };

  // Fills one particle. f: an atlas frame.
  function put(b, mode, x, y, z, vx, vy, vz, life, s0, s1, wid, r, g, bl, a, grav, drag, f, rot, rotv) {
    const d = b.data;
    const o = b.spawn();
    d[o + PX] = x; d[o + PY] = y; d[o + PZ] = z;
    d[o + VX] = vx; d[o + VY] = vy; d[o + VZ] = vz;
    d[o + AX] = 0; d[o + AY] = 0; d[o + AZ] = 0;
    d[o + LIFE] = life; d[o + LIFE0] = life;
    d[o + S0] = s0; d[o + S1] = s1; d[o + WID] = wid;
    d[o + ROT] = rot || 0; d[o + ROTV] = rotv || 0;
    d[o + CR] = r; d[o + CG] = g; d[o + CB] = bl; d[o + CA] = a;
    d[o + GRAV] = grav; d[o + DRAG] = drag;
    d[o + U0] = f.u0; d[o + V0] = f.v0; d[o + U1] = f.u1; d[o + V1] = f.v1;
    d[o + MODE] = mode;
    return o;
  }

  // ---- tracers: a few streaks that fly from one point to another
  const TR_CAP = 96;
  const TR = 10;   // from xyz, dir xyz, total, travelled, length, width
  const tracers = new Float32Array(TR_CAP * TR);
  let tracerN = 0;
  let ownShots = 0;

  // ---- bullet holes: three rings of quads
  const HOLE_KEYS = ['hole_metal', 'hole_concrete', 'hole_wood'];
  const HOLE_CAP = [256, 512, 128];
  const holes = HOLE_KEYS.map((key, i) => {
    const cap = HOLE_CAP[i];
    const geo = new THREE.BufferGeometry();
    const pos = new THREE.BufferAttribute(new Float32Array(cap * 12), 3);
    const nor = new THREE.BufferAttribute(new Float32Array(cap * 12), 3);
    const uv = new THREE.BufferAttribute(new Float32Array(cap * 8), 2);
    pos.setUsage(THREE.DynamicDrawUsage);
    nor.setUsage(THREE.DynamicDrawUsage);
    const index = new Uint16Array(cap * 6);
    const tile = tex.info(key).tile || [0.1, 0.1];
    for (let q = 0; q < cap; q++) {
      index.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
      uv.array.set([0, 0, tile[0], 0, tile[0], tile[1], 0, tile[1]], q * 8);
    }
    geo.setAttribute('position', pos);
    geo.setAttribute('normal', nor);
    geo.setAttribute('uv', uv);
    geo.setIndex(new THREE.BufferAttribute(index, 1));
    geo.setDrawRange(0, 0);
    const mesh = new THREE.Mesh(geo, mats.get(key));
    mesh.frustumCulled = false;
    mesh.renderOrder = 3;
    mesh.receiveShadow = true;
    mesh.visible = false;
    group.add(mesh);
    return { mesh, geo, pos, nor, cap, next: 0, used: 0, size: tile[0] };
  });

  // ---- spent cases
  const SHELL_CAP = 48;
  const SH = 16;   // pos 3, vel 3, euler 3, spin 3, life, floor, state (0 flying, 1 bounced, 2 lying), kind scale index
  const shells = new Float32Array(SHELL_CAP * SH);
  const shellKind = new Array(SHELL_CAP).fill(null);
  let shellN = 0;
  const shellGeo = G.cylGeo(1, 1, { seg: 6 });
  shellGeo.translate(0, -0.5, 0);
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.85, roughness: 0.38 });
  const shellMesh = new THREE.InstancedMesh(shellGeo, shellMat, SHELL_CAP);
  shellMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  shellMesh.setColorAt(0, new THREE.Color(1, 1, 1));
  shellMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  shellMesh.count = 0;
  shellMesh.frustumCulled = false;
  shellMesh.visible = false;
  shellMesh.castShadow = false;
  shellMesh.receiveShadow = true;
  group.add(shellMesh);

  // ---- blood: one ring of decal quads. Each has its owner (a body's life), its age (it dries darker), its life (it
  // fades at the end), a size it may grow to (a pool spreading) and a state: 0 free, 1 changing, 2 at rest (dry, whole,
  // and its body still lies: nothing to do until releaseBlood)
  const bloodGeo = new THREE.BufferGeometry();
  const bPos = new THREE.BufferAttribute(new Float32Array(BLOOD_CAP * 12), 3);
  const bNor = new THREE.BufferAttribute(new Float32Array(BLOOD_CAP * 12), 3);
  const bUv = new THREE.BufferAttribute(new Float32Array(BLOOD_CAP * 8), 2);
  const bCol = new THREE.BufferAttribute(new Float32Array(BLOOD_CAP * 16), 4);
  for (const a of [bPos, bNor, bUv, bCol]) a.setUsage(THREE.DynamicDrawUsage);
  const bIndex = new Uint16Array(BLOOD_CAP * 6);
  for (let q = 0; q < BLOOD_CAP; q++) bIndex.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
  bloodGeo.setAttribute('position', bPos);
  bloodGeo.setAttribute('normal', bNor);
  bloodGeo.setAttribute('uv', bUv);
  bloodGeo.setAttribute('color', bCol);
  bloodGeo.setIndex(new THREE.BufferAttribute(bIndex, 1));
  bloodGeo.setDrawRange(0, 0);
  const bloodTex = bloodTexture();
  // over the surface by a polygon offset (as the bullet holes), under the holes in the drawing order; wet blood shines
  const bloodMat = new THREE.MeshStandardMaterial({ map: bloodTex, vertexColors: true, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, roughness: 0.3, metalness: 0 });
  const bloodMesh = new THREE.Mesh(bloodGeo, bloodMat);
  bloodMesh.frustumCulled = false;
  bloodMesh.renderOrder = 2;
  bloodMesh.receiveShadow = true;
  bloodMesh.visible = false;
  group.add(bloodMesh);
  const bloodOwner = new Int32Array(BLOOD_CAP).fill(-1);
  const bloodAge = new Float32Array(BLOOD_CAP);
  const bloodLife = new Float32Array(BLOOD_CAP);
  const bloodAlpha = new Float32Array(BLOOD_CAP);
  const bloodGrow = new Float32Array(BLOOD_CAP);
  const bloodState = new Uint8Array(BLOOD_CAP);
  const bloodShape = new Float32Array(BLOOD_CAP * 9);   // centre, u x half, w x half: for a decal that grows
  let bloodNext = 0;
  let bloodUsed = 0;
  let bloodLive = 0;                  // decals not free
  let bloodLevel = 1;                 // settings 'blood': 1 full, 0.4 less, 0 off
  let hitsThisFrame = 0;
  // drops on their way down: time left, where they land (x, y, z, normal), size, owner
  const DR = 9;
  const drips = new Float32Array(DRIP_CAP * DR);
  let dripN = 0;
  let worldRef = null;
  const worldNow = () => (typeof worldRef === 'function' ? worldRef() : worldRef);
  const bHit = { t: 0, nx: 0, ny: 1, nz: 0, i: -1, surf: 0 };
  const fitHit = { t: 0, nx: 0, ny: 1, nz: 0, i: -1, surf: 0 };
  const thru = { t: 0, nx: 0, ny: 1, nz: 0, i: -1, surf: 0, left: 1, np: 0, pass: new Array(18).fill(0) };
  const bP = new THREE.Vector3();
  const bN = new THREE.Vector3();
  const bU = new THREE.Vector3();
  const bW = new THREE.Vector3();
  const bD = new THREE.Vector3();

  // ---- scratch
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const tA = new THREE.Vector3();
  const tB = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const q4 = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  const s3 = new THREE.Vector3();
  const col = new THREE.Color();
  const light = new THREE.Vector3(1, 1, 1);
  const bufSize = new THREE.Vector2();

  // the player's own gun: heat that builds over a burst and smokes when it stops
  let heat = 0;
  let sinceOwn = 9;
  let wispClock = 0;
  const ownMuzzle = new THREE.Vector3();
  const ownDir = new THREE.Vector3(0, 0, -1);

  // Two unit vectors square to n.
  function basis(n, a, b) {
    if (Math.abs(n.y) < 0.9) a.set(0, 1, 0);
    else a.set(1, 0, 0);
    a.cross(n).normalize();
    b.crossVectors(n, a);
  }

  function smokePuff(x, y, z, vx, vy, vz, size, life, shade, alpha) {
    const f = SMOKE_FRAMES[(rnd() * 4) | 0];
    put(smokeB, 3, x, y, z, vx, vy, vz, life, size * 0.45, size, 0, shade, shade, shade, alpha, -0.25, 1.6, f, rnd() * 6.283, (rnd() - 0.5) * 1.2);
  }

  function muzzle(pos, dir, weaponClass, own, hider) {
    const c = CLASSES[weaponClass] || CLASSES.rifle;
    const k = (own ? 0.86 : 1) * (hider ? 0.48 : 1);
    // every flash is its own shape: brightness, size, the tongue's length and the prongs all vary
    const g = c.gain * (hider ? 0.6 : 1) * (own ? 1.35 : 1) * (0.8 + 0.45 * rnd());
    const size = c.size * k * (0.7 + 0.6 * rnd());
    const stretch = 0.75 + 0.6 * rnd();
    // the face of the flash, a tongue along the barrel, side jets from a slotted hider, a glow; all brief
    put(muzzleB, 0, pos.x + dir.x * size * 0.25, pos.y + dir.y * size * 0.25, pos.z + dir.z * size * 0.25, 0, 0, 0, 0.02 + rnd() * 0.016, size * 0.85, size * (1.1 + 0.35 * rnd()), 0,
      g, g * 0.82, g * 0.55, 1, 0, 0, MUZZLE_FACE[(rnd() * 2) | 0], rnd() * 6.283, (rnd() - 0.5) * 20);
    let o = put(muzzleB, 2, pos.x, pos.y, pos.z, 0, 0, 0, 0.018 + rnd() * 0.016, c.len * k * stretch * 0.6, c.len * k * stretch * 1.25, size * (0.45 + 0.3 * rnd()),
      g, g * 0.8, g * 0.5, 1, 0, 0, MUZZLE_SIDE[0], 0, 0);
    muzzleB.data[o + AX] = dir.x; muzzleB.data[o + AY] = dir.y; muzzleB.data[o + AZ] = dir.z;
    // prongs: the hider's slots, plus a few stray tongues at random angles on every gun
    const prongs = c.jets + ((rnd() * (c.jets ? 2 : 3)) | 0);
    if (prongs) {
      basis(dir, tA, tB);
      const roll = rnd() * 6.283;
      for (let j = 0; j < prongs; j++) {
        const slot = j < c.jets;
        const a = slot ? roll + j * PI * (0.9 + 0.2 * rnd()) : rnd() * 6.283;
        const fwd = slot ? 0.35 : 0.6 + 0.6 * rnd();
        const ux = tA.x * Math.cos(a) + tB.x * Math.sin(a) + dir.x * fwd;
        const uy = tA.y * Math.cos(a) + tB.y * Math.sin(a) + dir.y * fwd;
        const uz = tA.z * Math.cos(a) + tB.z * Math.sin(a) + dir.z * fwd;
        const len = c.len * k * (slot ? 0.45 : 0.25 + 0.3 * rnd());
        o = put(muzzleB, 2, pos.x, pos.y, pos.z, 0, 0, 0, 0.016 + rnd() * 0.014, len, len * 1.6, size * (slot ? 0.38 : 0.22),
          g, g * 0.75, g * 0.45, slot ? 0.9 : 0.75, 0, 0, MUZZLE_SIDE[1], 0, 0);
        muzzleB.data[o + AX] = ux; muzzleB.data[o + AY] = uy; muzzleB.data[o + AZ] = uz;
      }
    }
    put(glowB, 0, pos.x + dir.x * 0.06, pos.y + dir.y * 0.06, pos.z + dir.z * 0.06, 0, 0, 0, 0.04, size * 2.4, size * 3.4, 0,
      g * 0.4, g * 0.23, g * 0.09, 1, 0, 0, WHOLE, 0, 0);
    // the light pulse on whatever is around the muzzle
    engine.lights.flash(v0.copy(pos).addScaledVector(dir, 0.25), c.light * (hider ? 0.35 : 1) * (own ? 1.3 : 1) * (0.85 + 0.3 * rnd()));
    if (own) {
      heat = Math.min(heat + 1, 14);
      sinceOwn = 0;
      ownMuzzle.copy(pos);
      ownDir.copy(dir);
      // a thin wisp off every round, a thicker one once the barrel is hot
      smokePuff(pos.x + dir.x * 0.05, pos.y + dir.y * 0.05, pos.z + dir.z * 0.05, dir.x * 0.9, 0.18 + dir.y * 0.9, dir.z * 0.9, 0.07 + rnd() * 0.05, 0.45 + rnd() * 0.35, 0.62, 0.14);
      if (heat > 5 && rnd() < 0.6) smokePuff(pos.x, pos.y, pos.z, dir.x * 0.6, 0.25 + dir.y * 0.6, dir.z * 0.6, 0.18 + rnd() * 0.12, 0.9 + rnd() * 0.6, 0.55, 0.3);
    } else if (rnd() < 0.5) {
      smokePuff(pos.x + dir.x * 0.1, pos.y + dir.y * 0.1, pos.z + dir.z * 0.1, dir.x * 1.2, 0.2 + dir.y * 1.2, dir.z * 1.2, 0.3 + rnd() * 0.2, 0.9 + rnd() * 0.8, 0.6, 0.5);
    }
  }

  function tracer(from, to, own) {
    if (own) ownShots++;
    v0.subVectors(to, from);
    const total = v0.length();
    if (total < 3) return;
    v0.multiplyScalar(1 / total);
    const i = tracerN < TR_CAP ? tracerN++ : ((rnd() * TR_CAP) | 0);
    const o = i * TR;
    tracers[o] = from.x; tracers[o + 1] = from.y; tracers[o + 2] = from.z;
    tracers[o + 3] = v0.x; tracers[o + 4] = v0.y; tracers[o + 5] = v0.z;
    tracers[o + 6] = total;
    // one's own starts a little way out, so it does not smear across the picture
    tracers[o + 7] = own ? Math.min(2.5, total * 0.3) : 0.6;
    tracers[o + 8] = own ? 9 : 12;
    // every third one burns bright; the rest are thinner
    const hot = own ? ownShots % 3 === 1 : rnd() < 0.4;
    tracers[o + 9] = (own ? 0.026 : 0.036) * (hot ? 1.35 : 0.8);
  }

  // A hole is drawn larger than life: seen from across a street through a body camera it still reads as one.
  const HOLE_SEEN = 1.7;
  function hole(kind, pos, n) {
    const h = holes[kind];
    const half = h.size * HOLE_SEEN * (0.42 + 0.2 * rnd());
    basis(n, tA, tB);
    const a = rnd() * 6.283;
    const c = Math.cos(a) * half;
    const s = Math.sin(a) * half;
    // corner directions, turned by a random roll
    const ux = tA.x * c + tB.x * s;
    const uy = tA.y * c + tB.y * s;
    const uz = tA.z * c + tB.z * s;
    const wx = tB.x * c - tA.x * s;
    const wy = tB.y * c - tA.y * s;
    const wz = tB.z * c - tA.z * s;
    const px = pos.x + n.x * 0.004;
    const py = pos.y + n.y * 0.004;
    const pz = pos.z + n.z * 0.004;
    const q = h.next;
    h.next = (h.next + 1) % h.cap;
    h.used = Math.min(h.used + 1, h.cap);
    const p = h.pos.array;
    const o = q * 12;
    p[o] = px - ux - wx; p[o + 1] = py - uy - wy; p[o + 2] = pz - uz - wz;
    p[o + 3] = px + ux - wx; p[o + 4] = py + uy - wy; p[o + 5] = pz + uz - wz;
    p[o + 6] = px + ux + wx; p[o + 7] = py + uy + wy; p[o + 8] = pz + uz + wz;
    p[o + 9] = px - ux + wx; p[o + 10] = py - uy + wy; p[o + 11] = pz - uz + wz;
    const nn = h.nor.array;
    for (let k = 0; k < 4; k++) {
      nn[o + k * 3] = n.x; nn[o + k * 3 + 1] = n.y; nn[o + k * 3 + 2] = n.z;
    }
    h.pos.needsUpdate = true;
    h.nor.needsUpdate = true;
    h.geo.setDrawRange(0, h.used * 6);
    h.mesh.visible = true;
  }

  function impact(pos, normal, surf) {
    const S = SURFACES[surf] || SURFACES[SURF_CONCRETE];
    const n = normal;
    if (S.hole >= 0) hole(S.hole, pos, n);
    basis(n, tA, tB);
    // sparks: thrown off the surface in a cone, falling
    const sparks = S.sparks ? Math.round(S.sparks * (0.6 + 0.8 * rnd())) : 0;
    for (let i = 0; i < sparks; i++) {
      const a = rnd() * 6.283;
      const out = 0.35 + rnd() * 0.9;
      const sp = 2.5 + rnd() * 6;
      const sx = (tA.x * Math.cos(a) + tB.x * Math.sin(a)) * (1 - out * 0.5) + n.x * out;
      const sy = (tA.y * Math.cos(a) + tB.y * Math.sin(a)) * (1 - out * 0.5) + n.y * out;
      const sz = (tA.z * Math.cos(a) + tB.z * Math.sin(a)) * (1 - out * 0.5) + n.z * out;
      put(sparkB, 1, pos.x + n.x * 0.01, pos.y + n.y * 0.01, pos.z + n.z * 0.01, sx * sp, sy * sp, sz * sp, 0.12 + rnd() * 0.3, 1, 1, 0.006 + rnd() * 0.005,
        7, 4.2, 1.6, 1, GRAVITY, 1.5, WHOLE, 0, 0);
    }
    if (sparks > 2) put(glowB, 0, pos.x + n.x * 0.02, pos.y + n.y * 0.02, pos.z + n.z * 0.02, 0, 0, 0, 0.06, 0.1, 0.24, 0, 2.6, 1.5, 0.6, 1, 0, 0, WHOLE, 0, 0);
    if (S.glint) {
      for (let i = 0; i < S.glint; i++) {
        const a = rnd() * 6.283;
        const sp = 1 + rnd() * 3;
        put(sparkB, 1, pos.x, pos.y, pos.z, (tA.x * Math.cos(a) + tB.x * Math.sin(a) + n.x) * sp, (tA.y * Math.cos(a) + tB.y * Math.sin(a) + n.y) * sp,
          (tA.z * Math.cos(a) + tB.z * Math.sin(a) + n.z) * sp, 0.2 + rnd() * 0.3, 1, 1, 0.006, 1.6, 1.8, 1.9, 1, GRAVITY, 1, WHOLE, 0, 0);
      }
    }
    // dust: a jet straight off the wall and a slower cloud that hangs
    const amt = S.amount;
    if (amt > 0.05) {
      const d = S.dust;
      const puffs = Math.max(1, Math.round(amt * 2.2));
      for (let i = 0; i < puffs; i++) {
        const sp = (0.5 + rnd() * 1.6) * (i === 0 ? 1.6 : 0.7);
        const jx = (rnd() - 0.5) * 0.7;
        const jy = (rnd() - 0.5) * 0.7;
        put(dustB, 3, pos.x + n.x * 0.03, pos.y + n.y * 0.03, pos.z + n.z * 0.03,
          (n.x + tA.x * jx + tB.x * jy) * sp, (n.y + tA.y * jx + tB.y * jy) * sp + 0.15, (n.z + tA.z * jx + tB.z * jy) * sp,
          0.6 + rnd() * 0.8 * amt, 0.1 + 0.06 * amt, (0.36 + rnd() * 0.3) * Math.sqrt(amt), 0, d[0], d[1], d[2], 1.25, -0.05, 2.6, DUST_FRAMES[(rnd() * 4) | 0], rnd() * 6.283, (rnd() - 0.5) * 2);
      }
      // chips: small bits that fly and fall (splinters off wood)
      const chips = Math.round((S.chips ? 5 : 3) * amt * (0.5 + rnd()));
      const cc = S.chips || d;
      for (let i = 0; i < chips; i++) {
        const a = rnd() * 6.283;
        const out = 0.4 + rnd() * 0.8;
        const sp = 1.2 + rnd() * 3.2;
        put(dustB, 1, pos.x + n.x * 0.01, pos.y + n.y * 0.01, pos.z + n.z * 0.01,
          ((tA.x * Math.cos(a) + tB.x * Math.sin(a)) * 0.7 + n.x * out) * sp, ((tA.y * Math.cos(a) + tB.y * Math.sin(a)) * 0.7 + n.y * out) * sp + 0.6,
          ((tA.z * Math.cos(a) + tB.z * Math.sin(a)) * 0.7 + n.z * out) * sp, 0.3 + rnd() * 0.4, 1, 1, S.chips ? 0.012 : 0.009,
          cc[0] * 0.8, cc[1] * 0.8, cc[2] * 0.8, 0.95, GRAVITY, 0.8, DUST_FRAMES[(rnd() * 4) | 0], 0, 0);
      }
    }
  }

  function bodyHit(pos, dir, owner, power) {
    const own = Number.isInteger(owner) ? owner : -1;
    const k = power > 0 ? Math.min(power, 2.5) : 1;
    // cloth dust and a dark puff carried a little way on by the bullet
    for (let i = 0; i < 2; i++) {
      const sp = 0.3 + rnd() * 0.9;
      put(dustB, 3, pos.x, pos.y, pos.z, dir.x * sp + (rnd() - 0.5) * 0.5, dir.y * sp + 0.1 + rnd() * 0.3, dir.z * sp + (rnd() - 0.5) * 0.5,
        0.4 + rnd() * 0.35, 0.07, 0.2 + rnd() * 0.12, 0, 0.16, 0.13, 0.11, 1.1, 0.2, 3, DUST_FRAMES[(rnd() * 4) | 0], rnd() * 6.283, (rnd() - 0.5) * 3);
    }
    if (bloodLevel <= 0) {
      smokePuff(pos.x, pos.y, pos.z, dir.x * 0.4, 0.1, dir.z * 0.4, 0.24, 0.55, 0.12, 0.7);
      return;
    }
    const lv = bloodLevel;
    // the red mist: a burst where the round went in, most of it carried on along its way, a little thrown back
    const mists = Math.max(1, Math.round((3 + 2 * k) * lv));
    for (let i = 0; i < mists; i++) {
      const back = i === 0;
      const sp = back ? -(0.4 + rnd() * 0.6) : 0.8 + rnd() * 2.2 * k;
      const f = SMOKE_FRAMES[(rnd() * 4) | 0];
      const sh = 0.55 + rnd() * 0.25;
      put(smokeB, 3, pos.x, pos.y, pos.z, dir.x * sp + (rnd() - 0.5) * 0.7, dir.y * sp + (rnd() - 0.3) * 0.5, dir.z * sp + (rnd() - 0.5) * 0.7,
        0.35 + rnd() * 0.45, 0.05, (0.22 + rnd() * 0.22) * Math.sqrt(k), 0, 0.46 * sh, 0.02 * sh, 0.018 * sh, 0.75, 0.6, 3.2, f, rnd() * 6.283, (rnd() - 0.5) * 2);
    }
    // droplets: dark streaks that fly on with the round and fall
    const drops = Math.round((6 + 6 * k) * lv);
    for (let i = 0; i < drops; i++) {
      const sp = 1.4 + rnd() * 3.6 * k;
      put(dustB, 1, pos.x, pos.y, pos.z, dir.x * sp + (rnd() - 0.5) * 1.6, dir.y * sp + 0.4 + rnd() * 1.2, dir.z * sp + (rnd() - 0.5) * 1.6,
        0.3 + rnd() * 0.45, 1, 1, 0.006 + rnd() * 0.006, 0.36, 0.012, 0.01, 1, GRAVITY, 0.4, DUST_FRAMES[(rnd() * 4) | 0], 0, 0);
    }
    if (hitsThisFrame >= BLOOD_HITS_PER_FRAME) return;
    hitsThisFrame++;
    blood(pos, dir, own, k);
  }

  // ---- blood decals
  // Do the four corners of a square (centre p, normal n, half size h along u and w) lie on the surface?
  function bloodFits(w, p, n, h) {
    for (let k = 0; k < 4; k++) {
      const a = (k & 1 ? 1 : -1) * h;
      const b = (k & 2 ? 1 : -1) * h;
      const x = p.x + bU.x * a + bW.x * b + n.x * 0.05;
      const y = p.y + bU.y * a + bW.y * b + n.y * 0.05;
      const z = p.z + bU.z * a + bW.z * b + n.z * 0.05;
      if (!rayWorld(w, x, y, z, -n.x, -n.y, -n.z, 0.1, fitHit, RAY_BULLET)) return false;
      if (fitHit.t < 0.03 || fitHit.t > 0.07 || fitHit.nx * n.x + fitHit.ny * n.y + fitHit.nz * n.z < 0.9) return false;
    }
    return true;
  }

  // The corners of decal q at a share s of its full size (a pool grows from the middle).
  function bloodQuad(q, s) {
    const S = bloodShape;
    const o9 = q * 9;
    const px = S[o9], py = S[o9 + 1], pz = S[o9 + 2];
    const ux = S[o9 + 3] * s, uy = S[o9 + 4] * s, uz = S[o9 + 5] * s;
    const wx = S[o9 + 6] * s, wy = S[o9 + 7] * s, wz = S[o9 + 8] * s;
    const P = bPos.array;
    const o = q * 12;
    P[o] = px - ux - wx; P[o + 1] = py - uy - wy; P[o + 2] = pz - uz - wz;
    P[o + 3] = px + ux - wx; P[o + 4] = py + uy - wy; P[o + 5] = pz + uz - wz;
    P[o + 6] = px + ux + wx; P[o + 7] = py + uy + wy; P[o + 8] = pz + uz + wz;
    P[o + 9] = px - ux + wx; P[o + 10] = py - uy + wy; P[o + 11] = pz - uz + wz;
  }

  // One decal at p on the surface of normal n, the picture's +u along bU (in the surface), half size h: shrunk until
  // it lies whole on the surface, left out when even small it would hang over an edge. On a wall the picture's +v
  // (its runs) goes down. owner: the body's life it belongs to (-1 nobody's); grow: seconds it spreads over (0 none).
  function bloodDecal(w, p, n, h, cell, alpha, owner, grow) {
    bW.crossVectors(n, bU);
    if (Math.abs(n.y) < 0.6 && bW.y > 0) bW.negate();
    let half = h;
    for (let tries = 0; tries < 3 && !bloodFits(w, p, n, half); tries++) half *= 0.6;
    if (!bloodFits(w, p, n, half)) return -1;
    // a free place near the ring's next one; when there is none the oldest goes
    let q = bloodNext;
    for (let k = 0; k < 64; k++) {
      const c = (bloodNext + k) % BLOOD_CAP;
      if (bloodState[c] === 0) { q = c; break; }
    }
    bloodNext = (q + 1) % BLOOD_CAP;
    if (q >= bloodUsed) bloodUsed = q + 1;
    if (bloodState[q] === 0) bloodLive++;
    const S = bloodShape;
    const o9 = q * 9;
    S[o9] = p.x + n.x * 0.004; S[o9 + 1] = p.y + n.y * 0.004; S[o9 + 2] = p.z + n.z * 0.004;
    S[o9 + 3] = bU.x * half; S[o9 + 4] = bU.y * half; S[o9 + 5] = bU.z * half;
    S[o9 + 6] = bW.x * half; S[o9 + 7] = bW.y * half; S[o9 + 8] = bW.z * half;
    bloodQuad(q, grow > 0 ? 0.12 : 1);
    const Nn = bNor.array;
    const o = q * 12;
    for (let k = 0; k < 4; k++) {
      Nn[o + k * 3] = n.x; Nn[o + k * 3 + 1] = n.y; Nn[o + k * 3 + 2] = n.z;
    }
    const u0 = (cell & 1) * 0.5;
    const v0c = (cell >> 1) * 0.5;
    const U = bUv.array;
    const ou = q * 8;
    U[ou] = u0; U[ou + 1] = v0c; U[ou + 2] = u0 + 0.5; U[ou + 3] = v0c;
    U[ou + 4] = u0 + 0.5; U[ou + 5] = v0c + 0.5; U[ou + 6] = u0; U[ou + 7] = v0c + 0.5;
    bloodOwner[q] = Number.isInteger(owner) ? owner : -1;
    bloodAge[q] = 0;
    bloodLife[q] = bloodOwner[q] >= 0 ? Infinity : BLOOD_LIFE * (0.9 + 0.2 * rnd());
    bloodAlpha[q] = alpha;
    bloodGrow[q] = grow > 0 ? grow : 0;
    bloodState[q] = 1;
    // a new decal is drawn from its first frame: its colour starts clear (updateBlood brings it in)
    const C = bCol.array;
    for (let k = 0; k < 4; k++) C[q * 16 + k * 4 + 3] = 0;
    bPos.needsUpdate = true;
    bNor.needsUpdate = true;
    bUv.needsUpdate = true;
    bCol.needsUpdate = true;
    bPos.clearUpdateRanges();
    bNor.clearUpdateRanges();
    bUv.clearUpdateRanges();
    bCol.clearUpdateRanges();
    bloodGeo.setDrawRange(0, bloodUsed * 6);
    bloodMesh.visible = true;
    return q;
  }

  // A turn of bU about n by a.
  function bloodTurn(n, a) {
    bW.crossVectors(n, bU);
    bU.multiplyScalar(Math.cos(a)).addScaledVector(bW, Math.sin(a));
  }

  // Spatter on whatever is behind the body along (dx, dy, dz), the streaks running on along it.
  function spatter(w, pos, dx, dy, dz, size, alpha, owner) {
    if (!rayWorld(w, pos.x + dx * 0.05, pos.y + dy * 0.05, pos.z + dz * 0.05, dx, dy, dz, BLOOD_REACH, bHit, RAY_BULLET)) return;
    bN.set(bHit.nx, bHit.ny, bHit.nz);
    bP.set(pos.x + dx * (0.05 + bHit.t), pos.y + dy * (0.05 + bHit.t), pos.z + dz * (0.05 + bHit.t));
    bD.set(dx, dy, dz);
    bU.copy(bD).addScaledVector(bN, -bD.dot(bN));
    if (bU.lengthSq() < 1e-4) basis(bN, bU, bW);
    bU.normalize();
    bloodTurn(bN, (rnd() - 0.5) * 0.5);
    const far = bHit.t / BLOOD_REACH;
    bloodDecal(w, bP, bN, Math.min(0.6, size * (1 + bHit.t * 0.35)), rnd() < 0.5 ? 0 : 1, alpha * (1 - 0.45 * far), owner, 0);
  }

  // Drops (or a pool) on the floor under (x, y, z).
  function floorBlood(w, x, y, z, half, cell, alpha, owner, grow) {
    if (!rayWorld(w, x, y, z, 0, -1, 0, 3, bHit, RAY_BULLET) || bHit.ny < 0.7) return -1;
    bN.set(bHit.nx, bHit.ny, bHit.nz);
    bP.set(x, y - bHit.t, z);
    basis(bN, bU, bW);
    bloodTurn(bN, rnd() * PI * 2);
    return bloodDecal(w, bP, bN, half, cell, alpha, owner, grow);
  }

  function blood(pos, dir, owner, k) {
    const w = worldNow();
    if (!w) return;
    const lv = bloodLevel;
    // the spatter: one big streak straight on, and a few more round it (more of them for a head hit)
    spatter(w, pos, dir.x, dir.y, dir.z, (0.2 + 0.12 * rnd()) * Math.sqrt(k) * (0.7 + 0.3 * lv), 0.96, owner);
    if (lv >= 1) {
      basis(dir, tA, tB);
      const more = k > 1.2 ? 3 : 1 + (rnd() < 0.5 ? 1 : 0);
      for (let i = 0; i < more; i++) {
        const a = rnd() * PI * 2;
        const r = 0.12 + rnd() * 0.22;
        v1.copy(dir).addScaledVector(tA, Math.cos(a) * r).addScaledVector(tB, Math.sin(a) * r).normalize();
        spatter(w, pos, v1.x, v1.y, v1.z, 0.1 + 0.1 * rnd() * k, 0.9, owner);
      }
    }
    // drops on the floor under the hit, a little on along the bullet's way, and often a small pool
    const fx = dir.x;
    const fz = dir.z;
    const along = 0.08 + rnd() * 0.25;
    floorBlood(w, pos.x + fx * along, pos.y, pos.z + fz * along, (0.16 + rnd() * 0.12) * (0.7 + 0.3 * lv), 2, 0.92, owner, 0);
    if (lv >= 1 && rnd() < 0.55) {
      const a = rnd() * PI * 2;
      floorBlood(w, pos.x + fx * along + Math.cos(a) * 0.15, pos.y, pos.z + fz * along + Math.sin(a) * 0.15, 0.17 + rnd() * 0.16, 3, 0.95, owner, 0.6);
    }
    // what the round carried on: drops further along its way
    if (lv >= 1) {
      const on = 1 + (rnd() < 0.5 ? 1 : 0) + (k > 1.2 ? 1 : 0);
      for (let i = 0; i < on; i++) {
        const d = 0.45 + rnd() * 1.1 * k;
        floorBlood(w, pos.x + fx * d + (rnd() - 0.5) * 0.3, pos.y, pos.z + fz * d + (rnd() - 0.5) * 0.3, 0.07 + rnd() * 0.08, 2, 0.88, owner, 0);
      }
    }
  }

  // One drop off a bleeding wound: a dark streak falls, and where it lands it lies.
  function drip(pos, owner, size) {
    const w = worldNow();
    if (!w || bloodLevel < 1) return;
    if (!rayWorld(w, pos.x, pos.y, pos.z, 0, -1, 0, 3, bHit, RAY_BULLET) || bHit.ny < 0.7) return;
    const fall = Math.sqrt(2 * Math.max(0.02, bHit.t) / GRAVITY);
    put(dustB, 1, pos.x, pos.y, pos.z, (rnd() - 0.5) * 0.15, -0.2, (rnd() - 0.5) * 0.15, fall, 1, 1, 0.005 + rnd() * 0.003,
      0.34, 0.012, 0.01, 0.95, GRAVITY, 0, DUST_FRAMES[0], 0, 0);
    const i = dripN < DRIP_CAP ? dripN++ : ((rnd() * DRIP_CAP) | 0);
    const o = i * DR;
    drips[o] = fall;
    drips[o + 1] = pos.x; drips[o + 2] = pos.y - bHit.t; drips[o + 3] = pos.z;
    drips[o + 4] = bHit.nx; drips[o + 5] = bHit.ny; drips[o + 6] = bHit.nz;
    drips[o + 7] = size > 0 ? size : 0.05 + rnd() * 0.05;
    drips[o + 8] = Number.isInteger(owner) ? owner : -1;
  }

  // The fallen bleed out: a pool spreads on the floor under pos (two overlapping ones, so its edge is its own).
  function pool(pos, owner, size, seconds) {
    const w = worldNow();
    if (!w || bloodLevel < 1) return;
    const s = size > 0 ? size : 0.55 + rnd() * 0.25;
    const t = seconds > 0 ? seconds : 9;
    floorBlood(w, pos.x, pos.y + 0.35, pos.z, s, 3, 0.97, owner, t);
    const a = rnd() * PI * 2;
    floorBlood(w, pos.x + Math.cos(a) * s * 0.4, pos.y + 0.35, pos.z + Math.sin(a) * s * 0.4, s * 0.7, 3, 0.95, owner, t * 1.3);
  }

  // That body's blood fades out (its corpse goes).
  function releaseBlood(owner, seconds) {
    if (!Number.isInteger(owner) || owner < 0) return;
    const t = seconds > 0 ? seconds : BLOOD_FADE;
    for (let q = 0; q < bloodUsed; q++) {
      if (bloodOwner[q] !== owner || bloodState[q] === 0) continue;
      bloodOwner[q] = -1;
      if (bloodLife[q] > t) bloodLife[q] = t;
      bloodState[q] = 1;
    }
    for (let i = 0; i < dripN; i++) if (drips[i * DR + 8] === owner) drips[i * DR + 8] = -1;
  }

  function setBlood(level) {
    const lv = BLOOD_LEVEL[level];
    bloodLevel = lv === undefined ? 1 : lv;
  }

  function updateBlood(dt) {
    hitsThisFrame = 0;
    // drops that have landed lie where they fell
    const w = dripN ? worldNow() : null;
    for (let i = 0; i < dripN; i++) {
      const o = i * DR;
      drips[o] -= dt;
      if (drips[o] > 0) continue;
      if (w) {
        bN.set(drips[o + 4], drips[o + 5], drips[o + 6]);
        bP.set(drips[o + 1], drips[o + 2], drips[o + 3]);
        basis(bN, bU, bW);
        bloodTurn(bN, rnd() * PI * 2);
        bloodDecal(w, bP, bN, drips[o + 7], 2, 0.9, drips[o + 8] | 0, 0);
      }
      dripN--;
      if (i < dripN) drips.copyWithin(o, dripN * DR, dripN * DR + DR);
      i--;
    }
    if (!bloodUsed) return;
    const C = bCol.array;
    let lo = BLOOD_CAP;
    let hi = -1;
    let grew = false;
    for (let q = 0; q < bloodUsed; q++) {
      const st = bloodState[q];
      if (st !== 1) continue;
      const age = (bloodAge[q] += dt);
      bloodLife[q] -= dt;
      const o = q * 16;
      if (bloodLife[q] <= 0) {
        for (let k = 0; k < 4; k++) C[o + k * 4 + 3] = 0;
        bloodState[q] = 0;
        bloodOwner[q] = -1;
        bloodLive--;
        if (q < lo) lo = q;
        if (q > hi) hi = q;
        continue;
      }
      const g = bloodGrow[q];
      if (g > 0) {
        // spreading: quick at first, slower as it widens
        const x = Math.min(1, age / g);
        bloodQuad(q, 0.12 + 0.88 * (1 - (1 - x) * (1 - x) * (1 - x)));
        grew = true;
        if (x >= 1) bloodGrow[q] = 0;
      }
      const a = bloodAlpha[q] * Math.min(1, bloodLife[q] / BLOOD_FADE, age / 0.06);
      // fresh blood is a lit red; it dries to a dull dark brown-red
      const dry = Math.min(1, age / BLOOD_DRY);
      const cr = 1 - 0.5 * dry;
      const cg = 1 - 0.35 * dry;
      for (let k = 0; k < 4; k++) {
        C[o + k * 4] = cr;
        C[o + k * 4 + 1] = cg;
        C[o + k * 4 + 2] = cg;
        C[o + k * 4 + 3] = a;
      }
      if (q < lo) lo = q;
      if (q > hi) hi = q;
      // dry, whole and still its body's: nothing changes until releaseBlood
      if (dry >= 1 && bloodGrow[q] === 0 && bloodLife[q] === Infinity) bloodState[q] = 2;
    }
    if (hi >= lo) {
      bCol.clearUpdateRanges();
      bCol.addUpdateRange(lo * 16, (hi - lo + 1) * 16);
      bCol.needsUpdate = true;
      if (grew) {
        bPos.clearUpdateRanges();
        bPos.addUpdateRange(lo * 12, (hi - lo + 1) * 12);
        bPos.needsUpdate = true;
      }
    }
    if (bloodLive <= 0) {
      bloodLive = 0;
      bloodUsed = 0;
      bloodNext = 0;
      bloodGeo.setDrawRange(0, 0);
      bloodMesh.visible = false;
    }
  }

  // The holes a round left going through thin bodywork between from and to: one where it went in, one out.
  function through(from, to, pen) {
    const w = worldNow();
    if (!w || !(pen > 0)) return;
    bD.subVectors(to, from);
    const len = bD.length();
    if (len < 0.01) return;
    bD.multiplyScalar(1 / len);
    rayBullet(w, from.x, from.y, from.z, bD.x, bD.y, bD.z, len + 0.01, pen, thru);
    for (let k = 0; k < thru.np && k < 6; k++) {
      for (let side = 0; side < 2; side++) {
        const t = thru.pass[k * 3 + side];
        const s = side ? -1 : 1;
        const x = from.x + bD.x * t;
        const y = from.y + bD.y * t;
        const z = from.z + bD.z * t;
        // the face it crossed there: a short ray into it from outside
        if (!rayWorld(w, x - bD.x * 0.02 * s, y - bD.y * 0.02 * s, z - bD.z * 0.02 * s, bD.x * s, bD.y * s, bD.z * s, 0.04, fitHit, RAY_BULLET)) continue;
        bP.set(x, y, z);
        bN.set(fitHit.nx, fitHit.ny, fitHit.nz);
        impact(bP, bN, fitHit.surf);
      }
    }
  }

  function setWorld(w) {
    worldRef = w || null;
  }

  function shell(pos, vel, kind, floorY) {
    const i = shellN < SHELL_CAP ? shellN++ : ((rnd() * SHELL_CAP) | 0);
    const o = i * SH;
    shells[o] = pos.x; shells[o + 1] = pos.y; shells[o + 2] = pos.z;
    shells[o + 3] = vel.x; shells[o + 4] = vel.y; shells[o + 5] = vel.z;
    shells[o + 6] = rnd() * 6.283; shells[o + 7] = rnd() * 6.283; shells[o + 8] = rnd() * 6.283;
    shells[o + 9] = (rnd() - 0.5) * 30; shells[o + 10] = (rnd() - 0.5) * 30; shells[o + 11] = (rnd() - 0.5) * 30;
    shells[o + 12] = 4 + rnd() * 2;
    shells[o + 13] = floorY !== undefined ? floorY : pos.y - 1.3;
    shells[o + 14] = 0;
    shellKind[i] = SHELLS[kind] || SHELLS.rifle;
    const c = shellKind[i][2];
    shellMesh.setColorAt(i, col.setRGB(c[0], c[1], c[2]));
    shellMesh.instanceColor.needsUpdate = true;
  }

  function dust(pos, amount) {
    const amt = amount === undefined ? 1 : amount;
    const n = Math.max(1, Math.round(2 * amt));
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.283;
      const sp = 0.25 + rnd() * 0.6;
      put(dustB, 3, pos.x + Math.cos(a) * 0.06, pos.y + 0.03, pos.z + Math.sin(a) * 0.06, Math.cos(a) * sp, 0.15 + rnd() * 0.3, Math.sin(a) * sp,
        0.8 + rnd() * 0.9, 0.16, (0.42 + rnd() * 0.3) * Math.sqrt(Math.max(amt, 0.2)), 0, 0.5, 0.47, 0.42, 0.85 * Math.min(1, 0.4 + amt * 0.6), -0.03, 2.2,
        DUST_FRAMES[(rnd() * 4) | 0], rnd() * 6.283, (rnd() - 0.5));
    }
  }

  function updateTracers(dt) {
    const p = tracerB.iPos.array;
    const ax = tracerB.iAxis.array;
    const sz = tracerB.iSize.array;
    const cl = tracerB.iColor.array;
    const uv = tracerB.iUv.array;
    let n = tracerN;
    for (let i = 0; i < n; i++) {
      const o = i * TR;
      tracers[o + 7] += 260 * dt;
      const head = Math.min(tracers[o + 7], tracers[o + 6]);
      const tail = Math.max(tracers[o + 7] - tracers[o + 8], 0);
      if (tail >= tracers[o + 6]) {
        n--;
        if (i < n) tracers.copyWithin(o, n * TR, n * TR + TR);
        i--;
        continue;
      }
      const len = Math.max(head - tail, 0.01);
      p[i * 3] = tracers[o] + tracers[o + 3] * tail;
      p[i * 3 + 1] = tracers[o + 1] + tracers[o + 4] * tail;
      p[i * 3 + 2] = tracers[o + 2] + tracers[o + 5] * tail;
      ax[i * 4] = tracers[o + 3] * len;
      ax[i * 4 + 1] = tracers[o + 4] * len;
      ax[i * 4 + 2] = tracers[o + 5] * len;
      ax[i * 4 + 3] = 0;
      sz[i * 2] = 1;
      sz[i * 2 + 1] = tracers[o + 9];
      cl[i * 4] = 9; cl[i * 4 + 1] = 6.2; cl[i * 4 + 2] = 3;
      cl[i * 4 + 3] = 1;
      uv[i * 4] = 0; uv[i * 4 + 1] = 0; uv[i * 4 + 2] = 1; uv[i * 4 + 3] = 1;
    }
    tracerN = n;
    tracerB.geo.instanceCount = n;
    tracerB.mesh.visible = n > 0;
    if (n > 0) {
      tracerB.iPos.needsUpdate = tracerB.iAxis.needsUpdate = tracerB.iSize.needsUpdate = tracerB.iColor.needsUpdate = tracerB.iUv.needsUpdate = true;
    }
  }

  function updateShells(dt) {
    let n = shellN;
    for (let i = 0; i < n; i++) {
      const o = i * SH;
      shells[o + 12] -= dt;
      if (shells[o + 12] <= 0) {
        n--;
        if (i < n) {
          shells.copyWithin(o, n * SH, n * SH + SH);
          shellKind[i] = shellKind[n];
          shellMesh.getColorAt(n, col);
          shellMesh.setColorAt(i, col);
          shellMesh.instanceColor.needsUpdate = true;
        }
        i--;
        continue;
      }
      const kd = shellKind[i];
      const state = shells[o + 14];
      if (state < 2) {
        shells[o + 4] -= GRAVITY * dt;
        shells[o] += shells[o + 3] * dt;
        shells[o + 1] += shells[o + 4] * dt;
        shells[o + 2] += shells[o + 5] * dt;
        shells[o + 6] += shells[o + 9] * dt;
        shells[o + 7] += shells[o + 10] * dt;
        shells[o + 8] += shells[o + 11] * dt;
        const floor = shells[o + 13] + kd[0];
        if (shells[o + 1] < floor && shells[o + 4] < 0) {
          shells[o + 1] = floor;
          if (state === 0 && shells[o + 4] < -0.8) {
            // one bounce, most of the speed lost
            shells[o + 4] *= -0.32;
            shells[o + 3] *= 0.55;
            shells[o + 5] *= 0.55;
            shells[o + 9] *= 0.5; shells[o + 10] *= 0.5; shells[o + 11] *= 0.5;
            shells[o + 14] = 1;
          } else {
            // lying on its side, wherever it was pointing
            shells[o + 3] = shells[o + 4] = shells[o + 5] = 0;
            shells[o + 6] = PI / 2;
            shells[o + 8] = 0;
            shells[o + 14] = 2;
          }
        }
      }
      const fade = Math.min(1, shells[o + 12] / 0.3);
      e3.set(shells[o + 6], shells[o + 7], shells[o + 8], 'YXZ');
      q4.setFromEuler(e3);
      v0.set(shells[o], shells[o + 1], shells[o + 2]);
      s3.set(kd[0] * fade, kd[1] * fade, kd[0] * fade);
      shellMesh.setMatrixAt(i, m4.compose(v0, q4, s3));
    }
    shellN = n;
    shellMesh.count = n;
    shellMesh.visible = n > 0;
    if (n > 0) shellMesh.instanceMatrix.needsUpdate = true;
  }

  function update(dtIn) {
    const dt = Math.min(Math.max(dtIn || 0, 0), 0.1);
    // smoke takes the light there is: sun and sky, as a matt grey thing would
    const L = engine.lights;
    light.set(0.02, 0.02, 0.02);
    if (L && L.hemi) {
      col.copy(L.hemi.color).multiplyScalar(L.hemi.intensity * 0.3);
      light.x += col.r; light.y += col.g; light.z += col.b;
      col.copy(L.hemi.groundColor).multiplyScalar(L.hemi.intensity * 0.1);
      light.x += col.r; light.y += col.g; light.z += col.b;
    }
    if (L && L.sun && L.sun.visible) {
      col.copy(L.sun.color).multiplyScalar(L.sun.intensity * 0.2);
      light.x += col.r; light.y += col.g; light.z += col.b;
    }
    engine.renderer.getDrawingBufferSize(bufSize);
    const px = 2 * Math.tan(engine.camera.fov * PI / 360) / Math.max(1, bufSize.y);
    for (const b of batches) {
      b.mat.uniforms.uLight.value.copy(light);
      b.mat.uniforms.uPx.value = px;
    }

    // the player's own barrel smokes for a moment after a long burst
    sinceOwn += dt;
    if (heat > 0) {
      if (sinceOwn > 0.12 && heat > 4 && sinceOwn < 1.4) {
        wispClock += dt;
        if (wispClock > 0.07) {
          wispClock = 0;
          smokePuff(ownMuzzle.x, ownMuzzle.y, ownMuzzle.z, ownDir.x * 0.08 + (rnd() - 0.5) * 0.06, 0.22 + rnd() * 0.12, ownDir.z * 0.08 + (rnd() - 0.5) * 0.06,
            0.12 + rnd() * 0.1, 1.2 + rnd() * 0.8, 0.6, 0.3 * Math.min(1, heat / 8));
        }
      }
      heat = Math.max(0, heat - dt * (sinceOwn > 0.12 ? 3.2 : 0.8));
    }

    muzzleB.update(dt);
    glowB.update(dt);
    sparkB.update(dt);
    smokeB.update(dt);
    dustB.update(dt);
    updateTracers(dt);
    updateShells(dt);
    updateBlood(dt);
  }

  function clear() {
    for (const b of batches) b.clear();
    tracerN = 0;
    shellN = 0;
    shellMesh.count = 0;
    shellMesh.visible = false;
    for (const h of holes) {
      h.next = 0;
      h.used = 0;
      h.geo.setDrawRange(0, 0);
      h.mesh.visible = false;
    }
    bloodUsed = 0;
    bloodNext = 0;
    bloodLive = 0;
    bloodState.fill(0);
    bloodOwner.fill(-1);
    dripN = 0;
    bloodGeo.setDrawRange(0, 0);
    bloodMesh.visible = false;
    heat = 0;
  }

  function stats() {
    let sprites = tracerN;
    let calls = 0;
    for (const b of batches) {
      if (b !== tracerB) sprites += b.n;
      if (b.mesh.visible) calls++;
    }
    let hl = 0;
    for (const h of holes) {
      hl += h.used;
      if (h.mesh.visible) calls++;
    }
    if (shellMesh.visible) calls++;
    if (bloodMesh.visible) calls++;
    return { sprites, holes: hl, shells: shellN, blood: bloodLive, drips: dripN, calls };
  }

  function dispose() {
    for (const b of batches) b.dispose();
    for (const h of holes) h.geo.dispose();
    shellGeo.dispose();
    shellMat.dispose();
    bloodGeo.dispose();
    bloodMat.dispose();
    // the blood picture is shared with the bodies (engine/blood.js): it stays
    scene.remove(group);
  }

  return { muzzle, tracer, impact, bodyHit, drip, pool, releaseBlood, setBlood, through, setWorld, shell, dust, update, clear, stats, dispose };
}
