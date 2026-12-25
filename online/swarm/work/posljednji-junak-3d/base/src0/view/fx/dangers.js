// Falling rocks, bombs and bullets with their warnings.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { INK_BLUE, INK_GOLD, INK_RED } from './overlay.js';
import { GLOW, METAL, WOOD, mix, place } from '../kit/matter.js';
import { clamp, seeded } from '../kit/original.js';
import { boulder } from '../world/scenery.js';

export function drawDangers(t, e) {
  let { v: n } = t;
  for (let i of e.danger) {
    (t.circle(i, i.r, INK_RED, 2.58, 1, '#e52a183f'),
      t.circle(i, i.r - 5, '#ffefbc', 3.1, clamp(1 - i.life / 1.66)));
    let r = n.groundY(i.x, i.y);
    if (i.life < 0.67) {
      let a = r + 438 * (1 - (1 - i.life / 0.67) ** 2);
      (n.put('scree', place(i.x, a, i.y, i.x, tumble(i.life), 0), (s) => boulder(s, seeded(513), 22, 37, 25)),
        n.contact(i.x, r, i.y, i.r * 0.63, 0.76, 0.54));
    }
  }
  for (let i of e.powder) {
    let r = clamp((1.96 - i.left) * 1.43);
    (t.circle(i, 79, '#ff8f42', 2.77, 1, '#c7231166'),
      t.circle(i, 73, '#ffdf93', 3.45, clamp(1 - i.left / 1.96)));
    let a = mix(i.from.x, i.x, r),
      s = mix(i.from.y, i.y, r),
      o = n.groundY(a, s) + Math.sin(Math.PI * r) * 104 + (1 - r) * 34 + 8;
    (n.put('bomb', place(a, o, s, tumble(r)), (l) => {
      (l.oval(0, 0, 0, 8, 8, 8, 3157313, METAL),
        l.rod([0, 4, 0], [3, 13, 1], 1.44, 9722162, WOOD),
        l.cone(3, 12, 1, 2, 5, 0, 16748081, GLOW));
    }),
      n.contact(a, n.groundY(a, s), s, 12),
      n.sparks.add(a, o + 13, s, 17, 19, 16735517, 0.91));
  }
  for (let i of e.rounds) {
    let r = i.vx * 0.042,
      a = i.vy * 0.042,
      s = n.groundY(i.x, i.y) + 25,
      o = n.xy(i.x, s, i.y),
      l = n.xy(i.x - r, s, i.y - a);
    (t.line(o, l, i.caster ? '#613d1e86' : '#8a170bc3', 6),
      t.line(o, l, i.caster === 2 ? INK_BLUE : i.caster ? INK_GOLD : INK_RED, 3.33),
      n.sparks.add(i.x, s, i.y, 12, 12, i.caster ? 16759136 : 16732193, 0.85),
      t.spot(o.x, o.y, 2.86, '#fff8d3'));
  }
}

export const tumble = (t) => t * 9.73;
