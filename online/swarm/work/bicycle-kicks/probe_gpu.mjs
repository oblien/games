import { start } from './host.mjs';
const h = await start({ args: { mode: process.argv[2] || 'solo' } }); const { spec, ex } = h; const S = (p, n) => Buffer.from(h.u8(p, n)).toString('utf16le');
const wrap = (k, f) => { const o = spec[k]; spec[k] = (...a) => { const r = o ? o(...a) : h.fallback(k, a); f(a, r); return r; }; };
const rows = [];
wrap('rive_blob_v1.asset_read', (a, r) => rows.push(`asset_read ${S(a[1], a[2])} off=${a[3]} len=${a[5]} ret=${r}`));
wrap('rive_gpu_v1.buffer_new', (a, r) => rows.push(`buffer_new #${r} usage=${a[0]} size=${a[1]} a2=${a[2]} dataLen=${a[4]}`));
wrap('rive_gpu_v1.texture_new', (a, r) => rows.push(`texture_new #${r} ${Buffer.from(h.u8(a[0], a[1])).toString('hex')}`));
wrap('rive_gpu_v1.canvas_new', (a, r) => rows.push(`canvas_new #${r} ${a}`));
wrap('rive_gpu_v1.sampler_new', (a, r) => rows.push(`sampler_new #${r} ${Buffer.from(h.u8(a[0], a[1])).toString('hex')}`));
wrap('rive_gpu_v1.shader_module_from_asset', (a, r) => rows.push(`shader_module #${r} ${S(a[1], a[2])} idx=${a[3]}`));
wrap('rive_gpu_v1.bind_group_layout_from_shader', (a, r) => rows.push(`bgl_from_shader #${r} shader=${a[0]} group=${a[1]} dyn=${Buffer.from(h.u8(a[2], a[3] * 4)).toString('hex')}`));
wrap('rive_gpu_v1.pipeline_new', (a, r) => rows.push(`pipeline_new #${r} "${Buffer.from(h.u8(a[2], a[3])).toString('utf8').replace(/\0/g, '')}" ${Buffer.from(h.u8(a[0], a[1])).toString('hex')}`));
wrap('rive_gpu_v1.bind_group_new', (a, r) => rows.push(`bind_group #${r} layout=${a[0]} bufs=${Buffer.from(h.u8(a[1], a[2])).toString('hex')} tex=${Buffer.from(h.u8(a[3], a[4])).toString('hex')} smp=${Buffer.from(h.u8(a[5], a[6])).toString('hex')}`));
wrap('rive_lanes_v1.start', (a, r) => rows.push(`lane_start #${r} ${a}`));
wrap('rive_image_v1.from_asset', (a, r) => rows.push(`image #${r} ${S(a[1], a[2])}`));
wrap('rive_shared_v1.ring_create', (a, r) => rows.push(`ring_create ${a}`));
try { console.log('init', h.init()); } catch (e) { console.log('INIT THREW', h.where(e)); }
console.log('featN', h.info.featN); console.log(rows.map(r => r.slice(0, 640)).join('\n'));
