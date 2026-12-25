import os, subprocess, sys
P = '/home/games/online/shared/gfx.js'
s = open(P, encoding='utf8').read()
def swap(old, new, times=1):
    global s
    n = s.count(old)
    assert n == times, (n, old[:90])
    s = s.replace(old, new)

# 1. warmup: programs depend on the render target, and three's compileAsync throws in a timer when a material goes away meanwhile
swap('''    /** Compile shaders and upload textures before the first visible frame, to avoid a hitch when play starts. */
    async warmup(scene, camera) {
      if (dirty) resize();
      settle();
''', '''    /**
     * Compile shaders and upload textures, then draw one frame, to avoid a hitch when play starts. Call it behind your
     * loading screen, when the scene and the camera are in place. Never rejects and takes 6 s at most.
     */
    async warmup(scene, camera) {
      if (lost || !alive) return;
      if (dirty) resize();
      settle();
''')
swap('''      await Promise.race([
        renderer.compileAsync(scene, camera).catch(() => {}),
        new Promise((done) => setTimeout(done, 6000)),
      ]);
    },
''', '''      // A program depends on where it draws: the HDR buffer of the post stack needs other ones than the canvas.
      const before = renderer.getRenderTarget();
      let materials = [];
      try {
        renderer.setRenderTarget(gfx.post?.target?.() ?? null);
        materials = [...renderer.compile(scene, camera)];
      } catch (error) {
        console.warn('gfx.warmup: ' + error.message); // The first frame reports the real problem.
      }
      renderer.setRenderTarget(before);
      const pending = (material) => renderer.properties.get(material).currentProgram?.isReady() === false;
      const start = performance.now();
      while (alive && !lost && materials.some(pending) && performance.now() - start < 6000) await new Promise((done) => setTimeout(done, 16));
      if (alive && !lost) gfx.render(scene, camera);
    },
''')
swap('''    /** Draw one frame. gfx.render() calls this. */
    render(scene, camera) {
      const autoClear = renderer.autoClear;
''', '''    /** The buffer the scene is drawn into, null when it goes straight to the canvas. gfx.warmup() compiles shaders for it. */
    target() {
      if (!post.active) return null;
      build();
      return sceneTarget;
    },
    /** Draw one frame. gfx.render() calls this. */
    render(scene, camera) {
      const autoClear = renderer.autoClear;
''')

# 2. particles: clear() and emit() in the same frame must upload everything
swap('''      for (let i = 0; i < max; i++) data[i * STRIDE + 7] = 0.0001;
      buffer.needsUpdate = true;
      lastDeath = now;
''', '''      for (let i = 0; i < max; i++) data[i * STRIDE + 7] = 0.0001;
      buffer.needsUpdate = true;
      wrote = max; // The next update() uploads all of them, also when something new is emitted in the same frame.
      lastDeath = now;
      mesh.visible = false;
''')
swap('''      if (!tint) tints.set(key, (tint = linear(options.color)));
''', '''      if (!tint) {
        if (tints.size > 200) tints.clear();
        tints.set(key, (tint = linear(options.color)));
      }
''')

# 3. mergeParts: interleaved, quantised and RGBA attributes
swap('''/** Merge geometries into one with position, normal and colour (missing colours become white). Inputs are disposed. */
''', '''/** Plain floats of an attribute. Geometry from GLB files is often interleaved or quantised, and colours can have four components. */
function floats(attribute, size) {
  const { array, count, itemSize, normalized } = attribute;
  if (array instanceof Float32Array && itemSize === size && !normalized && !attribute.isInterleavedBufferAttribute) return array.subarray(0, count * size);
  const out = new Float32Array(count * size);
  for (let i = 0; i < count; i++) for (let k = 0; k < size; k++) out[i * size + k] = attribute.getComponent(i, k);
  return out;
}

/** Merge geometries into one with position, normal and colour (missing colours become white). Inputs are disposed. */
''')
swap('''    position.set(part.attributes.position.array.subarray(0, count * 3), v * 3);
    normal.set(part.attributes.normal.array.subarray(0, count * 3), v * 3);
    if (part.attributes.color) tint.set(part.attributes.color.array.subarray(0, count * 3), v * 3);
''', '''    position.set(floats(part.attributes.position, 3), v * 3);
    normal.set(floats(part.attributes.normal, 3), v * 3);
    if (part.attributes.color) tint.set(floats(part.attributes.color, 3), v * 3);
''')

# 4. hit flash keeps custom shader hooks
swap('''      const next = material.clone();
      copies.set(material, next);
      materials.push({ next, emissive''', '''      const next = copyMaterial(material);
      copies.set(material, next);
      materials.push({ next, emissive''')

# 5. smooth slopes: the interpolated normal instead of one value per triangle
swap('''    color: `
      vec3 face = normalize(cross(dFdx(vGround), dFdy(vGround)));
      diffuseColor.rgb *= gfxGround(vGround, abs(face.y));`,
''', '''    // The interpolated normal blends rock softly over a slope. Meshes without normals fall back to the flat triangle.
    color: `
      float up = abs(normalize(cross(dFdx(vGround), dFdy(vGround))).y);
      #ifndef FLAT_SHADED
        if (dot(vNormal, vNormal) > 0.01) up = abs(dot(normalize(vNormal), viewMatrix[1].xyz));
      #endif
      diffuseColor.rgb *= gfxGround(vGround, up);`,
''')
tmp = P + '.next.js'
open(tmp, 'w', encoding='utf8').write(s)
r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True)
if r.returncode: os.remove(tmp); sys.exit(r.stderr)
os.replace(tmp, P)
print('ok', len(s))
