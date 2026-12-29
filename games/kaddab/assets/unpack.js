// Files of the people and the gun are pressed together: numbers of a kind lie next to each other, each as the difference to
// the one before, and all of it is zipped. This makes the plain file again, byte for byte. (The tool that presses is not part of the game.)
//   'KDP1', length of the plain file, then zipped: number of pieces, per piece kind + size + step + count, then the bytes.
export async function unpack(raw) {
  const v = new DataView(raw);
  if (v.getUint32(0, true) !== 0x3150444b) return raw; // a plain file
  const z = await inflate(new Uint8Array(raw, 8)), d = new DataView(z.buffer, z.byteOffset, z.byteLength), out = new ArrayBuffer(v.getUint32(4, true)), n = d.getUint32(0, true);
  let from = 4 + n * 12, to = 0;
  for (let s = 0; s < n; s++) {
    const o = 4 + s * 12, kind = z[o], size = z[o + 1], step = z[o + 2], count = d.getUint32(o + 4, true);
    if (!kind) new Uint8Array(out, to, count).set(z.subarray(from, from + count));
    else {
      const a = size === 2 ? new Uint16Array(out, to, count) : new Uint8Array(out, to, count), last = new Int32Array(step), half = size === 2 ? 65535 : 255;
      let next = 0;
      for (let c = 0; c < step; c++) for (let i = c, k = from + (count / step) * c; i < count; i += step, k++) {
        const x = size === 2 ? z[k] | (z[k + count] << 8) : z[k];
        if (kind === 1) a[i] = last[c] = (last[c] + ((x >>> 1) ^ -(x & 1))) & half; // difference
        else a[i] = x;
      }
      // Triangles count back from the highest point so far: new points are zeros.
      if (kind === 2) for (let i = 0; i < count; i++) { const x = a[i]; a[i] = next - x; if (!x) next++; }
    }
    from += count * size;
    to = (to + count * size + 3) & ~3;
  }
  return out;
}
async function inflate(bytes) {
  if (typeof DecompressionStream === 'function') return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  return slowly(bytes);
}
// For phones from before 2023, which cannot unzip by themselves.
export function slowly(b) {
  const size = new DataView(b.buffer, b.byteOffset + b.byteLength - 4, 4).getUint32(0, true), out = new Uint8Array(size);
  let at = 10, bit = 0, held = 0, w = 0, last;
  if (b[3] & 8) while (b[at++]);
  const bits = (n) => { while (held < n) ((bit |= b[at++] << held), (held += 8)); const x = bit & ((1 << n) - 1); ((bit >>>= n), (held -= n)); return x; },
    tree = (lens) => { const count = new Uint16Array(16), first = new Uint16Array(16), list = []; for (const l of lens) count[l]++; count[0] = 0; for (let l = 1, s = 0; l < 16; l++) ((first[l] = s), (s += count[l])); lens.forEach((l, s) => l && (list[first[l]++] = s)); return { count, list }; },
    read = ({ count, list }) => { for (let l = 1, code = 0, start = 0, i = 0; ; l++) { code |= bits(1); const c = count[l]; if (code - start < c) return list[i + code - start]; ((i += c), (start = (start + c) << 1), (code <<= 1)); } },
    extra = (n, base, group, long) => Array.from({ length: n }, (_, i) => { const e = Math.max(0, Math.floor(i / group) - 1), r = [base, e]; base += 1 << e; return long && i === n - 1 ? [258, 0] : r; }),
    LEN = extra(29, 3, 4, true), FAR = extra(30, 1, 2);
  do {
    last = bits(1);
    const type = bits(2);
    if (!type) { ((at -= held >> 3), (bit = held = 0)); const n = b[at] | (b[at + 1] << 8); out.set(b.subarray(at + 4, at + 4 + n), w); ((at += 4 + n), (w += n)); continue; }
    let lens = Array.from({ length: 320 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : i < 288 ? 8 : 5)), many = 288;
    if (type === 2) {
      const l = bits(5) + 257, f = bits(5) + 1, c = bits(4) + 4, short = Array(19).fill(0);
      for (let i = 0; i < c; i++) short[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3);
      const t = tree(short);
      for (lens = [], many = l; lens.length < l + f;) { const s = read(t), x = s === 16 ? lens.at(-1) : 0; if (s < 16) lens.push(s); else for (let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); k--;) lens.push(x); }
    }
    const big = tree(lens.slice(0, many)), far = tree(lens.slice(many));
    for (let s; (s = read(big)) !== 256;) {
      if (s < 256) { out[w++] = s; continue; }
      const [n, e] = LEN[s - 257], l = n + bits(e), [f, g] = FAR[read(far)], d = f + bits(g);
      for (let i = 0; i < l; i++, w++) out[w] = out[w - d];
    }
  } while (!last);
  return out;
}
