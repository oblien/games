// Mathematics with the same last digit in every browser.
// + - * / and Math.sqrt are exact by the standard. Math.sin and friends are not: Chrome, Safari and Firefox differ in the last bits,
// and two pages that simulate the same match would drift apart. Everything in src/sim uses these functions instead.
// The series are the classic public-domain ones of FDLIBM (Sun Microsystems, 1993), written with plain arithmetic.
const PIO2_HI = 1.57079632673412561417;
const PIO2_LO = 6.07710050650619224932e-11;
const TWO_OVER_PI = 0.6366197723675814;

function kernelSin(x) {
  const z = x * x;
  return x + z * x * (-1.66666666666666324348e-1 + z * (8.33333333332248946124e-3 + z * (-1.98412698298579493134e-4 + z * (2.75573137070700676789e-6 + z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10)))));
}
function kernelCos(x) {
  const z = x * x;
  return 1 - 0.5 * z + z * z * (4.16666666666666019037e-2 + z * (-1.38888888888741095749e-3 + z * (2.48015872894767294178e-5 + z * (-2.75573143513906633035e-7 + z * (2.08757232129817482790e-9 + z * -1.13596475577881948265e-11)))));
}
export function sin(x) {
  if (x > -0.785 && x < 0.785) return kernelSin(x);
  const n = Math.round(x * TWO_OVER_PI), y = x - n * PIO2_HI - n * PIO2_LO;
  switch (n & 3) {
    case 0: return kernelSin(y);
    case 1: return kernelCos(y);
    case 2: return -kernelSin(y);
    default: return -kernelCos(y);
  }
}
export function cos(x) {
  if (x > -0.785 && x < 0.785) return kernelCos(x);
  const n = Math.round(x * TWO_OVER_PI), y = x - n * PIO2_HI - n * PIO2_LO;
  switch (n & 3) {
    case 0: return kernelCos(y);
    case 1: return -kernelSin(y);
    case 2: return -kernelCos(y);
    default: return kernelSin(y);
  }
}

const ATAN = [4.63647609000806093515e-1, 7.85398163397448278999e-1, 9.82793723247329054082e-1, 1.57079632679489655800];
export function atan(v) {
  const neg = v < 0;
  let x = neg ? -v : v, id = -1;
  if (x > 1e19) return neg ? -ATAN[3] : ATAN[3];
  if (x >= 0.4375) {
    if (x < 1.1875) {
      if (x < 0.6875) { id = 0; x = (2 * x - 1) / (2 + x); } else { id = 1; x = (x - 1) / (x + 1); }
    } else if (x < 2.4375) { id = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { id = 3; x = -1 / x; }
  }
  const z = x * x, w = z * z;
  const s1 = z * (3.33333333333329318027e-1 + w * (1.42857142725034663711e-1 + w * (9.09088713343650656196e-2 + w * (6.66107313738753120669e-2 + w * (4.97687799461593236017e-2 + w * 1.62858201153657823623e-2)))));
  const s2 = w * (-1.99999999998764832476e-1 + w * (-1.11111104054623557880e-1 + w * (-7.69187620504482999495e-2 + w * (-5.83357013379057348645e-2 + w * -3.65315727442169155270e-2))));
  const r = id < 0 ? x - x * (s1 + s2) : ATAN[id] - (x * (s1 + s2) - x);
  return neg ? -r : r;
}
const PI = 3.14159265358979311600;
export function atan2(y, x) {
  if (x === 0) return y > 0 ? PI / 2 : y < 0 ? -PI / 2 : 0;
  if (x > 0) return atan(y / x);
  return y >= 0 ? atan(y / x) + PI : atan(y / x) - PI;
}

/** Exact powers of two through repeated multiplication: a table, filled with exact products. */
const POW2 = new Float64Array(2200);
{ let up = 1, dn = 1; POW2[1100] = 1; for (let i = 1; i < 1024; i++) { up *= 2; dn /= 2; POW2[1100 + i] = up; POW2[1100 - i] = dn; } }
export function exp(x) {
  if (x > 700) x = 700; else if (x < -700) return 0;
  const k = Math.round(x * 1.44269504088896338700), hi = x - k * 6.93147180369123816490e-1, lo = k * 1.90821492927058770002e-10, r = hi - lo, t = r * r;
  const c = r - t * (1.66666666666666019037e-1 + t * (-2.77777777770155933842e-3 + t * (6.61375632143793436117e-5 + t * (-1.65339022054652515390e-6 + t * 4.13813679705723846039e-8))));
  return (1 - (lo - (r * c) / (2 - c) - hi)) * POW2[1100 + k];
}
const bits = new DataView(new ArrayBuffer(8));
export function log(x) {
  if (!(x > 0)) return x === 0 ? -Infinity : NaN;
  bits.setFloat64(0, x);
  let hi = bits.getUint32(0), k = (hi >>> 20) - 1023;
  bits.setUint32(0, (hi & 0xfffff) | 0x3ff00000);
  let m = bits.getFloat64(0);
  if (m > 1.4142135623730951) { m /= 2; k++; }
  const f = m - 1, s = f / (2 + f), z = s * s, w = z * z;
  const t1 = w * (3.999999999940941908e-1 + w * (2.222219843214978396e-1 + w * 1.531383769920937332e-1)), t2 = z * (6.666666666666735130e-1 + w * (2.857142874366239149e-1 + w * (1.818357216161805012e-1 + w * 1.479819860511658591e-1)));
  const h = 0.5 * f * f;
  return k * 6.93147180369123816490e-1 - (h - (s * (h + t1 + t2) + k * 1.90821492927058770002e-10) - f);
}
/** a to the power b for a >= 0. Small whole powers are plain products. */
export function pow(a, b) {
  if (b === 2) return a * a;
  if (b === 3) return a * a * a;
  if (b === 0) return 1;
  if (b === 1) return a;
  return a <= 0 ? 0 : exp(b * log(a));
}
export function hypot(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
/** Everything the simulation uses, in the shape of Math. */
export const DMath = Object.freeze({
  sin, cos, atan, atan2, exp, log, pow, hypot, PI,
  sqrt: Math.sqrt, abs: Math.abs, min: Math.min, max: Math.max, floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, imul: Math.imul, trunc: Math.trunc,
});
