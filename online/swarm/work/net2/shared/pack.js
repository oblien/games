// Quantised bit packing into JSON-safe text. Fits many moving things in one 1.7 KB snapshot.
//
// const Unit = struct({ id: uint(6), x: range(-60, 60, 0.01), z: range(-60, 60, 0.01), yaw: angle(8), alive: bool, anim: oneOf(['idle', 'run']) });
// const Snapshot = struct({ units: list(Unit, 40), wave: uint(6) });
// const text = encode(Snapshot, value);   const value = decode(Snapshot, text);   // null when damaged
//
// 4 bytes become 5 ASCII characters, none of which JSON has to escape.

const ABC = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;=?@^_`{|}~./:";
const CODE = new Int16Array(128).fill(-1);
for (let i = 0; i < 85; i++) CODE[ABC.charCodeAt(i)] = i;

class Writer {
  constructor() {
    this.bytes = [];
    this.used = 8;
  }
  bits(value, count) {
    value >>>= 0;
    while (count > 0) {
      if (this.used === 8) {
        this.bytes.push(0);
        this.used = 0;
      }
      const n = Math.min(count, 8 - this.used);
      this.bytes[this.bytes.length - 1] |= ((value >>> (count - n)) & ((1 << n) - 1)) << (8 - this.used - n);
      this.used += n;
      count -= n;
    }
  }
  text() {
    const b = this.bytes;
    let out = '';
    for (let i = 0; i < b.length; i += 4) {
      const n = Math.min(4, b.length - i);
      let v = ((b[i] << 24) | ((b[i + 1] ?? 0) << 16) | ((b[i + 2] ?? 0) << 8) | (b[i + 3] ?? 0)) >>> 0;
      const part = [0, 0, 0, 0, 0];
      for (let k = 4; k >= 0; k--) {
        part[k] = v % 85;
        v = Math.floor(v / 85);
      }
      for (let k = 0; k <= n; k++) out += ABC[part[k]];
    }
    return out;
  }
}
class Reader {
  constructor(text) {
    if (typeof text !== 'string') throw Error('not text');
    this.bytes = [];
    for (let i = 0; i < text.length; i += 5) {
      const n = Math.min(5, text.length - i);
      if (n < 2) throw Error('damaged');
      let v = 0;
      for (let k = 0; k < 5; k++) {
        const c = k < n ? (CODE[text.charCodeAt(i + k)] ?? -1) : 84;
        if (c < 0) throw Error('damaged');
        v = v * 85 + c;
      }
      if (v > 4294967295) throw Error('damaged');
      for (let k = 0; k < n - 1; k++) this.bytes.push((v / 2 ** (24 - 8 * k)) & 255);
    }
    this.at = 0;
  }
  bits(count) {
    if (this.at + count > this.bytes.length * 8) throw Error('short');
    let value = 0;
    while (count > 0) {
      const used = this.at & 7, n = Math.min(count, 8 - used);
      value = value * 2 ** n + ((this.bytes[this.at >> 3] >> (8 - used - n)) & ((1 << n) - 1));
      this.at += n;
      count -= n;
    }
    return value;
  }
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Whole number from 0 to 2^bits - 1. Values outside are clamped. */
export const uint = (bits) => ({ write: (w, v) => w.bits(clamp(Math.round(v) || 0, 0, 2 ** bits - 1), bits), read: (r) => r.bits(bits) });
/** Signed whole number */
export const int = (bits) => {
  const half = 2 ** (bits - 1);
  return { write: (w, v) => w.bits(clamp(Math.round(v) || 0, -half, half - 1) + half, bits), read: (r) => r.bits(bits) - half };
};
/** Decimal number between min and max with the given precision */
export const range = (min, max, step) => {
  const top = Math.ceil((max - min) / step), bits = Math.max(1, Math.ceil(Math.log2(top + 1)));
  return { write: (w, v) => w.bits(clamp(Math.round(((v || 0) - min) / step), 0, top), bits), read: (r) => min + r.bits(bits) * step, bits };
};
/** Radians, any value. Reads back between -PI and PI. */
export const angle = (bits = 8) => {
  const n = 2 ** bits, turn = Math.PI * 2;
  return { write: (w, v) => w.bits(((Math.round(((v || 0) / turn) * n) % n) + n) % n, bits), read: (r) => { const a = (r.bits(bits) / n) * turn; return a > Math.PI ? a - turn : a; } };
};
export const bool = { write: (w, v) => w.bits(v ? 1 : 0, 1), read: (r) => r.bits(1) === 1 };
/** One of a fixed list. Unknown values become the first. */
export const oneOf = (values) => {
  const bits = Math.max(1, Math.ceil(Math.log2(values.length)));
  return { write: (w, v) => w.bits(Math.max(0, values.indexOf(v)), bits), read: (r) => values[r.bits(bits)] ?? values[0] };
};
/** Small numbers cost few bits: 4 bits below 8, 8 below 64, then 12, 16 ... */
export const varint = {
  write(w, v) {
    v = Math.max(0, Math.round(v) || 0);
    const parts = [];
    do {
      parts.unshift(v % 8);
      v = Math.floor(v / 8);
    } while (v);
    parts.forEach((p, i) => w.bits((i < parts.length - 1 ? 8 : 0) | p, 4));
  },
  read(r) {
    let v = 0;
    for (let i = 0; i < 18; i++) {
      const part = r.bits(4);
      v = v * 8 + (part & 7);
      if (part < 8) return v;
    }
    throw Error('damaged');
  },
};
/** null or undefined costs one bit */
export const maybe = (type) => ({ write: (w, v) => { bool.write(w, v != null); if (v != null) type.write(w, v); }, read: (r) => (bool.read(r) ? type.read(r) : null) });
export const list = (type, max = 255) => {
  const bits = Math.ceil(Math.log2(max + 1));
  return {
    write(w, values) {
      const n = Math.min(max, values?.length ?? 0);
      w.bits(n, bits);
      for (let i = 0; i < n; i++) type.write(w, values[i]);
    },
    read(r) {
      const n = r.bits(bits), out = [];
      if (n > max) throw Error('damaged');
      for (let i = 0; i < n; i++) out.push(type.read(r));
      return out;
    },
  };
};
export const struct = (fields) => {
  const rows = Object.entries(fields);
  return {
    write: (w, v) => { for (const [key, type] of rows) type.write(w, v[key]); },
    read: (r) => { const out = {}; for (const [key, type] of rows) out[key] = type.read(r); return out; },
  };
};
/** Fixed-size grid of small values, for example a painted floor. bits per cell, count cells. Uses run lengths when shorter. */
export const cells = (bits, count) => ({
  write(w, v) {
    const runs = [];
    for (let i = 0; i < count; ) {
      let n = 1;
      while (i + n < count && v[i + n] === v[i] && n < 4096) n++;
      runs.push([v[i], n]);
      i += n;
    }
    const cost = runs.reduce((s, [, n]) => s + bits + 4 * Math.max(1, Math.ceil(Math.log2(n + 1) / 3)), 0);
    const packed = cost < count * bits;
    bool.write(w, packed);
    if (packed) for (const [value, n] of runs) { w.bits(value, bits); varint.write(w, n); }
    else for (let i = 0; i < count; i++) w.bits(v[i], bits);
  },
  read(r) {
    const out = bits <= 8 ? new Uint8Array(count) : new Uint16Array(count);
    if (bool.read(r)) {
      for (let i = 0; i < count; ) {
        const value = r.bits(bits), n = varint.read(r);
        if (!n || i + n > count) throw Error('damaged');
        out.fill(value, i, i + n);
        i += n;
      }
    } else for (let i = 0; i < count; i++) out[i] = r.bits(bits);
    return out;
  },
});

export function encode(type, value) {
  const w = new Writer();
  type.write(w, value);
  return w.text();
}
/** Returns null instead of throwing for damaged input. */
export function decode(type, text) {
  try {
    return type.read(new Reader(text));
  } catch {
    return null;
  }
}
