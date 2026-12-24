// STORE CLERK: a toy supermarket physics sandbox.
import * as CANNON from './cannon-es.min.js';

const THREE = window.THREE;
const mb = window.mindblown;

// ------------------------------------------------------------------ tune
const fromFile = () => fetch('tune.json').then(r => r.json())
  .then(f => Object.fromEntries(Object.entries(f).map(([k, e]) => [k, e.value]))).catch(() => ({}));
let T = await (mb?.tune ? mb.tune().catch(fromFile) : fromFile());
const DEF = { shift_seconds: 300, shelf_units: 12, box_units: 5, rivals: 4, staff: 0, player_speed: 4.6, rival_speed: 3.5,
  shove_power: 1, break_speed: 6.5, zoom: 1, gravity: 20, coral: '#ff6f5e', floor: '#fff4de', teal: '#1fa7a0' };
T = Object.assign({}, DEF, T || {});
mb?.tune?.on?.((next) => { T = Object.assign({}, DEF, next); applyLiveTune(); });

try { mb?.measure?.([
  { name: 'shift_end', kind: 'step', label: 'Worked a whole shift' },
  { name: 'shift_score', kind: 'value', label: 'Score per shift' },
  { name: 'task_done', kind: 'count', label: 'Tasks done' },
]); } catch (e) {}

// ------------------------------------------------------------------ palette
const C = { coral: 0xFF6F5E, cream: 0xFFF4DE, teal: 0x1FA7A0, dteal: 0x127A76, ink: 0x17161C, sun: 0xFFC83D,
  berry: 0xFF4F9A, lime: 0x9BE15D, sky: 0x4FC3FF, white: 0xFFFFFF, card: 0xC98E55, wall: 0xE4F3EF, pink2: 0xFF9CC6 };

const W = 30, D = 24;           // floor size (x, z)
const HX = W / 2, HZ = D / 2;

// ------------------------------------------------------------------ renderer
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const glName = (() => { try { const gl = renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info'); return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { return ''; } })();
const SOFTWARE = /swiftshader|llvmpipe|software|basic render|mesa offscreen/i.test(glName);
renderer.setPixelRatio(SOFTWARE ? 1 : Math.min(2, devicePixelRatio));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(T.coral);
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  pmrem.dispose();
}
const hemi = new THREE.HemisphereLight(0xfff6ea, 0x86bdb8, 1.25);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0da, 2.3);
sun.castShadow = true;
sun.shadow.mapSize.set(SOFTWARE ? 1024 : 2048, SOFTWARE ? 1024 : 2048);
sun.shadow.normalBias = 0.03;
sun.shadow.bias = -0.0004;
const SB = 17;
Object.assign(sun.shadow.camera, { left: -SB, right: SB, top: SB, bottom: -SB, near: 1, far: 70 });
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xd2ecff, 0.45);
fill.position.set(12, 8, 14);
scene.add(fill);

const game = {
  state: 'title', time: 0, coins: 0, list: [], target: 0, restock: [], lastOne: null, slots: {}, best: 0, prevCount: {},
  bagged: 0, startedAt: 0, paused: false, day: 1, score: 0, tasks: [], pick: 0,
  stats: { done: 0, missed: 0, sold: 0, kinds: {} }, nextTill: 1e9, nextDelivery: 1e9, nextCustomer: 1e9, rushAt: 1e9, directorT: 0, liftK: 0,
};
// camera: fixed isometric-feeling view, never orbits
const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
const CAM_DIR = new THREE.Vector3(1, 1.1, 1).normalize();
const camTarget = new THREE.Vector3(0, 0, 0);
const camLook = new THREE.Vector3();
let camArea = 900, camAreaGoal = 900, shakeT = 0, punch = 0;
const SCREEN_UP = new THREE.Vector3(-1, 0, -1).normalize();     // ground direction that is "up" on screen
const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
let sizeW = 0, sizeH = 0;
function fitCamera() {
  const w = innerWidth, h = innerHeight, a = w / h;
  if (w !== sizeW || h !== sizeH) { sizeW = w; sizeH = h; renderer.setSize(w, h, false); }
  const sb = Math.max(17, Math.sqrt(camArea) * 0.8);
  if (Math.abs(sun.shadow.camera.right - sb) > 0.5) { Object.assign(sun.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb }); sun.shadow.camera.updateProjectionMatrix(); }
  const area = camArea / ((T.zoom || 1) ** 2) * (1 - punch * 0.06) * (game.state !== 'title' && a < 1 ? 0.78 : 1);
  let hh = Math.sqrt(area / a) / 2;
  const hw = hh * a;
  camera.left = -hw; camera.right = hw; camera.top = hh; camera.bottom = -hh;
  camera.updateProjectionMatrix();
}
addEventListener('resize', () => { fitCamera(); try { checkRotate(); } catch (e) {} });

// ------------------------------------------------------------------ helpers
const matCache = new Map();
function M(color, rough = 0.62, extra) {
  const key = color + '|' + rough + '|' + (extra ? JSON.stringify(extra) : '');
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: 0 }, extra || {})));
  return matCache.get(key);
}
const geoCache = new Map();
function RB(w, h, d, r = 0.06, s = 2) {
  const key = [w, h, d, r, s].join(',');
  if (!geoCache.has(key)) geoCache.set(key, new THREE.RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)));
  return geoCache.get(key);
}
function G(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
function mesh(geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true; return m;
}
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hdist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function angLerp(a, b, t) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

try { await Promise.race([Promise.all([document.fonts.load('60px "Bagel Fat One"'), document.fonts.load('600 40px "Fredoka"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}

// ------------------------------------------------------------------ textures
const floorTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = T.floor; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(150,120,80,0.07)'; g.fillRect(128, 0, 128, 128); g.fillRect(0, 128, 128, 128);   // faint checker
  g.fillStyle = 'rgba(110,86,60,0.30)';
  for (let i = 0; i <= 2; i++) { g.fillRect(i * 128 - 3, 0, 6, h); g.fillRect(0, i * 128 - 3, w, 6); }
  g.fillStyle = 'rgba(255,255,255,0.4)';
  g.fillRect(10, 10, 54, 4); g.fillRect(138, 138, 54, 4); g.fillRect(10, 10, 4, 30); g.fillRect(138, 138, 4, 30);
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(W / 2, D / 2);
const melonTex = canvasTex(128, 64, (g, w, h) => {
  g.fillStyle = hex(C.lime); g.fillRect(0, 0, w, h);
  g.fillStyle = '#3f8f2b';
  for (let i = 0; i < 8; i++) { g.beginPath(); const x = i * 16 + 4; g.moveTo(x, 0); for (let y = 0; y <= h; y += 8) g.lineTo(x + Math.sin(y * .3 + i) * 3, y); g.lineTo(x + 6, h); for (let y = h; y >= 0; y -= 8) g.lineTo(x + 6 + Math.sin(y * .3 + i) * 3, y); g.fill(); }
});
const blobTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(40,80,84,0.55)'); gr.addColorStop(0.55, 'rgba(40,80,84,0.32)'); gr.addColorStop(1, 'rgba(40,80,84,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
const slabShadowTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, w * 0.25, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(176,52,44,0.55)'); gr.addColorStop(1, 'rgba(176,52,44,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
const rectShadowTex = canvasTex(128, 128, (g, w) => {   // soft rectangle for contact shadows under furniture
  g.clearRect(0, 0, w, w); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(38,78,82,0.62)'; rr(g, 22, 22, w - 44, w - 44, 14); g.fill(); g.filter = 'none';
});
const shadowMat = new THREE.MeshBasicMaterial({ map: rectShadowTex, transparent: true, depthWrite: false });
const shadowGeo = new THREE.PlaneGeometry(1, 1); shadowGeo.rotateX(-Math.PI / 2);
// a soft ambient-dark footprint, a bit wider than what stands on it
function groundShadow(x, z, w, d, yaw = 0, pad = 0.75) {
  const m = new THREE.Mesh(shadowGeo, shadowMat); m.scale.set(w + pad, 1, d + pad); m.position.set(x, 0.009, z); m.rotation.y = yaw; m.renderOrder = 1;
  scene.add(m); return m;
}
const beltTex = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#1d1c22'; g.fillRect(0, 0, w, h); g.fillStyle = '#34333b';
  for (let i = 0; i < 4; i++) g.fillRect(i * 16, 0, 5, h);
});
beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping; beltTex.repeat.set(6, 1);
const wireTex = canvasTex(64, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#f4f7fa'; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4);
  g.lineWidth = 3; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); }
});
function splatTex(col, edge) {
  return canvasTex(128, 128, (g, w) => {
    const blobs = []; for (let i = 0; i < 9; i++) { const a = rand(0, 6.28), r = rand(0, 26); blobs.push([64 + Math.cos(a) * r, 64 + Math.sin(a) * r, rand(14, 30)]); }
    for (let i = 0; i < 6; i++) { const a = rand(0, 6.28), r = rand(40, 56); blobs.push([64 + Math.cos(a) * r, 64 + Math.sin(a) * r, rand(3, 7)]); }
    g.fillStyle = edge; blobs.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.fill(); });
    g.fillStyle = col; blobs.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(52, 50, 10, 5, -.5, 0, 7); g.fill();
  });
}
const SPLATS = { jam: [splatTex('#FF4F9A', '#FF9CC6')], milk: [splatTex('#FFFFFF', '#D6F0FF')], eggs: [splatTex('#FFD34D', '#FFFFFF')] };
function signTex(w, h, draw) { return canvasTex(w, h, draw); }
const zoneTex = canvasTex(256, 256, (g, w) => {
  g.clearRect(0, 0, w, w);
  g.strokeStyle = hex(C.sun); g.lineWidth = 16; g.setLineDash([26, 14]);
  g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,200,61,.25)'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill();
  g.fillStyle = hex(C.ink); g.font = '44px "Bagel Fat One"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('BAG', 128, 104); g.fillText('HERE', 128, 150);
});
function tagTexture(text, small) {
  return canvasTex(256, 160, (g) => {
    g.translate(128, 84); g.rotate(-0.08);
    g.fillStyle = 'rgba(23,22,28,.3)'; rr(g, -112, -50, 224, 112, 26); g.fill();
    g.fillStyle = hex(C.sun); g.strokeStyle = hex(C.ink); g.lineWidth = 9;
    rr(g, -116, -58, 224, 108, 24); g.fill(); g.stroke();
    g.fillStyle = hex(C.ink); g.beginPath(); g.moveTo(-14, 50); g.lineTo(0, 74); g.lineTo(14, 50); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-92, -36, 8, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
    g.fillStyle = hex(C.ink); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = (small ? '40px' : '46px') + ' "Bagel Fat One"'; g.fillText(text, -4, -2);
  });
}
const TAG_LAST = tagTexture('LAST ONE!');
const TAG_FIND = canvasTex(128, 128, (g) => {
  g.fillStyle = hex(C.sun); g.strokeStyle = hex(C.ink); g.lineWidth = 10; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(20, 24); g.lineTo(108, 24); g.lineTo(64, 104); g.closePath(); g.fill(); g.stroke();
});

// ------------------------------------------------------------------ physics
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -T.gravity, 0) });
world.broadphase = new CANNON.SAPBroadphase(world);
world.allowSleep = true;
world.solver.iterations = 8;
world.defaultContactMaterial.friction = 0.4;
world.defaultContactMaterial.restitution = 0.15;
const GR = { WORLD: 1, PROP: 2, PEOPLE: 4, EDGE: 8, CART: 16, SHELF: 32 };
const ALL = 63;
const matGround = new CANNON.Material('ground'), matPeople = new CANNON.Material('people'), matCart = new CANNON.Material('cart'),
  matShelf = new CANNON.Material('shelf'), matItem = new CANNON.Material('item');
world.addContactMaterial(new CANNON.ContactMaterial(matGround, matPeople, { friction: 0.0, restitution: 0 }));
world.addContactMaterial(new CANNON.ContactMaterial(matGround, matCart, { friction: 0.02, restitution: 0.1 }));
world.addContactMaterial(new CANNON.ContactMaterial(matGround, matShelf, { friction: 0.6, restitution: 0 }));
world.addContactMaterial(new CANNON.ContactMaterial(matPeople, matShelf, { friction: 0.05, restitution: 0 }));
world.addContactMaterial(new CANNON.ContactMaterial(matPeople, matPeople, { friction: 0.0, restitution: 0.2 }));
world.addContactMaterial(new CANNON.ContactMaterial(matPeople, matItem, { friction: 0.1, restitution: 0.2 }));
world.addContactMaterial(new CANNON.ContactMaterial(matCart, matShelf, { friction: 0.1, restitution: 0.3 }));
world.addContactMaterial(new CANNON.ContactMaterial(matItem, matShelf, { friction: 0.5, restitution: 0.1 }));
world.addContactMaterial(new CANNON.ContactMaterial(matItem, matGround, { friction: 0.45, restitution: 0.25 }));
world.addContactMaterial(new CANNON.ContactMaterial(matItem, matItem, { friction: 0.45, restitution: 0.15 }));
const V3 = (x, y, z) => new CANNON.Vec3(x, y, z);
const halfV = (w, h, d) => V3(w / 2, h / 2, d / 2);

const statics = [];      // axis-aligned blockers for navigation {x,z,hw,hd}
const solids = [];       // every fixed solid the world has, with its height, so a set-down never lands inside one
function staticBox(x, y, z, w, h, d, group = GR.WORLD, mask = ALL, nav = true) {
  const b = new CANNON.Body({ mass: 0, material: matGround, collisionFilterGroup: group, collisionFilterMask: mask });
  b.addShape(new CANNON.Box(halfV(w, h, d))); b.position.set(x, y, z); world.addBody(b);
  if (nav) statics.push({ x, z, hw: w / 2, hd: d / 2 });
  if (group !== GR.EDGE) solids.push({ x, z, hw: w / 2, hd: d / 2, y0: y - h / 2, y1: y + h / 2 });
  return b;
}

// ------------------------------------------------------------------ the slab and walls
{
  const ground = new CANNON.Body({ mass: 0, material: matGround, collisionFilterGroup: GR.WORLD, collisionFilterMask: ALL });
  ground.addShape(new CANNON.Box(V3(HX + 0.35, 0.6, HZ + 0.35))); ground.position.set(0, -0.6, 0); world.addBody(ground);
  const slab = mesh(RB(W + 0.7, 1.2, D + 0.7, 0.2, 3), M(T.teal, 0.7), 0, -0.6, 0, false);
  slab.name = 'slab'; scene.add(slab);
  const lip = mesh(RB(W + 0.76, 0.2, D + 0.76, 0.08), M(C.dteal, 0.7), 0, -1.15, 0, false); scene.add(lip);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.004; floor.receiveShadow = true; floor.name = 'floor'; scene.add(floor);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(W + 14, D + 14), new THREE.MeshBasicMaterial({ map: slabShadowTex, transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.set(2.5, -6, 2); scene.add(sh);
  // people and carts may not walk off the open edges; products may fall off. No outer walls: the store is an open floor
  staticBox(HX + 0.25, 1.5, 0, 0.3, 3, D + 1, GR.EDGE, GR.PEOPLE | GR.CART, false);
  staticBox(0, 1.5, HZ + 0.25, W + 1, 3, 0.3, GR.EDGE, GR.PEOPLE | GR.CART, false);
  staticBox(-HX - 0.25, 1.5, 0, 0.3, 3, D + 1, GR.EDGE, GR.PEOPLE | GR.CART, false);
  staticBox(0, 1.5, -HZ - 0.25, W + 1, 3, 0.3, GR.EDGE, GR.PEOPLE | GR.CART, false);
}
// low divider walls only where they separate one area from another (the stockroom from the shop floor)
function divider(x, z, w, d) {
  const h = 1.1;
  scene.add(mesh(RB(w, h, d, 0.06), M(C.wall, 0.8), x, h / 2, z));
  scene.add(mesh(RB(w + 0.08, 0.12, d + 0.08, 0.04), M(T.teal, 0.6), x, h + 0.04, z));
  scene.add(mesh(RB(w + 0.04, 0.16, d + 0.04, 0.04), M(C.dteal, 0.6), x, 0.08, z, false));
  staticBox(x, h / 2, z, w, h, d); groundShadow(x, z, w, d, 0, 0.4);
}
divider(-9.45, -10.3, 0.22, 3.4);     // stockroom east wall, the freezer carries it on
// the stockroom's front is open all the way across: walk straight in from the shop floor

// ------------------------------------------------------------------ static furniture
const checkouts = [];
function buildCheckout(cz) {
  const x0 = -12;
  const g = new THREE.Group(); g.position.set(x0, 0, cz); scene.add(g);
  g.add(mesh(RB(4, 0.9, 0.95, 0.12), M(T.teal, 0.6), 0, 0.45, 0));
  g.add(mesh(RB(4.04, 0.12, 0.99, 0.05), M(C.dteal, 0.6), 0, 0.06, 0, false));
  const belt = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.6), new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.8 }));
  belt.rotation.x = -Math.PI / 2; belt.position.set(0.3, 0.905, 0.05); belt.receiveShadow = true; g.add(belt);
  g.add(mesh(RB(0.36, 0.14, 0.5, 0.04), M(0xdde7ea, 0.4), -1.6, 0.97, 0.05));
  const lamp = mesh(G('scanLamp', () => new THREE.SphereGeometry(0.07, 12, 8)), M(0xff2a2a, 0.3, { emissive: 0xff2020, emissiveIntensity: 2 }), -1.6, 1.08, 0.05, false); g.add(lamp);
  const reg = mesh(RB(0.5, 0.36, 0.4, 0.05), M(C.ink, 0.5), -1.55, 1.08, -0.3); reg.rotation.x = -0.25; g.add(reg);
  g.add(mesh(RB(0.42, 0.26, 0.04, 0.02), M(0x7fe6ff, 0.3, { emissive: 0x2aa9c9, emissiveIntensity: 0.6 }), -1.55, 1.2, -0.12));
  staticBox(x0, 0.5, cz, 4, 1, 0.95); groundShadow(x0, cz, 4, 0.95);
  const zone = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: zoneTex, transparent: true, depthWrite: false }));
  zone.rotation.x = -Math.PI / 2; zone.rotation.z = Math.PI / 4; zone.position.set(-8.9, 0.012, cz + 0.2); scene.add(zone);
  const co = { x: -8.9, z: cz + 0.2, r: 1.15, belt, lamp, zone, cz, x0, rides: [] };
  checkouts.push(co); return co;
}
buildCheckout(-3); buildCheckout(2.6);

function buildFreezer(x, z, len) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(mesh(RB(len, 0.95, 1.1, 0.12), M(0xffffff, 0.45), 0, 0.475, 0));
  g.add(mesh(RB(len + 0.04, 0.14, 1.14, 0.05), M(C.sky, 0.5), 0, 0.07, 0, false));
  for (let i = 0; i < Math.floor(len / 0.5); i++) {
    const col = [C.sky, C.berry, C.white, C.sun, C.lime][i % 5];
    g.add(mesh(RB(0.34, 0.2, 0.26, 0.03), M(col, 0.6), -len / 2 + 0.35 + i * 0.5, 0.92, rand(-0.25, 0.25), false));
  }
  const glass = new THREE.Mesh(RB(len - 0.12, 0.06, 0.98, 0.03), new THREE.MeshStandardMaterial({ color: 0xaee6ff, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.55 }));
  glass.position.set(0, 1.0, 0); g.add(glass);
  staticBox(x, 0.5, z, len, 1, 1.1); groundShadow(x, z, len, 1.1);
}
buildFreezer(-3, -10.7, 4.5); buildFreezer(3, -10.7, 4.5);
{ // upright fridge in the far corner by the SALE wall
  const g = new THREE.Group(); g.position.set(14.1, 0, -10.9); scene.add(g);
  g.add(mesh(RB(1.6, 2.1, 0.9, 0.1), M(0xffffff, 0.45), 0, 1.05, 0));
  const gl = new THREE.Mesh(RB(1.3, 1.6, 0.05, 0.03), new THREE.MeshStandardMaterial({ color: 0xa8e4ff, roughness: 0.1, transparent: true, opacity: 0.7 }));
  gl.position.set(0, 1.15, 0.45); g.add(gl);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) g.add(mesh(RB(0.2, 0.32, 0.2, 0.04), M([C.sky, C.white, C.berry, C.lime][(i + r) % 4], 0.6), -0.45 + i * 0.3, 0.55 + r * 0.5, 0.2, false));
  staticBox(14.1, 1, -10.9, 1.6, 2, 0.9); groundShadow(14.1, -10.6, 1.6, 1.3);
}
const tagTex = canvasTex(128, 96, (g, w, h) => {
  g.fillStyle = hex(C.sun); g.strokeStyle = hex(C.ink); g.lineWidth = 6; rr(g, 4, 4, w - 8, h - 8, 16); g.fill(); g.stroke();
  g.fillStyle = hex(C.ink); g.font = '44px "Bagel Fat One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$' + (1 + Math.floor(Math.random() * 9)), w / 2, h / 2 + 3);
});
function priceStand(x, z, w) {   // a price tag on a stick at the pedestal corner
  const px = x + w / 2 - 0.12, pz = z + w / 2 - 0.12;
  scene.add(mesh(G('tagPole', () => new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6)), M(C.dteal, 0.6), px, 0.7, pz, false));
  const t = new THREE.Mesh(G('tagPlane', () => new THREE.PlaneGeometry(0.5, 0.375)), new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.7, side: THREE.DoubleSide }));
  t.position.set(px, 1.3, pz); t.rotation.y = Math.PI / 4; scene.add(t);
}
function pedestal(x, z, w, d, h = 0.28, col = C.dteal) {
  scene.add(mesh(RB(w, h, d, 0.08), M(col, 0.6), x, h / 2, z)); groundShadow(x, z, w, d);
  const b = staticBox(x, h / 2, z, w, h, d); return h;
}
// fruit bins
const BIN = { x: 10.5, z: -7.6 };
{
  const h = 0.5;
  scene.add(mesh(RB(2.3, h, 1.7, 0.1), M(T.teal, 0.6), BIN.x, h / 2, BIN.z));
  scene.add(mesh(RB(2.1, 0.04, 1.5, 0.02), M(0x0e6a66, 0.8), BIN.x, h + 0.001, BIN.z, false));
  staticBox(BIN.x, h / 2, BIN.z, 2.3, h, 1.7); groundShadow(BIN.x, BIN.z, 2.3, 1.7); groundShadow(10.5, -4.6, 2.3, 1.5);
  for (const [dx, dz, w, d] of [[0, 0.8, 2.3, 0.1], [0, -0.8, 2.3, 0.1], [1.1, 0, 0.1, 1.7], [-1.1, 0, 0.1, 1.7]]) {
    scene.add(mesh(RB(w, 0.2, d, 0.04), M(C.dteal, 0.6), BIN.x + dx, h + 0.1, BIN.z + dz));
    staticBox(BIN.x + dx, h + 0.1, BIN.z + dz, w, 0.2, d, GR.WORLD, ALL, false);
  }
  // apple bin (decor)
  const ax = 10.5, az = -4.6;
  scene.add(mesh(RB(2.3, h, 1.5, 0.1), M(T.teal, 0.6), ax, h / 2, az));
  staticBox(ax, h / 2 + 0.1, az, 2.3, h + 0.2, 1.5);
  const ag = G('apple', () => new THREE.SphereGeometry(0.11, 12, 8));
  const im = new THREE.InstancedMesh(ag, M(0xffffff, 0.45), 60); const mtx = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) {
    mtx.setPosition(ax - 1 + i * 0.22 + rand(-.02, .02), h + 0.1 + (Math.sin(i * 1.3 + j) + 1) * 0.04, az - 0.55 + j * 0.22);
    im.setMatrixAt(k, mtx); im.setColorAt(k, new THREE.Color(i < 5 ? 0xff3d4a : C.lime)); k++;
  }
  im.castShadow = true; scene.add(im);
  scene.add(mesh(RB(0.04, 0.04, 1.5, 0.01), M(C.dteal, 0.6), ax, h + 0.02, az, false));
}
// displays
const DISPLAYS = { tp: { x: 11.2, z: 1.6 }, soda: { x: 11.2, z: 6.2 }, cheese: { x: -8.4, z: 8.8 } };
for (const k in DISPLAYS) { const d = DISPLAYS[k]; d.h = pedestal(d.x, d.z, 1.6, 1.6, 0.26, k === 'soda' ? C.dteal : T.teal); }
// stockroom pallets
const PALLETS = [{ x: -13, z: -10.4 }, { x: -11.2, z: -10.4 }, { x: -13.2, z: -7.9 }];
for (const p of PALLETS) {
  for (let i = 0; i < 3; i++) scene.add(mesh(RB(1.4, 0.05, 0.2, 0.02), M(0xb98552, 0.8), p.x, 0.17, p.z - 0.5 + i * 0.5));
  for (let i = 0; i < 3; i++) scene.add(mesh(RB(0.18, 0.12, 1.3, 0.02), M(0x9c6b3e, 0.8), p.x - 0.55 + i * 0.55, 0.06, p.z, false));
  staticBox(p.x, 0.1, p.z, 1.4, 0.2, 1.3, GR.WORLD, ALL, true); groundShadow(p.x, p.z, 1.4, 1.3, 0, 0.5);
}

{ // the STOCK area: where supply boxes live and deliveries go
  const w = 5.1, d = 6.1;
  const tex = canvasTex(256, 304, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.strokeStyle = hex(C.sun); g.lineWidth = 10; g.setLineDash([22, 12]); rr(g, 8, 8, W - 16, H - 16, 18); g.stroke();
    g.fillStyle = 'rgba(255,200,61,.16)'; rr(g, 12, 12, W - 24, H - 24, 16); g.fill();
    g.save(); g.translate(W - 34, H / 2); g.rotate(-Math.PI / 2); g.fillStyle = hex(C.ink); g.font = '34px "Bagel Fat One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOCK', 0, 0); g.restore();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(-12.25, 0.011, -8.75); scene.add(m);
}
// the front door: a free-standing frame at the open edge, and the red EXIT mat in front of it where trouble gets thrown out
const EXIT = { x: -13.9, z: 8.6, r: 1.3 };
{
  const fr = M(C.teal, 0.6);
  for (const z of [7.25, 9.95]) { scene.add(mesh(RB(0.24, 2.4, 0.24, 0.06), fr, -14.85, 1.2, z)); staticBox(-14.85, 1.2, z, 0.24, 2.4, 0.24); }
  scene.add(mesh(RB(0.3, 0.3, 2.94, 0.08), fr, -14.85, 2.45, 8.6));
  const sign = canvasTex(256, 96, (g, w, h) => { g.fillStyle = hex(C.ink); rr(g, 4, 4, w - 8, h - 8, 18); g.fill(); g.fillStyle = hex(C.sun); g.font = '58px "Bagel Fat One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ENTRANCE', w / 2, h / 2 + 3); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.7), new THREE.MeshBasicMaterial({ map: sign, transparent: true }));
  sp.position.set(-14.68, 2.45, 8.6); sp.rotation.y = Math.PI / 2; scene.add(sp);
  const mat = canvasTex(256, 256, (g, w) => {
    g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(255,79,154,.30)'; rr(g, 10, 10, w - 20, w - 20, 30); g.fill();
    g.strokeStyle = hex(C.berry); g.lineWidth = 12; g.setLineDash([24, 12]); rr(g, 10, 10, w - 20, w - 20, 30); g.stroke();
    g.fillStyle = hex(C.ink); g.font = '62px "Bagel Fat One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EXIT', w / 2, 172);
    g.beginPath(); g.moveTo(w / 2, 34); g.lineTo(w / 2 + 44, 82); g.lineTo(w / 2 + 18, 82); g.lineTo(w / 2 + 18, 122); g.lineTo(w / 2 - 18, 122); g.lineTo(w / 2 - 18, 82); g.lineTo(w / 2 - 44, 82); g.closePath(); g.fill();
  });
  const mm = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), new THREE.MeshBasicMaterial({ map: mat, transparent: true, depthWrite: false }));
  // the arrow (up on the mat) points out of the door, toward -x
  mm.rotation.x = -Math.PI / 2; mm.rotation.z = Math.PI / 2; mm.position.set(EXIT.x, 0.013, EXIT.z); scene.add(mm);
}
// mop stations: a yellow bucket where each mop lives
// cleaning stations, each a yellow bucket with its mop and a wet-floor sign on a marked TOOLS mat, placed out of the aisles
// but next to them: one by the stockroom door, one in the nook between the front shelves, one on the right by the produce
const MOP_HOMES = [{ x: -8.55, z: -6.2, yaw: Math.PI / 2, bx: -9.25, bz: -6.75, cx: -9.3, cz: -5.95 }, { x: 0.25, z: 8.05, yaw: 0, bx: 0.25, bz: 9.2, cx: -0.15, cz: 9.25 }, { x: 13.3, z: -2.45, yaw: 0, bx: 14.05, bz: -1.85, cx: 14.05, cz: -3.0 }];
const toolsTex = canvasTex(256, 256, (g, w) => {
  g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(79,195,255,.22)'; rr(g, 10, 10, w - 20, w - 20, 34); g.fill();
  g.strokeStyle = hex(C.sky); g.lineWidth = 12; g.setLineDash([24, 12]); rr(g, 10, 10, w - 20, w - 20, 34); g.stroke();
  g.fillStyle = hex(C.ink); g.font = '54px "Bagel Fat One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MOP', w / 2, w / 2);
});
for (const m of MOP_HOMES) {
  { const mm = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: toolsTex, transparent: true, depthWrite: false }));
    mm.rotation.x = -Math.PI / 2; mm.rotation.z = Math.PI / 4; mm.position.set((m.x + m.bx) / 2, 0.012, (m.z + m.bz) / 2); scene.add(mm); }
  scene.add(mesh(G('bucket', () => new THREE.CylinderGeometry(0.25, 0.2, 0.42, 16)), M(C.sun, 0.5), m.bx, 0.21, m.bz));
  scene.add(mesh(G('bucketW', () => new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16)), M(0x7fd0ff, 0.2), m.bx, 0.4, m.bz, false));
  { const rim = mesh(G('bucketR', () => new THREE.TorusGeometry(0.25, 0.025, 6, 18)), M(C.ink, 0.5), m.bx, 0.42, m.bz, false); rim.rotation.x = Math.PI / 2; scene.add(rim); }
  staticBox(m.bx, 0.21, m.bz, 0.5, 0.42, 0.5); groundShadow(m.bx, m.bz, 0.5, 0.5, 0, 0.3);
}
// ------------------------------------------------------------------ product types
const TYPES = {
  milk:   { name: 'Milk', price: 12, breaks: true, shape: 'box', size: [0.26, 0.4, 0.26], mass: 0.6, color: C.sky },
  cereal: { name: 'Cereal', price: 15, shape: 'box', size: [0.32, 0.4, 0.13], mass: 0.4, color: C.berry },
  melon:  { name: 'Watermelon', price: 20, shape: 'sphere', r: 0.24, mass: 1.6, color: C.lime },
  tp:     { name: 'Toilet paper', price: 18, shape: 'cyl', r: 0.12, h: 0.24, mass: 0.2, color: C.white },
  soda:   { name: 'Soda', price: 8, shape: 'cyl', r: 0.085, h: 0.2, mass: 0.35, color: C.berry },
  eggs:   { name: 'Eggs', price: 14, breaks: true, shape: 'box', size: [0.32, 0.13, 0.2], mass: 0.4, color: C.sun },
  jam:    { name: 'Jam', price: 10, breaks: true, shape: 'cyl', r: 0.09, h: 0.16, mass: 0.4, color: C.berry },
  cheese: { name: 'Cheese', price: 16, shape: 'cyl', r: 0.17, h: 0.12, mass: 0.8, color: C.sun },
  // shelf fillers (never on a list)
  juice:  { name: 'Juice', price: 6, filler: true, shape: 'box', size: [0.22, 0.36, 0.22], mass: 0.5, color: C.lime },
  chips:  { name: 'Chips', price: 5, filler: true, shape: 'box', size: [0.3, 0.38, 0.12], mass: 0.15, color: C.sky },
  soap:   { name: 'Soap', price: 7, filler: true, shape: 'cyl', r: 0.1, h: 0.3, mass: 0.5, color: C.sky },
  sauce:  { name: 'Ketchup', price: 4, filler: true, decor: true, breaks: true, breakAt: 5, splat: 'jam', shape: 'cyl', r: 0.085, h: 0.2, mass: 0.35, color: 0xE8333F },
  // props (never on a list)
  box:    { name: 'Empty box', prop: true, shape: 'box', size: [0.55, 0.5, 0.55], mass: 1.2 },
  supply: { name: 'Supply box', prop: true, supply: 1, shape: 'box', size: [0.56, 0.46, 0.56], mass: 1.0 },
  basket: { name: 'Basket', prop: true, shape: 'box', size: [0.5, 0.28, 0.36], mass: 0.6 },
  cone:   { name: 'Wet floor sign', prop: true, shape: 'box', size: [0.32, 0.46, 0.32], mass: 0.4 },
  // heavy stock: hugged in two arms, slows you down, flies short and hits hard
  crate:  { name: 'Supply crate', prop: true, heavy: true, supply: 2, shape: 'box', size: [0.78, 0.56, 0.62], mass: 3.4 },
  water:  { name: 'Water jug', prop: true, heavy: true, shape: 'cyl', r: 0.2, h: 0.5, mass: 2.2 },
  // cleaning: a spill only comes up with the mop in your hands
  mop:    { name: 'Mop', prop: true, mop: true, shape: 'box', size: [0.36, 0.1, 1.25], mass: 0.5 },
};
// how a thing handles in the hands, from its mass
const HEAVY_AT = 1.15;
const isHeavy = (def) => def.mass >= HEAVY_AT;
const PRODUCT_KEYS = ['milk', 'cereal', 'melon', 'tp', 'soda', 'eggs', 'jam', 'cheese'];
const FILLER_KEYS = ['juice', 'chips', 'soap'];
// goods read as chunky single units at the game's zoom: wider and deeper, about as tall (the tiers are 0.5 apart)
const PHS = 1.6, PVS = 1.08;
for (const k in TYPES) {
  const d = TYPES[k]; if (d.prop || d.shape === 'sphere') continue;
  if (d.shape === 'box') d.size = [d.size[0] * PHS, d.size[1] * PVS, d.size[2] * PHS]; else { d.r *= PHS; d.h *= PVS; }
}

function buildTypeMesh(type) {
  const g = new THREE.Group();
  const add = (m) => { g.add(m); return m; };
  switch (type) {
    case 'milk':
      add(mesh(RB(0.26, 0.3, 0.26, 0.04), M(0xffffff, 0.5), 0, -0.05, 0));
      add(mesh(RB(0.27, 0.1, 0.27, 0.03), M(C.sky, 0.5), 0, -0.02, 0));
      { const roof = mesh(G('milkRoof', () => new THREE.CylinderGeometry(0.15, 0.15, 0.25, 3)), M(C.sky, 0.5), 0, 0.13, 0); roof.rotation.z = Math.PI / 2; roof.scale.set(0.55, 1, 0.9); add(roof); }
      break;
    case 'cereal':
      add(mesh(RB(0.32, 0.4, 0.13, 0.03), M(C.berry, 0.55)));
      for (const s of [1, -1]) { const p = mesh(RB(0.24, 0.22, 0.01, 0.004), M(C.sun, 0.55), 0, -0.02, s * 0.066, false); add(p);
        add(mesh(G('cerealDot', () => new THREE.CircleGeometry(0.06, 16)), M(0xffffff, 0.6), 0, -0.02, s * 0.0725, false)).rotation.y = s > 0 ? 0 : Math.PI; }
      break;
    case 'melon':
      add(mesh(G('melon', () => new THREE.SphereGeometry(0.24, 20, 14)), new THREE.MeshStandardMaterial({ map: melonTex, roughness: 0.5 })));
      break;
    case 'tp':
      add(mesh(G('tp', () => new THREE.CylinderGeometry(0.12, 0.12, 0.24, 18)), M(0xffffff, 0.7)));
      add(mesh(G('tpCore', () => new THREE.CylinderGeometry(0.045, 0.045, 0.245, 10)), M(0xd8cdb8, 0.8), 0, 0, 0, false));
      break;
    case 'soda':
      add(mesh(G('soda', () => new THREE.CylinderGeometry(0.085, 0.085, 0.2, 14)), M(C.berry, 0.35)));
      add(mesh(G('sodaBand', () => new THREE.CylinderGeometry(0.088, 0.088, 0.06, 14)), M(0xffffff, 0.4), 0, 0.01, 0, false));
      add(mesh(G('sodaTop', () => new THREE.CylinderGeometry(0.07, 0.08, 0.02, 14)), M(0xd9dde2, 0.3, { metalness: 0.4 }), 0, 0.105, 0, false));
      break;
    case 'eggs':
      add(mesh(RB(0.32, 0.09, 0.2, 0.03), M(0xf6efe1, 0.75), 0, -0.02, 0));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) add(mesh(G('egg', () => new THREE.SphereGeometry(0.048, 10, 8)), M(0xfff8ee, 0.6), -0.1 + i * 0.1, 0.035, -0.045 + j * 0.09, false));
      add(mesh(RB(0.33, 0.04, 0.21, 0.01), M(C.sun, 0.6), 0, -0.04, 0, false));
      break;
    case 'jam':
      add(mesh(G('jam', () => new THREE.CylinderGeometry(0.09, 0.09, 0.12, 14)), M(0xd8246c, 0.2)));
      add(mesh(G('jamLid', () => new THREE.CylinderGeometry(0.095, 0.095, 0.045, 14)), M(C.sun, 0.45), 0, 0.075, 0));
      add(mesh(G('jamLabel', () => new THREE.CylinderGeometry(0.092, 0.092, 0.05, 14)), M(0xffffff, 0.6), 0, -0.01, 0, false));
      break;
    case 'cheese':
      add(mesh(G('cheese', () => new THREE.CylinderGeometry(0.17, 0.17, 0.12, 22)), M(C.sun, 0.55)));
      add(mesh(G('cheeseTop', () => new THREE.CylinderGeometry(0.13, 0.13, 0.125, 22)), M(0xffd979, 0.6), 0, 0.001, 0, false));
      break;
    case 'juice':
      add(mesh(RB(0.22, 0.3, 0.22, 0.03), M(C.lime, 0.5), 0, -0.03, 0));
      add(mesh(RB(0.225, 0.12, 0.225, 0.02), M(0xffffff, 0.55), 0, -0.02, 0, false));
      add(mesh(G('juiceCap', () => new THREE.CylinderGeometry(0.04, 0.04, 0.06, 10)), M(C.sun, 0.5), 0.04, 0.15, 0.04, false));
      break;
    case 'chips':
      { const b = mesh(RB(0.3, 0.38, 0.12, 0.05, 3), M(C.sky, 0.4), 0, 0, 0); b.scale.z = 1; add(b);
        add(mesh(RB(0.31, 0.04, 0.06, 0.015), M(0x2f8fc4, 0.5), 0, 0.18, 0, false));
        for (const s of [1, -1]) add(mesh(G('chipDot', () => new THREE.CircleGeometry(0.075, 16)), M(C.sun, 0.6), 0, -0.02, s * 0.062, false)).rotation.y = s > 0 ? 0 : Math.PI; }
      break;
    case 'soap':
      add(mesh(G('soap', () => new THREE.CylinderGeometry(0.09, 0.1, 0.24, 14)), M(C.sky, 0.35), 0, -0.03, 0));
      add(mesh(G('soapNeck', () => new THREE.CylinderGeometry(0.04, 0.07, 0.05, 12)), M(C.sky, 0.35), 0, 0.115, 0));
      add(mesh(G('soapCap', () => new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12)), M(0xffffff, 0.5), 0, 0.15, 0, false));
      add(mesh(G('soapLbl', () => new THREE.CylinderGeometry(0.098, 0.098, 0.08, 14)), M(0xffffff, 0.6), 0, -0.04, 0, false));
      break;
    case 'sauce':
      add(mesh(G('sauce', () => new THREE.CylinderGeometry(0.075, 0.085, 0.16, 12)), M(0xE8333F, 0.3), 0, -0.02, 0));
      add(mesh(G('sauceNeck', () => new THREE.CylinderGeometry(0.035, 0.07, 0.05, 12)), M(0xE8333F, 0.3), 0, 0.085, 0));
      add(mesh(G('sauceCap', () => new THREE.CylinderGeometry(0.038, 0.038, 0.035, 10)), M(0xffffff, 0.5), 0, 0.12, 0, false));
      add(mesh(G('sauceLbl', () => new THREE.CylinderGeometry(0.083, 0.083, 0.06, 12)), M(0xffffff, 0.6), 0, -0.03, 0, false));
      break;
    case 'box':
      add(mesh(RB(0.55, 0.5, 0.55, 0.04), M(C.card, 0.85)));
      add(mesh(RB(0.12, 0.505, 0.56, 0.01), M(0xe3b47c, 0.7), 0, 0, 0, false));
      break;
    case 'supply':
      add(mesh(RB(0.56, 0.46, 0.56, 0.04), M(0xD9A066, 0.8)));
      add(mesh(RB(0.57, 0.08, 0.57, 0.01), M(C.sky, 0.5), 0, 0.12, 0, false));
      add(mesh(RB(0.1, 0.465, 0.57, 0.01), M(C.sky, 0.5), 0, 0, 0, false));
      for (const s of [1, -1]) { add(mesh(RB(0.24, 0.16, 0.01, 0.01), M(0xffffff, 0.6), 0.14, -0.08, s * 0.283, false)); add(mesh(RB(0.12, 0.035, 0.012, 0.005), M(C.berry, 0.5), 0.14, -0.08, s * 0.286, false)); add(mesh(RB(0.035, 0.12, 0.012, 0.005), M(C.berry, 0.5), 0.14, -0.08, s * 0.286, false)); }
      break;
    case 'basket':
      add(mesh(RB(0.5, 0.24, 0.36, 0.05), M(C.berry, 0.55), 0, -0.02, 0));
      add(mesh(RB(0.44, 0.02, 0.3, 0.01), M(0xc92f73, 0.7), 0, 0.1, 0, false));
      { const h = mesh(G('bHandle', () => new THREE.TorusGeometry(0.2, 0.02, 6, 16, Math.PI)), M(C.berry, 0.5), 0, 0.1, 0); h.rotation.y = Math.PI / 2; add(h); }
      break;
    case 'crate':
      add(mesh(RB(0.78, 0.56, 0.62, 0.04), M(0xC98A4B, 0.85)));
      for (const s of [1, -1]) add(mesh(RB(0.8, 0.07, 0.64, 0.02), M(0x9C6332, 0.8), 0, s * 0.2, 0, false));
      add(mesh(RB(0.3, 0.2, 0.01, 0.01), M(0xffffff, 0.7), 0, 0, 0.315, false));
      add(mesh(RB(0.22, 0.05, 0.012, 0.01), M(C.berry, 0.6), 0, 0.03, 0.318, false));
      break;
    case 'water':
      add(mesh(G('jug', () => new THREE.CylinderGeometry(0.2, 0.2, 0.42, 16)), M(0x8FD8FF, 0.15, { transparent: true, opacity: 0.85 }), 0, -0.03, 0));
      add(mesh(G('jugNeck', () => new THREE.CylinderGeometry(0.07, 0.17, 0.07, 14)), M(0x8FD8FF, 0.15), 0, 0.21, 0, false));
      add(mesh(G('jugCap', () => new THREE.CylinderGeometry(0.075, 0.075, 0.05, 12)), M(C.sky, 0.4), 0, 0.25, 0, false));
      add(mesh(G('jugLbl', () => new THREE.CylinderGeometry(0.205, 0.205, 0.12, 16)), M(0xffffff, 0.6), 0, -0.04, 0, false));
      break;
    case 'mop':   // lies along z: the head at -z, the grip at +z
      { const st = mesh(G('mopStick', () => { const g = new THREE.CylinderGeometry(0.028, 0.028, 1.12, 8); g.rotateX(Math.PI / 2); return g; }), M(0xE9B872, 0.6), 0, 0, 0.06); add(st); }
      add(mesh(RB(0.34, 0.07, 0.14, 0.03), M(C.sky, 0.5), 0, 0, -0.52));
      add(mesh(RB(0.38, 0.06, 0.26, 0.03), M(0xffffff, 0.85), 0, -0.02, -0.56));
      add(mesh(G('mopGrip', () => { const g = new THREE.CylinderGeometry(0.036, 0.036, 0.16, 8); g.rotateX(Math.PI / 2); return g; }), M(C.berry, 0.5), 0, 0, 0.56));
      break;
    case 'cone':
      add(mesh(RB(0.32, 0.04, 0.32, 0.02), M(C.sun, 0.5), 0, -0.21, 0));
      add(mesh(G('cone', () => new THREE.CylinderGeometry(0.035, 0.15, 0.42, 4)), M(C.sun, 0.5), 0, 0.02, 0)).rotation.y = Math.PI / 4;
      add(mesh(G('coneBand', () => new THREE.CylinderGeometry(0.09, 0.105, 0.05, 4)), M(C.ink, 0.5), 0, 0.02, 0, false)).rotation.y = Math.PI / 4;
      break;
  }
  const d = TYPES[type];
  if (d && !d.prop && d.shape !== 'sphere') g.scale.set(PHS, PVS, PHS);
  return g;
}
function shapeFor(def) {
  if (def.shape === 'box') return new CANNON.Box(halfV(...def.size));
  if (def.shape === 'sphere') return new CANNON.Sphere(def.r);
  return new CANNON.Cylinder(def.r, def.r, def.h, 10);
}
function typeHeight(def) { return def.shape === 'box' ? def.size[1] : def.shape === 'sphere' ? def.r * 2 : def.h; }

// ------------------------------------------------------------------ dynamic entities
const items = [];        // products and props
const carts = [];
const shelves = [];
const actors = [];
const spills = [];
const deferred = [];     // actions that may not run inside a physics step
let player = null;
let now = 0;             // game clock in seconds

class Item {
  constructor(type, x, y, z, yaw = 0) {
    this.type = type; this.def = TYPES[type]; this.prop = !!this.def.prop;
    this.mesh = buildTypeMesh(type); scene.add(this.mesh);
    const b = new CANNON.Body({ mass: this.def.mass, material: matItem, collisionFilterGroup: GR.PROP, collisionFilterMask: ALL & ~GR.EDGE,
      linearDamping: 0.08, angularDamping: 0.2, allowSleep: true, sleepSpeedLimit: 0.2, sleepTimeLimit: 0.6 });
    b.addShape(shapeFor(this.def));
    b.position.set(x, y, z); b.quaternion.setFromEuler(0, yaw, 0);
    b.item = this; this.body = b; world.addBody(b);
    this.state = 'free'; this.holder = null; this.cart = null; this.thrownBy = null; this.thrownT = 0; this.home = null;
    b.addEventListener('collide', (e) => this.onHit(e));
    this.sync(); items.push(this);
  }
  onHit(e) {
    if (this.state !== 'free') return;
    const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
    if (e.body.actor && e.body.actor.role !== 'cashier') { this.lastCause = e.body.actor; this.lastCauseT = now; }
    if (v > 2.2) sfxImpact(this, v);
    if (this.def.breaks && v > (this.def.breakAt ?? T.break_speed) && now > 0.5) deferred.push(() => this.shatter());
    if (v > 3.5 && now - (this.lastPuff || 0) > 0.25) { this.lastPuff = now; puff(this.body.position, 4, v > 6); }
  }
  sync() { this.mesh.position.copy(this.body.position); this.mesh.quaternion.copy(this.body.quaternion); }
  detach() {
    if (!this.body.world) return;
    const p = this.body.position;
    for (const o of items) if (o !== this && o.state === 'free' && o.body.sleepState && o.body.position.distanceTo(p) < 1.0) o.body.wakeUp();
    world.removeBody(this.body);
  }
  attachTo(state) { this.detach(); this.state = state; this.thrownT = 0; }
  release(pos, vel, spin = 4) {
    const by = this.holder || (this.cart && this.cart.holder) || null; if (by) { this.lastCause = by; this.lastCauseT = now; }
    this.state = 'free'; this.holder = null; this.cart = null;
    this.body.position.set(pos.x, pos.y, pos.z);
    this.body.velocity.set(vel.x, vel.y, vel.z);
    this.body.angularVelocity.set(rand(-spin, spin), rand(-spin, spin), rand(-spin, spin));
    this.body.quaternion.setFromEuler(rand(-.3, .3), rand(0, 6.28), rand(-.3, .3));
    if (!this.body.world) world.addBody(this.body);
    this.body.wakeUp();
    scene.attach(this.mesh); this.sync();
  }
  shatter() {
    if (this.state !== 'free') return;
    const p = this.body.position; const by = causeOf(this);
    addSpill(this.def.splat || this.type, p.x, p.z, 0.55 + Math.random() * 0.25, by, this.def.name);
    puff(p, 10, true); sfx('splat', 0.9, rand(0.9, 1.1));
    if (game.state === 'play' && !this.prop && !this.def.decor && by === player) addScore(-10, p, 'BROKEN');
    this.remove();
  }
  remove() {
    this.detach(); this.state = 'gone'; scene.remove(this.mesh);
    if (this.holder) { this.holder.held = null; this.holder = null; }
    const i = items.indexOf(this); if (i >= 0) items.splice(i, 1);
  }
}

// ---- shelves (gondolas): dynamic, they rock and topple
// back stock: rows of chunky single units (cartons, boxes, cans) with gaps, one InstancedMesh per shape for one draw call each
const stockBoxGeo = new THREE.BoxGeometry(1, 1, 1); stockBoxGeo.translate(0, 0.5, 0);
const stockCylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 12); stockCylGeo.translate(0, 0.5, 0);
const stockRoofGeo = (() => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 3); g.rotateZ(Math.PI / 2); g.scale(1, 0.6, 0.9); g.translate(0, 0.15, 0); return g; })();
const stockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
const LABEL_COL = { milk: 0xffffff, cereal: C.sun, tp: 0xd8cdb8, soda: 0xffffff, eggs: 0xf6efe1, jam: 0xffffff, cheese: 0xffd979, juice: 0xffffff, chips: C.sun, soap: 0xffffff, sauce: 0xffffff };
// rows: [{ y, z, len, type }]; a row with no type stays empty
function chunkyStock(rows, gap = 0.1) {
  const box = [], cyl = [], roof = [];
  for (const r of rows) {
    if (!r.type) continue; const d = TYPES[r.type];
    const w = (d.shape === 'box' ? d.size[0] : d.r * 2) * 0.95, h = typeHeight(d) * 0.95, dp = Math.min(0.14, (d.shape === 'box' ? d.size[2] : d.r * 2) * 0.95);
    const n = Math.max(1, Math.floor((r.len + gap) / (w + gap))); const x0 = -(n * w + (n - 1) * gap) / 2 + w / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (w + gap) + rand(-0.015, 0.015);
      const body = r.type === 'milk' ? h * 0.72 : h;
      (d.shape === 'box' ? box : cyl).push({ x, y: r.y, z: r.z, sx: w, sy: body, sz: dp, col: d.color });
      (d.shape === 'box' ? box : cyl).push({ x, y: r.y + body * 0.3, z: r.z, sx: w * 1.03, sy: body * 0.32, sz: dp * 1.03, col: LABEL_COL[r.type] ?? 0xffffff });
      if (r.type === 'milk') roof.push({ x, y: r.y + body, z: r.z, sx: w, sy: h * 0.5, sz: dp, col: d.color });
    }
  }
  const grp = new THREE.Group(); const m4 = new THREE.Matrix4(), cc = new THREE.Color();
  for (const [geo, list] of [[stockBoxGeo, box], [stockCylGeo, cyl], [stockRoofGeo, roof]]) {
    if (!list.length) continue;
    const im = new THREE.InstancedMesh(geo, stockMat, list.length);
    list.forEach((p, i) => { m4.makeScale(p.sx, p.sy, p.sz).setPosition(p.x, p.y, p.z); im.setMatrixAt(i, m4); im.setColorAt(i, cc.setHex(p.col)); });
    im.receiveShadow = true; im.castShadow = false; grp.add(im);
  }
  return grp;
}
function disposeStock(grp) { for (const c of grp.children) c.dispose?.(); }
function aisleSignTex(n, col) {
  return canvasTex(160, 128, (g, w, h) => {
    g.fillStyle = hex(col); rr(g, 0, 0, w, h, 18); g.fill();
    g.fillStyle = '#fff'; rr(g, 10, 10, w - 20, h - 20, 12); g.fill();
    g.fillStyle = hex(C.ink); g.font = '26px "Bagel Fat One"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('AISLE', w / 2, 34); g.font = '62px "Bagel Fat One"'; g.fillText(String(n), w / 2, 84);
  });
}
// static wall rack, packed with product
function wallRack(x, z, len, alongZ) {
  const g = new THREE.Group(); g.position.set(x, 0, z); if (alongZ) g.rotation.y = Math.PI / 2; scene.add(g);
  const tl = M(T.teal, 0.55), lt = M(0x5cc7bf, 0.55);
  g.add(mesh(RB(len, 2.1, 0.08, 0.03), M(C.dteal, 0.6), 0, 1.05, -0.3));
  for (const s of [-1, 1]) g.add(mesh(RB(0.12, 2.1, 0.7, 0.05), tl, s * (len / 2 - 0.06), 1.05, 0));
  const ys = [0.1, 0.62, 1.14, 1.66];
  g.add(mesh(RB(len, 0.18, 0.7, 0.05), M(C.dteal, 0.6), 0, 0.09, 0));
  for (const y of ys.slice(1)) g.add(mesh(RB(len - 0.2, 0.05, 0.62, 0.02), lt, 0, y - 0.02, 0));
  g.add(mesh(RB(len, 0.1, 0.72, 0.04), tl, 0, 2.12, 0));
  for (const y of ys) g.add(mesh(RB(len - 0.3, 0.05, 0.015, 0.005), M(0xffffff, 0.6), 0, y + 0.02, 0.34, false));
  const rt = ['juice', 'chips', 'soap', 'sauce', 'cereal', 'soda'];
  g.add(chunkyStock(ys.flatMap((y, i) => [-0.12, 0.14].map((z, j) => ({ y: y + 0.02, z, len: len - 0.45, type: rt[Math.abs(Math.floor(x * 3 + z)) % rt.length] })))));
  if (alongZ) staticBox(x, 1, z, 0.7, 2, len); else staticBox(x, 1, z, len, 2, 0.7);
  groundShadow(x, z, alongZ ? 0.8 : len, alongZ ? len : 0.8);
}
const SH = { L: 5, D: 1.1, H: 1.65, COM: 0.78, tiers: [0.2, 0.71, 1.21] };
const tagMeshes = [], tagMats = {};
function shelfTagMat(type) {
  if (tagMats[type]) return tagMats[type];
  const tex = canvasTex(128, 96, (g, w, h) => {
    g.fillStyle = '#fff'; g.strokeStyle = hex(C.ink); g.lineWidth = 7; rr(g, 4, 4, w - 8, h - 8, 14); g.fill(); g.stroke();
    const src = ICON_CANVAS[type]; if (src) g.drawImage(src, (w - 84) / 2, 7, 84, 84);
  });
  return (tagMats[type] = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
}
class Shelf {
  constructor(x, z, yaw) {
    this.home = { x, z, yaw };
    const g = new THREE.Group(); const inner = new THREE.Group(); inner.position.y = -SH.COM; g.add(inner);
    const tl = M(T.teal, 0.55), dt = M(C.dteal, 0.6), lt = M(0x5cc7bf, 0.55);
    inner.add(mesh(RB(SH.L, 0.2, SH.D, 0.07), dt, 0, 0.1, 0));
    inner.add(mesh(RB(SH.L - 0.2, SH.H - 0.2, 0.09, 0.03), tl, 0, 0.2 + (SH.H - 0.2) / 2, 0));
    for (const y of [0.68, 1.18]) inner.add(mesh(RB(SH.L - 0.2, 0.06, SH.D - 0.04, 0.025), lt, 0, y, 0));
    inner.add(mesh(RB(SH.L - 0.1, 0.09, 0.46, 0.04), tl, 0, SH.H - 0.04, 0));
    for (const s of [-1, 1]) {
      inner.add(mesh(RB(0.16, SH.H, SH.D, 0.07), tl, s * (SH.L / 2 - 0.08), SH.H / 2, 0));
      inner.add(mesh(RB(0.06, 0.1, 0.5, 0.02), M(C.sun, 0.5), s * (SH.L / 2 + 0.01), SH.H - 0.25, 0, false));
    }
    // price strips on the board fronts
    for (const y of [0.18, 0.66, 1.16]) for (const s of [-1, 1]) inner.add(mesh(RB(SH.L - 0.3, 0.05, 0.015, 0.005), M(0xffffff, 0.6), 0, y, s * (SH.D / 2 - 0.005), false));
    // packed back stock behind the loose front row: it rides with the shelf and spills out when it falls
    this.back = new THREE.Group(); inner.add(this.back);
    this.tags = new THREE.Group(); inner.add(this.tags);
    // hanging aisle number on a pole
    const num = shelves.length + 1, sc = [C.berry, C.sky, C.sun, C.lime][num % 4];
    inner.add(mesh(G('signPole', () => new THREE.CylinderGeometry(0.035, 0.035, 0.75, 8)), M(C.dteal, 0.6), 0, SH.H + 0.3, 0, false));
    const st = aisleSignTex(num, sc); this.num = num; this.signCol = sc; this.signMats = [];
    for (const r of [Math.PI / 2, -Math.PI / 2]) { const sm = new THREE.MeshStandardMaterial({ map: st, roughness: 0.7 }); this.signMats.push(sm); const p = new THREE.Mesh(G('signPlane', () => new THREE.PlaneGeometry(1.05, 0.84)), sm); p.position.set(r > 0 ? 0.03 : -0.03, SH.H + 1.05, 0); p.rotation.y = r; inner.add(p); }
    inner.add(mesh(RB(0.05, 0.88, 1.09, 0.02), M(0xffffff, 0.6), 0, SH.H + 1.05, 0, false));
    scene.add(g); this.mesh = g;
    this.shadow = groundShadow(x, z, SH.L, SH.D, yaw, 0.9);
    const b = new CANNON.Body({ mass: 45, material: matShelf, collisionFilterGroup: GR.SHELF, collisionFilterMask: ALL & ~GR.EDGE,
      allowSleep: true, sleepSpeedLimit: 0.1, sleepTimeLimit: 0.5, angularDamping: 0.15, linearDamping: 0.1 });
    const c = (w, h, d, y) => b.addShape(new CANNON.Box(halfV(w, h, d)), V3(0, y - SH.COM, 0));
    c(SH.L, 0.2, SH.D, 0.1);
    c(SH.L - 0.2, SH.H - 0.2, 0.14, 0.2 + (SH.H - 0.2) / 2);   // the back board collides a little thicker than it looks, so nothing thrown slips through it
    c(SH.L - 0.2, 0.06, SH.D - 0.04, 0.68); c(SH.L - 0.2, 0.06, SH.D - 0.04, 1.18);
    c(SH.L - 0.1, 0.09, 0.46, SH.H - 0.04);
    for (const s of [-1, 1]) b.addShape(new CANNON.Box(halfV(0.16, SH.H, SH.D)), V3(s * (SH.L / 2 - 0.08), SH.H / 2 - SH.COM, 0));
    b.shelf = this; this.body = b; world.addBody(b);
    b.addEventListener('collide', (e) => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 2.5) sfxImpact(this, v); });
    this.reset(); this.downT = 0; shelves.push(this);
  }
  reset() {
    if (this.back) this.back.visible = true; this.spilled = false;
    const b = this.body; b.position.set(this.home.x, SH.COM + 0.001, this.home.z);
    b.quaternion.setFromEuler(0, this.home.yaw, 0); b.velocity.setZero(); b.angularVelocity.setZero(); this.sync();
  }
  // the hanging sign: the aisle number and a big picture of the one product this shelf holds
  setSign(type) {
    if (this.signType === type) return; this.signType = type;
    const tex = canvasTex(160, 128, (g, w, h) => {
      g.fillStyle = hex(this.signCol); rr(g, 0, 0, w, h, 18); g.fill();
      g.fillStyle = '#fff'; rr(g, 8, 8, w - 16, h - 16, 12); g.fill();
      const src = ICON_CANVAS[type]; if (src) g.drawImage(src, 4, 14, 100, 100);
      g.fillStyle = hex(C.ink); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '20px "Bagel Fat One"'; g.fillText('AISLE', 128, 36); g.font = '54px "Bagel Fat One"'; g.fillText(String(this.num), 128, 84);
    });
    for (const m of this.signMats) { m.map?.dispose(); m.map = tex; m.needsUpdate = true; }
  }
  setBack(types) {   // types[side 0|1][tier] = type or null: the back row of each section matches its front row
    const old = this.back; disposeStock(old); const inner = old.parent; inner.remove(old);
    const rows = []; [-1, 1].forEach((side, si) => SH.tiers.forEach((t, ti) => rows.push({ y: t + 0.004, z: side * 0.125, len: SH.L - 0.45, type: types[si][ti] })));
    this.back = chunkyStock(rows, 0.12); inner.add(this.back);
  }
  // a shelf tag with the product's picture under each front section: what goes where, at a glance
  setTags(front) {
    const inner = this.tags.parent; inner.remove(this.tags); this.tags = new THREE.Group(); inner.add(this.tags);
    for (let i = tagMeshes.length - 1; i >= 0; i--) if (tagMeshes[i].userData.shelf === this) tagMeshes.splice(i, 1);
    front.forEach((type, ti) => {
      if (!type) return;
      const y = ti === 0 ? 0.12 : SH.tiers[ti] - 0.1;
      for (const lx of [-1.3, 1.3]) {
        const m = new THREE.Mesh(G('tagQuad', () => new THREE.PlaneGeometry(0.42, 0.3)), shelfTagMat(type));
        m.position.set(lx, y, SH.D / 2 + 0.014); m.userData = { shelf: this, type }; m.renderOrder = 2;
        this.tags.add(m); tagMeshes.push(m);
      }
    });
  }
  local(px, py, pz) { // shelf-local point to world
    const v = this.body.quaternion.vmult(V3(px, py - SH.COM, pz)); return v.vadd(this.body.position);
  }
  toLocal(p) { const q = this.body.quaternion.conjugate(); return q.vmult(V3(p.x - this.body.position.x, p.y - this.body.position.y, p.z - this.body.position.z)); }
  upright() { return this.body.quaternion.vmult(V3(0, 1, 0)).y > 0.75; }
  sync() {
    this.mesh.position.copy(this.body.position); this.mesh.quaternion.copy(this.body.quaternion);
    const f = this.body.quaternion.vmult(V3(1, 0, 0)); this.shadow.position.set(this.body.position.x, 0.009, this.body.position.z); this.shadow.rotation.y = Math.atan2(-f.z, f.x);
  }
}

// ---- carts
class Cart {
  constructor(x, z, yaw) {
    const g = new THREE.Group(); this.mesh = g; const inner = new THREE.Group(); inner.position.y = -0.5; g.add(inner); this.inner = inner;
    const chrome = M(0xeef2f5, 0.32, { metalness: 0.25 });
    const wireM = new THREE.MeshStandardMaterial({ map: wireTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.35, metalness: 0.2 });
    const side = (w, h, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wireM); p.position.set(x, y, z); p.rotation.y = ry; p.castShadow = true; inner.add(p); };
    side(0.9, 0.42, 0.31, 0.72, 0, Math.PI / 2); side(0.9, 0.42, -0.31, 0.72, 0, Math.PI / 2);
    side(0.62, 0.42, 0, 0.72, 0.45, 0); side(0.62, 0.42, 0, 0.72, -0.45, 0);
    inner.add(mesh(RB(0.64, 0.04, 0.92, 0.02), chrome, 0, 0.51, 0));
    for (const [x, z] of [[0.31, 0.45], [-0.31, 0.45], [0.31, -0.45], [-0.31, -0.45]]) inner.add(mesh(RB(0.035, 0.46, 0.035, 0.012), chrome, x, 0.72, z));
    inner.add(mesh(RB(0.66, 0.035, 0.035, 0.012), chrome, 0, 0.935, 0.45)); inner.add(mesh(RB(0.66, 0.035, 0.035, 0.012), chrome, 0, 0.935, -0.45));
    inner.add(mesh(RB(0.035, 0.035, 0.92, 0.012), chrome, 0.31, 0.935, 0)); inner.add(mesh(RB(0.035, 0.035, 0.92, 0.012), chrome, -0.31, 0.935, 0));
    inner.add(mesh(RB(0.5, 0.03, 0.8, 0.01), chrome, 0, 0.18, 0));
    for (const s of [-1, 1]) inner.add(mesh(RB(0.03, 0.34, 0.03, 0.01), chrome, s * 0.24, 0.34, -0.4));
    inner.add(mesh(G('handle', () => new THREE.CylinderGeometry(0.035, 0.035, 0.7, 10)), M(C.sun, 0.45), 0, 1.0, -0.56)).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) inner.add(mesh(RB(0.03, 0.03, 0.14, 0.01), chrome, s * 0.3, 0.97, -0.5));
    for (const [x, z] of [[0.24, 0.38], [-0.24, 0.38], [0.24, -0.38], [-0.24, -0.38]]) {
      const w = mesh(G('wheel', () => new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12)), M(C.ink, 0.6), x, 0.07, z); w.rotation.z = Math.PI / 2; inner.add(w);
    }
    scene.add(g);
    this.shadow = groundShadow(x, z, 0.7, 1.0, yaw, 0.45);
    const b = new CANNON.Body({ mass: 6, material: matCart, collisionFilterGroup: GR.CART, collisionFilterMask: ALL, linearDamping: 0.35, angularDamping: 0.7,
      allowSleep: true, sleepSpeedLimit: 0.15, sleepTimeLimit: 0.5 });
    b.addShape(new CANNON.Box(V3(0.32, 0.23, 0.46)), V3(0, 0.22, 0));
    b.addShape(new CANNON.Box(V3(0.26, 0.1, 0.42)), V3(0, -0.4, 0));
    b.position.set(x, 0.5, z); b.quaternion.setFromEuler(0, yaw, 0); b.cart = this; this.body = b; world.addBody(b);
    this.items = []; this.holder = null; this.ramT = 0; this.ramBy = null;
    b.addEventListener('collide', (e) => this.onHit(e));
    carts.push(this); this.sync();
  }
  onHit(e) {
    const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
    if (v > 2.5) sfxImpact(this, v);
    if (v > 3.5) { puff(this.body.position, 5, true); }
    if (v > 4.6 && this.items.length && e.body !== this.holder?.body) deferred.push(() => this.spill(1));
    if (this.ramT > 0 && e.body.shelf) {   // a rammed cart rocks the shelf it meets
      const s = e.body.shelf; const d = this.body.velocity.clone(); d.y = 0; const sp = d.length(); if (sp > 3) { s.hitBy = this.ramBy; s.hitT = now;
        d.normalize(); const top = s.body.quaternion.vmult(V3(0, SH.H - SH.COM - 0.1, 0));
        deferred.push(() => { s.body.wakeUp(); s.body.applyImpulse(d.scale(sp * 9 * T.shove_power), top); });
      }
    }
  }
  yaw() { const f = this.body.quaternion.vmult(V3(0, 0, 1)); return Math.atan2(f.x, f.z); }
  handlePos() { return this.body.position.vadd(this.body.quaternion.vmult(V3(0, 0, -0.6))); }
  upright() { return this.body.quaternion.vmult(V3(0, 1, 0)).y > 0.6; }
  addItem(it) {
    it.attachTo('cart'); it.cart = this; this.items.push(it);
    this.inner.add(it.mesh); this.layout();
  }
  layout() {
    this.items.forEach((it, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      it.mesh.position.set(col % 2 ? 0.13 : -0.13, 0.55 + typeHeight(it.def) / 2 + row * 0.2, col < 2 ? 0.2 : -0.18);
      it.mesh.quaternion.identity(); it.mesh.rotation.y = i * 0.7;
    });
  }
  spill(power = 1) {
    if (!this.items.length) return;
    const p = this.body.position, v = this.body.velocity;
    for (const it of this.items) {
      const wp = new THREE.Vector3(); it.mesh.getWorldPosition(wp);
      it.release(new CANNON.Vec3(wp.x, wp.y + 0.15, wp.z), new CANNON.Vec3(v.x * 0.6 + rand(-2, 2) * power, rand(3, 5) * power, v.z * 0.6 + rand(-2, 2) * power), 8);
    }
    this.items = []; sfx('clatter', 0.9); puff(p, 10, true);
    if (this.holder === player || this.ramBy === player) toast('Cart spilled!');
  }
  sync() { this.mesh.position.copy(this.body.position); this.mesh.quaternion.copy(this.body.quaternion); this.shadow.position.set(this.body.position.x, 0.009, this.body.position.z); this.shadow.rotation.y = this.yaw(); }
}

// ------------------------------------------------------------------ actors
const ACC = {
  player: { col: C.lime }, berry: { col: C.berry }, sky: { col: C.sky }, sun: { col: C.sun }, gran: { col: C.pink2 }, staff: { col: C.teal },
};
const inkMat = M(C.ink, 0.5);
// how each kind of shopper fights. grip: tug strength; escape: how fast they wriggle free; slap: hit power; brawl: chance to pick a fight with a neighbour
const PERS = {
  player: { name: 'You', weight: 1, aggr: 0, steal: 0, grip: 0.5, escape: 0.35, slap: 1, speed: 1, brawl: 0 },
  berry:  { name: 'Impatient customer', weight: 0.9, ctype: 'impatient', aggr: 0.8, steal: 0.35, grip: 0.6, escape: 0.75, slap: 1.3, speed: 1.15, brawl: 0.12, browse: 0.5 },
  sky:    { name: 'Customer', ctype: 'normal', aggr: 0.2, steal: 0.1, grip: 0.4, escape: 1.0, slap: 0.8, speed: 1, brawl: 0, browse: 1 },
  sun:    { name: 'Customer', ctype: 'normal', aggr: 0.15, steal: 0.08, grip: 0.35, escape: 1.2, slap: 0.8, speed: 0.95, brawl: 0, browse: 1.1 },
  gran:   { name: 'Clumsy customer', weight: 1.25, ctype: 'clumsy', aggr: 0.3, steal: 0.05, grip: 0.8, escape: 0.5, slap: 1.0, speed: 0.85, brawl: 0, browse: 1.3 },
  staff:  { name: 'Staff', weight: 1.1, aggr: 0, steal: 0, grip: 0.5, escape: 0.8, slap: 0.8, speed: 0.85, brawl: 0 },
};
const tugs = [];
function buildPerson(kind) {
  const root = new THREE.Group(); const pivot = new THREE.Group(); pivot.position.y = -0.5; root.add(pivot);
  const wob = new THREE.Group(); pivot.add(wob);
  // a pear-shaped pill body (wider at the hips), a big round head, mitten hands and little shoes: a toy figure
  const body = mesh(G('pbody2', () => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, y = t * 0.74; const r = t < 0.18 ? Math.sqrt(Math.max(0, 1 - ((0.18 - t) / 0.18) ** 2)) * 0.235 : 0.235 - (t - 0.18) * 0.07 - Math.max(0, t - 0.82) ** 2 * 5.5; pts.push(new THREE.Vector2(Math.max(0.001, r), y)); } return new THREE.LatheGeometry(pts, 18).translate(0, 0.1, 0); }), inkMat, 0, 0, 0); body.scale.set(1, 1, 0.9); wob.add(body);
  const head = mesh(G('phead', () => new THREE.SphereGeometry(0.215, 20, 14)), inkMat, 0, 0.98, 0); head.scale.setScalar(1.1); wob.add(head);
  const legs = []; for (const s of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(s * 0.105, 0.24, 0); const l = mesh(G('pleg', () => new THREE.CapsuleGeometry(0.075, 0.1, 4, 8)), inkMat, 0, -0.08, 0); lg.add(l);
    const foot = mesh(G('pfoot', () => new THREE.SphereGeometry(0.085, 12, 8)), inkMat, 0, -0.185, 0.045); foot.scale.set(1, 0.62, 1.45); lg.add(foot); pivot.add(lg); legs.push(lg); }
  const arms = []; for (const s of [-1, 1]) { const ag = new THREE.Group(); ag.position.set(s * 0.245, 0.68, 0); const a = mesh(G('parm', () => new THREE.CapsuleGeometry(0.058, 0.15, 4, 8)), inkMat, 0, -0.12, 0); ag.add(a);
    ag.add(mesh(G('phand', () => new THREE.SphereGeometry(0.075, 12, 8)), inkMat, 0, -0.26, 0.01)); ag.rotation.z = s * 0.35; wob.add(ag); arms.push(ag); }
  let accentMat = null;
  const am = (c) => (accentMat = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, emissive: c, emissiveIntensity: 0 }));
  if (kind === 'player') {
    // the player is the store clerk: a big lime work cap, apron and name badge, bright and readable in a crowd
    const m = am(0xB8FF2E); m.userData.base = 0.45;
    const hat = mesh(G('capP', () => new THREE.SphereGeometry(0.235, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), m, 0, 1.0, 0); hat.scale.set(1.06, 1.05, 1.06); wob.add(hat);
    const brim = mesh(G('capBrimP', () => new THREE.CylinderGeometry(0.2, 0.2, 0.035, 18)), m, 0, 1.02, 0.25); brim.scale.set(1.15, 1, 0.95); wob.add(brim);
    wob.add(mesh(G('capBtnP', () => new THREE.SphereGeometry(0.045, 10, 8)), m, 0, 1.25, 0));
    wob.add(mesh(RB(0.36, 0.46, 0.06, 0.025), m, 0, 0.44, 0.205));                  // apron
    for (const s of [-1, 1]) { const st = mesh(RB(0.05, 0.3, 0.04, 0.015), m, s * 0.12, 0.72, 0.17); st.rotation.x = -0.35; wob.add(st); }
    wob.add(mesh(RB(0.11, 0.07, 0.02, 0.01), M(0xffffff, 0.6), 0.07, 0.6, 0.24, false));   // name badge
    wob.add(mesh(RB(0.2, 0.06, 0.02, 0.01), M(C.ink, 0.6), 0, 0.33, 0.24, false));       // apron pocket
  } else if (kind === 'berry') {
    const m = am(C.berry);
    const hb = mesh(G('band', () => new THREE.TorusGeometry(0.212, 0.04, 8, 22)), m, 0, 1.03, 0); hb.rotation.x = Math.PI / 2 - 0.15; wob.add(hb);
    wob.add(mesh(G('bow', () => new THREE.SphereGeometry(0.06, 10, 8)), m, 0.12, 1.16, 0.12));
  } else if (kind === 'sky') {
    const m = am(C.sky);
    const cap = mesh(G('beanie', () => new THREE.SphereGeometry(0.228, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), m, 0, 1.02, 0); cap.scale.y = 0.85; wob.add(cap);
    const brim = mesh(G('brim', () => new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16)), m, 0, 1.03, 0.2); brim.scale.z = 0.8; wob.add(brim);
  } else if (kind === 'sun') {
    const m = am(C.sun);
    wob.add(mesh(G('band', () => new THREE.TorusGeometry(0.212, 0.04, 8, 22)), m, 0, 1.03, 0)).rotation.x = Math.PI / 2;
    const brim = mesh(G('brim', () => new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16)), m, 0, 1.04, 0.22); brim.scale.set(1.2, 1, 0.9); wob.add(brim);
  } else if (kind === 'gran') {
    const m = am(C.pink2);
    wob.add(mesh(G('bun', () => new THREE.SphereGeometry(0.13, 14, 10)), M(0xffffff, 0.7), 0, 1.15, -0.1));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const c = mesh(G('curler', () => new THREE.CylinderGeometry(0.035, 0.035, 0.1, 8)), m, Math.cos(a) * 0.17, 1.08 + (i % 2) * 0.05, Math.sin(a) * 0.17); c.rotation.z = Math.PI / 2; c.rotation.y = -a; wob.add(c); }
  } else if (kind === 'staff') {
    const m = am(C.teal);
    wob.add(mesh(RB(0.34, 0.42, 0.05, 0.02), m, 0, 0.46, 0.2));
    wob.add(mesh(RB(0.3, 0.04, 0.44, 0.02), m, 0, 0.7, 0.02));
  }
  const shadow = new THREE.Mesh(G('blob', () => new THREE.PlaneGeometry(0.9, 0.9)), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.renderOrder = 1;
  const ring = new THREE.Mesh(G('glowRing', () => new THREE.RingGeometry(0.42, 0.58, 28)), new THREE.MeshBasicMaterial({ color: accentMat ? accentMat.color : 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  // seen through shelves: a flat silhouette drawn only where something hides the person
  // drawn after the world and before people (opaque order), so only the world can hide it
  root.traverse(o => { if (o.isMesh) o.renderOrder = 10; });
  const xray = kind === 'player' ? (G('xrayP', () => new THREE.MeshBasicMaterial({ color: C.lime, depthWrite: false, depthFunc: THREE.GreaterDepth })))
    : G('xrayN', () => new THREE.MeshBasicMaterial({ color: 0x6b6878, depthWrite: false, depthFunc: THREE.GreaterDepth }));
  for (const src of [body, head]) { const x = new THREE.Mesh(src.geometry, xray); x.position.copy(src.position); x.scale.copy(src.scale); x.renderOrder = 5; x.castShadow = false; x.userData.xray = true; wob.add(x); }
  // everything worn on the head rides a head group of its own, so the head can lag, nod and look around
  const headG = new THREE.Group(); headG.position.y = 0.9; wob.add(headG);
  for (const c of [...wob.children]) if (c !== headG && c.position.y > 0.86 && !arms.includes(c)) { headG.add(c); c.position.y -= 0.9; }
  let mark = null;
  if (kind === 'player') {   // always-on lime ring and a little pointer so the player stands out in the crowd
    mark = new THREE.Mesh(G('youRing', () => new THREE.RingGeometry(0.42, 0.6, 32)), new THREE.MeshBasicMaterial({ color: 0xB8FF2E, transparent: true, opacity: 0.95, depthWrite: false }));
    mark.rotation.x = -Math.PI / 2; mark.renderOrder = 2;
    const tri = new THREE.Mesh(G('youTri', () => { const g = new THREE.ConeGeometry(0.13, 0.22, 3); g.rotateX(Math.PI); return g; }), new THREE.MeshBasicMaterial({ color: C.lime, depthTest: false, transparent: true }));
    tri.position.y = 1.75; tri.scale.setScalar(1.3); tri.renderOrder = 6; wob.add(tri); root.userData.tri = tri;
  }
  const stars = new THREE.Group(); stars.position.y = 1.42; stars.visible = false;
  for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(starGeo, starMat); const a = i / 3 * Math.PI * 2; st.position.set(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); st.scale.setScalar(1.4); stars.add(st); }
  wob.add(stars);
  return { root, pivot, wob, legs, arms, head, headG, accentMat, shadow, ring, mark, stars };
}

class Actor {
  constructor(kind, x, z, role) {
    this.kind = kind; this.role = role;   // role: player | rival | staff | cashier
    const p = buildPerson(kind); Object.assign(this, p);
    scene.add(this.root, this.shadow, this.ring); if (this.mark) scene.add(this.mark);
    const b = new CANNON.Body({ mass: role === 'cashier' ? 0 : 3, material: matPeople, fixedRotation: true, linearDamping: 0.05,
      collisionFilterGroup: GR.PEOPLE, collisionFilterMask: ALL, allowSleep: false });
    b.addShape(new CANNON.Sphere(0.27), V3(0, -0.23, 0));
    b.addShape(new CANNON.Sphere(0.25), V3(0, 0.2, 0));
    b.addShape(new CANNON.Sphere(0.22), V3(0, 0.5, 0));   // the head
    b.position.set(x, 0.5, z); b.actor = this; this.body = b; world.addBody(b);
    b.addEventListener('collide', (e) => this.onHit(e));
    this.yaw = rand(-3, 3); this.phase = 0; this.down = 0; this.held = null; this.cart = null;
    this.input = { x: 0, z: 0, grab: false, shove: false };
    this.shoveCd = 0; this.lunge = 0; this.pop = 0; this.onSpill = false; this.speed = 0;
    this.path = []; this.goal = null; this.repath = 0; this.task = null; this.stuck = { t: 0, x, z, n: 0 };
    this.wants = []; this.glow = 0; this.lastKnock = -9;
    this.pers = PERS[role === 'player' ? 'player' : role === 'staff' || role === 'cashier' ? 'staff' : kind] || PERS.sun;
    this.daze = 0; this.stagger = 0; this.slapT = 0; this.slapCd = 0; this.grabbing = null; this.grabbedBy = null; this.escape = 0; this.tug = null;
    this.grudge = null; this.flying = 0; this.flyBy = null; this.dragT = 0; this.ctype = this.pers.ctype || null; this.born = now; this.request = null; this.leaving = false;
    actors.push(this);
  }
  spr(key, target, dt, k = 220, d = 16) {
    const st = this._s || (this._s = {}); const o = st[key] || (st[key] = { x: target, v: 0 });
    o.v += ((target - o.x) * k - o.v * d) * dt; o.x += o.v * dt; return o.x;
  }
  pos() { return this.body.position; }
  facing() { return new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  onHit(e) {
    const o = e.body; const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
    // a tumbling body bounces once or twice off the floor and furniture instead of landing dead
    if (this.down > 0 && v > 3 && now - (this.bounceT || 0) > 0.25 && o.mass === 0 && !o.actor) {
      this.bounceT = now; const b = this.body;
      deferred.push(() => { b.velocity.y = Math.min(4.5, Math.max(b.velocity.y, v * 0.38)); puff(b.position, 3, false); sfx('thud', clamp(v / 10, 0.2, 0.7), 1.25); });
      if (o.position.y > 0.2 || Math.abs(e.contact.ni.y) < 0.5) { deferred.push(() => { this.daze += 0.2; popWord('BONK!', b.position, C.sun); if (this === player || this.flyBy === player) hitFeel(0.6); }); }
    }
    if (this.flying > 0 && v > 2.2) {   // a flung shopper is a bowling ball
      if (o.actor && o.actor !== this && o.actor !== this.flyBy && !o.actor.down && o.actor.role !== 'cashier') {
        const d = o.position.vsub(this.body.position); const by = this.flyBy; deferred.push(() => { o.actor.knock(new THREE.Vector3(d.x, 0, d.z).normalize(), 0.8, by); popWord('BONK!', o.position, C.sun); });
      } else if (o.shelf) {
        const s = o.shelf, d = this.body.velocity.clone(); d.y = 0; const sp = d.length();
        if (sp > 2) { d.normalize(); s.hitBy = this.flyBy; s.hitT = now; const top = s.body.quaternion.vmult(V3(0, SH.H - SH.COM - 0.1, 0)); deferred.push(() => { s.body.wakeUp(); s.body.applyImpulse(d.scale(sp * 7 * T.shove_power), top); shakeT = Math.max(shakeT, 0.2); }); popWord('WHAM!', this.body.position, C.berry); }
      } else if (o.cart && v > 3) { deferred.push(() => o.cart.spill(0.7)); }
      this.flying = Math.min(this.flying, 0.15);
    }
    if (this.down || this.role === 'cashier') return;
    if (o.item && o.item.thrownT > 0 && o.item.thrownBy !== this && v > 3) {
      // what it weighs decides what it does: a bag of chips only makes them flinch, a crate bowls them over
      const by = o.item.thrownBy, m = o.item.def.mass; const d = o.velocity.clone(); const dir = new THREE.Vector3(d.x, 0, d.z).normalize();
      if (m < 0.3) deferred.push(() => { if (this.down) return; this.stagger = 0.35; this.daze += 0.3; this.pop = 0.8; this.angry(by); popWord('BOP!', this.body.position, C.sky); });
      else deferred.push(() => this.knock(dir, clamp(0.55 + m * 0.3, 0.6, 1.4), by));
    } else if (o.cart && v > 4.2 && o.cart.holder !== this) {
      const d = o.velocity.clone(); const by = o.cart.ramBy || o.cart.holder; deferred.push(() => this.knock(new THREE.Vector3(d.x, 0, d.z).normalize(), 1, by));
    } else if (o.shelf && o.angularVelocity.length() > 1.6 && v > 1.5) {
      const d = this.body.position.vsub(o.position); deferred.push(() => this.knock(new THREE.Vector3(d.x, 0, d.z).normalize(), 0.7, null));
    }
  }
  knock(dir, power = 1, by = null, force = false) {
    if (this.down || this.role === 'cashier') return;
    // just back on their feet: a short moment nobody can knock them down again, so nobody gets stun-locked
    if (!force && by && this.guard > now) { this.pop = 0.6; this.body.velocity.x += dir.x * 2.5; this.body.velocity.z += dir.z * 2.5; popWord('NOPE!', this.body.position, C.lime); return; }
    if (!isFinite(dir.x) || dir.lengthSq() < 0.01) dir = new THREE.Vector3(rand(-1, 1), 0, rand(-1, 1)).normalize();
    const wt = (this.pers.weight || 1) * (this.held && isHeavy(this.held.def) ? 1.25 : 1); power = power / Math.sqrt(wt);
    if (by === player || this === player) hitFeel(power);
    this.breakHolds();
    if (by && by !== this) this.angry(by);
    this.down = 1.5 + power * 0.3; this.daze = 0; this.stagger = 0; const b = this.body;
    if (power >= 0.95) { this.flying = 0.9; this.flyBy = by; }
    b.fixedRotation = false; b.updateMassProperties();
    b.velocity.set(dir.x * 5 * power + b.velocity.x * 0.3, 4 * power, dir.z * 5 * power + b.velocity.z * 0.3);
    b.angularVelocity.set(dir.z * 9 * power, rand(-4, 4), -dir.x * 9 * power);
    this.dropAll(dir);
    sfx('bonk', 0.8, rand(0.85, 1.2)); puff(b.position, 6, true);
    if (by === player && this.role === 'rival' && !this.fight && game.state === 'play' && now - (game.lastComplaint || 0) > 1.5) { game.lastComplaint = now; game.stats.complaints = (game.stats.complaints || 0) + 1; addScore(-10, b.position, 'COMPLAINT'); }
    if (this === player && game.state === 'play') hintNow(isTouch ? 'Knocked down! Tap any button to get up faster' : 'Knocked down! Press any key to get up faster');
    this.lastKnock = now;
  }
  dropAll(dir) {
    if (this.held) {
      const it = this.held; this.held = null; const p = this.body.position;
      it.release(V3(p.x, 1.3, p.z), V3(dir.x * 2 + rand(-1.5, 1.5), 4, dir.z * 2 + rand(-1.5, 1.5)), 6);
    }
    if (this.cart) { const c = this.cart; this.letGoCart(); c.spill(0.8); }
  }
  getUp() {
    const b = this.body; b.quaternion.set(0, 0, 0, 1); b.angularVelocity.setZero(); b.fixedRotation = true; b.updateMassProperties();
    b.position.y = Math.max(b.position.y, 0.52); b.velocity.set(0, 4, 0); this.pop = 1; this.guard = now + 0.9;
  }
  hold(it) {
    it.attachTo('held'); it.holder = this; this.held = it; scene.attach(it.mesh); it.lastCause = this; it.lastCauseT = now;
    it.hop = { t: 0, from: it.mesh.position.clone() };
  }
  takeCart(c) { this.cart = c; c.holder = this; c.body.wakeUp(); }
  letGoCart() { if (this.cart) { this.cart.holder = null; this.cart = null; } }
  // the throw's launch: light goods fly far and flat, heavy ones go short and lobbed. pow 1 is a quick tap, up to 1.9 fully charged
  throwVel(it, pow = 1) {
    const m = it.def.mass, f = this.facing(), v = this.body.velocity;
    const heavy = isHeavy(it.def);
    const base = heavy ? clamp(7 / Math.sqrt(0.55 + m * 0.75), 3.4, 6) : clamp(9.6 / Math.sqrt(0.55 + m * 0.75), 6, 11);
    const sp = Math.min(14, base * (1 + (pow - 1) * (heavy ? 0.4 : 0.6))), up = heavy ? 4 + (pow - 1) * 1.2 : 3.2 + (pow - 1) * 1.6;
    return { x: f.x * sp + v.x * 0.5, y: up, z: f.z * sp + v.z * 0.5 };
  }
  throwHeld(pow = 1) {
    const it = this.held; if (!it) return; this.held = null;
    const f = this.facing(); const p = this.body.position; const tv = this.throwVel(it, pow);
    const hh = typeHeight(it.def) / 2, rad = it.def.shape === 'box' ? Math.max(it.def.size[0], it.def.size[2]) / 2 : (it.def.r || 0.2);
    const at = blockedAt(p.x + f.x * 0.55, 1.25, p.z + f.z * 0.55, hh, Math.min(rad, 0.3)) ? { x: p.x + f.x * 0.2, z: p.z + f.z * 0.2 } : { x: p.x + f.x * 0.55, z: p.z + f.z * 0.55 };
    it.release(V3(at.x, blockedAt(at.x, 1.25, at.z, hh, 0.1) ? 1.7 : 1.25, at.z), V3(tv.x, tv.y, tv.z), isHeavy(it.def) ? 4 : 10);
    it.thrownBy = this; it.thrownT = 1.2; sfx('whoosh', 0.5 + 0.2 * pow, isHeavy(it.def) ? 0.75 : 1.1);
    this.lunge = 0.06 * pow; this.pop = 0.4 * pow;
    // throwing something heavy pushes you back a step
    if (isHeavy(it.def)) { this.body.velocity.x -= f.x * it.def.mass * 0.9; this.body.velocity.z -= f.z * it.def.mass * 0.9; }
  }
  // set it down a step in front, upright, gently: stacks on whatever is there
  dropHeld() {
    const it = this.held; if (!it) return false;
    const f = this.facing(), p = this.body.position, v = this.body.velocity;
    if (this === player && !it.prop && game.slots[it.type]) {
      const s = placeSpot();
      if (s) {
        this.held = null; const w = slotWorld(s);
        it.release(V3(w.pos.x, w.pos.y + 0.03, w.pos.z), V3(0, 0, 0), 0); it.body.quaternion.copy(w.q); it.body.angularVelocity.setZero(); it.home = s; it.sync();
        sfx('grab', 0.6, 1.4); ring(w.pos, C.lime); this.pop = 0.3; popWord('PLACED!', w.pos, C.lime); return true;
      }
      if (now - (game.wrongT || 0) > 3) {
        const at = { x: p.x + f.x * 0.6, z: p.z + f.z * 0.6 };
        for (const k in game.slots) { if (k === it.type) continue; if ((game.slots[k] || []).some(q => q.shelf && hdist(slotPos(q), at) < 1.0)) { game.wrongT = now; toast(`Wrong shelf: the ${it.def.name} goes where its tag is, in ${placeName(it.type)}`); break; } }
      }
    }
    // boxes set down in the STOCK area line up on the pallets
    if (this === player && (it.def.supply || it.type === 'box') && (inStock(p) || inStock({ x: p.x + f.x * 0.7, z: p.z + f.z * 0.7 }))) {
      const sp = stackSpot(it, { x: p.x + f.x * 0.7, z: p.z + f.z * 0.7 });
      if (sp) {
        this.held = null; it.release(V3(sp.x, sp.y, sp.z), V3(0, 0, 0), 0); it.body.quaternion.set(0, 0, 0, 1); it.body.angularVelocity.setZero(); it.sync();
        sfx('thud', 0.5, 1.0); ring(sp, C.sun); this.pop = 0.4; popWord('STACKED!', sp, C.sun); return true;
      }
    }
    this.held = null;
    const hh = typeHeight(it.def) / 2, rad = it.def.shape === 'box' ? Math.max(it.def.size[0], it.def.size[2]) / 2 : (it.def.r || 0.2);
    const at = freeDropPoint(p, f, [0.72, 0.58], 0.62 + hh, hh, rad);
    it.release(V3(at.x, at.y, at.z), V3(v.x * 0.3, 0, v.z * 0.3), 0);
    it.body.quaternion.setFromEuler(0, this.yaw, 0); it.body.angularVelocity.setZero(); it.sync();
    sfx(isHeavy(it.def) ? 'thud' : 'grab', 0.5, isHeavy(it.def) ? 0.8 : 1.3); this.pop = isHeavy(it.def) ? 0.6 : 0.3;
    return true;
  }
  angry(by) { if (this.role === 'rival' && by && by !== this && by.role !== 'cashier') { this.grudge = { who: by, until: now + 5 + this.pers.aggr * 4 }; this.target = null; this.pauseT = 0; } }
  breakHolds() {
    if (this.grabbing) { const v = this.grabbing; v.grabbedBy = null; this.grabbing = null; }
    if (this.grabbedBy) { this.grabbedBy.grabbing = null; this.grabbedBy = null; }
    if (this.tug) endTug(this.tug, this);
  }
  busy() { return this.down > 0 || this.stagger > 0 || this.grabbedBy || this.tug; }
  // the nearest person in front within reach
  personInFront(reach = 1.2, cone = 0.25, test) {
    const p = this.body.position, f = this.facing(); let best = null, bs = 1e9;
    for (const a of actors) {
      if (a === this || a.down > 0 || a.role === 'cashier' || a === this.grabbing) continue;
      if (test && !test(a)) continue;
      const q = a.body.position; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      if (d > reach || (dx * f.x + dz * f.z) / (d || 1) < cone) continue;
      if (d < bs) { bs = d; best = a; }
    }
    return best;
  }
  grabPerson(v) {
    if (this.held || this.grabbing || v.grabbedBy || v.tug) return false;
    if (v.guard > now && this.role === 'rival') return false;
    this.spin = 0; this.lastYaw = this.yaw;
    v.breakHolds(); v.letGoCart(); this.letGoCart();
    this.grabbing = v; v.grabbedBy = this; v.escape = 0; this.dragT = 0;
    sfx('grab', 0.8, 0.7); popWord('GOTCHA!', v.body.position, C.sky); v.angry(this);
    if (v === player) hintNow(isTouch ? 'Grabbed! Tap buttons to break free' : 'Grabbed! Mash keys to break free');
    return true;
  }
  throwPerson() {
    const v = this.grabbing; if (!v) return; this.grabbing = null; v.grabbedBy = null;
    const f = this.facing(); v.body.position.y = Math.max(v.body.position.y, 0.9);
    // spin them round before letting go and they fly further
    const sp = 1 + Math.min(1, (this.spin || 0) / 7) * 0.6; if (sp > 1.3) popWord('SPIN THROW!', this.body.position, C.sun);
    v.knock(f.clone(), 1.25 * T.shove_power * sp, this, true);
    v.body.velocity.set(f.x * 9 * T.shove_power * sp, 5 + (sp - 1) * 3, f.z * 9 * T.shove_power * sp);
    sfx('whoosh', 0.9); sfx('shove', 0.6, 0.8); popWord('YEET!', v.body.position, C.berry); shakeT = Math.max(shakeT, 0.15);
  }
  // pull what somebody holds away from them: a tug of war
  stealFrom(v) {
    if (this.held || this.tug || v.tug || !v.held || v.down > 0) return false;
    startTug(this, v); return true;
  }
  yankFromCart(c) {
    if (!c.items.length) return false;
    const owner = c.holder;
    let it = this === player ? c.items.find(i => wantedByTask(i)) : c.items.find(i => this.wants.includes(i.type));
    it = it || c.items[c.items.length - 1];
    c.items.splice(c.items.indexOf(it), 1); c.layout();
    scene.attach(it.mesh); it.state = 'free'; it.cart = null;
    if (this.cart && this.cart.items.length < 8) this.cart.addItem(it); else this.hold(it);
    sfx('yoink', 0.9); popWord('YOINK!', c.body.position, C.sky);
    if (owner && owner !== this) { owner.angry(this); if (owner === player) toast(`${PERS[this.kind]?.name || 'Someone'} stole your ${it.def.name}!`); }
    if (this === player) onPlayerGot(it);
    return true;
  }
  stealCart(c) {
    const h = c.holder; if (!h || h === this) return false;
    h.letGoCart(); h.stagger = 0.5; h.angry(this); this.takeCart(c);
    sfx('yoink', 0.8, 0.9); popWord('MY CART!', c.body.position, C.sun);
    if (h === player) toast('Your cart was taken!');
    return true;
  }
  doSlap() {
    if (this.slapCd > 0 || this.busy()) return;
    this.slapCd = 0.42; this.slapT = 0.28; this.lunge = 0.08;
    const f = this.facing(), p = this.body.position;
    if (this.grabbing) { const v = this.grabbing; this.grabbing = null; v.grabbedBy = null; slapHit(this, v); return; }
    const v = this.personInFront(1.3, 0.2);
    if (v) { slapHit(this, v); return; }
    sfx('whoosh', this === player ? 0.6 : 0.25, 1.3);
    // nobody there: swat a cart's goods, loose goods, or rock a shelf
    for (const c of carts) {
      const q = c.body.position; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      if (d < 1.3 && (dx * f.x + dz * f.z) / (d || 1) > 0.2 && c !== this.cart && c.items.length) {
        const n = Math.min(2, c.items.length); const out = c.items.splice(c.items.length - n, n); c.layout();
        for (const it of out) { const wp = new THREE.Vector3(); it.mesh.getWorldPosition(wp); it.release(V3(wp.x, wp.y + 0.2, wp.z), V3(f.x * 4 + rand(-1.5, 1.5), 4, f.z * 4 + rand(-1.5, 1.5)), 8); it.thrownBy = this; it.thrownT = 0.3; }
        sfx('slap', 0.7, 1.1); sfx('clatter', 0.7); popWord('SWAT!', q, C.sun); if (c.holder) c.holder.angry(this); return;
      }
    }
    let hit = false;
    for (const it of items) {
      if (it.state !== 'free') continue; const q = it.body.position; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      if (d < 1.0 && q.y < 1.8 && (dx * f.x + dz * f.z) / (d || 1) > 0.3) { it.body.wakeUp(); it.body.applyImpulse(V3(f.x * 3 * it.def.mass, 1.5 * it.def.mass, f.z * 3 * it.def.mass)); it.thrownBy = this; it.thrownT = 0.3; hit = true; }
    }
    for (const s of shelves) {
      const l = s.toLocal({ x: p.x + f.x * 0.5, y: s.body.position.y, z: p.z + f.z * 0.5 });
      if (Math.abs(l.x) < SH.L / 2 + 0.3 && Math.abs(l.z) < SH.D / 2 + 0.45) { s.hitBy = this; s.hitT = now; s.body.wakeUp(); s.body.applyImpulse(V3(f.x * 22, 0, f.z * 22), s.body.quaternion.vmult(V3(0, SH.H - SH.COM - 0.1, 0))); hit = true; }
    }
    if (hit) sfx('slap', 0.5, 0.9);
  }
  // what GRAB would do now
  grabTarget(filter) {
    if (this.held) return { kind: 'throw' };
    if (this.grabbing) return { kind: 'throwP' };
    const p = this.body.position, f = this.facing();
    let best = null, bs = 1e9;
    for (const it of items) {
      if (it.state !== 'free') continue;
      if (filter && !filter(it)) continue;
      const q = it.body.position; const dx = q.x - p.x, dz = q.z - p.z; const d = Math.hypot(dx, dz);
      if (d > 1.15 || q.y > 1.75) continue;
      const s = d - 0.35 * ((dx * f.x + dz * f.z) / (d || 1));
      if (s < bs) { bs = s; best = it; }
    }
    if (filter) return best ? { kind: 'item', it: best } : null;
    // somebody in reach holding something: steal it (a list item beats a loose filler)
    const holder = this.personInFront(1.3, 0.1, a => a.held && !a.tug);
    const wanted = (it) => this === player ? wantedByTask(it) : this.wants.includes(it.type);
    const bestWanted = best && wanted(best);
    if (holder && (!best || (wanted(holder.held) && !bestWanted))) return { kind: 'steal', v: holder };
    if (best) return { kind: 'item', it: best };
    // somebody else's cart with goods in it: yank one out
    for (const c of carts) {
      if (c === this.cart || !c.holder || !c.items.length) continue;
      const q = c.body.position; if (Math.hypot(q.x - p.x, q.z - p.z) < 1.15) return { kind: 'yank', c };
    }
    if (holder) return { kind: 'steal', v: holder };
    if (this.cart) return { kind: 'letgo' };
    for (const c of carts) {
      if (!c.upright() || c.holder === this) continue;
      const h = c.handlePos(); if (Math.hypot(h.x - p.x, h.z - p.z) < 1.0) return c.holder ? { kind: 'takecart', c } : { kind: 'cart', c };
    }
    const v = this.personInFront(1.1, 0.2);
    if (v) return { kind: 'person', v };
    return null;
  }
  doGrab(filter) {
    const t = this.grabTarget(filter); if (!t) return false;
    if (t.kind === 'throw') this.throwHeld();
    else if (t.kind === 'throwP') this.throwPerson();
    else if (t.kind === 'steal') this.stealFrom(t.v);
    else if (t.kind === 'yank') this.yankFromCart(t.c);
    else if (t.kind === 'takecart') this.stealCart(t.c);
    else if (t.kind === 'person') this.grabPerson(t.v);
    else if (t.kind === 'letgo') this.letGoCart();
    else if (t.kind === 'cart') { this.takeCart(t.c); sfx('grab', 0.5, 0.8); }
    else if (t.kind === 'item') {
      const it = t.it; ring(it.body.position, it.def.color ?? C.sun);
      if (this.cart && this.cart.items.length < 8 && !isHeavy(it.def) && !it.def.mop) this.cart.addItem(it); else if (!this.held) this.hold(it); else return false;
      if (isHeavy(it.def)) { this.pop = 0.7; if (this === player) popWord('HNNGH!', this.body.position, C.sun); }
      if (this === player) { sfx('grab', 0.8, rand(0.95, 1.1)); onPlayerGot(it); } else sfx('grab', 0.35, 0.8);
    }
    return true;
  }
  doShove() {
    if (this.shoveCd > 0 || this.busy()) return; this.shoveCd = 0.7; this.lunge = 0.18; this.shoveT = 0.32;
    const f = this.facing(); const p = this.body.position; const P = T.shove_power;
    if (this.grabbing) { const v = this.grabbing; this.grabbing = null; v.grabbedBy = null; v.knock(f.clone(), 1 * P, this); popWord('SHOVE!', v.body.position, C.berry); return; }
    sfx('shove', this === player ? 0.8 : 0.35, rand(0.9, 1.15));
    if (this.cart) {   // ram: send the cart flying
      const c = this.cart; this.letGoCart(); c.body.wakeUp();
      c.body.velocity.set(f.x * 11 * P + this.body.velocity.x, 0.5, f.z * 11 * P + this.body.velocity.z); c.ramT = 1.2; c.ramBy = this; return;
    }
    for (const a of actors) {
      if (a === this || a.down || a.role === 'cashier') continue;
      const q = a.body.position; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      if (d < 1.35 && (dx * f.x + dz * f.z) / (d || 1) > 0.2) {
        const dir = new THREE.Vector3(dx, 0, dz).normalize();
        // both shoving each other at once: a clash, and you both bounce back
        const af = a.facing(); if ((a.shoveT > 0.05 || a.slapT > 0.05) && af.x * -dir.x + af.z * -dir.z > 0.5) {
          for (const [x, s] of [[a, 1], [this, -1]]) { x.stagger = 0.35; x.body.velocity.set(dir.x * 5 * s, 1.2, dir.z * 5 * s); x.pop = 0.8; }
          popWord('CLASH!', { x: (p.x + q.x) / 2, y: 0.5, z: (p.z + q.z) / 2 }, C.sun); puff({ x: (p.x + q.x) / 2, y: 1.1, z: (p.z + q.z) / 2 }, 6, true); sfx('slap', 0.8, 0.7); if (a === player || this === player) hitFeel(0.7); continue;
        }
        // a running shove hits harder, and from behind they never see it coming
        const run = Math.min(1, Math.hypot(this.body.velocity.x, this.body.velocity.z) / 4), back = af.x * dir.x + af.z * dir.z > 0.4 ? 1 : 0;
        const k = P * (1 + run * 0.45 + back * 0.3);
        // a barge: somebody carrying something, or already off balance, goes over; otherwise they stumble
        if (a.held || a.cart || a.daze > 0.4 || a.tug || a.grabbing || k > 1.55) a.knock(dir, 1 * k, this);
        else { a.stagger = 0.6; a.daze += 0.55; a.body.velocity.set(dir.x * 6 * k / Math.sqrt(a.pers.weight || 1), 1.5, dir.z * 6 * k / Math.sqrt(a.pers.weight || 1)); a.angry(this); popWord(back ? 'HEY!' : 'OOF!', q, C.sky); sfx('bonk', 0.5, 1.3); if (a === player || this === player) hitFeel(0.45); }
      }
    }
    for (const it of items) {
      if (it.state !== 'free') continue;
      const q = it.body.position; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      if (d < 1.3 && (dx * f.x + dz * f.z) / (d || 1) > 0.1) { it.body.wakeUp(); it.body.applyImpulse(V3(f.x * 4 * P * it.def.mass, 2 * it.def.mass, f.z * 4 * P * it.def.mass)); it.thrownBy = this; it.thrownT = 0.4; }
    }
    for (const c of carts) {
      if (c === this.cart) continue;
      const q = c.body.position; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      if (d < 1.5 && (dx * f.x + dz * f.z) / (d || 1) > 0.1) {
        if (c.holder) { const h = c.holder; h.letGoCart(); }
        c.body.wakeUp(); c.body.applyImpulse(V3(f.x * 45 * P, 4, f.z * 45 * P)); c.ramT = 0.8; c.ramBy = this; c.spill(0.8);
      }
    }
    for (const s of shelves) {
      const l = s.toLocal({ x: p.x + f.x * 0.5, y: s.body.position.y, z: p.z + f.z * 0.5 });
      if (Math.abs(l.x) < SH.L / 2 + 0.4 && Math.abs(l.z) < SH.D / 2 + 0.55) {
        s.hitBy = this; s.hitT = now; s.body.wakeUp();
        const top = s.body.quaternion.vmult(V3(clamp(l.x, -SH.L / 2, SH.L / 2), SH.H - SH.COM - 0.1, 0));
        s.body.applyImpulse(V3(f.x * 62 * P, 0, f.z * 62 * P), top);
        shakeT = Math.max(shakeT, 0.15);
      }
    }
  }
  update(dt) {
    const b = this.body;
    if (this.role === 'cashier') { this.root.position.copy(b.position); this.wob.position.y = Math.sin(now * 2 + b.position.z) * 0.015; this.syncVis(dt, 0); return; }
    this.shoveT = Math.max(0, (this.shoveT || 0) - dt); this.cheerT = Math.max(0, (this.cheerT || 0) - dt); this.shoveCd = Math.max(0, this.shoveCd - dt); this.slapCd = Math.max(0, this.slapCd - dt); this.slapT = Math.max(0, this.slapT - dt);
    this.daze = Math.max(0, this.daze - dt * 0.3); this.flying = Math.max(0, this.flying - dt);
    if (b.position.y < -3) { b.position.set(0, 1, 9); b.velocity.setZero(); }
    if (this.down > 0) {
      this.down -= dt;
      if (this.down <= 0) { this.getUp(); this.cheerT = 0.35; if (this === player) popWord('UP!', b.position, C.lime); }
    } else if (this.grabbedBy) {
      // held by somebody: dragged along, wriggling free
      this.escape += dt * this.pers.escape * 0.32 * (this.fight && this.grabbedBy === player ? 0.3 : 1);   // a brawler you hold is too winded to wriggle free fast
      this.wob.rotation.y = Math.sin(now * 25) * 0.4;
      if (this.escape >= 1) { const g = this.grabbedBy; g.grabbing = null; this.grabbedBy = null; g.stagger = 0.4; popWord('BREAK FREE!', b.position, C.lime); sfx('shove', 0.6, 1.2); }
    } else if (this.tug) {
      this.wob.rotation.y = Math.sin(now * 20) * 0.25;
    } else if (this.stagger > 0) {
      this.stagger -= dt; this.wob.rotation.y = Math.sin(now * 22) * 0.5;
      const k = Math.min(1, 3 * dt); b.velocity.x *= 1 - k; b.velocity.z *= 1 - k;
      if (this.stagger <= 0) this.wob.rotation.y = 0;
    } else {
      // spill check
      this.onSpill = false;
      if (!(this === player && this.held && this.held.def.mop))   // a clerk with a mop in hand minds their step
        for (const s of spills) if (Math.hypot(s.x - b.position.x, s.z - b.position.z) < s.r * 0.85) { this.onSpill = true; break; }
      let ix = this.input.x, iz = this.input.z; const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
      let sp = (this.role === 'player' ? T.player_speed : T.rival_speed * this.pers.speed);
      const load = this.held ? this.held.def.mass : 0;
      if (this.cart) sp *= 0.88; if (load) sp *= 1 / (1 + load * 0.13); if (this.grabbing) sp *= 0.7;
      if (this === player && game.charge) sp *= 0.55;   // winding up a throw: plant your feet
      if (this.wob.rotation.y && !this.grabbedBy) this.wob.rotation.y = 0;
      let tx = ix * sp, tz = iz * sp;
      if (this.lunge > 0) { this.lunge -= dt; const f = this.facing(); tx = f.x * 9; tz = f.z * 9; }
      const acc = this.onSpill ? 1.3 : 16 / (1 + load * 0.28);
      const k = Math.min(1, acc * dt);
      b.velocity.x += (tx - b.velocity.x) * k; b.velocity.z += (tz - b.velocity.z) * k;
      const faceing = this.faceUntil > now;
      if (il > 0.12 || faceing) this.yaw = angLerp(this.yaw, faceing ? this.faceT : Math.atan2(ix, iz), Math.min(1, 14 / (1 + load * 0.35) * dt));
      this.accel = Math.hypot(tx - b.velocity.x, tz - b.velocity.z);
      const hs = Math.hypot(b.velocity.x, b.velocity.z);
      if (this.onSpill && hs > 2.6 && Math.random() < dt * 2.2) {
        sfx('slip', 0.8, rand(0.9, 1.1)); this.knock(new THREE.Vector3(b.velocity.x, 0, b.velocity.z).normalize(), 0.6, null);
        if (this === player) toast('Whoops! Slippery floor');
        else if (this.role === 'rival' && game.state === 'play') { addScore(-5, b.position, 'SLIPPED'); }
      }
      if (this.input.grab) this.doGrab(this.grabFilter);
      if (this.input.throwPow) this.throwHeld(this.input.throwPow);
      if (this.input.drop) this.dropHeld();
      if (this.input.shove) this.doShove();
      if (this.input.slap) this.doSlap();
    }
    this.input.grab = this.input.shove = this.input.slap = this.input.drop = false; this.input.throwPow = 0;
    // dragging somebody: they follow a step in front
    if (this.grabbing) {
      const v = this.grabbing, vb = v.body, f = this.facing();
      let dyw = this.yaw - (this.lastYaw ?? this.yaw); while (dyw > Math.PI) dyw -= 2 * Math.PI; while (dyw < -Math.PI) dyw += 2 * Math.PI; this.lastYaw = this.yaw;
      this.spin = Math.max(0, (this.spin || 0) * (1 - dt * 0.6) + Math.abs(dyw));
      if (this.down > 0) { v.grabbedBy = null; this.grabbing = null; }
      else {
        const tx = b.position.x + f.x * 0.72, tz = b.position.z + f.z * 0.72;
        vb.velocity.x = clamp((tx - vb.position.x) * 12, -10, 10); vb.velocity.z = clamp((tz - vb.position.z) * 12, -10, 10);
        v.yaw = this.yaw + Math.PI;
        if (Math.hypot(tx - vb.position.x, tz - vb.position.z) > 1.6) { v.grabbedBy = null; this.grabbing = null; }
      }
    }
    // cart following
    if (this.cart) {
      const c = this.cart, cb = c.body;
      if (!c.upright() || this.down) this.letGoCart();
      else {
        const f = this.facing(); const p = b.position;
        const tx = p.x + f.x * 1.0, tz = p.z + f.z * 1.0;
        const dx = tx - cb.position.x, dz = tz - cb.position.z;
        if (Math.hypot(dx, dz) > 1.5) this.letGoCart();
        else {
          cb.wakeUp();
          cb.velocity.x = clamp(dx * 14, -12, 12); cb.velocity.z = clamp(dz * 14, -12, 12);
          let dy = this.yaw - c.yaw(); while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
          cb.angularVelocity.y = dy * 12;
        }
      }
    }
    this.syncVis(dt, Math.hypot(b.velocity.x, b.velocity.z));
  }
  syncVis(dt, hs) {
    const b = this.body;
    this.speed = hs;
    this.root.position.copy(b.position);
    const qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    if (this.down > 0) this.root.quaternion.copy(b.quaternion).multiply(qy);
    else this.root.quaternion.copy(qy);
    this.phase += hs * dt / 0.45 * Math.PI;
    // poses are targets; springs carry every limb there, so motion overshoots and settles like a soft toy
    const run = Math.min(1, hs / 2), sw0 = Math.sin(this.phase) * run;
    const legT = [0, 0], armT = [[-0.0, 0.35], [-0.0, 0.35]];
    let headX = 0, headY = 0, lift = Math.abs(Math.sin(this.phase)) * run * 0.06;
    if (this.down > 0) {   // floppy: limbs flail at first, then go limp
      if (!this._flop || now > this._flop.t) this._flop = { t: now + 0.22, a: [rand(-2, 1), rand(-2, 1), rand(-1.4, 1.4), rand(-1.4, 1.4)] };
      const k = clamp(this.down / 1.2, 0.25, 1), f = this._flop.a;
      legT[0] = f[2] * k; legT[1] = f[3] * k; armT[0] = [f[0] * k, 1.4 + k * 0.6]; armT[1] = [f[1] * k, 1.4 + k * 0.6]; lift = 0;
    } else if (this.grabbedBy) {   // kicking and flailing in somebody's grip
      legT[0] = Math.sin(now * 26) * 0.9; legT[1] = -legT[0]; armT[0] = [Math.sin(now * 24) * 1.3, 1.3]; armT[1] = [Math.sin(now * 24 + 2) * 1.3, 1.3]; lift = 0.08;
    } else {
      legT[0] = sw0 * 0.85; legT[1] = -sw0 * 0.85;
      if (this.onSpill && hs > 1) { armT[0] = [Math.sin(now * 14) * 0.6, 1.9]; armT[1] = [Math.sin(now * 14 + 2) * 0.6, 1.9]; }
      else { armT[0] = [-sw0 * 0.75, 0.3]; armT[1] = [sw0 * 0.75, 0.3]; }
      if (this.stagger > 0) { armT[0] = [Math.sin(now * 20) * 1.5, 1.6]; armT[1] = [Math.sin(now * 20 + 3) * 1.5, 1.6]; }
    }
    // what the hands are doing overrides the walk
    for (let i = 0; i < 2; i++) {
      if (this.down > 0 || this.grabbedBy) break;
      if (this.shoveT > 0) { const k = 1 - this.shoveT / 0.32; armT[i] = [-1.55 - Math.sin(k * Math.PI) * 0.2, 0.12]; }
      else if (this.slapT > 0 && i === 1) { const k = 1 - this.slapT / 0.28; armT[i] = k < 0.35 ? [-1.3, 2.6] : [-1.5, -0.5]; }
      else if (this.grabbing || this.tug) armT[i] = [-1.45 + Math.sin(now * 20 + i) * 0.15, 0.1];
      else if (this.held && isHeavy(this.held.def)) armT[i] = [-1.35 + Math.sin(this.phase) * 0.08, 0.45];
      else if (this.held && this.held.def.mop) armT[i] = [-1.0 + (i ? 0.25 : -0.1), 0.15];
      else if (this.held && this === player && game.charge) armT[i] = [i ? -2.9 - this.chargeK * 0.3 : -0.6, 0.3];
      else if (this.held) armT[i] = [0, 2.7];
      else if (this.cart) armT[i] = [-1.3, 0.15];
      else if (this.cheerT > 0) armT[i] = [-2.9 + Math.sin(now * 18 + i * 3) * 0.25, 0.5];
    }
    const sk = this.down > 0 ? 90 : 260, sd = this.down > 0 ? 7 : 17;
    for (let i = 0; i < 2; i++) {
      const sg = i ? 1 : -1;
      this.legs[i].rotation.x = this.spr('l' + i, legT[i], dt, sk, sd);
      this.arms[i].rotation.set(this.spr('ax' + i, armT[i][0], dt, sk, sd), 0, sg * this.spr('az' + i, armT[i][1], dt, sk, sd));
    }
    this.wob.position.y = this.spr('lift', lift + (this.cheerT > 0 ? Math.abs(Math.sin(now * 14)) * 0.22 : 0), dt, 300, 18);
    this.wob.rotation.z = Math.sin(this.phase) * run * 0.09;
    if (this.stars) { const on = this.down > 0 || this.stagger > 0 || this.daze > 0.45; this.stars.visible = on; if (on) this.stars.rotation.y = now * 6; }
    let twist = 0;
    if (this.slapT > 0) { const k = 1 - this.slapT / 0.28; twist = k < 0.35 ? 0.45 : -0.55; }
    if (!this.grabbedBy && !(this.stagger > 0) && !this.tug && !this.mopping) this.wob.rotation.y = this.spr('tw', twist, dt, 220, 14);
    let leanT;
    if (this.tug || this.grabbing) leanT = -0.25; else if (this.grabbedBy) leanT = 0.2;
    else if (this.down > 0) leanT = 0;
    else {
      // lean into a run, lean back under a heavy load, rock back when winding up a throw, throw the weight into a shove
      const heavy = this.held && isHeavy(this.held.def);
      leanT = Math.min(1, hs / 4) * 0.16 + Math.min(0.12, (this.accel || 0) * 0.02);
      if (heavy) leanT = -0.14 + Math.sin(this.phase * 0.5) * 0.04;
      if (this === player && game.charge && this.held) leanT = 0.22 * this.chargeK;
      if (this.shoveT > 0) leanT = 0.42;
      if (this.stagger > 0) leanT = -0.2 + Math.sin(now * 9) * 0.15;
      if (heavy) this.wob.rotation.z = Math.sin(this.phase) * Math.min(1, hs / 1.5) * 0.2;
    }
    this.wob.rotation.x = this.spr('lean', leanT, dt, 200, 15);
    // the head lags behind the body, nods with each step and looks around while standing
    if (this.down <= 0 && hs < 0.3 && !this.grabbing && !this.tug && !this.grabbedBy) { this.lookT = (this.lookT || 0) - dt; if (this.lookT <= 0) { this.lookT = rand(1.2, 3.2); this.lookY = Math.random() < 0.5 ? 0 : rand(-0.7, 0.7); } headY = this.lookY || 0; }
    headX = -this.wob.rotation.x * 0.5 + Math.abs(Math.sin(this.phase)) * run * 0.08 + (this.down > 0 ? Math.sin(now * 13) * 0.4 : 0);
    this.headG.rotation.set(this.spr('hx', headX, dt, 160, 10), this.spr('hy', headY, dt, 90, 12), this.spr('hz', -this.wob.rotation.z * 1.4, dt, 160, 9));
    // breathing while idle
    const br = hs < 0.3 && this.down <= 0 ? Math.sin(now * 2.6 + this.body.id) * 0.018 : 0;
    if (this.pop > 0) { this.pop = Math.max(0, this.pop - dt * 3); const s = 1 + Math.sin(this.pop * Math.PI) * 0.18; this.wob.scale.set(1 / s, s, 1 / s); } else this.wob.scale.set(1 - br * 0.5, 1 + br, 1 - br * 0.5);
    this.shadow.position.set(b.position.x, 0.013, b.position.z);
    const sh = clamp(1 - (b.position.y - 0.5) * 0.4, 0.4, 1); this.shadow.scale.setScalar(sh);
    this.ring.position.set(b.position.x, 0.016, b.position.z);
    if (this.mark) { this.mark.position.set(b.position.x, 0.018, b.position.z); const t = this.root.userData.tri; if (t) { t.position.y = 1.75 + Math.abs(Math.sin(now * 4)) * 0.1; t.rotation.y = now * 2; } }
    this.glow += ((this.glowOn ? 1 : 0) - this.glow) * Math.min(1, dt * 5);
    this.ring.material.opacity = this.glow * (0.45 + Math.sin(now * 8) * 0.2);
    if (this.accentMat) this.accentMat.emissiveIntensity = (this.accentMat.userData.base || 0) + this.glow * (0.5 + Math.sin(now * 8) * 0.25);
    if (this.held) {
      const it = this.held; const f = this.facing(); const heavy = isHeavy(it.def);
      const fw = heavy ? 0.42 : 0.05, dy = heavy ? 0.25 + Math.abs(Math.sin(this.phase)) * Math.min(1, hs / 2) * 0.05 : 0.5 + 0.38 + typeHeight(it.def) / 2;
      const target = new THREE.Vector3(b.position.x + f.x * fw, b.position.y + dy, b.position.z + f.z * fw);
      if (this === player && game.charge && !heavy) target.addScaledVector(f, -0.3 * this.chargeK).y += 0.1 * this.chargeK;
      if (this.down > 0) target.y = b.position.y + 0.3;
      if (it.def.mop && this.down <= 0) {   // the mop: head on the floor in front, swishing side to side as you go
        const sw = Math.sin(now * 11) * (0.06 + Math.min(1, hs / 2) * 0.16), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
        target.set(b.position.x + f.x * 0.45 + rx * sw, 0.5, b.position.z + f.z * 0.45 + rz * sw);
        it.mesh.position.lerp(target, it.hop && it.hop.t < 1 ? 0.3 : 1); if (it.hop) it.hop.t = Math.min(1, it.hop.t + dt * 4.5);
        it.mesh.rotation.set(-0.9, this.yaw + Math.PI + sw * 1.2, 0, 'YXZ');
        return;
      }
      if (it.hop && it.hop.t < 1) { it.hop.t = Math.min(1, it.hop.t + dt * 4.5); const t = it.hop.t; it.mesh.position.lerpVectors(it.hop.from, target, t); it.mesh.position.y += Math.sin(t * Math.PI) * 0.5; }
      else it.mesh.position.copy(target);
      it.mesh.rotation.set(0, this.yaw, 0, 'XYZ');
    }
  }
}

// ------------------------------------------------------------------ combat helpers
function slapHit(a, v) {
  const p = a.body.position, q = v.body.position; const dir = new THREE.Vector3(q.x - p.x, 0, q.z - p.z).normalize();
  const pow = a.pers.slap;
  sfx('slap', a === player || v === player ? 1 : 0.45, rand(0.9, 1.15)); popWord(pick(['SLAP!', 'SMACK!', 'WHAP!']), q, C.berry);
  v.angry(a);
  if (v.grabbing) { const g = v.grabbing; v.grabbing = null; g.grabbedBy = null; }
  if (v.tug) endTug(v.tug, v);
  // the slap knocks whatever they hold out of their hands
  if (v.held) {
    const it = v.held; v.held = null; it.release(V3(q.x + dir.x * 0.3, 1.35, q.z + dir.z * 0.3), V3(dir.x * 3 + rand(-1.5, 1.5), 4.5, dir.z * 3 + rand(-1.5, 1.5)), 9);
    it.thrownBy = a; it.thrownT = 0.2;
    if (v === player) toast(`Your ${it.def.name} got knocked loose!`);
  }
  if (v.guard > now) { v.pop = 0.6; popWord('NOPE!', q, C.lime); return; }
  // three quick slaps from the same hand: the last one sends them over
  if (v.comboBy === a && now - v.comboT < 1.3) v.comboN++; else { v.comboBy = a; v.comboN = 1; }
  v.comboT = now;
  if (a === player || v === player) hitFeel(0.4);
  v.daze += 0.36 * pow;
  if (v.comboN >= 3) { v.comboN = 0; popWord('COMBO!', { x: q.x, y: 0.8, z: q.z }, C.sun); v.knock(dir, 1.05, a); return; }
  if (v.daze >= 1) { v.knock(dir, 0.9, a); return; }
  v.stagger = 0.45; v.body.velocity.set(dir.x * 3.5 * pow, 1.2, dir.z * 3.5 * pow); v.pop = 1;
  puff({ x: q.x, y: 1.2, z: q.z }, 3, true);
}
function startTug(a, b) {
  const t = { a, b, it: b.held, p: 0.5, t: 0 }; a.tug = b.tug = t; tugs.push(t);
  b.letGoCart(); a.letGoCart();
  sfx('struggle', 0.8); popWord('TUG!', b.body.position, C.sun); b.angry(a);
  if (a === player || b === player) hintNow(isTouch ? 'Tug of war! Tap GRAB fast!' : 'Tug of war! Mash J or Space!');
}
function endTug(t, loser) {
  const i = tugs.indexOf(t); if (i < 0) return; tugs.splice(i, 1);
  const { a, b, it } = t; a.tug = b.tug = null; if (a === player || b === player) game.mashGrace = now + 0.7;
  if (!loser) loser = t.p >= 0.5 ? b : a;
  const winner = loser === a ? b : a;
  if (it.state === 'held' && it.holder === b && winner === a) {   // the item changes hands
    b.held = null; it.holder = a; a.held = it; it.hop = { t: 0, from: it.mesh.position.clone() };
    if (a.cart && a.cart.items.length < 8) { a.held = null; it.holder = null; a.cart.addItem(it); }
    if (a === player) { sfx('yoink', 1); popWord('YOINK!', a.body.position, C.lime); onPlayerGot(it); }
    else if (b === player) { toast(`${a.pers.name} stole your ${it.def.name}!`); sfx('yoink', 0.8, 0.8); }
    else popWord('YOINK!', a.body.position, C.sky);
  } else if (winner === b && b === player) { popWord('MINE!', b.body.position, C.lime); sfx('grab', 0.8); }
  // the loser lands on their bottom
  if (loser.down <= 0) { const d = loser.body.position.vsub(winner.body.position); loser.knock(new THREE.Vector3(d.x, 0, d.z).normalize(), 0.55, null); }
}
function updateTugs(dt) {
  for (const t of [...tugs]) {
    const { a, b } = t; t.t += dt;
    if (a.down > 0 || b.down > 0 || !b.held || b.held !== t.it) { endTug(t, a.down > 0 ? a : b); continue; }
    if (a !== player) t.p += a.pers.grip * dt * rand(0.2, 0.9);
    if (b !== player) t.p -= b.pers.grip * dt * rand(0.2, 0.9);
    if (t.p >= 1 || t.p <= 0 || t.t > 3.6) { endTug(t, t.p >= 0.5 ? b : a); continue; }
    // the two stand nose to nose and heave
    const pa = a.body.position, pb = b.body.position; const mx = (pa.x + pb.x) / 2, mz = (pa.z + pb.z) / 2;
    let dx = pb.x - pa.x, dz = pb.z - pa.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const sway = Math.sin(now * 13) * 0.08 + (t.p - 0.5) * 0.5;
    for (const [x, sg] of [[a, -1], [b, 1]]) { const tx = mx + dx * (sg * 0.45 + sway), tz = mz + dz * (sg * 0.45 + sway); x.body.velocity.x = (tx - x.body.position.x) * 10; x.body.velocity.z = (tz - x.body.position.z) * 10; }
    a.yaw = Math.atan2(dx, dz); b.yaw = Math.atan2(-dx, -dz);
    if (Math.random() < dt * 6) puff({ x: mx, y: 1.1, z: mz }, 1, false);
  }
}
// a hit you are part of lands with weight: a few frames of freeze, a shake and a tiny punch-in
let hitStop = 0;
function hitFeel(k) {
  if (game.state !== 'play') return;
  hitStop = Math.max(hitStop, clamp(0.03 + k * 0.05, 0.03, 0.1)); shakeT = Math.max(shakeT, clamp(k * 0.22, 0.06, 0.3)); punch = Math.max(punch, clamp(k, 0.3, 1));
}
// comic word that pops over the action
function popWord(text, pos, col) {
  if (game.state !== 'play') return;
  const sp = toScreen({ x: pos.x, y: (pos.y || 0) + 1.9, z: pos.z }); if (!sp.on) return;
  const el = document.createElement('div'); el.className = 'pow'; el.textContent = text;
  el.style.left = sp.x + 'px'; el.style.top = (sp.y - 14) + 'px'; el.style.background = hex(col); el.style.setProperty('--r', rand(-14, 14).toFixed(0) + 'deg');
  hud.appendChild(el); setTimeout(() => el.remove(), 650);
  while (hud.querySelectorAll('.pow').length > 3) hud.querySelector('.pow').remove();
}

// ------------------------------------------------------------------ effects
const fx = [];
const confettiGeo = new THREE.PlaneGeometry(0.09, 0.06);
const starGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.05 : 0.12, a = i / 10 * Math.PI * 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ShapeGeometry(s); })();
const confMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
const starMat = new THREE.MeshBasicMaterial({ color: C.sun, side: THREE.DoubleSide });
function puff(p, n = 6, stars = false) {
  if (fx.length > 140) return;
  for (let i = 0; i < n; i++) {
    const s = stars && i < 3; const m = new THREE.Mesh(s ? starGeo : confettiGeo, s ? starMat : confMat);
    m.position.set(p.x, Math.max(0.1, p.y), p.z); m.rotation.set(rand(0, 6), rand(0, 6), 0);
    scene.add(m); fx.push({ m, v: new THREE.Vector3(rand(-2.5, 2.5), rand(2, 5), rand(-2.5, 2.5)), life: rand(0.5, 0.9), spin: rand(-12, 12), kind: 'p' });
  }
}
function ring(p, col) {
  const m = new THREE.Mesh(G('fxring', () => new THREE.RingGeometry(0.3, 0.42, 32)), new THREE.MeshBasicMaterial({ color: col, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.position.set(p.x, Math.max(0.05, p.y), p.z); m.rotation.x = -Math.PI / 2; scene.add(m);
  fx.push({ m, life: 0.5, max: 0.5, kind: 'r' });
}
function updateFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.life -= dt;
    if (f.kind === 'p') { f.v.y -= 14 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += f.spin * dt; f.m.rotation.y += f.spin * dt * 0.7; if (f.m.position.y < 0.03) { f.m.position.y = 0.03; f.v.multiplyScalar(0.5); } }
    else { const t = 1 - f.life / f.max; f.m.scale.setScalar(1 + t * 3); f.m.material.opacity = 1 - t; }
    if (f.life <= 0) { scene.remove(f.m); if (f.kind === 'r') f.m.material.dispose(); fx.splice(i, 1); }
  }
}
const splatGeo = new THREE.PlaneGeometry(1, 1);
function addSpill(type, x, z, r, by = null, name = null) {
  const tex = (SPLATS[type] || SPLATS.jam)[0];
  const m = new THREE.Mesh(splatGeo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.25, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = rand(0, 6.28); m.position.set(x, 0.008 + spills.length * 0.0004, z); m.scale.setScalar(0.01); m.renderOrder = 0; m.receiveShadow = true;
  scene.add(m);
  const s = { x, z, r, m, grow: 0, mop: 0, type, by, name };
  spills.push(s);
  if (spills.length > 12) removeSpill(spills[0]);
  return s;
}
function removeSpill(s) { s.gone = true; scene.remove(s.m); s.m.material.dispose(); const i = spills.indexOf(s); if (i >= 0) spills.splice(i, 1); }

// markers
const lastTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: TAG_LAST, depthTest: false, transparent: true }));
lastTag.renderOrder = 10; lastTag.visible = false; scene.add(lastTag);
const findTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: TAG_FIND, depthTest: false, transparent: true }));
findTag.renderOrder = 10; findTag.visible = false; scene.add(findTag);

// ------------------------------------------------------------------ sound
const AC = window.AudioContext || window.webkitAudioContext;
const actx = AC ? new AC() : null;
const master = actx ? actx.createGain() : null;
const sfxBus = actx ? actx.createGain() : null, musicBus = actx ? actx.createGain() : null;
if (actx) { sfxBus.connect(master); musicBus.connect(master); master.connect(actx.destination); sfxBus.gain.value = 0.9; musicBus.gain.value = 0.22; }
let soundOn = mb?.sound ? mb.sound.on : (localStorage.getItem('lastone_sound') !== '0');
function applySound() { if (master) master.gain.value = soundOn ? 1 : 0; drawSndBtn(); }
mb?.sound?.onchange?.((on) => { soundOn = on; applySound(); });
const buffers = {};
const SND = ['bgm', 'thud', 'clatter', 'splat', 'grab', 'shove', 'crash', 'stamp', 'register', 'alert', 'coin', 'bonk', 'slip', 'beep', 'slap', 'yoink', 'struggle', 'whoosh'];
async function loadSounds() {
  if (!actx) return;
  let manifest = {}; try { manifest = await (await fetch('snd/manifest.json')).json(); } catch (e) { return; }
  await Promise.all(SND.map(async (k) => { if (!manifest[k]) return; try { const ab = await (await fetch('snd/' + manifest[k])).arrayBuffer(); buffers[k] = await actx.decodeAudioData(ab); } catch (e) {} }));
  if (bgmWanted) startBgm();
}
loadSounds();
const voices = {};
function sfx(name, vol = 1, rate = 1) {
  if (!actx || actx.state !== 'running' || !buffers[name] || !soundOn) return;
  voices[name] = (voices[name] || []).filter(v => v.t > actx.currentTime - 1.5);
  if (voices[name].length >= 4) return;
  const s = actx.createBufferSource(); s.buffer = buffers[name]; s.playbackRate.value = rate;
  const g = actx.createGain(); g.gain.value = vol; s.connect(g); g.connect(sfxBus); s.start();
  voices[name].push({ t: actx.currentTime });
}
let lastImpactSfx = 0;
function sfxImpact(obj, v) {
  if (!actx || now - lastImpactSfx < 0.05) return; lastImpactSfx = now;
  const pos = obj.body.position; const sp = toScreen({ x: pos.x, y: (pos.y || 0) + 1.9, z: pos.z }); if (!sp.on) return;
  const vol = clamp((v - 2) / 6, 0.1, 0.8);
  if (obj instanceof Cart) sfx('crash', vol * 0.8, rand(0.9, 1.1));
  else if (obj instanceof Shelf) sfx('crash', vol, rand(0.7, 0.85));
  else if (obj.type === 'soda' || obj.type === 'jam') sfx('clatter', vol * 0.6, rand(1.0, 1.3));
  else sfx('thud', vol, rand(0.85, 1.2));
}
let bgmWanted = false, bgmSrc = null;
function startBgm() {
  bgmWanted = true;
  if (!actx || bgmSrc || !buffers.bgm || actx.state !== 'running') return;
  bgmSrc = actx.createBufferSource(); bgmSrc.buffer = buffers.bgm; bgmSrc.loop = true; bgmSrc.connect(musicBus); bgmSrc.start();
}
const unlock = () => { if (actx && actx.state !== 'running') actx.resume().then(() => { if (bgmWanted) startBgm(); }); };
addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
function duck() { if (!actx) return; const t = actx.currentTime; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(0.08, t); musicBus.gain.linearRampToValueAtTime(0.22, t + 1.2); }

// ------------------------------------------------------------------ navigation (grid A*)
const CELL = 0.5, GW = Math.round(W / CELL), GD = Math.round(D / CELL);
let navGrid = new Uint8Array(GW * GD), navCost = new Uint8Array(GW * GD);   // navCost: cells to go round if you can (spills)
const cellOf = (x, z) => [clamp(Math.floor((x + HX) / CELL), 0, GW - 1), clamp(Math.floor((z + HZ) / CELL), 0, GD - 1)];
const cellCenter = (i, j) => ({ x: -HX + (i + 0.5) * CELL, z: -HZ + (j + 0.5) * CELL });
function rebuildNav() {
  const g = new Uint8Array(GW * GD); const pad = 0.3;
  for (let j = 0; j < GD; j++) for (let i = 0; i < GW; i++) {
    const c = cellCenter(i, j);
    if (c.x < -HX + 0.35 || c.z < -HZ + 0.35 || c.x > HX - 0.3 || c.z > HZ - 0.3) { g[j * GW + i] = 1; continue; }
    for (const s of statics) if (Math.abs(c.x - s.x) < s.hw + pad && Math.abs(c.z - s.z) < s.hd + pad) { g[j * GW + i] = 1; break; }
  }
  for (const s of shelves) {
    const up = s.upright(); const hl = SH.L / 2 + pad, hd = (up ? SH.D / 2 : SH.H * 0.9) + pad;
    const p = s.body.position; const r = Math.hypot(hl, hd);
    const [i0, j0] = cellOf(p.x - r, p.z - r), [i1, j1] = cellOf(p.x + r, p.z + r);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const c = cellCenter(i, j); const l = s.toLocal({ x: c.x, y: p.y, z: c.z });
      if (Math.abs(l.x) < hl && Math.abs(l.z) < hd) g[j * GW + i] = 1;
    }
  }
  navGrid = g;
  const c = new Uint8Array(GW * GD);
  for (const s of spills) { const r = s.r + 0.35; const [i0, j0] = cellOf(s.x - r, s.z - r), [i1, j1] = cellOf(s.x + r, s.z + r);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = cellCenter(i, j); if (Math.hypot(q.x - s.x, q.z - s.z) < r) c[j * GW + i] = 6; } }
  navCost = c;
}
function nearestFree(i, j) {
  if (!navGrid[j * GW + i]) return [i, j];
  for (let r = 1; r < 8; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= GW || b >= GD) continue;
    if (!navGrid[b * GW + a]) return [a, b];
  }
  return [i, j];
}
function lineFree(a, b, avoid) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (CELL * 0.5));
  for (let k = 1; k < n; k++) { const t = k / n; const [i, j] = cellOf(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t); if (navGrid[j * GW + i] || (avoid && navCost[j * GW + i])) return false; }
  return true;
}
function findPath(from, to, avoid = false) {
  let [si, sj] = nearestFree(...cellOf(from.x, from.z)); let [ti, tj] = nearestFree(...cellOf(to.x, to.z));
  const N = GW * GD, start = sj * GW + si, goal = tj * GW + ti;
  const gs = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const heap = []; const push = (n, f) => { heap.push([f, n]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
  const h = (n) => { const dx = Math.abs(n % GW - ti), dz = Math.abs(((n / GW) | 0) - tj); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  gs[start] = 0; push(start, h(start)); let iter = 0;
  while (heap.length && iter++ < 4000) {
    const n = pop(); if (n === goal) break; if (closed[n]) continue; closed[n] = 1;
    const ni = n % GW, nj = (n / GW) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const a = ni + di, b = nj + dj; if (a < 0 || b < 0 || a >= GW || b >= GD) continue;
      const m = b * GW + a; if (navGrid[m] || closed[m]) continue;
      if (di && dj && (navGrid[nj * GW + a] || navGrid[b * GW + ni])) continue;
      const c = gs[n] + (di && dj ? 1.414 : 1) + (avoid ? navCost[m] : 0); if (c < gs[m]) { gs[m] = c; came[m] = n; push(m, c + h(m)); }
    }
  }
  if (came[goal] < 0 && goal !== start) return [to];
  const pts = []; let n = goal; while (n !== start && n >= 0) { pts.push(cellCenter(n % GW, (n / GW) | 0)); n = came[n]; }
  pts.reverse(); pts.push({ x: to.x, z: to.z });
  // smooth
  const out = []; let cur = { x: from.x, z: from.z }, k = 0;
  while (k < pts.length) { let far = k; for (let m = pts.length - 1; m > k; m--) if (lineFree(cur, pts[m], avoid)) { far = m; break; } out.push(pts[far]); cur = pts[far]; k = far + 1; }
  return out;
}

// ------------------------------------------------------------------ AI
function steerTo(a, target, dt, arrive = 0.35) {
  const p = a.body.position;
  if (!a.goal || hdist(a.goal, target) > 0.6 || a.repath <= 0) { a.path = findPath(p, target, a.role !== 'player' && a.ctype !== 'clumsy'); a.goal = { x: target.x, z: target.z }; a.repath = 1.2 + Math.random() * 0.6; }
  a.repath -= dt;
  while (a.path.length && Math.hypot(a.path[0].x - p.x, a.path[0].z - p.z) < 0.4 && a.path.length > 1) a.path.shift();
  const wp = a.path[0] || target; let dx = wp.x - p.x, dz = wp.z - p.z; const d = Math.hypot(dx, dz);
  const final = Math.hypot(target.x - p.x, target.z - p.z);
  if (final < arrive) { a.input.x = a.input.z = 0; return true; }
  dx /= d || 1; dz /= d || 1;
  // separation from other people
  // and give way: people step to the side of whoever comes at them, the clerk most of all
  for (const o of actors) {
    if (o === a) continue; const q = o.body.position; const ox = p.x - q.x, oz = p.z - q.z, od = Math.hypot(ox, oz);
    const R = o === player && !a.fight && !a.grudge ? 1.5 : 0.9;
    if (od < R && od > 0.01) {
      const w = (R - od) * 1.2; dx += ox / od * w; dz += oz / od * w;
      const v = o.body.velocity, vs = Math.hypot(v.x, v.z);
      if (vs > 1 && (v.x * ox + v.z * oz) > 0) { const px = -v.z / vs, pz = v.x / vs, sd = Math.sign(ox * px + oz * pz) || 1; dx += px * sd * w * 1.6; dz += pz * sd * w * 1.6; }
    }
  }
  if (a.sideT > now) { dx += a.sideX; dz += a.sideZ; }
  const l = Math.hypot(dx, dz) || 1; const slow = clamp(final / 0.8, 0.45, 1);
  a.input.x = dx / l * slow; a.input.z = dz / l * slow;
  // stuck: shove through it
  a.stuck.t += dt;
  if (a.stuck.t > 1.3) {
    const moved = Math.hypot(p.x - a.stuck.x, p.z - a.stuck.z);
    if (moved < 0.35) {   // stuck: step to one side and find another way; only the pushy (or the very stuck) shove through
      a.stuck.n++; a.repath = 0; a.path = [];
      const sg = Math.random() < 0.5 ? 1 : -1; a.sideT = now + 0.6; a.sideX = -dz * sg * 0.9; a.sideZ = dx * sg * 0.9;
      if (a.pers.aggr > 0.5 || a.stuck.n > 2) a.input.shove = true;
      if (a.stuck.n > 2 && a.cart) { a.letGoCart(); a.stuck.n = 0; }
    }
    else a.stuck.n = 0;
    a.stuck.t = 0; a.stuck.x = p.x; a.stuck.z = p.z;
  }
  return false;
}
function availableUnits(type) { return items.filter(it => it.type === type && it.state === 'free' && it.body.position.y > -0.5); }
function bestCheckout(a) {   // the till with the shortest walk plus the shortest line
  let best = checkouts[0], bs = 1e9; const p = a.body.position;
  for (const c of checkouts) { const q = actors.filter(o => o !== a && o.target && o.target.kind === 'checkout' && o.target.co === c).length; const sc = hdist(c, p) + q * 3; if (sc < bs) { bs = sc; best = c; } }
  return best;
}
function nearestCheckout(p) { let best = checkouts[0]; for (const c of checkouts) if (hdist(c, p) < hdist(best, p)) best = c; return best; }

// one move against somebody in reach, chosen by personality
function attack(a, o) {
  if ((a.atkCd || 0) > now) return; a.atkCd = now + 0.55 + (1 - a.pers.aggr) * 0.9;
  const p = a.body.position, q = o.body.position; a.yaw = Math.atan2(q.x - p.x, q.z - p.z);
  if (o.held && !a.held && !o.tug && Math.random() < a.pers.steal) a.stealFrom(o);
  else if (o.cart && o.cart.items.length && !a.held && Math.random() < a.pers.steal) a.yankFromCart(o.cart);
  else if (!a.held && !a.cart && !o.grabbedBy && Math.random() < a.pers.aggr * 0.35) a.grabPerson(o);
  else if ((o.daze > 0.5 || o.stagger > 0) && Math.random() < 0.65) a.doShove();   // they are reeling: finish with a shove
  else a.doSlap();
}
// a scrap between two people, fought with a little sense: keep at arm's length, circle while the hand recovers, dodge a
// swing you see coming, and grab something light off the floor to throw when the other one is a few steps away
function duel(a, o, dt) {
  const p = a.body.position, q = o.body.position, d = hdist(p, q) || 0.01;
  const D = a.duel || (a.duel = { strafe: Math.random() < 0.5 ? 1 : -1, flip: now + rand(1, 2.5), ammo: null, dodged: 0 });
  if (now > D.flip) { D.strafe *= -1; D.flip = now + rand(1, 2.5); }
  const face = Math.atan2(q.x - p.x, q.z - p.z), ux = (q.x - p.x) / d, uz = (q.z - p.z) / d;
  // a swing is coming: hop aside (the nimble ones see it more often)
  const threat = d < 1.6 && o.down <= 0 && (o.slapT > 0.1 || o.shoveT > 0.18 || o.lunge > 0.05);
  if (threat && now > D.dodged && Math.random() < 0.15 + a.pers.escape * 0.2) {
    D.dodged = now + 1.8; a.body.velocity.x += -uz * D.strafe * 5.5 - ux * 2; a.body.velocity.z += ux * D.strafe * 5.5 - uz * 2; a.pop = 0.5;
    a.yaw = face; a.input.x = a.input.z = 0; return;
  }
  // something in hand and they are out of reach: throw it at them
  if (a.held && !a.held.def.mop) { if (d > 1.4 && d < 7.5) { a.yaw = face; a.throwHeld(1.2 + a.pers.aggr * 0.5); D.ammo = null; a.input.x = a.input.z = 0; return; } }
  else if (!a.held && !a.cart && d > 2.4 && d < 8 && a.pers.aggr > 0.25) {
    if (!D.ammo || D.ammo.state !== 'free') {
      D.ammo = null; let bd = 2.6;
      for (const it of items) { if (it.state !== 'free' || it.def.mass > 1.3 || it.def.mop || it.body.position.y > 1.3) continue; const dd = hdist(it.body.position, p); if (dd < bd) { bd = dd; D.ammo = it; } }
    }
    if (D.ammo) { const iq = D.ammo.body.position; if (steerTo(a, iq, dt, 0.7) || hdist(iq, p) < 0.8) { a.yaw = Math.atan2(iq.x - p.x, iq.z - p.z); const it = D.ammo; a.grabFilter = (x) => x === it; a.input.grab = true; } return; }
  }
  if (d > 1.1) { steerTo(a, q, dt, 1.0); }
  else {   // in reach: circle them, and back off a touch if too close
    const back = d < 0.8 ? -0.6 : 0; a.input.x = -uz * D.strafe * 0.45 + ux * back; a.input.z = ux * D.strafe * 0.45 + uz * back;
  }
  if (d < 1.25) { a.faceT = face; a.faceUntil = now + 0.2; if ((a.atkCd || 0) <= now) attack(a, o); }
}
function rivalThink(a, dt) {
  if (a.down > 0 || a.grabbedBy || a.tug || a.stagger > 0) { a.input.x = a.input.z = 0; return; }
  const p0 = a.body.position;
  if (a.grabbing) {   // spin them round, then let fly
    a.grabT = (a.grabT || 0) + dt; a.input.x = Math.sin(a.yaw + 1.6); a.input.z = Math.cos(a.yaw + 1.6);
    if (a.grabT > 0.8 + a.pers.aggr * 0.5) { a.grabT = 0; a.throwPerson(); }
    return;
  }
  if (a.ejected) { if (a.held) a.dropHeld(); if (steerTo(a, { x: -14.6, z: EXIT.z }, dt, 0.6)) a.gone = true; return; }
  // a brawl: go at the other one until somebody throws you out
  if (a.fight && !a.ejected) {
    const f = a.fight, o = f.a === a ? f.b : f.a;
    if (actors.includes(o) && !o.ejected) {
      const q = o.body.position;
      if (o.down > 0 || o.grabbedBy) { a.input.x = a.input.z = 0; a.yaw = angLerp(a.yaw, Math.atan2(q.x - p0.x, q.z - p0.z), Math.min(1, dt * 6)); }
      else duel(a, o, dt);
    } else {   // nobody left to fight: stand there fuming, shaking a fist at the clerk
      a.input.x = a.input.z = 0; const pp = player.body.position; a.yaw = angLerp(a.yaw, Math.atan2(pp.x - p0.x, pp.z - p0.z), Math.min(1, dt * 4));
      if (Math.random() < dt * 0.5) popWord(pick(['GRR!', 'HMPH!', 'HEY!']), p0, C.berry);
    }
    return;
  }
  // a grudge: chase whoever hit you or took your stuff, and get even
  if (a.grudge) {
    const o = a.grudge.who;
    if (now > a.grudge.until || !actors.includes(o) || hdist(o.body.position, p0) > 9) a.grudge = null;
    else if (o.down <= 0) {
      duel(a, o, dt);
      return;
    }
  }
  if (game.state === 'play' && now - a.born > 170 && !a.fight) a.leaving = true;
  if (a.leaving) {   // done (or fed up): out through the front door
    if (a.request) closeTask(a.request, null);
    if (a.held) a.dropHeld();
    if (a.cart && hdist(a.body.position, ENTRANCE) < 3.5) a.letGoCart();
    if (steerTo(a, ENTRANCE, dt, 0.9)) a.gone = true;
    return;
  }
  if (a.request) {   // waiting for the clerk, turned toward them
    a.input.x = a.input.z = 0; const q = a.body.position, pp = player.body.position;
    if (hdist(pp, q) < 6) a.yaw = angLerp(a.yaw, Math.atan2(pp.x - q.x, pp.z - q.z), Math.min(1, dt * 5));
    return;
  }
  if (a.askAt && now > a.askAt && a.wants.length && !a.held && game.state === 'play') { a.askAt = 0; requestHelp(a, a.wants[0]); return; }
  if (a.held && !a.held.prop && game.state === 'play' && a.speed > 1) {
    if (a.ctype === 'clumsy' && Math.random() < dt * 0.08 * diffK()) {   // butterfingers
      const it = a.held; a.held = null; const p = a.body.position, f = a.facing();
      it.release(V3(p.x + f.x * 0.45, 1.35, p.z + f.z * 0.45), V3(f.x * 2.2, 1.2, f.z * 2.2), 7);
      popWord('OOPS!', p, C.pink2); sfx('whoosh', 0.3, 1.4); a.target = null; return;
    }
    if (Math.random() < dt * 0.01 * diffK()) {   // changed their mind and put it down right here
      const w = a.wants.indexOf(a.held.type); if (w >= 0) a.wants.splice(w, 1);
      a.dropHeld(); popWord('MEH', a.body.position, C.sky); a.target = null; if (!a.wants.length) a.leaving = true; return;
    }
  }
  if (a.ctype === 'clumsy' && a.speed > 2 && game.state === 'play' && Math.random() < dt * 0.012 * diffK()) { a.knock(a.facing(), 0.5, null); popWord('WHOA!', a.body.position, C.pink2); return; }
  if (a.pauseT > 0) {   // browsing, paying, chatting
    a.pauseT -= dt; a.input.x = a.input.z = 0;
    return;
  }
  if (!a.wants.length) { if (a.born > 0 && game.state === 'play') { a.leaving = true; return; } newWants(a); }
  const p = a.body.position;
  const carrying = (a.held && !a.held.prop) || (a.cart && a.cart.items.length);
  const full = a.held || (a.cart && a.cart.items.length >= 2);
  a.think -= dt;
  if (a.think <= 0 || !a.target) {
    a.think = 0.6;
    let best = null, bd = 1e9;
    if (!full) {
      for (const it of items) {
        if (it.state !== 'free' || !a.wants.includes(it.type) || it.body.position.y < -0.5 || it.body.position.y > 1.75) continue;
        let d = hdist(it.body.position, p);
        // somebody else is already on their way to that one: pick another unless I'm the pushy kind
        if (it.claimBy && it.claimBy !== a && it.claimT > now && it.claimBy.target && it.claimBy.target.it === it) d += 7 * (1 - a.pers.aggr);
        if (a.ctype !== 'clumsy') for (const sp of spills) if (hdist(sp, it.body.position) < sp.r + 0.5) { d += 4; break; }
        if (d < bd) { bd = d; best = { kind: 'item', it }; }
      }
      // someone is holding what I want, or has it in their cart: go and take it
      for (const o of actors) {
        if (o === a || o.down > 0 || o.role === 'cashier') continue;
        const has = (o.held && a.wants.includes(o.held.type)) || (o.cart && o.cart.items.some(i => a.wants.includes(i.type)));
        if (!has) continue;
        const d = hdist(o.body.position, p); if (a.pers.steal > 0.3 && d < 4 + a.pers.aggr * 3 && d < bd) { bd = d; best = { kind: 'mug', o }; }
      }
    }
    // a brawler picks fights with whoever is next to them
    if (Math.random() < a.pers.brawl * 0.5) {
      const o = actors.find(o => o !== a && o.role === 'rival' && o.down <= 0 && hdist(o.body.position, p) < 1.8);
      if (o) { a.grudge = { who: o, until: now + 3 }; o.angry(a); }
    }
    if (!best && !full && !carrying && a.wants.length && game.state === 'play') {   // nothing of what I want anywhere: go and look at its shelf, then ask the clerk
      const w = a.wants.find(w => !availableUnits(w).length) || a.wants[0];
      const sh = shelves.find(s => s.product === w && s.upright());
      if (sh && !a.looked) { const st = sh.local(0, 0, SH.D / 2 + 0.75); best = { kind: 'look', type: w, at: { x: st.x, z: st.z }, sh }; }
      else { a.noFind = (a.noFind || 0) + 0.6; if (a.noFind > 2.4) { a.noFind = 0; a.looked = false; requestHelp(a, w); return; } }
    } else a.noFind = 0;
    if (carrying && (full || !best)) best = { kind: 'checkout', co: bestCheckout(a) };
    if (best && best.kind === 'look' && a.target && a.target.kind === 'look' && a.target.type === best.type) best = a.target;
    if (best && best.kind === 'item') { best.it.claimBy = a; best.it.claimT = now + 4; }
    if (!best && a.held && a.held.prop) { a.input.grab = true; }   // drop a prop it picked up by accident
    if (!best) { if (!a.wander || hdist(a.wander, p) < 0.8) a.wander = { x: rand(-12, 13), z: rand(-6, 11) }; best = { kind: 'wander' }; }
    a.target = best;
  }
  const t = a.target;
  a.targetType = t.kind === 'item' ? t.it.type : t.kind === 'mug' ? t.o.held?.type : null;
  if (t.kind === 'item') {
    if (t.it.state !== 'free') { a.target = null; return; }
    const q = t.it.body.position;
    if (steerTo(a, q, dt, 0.75) || hdist(q, p) < 0.85) {
      a.yaw = Math.atan2(q.x - p.x, q.z - p.z);
      a.grabFilter = (it) => it === t.it; a.input.grab = true; a.target = null; a.pauseT = rand(0.6, 1.6) * (a.pers.browse || 1);
    }
  } else if (t.kind === 'mug') {
    const o = t.o; if ((!o.held && !(o.cart && o.cart.items.length)) || o.down > 0) { a.target = null; return; }
    const q = o.body.position; steerTo(a, q, dt, 0.9);
    if (hdist(q, p) < 1.15) { attack(a, o); a.target = null; a.think = 0.8; }
  } else if (t.kind === 'look') {   // at the empty shelf: look it up and down, then ask
    if (steerTo(a, t.at, dt, 0.6)) {
      const sp = t.sh.body.position; a.yaw = angLerp(a.yaw, Math.atan2(sp.x - p.x, sp.z - p.z), Math.min(1, dt * 6));
      t.wait = (t.wait || 0) + dt; if (t.wait > 1.4) { a.looked = true; a.target = null; popWord('HMM?', p, C.sun); if (!availableUnits(t.type).length && game.state === 'play') requestHelp(a, t.type); }
    }
  } else if (t.kind === 'checkout') {   // queue up: the ones closer to the till go first
    const co = t.co, my = hdist(p, co);
    const idx = actors.filter(o => o !== a && o.role === 'rival' && o.target && o.target.kind === 'checkout' && o.target.co === co && hdist(o.body.position, co) < my).length;
    if (idx === 0) steerTo(a, co, dt, 0.5);
    else if (steerTo(a, { x: co.x + 0.25 + idx * 1.1, z: co.z + 0.1 }, dt, 0.35)) a.yaw = angLerp(a.yaw, -Math.PI / 2, Math.min(1, dt * 5));
  } else {
    if (steerTo(a, a.wander, dt, 0.8)) a.target = null;
  }
}
function newWants(a) {
  const n = 1 + (Math.random() < 0.55 ? 1 : 0) + (Math.random() < 0.2 ? 1 : 0); const w = [];
  while (w.length < n) { const t = pick(PRODUCT_KEYS); if (!w.includes(t)) w.push(t); }
  a.wants = w; a.looked = false;
}

function staffThink(a, dt) {
  if (a.down > 0) { a.input.x = a.input.z = 0; return; }
  const p = a.body.position;
  if (!a.task) {
    // restock job?
    const job = game.restock.find(r => !r.taken && now >= r.at);
    if (job) { job.taken = true; a.task = { kind: 'restock', job, stage: 0 }; }
    else {
      const sp = spills.find(s => !s.claimed);
      if (sp) { sp.claimed = true; a.task = { kind: 'mop', s: sp }; }
      else {
        const sh = shelves.find(s => !s.upright() && !s.claimed && now - s.downSince > 8);
        if (sh) { sh.claimed = true; a.task = { kind: 'fix', s: sh }; }
        else a.task = { kind: 'idle', to: { x: rand(-13, 12), z: rand(-9, 10) }, until: now + rand(3, 6) };
      }
    }
  }
  const t = a.task;
  if (t.kind === 'restock') {
    if (t.stage === 0) { if (steerTo(a, STOCK_DOOR, dt, 0.6)) {
        const it = new Item(t.job.type, p.x, 1.4, p.z); a.hold(it); it.restock = true; t.stage = 1;
        t.slot = pick(game.slots[t.job.type] || [{ shelf: null, x: 0, z: 0 }]); toast(`Staff restocking ${TYPES[t.job.type].name}!`);
      } }
    else {
      if (!a.held || a.held.type !== t.job.type) { a.task = null; return; }   // it was taken from them
      const sp = slotWorld(t.slot);
      if (steerTo(a, sp.stand, dt, 0.45)) {
        const it = a.held; a.held = null; it.release(V3(sp.pos.x, sp.pos.y + 0.05, sp.pos.z), V3(0, 0, 0), 0);
        it.body.quaternion.copy(sp.q); it.home = t.slot; a.task = null;
        const k = game.restock.indexOf(t.job); if (k >= 0) game.restock.splice(k, 1);
      }
    }
  } else if (t.kind === 'mop') {
    if (!spills.includes(t.s)) { a.task = null; return; }
    if (steerTo(a, t.s, dt, 0.5)) { t.s.mop += dt; a.wob.rotation.y = Math.sin(now * 12) * 0.4; if (t.s.mop > 2.2) { removeSpill(t.s); a.task = null; a.wob.rotation.y = 0; } }
  } else if (t.kind === 'fix') {
    const s = t.s; const sp = s.body.position;
    if (s.upright()) { s.claimed = false; a.task = null; return; }
    if (steerTo(a, { x: sp.x + 1.2, z: sp.z + 1.2 }, dt, 0.9)) {
      t.time = (t.time || 0) + dt;
      if (t.time > 1.2) {
        liftShelf(s, a); a.task = null;
      }
    }
  } else {
    if (steerTo(a, t.to, dt, 0.8) || now > t.until) a.task = null;
  }
}
const STOCK_DOOR = { x: -13.8, z: -9.2 };

// ------------------------------------------------------------------ store contents
let SHELF_SPOTS = [[-5.5, -6, 1], [-5.5, 2.5, 1], [0, -6, 1], [0, 2.5, 1], [5.5, -6, 1], [5.5, 2.5, 1], [-3, 9, 0], [3.5, 9, 0]];
for (const [x, z, r] of SHELF_SPOTS) new Shelf(x, z, r * Math.PI / 2);
// which product each shelf holds (one each); the last shelf carries chips
const SHELF_PRODUCTS = ['milk', 'cereal', 'eggs', 'jam', 'soda', 'tp', 'cheese', 'chips'];
// packed wall racks along the far walls, and more freezers and promo towers to fill the floor
wallRack(8.2, -11.6, 3.2, false);
wallRack(-14.6, 5.4, 2.4, true);
buildFreezer(9.2, 11.0, 3.2);
const TOWERS = [{ x: -8.4, z: 5.6, type: 'chips' }, { x: 8.4, z: 3.9, type: 'juice' }];
for (const t of TOWERS) { t.h = pedestal(t.x, t.z, t.small ? 1.1 : 1.6, t.small ? 1.1 : 1.6, 0.26, C.berry); priceStand(t.x, t.z, t.small ? 1.1 : 1.6); }
for (const k in DISPLAYS) priceStand(DISPLAYS[k].x, DISPLAYS[k].z, 1.6);
// floor fill: fruit-bin pyramids, chest freezers and toilet-paper towers, each a solid you bump into
function fruitBin(x, z, col) {
  const s = 1.15, h = 0.42;
  scene.add(mesh(RB(s, h, s, 0.08), M(C.card, 0.85), x, h / 2, z));
  scene.add(mesh(RB(s + 0.04, 0.1, s + 0.04, 0.03), M(0xb98552, 0.8), x, h - 0.03, z, false));
  const geo = G('orange', () => new THREE.SphereGeometry(0.125, 12, 9)); const pts = [];
  for (let L = 0; L < 4; L++) { const n = 4 - L; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pts.push([(i - (n - 1) / 2) * 0.25, h + 0.11 + L * 0.19, (j - (n - 1) / 2) * 0.25]); }
  const im = new THREE.InstancedMesh(geo, M(0xffffff, 0.45), pts.length); const m4 = new THREE.Matrix4(), cc = new THREE.Color(col);
  pts.forEach((p, i) => { m4.makeTranslation(x + p[0] + rand(-.015, .015), p[1], z + p[2] + rand(-.015, .015)); im.setMatrixAt(i, m4); im.setColorAt(i, cc); });
  im.castShadow = true; scene.add(im);
  staticBox(x, 0.5, z, s, 1, s); groundShadow(x, z, s, s);
  priceStand(x - 0.05, z - 0.05, s);
}
function tpTower(x, z) {
  scene.add(mesh(RB(1.05, 0.12, 1.05, 0.03), M(0xb98552, 0.8), x, 0.06, z));
  const geo = G('tpRoll', () => new THREE.CylinderGeometry(0.15, 0.15, 0.3, 14)); const pts = [];
  for (let L = 0; L < 5; L++) { const n = L < 3 ? 3 : 2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pts.push([(i - (n - 1) / 2) * 0.32, 0.12 + 0.15 + L * 0.31, (j - (n - 1) / 2) * 0.32]); }
  const im = new THREE.InstancedMesh(geo, M(0xffffff, 0.7), pts.length); const m4 = new THREE.Matrix4();
  pts.forEach((p, i) => { m4.makeTranslation(x + p[0], p[1], z + p[2]); im.setMatrixAt(i, m4); });
  im.castShadow = true; scene.add(im);
  for (const y of [0.42, 1.04]) scene.add(mesh(RB(1.0, 0.1, 1.0, 0.02), M(C.sky, 0.5), x, y, z, false));   // pack bands
  staticBox(x, 0.85, z, 1.0, 1.7, 1.0); groundShadow(x, z, 1.05, 1.05);
}
fruitBin(13.6, 0.9, 0xFF9A2E); fruitBin(-7.6, -10.4, C.lime);
buildFreezer(-3, 11.2, 3.2); buildFreezer(-8.4, -8.0, 3);
tpTower(8.6, 6.3);

function slotWorld(slot) {
  const s = slot.shelf;
  if (!s) return { pos: { x: slot.x, y: slot.y || 0.4, z: slot.z }, q: new CANNON.Quaternion(), stand: { x: slot.x + 0.8, z: slot.z } };
  const pos = s.local(slot.lx, slot.ly, slot.lz);
  const stand = s.local(slot.lx, 0, Math.sign(slot.lz) * (SH.D / 2 + 0.6));
  const q = s.body.quaternion.clone();
  return { pos, q, stand: { x: stand.x, z: stand.z } };
}



// ---- where a thing can be set down
// is there a solid (fixed furniture or a shelf) at this point, for a thing of half height hh and radius r?
function blockedAt(x, y, z, hh, r) {
  for (const s of solids) if (Math.abs(x - s.x) < s.hw + r && Math.abs(z - s.z) < s.hd + r && y - hh < s.y1 && y + hh > s.y0) return s;
  for (const sh of shelves) {
    const l = sh.toLocal({ x, y, z });
    if (Math.abs(l.x) < SH.L / 2 + r && Math.abs(l.z) < SH.D / 2 + r && l.y + hh > -SH.COM && l.y - hh < SH.H - SH.COM) return sh;
  }
  return null;
}
// a step in front if that is clear; otherwise on top of a low counter in the way, or close at your feet
function freeDropPoint(p, f, dists, y, hh, r) {
  for (const d of dists) { const x = p.x + f.x * d, z = p.z + f.z * d; if (!blockedAt(x, y, z, hh, r * 0.9)) return { x, y, z }; }
  const x = p.x + f.x * dists[0], z = p.z + f.z * dists[0]; const b = blockedAt(x, y, z, hh, r * 0.9);
  if (b && b.y1 !== undefined && b.y1 < 1.25) return { x, y: b.y1 + hh + 0.03, z };
  if (b instanceof Shelf && b.upright()) {   // a shelf: onto the nearest tier on your side
    const l = b.toLocal({ x, y: 0, z }); const side = Math.sign(b.toLocal(p).z) || 1;
    const w = b.local(clamp(l.x, -SH.L / 2 + 0.4, SH.L / 2 - 0.4), SH.tiers[1] + hh + 0.02, side * 0.32); return { x: w.x, y: w.y, z: w.z };
  }
  return { x: p.x + f.x * 0.3, y: 1.45, z: p.z + f.z * 0.3 };
}
// the neatest free place for a box on the stockroom pallets: a 2 x 2 grid on each, two high
function stackSpot(it, from) {
  const d = it.def, hw = d.size[0] / 2, hd = d.size[2] / 2, hh = d.size[1] / 2;
  const big = hw > 0.33;
  let best = null, bs = 1e9;
  for (const p of PALLETS) {
    const cells = big ? [[p.x, p.z]] : [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([i, j]) => [p.x + i, p.z + j]);
    for (const [x, z] of cells) {
      let top = 0.2;
      for (const o of items) {
        if (o === it || o.state !== 'free' || !o.def.size) continue; const q = o.body.position;
        if (Math.abs(q.x - x) < hw + o.def.size[0] / 2 - 0.08 && Math.abs(q.z - z) < hd + o.def.size[2] / 2 - 0.08 && q.y > 0.05 && q.y < 2.2) top = Math.max(top, q.y + o.def.size[1] / 2);
      }
      if (top + hh * 2 > 1.35) continue;
      const sc = Math.hypot(x - from.x, z - from.z) + top * 1.5;
      if (sc < bs) { bs = sc; best = { x, y: top + hh + 0.01, z }; }
    }
  }
  return best;
}
// the empty place on its own shelf a product in the clerk's hands would go if dropped now
function placeSpot() {
  const it = player && player.held; if (!it || it.prop || !game.slots[it.type]) return null;
  const p = player.body.position, f = player.facing(), at = { x: p.x + f.x * 0.6, z: p.z + f.z * 0.6 };
  const c = emptySlotsNear(it.type, p, 1.9); if (!c.length) return null;
  c.sort((a, b) => hdist(slotPos(a), at) - hdist(slotPos(b), at)); return c[0];
}

function clearDynamic() {
  for (const it of [...items]) it.remove();
  for (const c of carts) { world.removeBody(c.body); scene.remove(c.mesh, c.shadow); } carts.length = 0;
  for (const a of actors) { world.removeBody(a.body); scene.remove(a.root, a.shadow, a.ring); if (a.mark) scene.remove(a.mark); if (a.bubble) scene.remove(a.bubble); } actors.length = 0;
  for (const s of [...spills]) removeSpill(s);
  for (const f of fx) scene.remove(f.m); fx.length = 0;
  for (const s of shelves) { s.reset(); s.claimed = false; s.downSince = 0; s.task = null; s.hitBy = null; s.hitT = 0; s.liftedBy = null; s.lift = 0; }
  game.restock = []; game.lastOne = null; tugs.length = 0;
}

function populate() {
  clearDynamic();
  game.list = []; game.tasks = []; game.pick = 0;
  const day = game.day || 1;
  // one product per shelf: all three tiers of a gondola hold the same thing, front and back, and its hanging sign shows
  // that product, so every shelf reads as one product at a glance. Loose goods only sit on the side that faces the
  // camera, so the clerk always sees what they grab; the far side is packed stock of the same product
  const shelfProd = SHELF_PRODUCTS;
  const slots = {}; for (const k of [...PRODUCT_KEYS, ...FILLER_KEYS]) slots[k] = [];
  const back = new Map(shelves.map((s, si) => [s, [[0, 1, 2].map(() => shelfProd[si]), [null, null, null]]]));
  const tags = new Map(shelves.map((s, si) => [s, [0, 1, 2].map(() => shelfProd[si])]));
  shelves.forEach((sh, si) => {
    const type = shelfProd[si]; const def = TYPES[type]; sh.product = type; sh.setSign(type);
    for (let ti = 0; ti < 3; ti++) {
      const sec = { s: sh, side: 1, ti, si };
      const wdt = def.shape === 'box' ? def.size[0] : def.r * 2; const n = Math.floor((SH.L - 0.5) / (wdt + 0.2));
      const dep = def.shape === 'box' ? def.size[2] : def.r * 2;
      const lz = clamp(0.52 - dep / 2, 0.08 + dep / 2, 0.38);   // as far out as it can sit without overhanging the board
      if (ti === 2 && SH.tiers[2] + typeHeight(def) > 1.55 && lz - dep / 2 < 0.25) continue;   // too tall to sit under the top board
      const order = [...Array(n).keys()].sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2));
      for (const k of order) {
        const lx = -SH.L / 2 + 0.35 + (k + 0.5) * ((SH.L - 0.7) / n);
        slots[type].push({ shelf: sh, lx, ly: SH.tiers[ti] + typeHeight(def) / 2 + 0.004, lz: sec.side * lz, tier: ti, sec: si * 6 + (sec.side + 1) * 3 + ti });
      }
    }
  });
  for (const s of shelves) s.setTags(tags.get(s));
  for (const s of shelves) s.setBack(back.get(s));
  game.slots = slots;
  // fill a type's slots a few to each section, centre first, so every section looks stocked
  const placeOnShelf = (type, n) => {
    const bySec = new Map(); for (const s of slots[type]) { if (!s.shelf) continue; if (!bySec.has(s.sec)) bySec.set(s.sec, []); bySec.get(s.sec).push(s); }
    const groups = shuffle([...bySec.values()]); let placed = 0, round = 0;
    while (placed < n && groups.some(g => g.length > round)) {
      for (const g of groups) { if (placed >= n) break; const s = g[round]; if (!s) continue; const w = slotWorld(s); const it = new Item(type, w.pos.x, w.pos.y, w.pos.z); it.body.quaternion.copy(w.q); it.home = s; it.sync(); placed++; }
      round++;
    }
    return placed;
  };
  // pyramids on displays and in the bin: each unit's place is a slot of its own
  const pyramid = (type, cx, cz, baseY, count, addSlots = true) => {
    const def = TYPES[type]; const w = def.shape === 'box' ? def.size[0] : def.r * 2 + 0.01; const h = typeHeight(def);
    let placed = 0, layer = 0, size = 3;
    while (placed < count && size > 0) {
      for (let i = 0; i < size && placed < count; i++) for (let j = 0; j < size && placed < count; j++) {
        const x = cx + (i - (size - 1) / 2) * w, z = cz + (j - (size - 1) / 2) * w, y = baseY + layer * (h + 0.003) + h / 2 + 0.003;
        const it = new Item(type, x, y, z); const home = { shelf: null, x, z, y }; it.home = home; if (addSlots && slots[type]) slots[type].push(home); placed++;
      }
      layer++; size--;
    }
    return placed;
  };
  const units = clamp(Math.round(T.shelf_units), 2, 18);
  for (const k of PRODUCT_KEYS) {
    if (k === 'melon') { slots.melon = []; pyramid('melon', BIN.x, BIN.z, 0.5, 9); continue; }
    if (DISPLAYS[k]) { const d = DISPLAYS[k]; pyramid(k, d.x, d.z, d.h, 10); placeOnShelf(k, Math.ceil(units / 2)); }
    else placeOnShelf(k, units);
  }
  for (const k of FILLER_KEYS) placeOnShelf(k, 34);
  for (const t of TOWERS) pyramid(t.type, t.x, t.z, t.h, t.small ? 5 : 14);
  // stockroom: supply boxes on the pallets (fewer as the days go on) and the heavy supply crates
  const nSupply = clamp(10 - day, 4, 9); let k = 0;
  for (const p of PALLETS) for (let lvl = 0; lvl < 2; lvl++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    if (k >= nSupply || (lvl === 1 && (i + j) % 2)) continue; k++;
    new Item('supply', p.x - 0.3 + i * 0.6, 0.2 + 0.23 + lvl * 0.47 + 0.004, p.z - 0.3 + j * 0.6);
  }
  for (const [x, z] of [[-14.25, -6.4], [-13.35, -6.4]]) new Item('crate', x, 0.29, z, rand(-0.1, 0.1));
  new Item('crate', -14.2, 0.87, -6.4, 0.05);
  for (const [x, z, n] of [[-6.9, 11.2, 3], [-6.3, 11.3, 2], [12.9, 4.0, 2], [0.5, 11.3, 1]]) for (let i = 0; i < n; i++) new Item('basket', x, 0.15 + i * 0.29, z, 0.1 * i);
  for (const [x, z] of [[12.7, -1.4], [12.7, -0.85], [12.2, -1.1]]) new Item('water', x, 0.27, z);
  for (const m of MOP_HOMES) { const it = new Item('mop', m.x, 0.06, m.z, m.yaw); it.mopHome = m; }
  for (const m of MOP_HOMES) new Item('cone', m.cx, 0.24, m.cz);
  // empty cardboard stacked at aisle ends (not supply: nothing inside)
  for (const [x, z, n] of [[-14.3, -11.3, 3], [-14.3, -10.6, 2], [7.4, -9.2, 2]]) for (let i = 0; i < n; i++) new Item('box', x + rand(-0.05, 0.05), 0.25 + i * 0.505, z + rand(-0.05, 0.05), rand(-0.3, 0.3));
  // ketchup stacks: decoration that topples and splats
  pyramid('sauce', 8.0, 8.9, 0, 14, false); pyramid('sauce', -9.4, 11.0, 0, 14, false);
  // parked carts
  new Cart(-10.2, -10.7, 0); new Cart(-10.2, -9.5, 0);   // stock carts: load several supply boxes at once
  for (const [x, z, y] of [[12.4, 9.8, 0.3], [13.3, 9.8, 0.3], [12.4, 10.9, 0.3], [13.3, 10.9, 0.3], [13.9, 7.4, 0], [-12.0, 11.2, Math.PI / 2], [-11.0, 11.2, Math.PI / 2]]) new Cart(x, z, y);
  // people: the clerk, a couple of early customers already inside, co-workers, cashiers
  player = new Actor('player', 2.75, 6.6, 'player'); player.yaw = Math.PI * 1.25;
  const starts = [[5.2, 6.8], [-2.8, -3.2], [8, -3.5]];
  for (let i = 0; i < (game.tutorial ? 0 : clamp(1 + Math.floor(day / 2), 1, 3)); i++) { const r = spawnCustomer(i % 2 ? 'sky' : 'sun', starts[i][0], starts[i][1]); r.pauseT = rand(2, 5) + i * 2; r.askAt = 0; }
  for (let i = 0; i < clamp(Math.round(T.staff), 0, 4); i++) new Actor('staff', -12 + i * 2.2, -6.5 + i * 1.5, 'staff');
  for (const co of checkouts) { const c = new Actor('staff', co.x0, co.cz - 0.85, 'cashier'); c.yaw = 0; c.body.position.y = 0.5; }
  for (const s of shelves) s.downSince = 0;
  for (const it of items) it.body.sleep();
  for (const s of shelves) s.body.sleep();
  rebuildNav();
}

// ------------------------------------------------------------------ the shift: a task director that watches the store
// every task has a cause (what happened), a place, a priority, a completion test, a reward and maybe a deadline
const TASK = {
  restock: { pts: 60, col: C.sky },
  tidy:    { pts: 20, col: C.lime },
  clean:   { pts: 40, col: C.berry },
  help:    { pts: 50, col: C.sun },
  till:    { pts: 50, col: C.sun },
  aisle:   { pts: 50, col: 0xFF6F5E },
  deliver: { pts: 25, col: C.card },
  fight:   { pts: 70, col: C.berry },
  walk:    { pts: 0, col: C.lime },
};
const ENTRANCE = { x: -13.4, z: 8.6 };
const STOCK_ZONE = { x0: -14.8, x1: -9.7, z0: -11.8, z1: -5.7 };
const inStock = (p) => p.x > STOCK_ZONE.x0 && p.x < STOCK_ZONE.x1 && p.z > STOCK_ZONE.z0 && p.z < STOCK_ZONE.z1;
let taskSeq = 0;
const diffK = () => 1 + (game.day - 1) * 0.25;
function causeOf(it) {
  let by = it.lastCauseT && now - it.lastCauseT < 6 ? it.lastCause : null;
  const sh = it.home && it.home.shelf;
  if (!by && sh && sh.hitT && now - sh.hitT < 10) by = sh.hitBy;
  return by;
}
function slotPos(slot) { return slotWorld(slot).pos; }
function atHome(it) {
  if (!it.home) return false;
  if (it.home.shelf && !it.home.shelf.upright()) return false;
  const p = slotPos(it.home), q = it.body.position;
  return Math.hypot(p.x - q.x, p.z - q.z) < 0.4 && Math.abs(p.y - q.y) < 0.35;
}
function displayCount(type) { let n = 0; for (const it of items) if (it.type === type && it.state === 'free' && atHome(it)) n++; return n; }
function slotEmpty(slot) {
  if (slot.shelf && !slot.shelf.upright()) return false;
  const p = slotPos(slot);
  for (const it of items) { if (it.state !== 'free' || it.prop) continue; const q = it.body.position; if (Math.abs(q.x - p.x) < 0.2 && Math.abs(q.z - p.z) < 0.2 && Math.abs(q.y - p.y) < 0.3) return false; }
  return true;
}
function emptySlotsNear(type, p, reach) {
  const out = [];
  for (const s of game.slots[type] || []) { const q = slotPos(s); const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < reach && slotEmpty(s)) out.push({ s, d }); }
  return out.sort((a, b) => a.d - b.d).map(o => o.s);
}
function shelfNumOf(type, near) {
  let best = null, bd = 1e9;
  for (const s of game.slots[type] || []) { if (!s.shelf) continue; const q = slotPos(s); const d = near ? hdist(q, near) : 0; if (d < bd) { bd = d; best = s.shelf; } }
  return best ? shelves.indexOf(best) + 1 : 0;
}
function placeName(type) { const n = shelfNumOf(type, player?.body.position); return n ? `aisle ${n}` : type === 'melon' ? 'the fruit bin' : 'its display'; }
function openOf(kind) { return game.tasks.filter(t => t.kind === kind); }
function addTask(kind, o) {
  const t = Object.assign({ id: ++taskSeq, kind, made: now, pri: 1, expire: 0, pts: TASK[kind].pts, penalty: 0 }, o);
  game.tasks.push(t);
  if (game.state === 'play' && !game.tutorial) { toast(t.cause); sfx('alert', 0.25, 1.5); }
  return t;
}
// ok: true = the clerk did it, false = it was missed, null = it went away by itself
function closeTask(t, ok, pos) {
  const i = game.tasks.indexOf(t); if (i < 0) return; game.tasks.splice(i, 1);
  const k = game.stats.kinds[t.kind] || (game.stats.kinds[t.kind] = { done: 0, missed: 0 });
  if (ok === true) {
    k.done++; game.stats.done++;
    let pts = t.pts;
    if (pts > 0 && t.expire) { const left = (t.expire - now) / (t.expire - t.made); if (left > 0.5) pts = Math.round(pts * 1.25); }
    if (pts > 0 && !t.expire && now - t.made < 20) pts = Math.round(pts * 1.15);   // quick work pays a little more
    if (pts > 0) addScore(pts, pos || player.body.position, 'DONE'); else popWord('TIDY', pos || player.body.position, C.lime);
    ring(pos || player.body.position, TASK[t.kind].col); sfx('register', 0.6, 1.2); player.cheerT = 0.7;
    try { mb?.event?.('task_done', { kind: t.kind }); } catch (e) {}
  } else if (ok === false) {
    k.missed++; game.stats.missed++;
    if (t.penalty) addScore(-t.penalty, pos || player.body.position, 'MISSED');
    sfx('stamp', 0.5, 0.8);
  }
  if (t.a && t.a.request === t) { t.a.request = null; hideBubble(t.a); }
  if (t.it) t.it.tidyTask = null;
  if (t.s) t.s.task = null;
}
function sortedTasks() {
  return [...game.tasks].sort((a, b) => (b.pri - a.pri) || ((a.expire || 1e9) - (b.expire || 1e9)) || (a.made - b.made));
}
function currentTask() {
  if (game.pick) { const t = game.tasks.find(t => t.id === game.pick); if (t) return t; game.pick = 0; }
  return sortedTasks()[0] || null;
}
function wantedByTask(it) {
  if (it.def.supply) return game.tasks.some(t => t.kind === 'restock');
  return game.tasks.some(t => (t.kind === 'help' || t.kind === 'till') && t.type === it.type);
}
function playerSupply() {
  if (player.held && player.held.def.supply) return player.held;
  if (player.cart) return player.cart.items.find(i => i.def.supply) || null;
  return null;
}
function nearestUnit(type, from, test) {
  let best = null, bd = 1e9;
  for (const it of items) { if (it.state !== 'free' || it.type !== type && !(type === 'supply' && it.def.supply)) continue; if (test && !test(it)) continue; const d = hdist(it.body.position, from); if (d < bd) { bd = d; best = it; } }
  return best;
}
// where the clerk should go next for this task
function guidePos(t) {
  const pp = player.body.position;
  switch (t.kind) {
    case 'restock': {
      if (playerSupply()) return t.at;
      const b = nearestUnit('supply', pp); return b ? b.body.position : { x: -12.4, y: 0.5, z: -8.6 };
    }
    case 'tidy': {
      if (t.it.state === 'held' && t.it.holder === player) { const e = emptySlotsNear(t.it.type, pp, 99)[0]; return e ? slotPos(e) : null; }
      return t.it.state === 'free' ? t.it.body.position : null;
    }
    case 'clean': {
      if (player.held && player.held.def.mop) return { x: t.s.x, y: 0.2, z: t.s.z };
      const m = nearestUnit('mop', pp); return m ? m.body.position : { x: t.s.x, y: 0.2, z: t.s.z };
    }
    case 'walk': return { x: t.at.x, y: 0.2, z: t.at.z };
    case 'fight': {
      const g = player.grabbing; if (g && g.fight === t.f) return { x: EXIT.x, y: 0.2, z: EXIT.z };
      let best = null, bd = 1e9; for (const a of [t.f.a, t.f.b]) { if (a.ejected || !actors.includes(a)) continue; const d = hdist(a.body.position, pp); if (d < bd) { bd = d; best = a; } }
      return best ? best.body.position : null;
    }
    case 'aisle': return t.s.body.position;
    case 'help': case 'till': {
      if (playerHas(t.type)) return t.kind === 'help' ? t.a.body.position : { x: t.co.x, y: 0.5, z: t.co.z };
      const u = nearestUnit(t.type, pp); if (u) return u.body.position;
      const r = game.tasks.find(x => x.kind === 'restock' && x.type === t.type); return r ? guidePos(r) : null;
    }
    case 'deliver': {
      if (player.held && t.boxes.includes(player.held)) return { x: -12.3, y: 0.3, z: -8.7 };
      const b = t.boxes.find(b => b.state === 'free' && !b.counted); return b ? b.body.position : null;
    }
  }
  return null;
}
function hintFor(t) {
  const nm = t.type ? TYPES[t.type].name : '';
  switch (t.kind) {
    case 'restock': return playerSupply() ? `Carry the box to the ${nm} spot in ${placeName(t.type)}` : `Fetch a supply box from the stockroom for the ${nm}`;
    case 'tidy': return t.it.holder === player ? `DROP it beside ${placeName(t.it.type)}: it slots back in` : `Pick up the ${t.it.def.name} on the floor`;
    case 'clean': return player.held && player.held.def.mop ? 'Walk back and forth over the spill with the mop' : 'Grab a mop first (by the yellow buckets), then mop the spill';
    case 'walk': return 'Walk to the yellow marker';
    case 'fight': return player.grabbing && player.grabbing.fight === t.f ? 'Drag them onto the red EXIT mat at the front door, or throw them there' : 'GRAB a fighter to pull them apart, then take them to the EXIT mat';
    case 'aisle': return 'Push into the fallen shelf to heave it back up';
    case 'help': return playerHas(t.type) ? `Hand the ${nm} to the waiting customer` : `Find a ${nm} for the waiting customer`;
    case 'till': return playerHas(t.type) ? `Bring the ${nm} into the checkout ring` : `Fetch a ${nm} for the till`;
    case 'deliver': return player.held && t.boxes.includes(player.held) ? 'Carry it into the STOCK area by the pallets' : 'Carry the delivery boxes to the stockroom';
  }
  return '';
}
function taskTitle(t) {
  const nm = t.type ? TYPES[t.type].name : '';
  return ({ restock: `Restock ${nm}`, tidy: `Put back ${nm}`, clean: 'Clean spill', aisle: `Lift shelf ${shelves.indexOf(t.s) + 1}`, help: `Customer: ${nm}`, till: `Till: ${nm}`, walk: 'Walk to the marker', fight: `Break up fight ${t.f ? [t.f.a, t.f.b].filter(a => a.ejected).length : 0}/2`, deliver: `Delivery ${t.boxes ? t.boxes.filter(b => b.counted).length : 0}/${t.boxes ? t.boxes.length : 0}` })[t.kind];
}

// ---- customers
const bubbleTex = {};
function bubbleFor(type) {
  if (bubbleTex[type]) return bubbleTex[type];
  const img = ICON_IMG[type];
  const tex = canvasTex(128, 144, (g) => {
    g.fillStyle = '#fff'; g.strokeStyle = hex(C.ink); g.lineWidth = 7; g.lineJoin = 'round';
    rr(g, 8, 8, 112, 106, 26); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(50, 112); g.lineTo(64, 136); g.lineTo(78, 112); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(52, 104, 24, 10);
    if (img && img.complete) g.drawImage(img, 22, 16, 84, 84);
    else { g.fillStyle = hex(C.ink); g.font = '22px "Bagel Fat One"'; g.textAlign = 'center'; g.fillText(TYPES[type].name.slice(0, 7), 64, 66); }
    g.fillStyle = hex(C.sun); g.beginPath(); g.arc(104, 22, 18, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
    g.fillStyle = hex(C.ink); g.font = '28px "Bagel Fat One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 104, 24);
  });
  bubbleTex[type] = tex; return tex;
}
function showBubble(a, type) {
  if (!a.bubble) { a.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleFor(type), depthTest: false, transparent: true })); a.bubble.renderOrder = 11; scene.add(a.bubble); }
  a.bubble.material.map = bubbleFor(type); a.bubble.visible = true;
}
function hideBubble(a) { if (a.bubble) a.bubble.visible = false; }
function requestHelp(a, type) {
  if (a.request || game.state !== 'play') return;
  const life = a.ctype === 'impatient' ? Math.max(18, 32 - game.day * 2) : Math.max(26, 50 - game.day * 3);
  const nm = TYPES[type].name;
  a.request = addTask('help', { a, type, pri: 3, expire: now + life, penalty: 25, cause: a.ctype === 'impatient' ? `An impatient customer wants ${nm}, fast` : `A customer can't find the ${nm}` });
  showBubble(a, type); a.target = null; a.looked = false; popWord('EXCUSE ME!', a.body.position, C.sun);
}
function customerKind() {
  const d = game.day, r = Math.random();
  if (d >= 2 && r < 0.25) return 'gran';
  if (r < (d >= 2 ? 0.5 : 0.25)) return 'berry';
  return Math.random() < 0.5 ? 'sun' : 'sky';
}
function spawnCustomer(kind, x = ENTRANCE.x + rand(-0.4, 0.4), z = ENTRANCE.z + rand(-0.6, 0.6)) {
  const r = new Actor(kind, x, z, 'rival');
  r.think = rand(0, 1); r.pauseT = rand(0.3, 1.5); r.born = now; r.yaw = Math.PI / 2; newWants(r);
  if (Math.random() < 0.3) r.askAt = now + rand(6, 16);
  if (Math.random() < 0.3) { const c = carts.find(c => !c.holder && c.upright() && !c.items.length && hdist(c.body.position, r.body.position) < 5); if (c) r.takeCart(c); }
  return r;
}
function removeActor(a) {
  a.breakHolds();
  if (a.held) { const it = a.held; a.held = null; const p = a.body.position; it.release(V3(p.x, 0.6, p.z), V3(0, 0, 0), 0); }
  a.letGoCart();
  if (a.request) { const t = a.request; closeTask(t, null); }
  world.removeBody(a.body); scene.remove(a.root, a.shadow, a.ring); if (a.mark) scene.remove(a.mark); if (a.bubble) scene.remove(a.bubble);
  const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1);
}
function spawnDelivery(n) {
  const boxes = [];
  for (let i = 0; i < n; i++) { const b = new Item('supply', -13.7 + (i % 4) * 0.62, 0.3 + Math.floor(i / 4) * 0.48, 10.5, rand(-0.2, 0.2)); b.body.wakeUp(); boxes.push(b); }
  addTask('deliver', { boxes, pts: 0, pri: 1, cause: `A delivery of ${n} boxes is at the front door` });
  stamp('DELIVERY!', C.sun); puff({ x: -12.8, y: 0.5, z: 10.5 }, 10, true);
}

// ---- brawls: two customers go at each other until the clerk pulls them apart and throws them out
function startFight(a, b, tut = false) {
  const f = { a, b };
  for (const x of [a, b]) {
    if (x.request) closeTask(x.request, null);
    x.letGoCart(); x.askAt = 0; x.leaving = false; x.fight = f; x.pauseT = 0; x.target = null;
    if (x.held) { const it = x.held; x.held = null; const p = x.body.position; it.release(V3(p.x, 1.2, p.z), V3(rand(-1, 1), 2, rand(-1, 1)), 4); }
  }
  const mid = { x: (a.body.position.x + b.body.position.x) / 2, y: 0.5, z: (a.body.position.z + b.body.position.z) / 2 };
  popWord('FIGHT!', mid, C.berry); sfx('struggle', 0.7, 0.9);
  const n = shelfNear(mid);
  f.task = addTask('fight', { f, pri: 3, expire: tut ? 0 : now + Math.max(50, 80 - game.day * 3), penalty: 30, cause: `Two customers are fighting${n ? ' by aisle ' + n : ''}! Throw them out` });
  return f;
}
function shelfNear(p) { let best = 0, bd = 4.5; shelves.forEach((s, i) => { const d = hdist(s.body.position, p); if (d < bd) { bd = d; best = i + 1; } }); return best; }
function ejectFighter(a) {
  if (a.grabbedBy) { a.grabbedBy.grabbing = null; a.grabbedBy = null; }
  a.breakHolds(); a.ejected = true; a.leaving = true; a.grudge = null;
  if (a.down > 0) { a.down = 0.01; }
  popWord('OUT YOU GO!', a.body.position, C.berry); sfx('register', 0.5, 0.8); puff(a.body.position, 8, true);
}
// a product that comes to rest right by an empty place of its own on the shelf slides into it
function snapLoose() {
  for (const it of items) {
    if (it.state !== 'free' || it.prop || it.def.decor || !game.slots[it.type] || atHome(it)) continue;
    const q = it.body.position; if (q.y < 0.15 || it.body.velocity.length() > 0.3 || it.lastCause !== player) continue;
    for (const s of game.slots[it.type]) {
      const w = slotPos(s); if (Math.hypot(w.x - q.x, w.z - q.z) > 0.6 || Math.abs(w.y - q.y) > 0.35 || !slotEmpty(s)) continue;
      const sw = slotWorld(s); it.body.position.set(sw.pos.x, sw.pos.y + 0.02, sw.pos.z); it.body.quaternion.copy(sw.q); it.body.velocity.setZero(); it.body.angularVelocity.setZero(); it.home = s; it.sync();
      ring(sw.pos, C.lime); break;
    }
  }
}

// ---- the clerk acts on the store
function unpack(box, type, at) {
  const near = emptySlotsNear(type, at, 2.2)[0];
  if (!near) return 0;
  // fill the section you are standing at first, then the closest other empty places
  const np = slotPos(near);
  const slotsFree = emptySlotsNear(type, np, 99).sort((a, b) => ((a.sec === near.sec ? 0 : 50) + hdist(slotPos(a), np)) - ((b.sec === near.sec ? 0 : 50) + hdist(slotPos(b), np)));
  const n = Math.min(slotsFree.length, Math.round(T.box_units * (box.def.supply || 1)));
  for (let i = 0; i < n; i++) { const s = slotsFree[i]; const w = slotWorld(s); const it = new Item(type, w.pos.x, w.pos.y + 0.02, w.pos.z); it.body.quaternion.copy(w.q); it.home = s; it.sync(); it.body.sleep(); }
  if (player.held === box) player.held = null;
  if (box.state === 'cart' && box.cart) { const c = box.cart; c.items.splice(c.items.indexOf(box), 1); c.layout(); }
  const wp = new THREE.Vector3(); box.mesh.getWorldPosition(wp);
  box.counted = true; scene.attach(box.mesh); box.remove();
  puff(wp, 12, true); sfx('clatter', 0.8, 1.1); popWord('UNPACKED!', wp, C.sky);
  return n;
}
function liftShelf(s, by) {
  const cy = Math.cos(s.home.yaw), sy = Math.sin(s.home.yaw), h = s.home;
  const clearOut = (q, wide, out) => { const dx = q.x - h.x, dz = q.z - h.z; const lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
    if (Math.abs(lz) < wide && Math.abs(lx) < SH.L / 2 + 0.3) { const nz = lz >= 0 ? out : -out; q.x = h.x + lx * cy + nz * sy; q.z = h.z - lx * sy + nz * cy; return true; } return false; };
  // the stock that tumbled out goes back inside; goods with a home stay out for the clerk to put back
  for (const it of [...items]) if (it.state === 'free' && !it.home && !it.prop && hdist(it.body.position, h) < 3.4) it.remove();
  for (const it of items) if (it.state === 'free' && clearOut(it.body.position, 1.0, 1.05)) { it.body.position.y = 0.4; it.body.wakeUp(); }
  for (const a2 of actors) clearOut(a2.body.position, 1.0, 1.1);
  for (const c of carts) if (clearOut(c.body.position, 1.1, 1.2)) c.body.wakeUp();
  s.reset(); s.claimed = false; s.lift = 0; s.liftedBy = by; puff(s.body.position, 14, true); sfx('thud', 0.9, 0.7); shakeT = Math.max(shakeT, 0.2);
}
function onPlayerGot(it) {
  if (game.state !== 'play') return;
  const t = game.tasks.find(t => (t.kind === 'help' || t.kind === 'till') && t.type === it.type);
  if (t) hintNow(t.kind === 'help' ? `Hand the ${it.def.name} to the customer` : `Bring the ${it.def.name} into the checkout ring`);
  else if (it.def.supply) { const r = game.tasks.find(t => t.kind === 'restock'); hintNow(r ? `Carry the box to the ${TYPES[r.type].name} spot in ${placeName(r.type)}` : 'A supply box. Keep it for when a shelf runs low'); }
}
function playerHas(type) { return (player.held && player.held.type === type) || (player.cart && player.cart.items.some(i => i.type === type)); }
function countType(type) { let n = 0; for (const it of items) if (it.type === type && it.state !== 'gone') n++; return n; }
function bagAt(a, co) {
  const bag = [];
  const consider = (it) => {
    if (it.prop) return false;
    if (a === player) return game.tasks.some(t => t.kind === 'till' && t.co === co && t.type === it.type && !bag.some(b => b.type === it.type));
    return true;
  };
  if (a.held && consider(a.held)) bag.push(a.held);
  if (a.cart) for (const it of a.cart.items) if (consider(it)) bag.push(it);
  if (!bag.length) return;
  for (const it of bag) {
    if (a.held === it) a.held = null;
    if (a.cart) { const k = a.cart.items.indexOf(it); if (k >= 0) a.cart.items.splice(k, 1); }
    const wp = new THREE.Vector3(); it.mesh.getWorldPosition(wp);
    scene.attach(it.mesh); it.state = 'gone'; it.holder = null;
    const k = items.indexOf(it); if (k >= 0) items.splice(k, 1);
    co.rides.push({ m: it.mesh, t: 0, from: wp, delay: co.rides.length * 0.25 });
    if (a === player) { const t = game.tasks.find(t => t.kind === 'till' && t.co === co && t.type === it.type); if (t) closeTask(t, true, a.body.position); }
    else {
      const w = a.wants.indexOf(it.type); if (w >= 0) a.wants.splice(w, 1);
      a.pauseT = rand(1.5, 3.5); game.stats.sold++;
      if (!a.wants.length) a.leaving = true;
    }
  }
  if (a.cart) a.cart.layout();
  sfx('beep', 0.7); co.flash = 0.4;
  if (a === player) stamp('THANK YOU!', C.lime);
  a.target = null;
}
function addScore(n, pos, label) {
  game.score = Math.max(0, game.score + n); $('coinN').textContent = game.score;
  if (n > 0) sfx('coin', 0.6, rand(1, 1.15));
  const sp = toScreen({ x: pos.x, y: (pos.y || 0) + 1.6, z: pos.z }); const el = document.createElement('div'); el.className = 'floatc outl' + (n < 0 ? ' neg' : '');
  el.textContent = (n > 0 ? '+' : '') + n + (label ? ' ' + label : '');
  el.style.left = sp.x + 'px'; el.style.top = (sp.y - 30) + 'px'; hud.appendChild(el); setTimeout(() => el.remove(), 1000);
}
// the director looks at the store twice a second and writes down what needs doing
function directorTick() {
  const pp = player.body.position;
  // shelves running low
  for (const type of PRODUCT_KEYS) {
    const n = displayCount(type); let t = game.tasks.find(t => t.kind === 'restock' && t.type === type);
    const low = n <= 2;
    if (!t && low && emptySlotsNear(type, pp, 999).length) {
      const e = emptySlotsNear(type, pp, 999); const at = slotPos(e[Math.floor(e.length / 2)]);
      t = addTask('restock', { type, at: { x: at.x, y: at.y, z: at.z }, pri: n === 0 ? 3 : 2, cause: n === 0 ? `${TYPES[type].name} is sold out on the shelf` : `Only ${n} ${TYPES[type].name} left on the shelf` });
    }
    if (t) { t.pri = n === 0 ? 3 : 2; if (n >= 4) closeTask(t, null); }
  }
  // goods out of place
  let tidyOpen = openOf('tidy').length;
  for (const it of items) {
    if (it.state !== 'free' || !it.home || it.prop || it.def.decor || it.tidyTask) continue;
    if (atHome(it) || it.body.velocity.length() > 0.3) { it.offT = 0; continue; }
    it.offT = (it.offT || 0) + 0.5;
    if (it.offT >= 2 && tidyOpen < 4) {
      const by = causeOf(it); tidyOpen++;
      it.tidyTask = addTask('tidy', { it, type: it.type, pts: by === player ? 0 : TASK.tidy.pts, pri: 1,
        cause: by === player ? `You knocked a ${it.def.name} out of place` : by && by.role === 'rival' ? `A customer left a ${it.def.name} out of place` : `A ${it.def.name} fell off the shelf` });
    }
  }
  // spills
  for (const s of spills) if (!s.task && s.grow >= 1) s.task = addTask('clean', { s, pts: s.by === player ? 0 : TASK.clean.pts, pri: 2, cause: s.by === player ? `You broke a ${s.name || 'jar'}: mop it up` : `${s.name || 'Something'} spilled on the floor` });
  // fallen shelves block the aisle
  for (const s of shelves) if (!s.upright() && !s.task && s.downSince && now - s.downSince > 1) {
    const by = s.hitT && now - s.hitT < 10 ? s.hitBy : null;
    s.task = addTask('aisle', { s, pts: by === player ? 0 : TASK.aisle.pts, pri: 2, cause: by === player ? `You knocked shelf ${shelves.indexOf(s) + 1} over` : `Shelf ${shelves.indexOf(s) + 1} toppled and blocks the aisle` });
  }
  // the till asks for something a customer forgot
  if (now > game.nextTill) {
    game.nextTill = now + Math.max(25, 60 - game.day * 6) * rand(0.8, 1.2);
    const types = PRODUCT_KEYS.filter(k => countType(k) > 0 && !game.tasks.some(t => t.kind === 'till' && t.type === k));
    if (types.length && openOf('till').length < 2) {
      const type = pick(types), co = pick(checkouts), n = checkouts.indexOf(co) + 1;
      addTask('till', { type, co, pri: 3, expire: now + Math.max(32, 70 - game.day * 5), penalty: 20, cause: `A customer at till ${n} forgot the ${TYPES[type].name}` });
    }
  }
  if (now > game.nextDelivery) { game.nextDelivery = now + Math.max(50, 110 - game.day * 10); spawnDelivery(2 + Math.min(3, game.day - 1)); }
  // customers come in through the front door
  const cust = actors.filter(a => a.role === 'rival').length;
  if (now > game.nextCustomer) {
    game.nextCustomer = now + Math.max(5, 15 - game.day * 1.5) * rand(0.7, 1.3);
    if (cust < clamp(Math.round(T.rivals) + game.day - 1, 1, 10)) spawnCustomer(customerKind());
  }
  if (now > game.nextFight) {
    game.nextFight = now + Math.max(55, 120 - game.day * 8) * rand(0.8, 1.2);
    if (!openOf('fight').length) {
      const pool = actors.filter(a => a.role === 'rival' && !a.leaving && !a.fight && !a.request && a.down <= 0 && !a.grabbedBy);
      let pair = null, bd = 7;
      for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) { const d = hdist(pool[i].body.position, pool[j].body.position); if (d < bd) { bd = d; pair = [pool[i], pool[j]]; } }
      if (pair) startFight(pair[0], pair[1]); else game.nextFight = now + 15;
    }
  }
  if (now > game.rushAt) { game.rushAt = 1e9; stamp('RUSH HOUR!', C.berry); for (let i = 0; i < 3; i++) setTimeout(() => game.state === 'play' && spawnCustomer(customerKind()), i * 900); }
}
// every frame: does any open task count as done?
function updateTasks(dt) {
  const pp = player.body.position;
  for (const t of [...game.tasks]) {
    if (t.expire && now > t.expire) {
      if (t.kind === 'fight') { for (const a of [t.f.a, t.f.b]) { a.fight = null; a.grudge = null; a.leaving = true; } toast('The fighters stormed out. Customers complained'); }
      if (t.kind === 'help' && actors.includes(t.a)) { const a = t.a; popWord('HMPH!', a.body.position, C.berry); a.leaving = true; toast('A customer gave up waiting'); }
      closeTask(t, false, t.kind === 'help' ? t.a.body.position : pp); continue;
    }
    if (t.kind === 'restock') {
      const sup = playerSupply();
      if (sup && player.down <= 0 && hdist(pp, t.at) < 2.6 && unpack(sup, t.type, pp)) { if (displayCount(t.type) >= 3) closeTask(t, true, pp); }
      else for (const b of items) if (b.def.supply && b.state === 'free' && b.body.velocity.length() < 0.5 && hdist(b.body.position, t.at) < 2 && causeOf(b) === player) { if (unpack(b, t.type, b.body.position) && displayCount(t.type) >= 3) closeTask(t, true, pp); break; }
    } else if (t.kind === 'tidy') {
      const it = t.it;
      if (it.state === 'gone' || !items.includes(it)) { closeTask(t, null); continue; }
      if (it.state === 'free' && it.body.velocity.length() < 0.4) {
        if (atHome(it)) { closeTask(t, true, it.body.position); continue; }
        for (const s of game.slots[it.type] || []) { const q = slotPos(s); if (Math.hypot(q.x - it.body.position.x, q.z - it.body.position.z) < 0.35 && Math.abs(q.y - it.body.position.y) < 0.3) { it.home = s; closeTask(t, true, it.body.position); break; } }
      }
    } else if (t.kind === 'clean') {
      if (!spills.includes(t.s)) closeTask(t, t.s.mopBy === player ? true : null, { x: t.s.x, y: 0.3, z: t.s.z });
    } else if (t.kind === 'aisle') {
      if (t.s.upright()) closeTask(t, t.s.liftedBy === player ? true : null, t.s.body.position);
    } else if (t.kind === 'help') {
      const a = t.a; if (!actors.includes(a)) { closeTask(t, null); continue; }
      if (player.held && player.held.type === t.type && player.down <= 0 && hdist(pp, a.body.position) < 1.6 && a.down <= 0) {
        const it = player.held; player.held = null; a.hold(it); if (!a.wants.includes(it.type)) a.wants.unshift(it.type);
        popWord('THANKS!', a.body.position, C.lime); closeTask(t, true, a.body.position); a.pauseT = 0.5;
      }
    } else if (t.kind === 'till') {
      if (!countType(t.type) && !game.tasks.some(x => x.kind === 'restock' && x.type === t.type)) { /* nothing left anywhere: a restock will follow */ }
    } else if (t.kind === 'walk') {
      if (hdist(pp, t.at) < 0.9) closeTask(t, true, pp);
    } else if (t.kind === 'fight') {
      for (const a of [t.f.a, t.f.b]) {
        if (a.ejected || !actors.includes(a)) continue;
        if (hdist(a.body.position, EXIT) < EXIT.r) ejectFighter(a);
      }
      if ([t.f.a, t.f.b].every(a => a.ejected || !actors.includes(a))) closeTask(t, true, { x: EXIT.x, y: 0.5, z: EXIT.z });
    } else if (t.kind === 'deliver') {
      for (const b of t.boxes) {
        if (b.counted) continue;
        if (b.state === 'gone' || !items.includes(b)) { b.counted = true; addScore(TASK.deliver.pts, pp, 'STOCKED'); continue; }
        if (b.state === 'free' && inStock(b.body.position) && b.body.velocity.length() < 0.5) { b.counted = true; addScore(TASK.deliver.pts, b.body.position, 'STOCKED'); }
      }
      if (t.boxes.every(b => b.counted)) closeTask(t, true, pp);
    }
  }
  // the clerk mops a spill: only with the mop in hand, by moving its head (or their feet) over the spill
  const mopIt = player.held && player.held.def.mop && player.down <= 0;
  const pf = player.facing(), head = { x: pp.x + pf.x * 0.8, z: pp.z + pf.z * 0.8 };
  for (const s of [...spills]) {
    if (s.grow < 1 || player.down > 0) continue;
    const onIt = Math.hypot(s.x - pp.x, s.z - pp.z) < s.r + 0.2, headOn = Math.hypot(s.x - head.x, s.z - head.z) < s.r + 0.3;
    if (!mopIt) { if (onIt && now - (game.mopHintT || 0) > 4 && game.state === 'play') { game.mopHintT = now; hintNow('You need the mop to clean this. Grab one by a yellow bucket'); hintHold = 3; } continue; }
    if (onIt || headOn) {
      s.mop += dt * (player.speed > 0.8 ? 1.7 : 0.8); s.mopBy = player;
      if (Math.random() < dt * 10) puff({ x: head.x + rand(-.25, .25), y: 0.1, z: head.z + rand(-.25, .25) }, 1, false);
      if (s.mop > 2.2) { removeSpill(s); sfx('slip', 0.4, 1.6); popWord('SPARKLING!', { x: s.x, y: 0, z: s.z }, C.sky); }
    }
  }
  // the clerk heaves a fallen shelf back up by pushing into it
  game.liftK = 0;
  for (const s of shelves) {
    if (s.upright()) { s.lift = 0; continue; }
    const h = s.home, cy = Math.cos(h.yaw), sy = Math.sin(h.yaw), dx = pp.x - h.x, dz = pp.z - h.z;
    const lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
    const near = Math.abs(lx) < SH.L / 2 + 0.8 && Math.abs(lz) < 2.7;
    const ix = player.input.x, iz = player.input.z, il = Math.hypot(ix, iz);
    const sp = s.body.position, toward = (sp.x - pp.x) * ix + (sp.z - pp.z) * iz > 0;
    if (near && il > 0.3 && toward && player.down <= 0 && !player.held && !player.grabbedBy) {
      s.lift = (s.lift || 0) + dt; game.liftK = Math.max(game.liftK, s.lift / 1.4); player.pop = Math.max(player.pop, 0.25);
      if (Math.floor(s.lift / 0.45) !== Math.floor((s.lift - dt) / 0.45)) { popWord('HEAVE!', pp, C.sun); sfx('struggle', 0.4, 1.2); }
      if (s.lift > 1.4) liftShelf(s, player);
    } else s.lift = Math.max(0, (s.lift || 0) - dt * 0.5);
  }
  // waiting customers wear a speech bubble
  for (const a of actors) if (a.bubble && a.bubble.visible) {
    const p = a.body.position, t = a.request, left = t && t.expire ? (t.expire - now) : 99;
    const s = 0.82 + (left < 8 ? Math.abs(Math.sin(now * 8)) * 0.15 : Math.sin(now * 3) * 0.04);
    a.bubble.scale.set(s, s * 1.12, 1); a.bubble.position.set(p.x, p.y + 1.55, p.z);
  }
}
function storeCondition() {
  const mess = items.filter(it => it.state === 'free' && it.home && !it.prop && !it.def.decor && !atHome(it)).length;
  const fallen = shelves.filter(s => !s.upright()).length, empty = PRODUCT_KEYS.filter(k => displayCount(k) === 0).length;
  return clamp(Math.round(100 - spills.length * 6 - mess * 2 - fallen * 12 - empty * 8), 0, 100);
}
function shiftTick(dt) {
  if (game.state !== 'play') return;
  game.directorT -= dt; if (game.directorT <= 0) { game.directorT = 0.5; if (!game.tutorial) directorTick(); snapLoose(); }
  updateTasks(dt);
  if (game.tutorial) tutTick(dt);
}


// ------------------------------------------------------------------ the training: day 1 teaches one job at a time
// each step zooms the camera onto what matters, says in one line what to do, and waits until the clerk has done it
const KEYS = () => isTouch ? { move: 'Drag on the left side of the screen', grab: 'the yellow GRAB button', drop: 'the white DROP button' }
  : { move: 'Use WASD or the arrow keys', grab: 'J (or Space)', drop: 'G' };
function freeSpotNear(p, r0, r1) {
  for (let k = 0; k < 80; k++) {
    const a = rand(0, Math.PI * 2), r = rand(r0, r1), x = clamp(p.x + Math.cos(a) * r, -HX + 1.5, HX - 1.5), z = clamp(p.z + Math.sin(a) * r, -HZ + 1.5, HZ - 1.5);
    const [i, j] = cellOf(x, z); let ok = true;
    for (let dj = -1; dj <= 1 && ok; dj++) for (let di = -1; di <= 1; di++) { const a2 = clamp(i + di, 0, GW - 1), b2 = clamp(j + dj, 0, GD - 1); if (navGrid[b2 * GW + a2]) { ok = false; break; } }
    if (ok && !spills.some(s => hdist(s, { x, z }) < 1.5) && !inStock({ x, z })) return { x, y: 0, z };
  }
  return { x: 2.4, y: 0, z: 3.4 };
}
const STOCK_MID = { x: -12.2, y: 0.4, z: -9.0 };
const TUT = [
  { enter(d) { d.t = addTask('walk', { at: { x: 2.4, y: 0, z: 3.4 }, pts: 0, cause: 'Walk to the yellow marker' }); },
    focus: (d) => [d.t.at], text: () => `${KEYS().move} to walk. Go to the yellow marker.`, done: (d) => !game.tasks.includes(d.t) },
  { enter(d) {
      const pp = player.body.position; let best = null, bd = 1e9;
      for (const it of items) if (it.state === 'free' && it.home && it.home.shelf && !it.prop && !it.def.filler && atHome(it)) { const dd = hdist(it.body.position, pp); if (dd < bd) { bd = dd; best = it; } }
      const it = best; d.it = it;
      const st = slotWorld(it.home).stand, sh = it.home.shelf.body.position; const ox = st.x - sh.x, oz = st.z - sh.z, ol = Math.hypot(ox, oz) || 1;
      it.body.position.set(st.x + ox / ol * 0.5, typeHeight(it.def) / 2 + 0.03, st.z + oz / ol * 0.5); it.body.quaternion.setFromEuler(0, 0.6, 0);
      it.body.velocity.setZero(); it.body.wakeUp(); it.sync(); puff(it.body.position, 6, false); sfx('thud', 0.6);
      d.t = addTask('tidy', { it, type: it.type, pts: TASK.tidy.pts, pri: 1, cause: `A ${it.def.name} fell on the floor` }); it.tidyTask = d.t;
    },
    focus: (d) => [d.it.body.position], text: (d) => `A ${d.it.def.name} fell on the floor. Walk up to it and press ${KEYS().grab} to pick it up.`,
    done: (d) => player.held === d.it || !game.tasks.includes(d.t) },
  { focus: (d) => [slotPos(d.it.home)],
    text: (d) => player.held === d.it ? `Every product has its own shelf: look for the tag with the ${d.it.def.name} picture. Stand next to it and press ${KEYS().drop}: it slots back in.`
      : `Pick the ${d.it.def.name} up again with ${KEYS().grab}, then ${KEYS().drop} it by its shelf tag.`,
    done: (d) => !game.tasks.includes(d.t) },
  { enter(d) {
      const p = freeSpotNear(player.body.position, 2.2, 3.4); d.s = addSpill('jam', p.x, p.z, 0.75, null, 'Jam'); puff({ x: p.x, y: 0.4, z: p.z }, 10, true); sfx('splat', 0.9);
      d.t = addTask('clean', { s: d.s, pts: TASK.clean.pts, pri: 2, cause: 'A jar of jam smashed on the floor' }); d.s.task = d.t;
    },
    focus: (d) => [d.s, nearestUnit('mop', d.s).body.position],
    text: () => `Jam on the floor! You can only clean with the mop: walk to a mop (by a yellow bucket) and press ${KEYS().grab}.`,
    done: (d) => (player.held && player.held.def.mop) || !game.tasks.includes(d.t) },
  { focus: (d) => [d.s],
    text: () => player.held && player.held.def.mop ? 'Now walk back and forth over the spill to mop it up.' : `Pick the mop up again with ${KEYS().grab}.`,
    done: (d) => !game.tasks.includes(d.t) },
  { enter(d) {
      const pp = player.body.position; let type = null, bd = 1e9;
      for (const k of PRODUCT_KEYS) { if (k === 'melon' || DISPLAYS[k] || k === d.it.type) continue; for (const sl of game.slots[k]) { if (!sl.shelf) continue; const dd = hdist(slotPos(sl), pp); if (dd < bd) { bd = dd; type = k; } } }
      for (const it of [...items]) if (it.type === type && it.state === 'free' && it.home && it.home.shelf) { puff(it.body.position, 2, false); it.remove(); }
      const e = emptySlotsNear(type, pp, 999); const at = slotPos(e[Math.floor(e.length / 2)]); d.type = type;
      d.t = addTask('restock', { type, at: { x: at.x, y: at.y, z: at.z }, pri: 3, cause: `${TYPES[type].name} is sold out on the shelf` });
    },
    focus: (d) => [d.t.at, STOCK_MID],
    text: (d) => (player.held && player.held.def.mop ? `The ${TYPES[d.type].name} shelf is empty. Put the mop down with ${KEYS().drop}, then grab` : `The ${TYPES[d.type].name} shelf is empty. Grab`) + ` a supply box from the STOCK area, where the pallets are.`,
    done: (d) => !!playerSupply() || !game.tasks.includes(d.t) },
  { focus: (d) => [d.t.at],
    text: (d) => playerSupply() ? `Carry the box to the empty ${TYPES[d.type].name} shelf. It unpacks by itself when you get close.` : 'Grab a supply box from the STOCK area again.',
    done: (d) => !game.tasks.includes(d.t) },
  { enter(d) { spawnDelivery(2); d.t = openOf('deliver').slice(-1)[0]; },
    focus: (d) => [d.t.boxes[0].body.position, STOCK_MID],
    text: () => `A delivery came in by the front door. Carry each box into the STOCK area and press ${KEYS().drop}: boxes line up neatly on the pallets.`,
    done: (d) => !game.tasks.includes(d.t) },
  { enter(d) {
      const pp = player.body.position; let best = null, bd = 1e9;
      for (const it of items) if (it.state === 'free' && !it.prop && !it.def.filler && it.type !== 'melon' && atHome(it)) { const dd = hdist(it.body.position, pp); if (dd < bd) { bd = dd; best = it; } }
      d.type = best ? best.type : 'soda'; d.unit = best;
      const sp = freeSpotNear(pp, 2.4, 3.6); const a = spawnCustomer('sun', sp.x, sp.z); a.letGoCart(); a.askAt = 0; a.pauseT = 0; d.a = a;
      requestHelp(a, d.type); d.t = a.request; if (d.t) { d.t.expire = 0; d.t.penalty = 0; }
    },
    focus: (d) => [d.a.body.position, d.unit ? d.unit.body.position : d.a.body.position],
    text: (d) => player.held && player.held.type === d.type ? `Walk up to the customer with the ${TYPES[d.type].name}: they take it from you.` : `A customer needs help: the bubble shows what. Grab a ${TYPES[d.type].name} from its shelf and bring it to them.`,
    done: (d) => !d.t || !game.tasks.includes(d.t) },
  { enter(d) {
      const a = spawnCustomer('berry', -11.3, 5.4), b = spawnCustomer('sky', -10.5, 6.1);
      for (const x of [a, b]) { x.letGoCart(); x.askAt = 0; }
      d.f = startFight(a, b, true); d.t = d.f.task;
    },
    focus: (d) => [d.f.a.body.position, EXIT],
    text: (d) => player.grabbing && player.grabbing.fight === d.f ? `Got one! Drag them onto the red EXIT mat by the front door, or press ${KEYS().grab} again to throw them there.`
      : `Two customers are fighting! Walk up to one and press ${KEYS().grab} to pull them apart. Throw both of them out through the EXIT.`,
    done: (d) => !game.tasks.includes(d.t) },
  { enter(d) { stamp('TRAINED!', C.lime); for (let i = 0; i < 4; i++) puff({ x: player.body.position.x + rand(-1, 1), y: 1, z: player.body.position.z + rand(-1, 1) }, 8, true); d.end = now + 4; sfx('register', 0.8); },
    focus: () => [], text: () => 'Training done! Next comes a real shift: tasks pop up on your list as the store gets busy.', done: (d) => now > d.end },
];
function tutStart() { game.tut = { i: -1, d: {} }; $('tut').classList.remove('hidden'); tutNext(); }
function tutNext() {
  const tu = game.tut; tu.i++;
  if (tu.i >= TUT.length) { endRun(); return; }
  const st = TUT[tu.i]; tu.t = 0; tu.ok = 0;
  if (st.enter) st.enter(tu.d);
  tu.focus = (st.focus ? st.focus(tu.d) : []).filter(Boolean).map(p => ({ p, t: 2.1 }));
  tu.text = ''; renderTut(true); if (tu.i) sfx('alert', 0.5, 1.2);
  try { mb?.event?.('training_step', { step: tu.i + 1 }); } catch (e) {}
}
function tutFocus() { const tu = game.tut; return tu && tu.focus && tu.focus.length ? tu.focus[0].p : null; }
function renderTut(fresh) {
  const tu = game.tut, st = TUT[tu.i]; const txt = st.text(tu.d);
  if (txt !== tu.text) { tu.text = txt; $('tutT').textContent = txt; }
  $('tutN').textContent = tu.i < TUT.length - 1 ? `TRAINING ${tu.i + 1}/${TUT.length - 1}` : 'TRAINING';
  if (fresh) { const el = $('tut'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  $('tut').classList.toggle('look', !!tutFocus());
}
function tutTick(dt) {
  const tu = game.tut; if (!tu) return; tu.t += dt;
  if (tu.focus.length) { tu.focus[0].t -= dt; if (tu.focus[0].t <= 0) tu.focus.shift(); }
  const st = TUT[tu.i];
  if (tu.ok) { tu.ok -= dt; if (tu.ok <= 0) tutNext(); return; }
  if (tu.t > 0.6 && st.done(tu.d)) { tu.ok = tu.i < TUT.length - 1 ? 0.9 : 0.01; if (tu.i < TUT.length - 1) { popWord('NICE!', player.body.position, C.lime); sfx('coin', 0.7, 1.2); } }
  tu.rt = (tu.rt || 0) - dt; if (tu.rt <= 0) { tu.rt = 0.25; renderTut(false); }
}

// ------------------------------------------------------------------ HUD
const $ = (id) => document.getElementById(id);
const hud = $('hud');
const ICONS = {}, ICON_IMG = {}, ICON_CANVAS = {};
function makeIcons() {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(96, 96); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping;
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0x88aaaa, 2)); const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(-2, 3, 2); sc.add(dl);
  const cam = new THREE.OrthographicCamera(-0.3, 0.3, 0.3, -0.3, 0.1, 10);
  for (const k of [...PRODUCT_KEYS, ...FILLER_KEYS, 'supply']) {
    const m = buildTypeMesh(k); sc.add(m); const box = new THREE.Box3().setFromObject(m); const s = box.getSize(new THREE.Vector3()); const c = box.getCenter(new THREE.Vector3());
    const e = Math.max(s.x, s.y, s.z) * 0.62; Object.assign(cam, { left: -e, right: e, top: e, bottom: -e }); cam.updateProjectionMatrix();
    cam.position.set(c.x + 1.2, c.y + 1.0, c.z + 2); cam.lookAt(c);
    r.render(sc, cam); ICONS[k] = r.domElement.toDataURL(); const im = new Image(); im.src = ICONS[k]; ICON_IMG[k] = im; sc.remove(m);
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; cv.getContext('2d').drawImage(r.domElement, 0, 0); ICON_CANVAS[k] = cv;
  }
  r.dispose(); r.forceContextLoss?.();
}
makeIcons();
const GLYPH = {
  clean: '<svg viewBox="0 0 24 24"><path d="M12 3c3 5 6 8 6 11.5A6 6 0 0 1 6 14.5C6 11 9 8 12 3z" fill="#fff"/></svg>',
  aisle: '<svg viewBox="0 0 24 24"><path d="M4 18h16M6 18V7m12 11V7M6 11h12M6 15h12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 4l3 3-3 3" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
  fight: '<svg viewBox="0 0 24 24"><path d="M13 2L5 14h6l-2 8 9-13h-6z" fill="#fff"/></svg>',
  walk: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="none" stroke="#fff" stroke-width="3"/><circle cx="12" cy="12" r="2" fill="#fff"/></svg>',
  deliver: '<svg viewBox="0 0 24 24"><path d="M4 8l8-4 8 4v9l-8 4-8-4z" fill="#fff"/><path d="M4 8l8 4 8-4M12 12v9" stroke="#C98E55" stroke-width="1.8" fill="none"/></svg>',
};
function taskIcon(t) {
  const badge = t.kind === 'restock' ? '<i class="bd">+</i>' : t.kind === 'help' ? '<i class="bd">?</i>' : t.kind === 'till' ? '<i class="bd">$</i>' : '';
  if (t.type && ICONS[t.type]) return `<span class="ic"><img src="${ICONS[t.type]}" alt="">${badge}</span>`;
  return `<span class="ic gl" style="background:${hex(TASK[t.kind].col)}">${GLYPH[t.kind] || ''}</span>`;
}
// the list stays small however busy the store gets: the job you are on sits on top with its reason, a few more follow
// as one-liners, and everything else folds into little chips (one per kind of job, with a count). Tap the chips to see
// the whole list; tap HIDE to fold it down to the current job alone
let listView = 'auto';   // auto | min | open
function listCap() { if (listView === 'open') return 99; if (listView === 'min') return 1; const h = innerHeight; return h < 470 ? 3 : h < 760 ? 4 : 5; }
function renderList() {
  const el = $('lines'); const keepScroll = el.scrollTop; el.innerHTML = ''; const chips = $('chips'); chips.innerHTML = '';
  const list = sortedTasks(), cur = game.state === 'play' ? currentTask() : null;
  $('receipt').classList.toggle('min', listView === 'min'); el.classList.toggle('open', listView === 'open');
  $('tcount').textContent = list.length || ''; $('rTog').innerHTML = listView === 'auto' ? 'HIDE &#9650;' : listView === 'min' ? 'SHOW &#9660;' : 'LESS &#9650;';
  if (!list.length) el.innerHTML = '<div class="line idle"><span class="nm">All clear. Keep an eye on the store!</span></div>';
  const ordered = cur ? [cur, ...list.filter(t => t !== cur)] : list;
  const cap = listCap();
  ordered.slice(0, cap).forEach((t) => {
    const d = document.createElement('div'); d.className = 'line' + (t === cur ? ' target' : '') + (t.pri >= 3 ? ' urgent' : '');
    let h = `${taskIcon(t)}<span class="nm">${taskTitle(t)}</span>`;
    if (t.expire) { const k = clamp((t.expire - now) / (t.expire - t.made), 0, 1); h += `<b class="tm${k < 0.3 ? ' low' : ''}"><i style="width:${(k * 100).toFixed(0)}%"></i></b>`; }
    if (t === cur) h += `<span class="cs">${t.cause}</span>`;
    d.innerHTML = h;
    d.addEventListener('pointerdown', (e) => { e.stopPropagation(); game.pick = t.id; hintHold = 0; if (listView === 'open') listView = 'auto'; renderList(); });
    el.appendChild(d);
  });
  const rest = ordered.slice(cap);
  if (rest.length && listView !== 'min') {
    const groups = new Map();
    for (const t of rest) { const k = t.kind; const g = groups.get(k) || { t, n: 0, hot: false }; g.n++; g.hot = g.hot || t.pri >= 3; groups.set(k, g); }
    const sorted = [...groups.values()].sort((a, b) => (b.hot - a.hot) || (b.n - a.n));
    const maxChips = innerWidth < 700 || innerHeight < 470 ? 4 : 6;
    sorted.slice(0, maxChips).forEach(g => {
      const t = g.t; const ic = t.type && ICONS[t.type] ? `<img src="${ICONS[t.type]}" alt="">` : `<span class="g" style="background:${hex(TASK[t.kind].col)}">${GLYPH[t.kind] || ''}</span>`;
      chips.insertAdjacentHTML('beforeend', `<span class="chip${g.hot ? ' hot' : ''}" title="${t.kind}">${ic}${g.n}</span>`);
    });
    const left = sorted.slice(maxChips).reduce((s, g) => s + g.n, 0);
    chips.insertAdjacentHTML('beforeend', `<span class="chip more">${left ? '+' + left + ' ' : ''}ALL &#9660;</span>`);
  }
  if (listView === 'open') el.scrollTop = keepScroll;
  $('rc').textContent = `DAY ${game.day}`;
}
$('chips').addEventListener('pointerdown', (e) => { e.stopPropagation(); listView = 'open'; renderList(); });
$('rSub').addEventListener('pointerdown', (e) => { e.stopPropagation(); listView = listView === 'auto' ? 'min' : 'auto'; renderList(); });
$('rHead').addEventListener('pointerdown', (e) => { e.stopPropagation(); listView = listView === 'auto' ? 'min' : 'auto'; renderList(); });
addEventListener('resize', () => { if (game.state === 'play') renderList(); });
let stampTimer = 0;
function stamp(text, col) {
  const s = $('stamp'); s.textContent = text; s.style.color = hex(col === C.sun ? C.ink : col);
  s.style.background = col === C.sun ? hex(C.sun) : 'rgba(255,251,241,.9)';
  s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); sfx('stamp', 0.7);
}
function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; $('toasts').appendChild(el); setTimeout(() => el.remove(), 2200); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); }
let hintText = '', hintHold = 0;
function hintNow(t) { hintText = t; hintHold = 2.5; $('hint').textContent = t; }
function toScreen(p) {
  const v = new THREE.Vector3(p.x, p.y, p.z).project(camera);
  return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, on: Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05, nx: v.x, ny: v.y };
}
function drawSndBtn() {
  $('sndBtn').innerHTML = soundOn
    ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#17161C"/><path d="M16 8c2 2 2 6 0 8M18.5 5.5c3.5 3.5 3.5 9.5 0 13" stroke="#17161C" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#17161C"/><path d="M16 9l6 6M22 9l-6 6" stroke="#FF4F9A" stroke-width="2.6" stroke-linecap="round"/></svg>';
}
$('sndBtn').addEventListener('pointerdown', (e) => { e.stopPropagation(); unlock(); soundOn = mb?.sound ? mb.sound.toggle() : !soundOn; localStorage.setItem('lastone_sound', soundOn ? '1' : '0'); applySound(); });
applySound();

// ------------------------------------------------------------------ input
const keys = new Set();
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('touch');
for (const el of document.querySelectorAll(isTouch ? '.kb' : '.tc')) el.style.display = 'none';
// phones play in landscape: held upright, a card asks to turn the phone and the game waits (paused) behind it
let rotateOn = false;
function checkRotate() {
  const want = isTouch && innerHeight > innerWidth;
  if (want === rotateOn) return;
  rotateOn = want; $('rotate').classList.toggle('on', want);
  if (want) { keys.clear(); stick.id = null; stick.x = stick.y = 0; stickEl.style.display = 'none'; game.charge = 0;
    if (game.state === 'play' && !game.paused) { game.paused = 'rotate'; window.mindblown?.run?.pause(); } }
  else if (game.paused === 'rotate') { game.paused = false; window.mindblown?.run?.resume(); }
}
function tryLock() { try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch (e) {} }
addEventListener('keydown', (e) => {
  if (e.repeat || rotateOn) return; const k = e.code; keys.add(k);
  if (game.state === 'title' && (k === 'Space' || k === 'Enter')) { e.preventDefault(); startRun(); return; }
  if (game.state === 'end' && (k === 'Enter' || k === 'Space') && now - game.endAt > 1.2) { e.preventDefault(); startRun(); return; }
  if (game.state !== 'play' || game.paused) { if (k === 'Escape' && game.paused) closeHelp(); return; }
  const act = k === 'Space' || k === 'KeyJ' || k === 'KeyE' || k === 'KeyK' || k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyQ' || k === 'KeyL' || k === 'KeyF';
  if (act && playerMash(k === 'Space' || k === 'KeyJ' || k === 'KeyE')) { e.preventDefault(); return; }
  if (k === 'Space' || k === 'KeyJ' || k === 'KeyE') { e.preventDefault(); grabDown(); }
  if (k === 'KeyG' || k === 'KeyC') { e.preventDefault(); player.input.drop = true; game.charge = 0; }
  if (k === 'KeyK' || k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyQ') { e.preventDefault(); player.input.shove = true; }
  if (k === 'KeyL' || k === 'KeyF') { e.preventDefault(); player.input.slap = true; }
  if (k === 'Tab') { e.preventDefault(); const l = sortedTasks(); if (l.length) { const c = currentTask(); game.pick = l[(l.indexOf(c) + 1) % l.length].id; hintHold = 0; renderList(); } }
  if (k === 'Escape' || k === 'KeyH') openHelp();
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyE') grabUp(); });
// GRAB while holding an item: press to wind up, release to throw. A quick tap throws as before; holding it longer throws harder
function grabDown() {
  if (player.held && !player.grabbing) { game.charge = now; return; }
  player.input.grab = true;
}
function grabUp() {
  if (!game.charge) return;
  const held = now - game.charge; game.charge = 0;
  if (game.state !== 'play' || !player.held) return;
  player.input.throwPow = 1 + clamp((held - 0.15) / 0.75, 0, 1) * 0.9;
}
function chargeK() { return game.charge ? clamp((now - game.charge - 0.15) / 0.75, 0, 1) : 0; }
addEventListener('blur', () => keys.clear());
const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
const stickEl = $('stick'), knob = stickEl.querySelector('i');
canvas.addEventListener('pointerdown', (e) => {
  if (game.state !== 'play' || stick.id !== null) return;
  if (e.pointerType === 'mouse') return;
  stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
  stickEl.style.display = 'block'; stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px'; knob.style.transform = '';
});
addEventListener('pointermove', (e) => {
  if (e.pointerId !== stick.id) return;
  let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy), R = 50;
  if (d > R) { dx *= R / d; dy *= R / d; }
  stick.x = dx / R; stick.y = dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
});
const endStick = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; stickEl.style.display = 'none'; };
addEventListener('pointerup', endStick); addEventListener('pointercancel', endStick);
function bindBtn(el, fn, upFn) {
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); el.classList.add('on'); fn(); });
  const off = () => { if (el.classList.contains('on') && upFn) upFn(); el.classList.remove('on'); }; el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
  el.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
}
bindBtn($('bGrab'), () => { if (game.state === 'play' && !game.paused && !playerMash(true)) grabDown(); }, () => grabUp());
bindBtn($('bDrop'), () => { if (game.state === 'play' && !game.paused && !playerMash(false)) { player.input.drop = true; game.charge = 0; } });
bindBtn($('bShove'), () => { if (game.state === 'play' && !game.paused && !playerMash(false)) player.input.shove = true; });
bindBtn($('bSlap'), () => { if (game.state === 'play' && !game.paused && !playerMash(false)) player.input.slap = true; });
// every button press counts at once while you are down, held or in a tug of war (mashing)
function playerMash(isGrab) {
  if (!player || game.state !== 'play' || game.paused) return false;
  if (now < (game.mashGrace || 0)) return true;   // presses still mashing after a tug ends do nothing
  if (player.tug) { if (isGrab) { const t = player.tug; t.p += (t.a === player ? 1 : -1) * 0.12; player.pop = 0.5; } return true; }
  if (player.down > 0) { player.down -= 0.22; player.pop = 0.6; return true; }   // recover: get up sooner
  if (player.grabbedBy) { player.escape += 0.2; player.pop = 0.5; return true; }   // wriggle free
  return false;
}
function readPlayerInput() {
  let sx = 0, sy = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) sy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) sy += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) sx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) sx += 1;
  if (stick.id !== null) { sx += stick.x; sy += stick.y; }
  const l = Math.hypot(sx, sy); if (l > 1) { sx /= l; sy /= l; }
  // screen to ground: up on screen is SCREEN_UP, right is SCREEN_RIGHT
  player.input.x = SCREEN_RIGHT.x * sx - SCREEN_UP.x * sy;
  player.input.z = SCREEN_RIGHT.z * sx - SCREEN_UP.z * sy;
}

// ------------------------------------------------------------------ run lifecycle
async function loadBest() {
  try {
    const s = await mb?.load?.('progress'); game.saved = s; const v = s?.value;
    if (v && v.schemaVersion === 2) { game.best = v.best || 0; game.day = Math.max(1, v.day || 1); game.records = v.records || {}; }
    else { game.best = 0; game.day = 1; game.records = {}; }   // the old shopping-trip coins are a different game: start the clerk fresh
  } catch (e) { game.best = game.best || 0; }
  if (game.state === 'title') { $('playBtn').textContent = game.day === 1 ? 'START TRAINING' : `START DAY ${game.day}`; $('trainBtn').classList.toggle('hidden', game.day === 1); }
}
const bestLoaded = loadBest();
const DAY_NEWS = { 1: 'Customers come in, shop and make a mess. Keep the store running!', 2: 'Customers come in, shop and make a mess. Watch for deliveries, clumsy shoppers and fights!', 3: 'New today: rush hour halfway through the shift' };
function startRun(opts) {
  if (rotateOn) return;
  unlock(); tryLock();
  $('title').classList.add('hidden'); $('endOv').classList.add('hidden'); hud.classList.remove('hidden');
  game.day = game.day || 1;
  game.tutorial = !!(opts && opts.tutorial === true) || game.day === 1; game.tut = null;
  $('tut').classList.add('hidden'); $('hint').classList.toggle('hidden', game.tutorial);
  document.querySelector('#timer i').textContent = game.tutorial ? 'STEP' : 'SHIFT';
  populate();
  game.charge = 0; game.toldCarry = false;
  game.state = 'play'; game.time = T.shift_seconds; game.score = 0; game.startedAt = now; game.paused = false;
  game.stats = { done: 0, missed: 0, sold: 0, complaints: 0, kinds: {} };
  game.nextCustomer = now + 3; game.nextTill = now + rand(12, 20); game.directorT = 0.5;
  game.nextDelivery = game.day >= 2 ? now + 40 : 1e9; game.rushAt = game.day >= 3 ? now + T.shift_seconds * 0.5 : 1e9;
  game.nextFight = game.day >= 2 ? now + rand(45, 75) : 1e9;
  for (const a of actors) a.born = now;
  $('coinN').textContent = '0'; renderList();
  camAreaGoal = 160;
  window.mindblown?.run?.start();
  startBgm();
  if (game.tutorial) { stamp('TRAINING', C.sun); tutStart(); return; }
  stamp(`DAY ${game.day}`, C.sun);
  setTimeout(() => game.state === 'play' && toast(DAY_NEWS[Math.min(game.day, 3)] || 'Busier than ever today'), 900);
  hintNow(isTouch ? 'Drag on the left to move. Your tasks are on the list.' : 'WASD to move, J to grab, G to drop. Tasks are on the list.');
  hintHold = 5;
}
function gradeOf(score) {
  const expect = (220 + game.day * 120) * (T.shift_seconds / 300);
  const r = score / expect; return r >= 1.6 ? 'S' : r >= 1.2 ? 'A' : r >= 0.85 ? 'B' : r >= 0.5 ? 'C' : 'D';
}
async function endRun() {
  if (game.state !== 'play') return;
  game.state = 'end'; game.endAt = now;
  const secs = Math.round(now - game.startedAt);
  // what is still open at closing time counts as missed
  for (const t of [...game.tasks]) closeTask(t, false);
  const cond = storeCondition(), bonus = Math.round(cond * 2 * Math.min(1, game.stats.done / (3 + game.day)));   // a tidy store only pays if you worked to keep it so
  game.score += bonus; $('coinN').textContent = game.score;
  const grade = gradeOf(game.score);
  game.result = { score: game.score, bonus, cond, grade, done: game.stats.done, missed: game.stats.missed, day: game.day, complaints: game.stats.complaints || 0 };
  const tut = game.tutorial; game.result.tutorial = tut; $('tut').classList.add('hidden'); slotGhost.visible = false;
  if (!tut) stamp('END OF SHIFT', C.berry); sfx('register', 1);
  window.mindblown?.run?.end({ seconds: secs, score: game.score, day: game.day, done: game.stats.done, missed: game.stats.missed, grade: tut ? 'training' : grade, training: tut });
  try { if (tut) mb?.event?.('training_done'); else { mb?.event?.('shift_end', { day: game.day, grade }); mb?.event?.('shift_score', { value: game.score }); } } catch (e) {}
  const dayWas = game.day; if (!tut || game.day === 1) game.day++;   // a poor shift never ends the game: tomorrow always comes
  setTimeout(showEnd, 1500);
  try {
    await bestLoaded;
    game.newBest = !tut && game.score > game.best; if (game.newBest) game.best = game.score;
    game.records = game.records || {}; if (!tut) game.records[dayWas] = Math.max(game.records[dayWas] || 0, game.score);
    if (mb?.save) await mb.save('progress', { schemaVersion: 2, best: game.best, day: game.day, records: game.records });
  } catch (e) {}
  try { if (!tut) await mb?.leaderboard?.submit('shift_score', game.score, { label: 'Best shift score' }); } catch (e) {}
  loadBoard();
}
function showEnd() {
  const r = game.result;
  $('endH').textContent = r.tutorial ? 'TRAINING DONE' : `DAY ${r.day} DONE`;
  $('eGrade').textContent = r.tutorial ? 'OK' : r.grade; $('eGrade').className = 'grade g' + (r.tutorial ? 'S' : r.grade);
  $('eGrade').style.fontSize = r.tutorial ? '34px' : '';
  $('eScore').textContent = r.score; $('eDone').textContent = r.done; $('eMissed').textContent = r.missed; $('eStore').textContent = r.cond + '%';
  const names = { restock: 'Restocked', tidy: 'Put back', clean: 'Spills cleaned', help: 'Customers helped', till: 'Till requests', aisle: 'Shelves lifted', deliver: 'Deliveries', fight: 'Fights broken up', walk: 'Walked to the marker' };
  const rows = Object.entries(game.stats.kinds).filter(([k]) => k !== 'walk').map(([k, v]) => `<span>${names[k]} <b>${v.done}</b>${v.missed ? ` <s>${v.missed} missed</s>` : ''}</span>`);
  if (r.complaints) rows.push(`<span>Complaints <s>${r.complaints}</s></span>`);
  rows.push(`<span>Tidy store bonus <b>+${r.bonus}</b></span>`);
  $('eKinds').innerHTML = rows.join('');
  $('eBest').textContent = r.tutorial ? 'Day 1 training complete' : game.newBest ? `New personal best: ${game.best}` : `Personal best: ${Math.max(game.best, r.score)}`;
  $('againBtn').textContent = `START DAY ${game.day}`; $('trainBtn2').classList.toggle('hidden', !!r.tutorial);
  $('endOv').classList.remove('hidden');
}
async function loadBoard() {
  const ul = $('board');
  if (!mb?.leaderboard) { ul.innerHTML = '<li>Scores appear when played on mindblown.</li>'; return; }
  try {
    const rows = await mb.leaderboard.top('shift_score', { limit: 5 });
    ul.innerHTML = rows.length ? '' : '<li>No scores yet.</li>';
    for (const r of rows) {
      const li = document.createElement('li'); if (r.mine) li.className = 'me';
      const who = document.createElement(r.profile_url ? 'a' : 'span'); if (r.profile_url) { who.href = r.profile_url; who.target = '_blank'; }
      who.textContent = r.username || 'guest';
      const v = document.createElement('span'); v.className = 'v'; v.textContent = r.value;
      li.append(`${r.rank}.`, who, v); ul.appendChild(li);
    }
  } catch (e) { ul.innerHTML = '<li>Could not load scores.</li>'; }
}
$('playBtn').addEventListener('click', () => startRun());
$('againBtn').addEventListener('click', () => startRun());
for (const id of ['trainBtn', 'trainBtn2']) $(id).addEventListener('click', (e) => { e.stopPropagation(); startRun({ tutorial: true }); });
function openHelp() { if (rotateOn) return; if (game.state === 'play' && !game.paused) { game.paused = true; window.mindblown?.run?.pause(); } $('helpOv').classList.remove('hidden'); }
function closeHelp() { $('helpOv').classList.add('hidden'); if (game.paused && !rotateOn) { game.paused = false; window.mindblown?.run?.resume(); } }
$('helpBtn').addEventListener('pointerdown', (e) => { e.stopPropagation(); openHelp(); });
$('helpClose').addEventListener('click', closeHelp);
function applyLiveTune() {
  scene.background.set(T.coral); world.gravity.set(0, -T.gravity, 0); fitCamera();
}

// ------------------------------------------------------------------ main loop
populate();
fitCamera();
renderer.compile(scene, camera);
let last = performance.now(), acc = 0, navT = 0, hudT = 0;
const FIXED = 1 / 60;
function frame(t) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (game.paused) { renderer.render(scene, camera); return; }
  if (hitStop > 0) { hitStop -= dt; renderer.render(scene, camera); return; }
  now += dt;
  // input + AI
  const tf = game.state === 'play' && game.tutorial ? tutFocus() : null;
  if (game.state === 'play' && !tf) readPlayerInput(); else if (player) { player.input.x = player.input.z = 0; }
  for (const a of actors) { if (a.role === 'rival') rivalThink(a, dt); else if (a.role === 'staff') staffThink(a, dt); }
  for (const a of actors.filter(a => a.gone)) removeActor(a);
  for (const a of actors) a.update(dt);
  updateTugs(dt);
  if (player) { if (!player.held || player.busy()) game.charge = 0; player.chargeK = chargeK(); }
  // physics
  world.step(FIXED, dt, 3);
  while (deferred.length) deferred.shift()();
  for (const it of items) {
    if (it.state !== 'free') continue;
    if (it.thrownT > 0) { it.thrownT -= dt; if (it.thrownBy) { it.lastCause = it.thrownBy; it.lastCauseT = now; } }
    if (it.body.position.y < -4 && it.mopHome) { const m = it.mopHome; it.body.position.set(m.x, 0.3, m.z); it.body.quaternion.setFromEuler(0, m.yaw, 0); it.body.velocity.setZero(); it.body.angularVelocity.setZero(); puff(it.body.position, 6, true); }
    if (it.body.position.y < -4) { if (!it.prop && game.state === 'play' && causeOf(it) === player) addScore(-15, player.body.position, 'LOST'); it.remove(); continue; }
    if (it.body.sleepState !== CANNON.Body.SLEEPING) it.sync();
  }
  for (const c of carts) {
    // an overloaded cart wobbles at speed and sheds goods
    const over = c.items.length - 5, csp = Math.hypot(c.body.velocity.x, c.body.velocity.z);
    if (over > 0 && csp > 2.6) { c.inner.rotation.z = Math.sin(now * 16) * 0.06 * over; if (Math.random() < dt * 0.45 * over) { const it = c.items.pop(); c.layout(); const wp = new THREE.Vector3(); it.mesh.getWorldPosition(wp); it.release(V3(wp.x, wp.y + 0.2, wp.z), V3(c.body.velocity.x * 0.5 + rand(-2, 2), 3, c.body.velocity.z * 0.5 + rand(-2, 2)), 7); sfx('clatter', 0.6); if (c.holder === player) toast('Overloaded! Your cart is shedding goods'); } }
    else c.inner.rotation.z *= 0.8;
    if (c.holder) { c.body.angularVelocity.x *= 0.5; c.body.angularVelocity.z *= 0.5; }
    if (!c.upright() && c.body.velocity.length() < 0.6) { c.tipT = (c.tipT || 0) + dt; if (c.tipT > 2.5) { const y = c.yaw(); c.body.quaternion.setFromEuler(0, y, 0); c.body.position.y = 0.7; c.body.velocity.set(0, 3, 0); c.body.angularVelocity.setZero(); c.body.wakeUp(); c.tipT = 0; } } else c.tipT = 0;
    c.sync(); if (c.ramT > 0) c.ramT -= dt; if (c.body.position.y < -3) { c.body.position.set(12, 1, 9); c.body.velocity.setZero(); } }
  for (const s of shelves) {
    s.sync();
    if (!s.upright()) {
      if (!s.downSince) s.downSince = now;
      if (!s.spilled && items.length < 420) {   // the packed back stock tumbles out as loose goods
        s.spilled = true; s.back.visible = false; const p = s.body.position;
        for (let i = 0; i < 8; i++) { const it = new Item(s.product || pick(FILLER_KEYS), p.x + rand(-1.6, 1.6) * Math.cos(s.home.yaw), 0.6 + rand(0, 0.6), p.z - rand(-1.6, 1.6) * Math.sin(s.home.yaw)); it.body.velocity.set(rand(-2, 2), rand(1, 3), rand(-2, 2)); it.body.angularVelocity.set(rand(-6, 6), rand(-6, 6), rand(-6, 6)); }
        puff(p, 12, true);
      }
    } else s.downSince = 0;
  }
  // checkouts
  for (const co of checkouts) {
    co.belt.material.map.offset.x -= dt * 0.8;
    co.flash = Math.max(0, (co.flash || 0) - dt); co.lamp.material.emissiveIntensity = 2 + co.flash * 10;
    for (const a of actors) if ((a.role === 'player' || a.role === 'rival') && a.down <= 0 && (a.held || (a.cart && a.cart.items.length))) {
      const p = a.body.position; const cp = a.cart ? a.cart.body.position : p;
      if (Math.hypot(p.x - co.x, p.z - co.z) < co.r || Math.hypot(cp.x - co.x, cp.z - co.z) < co.r) bagAt(a, co);
    }
    for (let i = co.rides.length - 1; i >= 0; i--) {
      const r = co.rides[i]; r.t += dt; const t = clamp((r.t - r.delay) / 1.4, 0, 1);
      const a = new THREE.Vector3(co.x0 + 1.6, 0.95, co.cz), b = new THREE.Vector3(co.x0 - 1.6, 0.95, co.cz);
      if (t < 0.2) r.m.position.lerpVectors(r.from, a, t / 0.2).add(new THREE.Vector3(0, Math.sin(t / 0.2 * Math.PI) * 0.6, 0));
      else r.m.position.lerpVectors(a, b, (t - 0.2) / 0.8);
      if (t >= 1) { scene.remove(r.m); co.rides.splice(i, 1); }
    }
  }
  // spills grow
  for (const s of spills) { if (s.grow < 1) { s.grow = Math.min(1, s.grow + dt * 4); s.m.scale.setScalar(s.r * 2 * (0.3 + 0.7 * s.grow)); } if (s.mop > 0) s.m.scale.setScalar(s.r * 2 * Math.max(0.05, 1 - s.mop / 2.2)); }
  updateFx(dt);
  navT -= dt; if (navT <= 0) { navT = 1; rebuildNav(); }
  // game clock
  if (game.state === 'play') {
    if (!game.tutorial) game.time -= dt; shiftTick(dt);
    if (game.time <= 0) { game.time = 0; endRun(); }
  }
  // customers waiting for help glow
  const tgt = game.state === 'play' ? currentTask() : null;
  for (const a of actors) a.glowOn = a.role === 'rival' && !!a.request;
  // markers
  updateMarkers(tgt, dt);
  { const ht = player && player.held && !player.held.prop ? player.held.type : null; const k = 1.18 + Math.sin(now * 8) * 0.1;
    for (const m of tagMeshes) { const on = m.userData.type === ht; m.scale.setScalar(on ? k : 1); }
    if (slotGhost.visible) { slotGhost.rotation.z = now * 2; slotGhost.scale.setScalar(1 + Math.sin(now * 9) * 0.1); } }
  updateAim();
  if (game.state === 'play') updateTugBar(); else tugEl.style.display = 'none';
  // camera
  camArea += (camAreaGoal - camArea) * Math.min(1, dt * 2.5);
  punch = Math.max(0, punch - dt * 4);
  if (game.state === 'play') camAreaGoal = window.__camArea || (tf ? 72 : 160);   // a shift uses the same closer view as the training
  const want = game.state === 'title' ? new THREE.Vector3(-1.5, 0, 1.5) : tf ? new THREE.Vector3(tf.x, 0, tf.z) : new THREE.Vector3(player.body.position.x, 0, player.body.position.z);
  if (game.state !== 'title') { want.addScaledVector(SCREEN_UP, tf ? 0.4 : 1.3); want.x = clamp(want.x, -HX + 3, HX - 3.2); want.z = clamp(want.z, -HZ + 3, HZ - 3.2); }
  camTarget.lerp(want, Math.min(1, dt * 3));
  shakeT = Math.max(0, shakeT - dt);
  const sh = shakeT > 0 ? shakeT * 0.6 : 0;
  camLook.copy(camTarget).add(new THREE.Vector3(rand(-sh, sh), 0, rand(-sh, sh)));
  camera.position.copy(camLook).addScaledVector(CAM_DIR, 60); camera.lookAt(camLook);
  fitCamera();
  sun.position.copy(camLook).add(new THREE.Vector3(-9, 16, 4)); sun.target.position.copy(camLook);
  // HUD
  hudT -= dt;
  if (game.state === 'play' && hudT <= 0) {
    hudT = 0.1;
    const s = Math.ceil(game.time);
    if (game.tutorial && game.tut) $('tN').textContent = `${Math.min(game.tut.i + 1, TUT.length - 1)}/${TUT.length - 1}`;
    else $('tN').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    $('timer').classList.toggle('hurry', !game.tutorial && s <= 20);
    // holding a product: its shelf tags pulse, and a ring shows the place it would drop into
    const ps = placeSpot(); game.placeSpot = ps;
    if (ps) { const w = slotPos(ps); slotGhost.visible = true; slotGhost.position.set(w.x, w.y - typeHeight(player.held.def) / 2 + 0.02, w.z); } else slotGhost.visible = false;
    const g = player.tug ? { kind: 'tug' } : player.grabTarget();
    $('bDrop').classList.toggle('off', !player.held); $('dPill').classList.toggle('off', !player.held);
    if (player.held && !game.toldCarry) { game.toldCarry = true; hintNow(isTouch ? 'Hold GRAB to wind up a throw, DROP to set it down' : 'Hold J to wind up a throw, G to set it down'); hintHold = 3.5; }
    const dl = player.held ? (game.placeSpot ? 'PLACE' : 'DROP') : 'DROP'; $('bDrop').textContent = dl; $('dLbl').textContent = dl;
    const lbl = !g ? 'GRAB' : ({ throw: 'THROW', throwP: 'THROW', letgo: 'LET GO', cart: 'TAKE CART', takecart: 'STEAL CART', steal: 'STEAL', yank: 'YOINK', person: 'GRAB', tug: 'PULL!' })[g.kind] || 'GRAB';
    $('gLbl').textContent = lbl; $('gLbl2').textContent = lbl;
    $('bShove').textContent = player.cart ? 'RAM' : 'SHOVE'; $('sLbl').textContent = player.cart ? 'RAM' : 'SHOVE';
    const sig = game.tasks.map(t => t.id + ':' + (t.expire ? Math.ceil((t.expire - now) / 2) : '') + (t.kind === 'deliver' ? t.boxes.filter(b => b.counted).length : '')).join(',') + '|' + (tgt ? tgt.id : '');
    if (sig !== game.listSig) { game.listSig = sig; renderList(); }
    hintHold -= 0.1;
    if (hintHold <= 0 && !game.tutorial) {
      const h = tgt ? hintFor(tgt) : 'Walk the floor. New tasks appear on your list';
      if (h !== hintText) { hintText = h; $('hint').textContent = h; }
    }
  }
  renderer.render(scene, camera);
}
const tugEl = $('tugbar');
function updateTugBar() {
  const t = player && player.tug; if (!t) { tugEl.style.display = 'none'; return; }
  const pa = t.a.body.position, pb = t.b.body.position; const sp = toScreen({ x: (pa.x + pb.x) / 2, y: 2.2, z: (pa.z + pb.z) / 2 });
  tugEl.style.display = 'block'; tugEl.style.left = sp.x + 'px'; tugEl.style.top = sp.y + 'px';
  const mine = t.a === player ? t.p : 1 - t.p; tugEl.querySelector('i').style.width = (mine * 100).toFixed(0) + '%';
}
// where a charged throw will land: a ring on the floor that runs out as you wind up
const aimRing = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 28), new THREE.MeshBasicMaterial({ color: 0xB8FF2E, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false }));
aimRing.rotation.x = -Math.PI / 2; aimRing.renderOrder = 3; aimRing.visible = false; scene.add(aimRing);
function updateAim() {
  const on = game.state === 'play' && player && player.held && game.charge && now - game.charge > 0.12;
  aimRing.visible = !!on; $('chargebar').style.display = on ? 'block' : 'none';
  if (!on && game.state === 'play' && player && game.liftK > 0) { const sp = toScreen({ x: player.body.position.x, y: 2.3, z: player.body.position.z }); const el = $('chargebar'); el.style.display = 'block'; el.style.left = sp.x + 'px'; el.style.top = sp.y + 'px'; el.querySelector('i').style.width = (clamp(game.liftK, 0, 1) * 100).toFixed(0) + '%'; }
  if (!on) return;
  const k = player.chargeK, it = player.held, f = player.facing(), p = player.body.position;
  const v = player.throwVel(it, 1 + k * 0.9), y0 = 1.25, g = T.gravity;
  const t = (v.y + Math.sqrt(v.y * v.y + 2 * g * y0)) / g;
  aimRing.position.set(p.x + f.x * 0.55 + v.x * t, 0.03, p.z + f.z * 0.55 + v.z * t);
  aimRing.scale.setScalar(0.8 + k * 0.5);
  const sp = toScreen({ x: p.x, y: 2.3, z: p.z }); const el = $('chargebar');
  el.style.left = sp.x + 'px'; el.style.top = sp.y + 'px'; el.querySelector('i').style.width = (k * 100).toFixed(0) + '%';
}
const slotGhost = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 24), new THREE.MeshBasicMaterial({ color: 0xB8FF2E, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
slotGhost.rotation.x = -Math.PI / 2; slotGhost.renderOrder = 4; slotGhost.visible = false; scene.add(slotGhost);
const arrowEl = $('arrow');
function updateMarkers(tgt, dt) {
  lastTag.visible = false; findTag.visible = false; arrowEl.style.display = 'none';
  if (game.state !== 'play') return;
  const posOf = (it) => {
    if (it.state === 'free') return new THREE.Vector3().copy(it.body.position);
    if (it.state === 'held' && it.holder) return it.mesh.position.clone();
    if (it.state === 'cart' && it.cart) return new THREE.Vector3().copy(it.cart.body.position).setY(1);
    return null;
  };
  let markPos = null;
  if (tgt) {
    const gp = guidePos(tgt);
    if (gp) {
      markPos = new THREE.Vector3(gp.x, gp.y || 0.3, gp.z);
      const onCustomer = tgt.kind === 'help' && playerHas(tgt.type);
      if (!onCustomer) { findTag.visible = true; findTag.scale.setScalar(0.55); findTag.position.set(gp.x, (gp.y || 0.3) + 0.75 + Math.abs(Math.sin(now * 5)) * 0.2, gp.z); }
    }
  }
  if (markPos) {
    const sp = toScreen(markPos);
    if (Math.abs(sp.nx) > 0.92 || Math.abs(sp.ny) > 0.92) {
      const ang = Math.atan2(-sp.ny, sp.nx); const m = Math.max(Math.abs(sp.nx), Math.abs(sp.ny));
      const ex = clamp(sp.nx / m * 0.86, -0.86, 0.86), ey = clamp(sp.ny / m * 0.8, -0.8, 0.8);
      arrowEl.style.display = 'block'; arrowEl.style.left = ((ex + 1) / 2 * innerWidth) + 'px'; arrowEl.style.top = ((1 - ey) / 2 * innerHeight) + 'px';
      arrowEl.style.transform = `rotate(${ang}rad)`;
    }
  }
}
checkRotate(); addEventListener('orientationchange', () => setTimeout(checkRotate, 50));
requestAnimationFrame(frame);
window.__gameReady = true;
if (window.__wantPlay) { $('playBtn').textContent = 'START SHIFT'; startRun(); }

// ------------------------------------------------------------------ checks and diagnostics
window.__state = {
  get subject() { return player?.root; }, camera, scene, THREE,
  get movers() { return actors.filter(a => a.role !== 'cashier').map(a => a.root); },
  game, world, actors, items, shelves, carts, get player() { return player; }, aimRing,
};
window.__game = { findPath, get navGrid() { return navGrid; }, GW, GD, cellOf, MOP_HOMES, carts, ENTRANCE, rebuildNav, startRun, endRun, game, T, tutNext, TUT, startFight, spawnCustomer, EXIT, get player() { return player; }, placeSpot, slotPos, tagMeshes, solids, spawnDelivery, requestHelp, actors, items, shelves, spills, addSpill, displayCount, storeCondition };
try { mb?.diagnostics?.(() => ({ state: game.state, items: items.length, actors: actors.length, spills: spills.length, software: SOFTWARE, score: game.score, tasks: game.tasks.length, day: game.day })); } catch (e) {}
