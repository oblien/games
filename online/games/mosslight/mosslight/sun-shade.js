import * as T from 'three';

// Project island geometry along the light direction into a height texture.
// One byte stores the highest caster on that ray. A receiver looks itself
// up with the same shear, so shadows follow sloping ground, roofs and water.
// Static objects cost no second scene render or per-frame texture upload.
export const span = 128;
export const shearX = 0.56,
  shearZ = 0.72;
export function projectShadow(buffer, width, positions) {
  const scale = width / span,
    offset = (width - 1) * 0.5;
  for (let i = 0; i < positions.length; i += 9) {
    const ay = positions[i + 1],
      by = positions[i + 4],
      cy = positions[i + 7];
    if (Math.max(ay, by, cy) < -0.96) continue;
    const ax = (positions[i] + ay * shearX) * scale + offset;
    const az = (positions[i + 2] + ay * shearZ) * scale + offset;
    const bx = (positions[i + 3] + by * shearX) * scale + offset;
    const bz = (positions[i + 5] + by * shearZ) * scale + offset;
    const cx = (positions[i + 6] + cy * shearX) * scale + offset;
    const cz = (positions[i + 8] + cy * shearZ) * scale + offset;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
    const x1 = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
    const z0 = Math.max(0, Math.ceil(Math.min(az, bz, cz)));
    const z1 = Math.min(width - 1, Math.floor(Math.max(az, bz, cz)));
    if (x1 < x0 || z1 < z0) continue;
    const u = bx - ax,
      v = bz - az,
      m = cx - ax,
      n = cz - az;
    const det = u * n - v * m;
    if (Math.abs(det) < 0.001) continue;
    const du = n / det,
      dv = -v / det;
    for (let z = z0; z <= z1; z++) {
      let a = ((x0 - ax) * n - (z - az) * m) / det,
        b = ((z - az) * u - (x0 - ax) * v) / det;
      let j = z * width + x0;
      for (let x = x0; x <= x1; x++, j++, a += du, b += dv) {
        if (a < -0.00001 || b < -0.00001 || a + b > 1.00001) continue;
        const height = Math.round(10 * (1 + ay + a * (by - ay) + b * (cy - ay)));
        if (buffer[j] < height) buffer[j] = Math.min(255, height);
      }
    }
  }
}

export function islandShadows(trees, buildings, uniforms, width = 1280) {
  const base = new Uint8Array(width * width);
  const texture = new T.DataTexture(base.slice(), width, width, T.RedFormat);
  texture.minFilter = texture.magFilter = T.LinearFilter;
  uniforms.sunDepth.value = texture;
  const casters = [buildings, ...trees].filter(Boolean).map((m) => m.geometry.attributes.position);
  const versions = casters.map(() => -1);
  let last;
  return (extra) => {
    let changed = false;
    for (let i = 0; i < casters.length; i++) {
      if (versions[i] !== casters[i].version) {
        versions[i] = casters[i].version;
        changed = true;
      }
    }
    if (!changed && extra === last) return;
    if (changed) {
      base.fill(0);
      for (const attr of casters) projectShadow(base, width, attr.array);
    }
    last = extra;
    const heights = texture.image.data;
    heights.set(base);
    if (extra) projectShadow(heights, width, extra.geometry.attributes.position.array);
    texture.needsUpdate = true;
  };
}
