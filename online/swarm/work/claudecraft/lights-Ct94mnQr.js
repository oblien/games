import {
  $r as e,
  B as t,
  L as n,
  Lt as r,
  Sn as i,
  Ut as a,
  Xn as o,
  ei as s,
  in as c,
  ln as l,
  rn as u,
  z as d,
} from './nodes-CZbcYd5U.js';
var f = Array.from({
    length: 12
  }, () => new s()),
  p = Array.from({
    length: 12
  }, () => new s()),
  m = Array.from({
    length: 12
  }, () => new s()),
  h = {
    view: c(f, `vec4`).setGroup(a),
    world: c(p, `vec4`).setGroup(a),
    color: c(m, `vec4`).setGroup(a),
    count: u(0, `int`).setGroup(a),
  },
  g = (e, t) => {
    let n = e.div(t.mul(t));
    return n.mul(n).oneMinus().max(0).pow2().div(e.add(0.35));
  },
  _ = class extends o {
    constructor() {
      (super(0xffffff, 1),
        (this.type = `FlashLights`),
        (this.isFlashLights = !0),
        (this.name = `blinklys`));
    }
  },
  v = class extends n {
    static get type() {
      return `FlashLightsNode`;
    }
    setup(e) {
      let {
        lightingModel: n,
        reflectedLight: i
      } = e.context,
        a = e.context.positionView || r,
        o = l(0).toVar(),
        s = l(0).toVar();
      (t({
          start: 0,
          end: h.count,
          type: `int`,
          condition: `<`
        }, ({
          i: t
        }) => {
          let r = h.view.element(t).toConst(),
            i = r.xyz.sub(a).toConst(),
            c = i.dot(i).toConst();
          d(c.lessThan(r.w.mul(r.w)), () => {
            n.direct({
                lightDirection: i.div(c.sqrt().max(0.001)).toVar(),
                lightColor: h.color.element(t).xyz.mul(g(c, r.w)).toVar(),
                lightNode: {
                  light: {},
                  shadowNode: null
                },
                reflectedLight: {
                  directDiffuse: o,
                  directSpecular: s
                },
              },
              e,
            );
          });
        }),
        i.directDiffuse.addAssign(o),
        i.directSpecular.addAssign(s));
    }
  },
  y = new e(),
  b = class {
    constructor() {
      ((this.position = new e()), (this.color = new i()), this.free());
    }
    free() {
      ((this.active = !1),
        (this.intensity = 0),
        (this.radius = 1),
        (this.t = 0),
        (this.dur = 0),
        (this.fade = -1),
        (this.level = 1),
        (this.gen = (this.gen ?? 0) + 1));
    }
    get now() {
      return this.intensity * this.level;
    }
  },
  x = class {
    constructor() {
      this.all = Array.from({
        length: 12
      }, () => new b());
    }
    _take(e) {
      let t = null;
      for (let e of this.all) {
        if (!e.active) {
          t = e;
          break;
        }
        (!t || e.now * e.radius < t.now * t.radius) && (t = e);
      }
      return t.active && t.now * t.radius > e ? null : (t.free(), (t.active = !0), t);
    }
    flash(e, t, n = 20, r = 6, i = 0.3) {
      let a = this._take(n * r);
      a &&
        (a.position.copy(e),
          a.color.set(t),
          (a.intensity = n),
          (a.radius = r),
          (a.dur = Math.max(i, 0.03)),
          (a.level = 0.6));
    }
    light({
      color: e = 0xffffff,
      intensity: t = 20,
      radius: n = 6,
      position: r
    } = {}) {
      let i = this._take(1 / 0) ?? new b(),
        a = i.gen;
      ((i.active = !0), i.color.set(e), (i.intensity = t), (i.radius = n), r && i.position.copy(r));
      let o = () => i.gen === a;
      return {
        position: i.position,
        color: i.color,
        get intensity() {
          return i.intensity;
        },
        set intensity(e) {
          o() && (i.intensity = e);
        },
        get radius() {
          return i.radius;
        },
        set radius(e) {
          o() && (i.radius = e);
        },
        release(e = 0.15) {
          o() && ((i.dur = Math.max(e, 0.001)), (i.t = 0), (i.fade = i.level));
        },
      };
    }
    update(e, t) {
      let n = 0;
      for (let r of this.all) {
        if (!r.active) continue;
        if (r.dur > 0) {
          r.t += e;
          let t = r.t / r.dur;
          if (t >= 1) {
            r.free();
            continue;
          }
          r.level =
            r.fade >= 0 ? r.fade * (1 - t) * (1 - t) : Math.min(1, 0.6 + t * 8) * (1 - t) * (1 - t);
        }
        let i = n++,
          a = r.intensity * r.level;
        (p[i].set(r.position.x, r.position.y, r.position.z, r.radius),
          y.copy(r.position).applyMatrix4(t.matrixWorldInverse),
          f[i].set(y.x, y.y, y.z, r.radius),
          m[i].set(r.color.r * a, r.color.g * a, r.color.b * a, 0));
      }
      ((h.count.value = n), (this.active = n));
    }
  };
export {
  x as i, _ as n, v as r, h as t
};