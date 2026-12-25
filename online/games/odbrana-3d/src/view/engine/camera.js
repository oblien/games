// 2D ink overlay on top of the 3D picture, and the camera atlas (map <-> world <-> screen).
// From the original 3D client of "Odbrana" (MIT, (c) 2026 Stevan Bogosavljevic). Names are minified, docs/PLAN.md section "View" has the dictionary.
import { $t, Da, N, d0, fe, ie } from './core.js';
var Qn, Fr, gs, Jr, qh, tu;
function Yi(i, e, t, n, r = 2) {
  let s = new Path2D(e);
  ((i.fillStyle = t), i.fill(s), n && ((i.strokeStyle = n), (i.lineWidth = r), i.stroke(s)));
}
var eu = ie(() => {
    'use strict';
    $t();
    ((Qn = '#ffda72'), (Fr = '#92f3ff'), (gs = '#ff6541'), (Jr = '#14121d'));
    qh = class {
      c;
      v;
      constructor(e, t) {
        ((this.v = t), (this.c = e.getContext('2d')), this.resize());
      }
      resize() {
        let { v: e, c: t } = this,
          n = Math.min(devicePixelRatio || 1, 2, Math.sqrt(48e5 / (e.w * e.h)));
        ((t.canvas.width = Math.round(e.w * n)),
          (t.canvas.height = Math.round(e.h * n)),
          t.setTransform(n, 0, 0, n, 0, 0),
          (t.lineCap = 'round'),
          (t.lineJoin = 'round'));
      }
      reset() {
        this.c.clearRect(0, 0, this.v.w, this.v.h);
      }
      at(e, t = 0) {
        return this.v.xy(e.x, this.v.groundY(e.x, e.y) + t, e.y);
      }
      line(e, t, n, r) {
        let { c: s } = this;
        (s.beginPath(), s.moveTo(e.x, e.y), s.lineTo(t.x, t.y), this.stroke(n, r));
      }
      stroke(e, t) {
        ((this.c.strokeStyle = e), (this.c.lineWidth = t), this.c.stroke());
      }
      spot(e, t, n, r) {
        let s = this.c;
        (s.beginPath(), s.arc(e, t, n, 0, fe), (s.fillStyle = r), s.fill());
      }
      ring(e, t, n, r, s, a = 1) {
        if (a <= 0) return;
        let o = this.c;
        (o.beginPath(), o.arc(e, t, n, -Math.PI / 2, -Math.PI / 2 + fe * N(a)), this.stroke(r, s));
      }
      circle(e, t, n, r, s = 1, a = '', o = -Math.PI / 2, d = 2) {
        if (s <= 0) return;
        let { c: l, v: c } = this,
          h = c.groundY(e.x, e.y);
        if (!c.visible(e.x, h, e.y, t + d + 4)) return;
        l.beginPath();
        let u = Math.max(6, Math.ceil(N(t, 26, 84) * s));
        for (let f = 0; f <= u; f++) {
          let m = o + (f / u) * fe * s,
            b = e.x + t * Math.cos(m),
            g = e.y + t * Math.sin(m),
            p = c.xy(b, c.groundY(b, g) + d, g);
          l.lineTo(p.x, p.y);
        }
        (a && ((l.fillStyle = a), l.fill()), r && this.stroke(n, r));
      }
      aimed(e, t, n, r, s, a) {
        let { c: o, v: d } = this,
          l = this.at(e, 3);
        (o.beginPath(), o.moveTo(l.x, l.y));
        for (let c = 0; c <= 14; c++) {
          let h = s + (c / 14 - 0.5) * a,
            u = e.x + t * Math.cos(h),
            f = e.y + t * Math.sin(h),
            m = d.xy(u, d.groundY(u, f) + 3, f);
          o.lineTo(m.x, m.y);
        }
        (o.closePath(), (o.fillStyle = r), o.fill(), this.stroke(n, 1.7));
      }
      meter(e, t, n, r, s, a = 4) {
        let o = this.c;
        ((o.fillStyle = '#0e101bdd'),
          o.fillRect(e - n / 2 - 1.4, t - 1.4, n + 2.8, a + 2.8),
          (o.fillStyle = s),
          o.fillRect(e - n / 2, t, n * N(r), a),
          (o.fillStyle = '#ffffff50'),
          o.fillRect(e - n / 2, t, n * N(r), a * 0.24));
      }
      trail(e, t, n, r) {
        let { c: s } = this;
        s.beginPath();
        for (let a of e) {
          let o = this.at(a, t);
          s.lineTo(o.x, o.y);
        }
        this.stroke(n, r);
      }
      prompt(e, t, n, r, s = 0) {
        let { c: a } = this,
          { x: o, y: d } = this.at(e, t);
        (a.save(),
          a.translate(o, d - s),
          (a.shadowColor = '#160e14c9'),
          (a.shadowBlur = 6),
          (a.shadowOffsetY = 2),
          Yi(a, 'M0 -16Q14 -16 14 -3Q14 6 0 19Q-14 6 -14 -3Q-14 -16 0 -16Z', '#201f2c', n, 1.54),
          (a.shadowColor = 'transparent'),
          a.translate(0, -2),
          r(a),
          a.restore());
      }
      weather(e, t, n = !1) {
        let {
            c: r,
            v: { w: s, h: a },
          } = this,
          o = e === 'rain',
          d = e === 'snow',
          l = e === 'wind';
        if (!o && !d && !l && !(e === 'mist')) return;
        let h = n ? 0 : t,
          u = N((s * a) / 1e6, 0.31, 1.83),
          f = Math.floor((o ? 490 : d ? 246 : l ? 51 : 22) * u);
        r.beginPath();
        for (let m = 0; m < f; m++) {
          let b = 0.5 + ((m * 0.1617) % 1),
            g =
              ((m * 331.8 + Math.sin(m * 743) * 99 + (o ? 227 : d ? 42 : l ? 120 : 18) * b * h + 140) %
                (s + 24)) -
              12,
            p = ((m * 193.131 + (o ? 872 : d ? 47 : l ? 16 : 6) * b * h + 58) % (a + 36)) - 18;
          o
            ? (r.moveTo(g, p), r.lineTo(g + 3.71 * b, p + 14.8 * b))
            : l
              ? (r.save(),
                r.translate(g, p + Math.sin(m + h * 3) * 16),
                r.rotate(m + h * 3),
                (r.fillStyle = m % 3 ? '#dfab49c4' : '#b862288c'),
                r.fillRect(-3 * b, -b, 5 * b, 2 * b),
                r.restore())
              : this.spot(
                  g + 13 * Math.sin(m + h * 1.48),
                  p,
                  b * (d ? 2.14 : 1.14),
                  d ? '#fffef5ae' : '#f3ce8b9d',
                );
        }
        o && this.stroke('#c2e9ff5e', 1.07);
      }
    };
  });
var i4 = ie(() => {
    'use strict';
    d0();
    $t();
    tu = class extends Da {
      v;
      span;
      depth;
      logicalWidth;
      logicalHeight;
      stretch = 1.553;
      lens;
      size;
      center;
      view = [0, 0, 0];
      constructor(e, t, n, r) {
        (super(t, n, r), (this.v = e));
        let { width: s, height: a } = r.world ?? { width: 1e3, height: 600 };
        ((this.logicalWidth = s), (this.logicalHeight = a), (this.flip = !!r.flip));
        let o = (this.portrait = t / n < 0.936);
        ((this.span = o ? a : s), (this.depth = (o ? s : a) * this.stretch));
        let d = n < 540,
          l = d ? 39 : o ? 52 : Math.max(49, n * 0.082),
          c = d ? 49 : o ? 67 : Math.max(63, n * 0.108),
          u = (t * (1 - 2 * (o ? 0.032 : 0.047))) / this.span,
          f = Math.max(n * 0.51, n - l - c) / this.depth;
        ((this.lens = Math.asin(N(f / u, 0.526, 0.666))),
          (this.size = Math.min(u, f / Math.sin(this.lens))),
          (this.center = (l + n - c) * 0.5),
          this.frame(1, 0, 0));
      }
      frame(e, t, n) {
        ((this.u = this.sx = this.size * e),
          (this.sy = this.u * this.stretch * Math.sin(this.lens)),
          (this.view = [
            this.span * 0.5 + ((1 - e) * this.width * 0.5 - t) / this.u,
            4,
            this.depth * 0.5 +
              (this.height * 0.5 - this.center * e - n) / (Math.sin(this.lens) * this.u),
          ]));
      }
      start(e, t) {
        this.v.start(e, ...this.view, this.u, this.lens, t);
      }
      ground(e) {
        if (this.flip) e = { x: this.logicalWidth - e.x, y: this.logicalHeight - e.y };
        return { x: this.portrait ? e.y : e.x, y: this.stretch * (this.portrait ? e.x : e.y) };
      }
      game(e, t) {
        let p = this.portrait ? { x: t / this.stretch, y: e } : { x: e, y: t / this.stretch };
        return this.flip ? { x: this.logicalWidth - p.x, y: this.logicalHeight - p.y } : p;
      }
      at(e, t = 0) {
        let n = this.ground(e);
        return [n.x, this.v.groundY(n.x, n.y) + t, n.y];
      }
      screen(e, t = 0) {
        return this.v.xy(...this.at(e, t));
      }
      world(e) {
        let t = this.v.pick(e.x, e.y);
        return this.game(t.x, t.y);
      }
      direction(e, t) {
        if (this.flip) ((e = -e), (t = -t));
        return this.portrait ? Math.atan2(t, this.stretch * e) : Math.atan2(e, this.stretch * t);
      }
      circle(e, t, n, r, s = 2, a = '', o = !1, d = 1) {
        let l = e.c,
          c = Math.max(18, Math.round(N(n, 32, 115) * d));
        (l.save(), l.beginPath());
        for (let h = 0; h <= c; h++) {
          let u = -Math.PI / 2 + ((fe * h) / c) * d,
            f = this.screen({ x: t.x + n * Math.cos(u), y: t.y + n * Math.sin(u) }, 1.9);
          h ? l.lineTo(f.x, f.y) : l.moveTo(f.x, f.y);
        }
        (a && ((l.fillStyle = a), l.fill()),
          o && l.setLineDash([6, 6]),
          e.stroke(r, N(this.u, 0.8, 1.45) * s),
          l.restore());
      }
    };
  });
export { Fr, Jr, Qn, Yi, eu, gs, i4, qh, tu };
