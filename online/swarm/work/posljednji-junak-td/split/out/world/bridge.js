// Crni kuk: paved yard and big bridge, helpers for paving and moss.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { STONE, place, shadeColor } from '../kit/matter.js';
import { MAPS, clamp } from '../kit/original.js';

export function nearBridge(t, e) {
  let n = toBridge(t, e);
  return Math.abs(n.u + 7) < 360 && n.v > -145 && n.v < 313;
}

export function bridgeHeight(t, e, n) {
  let { u: i, v: r } = toBridge(t, e),
    a = (1 - softStep(Math.abs(i + 12) - 296, 204)) * (1 - softStep(-r - 115, 191)) * (1 - softStep(r - 293, 109)),
    o = 4.8 + clamp((68 - r) / 112) * 40.04;
  return n + (o - n) * a;
}

export const BRIDGE_YAW = -0.364;
export const BRIDGE_COS = Math.cos(BRIDGE_YAW);
export const BRIDGE_SIN = Math.sin(BRIDGE_YAW);
export const toBridge = (t, e) => ({ u: (t - 40) * BRIDGE_COS - (e - 252) * BRIDGE_SIN, v: (e - 252) * BRIDGE_COS + (t - 40) * BRIDGE_SIN });
export const fromBridge = (t, e) => [40 + BRIDGE_COS * t + BRIDGE_SIN * e, 0, 252 - BRIDGE_SIN * t + BRIDGE_COS * e];
export const softStep = (t, e) => {
  let n = clamp(t / e);
  return n * n * (3 - 2 * n);
};
export const SMITHY = { x: -179, y: 203, yaw: 0.49 };
export const bridgeParts = new Map();
export const BRIDGE_MAP = MAPS.findIndex((t) => t.place === 'Crni kuk');
export const isBridgeMap = (t) => BRIDGE_MAP >= 0 && t === BRIDGE_MAP;
// Which workshop piece stands on which collider is baked into src/data/maps.js. The order feeds the seeded random numbers, keep it.
const LATE = ['grindstone', 'mortar', 'workbench', 'masonry'];
for (const late of [false, true]) for (const rock of MAPS[BRIDGE_MAP].rocks) if (rock.bridge && LATE.includes(rock.bridge) === late) bridgeParts.set(rock, rock.bridge);

export function pave(t, e, n, i, r, a, s = 22, o = !0, l) {
  let d = Math.ceil(i / s),
    c = i / d;
  for (let h = 0; h < d; h++) {
    let u = (h + 0.5) * c - i / 2,
      f = -n / 2;
    for (; f < n / 2 - 1;) {
      let g = f + s * (0.82 + e() * 0.93);
      n / 2 - g < s * 0.68 && (g = n / 2);
      let b = g - f,
        p = f + b * 0.5;
      if (((f = g), l?.(p, u))) continue;
      let m = a(p, u) - e() * 0.54,
        M = (a(p + b * 0.43, u) - a(p - b * 0.43, u)) / (b * 0.86),
        x = (a(p, u + c * 0.41) - a(p, u - c * 0.41)) / (c * 0.82),
        v = Math.max((Math.abs(p) * 2) / n, (Math.abs(u) * 2) / i),
        T = o && e() < Math.max(0, v - 0.76) ** 1.71 * 1.33,
        A = shadeColor(r, 0.826 + e() * 0.267);
      t.at(place(p, m + (T ? -1.4 : 0), u, (e() - 0.5) * 0.017, -Math.atan(x), Math.atan(M)), () => {
        if (
          (t.block(0, -4.09, 0, b - 0.37, 8.13, c - 0.31, A, STONE, 0.54 + e() * 0.91), e() < 0.137 && o)
        ) {
          let _ = [e() * b * 0.61 - b * 0.31, 0.053, -c * 0.47],
            E = 5 + Math.floor(e() * 5),
            L = e() - 0.5;
          for (let y = 1; y <= E; y++) {
            let R = [
                clamp(_[0] + L * 2.5 + e() * 3.61 - 1.8, -b * 0.41, b * 0.41),
                0.045,
                -c * 0.47 + (c * 0.94 * y) / E,
              ],
              C = 0.18 + e() * 0.38;
            (t.face(
              _,
              R,
              [R[0] + C, R[1], R[2]],
              [_[0] + C, _[1], _[2]],
              shadeColor(A, 0.47 + e() * 0.22),
              STONE,
              [0, 1, 0],
            ),
              (_ = R));
          }
        }
        if (o && e() < 0.56) {
          let _ = 1 + Math.floor(4 * e());
          for (let E = 0; E < _; E++) {
            let L = (e() - 0.5) * b * 0.94,
              y = c * (0.37 + e() * 0.11),
              R = 0.24 + e() * 0.86;
            t.tri(
              [L - R, 0.11, y + R],
              [L + R, 0.11, y],
              [L + 0.21, 0.11, y - 0.91 * R],
              shadeColor(A, 0.51 + e() * 0.41),
              STONE,
              [0, 1, 0],
            );
          }
        }
      });
    }
  }
}

export function pebbles(t, e, n, i, r, a = 1) {
  for (let s = 0; s < n; s++) {
    let o = (0.61 + 3.61 * e() ** 3) * a,
      l = (e() - 0.5) * i,
      d = (e() - 0.5) * r;
    t.loft(
      l,
      d,
      [
        [-o * 0.21, o * 1.31, o],
        [o * 0.61, o * 0.83, o * 0.71, o * 0.42],
        [o, o * 0.47, o * 0.3],
      ],
      shadeColor(8812129, 0.57 + e() * 0.73),
      STONE,
      5,
      e() * 6.28,
      2,
    );
  }
}
