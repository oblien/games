// Scene dressing stays outside playable geometry. Static detail is batched by material.
import {
  plantBorders
} from './spring.js';
import {
  citadel
} from './vista.js';
import T from './three.js';
import {
  makeRng
} from './textures.js';
import {
  comfort
} from '../fx/comfort.js';

const tau = Math.PI * 2;
const color = hex => new T.Color(hex);
const basic = (hex, opts = {}) => new T.MeshBasicMaterial({
  color: hex,
  ...opts
});

function add(root, geo, mat, x, y, z) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  root.add(m);
  return m;
}

function instances(root, geo, mat, list) {
  const mesh = new T.InstancedMesh(geo, mat, list.length),
    obj = new T.Object3D();
  list.forEach(([x, y, z, w, h, d, tint, angle = 0], i) => {
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.y = angle;
    obj.updateMatrix();
    mesh.setMatrixAt(i, obj.matrix);
    if (tint) mesh.setColorAt(i, color(tint));
  });
  root.add(mesh);
  return mesh;
}

function medallion(root, x, z, r, y) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.translate(256, 256);
  g.strokeStyle = '#a1eaff';
  g.fillStyle = g.strokeStyle;
  for (const radius of [188, 197, 235, 242]) {
    g.lineWidth = radius === 235 ? 5 : 2;
    g.beginPath();
    g.arc(0, 0, radius, 0, tau);
    g.stroke();
  }
  for (let i = 0; i < 32; i++) {
    g.rotate(tau / 32);
    g.beginPath();
    g.moveTo(-8, 216);
    g.lineTo(0, i % 4 ? 203 : 171);
    g.lineTo(8, 216);
    g.lineTo(0, 232);
    g.closePath();
    g.fill();
    g.fillRect(18, 214, 6, 4);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const m = add(root, new T.PlaneGeometry(2 * r, 2 * r), basic(0xffffff, {
    map,
    transparent: true,
    opacity: .8,
    depthWrite: false
  }), x, y, z);
  m.rotation.x = -Math.PI / 2;
}

function glowMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'white');
  grad.addColorStop(.19, '#ffffffcc');
  grad.addColorStop(.48, '#ffffff40');
  grad.addColorStop(1, '#ffffff00');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}

function festival(root) {
  const wire = [],
    bulbs = [],
    caps = [];
  // Lantern swags across the square, rising to the eaves.
  for (const z of [-8, 9]) {
    const limit = 19.65;
    for (let i = 0; i <= 24; i++) {
      const u = i / 12 - 1,
        x = u * limit,
        y = 7.02 + 1.26 * u * u;
      if (i > 0) wire.push(x, y, z);
      if (i < 24) wire.push(x, y, z);
      if (i % 2 === 0 || i === 1 || i === 23) continue; // outer spans tie into the roofs
      bulbs.push([x, y - .32, z, .175, .26, .175, i % 4 === 1 ? '#ffb454' : '#ffe19c']);
      for (const dy of [-.095, -.545]) caps.push([x, y + dy, z, .13, .084, .13]);
      caps.push([x, y - .03, z, .018, .12, .018], [x, y - .63, z, .033, .115, .033]);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(wire, 3));
  root.add(new T.LineSegments(geo, new T.LineBasicMaterial({
    color: 0x332021
  })));
  instances(root, new T.SphereGeometry(1, 8, 6), basic(0xffffff), bulbs);
  const lights = new T.BufferGeometry().setFromPoints(bulbs.map(([x, y, z]) => new T.Vector3(x, y, z)));
  root.add(new T.Points(lights, new T.PointsMaterial({
    map: glowMap(),
    size: 2.25,
    color: 0xff9e53,
    transparent: true,
    opacity: .73,
    depthWrite: false,
    blending: T.AdditiveBlending
  })));
  instances(root, new T.CylinderGeometry(1, 1, 1, 8), basic(0x682820), caps);
}

export function dressWorld(scene, cx, cz, arena, beds) {
  const root = new T.Group();
  root.position.set(cx, 0, cz);
  scene.add(root);
  const rng = makeRng(arena ? 821 : 410);
  if (arena) medallion(root, 0, 0, 6, .046);
  if (!arena) citadel(root, false); // The arena builds its own hilltop keep.
  plantBorders(root, beds, arena);
  if (!arena) festival(root);
  const count = comfort.coarse ? 65 : 165,
    span = arena ? 72 : 35;
  const xyz = new Float32Array(count * 3),
    seeds = Array.from({
      length: count
    }, () => [rng(), rng(), rng()]);
  const g = new T.BufferGeometry(),
    pos = new T.BufferAttribute(xyz, 3);
  g.setAttribute('position', pos);
  const dust = new T.Points(g, new T.PointsMaterial({
    color: arena ? 0x9ceaff : 0xffca56,
    map: glowMap(),
    size: arena ? .14 : .16,
    transparent: true,
    opacity: .88,
    depthWrite: false
  }));
  dust.frustumCulled = false;
  root.add(dust);
  return time => {
    const t = comfort.reduced ? 0 : time;
    dust.visible = !comfort.reduced;
    if (!dust.visible) return;
    seeds.forEach(([x, y, z], i) => {
      const f = (y + t * (.055 + .045 * x)) % 1;
      pos.setXYZ(i, (x - .5) * span + Math.sin(t + z * 40) * .9, arena ? f * 12 : 9 - 9 * f, (z - .5) * span + Math.cos(t * .6 + y * 30));
    });
    pos.needsUpdate = true;
  };
}