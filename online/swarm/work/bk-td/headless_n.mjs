// Headless host for the game's own WASM. All imports are stubs that log; handles are increasing ints.
import fs from 'node:fs';
export async function boot({ log = false, onCall = null, asset = {} } = {}) {
  const bytes = fs.readFileSync('/tmp/claude-0/s/473610495019/scratchpad/work/bk-td/nopose.wasm');
  const mod = new WebAssembly.Module(bytes); let ex, mem = () => new DataView(ex.memory.buffer);
  const u8 = (p, n) => new Uint8Array(ex.memory.buffer, p, n); const txt = (p, n) => Buffer.from(u8(p, n)).toString('utf8');
  let handle = 1000; const calls = {}; const trace = []; let clock = 0; const names = {};
  const api = { u8, txt, mem, calls, trace, names, tick: dt => { clock += dt * 1000; }, newHandle: (n) => { const h = ++handle; names[h] = n; return h; } };
  const spec = {
    'rive_rt_v1.now': () => clock, 'rive_rt_v1.random': () => (Math.imul(1103515245, ++handle) + 12345) >>> 0, 'rive_audio_v1.sample_rate': () => 48000, 'rive_audio_v1.time': () => clock / 1000, 'rive_audio_v1.source_duration': () => 1,
    'env.console.log': p => { const n = mem().getUint32(p - 4, true); console.log('[as log]', Buffer.from(u8(p, n)).toString('utf16le')); }, 'env.console.warn': p => { const n = mem().getUint32(p - 4, true); console.log('[as warn]', Buffer.from(u8(p, n)).toString('utf16le')); },
  };
  const imports = {};
  for (const im of WebAssembly.Module.imports(mod)) {
    const key = im.module + '.' + im.name; const o = (imports[im.module] ||= {});
    if (im.kind !== 'function') throw Error(key + ' ' + im.kind);
    o[im.name] = (...a) => { calls[key] = (calls[key] || 0) + 1; const f = api.spec[key]; const r = f ? f(...a) : (/_release$|\.release$/.test(key) ? undefined : api.fallback(key, a)); if (log) console.log(key, a.join(','), '=>', r); if (onCall) onCall(key, a, r); return r; };
  }
  api.spec = spec; api.fallback = (k, a) => 0;
  ex = new WebAssembly.Instance(mod, imports).exports; api.ex = ex; return api;
}
if (process.argv[1].endsWith('headless.mjs')) {
  const h = await boot({ log: true }); const { ex } = h;
  console.log('memory pages', ex.memory.buffer.byteLength / 65536, 'exports', Object.keys(ex).length);
  console.log('scriptInstance', ex.scriptInstance(0));
}
