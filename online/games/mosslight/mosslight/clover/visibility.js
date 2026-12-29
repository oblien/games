import { DynamicDrawUsage, Frustum, Matrix4, Vector3 } from 'three';
import { delta } from './routes.js';

// Keep a single draw for each continuous grid. Only its triangle list
// changes. Sharing the original vertices and normals avoids seams between
// chunks and preserves the same surface in the foreground on every turn.
function partition(geometry) {
  const { widthSegments: w, heightSegments: h } = geometry.parameters;
  const index = geometry.index,
    points = geometry.attributes.position;
  const cells = [],
    span = Math.max(6, Math.ceil(w / 16));
  index.setUsage(DynamicDrawUsage);
  for (let z = 0; z < h; z += span)
    for (let x = 0; x < w; x += span) {
      const nx = Math.min(w - x, span),
        nz = Math.min(h - z, span);
      const items = new index.array.constructor(nx * nz * 6);
      let low = Infinity,
        high = -Infinity;
      for (let i = 0; i <= nz; i++) {
        const start = ((z + i) * w + x) * 6;
        if (i < nz) items.set(index.array.subarray(start, start + nx * 6), i * nx * 6);
        for (let j = 0; j <= nx; j++) {
          const y = points.getY((z + i) * (w + 1) + x + j);
          low = Math.min(low, y);
          high = Math.max(high, y);
        }
      }
      const a = z * (w + 1) + x,
        b = (z + nz) * (w + 1) + x + nx;
      const lo = new Vector3(points.getX(a), low, points.getZ(a));
      const hi = new Vector3(points.getX(b), high, points.getZ(b));
      const radius = lo.distanceTo(hi) * 0.5;
      cells.push({ items, centre: lo.lerp(hi, 0.5), radius, visible: null });
    }
  return (planes, eye) => {
    let changed = false;
    for (const c of cells) {
      const margin = c.radius + 4 + c.centre.distanceTo(eye) * 0.19;
      let show = true;
      for (const plane of planes)
        if (plane.distanceToPoint(c.centre) < -margin) {
          show = false;
          break;
        }
      if (show !== c.visible) {
        changed = true;
        c.visible = show;
      }
    }
    if (!changed) return;
    let total = 0;
    for (const c of cells)
      if (c.visible) {
        index.array.set(c.items, total);
        total += c.items.length;
      }
    geometry.setDrawRange(0, total);
    if (total) {
      index.clearUpdateRanges();
      index.addUpdateRange(0, total);
      index.needsUpdate = true;
    }
  };
}
export function terrainWindow(root) {
  const surfaces = root.children
    .filter((m) => m.geometry?.type === 'PlaneGeometry')
    .map((m) => partition(m.geometry));
  const frustum = new Frustum(),
    matrix = new Matrix4(),
    eye = new Vector3();
  const axis = new Vector3(),
    forward = new Vector3();
  let aspect = -1,
    fov = 0;
  return (camera) => {
    camera.getWorldDirection(forward);
    if (
      aspect === camera.aspect &&
      Math.abs(fov - camera.fov) < 3 &&
      eye.distanceToSquared(camera.position) < 9 &&
      axis.dot(forward) > 0.994
    )
      return;
    eye.copy(camera.position);
    axis.copy(forward);
    aspect = camera.aspect;
    fov = camera.fov;
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    for (const update of surfaces) update(frustum.planes, eye);
  };
}

// The little moulds are instanced across the entire island. Three normally
// culls their shared bounding sphere, which almost always touches the view.
// Retain a padded wedge including off-camera shadow casters, and only repack
// the visible subset after the camera leaves a generous guard band.
export function viewWindow(groups, tier) {
  const packed = groups
    .flatMap((root) => root.children)
    .filter((o) => o.isInstancedMesh && o.count > 12)
    .map((mesh) => {
      const transform = mesh.instanceMatrix,
        color = mesh.instanceColor;
      transform.setUsage(DynamicDrawUsage);
      color.setUsage(DynamicDrawUsage);
      const matrices = transform.array.slice(),
        colors = color.array.slice();
      const detail = /bud|blade|globe/.test(mesh.name);
      const distance = detail ? [47, 66, 95][tier] : [124, 152, 180][tier];
      return { mesh, matrices, colors, distance2: distance * distance };
    });
  let px = Infinity,
    pz = Infinity,
    angle = 0,
    ratio = 0;
  return (x, z, yaw, aspect) => {
    if (Math.abs(x - px) + Math.abs(z - pz) < 3 && Math.abs(delta(yaw, angle)) < 0.17 && ratio === aspect)
      return;
    px = x;
    pz = z;
    angle = yaw;
    ratio = aspect;
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      slope = Math.tan(Math.min(1.48, Math.atan(0.58 * aspect) + 0.25));
    const padding = tier > 0 ? 24 : 12;
    for (const { mesh, matrices, colors, distance2 } of packed) {
      const transform = mesh.instanceMatrix,
        color = mesh.instanceColor;
      const to = transform.array,
        tint = color.array;
      let count = 0;
      for (let j = 0, k = 0; j < matrices.length; j += 16, k += 3) {
        const dx = matrices[j + 12] - x,
          dz = matrices[j + 14] - z;
        const ahead = -dx * s - dz * c;
        if (
          ahead < -padding ||
          dx * dx + dz * dz > distance2 ||
          Math.abs(dx * c - dz * s) > Math.max(0, ahead) * slope + padding
        )
          continue;
        for (let l = 0; l < 16; l++) to[count * 16 + l] = matrices[j + l];
        for (let l = 0; l < 3; l++) tint[count * 3 + l] = colors[k + l];
        ++count;
      }
      mesh.count = count;
      mesh.visible = count > 0;
      if (count) {
        transform.clearUpdateRanges();
        transform.addUpdateRange(0, count * 16);
        transform.needsUpdate = true;
        color.clearUpdateRanges();
        color.addUpdateRange(0, count * 3);
        color.needsUpdate = true;
      }
    }
    return true;
  };
}
