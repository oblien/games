// Tiny wasm disassembler: node wasmdis.mjs file.wasm funcIndex|all [out]
import fs from 'node:fs';
export function load(path) {
  const b = fs.readFileSync(path); let p = 8; const dv = new DataView(b.buffer, b.byteOffset, b.length);
  const uleb = () => { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return r; };
  const sleb = (bits = 32) => { let r = 0n, s = 0n, x; do { x = BigInt(b[p++]); r |= (x & 127n) << s; s += 7n; } while (x & 128n); if (x & 64n) r |= -1n << s; return bits === 32 ? Number(BigInt.asIntN(32, r)) : BigInt.asIntN(64, r); };
  const str = () => { const n = uleb(); const s = b.subarray(p, p + n).toString('utf8'); p += n; return s; };
  const VT = { 0x7f: 'i32', 0x7e: 'i64', 0x7d: 'f32', 0x7c: 'f64', 0x7b: 'v128', 0x70: 'funcref', 0x6f: 'externref', 0x40: '' };
  const m = { types: [], imports: [], funcs: [], names: {}, exports: {}, globals: [], bodies: [], table: [] };
  while (p < b.length) {
    const id = b[p++]; const n = uleb(); const end = p + n;
    if (id === 1) { const c = uleb(); for (let i = 0; i < c; i++) { p++; const a = uleb(), ps = []; for (let j = 0; j < a; j++) ps.push(VT[b[p++]]); const r = uleb(), rs = []; for (let j = 0; j < r; j++) rs.push(VT[b[p++]]); m.types.push({ ps, rs }); } }
    else if (id === 2) { const c = uleb(); for (let i = 0; i < c; i++) { const mo = str(), nm = str(), k = b[p++]; if (k === 0) { m.imports.push({ mo, nm, type: uleb() }); } else if (k === 2) { const fl = uleb(); uleb(); if (fl & 1) uleb(); } else if (k === 1) { p++; const fl = uleb(); uleb(); if (fl & 1) uleb(); } else p += 2; } }
    else if (id === 3) { const c = uleb(); for (let i = 0; i < c; i++) m.funcs.push(uleb()); }
    else if (id === 6) { const c = uleb(); for (let i = 0; i < c; i++) { const t = VT[b[p++]], mut = b[p++]; const op = b[p++]; let v; if (op === 0x41) v = sleb(); else if (op === 0x42) v = sleb(64); else if (op === 0x43) { v = dv.getFloat32(p, true); p += 4; } else if (op === 0x44) { v = dv.getFloat64(p, true); p += 8; } else if (op === 0x23) v = 'g' + uleb(); else if (op === 0xfd) { uleb(); v = b.subarray(p, p + 16).toString('hex'); p += 16; } else if (op === 0xd0) { p++; v = 'null'; } while (b[p++] !== 0x0b); m.globals.push({ t, mut, v }); } }
    else if (id === 7) { const c = uleb(); for (let i = 0; i < c; i++) { const nm = str(), k = b[p++], ix = uleb(); if (k === 0) m.exports[nm] = ix; } }
    else if (id === 9) { const c = uleb(); for (let i = 0; i < c; i++) { const fl = uleb(); if (fl === 0) { p++; const off = sleb(); p++; const k = uleb(); for (let j = 0; j < k; j++) m.table[off + j] = uleb(); } else break; } }
    else if (id === 10) { const c = uleb(); for (let i = 0; i < c; i++) { const sz = uleb(); m.bodies.push([p, p + sz]); p += sz; } }
    p = end;
  }
  m.nImp = m.imports.length; for (const [k, v] of Object.entries(m.exports)) m.names[v] = k; m.imports.forEach((im, i) => m.names[i] = im.mo + '.' + im.nm);
  const N = {}; const def = (o, s) => s.split(' ').forEach((x, i) => N[o + i] = x);
  def(0x45, 'i32.eqz i32.eq i32.ne i32.lt_s i32.lt_u i32.gt_s i32.gt_u i32.le_s i32.le_u i32.ge_s i32.ge_u i64.eqz i64.eq i64.ne i64.lt_s i64.lt_u i64.gt_s i64.gt_u i64.le_s i64.le_u i64.ge_s i64.ge_u f32.eq f32.ne f32.lt f32.gt f32.le f32.ge f64.eq f64.ne f64.lt f64.gt f64.le f64.ge i32.clz i32.ctz i32.popcnt i32.add i32.sub i32.mul i32.div_s i32.div_u i32.rem_s i32.rem_u i32.and i32.or i32.xor i32.shl i32.shr_s i32.shr_u i32.rotl i32.rotr i64.clz i64.ctz i64.popcnt i64.add i64.sub i64.mul i64.div_s i64.div_u i64.rem_s i64.rem_u i64.and i64.or i64.xor i64.shl i64.shr_s i64.shr_u i64.rotl i64.rotr f32.abs f32.neg f32.ceil f32.floor f32.trunc f32.nearest f32.sqrt f32.add f32.sub f32.mul f32.div f32.min f32.max f32.copysign f64.abs f64.neg f64.ceil f64.floor f64.trunc f64.nearest f64.sqrt f64.add f64.sub f64.mul f64.div f64.min f64.max f64.copysign i32.wrap_i64 i32.trunc_f32_s i32.trunc_f32_u i32.trunc_f64_s i32.trunc_f64_u i64.extend_i32_s i64.extend_i32_u i64.trunc_f32_s i64.trunc_f32_u i64.trunc_f64_s i64.trunc_f64_u f32.convert_i32_s f32.convert_i32_u f32.convert_i64_s f32.convert_i64_u f32.demote_f64 f64.convert_i32_s f64.convert_i32_u f64.convert_i64_s f64.convert_i64_u f64.promote_f32 i32.reinterpret_f32 i64.reinterpret_f64 f32.reinterpret_i32 f64.reinterpret_i64 i32.extend8_s i32.extend16_s i64.extend8_s i64.extend16_s i64.extend32_s');
  const MEM = {}; 'i32.load i64.load f32.load f64.load i32.load8_s i32.load8_u i32.load16_s i32.load16_u i64.load8_s i64.load8_u i64.load16_s i64.load16_u i64.load32_s i64.load32_u i32.store i64.store f32.store f64.store i32.store8 i32.store16 i64.store8 i64.store16 i64.store32'.split(' ').forEach((x, i) => MEM[0x28 + i] = x);
  // visit(body): returns array of [depth, text, op, imm]
  m.dis = fi => {
    const [s, e] = m.bodies[fi - m.nImp]; p = s; const t = m.types[m.funcs[fi - m.nImp]]; const locals = []; const lc = uleb(); for (let i = 0; i < lc; i++) { const c = uleb(), ty = VT[b[p++]]; locals.push(`${c}x${ty}`); }
    const out = []; let d = 0; const bt = () => { const x = b[p]; if (x === 0x40 || VT[x]) { p++; return VT[x] || ''; } return 'type' + sleb(); }; const ma = () => { const a = uleb(); return [uleb(), a]; };
    while (p < e) {
      const at = p, op = b[p++]; let tx, dd = d;
      if (op === 0) tx = 'unreachable'; else if (op === 1) tx = 'nop'; else if (op === 2 || op === 3 || op === 4) { tx = ['block', 'loop', 'if'][op - 2] + ' ' + bt(); d++; } else if (op === 5) { tx = 'else'; dd--; } else if (op === 0x0b) { d--; dd = d; tx = 'end'; }
      else if (op === 0x0c) tx = 'br ' + uleb(); else if (op === 0x0d) tx = 'br_if ' + uleb(); else if (op === 0x0e) { const c = uleb(), l = []; for (let i = 0; i <= c; i++) l.push(uleb()); tx = 'br_table ' + l.join(' '); } else if (op === 0x0f) tx = 'return';
      else if (op === 0x10) { const f = uleb(); tx = `call $${f}${m.names[f] ? ' ;' + m.names[f] : ''}`; } else if (op === 0x11) { const ty = uleb(); uleb(); tx = `call_indirect (${m.types[ty].ps})->${m.types[ty].rs}`; } else if (op === 0x1a) tx = 'drop'; else if (op === 0x1b) tx = 'select'; else if (op === 0x1c) { const c = uleb(); p += c; tx = 'select_t'; }
      else if (op >= 0x20 && op <= 0x24) tx = ['local.get', 'local.set', 'local.tee', 'global.get', 'global.set'][op - 0x20] + ' ' + uleb(); else if (op === 0x25 || op === 0x26) tx = 'table.' + (op === 0x25 ? 'get ' : 'set ') + uleb();
      else if (MEM[op]) { const [o] = ma(); tx = MEM[op] + (o ? ' +' + o : ''); } else if (op === 0x3f || op === 0x40) { p++; tx = op === 0x3f ? 'memory.size' : 'memory.grow'; }
      else if (op === 0x41) tx = 'i32.const ' + sleb(); else if (op === 0x42) tx = 'i64.const ' + sleb(64); else if (op === 0x43) { tx = 'f32.const ' + Number(dv.getFloat32(p, true).toPrecision(7)); p += 4; } else if (op === 0x44) { tx = 'f64.const ' + dv.getFloat64(p, true); p += 8; }
      else if (N[op]) tx = N[op]; else if (op === 0xd0) { p++; tx = 'ref.null'; } else if (op === 0xd1) tx = 'ref.is_null'; else if (op === 0xd2) tx = 'ref.func ' + uleb();
      else if (op === 0xfc) { const o = uleb(); if (o < 8) tx = 'trunc_sat.' + o; else if (o === 10) { p += 2; tx = 'memory.copy'; } else if (o === 11) { p++; tx = 'memory.fill'; } else if (o === 8) { uleb(); p++; tx = 'memory.init'; } else if (o === 9) { uleb(); tx = 'data.drop'; } else { uleb(); if (o === 12 || o === 14) uleb(); tx = 'fc.' + o; } }
      else if (op === 0xfd) { const o = uleb(); if (o <= 11 || o === 92 || o === 93) { const [f] = ma(); tx = `v128.mem.${o} +${f}`; } else if (o === 12) { const f = []; for (let i = 0; i < 4; i++) f.push(Number(dv.getFloat32(p + i * 4, true).toPrecision(7))); tx = `v128.const f32x4 ${f.join(' ')} hex ${b.subarray(p, p + 16).toString('hex')}`; p += 16; } else if (o === 13) { tx = 'i8x16.shuffle ' + [...b.subarray(p, p + 16)].join(' '); p += 16; } else if (o >= 21 && o <= 34) tx = `lane.${o} ${b[p++]}`; else if (o >= 84 && o <= 91) { const [f] = ma(); tx = `v128.memlane.${o} +${f} lane${b[p++]}`; } else tx = 'simd.' + o; }
      else { tx = `??${op.toString(16)}`; out.push([dd, tx, at]); break; }
      out.push([dd, tx, at]);
    }
    return { fi, name: m.names[fi], sig: `(${t.ps})->${t.rs}`, locals: locals.join(' '), size: e - s, code: out };
  };
  return m;
}
if (process.argv[1].endsWith('wasmdis.mjs')) {
  const m = load(process.argv[2]);
  if (process.argv[3] === 'all') { const o = []; for (let i = m.nImp; i < m.nImp + m.funcs.length; i++) { const f = m.dis(i); o.push(`\n;; func $${i} ${f.name || ''} ${f.sig} locals ${f.locals} size ${f.size}`); for (const [d, t] of f.code) o.push(' '.repeat(Math.max(0, d)) + t); } fs.writeFileSync(process.argv[4], o.join('\n')); console.log('funcs', m.funcs.length, 'lines', o.length); }
  else { const f = m.dis(Number(process.argv[3])); console.log(`func $${f.fi} ${f.name || ''} ${f.sig} locals ${f.locals} size ${f.size}`); for (const [d, t] of f.code) console.log(' '.repeat(Math.max(0, d)) + t); }
}
