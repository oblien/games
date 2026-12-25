import { check, expect, look, count, report, THREE } from './checks.js';
import { createAssets, installStorageShim } from '/home/games/online/shared/assets.js';
import { createWorld, createLabels, createParticles, makeTree } from '/home/games/online/shared/gfx.js';
import png from '../files/flag.png';
import webp from '../files/flag.webp';
import svg from '../files/flag.svg';
import weapon from '../files/weapon.glb';
import traer from '../files/traer.glb';

export function mount(root, game) {
  void run(root, game);
  return {};
}
async function run(root, game) {
  await check('storage shim', async () => {
    const shim = installStorageShim(game, { delay: 60 });
    const ready = await shim.ready;
    localStorage.setItem('best', 7);
    await shim.flush();
    const saved = await game.storage.get('local-storage');
    expect(saved.value.items.best === '7', 'best to be saved');
    return ready;
  });
  const assets = createAssets({ embedded: { 'flag.png': png, 'flag.webp': webp, 'flag.svg': svg, 'weapon.glb': weapon, 'traer.glb': traer, 'level.json': '{"size":3}' } });
  await check('embedded json', async () => expect((await assets.json('level.json')).size === 3, 'size'));
  await check('url falls back to data', async () => {
    const url = await assets.url('flag.png');
    const image = new Image();
    image.src = url;
    await image.decode();
    return url.slice(0, 14);
  });
  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setSize(16, 16);
  root.append(renderer.domElement);
  for (const file of ['flag.png', 'flag.webp', 'flag.svg'])
    await check('texture ' + file, async () => {
      const normal = look(renderer, await assets.texture(file));
      const gltf = look(renderer, await assets.texture(file, { flipY: false }));
      expect(normal.top === 'red' && normal.bottom === 'blue' && normal.left === 'green', 'upright, got ' + JSON.stringify(normal));
      expect(gltf.top === 'blue' && gltf.bottom === 'red', 'glTF orientation, got ' + JSON.stringify(gltf));
      return (await assets.image(file)).constructor.name;
    });
  await check('glb with textures', async () => {
    const info = count((await assets.glb('weapon.glb')).scene);
    expect(info.textures > 0 && info.empty === 0, 'textures with pixels');
    return info;
  });
  await check('meshopt explains itself', async () => {
    const error = await assets.glb('traer.glb').then(() => null, (e) => e);
    expect(error, 'WebAssembly to be refused');
    return error.message.slice(0, 220);
  });
  renderer.dispose();
  await check('gfx world in the script format', async () => {
    const world = createWorld(root, { look: 'golden', quality: { start: 'medium' } });
    const material = new THREE.MeshLambertMaterial({ vertexColors: true });
    const tree = new THREE.Mesh(makeTree({ kind: 'round' }), material);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 32).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#7fb24c' }));
    floor.receiveShadow = tree.castShadow = true;
    tree.position.x = -1.5;
    world.scene.add(tree, floor);
    const labels = createLabels(world.scene);
    labels.tag('Žana', { follow: new THREE.Vector3(-1.5, 0, 0), height: 4.3, color: '#ffffff', bar: 0.7 });
    world.camera.position.set(0, 3, 10);
    world.camera.lookAt(0, 2, 0);
    let n = 0;
    const first = await new Promise((done) => world.frame((dt) => {
      if (n === 0) labels.float('+25', new THREE.Vector3(2, 1.4, 0), { color: '#ffe27a' });
      world.particles.emit('confetti', new THREE.Vector3(3, 2, 0));
      labels.update(dt, world.camera);
      if (++n === 3) done(n);
    }));
    return { frames: first, calls: world.gfx.renderer.info.render.calls, level: world.quality.name, triangles: world.gfx.renderer.info.render.triangles };
  });
  window.__done = report.filter((r) => !r.ok).length === 0 ? 'all passed' : 'failed';
}
