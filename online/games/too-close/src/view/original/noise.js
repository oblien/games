// Load worker with a fallback on the page, and the 3D noise texture every shader reads.
// Original picture code. The number above each piece is its line in the captured game.js.
import { C1, E1, FIELD_MAP, T1, b1, drawLeaves, e0, joinCarParts, l1, u1 } from './model-data.js';
import { creekX, creekZ } from '../../sim/fields.js';
import { LoadWorker, afterVisibleSeconds } from './hud.js';
import { Data3DTexture, LinearFilter, RGBAFormat, RepeatWrapping, UnsignedByteType } from 'three/webgpu';

// 3161
function n0(e) {
  let t = [{ data: new Uint8Array(e), width: E1, height: e0 }];
  for (let e = t[0]; e && (e.width > 1 || e.height > 1); e = t[t.length - 1]) {
    let n = Math.max(1, e.width >> 1),
      r = Math.max(1, e.height >> 1),
      i = new Uint8Array(n * r * 4);
    for (let t = 0; t < r; t++)
      for (let r = 0; r < n; r++) {
        let a = 0,
          o = 0,
          s = 0,
          c = 0;
        for (let n = 0; n < 4; n++) {
          let i =
              (Math.min(e.height - 1, t * 2 + (n >> 1)) * e.width +
                Math.min(e.width - 1, r * 2 + (n & 1))) *
              4,
            l = e.data[i + 3] ?? 0;
          ((a += (e.data[i] ?? 0) * l),
            (o += (e.data[i + 1] ?? 0) * l),
            (s += (e.data[i + 2] ?? 0) * l),
            (c += l));
        }
        let l = (t * n + r) * 4;
        (c > 0 && ((i[l] = a / c), (i[l + 1] = o / c), (i[l + 2] = s / c)), (i[l + 3] = c / 4));
      }
    t.push({ data: i, width: n, height: r });
  }
  for (let e = t.length - 2; e >= 0; e--) {
    let n = t[e],
      r = t[e + 1];
    if (n && r)
      for (let e = 0; e < n.height; e++)
        for (let t = 0; t < n.width; t++) {
          let i = (e * n.width + t) * 4;
          if (n.data[i + 3]) continue;
          let a = (Math.min(r.height - 1, e >> 1) * r.width + Math.min(r.width - 1, t >> 1)) * 4;
          for (let e = 0; e < 3; e++) n.data[i + e] = r.data[a + e] ?? 0;
        }
  }
  let [n] = t;
  if (!n) return t;
  for (let e = 0; e < 8; e++) {
    let r = (t, n) => {
        let r = t.width / 4,
          i = t.height / 2;
        for (let a = Math.floor(e / 4) * i; a < (Math.floor(e / 4) + 1) * i; a++)
          for (let i = (e % 4) * r; i < ((e % 4) + 1) * r; i++) n((a * t.width + i) * 4 + 3);
      },
      i = 0;
    (r(n, (e) => (i += +((n.data[e] ?? 0) > 127))), (i *= (e === 2 ? 0.72 : 1) / (T1 * T1)));
    for (let e of t.slice(1)) {
      if (e.width / 4 < 4) break;
      let t = new Uint32Array(256);
      r(e, (n) => t[e.data[n] ?? 0]++);
      let n = i * (e.width / 4) * (e.height / 2),
        a = 255;
      for (; a > 1 && n > 0;) n -= t[a--] ?? 0;
      r(e, (t) => (e.data[t] = Math.min(255, ((e.data[t] ?? 0) * 127.5) / a)));
    }
  }
  return t;
}
// 3224
var r0 = () => n0(drawLeaves());
// 3225
function i0(e, t, n, r) {
  let i =
    Math.imul(e, 374761393) ^ Math.imul(t, 668265263) ^ Math.imul(n, 873357470) ^ Math.imul(r, 0x5f356495);
  return ((i = Math.imul(i ^ (i >>> 13), 0x4bf19f61)), ((i ^= i >>> 16) >>> 0) / 4294967296);
}
// 3230
var a0 = (e) => e * e * (3 - 2 * e);
// 3231
function o0(e, t, n, r, i) {
  let a = new Float64Array(n ** 3);
  for (let e = 0, t = 0; e < n; e++)
    for (let i = 0; i < n; i++) for (let o = 0; o < n; o++) a[t++] = i0(o, i, e, r);
  let o = new Uint8Array(t),
    s = new Uint8Array(t),
    c = new Float64Array(t),
    l = new Float64Array(t);
  for (let e = 0; e < t; e++) {
    let r = (e / t) * n;
    ((o[e] = Math.floor(r)),
      (s[e] = (Math.floor(r) + 1) % n),
      (l[e] = a0(r - Math.floor(r))),
      (c[e] = 1 - (l[e] ?? 0)));
  }
  let u = 0;
  for (let r = 0; r < t; r++)
    for (let d = 0; d < t; d++) {
      let f = (o[r] ?? 0) * n,
        p = (s[r] ?? 0) * n,
        m = o[d] ?? 0,
        h = s[d] ?? 0,
        g = [(f + m) * n, (f + h) * n, (p + m) * n, (p + h) * n],
        _ = c[d] ?? 0,
        v = l[d] ?? 0,
        y = c[r] ?? 0,
        b = l[r] ?? 0;
      for (let n = 0; n < t; n++) {
        let t = o[n] ?? 0,
          r = s[n] ?? 0,
          d = c[n] ?? 0,
          f = l[n] ?? 0,
          p =
            (a[g[0] + t] ?? 0) * d * _ * y +
            (a[g[0] + r] ?? 0) * f * _ * y +
            (a[g[1] + t] ?? 0) * d * v * y +
            (a[g[1] + r] ?? 0) * f * v * y +
            (a[g[2] + t] ?? 0) * d * _ * b +
            (a[g[2] + r] ?? 0) * f * _ * b +
            (a[g[3] + t] ?? 0) * d * v * b +
            (a[g[3] + r] ?? 0) * f * v * b;
        ((e[u] = (e[u] ?? 0) + p * i), u++);
      }
    }
}
// 3276
function s0(e, t, n) {
  let r = new Float32Array(t ** 3 * 3);
  for (let e = 0; e < t ** 3; e++) for (let t = 0; t < 3; t++) r[e * 3 + t] = i0(e, t, 7, n);
  let i = new Float64Array(e ** 3),
    a = e / t,
    o = new Float64Array(27),
    s = new Float64Array(27),
    c = new Float64Array(27),
    l = new Float64Array(27);
  for (let n = 0; n < t ** 3; n++) {
    let u = n % t,
      d = Math.floor(n / t) % t,
      f = Math.floor(n / t ** 2);
    for (let e = 0; e < 27; e++) {
      let n = u + (e % 3) - 1,
        i = d + (Math.floor(e / 3) % 3) - 1,
        a = f + Math.floor(e / 9) - 1,
        l = (((n + t) % t) + t * (((i + t) % t) + t * ((a + t) % t))) * 3;
      ((o[e] = n + (r[l] ?? 0)), (s[e] = i + (r[l + 1] ?? 0)), (c[e] = a + (r[l + 2] ?? 0)));
    }
    for (let n = f * a; n < (f + 1) * a; n++) {
      for (let r = 0; r < 27; r++) {
        let i = (c[r] ?? 0) - (n / e) * t;
        l[r] = i * i;
      }
      for (let r = d * a; r < (d + 1) * a; r++) {
        let c = (r / e) * t;
        for (let d = u * a; d < (u + 1) * a; d++) {
          let a = (d / e) * t,
            u = 9;
          for (let e = 0; e < 27; e++) {
            let t = (o[e] ?? 0) - a,
              n = (s[e] ?? 0) - c,
              r = t * t + n * n + (l[e] ?? 0);
            r < u && (u = r);
          }
          i[(n * e + r) * e + d] = 1 - Math.min(1, Math.sqrt(u));
        }
      }
    }
  }
  return i;
}
// 3319
var BAKERS = {
    leaves: r0,
    noise: function () {
      let e = new Uint8Array(64 ** 3 * 4),
        t = new Float64Array(64 ** 3);
      (o0(t, 64, 4, 1, 0.5), o0(t, 64, 8, 2, 0.3), o0(t, 64, 16, 3, 0.2));
      let n = s0(64, 4, 11),
        r = s0(64, 8, 23),
        i = s0(64, 16, 37);
      for (let a = 0, o = 0; a < 64 ** 3; a++) {
        let s = t[a] ?? 0,
          c = r[a] ?? 0,
          l = i[a] ?? 0,
          u = (n[a] ?? 0) * 0.6 + c * 0.28 + l * 0.12,
          d = s * 0.45 + u * 0.55;
        ((e[o++] = Math.min(255, Math.max(0, (d - 0.22) * 1.75 * 255))),
          (e[o++] = c * 255),
          (e[o++] = l * 255),
          (e[o++] = Math.min(255, Math.max(0, (s - 0.2) * 1.66 * 255))));
      }
      return e;
    },
    fields: function () {
      let e = new Uint16Array(FIELD_MAP * FIELD_MAP * 4),
        t = new Uint8Array(FIELD_MAP * FIELD_MAP * 4),
        n = new Uint8Array(FIELD_MAP * FIELD_MAP * 4),
        r = new Uint32Array(t.buffer),
        i = new Uint32Array(n.buffer),
        a = b1(creekZ),
        o = b1(creekX),
        s = (e, t) => {
          let n = t;
          for (; n < 1024 && e[n] === e[t];) n++;
          return n;
        };
      for (let t = 0; t < FIELD_MAP; t = s(o.square, t))
        for (let n = 0; n < FIELD_MAP; n = s(a.square, n)) C1(e, r, i, n, s(a.square, n), t, s(o.square, t), a, o);
      return { near: e, tints: t, ways: n };
    },
    model: async function (e) {
      let t = await u1(e),
        n = t.indexOf(10),
        { meshes: r, ...i } = JSON.parse(new TextDecoder().decode(t.subarray(0, n))),
        a = { ...i, meshes: {} },
        o = n + 1;
      for (let [e, { corners: n, index: i }] of Object.entries(r)) {
        let r = (e, r, i, a) => {
            for (let s = 0; s < r; s++) {
              let c = 0;
              for (let l = 0; l < n; l++) {
                let u = (t[o + l] ?? 0) + (i > 1 ? (t[o + n + l] ?? 0) * 256 : 0);
                ((c += u & 1 ? -(u + 1) / 2 : u / 2),
                  (e[l * r + s] = (i > 1 ? c : a < 1 ? (c << 24) >> 24 : c & 255) * a));
              }
              o += n * i;
            }
            return e;
          },
          s = {
            position: r(new Float32Array(n * 3), 3, 2, l1 / 16383),
            normal: r(new Float32Array(n * 3), 3, 1, 1 / 127),
            uv: r(new Float32Array(n * 2), 2, 2, 1 / 16383),
            tone: r(new Uint8Array(n * 4), 4, 1, 1),
            make: r(new Uint8Array(n * 4), 4, 1, 1),
          },
          c = new Uint32Array(i),
          l = 0;
        for (let e = 0; e < i; e++) {
          let n = l - ((t[o + e] ?? 0) + (t[o + i + e] ?? 0) * 256 + (t[o + i * 2 + e] ?? 0) * 65536);
          ((c[e] = n), n === l && l++);
        }
        ((o += i * 3), (a.meshes[e] = { ...s, index: c }));
      }
      return a;
    },
    plain: async function (e) {
      let t = await u1(e),
        n = t.indexOf(10),
        r = JSON.parse(new TextDecoder().decode(t.subarray(0, n))),
        i = {},
        a = n + 1;
      for (let [e, n] of Object.entries(r))
        for (let [r, o] of Object.entries(n)) {
          let n = new Uint16Array(o),
            s = 0;
          for (let e = 0; e < o; e++)
            ((s = (s + (t[a + e] ?? 0) + (t[a + o + e] ?? 0) * 256) & 65535), (n[e] = s));
          ((a += o * 2), (i[`${e}.${r}`] = n));
        }
      return i;
    },
    join: joinCarParts,
  };
// 3412
var l0 = async (e, t) => await BAKERS[e](...t);
// 3413
var u0 = {};
// 3414
var d0 = 0;
// 3415
var f0 = !1;
// 3416
function p0(e) {
  let t = new LoadWorker(),
    n = () => {
      (r.callOff?.(), t.terminate(), u0[e] === r && delete u0[e]);
    },
    r = {
      worker: t,
      waiting: new Map(),
      giveUp(e) {
        (console.warn(`A load worker is gone, so the page does its work itself:`, e), (f0 = !0), n());
        for (let e of r.waiting.values()) e(void 0);
        r.waiting.clear();
      },
    },
    i = (e, t) => {
      (r.waiting.get(e)?.(t), r.waiting.delete(e), r.waiting.size > 0 ? m0(r) : n());
    };
  return (
    (t.onmessage = ({ data: [e, t, n] }) => {
      (n && console.warn(`A load worker could not, so the page does it itself:`, n), i(e, t));
    }),
    (t.onerror = ({ message: e }) => r.giveUp(e || `it did not start`)),
    (t.onmessageerror = () => r.giveUp(`its answer could not be read`)),
    r
  );
}
// 3442
function m0(e) {
  (e.callOff?.(), (e.callOff = afterVisibleSeconds(12, () => e.giveUp(`no answer in 12 s`))));
}
// 3445
function h0(e, t) {
  if (f0 || typeof Worker > `u`) return;
  let n = e === `leaves` ? `leaves` : `rest`;
  try {
    let r = (u0[n] ??= p0(n)),
      i = ++d0;
    return (
      r.worker.postMessage([i, e, t]),
      r.waiting.size === 0 && m0(r),
      new Promise((e) => void r.waiting.set(i, e))
    );
  } catch (e) {
    u0[n]?.giveUp(String(e));
  }
}
// 3460
async function bake(e, ...t) {
  let n = await h0(e, t);
  if (n !== void 0) return n;
  try {
    return await l0(e, t);
  } catch (t) {
    typeof Worker < `u` && console.error(`The load's ${e} failed.`, t);
  }
}
// 3469
var noiseTexture = new Data3DTexture(new Uint8Array(64 ** 3 * 4), 64, 64, 64);
// 3470
((noiseTexture.format = RGBAFormat),
  (noiseTexture.type = UnsignedByteType),
  (noiseTexture.wrapS = noiseTexture.wrapT = noiseTexture.wrapR = RepeatWrapping),
  (noiseTexture.magFilter = LinearFilter),
  (noiseTexture.minFilter = LinearFilter),
  (noiseTexture.generateMipmaps = !1),
  (noiseTexture.unpackAlignment = 1),
  (noiseTexture.needsUpdate = !0));
// 3478
var noiseReady = bake(`noise`).then((e) => {
    e && (noiseTexture.image.data.set(e), (noiseTexture.needsUpdate = !0));
  });
// 3481
var noise = () => noiseTexture;

export { bake, noise, noiseReady };
