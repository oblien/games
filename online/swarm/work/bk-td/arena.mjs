import { start } from '../bicycle-kicks/host_p.mjs';
const h = await start({ args: { mode: 'demo', hud: 'off' }, keepBuffers: true }); const { spec, ex } = h;
const wrap = (k, f) => { const o = spec[k]; spec[k] = (...a) => { const r = o ? o(...a) : h.fallback(k, a); f(a, r); return r; }; };
const pipes = {}, bufs = {}, mods = {}; let on = false, cur = null; const ev = [];
wrap('rive_gpu_v1.shader_module_from_asset', (a, r) => { mods[r] = Buffer.from(h.u8(a[1], a[2])).toString('utf16le').replace(/\0/g, '') + '.' + a[3]; });
wrap('rive_gpu_v1.pipeline_new', (a, r) => { const d = new DataView(ex.memory.buffer, a[0], a[1]); const u = i => d.getUint32(i * 4, true); pipes[r] = { vs: mods[u(0)], fs: mods[u(1)], cull: u(10), cmp: u(13), write: u(14) }; });
wrap('rive_gpu_v1.buffer_new', (a, r) => { bufs[r] = { usage: a[0], size: a[1], data: a[4] ? Buffer.from(h.u8(a[3], a[4])) : null }; });
wrap('rive_gpu_v1.buffer_update', (a) => { const b = bufs[a[0]]; if (!b) return; b.upd = (b.upd || 0) + 1; if (!b.data) b.data = Buffer.alloc(b.size); Buffer.from(h.u8(a[2], a[3])).copy(b.data, a[1]); if (on) ev.push('   update buf ' + a[0] + ' size ' + b.size + ' off ' + a[1] + ' len ' + a[3]); });
wrap('rive_gpu_v1.pass_begin', (a, r) => { cur = {}; if (on) ev.push('PASS ' + Buffer.from(h.u8(a[2], a[3])).toString('latin1').replace(/[^\x20-\x7e]/g, '').slice(-24)); });
wrap('rive_gpu_v1.pass_set_pipeline', a => { cur.pipe = a[1]; });
wrap('rive_gpu_v1.pass_set_vertex_buffer', a => { cur['vb' + a[1]] = [a[2], a[3]]; });
wrap('rive_gpu_v1.pass_set_index_buffer', a => { cur.ib = [a[1], a[3]]; });
wrap('rive_gpu_v1.pass_draw_indexed', a => { if (on) ev.push('   DI ' + JSON.stringify(pipes[cur.pipe]) + ' n ' + a[1] + ' inst ' + a[2] + ' rest ' + a.slice(3) + ' vb0 ' + cur.vb0 + ' vb1 ' + cur.vb1 + ' ib ' + cur.ib); });
wrap('rive_gpu_v1.pass_draw', a => { if (on) ev.push('   D  ' + JSON.stringify(pipes[cur.pipe]) + ' n ' + a[1] + ' inst ' + a[2] + ' rest ' + a.slice(3) + ' vb0 ' + cur.vb0 + ' vb1 ' + cur.vb1); });
console.log('init', h.init()); h.resize(960, 600, 1); const R = h.newHandle('renderer'); for (let i = 0; i < 90; i++) h.advance(1 / 60);
ex.host_obj_draw(h.st, h.obj, R); on = true; ex.host_obj_draw(h.st, h.obj, R); on = false; console.log(ev.join('\n'));
globalThis.X = { bufs, pipes };
// arena vertex buffer: stride?
const arena = ev.find(e => /Pitch\.0/.test(e)); console.log(arena);
for (const [id, b] of Object.entries(bufs)) if (b.size > 20000 || b.upd) console.log('buf', id, 'usage', b.usage, 'size', b.size, 'updates', b.upd || 0);
import fs from 'node:fs'; for (const e of ev) { const m = /Pitch\.0.*vb0 (\d+),(\d+)/.exec(e); if (m && bufs[m[1]]?.data) fs.writeFileSync('arena_' + m[1] + '.bin', bufs[m[1]].data); }
