import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { createPuppet } from '/home/games/online/games/bicycle-kicks/src/engine/host.js';
const dir = '/home/games/online/games/bicycle-kicks/.cache/assets/'; const files = {}, bundles = {};
for (const n of ['Town', 'TownFaces', 'TownNear', 'Forward', 'Triangles', 'Voices', 'puppet.wasm']) files[n] = gunzipSync(readFileSync(dir + n + '.gz')); for (const n of ['Forward', 'Pitch', 'Optics', 'Viewfinder']) bundles[n] = gunzipSync(readFileSync(dir + n + '.shader.gz'));
let id = 0, on = false; const mods = {}, pipes = {}; let cur;
const backend = { own: {}, add: () => ++id, picture: () => ({}), imports: (mem, str) => new Proxy({ features: () => 0, shader_target: () => 1, target_view: () => 0, pass_finish: () => {},
  shader_asset_bytes: (c, p, n, out, cap) => { const b = bundles[str(p, n).replace(/^\//, '')]; if (cap) new Uint8Array(mem(), out, cap).set(b.subarray(0, cap)); return b.length; },
  shader_module_from_asset: (c, p, n, i) => { mods[++id] = str(p, n) + '.' + i; return id; },
  pipeline_new: (pA) => { const u = new Uint32Array(mem().slice(pA, pA + 120)); pipes[++id] = [mods[u[0]], mods[u[1]], 'cull' + u[10], 'cmp' + u[13], 'w' + u[14]].join(' '); return id; },
  buffer_update: () => {}, pass_begin: () => { cur = {}; if (on) console.log('PASS'); return ++id; }, pass_set_pipeline: (p, i) => { cur.pipe = pipes[i]; }, pass_set_bind_group: (p, i, g) => { (cur.bg ??= {})[i] = g; }, pass_set_vertex_buffer: (p, s, b, o) => { (cur.vb ??= {})[s] = b + '+' + o; }, pass_set_index_buffer: () => {},
  pass_draw: (p, n, i, f) => { if (on) console.log('  draw', cur.pipe, 'first', f, 'n', n, 'inst', i, 'bg', JSON.stringify(cur.bg), 'vb', JSON.stringify(cur.vb)); }, pass_draw_indexed: (p, n, i, f) => { if (on) console.log('  idx ', cur.pipe, 'n', n, 'x', i); },
}, { get: (t, k) => t[k] ?? (/release$/.test(k) ? () => {} : () => ++id) }) };
const g = await createPuppet({ backend, files }); g.resize(480, 300);
const cam = (x, z, o = {}) => ({ x, z, ppm: 32, dist: 14.5, anchor: 0.7, dusk: 0, sinPitch: 0.28, cosPitch: 0.96, sinYaw: 0, cosYaw: 1, ...o });
for (const [name, c] of [['centre', cam(0, 0)], ['right goal', cam(24, 0)], ['wide', cam(0, 0, { ppm: 8 })]]) { for (let i = 0; i < 5; i++) g.frame(c, 1 / 60); on = true; console.log('==', name); g.frame(c, 1 / 60); on = false; }
