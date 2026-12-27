// Unpacks gzip on browsers that have no DecompressionStream (iPhones before iOS 16.4).
const LENGTH = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258],
  LENGTH_MORE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0],
  FAR = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577],
  FAR_MORE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13],
  ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

// How many codes there are of each length, and the symbols in the order of their codes.
function tree(lengths) {
  const count = new Uint16Array(16), at = new Uint16Array(16), symbols = new Uint16Array(lengths.length);
  for (const l of lengths) if (l) count[l]++;
  for (let i = 1; i < 16; i++) at[i] = at[i - 1] + count[i - 1];
  lengths.forEach((l, i) => l && (symbols[at[l]++] = i));
  return { count, symbols };
}

export function gunzip(data) {
  let p = 10, hold = 0, have = 0, n = 0;
  const flags = data[3];
  if (flags & 4) p += 2 + (data[p] | (data[p + 1] << 8));
  if (flags & 8) while (data[p++]);
  if (flags & 16) while (data[p++]);
  if (flags & 2) p += 2;
  const end = data.length, out = new Uint8Array(new DataView(data.buffer, data.byteOffset).getUint32(end - 4, true));
  const bits = (k) => {
    while (have < k) ((hold |= data[p++] << have), (have += 8));
    const v = hold & ((1 << k) - 1);
    ((hold >>>= k), (have -= k));
    return v;
  };
  const symbol = ({ count, symbols }) => {
    let code = 0, first = 0, index = 0;
    for (let l = 1; l < 16; l++) {
      code |= bits(1);
      const c = count[l];
      if (code - c < first) return symbols[index + code - first];
      ((index += c), (first = (first + c) << 1), (code <<= 1));
    }
    throw new Error('gunzip: a wrong code');
  };
  for (let last = 0; !last; ) {
    last = bits(1);
    const kind = bits(2);
    if (kind === 0) {
      hold = have = 0;
      const size = data[p] | (data[p + 1] << 8);
      (out.set(data.subarray(p + 4, p + 4 + size), n), (p += 4 + size), (n += size));
      continue;
    }
    if (kind === 3) throw new Error('gunzip: a wrong block');
    let words, far;
    if (kind === 1) ((words = tree(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)))), (far = tree(Array(30).fill(5))));
    else {
      const a = bits(5) + 257, b = bits(5) + 1, c = bits(4) + 4, small = Array(19).fill(0), all = [];
      for (let i = 0; i < c; i++) small[ORDER[i]] = bits(3);
      const code = tree(small);
      while (all.length < a + b) {
        const s = symbol(code);
        if (s < 16) all.push(s);
        else {
          const what = s === 16 ? all[all.length - 1] : 0;
          for (let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); k; k--) all.push(what);
        }
      }
      ((words = tree(all.slice(0, a))), (far = tree(all.slice(a))));
    }
    for (;;) {
      const s = symbol(words);
      if (s < 256) out[n++] = s;
      else if (s === 256) break;
      else {
        const size = LENGTH[s - 257] + bits(LENGTH_MORE[s - 257]), d = symbol(far), back = FAR[d] + bits(FAR_MORE[d]);
        for (let i = 0; i < size; i++, n++) out[n] = out[n - back];
      }
    }
  }
  return out;
}
