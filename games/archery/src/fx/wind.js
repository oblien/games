// OWNER: feel. Visible wind: faint air streaks drifting with the wind around the camera (one LineSegments draw).
// createWindStreaks(scene, THREE, { n }) -> { update(dt, cam, wx, wz, windMax), clear(), mesh }
//   wx, wz: wind in three.js x/z (m/s). Streak count and opacity scale with wind strength; no allocation per frame.
export function createWindStreaks(scene, THREE, o = {}) {
  const N = o.n || 44, R = o.radius || 16;
  const pos = new Float32Array(N * 2 * 3), col = new Float32Array(N * 2 * 4);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: true });
  const mesh = new THREE.LineSegments(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.name = 'wind';
  scene.add(mesh);
  const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), age = new Float32Array(N), life = new Float32Array(N), len = new Float32Array(N);
  let seeded = false;
  function spawn(i, c, wx, wz, spread) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * R;
    // bias spawns upwind so streaks cross the view
    const m = Math.hypot(wx, wz) || 1;
    px[i] = c.x + Math.cos(a) * r - (wx / m) * R * 0.4 * spread; pz[i] = c.z + Math.sin(a) * r - (wz / m) * R * 0.4 * spread;
    py[i] = 0.4 + Math.random() * 3.6; age[i] = spread ? Math.random() * 1.6 : 0; life[i] = 1.1 + Math.random() * 1.2; len[i] = 0.6 + Math.random() * 1.1;
  }
  function update(dt, cam, wx, wz, windMax = 6) {
    const m = Math.hypot(wx, wz), k = Math.min(1, m / windMax);
    if (!seeded) { for (let i = 0; i < N; i++) spawn(i, cam, wx, wz, 1); seeded = true; }
    const ux = m > 1e-3 ? wx / m : 1, uz = m > 1e-3 ? wz / m : 0, speed = 2 + m * 2.2;
    const live = Math.round(N * (0.25 + 0.75 * k));
    for (let i = 0; i < N; i++) {
      age[i] += dt;
      px[i] += ux * speed * dt; pz[i] += uz * speed * dt; py[i] += Math.sin(age[i] * 3 + i) * 0.15 * dt;
      if (age[i] >= life[i] || Math.abs(px[i] - cam.x) > R * 1.3 || Math.abs(pz[i] - cam.z) > R * 1.3) spawn(i, cam, wx, wz, 0);
      const t = age[i] / life[i], fade = Math.sin(Math.PI * Math.min(1, t)), a = i < live ? fade * (0.08 + 0.2 * k) : 0;
      const L = len[i] * (0.5 + k), o3 = i * 6, o4 = i * 8;
      pos[o3] = px[i]; pos[o3 + 1] = py[i]; pos[o3 + 2] = pz[i];
      pos[o3 + 3] = px[i] - ux * L; pos[o3 + 4] = py[i]; pos[o3 + 5] = pz[i] - uz * L;
      col[o4] = col[o4 + 1] = col[o4 + 2] = 1; col[o4 + 3] = a;
      col[o4 + 4] = col[o4 + 5] = col[o4 + 6] = 1; col[o4 + 7] = 0;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    mesh.visible = true;
  }
  function clear() { seeded = false; mesh.visible = false; }
  return { update, clear, mesh };
}
