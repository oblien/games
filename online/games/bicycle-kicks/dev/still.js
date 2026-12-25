// One painted frame with a fake scene, for screenshots without a match:  node dev/shot.mjs out.jpg "cam=side&dusk=0" 960x600
import { createEngine } from '../src/engine/index.js';
import { unzip } from '../src/engine/load.js';
import { createCast } from '../src/cast/buffers.js';
import { createClips } from '../src/cast/clips.js';
import { compose, createPose, pointOn, SPOT } from '../src/cast/rig.js';
import { spanForFov } from '../src/engine/lens.js';

const q = new URL(location.href).searchParams, W = innerWidth, H = innerHeight, num = (k, d) => Number(q.get(k) ?? d);
const canvas = document.body.appendChild(document.createElement('canvas'));
canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%';
const portrait = q.get('up') === '1', surface = num('surface', 0);
window.log = (m) => console.log(m);
try {
  const t0 = performance.now(), engine = await createEngine(canvas, { quality: q.get('quality') ?? 'high' });
  const clips = createClips(await unzip(new Uint8Array(await (await fetch('./assets/clips.bin.gz')).arrayBuffer())));
  engine.setPitch({ halfLen: num('len', 26) / 2, halfWid: num('wid', 16) / 2, goalHalf: num('goal', 3.6) / 2, goalH: 2, portrait, surface });
  engine.resize(W, H, num('dpr', 1));
  const cast = createCast(), pose = createPose(), boots = [];
  //            x     z     yaw  look clip      frame team
  const kids = [[0.6, 0.6, 180, 1, 'bicycle', num('bf', 14), 0], [-3.6, -2.2, 5, 9, 'run', 5, 0], [-6.5, 2.4, 0, 3, 'run', 15, 1], [2.7, 2.2, 197, 4, 'slide', 14, 1], [4.4, -1.4, 175, 6, 'run', 9, 0], [7.4, 0.6, 180, 10, 'idle', 0, 1], [-1.6, 4, -45, 7, 'sprint', 4, 0], [6, 4.2, 180, 8, 'drive', 24, 1], [-12.6, 0.2, 0, 2, 'idle', 30, 2], [12.6, -0.4, 180, 5, 'cheer', 40, 2]];
  const shirts = [[0.13, 0.6, 0.55], [0.94, 0.42, 0.13], [0.98, 0.83, 0.3]];
  kids.forEach(([x, z, yaw, look, clip, frame, team], i) => {
    if (portrait) [x, z, yaw] = [z, -x, yaw - 90];
    clips.sample(clip, frame, pose);
    compose(cast, i, pose, { x, y: 0, z, yaw: (yaw * Math.PI) / 180 });
    cast.info.set([look, team === 1 ? 1 : 0, look === 4 ? 1 : 0, 0], i * 4);
    if (q.get('kit') !== '0') cast.shirt.set([...shirts[team], 0], i * 4);
    for (const s of [SPOT.bootL, SPOT.bootR]) { const p = pointOn(cast, i, ...s); boots.push({ x: p.x, z: p.z, y: Math.max(0.03, p.y), yaw: (yaw * Math.PI) / 180 }); }
  });
  cast.count = Math.min(kids.length, num('n', 10)); cast.bags = true; cast.bikes = q.get('bike') === '1'; cast.bike.set([3.2, 0, 4.4, 0.5]);
  const turn = (x, z) => (portrait ? { x: z, z: -x } : { x, z }), cam = q.get('cam') ?? 'side';
  const cams = {
    side: { x: 0.4, z: 0, pitch: 16.4, yaw: 0, dist: 14.5, span: spanForFov(num('fov', 36), 14.5, W, H), anchor: 0.7 },
    up: { x: 0, z: -1.5, pitch: 26, yaw: 0, dist: 14, span: spanForFov(num('fov', 52), 14, W, H), anchor: 0.6 },
    freeze: { x: 0.6, z: 0.6, pitch: 6, yaw: 62, roll: 6, dist: 4.4, span: spanForFov(50, 4.4, W, H), anchor: 0.86 },
  };
  const scene = {
    cam: cams[cam], dusk: num('dusk', 0), cast, me: num('me', 0), near: cam === 'freeze' ? 0.3 : 2,
    ball: { ...turn(1.35, 0.6), y: 1.85, r: 0.19, ax: 0.4, ay: 0.7 }, target: { ...turn(0.9, 0.6), hot: num('hot', 1) },
    rings: kids.slice(0, 7).map(([x, z, , , , , t], i) => ({ ...turn(x, z), r: i ? 0.42 : 0.5, kind: i ? (t ? 3 : 2) : 1, plain: !!i, alpha: i ? 0.8 : 1, arc: i === 4 ? 0.7 : 0 })),
    boots: boots.slice(0, 16), net: q.get('net') === '1' ? { side: 1, y: 1.1, z: -0.8, age: 0.35, depth: 0.9 } : null, cheer: q.get('net') === '1' ? 0.7 : -1, goals: { left: 1, right: 1 },
  };
  console.log('ready ms ' + Math.round(performance.now() - t0));
  for (let i = 0; i < num('frames', 2); i++) { const t = performance.now(); engine.frame(scene, 1 / 60); const px = new Uint8Array(4); engine.gl.readPixels(W >> 1, H >> 1, 1, 1, 6408, 5121, px); console.log('frame ' + i + ' ms ' + Math.round(performance.now() - t) + ' centre ' + px.join()); }
  engine.frame(scene, 1 / 60);
  console.log('stats ' + JSON.stringify(engine.stats) + ' error ' + engine.gl.getError());
  console.log('programs ' + JSON.stringify(engine.programs()));
} catch (e) { console.log('FAILED ' + (e.stack ?? e)); }
window.done = true;
