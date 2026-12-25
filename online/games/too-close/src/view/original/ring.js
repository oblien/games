// Glowing ring on the ground around the storm, field textures, height of the land in shaders.
// Original picture code. The number above each piece is its line in the captured game.js.
import { Fn, abs, atan, cameraProjectionMatrix, cameraViewMatrix, float, fract, max, min, mix, normalize, sin, smoothstep, texture, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { stormPicture } from './storm-picture.js';
import { shared, skyColor } from './storm.js';
import { Color, DataTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, NoColorSpace, RGBAFormat, RepeatWrapping, UnsignedByteType } from 'three/webgpu';
import { view } from '../model.js';
import { MODE, PHASE } from '../../sim/const.js';
import { paintColor } from './hud.js';
import { FIELD_MAP } from './model-data.js';
import { bake } from './noise.js';
import { FIELD_REPEAT, ROAD_HALF } from '../../sim/fields.js';

// 4480
var reflectedSky = Fn(([e, t]) => {
    let n = normalize(vec3(e.x, max(e.y, 0.03), e.z)),
      r = cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(n, 0))),
      i = vec3(r.x.div(r.w).mul(0.5).add(0.5), r.y.div(r.w).mul(-0.5).add(0.5), r.w).toVar(),
      a = stormPicture.picture.sample(i.xy).rgb,
      o = smoothstep(0.5, 0.42, abs(i.x.sub(0.5)))
        .mul(smoothstep(0.5, 0.42, abs(i.y.sub(0.5))))
        .mul(i.z.greaterThan(0).select(1, 0));
    return mix(skyColor(n), a, o.mul(t.oneMinus()));
  });
// 4490
var ringUniforms = { radius: uniform(23.3), color: uniform(new Color(`#ff8a1c`)), strength: uniform(0) };
// 4491
var ringDashes = (e) => {
    let t = atan(e.y.sub(shared.foot.y), e.x.sub(shared.foot.x)).mul(26 / (Math.PI * 2)),
      n = fract(t.sub(shared.seconds.mul(0.55)));
    return float(smoothstep(0, 0.05, n).mul(smoothstep(0.72, 0.66, n)));
  };
// 4496
var e4 = new Color(`#ff8a1c`);
// 4497
var t4 = new Color();
// 4498
var n4 = -2;
// 4499
function stepRing() {
  let { mine: e, closest: t } = view,
    n = t && t.mode === MODE.Ground && view.phase === PHASE.Storm ? t : void 0;
  if ((n?.seat ?? -1) !== n4 && ((n4 = n?.seat ?? -1), t4.copy(e4), n)) {
    let { h: e, s: t } = t4.set(paintColor(n.paint)).getHSL({ h: 0, s: 0, l: 0 });
    t4.setHSL(e, Math.min(1, t * 1.2), 0.55);
  }
  ringUniforms.color.value.lerp(t4, 1 - Math.exp(-view.delta * 12));
  let r = view.phase === PHASE.Storm || view.phase === PHASE.Ready,
    i = e && e.mode === MODE.Ground ? Math.max(0, Math.min(1, 1 - (e.distance - 22 - 2) / 26)) : 0,
    a = r ? 0.5 + i * i * 0.75 : 0;
  ringUniforms.strength.value += (a - ringUniforms.strength.value) * Math.min(1, view.delta * 4);
}
// 4512
var isFilm = typeof location < `u` && new URLSearchParams(location.search).get(`quality`) === `film`;
// 4513
var byQuality = (e, t) => (isFilm ? e : t);
// 4514
function o4(e, t) {
  let n = new DataTexture(null, FIELD_MAP, FIELD_MAP, RGBAFormat, e ? HalfFloatType : UnsignedByteType);
  return (
    (n.colorSpace = NoColorSpace),
    (n.wrapS = n.wrapT = RepeatWrapping),
    (n.magFilter = t ? NearestFilter : LinearFilter),
    (n.minFilter = t ? NearestFilter : e ? LinearFilter : LinearMipmapLinearFilter),
    (n.generateMipmaps = !t && !e),
    (n.anisotropy = e || t ? 1 : byQuality(16, 8)),
    n
  );
}
// 4526
var s4 = o4(!0, !1);
// 4527
var c4 = o4(!1, !1);
// 4528
var l4 = o4(!1, !0);
// 4529
var u4 = new Uint16Array();
// 4530
var d4 = new Uint8Array();
// 4531
var fieldsReady = bake(`fields`).then((e) => {
    if (e) {
      ({ near: u4, ways: d4 } = e);
      for (let [t, n] of [
        [s4, u4],
        [c4, e.tints],
        [l4, d4],
      ])
        ((t.image = { data: n, width: FIELD_MAP, height: FIELD_MAP }), (t.needsUpdate = !0));
    }
  });
// 4542
var fieldNear = (e) => texture(s4, e.div(FIELD_REPEAT));
// 4543
var fieldTint = (e) => {
    let t = texture(c4, e.div(FIELD_REPEAT));
    return vec4(t.rgb.mul(t.rgb), t.a.mul(1.275));
  };
// 4547
var fieldWay = (e) => {
    let t = texture(l4, e.div(FIELD_REPEAT));
    return vec4(t.x.mul(6.375).add(0.1).floor(), t.y, t.z, t.w.mul(255 / 8));
  };
// 4551
var g4 = () => d4.length > 0;
// 4552
function _4(e, t, n, r) {
  for (let i = 0; i <= 6; i++)
    for (let a = 0; a <= 6; a++) {
      let o = Math.floor(((e - n + (a / 6) * n * 2) / FIELD_REPEAT) * FIELD_MAP),
        s =
          ((((Math.floor(((t - n + (i / 6) * n * 2) / FIELD_REPEAT) * FIELD_MAP) % FIELD_MAP) + FIELD_MAP) % FIELD_MAP) * FIELD_MAP +
            (((o % FIELD_MAP) + FIELD_MAP) % FIELD_MAP)) *
          4;
      if (d4[s] === r * 40 && !v4(s)) return !0;
    }
  return !1;
}
// 4564
var v4 = (e) => !!((u4[e] ?? 0) & 32768);
// 4565
var roadLine = Fn(([e]) => abs(fract(e.div(220).add(0.5)).sub(0.5)).mul(220));
// 4566
var landHeight = Fn(([e]) => {
    let { x: t, y: n } = e,
      r = sin(t.mul(0.0131).add(1.3))
        .mul(sin(n.mul(0.0113).add(0.4)))
        .mul(2.1)
        .add(sin(t.mul(0.031).add(n.mul(0.019))).mul(0.75))
        .add(sin(n.mul(0.047).sub(t.mul(0.023)).add(2.1)).mul(0.4)),
      i = roadLine(e),
      a = min(i.x, i.y),
      o = float(1).sub(smoothstep(ROAD_HALF + 0.6, ROAD_HALF + 5, a)),
      s = smoothstep(ROAD_HALF + 2, ROAD_HALF + 6, a).mul(float(1).sub(smoothstep(ROAD_HALF + 6, ROAD_HALF + 11, a)));
    return r.add(o.mul(0.75)).sub(s.mul(0.45));
  });
// 4579
var x4 = Fn(([e]) => {
    let t = 0.6,
      n = landHeight(e.add(vec2(t, 0))).sub(landHeight(e.sub(vec2(t, 0)))),
      r = landHeight(e.add(vec2(0, t))).sub(landHeight(e.sub(vec2(0, t))));
    return vec2(n.div(-2 * t), r.div(-2 * t));
  });

export { _4, byQuality, fieldNear, fieldTint, fieldWay, fieldsReady, g4, isFilm, landHeight, reflectedSky, ringDashes, ringUniforms, roadLine, stepRing, x4 };
