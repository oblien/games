import { check, expect, look, count, report, THREE } from './checks.js';
import { createAssets, installStorageShim, useDraco, useKTX2 } from '/home/games/online/shared/assets.js';

export function mount(root, game) {
  void run(root, game);
  return {};
}
async function run(root, game) {
  await check('sandbox is opaque', () => {
    let denied = '';
    try { void window.localStorage; } catch (e) { denied = e.name; }
    expect(denied === 'SecurityError', 'localStorage to throw, got ' + denied);
    return { origin: self.origin, href: location.href.slice(0, 40), denied };
  });
  let shim;
  await check('storage shim', async () => {
    shim = installStorageShim(game, { delay: 60 });
    window.__shim = shim;
    const ready = await shim.ready;
    localStorage.setItem('best', 41);
    localStorage.best = 42;
    document.cookie = 'a=1';
    await shim.flush();
    const saved = await game.storage.get('local-storage');
    expect(saved.value.items.best === '42', 'best to be saved');
    return { ready, mode: game.storage.mode, cookie: document.cookie, items: saved.value.items };
  });

  const seen = [];
  const assets = createAssets({ base: './assets/', onProgress: (p) => seen.push(p.ratio) });
  await check('json, text, bytes', async () => {
    const level = await assets.json('level.json');
    expect(level.name === 'Žuta livada', 'UTF-8');
    expect((await assets.text('notes.txt')) === 'hello\nworld', 'text');
    return { bytes: (await assets.bytes('flag.png')).byteLength };
  });
  await check('url in an img element', async () => {
    const url = await assets.url('flag.png');
    const image = new Image();
    image.src = url;
    await image.decode();
    return { kind: url.slice(0, 5), size: image.naturalWidth + 'x' + image.naturalHeight };
  });
  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setSize(16, 16);
  root.append(renderer.domElement);
  for (const file of ['flag.png', 'flag.webp', 'flag.jpg', 'flag.avif', 'flag.svg'])
    await check('texture ' + file, async () => {
      const normal = look(renderer, await assets.texture(file));
      const gltf = look(renderer, await assets.texture(file, { flipY: false }));
      expect(normal.top === 'red' && normal.bottom === 'blue' && normal.left === 'green', 'upright, got ' + JSON.stringify(normal));
      expect(gltf.top === 'blue' && gltf.bottom === 'red', 'glTF orientation, got ' + JSON.stringify(gltf));
      const image = await assets.image(file);
      return { image: image.constructor.name, size: (image.naturalWidth ?? image.width) + 'x' + (image.naturalHeight ?? image.height) };
    });
  await check('maxTextureSize', async () => {
    const small = createAssets({ base: './assets/', maxTextureSize: 512 });
    const map = await small.texture('large.jpg');
    expect(map.image.width === 512 && map.image.height === 256, '512x256, got ' + map.image.width + 'x' + map.image.height);
    small.dispose();
  });
  await check('meshopt glb', async () => count((await assets.glb('traer.glb')).scene));
  await check('webp glb', async () => {
    const info = count((await assets.glb('weapon.glb')).scene);
    expect(info.textures > 0 && info.empty === 0, 'textures with pixels');
    return info;
  });
  await check('gltf with side files', async () => {
    const info = count((await assets.glb('fern/model.gltf')).scene);
    expect(info.textures > 0 && info.empty === 0, 'textures with pixels');
    return info;
  });
  await check('skinned, animated, cloned', async () => {
    const gltf = await assets.glb('runner.glb');
    const a = assets.clone(gltf);
    const b = assets.clone(gltf);
    // The clip of this file is a single pose, so turn one bone with a clip made here.
    let joint;
    a.scene.traverse((node) => (joint ??= node.isBone ? node : undefined));
    const turned = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 1).premultiply(joint.quaternion);
    const clip = new THREE.AnimationClip('turn', 1, [new THREE.QuaternionKeyframeTrack(joint.name + '.quaternion', [0, 1], [...joint.quaternion.toArray(), ...turned.toArray()])]);
    const mixer = new THREE.AnimationMixer(a.scene);
    mixer.clipAction(clip).play();
    mixer.update(0.5);
    let bone = '';
    let moved = 0;
    a.scene.traverse((node) => {
      if (!node.isBone) return;
      const other = b.scene.getObjectByName(node.name);
      const turn = node.quaternion.angleTo(other.quaternion);
      if (turn > moved) [moved, bone] = [turn, node.name];
    });
    expect(moved > 0.01, 'only the animated clone to move');
    const info = count(gltf.scene);
    expect(info.empty === 0 && info.skinned > 0, 'skin and textures');
    // It also draws.
    const scene = new THREE.Scene();
    scene.add(a.scene, new THREE.HemisphereLight('#fff', '#888', 3));
    const box = new THREE.Box3().setFromObject(a.scene);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 1000);
    const size = box.getSize(new THREE.Vector3()).length();
    camera.position.copy(box.getCenter(new THREE.Vector3())).add(new THREE.Vector3(0, 0, size * 1.6));
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    return { ...info, clips: gltf.animations.map((c) => c.name), bone, triangles: renderer.info.render.triangles };
  });
  await check('draco without decoder explains itself', async () => {
    const error = await assets.glb('arena.glb').then(() => null, (e) => e);
    expect(/useDraco/.test(error?.message), 'a helpful message, got ' + error?.message);
    return error.message.slice(0, 160);
  });
  await check('draco glb', async () => {
    const own = createAssets({ base: './assets/' });
    await useDraco(own);
    const info = count((await own.glb('arena.glb')).scene);
    expect(info.vertices > 1000, 'geometry');
    own.dispose();
    return info;
  });
  await check('ktx2 without transcoder explains itself', async () => {
    const error = await assets.texture('flag.ktx2').then(() => null, (e) => e);
    expect(/useKTX2/.test(error?.message), 'a helpful message, got ' + error?.message);
    return error.message.slice(0, 160);
  });
  await check('ktx2 texture and glb', async () => {
    const own = createAssets({ base: './assets/' });
    await useKTX2(own, renderer);
    const map = await own.texture('flag.ktx2');
    const colours = look(renderer, map);
    const glb = count((await own.glb('basis.glb')).scene);
    expect(glb.textures === 1 && glb.empty === 0, 'the texture of the GLB');
    expect([colours.top, colours.bottom].sort().join() === 'blue,red', 'colours, got ' + JSON.stringify(colours));
    own.dispose();
    return { colours, format: map.format, glb };
  });
  await check('broken ktx2 transcoder fails instead of waiting', async () => {
    const own = createAssets({ base: './assets/' });
    await useKTX2(own, renderer, './assets/broken/');
    const error = await Promise.race([own.texture('flag.ktx2').then(() => null, (e) => e), new Promise((r) => setTimeout(r, 9000, Error('still waiting')))]);
    expect(/did not start/.test(error?.message), 'a failure, got ' + error?.message);
    own.dispose();
    return error.message;
  });
  await check('preload with progress', async () => {
    seen.length = 0;
    const own = createAssets({ base: './assets/', onProgress: (p) => seen.push(p.ratio) });
    const files = await own.preload(['runner.glb', 'level.json', { path: 'flag.webp', as: 'texture', repeat: 4 }, { path: 'nothing.png', optional: true }]);
    expect(seen.every((v, i) => !i || v >= seen[i - 1]) && seen.at(-1) === 1, 'steady progress to 1');
    expect(files['nothing.png'] === null, 'optional file to be null');
    expect(own.get('flag.webp').repeat.x === 4, 'repeat');
    own.dispose();
    return { steps: seen.length };
  });
  await check('missing file', async () => {
    const error = await assets.glb('typo.glb').then(() => null, (e) => e);
    expect(error?.message.includes('./assets/typo.glb'), 'the path in the message, got ' + error?.message);
    return error.message;
  });
  await check('optimised glb: meshopt, quantised, webp, skinned', async () => {
    const size = (gltf) => { gltf.scene.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(gltf.scene, true); return box.getSize(new THREE.Vector3()).toArray(); };
    const small = await assets.glb('optimized.glb');
    const info = count(small.scene);
    const one = size(await assets.glb('runner.glb')), two = size(small);
    expect(info.empty === 0 && info.skinned > 0 && info.textures > 0, 'skin and textures');
    one.forEach((v, i) => expect(Math.abs(v - two[i]) < 0.02 * Math.max(...one), 'the same size, got ' + one + ' and ' + two));
    return { ...info, size: two.map((v) => +v.toFixed(3)) };
  });
  await check('meshopt with KHR_mesh_quantization', async () => {
    const info = count((await assets.glb('quant.glb')).scene);
    expect(info.vertices > 100, 'geometry');
    return info;
  });
  assets.dispose();
  window.__done = report.filter((r) => !r.ok).length === 0 ? 'all passed' : 'failed';
}
