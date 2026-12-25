// Short effects: dust, dash, thunder, hits, falling soldiers, rally rings.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { drawFalcon, sparkBurst } from '../actors/falcon.js';
import { drawFighter } from '../actors/fighter.js';
import { tumble } from './dangers.js';
import { INK_BLUE, INK_GOLD } from './overlay.js';
import { TAU, mix, place } from '../kit/matter.js';
import { BIG_SPARK, clamp, seeded } from '../kit/original.js';
import { drawFlame } from '../kit/props.js';
import { boulder } from '../world/scenery.js';

export function drawEffects(t, e, n) {
  let { v: i, c: r } = t;
  for (let a of e.flames) {
    let s = i.groundY(a.x, a.y);
    i.visible(a.x, s, a.y, 55) && drawFlame(i, a.x, s + 2, a.y, clamp(a.life * 2) * 0.82, 68);
  }
  i.hurt = Math.max(i.hurt, clamp((e.hit - 0.06) * (n ? 1.05 : 2.4)));
  for (let a of e.fx) {
    let s = a.x,
      o = a.y,
      l = i.groundY(s, o),
      d = clamp(a.ttl / a.span),
      c = 1 - d;
    if (!(!a.to && !i.visible(s, l, o, Math.max(93, a.size * 1.24))))
      switch (a.kind) {
        case 'cut':
          if (!n && a.span > 0.27 && c < 0.43)
            for (let h of [-1, 1]) {
              let u = a.angle + h * c * 3.4;
              i.sparks.add(
                s + Math.cos(u) * a.size * 0.77,
                l + 29 + c * 13,
                o + Math.sin(u) * a.size * 0.77,
                7,
                4.3,
                16764523,
                0.72 * (1 - c / 0.43),
              );
            }
          break;
        case 'dust':
          t.circle(a, a.size * c, '#ffc173ac', 3);
          for (let h = 0; h < (n ? 3 : 14); h++) {
            let u = TAU * h * 0.381,
              f = a.size * c * (0.52 + 0.48 * Math.abs(Math.sin(h * 11))),
              g = s + f * Math.cos(u),
              b = o + f * Math.sin(u),
              p = 12 + Math.sin(c * Math.PI) * 22;
            (i.dust.add(g, l + p, b, 12 + 18 * c, 14 + 24 * c, 11045998, 0.62 * d, -1.95),
              n ||
                i.put('debris', place(g, l + p, b, h, tumble(c), 0, 1.4 * d), (m) =>
                  boulder(m, seeded(428), 3, 3, 3, 8939593),
                ));
          }
          break;
        case 'dash': {
          let h = a.angle,
            u = Math.cos(h),
            f = Math.sin(h);
          if (!n)
            for (let g = -1; g <= 1; g++) {
              let b = s - f * g * 12,
                p = o + u * g * 12;
              (i.dust.add(b, l + 13, p, 14, 12, 11048299, 0.43 * d),
                t.line(
                  i.xy(b, l + 16, p),
                  i.xy(b - u * 27 * d, l + 33, p - f * 27 * d),
                  '#ffedbd84',
                  1.26,
                ));
            }
          break;
        }
        case 'thunder': {
          let h = a.to,
            u = t.at(a, 56),
            f = t.at(h, 31);
          (r.beginPath(), r.moveTo(u.x, u.y));
          for (let g = 1; g <= 7; g++)
            r.lineTo(
              mix(u.x, f.x, g / 7) + (g === 7 ? 0 : Math.sin(a.x + g * 11) * 13),
              mix(u.y, f.y, g / 7),
            );
          (t.stroke('#53b6ff77', 9 * d),
            t.stroke('#e2ffff', 3.41 * d),
            i.lamp(h.x, i.groundY(h.x, h.y) + 33, h.y, -125 * d, !1, 2));
          break;
        }
        case 'spark':
        case 'hit': {
          let h = l + (a.kind === 'spark' && a.size === BIG_SPARK ? 47 : 20);
          (n ||
            sparkBurst(
              i,
              s,
              h,
              o,
              c,
              a.angle,
              a.kind === 'hit' ? 16732200 : 16761414,
              a.kind === 'hit' ? 13 : 6,
            ),
            i.sparks.add(s, h, o, 20, 26, 16740658, d));
          break;
        }
        case 'falcon':
          a.to && drawFalcon(t, a, c);
          break;
        case 'fall':
          if (!n && c < 0.96) {
            let h = a.angle,
              u = 16 * (1 - (1 - c) ** 3);
            drawFighter(i, {
              x: s + Math.cos(h) * u,
              y: l - 31 * clamp((c - 0.68) / 0.28) ** 2,
              z: o + Math.sin(h) * u,
              yaw: -Math.PI / 2 - h,
              coat: a.type ?? 'line',
              size:
                a.type === 'chief' ? 1.39 : a.type === 'runner' ? 0.73 : a.type === 'guard' ? 1 : 0.84,
              pose: 'fallen',
              fall: c,
              stagger: 1 - c,
            });
          }
          (n || sparkBurst(i, s, l + 21, o, c, a.angle, 16749080, 7),
            i.dust.add(s, l + 10 + 12 * c, o, 24 + 13 * c, 16 + 12 * c, 8942184, 0.39 * d));
          break;
        case 'flare':
        case 'call': {
          ((r.globalAlpha = Math.sqrt(d)),
            t.circle(a, a.size * (1 - d * d), a.kind === 'call' ? INK_BLUE : INK_GOLD, d * 4.54 + 1),
            (r.globalAlpha = 1),
            i.sparks.add(s, l + 31, o, a.size * 0.74, a.size * 0.44, 16759366, d * 0.41),
            n || sparkBurst(i, s, l + 14, o, c, 0, 16767352, 18));
          break;
        }
        case 'heal': {
          let h = t.at(a, 45 + c * 48);
          ((r.globalAlpha = d),
            (r.fillStyle = '#9affbd'),
            r.fillRect(h.x - 7, h.y - 2, 14, 4),
            r.fillRect(h.x - 2, h.y - 7, 4, 14),
            (r.globalAlpha = 1),
            i.sparks.add(s, l + 38, o, 36, 46, 4255126, d * 0.53));
          break;
        }
      }
  }
}
