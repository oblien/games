import { F as h, g, h as d } from './three.module-DmVVhVvg.js';
import { a as p, t as m, r as x } from './crowd-CNJqra3Q.js';
function k() {
  const t = new Map();
  return {
    park(r, e) {
      const s = [];
      (e.group.traverse((i) => {
        p.delete(i) && s.push(i);
      }),
        t.set(r, { model: e, members: s }));
    },
    take(r) {
      const e = t.get(r);
      if (e) {
        t.delete(r);
        for (const s of e.members) p.add(s);
        return e.model;
      }
    },
    clear() {
      var r;
      for (const { model: e } of t.values()) (r = e.dispose) == null || r.call(e);
      t.clear();
    },
  };
}
function b(t, r) {
  if (t.bones.length !== r.bones.length) return !1;
  for (let e = 0; e < t.bones.length; e++)
    if (t.bones[e] !== r.bones[e] || !t.boneInverses[e].equals(r.boneInverses[e])) return !1;
  return !0;
}
function y(t, r = !0) {
  const e = [];
  if (
    (t.group.traverse((i) => {
      if (!i.isSkinnedMesh || !i.skeleton) return;
      const o = i.skeleton;
      for (const c of e) {
        if (c === o) return;
        if (b(c, o)) {
          i.skeleton = c;
          return;
        }
      }
      if ((e.push(o), !r)) return;
      const l = o.update;
      o.update = function () {
        (m(this), l.call(this));
      };
    }),
    !r)
  )
    return;
  const s = t.dispose;
  t.dispose = function () {
    for (const i of e) x(i);
    s.call(this);
  };
}
function S() {
  const t = new h(),
    r = new g(),
    e = new d(),
    s = [],
    i = [];
  return {
    beginDraw(o, l, c, f) {
      var a;
      if (!(!o.size && !(f != null && f.length))) {
        t.setFromProjectionMatrix(r.multiplyMatrices(l.projectionMatrix, l.matrixWorldInverse));
        for (const { model: u } of o.values()) {
          const n = u.group;
          !u.fixedCostume ||
            !n.visible ||
            (e.center.copy(n.position),
            (e.radius = Math.max(8, 4 * u.height) * Math.max(1, n.scale.x, n.scale.y, n.scale.z)),
            !(t.intersectsSphere(e) || (c != null && c.intersectsSphere(e))) &&
              (s.push(n, n.children), (n.children = i)));
        }
        if (f)
          for (const u of f) {
            if (!((a = u.def) != null && a.boss) || u.isHero) continue;
            const n = u.model.group;
            (e.center.copy(n.position),
              (e.radius =
                Math.max(12, 5 * (u.height || u.model.height || 0)) *
                Math.max(1, n.scale.x, n.scale.y, n.scale.z)),
              !(t.intersectsSphere(e) || (c != null && c.intersectsSphere(e))) &&
                (s.push(n, n.children), (n.children = i)));
          }
      }
    },
    endDraw() {
      for (let o = 0; o < s.length; o += 2) s[o].children = s[o + 1];
      s.length = 0;
    },
  };
}
export { k as o, S as r, y as s };
