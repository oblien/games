// All edges retain the full set of 49 points. Stitched triangles on the
// outer row meet neighbouring terrain tiles at any resolution, including
// the river banks. Geometry and painted heights at the joins never change.
const cells = 48,
  width = cells + 1;
export function terrainIndices(step) {
  const values = [];
  for (let z = 0; z < cells; z += step)
    for (let x = 0; x < cells; x += step) {
      const a = z * width + x,
        b = a + step * width,
        c = b + step,
        d = a + step;
      const west = x === 0,
        east = x === cells - step,
        north = z === 0,
        south = z === cells - step;
      if (step === 1 || !(west || east || north || south)) {
        values.push(a, b, d, b, c, d);
        continue;
      }
      const mid = (a + c) / 2;
      const edge = (start, unit, full) => {
        for (let j = 0; j < step; j += full ? 1 : step) {
          const i = start + j * unit;
          values.push(mid, i, i + (full ? 1 : step) * unit);
        }
      };
      edge(a, width, west);
      edge(b, 1, south);
      edge(c, -width, east);
      edge(d, -1, north);
    }
  return new Uint16Array(values);
}
