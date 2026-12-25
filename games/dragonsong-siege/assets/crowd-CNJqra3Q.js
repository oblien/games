import {
  a2 as K,
  a3 as N,
  o as V,
  G as Y,
  F as j,
  g as B,
  h as Z,
  k as T,
  j as P,
  $ as q,
  a0 as J,
  aw as X,
  f as U,
  I as H,
} from './three.module-DmVVhVvg.js';
const C = new Set(),
  v = new Set();
function at(...i) {
  for (const e of i) v.add(e);
}
function ot() {
  return v.values();
}
function Q(i) {
  var e;
  return (
    i.renderOrder === 0 &&
    !((e = i.parent) != null && e.renderOrder) &&
    (i.layers.mask === 1 || i.layers.mask === 0)
  );
}
const tt = `
  #ifdef USE_SKINNING
    mat4 boneMatX = getBoneMatrix( skinIndex.x );
    mat4 boneMatY = mat4( 0.0 );
    if ( skinWeight.y > 0.0 ) boneMatY = getBoneMatrix( skinIndex.y );
    const mat4 boneMatZ = mat4( 0.0 );
    const mat4 boneMatW = mat4( 0.0 );
  #endif
`;
function $(i) {
  i.vertexShader = i.vertexShader.replace('#include <skinbase_vertex>', tt);
}
function ht(i) {
  return i.replace(
    /mat4 boneMat([YZW]) = getBoneMatrix\( skinIndex\.([yzw]) \);/g,
    (e, t, s) => `mat4 boneMat${t} = mat4(0.0);
    if (skinWeight.${s} != 0.0) boneMat${t} = getBoneMatrix(skinIndex.${s});`,
  );
}
const E = new K({ depthPacking: N });
E.onBeforeCompile = $;
E.customProgramCacheKey = () => 'baked-depth';
const et = `
uniform highp sampler2D crowdBones;
attribute float crowdRow;
const mat4 bindMatrix = mat4( 1.0 );
const mat4 bindMatrixInverse = mat4( 1.0 );
mat4 getBoneMatrix( const in float i ) {
  int x = int( i ) * 4, y = int( crowdRow );
  return mat4( texelFetch( crowdBones, ivec2( x, y ), 0 ), texelFetch( crowdBones, ivec2( x + 1, y ), 0 ),
               texelFetch( crowdBones, ivec2( x + 2, y ), 0 ), texelFetch( crowdBones, ivec2( x + 3, y ), 0 ) );
}`;
function z(i, e) {
  ((i.uniforms.crowdBones = e),
    (i.vertexShader =
      `#define USE_SKINNING
attribute vec4 skinIndex;
attribute vec4 skinWeight;
` + i.vertexShader.replace('#include <skinning_pars_vertex>', et)));
}
function st(i, e) {
  const t = i.clone();
  return (
    (t.onBeforeCompile = (s, a) => {
      (i.onBeforeCompile(s, a), z(s, e));
    }),
    (t.customProgramCacheKey = () => i.customProgramCacheKey() + '|crowd'),
    t
  );
}
function it(i) {
  const e = new K({ depthPacking: N });
  return (
    (e.onBeforeCompile = (t) => {
      ($(t), z(t, i));
    }),
    (e.customProgramCacheKey = () => 'crowd-depth'),
    e
  );
}
const M = 3;
function rt(i) {
  const e = new V(i.image.data, i.image.width, i.image.height, i.format, i.type);
  return ((e.name = i.name), e);
}
function ct(i) {
  const e = i.boneTexture;
  if (!e) return;
  let t = i.boneRing;
  if (!t || !t.includes(e)) {
    if (t) for (const s of t) s.dispose();
    t = i.boneRing = [e];
    for (let s = 1; s < M; s++) t.push(rt(e));
  }
  i.boneTexture = t[(t.indexOf(e) + 1) % M];
}
function dt(i) {
  const e = i.boneRing;
  if (e) {
    for (const t of e) t !== i.boneTexture && t.dispose();
    i.boneRing = null;
  }
}
class W {
  constructor(e) {
    ((this.nBones = e),
      (this.row = e * 16),
      (this.bones = { value: null }),
      (this.ring = []),
      (this.turn = 0),
      (this.cap = 0),
      (this.data = null),
      (this.rows = new Map()),
      (this.stamp = 0),
      (this.dirty = !1));
  }
  rowOf(e, t) {
    this.stamp !== t && ((this.stamp = t), this.rows.clear());
    let s = this.rows.get(e);
    if (s !== void 0) return s;
    e.update();
    const a = e.boneMatrices;
    return !a || a.length !== this.row
      ? -1
      : ((s = this.rows.size),
        s >= this.cap && this.grow(s + 1),
        this.data.set(a, s * this.row),
        this.rows.set(e, s),
        (this.dirty = !0),
        s);
  }
  grow(e) {
    let t = Math.max(8, this.cap);
    for (; t < e;) t *= 2;
    const s = new Float32Array(this.row * t);
    this.data && s.set(this.data);
    for (const a of this.ring) a.dispose();
    this.ring.length = 0;
    for (let a = 0; a < M; a++) {
      const o = new V(s, this.nBones * 4, t, q, J);
      ((o.name = 'crowd.bones'), this.ring.push(o));
    }
    ((this.data = s), (this.cap = t), (this.bones.value = this.ring[this.turn % M]));
  }
  flush() {
    if (!this.dirty) return;
    this.dirty = !1;
    const e = (this.bones.value = this.ring[++this.turn % M]);
    e.needsUpdate = !0;
  }
  dispose() {
    for (const e of this.ring) e.dispose();
    ((this.ring.length = 0), (this.bones.value = null));
  }
}
class _ {
  constructor(e, t, s, a, o, m) {
    ((this.parent = e), (this.rig = a), (this.castShadow = o), (this.receiveShadow = m));
    const f = new T();
    f.index = t.index;
    for (const r in t.attributes) f.setAttribute(r, t.attributes[r]);
    for (const r of t.groups) f.addGroup(r.start, r.count, r.materialIndex);
    ((f.boundingSphere = t.boundingSphere),
      (f.boundingBox = t.boundingBox),
      (this.geometry = f),
      (this.material = st(s, a.bones)),
      (this.depth = o ? it(a.bones) : null),
      (this.cap = 0),
      (this.mesh = null),
      (this.rowAttr = null),
      (this.idle = 0));
  }
  ensure(e) {
    if (e <= this.cap) return;
    let t = Math.max(8, this.cap);
    for (; t < e;) t *= 2;
    (this.release(),
      (this.cap = t),
      (this.rowAttr = new X(new Float32Array(t), 1)),
      this.rowAttr.setUsage(U),
      this.geometry.setAttribute('crowdRow', this.rowAttr));
    const s = new H(this.geometry, this.material, t);
    (s.instanceMatrix.setUsage(U),
      (s.frustumCulled = !1),
      (s.castShadow = this.castShadow),
      (s.receiveShadow = this.receiveShadow),
      this.depth &&
        ((s.customDepthMaterial = this.depth),
        (s.onBeforeShadow = () => {
          s.count += this.shadowOnly;
        }),
        (s.onAfterShadow = () => {
          s.count -= this.shadowOnly;
        })),
      (this.shadowOnly = 0),
      (s.matrixAutoUpdate = !1),
      (s.count = 0),
      (s.visible = !1),
      (this.mesh = s),
      this.parent.add(s));
  }
  release() {
    (this.mesh && (this.parent.remove(this.mesh), this.mesh.dispose(), (this.mesh = null)), (this.cap = 0));
  }
  dispose() {
    (this.release(), this.material.dispose(), this.depth && this.depth.dispose());
  }
}
const D = new B(),
  y = new Z(),
  S = new j(),
  G = new j();
class lt {
  constructor(e) {
    ((this.scene = e),
      (this.group = new Y()),
      (this.group.name = 'crowd'),
      (this.group.matrixAutoUpdate = !1),
      e.add(this.group),
      (this.enabled = !0),
      (this.min = 2),
      (this.recs = new Map()),
      (this.rigs = new Map()),
      (this.frame = 0),
      (this.batched = 0),
      (this.keepers = []));
  }
  update(e, t) {
    var f;
    const s = ++this.frame,
      a = this.scene,
      o = this.recs;
    this.batched = 0;
    for (const r of C) {
      let c = this.enabled && r.visible && Q(r) && v.has(r.material);
      if (c) {
        let l = r;
        for (let w = r.parent; w; w = w.parent) {
          if (!w.visible) {
            c = !1;
            break;
          }
          l = w;
        }
        c = c && l === a;
      }
      if (!c) {
        r.layers.mask === 0 && (r.layers.mask = 1);
        continue;
      }
      const p =
        (r.geometry.id * 65536 + r.material.id) * 4 + (r.castShadow ? 1 : 0) + (r.receiveShadow ? 2 : 0);
      let d = o.get(p);
      (d ||
        ((d = {
          list: [],
          stamp: 0,
          batch: null,
          geometry: r.geometry,
          material: r.material,
          cast: r.castShadow,
          receive: r.receiveShadow,
        }),
        o.set(p, d)),
        d.stamp !== s && ((d.list.length = 0), (d.stamp = s)),
        d.list.push(r));
    }
    S.setFromProjectionMatrix(D.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse));
    const m = t && t.castShadow && t.shadow && t.shadow.map ? t.shadow.camera : null;
    m && G.setFromProjectionMatrix(D.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse));
    for (const [r, c] of o) {
      c.stamp !== s && (c.list.length = 0);
      const p = c.list,
        d = p.length;
      if (d < this.min) {
        for (let n = 0; n < d; n++) p[n].layers.mask === 0 && (p[n].layers.mask = 1);
        p.length = 0;
        const u = c.batch;
        u
          ? (u.mesh && ((u.mesh.count = 0), (u.mesh.visible = !1)),
            ++u.idle > 1800 && (u.dispose(), o.delete(r)))
          : d || o.delete(r);
        continue;
      }
      let l = c.batch;
      if (!l) {
        const u = p[0].userData.crowdRig || c.geometry;
        let n = this.rigs.get(u);
        (n || ((n = new W(p[0].skeleton.bones.length)), this.rigs.set(u, n)),
          (l = c.batch = new _(this.group, c.geometry, c.material, n, c.cast, c.receive)));
      }
      ((l.idle = 0), l.ensure(d));
      const w = l.mesh.instanceMatrix.array,
        A = l.rowAttr.array,
        L = l.rig;
      let g = 0,
        b = d;
      for (let u = 0; u < d; u++) {
        const n = p[u];
        n.layers.mask = 0;
        const h = n.skeleton,
          I = h.crowdFrame !== s || h.crowdOwner !== this || h.crowdParent !== n.parent;
        I &&
          (n.parent.updateWorldMatrix(!0, !1),
          (h.crowdFrame = s),
          (h.crowdOwner = this),
          (h.crowdParent = n.parent));
        const k = n.parent.matrixWorld,
          x = n.boundingSphere || n.geometry.boundingSphere;
        (I || !(h.crowdBound === x || (x && (f = h.crowdBound) != null && f.equals(x)))) &&
          ((h.crowdBound = x),
          (h.inView = !0),
          (h.inLight = !1),
          x &&
            (y.copy(x).applyMatrix4(k),
            (h.inView = S.intersectsSphere(y)),
            h.inView && h.skinInView && (h.update(), (h.inView = h.skinInView(S, k, y))),
            !h.inView && m && ((y.radius += 2), (h.inLight = G.intersectsSphere(y)))));
        const F = h.inView;
        if (!F && !(c.cast && h.inLight)) continue;
        const R = L.rowOf(n.skeleton, s);
        if (R < 0) {
          n.layers.mask = 1;
          continue;
        }
        const O = F ? g++ : --b;
        (w.set(k.elements, O * 16), (A[O] = R));
      }
      if (
        ((l.shadowOnly = d - b),
        b > g && b < d && (w.copyWithin(g * 16, b * 16, d * 16), A.copyWithin(g, b, d)),
        (l.mesh.count = g),
        (l.mesh.visible = g + l.shadowOnly > 0),
        l.mesh.visible)
      ) {
        const u = g + l.shadowOnly;
        for (const n of [l.mesh.instanceMatrix, l.rowAttr])
          (n.clearUpdateRanges(), n.addUpdateRange(0, u * n.itemSize), (n.needsUpdate = !0));
        this.batched += u;
      }
    }
    for (const r of this.rigs.values()) r.flush();
  }
  warmup(e) {
    const t = new T(),
      s = (o, m) => new P(new Float32Array(3 * o).fill(m), o);
    (t.setAttribute('position', s(3, 0)),
      t.setAttribute('normal', s(3, 0)),
      t.setAttribute('color', s(3, 1)),
      t.setAttribute('olOff', s(3, 0)),
      t.setAttribute('skinWeight', s(4, 0)),
      t.setAttribute('skinIndex', new P(new Uint16Array(12), 4)),
      t.setIndex([0, 1, 2]));
    const a = new W(1);
    (a.grow(1), new B().toArray(a.data, 0));
    for (const o of a.ring) o.needsUpdate = !0;
    for (const o of v) {
      const m = !!o.isMeshToonMaterial,
        f = new _(this.group, t, o, a, m, m);
      (f.ensure(1),
        f.mesh.setMatrixAt(0, new B().makeTranslation(0, -300, 0)),
        (f.mesh.count = 1),
        this.keepers.push(f));
    }
    e.addKeeper((o) => {
      for (const m of this.keepers) m.mesh.visible = o;
    });
  }
  setEnabled(e) {
    if (((this.enabled = !!e), !e)) for (const t of C) t.layers.mask === 0 && (t.layers.mask = 1);
  }
}
export { lt as C, C as a, at as b, ot as c, Q as i, E as j, $ as p, dt as r, ht as s, ct as t };
