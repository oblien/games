import './stub.mjs';
const base = '/home/games/online/games/odbrana-3d/src/';
const core = await import(base + 'view/engine/core.js'), cam = await import(base + 'view/engine/camera.js'), land = await import(base + 'view/engine/land.js'), fig = await import(base + 'view/engine/figures.js'), units = await import(base + 'view/engine/units.js'), tow = await import(base + 'view/engine/towers.js'), props = await import(base + 'view/engine/props.js');
for (const f of [core.El, core.Ut, fig.Jd, core.$t, cam.eu, cam.i4, land.M4, tow.bp, units.Lp]) f();
const eye = [0, Math.sin(0.62), Math.cos(0.62)];
const stat = (fn) => { const b = new core.Rd(), t = performance.now(); fn(b); const ms = performance.now() - t; const n = b.order.length / 3; let away = 0; const v = b.vertices;
  for (let i = 0; i < b.order.length; i += 3) { const [p, q, r] = [b.order[i] * 3, b.order[i + 1] * 3, b.order[i + 2] * 3]; const ax = v[q] - v[p], ay = v[q + 1] - v[p + 1], az = v[q + 2] - v[p + 2], bx = v[r] - v[p], by = v[r + 1] - v[p + 1], bz = v[r + 2] - v[p + 2]; const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1; let best = -9; for (const yaw of [-0.5, 0, 0.5]) for (const pit of [0.55, 0.73]) { const ex = Math.sin(-yaw) * Math.cos(pit), ey = Math.sin(pit), ez = Math.cos(yaw) * Math.cos(pit); best = Math.max(best, (nx * ex + ny * ey + nz * ez) / l); } if (best < -0.02) away++; }
  return [n, away, ms]; };
for (let v = 0; v < 8; v++) for (const [c, h] of [[1, -1], [2, -1], [3, 0], [3, 1]]) { const [n, a, ms] = stat((g) => tow.BT(g, v, c, h)); console.log('keep', v, c, h, 'tri', n, 'camera sees', n - a, 'ms', ms.toFixed(0)); }
console.log('base+', stat((g) => tow.fp(g, true)), 'pad', stat((g) => tow.fp(g)));
