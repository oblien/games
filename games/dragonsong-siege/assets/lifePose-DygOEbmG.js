const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f || (m.f = ['assets/palmStance-zP11ST_t.js', 'assets/three.module-DmVVhVvg.js']),
) => i.map((i) => d[i]);
import { _ as fe } from './preload-helper-ckwbz45p.js';
import { Q as E, V as B, t as ye } from './three.module-DmVVhVvg.js';
const te = ['Blink', 'BrowDown', 'BrowUp', 'MouthOpen', 'Smile'],
  he = /^(hair(Tips)?|beardEnd|whiskers|loose[LR]|braid[LR]End|plait[LR]|plume|nape)$/i,
  me = /^(earDrop[LR]|pearl[LR]|chime[LR]|ornament[LR]?|pendant|redCharm|blueCharm)$/i,
  de = /^(sash|capeC|ribbonEnd[LR]|scarf|apron|stream[LR]End|jade[LR]End|flap[LR])$/i;
function U(a, i) {
  for (let f = a; f; f = f.parent) if (f === i) return !0;
  return !1;
}
function Z(a) {
  if (a.length < 3) return a;
  const f = a[0].name.replace(/([LR])(?=End$|$)/, (b) => (b === 'L' ? 'R' : 'L'));
  return [a[0], a.find((b) => b.name === f && b !== a[0]) || a[1]];
}
function Le() {
  return {
    name: 'heroIdleChannels',
    afterRoot(a) {
      var k, Q, v, s;
      const { scene: i, animations: f } = a,
        b = f.find((m) => m.name === 'idle');
      for (const m of ['LidL', 'LidR']) {
        const d =
            (k = b == null ? void 0 : b.tracks.find((g) => g.name === m + '.quaternion')) == null
              ? void 0
              : k.values,
          L = i.getObjectByName(m);
        if (!d || !L) continue;
        const q = new E().fromArray(d),
          u = new E();
        let y = 0,
          j = 0;
        for (let g = 4; g < d.length; g += 4) {
          const P = q.angleTo(u.fromArray(d, g));
          P > y && ((y = P), (j = g));
        }
        y > 0.01 &&
          y < 1.3 &&
          (u.fromArray(d, j),
          q.dot(u) < 0 && u.set(-u.x, -u.y, -u.z, -u.w),
          (L.userData.closure = [q.toArray(), u.toArray()]));
      }
      const D = f.find((m) => m.name === 'ult');
      if (
        (D &&
          (i.userData.recovery = {
            ult: D.duration,
            castUp: (Q = f.find((m) => m.name === 'castUp')) == null ? void 0 : Q.duration,
          }),
        ((s = (v = i.getObjectByName('TipR')) == null ? void 0 : v.parent) == null ? void 0 : s.name) ===
          'HandR' &&
          (i.getObjectByName('Gourd') || i.getObjectByName('BowL')))
      )
        return fe(() => import('./palmStance-zP11ST_t.js'), __vite__mapDeps([0, 1])).then((m) => {
          a.bindPalms = m.bindPalms;
        });
    },
  };
}
function qe(a) {
  var W;
  const i = Object.create(null),
    f = [],
    b = [],
    D = [],
    k = [];
  let Q;
  a.group.traverse((e) => {
    (e.name && !e.userData.isXray && (i[e.name] = e),
      e.isBone && (he.test(e.name) ? f.push(e) : me.test(e.name) ? b.push(e) : de.test(e.name) && D.push(e)),
      e.userData.recovery && (Q = e.userData.recovery));
  });
  const { Head: v, Neck: s, Spine: m, Chest: d, Portrait: L } = i,
    q = (L == null ? void 0 : L.isMesh) && L.morphTargetDictionary,
    u = L == null ? void 0 : L.morphTargetInfluences,
    y = te.map((e) =>
      Number.isInteger(q == null ? void 0 : q[e]) && q[e] >= 0 && q[e] < (u == null ? void 0 : u.length)
        ? q[e]
        : -1,
    ),
    j = new Float64Array(y.length),
    g = !!a.expression,
    P = !!(a.motion || a.breath),
    H = !(a.setFocus || ((W = a.motion) != null && W.turn) || a.gaze),
    F = i.EyeL && i.EyeR ? [i.EyeL, i.EyeR] : [],
    N = [];
  for (const e of ['LidL', 'LidR']) {
    const n = i[e],
      t = n == null ? void 0 : n.userData.closure;
    t && N.push({ bone: n, open: new E().fromArray(t[0]), shut: new E().fromArray(t[1]) });
  }
  let c = d && U(s, d) ? d : m;
  const T = [];
  if (c && (s == null ? void 0 : s.parent) === c && !P)
    for (const e of ['L', 'R']) {
      if (U(i['Foot' + e], c)) {
        c = null;
        break;
      }
      const n = i['Hand' + e],
        t = i['Elbow' + e],
        o = i['Arm' + e];
      if (!U(n, c)) continue;
      const r = (o == null ? void 0 : o.parent) === c ? o : i['Shoulder' + e];
      if (
        !o ||
        !t ||
        t.parent !== o ||
        !U(n, t) ||
        (r == null ? void 0 : r.parent) !== c ||
        (r !== o && o.parent !== r)
      ) {
        c = null;
        break;
      }
      T.push({ joint: r, arm: o, elbow: t, side: Math.sign(r.position.x) });
    }
  else c = null;
  const J = ((s == null ? void 0 : s.position.length()) || 0) + (c && c === d ? d.position.length() : 0),
    M = a.secondary ? [] : Z(f).concat(Z(b), Z(D)),
    oe = {
      morphs: te.filter((e, n) => y[n] >= 0),
      eyes: F.length,
      lids: [i.LidL, i.LidR].filter(Boolean).length,
      neck: !!s,
      head: !!v,
      portrait: !!L,
      cornea: !!i.Cornea,
      breath: P ? 'native' : (c == null ? void 0 : c.name) || '-',
      blink: g ? 'native' : y[0] >= 0 ? 'Blink' : N.length === 2 ? 'joints' : '-',
      gaze: H ? (F.length && !g ? 'eyes + head' : 'head') : 'native',
      loose: M.map((e) => e.name),
    },
    R = new B(),
    _ = new B(),
    h = new E(),
    z = new ye(0, 0, 0, 'YXZ'),
    K = new B(1, 0, 0),
    A = new E(),
    O = new B(),
    Y = new B();
  let S = 0,
    V = 0;
  for (let e = 0; e < 10 + 5 * T.length + M.length; e++) k.push({ to: null, p: new B(), q: new E() });
  function C(e) {
    const n = k[S++];
    return ((n.to = e), n.p.copy(e), e);
  }
  function x(e) {
    const n = k[S++];
    ((n.to = e.quaternion), n.q.copy(n.to));
  }
  function $(e) {
    e && (x(e), e.quaternion.multiply(h.setFromEuler(z)));
  }
  function re() {
    for (let e = 0; e < S; e++) {
      const n = k[e],
        t = n.to;
      t.isQuaternion ? (h.copy(t), t.copy(n.q), n.q.copy(h)) : (_.copy(t), t.copy(n.p), n.p.copy(_));
    }
  }
  function ie() {
    for (let e = 0; e < S; e++) {
      const n = k[e];
      n.to.copy(n.to.isQuaternion ? n.q : n.p);
    }
    S = 0;
    for (let e = 0; e < y.length; e++) V & (1 << e) && (u[y[e]] = j[e]);
    V = 0;
  }
  function I(e, n, t) {
    const o = y[e];
    if (o < 0) return;
    const r = u[o],
      l = Math.min(1, Math.max(r, n));
    r !== l && ((j[e] = r), (V |= 1 << e), (u[o] = r + (l - r) * t));
  }
  function ae(e, n) {
    const t = y[0] >= 0 ? 0 : e.blink;
    for (let o = 0; o < 2; o++) {
      const r = N[o],
        l = r.bone.quaternion;
      if (!t && l.equals(r.open)) continue;
      x(r.bone);
      const p = r.open,
        w = r.shut;
      (h
        .set(p.x + (w.x - p.x) * t, p.y + (w.y - p.y) * t, p.z + (w.z - p.z) * t, p.w + (w.w - p.w) * t)
        .normalize(),
        n === 1 ? l.copy(h) : l.slerp(h, n));
    }
  }
  function se(e) {
    const { joint: n, arm: t, elbow: o, side: r } = e;
    (R.set(r * _.x, _.y, 0),
      n !== t && R.applyQuaternion(h.copy(n.quaternion).invert()),
      R.applyQuaternion(h.copy(t.quaternion).invert()),
      O.copy(o.position),
      Y.subVectors(O, R).normalize(),
      R.copy(O).addScaledVector(Y, -O.length()).applyQuaternion(t.quaternion),
      n !== t && R.applyQuaternion(n.quaternion),
      h.setFromUnitVectors(O.normalize(), Y),
      x(t),
      t.quaternion.multiply(h),
      x(o),
      o.quaternion.premultiply(h.invert()),
      n !== t && x(n),
      n.quaternion.premultiply(A));
  }
  function le(e, n, t, o, r) {
    const l = t * n.breath * o,
      p = 1 + 0.00125 * l,
      w = 1 / p;
    (C(c.scale).multiplyScalar(p), C(s.scale).multiplyScalar(w), C(s.position).multiplyScalar(w));
    const ee = t * (e.pride - e.low - 0.6 * e.cast + 0.5 * e.hurt - 0.4 * e.stop);
    r ||
      (A.setFromAxisAngle(K, -(c === d ? 0.008 : 0.0022) * l),
      x(c),
      c.quaternion.multiply(A),
      A.invert(),
      s.position.applyQuaternion(A),
      x(s),
      s.quaternion.premultiply(A),
      _.set(J * (0.0028 * l + 0.003 * ee), J * (0.0037 * l + 0.009 * ee), 0));
    for (let X = 0; X < T.length; X++) {
      const ne = T[X],
        G = ne.joint;
      (C(G.scale).multiplyScalar(w),
        C(G.position).multiplyScalar(w),
        r || (se(ne), G.position.addScaledVector(R, w).applyQuaternion(A)));
    }
  }
  function ce(e, n, t) {
    (I(1, 0.48 * e.cast + 0.67 * e.hurt + 0.32 * e.low, t),
      I(2, 0.44 * e.pride + 0.11 * e.hurt, t),
      I(3, 0.45 * e.cast + 0.32 * e.hurt + 0.19 * e.low + 0.072 * n.effort, t),
      I(4, 0.79 * e.pride, t));
  }
  function pe(e, n) {
    const t = 0.127 * e.low - 0.126 * e.pride + 0.105 * e.cast - 0.092 * e.hurt + 0.061 * e.stop;
    (s &&
      v.parent === s &&
      (c || x(s),
      v.position.lengthSq() ? R.copy(v.position).normalize() : R.set(0, 1, 0),
      s.quaternion.multiply(h.setFromAxisAngle(R, n * e.neckYaw)),
      e.neckPitch && s.quaternion.multiply(h.setFromAxisAngle(K, n * e.neckPitch))),
      (z.x = n * (0.7 * t + e.pitch)),
      (z.y = n * e.yaw),
      (z.z = n * (-0.025 * e.yaw + 0.042 * e.hurt)),
      $(v),
      F.length && !g && (z.set(n * e.eyePitch, n * e.eyeYaw, 0), $(F[0]), $(F[1])));
  }
  function ue(e, n, t, o, r) {
    if (!(t <= 0)) {
      if (!g) {
        const l = y[0];
        if (l >= 0) {
          const p = u[l];
          p !== n.blink && ((j[0] = p), (V |= 1), (u[l] = p + (n.blink - p) * t));
        }
        N.length === 2 && ae(n, t);
      }
      if ((c && le(e, n, t, r, o), !o && (H && pe(e, t), q && !g && ce(e, n, t), e.swing)))
        for (let l = 0; l < M.length; l++) {
          const p = t * e.swing * (1 - 0.11 * l);
          (z.set(p, 0, p * (l % 2 ? -0.48 : 0.48)), $(M[l]));
        }
    }
  }
  return {
    head: v,
    info: oe,
    apply: ue,
    restore: ie,
    swap: re,
    recovery: Q,
    gaze: H,
    get joints() {
      return S;
    },
    get morphs() {
      let e = 0;
      for (let n = V; n; n &= n - 1) e++;
      return e;
    },
  };
}
export { qe as l, Le as m };
