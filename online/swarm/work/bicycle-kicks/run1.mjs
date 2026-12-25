import { boot } from './headless.mjs';
const h = await boot({ log: false }); const { ex, spec } = h; let seq = [];
const z16 = s => { const p = ex.malloc(s.length * 2 + 2); const d = new DataView(ex.memory.buffer); for (let i = 0; i < s.length; i++) d.setUint16(p + i * 2, s.charCodeAt(i), true); d.setUint16(p + s.length * 2, 0, true); return p; };
h.fallback = (k, a) => { const r = h.newHandle(k); if (seq.length < 400) seq.push(k + '(' + a.join(',') + ')=' + r); return r; };
const st = ex.host_newstate(); console.log('state', st, 'embedded', ex.host_register_embedded(st));
for (const nm of ['Game', 'Game#Game']) { const r = ex.host_require(st, z16(nm)); const ref = ex.host_ref(st); console.log('require', nm, r, 'ref', ref); if (ref > 0) { h.cls = ref; const rr = ex.host_obj_instantiate(st, ref, 0); const obj = ex.host_ref(st); const ctx = ex.host_obj_context(st); console.log('instantiate', rr, 'obj', obj, 'ctx', ctx); h.obj = obj; h.ctx = ctx; if (obj > 0 && ctx > 0) break; } }
try { console.log('user_init', ex.host_obj_user_init(st, h.obj, h.ctx)); } catch (e) { console.log('init threw', String(e).slice(0, 200), (e.stack || '').split('\n').slice(1, 9).map(s => s.replace(/.*wasm-function/, 'wf').trim()).join(' < ')); }
console.log(seq.slice(0, 200).join('\n')); console.log(Object.entries(h.calls).map(e => e.join(':')).join(' '));
