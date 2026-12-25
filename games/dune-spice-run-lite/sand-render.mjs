import { createFilm, filmGLSL } from './film.mjs';

// Every picture of the game is painted in four steps:
// 1. The desert with everything solid in it. This step also remembers how far away each point is.
//    Smoke and glow (puffs.mjs) are painted on the way, in a small picture of their own.
// 2. The clouds of dust and fire, in a picture of half the size. They are soft, so it looks the same, and clouds lying over each other
//    cost the most of all: inside a dust cloud, every point was painted fifty times. So they are painted from front to back, in portions,
//    and where the dust is already so dense that nothing behind it can be seen, painting stops.
// 3. Both together onto the screen, with the film look.
// 4. The flying grains of sand.
export function createSandRenderer({ T, renderer, scene, camera }) {
  const size = new T.Vector2(), half = new T.Vector2(), clouds = new T.Scene(), grains = new T.Scene();
  // Stored in the scale of the screen (sRGB), which has many more steps for dark colours. Without it, dark dunes show faint green and red patches.
  const target = new T.WebGLRenderTarget(1, 1, { colorSpace: T.SRGBColorSpace, depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType) });
  const dust = new T.WebGLRenderTarget(1, 1);
  const film = createFilm({ T, renderer });
  const uniforms = {
    ...film.uniforms, sceneDepth: { value: target.depthTexture }, dust: { value: dust.texture }, screenSize: { value: size }, pictureSize: { value: size },
    cameraNear: { value: camera.near }, cameraFar: { value: camera.far }
  };
  const post = new T.Scene(), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const copy = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { ...uniforms, image: { value: target.texture } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `${filmGLSL}
      uniform sampler2D image;uniform sampler2D dust;varying vec2 vUv;
      void main(){
        gl_FragColor=texture2D(image,vUv);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec4 cloud=texture2D(dust,vUv);gl_FragColor.rgb=film(gl_FragColor.rgb*(1.-cloud.a)+cloud.rgb);
      }`
  });
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), copy));
  // The graphics chip skips a cloud wherever something nearer is known, and that costs almost nothing. Two sheets over the whole small picture tell it so:
  // the backdrop brings along the depth of everything solid, and the curtain closes the places where the dust is already dense.
  const portion = new T.Vector2(), sofar = { value: null }, sheet = (uniforms, main) => {
    const scene = new T.Scene(); scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      colorWrite: false, depthFunc: T.AlwaysDepth, uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,-1.,1.);}', fragmentShader: `varying vec2 vUv;${main}`
    }))); return scene;
  };
  const backdrop = sheet({ sceneDepth: uniforms.sceneDepth }, 'uniform sampler2D sceneDepth;void main(){gl_FragDepth=textureLod(sceneDepth,vUv,0.).x;gl_FragColor=vec4(0.);}');
  const curtain = sheet({ sofar }, 'uniform sampler2D sofar;void main(){if(textureLod(sofar,vUv,0.).a<.985)discard;gl_FragColor=vec4(0.);}');
  function paintClouds({ ends, screens }) {
    const others = clouds.children.filter(mesh => mesh.visible && !mesh.userData.inPortions); let from = 0;
    renderer.setClearAlpha(0); renderer.setRenderTarget(dust); renderer.autoClear = true;
    if (screens > 1) { renderer.render(backdrop, ortho); renderer.autoClear = false; }
    for (const end of ends) {
      if (from) { for (const mesh of others) mesh.visible = false; renderer.copyFramebufferToTexture(sofar.value); renderer.render(curtain, ortho); }
      portion.set(from, end); renderer.render(clouds, eye); renderer.autoClear = false; from = end;
    }
    for (const mesh of others) mesh.visible = true;
  }
  let eye = camera; const small = [], step = { portions: () => ({ ends: [1], screens: 0 }) }; let dusty = true; // `portions`: sand.mjs knows how big the clouds are.
  function render(destination = null) {
    if (destination) size.set(destination.width, destination.height); else renderer.getDrawingBufferSize(size);
    if (target.width !== size.x || target.height !== size.y) {
      target.setSize(size.x, size.y); half.set(Math.ceil(size.x / 2), Math.ceil(size.y / 2)); dust.setSize(half.x, half.y); dusty = true;
      sofar.value?.dispose(); sofar.value = new T.FramebufferTexture(half.x, half.y);
    }
    const before = renderer.getRenderTarget(), clear = renderer.autoClear, alpha = renderer.getClearAlpha(), reset = renderer.info.autoReset;
    renderer.info.autoReset = false; renderer.info.reset();
    try {
      renderer.autoClear = true; renderer.setRenderTarget(target); renderer.render(scene, eye);
      const cloudy = clouds.children.some(mesh => mesh.visible);
      if (cloudy || dusty) paintClouds(step.portions(eye)); // Once more after the last cloud, to wipe the picture.
      dusty = cloudy; renderer.autoClear = false;
      renderer.setRenderTarget(destination); renderer.render(post, ortho); renderer.render(grains, eye);
    } finally {
      renderer.autoClear = clear; renderer.setClearAlpha(alpha); renderer.info.autoReset = reset; renderer.setRenderTarget(before);
    }
  }
  // Paints soft see-through things in half size, in the middle of step 1. It borrows the picture of the clouds, which is wiped again in step 2.
  function paintSmall(what) {
    const goal = renderer.getRenderTarget(), clear = renderer.autoClear, alpha = renderer.getClearAlpha();
    renderer.autoClear = true; renderer.setClearAlpha(0); renderer.setRenderTarget(dust); renderer.render(what, eye);
    renderer.autoClear = clear; renderer.setClearAlpha(alpha); renderer.setRenderTarget(goal); dusty = true;
  }
  // Draws everything there is, also what is hidden or out of sight, as seen from high above. The graphics chip only gets its code, shapes and
  // pictures ready when they are used for the first time, and during play each of those moments was a short stop (up to 0.2 seconds).
  // Three pictures, because the engine joins equal objects after it has seen them once, and that needs code of its own.
  function rehearse() {
    const before = [], { portions } = step, change = (o, key, value) => { if (o[key] !== value) { before.push([o, key, o[key]]); o[key] = value; } };
    const special = o => o.isInstancedMesh || o.onBeforeRender !== T.Object3D.prototype.onBeforeRender;
    const joined = o => !special(o) && !o.material.transparent && o.material.onBeforeCompile === T.Material.prototype.onBeforeCompile;
    for (const what of [scene, clouds, grains, ...small]) what.traverse(o => {
      if (o.isLight) return;
      change(o, 'visible', true); if (!o.geometry) return;
      if (o.count === 0) change(o, 'count', 1);
      if (o.geometry.instanceCount === 0) change(o.geometry, 'instanceCount', 1);
      if (!joined(o)) change(o, 'frustumCulled', false);
      // All things share one shadow material, and which code it needs depends on what was drawn before. With one of their own, these are ready for sure.
      if (o.castShadow && special(o)) o.customDepthMaterial ??= new T.MeshDepthMaterial();
    });
    eye = camera.clone(); eye.fov = 100; eye.position.set(0, 4000, 0); eye.rotation.set(-Math.PI / 2, 0, 0); eye.updateProjectionMatrix();
    step.portions = () => ({ ends: [1, 2], screens: 9 });
    try { for (let i = 0; i < 3; i++) render(); } finally { eye = camera; step.portions = portions; for (const [o, key, value] of before) o[key] = value; }
  }
  // Builds all drawing code behind the loading screen and uses it once, so play doesn't stutter.
  // The engine builds different code for a picture than for the screen, so each step is built with its own goal set.
  // The original built everything for the screen only, and most of it had to be built a second time when the game appeared.
  async function prepare() {
    const work = [[target, scene], ...small.map(what => [dust, what]), [dust, clouds], [dust, backdrop], [dust, curtain], [null, grains], [null, post]].map(([goal, what]) => { renderer.setRenderTarget(goal); return renderer.compileAsync(what, camera); });
    renderer.setRenderTarget(null); await Promise.all(work); rehearse(); render();
  }
  const halfSize = { ...uniforms, pictureSize: { value: half }, portion: { value: portion } };
  // For everything in the scene of the clouds: what is painted first lies on top. The colour must already be multiplied by its opacity.
  const frontToBack = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneMinusDstAlphaFactor, blendDst: T.OneFactor };
  return {
    render, prepare, ready: film.ready, grains: { scene: grains, uniforms }, clouds: Object.assign(step, { scene: clouds, uniforms: halfSize, material: frontToBack }),
    small: { add: what => small.push(what), paint: paintSmall, picture: dust.texture, uniforms: halfSize }
  };
}
