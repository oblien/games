import * as THREE from 'three';
import { addArcher, createWorld, spawn, stepWorld, flagsOf } from '/home/games/online/games/archery/src/sim/world.js';
import { makeHat } from '/home/games/online/games/archery/src/sim/hats.js';
import { HERO } from '/home/games/online/games/archery/src/data/heroes.js';
import { CFG, TEAMS, ACT } from '/home/games/online/games/archery/src/config.js';
import { createEffects } from '/home/games/online/games/archery/src/view/fx/index.js';

const W = 512, H = 288, renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, W / H, 0.08, 400);
scene.background = new THREE.Color('#9fd0f5');
scene.fog = new THREE.Fog('#cfe6f5', 60, 160);
scene.add(new THREE.HemisphereLight('#cfe4ff', '#c9b98a', 1.5));
const sun = new THREE.DirectionalLight('#ffe2b0', 3);
sun.position.set(20, 40, 5), sun.target.position.set(28, 0, 17), sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, far: 100 });
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun, sun.target);
const tile = document.createElement('canvas');
tile.width = tile.height = 128;
const t2 = tile.getContext('2d');
t2.fillStyle = '#c9b78f', t2.fillRect(0, 0, 128, 128), t2.fillStyle = '#bfac82', t2.fillRect(0, 0, 64, 64), t2.fillRect(64, 64, 64, 64), t2.strokeStyle = '#a89468', t2.strokeRect(0, 0, 64, 64), t2.strokeRect(64, 64, 64, 64);
const tex = new THREE.CanvasTexture(tile);
tex.wrapS = tex.wrapT = THREE.RepeatWrapping, tex.repeat.set(30, 30), tex.colorSpace = THREE.SRGBColorSpace;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
floor.position.set(30, 0, 20), floor.receiveShadow = true;
scene.add(floor);
const people = new THREE.Group(), solids = new THREE.Group();
scene.add(people, solids);
const ctx = { THREE, renderer, scene, camera, settings: { phone: false, tier: 2, reducedMotion: false }, head: () => false, bow: () => false, burst() {}, shake() {}, punch() {} };
let fx = createEffects(ctx);

function toView(w, me, dt) {
  const archers = w.archers.map((a) => ({ i: a.slot, x: a.x, y: a.y, z: a.z, yaw: a.yaw, pitch: a.pitch, hp: a.hp, draw: a.drawing, act: a.act, actTime: a.actTime, flags: flagsOf(w, a), hats: a.hats, team: a.team, hero: a.hero, me: a.slot === me, alive: a.alive, out: a.out, lent: null }));
  return { dt, time: w.time, host: w.time, ready: true, n: w.n, mode: 'heist', map: w.map, cut: 0, mods: w.mods, rules: w.rules, me: archers[me], body: archers[me] ?? { x: 0, y: 0, z: 0 }, look: { yaw: 0, pitch: 0 }, holding: 0, armed: '', archers,
    arrows: w.arrows.map((a) => ({ id: a.id, n: a.fake ? -1 : 0, i: a.by, k: a.kind, golden: a.golden, mine: false, age: a.way / Math.hypot(a.vx, a.vy, a.vz), x: a.x, y: a.y, z: a.z, vx: a.vx, vy: a.vy, vz: a.vz, landed: false })),
    movers: w.movers.map((m) => ({ id: m.id, k: m.k, by: m.by, x: m.x, y: m.y, z: m.z, yaw: m.yaw, n: m.n, hp: m.hp === undefined ? 15 : Math.round((15 * m.hp) / m.hpMax) })), zones: w.zones, loose: [], stands: [], pickups: [], events: w.events.map(([name, d]) => ({ ...d, name, time: w.time })) };
}
function drawPeople(w) {
  people.clear();
  const body = (x, y, z, color, n, yaw) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1, 6, 14), new THREE.MeshStandardMaterial({ color }));
    m.position.set(x, y + 0.9, z), (m.castShadow = true), people.add(m);
    for (let i = 0; i < n; i++) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.2, 12), new THREE.MeshStandardMaterial({ color: ['#ffd23f', '#e4572e', '#4ea8de', '#59c27a'][i % 4] }));
      h.position.set(x, y + 1.95 + i * CFG.HAT.SIZE, z), people.add(h);
    }
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: '#333' }));
    nose.position.set(x + Math.cos(yaw) * 0.4, y + 1.5, z + Math.sin(yaw) * 0.4), (nose.rotation.y = -yaw), people.add(nose);
  };
  for (const a of w.archers) if (a.alive && a.act !== ACT.BALL) body(a.x, a.y, a.z, TEAMS[a.team].color, a.hats.length, a.yaw);
  for (const m of w.movers) if (m.k === 'fake') body(m.x, m.y, m.z, TEAMS[m.team].color, w.archers[m.by].hats.length, m.yaw);
}
let worlds = 0;
/** list: [hero, team, x, z], cast at `aim`. shots: [seconds after the release, camera [x,y,z], look at [x,y,z]] */
function scene1(c, sheet) {
  const w = createWorld({ map: 'sunCourt', mode: {}, seed: 7 });
  w.n = ++worlds;
  c.list.forEach(([hero, team, x, z, hats = 1]) => {
    const a = addArcher(w, { name: hero, team, hero });
    spawn(w, a, { x, z }, { safe: 0 });
    while (a.hats.length < hats) a.hats.push(makeHat(w, a.hats.length, a.slot));
  });
  w.events.length = 0;
  const caster = w.archers[0], aim = c.aim, dt = 1 / 30, out = [];
  let released = -1, armed = false;
  const think = (_, a) => {
    if (a !== caster) return c.think?.(w, a, released < 0 ? -1 : (w.time - released) / 1000) ?? { mx: 0, mz: 0, yaw: Math.atan2(caster.z - a.z, caster.x - a.x), pitch: 0 };
    const yaw = Math.atan2(aim[2] - a.z, aim[0] - a.x), pitch = Math.atan2(aim[1] - a.y - CFG.BOW_Y, Math.hypot(aim[0] - a.x, aim[2] - a.z) - CFG.BOW_OUT), it = { mx: 0, mz: 0, yaw, pitch };
    if (released >= 0) return it;
    if (!armed) return (a.ult = 100), (armed = true), { ...it, [c.k]: true };
    return { ...it, draw: w.time < 1300 };
  };
  let i = 0;
  for (let step = 0; step < 400 && i < c.shots.length; step++) {
    w.time += 1000 / 30;
    stepWorld(w, dt, think);
    if (released < 0 && w.events.some((e) => (e[0] === 'shot' || e[0] === 'cast') && e[1].i === 0)) released = w.time;
    const now = released < 0 ? w.time / 1000 - 1.3 : (w.time - released) / 1000, [when, cam, at] = c.shots[i], view = toView(w, 0, dt);
    camera.position.set(...cam), camera.lookAt(...at), camera.updateMatrixWorld(true);
    fx.update(view, dt);
    w.events.length = 0;
    if (now < when) continue;
    drawPeople(w);
    renderer.info.reset?.();
    renderer.render(scene, camera);
    sheet.draw(renderer.domElement, c.name + ' ' + now.toFixed(2) + 's  calls ' + renderer.info.render.calls);
    i++;
  }
}
function newSheet(columns, rows) {
  const c = document.createElement('canvas');
  c.width = columns * W, c.height = rows * H;
  const g = c.getContext('2d');
  let n = 0;
  return { c, draw(source, text) { const x = (n % columns) * W, y = Math.floor(n / columns) * H; n++; g.drawImage(source, x, y, W, H); g.fillStyle = '#000a', g.fillRect(x, y, 270, 18), (g.fillStyle = '#fff'), (g.font = '13px sans-serif'), g.fillText(text, x + 4, y + 13); } };
}
const side = (x, z = 16.5, h = 3.4, d = 11) => [[x - 2, h, z + d], [x, 1.2, z]], behind = [[9.4, 2.35, 17.5], [24, 1.2, 16.4]];
const P = [['fox', 1, 24, 16.5, 4], ['wren', 1, 26.2, 17.6, 2]];
const SCENES = {
  a: [
    { name: 'falcon', k: 'ult', aim: [24, 1, 16.5], list: [['fox', 0, 12, 16.5], ...P], shots: [[-0.1, ...behind], [0.62, ...side(20)], [1.1, ...side(21, 16.5, 4, 9)]] },
    { name: 'dragon', k: 'ult', aim: [24, 0, 16.5], list: [['rook', 0, 12, 16.5], ...P], shots: [[0.55, ...behind], [0.96, [14, 3, 26], [23, 4, 16.5]], [1.2, [14, 3, 26], [24, 2.5, 16.5]]] },
    { name: 'sunbeam', k: 'ult', aim: [24, 1.2, 16.5], list: [['wren', 0, 12, 16.5], ...P], shots: [[-0.1, ...behind], [0.6, ...side(18, 16.5, 3, 9)], [0.86, ...side(18, 16.5, 3, 9)]] },
    { name: 'monkey', k: 'ult', aim: [24, 1.2, 16.5], list: [['hawk', 0, 18, 16.5, 3], ...P], think: (w, a, t) => (a.slot === 1 && t > 1.3 ? { mx: 0, mz: 0, yaw: Math.atan2((w.movers[0]?.z ?? 0) - a.z, (w.movers[0]?.x ?? 0) - a.x), pitch: -0.05, draw: w.time % 900 < 700 } : null), shots: [[0.06, ...side(18, 16.5, 3, 8)], [1.2, ...side(18, 16.5, 3, 9)], [3.4, ...side(18, 16.5, 4, 9)]] },
  ],
  b: [
    { name: 'hedge', k: 'ult', aim: [18, 0, 16.5], list: [['moss', 0, 12, 16.5], ['fox', 0, 14, 18], ...P], think: (w, a, t) => (a.slot === 2 ? { mx: 0, mz: 0, yaw: Math.PI, pitch: 0, draw: w.time % 700 < 500 } : null), shots: [[0.2, ...side(17, 16.5, 3, 9)], [1.3, ...behind], [2.2, [25, 3, 23], [17, 1.2, 16.5]]] },
    { name: 'snowball', k: 'ult', aim: [24, 1, 16.5], list: [['snowdrop', 0, 12, 16.5], ...P], shots: [[0.4, ...behind], [1.2, ...side(24, 16.5, 3, 9)], [2.86, ...side(44, 16.5, 3, 10)]] },
    { name: 'cloud', k: 'ult', aim: [25, 0, 16.5], list: [['kite', 0, 12, 16.5], ...P], shots: [[0.4, ...side(24, 16.5, 5, 16)], [0.76, ...side(24, 16.5, 4, 15)], [2.2, ...behind]] },
    { name: 'rift', k: 'ult', aim: [27, 0, 16.5], list: [['raven', 0, 12, 16.5], ...P], shots: [[0.35, ...side(26, 16.5, 5, 12)], [1.2, ...side(26, 16.5, 4, 10)], [2.26, ...side(26, 16.5, 4, 10)]] },
  ],
  c: [
    { name: 'gust', k: 'special', aim: [23, 0, 16.5], list: [['fox', 0, 12, 16.5], ...P], shots: [[-0.1, ...behind], [0.2, ...side(23)]] },
    { name: 'boom', k: 'special', aim: [22, 2.2, 16.5], list: [['rook', 0, 12, 16.5], ...P], shots: [[0.2, ...side(17)], [0.5, ...side(23)]] },
    { name: 'flare', k: 'special', aim: [22, 0, 16.5], list: [['wren', 0, 12, 16.5], ...P], shots: [[0.8, ...side(22, 16.5, 4, 13)]] },
    { name: 'swap', k: 'special', aim: [24, 1, 16.5], list: [['hawk', 0, 12, 16.5], ...P], shots: [[0.09, ...side(18, 16.5, 3, 10)], [0.22, ...side(18, 16.5, 3, 10)]] },
    { name: 'bramble', k: 'special', aim: [22, 0, 16.5], list: [['moss', 0, 12, 16.5], ...P], shots: [[1, ...side(22, 16.5, 4, 8)]] },
    { name: 'ice', k: 'special', aim: [22, 0, 16.5], list: [['snowdrop', 0, 12, 16.5], ...P], shots: [[1, ...side(22, 16.5, 4, 9)]] },
    { name: 'rod', k: 'special', aim: [24, 1, 16.5], list: [['kite', 0, 12, 16.5], ...P], shots: [[1, ...side(24, 16.5, 4, 9)], [1.78, ...side(24, 16.5, 4, 9)]] },
    { name: 'magnet', k: 'special', aim: [24, 1, 16.5], list: [['raven', 0, 12, 16.5], ...P], shots: [[0.2, ...side(23, 16.5, 4, 9)]] },
  ],
};
window.go = (which) => {
  const sheet = newSheet(3, 4), t = performance.now();
  for (const c of SCENES[which]) scene1(c, sheet);
  return { image: sheet.c.toDataURL('image/jpeg', 0.9), ms: performance.now() - t, info: { calls: renderer.info.render.calls, programs: renderer.info.programs.length, geometries: renderer.info.memory.geometries } };
};
window.ready = true;
