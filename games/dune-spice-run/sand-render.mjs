export function createSandRenderer({ T, renderer, scene, camera }) {
  const size = new T.Vector2();
  const target = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType) });
  const uniforms = {
    sceneDepth: { value: target.depthTexture }, screenSize: { value: new T.Vector2(1, 1) },
    cameraNear: { value: camera.near }, cameraFar: { value: camera.far }
  };
  const post = new T.Scene(), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const copy = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { image: { value: target.texture } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D image;varying vec2 vUv;void main(){gl_FragColor=texture2D(image,vUv);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), copy));
  function render(destination = null) {
    if (destination) size.set(destination.width, destination.height); else renderer.getDrawingBufferSize(size);
    if (target.width !== size.x || target.height !== size.y) { target.setSize(size.x, size.y); uniforms.screenSize.value.copy(size); }
    const layers = camera.layers.mask, previous = renderer.getRenderTarget();
    const clear = renderer.autoClear, shadows = renderer.shadowMap.autoUpdate, reset = renderer.info.autoReset;
    renderer.info.autoReset = false; renderer.info.reset();
    try {
      camera.layers.set(0); renderer.autoClear = true;
      renderer.setRenderTarget(target); renderer.render(scene, camera);
      renderer.setRenderTarget(destination); renderer.render(post, ortho);
      camera.layers.set(1); renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
      renderer.render(scene, camera);
    } finally {
      camera.layers.mask = layers; renderer.autoClear = clear; renderer.shadowMap.autoUpdate = shadows;
      renderer.info.autoReset = reset; renderer.setRenderTarget(previous);
    }
  }
  return { uniforms, render };
}
