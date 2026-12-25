// The painted street. One object, one call per frame. Everything is in WORLD space (metres, see view/space.js for sim -> world).
//
//   const engine = await createEngine(canvas, { onProgress });
//   engine.setPitch({ halfLen, halfWid, goalHalf, goalH, portrait, surface });
//   engine.resize(cssWidth, cssHeight, devicePixelRatio);
//   engine.frame(scene, dt);                      // Scene: see contract/scene.js
//   engine.screen(x, y, z)                        // -> { x, y, scale, front } in CSS pixels, for bubbles and name tags
import { createBackend } from './gl.js';
import { createPuppet } from './host.js';
import { loadEngineFiles, unzip } from './load.js';
import { toModule, project } from './lens.js';

/** Hair parts by look 0..10. Everything that is not listed here belongs to every kid. */
export const HAIR_PARTS = [[18], [21], [22], [23], [24, 26], [25], [27], [28], [29, 30, 31], [49], [50, 51]];
const BASE_PARTS = [0, 1, 2, 3, 4, 6, 7, 10, 12, 14, 15, 16, 17, 19, 20], BAG = [32, 33, 34, 35, 36, 37, 38, 39], BIKE = [40, 41, 42, 43, 44, 45, 46, 47];
/** near and far: paint, line: ink outline, shadow: mesh levels. scale: canvas pixels per CSS pixel, at most the device's. map: kid shadow texture. */
export const QUALITY = {
  high: { near: 'near', far: 'far', line: 'far', shadow: 'far', scale: 2, map: 2048, grass: 1 },
  medium: { near: 'near', far: 'far', line: 'tiny', shadow: 'tiny', scale: 1.5, map: 1024, grass: 0.8 },
  low: { near: 'far', far: 'far', line: 'tiny', shadow: 'tiny', scale: 1, map: 1024, grass: 0.55 },
};

export async function createEngine(canvas, { base = './assets/', quality = 'high', onProgress = () => {} } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!globalThis.__QA__ });
  if (!gl) throw Error('This browser has no WebGL 2');
  const [{ files, images }, lodBytes] = await Promise.all([loadEngineFiles(base, (p) => onProgress(p * 0.8)), fetch(base + 'lod.bin.gz').then((r) => r.arrayBuffer()).then((b) => unzip(new Uint8Array(b)))]);
  const bundles = Object.fromEntries(['Forward', 'Pitch', 'Optics', 'Viewfinder'].map((n) => [n, files[n + '.shader']]));
  const backend = createBackend(gl, { bundles, images }), own = backend.own;
  own.grass = QUALITY[quality].grass;
  own.map = QUALITY[quality].map;

  // ---- mesh levels
  const jsonLength = new DataView(lodBytes.buffer, lodBytes.byteOffset).getUint32(0, true);
  const ranges = JSON.parse(new TextDecoder().decode(lodBytes.subarray(4, 4 + jsonLength))), all = new Uint16Array(lodBytes.slice(4 + jsonLength).buffer);
  const join = (level, parts) => {
    const list = parts.map((p) => ranges[level][p]).filter(Boolean), out = new Uint16Array(list.reduce((s, r) => s + r[1], 0));
    let at = 0;
    for (const [first, n] of list) { out.set(all.subarray(first, first + n), at); at += n; }
    return backend.indexBuffer(out);
  };
  let looksKey = '', q = quality;
  function useLooks() {
    const cast = own.cast, looks = new Set();
    for (let i = 0; i < cast.count; i++) looks.add(cast.info[i * 4]);
    const key = q + [...looks].sort().join();
    if (key === looksKey) return;
    looksKey = key;
    for (const b of [own.lod, own.parts].flatMap((o) => Object.values(o ?? {}))) gl.deleteBuffer(b.b);
    const parts = [...BASE_PARTS, ...[...looks].flatMap((l) => HAIR_PARTS[l] ?? [])], level = QUALITY[q];
    own.lod = { near: join(level.near, parts), far: join(level.far, parts), line: join(level.line, parts), shadow: join(level.shadow, parts) };
    own.parts = { bag: join('far', BAG), bike: join('near', BIKE) };
  }

  onProgress(0.84);
  const puppet = await createPuppet({ backend, files });
  onProgress(0.9);

  // ---- per frame uniforms
  let scene = null, view = null, css = [1, 1], pitch = { halfLen: 13, halfWid: 8, goalHalf: 1.8, goalH: 2, portrait: false, surface: 0 };
  own.editLens = (l) => {
    const s = scene, b = s.ball, t = s.target;
    l[11] = s.dusk ?? 0;
    l[18] = view.cosRoll; l[19] = view.sinRoll;
    l[20] = view.x; l[21] = 44; l[22] = 8; l[23] = s.me ?? 15;
    l[24] = b?.x ?? 0; l[25] = b ? b.y : -40; l[26] = b?.z ?? 0; l[27] = t?.hot ?? 0;
    const boots = s.boots ?? [], n = Math.min(16, boots.length);
    let x0 = 1e6, z0 = 1e6, x1 = -1e6, z1 = -1e6;
    for (let i = 0; i < 16; i++) {
      const f = boots[i], o = 28 + i * 4;
      if (i >= n) { l[o] = l[o + 1] = l[o + 2] = l[o + 3] = 0; continue; }
      l[o] = f.x; l[o + 1] = f.z; l[o + 2] = f.y; l[o + 3] = 0.7 * Math.cos(f.yaw);
      x0 = Math.min(x0, f.x); x1 = Math.max(x1, f.x); z0 = Math.min(z0, f.z); z1 = Math.max(z1, f.z);
    }
    // Net and spectators. impact: side, z, y, seconds since the ball went in. option: depth of the bulge, 0, seconds since the cheer began, 0
    const net = s.net, cheer = s.cheer ?? -1;
    l[12] = net ? net.side : cheer >= 0 ? 1 : 0; l[13] = net ? (net.z * 3.72) / pitch.goalHalf : 0; l[14] = net ? (net.y * 2.5) / pitch.goalH : 0; l[15] = net?.age ?? 9;
    l[92] = net?.depth ?? 0; l[93] = 0; l[94] = cheer; l[95] = 0;
    l[96] = b?.ax ?? 0; l[97] = b?.ay ?? 0; l[98] = b?.r ?? 0.19;
    l.fill(0, 100, 116);
    l[116] = x0 - 0.7; l[117] = z0 - 0.7; l[118] = x1 + 0.7; l[119] = z1 + 0.7; l[120] = n;
  };

  const engine = {
    kind: 'gl', canvas, gl,
    /** Layers of our own: fn(gl, lens) inside the main pass with its depth buffer. Use PROJECT_GLSL and setProjection from lens.js. */
    under: own.under, over: own.over,
    get stats() { return backend.stats.frame; },
    get near() { return own.mode[3]; },
    get quality() { return q; },
    setQuality(next) { q = next; own.grass = QUALITY[q].grass; own.map = QUALITY[q].map; looksKey = ''; engine.resize(...engine.size); },
    size: [1, 1, 1],
    resize(w, h, dpr = 1) {
      engine.size = [w, h, dpr];
      const scale = Math.min(QUALITY[q].scale, dpr, 2560 / w, 1600 / h), pw = Math.max(2, Math.round((w * scale) / 2) * 2), ph = Math.max(2, Math.round((h * scale) / 2) * 2);
      css = [w, h];
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      puppet.resize(pw / 2, ph / 2);
    },
    /** @param {{halfLen:number,halfWid:number,goalHalf:number,goalH:number,portrait:boolean,surface:0|1|2,strength?:number}} p */
    setPitch(p) {
      Object.assign(pitch, p);
      own.pitch.set([pitch.halfLen, pitch.halfWid, pitch.goalHalf, pitch.goalH]);
      own.mode[0] = pitch.portrait ? 1 : 0; own.mode[1] = pitch.surface ?? 0; own.mode[2] = pitch.strength ?? 1;
    },
    pitch,
    /** @param {import('../contract/scene.js').Scene} s */
    frame(s, dt) {
      scene = s;
      own.cast = s.cast;
      own.mode[3] = s.near ?? 2;
      view = toModule(s.cam, canvas.width / 2, canvas.height / 2, s.dusk ?? 0);
      const g = s.goals;
      own.goals.set([g?.left ?? 1, g?.right ?? 1, g?.wobble ?? 0, g?.wobbleSide ?? 0]);
      const t = s.target;
      own.target.set(t ? [t.x, t.z, t.sx ?? t.x, t.sz ?? t.z + 1] : [900, 900, 901, 901]);
      own.ring.fill(0); own.ringB.fill(0);
      (s.rings ?? []).slice(0, 8).forEach((r, i) => { own.ring.set([r.x, r.z, r.r, r.kind + Math.min(0.995, r.arc ?? 0)], i * 4); own.ringB.set([r.dx ?? 1, r.dz ?? 0, r.plain ? -1 : r.rush ?? 0, r.alpha ?? 1], i * 4); });
      useLooks();
      backend.upload();
      puppet.frame(view, dt);
      backend.present(canvas.width, canvas.height);
    },
    /** World -> CSS pixels with the camera of the last frame. */
    screen(x, y, z, out = {}) {
      if (!view) return Object.assign(out, { x: 0, y: 0, depth: 1, scale: 1, front: false });
      project(view, x, y, z, out);
      const k = css[0] / view.w;
      out.x *= k; out.y *= k; out.scale *= k;
      return out;
    },
    programs: backend.programs,
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
  return engine;
}
