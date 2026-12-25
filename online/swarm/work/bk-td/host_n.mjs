// Headless driver for the original game module: node-only, no GPU, no Rive runtime.
import fs from 'node:fs'; import { boot } from './headless_n.mjs';
const DIR = '/tmp/claude-0/s/473610495019/scratchpad/work/bicycle-kicks/extract/'; const files = Object.fromEntries(fs.readdirSync(DIR).map(f => [f.replace(/\.shader\.bin$|\.\w+$/, ''), DIR + f]));
export async function start(opts = {}) {
  const h = await boot(opts); const { ex, spec, txt, u8, mem } = h; const S = (p, n) => { const b = Buffer.from(u8(p, n)); return n > 1 && b[1] === 0 ? b.toString('utf16le') : b.toString('utf8'); };
  h.info = { handles: {}, gpu: [], log: [] }; const H = (kind, d) => { const id = h.newHandle(kind); h.info.handles[id] = { kind, ...d }; return id; };
  const raw = (p, n) => Buffer.from(u8(p, n)).toString('hex');
  h.fallback = (k, a) => H(k, { a });
  const blob = {}; const rd = (n, sh) => { const k = (sh ? 'S:' : 'B:') + n; if (blob[k]) return blob[k]; const f = sh ? DIR + n + '.shader.bin' : [DIR + n + '.bin', files[n]].find(x => x && fs.existsSync(x)); if (!f || !fs.existsSync(f)) { (h.info.missing ||= []).push(k); return null; } return blob[k] = fs.readFileSync(f); }; const getBlob = n => rd(n, false) || Buffer.alloc(0);
  Object.assign(spec, {
    'rive_blob_v1.asset_bytes': (ctx, np, nl, out, cap) => { const b = getBlob(S(np, nl)); if (cap) u8(out, Math.min(cap, b.length)).set(b.subarray(0, cap)); return b.length; },
    'rive_blob_v1.asset_read': (ctx, np, nl, off, out, cap) => { const b = getBlob(S(np, nl)); const c = b.subarray(off, off + cap); u8(out, c.length).set(c); return opts.readRet ? opts.readRet(b, off, cap) : b.length; },
    'rive_gpu_v1.features': (p, n) => { h.info.featN = n; for (let i = 0; i < n; i++) mem().setUint32(p + i * 4, opts.features?.[i] ?? 0, true); return n; },
    'rive_gpu_v1.shader_target': () => 1, 'rive_gpu_v1.shader_asset_id': (c, p, n) => H('shaderAsset', { name: S(p, n) }),
    'rive_gpu_v1.shader_asset_bytes': (c, np, nl, out, cap) => { const nm = S(np, nl); (h.info.shaderReq ||= []).push(nm + ':' + cap); const b = rd(nm, true)?.subarray(1); if (!b) return opts.shaderMissing ?? -1; if (cap) u8(out, Math.min(cap, b.length)).set(b.subarray(0, cap)); return b.length; },
    'rive_gpu_v1.shader_module_from_asset': (c, p, n, t) => H('shaderModule', { name: S(p, n), t }),
    'rive_font_v1.metrics': (f, p, n) => { for (let i = 0; i < n; i++) mem().setFloat32(p + i * 4, [0.95, -0.25, 0, 0.7, 0.5][i] ?? 0, true); },
    'rive_font_v1.glyph_verbs': () => 0, 'rive_font_v1.glyph_points': () => 0, 'rive_text_v1.lines': (t, p, n) => { for (let i = 0; i < n; i++) mem().setUint32(p + i * 4, 0, true); return 9; }, 'rive_text_v1.runs': () => 0, 'rive_text_v1.glyphs': () => 0,
    'rive_font_v1.from_asset': (c, p, n) => H('font', { name: S(p, n) }), 'rive_image_v1.from_asset': (c, p, n) => H('image', { name: S(p, n) }), 'rive_audio_v1.source': (c, p, n) => H('audio', { name: S(p, n) }),
    'rive_image_v1.width': () => 2172, 'rive_image_v1.height': () => 724, 'rive_rt_v1.arg': (np, nl, out, cap) => { const k = S(np, nl); (h.info.args ||= []).push(k); const v = opts.args?.[k]; if (v == null) return -1; const b = Buffer.from(v, 'utf16le'); u8(out, Math.min(cap, b.length)).set(b.subarray(0, cap)); return b.length; },
    'rive_artboard_v1.node_transform': (n, p, c) => { for (let i = 0; i < c; i++) mem().setFloat32(p + i * 4, [1, 0, 0, 1, 0, 0][i] ?? 0, true); }, 'rive_artboard_v1.advance': () => 1, 'rive_artboard_v1.node_live': () => 1,
    'rive_data_v1.string_get': () => 0, 'rive_data_v1.boolean_get': () => 0, 'rive_data_v1.number_get': () => 0, 'rive_data_v1.string_changed': () => 0, 'rive_data_v1.blob_changed': () => 0,
    'rive_lanes_v1.state': () => opts.laneState ?? 1, 'rive_audio_v1.sound_completed': () => 1, 'rive_net_v1.fetch': (p, n) => { (h.info.fetch ||= []).push(S(p, Math.min(n, 400))); return H('fetch'); },
    'rive_socket_v1.state': () => 3, 'rive_datagram_v1.state': () => 3, 'rive_datagram_v1.has': () => 0, 'rive_path_v1.points': () => 0, 'rive_path_v1.verbs': () => 0, 'rive_artboard_v1.node_bounds': (a, b, p, n) => { for (let i = 0; i < n; i++) mem().setFloat32(p + i * 4, [0, 0, 100, 20][i] ?? 0, true); },
  });
  for (const k of ['buffer_new', 'texture_new', 'pipeline_new', 'bind_group_new', 'sampler_new', 'bind_group_layout_from_entries', 'texture_view_new', 'canvas_new', 'pass_begin']) { const key = 'rive_gpu_v1.' + k;
    spec[key] = (...a) => { let d = { a }; if (k === 'texture_new' || k === 'sampler_new') d.desc = raw(a[0], a[1]); if (k === 'pipeline_new') { d.desc = raw(a[0], a[1]); d.label = S(a[2], a[3]); } if (k === 'buffer_new') { d.len = a[4]; d.usage = a[0]; d.size = a[1]; if (opts.keepBuffers && a[4]) d.data = Buffer.from(u8(a[3], a[4])); } if (k === 'pass_begin') { d.desc = raw(a[0], a[1]); d.label = S(a[2], a[3]); } if (k === 'bind_group_new') { d.x = raw(a[1], a[2]); d.y = raw(a[3], a[4]); d.z = raw(a[5], a[6]); } const id = H(k, d); h.info.gpu.push([k, id]); h.onGpu?.(k, id, d); return id; }; }
  const z16 = s => { const p = ex.malloc(s.length * 2 + 2); const d = mem(); for (let i = 0; i < s.length; i++) d.setUint16(p + i * 2, s.charCodeAt(i), true); d.setUint16(p + s.length * 2, 0, true); return p; };
  const st = ex.host_newstate(); ex.host_register_embedded(st); ex.host_require(st, z16('Game')); const cls = ex.host_ref(st);
  h.st = st; h.obj = ex.host_obj_instantiate(st, cls, 0); h.ctx = ex.host_obj_context(st);
  h.game = ex.scriptInstance(h.obj);
  h.bind = () => { h.slots = {}; for (const n of ['letterRig', 'passRig', 'menuRig']) { const sl = ex.host_obj_input_slot(st, h.obj, z16(n)); h.slots[n] = sl; ex.host_obj_set_artboard(st, h.obj, sl, H('artboard', { name: n })); } const nl = ex.host_obj_input_slot(st, h.obj, z16('nameLine')); h.slots.nameLine = nl; ex.host_obj_set_node_ref(st, h.obj, nl, H('artboard', { name: 'main' }), 12); };
  h.init = () => { h.bind(); return ex.host_obj_user_init(st, h.obj, h.ctx); };
  h.resize = (w, H2, s = 1) => ex.host_obj_layout_resize_v2(st, h.obj, w, H2, s);
  h.advance = dt => { h.tick(dt); const r = ex.host_obj_advance(st, h.obj, dt); ex.__riveFrameMinor?.(); return r; };
  h.where = e => String(e).slice(0, 160) + ' @ ' + (e.stack || '').split('\n').slice(1, 12).map(s => (s.match(/wasm-function\[(\d+)\]/) || [, '?'])[1]).join('<');
  return h;
}
if (process.argv[1].endsWith('host.mjs')) {
  const h = await start({}); const { ex } = h;
  const t = Date.now(); try { console.log('init', h.init()); } catch (e) { console.log('INIT THREW', h.where(e)); }
  console.log('ms', Date.now() - t, 'mem MB', ex.memory.buffer.byteLength / 1048576, 'args', h.info.args, 'missing', h.info.missing, 'shaderReq', h.info.shaderReq, 'fetch', h.info.fetch); console.log(Object.entries(h.calls).map(e => e.join(':')).join(' '));
  try { h.resize(1440, 900); console.log('resized'); } catch (e) { console.log('RESIZE THREW', h.where(e)); }
  try { for (let i = 0; i < 120; i++) h.advance(1 / 60); console.log('advanced 120'); } catch (e) { console.log('ADVANCE THREW', h.where(e)); }
  console.log('calls', Object.entries(h.calls).map(e => e.join(':')).join(' '));
}
