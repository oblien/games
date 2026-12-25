// Loads the light models made by tools/make-light-models.mjs.
// Each file holds one shape several times, from many triangles to few, on one shared list of points.
// For every picture the game picks a level: many triangles close to you, few far away, the fewest for shadows.

// Closer than these distances the first and the second level are drawn. Raise them for more detail, lower them for more speed.
export const detail = { worm: [70, 260], rider: [Infinity] };

export async function loadModel(T, path, progress = () => {}) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} could not load`);
  const bytes = await response.arrayBuffer(); progress(.5);
  const { scene } = await new T.GLTFLoader().parseAsync(bytes, 'assets/'); progress(1);
  const found = []; scene.traverse(o => { if (o.isMesh) found.push(o); });
  const { geometry, material } = found[0], levels = []; let total = 0;
  for (const { geometry: { index } } of found) { levels.push({ start: total, count: index.count }); total += index.count; }
  const joined = new geometry.index.array.constructor(total);
  found.forEach((mesh, i) => joined.set(mesh.geometry.index.array, levels[i].start));
  geometry.setIndex(new T.BufferAttribute(joined, 1));
  geometry.userData.levels = levels;
  const model = new T.Group(); model.add(new T.Mesh(geometry, material));
  // The size of the original full model, so everything keeps its exact place and scale.
  const box = new T.Box3(new T.Vector3(...scene.userData.box.min), new T.Vector3(...scene.userData.box.max));
  return { model, box };
}

// distance(camera) tells how far the shape is from the eye. before() runs ahead of every use of the shape.
export function pickLevels(mesh, limits, distance, before = () => {}) {
  const { geometry } = mesh, { levels } = geometry.userData;
  const use = level => geometry.setDrawRange(level.start, level.count);
  mesh.onBeforeRender = (renderer, scene, camera) => {
    const far = distance(camera); let i = 0;
    while (i < levels.length - 1 && far > (limits[i] ?? Infinity)) i++;
    before(); use(levels[i]); mesh.userData.level = i;
  };
  mesh.onBeforeShadow = () => { before(); use(levels.at(-1)); };
}
