// Makes a 3D model lighter by removing points that hardly change its shape.
// It only removes points and never moves them, so every lighter level can use the same list of points.
// Method: quadric error edge collapse (Garland and Heckbert). Texture seams stay closed.

export function simplify({ position, index }, targets, { maxEdge = Infinity, seamWeight = 1, evenness = 1e-4 } = {}) {
  // Points in the same place with a different texture position are one corner of the shape.
  const spot = new Uint32Array(position.length / 3), seen = new Map(), first = [];
  for (let i = 0; i < spot.length; i++) {
    const key = `${position[i * 3]},${position[i * 3 + 1]},${position[i * 3 + 2]}`;
    let s = seen.get(key);
    if (s === undefined) { s = first.length; seen.set(key, s); first.push(i); }
    spot[i] = s;
  }
  const spots = first.length, P = new Float64Array(spots * 3);
  first.forEach((v, s) => { for (let k = 0; k < 3; k++) P[s * 3 + k] = position[v * 3 + k]; });

  const corner = Uint32Array.from(index), vert = corner.map(v => spot[v]);
  const triangles = index.length / 3, alive = new Uint8Array(triangles), around = Array.from({ length: spots }, () => []);
  let count = 0;
  for (let t = 0; t < triangles; t++) {
    const a = vert[t * 3], b = vert[t * 3 + 1], c = vert[t * 3 + 2];
    if (a === b || b === c || a === c) continue;
    alive[t] = 1; count++; around[a].push(t); around[b].push(t); around[c].push(t);
  }

  // Each point remembers the flat surfaces around it. Moving away from them costs.
  const Q = new Float64Array(spots * 10);
  function addPlane(s, x, y, z, d, w) {
    const o = s * 10;
    Q[o] += w * x * x; Q[o + 1] += w * x * y; Q[o + 2] += w * x * z; Q[o + 3] += w * x * d; Q[o + 4] += w * y * y;
    Q[o + 5] += w * y * z; Q[o + 6] += w * y * d; Q[o + 7] += w * z * z; Q[o + 8] += w * z * d; Q[o + 9] += w * d * d;
  }
  const N = [0, 0, 0];
  function normal(a, b, c) {
    const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
    const ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
    N[0] = uy * vz - uz * vy; N[1] = uz * vx - ux * vz; N[2] = ux * vy - uy * vx;
    return Math.hypot(N[0], N[1], N[2]);
  }
  for (let t = 0; t < triangles; t++) {
    if (!alive[t]) continue;
    const v = [vert[t * 3], vert[t * 3 + 1], vert[t * 3 + 2]], length = normal(...v);
    if (length < 1e-14) continue;
    const x = N[0] / length, y = N[1] / length, z = N[2] / length;
    for (const s of v) addPlane(s, x, y, z, -(x * P[s * 3] + y * P[s * 3 + 1] + z * P[s * 3 + 2]), length / 6);
  }

  // The neighbours of one point, with the triangles on both sides of every edge.
  const near = [], sideA = [], sideB = [], sides = [];
  const cornerOf = (t, s) => vert[t * 3] === s ? corner[t * 3] : vert[t * 3 + 1] === s ? corner[t * 3 + 1] : corner[t * 3 + 2];
  function fan(u) {
    near.length = sideA.length = sideB.length = sides.length = 0;
    for (const t of around[u]) for (let k = 0; k < 3; k++) {
      const v = vert[t * 3 + k];
      if (v === u) continue;
      const j = near.indexOf(v);
      if (j < 0) { near.push(v); sideA.push(t); sideB.push(-1); sides.push(1); }
      else { sideB[j] = t; sides[j]++; }
    }
  }
  const isSeam = (u, j) => sides[j] !== 2 || cornerOf(sideA[j], u) !== cornerOf(sideB[j], u) || cornerOf(sideA[j], near[j]) !== cornerOf(sideB[j], near[j]);

  for (let u = 0; u < spots; u++) {
    fan(u);
    for (let j = 0; j < near.length; j++) {
      const v = near[j];
      if (!isSeam(u, j)) continue;
      const ex = P[v * 3] - P[u * 3], ey = P[v * 3 + 1] - P[u * 3 + 1], ez = P[v * 3 + 2] - P[u * 3 + 2], edge2 = ex * ex + ey * ey + ez * ez;
      for (const t of [sideA[j], sideB[j]]) {
        if (t < 0) continue;
        const length = normal(vert[t * 3], vert[t * 3 + 1], vert[t * 3 + 2]);
        if (length < 1e-14) continue;
        let x = ey * N[2] - ez * N[1], y = ez * N[0] - ex * N[2], z = ex * N[1] - ey * N[0];
        const l = Math.hypot(x, y, z); if (l < 1e-14) continue;
        x /= l; y /= l; z /= l;
        addPlane(u, x, y, z, -(x * P[u * 3] + y * P[u * 3 + 1] + z * P[u * 3 + 2]), edge2 * seamWeight * .5);
      }
    }
  }

  function costAt(u, v) {
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], a = u * 10, b = v * 10, q = i => Q[a + i] + Q[b + i];
    const error = q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9);
    const dx = x - P[u * 3], dy = y - P[u * 3 + 1], dz = z - P[u * 3 + 2], d2 = dx * dx + dy * dy + dz * dz;
    return Math.max(0, error) + evenness * d2 * d2;
  }
  // near/sideA/sideB must hold the fan of u.
  function allowed(u, j) {
    const v = near[j];
    let shared = 0; const counted = [];
    for (const t of around[v]) for (let k = 0; k < 3; k++) {
      const w = vert[t * 3 + k];
      if (w !== u && w !== v && !counted.includes(w) && near.includes(w)) { counted.push(w); shared++; }
    }
    if (shared !== sides[j]) return false;
    for (const t of around[u]) {
      const a = vert[t * 3], b = vert[t * 3 + 1], c = vert[t * 3 + 2];
      if (a === v || b === v || c === v) continue;
      const before = normal(a, b, c), x = N[0], y = N[1], z = N[2];
      const after = normal(a === u ? v : a, b === u ? v : b, c === u ? v : c);
      if (after < 1e-12 || x * N[0] + y * N[1] + z * N[2] < .3 * before * after) return false;
      for (const w of [a, b, c]) if (w !== u && Math.hypot(P[w * 3] - P[v * 3], P[w * 3 + 1] - P[v * 3 + 1], P[w * 3 + 2] - P[v * 3 + 2]) > maxEdge) return false;
    }
    return true;
  }

  // A sorted queue of the cheapest removals.
  let size = 0, capacity = 1 << 20;
  let cost = new Float64Array(capacity), from = new Int32Array(capacity), to = new Int32Array(capacity), stamp = new Int32Array(capacity);
  const version = new Int32Array(spots);
  function push(c, u, v) {
    if (size === capacity) {
      capacity *= 2; const grow = (A, old) => { const n = new A(capacity); n.set(old); return n; };
      cost = grow(Float64Array, cost); from = grow(Int32Array, from); to = grow(Int32Array, to); stamp = grow(Int32Array, stamp);
    }
    let i = size++;
    while (i) { const p = (i - 1) >> 1; if (cost[p] <= c) break; cost[i] = cost[p]; from[i] = from[p]; to[i] = to[p]; stamp[i] = stamp[p]; i = p; }
    cost[i] = c; from[i] = u; to[i] = v; stamp[i] = version[u];
  }
  function pop() {
    const top = [cost[0], from[0], to[0], stamp[0]]; size--;
    const c = cost[size], u = from[size], v = to[size], s = stamp[size]; let i = 0;
    while (true) {
      let k = i * 2 + 1; if (k >= size) break;
      if (k + 1 < size && cost[k + 1] < cost[k]) k++;
      if (cost[k] >= c) break;
      cost[i] = cost[k]; from[i] = from[k]; to[i] = to[k]; stamp[i] = stamp[k]; i = k;
    }
    cost[i] = c; from[i] = u; to[i] = v; stamp[i] = s; return top;
  }
  function consider(u) {
    if (!around[u].length) return;
    fan(u);
    let seams = 0; const seam = near.map((_, j) => { const s = isSeam(u, j); if (s) seams++; return s; });
    if (seams !== 0 && seams !== 2 || sides.some(n => n > 2)) return;
    let best = Infinity, target = -1;
    for (let j = 0; j < near.length; j++) {
      if (seams && !seam[j]) continue;
      const c = costAt(u, near[j]);
      if (c < best && allowed(u, j)) { best = c; target = near[j]; }
    }
    if (target >= 0) push(best, u, target);
  }
  for (let u = 0; u < spots; u++) consider(u);

  const levels = [];
  for (const target of targets) {
    while (count > target && size) {
      const [c, u, v, s] = pop();
      if (s !== version[u] || !around[u].length) continue;
      fan(u); const j = near.indexOf(v);
      if (j < 0 || !allowed(u, j)) { version[u]++; consider(u); continue; }
      const swap = new Map();
      for (const t of [sideA[j], sideB[j]]) if (t >= 0) swap.set(cornerOf(t, u), cornerOf(t, v));
      if (around[u].some(t => !swap.has(cornerOf(t, u)))) continue;
      for (const t of around[u]) {
        const o = t * 3, k = vert[o] === u ? o : vert[o + 1] === u ? o + 1 : o + 2;
        if (vert[o] === v || vert[o + 1] === v || vert[o + 2] === v) {
          alive[t] = 0; count--;
          for (let m = 0; m < 3; m++) { const w = vert[o + m]; if (w !== u) around[w] = around[w].filter(x => x !== t); }
        } else { corner[k] = swap.get(corner[k]); vert[k] = v; around[v].push(t); }
      }
      around[u] = [];
      for (let k = 0; k < 10; k++) Q[v * 10 + k] += Q[u * 10 + k];
      fan(v);
      for (const w of [v, ...near]) { version[w]++; }
      for (const w of [v, ...near.slice()]) consider(w);
    }
    const kept = [];
    for (let t = 0; t < triangles; t++) if (alive[t]) kept.push(corner[t * 3], corner[t * 3 + 1], corner[t * 3 + 2]);
    levels.push({ index: Uint32Array.from(kept), triangles: count });
  }
  return levels;
}

// Orders triangles so the graphics chip can reuse points it has just worked out (Forsyth).
export function orderForCache(index, vertices, cacheSize = 24) {
  const triangles = index.length / 3, uses = Array.from({ length: vertices }, () => []);
  for (let i = 0; i < index.length; i++) uses[index[i]].push(Math.floor(i / 3));
  const place = new Int32Array(vertices).fill(-1), done = new Uint8Array(triangles), result = new Uint32Array(index.length);
  const score = v => {
    if (!uses[v].length) return -1;
    const p = place[v], recent = p < 0 ? 0 : p < 3 ? .75 : ((cacheSize - p) / (cacheSize - 3)) ** 1.5;
    return recent + 2 / Math.sqrt(uses[v].length);
  };
  const points = Float64Array.from({ length: vertices }, (_, v) => score(v));
  const value = t => points[index[t * 3]] + points[index[t * 3 + 1]] + points[index[t * 3 + 2]];
  let cache = [], next = 0, out = 0;
  while (out < index.length) {
    let best = -1, high = -Infinity;
    for (const v of cache) for (const t of uses[v]) { const s = value(t); if (s > high) { high = s; best = t; } }
    if (best < 0) { while (done[next]) next++; best = next; }
    done[best] = 1; const used = [index[best * 3], index[best * 3 + 1], index[best * 3 + 2]];
    for (const v of used) { result[out++] = v; uses[v].splice(uses[v].indexOf(best), 1); }
    const old = cache; cache = [...used, ...old.filter(v => !used.includes(v))];
    for (const v of cache.splice(cacheSize)) { place[v] = -1; points[v] = score(v); }
    cache.forEach((v, i) => { place[v] = i; }); for (const v of cache) points[v] = score(v);
  }
  return result;
}
