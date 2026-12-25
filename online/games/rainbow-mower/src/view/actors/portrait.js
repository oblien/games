// Round pictures of players for chips, choice and results: one figure, one small render target, copied into a 2D canvas.
import * as THREE from 'three';
import { inkScale } from '../bake.js';
import { createRig } from './rig.js';

export const SIZE = 128;
const KEEP = 48;

/** @param {{gfx:object, toon:Function}} stage */
export function createPortraits({ gfx, toon }) {
  const cache = new Map();
  let scene = null, camera, target, material, pixels, curve;
  function setUp() {
    scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight('#fff4dc', 2.5), sky = new THREE.HemisphereLight('#ffffff', '#c9b8e8', 1.9);
    sun.position.set(-2.5, 4, 5);
    scene.add(sun, sky);
    camera = new THREE.PerspectiveCamera(26, 1, 0.1, 20);
    target = new THREE.WebGLRenderTarget(SIZE * 2, SIZE * 2, { samples: 4 });
    material = toon({ vertexColors: true });
    pixels = new Uint8Array(SIZE * SIZE * 16);
    curve = Uint8ClampedArray.from({ length: 256 }, (_, i) => { const c = i / 255; return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255); });
  }
  /**
   * @param {number[]} look @param {{tip:string, root:string}} lawn row of LAWN
   * @returns {HTMLCanvasElement|null} null without a browser or without WebGL
   */
  return {
    get(look, lawn) {
      if (typeof document === 'undefined' || !gfx?.renderer?.readRenderTargetPixels) return null;
      const key = (look[0] | 0) + ',' + (look[2] | 0) + ',' + lawn.tip;
      if (cache.has(key)) return cache.get(key);
      if (gfx.renderer.getContext?.().isContextLost?.()) return null;
      if (!scene) setUp();
      const rig = createRig(look, lawn, material, { ride: false }), b = rig.bones, renderer = gfx.renderer, line = inkScale.value;
      b.head.rotation.set(0.02, -0.28, 0.05);
      b.armL.rotation.set(0.7, 0, 0);
      b.armR.rotation.set(-2.2, 0.35, 0.25); // waves
      rig.object.rotation.y = 0.3;
      const tall = look[2] === 0 ? 0 : 0.16;
      camera.position.set(0, 1.62 + tall, 4.3 + tall * 2.2);
      camera.lookAt(0, 1.46 + tall, 0);
      scene.add(rig.object);
      const old = renderer.getRenderTarget(), color = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
      let canvas = null;
      try {
        inkScale.value = 1.15;
        renderer.setRenderTarget(target);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.render(scene, camera);
        renderer.readRenderTargetPixels(target, 0, 0, SIZE * 2, SIZE * 2, pixels);
        canvas = paint(lawn);
      } finally {
        inkScale.value = line;
        renderer.setRenderTarget(old);
        renderer.setClearColor(color, alpha);
        scene.remove(rig.object);
        rig.dispose();
      }
      if (cache.size >= KEEP) cache.delete(cache.keys().next().value);
      cache.set(key, canvas);
      return canvas;
    },
    size: () => cache.size,
    dispose() {
      cache.clear();
      target?.dispose();
      material?.dispose();
      scene = null;
    },
  };
  function paint(lawn) {
    const N = SIZE * 2, big = document.createElement('canvas'), out = document.createElement('canvas');
    big.width = big.height = N;
    out.width = out.height = SIZE;
    const pen = big.getContext('2d'), image = pen.createImageData(N, N), D = image.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const from = ((N - 1 - y) * N + x) * 4, to = (y * N + x) * 4;
      D[to] = curve[pixels[from]];
      D[to + 1] = curve[pixels[from + 1]];
      D[to + 2] = curve[pixels[from + 2]];
      D[to + 3] = pixels[from + 3];
    }
    pen.putImageData(image, 0, 0);
    const g = out.getContext('2d'), R = SIZE / 2, sky = g.createRadialGradient(R, R * 0.8, R * 0.1, R, R, R);
    sky.addColorStop(0, '#ffffff');
    sky.addColorStop(0.55, lawn.tip);
    sky.addColorStop(1, lawn.root);
    g.beginPath();
    g.arc(R, R, R - 1, 0, 7);
    g.clip();
    g.fillStyle = sky;
    g.fillRect(0, 0, SIZE, SIZE);
    g.globalAlpha = 0.35; // sun rays
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.beginPath(); g.moveTo(R, R); g.lineTo(R + Math.cos(a) * SIZE, R + Math.sin(a) * SIZE); g.lineTo(R + Math.cos(a + 0.35) * SIZE, R + Math.sin(a + 0.35) * SIZE); g.fill(); }
    g.globalAlpha = 1;
    g.imageSmoothingQuality = 'high';
    g.drawImage(big, 0, 0, SIZE, SIZE);
    return out;
  }
}
