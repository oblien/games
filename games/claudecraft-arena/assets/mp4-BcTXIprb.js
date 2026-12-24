var e = 9e4,
  t = 1024,
  n = 0.5,
  r = (e) => Uint8Array.from(e, (e) => e.charCodeAt(0)),
  i = (...e) => Uint8Array.from(e),
  a = (...e) => {
    let t = new Uint8Array(e.length * 2),
      n = new DataView(t.buffer);
    return (e.forEach((e, t) => n.setUint16(t * 2, e & 65535)), t);
  },
  o = (...e) => {
    let t = new Uint8Array(e.length * 4),
      n = new DataView(t.buffer);
    return (e.forEach((e, t) => n.setUint32(t * 4, e >>> 0)), t);
  },
  s = (e) => {
    let t = new Uint8Array(e.reduce((e, t) => e + t.length, 0)),
      n = 0;
    for (let r of e) (t.set(r, n), (n += r.length));
    return t;
  },
  c = (e, ...t) => {
    let n = s(t);
    return s([o(n.length + 8), r(e), n]);
  },
  l = (e, t, ...n) => c(e, o(t), ...n),
  u = o(65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000),
  d = { bt709: 1, bt470bg: 5, smpte170m: 6 },
  f = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 },
  p = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 };
function m(e) {
  let t = [];
  for (let n of e) {
    let e = t.at(-1);
    e && e[1] === n ? e[0]++ : t.push([1, n]);
  }
  return t;
}
var h = (e, ...t) => {
  let n = s(t),
    r = n.length;
  return s([i(e, 128 | (r >> 21), 128 | ((r >> 14) & 127), 128 | ((r >> 7) & 127), r & 127), n]);
};
function g({ video: s, sound: g = null, fps: _ = 30 }) {
  let v = s.frames,
    y = v[0].time,
    b = v.map((t) => Math.round(((t.time - y) * e) / 1e6)),
    x = b.map((t, n) => (n + 1 < b.length ? b[n + 1] - t : Math.round(e / _))),
    S = b.at(-1) + x.at(-1),
    C = g?.frames.length ? g : null,
    w = C ? Math.max(0, Math.round(C.skip ?? 0)) : 0,
    T = C ? Math.max(0, Math.round((-(C.skip ?? 0) * e) / C.rate)) : 0,
    E = C ? Math.min(S - T, Math.round(((C.frames.length * t - w) * e) / C.rate)) : 0,
    D = [{ sizes: v.map((e) => e.data.length), data: v.map((e) => e.data), when: b.map((t) => t / e) }];
  C &&
    D.push({
      sizes: C.frames.map((e) => e.length),
      data: C.frames,
      when: C.frames.map((n, r) => (r * t - w) / C.rate + T / e),
    });
  let O = [],
    k = 0;
  for (let e of D) ((e.next = 0), (e.chunks = []));
  for (let e = n; D.some((e) => e.next < e.data.length); e += n)
    for (let t of D) {
      let n = t.next,
        r = k;
      for (; t.next < t.data.length && t.when[t.next] < e;)
        (O.push(t.data[t.next]), (k += t.sizes[t.next++]));
      t.next > n && t.chunks.push([r, t.next - n]);
    }
  let A = (e, t, n, r, i) =>
      c(
        `stbl`,
        t,
        l(`stts`, 0, o(n.length, ...n.flat())),
        ...(i ? [l(`stss`, 0, o(i.length, ...i))] : []),
        l(
          `stsc`,
          0,
          (() => {
            let t = [];
            return (
              e.chunks.forEach(([, e], n) => {
                t.at(-1)?.[1] !== e && t.push([n + 1, e, 1]);
              }),
              o(t.length, ...t.flat())
            );
          })(),
        ),
        l(`stsz`, 0, o(0, e.sizes.length), o(...e.sizes)),
        l(`stco`, 0, o(e.chunks.length, ...e.chunks.map(([e]) => e + r))),
      ),
    j = (
      e,
      {
        w: t = 0,
        h: n = 0,
        volume: i = 0,
        edits: s,
        rate: d,
        ticks: f,
        kind: p,
        name: m,
        head: h,
        stbl: g,
      },
    ) =>
      c(
        `trak`,
        l(`tkhd`, 3, o(0, 0, e, 0, S, 0, 0), a(0, 0, i, 0), u, o(t * 65536, n * 65536)),
        c(`edts`, l(`elst`, 0, o(s.length), ...s.map(([e, t]) => o(e, t, 65536)))),
        c(
          `mdia`,
          l(`mdhd`, 0, o(0, 0, d, f), a(21956, 0)),
          l(`hdlr`, 0, o(0), r(p), o(0, 0, 0), r(m + `\0`)),
          c(`minf`, h, c(`dinf`, l(`dref`, 0, o(1), l(`url `, 1))), g),
        ),
      ),
    M = s.color,
    N =
      M && d[M.primaries] && f[M.transfer] && M.matrix in p
        ? [c(`colr`, r(`nclx`), a(d[M.primaries], f[M.transfer], p[M.matrix]), i(M.fullRange ? 128 : 0))]
        : [],
    P = c(
      `avc1`,
      o(0),
      a(0, 1),
      o(0, 0, 0, 0),
      a(s.width, s.height),
      o(4718592, 4718592, 0),
      a(1),
      new Uint8Array(32),
      a(24, 65535),
      c(`avcC`, s.config),
      ...N,
    ),
    F =
      C &&
      c(
        `mp4a`,
        o(0),
        a(0, 1),
        o(0, 0),
        a(2, 16, 0, 0),
        o(C.rate * 65536),
        l(`esds`, 0, h(3, a(2), i(0), h(4, i(64, 21, 0, 0, 0), o(0, 0), h(5, C.config)), h(6, i(2)))),
      ),
    I = (n) =>
      c(
        `moov`,
        l(`mvhd`, 0, o(0, 0, e, S, 65536), a(256, 0), o(0, 0), u, o(0, 0, 0, 0, 0, 0, C ? 3 : 2)),
        j(1, {
          w: s.width,
          h: s.height,
          edits: [[S, 0]],
          rate: e,
          ticks: S,
          kind: `vide`,
          name: `Video`,
          head: l(`vmhd`, 1, a(0, 0, 0, 0)),
          stbl: A(
            D[0],
            l(`stsd`, 0, o(1), P),
            m(x),
            n,
            v.flatMap((e, t) => (e.key ? [t + 1] : [])),
          ),
        }),
        ...(C
          ? [
              j(2, {
                volume: 256,
                edits: [...(T ? [[T, 0xffffffff]] : []), [E, w]],
                rate: C.rate,
                ticks: C.frames.length * t,
                kind: `soun`,
                name: `Sound`,
                head: l(`smhd`, 0, a(0, 0)),
                stbl: A(D[1], l(`stsd`, 0, o(1), F), [[C.frames.length, t]], n),
              }),
            ]
          : []),
      ),
    L = c(`ftyp`, r(`isom`), o(512), r(`isomiso2avc1mp41`));
  return [L, I(L.length + I(0).length + 8), o(k + 8), r(`mdat`), ...O];
}
export { g as mp4 };
