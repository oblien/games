// Angles and distances for the rules of the battle.
//
// In a battle with friends every device works out the same battle by itself, and only the
// orders travel. One digit of difference would slowly grow into another battle. + - * /
// and Math.sqrt give the same digits everywhere, but Math.sin, Math.cos, Math.atan2 and
// Math.hypot may differ between browsers. So the rules use these instead. They are as
// exact as the ones of the browser (the numbers below come from the fdlibm library).

const QUARTER = 1.5707963267948966, // a quarter turn
  REST = 6.123233995736766e-17; // what the number above misses

// Good between -1/8 and 1/8 of a turn.
function smallSin(x) {
  const z = x * x;
  return (
    x +
    x * z *
      (-1.66666666666666324348e-1 +
        z * (8.33333333332248946124e-3 +
          z * (-1.98412698298579493134e-4 +
            z * (2.75573137070700676789e-6 + z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10)))))
  );
}
function smallCos(x) {
  const z = x * x;
  return (
    1 - z / 2 +
    z * z *
      (4.16666666666666019037e-2 +
        z * (-1.38888888888741095749e-3 +
          z * (2.48015872894767294178e-5 +
            z * (-2.75573143513906633035e-7 + z * (2.08757232129817482790e-9 - z * 1.13596475577881948265e-11)))))
  );
}

// `x` turned back by `n` quarter turns, and then the sine or cosine of the rest.
function wave(x, shift) {
  const n = Math.round(x / QUARTER),
    y = x - n * QUARTER - n * REST;
  switch ((n + shift) & 3) {
    case 0:
      return smallSin(y);
    case 1:
      return smallCos(y);
    case 2:
      return -smallSin(y);
    default:
      return -smallCos(y);
  }
}
export const sin = (x) => wave(x, 0);
export const cos = (x) => wave(x, 1);

const HIGH = [0.4636476090008061, 0.7853981633974483, 0.982793723247329, 1.5707963267948966],
  LOW = [2.2698777452961687e-17, 3.061616997868383e-17, 1.3903311031230998e-17, 6.123233995736766e-17],
  A = [
    3.33333333333329318027e-1, -1.99999999998764832476e-1, 1.42857142725034663711e-1, -1.11111104054623557880e-1,
    9.09088713343650656196e-2, -7.69187620504482999495e-2, 6.66107313738753120669e-2, -5.83357013379057348645e-2,
    4.97687799461593236017e-2, -3.65315727442169155270e-2, 1.62858201153657823623e-2,
  ];
// For 0 and above.
function atan(x) {
  let k = -1;
  if (x >= 2.4375) ((k = 3), (x = -1 / x));
  else if (x >= 1.1875) ((k = 2), (x = (x - 1.5) / (1 + 1.5 * x)));
  else if (x >= 0.6875) ((k = 1), (x = (x - 1) / (x + 1)));
  else if (x >= 0.4375) ((k = 0), (x = (2 * x - 1) / (2 + x)));
  const z = x * x,
    w = z * z,
    s =
      z * (A[0] + w * (A[2] + w * (A[4] + w * (A[6] + w * (A[8] + w * A[10]))))) +
      w * (A[1] + w * (A[3] + w * (A[5] + w * (A[7] + w * A[9]))));
  return k < 0 ? x - x * s : HIGH[k] - (x * s - LOW[k] - x);
}
// The direction of a point, like Math.atan2. The point 0, 0 gives 0.
export function atan2(y, x) {
  if (!x && !y) return 0;
  if (!x) return y > 0 ? QUARTER : -QUARTER;
  const a = atan(Math.abs(y / x)),
    b = x > 0 ? a : Math.PI - a;
  return y < 0 ? -b : b;
}

export const hypot = (x, y) => Math.sqrt(x * x + y * y);
