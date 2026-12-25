// Torn ground behind the storm. Grows step by step along the storm path.
// Original picture code. The number above each piece is its line in the captured game.js.
import { DataArrayTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat, RedFormat, RepeatWrapping, UnsignedByteType } from 'three/webgpu';
import { Fn, If, cos, float, length, max, min, mix, sin, smoothstep, texture, texture3D, vec2, vec3, vec4 } from 'three/tsl';
import { createStormSample, stormAt } from '../model.js';
import { noise } from './noise.js';
import { byQuality, roadLine } from './ring.js';
import { shared } from './storm.js';
import { ROAD_HALF } from '../../sim/fields.js';
import { runAfterLoadingScreen } from '../engine.js';

// 4585
var S4 = 512;
// 4586
var C4 = 700;
// 4587
var w4 = new Uint8Array(S4 * S4);
// 4588
var T4 = new DataTexture(w4, S4, S4, RedFormat, UnsignedByteType);
// 4589
((T4.magFilter = LinearFilter), (T4.minFilter = LinearFilter), (T4.needsUpdate = !0));
// 4590
var trailTexture = Fn(([e]) => texture(T4, e.div(C4 * 2).add(0.5)).r);
// 4591
var e3 = 0;
// 4592
var t3 = -1;
// 4593
var n3 = createStormSample();
// 4594
var r3 = 0.25;
// 4595
var i3 = 8.5;
// 4596
function stepTrail(e, t) {
  if (
    ((e !== t3 || t < e3 - 1) && (w4.fill(0), (t3 = e), (e3 = 0), (T4.needsUpdate = !0)), !(t < e3 + r3))
  ) {
    for (; e3 + r3 <= t; e3 += r3) (stormAt(e, e3, n3), o3(n3.x, n3.z, 21.2 + 2.5 * Math.sin(e3 * 1.7)));
    T4.needsUpdate = !0;
  }
}
// 4604
function o3(e, t, n) {
  let r = (C4 * 2) / S4,
    i = (e / (C4 * 2) + 0.5) * S4,
    a = (t / (C4 * 2) + 0.5) * S4,
    o = Math.ceil(n / r) + 1;
  for (let e = Math.max(0, Math.floor(a - o)); e <= Math.min(511, a + o); e++)
    for (let t = Math.max(0, Math.floor(i - o)); t <= Math.min(511, i + o); t++) {
      let o = Math.hypot(t + 0.5 - i, e + 0.5 - a) * r,
        s = Math.min(1, Math.max(0, (n - o) / i3)),
        c = e * S4 + t;
      w4[c] = Math.max(w4[c] ?? 0, s * 255);
    }
}
// 4617
function s3(e, t, n) {
  for (let r = 0; r <= 8; r++)
    for (let i = 0; i <= 8; i++) {
      let a = Math.floor(((e + (i / 8 - 0.5) * n * 2) / (C4 * 2) + 0.5) * S4),
        o = Math.floor(((t + (r / 8 - 0.5) * n * 2) / (C4 * 2) + 0.5) * S4);
      if (a >= 0 && o >= 0 && a < S4 && o < S4 && (w4[o * S4 + a] ?? 0) > 20) return !0;
    }
  return !1;
}
// 4626
var c3 = vec2(0.62, 0.785);
// 4627
var l3 = 1.75;
// 4628
var u3 = Fn(([e]) => {
    let t = noise(),
      n = texture3D(t, vec3(e.x.div(41), 0.27, e.y.div(41))),
      r = texture3D(t, vec3(e.x.div(7.9), 0.55, e.y.div(7.9))),
      i = (e) =>
        texture3D(t, vec3(e.x.div(2.3), 0.13, e.y.div(2.3)))
          .r.mul(0.65)
          .add(texture3D(t, vec3(e.y.div(0.83), 0.71, e.x.div(0.83))).r.mul(0.35)),
      a = i(e).toVar(),
      o = 0.11,
      s = e
        .dot(c3)
        .div(l3)
        .add(n.r.sub(0.5).mul(5))
        .add(r.g.sub(0.5).mul(0.8))
        .mul(Math.PI * 2),
      c = smoothstep(0.24, 0.62, r.r.mul(0.5).add(n.g.mul(0.5)))
        .mul(0.8)
        .add(0.2),
      l = cos(s).mul(0.5).add(0.5),
      u = mix(float(0.5), l, c).mul(0.6).add(a.mul(0.4)),
      d = c3
        .mul(sin(s).mul(c).mul(-0.44))
        .add(vec2(i(e.add(vec2(o, 0))).sub(a), i(e.add(vec2(0, o))).sub(a)).mul(0.17 / o));
    return vec4(u, d.x, d.y, n.b);
  });
// 4654
var d3 = Fn(([e, t]) => {
    let n = vec4(0.5, 0, 0, 0).toVar();
    return (
      If(t.greaterThan(0.004), () => {
        n.assign(u3(e));
      }),
      n
    );
  });
// 4663
var trailMud = Fn(([e]) => {
    let t = roadLine(e),
      n = length(e.sub(vec2(shared.foot.x, shared.foot.y))),
      r = max(smoothstep(0.2, 0.7, trailTexture(e)), smoothstep(34, 22, n).mul(0.8));
    return u3(e)
      .x.sub(0.45)
      .mul(0.3)
      .mul(r)
      .mul(smoothstep(ROAD_HALF + 0.3, ROAD_HALF + 1.8, min(t.x, t.y)));
  });
// 4673
var isPhone = typeof window < `u` && (window.matchMedia?.(`(pointer: coarse)`).matches ?? !1);
// 4674
var GROUND_LAYER = (function (e) {
    return (
      (e[(e.Straw = 0)] = `Straw`),
      (e[(e.Turf = 1)] = `Turf`),
      (e[(e.Soil = 2)] = `Soil`),
      (e[(e.Mud = 3)] = `Mud`),
      (e[(e.Asphalt = 4)] = `Asphalt`),
      (e[(e.Gravel = 5)] = `Gravel`),
      e
    );
  })({});
// 4685
var BUILD_LAYER = (function (e) {
    return (
      (e[(e.Planks = 0)] = `Planks`),
      (e[(e.Siding = 1)] = `Siding`),
      (e[(e.Tin = 2)] = `Tin`),
      (e[(e.Rust = 3)] = `Rust`),
      (e[(e.Shingles = 4)] = `Shingles`),
      (e[(e.Brick = 5)] = `Brick`),
      (e[(e.Bark = 6)] = `Bark`),
      e
    );
  })({});
// 4697
function loadTextureArray(e, t, n, r = !1) {
  let i = new Uint8Array(t * t * n * 4).fill(128),
    a = new DataArrayTexture(i, t, t, n);
  ((a.format = RGBAFormat),
    (a.type = UnsignedByteType),
    (a.colorSpace = NoColorSpace),
    (a.wrapS = a.wrapT = RepeatWrapping),
    (a.magFilter = LinearFilter),
    (a.minFilter = LinearMipmapLinearFilter),
    (a.generateMipmaps = !0),
    (a.anisotropy = byQuality(16, 8)),
    (a.needsUpdate = !0));
  let o = () =>
    void fetch(`./assets/${e}`)
      .then((e) => e.blob())
      .then((e) => createImageBitmap(e, { colorSpaceConversion: `none` }))
      .then((e) => {
        let r = document.createElement(`canvas`);
        ((r.width = t), (r.height = t * n));
        let o = r.getContext(`2d`, { willReadFrequently: !0 });
        o && (o.drawImage(e, 0, 0), i.set(o.getImageData(0, 0, t, t * n).data), (a.needsUpdate = !0));
      })
      .catch((t) => console.error(`${e} did not load`, t));
  return (typeof createImageBitmap == `function` && typeof document < `u` && (r ? runAfterLoadingScreen(o) : o()), a);
}

export { BUILD_LAYER, GROUND_LAYER, d3, isPhone, loadTextureArray, s3, stepTrail, trailMud, trailTexture };
