// Plan against the same collisions the character controller uses. Cache
// static cells lazily, then invalidate just the footprint of changed cover.
const { floor, round, max, min, abs } = Math;
const worlds = new WeakMap();

export function changedCover(field, box) {
  const grid = worlds.get(field);
  if (!grid) return;
  grid.invalidate(box);
  grid.version++;
}

// A* with an indexed heap. Each cell has at most one entry, reused by all
// bots in the same round. A search consumes no per-cell object allocations.
function navigation(field) {
  const scale = field.island ? 1 : 2;
  const wide = field.wide,
    mx = wide ? 213 : 55,
    mz = wide ? 380 : 55;
  const width = mx * 2 + 1,
    height = wide ? 594 : width,
    size = width * height;
  const ix = (x) => max(0, min(width - 1, round(x) + mx)),
    iz = (z) => max(0, min(height - 1, round(z) + mz));
  const cell = (x, z) => ix(x) + width * iz(z);
  const xOf = (id) => (id % width) - mx,
    zOf = (id) => floor(id / width) - mz;
  const pass = new Int8Array(size);
  function invalidate(box) {
    for (let z = iz((box.z - 3) / scale); z <= iz((box.z + 3) / scale); z++) {
      const row = z * width;
      pass.fill(0, row + ix((box.x - 3) / scale), row + ix((box.x + 3) / scale) + 1);
    }
  }
  const parent = new Int32Array(size),
    cost = new Uint16Array(size);
  const heap = new Uint32Array(size + 1),
    index = new Int16Array(size),
    score = new Uint16Array(size);
  const directions = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1];
  // Reset only the frontier and visited cells, not 250k entries per route.
  const touched = new Uint32Array(2200 * 8 + 1);
  let length = 0,
    count = 0;
  function swap(i, j) {
    const a = heap[i],
      b = heap[j];
    heap[i] = b;
    heap[j] = a;
    index[b] = i;
    index[a] = j;
  }
  function update(id, priority) {
    score[id] = priority;
    let j = index[id];
    if (!j) {
      touched[count++] = id;
      j = ++length;
      index[id] = j;
      heap[j] = id;
    }
    while (j > 1 && score[heap[j >> 1]] > priority) {
      swap(j, j >> 1);
      j >>= 1;
    }
  }
  function take() {
    const id = heap[1];
    swap(1, length--);
    index[id] = -1;
    let j = 1;
    while (j * 2 <= length) {
      let k = j * 2;
      if (k < length && score[heap[k + 1]] < score[heap[k]]) k++;
      if (score[heap[k]] >= score[heap[j]]) break;
      swap(j, k);
      j = k;
    }
    return id;
  }
  function free(id) {
    if (!pass[id]) {
      const x = xOf(id) * scale,
        z = zOf(id) * scale;
      pass[id] = field.fits(x, z, field.ground(x, z), field.island ? 0.52 : 0.87) ? 1 : -1;
    }
    return pass[id] === 1;
  }
  function find(start, goal) {
    const from = cell(start.x / scale, start.z / scale),
      to = cell(goal.x / scale, goal.z / scale);
    const tx = xOf(to),
      tz = zOf(to);
    if (from === to) return [];
    length = 0;
    while (count) index[touched[--count]] = 0;
    cost[from] = 0;
    update(from, 0);
    let best = from,
      closest = Infinity;
    for (let n = 0; length && n < 2200; n++) {
      const here = take(),
        x = xOf(here),
        z = zOf(here);
      const d = (tx - x) ** 2 + (tz - z) ** 2;
      if (d < closest) {
        closest = d;
        best = here;
      }
      if (!d) break;
      for (let k = 0; k < 8; k++) {
        const step = directions[k],
          next = here + step;
        if (next < 0 || next >= size || index[next] === -1 || abs(xOf(next) - x) > 1) continue;
        const g = cost[here] + (k >= 4 ? 14 : 10);
        if (index[next] && cost[next] <= g) continue;
        if (!free(next)) continue;
        if (k >= 4 && (!free(here + xOf(next) - x) || !free(here + (zOf(next) - z) * width))) continue;
        const dx = abs(tx - xOf(next)),
          dz = abs(tz - zOf(next));
        cost[next] = g;
        parent[next] = here;
        update(next, g + (wide ? 11 : 10) * max(dx, dz) + 4 * min(dx, dz));
      }
    }
    const route = [];
    let direction = 0;
    for (let j = best; j !== from && route.length < 160; j = parent[j]) {
      const dir = j - parent[j];
      if (dir !== direction) route.push({ x: xOf(j) * scale, z: zOf(j) * scale });
      direction = dir;
    }
    return route;
  }
  return { pass, find, invalidate, version: 0 };
}
export function nav(field) {
  if (!worlds.has(field)) worlds.set(field, navigation(field));
  return worlds.get(field);
}
