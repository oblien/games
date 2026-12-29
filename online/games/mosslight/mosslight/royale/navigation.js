// Plan against the same collisions the character controller uses. Cache
// static cells lazily, then invalidate just the footprint of changed cover.
const width = 111,
  size = width * width;
const { floor, round, max, min, abs } = Math;
const coord = (x) => max(0, min(width - 1, round(x) + 55));
const cell = (x, z) => coord(x) + width * coord(z);
const xOf = (id) => (id % width) - 55,
  zOf = (id) => floor(id / width) - 55;
const worlds = new WeakMap();

export function changedCover(field, box) {
  const grid = worlds.get(field);
  if (!grid) return;
  for (let z = coord(box.z - 3); z <= coord(box.z + 3); z++) {
    const offset = z * width;
    grid.pass.fill(0, offset + coord(box.x - 3), offset + coord(box.x + 3) + 1);
  }
  grid.version++;
}

// A* with an indexed heap. Each cell has at most one entry, reused by all
// bots in the same round. A search consumes no per-cell object allocations.
function navigation(field) {
  const scale = field.island ? 1 : 2;
  const pass = new Int8Array(size);
  const parent = new Int16Array(size),
    cost = new Uint16Array(size);
  const heap = new Uint16Array(size + 1),
    index = new Int16Array(size),
    score = new Uint16Array(size);
  const directions = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1];
  let length = 0;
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
    index.fill(0);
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
        update(next, g + 10 * max(dx, dz) + 4 * min(dx, dz));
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
  return { pass, find, version: 0 };
}
export function nav(field) {
  if (!worlds.has(field)) worlds.set(field, navigation(field));
  return worlds.get(field);
}
