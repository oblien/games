// All cars of the round as instanced meshes, one slot per car.
// Original picture code. The number above each piece is its line in the captured game.js.
import { view } from '../model.js';
import { CAR_FILES, EE, WHEEL_FILE, _D, aD, bD, bodyStates, createPlates, dent, dentFrom, fD, freshDamage, hD, modelOf, oD, recentHits, sD, vD, xD, yD } from './damage.js';
import { heightAt, isRoad } from '../../sim/fields.js';
import { MODE, SLAM, paintOf } from '../../sim/const.js';
import { CAR_LEVELS, CE, SOIL_RATE, SOIL_START, Sw, _E, bE, c8, carDetail, createGlassMaterial, createPartMaterial, createPlainMaterial, createSkinMaterial, createWheelMaterial, dirtOf, dirtPicture, eT, ex, fC, flashes, grimeTexture, isCheapPaint, isWarming, loadCarModel, loadPlainParts, oC, packageTexture, paintUniform, poseWheels, rE, sE, set_carDetail, set_soilRate, set_soilStart, skidMarks, soilRate, soilStart, sparkGroup, stepDirt, streaks, tE, xw, yE } from './cars.js';
import { Color, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshBasicNodeMaterial, PlaneGeometry, Quaternion, Vector3 } from 'three/webgpu';
import { shared, withAir, withAirAndDust } from './storm.js';
import { PART, e1 } from './model-data.js';
import { bake } from './noise.js';
import { abs, instancedBufferAttribute, length, max, smoothstep, uv as uv_, vec2, vec3 } from 'three/tsl';
import { FRONT_AXLE, PAINT_COLORS, REAR_AXLE, S_, T_, paintColor, x_ } from './hud.js';

// 9715
function createSlots(e, t, n) {
  if (t.seed !== view.seed || t.paint !== e.paint || t.body !== e.body) {
    let n = t.seed === view.seed;
    (Object.assign(t, freshDamage(0.58 + ((e.paint * 37) % 10) * 0.026)),
      (t.seed = view.seed),
      (t.paint = e.paint),
      (t.body = e.body),
      (t.mode = e.mode),
      n && (t.hop = oD));
  }
  if (e.shovedAge >= 0 && e.shovedAge < 0.5 && t.shovedAge > e.shovedAge + 0.05) {
    let n = view.cars.find((t) => t.seat === e.shovedBy);
    if (n) {
      (_D.copy(n.position).sub(e.position).applyQuaternion(xD.copy(e.rotation).invert()),
        dent(t, _D.x, _D.z, 1, e),
        (t.leanRate += Math.sign(_D.x) * 6.5),
        (t.pitchRate += 1.6));
      let r = _D.x < 0 ? 0 : 1;
      (fD(e, t, 2 + r, _D.z > -1.8 ? 0.8 : 0.3),
        fD(e, t, r, _D.z > -1.8 ? 0.3 : 0.8),
        (t.loadTo = (r ? 1 : -1) * Math.min(0.3, Math.abs(t.loadTo) + 0.2)),
        (t.rubbed = Math.min(1, t.rubbed + 0.7)),
        (t.rubbedBy = n.paint));
      let i = bodyStates.get(n.entity);
      if ((_D.copy(e.position).sub(n.position).applyQuaternion(xD.copy(n.rotation).invert()), i)) {
        let t = _D.x < 0 ? 0 : 1;
        (dent(i, _D.x, _D.z, 0.52, n),
          fD(n, i, 2 + t, 0.57),
          fD(n, i, t, 0.75),
          (i.rubbed = Math.min(1, i.rubbed + 0.45)),
          (i.rubbedBy = e.paint),
          (i.leanRate += Math.sign(_D.x) * 4.5),
          (i.pitchRate += 1.2),
          (i.nodRate -= 1.5),
          (i.heaveRate -= 0.7));
      }
    }
  }
  let r = Math.hypot(e.velocity.x, e.velocity.z),
    i = !isRoad(e.position.x, e.position.z);
  e.mode === MODE.Ground && i && (t.mud = Math.min(0.92, t.mud + r * n * 16e-5));
  let a = t.ride.ground,
    o = (a - t.ground) / Math.max(n, 0.004),
    s = Math.abs(o) < 25 ? o - t.groundRate : 0;
  ((t.ground = a),
    (t.groundRate = Math.abs(o) < 25 ? o : 0),
    e.mode === MODE.Ground &&
      ((t.heaveRate -= s * 0.55),
      i && (t.heaveRate += (Math.random() - 0.5) * Math.min(1, r / 25) * 26 * n)));
  let c = stepDirt(e, n),
    l = e.mode === MODE.Ground ? Math.min(1, c.power) : 0;
  (c.isPressed && l >= 0 && ((t.nodRate += 0.75), (t.heaveRate -= 0.5)),
    (t.heaveRate += ((l * -0.022 - t.heave) * 210 - t.heaveRate * 11) * n),
    (t.heave = Math.max(-0.11, Math.min(0.1, t.heave + t.heaveRate * n))),
    e.mode === MODE.Ground
      ? (t.hop > 0 || t.hopRate > 0) &&
        ((t.hopRate -= 15 * n),
        (t.hop += t.hopRate * n),
        t.hop <= 0 &&
          ((t.hop = 0),
          (t.heaveRate += t.hopRate * 0.5),
          (t.swayRate += t.hopRate * 0.3 * Math.sign(t.sway || 1)),
          t.hopRate < -2.2 &&
            recentHits.push({ car: e, x: e.position.x, y: a, z: e.position.z, hard: 0.4, lost: void 0 }),
          (t.hopRate = t.hopRate < -1.1 ? t.hopRate * -0.42 : 0)))
      : (t.hop = t.hopRate = 0));
  let [u, d, f, p] = t.corners,
    m = (u + f - d - p) * 0.034;
  if (
    ((t.bentAge += n),
    (t.loadRate += ((t.loadTo - t.load) * 130 - t.loadRate * 11) * n),
    (t.load += t.loadRate * n),
    (t.swayRate += ((m - t.sway) * 95 - t.swayRate * 4.2) * n),
    (t.sway = Math.max(-0.26, Math.min(0.26, t.sway + t.swayRate * n))),
    (t.nodRate += ((l * 0.05 - t.nod) * 110 - t.nodRate * 5) * n),
    (t.nod = Math.max(-0.13, Math.min(0.13, t.nod + t.nodRate * n))),
    t.doorSide)
  ) {
    let i =
      Math.max(0.42, 1.05 - r * 0.013) +
      e.yawRate * e.speed * t.doorSide * 0.012 +
      t.sway * t.doorSide * -1.5;
    ((t.doorRate +=
      ((i - t.door) * 46 - t.doorRate * 4.2 + (Math.random() - 0.5) * Math.min(1, r / 25) * 150) * n),
      (t.door += t.doorRate * n),
      (t.door > 1.3 || t.door < 0.12) &&
        ((t.door = Math.min(1.3, Math.max(0.12, t.door))), (t.doorRate *= -0.4)));
  }
  let h = dentFrom(e, t, r, n);
  ((t.openRate += ((e.reading - t.open) * 42 - t.openRate * 9.5) * n),
    (t.open = Math.max(0, Math.min(1.06, t.open + t.openRate * n))));
  let g = Math.max(0, Math.min(1, 1 - (e.distance - 15) / 130));
  t.cups = (t.cups + (2 + r * 0.12 + g * g * 26) * Math.min(1, t.open) * n) % (Math.PI * 2);
  let _ = Math.min(1, n * 6),
    v = h - t.headTurn;
  ((t.headTurn += (v - Math.PI * 2 * Math.round(v / (Math.PI * 2))) * _ * t.open),
    t.open < 0.15 && (t.headTurn = 0),
    (t.headTip += (Math.atan2(26, Math.max(12, e.distance)) * t.open - t.headTip) * _),
    (t.mode = e.mode),
    (t.shovedAge = e.shovedAge),
    (t.slamAge = e.slamAge));
}
// 9817
var drawnCar = (e) => bodyStates.get(e)?.drawn;
// 9818
var liveModel = (e) => (bodyStates.get(e.entity)?.isBare ? void 0 : modelOf(e));
// 9819
var TD = (e) => bodyStates.get(e)?.hop ?? 0;
// 9820
var fleetReady = Promise.resolve();
// 9821
function createFleet(e) {
  let t = new Group(),
    n = createPlates(e),
    r = { grime: grimeTexture(), numbers: e ? n.texture : EE(), words: n.texture },
    i = bE(),
    a = [],
    o = (n, r, o, s = 0, c = 1, l) => {
      let u = Sw(t, n, l || e ? r : withAir(r), i, o, s, c, l?.materials);
      return (a.push(u), u);
    },
    s = {},
    c = {},
    l,
    u,
    d = CAR_LEVELS.whole,
    f = e
      ? loadPlainParts('./assets/plain-KxuDhI2K.bin')
      : void 0,
    p = loadCarModel(WHEEL_FILE),
    m = e ? sE() : void 0;
  (m && t.add(m.mesh),
    (fleetReady = Promise.all([
      ...Object.keys(CAR_FILES).map(async (e) => {
        let { model: t, lines: n, fit: i } = CAR_FILES[e],
          a = { ...r, lines: packageTexture(n) },
          { meshes: l, neck: u, mast: d } = await loadCarModel(t),
          { skin: m, parts: h, far: g, inner: _, glass: v } = l,
          y = await f;
        if (y) {
          let n = (await p).meshes.far;
          if (!m || !g || !_ || !v || !n)
            throw Error(`${t} lacks a mesh. Build it again with model/build.py.`);
          let r = d ?? e1,
            s = (t) => [
              y(`${e}.skin.${t}`, m, PART.skin),
              y(`${e}.far.${t}`, g, PART.bolted),
              y(`${e}.inner.${t}`, _, PART.bolted),
              y(`${e}.glass.${t}`, v, PART.pane),
              ...[0, 1, 2, 3].map((e) => y(`wheel.far.${t}`, n, PART.wheel + e)),
            ],
            [l, u] = (await bake(`join`, [s(`near`), s(`small`)], i, r)) ?? [];
          if (!l || !u) throw Error(`${t} was not joined.`);
          aD[e] = d;
          let f = withAirAndDust(createPlainMaterial(a, r)),
            h = o(rE(l), f, !1);
          c[e] = { near: h, small: o(rE(u), f, !1, 0, 1, h) };
          return;
        }
        let b = tE(u ?? [0, 0, 0]),
          x = tE(d ?? e1);
        if (((aD[e] = d), !m || !h || !g || !_ || !v))
          throw Error(`${t} lacks a mesh. Build it again with model/build.py.`);
        let S = createSkinMaterial(a, b, x, i),
          C = o(m, createPartMaterial(a, b, x, i), !0);
        s[e] = {
          skin: C,
          farSkin: C,
          close: o(h, S, !0),
          far: o(g, S, !0),
          inner: o(_, S, !1),
          glass: o(v, createGlassMaterial(a, b, x, i), !1, 22),
        };
      }),
      p.then(({ meshes: t }) => {
        if (e) return;
        let { wheel: n, far: i } = t;
        if (!n || !i) throw Error(`wheel.bin lacks a mesh. Build it again with model/build.py.`);
        let a = new InstancedBufferAttribute(
          new Float32Array(48).map((e, t) => t % 4),
          1,
        );
        for (let e of [n, i]) e.setAttribute(`wheel`, a);
        let s = createWheelMaterial({ ...r, lines: r.grime });
        ((l = o(n, s, !0, 0, 4)), (u = o(i, s, !0, 0, 4, l)));
      }),
    ]).then(
      () => void 0,
      (e) => console.error(`A car's file did not load.`, e),
    )));
  let h = new MeshBasicNodeMaterial({ transparent: !0, depthWrite: !1 }),
    g = new InstancedBufferAttribute(new Float32Array(12), 1);
  (g.setUsage(ex), (h.colorNode = vec3(0.004, 0.004, 0.005)));
  let _ = max(abs(uv_().sub(0.5)).mul(vec2(3.1, 5.3)).sub(vec2(0.55, 1.6)), 0),
    v = uv_().sub(0.5).mul(vec2(3.1, 5.3)),
    y = length(vec2(abs(v.x).sub(T_), abs(v.y.add((REAR_AXLE + FRONT_AXLE) / 2)).sub((FRONT_AXLE - REAR_AXLE) / 2)).div(vec2(0.24, 0.38)));
  ((h.opacityNode = max(smoothstep(e ? 1.05 : 0.85, 0, length(_)).mul(e ? 0.92 : 0.8), smoothstep(1, 0.25, y).mul(0.93)).mul(instancedBufferAttribute(g))),
    (h.fog = !1),
    (h.polygonOffset = !0),
    (h.polygonOffsetFactor = -2),
    (h.polygonOffsetUnits = -8));
  let b = new PlaneGeometry(3.1, 5.3);
  b.rotateX(-Math.PI / 2);
  let x = new InstancedMesh(b, h, 12);
  (x.instanceMatrix.setUsage(ex), (x.frustumCulled = !1), (x.renderOrder = 1));
  let S = _E(),
    C = xw();
  t.add(skidMarks, x, sparkGroup, streaks, S.mesh, flashes.mesh, C.group);
  let w = new Vector3(),
    T = new Matrix4(),
    E = new Matrix4(),
    D = new Matrix4(),
    O = new Vector3(),
    k = new Vector3(1, 1, 1),
    A = new Quaternion(),
    j = new Quaternion(),
    ee = new Vector3(1, 0, 0),
    te = new Vector3(0, 1, 0),
    ne = new Vector3(0, 0, 1),
    M = new Quaternion(),
    re = new Quaternion(),
    N = new Quaternion().setFromAxisAngle(te, Math.PI),
    ie = new Vector3().setScalar(x_ / S_),
    ae = (e, t, n) => {
      let r = n.elements;
      for (let n = 0; n < 3; n++) fC(e, t + n).set(r[n] ?? 0, r[n + 4] ?? 0, r[n + 8] ?? 0, r[n + 12] ?? 0);
    };
  return {
    object: t,
    setLevel(e) {
      ((d = CAR_LEVELS[e]),
        (function (e) {
          set_carDetail(e);
        })(d.soil));
    },
    update() {
      let { cars: t, mine: r } = view,
        i = view.delta;
      r
        ? (O.copy(r.position), (O.y += 0.9), yE.value.set(O.x, O.y, O.z, O.distanceTo(shared.eye.value)))
        : (yE.value.w = 0);
      let o = Math.min(12, t.length);
      ((set_soilStart(soilStart + i)), set_soilRate(soilRate + 1) < SOIL_RATE || soilStart < (isCheapPaint ? eT : SOIL_START) || ((set_soilRate(set_soilStart(0))), (dirtPicture.textureNeedsUpdate = !0)));
      for (let e of a) e.begin();
      (S.begin(),
        C.begin(),
        m?.begin(),
        vD.set(0, 0, 0),
        r && vD.copy(r.position).sub(shared.eye.value).normalize(),
        (yD.length = 0));
      for (let e = 0; e < o; e++)
        (yD.push(e), (bD[e] = t[e]?.position.distanceToSquared(shared.eye.value) ?? 0));
      yD.sort((e, t) => (bD[e] ?? 0) - (bD[t] ?? 0));
      for (let r of yD) {
        let a = t[r];
        if (!a) continue;
        let o = bodyStates.get(a.entity);
        (o || ((o = freshDamage(0.5)), (o.seed = NaN), bodyStates.set(a.entity, o)),
          createSlots(a, o, i),
          M.copy(a.rotation),
          a.mode === MODE.Ground &&
            M.multiply(A.setFromAxisAngle(ne, o.sway)).multiply(A.setFromAxisAngle(ee, o.nod)),
          a.isTumbling && !o.ride.isDown && (o.isFalling = !0),
          poseWheels(a, o.ride, M, o.heave + o.hop, i, T) && (hD(a, o, o.isFalling), (o.isFalling = !1)),
          o.drawn.copy(T),
          ae(r, oC.Body, T));
        let { x: f, z: p } = a.position,
          h = o.ride.ground;
        (w.set(heightAt(f - 1, p) - heightAt(f + 1, p), 2, heightAt(f, p - 1) - heightAt(f, p + 1)).normalize(),
          A.setFromUnitVectors(te, w).multiply(j.setFromAxisAngle(te, a.yaw)),
          O.set(f, h + 0.05, p),
          E.compose(O, A, k),
          x.setMatrixAt(r, E),
          g.setX(r, Math.max(0, 1 - Math.max(0, a.position.y - h - 0.1) / 2.4)));
        let _ = paintUniform[a.paint % paintUniform.length] ?? new Color(paintColor(0)),
          v = Math.max(0, a.paint) % PAINT_COLORS.length,
          y = modelOf(a);
        ((o.foot = aD[y] ?? e1),
          fC(r, oC.Tint).set(_.r, _.g, _.b, paintOf(a.paint).panel),
          a.name && n.name(v, a.name));
        let b = dirtOf(a.entity),
          oe = +(a.slamAge < SLAM.windUp + 0.2),
          se = a.isHornHeld || a.honkAge < sD;
        (fC(r, oC.Lamps).set(
          se || a.speed < a.lastSpeed - 0.05 ? 1 : 0.08 + Math.min(1, b.power) * 0.1,
          se ? 2 : +!!a.isBoosting,
          se || (oe && a.slamSide < 0) ? 1 : 0,
          se || (oe && a.slamSide > 0) ? 1 : 0,
        ),
          fC(r, oC.Hurt).set(o.front, o.rear, o.left, o.right),
          fC(r, oC.Worn).set(o.mud, 1, o.look, v),
          fC(r, oC.Loose).set(o.hangFront, o.hangRear, o.load, o.load * -0.55),
          fC(r, oC.Corner).set(...o.corners));
        let ce = paintUniform[o.rubbedBy % paintUniform.length] ?? _;
        (fC(r, oC.Rubbed).set(ce.r, ce.g, ce.b, o.rubbed),
          fC(r, oC.Boost).set(b.power, b.kick, Math.max(-0.3, Math.min(0.3, a.slide * -0.03)), 0),
          fC(r, oC.Mast).set(o.open, o.cups, o.headTurn, o.headTip),
          fC(r, oC.Driver).set(
            o.lean,
            o.pitch,
            Math.max(-1.5, Math.min(1.5, a.steer * -1.7)),
            o.brace * 0.16 + o.pitch * 0.5,
          ),
          _D.copy(a.position).sub(shared.eye.value));
        let le = _D.dot(vD) > -20,
          ue = s[y],
          de = c[y];
        if (
          (le &&
            de &&
            (de[_D.lengthSq() < d.close ** 2 ? `near` : `small`].put(r, !a.isMine && CE(_D), !1),
            b.power + b.kick > 0 && C.put(r),
            m?.put(T, o, _)),
          le && ue)
        ) {
          let e = !a.isMine && CE(_D),
            t = _D.lengthSq(),
            n = t < d.shadow ** 2,
            i = t < d.close ** 2;
          ((i ? ue.skin : ue.farSkin).put(r, e, n),
            ue.glass.put(r, e),
            (i ? ue.close : ue.far).put(r, e, n),
            t < d.cabin ** 2 && ue.inner.put(r, e),
            (t < d.wheel ** 2 ? l : u)?.put(r, e, n),
            b.power + b.kick > 0 && C.put(r));
        }
        let { ride: fe } = o;
        (fC(r, oC.Tires).set(...fe.flats),
          fC(r, oC.Broken).set(o.door * o.doorSide, +!!o.isPaneOut, +!!o.isBare, fe.blur),
          A.setFromAxisAngle(ee, -fe.turned));
        for (let t = 0; t < 4; t++) {
          (j.setFromAxisAngle(te, t < 2 ? -a.steer * 0.45 : 0).multiply(A), t % 2 == 0 && j.multiply(N));
          let n = o.corners[t] ?? 0;
          (n > 0.1 &&
            j.premultiply(
              re.setFromAxisAngle(ne, (t % 2 ? 1 : -1) * n * (0.17 + Math.sin(fe.turned) * 0.05)),
            ),
            E.compose(c8(fe, t, O), j, ie),
            D.multiplyMatrices(T, E),
            ae(r, oC.Wheels + t * 3, D),
            le &&
              !e &&
              a.mode === MODE.Ground &&
              _D.lengthSq() < 3600 &&
              S.put(D, a.yaw + (t < 2 ? -a.steer * 0.45 : 0), a.speed));
        }
      }
      if (((g.needsUpdate = !0), (x.count = o), (x.instanceMatrix.needsUpdate = !0), isWarming() && o < 11)) {
        for (let e of a) (e.put(11, !1), e.put(11, !0));
        C.put(11);
      }
      for (let e of a) e.flush();
      (S.flush(), C.flush(), m?.flush());
    },
    dispose() {
      for (let e of a) e.dispose();
      b.dispose();
    },
  };
}

export { TD, createFleet, drawnCar, fleetReady, liveModel };
