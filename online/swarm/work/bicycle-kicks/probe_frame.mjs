import { start } from './host.mjs'; import fs from 'node:fs';
const mode = process.argv[2] || 'solo', secs = Number(process.argv[3] || 10), W = Number(process.argv[4] || 1440), Hh = Number(process.argv[5] || 900);
const h = await start({ args: { mode, ...(process.argv[6] ? JSON.parse(process.argv[6]) : {}) } }); const { spec, ex } = h; const hex = (p, n) => Buffer.from(h.u8(p, n)).toString('hex');
const wrap = (k, f) => { const o = spec[k]; spec[k] = (...a) => { const r = o ? o(...a) : h.fallback(k, a); f(a, r); return r; }; };
const pipes = {}, bufs = {}; let on = false; const ev = []; let cur = null; const upd = {}; let n2d = {};
wrap('rive_gpu_v1.pipeline_new', (a, r) => { pipes[r] = { hex: hex(a[0], a[1]), label: hex(a[2], a[3]) }; });
wrap('rive_gpu_v1.buffer_new', (a, r) => { bufs[r] = { usage: a[0], size: a[1] }; });
wrap('rive_gpu_v1.texture_new', (a, r) => { const d = new DataView(ex.memory.buffer, a[0], a[1]); console.log('texture', r, d.getUint32(0, true) + 'x' + d.getUint32(4, true), 'fmt', d.getUint32(12, true), 'ms', d.getUint32(24, true)); });
wrap('rive_gpu_v1.canvas_resize', (a, r) => console.log('canvas_resize', a.slice(0, 3).join(','), 'opts', hex(a[3], a[4] * 4)));
wrap('rive_gpu_v1.canvas_new', (a, r) => console.log('canvas_new', a.join(','), '=>', r));
wrap('rive_gpu_v1.pass_begin', (a, r) => { cur = { pass: r, label: Buffer.from(h.u8(a[2], a[3])).toString('utf16le'), desc: hex(a[0], a[1]), draws: [] }; ev.push(cur); });
wrap('rive_gpu_v1.pass_set_pipeline', a => { cur.pipe = a[1]; });
wrap('rive_gpu_v1.pass_set_vertex_buffer', a => { cur['vb' + a[1]] = a[2] + '+' + a[3]; });
wrap('rive_gpu_v1.pass_set_index_buffer', a => { cur.ib = a[1] + '+' + a[2] + ' f' + a[3]; });
wrap('rive_gpu_v1.pass_draw_indexed', a => cur.draws.push({ t: 'ix', pipe: cur.pipe, n: a[1], inst: a[2], rest: a.slice(3), vb: [cur.vb0, cur.vb1].filter(Boolean).join('|'), ib: cur.ib }));
wrap('rive_gpu_v1.pass_draw', a => cur.draws.push({ t: 'v', pipe: cur.pipe, n: a[1], inst: a[2], rest: a.slice(3), vb: [cur.vb0, cur.vb1].filter(Boolean).join('|') }));
wrap('rive_gpu_v1.buffer_update', a => { if (on) (upd[a[0]] ||= []).push([a[1], a[3]]); });
for (const k of ['draw_path', 'draw_image', 'clip_path', 'save']) wrap('rive_renderer_v1.' + k, () => { if (on) n2d[k] = (n2d[k] || 0) + 1; });
wrap('rive_artboard_v1.draw', () => { if (on) n2d.artboard = (n2d.artboard || 0) + 1; });
try { console.log('init', h.init()); h.resize(W, Hh, 1); const R = h.newHandle('renderer'); const N = Math.round(secs * 60); let tA = 0, tD = 0; for (let i = 0; i < N; i++) { let t = performance.now(); h.advance(1 / 60); tA += performance.now() - t; if (i >= N - 31 && i < N - 1) { t = performance.now(); ex.host_obj_draw(h.st, h.obj, R); tD += performance.now() - t; } } ev.length = 0; on = true; ex.host_obj_draw(h.st, h.obj, R); on = false; console.log('avg advance ms', (tA / N).toFixed(3), 'avg draw ms (cpu, stubs)', (tD / 30).toFixed(3)); } catch (e) { console.log('THREW', h.where(e)); }
let T = 0, D = 0; for (const p of ev) { console.log(`PASS "${p.label}" desc=${p.desc.slice(0, 200)}`); for (const d of p.draws) { const tri = d.n / 3 * d.inst; T += tri; D++; console.log(`   ${d.t} pipe=${d.pipe} n=${d.n} inst=${d.inst} rest=${d.rest} tris=${Math.round(tri)} vb=${d.vb} ib=${d.ib || ''}`); } }
console.log('TOTAL passes', ev.length, 'draws', D, 'tris', Math.round(T), '2D', JSON.stringify(n2d)); console.log('buffer updates', Object.entries(upd).map(([k, v]) => `#${k}(${bufs[k]?.size}):${v.map(x => x.join('+')).join(',')}`).join(' '));
console.log('mem MB', ex.memory.buffer.byteLength / 1048576);
fs.writeFileSync('pipes.json', JSON.stringify(pipes));
