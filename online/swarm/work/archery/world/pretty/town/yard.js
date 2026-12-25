// OWNER: town role. Training yard on the old main street: straw butts at 10/20/30/40 m, a target sliding on a rail,
// wind flags, the war's ballistics (Sim.drawFrac / Sim.arrowSpeed with your equipped bow, gravity, wind) and scoring.
//   yardStatic(B, rr)              -> adds fence, rail, backstop, butts, stands, painted faces to the town's merged builder
//   yardMaterials()                -> { tface, straw } extra builder materials (ring-painted face, straw)
//   createYard(ctx, scene, camera) -> { update(dt, pos, active) -> {inZone, drawing, f, speed}, drawHud(g, w, h),
//                                       reset(), startPrecision(invite?), inZone(), hint(), dispose() }
// Events: yard:enter / yard:leave {precision}, yard:shot {hit, ring, dist, points, moving}, yard:score {score, shots, hits, best,
// newBest, round, left, wind}, yard:round {score, best, newBest, shots, hits}. Listens: ui:yard {action:'reset'}, KeyR.
// Shooting only works inside YARD.zone (the stand behind the shooting-line rail).
import THREE from '../shared/three.js';
import Sim, {
  CFG,
  drawFrac,
  arrowSpeed
} from '../sim.js';
import {
  createShotGuide,
  drawCharge,
  alignFlight
} from '../shared/shot-guide.js';
import {
  bowStats
} from '../war/bows.js';
import {
  makeArrow
} from '../shared/characters.js';
import {
  sfx
} from '../shared/audio.js';
import {
  createDragon,
  WAKE_FADE
} from '../war/dragon.js';
import {
  createFx
} from '../shared/fx.js';
import {
  createWindStreaks
} from '../fx/wind.js';
import {
  ribbon
} from '../ui/ribbon.js';
import {
  sunburst
} from '../fx/sunburst.js';
import {
  comfort,
  motionK
} from '../fx/comfort.js';
import {
  look,
  consumeRelease,
  isDrawHeld,
  isActive,
  setTouchButtons
} from '../shared/input.js';
import {
  isTouch,
  ROSTER
} from '../shared/constants.js';
import {
  springStep,
  recoilImpulse,
  poseFpBow,
  KICK_T,
  VIB_T
} from '../shared/fpbow.js';
import {
  TOWN,
  YARD
} from './layout.js';
import {
  precisionState,
  precisionPoints,
  finishPrecision,
  showPrecisionResult
} from '../progress/precision.js';

const hexc = h => {
  const c = new THREE.Color(h);
  return [c.r, c.g, c.b];
};
const ME_COLOR = ROSTER[0].color;
const MAX_ARROWS = 36; // flying + stuck (oldest stuck one is recycled)
const MAX_OBSERVED = 12; // cosmetic flights, separate from this player's round
const FACE_Z = 0.27; // face sits this far in front of the butt centre (toward the shooter)
const ringOf = (r, R) => (r > R ? 0 : Math.min(5, 5 - Math.floor(r / R * 5 - 1e-9)));

/* ---------- textures ---------- */
let ringTex = null,
  markTex = null;
/** Painted target face: 5 rings on straw-coloured canvas (outer cream, charcoal, blue, red, gold bull). */
function ringTexture() {
  if (ringTex) return ringTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const cols = ['#efe2c0', '#3a3430', '#3f6ea8', '#c23a2c', '#f0b938'];
  g.fillStyle = '#d9bf78';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = cols[i];
    g.beginPath();
    g.arc(128, 128, 126 * (1 - i / 5), 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(20,12,6,.55)';
    g.lineWidth = 2;
    g.stroke();
  }
  g.fillStyle = 'rgba(30,20,10,.6)';
  g.beginPath();
  g.arc(128, 128, 3, 0, 7);
  g.fill(); // centre pin
  // straw showing through the paint: short random strokes
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 256,
      y = rnd() * 256,
      a = rnd() * 3.14,
      l = 3 + rnd() * 7;
    g.strokeStyle = rnd() < 0.5 ? 'rgba(120,90,40,.22)' : 'rgba(255,240,200,.18)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  ringTex = new THREE.CanvasTexture(c);
  ringTex.colorSpace = THREE.SRGBColorSpace;
  ringTex.anisotropy = 8;
  return ringTex;
}
/** Distance plates + the yard board, one 512x512 canvas: row 0 = board, rows 1-2 = 10/20/30/40 m, row 3 = 25 m. */
const MARK = {
  board: [0, 0, 512, 128],
  10: [0, 128, 256, 128],
  20: [256, 128, 256, 128],
  30: [0, 256, 256, 128],
  40: [256, 256, 256, 128],
  25: [0, 384, 256, 128]
};
const markUV = ([x, y, w, h]) => [x / 512, 1 - (y + h) / 512, (x + w) / 512, 1 - y / 512];

function markTexture() {
  if (markTex) return markTex;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const plate = ([x, y, w, h], text, size) => {
    g.fillStyle = '#5a3a20';
    g.fillRect(x + 4, y + 4, w - 8, h - 8);
    g.fillStyle = '#7a5230';
    g.fillRect(x + 12, y + 12, w - 24, h - 24);
    g.strokeStyle = 'rgba(0,0,0,.25)';
    g.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      g.beginPath();
      g.moveTo(x + 14, y + i * h / 3);
      g.lineTo(x + w - 14, y + i * h / 3);
      g.stroke();
    }
    g.font = `700 ${size}px Georgia, "Times New Roman", serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillText(text, x + w / 2 + 3, y + h / 2 + 4);
    g.fillStyle = '#f3e6c4';
    g.fillText(text, x + w / 2, y + h / 2 + 1);
  };
  // The floating plaque names the yard. Echo the target rings on the arch below.
  plate(MARK.board, '', 45);
  g.drawImage(ringTexture().image, 211, 19, 90, 90);
  for (const s of [-1, 1]) {
    g.save();
    g.translate(256, 64);
    g.scale(s, 1);
    g.fillStyle = '#f7d07e';
    g.fillRect(75, -3, 123, 6);
    g.fill(new Path2D('M56 0 L93 -16 L86 0 L93 16 Z M176 0 L196 -15 L218 -15 L198 0 L218 15 L196 15 Z'));
    g.restore();
  }
  for (const d of [10, 20, 30, 40, 25]) plate(MARK[d], d + ' m', 70);
  markTex = new THREE.CanvasTexture(c);
  markTex.colorSpace = THREE.SRGBColorSpace;
  markTex.anisotropy = 8;
  return markTex;
}

export function yardMaterials() {
  const std = o => new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    metalness: 0,
    ...o
  });
  return {
    tface: std({
      map: ringTexture(),
      roughness: 0.9
    }),
    ymark: std({
      map: markTexture(),
      side: THREE.DoubleSide
    })
  };
}

/* ---------- static geometry (merged into the town build) ---------- */
const STRAW = hexc('#d8b860'),
  STRAW_D = hexc('#b8984a'),
  BAND = hexc('#6a4a28'),
  POST = hexc('#9a7048');
/** A straw butt with a painted face at (x, y centre, z centre). The face points to -z (the shooter). */
function butt(B, x, y, z, R) {
  const h = R + 0.2;
  B.box('plain', x - h, y - h, z - 0.25, x + h, y + h, z + 0.25, {
    col: STRAW,
    topCol: STRAW_D,
    faces: '-z'
  });
  B.box('plain', x - h, y - h, z - 0.25, x + h, y + h, z + 0.25, {
    col: STRAW_D,
    top: false,
    faces: '+x-x+z'
  });
  for (const by of [y - h * 0.55, y + h * 0.55]) B.box('plain', x - h - 0.02, by - 0.03, z - 0.27, x + h + 0.02, by + 0.03, z + 0.27, {
    col: BAND,
    ao: false
  });
  for (const bx of [x - h * 0.8, x + h * 0.8]) B.box('plain', bx - 0.03, y - h - 0.01, z + 0.2, bx + 0.03, y + h + 0.02, z + 0.27, {
    col: BAND,
    ao: false
  });
  for (let i = 0; i < 9; i++) { // loose straw on top
    const g = new THREE.ConeGeometry(0.05, 0.16, 3);
    g.rotateZ((i % 3 - 1) * 0.5);
    B.geo('plain', g, x - h + 0.1 + i * (2 * h - 0.2) / 8, y + h + 0.06, z + ((i * 37) % 7 - 3) * 0.05, i, STRAW_D);
    g.dispose();
  }
  const face = new THREE.CircleGeometry(R, 40);
  B.geo('tface', face, x, y, z - FACE_Z, Math.PI);
  face.dispose();
  // A-frame stand: two front legs + a back strut
  const legH = y - h + 0.02;
  if (legH > 0.05) {
    for (const s of [-1, 1]) B.box('wood', x + s * (h - 0.12) - 0.06, 0, z - 0.1, x + s * (h - 0.12) + 0.06, legH + 0.3, z + 0.02, {
      su: 1,
      col: POST
    });
    const strut = new THREE.BoxGeometry(0.1, y + 0.4, 0.1);
    strut.rotateX(0.42);
    B.geo('wood', strut, x, (y + 0.4) / 2 - 0.05, z + 0.55, 0, POST);
    strut.dispose();
  }
}

function plate(B, key, x, y, z, w) {
  const uv = markUV(MARK[key]),
    h = w * (MARK[key][3] / MARK[key][2]);
  B.quad('ymark', [x + w / 2, y, z], [x - w / 2, y, z], [x - w / 2, y + h, z], [x + w / 2, y + h, z], uv); // faces -z
}
export function yardStatic(B, rr) {
  const Y = YARD,
    L = Y.line,
    R = Y.range;
  B.frame();
  // ground: worn dirt on the stand, a mown lane down the range, trampled strips toward each target
  B.quad('dirt', [-7.6, 0.021, L + 0.3], [7.6, 0.021, L + 0.3], [7.6, 0.021, 13.4], [-7.6, 0.021, 13.4], [-7.6 / 6, -(L + 0.3) / 6, 7.6 / 6, -13.4 / 6]);
  for (const t of Y.targets) {
    const z = L + t.d,
      w = 0.9;
    B.quad('dirt', [t.x - w, 0.018, z + 1.2], [t.x + w, 0.018, z + 1.2], [t.x + w, 0.018, z - 2.2], [t.x - w, 0.018, z - 2.2], [0, 0, 0.3, 0.6], hexc('#c8b090'));
  }
  // shooting-line rail (waist high) with posts, and the line painted on the ground
  B.box('wood', -7.6, 0.78, L - 0.06, 7.6, 0.86, L + 0.06, {
    su: 2
  });
  for (let x = -7.5; x <= 7.6; x += 3.75) B.box('wood', x - 0.06, 0, L - 0.06, x + 0.06, 0.9, L + 0.06, {
    su: 1
  });
  B.box('plain', -7.4, 0.026, L - 0.36, 7.4, 0.032, L - 0.24, {
    col: hexc('#efe6d0'),
    ao: false
  });
  // side fences down the range (posts + two rails) and short walls that close the stand from the plaza ring
  for (const sx of [R.x0, R.x1]) {
    for (let z = L; z <= Y.backstop.z; z += 3.1) B.box('wood', sx - 0.08, 0, z - 0.08, sx + 0.08, 1.35, z + 0.08, {
      su: 1,
      col: POST
    });
    for (const y of [0.55, 1.15]) B.box('wood', sx - 0.04, y, L, sx + 0.04, y + 0.1, Y.backstop.z, {
      su: 2,
      col: POST
    });
  }
  for (const sx of [-1, 1]) {
    B.box('wood', sx * 7.6 - 0.07, 0, 13.4, sx * 7.6 + 0.07, 1.14, L + 0.07, {
      su: 1
    });
    B.box('wood', sx * 7.6 - 0.04, 0.98, 13.4, sx * 7.6 + 0.04, 1.08, L, {
      su: 2
    });
    B.box('wood', Math.min(sx * 7.6, sx * R.x1), 0.78, L - 0.06, Math.max(sx * 7.6, sx * R.x1), 0.86, L + 0.06, {
      su: 2
    });
  }
  // entrance arch from the plaza with the yard board
  {
    const z = Y.gateZ,
      hw = 3.4,
      ht = 3.6;
    for (const sx of [-1, 1]) B.box('wood', sx * hw - 0.13, 0, z - 0.13, sx * hw + 0.13, ht, z + 0.13, {
      su: 1,
      col: POST
    });
    B.box('wood', -hw - 0.35, ht, z - 0.16, hw + 0.35, ht + 0.24, z + 0.16, {
      su: 2,
      col: POST
    });
    B.gable('roof', 0, z, 7.75, .54, ht + .17, .58, hexc('#ddd7cd'));
    for (const s of [-1, 1]) {
      const x = s * hw;
      B.box('stone', x - .205, .01, z - .205, x + .205, .39, z + .205, {
        col: hexc('#ebcea6')
      });
      for (const y of [.39, 3.33, 3.55])
        B.box('plain', x - .16, y, z - .16, x + .16, y + .07, z + .16, {
          col: hexc('#cc9747')
        });
      const brace = new THREE.BoxGeometry(.14, 1.22, .16).rotateZ(s * Math.PI / 4);
      B.geo('wood', brace, x - s * .51, ht - .43, z, 0, POST);
      brace.dispose();
    }
    B.box('wood', -2.1, ht - 1.0, z - 0.06, 2.1, ht - 0.02, z + 0.06, {
      su: 2,
      col: hexc('#6a4428')
    });
    plate(B, 'board', 0, ht - 0.98, z - 0.07, 4.0);
    B.quad('ymark', [-2.0, ht - 0.98, z + 0.07], [2.0, ht - 0.98, z + 0.07], [2.0, ht - 0.02, z + 0.07], [-2.0, ht - 0.02, z + 0.07], markUV(MARK.board));
  }
  // fixed targets + distance plates on short posts beside them
  for (const t of Y.targets) {
    const z = L + t.d;
    butt(B, t.x, t.y, z, t.R);
    const px = t.x + (t.x < 0 ? 1.45 : -1.45);
    B.box('wood', px - 0.06, 0, z - 0.06, px + 0.06, 0.9, z + 0.06, {
      su: 1,
      col: POST
    });
    plate(B, t.d, px, 0.62, z - 0.075, 0.6);
  }
  // moving-target rail: two posts and a beam across the range at 25 m (the sliding butt is dynamic)
  {
    const m = Y.mover,
      z = L + m.d + 0.7,
      top = m.y + m.R + 0.75;
    for (const sx of [m.x0 - 1.1, m.x1 + 1.1]) B.box('wood', sx - 0.12, 0, z - 0.12, sx + 0.12, top + 0.25, z + 0.12, {
      su: 1,
      col: POST
    });
    B.box('wood', m.x0 - 1.2, top, z - 0.09, m.x1 + 1.2, top + 0.16, z + 0.09, {
      su: 2,
      col: POST
    });
    B.box('iron', m.x0 - 1.0, top - 0.04, z - 0.03, m.x1 + 1.0, top, z + 0.03, {});
    plate(B, 25, m.x1 + 1.1, top - 0.55, z - 0.13, 0.55);
  }
  // backstop: plank wall on posts with straw bales at its foot
  {
    const z = Y.backstop.z,
      h = Y.backstop.h;
    B.box('wood', R.x0, 0, z, R.x1, h, z + 0.25, {
      su: 1.4,
      col: hexc('#b08058')
    });
    for (let x = R.x0; x <= R.x1 + 0.01; x += 2.55) B.box('wood', x - 0.12, 0, z + 0.25, x + 0.12, h + 0.3, z + 0.5, {
      su: 1,
      col: POST
    });
    for (let x = R.x0 + 1; x < R.x1 - 0.5; x += 1.7) {
      const g = new THREE.CylinderGeometry(0.55, 0.55, 1.2, 12, 1);
      g.rotateZ(Math.PI / 2);
      B.geo('plain', g, x + (rr() - 0.5) * 0.3, 0.55, z - 0.6, (rr() - 0.5) * 0.3, STRAW, 1, true);
      g.dispose();
    }
  }
  // flag poles (the cloths are dynamic)
  for (const f of Y.flags) {
    B.geo('wood', new THREE.CylinderGeometry(0.06, 0.08, f.h, 8), f.x, f.h / 2, f.z, 0, POST);
    B.geo('iron', new THREE.SphereGeometry(0.1, 8, 6), f.x, f.h + 0.05, f.z);
  }
  // quivers and a spare-arrow barrel on the stand
  for (const [x, z] of [
      [-6.6, 15.4],
      [6.6, 15.2]
    ]) {
    B.geo('wood', new THREE.CylinderGeometry(0.33, 0.3, 0.9, 12), x, 0.45, z, 0, hexc('#b08058'), 0.5, true);
    for (let i = 0; i < 6; i++) B.geo('plain', new THREE.CylinderGeometry(0.012, 0.012, 0.8, 4), x + (rr() - 0.5) * 0.35, 1.1, z + (rr() - 0.5) * 0.35, 0, hexc('#8b6236'));
  }
}
/** Colliders the stand adds for the player (barrels). */
export const YARD_COLLIDERS = [{
  x: -6.6,
  z: 15.4,
  r: 0.45
}, {
  x: 6.6,
  z: 15.2,
  r: 0.45
}];

/* ---------- runtime ---------- */
export function createYard(ctx, scene, camera) {
  const {
    bus,
    profile
  } = ctx, Y = YARD, L = Y.line;
  const fx = createFx(scene, THREE),
    spirits = createDragon(scene, camera);
  const windFx = CFG.WIND_ENABLED && createWindStreaks(scene, THREE, {
    n: comfort.coarse ? 18 : 32,
    radius: 12
  });

  /* moving target (butt + face + carriage) */
  const mover = new THREE.Group();
  {
    const m = Y.mover,
      h = m.R + 0.18;
    const straw = new THREE.MeshStandardMaterial({
      color: 0xd8b860,
      roughness: 1
    });
    const b = new THREE.Mesh(new THREE.BoxGeometry(h * 2, h * 2, 0.4), straw);
    b.castShadow = b.receiveShadow = true;
    const face = new THREE.Mesh(new THREE.CircleGeometry(m.R, 40).rotateY(Math.PI), new THREE.MeshStandardMaterial({
      map: ringTexture(),
      roughness: 0.9
    }));
    face.position.z = -0.21;
    face.receiveShadow = true;
    const ropeGeo = new THREE.BoxGeometry(0.03, 0.75, 0.03);
    ropeGeo.translate(0, h + 0.37, 0.7);
    const rope = new THREE.Mesh(ropeGeo, new THREE.MeshStandardMaterial({
      color: 0x3a2a1a
    }));
    mover.add(b, face, rope);
    mover.position.set(0, m.y, L + m.d);
    scene.add(mover);
  }

  /* wind flags: both cloths in one dynamic mesh */
  const FS = 8,
    FR = 3; // segments along / across the cloth
  const flagGeo = new THREE.BufferGeometry();
  const flagPos = new Float32Array(Y.flags.length * (FS + 1) * (FR + 1) * 3),
    flagIdx = [];
  Y.flags.forEach((_, k) => {
    const o = k * (FS + 1) * (FR + 1);
    for (let i = 0; i < FS; i++)
      for (let j = 0; j < FR; j++) {
        const a = o + j * (FS + 1) + i,
          b = a + 1,
          c = a + FS + 1,
          d = c + 1;
        flagIdx.push(a, c, b, b, c, d);
      }
  });
  flagGeo.setAttribute('position', new THREE.BufferAttribute(flagPos, 3).setUsage(THREE.DynamicDrawUsage));
  flagGeo.setIndex(flagIdx);
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({
    color: 0xc8402e,
    side: THREE.DoubleSide,
    roughness: 0.9
  }));
  flag.frustumCulled = false;
  flag.castShadow = true;
  scene.add(flag);

  /* arrows: 4 InstancedMeshes (shaft, head, 2 fletches) for every flying + stuck arrow */
  const tmpl = makeArrow(ME_COLOR);
  const parts = tmpl.children.map(c => {
    const im = new THREE.InstancedMesh(c.geometry, c.material, MAX_ARROWS + MAX_OBSERVED);
    im.count = 0;
    im.frustumCulled = false;
    im.castShadow = false;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(im);
    return im;
  });
  const arrows = []; // {x,y,z, vx,vy,vz, f, age, stuck, on:'mover'|null, lx,ly,lz, dx,dy,dz}
  const dummy = new THREE.Object3D(),
    v3 = new THREE.Vector3();
  const observed = [];
  // The release sequence outlives round resets. A reset or cancelled draw
  // must never look like a new shot to another player.
  const lastShot = {
    seq: 0,
    power: 0,
    shotYaw: 0,
    shotPitch: 0
  };

  /* first-person bow and shared shot guide */
  const fpHolder = new THREE.Group();
  fpHolder.position.set(-0.2, -0.22, -0.5);
  fpHolder.rotation.z = -0.28;
  fpHolder.visible = false;
  camera.add(fpHolder);
  let fpBow = null,
    bowId = null,
    bow = Sim.resolveBow(undefined),
    shotTint, precision = null;

  function equipBow() {
    const id = precision ? 'hunting' : (profile.get().equipped || {}).bow || 'hunting';
    if (id === bowId && fpBow && fpBow.g.userData.mastery === ctx.cosmetics?.masteryTier?.(id)) return;
    bowId = id;
    bow = Sim.resolveBow(bowStats(id));
    shotTint = ctx.cosmetics?.bowLook?.(id)?.detail?.legend?.glow ?? 0xffbd45;
    if (fpBow) fpHolder.remove(fpBow.g);
    try {
      fpBow = ctx.cosmetics && ctx.cosmetics.makeFpBow ? ctx.cosmetics.makeFpBow(id) : null;
    } catch (e) {
      fpBow = null;
    }
    if (!fpBow) return;
    fpBow.g.rotation.y = Math.PI;
    fpBow.g.traverse(o => {
      o.castShadow = false;
    });
    fpHolder.add(fpBow.g);
  }
  const guide = createShotGuide();

  /* state */
  const wind = {
    x: 0,
    z: 0
  };
  let recovery = 0;
  let inside = false,
    drawing = false,
    drawT = 0,
    t = 0,
    kick = 0,
    fovPunch = 0,
    flash = 0;
  // juice: slow-mo on a bullseye (yard-local time for arrows, mover and effects), hit streak for the combo text,
  // string vibration, seconds held at full draw (bow tremble)
  let slowT = 0,
    slowDur = 1,
    combo = 0,
    vibT = 0,
    fullHold = 0,
    ringFlash = 0;
  const rec = {
    x: 0,
    v: 0
  }; // release recoil spring of the first-person bow (same spring as the arena)
  let score = 0,
    shots = 0,
    hits = 0,
    landed = 0,
    roundNo = 1,
    roundDone = false,
    hinted = false;
  const pops = []; // floating HUD texts {x,y,z, text, sub, color, t, big}
  function newWind() {
    if (precision || !CFG.WIND_ENABLED) {
      wind.x = wind.z = 0;
      return;
    }
    const a = Math.random() * Math.PI * 2,
      m = CFG.WIND_MIN + Math.random() * (CFG.WIND_MAX - CFG.WIND_MIN);
    wind.x = Math.cos(a) * m;
    wind.z = Math.sin(a) * m;
  }
  newWind();
  const best = () => precision ? precision.best : profile.stat ? profile.stat('yardBest') : 0;
  const capacity = () => precision?.arrows ?? Y.round;
  const scorePayload = (newBest = false) => ({
    score,
    shots,
    hits,
    best: best(),
    newBest,
    round: roundNo,
    precision: !!precision,
    left: Math.max(0, capacity() - shots),
    arrows: capacity(),
    wind: +Math.hypot(wind.x, wind.z).toFixed(1),
    done: roundDone
  });

  function emitScore(newBest) {
    bus.emit('yard:score', scorePayload(newBest));
  }

  function clearRound() {
    score = shots = hits = landed = combo = 0;
    roundDone = drawing = false;
    recovery = drawT = slowT = flash = ringFlash = fovPunch = 0;
    arrows.length = pops.length = 0;
    for (const part of parts) part.count = 0;
    fx.clear();
    spirits.clear();
    guide.clear();
    newWind();
  }

  function reset() {
    clearRound();
    if (precision) {
      // Shared links retain their original course across midnight. Ordinary
      // retries pick up today's course and its new reward when the day rolls.
      if (precision.target == null) Object.assign(precision, precisionState(profile.get().stats));
      precision.marks = [];
      precision.result = null;
    } else roundNo++;
    emitScore(false);
  }

  function startPrecision(invite = true) {
    precision = {
      ...precisionState(profile.get().stats, invite.day),
      target: invite.target,
      marks: []
    };
    // The moving butt can intercept arrows bound for the far marks. Keep
    // both its visual and collision out of this fixed five-arrow course.
    mover.visible = false;
    clearRound();
    equipBow();
    const first = Y.targets.find(t => t.d === precision.distances[0]);
    look.yaw = Math.atan2(L + first.d - FACE_Z - TOWN.yardAt.z, first.x - TOWN.yardAt.x);
    look.pitch = 0;
    if (inside) emitScore(false);
  }

  function stopPrecision() {
    if (!precision) return;
    precision = null;
    mover.visible = true;
    clearRound();
  }
  const offs = [
    bus.on('ui:yard', e => {
      if (e && e.action === 'reset') reset();
    }),
    bus.on('input:key', e => {
      if (e.down && !e.repeat && e.code === 'KeyR' && inside && isActive()) reset();
    }),
    bus.on('cosmetics:equipped', e => {
      if (e && e.kind === 'bows') {
        bowId = null;
        equipBow();
      }
    }),
  ];
  equipBow();

  /* shooting */
  function fire(f) {
    if (precision && shots >= capacity()) return;
    if (roundDone || shots >= capacity()) reset();
    const aim = (f > 0 && guide.aim) || guide.solve(camera, camera.position.x, camera.position.z, f, bow, yardSurface);
    const v = arrowSpeed(f, bow),
      cy = aim.ax,
      sy = aim.ay,
      cp = Math.cos(aim.pitch),
      sp = Math.sin(aim.pitch);
    lastShot.seq = (lastShot.seq + 1) & 65535;
    lastShot.power = f;
    lastShot.shotYaw = Math.atan2(sy, cy);
    lastShot.shotPitch = aim.pitch;
    // Movement runs before release. Use the same origin the player saw
    // even if they strafed between the last draw frame and this update.
    const launch = guide.departure(),
      p = camera.position;
    const a = {
      x: launch?.origin.x ?? p.x + cy * 0.4,
      y: CFG.ARROW_Z0,
      z: launch?.origin.z ?? p.z + sy * 0.4,
      vx: cy * cp * v,
      vy: sp * v,
      vz: sy * cp * v,
      gravity: Sim.arrowGravity(v),
      dropStart: Sim.dropStart(v * cp),
      f,
      bowId,
      shotTint,
      trailOrigin: launch,
      age: 0,
      stuck: false,
      on: null,
      launch
    };
    a.launchUp = spirits.releaseUp(null, true);
    a.slot = shots;
    if (arrows.length >= MAX_ARROWS) {
      const i = arrows.findIndex(o => o.stuck);
      arrows.splice(i < 0 ? 0 : i, 1);
    }
    arrows.push(a);
    guide.release();
    recovery = CFG.SHOT_RECOVERY;
    shots++;
    kick = KICK_T;
    rec.v += recoilImpulse(f);
    hinted = true;
    vibT = VIB_T;
    fovPunch = Math.min(fovPunch, -(1 + 2.5 * f) * motionK());
    try {
      sfx.shot({
        power: f,
        bow: bowId
      });
    } catch (e) {}
    emitScore(false);
  }

  function land(a, res) {
    landed++;
    const {
      ring,
      dist,
      moving,
      kind
    } = res;
    const hit = res.hit && (!precision || ring > 0);
    const mult = dist / 10 * (moving ? 1.5 : 1);
    const points = precision ? precisionPoints(precision, a.slot, dist, ring) : hit ? Math.round(Y.ringPts[ring] * mult) : 0;
    if (precision) {
      precision.marks[a.slot] = {
        dist,
        ring,
        x: res.x,
        y: res.y
      };
      if (!hit) pops.push({
        screen: true,
        combo: true,
        text: 'Miss',
        color: '#efc7a2',
        t: 0,
        life: .9
      });
    }
    if (hit) hits++;
    score += points;
    if (kind) {
      spirits.impact(a.x, a.y, a.z, a.bowId, a.f);
      try {
        fx.burst([a.x, a.y, a.z], {
          kind,
          power: a.f,
          color: a.shotTint
        });
      } catch (e) {}
      const dCam = Math.hypot(a.x - camera.position.x, a.z - camera.position.z);
      try {
        sfx.impact({
          kind,
          power: a.f,
          dist: Math.max(0, dCam - 8) * 0.5
        });
      } catch (e) {}
    }
    if (hit) {
      const bull = ring >= 5;
      const label = bull ? 'BULLSEYE' : ring ? (moving ? 'moving · ring ' + ring : 'ring ' + ring) : '';
      const bonus = precision && precision.distances[a.slot] === dist;
      pops.push({
        x: a.x,
        y: a.y + 0.5,
        z: a.z,
        text: points ? '+' + points : 'Straw',
        sub: label + (bonus ? ' ×2' : ''),
        color: bull ? '#ffd23f' : ring >= 3 ? '#ffffff' : '#e8dcc0',
        t: 0,
        big: bull
      });
      if (bull) {
        fovPunch = 3.2 * Math.max(0.4, motionK());
        flash = 1;
        ringFlash = 1;
        try {
          fx.burst([a.x, a.y, a.z - 0.05], {
            kind: 'bullseye',
            power: 1
          });
        } catch (e) {}
        if (!comfort.reduced) {
          slowT = slowDur = 0.55;
        }
      } else fovPunch = Math.max(fovPunch, 1.2);
      if (!precision) combo++;
      if (combo >= 2) pops.push({
        x: 0,
        y: 0,
        z: 0,
        screen: true,
        combo: true,
        text: `COMBO ×${combo}`,
        sub: combo >= 5 ? 'on fire' : combo >= 3 ? 'keep it up' : '',
        color: combo >= 5 ? '#ff8a3a' : '#ffe7a0',
        t: 0,
        big: combo >= 3,
        life: 1.1
      });
      while (pops.length > 7) pops.shift();
    } else if (kind) combo = 0;
    bus.emit('yard:shot', {
      hit,
      ring,
      dist,
      points,
      moving
    });
    if (landed >= capacity() && shots >= capacity() && !roundDone) {
      roundDone = true;
      if (precision) {
        const result = finishPrecision(profile, precision, precision.marks);
        precision.result = result;
        precision.best = result.best;
        precision.claimed = result.claimed;
        precision.showIn = .65;
        bus.emit('precision:round', {
          ...result,
          shots,
          day: precision.day,
          target: precision.target
        });
        bus.emit('yard:round', {
          ...result,
          shots,
          precision: true
        });
        emitScore(false);
        return;
      }
      const nb = profile.recordBest ? profile.recordBest('yardBest', score) : false;
      bus.emit('yard:round', {
        score,
        best: best(),
        newBest: nb,
        shots,
        hits
      });
      emitScore(nb);
      pops.push({
        x: 0,
        y: 0,
        z: 0,
        screen: true,
        text: nb ? 'NEW BEST  ' + score : 'ROUND  ' + score,
        sub: isTouch ? 'Shoot again for a new round' : 'Shoot again for a new round · R to reset',
        color: nb ? '#ffd23f' : '#f3efe2',
        t: -0.4,
        big: true,
        life: 3.4
      });
    } else emitScore(false);
  }
  const PLANES = Y.targets.map(T => ({
      T,
      cx: T.x,
      cy: T.y,
      fz: L + T.d - FACE_Z,
      R: T.R,
      moving: false
    }))
    .concat([{
      T: Y.mover,
      cx: 0,
      cy: Y.mover.y,
      fz: L + Y.mover.d - 0.21,
      R: Y.mover.R,
      moving: true
    }]);
  // Test the same segment for an actual shot and for its guide. The
  // preview also advances the sliding target to its time of contact.
  function moverX(time) {
    const m = Y.mover;
    return (m.x0 + m.x1) / 2 + Math.sin(time * m.speed * Math.PI * 0.5) * (m.x1 - m.x0) / 2;
  }

  function yardSurface(x, z, y, nx, nz, ny, hit, from, to) {
    let k = ny <= 0.02 && ny < y ? Math.max(0, (0.02 - y) / (ny - y)) : 2;
    hit.plane = null;
    hit.kind = 'ground';
    if (nz <= z) return k;
    for (const P of PLANES) {
      if ((precision && P.moving) || z >= P.fz || nz < P.fz) continue;
      const u = (P.fz - z) / (nz - z);
      if (u > k) continue;
      const cx = P.moving ? moverX(t + from + (to - from) * u) : P.cx;
      const dx = x + (nx - x) * u - cx,
        dy = y + (ny - y) * u - P.cy;
      if (Math.abs(dx) <= P.R + 0.2 && Math.abs(dy) <= P.R + 0.2) {
        k = u;
        hit.plane = P;
        hit.radius = Math.hypot(dx, dy);
      }
    }
    const wall = Y.backstop.z - 0.02;
    if (z < wall && nz >= wall) {
      const u = (wall - z) / (nz - z),
        hx = x + (nx - x) * u;
      if (u < k && y + (ny - y) * u < Y.backstop.h && hx > Y.range.x0 && hx < Y.range.x1) {
        k = u;
        hit.plane = null;
        hit.kind = 'wood';
      }
    }
    return k;
  }
  const contact = {};

  function stepArrow(a, h, timeLeft) {
    const x = a.x + (a.vx + 0.5 * wind.x * h) * h;
    const fall = Sim.fallingTime(a, a.age + h, h);
    const y = a.y + a.vy * h - 0.5 * a.gravity * fall * fall;
    const z = a.z + (a.vz + 0.5 * wind.z * h) * h;
    const k = yardSurface(a.x, a.z, a.y, x, z, y, contact, -timeLeft, h - timeLeft);
    const elapsed = h * Math.min(k, 1);
    a.vx += wind.x * elapsed;
    a.vz += wind.z * elapsed;
    a.vy -= a.gravity * Sim.fallingTime(a, a.age + elapsed, elapsed);
    a.age += elapsed;
    if (k <= 1) {
      const P = contact.plane;
      const hx = a.x + (x - a.x) * k,
        hy = a.y + (y - a.y) * k,
        hz = a.z + (z - a.z) * k;
      stick(a, hx, hy, hz, !!P?.moving);
      a.hitTime = t;
      if (P) {
        const ring = ringOf(contact.radius, P.R);
        land(a, {
          hit: true,
          ring,
          dist: P.T.d,
          moving: P.moving,
          kind: ring >= 5 ? 'bull' : 'target',
          x: (P.cx - hx) / P.R,
          y: (hy - P.cy) / P.R
        });
      } else land(a, {
        hit: false,
        ring: 0,
        dist: Math.max(0, hz - L),
        moving: false,
        kind: contact.kind
      });
      return true;
    }
    a.x = x;
    a.y = y;
    a.z = z;
    if (a.age > 6 || (precision && (a.z > Y.backstop.z || a.z < Y.zone.z0 || Math.abs(a.x) > Y.range.x1))) {
      a.dead = true;
      land(a, {
        hit: false,
        ring: 0,
        dist: 0,
        moving: false,
        kind: null
      });
      return true;
    }
    return false;
  }

  function stick(a, x, y, z, onMover) {
    const l = Math.hypot(a.vx, a.vy, a.vz) || 1;
    a.dx = a.vx / l;
    a.dy = a.vy / l;
    a.dz = a.vz / l;
    const bury = 0.16 + 0.12 * a.f; // the head sinks into the straw / wood / earth
    a.x = x + a.dx * bury;
    a.y = y + a.dy * bury;
    a.z = z + a.dz * bury;
    a.stuck = true;
    a.launch = null;
    if (onMover) a.contact = new THREE.Vector3(x, y, z);
    if (onMover) {
      a.on = 'mover';
      a.lx = a.x - mover.position.x;
      a.ly = a.y - mover.position.y;
      a.lz = a.z - mover.position.z;
    }
  }

  // Reconstruct the straight practice shot from its release angles. Clip
  // it to the range locally, without ever entering land(), scoring, or
  // modifying the observing player's targets and embedded arrows.
  function observeShot(x, z, bow, shot, pose) {
    const {
      power,
      shotYaw: yaw,
      shotPitch: pitch
    } = shot;
    const speed = arrowSpeed(power, bow),
      reach = 54;
    const ax = Math.cos(yaw),
      az = Math.sin(yaw),
      cp = Math.cos(pitch);
    const dir = new THREE.Vector3(ax * cp, Math.sin(pitch), az * cp);
    const origin = new THREE.Vector3(x + ax * .4, CFG.ARROW_Z0, z + az * .4);
    const end = origin.clone().addScaledVector(dir, reach);
    const k = yardSurface(origin.x, origin.z, origin.y, end.x, end.z, end.y, contact, 0, reach / speed);
    const start = pose?.releasing ? pose.arrow.getWorldPosition(new THREE.Vector3()) : origin;
    if (observed.length >= MAX_OBSERVED) observed.shift();
    observed.push({
      start,
      end: end.lerpVectors(origin, end, Math.min(k, 1)),
      speed,
      power,
      bow: bow.id,
      up: spirits.releaseUp(pose?.arrow),
      contact: k <= 1,
      time: 0,
      duration: Math.min(k, 1) * reach / speed
    });
  }

  function writeArrows(dt) {
    let n = 0;
    for (const a of arrows) {
      if (a.dead) continue;
      if (a.on === 'mover') {
        a.x = mover.position.x + a.lx;
        a.y = mover.position.y + a.ly;
        a.z = mover.position.z + a.lz;
      }
      dummy.position.set(a.x, a.y, a.z);
      if (!a.stuck && a.launch && alignFlight(dummy.position, a.launch)) a.launch = null;
      if (a.stuck) v3.set(a.x + a.dx, a.y + a.dy, a.z + a.dz);
      else v3.set(dummy.position.x + a.vx, dummy.position.y + a.vy, dummy.position.z + a.vz);
      dummy.lookAt(v3); // makeArrow points along +z
      const fade = a.stuck ? Math.max(0, 1 - (t - a.hitTime) / WAKE_FADE) : 1;
      if (fade > 0) {
        const speed = Math.hypot(a.vx, a.vy, a.vz);
        if (!a.stuck) spirits.fly(dummy, a.age, speed, true, a.bowId, a.f, false, true, a.launchUp);
        // A moving target carries the embedded arrow, but not its wake.
        if (a.contact) dummy.position.copy(a.contact);
        spirits.trail(dummy, a.age * speed, a.bowId, fade, a.trailOrigin);
        if (a.contact) dummy.position.set(a.x, a.y, a.z);
      }
      dummy.updateMatrix();
      for (const im of parts) im.setMatrixAt(n, dummy.matrix);
      n++;
    }
    for (let i = observed.length - 1; i >= 0; i--) {
      const a = observed[i];
      const elapsed = Math.min(a.time, a.duration);
      const fade = 1 - (a.time - elapsed) / WAKE_FADE;
      if (fade <= 0) {
        observed.splice(i, 1);
        continue;
      }
      dummy.position.copy(a.start);
      dummy.lookAt(a.end);
      dummy.position.lerp(a.end, elapsed / Math.max(.0001, a.duration));
      if (a.time < a.duration) {
        spirits.fly(dummy, a.time, a.speed, false, a.bow, a.power, false, false, a.up);
        dummy.updateMatrix();
        for (const im of parts) im.setMatrixAt(n, dummy.matrix);
        n++;
      } else if (a.contact) {
        spirits.impact(a.end.x, a.end.y, a.end.z, a.bow, a.power, false, false);
        a.contact = false;
      }
      spirits.trail(dummy, elapsed * a.speed, a.bow, .66 * fade);
      a.time += dt;
    }
    for (const im of parts) {
      im.count = n;
      im.instanceMatrix.needsUpdate = true;
    }
  }

  function updateFlags(dt) {
    const m = Math.hypot(wind.x, wind.z),
      dir = Math.atan2(wind.z, wind.x),
      k = Math.min(1, m / CFG.WIND_MAX);
    const len = 1.5,
      hgt = 0.95,
      droop = (1 - k) * 1.05;
    Y.flags.forEach((f, q) => {
      const o = q * (FS + 1) * (FR + 1);
      for (let j = 0; j <= FR; j++)
        for (let i = 0; i <= FS; i++) {
          const u = i / FS,
            w = j / FR,
            idx = (o + j * (FS + 1) + i) * 3;
          const wave = Math.sin(t * (4 + 6 * k) - u * 5 + q) * 0.12 * u * (0.4 + k);
          const reach = u * len * (0.35 + 0.65 * k);
          const ang = dir + wave;
          flagPos[idx] = f.x + Math.cos(ang) * reach - Math.sin(dir) * wave * 0.6;
          flagPos[idx + 1] = f.h - 0.05 - w * hgt - u * droop * (0.6 + 0.4 * w);
          flagPos[idx + 2] = f.z + Math.sin(ang) * reach + Math.cos(dir) * wave * 0.6;
        }
    });
    flagGeo.attributes.position.needsUpdate = true;
    flagGeo.computeVertexNormals();
  }
  const inZone = p => p.x >= Y.zone.x0 && p.x <= Y.zone.x1 && p.z >= Y.zone.z0 && p.z <= Y.zone.z1;
  const fireBtn = () => ({
    x: ctx.view.w - 92,
    y: ctx.view.h - 120,
    r: 54
  });

  /** dt, player pos {x,z}, active (input live). Returns what the town needs for movement and camera. */
  function update(dtReal, pos, active, remotes) {
    // bullseye slow-mo: yard-local time (arrows, mover, flags, effects) runs at 30% and eases back; input stays real-time
    let dt = dtReal;
    if (slowT > 0) {
      slowT = Math.max(0, slowT - dtReal);
      const k = slowT / slowDur;
      dt = dtReal * (0.3 + 0.7 * Math.max(0, 1 - k * 3));
    }
    t += dt;
    const now = inZone(pos);
    if (now && !inside) {
      inside = true;
      equipBow();
      bus.emit('yard:enter', {
        precision: !!precision
      });
      emitScore(false);
      if (isTouch) setTouchButtons({
        fire: fireBtn
      });
    } else if (!now && inside) leave();
    // draw / release (only inside the yard, only while input is live)
    let f = 0;
    const tap = consumeRelease();
    recovery = Math.max(0, recovery - dtReal);
    if (inside && active && recovery < 1e-8 && !(precision && shots >= capacity())) {
      if (!tap && isDrawHeld()) {
        if (drawing) drawT += dtReal;
        else {
          drawing = true;
          drawT = 0;
        }
      } else if (drawing || tap) {
        drawing = false;
        if (drawT >= bow.drawMin) fire(drawFrac(drawT, bow));
        drawT = 0;
      }
      f = drawing ? drawFrac(drawT, bow) : 0;
    } else if (drawing) {
      drawing = false;
      drawT = 0;
    }
    try {
      sfx.draw && sfx.draw(f, bowId);
    } catch (e) {}
    // mover on its rail (eased at the ends)
    mover.position.x = moverX(t);
    // arrows: CFG.SUB-style substeps (~240 Hz)
    const n = Math.max(1, Math.ceil(dt / (1 / 240))),
      h = dt / n;
    for (const a of arrows)
      if (!a.stuck && !a.dead)
        for (let i = 0; i < n; i++)
          if (stepArrow(a, h, dt - i * h)) break;
    for (let i = arrows.length - 1; i >= 0; i--)
      if (arrows[i].dead) arrows.splice(i, 1);
    if (precision?.result && active && precision.showIn > 0 && (precision.showIn -= dtReal) <= 0) {
      showPrecisionResult(ctx, precision, reset);
    }
    spirits.begin(dt);
    updateFlags(dt);
    if (windFx) {
      if (inside) windFx.update(dt, camera.position, wind.x, wind.z, CFG.WIND_MAX);
      else windFx.clear();
    }
    // first-person bow
    kick = Math.max(0, kick - dtReal);
    fovPunch *= Math.exp(-dtReal * 8);
    flash = Math.max(0, flash - dtReal * 2.5);
    ringFlash = Math.max(0, ringFlash - dtReal * 1.6);
    fullHold = f >= 1 ? fullHold + dtReal : 0;
    vibT = Math.max(0, vibT - dtReal);
    springStep(rec, 'x', 'v', dtReal, 260, 18);
    fpHolder.visible = inside && !!fpBow;
    if (fpHolder.visible) {
      fpBow.setDraw(f, ME_COLOR);
      // same pose code as the war bow (shared/fpbow.js): eased draw, tremble while held at full draw, breathing, recoil spring, string buzz
      poseFpBow(fpHolder, fpBow, f, camera.aspect, fullHold, kick, rec.x, vibT, 0, 0, fx, shotTint);
      if (drawing) spirits.draw(fpBow.nocked, f, fullHold, bowId, false, true, true);
    }
    if (drawing) guide.trace(camera, fpBow?.nocked, camera.position.x, camera.position.z, f, bow, yardSurface, dtReal);
    else guide.update(dtReal);
    for (const a of arrows)
      if (!a.stuck && !a.dead) {
        const tint = a.shotTint;
        v3.set(a.x, a.y, a.z);
        if (a.launch) alignFlight(v3, a.launch);
        fx.spot(v3.x, v3.y, v3.z, 0.3, tint, 1);
      }
    remotes?.drawBows(spirits, fx, observeShot);
    writeArrows(dtReal);
    spirits.finish();
    fx.update(dt);
    for (const p of pops) p.t += dt;
    for (let i = pops.length - 1; i >= 0; i--)
      if (pops[i].t > (pops[i].life || 1.3)) pops.splice(i, 1);
    const yard = inside ? {
      ...lastShot,
      bowId,
      pitch: look.pitch,
      drawing,
      drawT
    } : null;
    return {
      inZone: inside,
      yard,
      drawing,
      f,
      speed: drawing ? bow.moveSpeedDrawing : null,
      fov: 70 - 12 * f * f * (3 - 2 * f) - fovPunch
    };
  }

  /* HUD (2D canvas, CSS pixels): crosshair, draw meter, wind gauge, score pops, touch FIRE button */
  const pv = new THREE.Vector3();

  function drawPrecision(g, w, h) {
    const {
      target,
      claimed,
      quota,
      reward,
      distances,
      marks
    } = precision;
    const compact = w <= 720,
      x = w / 2 + (compact ? 16 : 0),
      y = compact ? 30 : h <= 500 ? 25 : 64;
    const half = compact ? Math.max(42, Math.min(66, (w - 218) / 2)) : 123;
    g.save();
    g.fillStyle = '#08121ef2';
    g.strokeStyle = '#bc995c';
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect(x - half, y - 17, half * 2, compact ? 34 : 55, 4);
    g.fill();
    g.stroke();
    for (let i = 0; i < distances.length; i++) {
      const px = x + (i - 2) * Math.min(23, half * .36);
      const color = marks[i] ? marks[i].ring ? '#92efd0' : '#ce8378' : i === shots ? '#ffe19b' : '#9da9b9';
      g.beginPath();
      g.moveTo(px, y - 7);
      g.lineTo(px + 5, y);
      g.lineTo(px, y + 7);
      g.lineTo(px - 5, y);
      g.closePath();
      g.strokeStyle = g.fillStyle = color;
      if (i <= shots) g.fill();
      g.stroke();
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '600 14px system-ui,sans-serif';
    const line = target != null ? (target === 100 ? 'Match ' : 'Beat ') + target + ' points' :
      claimed ? 'Best today · ' + precision.best : Math.min(hits, quota) + ' / ' + quota + ' hits for ' + reward + ' coins';
    if (compact && h > 500) {
      g.fillStyle = '#08121ef2';
      g.beginPath();
      g.roundRect(12, 58, Math.min(171, w - 184), 29, 3);
      g.fill();
    }
    g.fillStyle = '#ffe5ac';
    if (!compact) g.fillText(line, x, y + 23, half * 2 - 16);
    else if (h > 500) g.fillText(line, 12 + Math.min(171, w - 184) / 2, 73, Math.min(155, w - 200));
    const next = PLANES.find(p => p.T.d === distances[shots]);
    if (next) {
      pv.set(next.cx, next.cy, next.fz).project(camera);
      const px = (pv.x + 1) * w / 2,
        py = (1 - pv.y) * h / 2;
      const r = 9 + next.R * h / 2 * camera.projectionMatrix.elements[5] / camera.position.distanceTo(v3.set(next.cx, next.cy, next.fz));
      const behind = pv.z > 1;
      const horizontal = behind || px < 43 || px > w - 43;
      const vertical = py - r < 80 || py - r > h - 18;
      const left = behind ? px > w / 2 : px < w / 2;
      const mx = horizontal ? (left ? 43 : w - 43) : px;
      const my = behind ? h / 2 : Math.max(66, Math.min(h - 25, py - r - 20));
      if (!behind) {
        // Four gilded corner arcs leave the face and sight unobstructed.
        g.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = Math.PI * .5 * i;
          g.moveTo(px + r * Math.cos(a + .26), py + r * Math.sin(a + .26));
          g.arc(px, py, r, a + .26, a + 1.31);
        }
        g.strokeStyle = '#20160daa';
        g.lineWidth = 4;
        g.stroke();
        g.strokeStyle = '#ffdb82';
        g.lineWidth = 2;
        g.stroke();
      }
      g.fillStyle = '#ffdb82';
      g.strokeStyle = '#261908';
      g.lineWidth = 1;
      g.beginPath();
      g.roundRect(mx - 39, my - 11, 78, 22, 3);
      g.fill();
      g.stroke();
      g.fillStyle = '#231908';
      g.font = '700 13px system-ui,sans-serif';
      const arrow = horizontal ? left ? '◀ ' : '▶ ' : vertical ? py < h / 2 ? '▲ ' : '▼ ' : '';
      g.fillText(arrow + next.T.d + ' m ×2', mx, my + 1, 71);
    }
    g.restore();
  }

  function drawHud(g, w, h) {
    if (!inside || (precision && ctx.ui.depth())) return;
    const cx = w / 2,
      cy = h / 2,
      f = drawing ? drawFrac(drawT, bow) : 0;
    g.save();
    if (drawing) {
      if (!guide.paint(g, camera, w, h)) drawCharge(g, cx, cy, f);
    } else {
      g.lineWidth = 2;
      g.strokeStyle = 'rgba(255,255,255,.55)';
      g.beginPath();
      g.arc(cx, cy, 13, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,.9)';
      g.beginPath();
      g.arc(cx, cy, 2, 0, 7);
      g.fill();
    }
    if (precision) drawPrecision(g, w, h);
    else if (CFG.WIND_ENABLED) {
      // wind gauge (top centre): arrow shows where the wind pushes, relative to where you look
      const m = Math.hypot(wind.x, wind.z),
        rel = Math.atan2(wind.z, wind.x) - look.yaw - Math.PI / 2;
      const gx = cx,
        gy = w < 720 ? 150 : 92; // narrow screens: below the touch chat panel
      g.fillStyle = 'rgba(5,25,35,.87)';
      g.beginPath();
      g.moveTo(gx - 62, gy + 27);
      g.lineTo(gx + 62, gy + 27);
      g.lineTo(gx + 50, gy + 68);
      g.lineTo(gx - 50, gy + 68);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(gx, gy, 26, 0, 7);
      g.fill();
      g.strokeStyle = '#edbf68';
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(gx, gy, 26, 0, 7);
      g.stroke();
      g.save();
      g.translate(gx, gy);
      g.rotate(rel);
      const al = 8 + 12 * Math.min(1, m / CFG.WIND_MAX);
      g.strokeStyle = '#9fd8ff';
      g.fillStyle = '#9fd8ff';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, al);
      g.lineTo(0, -al);
      g.stroke();
      g.beginPath();
      g.moveTo(0, -al - 6);
      g.lineTo(-6, -al + 3);
      g.lineTo(6, -al + 3);
      g.closePath();
      g.fill();
      g.restore();
      g.font = '700 13px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillStyle = 'rgba(255,255,255,.85)';
      g.fillStyle = '#8aeee1';
      g.fillText(`WIND ${m.toFixed(1)}`, gx, gy + 44);
      g.fillStyle = '#fff3d8';
      g.fillText(`${Math.max(0, Y.round - shots)} / ${Y.round} arrows`, gx, gy + 60);
    } else {
      // Portrait chat occupies the space below the controls. Fit the arrow
      // count in the clear space between the chat button and the coin chip.
      const narrow = isTouch && w < 720;
      const x = narrow ? cx + 16 : cx,
        y = narrow ? 30 : 74;
      const half = narrow ? Math.min(65, Math.max(41, (w - 214) / 2)) : 65;
      g.fillStyle = 'rgba(24,16,14,0.88)';
      g.strokeStyle = '#b79354';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x - half, y - 13);
      g.lineTo(x + half, y - 13);
      g.lineTo(x + half - 8, y + 13);
      g.lineTo(x - half + 8, y + 13);
      g.closePath();
      g.fill();
      g.stroke();
      g.font = '700 14px Source, sans-serif';
      g.textAlign = 'center';
      g.fillStyle = '#ffe3a1';
      g.fillText(`${Math.max(0, Y.round - shots)} / ${Y.round} arrows`, x, y + 5, 2 * half - 16);
    }
    // draw tension: edges darken as the draw tightens (never the centre)
    if (f > 0.02) {
      const gr = g.createRadialGradient(cx, cy, Math.min(w, h) * 0.3, cx, cy, Math.max(w, h) * 0.72);
      gr.addColorStop(0, 'rgba(6,4,2,0)');
      gr.addColorStop(1, `rgba(6,4,2,${(0.4 * f * f + 0.1 * Math.min(1, fullHold / 3)).toFixed(3)})`);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    // bullseye: expanding gold ring burst around the crosshair
    if (ringFlash > 0) sunburst(g, cx, cy, 1 - ringFlash, true);
    if (ringFlash > 0) {
      const k = 1 - ringFlash;
      g.strokeStyle = `rgba(255,214,90,${ringFlash.toFixed(3)})`;
      g.lineWidth = 6 * ringFlash + 1;
      g.beginPath();
      g.arc(cx, cy, 20 + k * 140, 0, 7);
      g.stroke();
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, 14 + k * 80, 0, 7);
      g.stroke();
    }
    // bull flash: a warm vignette pulse
    if (flash > 0) {
      const gr = g.createRadialGradient(cx, cy, Math.min(w, h) * 0.25, cx, cy, Math.max(w, h) * 0.7);
      gr.addColorStop(0, 'rgba(255,210,63,0)');
      gr.addColorStop(1, `rgba(255,190,40,${0.22 * flash})`);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    // score pops: world-anchored, rise and fade
    for (const p of pops) {
      if (p.t < 0) continue;
      const life = p.life || 1.3,
        a = Math.max(0, Math.min(1, (life - p.t) / 0.4));
      let sx, sy;
      if (p.screen) {
        sx = cx;
        sy = p.combo ? h * 0.62 : h * 0.32;
      } else {
        pv.set(p.x, p.y, p.z).project(camera);
        if (pv.z > 1) continue;
        sx = (pv.x * 0.5 + 0.5) * w;
        sy = (-pv.y * 0.5 + 0.5) * h - p.t * 40;
      }
      if (p.screen) {
        g.save();
        g.globalAlpha = a;
        ribbon(g, sx, sy, w - 16, p.text, {
          size: p.big ? 24 : 19,
          accent: p.color,
          sub: p.sub
        });
        g.restore();
        continue;
      }
      const pop = 1 + Math.max(0, 0.35 - p.t) * (p.big ? 2.2 : 1.2);
      g.globalAlpha = a;
      g.textAlign = 'center';
      g.font = `800 ${Math.round((p.big ? 34 : 24) * pop)}px system-ui, sans-serif`;
      g.lineWidth = 5;
      g.strokeStyle = 'rgba(0,0,0,.55)';
      g.strokeText(p.text, sx, sy);
      g.fillStyle = p.color;
      g.fillText(p.text, sx, sy);
      if (p.sub) {
        g.font = '700 13px system-ui, sans-serif';
        g.lineWidth = 4;
        g.strokeText(p.sub.toUpperCase(), sx, sy + 20);
        g.fillText(p.sub.toUpperCase(), sx, sy + 20);
      }
      g.globalAlpha = 1;
    }
    if (isTouch) {
      const b = fireBtn();
      g.fillStyle = drawing ? 'rgba(255,210,63,.45)' : 'rgba(255,255,255,.18)';
      g.strokeStyle = 'rgba(255,255,255,.6)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = '#fff';
      g.font = '800 15px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('DRAW', b.x, b.y + 5);
    }
    g.restore();
  }

  function hint() {
    if (precision && inside && !shots && !drawing) {
      return isTouch ? 'Hold DRAW to aim · Release to shoot' : 'Hold left mouse to aim · Release to shoot';
    }
    if (precision) return null;
    if (!inside || hinted) return null;
    return isTouch ? 'Hold DRAW and release to shoot' : 'Hold the mouse button and release to shoot · R to reset';
  }

  function leave() {
    const wasPrecision = !!precision;
    stopPrecision();
    if (inside) {
      inside = drawing = false;
      drawT = 0;
      bus.emit('yard:leave', {
        precision: wasPrecision
      });
      if (isTouch) setTouchButtons({});
    }
    fpHolder.visible = false;
    guide.clear();
  }

  function clearObservers() {
    observed.length = 0;
    for (const im of parts) im.count = Math.min(im.count, arrows.length);
    spirits.clear();
    fx.clear();
  }

  function dispose() {
    leave();
    clearObservers();
    offs.forEach(o => o && o());
  }
  return {
    update,
    drawHud,
    reset,
    startPrecision,
    hint,
    leave,
    dispose,
    clearObservers,
    inZone: () => inside,
    colliders: YARD_COLLIDERS,
    debug: {
      arrows,
      wind,
      mover,
      get score() {
        return score;
      },
      get shots() {
        return shots;
      },
      setWind(x, z) {
        if (CFG.WIND_ENABLED) {
          wind.x = x;
          wind.z = z;
        }
      },
      fire
    }
  };
}