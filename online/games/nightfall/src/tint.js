// Colors made from other colors.
const parts = (hex) =>
  [0, 1, 2].map((n) =>
    parseInt(hex.length === 4 ? hex[n + 1] + hex[n + 1] : hex.slice(1 + n * 2, 3 + n * 2), 16),
  );
export const mix = (a, b, f) => {
  const q = parts(b);
  return (
    '#' +
    parts(a)
      .map((v, i) =>
        Math.round(v + (q[i] - v) * f)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
// Light, middle and shadow of one color.
export const tri = (hex) => [mix(hex, '#ffffff', 0.42), hex, mix(hex, '#101a4a', 0.42)];
