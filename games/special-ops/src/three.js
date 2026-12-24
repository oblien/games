// The one place that reads the global three.js (r185, loaded by a classic script tag in index.html
// from the host's shared copy). Every other module imports THREE from here.
export const THREE = window.THREE;
if (!THREE) throw new Error('three.js did not load: the page needs /vendor/mindblown/three-0.185.1/three.min.js');

// Without parallel compilation the driver has already finished. Avoid a delayed poll of a released program.
export function compileShaders(renderer, object, camera, scene = null) {
  if (renderer.extensions.has('KHR_parallel_shader_compile')) return renderer.compileAsync(object, camera, scene);
  renderer.compile(object, camera, scene);
}
