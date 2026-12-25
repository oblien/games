// Typed struct layouts, derived from field loads/stores in the tick ($350) and the pose solver ($482).
import { load } from './wasmdis.mjs';

const m = load('extract/scripts_as.wasm');
const sigOf = (i) => m.types[i < m.nImp ? m.imports[i].type : m.funcs[i - m.nImp]];

// Small abstract stack machine. A value is null or { k: kind }.
function scan(fi, seeds) {
  const code = m.dis(fi).code.map((c) => c[1]);
  const kinds = new Map(Object.entries(seeds));
  const out = { M: {}, A: {}, T: {} };
  const st = [];
  const note = (k, off, ty, rw) => {
    if (!out[k]) return;
    const o = (out[k][off] ||= { ty: new Set(), r: 0, w: 0 });
    o.ty.add(ty);
    o[rw]++;
  };
  const next = { M4: 'Aarr', M8: 'Tarr', Aarr4: 'Adat', Tarr4: 'Tdat' };
  for (const t of code) {
    const [op, a] = t.split(' ');
    const mem = t.match(/^(i32|i64|f64|f32)\.(load|store)(\w*)(?: \+(\d+))?/);
    if (mem) {
      const off = Number(mem[4] || 0);
      if (mem[2] === 'store') {
        st.pop();
        const b = st.pop();
        if (b) note(b.k, off, mem[1] + mem[3], 'w');
      } else {
        const b = st.pop();
        let r = null;
        if (b) {
          note(b.k, off, mem[1] + mem[3], 'r');
          const n = next[b.k + off];
          if (n) r = { k: n };
          else if (b.k === 'Adat') r = { k: 'A' };
          else if (b.k === 'Tdat') r = { k: 'T' };
        }
        st.push(r);
      }
    } else if (op === 'local.get') st.push(kinds.get(a) || null);
    else if (op === 'local.tee') kinds.set(a, st[st.length - 1] || null);
    else if (op === 'local.set') kinds.set(a, st.pop() || null);
    else if (op === 'call') {
      const s = sigOf(Number(a.slice(1)));
      for (let i = 0; i < s.ps.length; i++) st.pop();
      for (let i = 0; i < s.rs.length; i++) st.push(null);
    } else if (/\.const/.test(op) || op === 'global.get' || op === 'memory.size') st.push(null);
    else if (op === 'global.set' || op === 'drop' || op === 'br_if' || op === 'if') st.pop();
    else if (op === 'select') {
      st.pop();
      const b = st.pop();
      const c = st.pop();
      st.push(c || b || null);
    } else if (op === 'i32.add') {
      const b = st.pop();
      const c = st.pop();
      const keep = [c, b].find((v) => v && /dat$/.test(v.k));
      st.push(keep || null);
    } else if (/^(i32|i64|f32|f64)\.(eqz|clz|ctz|abs|neg|ceil|floor|trunc|nearest|sqrt|convert|wrap|extend|demote|promote|reinterpret)/.test(op) || op.startsWith('trunc_sat')) {
      st.pop();
      st.push(null);
    } else if (/^(i32|i64|f32|f64)\./.test(op)) {
      st.pop();
      st.pop();
      st.push(null);
    }
  }
  return out;
}

const tick = scan(350, { 0: { k: 'M' } });
const pose = scan(482, { 1: { k: 'M' } });
for (const [k, name] of [['M', 'MATCH'], ['A', 'ATHLETE'], ['T', 'TEAM']]) {
  const offs = [...new Set([...Object.keys(tick[k]), ...Object.keys(pose[k])].map(Number))].sort((x, y) => x - y);
  console.log(name + '  offset:type tickR/W poseR');
  console.log(offs.map((o) => {
    const a = tick[k][o] || { ty: new Set(), r: 0, w: 0 };
    const b = pose[k][o] || { ty: new Set(), r: 0, w: 0 };
    return `${o}:${[...new Set([...a.ty, ...b.ty])].join('/')} ${a.r}/${a.w} ${b.r}`;
  }).join(' | '));
}
const calls = {};
for (const [, t] of m.dis(350).code) {
  const c = t.match(/^call \$(\d+)/);
  if (c) calls[c[1]] = (calls[c[1]] || 0) + 1;
}
console.log('tick callees', Object.entries(calls).map(([k, v]) => `$${k}/${sigOf(Number(k)).ps.length}args x${v} ${m.dis(Number(k)).size}b`).join(', '));
