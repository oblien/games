// The real engine in Node on a WebGL 2 context that draws nothing but counts. No browser, no GPU, about two seconds.
//   import { fakeEngine } from '../dev/fakegl.mjs';  const { engine, frame } = await fakeEngine({ quality: 'low' });  frame(scene) -> { draws, triangles, by: { 'Forward.0': { draws, triangles } } }
//   node dev/fakegl.mjs                              prints the budget table of docs/PLAN.md section 8
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extract } from '../tools/extract.mjs';
import { createEngine, QUALITY } from '../src/engine/index.js';
import { createClips } from '../src/cast/clips.js';
import { createActors } from '../src/cast/index.js';
import { createCameras } from '../src/view/camera.js';
import { createSceneBuilder } from '../src/view/scene.js';
import { createFakeFeed } from '../src/dev/fake.js';
import { unzip } from '../src/engine/load.js';

const dir = await extract();
class GLObject {}
for (const n of ['WebGLBuffer', 'WebGLSampler']) globalThis[n] ??= class extends GLObject {};
/** A canvas whose context accepts everything and counts the draw calls by vertex shader. */
export function fakeCanvas() {
  const log = { by: {}, uploads: 0 }, constants = {};
  let next = 1, program = null, names = new Map();
  const count = (n, instances) => { const row = (log.by[names.get(program) ?? '?'] ??= { draws: 0, triangles: 0 }); row.draws++; row.triangles += (n * instances) / 3; };
  const known = {
    createBuffer: () => new globalThis.WebGLBuffer(), createSampler: () => new globalThis.WebGLSampler(), getExtension: () => null, getShaderInfoLog: () => '', getProgramInfoLog: () => '', getError: () => 0,
    getProgramParameter: () => true, getShaderParameter: () => true, getUniformBlockIndex: () => 0, getUniformLocation: (p, name) => ({ name }), getAttribLocation: () => 0,
    createShader: () => ({}), createProgram: () => ({}), shaderSource: (s, text) => { s.text = text; }, attachShader: (p, s) => { p.text = (p.text ?? '') + s.text; },
    useProgram: (p) => { program = p; }, bufferSubData: (t, o, d) => { log.uploads += d?.byteLength ?? 0; },
    drawArraysInstanced: (m, first, n, i) => count(n, i), drawElementsInstanced: (m, n, t, o, i) => count(n, i), drawArrays: (m, f, n) => count(n, 1), drawElements: (m, n) => count(n, 1),
  };
  const gl = new Proxy({}, { get: (t, k) => known[k] ?? (typeof k === 'string' && /^[A-Z0-9_]+$/.test(k) ? (constants[k] ??= next++) : () => ({})) });
  return { log, gl, name: (p, n) => names.set(p, n), canvas: { width: 2, height: 2, clientWidth: 960, clientHeight: 600, getContext: (kind) => (kind === 'webgl2' ? gl : null) } };
}
export async function fakeEngine({ quality = 'high', w = 960, h = 600, dpr = 1 } = {}) {
  globalThis.createImageBitmap = async () => ({ width: 2172, height: 724 });
  globalThis.fetch = async (path) => { const file = join(dir, String(path).replace('./assets/', '')); if (!existsSync(file)) throw Error('no file ' + path); const b = readFileSync(file); return { ok: true, status: 200, body: null, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
  const fake = fakeCanvas(), engine = await createEngine(fake.canvas, { quality });
  engine.resize(w, h, dpr);
  const known = new Map();
  return {
    engine, fake,
    clips: createClips(await unzip(new Uint8Array(readFileSync(join(dir, 'clips.bin.gz'))))),
    /** Draws a scene and counts it. The first two frames also build shadows of the town, so the counting starts after them. */
    frame(scene, warm = 2) {
      for (let i = 0; i < warm; i++) engine.frame(scene, 1 / 60);
      for (const k of engine.programs()) if (!known.has(k)) known.set(k, 1);
      fake.log.by = {}; fake.log.uploads = 0;
      const useProgram = fake.gl; void useProgram;
      engine.frame(scene, 1 / 60);
      const by = {};
      let draws = 0, triangles = 0;
      for (const [name, r] of Object.entries(engine.counts ?? {})) by[name] = r;
      for (const r of Object.values(fake.log.by)) { draws += r.draws; triangles += r.triangles; }
      return { draws, triangles: Math.round(triangles), uploads: fake.log.uploads, by };
    },
  };
}
/** A frame of the scripted feed: view play | crowd | freeze | bike. */
export function feedScene(engine, clips, { view = 'play', portrait = false, dusk = 0, t = 1, w = 960, h = 600, place = 'park' } = {}) {
  const feed = createFakeFeed({ view, portrait, dusk, place }), f = feed.view.field, actors = createActors(clips), cameras = createCameras(), build = createSceneBuilder();
  engine.setPitch({ halfLen: f.halfLen, halfWid: f.halfWid, goalHalf: f.goalHalf, goalH: f.goalH, portrait, surface: { park: 0, sand: 1, court: 2 }[place] });
  let scene;
  for (let i = 0; i < t * 60; i++) { const V = feed.update(1 / 60), cam = cameras.update(V, 1 / 60, w, h); actors.update(V, 1 / 60); scene = build({ V, dt: 1 / 60, w, h, cam, cameras, actors, engine }); }
  return scene;
}
if (process.argv[1]?.endsWith('fakegl.mjs')) {
  const rows = [];
  for (const quality of Object.keys(QUALITY)) for (const [label, o] of Object.entries({ 'desktop 4 kids': { w: 1280, h: 720 }, 'desktop 8 kids': { w: 1280, h: 720, view: 'crowd' }, 'phone up 4 kids': { w: 390, h: 780, portrait: true }, 'phone up 8 kids': { w: 390, h: 780, portrait: true, view: 'crowd' }, 'freeze': { w: 1280, h: 720, view: 'freeze', t: 2.2 }, 'evening 8 kids': { w: 1280, h: 720, view: 'crowd', dusk: 1 } })) {
    const { engine, frame, clips } = await fakeEngine({ quality, w: o.w, h: o.h });
    const r = frame(feedScene(engine, clips, o));
    rows.push({ quality, view: label, draws: r.draws, triangles: r.triangles, ...Object.fromEntries(Object.entries(engine.detail?.() ?? {}).map(([k, v]) => [k, Math.round(v.triangles / 1000) + 'k/' + v.draws])) });
  }
  console.table(rows);
}
