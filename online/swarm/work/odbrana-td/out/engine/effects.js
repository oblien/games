// Projectiles, hit effects, damage numbers.
// From the original 3D client of "Odbrana" (MIT, (c) 2026 Stevan Bogosavljevic). Names are minified, docs/PLAN.md section "View" has the dictionary.
import { $t, Bt, De, N, Se, cn, ee, ie, me, ta } from './core.js';
import { Fr, Jr, Qn, Yi, eu, gs } from './camera.js';
import { Lp, Wd } from './units.js';
import { au, bp, ca, gp } from './towers.js';
function ZT(i, e, t) {
  let { v: n } = i,
    r = e.kind,
    s = N(e.time / e.duration),
    a = e.enemy ?? e.to,
    o = e.source ? gp(i, e.source, a) : i.at(e.from, 235),
    d = i.at(a, r === 'tower' ? 21 : 3),
    l = r === 'keep' ? 98 : r === 'tower' ? 8 : 55,
    c = (u) => [Bt(o[0], d[0], u), Bt(o[1], d[1], u) + 4 * u * (1 - u) * l, Bt(o[2], d[2], u)],
    h = c(s);
  if (r === 'tower')
    (n.put('tracer', ta(c(s - 0.116), h), (u) => u.cone(0, -0.5, 0, 0.1, 1, 1.32, 16772260, cn)),
      n.sparks.add(...h, 6, 6, 16766604, 1.3));
  else {
    let u = r === 'slide';
    if (
      (n.put(r + 'projectile', De(...h, s * 5, s * 3), (f) => {
        u ? f.oval(0, 0, 0, 12, 11, 9, 10256736, ee, 7) : f.round(0, 0, 0, 5.5, 5.5, 5.5, 3682084, me);
      }),
      !t)
    )
      for (let f = 0; f < 7; f++) {
        let m = s - f * 0.018;
        if (m < 0) break;
        n.dust.add(...c(m), 5 + f * 0.73, 5 + f * 0.75, u ? 11834481 : 14998472, (7 - f) * 0.081);
      }
    n.sparks.add(...c(s - 0.018), 10, 10, 16751154, u ? 0.32 : 0.87);
  }
}
function GT(i, e, t, n, r, s) {
  let a = i.c,
    o = (e > 0 ? '+' : '−') + Math.abs(e);
  ((a.lineJoin = 'round'),
    (a.lineWidth = 3.42),
    (a.strokeStyle = Jr),
    (a.fillStyle = s ? gs : e > 0 ? Qn : '#fff4ce'),
    (a.font = '800 ' + N(16 * r, 12, 26) + 'px Source, sans-serif'),
    (a.textAlign = 'center'),
    a.strokeText(o, t, n),
    a.fillText(o, t, n));
}
function y4(i, e, t, n, r) {
  let s = i.v,
    a = e.c;
  for (let o of t.shots) ZT(i, o, r);
  for (let o of n) {
    let d = o.kind,
      l = N((t.time - o.start) / o.life),
      c = 1 - l,
      h = 1 - c * c,
      [u, f, m] = i.at(o);
    if (s.visible(u, f, m, 178)) {
      if (
        (a.save(),
        (a.globalAlpha = 1 - l * l),
        o.unit && o.unit.hp <= 0 && !r && l < 0.65 && Wd(i, e, t, o.unit, r, 0.03 + l / 0.65),
        d === 'ring' || d === 'order' || d === 'revive' || d === 'boom')
      ) {
        let b = o.value > 4 ? o.value : 39,
          g = d === 'ring' ? Fr : d === 'revive' ? '#88ffaf' : Qn;
        (i.circle(e, o, b * (r ? 1 : h), g, 1.81, g + '21'),
          d === 'ring' && b * h > 20 && !r && i.circle(e, o, b * h - 20, Fr, 1.2));
      }
      if (d === 'boom' || d === 'hit' || d === 'swing' || d === 'hurt') {
        let b = d === 'boom',
          g = f + (b ? 6 : 19),
          p = b ? N(o.value * 0.72, 34, 83) : 19;
        if ((b && s.lamp(u, g, m, 1.99 * p * c), s.sparks.add(u, g, m, p, p, 16758084, 0.94 * c), !r))
          for (let L = 0; L < (b ? 19 : 6); L++) {
            let M = 2.4 * L + o.start,
              v = (0.51 + 0.16 * (L % 4)) * p * h,
              A = u + Math.sin(M) * v,
              P = m + Math.cos(M) * v,
              E = g + 5 * l * c * p * (0.41 + 0.16 * (L % 5)) - (b ? 0 : l * 17);
            b && L % 2 === 1
              ? (s.dust.add(A, E, P, 12 + 22 * l, 9 + 21 * l, 8939854, c * 0.79),
                s.put('cut', De(A, E, P, l * 7, M, 0, c), (_) =>
                  _.oval(0, 0, 0, 3, 4, 2, 6112305, ee, 6),
                ))
              : s.sparks.add(A, E, P, b ? 4 : 2, b ? 6 : 3, 16760944, c * 2.1);
          }
      }
      if (d === 'build' || d === 'upgrade' || d === 'sell' || d === 'fall' || d === 'alert') {
        if (!r && (d === 'build' || d === 'upgrade'))
          for (let g = 0; g < 11; g++) {
            let p = 2.4 * g + o.start,
              L = u + Math.sin(p) * 34,
              M = m + Math.cos(p) * 34;
            (s.dust.add(L, f + 16 * l, M, 21 + 9 * l, 16 + 20 * l, 13876628, c * 0.73),
              s.sparks.add(L, f + 4 * l * c * (38 + g * 6), M, 3, 5, 16760650, c * 1.28));
          }
        let b = i.screen(o, (d === 'alert' || d === 'fall' ? 44 : 88) + (r ? 0 : h * 42));
        GT(e, o.value, b.x, b.y, i.u, d === 'alert');
      }
      a.restore();
    }
  }
  for (let o of t.bursts) {
    let { kind: d, from: l, to: c } = o,
      h = N((t.time - o.t) / o.life),
      [u, f, m] = i.at({ x: Bt(l.x, c.x, h), y: Bt(l.y, c.y, h) });
    if (d === 'falcon')
      ca(
        s,
        u,
        f + 24 + 67 * (1 - h) + 47 * Math.sin(h * Math.PI),
        m,
        i.direction(c.x - l.x, c.y - l.y),
        1.03,
        !1,
      );
    else if (d === 'coin')
      (s.put('gold', De(u, f + 72 + 23 * h, m, h * 7, Math.PI / 2), (b) =>
        b.cone(0, -1, 0, 7, 2, 7, 16761686, Se, 12),
      ),
        s.sparks.add(u, f + 74 + 23 * h, m, 18, 18, 16756275, 0.7));
    else if (d === 'heal') {
      let b = i.screen(c, 56 + (r ? 0 : 25 * h));
      (a.save(), (a.globalAlpha = 1 - h * h), a.translate(b.x, b.y));
      let g = N(i.u, 0.66, 1.54);
      (a.scale(g, g), Yi(a, 'M-7 -2H-2V-7H2V-2H7V2H2V7H-2V2H-7Z', '#75ffbc', Jr, 1.6), a.restore());
    } else {
      let b = d === 'aura' ? 16358690 : 7923967;
      s.sparks.add(u, f + 19, m, 38 + 38 * h, 38 + 38 * h, b, 0.6 * (1 - h));
    }
  }
  t.flash > 0 && !r && (s.hurt = N(t.flash));
}
var E4 = ie(() => {
  'use strict';
  eu();
  $t();
  Lp();
  bp();
  au();
});
export { E4, GT, ZT, y4 };
