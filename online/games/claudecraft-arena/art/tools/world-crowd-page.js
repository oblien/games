// Runs in a browser at build time (see world-crowd.mjs): photographs the fighter models in cheering poses, one cell each.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { applyPose, decodeClips, POSE_SIZE, samplePose } from '../../src/fighters/clips.js';
import { CROWD } from '../../src/world/layout.js';

const W = 256, H = 340; // twice the size of a cell
window.bakeCrowd = async () => {
  const canvas = Object.assign(document.createElement('canvas'), { width: W * CROWD.columns, height: H * CROWD.rows }), paper = canvas.getContext('2d');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-CROWD.width / 2, CROWD.width / 2, CROWD.height, 0, 0.1, 30), sun = new THREE.DirectionalLight('#ffe6c2', 2.6);
  camera.position.set(0, 0, 10);
  sun.position.set(-3, 5, 5);
  scene.add(sun, new THREE.HemisphereLight('#d9ecff', '#a4764c', 2.6));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  await MeshoptDecoder.ready;
  const [bytes, json] = await Promise.all([fetch('/fighters/clips.bin').then((r) => r.arrayBuffer()), fetch('/fighters/clips.json').then((r) => r.json())]), lib = decodeClips(bytes, json), pose = new Float32Array(POSE_SIZE);
  const models = {}, cut = [];
  for (const [i, [model, clip, share, yaw]] of CROWD.cells.entries()) {
    const x = (i % CROWD.columns) * W, y = Math.floor(i / CROWD.columns) * H;
    if (!models[model]) {
      models[model] = (await loader.parseAsync(await fetch('/fighters/' + model + '.glb').then((r) => r.arrayBuffer()), '')).scene;
      models[model].traverse((o) => {
        if (/_far/.test(o.name)) o.visible = false;
        if (o.isMesh) o.frustumCulled = false;
      });
    }
    const body = models[model], bones = lib.bones.map((name) => body.getObjectByName(name)), c = lib.get(model, clip);
    applyPose(bones, samplePose(c, c.dur * share, pose));
    body.rotation.y = yaw;
    scene.add(body);
    // Feet on the lower edge, body in the middle.
    body.position.set(0, 0, 0);
    body.updateMatrixWorld(true);
    const at = new THREE.Vector3(), box = new THREE.Box3();
    for (const b of bones) box.expandByPoint(b.getWorldPosition(at));
    body.position.set(-(box.min.x + box.max.x) / 2, 0.03 - Math.max(0, box.min.y - 0.12), 0);
    renderer.render(scene, camera);
    scene.remove(body);
    paper.drawImage(renderer.domElement, x, y);
    cut.push([model, clip, +(box.max.x - box.min.x).toFixed(2), +(box.max.y - box.min.y).toFixed(2)]);
  }
  // Things people wave. White cloth takes the colour of its owner in the shader.
  const at = (i, draw) => {
    paper.save();
    paper.translate((i % CROWD.columns) * W, Math.floor(i / CROWD.columns) * H);
    draw();
    paper.restore();
  };
  const pole = (x, top) => {
    paper.fillStyle = '#5a3a20';
    paper.fillRect(x, top, 9, H - top);
    paper.fillStyle = '#8a6236';
    paper.fillRect(x, top, 4, H - top);
  };
  const cloth = (points) => {
    paper.beginPath();
    points.forEach(([x, y], i) => (i ? paper.lineTo(x, y) : paper.moveTo(x, y)));
    paper.closePath();
    const g = paper.createLinearGradient(40, 0, 230, 40);
    for (const [k, v] of [[0, '#ffffff'], [0.3, '#c9c9c9'], [0.55, '#ffffff'], [0.8, '#b9b9b9'], [1, '#f2f2f2']]) g.addColorStop(k, v);
    paper.fillStyle = g;
    paper.fill();
  };
  const n = CROWD.cells.length;
  at(n, () => (cloth([[36, 12], [130, 26], [236, 10], [228, 78], [238, 148], [128, 156], [36, 140]]), pole(28, 4), (paper.fillStyle = '#ffffff'), paper.beginPath(), paper.moveTo(100, 112), paper.quadraticCurveTo(92, 60, 150, 44), paper.quadraticCurveTo(122, 76, 140, 116), paper.fill()));
  at(n + 1, () => (cloth([[36, 16], [240, 66], [36, 124]]), pole(28, 6)));
  at(n + 2, () => {
    // A big foam finger.
    pole(122, 200);
    paper.fillStyle = '#ffffff';
    const round = (x, y, w, h, r) => (paper.beginPath(), paper.roundRect(x, y, w, h, r), paper.fill());
    round(82, 122, 108, 106, 26), round(82, 12, 42, 150, 20), round(66, 176, 84, 34, 17); // index finger at the edge of the fist, thumb across
    paper.fillStyle = '#c8c8c8';
    for (const x of [124, 146, 168]) paper.fillRect(x, 126, 4, 44);
    paper.fillRect(72, 208, 74, 3);
  });
  at(n + 3, () => {
    // A painted board: a hen with a crown.
    pole(122, 150);
    paper.fillStyle = '#e8d6b0';
    paper.fillRect(38, 30, 180, 128);
    paper.fillStyle = '#ffffff';
    paper.beginPath(), paper.ellipse(124, 108, 44, 32, 0, 0, 7), paper.fill(), paper.beginPath(), paper.arc(160, 78, 18, 0, 7), paper.fill();
    paper.fillStyle = '#5b3416';
    paper.fillRect(163, 72, 6, 6), paper.fillRect(112, 136, 5, 16), paper.fillRect(132, 136, 5, 16);
    paper.beginPath(), paper.moveTo(176, 78), paper.lineTo(194, 84), paper.lineTo(176, 90), paper.fill();
    paper.beginPath(), paper.moveTo(142, 62), paper.lineTo(142, 40), paper.lineTo(152, 52), paper.lineTo(160, 36), paper.lineTo(168, 52), paper.lineTo(178, 40), paper.lineTo(178, 62), paper.fill();
  });
  return { url: canvas.toDataURL('image/png'), cut };
};
