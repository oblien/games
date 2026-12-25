// 2D canvas above the picture: rings on the ground, aim shapes, meters, prompts, weather.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { TAU } from '../kit/matter.js';
import { clamp } from '../kit/original.js';

export function icon(t, e, n, i, r = 2) {
  let a = new Path2D(e);
  ((t.fillStyle = n), t.fill(a), i && ((t.strokeStyle = i), (t.lineWidth = r), t.stroke(a)));
}

export const INK_GOLD = '#ffda72';
export const INK_BLUE = '#92f3ff';
export const INK_RED = '#ff6541';
export const INK_DARK = '#14121d';
export class Overlay {
c;
v;
constructor(e, n) {
  ((this.v = n), (this.c = e.getContext('2d')), this.resize());
}
resize() {
  let { v: e, c: n } = this,
    i = Math.min(devicePixelRatio || 1, 2, Math.sqrt(48e5 / (e.w * e.h)));
  ((n.canvas.width = Math.round(e.w * i)),
    (n.canvas.height = Math.round(e.h * i)),
    n.setTransform(i, 0, 0, i, 0, 0),
    (n.lineCap = 'round'),
    (n.lineJoin = 'round'));
}
reset() {
  this.c.clearRect(0, 0, this.v.w, this.v.h);
}
at(e, n = 0) {
  return this.v.xy(e.x, this.v.groundY(e.x, e.y) + n, e.y);
}
line(e, n, i, r) {
  let { c: a } = this;
  (a.beginPath(), a.moveTo(e.x, e.y), a.lineTo(n.x, n.y), this.stroke(i, r));
}
stroke(e, n) {
  ((this.c.strokeStyle = e), (this.c.lineWidth = n), this.c.stroke());
}
spot(e, n, i, r) {
  let a = this.c;
  (a.beginPath(), a.arc(e, n, i, 0, TAU), (a.fillStyle = r), a.fill());
}
ring(e, n, i, r, a, s = 1) {
  if (s <= 0) return;
  let o = this.c;
  (o.beginPath(), o.arc(e, n, i, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(s)), this.stroke(r, a));
}
circle(e, n, i, r, a = 1, s = '', o = -Math.PI / 2, l = 2) {
  if (a <= 0) return;
  let { c: d, v: c } = this,
    h = c.groundY(e.x, e.y);
  if (!c.visible(e.x, h, e.y, n + l + 4)) return;
  d.beginPath();
  let u = Math.max(6, Math.ceil(clamp(n, 26, 84) * a));
  for (let f = 0; f <= u; f++) {
    let g = o + (f / u) * TAU * a,
      b = e.x + n * Math.cos(g),
      p = e.y + n * Math.sin(g),
      m = c.xy(b, c.groundY(b, p) + l, p);
    d.lineTo(m.x, m.y);
  }
  (s && ((d.fillStyle = s), d.fill()), r && this.stroke(i, r));
}
aimed(e, n, i, r, a, s) {
  let { c: o, v: l } = this,
    d = this.at(e, 3);
  (o.beginPath(), o.moveTo(d.x, d.y));
  for (let c = 0; c <= 14; c++) {
    let h = a + (c / 14 - 0.5) * s,
      u = e.x + n * Math.cos(h),
      f = e.y + n * Math.sin(h),
      g = l.xy(u, l.groundY(u, f) + 3, f);
    o.lineTo(g.x, g.y);
  }
  (o.closePath(), (o.fillStyle = r), o.fill(), this.stroke(i, 1.7));
}
meter(e, n, i, r, a, s = 4) {
  let o = this.c;
  ((o.fillStyle = '#0e101bdd'),
    o.fillRect(e - i / 2 - 1.4, n - 1.4, i + 2.8, s + 2.8),
    (o.fillStyle = a),
    o.fillRect(e - i / 2, n, i * clamp(r), s),
    (o.fillStyle = '#ffffff50'),
    o.fillRect(e - i / 2, n, i * clamp(r), s * 0.24));
}
trail(e, n, i, r) {
  let { c: a } = this;
  a.beginPath();
  for (let s of e) {
    let o = this.at(s, n);
    a.lineTo(o.x, o.y);
  }
  this.stroke(i, r);
}
prompt(e, n, i, r, a = 0) {
  let { c: s } = this,
    { x: o, y: l } = this.at(e, n);
  (s.save(),
    s.translate(o, l - a),
    (s.shadowColor = '#160e14c9'),
    (s.shadowBlur = 6),
    (s.shadowOffsetY = 2),
    icon(s, 'M0 -16Q14 -16 14 -3Q14 6 0 19Q-14 6 -14 -3Q-14 -16 0 -16Z', '#201f2c', i, 1.54),
    (s.shadowColor = 'transparent'),
    s.translate(0, -2),
    r(s),
    s.restore());
}
weather(e, n, i = !1) {
  let {
      c: r,
      v: { w: a, h: s },
    } = this,
    o = e === 'rain',
    l = e === 'snow',
    d = e === 'wind';
  if (!o && !l && !d && !(e === 'mist')) return;
  let h = i ? 0 : n,
    u = clamp((a * s) / 1e6, 0.31, 1.83),
    f = Math.floor((o ? 490 : l ? 246 : d ? 51 : 22) * u);
  r.beginPath();
  for (let g = 0; g < f; g++) {
    let b = 0.5 + ((g * 0.1617) % 1),
      p =
        ((g * 331.8 + Math.sin(g * 743) * 99 + (o ? 227 : l ? 42 : d ? 120 : 18) * b * h + 140) %
          (a + 24)) -
        12,
      m = ((g * 193.131 + (o ? 872 : l ? 47 : d ? 16 : 6) * b * h + 58) % (s + 36)) - 18;
    o
      ? (r.moveTo(p, m), r.lineTo(p + 3.71 * b, m + 14.8 * b))
      : d
        ? (r.save(),
          r.translate(p, m + Math.sin(g + h * 3) * 16),
          r.rotate(g + h * 3),
          (r.fillStyle = g % 3 ? '#dfab49c4' : '#b862288c'),
          r.fillRect(-3 * b, -b, 5 * b, 2 * b),
          r.restore())
        : this.spot(
            p + 13 * Math.sin(g + h * 1.48),
            m,
            b * (l ? 2.14 : 1.14),
            l ? '#fffef5ae' : '#f3ce8b9d',
          );
  }
  o && this.stroke('#c2e9ff5e', 1.07);
}
}
