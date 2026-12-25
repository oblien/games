// Photos of clerks for cards, the locker and the awards. The same toys, a small studio of their own.
import * as THREE from 'three';
import { APRONS, CLERK_COLORS, HATS } from '../../data/people.js';
import { FLOATS, SPEC, writeBones } from './rig.js';
import { Puppet, pose } from './puppet.js';
import { createStage, INK, writeExtras, writeLook } from './crowd.js';
import { hatRow } from './hats.js';

export function createStudio(scene3) {
  const cache = new Map();
  let room = null;
  function setup() {
    const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20), stage = createStage(scene);
    const key = new THREE.DirectionalLight('#fff3dc', 2.6), back = new THREE.DirectionalLight('#9fd0ff', 1.5), sky = new THREE.HemisphereLight('#ffffff', '#ffd9b0', 1.9);
    key.position.set(1.6, 2.6, 3.4), back.position.set(-2.5, 2.5, -2.5);
    scene.add(key, back, sky);
    stage.uniforms.uRim.value = 0.8;
    room = { scene, camera, stage, puppet: new Puppet(1) };
    return room;
  }
  function portrait(look = {}, size = 192) {
    const { apron = 'stocker', color = '#ff6f5e', hat = 0, pose: name = 'stand', bust = false } = look, id = [apron, color, hat, name, size, bust].join();
    const have = cache.get(id);
    if (have) return have;
    const { gfx } = scene3, { renderer } = gfx, r = room ?? setup(), { stage, puppet } = r, row = 0;
    Object.assign(puppet.place, { x: 0, y: 0, z: 0, yaw: name === 'point' ? -0.25 : 0.42 });
    puppet.flash = 0, pose(puppet, name);
    const badge = CLERK_COLORS.indexOf(color);
    const skin = { body: INK, accent: color, apron: color, trim: '#ffffff', line: '#fff0d2', ghost: color, hat: hatRow(HATS[(hat | 0) % HATS.length]), marks: Math.max(0, APRONS.findIndex((a) => a.id === apron)) + Math.max(0, badge) * 16, mode: 0 };
    stage.begin();
    writeBones(stage.data, row * FLOATS, puppet.place, puppet.x, SPEC.doll, 1);
    writeExtras(stage.data, row, 'clerk', puppet.x, SPEC.doll, 0);
    writeLook(stage.data, row, skin, 0, puppet, 0, 0);
    stage.draw('clerk', row);
    stage.end();
    // a little from above, whole person or head and shoulders
    const half = bust ? 0.46 : 0.88, middle = bust ? 1.0 : 0.76;
    r.camera.left = -half, r.camera.right = half, r.camera.top = half, r.camera.bottom = -half;
    r.camera.position.set(0, middle + 1.5, 5), r.camera.lookAt(0, middle, 0), r.camera.updateProjectionMatrix();
    // twice as large, scaled down by the canvas: smooth edges without the help of the renderer. A fresh target each time, so nothing old shows
    const big = Math.min(768, size * 2), target = new THREE.WebGLRenderTarget(big, big, { colorSpace: THREE.SRGBColorSpace, samples: 0 });
    const old = renderer.getRenderTarget(), tone = renderer.toneMapping, shadows = renderer.shadowMap.enabled, alpha = renderer.getClearAlpha(), auto = renderer.autoClear;
    renderer.getClearColor(CLEAR);
    const pixels = new Uint8Array(big * big * 4);
    try {
      renderer.setRenderTarget(target);
      renderer.toneMapping = THREE.NoToneMapping, renderer.autoClear = true, renderer.shadowMap.autoUpdate = false;
      renderer.setClearColor('#000000', 0);
      renderer.clear();
      renderer.render(r.scene, r.camera);
      renderer.readRenderTargetPixels(target, 0, 0, big, big, pixels);
    } finally {
      renderer.setRenderTarget(old);
      renderer.toneMapping = tone, renderer.shadowMap.enabled = shadows, renderer.shadowMap.autoUpdate = true, renderer.autoClear = auto;
      renderer.setClearColor(CLEAR, alpha);
      target.dispose();
    }
    const full = document.createElement('canvas'), out = document.createElement('canvas');
    full.width = full.height = big, out.width = out.height = size;
    const f = full.getContext('2d'), image = f.createImageData(big, big);
    for (let y = 0; y < big; y++) image.data.set(pixels.subarray((big - 1 - y) * big * 4, (big - y) * big * 4), y * big * 4);
    f.putImageData(image, 0, 0);
    const g = out.getContext('2d');
    g.imageSmoothingQuality = 'high';
    // an ink edge around everything, as on all stickers of the game
    const e = Math.max(1.2, size / 90);
    g.filter = 'none';
    const edge = document.createElement('canvas');
    edge.width = edge.height = size;
    const h = edge.getContext('2d');
    h.drawImage(full, 0, 0, size, size), (h.globalCompositeOperation = 'source-in'), (h.fillStyle = '#17161c'), h.fillRect(0, 0, size, size);
    for (let i = 0; i < 12; i++) g.drawImage(edge, Math.cos((i * Math.PI) / 6) * e, Math.sin((i * Math.PI) / 6) * e);
    g.drawImage(full, 0, 0, size, size);
    const url = out.toDataURL();
    cache.set(id, url);
    return url;
  }
  return {
    portrait,
    dispose() {
      cache.clear(), room?.stage.dispose(), (room = null);
    },
  };
}
const CLEAR = new THREE.Color();
