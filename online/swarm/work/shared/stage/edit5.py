p='type.js'
s=open(p,encoding='utf8').read()
a=s.index("/** Pack an alphabet into a TrueType file. */")
s=s[:a]+r'''/** A growing list of big-endian numbers. */
function writer(size = 4096) {
  let view = new DataView(new ArrayBuffer(size));
  const w = {
    n: 0,
    put(bytes, ...values) {
      for (const v of values) {
        if (w.n + 4 > view.byteLength) {
          const more = new Uint8Array(view.byteLength * 2);
          more.set(new Uint8Array(view.buffer));
          view = new DataView(more.buffer);
        }
        if (bytes === 1) view.setUint8(w.n, v);
        else if (bytes === 2) view.setUint16(w.n, v & 65535);
        else view.setUint32(w.n, v >>> 0);
        w.n += bytes;
      }
      return w;
    },
    pad: () => (w.n % 4 ? w.put(1, 0).pad() : w),
    add(other) {
      const from = other.done();
      for (let i = 0; i < from.length; i++) w.put(1, from[i]);
      return w;
    },
    done: () => new Uint8Array(view.buffer, 0, w.n),
  };
  return w;
}

/** Pack an alphabet into a TrueType file. */
function buildTypeface(name, options) {
  const alphabet = [...drawAlphabet(name, options)].sort((a, b) => a[0].codePointAt(0) - b[0].codePointAt(0));
  const glyphs = [{ contours: [[[60, 0], [60, 700], [440, 700], [440, 0]], [[120, 60], [380, 60], [380, 640], [120, 640]]], advance: 500 }, ...alphabet.map((x) => x[1])];
  const glyf = writer(1 << 17), loca = writer().put(4, 0), hmtx = writer();
  let most = 0, deep = 0, wide = 0;
  const all = [0, 0, 0, 0];
  for (const g of glyphs) {
    const box = [32767, 32767, -32768, -32768];
    const points = [], ends = [];
    for (const c of g.contours) {
      const first = points.length;
      for (const [fx, fy] of c) {
        const x = Math.round(fx), y = Math.round(fy), last = points.at(-1);
        if (points.length > first && last[0] === x && last[1] === y) continue;
        points.push([x, y]);
        if (x < box[0]) box[0] = x;
        if (y < box[1]) box[1] = y;
        if (x > box[2]) box[2] = x;
        if (y > box[3]) box[3] = y;
      }
      ends.push(points.length - 1);
    }
    const advance = Math.round(g.advance);
    hmtx.put(2, advance, points.length ? box[0] : 0);
    if (points.length) {
      glyf.put(2, ends.length, ...box, ...ends, 0);
      // Bit 6 of the first point tells the rasteriser that contours may overlap.
      for (let i = 0; i < points.length; i++) glyf.put(1, i ? 1 : 65);
      for (const axis of [0, 1]) for (let i = 0; i < points.length; i++) glyf.put(2, points[i][axis] - (i ? points[i - 1][axis] : 0));
      glyf.pad();
      for (const i of [0, 1]) (all[i] = Math.min(all[i], box[i])), (all[i + 2] = Math.max(all[i + 2], box[i + 2]));
    }
    loca.put(4, glyf.n);
    wide = Math.max(wide, advance);
    most = Math.max(most, points.length);
    deep = Math.max(deep, ends.length);
  }
  // Neighbouring characters share a segment.
  const runs = [];
  alphabet.forEach(([ch], i) => {
    const code = ch.codePointAt(0), last = runs.at(-1);
    if (last && last.end === code - 1) last.end = code;
    else runs.push({ start: code, end: code, delta: i + 1 - code });
  });
  runs.push({ start: 65535, end: 65535, delta: 1 });
  const bits = Math.floor(Math.log2(runs.length));
  const none = (n) => new Array(n).fill(0);
  const label = 'Stage' + name;
  const names = [[1, label], [2, 'Regular'], [3, label], [4, label], [6, label]];
  const naming = writer().put(2, 0, names.length, 6 + names.length * 12);
  let at = 0;
  for (const [id, t] of names) naming.put(2, 3, 1, 0x409, id, t.length * 2, (at += t.length * 2) - t.length * 2);
  for (const [, t] of names) for (const c of t) naming.put(2, c.charCodeAt(0));
  const tables = {
    'OS/2': writer().put(2, 4, 600, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0).put(1, ...none(10)).put(4, 3, 0, 0, 0).put(1, 83, 84, 71, 69).put(2, 64, 32, 382, 940, -240, 0, 940, 240).put(4, 1, 0).put(2, 520, 700, 0, 32, 1),
    cmap: writer().put(2, 0, 1, 3, 1).put(4, 12).put(2, 4, 16 + runs.length * 8, 0, runs.length * 2, 2 << bits, bits, (runs.length - (1 << bits)) * 2, ...runs.map((r) => r.end), 0, ...runs.map((r) => r.start), ...runs.map((r) => r.delta), ...none(runs.length)),
    glyf,
    head: writer().put(4, 65536, 65536, 0, 0x5f0f3cf5).put(2, 11, 1000).put(4, 0, 0xc0000000, 0, 0xc0000000).put(2, ...all, 0, 8, 2, 1, 0),
    hhea: writer().put(2, 1, 0, 940, -240, 0, wide, 0, 0, all[2], 1, ...none(7), glyphs.length),
    hmtx,
    loca,
    maxp: writer().put(4, 65536).put(2, glyphs.length, most, deep, 0, 0, 2, ...none(8)),
    name: naming,
    post: writer().put(4, 0x30000, 0).put(2, -75, 50).put(4, ...none(5)),
  };
  const list = Object.entries(tables);
  const sum = (b) => {
    let n = 0;
    for (let i = 0; i < b.length; i += 4) n = (n + ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3])) | 0;
    return n >>> 0;
  };
  const file = writer(glyf.n + 16384).put(4, 65536).put(2, list.length, 128, 3, list.length * 16 - 128);
  let offset = 12 + list.length * 16, head = 0;
  for (const [tag, table] of list) {
    if (tag === 'head') head = offset;
    const length = table.n;
    file.put(1, ...[...tag].map((c) => c.charCodeAt(0))).put(4, sum(table.pad().done()), offset, length);
    offset += table.n;
  }
  for (const [, table] of list) file.add(table);
  const bytes = file.done().slice();
  new DataView(bytes.buffer).setUint32(head + 8, 0xb1b0afba - sum(bytes));
  return bytes;
}
'''
s=s.replace("const lines = 14, most = 150;","const lines = 11, most = 150;")
open(p,'w',encoding='utf8').write(s)
